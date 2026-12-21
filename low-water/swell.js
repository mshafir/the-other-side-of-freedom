// Distribute the wave mesh in rings around the viewer. Sampling in world
// metres lets the boats, foam, and camera agree even while the grid moves.
function horizonMesh(rings=132, divisions=214){
 const positions=[0,0,0],indices=[]
 for(let i=0;i<rings;i++){
   const v=(i+1)/rings,r=7.34*v+51.6*v**2.496+421*v**6.91
   const start=1+i*divisions
   for(let j=0;j<divisions;j++){
     const th=j*Math.PI*2/divisions,k=start+j,m=start+(j+1)%divisions
     positions.push(r*sin(th),r*cos(th),0)
     if(!i)indices.push(0,m,k)
     else indices.push(k-divisions,m-divisions,k,k,m-divisions,m)
   }
 }
 const g=new T.BufferGeometry()
 g.setIndex(indices)
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 return g
}
const whalerWake={value:new T.Vector4(0,0,0,0)}
// (kx, kz, angular speed, amplitude). At the bow of the pilot boat the
// swell starts to lift the ship before it reaches the man at the tiller.
const seaBands=[
 [.1093,-.178,1.433,.148],[-.2072,-.069,1.464,.075],
 [.1046,-.384,1.978,.061],[.5382,-.259,2.421,.048],
 [-.533,-.692,2.918,.036],[.196,-1.572,3.945,.027],
 [-1.702,-1.286,4.606,.014],[.939,-3.164,5.69,.013]
]
const seaBandValues={value:seaBands.map(v=>new T.Vector4(...v))}
function rideSwell(hull,t,attenuation){
 const {x,z}=hull.position
 let y=0,nx=0,nz=0
 const f=sin(hull.rotation.y),b=cos(hull.rotation.y)
 for(let i=0;i<seaBands.length;i++){
   const [u,v,w,h]=seaBands[i]
   const a=u*x+v*z+t*w,along=f*u+b*v,across=b*u-f*v
   // Use the pressure over the hull, not the slope at a single point.
   const rate=h/(1+attenuation*(along*along+.191*across*across))
   const rise=rate*cos(a)
   y+=rate*sin(a)
   nx+=across*rise
   nz+=along*rise
 }
 hull.position.y=y-.014
 hull.rotation.order='YXZ'
 hull.rotation.x=-nz
 hull.rotation.z=nx+.019*sin(t*1.516+x*.413)
}
const waveSurface=`
 uniform float ocean,t;
 uniform vec4 swell[8];
 varying vec3 p;
 varying vec2 swellSlope;
 varying float crest;
 void main(){
   p=(modelMatrix*vec4(position,1.)).xyz;
   swellSlope=vec2(0.);
   crest=0.;
   float wave=0.;
   float extent=length(p.xz-cameraPosition.xz);
   if(ocean>.5){
     vec2 q=p.xz+vec2(1330.,74.);
     // Shorter chops vanish at the limit of the mesh. Their normals are
     // still present in the pixel shader. There is no fixed distant seam.
     for(int k=0;k<8;k++){
       vec4 w=swell[k];
       float g=length(w.xy);
       float a=dot(q,w.xy)+t*w.z;
       float b=w.w*(1.-smoothstep(11.,32.,extent*g));
       float s=b*sin(a),c=b*cos(a);
       wave+=s+.087*s*sin(a);
       swellSlope-=w.xy*c*(1.+.174*sin(a));
       crest+=s*min(1.4,g*1.93);
     }
   }else{
     float a=dot(p.xz,vec2(-1.409,3.24))+t*2.337;
     float b=dot(p.xz,vec2(-2.908,-1.156))+t*1.84;
     float scale=.0057*(1.-smoothstep(4.,19.,extent));
     wave=scale*(sin(a)+.814*cos(b));
     swellSlope=scale*(sin(b)*vec2(-2.367,-.94)-cos(a)*vec2(-1.409,3.24));
   }
   p.y+=wave;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`
