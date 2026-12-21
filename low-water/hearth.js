// Thin wood smoke drifting from the actual chimney pots. Instanced billboards
// follow a continuous wind field. Nothing is composited over the sky or buildings.
function kitchens(){
 const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 const plumes=[],spread=[]
 for(let [i,[u,y,v]] of hearths.entries())for(let k=0;k<9;k++){
    plumes.push(u,y+.08,v,i*.423)
    spread.push(k/9,.34+.171*cos(i*14.173),.34+.243*sin(i*39.11))
 }
 geometry.setAttribute('chimney',new T.InstancedBufferAttribute(new Float32Array(plumes),4))
 geometry.setAttribute('plume',new T.InstancedBufferAttribute(new Float32Array(spread),3))
 geometry.instanceCount=plumes.length/4
 let material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{clock:weatherClock,evening:dayWindow,airTone:skyColour},
  vertexShader:`
   uniform float clock,evening;
   attribute vec4 chimney; attribute vec3 plume;
   varying vec4 fognd;
   varying vec3 pos;
   void main(){
    float i=chimney.w;
    float age=fract(clock*(.063+plume.y*.05)+i+plume.x);
    float d=length(chimney.xz-cameraPosition.xz);
    float q=age*age;
    float ts=clock*.438+3.142*i-age*5.211;
    float w=.429+5.5*age;
    float y=age*(7.96+plume.z*6.2);
    vec3 area=vec3(q*7.2+age*(.57+.88*sin(ts)),y,
     -q*4.733+age*.853*cos(ts*.835));
    vec4 center=modelViewMatrix*vec4(chimney.xyz+area,1.);
    center.xy+=position.xy*w*(1.16+plume.y);
    pos=vec3(position.xy*2.,i+.182*clock+plume.x*4.72);
    fognd=vec4(smoothstep(0.,.076,age)*pow(1.-age,1.53)*
      (.239+plume.y*.24)*(1.-smoothstep(46.,157.,d)),
      age,sin(i*294.),plume.z);
    gl_Position=projectionMatrix*center;
   }`,
  fragmentShader:`
   varying vec4 fognd; varying vec3 pos;
   uniform float evening; uniform vec3 airTone;
   float dither2d(vec2 p){
     vec3 k=fract(p.xyx*.1031);k+=dot(k,k.yxz+18.18);return fract((k.y+k.z)*k.x);
   }
   float hazy(vec2 p){
      vec2 f=fract(p),a=floor(p);f=f*f*(3.-2.*f);
      return mix(mix(dither2d(a),dither2d(a+vec2(1.,0)),f.x),mix(dither2d(a+vec2(0.,1.)),dither2d(a+1.),f.x),f.y);
   }
   void main(){
     vec2 p=pos.xy;
     float ang=pos.z*.73;
     p=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*p;
     float wisps=hazy(p*2.+pos.z);
     float outcrop=hazy(p*5.41+wisps*1.79+vec2(-pos.z,pos.z));
     float mixed=wisps*.51+.3*outcrop+.19*hazy(p*14.021+outcrop*.581);
     float falloff=1.-smoothstep(.06,.97,dot(p,p)+.78*(.47-mixed));
     float a=fognd.x*falloff*(.32+mixed*1.24);
     vec3 ash=mix(vec3(.11,.106,.105),vec3(.77,.742,.723),.233+.241*fognd.z);
     ash=mix(ash,airTone,fognd.y*.7);
     gl_FragColor=vec4(mix(ash,vec3(.062,.093,.119),evening),a*(1.-evening*.84));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 })
 const smoke=mesh(geometry,material,S)
 smoke.frustumCulled=false
 return smoke
}
const smokeVeil=kitchens()

