// Walk up to a person or look down at the object in their hands. A small
// demonstration stays in the street with the original worker and the object.
// Shared pointing uses the same cursor in a captured or an open browser.
const showingSeed=seed
function localPoint(o,x=0,y=0,z=0){return o.localToWorld(new V(x,y,z))}
function fingertipsAt(a,where,flip=false,amount=1,extra=0){
 const q=C.quaternion.clone().multiply(new T.Quaternion().setFromEuler(
    new T.Euler(.237,flip?-.829:.918,(flip?-.11:.141)+extra,'YXZ')))
 pinchAt(flip?leftPull:rightPull,flip?leftCloth:rightCloth,where,q,amount,flip)
}
function shownAt(a,spots){
  const dot=$('finger')
  const mouse=a.hand
  a.hover=null;action=null
  dot.hidden=!!(a.locked||a.back||a.t<.48||a.finishing)
  if(dot.hidden)return
  let score=1
  for(const [key,p,r]of spots){
     const q=p.clone().project(C),dx=(mouse.x-q.x)*C.aspect,dy=mouse.y-q.y
     const d=hypot(dx,dy)/r
     if(d>=score)continue
     a.hover=key
     score=d
  }
  if(a.hover!=null)action=()=>{if(a===activity&&!a.back)a.choose(a.hover)}
  dot.style.left=50+50*mouse.x+'%'
  dot.style.top=50-50*mouse.y+'%'
  dot.className=(a.hover!=null?'contact ':'')+(a.grip?'grip':'')
}
function moveOver(a,dt){
  const x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)
  const y=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)
  a.hand.x=clamp(a.hand.x+x*dt*1.33/C.aspect,-.985,.985)
  a.hand.y=clamp(a.hand.y+y*dt*1.33,-.985,.985)
}
function tryHolding(f,demo){
  if(activity||tailWatch||transition||inSaddle()||escortActive())return
  const g=f.g
  const initial=C.position.clone(),rotation=C.quaternion.clone(),look=new T.Matrix4()
  const head=new T.Quaternion()
  const a={
    kind:f.g.key+'Hand',streetAt:g,table:true,hand:new T.Vector2(),from:[x,z,yaw,pitch],low:crouch,
    onAim(){if(this.spots)shownAt(this,this.spots())},
    onStart(){
       looseEnds.visible=true;leftPull.visible=rightPull.visible=false
       document.body.classList.add('atbench')
       this.begin?.()
    },
    putBack(){this.back??=time},
    undo(){this.putBack()},
    onEnd(done){
       looseEnds.visible=false;f.show=undefined
       f.dip=0;g.gaze=time+1.673
       this.finish?.(done)
       C.position.copy(initial);C.quaternion.copy(rotation);C.updateMatrixWorld(true)
    },
    tell(...ids){
       if(!listening())sayHere(g,...ids)
       else{converse(...ids);g.gaze=time+4.331}
    },
    tick(dt){
       f.show=1;f.task(false,dt,1.9)
       const leave=this.back==null?0:time-this.back
       this.weight=smooth(this.t*1.931)*(1-smooth(leave*1.951))
       if(leave>.54){endActivity(true);return}
       g.gaze=time+1.117;f.dip=.231*this.weight
       faceVisitor(g,dt,1.82)
       const [a,h,b,r,lift]=this.focus
       let close=Math.max(r,r*.862/C.aspect)
       const eye=localPoint(g.group,a,h+lift*close,b+close)
       const centre=localPoint(g.group,a,h,b)
       C.position.lerpVectors(initial,eye,this.weight)
       C.quaternion.slerpQuaternions(rotation,head.setFromRotationMatrix(look.lookAt(eye,centre,up)),this.weight)
       C.updateMatrixWorld(true)
       moveOver(this,dt)
       this.advance(dt)
       this.onAim()
    }
  }
  demo(a,f,g)
  startActivity(a)
}
function offerAt(id,spot,radius,demo,when=()=>true){
 const f=locals[id].daily,g=f.g
 f.touch=d=>{
    if(d>2.56||activity||tailWatch||!when()||!f.goods.visible||
       abs(normTurn(g.yaw-Math.atan2(x-g.x,z-g.z)))>1.47)return
    let p=localPoint(f.goods,...spot)
    reach(p.x,p.y,p.z,radius,()=>tryHolding(f,demo))
 }
}

