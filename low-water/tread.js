
// Only the top layer changes as people come and go. A small north-up
// height field follows the eye on whole metre increments. Footfalls stay
// registered to the ground, including while the camera or a horse turns.
// The contact list is short enough to repaint on landing a foot. It costs
// one sampler in the earth shader and no draw calls per visible footprint.
function makeTreads(){
 const limit=768
 const rings={value:Array.from({length:12},()=>new T.Vector4(0,0,-99,0))},ringTime={value:0}
 let lastRing=0
 const sheet=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,stencilBuffer:false})
 const origin=new T.Vector2(4000,4000)
 const field={value:sheet.texture},corner={value:origin},recent=[]
 const stride=new WeakMap(),boston={}
 const stage=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,1)
 const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
 const basis=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
 const weight=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('trackAxis',basis);geometry.setAttribute('weight',weight)
 const surface=new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,
    blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    vertexShader:`
      attribute vec4 trackAxis,weight;
      varying vec3 point;
      varying vec2 press;
      void main(){
        // Local +Y is the toe. Sizes in metres.
        point=vec3(position.xy*weight.xy,weight.z);
        vec2 p=vec2(dot(trackAxis.zw,point.xy),dot(trackAxis.wz*vec2(-1.,1.),point.xy));
        gl_Position=vec4((trackAxis.xy+p)/8.,0.,1.);
        press=vec2(weight.w,weight.y);
      }`,
    fragmentShader:`
      varying vec3 point;
      varying vec2 press;
      void main(){
        float h=abs(point.y),u=abs(point.x),v=point.y;
        float edge=1.,centre=0.,direction=0.;
        if(point.z<1.5){
          // Straight lasts. A shoe's waist barely touches. The heel
          // is square at the breast and rounded at the back.
          float q=point.z<.5?1.02:.917;
          vec2 a=vec2(u,v)*q;
          float heel=max(a.y+.053,max(a.x-.043,length(vec2(a.x,min(a.y+.086,0.)))-.043));
          vec2 toe=vec2(a.x,max(0.,a.y-.087));
          float sole=max(-a.y-.009,max(a.x-.034-.025*smoothstep(-.014,.052,a.y),length(toe)-.055));
          edge=min(heel,sole);
          centre=.16*(1.-smoothstep(-.011,.055,v));
          direction=.5+.5*smoothstep(-.086,.089,v);
          if(point.z>.5)centre+=.13*step(.0,-point.x)*step(v,-.075);
        }else if(point.z<2.5){
          // Rounded toe, open heel and traces of the frog.
          vec2 q=vec2(u,max(0.,v-.001));
          float ring=abs(length(q)-.061+.018*max(0.,-v))-.016;
          float frog=max(max(u-.014+v*.277,v-.032),-.038-v);
          edge=min(max(-.07-v,ring),frog+.009);
          centre=.17;
          direction=.6;
        }else if(point.z>3.5){
          // The ball of a hand pushes more water out than its arch.
          // Wet fingers leave thin tracks with a break at each knuckle.
          float x=point.x;
          float palm=length(vec2(x,v+.014)*vec2(1.,.821))-.047;
          float thumb=length(vec2(x-.047,v+.007-(x-.031)*.76)*vec2(.576,1.))-.014;
          edge=min(palm,thumb);
          for(int i=0;i<4;i++){
             float n=float(i);
             float here=(1.51-n)*(.021+.081*max(0.,v-.021));
             float end=.089-.008*(n-1.)*(n-1.);
             float tip=length(vec2(x-here,v-clamp(v,.021,end)))-.0086;
             edge=min(edge,tip);
          }
          float print=1.-smoothstep(-.006,.005,edge);
          float arch=.61*smoothstep(-.036,-.006,v)*(1.-smoothstep(.004,.021,v))*(1.-smoothstep(.002,.032,u));
          print*=1.-arch-.114*sin(v*208.);
          gl_FragColor=vec4(.877,1.,.025,0.)*print*press.x;
          return;
        }else{
          // Narrow iron tyres leave a raised, soft-edged lip.
          edge=max(u-.0325,h-press.y*.5+.011);
          centre=.18;
          direction=1.;
        }
        float d=(1.-smoothstep(-.013,.012,edge))*(1.-centre);
        float rim=smoothstep(-.006,.007,edge)*(1.-smoothstep(.008,.024,edge));
        if(edge>.024)discard;
        gl_FragColor=vec4(d,d*direction,rim,0.)*press.x;
      }`
 })
 const quad=new T.Mesh(geometry,surface)
 quad.frustumCulled=false;stage.add(quad)
 const clear=new T.Color()
 let next=0,age=-1,day=-1,edited=true,writes=0
 function record(who,x,z,yaw,w,h,shape,strength,born=time){
    const stamp=recent.length<limit?{}:recent[next]
    stamp.u=x;stamp.v=z;stamp.t=born;stamp.x=sin(yaw);stamp.z=cos(yaw)
    stamp.width=w;stamp.span=h;stamp.shape=shape;stamp.strength=strength;stamp.owner=who
    if(Math.abs(x-C.position.x)<13&&Math.abs(z-C.position.z)<13&&!room&&
          (shape!==3||strength>=.615)&&!onSlabs(x,z)){
       const r=rings.value[lastRing=(lastRing+1)%rings.value.length]
       r.set(x,z,born,strength*(shape===3?1.154:shape===2?1.321:1))
    }
    if(x>293&&x<301.3&&z>105&&z<110.4&&(who===boston||who===mount)&&!phase&&!room)greenWash.mark(stamp)
    if(recent.length<limit)recent.push(stamp)
    next=(next+1)%limit
    if(abs(x-origin.x)<9&&abs(z-origin.y)<9)edited=true
 }
 function erase(who){
    for(let mark of recent)if(mark.owner===who)mark.t=-300
    stride.delete(who);edited=true
 }
 function steps(who,u,v,kind='walker',speed=0){
    if(u<670&&v< -6&&v> -105)return
    const watching=kind==='rounds'
    if(!watching&&kind!=='cart'&&who!==boston&&(abs(u-x)>20||abs(v-z)>20))return
    let horse=kind==='horse'||kind==='cart'
    let p=stride.get(who)
    if(!p){
       stride.set(who,{u,v,leg:0,day:journey.day})
       return
    }
    let a=u-p.u,b=v-p.v
    const step=horse?.551+clamp(speed/10)*.501:who===boston?(crouch?.479:keys.ShiftLeft?1.183:.778):watching?.742:.688
    if(a*a+b*b<step*step)return
    const l=hypot(a,b)
    if(l>step+.72||p.day!==journey.day){
       p.u=u;p.v=v;p.day=journey.day
       return
    }
    const q=Math.atan2(a,b)
    const t=step/l
    p.u+=t*a;p.v+=t*b
    if(deck(p.u,p.v)||inMeeting(p.u,p.v)||onSlabs(p.u,p.v)||height(p.u,p.v)<sea-.04)return
    const foot=(++p.leg%2?1:-1),rock=sin(p.leg*5.71+v*2.373)
    const strength=watching?.994:who===boston?.714:horse?.817:.522
    const spread=foot*(horse?.194:.107)+rock*.017
    function place(at,side,gait,q,amount){
       record(who,p.u+side*b/l+at*a/l,p.v-side*a/l+at*b/l,q,.224,.367,gait,amount)
    }
    if(horse){
       place(0,spread,2,q+.047*rock,strength)
       place(-.191+.087*rock,spread*.912,2,q-.037*rock,strength*.713)
    }else place(0,spread,watching?1:0,q+foot*.083+rock*.044,strength)
 }
 function cart(dray,u,v,yaw,delta,speed,axle){
    const a=sin(yaw),b=cos(yaw)
    if(abs(u-x)>23||abs(v-z)>23)return
    steps(dray,u-a*axle,v-b*axle,'cart',speed)
    const p=stride.get(dray)
    if(!p)return
    if(p.axle&&hypot(u-p.axle[0],v-p.axle[1])<.258)return
    if(p.axle&&delta){
       for(let s of [-.706,.706]){
         const [m,n,q]=p.axle,dx=m+s*cos(q),dz=n-s*sin(q)
         const ex=u+s*b,ez=v-s*a
         const span=hypot(ex-dx,ez-dz)
         if(span>.006&&span<.83)record(dray,(dx+ex)*.5,(dz+ez)*.5,Math.atan2(ex-dx,ez-dz),.133,span+.051,3,.69)
       }
    }
    p.axle=[u,v,yaw]
 }
 function wipe(){
    recent.length=next=0;edited=true
    for(const r of rings.value)r.z=-99
 }
 function draw(){
    ringTime.value=time
    const xx=C.position.x,zz=C.position.z
    if(day!==journey.day||age>time){
       if(day>=0)wipe()
       day=journey.day
    }
    const shifted=abs(xx-origin.x)>1||abs(zz-origin.y)>1
    if(!edited&&!shifted&&(time-age<1.67||!writes))return
    edited=false;age=time
    if(shifted)origin.set(Math.round(xx),Math.round(zz))
    writes=0
    for(let mark of recent){
       const u=mark.u-origin.x,v=mark.v-origin.y
       if(abs(u)>8.52||abs(v)>8.52)continue
       const old=time-mark.t
       const strength=mark.strength*smooth(1-old/94)
       if(strength<.031)continue
       basis.setXYZW(writes,u,v,mark.z,mark.x)
       weight.setXYZW(writes,mark.width,mark.span,mark.shape,strength)
       writes++
    }
    geometry.instanceCount=writes
    const target=R.getRenderTarget()
    R.getClearColor(clear);const alpha=R.getClearAlpha()
    R.setRenderTarget(sheet);R.setClearColor(0,0)
    if(writes){
      basis.needsUpdate=weight.needsUpdate=true
      R.render(stage,cam)
    }else R.clear(true,false,false)
    R.setClearColor(clear,alpha);R.setRenderTarget(target)
 }
 function reading(who){
    if(pitch>-.37||!(keys.KeyW||keys.ArrowUp))return false
    const d=clamp((crouch?.94:1.51)/Math.tan(-pitch),.45,3.72)
    const u=x-sin(yaw)*d,v=z-cos(yaw)*d
    for(let i=recent.length-1;i>=0;i--){
      const a=recent[i]
      if(a.owner===who&&time-a.t<18&&(a.u-u)**2+(a.v-v)**2<1.27)return true
    }
    return false
 }
 return {draw,field,corner,rings,ringTime,steps,cart,erase,wipe,boston,record,reading}
}
const tread=makeTreads()

