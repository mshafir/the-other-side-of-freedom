// Linear scene, a depth-driven ambient contact pass and an edge-aware resolve.
// Low graphics mode skips both secondary passes for integrated GPUs.

const frame = new T.WebGLRenderTarget(8,8,{
 type:R.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType,
 depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),
 samples:2,
})
const shadeFrame=new T.WebGLRenderTarget(8,8,{type:frame.texture.type,depthBuffer:false})
const screenGeo=new T.PlaneGeometry(2,2)
const screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const frameSize=new T.Vector2(),lens=new T.Vector2()
const screenShader='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
const commonScreen=`
 varying vec2 st;
 uniform vec2 pixel, lens;
 uniform highp sampler2D depth;
 uniform float inside,dusk;
 float eyeZ(vec2 uv){
   float z=texture2D(depth,uv).r;
   return .045*420./(420.-z*419.955);
 }
 // This pass is half size. Pixel centres can land exactly on a depth
 // sample boundary. Reconstruct at the actual depth texel centre so
 // tiny differences in interpolation don't stripe sloping surfaces.
 vec3 pos(vec2 uv){
    uv=(floor(uv/pixel+.008)+.5)*pixel;
    float d=eyeZ(uv);
    return vec3((2.*uv-1.)*lens*d,-d);
 }
 // Index by both integer pixel coordinates. The old sine seed advanced
 // almost exactly five revolutions per column. Its stripes survived the
 // depth blur and appeared again in the final colour quantization.
 float noise1(vec2 co){
    uvec2 k=uvec2(floor(co));
    uint h=(k.x*0x1f123bb5u)^(k.y*0x5f356495u);
    h^=h>>16;h*=0x7feb352du;h^=h>>15;h*=0x846ca68bu;h^=h>>16;
    return float(h>>8)*(1./16777216.);
 }
`
const passUniforms={
 pixel:{value:new T.Vector2()},lens:{value:lens},depth:{value:frame.depthTexture},
 shadeTex:{value:shadeFrame.texture},picture:{value:frame.texture},
 inside:{value:0},dusk:{value:0},
 kicks:tread.rings,nowOnRoad:tread.ringTime,
 rawSurface:{value:frame.texture},pondVertical:{value:new T.Vector4()},streetToWorld:{value:new T.Matrix4()},pondSky:{value:new T.Color()},squall,
 shaftMap:{value:walkingDepth},toShaft:{value:new T.Matrix4()},shaftLight:{value:new T.Vector4()},airMass,
}
function flatPass(glsl){
 const scene=new T.Scene()
 const plane=mesh(screenGeo,new T.ShaderMaterial({vertexShader:screenShader,fragmentShader:commonScreen+glsl,depthWrite:false,depthTest:false,uniforms:passUniforms}),scene)
 plane.frustumCulled=false
 return scene
}
const ambientPass=flatPass(`
 uniform sampler2D picture;
 uniform highp sampler2DShadow shaftMap;
 uniform mat4 toShaft;
 uniform vec4 shaftLight;
 // Sample the light reaching the dust between the eye and the first surface.
 // The same depth map that a chimney casts on the road occludes its shaft.
 float sunlitAir(vec3 p){
   if(shaftLight.w<.001||length(p)<.51)return 0.;
   vec3 look=normalize(p);
   float front=clamp(dot(look,shaftLight.xyz),0.,1.);
   float amount=shaftLight.w*(.19+.991*pow(front,4.)+.758*pow(front,21.));
   float d=min(length(p),39.8);
   vec3 q=toShaft[3].xyz;
   float stepLength=d/16.;
   vec3 span=(toShaft*vec4(look*stepLength,0.)).xyz;
   float shade=0.;
   float phase=noise1(gl_FragCoord.yx+vec2(629.,347.));
   q+=span*phase;
   for(int i=0;i<16;i++){
      float openAir=texture(shaftMap,q+vec3(0.,0.,-.00007));
      float k=(phase+float(i))*stepLength;
      shade+=openAir/(1.+.027*k+.001817*k*k);
      q+=span;
   }
   return shade*stepLength*.002614*amount;
 }
 void main(){
   vec3 p=pos(st);
   float z=-p.z;
   vec3 n=normalize(cross(dFdx(p),dFdy(p)));
   float occlusion=0.;
   float radius=clamp(.24+z*.085,.17,2.6);
   float range=clamp(radius/max(.17,z)*.5/lens.y,.001,.24);
   float angle=noise1(gl_FragCoord.xy)*6.28;
   vec2 d=vec2(cos(angle),sin(angle));
   if(z<86.){
    for(int i=0;i<16;i++){
      d=mat2(-.73737,.67549,-.67549,-.73737)*d;
      float k=(float(i)+.9)*.0625;
      vec2 q=st+vec2(d.x*pixel.x/pixel.y,d.y)*range*(.045+k*k);
      vec3 delta=pos(q)-p;
      float h=length(delta);
      occlusion+=max(0.,dot(n,delta)/(h+.001)-.056-.0023*z/(h+.001))*(1.-smoothstep(radius*.28,radius*1.24,h));
    }
   }
   float a=clamp(1.-occlusion*.127, .25,1.);
   float gleam=0.;
   for(int i=0;i<4;i++){
    vec2 dp=vec2(i<2?-.5:.5, i==0||i==2?-.5:.5);
    vec3 col=texture2D(picture,st+pixel*dp).rgb;
    gleam+=max(0.,min(2.0,dot(col,vec3(.29,.57,.14))-.894));
   }
   gl_FragColor=vec4(a,min(z,420.)*.0019,gleam*.125,sunlitAir(p));
 }
`)
const resolvePass=flatPass(`
 uniform sampler2D picture, shadeTex, iris;
 uniform vec4 airMass;
 ${puddleRays}
 void main(){
   vec3 col=texture2D(picture,st).rgb;
   // Recover fine local contrast after temporal filtering. Bound
   // sharpening at bright skylines and dark window frames.
   vec3 h1=texture2D(picture,st+vec2(pixel.x,0.)).rgb;
   vec3 h2=texture2D(picture,st-vec2(pixel.x,0.)).rgb;
   vec3 v1=texture2D(picture,st+vec2(0.,pixel.y)).rgb;
   vec3 v2=texture2D(picture,st-vec2(0.,pixel.y)).rgb;
   vec3 mean=(h1+h2+v1+v2)*.25;
   vec3 high=max(max(h1,h2),max(v1,v2)),low=min(min(h1,h2),min(v1,v2));
   vec3 scale=vec3(.014)+max(mean,col);
   vec3 bounds=.181*col+.005;
   vec3 gain=1.072/(1.+1.54*(high-low)/scale);
   col+=clamp((col-mean)*gain,-.797*bounds,bounds);
   float dep=eyeZ(st);
   float sum=0.,weight=0.,glow=0.,rays=0.;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec2 p=st+pixel*vec2(float(i),float(j))*1.75;
    vec4 sampleAO=texture2D(shadeTex,p);
    float w=(i==0&&j==0?1.:.62)/(1.+abs(dep-sampleAO.g/.0019)*25./(.3+dep*.1));
    sum+=sampleAO.r*w;weight+=w;
    rays+=sampleAO.a*w;
    glow+=sampleAO.b*.076;
   }
   for(int i=0;i<8;i++){
     float a=float(i)*2.399;
     glow+=texture2D(shadeTex,st+pixel*vec2(sin(a),cos(a))*(4.+float(i)*1.74)).b*.035;
   }
   float ao=sum/max(.001,weight);
   col*=mix(vec3(.22,.234,.24),vec3(1.),ao*ao);
   if(pondVertical.w>.5&&dep<45.){
     float pond=texture2D(rawSurface,st).a-1.;
     if(pond>.031)col=groundGlass(col,dep,pond);
   }
   vec3 scatter=mix(mix(vec3(1.,.81,.563),vec3(.84,.953,1.),airMass.y),vec3(1.,.544,.219),airMass.x);
   col+=scatter*(rays/max(.001,weight));
   col+=glow*vec3(.41,.33,.24);
   float gray=dot(col,vec3(.24,.65,.11));
   col=mix(vec3(gray),col,.929);
   float duskLift=mix(.92,1.18,dusk);
   col*=mix(duskLift,1.025,inside)*texture2D(iris,vec2(.5)).r*4.;
   col=col*(1.36*col+.46)/(1.29*col*col+.75*col+.38);
   col=pow(max(vec3(.0006),col),vec3(1.09));
   col+=vec3(.004,.006,.008);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
   // Just one 8-bit step, centred at zero. No film stock overlay.
   gl_FragColor.rgb+=(noise1(gl_FragCoord.xy)-.5)/255.;
 }
`)
function photograph(scene){
 const submerged=scene===S&&dive&&C.position.y<sea
 if(quality<2&&!submerged){steadyView.reset();return R.render(scene,C)}
 R.getDrawingBufferSize(frameSize)
 const {x:w,y:h}=frameSize
 if(frame.width!==w||frame.height!==h){
  frame.setSize(w,h)
  shadeFrame.setSize(Math.ceil(w/2),Math.ceil(h/2))
  passUniforms.pixel.value.set(1/w,1/h)
 }
 lens.set(1/C.projectionMatrix.elements[0],1/C.projectionMatrix.elements[5])
 passUniforms.inside.value=scene===S?0:1
 passUniforms.dusk.value=night
 steadyView.begin(scene,submerged,w,h)
 R.setRenderTarget(frame)
 R.render(scene,C)
 windowInfo.calls=R.info.render.calls
 windowInfo.triangles=R.info.render.triangles
 steadyView.finish()
 if(submerged&&quality<2)return seeFromRiver()
 if(!submerged)adapt(scene)
 let beam=passUniforms.shaftLight.value
 if(!submerged&&scene===S&&!atSea.value&&night<.793&&sun.shadow.map?.depthTexture){
    passUniforms.shaftMap.value=sun.shadow.map.depthTexture
    passUniforms.toShaft.value.multiplyMatrices(sun.shadow.matrix,C.matrixWorld)
    beam.set(solarAxis.value.x,solarAxis.value.y,solarAxis.value.z,0).applyMatrix4(C.matrixWorldInverse)
    beam.w=(.569+.717*airMass.value.x-.201*airMass.value.y)*(1-smooth((night-.386)*2.457))
 }else beam.w=0
 const vertical=passUniforms.pondVertical.value
 vertical.w=0
 if(scene===S&&frame.texture.type===T.HalfFloatType&&!atSea.value&&!submerged&&phase<2){
    vertical.set(0,1,0,0).applyMatrix4(C.matrixWorldInverse)
    vertical.w=1
    passUniforms.pondSky.value.copy(S.fog.color).multiplyScalar(.624)
    passUniforms.streetToWorld.value.copy(C.matrixWorld)
 }
 R.setRenderTarget(shadeFrame)
 R.render(ambientPass,screenCam)
 if(submerged)return seeFromRiver()
 R.setRenderTarget(null)
 R.render(resolvePass,screenCam)
}
const windowInfo={}