// A hank with a slipped binding. There are two purchase points. Taking
// hold of the loop seats the binding, drawing on the tail spills the loop.
function smallHemp(){
 const twist=painted((g,w,h)=>{
    g.fillStyle='#9a7041';g.fillRect(0,0,w,h)
    for(let j=-12;j<18;j++)for(let k=0;k<12;k++){
       const x=(j+k*.069)*w/12
       g.beginPath();g.moveTo(x,0);g.lineTo(x-w/3,h)
       const b=.853+.353*sin(k*.318)+.041*cos(k*1.93+j)
       g.strokeStyle='rgb('+[190,154,105].map(v=>v*b|0).join(',')+')'
       g.lineWidth=3.82;g.stroke()
    }
    for(let j=0;j<1723;j++){
      const x=w*rand(),y=h*rand(),r=rand()*.242+.015,b=rand()*7.5
      g.lineWidth=.39+rand()*1.132
      g.strokeStyle=j%3?'#36241847':'#fae8ba7b'
      g.beginPath();g.moveTo(x,y)
      g.quadraticCurveTo(x-r*w*.17+b,y+r*h*.39,x-r*w*.3333,y+r*h);g.stroke()
    }
    fleck(g,w,h,12341)
 },512,256)
 twist.wrapS=twist.wrapT=T.RepeatWrapping
 return new T.MeshStandardMaterial({color:0xffedc6,map:twist,bumpMap:twist,bumpScale:.0021,roughness:.813})
}
const bindingHemp=smallHemp()
for(const [i,p] of locals.kitty.daily.turns.entries()){
  p.material=bindingHemp.clone();p.material.color.setHex(i?0xb79876:0xe2cbab)
}
function pullThread(p,m,n,r){
 const geo=new T.CylinderGeometry(1,1,1,10,n,true)
 const {position:pos,normal:norm,uv}=geo.attributes
 const path=new T.CatmullRomCurve3()
 const o=mesh(geo,m,p)
 o.receiveShadow=true;o.castShadow=false;o.frustumCulled=false
 const axis=new V(),h=new V(),k=new V(),point=new V(),end=new V(),side=new V()
 return points=>{
   path.points=points.map(a=>new V(...a))
   let d=0
   h.set(0,0,1)
   for(let i=0;i<=n;i++){
     const t=i/n
     path.getPoint(t,point);path.getTangent(t,axis)
     if(i)d+=point.distanceTo(end)
     end.copy(point)
     k.crossVectors(h,axis).normalize();h.crossVectors(axis,k).normalize()
     for(let j=0;j<=10;j++){
       const id=i*11+j,a=tau*j/10
       side.copy(h).multiplyScalar(cos(a)).addScaledVector(k,sin(a))
       const w=r*(1+.038*sin(d*369+a*3))
       pos.setXYZ(id,point.x+side.x*w,point.y+side.y*w,point.z+side.z*w)
       norm.setXYZ(id,side.x,side.y,side.z)
       uv.setXY(id,d*4.26,j*.075)
     }
   }
   pos.needsUpdate=uv.needsUpdate=norm.needsUpdate=true
 }
}
function addBinding(p){
 const wind=pullThread(p,bindingHemp,82,.0088),loose=pullThread(p,bindingHemp,48,.0085)
 const tag=groupAt(p)
 const wax=new T.MeshStandardMaterial({color:0xaf7134,roughness:.783})
 for(let i=0;i<4;i++)bit(tag,coinShape,wax,0,.004*i,0,.0098,.0035,.0098)
 for(let i=1;i<=9;i++){
    const a=i*2.4,x=.008*cos(a),z=.008*sin(a)
    threadLine(tag,x*.416,-.001,z*.416,1.62*x,-.021-.006*cos(a*3.721),1.62*z,.0052,bindingHemp)
 }
 joinByMaterial(tag,wax);joinByMaterial(tag,bindingHemp)
 const eyelet=groupAt(p)
 laidCord(eyelet,bindingHemp,[[.096,-.103,.036],[.06,-.155,.078],[.028,-.173,.079],[-.032,-.158,.067],[-.03,-.127,.069],[0,-.114,.063],[.065,-.101,.034]],.0091,30)
 const loop=new V(),tip=new V(),lastPoint=new V()
 let value,hard,so
 function set(amt=0,seated=0,spent=0){
    if(value===amt&&hard===seated&&so===spent)return
    value=amt;hard=seated;so=spent
    const roll=smooth(amt*1.093)
    const size=.989-.893*roll+.271*seated
    const left=.154*size,depth=.123*size,base=-.151
    const under=base-depth-sin(amt*PI)*.011
    const split=smooth(spent*4.58)
    const contact=[-.012,base+.008,.059]
    const loopEnd=[.017-.084*split,base-.003-.022*split,.087]
    eyelet.rotation.z=.036*seated+.284*split
    eyelet.visible=split<.99
    loop.set(-left-.003,under,.104)
    const shapes=[
       [.022,-.077,.016],[-.036,-.112,.056],contact,
       [-.034-left*.679,base-depth*.144,.104],[-left-.036,base-depth*.544,.113],
       [-left-.028,under+.013,.107],loop.toArray(),
       [-.002-left*.47,under+.013,.107],[-.006-left*.051,base-.024,.095],loopEnd
    ]
    for(let i=1;i<shapes.length;i++){
       const q=i/9
       const [u,v,w]=shapes[i]
       shapes[i]=[
         u+split*(-.013-.084*q-.109*sin(6*q+spent*8)*q*(1-spent)-u),
         v+split*(-.082-.323*q+.14*q*(1-spent)-v),
         w+split*(.071+.13*q*(1-spent)-w)
       ]
    }
    wind(shapes)
    const a=.154+.048*sin(amt*PI)+.028*amt+spent*.067
    const b=-.292+amt*.416-.011*seated+spent*.064
    const c=.127+.036*amt+.039*spent
    tip.set(a,b,c)
    const mid=[.107+.060*amt,.53*b-.054-.011*sin(amt*PI),.117+.045*amt]
    const trail=[a-.006-.015*amt,b-.034*(2*amt-1),c-.006]
    const src=split>.01?shapes.at(-1):loopEnd
    loose([src,[.055+.02*amt,-.159+.044*amt,.094],mid,trail,tip.toArray()])
    tag.position.copy(tip)
    tag.quaternion.setFromUnitVectors(up,lastPoint.set(...trail).sub(tip).normalize())
 }
 set()
 return {loop,tip,set}
}
const demonstrationKnot=addBinding(locals.kitty.daily.goods)
function fingerRope(a,f,g){
 const coil=f.goods,bind=demonstrationKnot
 let failed=0,pull=0,slip=0,jerk=0,grasp=0,passed=false,side,originY=0,miss=0
 const spot=v=>localPoint(coil,v.x,v.y,v.z)
 a.focus=[.116,1.112,.514,.556,.151]
 a.hint='Take hold of the short end with E or the mouse. Still holding, lift it past Kitty’s hand. Space lets go.'
 a.spots=()=>[[0,spot(bind.loop),.292],[1,spot(bind.tip),.251]]
 a.begin=()=>{
    if(journey.seen.bight)a.tell('coilBack')
    else a.tell('coilOffer',...(tale('sail').complete?[]:['coilShow']))
 }
 a.choose=k=>{
    if(passed||a.grip)return
    side=k;originY=a.hand.y;a.grip=true
    rustle(944,.157,.107)
 }
 a.finish=()=>{
    bind.set()
    if(passed&&journey.seen.bight===1&&!journey.seen.bightTalk){
       journey.seen.bightTalk=true
       a.tell('coilLoose','coilTease','coilBoat')
    }
 }
 a.advance=dt=>{
    const held=(holding||keys.KeyE)&&a.grip&&!a.back
    if(!held&&!passed){
       if(a.grip&&side&&pull<.328&&++miss===1&&!listening())a.tell('coilUp')
       a.grip=false
    }
    if(held&&!passed){
       if(!side){
          failed=Math.min(.56,failed+dt)
          if(failed>.38&&!a.wrong){
             a.wrong=true
             a.tell('coilLoop')
             cue('creak',.12,-.212,1.41)
          }
       }else{
          failed=0
          const to=clamp((a.hand.y-originY)*.99*Math.max(1,.842/C.aspect))
          const inc=clamp(to-pull,-2.5*dt,1.912*dt)
          pull+=inc
          if(inc>.006&&time>(a.next||0)){
             a.next=time+.218;rustle(1219+pull*796,.214,.126)
          }
          if(pull>.841){
             passed=true;a.locked=true
             journey.seen.bight=(journey.seen.bight||0)+1
             cue('creak',.086,0,1.886);rustle(2831,.364,.173,.146)
          }
       }
    }else if(!passed){
       failed=Math.max(0,failed-dt)
       pull=Math.max(0,pull-2.51*dt)
    }
    if(passed){
       pull=Math.min(1,pull+dt*1.83)
       slip=clamp(slip+dt*1.26)
       if(slip>=1)a.putBack()
    }
    jerk=smooth(failed*2.95)*(1-smooth((failed-.348)*4.47))
    bind.set(pull,jerk,slip)
    grasp+=((held||passed?1:0)-grasp)*clamp(dt*13)
    if(!side&&held&&failed>.49)a.grip=false
    fingertipsAt(a,spot(side?bind.tip:bind.loop),!side,grasp*a.weight,.256*pull)
 }
}
offerAt('kitty',[.015,-.197,.077],.319,fingerRope)
seed=showingSeed
