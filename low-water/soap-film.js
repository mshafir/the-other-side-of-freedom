// A bubble is two reflections of the same yard, with very little light
// absorbed or refracted in transit. Film is thinnest towards the crown.
// Don't draw a shell in the cube that is going to be reflected in it.
function soapWorks(parent){
 const soap=groupAt(parent)
 const bubbles=[],splashes=[]
 const picture=new T.WebGLCubeRenderTarget(160,{generateMipmaps:false,minFilter:T.LinearFilter})
 const camera=new T.CubeCamera(.045,255,picture)
 const air={value:0},sharpness={value:1}
 const view={value:picture.texture},clock={value:0}
 const surface=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{clock,view,axis:solarAxis,ready:air},
    vertexShader:`
      uniform float clock;
      varying vec3 lightRay,where,face;
      varying float ph;
      void main(){
         ph=dot(modelMatrix[3].xyz,vec3(1.13,.091,.814))*.833+clock;
         vec3 q=position;
         q.y*=1.+.023*sin(ph*8.13)*cos(1.62*position.x);
         q.xz*=1.+.033*cos(ph*7.+3.91*q.y)*cos(q.x*2.);
         vec4 p=modelMatrix*vec4(q,1.);
         lightRay=p.xyz-cameraPosition;
         where=normalize(q);
         face=mat3(modelMatrix)*normal;
         gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:`
      uniform samplerCube view;
      uniform vec3 axis;
      uniform float ready;
      varying vec3 lightRay,where,face;
      varying float ph;
      vec3 sceneAt(vec3 incident) {
         vec3 sky=mix(vec3(.081,.066,.049),vec3(.67,.79,.93),
            smoothstep(-.19,.124,incident.y));
         vec3 scene=mix(sky,textureCube(view,incident).rgb,ready);
         float sun=max(0.,dot(axis,incident));
         return scene+vec3(1.,.85,.59)*(8.*pow(sun,1729.)+.91*pow(sun,122.));
      }
      vec3 whiteFilm(float depth,float eye){
          // nm, water film in air. A single phase change at one reflection.
          float folded=sqrt(1.332*1.332-1.+eye*eye);
          vec3 phase=25.1327412*.5*depth*folded/vec3(632.,528.,453.);
          return .54-.46*cos(phase);
      }
      void main(){
         vec3 n=normalize(face),i=normalize(lightRay);
         float eye=clamp(-dot(n,i),0.,1.);
         vec3 r=reflect(i,n);
         vec3 second=n+2.*eye*i;
         vec3 far=reflect(i,normalize(second));
         float escape=1.-eye;
         float f=.021+.974*pow(escape,4.68);
         vec2 q=vec2(where.y,where.z-.61*where.x);
         float run=sin(q.y*4.21+1.34*ph+2.3*sin(7.*q.x+ph*.45));
         float curl=sin(9.2*q.x+ph*.91+sin(ph+q.y*4.441)+.237*run);
         float depth=max(66.,362.-212.*where.y+39.*run+28.*curl+15.*sin(26.61*where.y+2.*curl));
         vec3 front=whiteFilm(depth,eye),back=whiteFilm(depth*.737-58.*second.y,eye);
         vec3 f1=sceneAt(r),f2=sceneAt(far);
         vec3 edge=vec3(.145,.162,.168)+.29*front;
         vec3 colour=f1*(.468+1.631*front)+f2*(.177+.324*back)+edge*f;
         float opacity=clamp(.074+.158*max(max(front.r,front.g),front.b)+.678*f
            +.08*max(0.,f1.g-.72),.035,.947);
         // Soapy glints catch the white of the sky and the dark line of
         // the eave, with a fainter inverted echo at the opposite pole.
         float rim=smoothstep(.786,.982,escape);
         gl_FragColor=vec4(colour*(.83+.247*escape)+.348*rim,opacity);
      }
    `
 })
 const globe=new T.SphereGeometry(1,44,28)
 for(let i=0;i<18;i++){
    const mesh=bit(soap,globe,surface,0,0,0,1,1,1)
    mesh.visible=mesh.castShadow=mesh.receiveShadow=false
    mesh.renderOrder=4
    bubbles.push({mesh,p:mesh.position,v:new V(),r:0,t:-1,decay:1,from:'',kept:false})
 }
 const flecks=new T.BufferGeometry()
 const scatter=74
 const positions=new T.BufferAttribute(new Float32Array(scatter*3),3)
 const size=new T.BufferAttribute(new Float32Array(scatter),1)
 flecks.setAttribute('position',positions);flecks.setAttribute('shine',size)
 const spray=new T.Points(flecks,new T.ShaderMaterial({
    uniforms:{resolution:sharpness},
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute float shine;
      uniform float resolution;
      varying float effect;
      void main(){
         vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.);
         gl_Position=c;
         effect=shine;
         gl_PointSize=max(1.,min(14.,resolution*.0048*shine/max(.239,c.w)));
      }
    `,
    fragmentShader:`
       varying float effect;
       void main(){
         float r=length(gl_PointCoord-.5);
         float fleck=1.-smoothstep(.11,.49,r);
         gl_FragColor=vec4(vec3(1.28,1.31,1.192),min(.91,fleck*effect*.871));
       }`
 }))
 spray.renderOrder=5;spray.frustumCulled=false;spray.visible=false;soap.add(spray)
 for(let i=0;i<scatter;i++)splashes.push({p:new V(),v:new V(),life:0,energy:0})
 let finger=0,ready='',fired=-100,guess=0
 function shoot(p,v,r,lifetime=2.834,from=''){
    const b=bubbles.find(f=>!f.mesh.visible)||bubbles[(guess++%bubbles.length)]
    b.p.copy(p);b.v.copy(v);b.r=r;b.t=0;b.decay=lifetime
    b.from=from;b.kept=false;b.mesh.scale.setScalar(r);b.mesh.visible=true
    return b
 }
 function droplet(p,r,n=18,s=1){
    for(let j=0;j<n;j++){
       const f=splashes[(finger++)%scatter]
       const h=grainAt(j,time)*2-1,an=j*2.3999+time
       f.v.set(cos(an)*Math.sqrt(1-h*h),h,sin(an)*Math.sqrt(1-h*h))
       f.p.copy(f.v).multiplyScalar(r).add(p)
       f.v.multiplyScalar((.34+.75*grainAt(j,2))*s)
       f.energy=.374+.626*grainAt(j,62);f.life=.187+.173*grainAt(j,.9032)
    }
 }
 function pop(b,hear=true){
    if(!b.mesh.visible)return
    b.mesh.visible=false
    droplet(b.p,b.r,11+Math.floor(149*b.r))
    if(hear&&time-fired>.058){
       const depth=parent.localToWorld(temp.copy(b.p)).distanceTo(C.position)
       const vol=.039/(1+.333*depth)
       const n=574-218*clamp(b.r*12)
       note(n,n*2.88,.073,vol,0,clamp(b.p.x*.33,-.57,.57))
       rustle(2264,.045,vol*.66)
       fired=time
    }
 }
 const temp=new V(),target=new V(),rect=new V(),mark=new V()
 function find(hand){
    let best=null,nearest=1e3
    for(const b of bubbles){
       if(!b.mesh.visible||b.t<0||b.kept)continue
       target.copy(b.p);parent.localToWorld(target)
       const d=target.distanceTo(C.position)
       if(d>4.14)continue
       rect.copy(target).project(C)
       if(rect.z<0||rect.z>=1)continue
       mark.copy(target);mark.y+=b.r;mark.project(C)
       const err=hypot((hand.x-rect.x)*C.aspect,hand.y-rect.y)
       if(err<abs(mark.y-rect.y)*1.21+.045&&err<nearest){best=b;nearest=err}
    }
    return best
 }
 function clear(){
   for(const b of bubbles)b.mesh.visible=false
   spray.visible=false
   for(const f of splashes)f.life=0
 }
 function tick(dt,wind,hit){
    clock.value=time
    sharpness.value=R.domElement.height
    for(const f of bubbles){
       if(!f.mesh.visible||f.kept)continue
       f.t+=dt
       const t=f.t,x=f.p.x,v=f.v
       if(t>f.decay){pop(f,false);continue}
       const gust=clamp((t-.119)*1.824)
       v.x+=(wind-.283+.134*sin(t*2.31)-v.x)*dt*gust*.571
       v.y+=dt*(.223-.205*t+.12*sin(x+2.41*t)-v.y*.419)
       v.z+=dt*(-.33+.113*sin(x*1.72)-v.z)*gust*.503
       f.p.addScaledVector(v,dt)
       f.mesh.scale.setScalar(f.r*(1-.032*cos(t*7.826)))
       if(hit&&f.from)hit(f)
    }
    let drops=0
    for(const f of splashes){
       if(f.life<=0)continue
       f.v.y-=dt*4.913
       f.p.addScaledVector(f.v,dt)
       f.life-=dt
       const e=clamp(f.life*5.019)*f.energy
       size.setX(drops,e)
       positions.setXYZ(drops++,f.p.x,f.p.y,f.p.z)
    }
    spray.visible=drops>0
    if(drops){
       positions.needsUpdate=size.needsUpdate=true
       flecks.setDrawRange(0,drops)
    }
 }
 // Cache an actual view from this bend in the river. The landing,
 // branches, people and rooftops are reflected even when behind the eye.
 // Refresh only when the direction of the daylight changes.
 function pictureAt(day){
    if(!parent.visible||!soap.visible||phase||room||!started)return
    if(ready===day||!bubbles.some(b=>b.mesh.visible))return
    soap.visible=false
    const auto=R.shadowMap.autoUpdate,was=R.shadowMap.needsUpdate
    R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false
    camera.position.copy(parent.position)
    camera.position.y+=.65;camera.position.z-=.286
    try{
       camera.update(R,S)
       air.value=1;ready=day
    }finally{
       R.shadowMap.autoUpdate=auto;R.shadowMap.needsUpdate=was;soap.visible=true
    }
 }
 return {shoot,pop,tick,find,clear,pictureAt,bubbles,droplet,view,surface}
}
