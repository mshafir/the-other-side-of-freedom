// Rehearse the direct voyage with one input driver, either on the actual
// frame clock or in a faster, deterministic test. This knows the route and
// can read the available interactions. It never places Boston in a scene,
// skips speech, changes a quest flag or advances the production clock.
window.walkVoyage = function(options={}){
 const routeBefore=options.afternoon?earlyWalk:earlyStops
 const routeAfter=options.afternoon?lateWalk:lateStops
 const now=()=>performance.now()
 const origin=now(),embarked=time,course=[],lines=new Set(),held=new Set()
 const pretty=n=>Math.round(n*100)/100
 let section='Deck',frameCount=0,aimCount=0,keyCount=0,locked=0,last=origin,yardAt=0
 let slow=0,worst=0,voices=0,prevLine=null,stops=0,lastStop=false
 const cast=new Set(),unheard=new Set()
 let due=0,breaks=0,prevClip=null
 const handoffs=[]
 const describe=()=>[section,pretty(time-embarked),room||'outside',activity?.kind,activity?.step,
    activity&&[activity.u,activity.v].map(pretty),rowTask?.kind,phase,pretty(x),pretty(z),pretty(yaw),pretty(pitch),voiceId,queue.slice(0,4),journey.day,transition,paused,document.pointerLockElement===canvas]
 function insist(ok,message){
   if(!ok)throw Error(message+' '+JSON.stringify(describe()))
 }
 function mark(id){
   const line={id,clock:pretty(time-embarked),elapsed:pretty((now()-origin)/1000),frames:frameCount,
     voices,unique:lines.size,slow,worst:Math.round(worst),caught}
   section=id
   course.push(line)
   console.log('Passage '+JSON.stringify(line))
   if(options.backup&&([...earlyStops,...lateStops,'Skiff','Watch from shore'].includes(id)))
      window.keepVoyagePoint(id,mainSaveKey,JSON.stringify(packWalk()))
 }
 function press(code){
   if(!held.has(code)){
     held.add(code);keyCount++
     window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}))
   }
 }
 function release(code){
   if(held.delete(code))window.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true,cancelable:true}))
 }
 function tap(code='KeyE'){
   release(code);press(code);release(code)
 }
 function steer(u=0,l=0,r=0,d=0,s=0){
   const key=(k,test)=>test?press(k):release(k)
   key('KeyW',u);key('KeyA',l);key('KeyD',r);key('KeyS',d);key('ShiftLeft',s)
 }
 function aim(a,p=-.136){
   const sensitivity=(activity?.zoom||focusing ? .00078 : .0035)*prefs.sensitivity/100
   const turn=normTurn(yaw-a)
   aimCount++
   if(document.pointerLockElement===canvas){
     const dx=Math.round(turn/sensitivity),dy=Math.round((pitch-clamp(p,-1.32,1.32))/sensitivity)
     if(dx||dy)document.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',movementX:dx,movementY:dy,bubbles:true}))
     locked++
   }else{
     // No real captured pointer in the fast simulation.
     insist(SIMULATION,'Pointer capture required')
     yaw=a;pitch=clamp(p,-1.32,1.32)
   }
 }
 function aimAt(p,h){
   const eye=rowTask?.comingIn?C.position:{x,z}
   aim(Math.atan2(eye.x-p.x,eye.z-p.z),Math.atan2((h??p.y)-C.position.y,hypot(eye.x-p.x,eye.z-p.z)))
 }
 function* delay(n){
   const end=time+n
   do yield;while(time<end&&!finished)
 }
 function* untilOk(predicate,n,label){
   const end=time+n
   while(!predicate()){
     insist(time<end,'Timed out waiting for '+label)
     yield
   }
 }
 function* listen(){
   steer()
   yield* delay(.122)
   yield* untilOk(()=>!listening()||finished,147,'speech')
 }
 function* after(id,n=1){
   yield* untilOk(()=>!listening()||voiceId===id||!queue.includes(id),72,'reply '+id)
   yield* delay(n)
 }
 function* touch(u,v,h,hold=false,range=.775){
   yield
   const d=c=>hypot(c.p.x-u,c.p.z-v)
   const c=contacts.slice().sort((a,b)=>d(a)-d(b))[0]
   insist(c&&d(c)<range,'Out of reach '+[u,v]+' '+JSON.stringify(contacts.slice(0,6).map(t=>t.p.toArray().map(pretty))))
   aimAt(c.p,h);yield
   insist(action,'Cannot touch '+[u,v])
   if(hold)press('KeyE')
   else tap()
   yield
 }
 function* walk(u,v,reach=.23,run=false,detour=false){
   const start=time,expelled=threads.wash?.expulsions
   let best=dist(u,v),stuck=0
   while(dist(u,v)>reach){
     const next=dist(u,v)
     aim(Math.atan2(x-u,z-v))
     steer(1,0,0,0,run&&next>.37)
     yield
     if(expelled!==threads.wash?.expulsions){steer();throw Error('Sent back outside')}
     if(dist(u,v)>next-.001)stuck++
     else stuck=0
     if(stuck>14||time-start>Math.max(best*3,5.6)){
       steer()
       if(detour)return false
       insist(false,'Blocked towards '+[u,v,pretty(dist(u,v))])
     }
   }
   steer()
   return true
 }
 function* approach(u,v,reach=1.68,attempt=0){
   let route=plottedWalk(x,z,u,v,150000)
   // The drawing shows the buildings. Step round crates, people and carts
   // in the street if the indicated way happens to be blocked.
   if(attempt&&!inMeeting(x,z)&&!inMeeting(u,v)&&!phase&&z>=1&&v>=1){
      const crowd=townsfolk.filter(g=>g.group.visible&&g.kind!=='special'&&dist(g.x,g.z)<11)
      const clear=(p,q)=>free(p,q)&&benchGap(p,q)>.438&&
         (dist(p,q)>9||!solid(p,q,.427)&&!rollingUnderfoot(p,q)&&!horseInWay(p,q)&&
           !mareUnderfoot(p,q)&&!crowd.some(g=>hypot(g.x-p,g.z-q)<.687))
      const around=footPath(x,z,u,v,150000,clear,1,true)
      if(around.length)route=around
   }
   insist(route.length&&attempt<8,'No route to '+[u,v])
   for(const [a,b]of route){
     if(dist(u,v)<reach)break
     if(!(yield* walk(a,b,.181,!phase&&!room&&!crouch,true))){
        if(options.trace)console.log('Passage step around',attempt,...[time,x,z,a,b,u,v].map(pretty))
        yield* delay(.72)
        return yield* approach(u,v,reach,attempt+1)
     }
   }
   insist(dist(u,v)<Math.max(reach+.56,1.28),'Too far '+[u,v])
 }
 function* speak(who,firstLine){
   const g=locals[who]
   for(let i=0;i<7&&dist(g.x,g.z)>2.3;i++)yield* approach(g.x,g.z,2.13)
   yield* touch(g.x,g.z)
   if(firstLine)yield* after(firstLine,.674)
   else yield* listen()
 }
 function* onDeck(u,v){
   const a=activity,start=time
   while(hypot(a.u-u,a.v-v)>.091){
     insist(time-start<11,'Blocked walking to '+[u,v])
     aim(Math.atan2(a.u-u,a.v-v),-.368)
     steer(1);yield
   }
   steer()
 }
 function* handle(hold=false){
   yield* delay(.069)
   const target=contacts[0]
   insist(target,'No contact')
   aimAt(target.p);yield
   insist(action,'Cannot take hold '+target.p.toArray())
   if(hold)press('KeyE')
   else tap()
   yield
 }
 function* deck(){
   const a=activity
   yield* delay(3.84)
   yield* handle()
   yield* delay(1.97)
   yield* handle()
   yield* after('pRip',1.811)
   yield* onDeck(.036,2.31);yield* onDeck(.638,-.856)
   yield* handle()
   yield* delay(1.12)
   for(let i=0;i<3;i++){
     yield* onDeck(.894,-.795+i*1.292)
     yield* untilOk(()=>!a.slack,9,'wind')
     yield* untilOk(()=>a.slack,9,'lull')
     yield* handle(true)
     yield* delay(1.131)
     release('KeyE')
     insist(a.hand===i+1,'Sail slipped')
   }
   mark('Lookout')
   yield* onDeck(.827,-2.311);yield* onDeck(.348,-3.423)
   yield* handle();yield* listen()
   tap('KeyC')
   aim(-.738,-.01)
   yield* untilOk(()=>a.seen,7,'ship')
   yield* untilOk(()=>a.step===6,100,'hail')
   yield* listen()
   mark('Alongside')
   yield* handle()
   yield* onDeck(.471,-2.111);yield* onDeck(.51,.412);yield* onDeck(-.48,1.411)
   yield* delay(1.08);yield* handle()
   yield* delay(.963)
   yield* untilOk(()=>a.withinReach,19,'throw')
   const p=a.art.ship.localToWorld(new V(0,1.14,-1.31))
   aim(Math.atan2(x-p.x,z-p.z),-.161);yield
   insist(action,'No throw')
   tap();yield* delay(2.613)
   yield* after('pWait',1.18)
   insist(a.step===9,'No line')
   yield* handle();yield* listen()
   yield* handle();yield* delay(2.464)
   yield* handle();yield* delay(3.625)
   // For a recorded run, look up as the coxswain asks for a name.
   // Ordinary regression runs still test the abrupt turn to the target.
   if(options.lookUp){
      yield* untilOk(()=>voiceId==='pName',11,'officer')
      yield* delay(.91)
      const y0=yaw,p0=pitch,began=time
      while(time-began<.91){
        const v=a.art.cox.localToWorld(new V(0,1.342,0)),c=C.position
        const w=smooth((time-began)/.884)
        aim(y0+normTurn(Math.atan2(c.x-v.x,c.z-v.z)-y0)*w,p0+(Math.atan2(v.y-c.y,hypot(c.x-v.x,c.z-v.z))-p0)*w)
        yield
      }
   }
   yield* listen()
   yield* handle();yield* listen();yield* delay(.23);yield* listen()
   insist(activity?.kind==='landing','Boat not reached')
 }
 function* wharf(){
   mark('Steering oar')
   const a=activity
   yield* listen()
   steer(1);yield* delay(.096);steer()
   insist(a.step===1,'Oars')
   while(!a.near||a.pace>2.11){
     const [u,v]=a.u>352?[348,-59]:a.u>283?[275,-57]:a.u>253?[246,-51]:[209,-20.89]
     const slow=a.cross>0&&a.cross<26.2&&a.u<289||a.u<214&&a.v> -24
     const turn=Math.atan2(v-a.v,a.u-u)-a.heading-.259*a.spin
     steer(false,turn>.016,turn<-.016,slow)
     yield
     insist(!a.trial,'Collision')
   }
   steer()
   yield* touch(211.51,-17.73);yield* listen()
   yield* delay(1.79)
   yield* touch(211.186,-17.528);yield* listen()
   insist(a.step===3,'Quay')
   mark('Landing')
   yield* walk(209,-12.29)
   yield* touch(207.316,-12.756);yield* listen()
   yield* walk(209,-10.511)
   yield* touch(209.058,-8.798);yield* listen()
   yield* touch(210.538,-11.106);yield* listen()
   if(dist(208.918,-9.292)>2.49)yield* walk(209,-10.45)
   yield* touch(208.918,-9.292)
   yield* listen();yield* delay(.19)
   const pt=harborArrival.record.inspection.blank()
   aim(Math.atan2(C.position.x-pt.x,C.position.z-pt.z),Math.atan2(pt.y-C.position.y,hypot(pt.x-C.position.x,pt.z-C.position.z)))
   yield;tap()
   insist(a.objection==='page','Blank entry')
   yield* untilOk(()=>room==='workshop',94,'joiner')
 }
 function* street(){
   mark('Workshop')
   yield* listen()
   yield* walk(3.71,1.575);yield* walk(2.82,1.32)
   yield* touch(2.54,.52);yield* delay(.66)
   yield* walk(0,2.52);yield* touch(0,3.57)
   insist(waterCup&&!room,'Empty cup')
   mark('Stocks')
   yield* speak('keeper')
   insist(journey.jail===2,'Count')
   yield* approach(183,121,1.01)
   tap('KeyC')
   yield* walk(182.98,121.476);yield* delay(.59)
   yield* touch(183,122.91);yield* listen()
   yield* untilOk(()=>abs(locals.jailWatch.x-183)>=6.68,18,'watchman')
   yield* touch(183,122.91);yield* after('remember',1.15)
   yield* touch(182.42,122.38);yield* listen()
   insist(journey.jail===5,'Secret')
   if(options.long)yield* circuit(routeBefore)
   tap('KeyN');yield
   insist(journey.day===1,'Next walk')
 }
 function stroke(u,v){
   const r=rowTask,turn=normTurn(Math.atan2(x-u,z-v)-r.angle-r.rudder*.521)
   steer(abs(turn)<.51,turn<-.15,turn>.15,abs(turn)>1.27&&r.v>1.71)
   aim(r.angle)
 }
 function* riverWork(){
   mark('Skiff')
   yield* speak('ferryman','ferryStart')
   yield* approach(-19,1,1.01);yield* walk(-19,-1.25)
   yield* touch(-16.67,-4)
   insist(rowTask,'Board skiff')
   let leg=false,next=time
   while(rowTask){
     if(options.trace&&time>=next){
       next=time+6.4
       console.log('Passage '+JSON.stringify(['skiff',rowTask.got,...[x,z,rowTask.v,rowTask.angle,ferryScow.position.x,ferryScow.position.z].map(pretty)]))
     }
     let k=cargoKegs.findIndex((k,i)=>!(rowTask.got&(1<<i)))
     let goal=cargoKegs[k]?.position
     if(goal&&dist(goal.x,goal.z)<4.62){
       steer()
       yield* touch(goal.x,goal.z)
     }else{
       if(!goal&&x> -19.46)leg=true
       if(goal)stroke(goal.x,goal.z)
       else if(!leg)stroke(-13.21,-21.6)
       else stroke(-15.25,-6.12)
       yield
     }
   }
   steer()
   insist(journey.ferry===3,'Kegs')
   yield* after('ferryThanks',1.16)
   mark('Soundings')
   yield* speak('jonas','shoalCome')
   yield* approach(-116,3);yield* walk(-116,-9.146)
   yield* touch(-119.031,-9.936,undefined,false,.87)
   const a=activity
   insist(a?.kind==='soundings','Long wharf')
   yield* listen()
   for(const b of [5.939,0]){
     const [u,v]=warpingBend[0]
     aim(Math.atan2(x-u,z-v-b),Math.atan2(sea-eye,hypot(x-u,z-v-b)))
     yield;tap()
     insist(a.drop,'Cast')
     yield* delay(2.133);tap()
     yield* delay(4.05);yield* listen()
     yield* untilOk(()=>!a.drop,11,'lead')
   }
   insist(a.log.readings===3,'Two soundings')
   while(activity){
     const [u,v]=cutWay(a)
     if(a.moor){steer();yield;continue}
     const turn=normTurn(Math.atan2(a.u-u,a.v-v)-yaw)
     steer(1,turn>.086,turn<-.086)
     aim(yaw,-.224)
     if(a.flung&&!a.log.barrel&&time-a.flung>2.523){
       steer()
       const p=boatToUnload.keg.getWorldPosition(new V())
       yield* touch(p.x,p.z)
       insist(a.log.barrel==='caught','Lost barrel')
     }
     yield
   }
   steer()
   yield* listen()
   insist(journey.ferry===4,'Red cloth')
   yield* speak('jonas')
   insist(journey.ferry===5,'Brother')
   if(options.long)yield* circuit(routeAfter)
   tap('KeyN');yield
   insist(journey.day===2,'Sunday')
 }
 function* sunday(){
   mark('Watch from shore')
   yield* approach(9,5);yield* listen();yield* touch(10,0)
   for(const [v,u]of route.slice(1,5)){
     aim(Math.atan2(x-u,z-v))
     let offered=false
     while(!waiting||boatNear()||studied===1&&!(journey.bankWatch&1)||studied===3&&!(journey.bankWatch&2)){
       if(boatNear()&&!offered){
         offered=true
         if(studied===3)yield* touch(11.488,3.491)
         else if(!crouch)tap('KeyC')
       }
       yield
     }
     if(crouch)tap('KeyC')
     aim(Math.atan2(x-u,z-v))
     yield* touch(u,v)
   }
   insist(studied===4&&journey.bankWatch===3,'All bearings')
   yield* touch(8.5,4)
   yield* untilOk(()=>stickOwned,4.216,'Lift the branch')
   yield* delay(1.25)
   yield* approach(-14,60.7,1.59);yield* touch(-14,60.7,undefined,false,1.14)
   insist(room==='tavern','Tavern door')
   yield* walk(2.78,1.02);yield* touch(2.64,-1.63);yield* listen()
   yield* walk(0,2.52);yield* touch(0,3.57)
   mark('Shed')
   yield* approach(6.19,61.73);yield* walk(6.125,59.192)
   yield* listen()
   yield* touch(6,57.883);yield* listen()
   yield* walk(6.245,57.535)
   for(const i of [3,1]){
     yield* touch(7.41,56.694+.462*i);yield* delay(.39)
   }
   yield* listen()
   insist(balance()===10&&!gateOpen,'Weights')
   yield* touch(6.419,56.473,undefined,true)
   yield* untilOk(()=>!lifting.pulling||lifting.t>=.551,6,'lifting chain')
   release('KeyE');yield* delay(1.17);yield* listen()
   insist(gateOpen&&journey.lowGate,'Catch')
   tap('KeyC')
   yield* walk(6.195,52.416);yield* walk(6.195,57.4)
   tap('KeyC')
   yield* walk(6.111,62.158)
 }
 function* night(){
   mark('Supper')
   tap('KeyN')
   yield* listen()
   insist(room==='home','Supper')
   yield* walk(-1.03,1.54);yield* touch(-1.58,.12);yield* listen()
   insist(supper&&!household.voice,'Bowl')
   yield* walk(.655,1.572)
   if(!crouch)tap('KeyC')
   if(x<.62)yield* walk(.663,1.296)
   yield* walk(.43,1.156);yield* walk(.452,-2.176);yield* walk(2.897,-2.229)
   yield* touch(3.518,-3.444,1.695);yield* delay(.66)
   yield* touch(3.518,-3.444);yield* delay(.66)
   yield* touch(3.4,-3.494)
   insist(!room&&phase===1&&!crouch,'Kitchen exit')
   mark('Watchmen')
   tap('KeyC')
   for(const [a,b]of [[-4,85.495],[6.864,85.436],[7.882,77],[7.916,67.434],[6.189,61.589],[6.23,55],[6.188,52.706]])yield* walk(a,b)
   aim(1.161,.527);yield* delay(.116)
   tap('KeyQ');yield* delay(3.32)
   insist(routeName==='Loading shed','Shed route')
   yield* approach(11,1);yield* walk(11,-5)
   insist(safe,'Bank')
   mark('Ford')
   for(const [v,u]of route.slice(1,6)){
     while(dist(u,v)>.27){
       const hide=!!swept&&riverClock-swept>2.1&&riverClock-swept<6.73
       if(hide!==!!dive)tap('KeyC')
       aim(Math.atan2(x-u,z-v))
       steer(1)
       yield
     }
     steer()
   }
   insist(pass===3,'Third patrol')
   yield* walk(15,-114)
   insist(phase===2,'Far bank')
   yield* listen()
 }
 function* trail(u,v,low=false){
   if(!!low!==!!crouch)tap('KeyC')
   const path=footPath(x,z,u,v,42000,(m,n)=>walkTrailOK(m,n,crouch,true),-370)
   insist(path.length,'Trail '+[u,v])
   for(const [a,b] of path){
     if(dist(a,b)<.26)continue
     yield* walk(a,b,.151,!low&&!crew.some(g=>hypot(a-g.px,b-g.pz)<18))
   }
 }
 function* road(){
   mark('Road')
   for(const p of [[66,-150],[115,-156],[150,-178],[185,-178,1],[215,-176],[265,-181],[306,-188],[345,-191],[369,-241],[436,-237],[472,-227]])yield* trail(...p)
   tap('KeyC')
   yield* touch(daylightHide[0]-.62,daylightHide[1])
   insist(journey.rest,'Under cover')
   mark('Thorns')
   while(shelter.stage<4){
     steer(0,shelter.stage===2&&x>daylightHide[0]-.819,shelter.stage===1&&x<daylightHide[0]+.794)
     yield
   }
   steer()
   insist(!shelter.retries,'Discovered')
   yield* listen();yield* delay(1.211);tap();yield
   insist(phase===3,'Next night')
 }
 function* salt(){
   mark('Marsh')
   for(const p of [[818,-129],[837,-101],[886,-114],[915,-87],[948,-101],[975,-105],[1040,-84],[1065,-94],[1108,-93],[1108,-76,1]])yield* trail(...p)
   const patrol=crew.find(g=>g.name==='waiting')
   while(true){
     const here=patrol.px
     yield
     if(patrol.px<1091.6&&(patrol.px<here||patrol.px<1085.871))break
   }
   yield* trail(1099,-74,1)
   yield* touch(cleat.x,cleat.z)
   insist(activity?.kind==='painter','Boat')
   while(activity){
     if(activity.flash>.12)release('KeyE')
     else press('KeyE')
     yield
   }
   release('KeyE')
   insist(rowTask?.kind==='channel','Cast off')
   mark('To Staten Island')
   yield* delay(7)
   while(rowTask&&!rowTask.comingIn){
     const [a,b]=z<12?[1132,12]:z<75?[1117,75]:[islandX,islandLand+1]
     stroke(a-.19*clamp(b-z,0,13),b)
     yield
   }
   steer()
   insist(rowTask?.comingIn,'Pier')
   yield* listen();yield* delay(3.7)
   const p=frontRope.getWorldPosition(new V())
   yield* touch(p.x,p.z);yield* delay(1.99)
   const h=onPier.hand
   yield* touch(h.x,h.z);yield* delay(3.11)
   yield* listen()
   yield* touch(islandX-3.271,132.328)
   insist(journey.ashore&&!rowTask,'Step out')
   yield* delay(1.58);yield* listen()
   for(let i=1;i<portWalk.length;i++){
     const pt=portWalk[i].slice()
     if(i===portWalk.length-1){pt[0]+=.74;pt[1]+=.27}
     yield* delay(1.88)
     yield* walk(pt[0],pt[1],.33)
   }
   yield* touch(...officerGate)
   insist(room==='office','Officer')
 }
 function* home(){
   mark('Pass')
   yield* listen();yield* touch(-.142,-1.099);yield* listen()
   yield* walk(.107,.627);yield* touch(0,-.25);yield* listen()
   insist(room==='landing','Stair')
   mark('New York')
   yield* walk(0,4.854)
   yield* touch(0,frontSill+.046)
   yield* delay(1.42);yield* listen()
   yield* untilOk(()=>reply>=4,47,'open door')
   yield* walk(.11,2.72)
   insist(room==='circle','Supper')
   yield* listen()
   yield* walk(-.395,1.667)
   yield* touch(.069,.079);yield* listen()
   yield* touch(-1.956,-.461);yield* listen()
   if(options.long&&inHisPocket()){
      mark('Around the table')
      yield* visitBrunswick(bindings(),'friends')
   }
   yield* touch(.95,-1.202);yield* listen()
   yield* touch(-.282,.819);yield* listen()
   yield* untilOk(()=>finished,10,'end')
   insist(!caught&&(options.market||journey.entry==='page'),'Direct journey')
   mark('Home')
 }
 let completed=0
 function bindings(){
    return {press,release,tap,steer,aim,aimAt,delay,untilOk,listen,after,
            touch,walk,approach,speak,insist,mark,stroke,pretty,trace:options.trace}
 }
 function* circuit(stops){
    const controls=bindings()
    for(const name of stops){
       mark(name)
       yield* visitBrunswick(controls,name)
       const story=threads[name]
       insist(streetDone(name),'Did not finish '+name+' '+story?.stage)
       completed++
    }
 }
 function* routeTest(){
   if(options.scenes){
      yield* circuit(options.scenes.split(/\s+/))
      mark('End')
      return {completed,keyCount,aimCount,locked,voices,caught}
   }
   // An optional replay uses Continue from an exported point in the
   // test browser. Always distinguish it from a trip from the beginning.
   const from=options.from,first=routeBefore.indexOf(from),second=routeAfter.indexOf(from)
   if(from){
      insist(options.long&&journey.entry==='page'&&(first>=0||second>=0||
        from==='Skiff'||from==='Watch from shore'),'Unsupported restart '+from)
      completed=[...routeBefore,...routeAfter].filter(streetDone).length
      yield* listen()
   }
   if(first>=0){
      yield* circuit(routeBefore.slice(first))
      tap('KeyN');yield
      insist(journey.day===1,'Second walk')
   }
   if(!from&&!options.market){
     mark('Deck')
     yield* deck()
     yield* wharf()
     yield* street()
   }
   if(second>=0){
      yield* circuit(routeAfter.slice(second))
      tap('KeyN');yield
      insist(journey.day===2,'Sunday')
   }else if(from!=='Watch from shore')yield* riverWork()
   yield* sunday()
   yield* night()
   yield* road()
   yield* salt()
   yield* home()
   return {course,clock:pretty(time-embarked),elapsed:pretty((now()-origin)/1000),
      keyCount,aimCount,locked,voices,roles:cast.size,unheard:[...unheard],breaks,handoffs,slow,stops,caught,finished,completed,from:from||undefined}
 }
 const script=routeTest()
 function turn(){
   const t=now()
   if(!SIMULATION){
     if(t-last>50)slow++
     worst=Math.max(worst,t-last)
   }
   last=t
   frameCount++
   if(voiceId!==prevLine){
      if(prevLine!=null&&due-time>.157){
         const cause=prevClip?.yielding?'under dialogue':prevClip?.walkedOff?'out of earshot':null
         if(!cause)breaks++
         handoffs.push([prevLine,voiceId,pretty(due-time),section,cause])
         console.log('Passage '+(cause||'interrupted'),prevLine,voiceId,pretty(due-time),section)
      }
      if(voiceId!=null){
         voices++;lines.add(voiceId);cast.add(roleOf(voiceId))
         if(!SIMULATION&&(!clips[voiceId]||voice?.buffer!==clips[voiceId]||audio?.state!=='running')){
            unheard.add(voiceId)
            console.log('Passage audio',voiceId,section,audio?.state)
         }
         due=voiceStart+(SIMULATION?durationOf(voiceId):clips[voiceId]?.duration||0)
      }
      prevLine=voiceId;prevClip=voice
   }
   if(transition&&!lastStop)stops++
   lastStop=transition
   if(frameCount===1&&options.stopAt)console.log('Stop at '+options.stopAt)
   if(options.stopAt===section&&frameCount>1)return {done:true,value:{halt:section,elapsed:pretty((t-origin)/1000)}}
   if(options.trace&&inYard&&time>=yardAt&&section==='wash'){
      yardAt=time+.87
      console.log('Passage yard',...[time,x,z,factor.x,factor.z,factor.yaw,suspicion,factor.retire-time].map(pretty),!!crouch,factor.next)
   }
   if(transition)return {done:false}
   insist(!paused||finished,'Paused')
   insist(!caught,'Caught')
   insist(!fieldMap,'Map open')
   const long=options.long||options.scenes
   insist(time-embarked<(long?14400:3600)&&time-embarked-(course.at(-1)?.clock||0)<(long?1280:292),'Stalled')
   return script.next()
 }
 if(SIMULATION){
   const dt=1/(options.hz||30)
   let seed=options.jitter|0
   const variance=()=>{
      seed=(Math.imul(1664525,seed)+1013904223)>>>0
      return seed/4294967296
   }
   for(let i=0;i<Math.max(450000,14405/dt);i++){
     const delta=options.jitter?dt*(.793+.414*variance())*(variance()<.002?3:1):dt
     update(Math.min(.09,delta))
     if(options.motion)window.capturePoses(section)
     const r=turn()
     if(r.done)return r.value
   }
   throw Error('Frame limit')
 }
 return new Promise((resolve,reject)=>{
   function frame(){
     try{
        const r=turn()
        if(r.done)resolve(r.value)
        else requestAnimationFrame(frame)
     }catch(e){reject(e)}
   }
   requestAnimationFrame(frame)
 })
}
