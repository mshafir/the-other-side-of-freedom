
// A lift home is not a jump on the map. Move to the step, let the cart
// carry the player, and give back the same street at a safe stopping spot.
function stepClear(d){
 const c=cos(d.yaw),s=sin(d.yaw)
 for(let r of [1.385,1.629,1.962,2.433,2.93])for(let side of [1,-1]){
    for(let k of [-.913,-.33,-1.414,.527,1.72,2.31]){
       const a=d.u+c*r*side+s*k,b=d.v-s*r*side+c*k
       if(ridingHorse.visible&&mareGap(a,b)<.881||!free(a,b)||solid(a,b,.355)||inWayOfBench(a,b)||gapToCart(d,a,b)<.442)continue
       if(roadCarts.some(f=>f!==d&&f.root.visible&&gapToCart(f,a,b)<.469))continue
       if(townsfolk.some(g=>g.group.visible&&hypot(a-g.x,b-g.z)<.656))continue
       if(blocked(a,b,d.u,d.v,true))continue
       return [a,b,d.yaw-.585*side,-.16]
    }
 }
 // Still on the same street. At a narrow pinch go to the road behind
 // the tailboard instead of stepping through a wall.
 for(let i=2;i<12;i+=.43){
   const at=progressOf(d,-i)
   if(free(at.u,at.v)&&(!ridingHorse.visible||mareGap(at.u,at.v)>.875)&&!roadCarts.some(f=>gapToCart(f,at.u,at.v)<.432))return [at.u,at.v,d.yaw,-.196]
 }
 return [d.u,d.v,d.yaw,-.16]
}
function stepUp(d){
 if(activity||phase||room||tailWatch||escortActive()||inYard)return
 const west=d.west,log=cartRecord(d)
 const origin=C.position.clone()
 let fromYaw=yaw,fromPitch=pitch
 const ride={kind:'lift',cart:d,distance:0,interact:true,record:log,
    welcome:log.journeys,shifting:false,clipped:false}
 const knock=()=>{
    if(ride.out!=null)return
    ride.out=time;d.swing=time
    cue('chop',.083,.286,.793)
    cue('chop',.096,.286,.792,.214)
    if(listening()&&!ride.shifting)hush()
    carterWords(d,west?'haulStop':'liftStop')
 }
 ride.putBack=knock
 ride.onStart=()=>{
    d.shaft.add(passengersLegs)
    d.waved=time;d.linger=Math.max(d.linger,time+2.19)
    d.swing=time
    const previousDay=log.day
    log.journeys++;log.day=journey.day
    ride.relativeYaw=normTurn(fromYaw-d.yaw)
    ride.step=cartLocal(d,.814,1.759,-.859)
    cue('creak',.173,.118,.786)
    cue(alternateCue('floor',4),.128,-.072,.917,.356)
    const recent=journey.brigade
    if(!ride.welcome){
       if(west)carterWords(d,'haulFirst','haulName','haulName2','haulName3','haulReady')
       else carterWords(d,'liftFirst','liftName','liftName2','liftReady')
    }else if(west&&recent?.helped&&recent.day<journey.day&&!log.hand){
       log.hand=true;carterWords(d,'haulGood')
    }else if(!west&&recent&&!log.hand){
       log.hand=true;log[recent.saved?'liftFire':'liftMarks']=true;carterWords(d,recent.saved?'liftFire':'liftMarks')
    }else carterWords(d,west?(previousDay===journey.day?'haulAgain':'haulDay'):'liftAgain')
 }
 ride.hint=()=>{
   if(ride.out!=null)return 'The driver is pulling up. Step down when the cart stops.'
   if(ride.shifting)return ride.grabbed?'Keep the rope in hand. Take the free end to the peg on your right.':
     'Look behind you. Grab the loose loop of rope on top of the load before it slides.'
   return 'Look around with the mouse or arrow keys. Speak to the driver or look down by your right elbow. Tap the rail or press Space to get down.'
 }
 ride.tick=dt=>{
    // Track the cart on bends while leaving the passenger free to turn.
    const angle=d.yaw
    updatesInTown(dt,false);contacts.length=0
    if(activity!==ride)return
    const lean=prefs.still?0:.013*clamp(d.speed/2.81)*cos(2*d.gait+.141)
    const target=cartLocal(d,.329,2.026+lean,-.783)
    const rise=smooth(ride.t/.971)
    const looking=+!!(keys.ArrowLeft||keys.KeyA)-!!(keys.ArrowRight||keys.KeyD)
    const tip=+!!keys.ArrowUp-!!keys.ArrowDown
    passengersLegs.visible=rise>.864&&ride.halt==null
    passengersLegs.userData.left.position.y=.708+.003*sin(time*2.31)+.004*Math.max(0,-lean*119)
    if(rise<1){
       const t=1-rise
       C.position.copy(origin).multiplyScalar(t*t).addScaledVector(ride.step,2*rise*t).addScaledVector(target,rise*rise)
       C.position.y+=.131*sin(rise*PI)
       yaw=d.yaw+t*ride.relativeYaw
       pitch=fromPitch*t-.271*rise-.098*sin(rise*PI)
    }else{
       yaw+=normTurn(d.yaw-angle)+dt*2.491*looking
       pitch=clamp(pitch+tip*dt*1.83,-1.421,1.281)
       C.position.copy(target)
    }
    if(ride.out!=null&&d.speed<.16){
       ride.halt??=time
       ride.dest??=stepClear(d)
       const p=smooth((time-ride.halt)/.78)
       const [a,b,angle,look]=ride.dest
       C.position.lerp(new V(a,underfoot(a,b)+1.582,b),p)
       C.position.y+=.069*sin(PI*p)
       if(p>0)yaw+=normTurn(angle-yaw)*clamp(dt*5)
       pitch+=(-.227-pitch)*clamp(dt*5)
       if(p>=1){endActivity(true);return}
    }
    x=C.position.x;z=C.position.z;eye=C.position.y
    C.rotation.set(pitch,yaw,0)
    $('stance').textContent=''
    if(ride.out==null&&rise>=1){
       const p=cartLocal(d,.588,1.211,-1.249)
       reach(p.x,p.y,p.z,.19,knock)
       aboardConversation(ride)
       looseCartRope(ride,dt)
    }
 }
 ride.onEnd=done=>{
    passengersLegs.visible=false;passengersLegs.removeFromParent()
    d.waved=time+1.146
    d.linger=time+2.523;d.swing=time
    if(ride.shifting&&!d.fell){
       d.loosen=0;d.tip=0;d.tug=0
       shiftLoad(d,0,0,0)
    }
    let spot=ride.dest||stepClear(d)
    travelTo(...spot)
    cue(alternateCue('road',4),.271,0,.983)
    if(done)converse(west?'haulDown':'liftDown','liftOff')
    else hush()
    liftHand.visible=false
 }
 startActivity(ride)
}
function aboardConversation(ride){
 const d=ride.cart,t=ride.record,w=d.west,at=journey.brigade
 // Work out what he can still talk about before offering a hand cue.
 // New topics can open up halfway round the circuit or on a later day.
 const sayList=(...rows)=>{
    const lines=rows.find(row=>row?.length&&!t[row[0]])
    if(!lines)return null
    return ()=>{
       t[lines[0]]=true
       carterWords(d,...lines)
    }
 }
 if(listening())ride.lastWord=time
 if(ride.shifting||listening())return
 const reachObject=(u,y,v,r,fn)=>{
   if(!fn)return
   const p=cartLocal(d,u,y,v)
   reach(p.x,p.y,p.z,r,fn)
 }
 const ask=w?sayList(t.haulTally?['haulMum','haulMum2','haulMum3','haulMum4','haulMum5','haulMum6']:null,
      at?['haulWork']:null,journey.wagons?.samuel?.liftGlass?['haulGlass']:null,
      tale('bread').complete?['haulBun']:null,['haulMud','haulMud2','haulMud3','haulMud4','haulMud5','haulMud6','haulMud7'],
      ['haulYard','haulYard2','haulYard3'],['haulNameDone'])
   :sayList(t.liftGlass?['liftHome','liftHome2','liftHome3','liftHome4','liftHome5','liftHome6','liftHome7']:null,
      at?[at.saved?'liftFire':'liftMarks']:null,['liftNail','liftNail2','liftNail3'],
      !t.liftGlass?['liftMark']:null,['liftName3'])
 const object=w?sayList(['haulTally','haulTally2','haulTally3','haulTally4','haulTally5','haulTally6'],
       ['haulMum','haulMum2','haulMum3','haulMum4','haulMum5','haulMum6'])
    :sayList(['liftGlass','liftGlass2','liftGlass3','liftGlass4','liftGlass5','liftGlass6','liftGlass7'],
       ['liftPane','liftPane2','liftPane3'])
 reachObject(-.31,1.88,-.681,.287,ask)
 reachObject(.68,1.254,-.771,.14,object)
 if(w)reachObject(.451,.851,.269,.16,object)
 if(w)reachObject(-.271,1.541,-.081,.256,sayList(['haulHot','haulHot2','haulHot3']))
 if(!w&&!d.fell)reachObject(.042,1.727,.323,.187,sayList(['liftCask','liftCask2','liftCask3']))
 if(ride.t>25&&time>(ride.lastWord||0)+8.724){
    if(w&&z<55&&d.speed>2.2&&abs(d.bend)<.049&&!t.haulHay&&!ride.bird&&abs(normTurn(yaw-d.yaw))<.885&&pitch>-.475){
       ride.bird=time
       t.haulHay=true
       overtakeMare(d)
       carterWords(d,'haulHay','haulHow','haulFeet','haulKept','haulNo')
    }
    else if(w&&dist(176,111)<13.4)sayList(['haulGate'])?.()
    else if(!w&&dist(204,33)<10&&t.load)sayList(['liftWater'])?.()
    else if(abs(d.bend)>.268&&ride.distance>143&&!ride.turn&&!t.load){
       ride.turn=true;sayList([w?'haulSlowDown':'liftPass'])?.()
    }
 }
}

