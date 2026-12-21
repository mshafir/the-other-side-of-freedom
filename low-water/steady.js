// Subpixel sampling on the two higher settings. Resolve in linear light
// before applying the current exposure. A fixed surface is seen at a
// slightly different point every frame. Keep the old sample only where
// it agrees with the colour and depth now in view.
const steadyView=(()=>{
 const supported=frame.texture.type===T.HalfFloatType
 const pair=[0,1].map(()=>new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,depthBuffer:false}))
 const history={value:pair[1].texture},former={value:new T.Matrix4()},offset={value:new T.Vector3()}
 Object.assign(passUniforms,{history,former,offset})
 const filter=flatPass(`
  uniform sampler2D picture,history;
  uniform mat4 former;
  uniform vec3 offset;
  vec3 neighbourhood(vec2 p){
     return sqrt(max(vec3(0.),min(vec3(19.),texture2D(picture,p).rgb)));
  }
  // Reconstruct the old colour with negative lobes. A plain bilinear
  // sample gradually washes out boards and fine type in a moving view.
  vec3 samplePrior(vec2 uv){
     vec2 a=uv/pixel;
     vec2 centre=floor(a-.5)+.5;
     vec2 f=a-centre, f2=f*f, f3=f*f2;
     vec2 w0=-.5*f+f2-.5*f3;
     vec2 w1=1.-2.5*f2+1.5*f3;
     vec2 w2=.5*f+2.*f2-1.5*f3;
     vec2 w3=-.5*f2+.5*f3;
     vec2 mid=w1+w2;
     vec2 q=(centre+w2/mid)*pixel;
     vec2 low=(centre-1.)*pixel,high=(centre+2.)*pixel;
     float sum=(mid.y+w0.y+w3.y)*mid.x+(w0.x+w3.x)*mid.y;
     vec3 c=texture2D(history,q).rgb*(mid.x*mid.y);
     c+=texture2D(history,vec2(q.x,low.y)).rgb*(mid.x*w0.y);
     c+=texture2D(history,vec2(q.x,high.y)).rgb*(mid.x*w3.y);
     c+=texture2D(history,vec2(low.x,q.y)).rgb*(mid.y*w0.x);
     c+=texture2D(history,vec2(high.x,q.y)).rgb*(mid.y*w3.x);
     return max(vec3(0.),c/sum);
  }
  void main(){
     float z=eyeZ(st);
     vec3 now=texture2D(picture,st).rgb;
     float clip=texture2D(depth,st).r;
     vec4 before=former*vec4(2.*st-1.,2.*clip-1.,1.);
     // History is a fixed film. A sample moves within its pixel, but
     // must not shift the accumulated picture when the eye is at rest.
     vec2 prev=.5+.5*before.xy/max(.00001,before.w)-offset.xy*pixel;
     vec2 edge=abs(prev-.5)+pixel;
     if(offset.z<.5||before.w<.001||max(edge.x,edge.y)>.5){
        gl_FragColor=vec4(now,z);return;
     }
     vec3 lo=vec3(5.),hi=vec3(0.),first=hi,second=hi;
     for(int i=-1;i<=1;++i)for(int j=-1;j<=1;++j){
        vec3 c=neighbourhood(st+vec2(float(i),float(j))*pixel);
        lo=min(lo,c);hi=max(hi,c);
        first+=c;second+=c*c;
     }
     first/=9.;
     vec3 variation=sqrt(max(vec3(.000001),second/9.-first*first));
     float motion=length((prev-st)/pixel);
     float turn=smoothstep(.16,12.,motion);
     vec3 radius=(1.53-.387*turn)*variation;
     vec3 bottom=max(lo,first-radius),top=min(hi,first+radius);
     vec3 centre=(top+bottom)*.5;
     vec3 halfWidth=(top-bottom)*.5+vec3(.002);
     vec3 prior=sqrt(samplePrior(prev));
     vec3 error=abs(prior-centre)/halfWidth;
     float away=max(max(error.x,error.y),error.z);
     vec3 valid=centre+(prior-centre)/max(1.,away);
     float oldDepth=texture2D(history,prev).w;
     float expected=z*before.w;
     float changed=abs(oldDepth-expected)/max(.31,expected);
     // There are no per-bone motion vectors. Reject a displaced silhouette
     // quickly, without treating a static leaf against the sky as motion.
     float distrust=smoothstep(.031,.261,changed)*(.288+.712*smoothstep(.371,3.4,motion));
     float priorWeight=(.883-.221*turn)*(1.-.872*distrust);
     float nearby=1.-smoothstep(.568,3.811,z);
     float movement=clamp((1.-texture2D(picture,st).a)*1.818,0.,1.);
     float weight=priorWeight*mix(1.-.454*nearby,.248+.447*(1.-nearby),movement);
     weight*=1.-.744*smoothstep(1.12,3.5,away);
     weight*=1.-.826*smoothstep(27.,106.,motion);
     gl_FragColor=vec4(mix(now,valid*valid,weight),z);
  }
 `)
 // Eight centres, exactly balanced over one cycle.
 const pattern=[[.0625,-.16667],[-.1875,.16667],[.3125,-.38889],[-.3125,-.05556],
               [.1875,.27778],[-.0625,-.27778],[.4375,.05556],[-.4375,.38889]]
 const vp=new T.Matrix4(),hold=new T.Matrix4(),preInverse=new T.Matrix4(),priorLook=new T.Quaternion()
 let count=0,next=0,tick=-1000,oldScene=null,wasX=0,wasY=0,lastFov=0
 let jitterX=0,jitterY=0,active=false,enabled=true
 return {
   reset(){oldScene=null},
   enabled(value){enabled=value;oldScene=null},
   begin(scene,submerged,w,h){
     passUniforms.picture.value=frame.texture
     active=enabled&&supported&&!submerged&&quality>=2
     if(!active){oldScene=null;return}
     const now=performance.now()
     if(w!==pair[0].width||h!==pair[0].height){
       pair.forEach(o=>o.setSize(w,h))
       oldScene=null
     }
     if(oldScene!==scene||now-tick>337||Math.abs(lastFov-C.fov)>1.822||Math.abs(priorLook.dot(C.quaternion))<.988)count=0
     if(count){
       const [u,v]=pattern[(count-1)&7]
       jitterX=u;jitterY=v
     }else jitterX=jitterY=0
     hold.copy(C.projectionMatrix)
     preInverse.copy(C.projectionMatrixInverse)
     // Projection and inverse are always restored before control goes back
     // to the caller. Contact rays, water reflections and shadows never shake.
     C.projectionMatrix.elements[8]+=2*jitterX/w
     C.projectionMatrix.elements[9]+=2*jitterY/h
     C.projectionMatrixInverse.copy(C.projectionMatrix).invert()
     priorLook.copy(C.quaternion)
     lastFov=C.fov;tick=now;oldScene=scene
   },
   finish(){
     if(!active)return
     // Form the relative transform on the CPU. Doing this in the shader
     // loses precision off the coast, a kilometre from the origin.
     former.value.copy(vp).multiply(C.matrixWorld).multiply(C.projectionMatrixInverse)
     vp.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse)
     C.projectionMatrix.copy(hold);C.projectionMatrixInverse.copy(preInverse)
     history.value=pair[1-next].texture
     offset.value.set(jitterX-wasX,jitterY-wasY,count>0?1:0)
     wasX=jitterX;wasY=jitterY
     R.setRenderTarget(pair[next])
     R.render(filter,screenCam)
     passUniforms.picture.value=pair[next].texture
     next=1-next;count++
   },
   get sample(){return count}
 }
})()