// A submerged camera sees a short path to the surface and almost none of the
// far bank. Ochre light follows the real lantern. Nearby submerged geometry
// occludes the surface using scene depth. Draw this only below the water.
const waterView={value:new T.Matrix3()},waterLight={value:new V()},
 breathState={value:new T.Vector4()},riverEye={value:new V()}
const wetAmbient={value:0}
Object.assign(passUniforms,{wetAmbient,waterView,waterLight,breathState,riverEye})
const belowSurface=flatPass(`
 uniform sampler2D picture,shadeTex;
 uniform float wetAmbient;
 uniform mat3 waterView;
 uniform vec3 waterLight,riverEye;
 uniform vec4 breathState;
 float grain(vec2 st){
   vec3 p=fract(st.xyx*.14163);
   p+=dot(p,p.zyx+33.113);
   return fract((p.x+p.y)*p.z);
 }
 float ebb(vec2 pos){
    vec2 i=floor(pos),f=fract(pos);
    f=f*f*(3.-2.*f);
    return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),
               mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
 }
 float dust(vec2 q,float t,float size,float air){
    vec2 p=q*size+vec2(.16*sin(t*.424+q.y*4.),-.6*t)*(1.+2.82*air);
    vec2 i=floor(p),f=fract(p);
    vec2 offset=vec2(grain(i),grain(i+3.76))*.61+.18;
    vec2 local=f-offset;
    float radius=.014+.051*grain(i+6.)+air*.086;
    float d=length(local)/radius;
    float soot=(1.-smoothstep(.05,1.02,d));
    float gleam=(1.-smoothstep(.04,.219,abs(d-.78)))*max(.048,.512+4.4*local.y);
    return mix(soot,gleam,air)*smoothstep(.871,1.,grain(i+17.14));
 }
 void main(){
    float t=breathState.x;
    float depth=breathState.y;
    float still=breathState.w;
    vec3 localRay=vec3(lens*(2.*st-1.),-1.);
    vec3 world=normalize(waterView*localRay);
    float dist=clamp(depth/max(.009,world.y),.021,27.);
    vec3 xy=riverEye+world*dist;
    vec2 tex=xy.xz*1.65+vec2(t*.11,.231*t);
    float crest=ebb(tex*.769+ebb(tex*4.61-t*.25));
    float caustic=ebb(tex*4.11+1.891*crest);
    vec2 shift=vec2(crest-.52,caustic-.46)*vec2(.057,.145)*still;
    vec2 warped=clamp(st+shift,vec2(.001),vec2(.999));
    vec3 background=texture2D(picture,warped).rgb;
    float path=eyeZ(st)*length(localRay);
    float realPath=min(path,dist);
    float horizon=smoothstep(.004,.143,world.y);
    float window=horizon*smoothstep(-.016,.013,path-dist);
    float sunlight=clamp(.133+world.y*.58,.04,.94);
    float ripple=.53*crest+.47*caustic;
    vec3 deep=vec3(.004,.017,.023);
    vec3 silt=vec3(.035,.089,.101);
    vec3 mist=deep+sunlight*silt;
    float glow=max(0.,dot(world,normalize(waterLight-riverEye)));
    float lampDistance=length(waterLight-riverEye);
    float lamp=pow(glow,11.)*max(0.,1.-lampDistance/16.);
    float intensity=exp(-realPath*.706);
    vec3 silver=vec3(.066,.165,.193)*(.33+.879*ripple)*(.573+world.y);
    // Below the water, the moving light lies on the actual bed (and
    // on both hands), so it never follows a turn of the head.
    vec3 spot=riverEye+world*min(realPath,19.);
    vec2 shelf=spot.xz+spot.y*vec2(.464,-.717);
    vec2 v=shelf*vec2(2.173,3.774)+vec2(-.233,.277)*t;
    float ray=ebb(v+.784*ebb(v*.913+t*.479));
    float other=ebb(shelf.yx*vec2(4.68,1.87)-vec2(t*.412,t*.177)+ray*.387);
    float silk=1.-smoothstep(.009,.159,abs(.33*other+.67*ray-.511));
    float beam=(.29+silk*.67+.26*ray)*(.74+other*.23);
    float flooded=clamp(depth-spot.y+riverEye.y,0.,3.);
    float heightTint=exp(-.616*flooded);
    float warm=lamp*intensity*(.72+.662*crest);
    vec3 source=texture2D(picture,st).rgb;
    vec3 silvered=source*vec3(.921,1.259,1.137);
    float detail=1.-smoothstep(.7,3.409,realPath);
    vec3 bed=mix(silvered,sqrt(max(vec3(0.),silvered))*vec3(.361,.481,.488),
       .533*detail);
    vec3 rays=bed*(.702+heightTint*(.814+beam*1.74));
    rays+=heightTint*vec3(.008,.021,.02)*beam*detail;
    rays+=source*vec3(5.12,2.98,.87)*warm;
    if(wetAmbient>0.)rays*=mix(1.,texture2D(shadeTex,st).r,.816*detail);
    vec3 col=mix(mist,mix(rays,silver+background*vec3(.306,.523,.669),window),intensity);
    col+=vec3(.527,.254,.074)*warm*(.18+.82*window);
    col+=silt*.38*max(0.,sin(world.x*32.+.7*t+world.z*17.5))*sunlight*sunlight;
    vec2 stream=st*vec2(lens.x/lens.y,1.)+riverEye.xz*.27+world.xy*.293;
    float froth=.29+.477*(1.-smoothstep(0.,1.24,breathState.z));
    col+=vec3(.063,.137,.129)*(.49*dust(stream,t,53.,0.)+.86*dust(stream,t,21.,0.)+
      froth*1.88*dust(stream,t,7.31,1.));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(noise1(gl_FragCoord.xy)-.5)/255.;
 }`)
function seeFromRiver(){
 wetAmbient.value=Number(quality>=2)
 waterView.value.setFromMatrix4(C.matrixWorld)
 waterLight.value.set(986,0,0)
 const ferry=boatInFord()
 if(ferry.visible&&phase)waterLight.value.set(ferry.position.x,sea+1.66,ferry.position.z)
 riverEye.value.copy(C.position)
 breathState.value.set(time,Math.max(.041,sea-C.position.y),time-duckedAt,prefs.still?.18:1)
 R.setRenderTarget(null)
 R.render(belowSurface,screenCam)
}
