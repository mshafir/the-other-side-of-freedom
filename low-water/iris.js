// The player can walk straight from the sun into a shed or look into a
// bright window. Meter only the light they see. Keep both the geometric
// average and the settling response on the GPU, even on an iGPU.
const eyes=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{
  type:frame.texture.type,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter
}))
let eyeFrame=0,eyeTime=-100,eyeScene=null
const iris={value:eyes[1].texture},refreshEye={value:0}
Object.assign(passUniforms,{iris,refreshEye})
const irisPass=flatPass(`
 uniform sampler2D picture,iris;
 uniform float refreshEye;
 void main(){
    // Rotation through the golden angle avoids window and fence frequencies.
    vec2 r=vec2(1.,0.);
    float light=0.,w=0.;
    for(int i=0;i<144;i++){
      r=mat2(-.73737,.67549,-.67549,-.73737)*r;
      float rad=sqrt((float(i)+.5)/144.);
      vec2 p=vec2(.5,.492)+r*rad*vec2(.491,.48);
      vec3 rgb=texture2D(picture,p).rgb;
      float gray=dot(rgb,vec3(.27,.614,.116));
      float weight=(1.-.74*rad*rad)*(1.-smoothstep(1.27,3.5,gray)*.68);
      weight*=1.-.457*smoothstep(48.,181.,eyeZ(p));
      light+=log2(clamp(.004+gray,.005,.916))*weight;
      w+=weight;
    }
    float low=mix(.862,.954,dusk);
    float high=mix(3.14,1.353,dusk);
    float mid=mix(.097,.029,dusk);
    float value=exp2((log2(mid)-light/w)*.712);
    value=clamp(value,mix(low,.967,inside),mix(high,1.378,inside));
    float prev=texture2D(iris,vec2(.5)).r*4.;
    float lag=1.-exp(-refreshEye*(value>prev?2.88:5.43));
    value=mix(prev,value,lag);
    gl_FragColor=vec4(value*.25,0.,0.,1.);
 }
`)
function adapt(scene){
 const now=performance.now()*.001
 const target=eyes[eyeFrame]
 // Snap to a cut. No flashes from a prior scene on entering the house.
 refreshEye.value=SIMULATION||eyeScene!==scene||now-eyeTime>1?9:Math.max(.001,now-eyeTime)
 eyeTime=now;eyeScene=scene
 R.setRenderTarget(target)
 R.render(irisPass,screenCam)
 iris.value=target.texture
 eyeFrame=1-eyeFrame
}
