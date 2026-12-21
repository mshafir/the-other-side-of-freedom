// Fenn has paid for his supper but left one onion behind. Step in to
// catch it as it flies, recover it where it actually rolls, or simply watch.
// No inventory item or reward. Both men remember how they got it back.
function oneMoreOnion(){
 const plant=groupAt(S)
 const flesh=new T.MeshStandardMaterial({color:0xe39a4e,roughness:.592,side:T.DoubleSide})
 flesh.customProgramCacheKey=()=> 'onion-layers'
 flesh.onBeforeCompile=s=>{
    s.fragmentShader='varying vec2 strata;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float k=strata.x+.003*sin(strata.y*12.+41.*strata.x);
      float scale=sin(78.54*k)+.71*sin(207.34*k+cos(strata.y*8.1))+.44*sin(641.*k);
      float papery=.76+.138*scale+.047*sin(3761.*k);
      diffuseColor.rgb*=mix(vec3(.643,.413,.208),vec3(1.32,1.51,1.657),smoothstep(.02,.287,strata.y))*(1.-.47*smoothstep(.81,.96,strata.y))*papery;
    `)
    s.vertexShader='varying vec2 strata;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstrata=uv;')
 }
 const bulb=skin(plant,(u,v)=>{
    const t=PI*(v-.5),a=u*tau
    const r=.0631*cos(t)*(.942-.172*sin(t)+.009*sin(a*12))
    return [r*cos(a),.056*sin(t)+.017*Math.max(0,t-1)**2,r*sin(a)]
 },42,27,flesh)
 bulb.castShadow=false
 const leaves=new T.MeshStandardMaterial({color:0xb68543,side:T.DoubleSide})
 for(let k=0;k<9;k++){
   const a=k*2.392
   skin(plant,(u,v)=>{
     const t=.009+.009*v*v,r=u-.5
     const h=a+v*.44
     return [cos(h)*t+.015*r*sin(h),.049+(.041+.018*sin(k*11))*v,sin(h)*t-.016*r*cos(h)]
   },3,5,leaves)
   spoolCable(plant,[[0,-.051,0],[cos(a)*.012,-.054,sin(a)*.012],[.018*cos(a),-.061+sin(k*11)*.008,.018*sin(a)]],.0014,leaves,5)
 }
 joinByMaterial(plant,leaves)
 plant.traverse(o=>o.castShadow=false)
 const shade=groupAt(S)
 softSpot(shade,0,0,.245,.226,.003,.762)
 const hand=groupAt(S)
 hand.userData.tuck={value:.39}
 const cuff=makeFist(hand,'palm')
 hand.traverse(o=>o.castShadow=false)
 plant.visible=hand.visible=shade.visible=false
 let d=null
 const place=plant.position,front=new V(0,0,-1)
 function finish(){
    if(d){
       d.buyer.gear.fold.value=0
       for(let g of [d.buyer,d.seller])for(let j=0;j<2;j++)g.gear.grip(j,null,0)
    }
    plant.visible=hand.visible=shade.visible=false;d=null
 }
 function change(q){
    d.state=q;d.since=time
 }
 function remember(kind){
    const c=journey.marketCatch={kind,high:kind==='air',caught:!!d.intercepted,drops:d.falls}
    journey.comments.rootFree=true
    return c
 }
 function inHand(g){
    const p=g.group.position
    const selling=g===d.seller
    return new V(selling?.214:0,g.h*(selling?.749:.676),selling?.519:.471).applyAxisAngle(up,g.yaw).add(p)
 }
 function throwNow(start,end,span,outcome){
    change('flying')
    d.span=span;d.from=start.clone();d.end=end.clone()
    d.outcome=outcome
    d.energy=0
    d.throwAt=time
    rustle(1326,.134,.076,.013,soundPlace(start.x,start.z)*.71)
 }
 function bounce(position,speed,age){
    change('rolling')
    d.speed=speed
    d.atRest=0
    d.falls++
    d.bumps=0
    plant.visible=true
    place.copy(position)
    shade.visible=true
    d.groundSince=time
    d.rollAge=age
 }
 function bearing(g){
    if(!d)return null
    const s=d.state
    if(s==='rolling'||s==='stoop')return [d.walkAway?.x??place.x,d.walkAway?.z??place.z]
    if(s==='held'||s==='taking'||s==='returning')return [x,z]
    if(s==='done'&&d.player)return [x,z]
    if(s==='offered')return [x,z]
    if(s==='flying'&&d.player&&g===d.buyer)return [d.from.x,d.from.z]
    return null
 }
 function pose(g){
    if(!d)return
    const t=time-d.since,F=g===d.buyer,s=d.state
    let point=null,k=0,grab=1
    const out=inHand(g)
    if(F)g.gear.fold.value=d.fold||0
    if(!F){
      if(s==='offer'){
         point=place;k=d.takingBack?1:smooth(t*2.461)
      }else if(s==='flying'&&!d.player){
         point=d.from.clone();point.y+=.232*smooth(t*5.0)
         k=1-smooth((t-.038)*2.684)
       }else if(d.target===g&&(s==='returning'||s==='offered'||s==='flying')){
         point=out;k=smooth((time-d.reachAt-.04)*3.56)
      }
    }else if(s==='offer'||s==='flying'&&!d.player){
       point=out.clone()
       k=s==='flying'?1:smooth((t-.239)*2.83)
       if(s==='flying'&&!d.sure){
          const miss=smooth((t-d.span+.16)*5.1)
          point.y-=miss*.242
          point.x+=miss*.123
       }
    }else if(s==='rolling'){
       point=out.clone();k=1-smooth(t*2.7)
       point.y-=.244+t*.136;point.x+=.16
    }else if(s==='taking'||s==='held'||s==='returning'||s==='flying'&&d.player){
       point=out.clone();k=s==='taking'?smooth(2.41*t):1
       if(s==='held')point.y+=.033*sin(t*4.41)
       if(d.target!==g&&s==='flying')k=1-smooth(t*2.42)
    }else if(s==='stoop'){
       point=place.clone()
       point.y-=.014
       k=d.raise?1:smooth(((d.fold||0)-.166)*1.194)
    }else if(s==='offered'&&d.target===g){
       point=out;k=1
    }else if(s==='done'){
       point=place;k=1-smooth((t-1.189)*2.098)
    }
    for(let i=0;i<2;i++){
       if(!point||!k||!F&&i){g.gear.grip(i,null,0);continue}
       const pos=point.clone().sub(g.group.position).applyAxisAngle(up,-g.yaw)
       const closed=s==='done'||s==='stoop'
       const wide=closed?.068:s==='rolling'?.219:.138-smooth((t-.131)/.363)*(d.player&&d.target===g?.068:0)
       if(F){
          pos.x=(closed?1:.33)*pos.x+(i?-1:1)*wide
          pos.y-=.018
       }else{pos.y-=.044;pos.z-=.018}
       g.gear.grip(i,pos,k,.884,F?s==='stoop'?-1.16+1.28*(d.raise||0):.191:.27,-.41)
    }
 }
 function reachHand(q,pull=.0){
    const a=sin(time*1.822),f=prefs.still?0:1
    const side=.171-.124*q
    const local=new V(side+.005*a*f,-.154+.148*q-.335*pull+.008*sin(moveTime)*f,-.361-.241*q)
    hand.position.copy(local).applyQuaternion(C.quaternion).add(C.position)
    hand.rotation.set(.223-.24*q,-.187+.081*q,-HALF-.233+.096*q,'YXZ')
    hand.quaternion.premultiply(C.quaternion)
    sleeveToElbow(hand,cuff,fromEyes(.362,-.43,.056),.477)
    return new V(-.048,.002,-.027).applyQuaternion(hand.quaternion).add(hand.position)
 }
 function pickUp(flying){
    if(!d||!['rolling','flying'].includes(d.state))return
    d.player=true
    d.offGround=!flying
    if(flying)d.intercepted=true
    d.grab=place.clone()
    change('taking')
    d.reachAt=null
    shade.visible=false
    rustle(2306,.166,.156,.01)
    cue('thunk',.147,.142,1.643)
    if(flying)speech('rootGrab','rootGrab2')
    else speech(...(d.falls>1?['rootThere']:['rootTake','rootTake2']))
 }
 function sights(g){
    front.set(0,0,-1).applyQuaternion(C.quaternion)
    const aim=inHand(g).sub(C.position)
    const len=aim.length()
    const facing=front.dot(aim.normalize())
    return len>7||facing<0?false:facing>Math.cos(Math.atan2(.434+.026*len,len))
 }
 function give(g){
    if(!d||d.state!=='held'||g!==d.buyer&&g!==d.seller)return false
    d.target=g
    d.startHand=place.clone();d.reachAt=time
    change('returning')
    return true
 }
 function arcTo(g){
    const target=inHand(g)
    const range=hypot(target.x-place.x,target.z-place.z)
    if(range<1.021&&dist(g.x,g.z)<1.598){
       d.target=g;d.startPoint=place.clone()
       d.short=true
       change('offered')
       return
    }
    // Keep the return throw under the linen if Boston stands by the counter.
    throwNow(place,target,clamp(.275+.097*range,.387,g===d.seller?.626:.954),g===d.seller?'over':'taken')
 }
 function use(){
    if(!d||room||activity||fieldMap||transition)return false
    if(d.state==='held'){
       if(sights(d.buyer))return give(d.buyer)
       if(sights(d.seller))return give(d.seller)
       const g=d.buyer
       if(dist(g.x,g.z)<1.096&&inView(g.x,g.z,.793))return give(g)
       d.startHand=place.clone();d.reachAt=time;d.target=null
       change('returning')
       return true
    }
    if(d.state==='flying'&&!d.player||d.state==='offer'){
       const g=d.buyer,h=d.seller
       if(Math.min(dist(g.x,g.z),dist(h.x,h.z))>4.51||
          !inView(place.x,place.z,.356)&&!inView(h.x,h.z,.61))return false
       d.reachAt=time
       return true
    }
    return d.state==='taking'||d.state==='returning'||d.state==='offered'
 }
 function downhill(dt){
    const s=d.speed
    const du=place.x,dv=place.z
    let a=du+s.x*dt,b=dv+s.z*dt
    if(!free(a,dv)||a<129.831||a>141.789){s.x*=-.554;a=du}
    if(!free(a,b)||b<50.511||b>56.607){s.z*=-.588;b=dv}
    const h=height(a,b)+.056
    s.y-=9.81*dt
    place.set(a,place.y+s.y*dt,b)
    if(place.y<=h&&s.y<0){
       place.y=h
       const hit=-s.y
       if(hit>.841){
          cue('thunk',clamp(hit*.051,.059,.294),soundPlace(a,b),1.287+Math.min(d.bumps,3)*.144)
          rustle(831,.087,.064)
          d.bumps++
       }
       s.y=hit>.41?hit*.362:0
       const r=s.y?.71:Math.max(0,1-4.92*dt)
       s.x*=r;s.z*=r
       if(!d.bounced&&!listening()){
          d.bounced=true
          speech('rootFall','rootFall2')
       }
       if(abs(s.x)+abs(s.z)<.034&&s.y<.022)d.atRest+=dt
    }
    plant.rotation.z-=dt*s.x/.064
    plant.rotation.x+=dt*s.z/.064
    shade.position.set(a,h-.055,b)
    shade.visible=place.y<h+.35
 }
 function beginWith(t){
    d={buyer:t.visitor,seller:t.host,scene:t,state:'offer',since:time,
       player:false,intercepted:false,sure:false,reachAt:null,falls:0}
    hand.visible=shade.visible=false
    plant.visible=true
    const g=t.host
    d.first=new V(-.099,1.224,.511).applyAxisAngle(up,g.yaw).add(g.group.position)
    place.copy(d.first)
 }
 function succeed(){
    change('done')
    d.caughtAt=place.clone()
    d.player=true
    if(d.short){
       remember('given')
       speech('rootSoft')
    }else{
       remember('air')
       speech('rootHold','rootHold2','rootSafe')
    }
    cue('thunk',.159,soundPlace(place.x,place.z),1.23)
    rustle(928,.145,.126)
 }
 function tick(t,dt){
    if(!d){
       if(t.step<4&&listening())return false
       beginWith(t)
    }
    if(d.scene!==t){finish();return false}
    const s=d.state,p=time-d.since,g=d.buyer,h=d.seller
    if(s==='done'){
       // Catch, take the weight in both hands, then slip the bulb away.
       const put=smooth((p-.486)*1.302)
       const low=new V(-.047*put,1.183-.211*put,.428-.39*put).applyAxisAngle(up,g.yaw).add(g.group.position)
       place.copy(d.caughtAt).lerp(low,smooth(p*7.384))
       plant.visible=p<1.133
       return p>1.706&&!listening()
    }
    if(s==='offer'){
       const k=smooth(p*1.846)
       place.copy(d.first).lerp(inHand(h),k)
       place.y+=.17*sin(k*PI)-.118*sin(PI*smooth((p-.6)/.417))
       if(p>1.096){
          const aim=inHand(g)
          aim.x-=.12
          throwNow(place,aim,.673,'spill')
       }
    }
    if(s==='flying'){
       const f=clamp(p/d.span)
       if(d.player&&d.target)d.end.copy(inHand(d.target))
       place.copy(d.from).lerp(d.end,f)
       place.y+=4.905*f*(1-f)*d.span*d.span
       plant.rotation.z+=dt*5.711
       if(f>=1){
          if(d.outcome==='taken'){succeed();return false}
          if(d.outcome==='over'){
             d.first=place.clone()
             d.player=false;d.takingBack=true;d.reachAt=null
             change('offer')
             speech('rootOver','rootOver2')
             return false
          }
          bounce(place.clone(),new V(-1.374,-.958,1.277),0)
       }
    }
    if(s==='rolling'){
       if(!d.atRest)for(let i=0,n=Math.ceil(dt/.012);i<n;i++)downhill(dt/n)
       if(p>7.62&&d.atRest&&!d.found&&!listening()){d.found=true;sayHere(g,'rootFind')}
       if(p>20.173&&d.atRest&&!listening()){
          d.collect=true;d.walkAway=place.clone()
          d.stand=hypot(g.x-place.x,g.z-place.z)
          change('stoop')
       }
    }
    if(s==='held'){
       if(dist(g.x,g.z)>5.76&&!d.hurry&&!listening()){d.hurry=true;sayHere(g,'rootHurry')}
       if(p>9.461&&!d.help&&!listening()){
          d.help=time
          if(d.falls<2){
             const a=g.x-.653*sin(g.yaw),b=g.z-.653*cos(g.yaw)
             if(free(a,b)&&!nearWheels(a,b)&&!horseInWay(a,b))d.back=[a,b]
          }
          sayHere(g,d.falls>1?'rootFeet':d.back?'rootBack':'rootHim')
       }
       if(p>24.122&&!d.hint&&!listening()){d.hint=true;sayHere(h,'rootHand')}
       if(dist(g.x,g.z)>7.768){
          // Set it down if Boston leaves the market. Never wrench the
          // hand toward an unseen person to finish the scene for him.
          d.walkAway=place.clone()
          d.walkAway.y=height(place.x,place.z)+.057
          d.lower=place.clone()
          change('lettingGo')
       }
    }
    if(s==='returning'&&p>.203){
       if(d.target)arcTo(d.target)
       else{
          const vec=new V(0,0,-1).applyQuaternion(C.quaternion)
          const here=place.clone()
          if(here.z<50.511||here.z>56.607||place.distanceTo(g.group.position)<1.17||d.falls>=2)arcTo(g)
          else{
             speech('rootDrop')
             bounce(here,new V(2.707*vec.x,.617+Math.max(0,vec.y),2.707*vec.z),0)
          }
       }
    }
    if(s==='offered'){
       place.copy(d.startPoint).lerp(inHand(d.target),smooth(p/.378))
       if(p>.389){
         if(d.target===h){
            d.first=place.clone();d.player=false;d.takingBack=true;d.reachAt=null;change('offer')
            speech('rootOver')
         }else succeed()
       }
    }
    if(s==='lettingGo'){
       place.copy(d.lower).lerp(d.walkAway,clamp(p*p*3.448))
       if(p>.542){
          cue('thunk',.135,soundPlace(place.x,place.z))
          remember('left');return true
       }
    }
    if(s==='stoop'&&d.nearAt!=null){
       const age=time-d.nearAt
       const raise=d.raise=smooth((age-.827)*1.147)
       d.fold=smooth((age-.045)*1.526)*(1-raise)
       if(raise>0){
          shade.visible=false
          place.copy(d.walkAway).lerp(inHand(g),raise)
          place.y+=.036*sin(PI*raise)
          if(!d.seen){
             d.seen=true
             sayHere(g,'rootKeep')
             rustle(2142,.113,.072)
          }
          if(raise>=1){
             d.caughtAt=place.clone()
             remember('left');change('done')
          }
       }
    }
    return false
 }
 function shift(g,dt){
    if(!d||g!==d.buyer)return false
    if(d.state==='stoop'&&d.nearAt==null){
       const u=d.walkAway.x,v=d.walkAway.z,l=hypot(g.x-u,g.z-v)
       if(l>.392&&time-d.since<4.7&&dist(g.x,g.z)>.522){
          const walk=movePerson(g,u,v,Math.min((l-.377)/Math.max(.001,dt),1.353),dt)
          if(walk)return true
       }
       d.nearAt=time
    }
    if(d.state==='held'&&d.back&&time-d.help>1.372){
       const [u,v]=d.back
       const a=g.yaw,walk=movePerson(g,u,v,.862,dt)
       g.yaw=a
       if(!walk)d.back=null
       return walk
    }
    return false
 }
 function dip(){
    if(!d||d.state!=='taking'||!d.offGround||prefs.still)return 0
    return .552*sin(PI*smooth((time-d.since)/.965))
 }
 function present(dt){
    if(!d)return
    const p=time-d.since,s=d.state
    const ours=['held','taking','returning','offered'].includes(s)
    const rising=!d.player&&(s==='flying'||s==='offer')&&d.reachAt!=null&&time-d.reachAt<1.413
    const swing=d.reachAt==null?5:time-d.reachAt
    hand.visible=ours||rising||swing<.493
    if(s==='rolling'&&dist(place.x,place.z)<2.309&&!blocked(x,z,place.x,place.z)){
       reach(place.x,place.y,place.z,.391,()=>pickUp(false))
    }
    if(hand.visible){
       pocket.fold();pocket.set.visible=false
       staff.visible=offering.visible=marketGift.visible=handCup.visible=false
       const pull=ours||rising?0:smooth((swing-.249)/.197)
       const q=rising?smooth(swing/.204):s==='taking'?1-smooth(p/.476):s==='returning'||swing<.586?smooth(swing/.157):0
       const target=reachHand(q,pull)
       if(s==='taking'){
          const rise=d.offGround?smooth((p-.311)/.638):smooth(p/.401)
          const delta=d.grab.clone().sub(target)
          if(d.offGround){
             // Reach down toward the bulb before it leaves the ground.
             const follow=smooth(p/.304)*(1-rise)
             hand.position.addScaledVector(delta,Math.min(.684,.466/Math.max(.02,delta.length()))*follow)
             sleeveToElbow(hand,cuff,fromEyes(.362,-.43,.056),.529)
             shade.visible=p<.361
          }
          place.copy(d.grab).lerp(target,rise)
          if(rise>=1)change('held')
       }else if(s==='held'||s==='returning')place.copy(target)
       else if(rising&&s==='flying'&&target.distanceTo(place)<.792){
          pickUp(true)
       }
    }
    if(!d.player&&s==='flying'&&dist(place.x,place.z)<2.188)
       reach(place.x,place.y,place.z,.649,()=>{if(d)d.reachAt=time})
    if(ours){
       contacts.length=0
       action=null
       if(s==='held'){
          for(let g of [d.buyer,d.seller]){
             const at=inHand(g)
             if(dist(g.x,g.z)<7.23)reach(at.x,at.y,at.z,.549,()=>give(g))
          }
       }
    }
 }
 return {tick,pose,finish,shift,dip,contacts:present,use,give,bearing,see:()=>d,plant,hand}
}
const onionThrow=oneMoreOnion()
