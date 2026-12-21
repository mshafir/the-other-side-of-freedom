// This driver goes through the same pointer, E, movement and tool controls
// as the player. It can see where items are and remembers puzzle solutions.
// It does not assign objectives, player positions, puzzle state or the clock.
const earlyWalk='bread aisle news scales brigade bell pitch forge sail clay grist sheep'.split(' ')
const lateWalk='brother cargo silver boards'.split(' ')
const earlyStops='bread aisle news scales brigade bell herb skittles pitch barlow forge sail clay apple grist gable sheep flax bevel oak'.split(' ')
const lateStops='brother fish cargo stitch wash board silver boards'.split(' ')
function streetDone(id){
 if(id==='boards')return !!(journey.pairWork?.fitted&&journey.pairWork?.dances&&journey.pairWork?.spins)
 if(id==='silver'){
    const s=journey.comments.silver
    return !!(s?.done&&s.tested&&s.gravel&&s.afternoon?.witness&&s.afternoon.bread)
 }
 if(id==='flax')return !!journey.comments.seedRounds&&!journey.comments.seedPending
 if(id==='oak')return journey.comments.kegDone&&journey.comments.kegPaid&&journey.comments.kegFly
 if(id==='bevel')return journey.comments.ruleAt===12&&journey.comments.ruleInitials
 return threads[id]?.complete
}
function* visitBrunswick(c,id){
 const {press,release,tap,steer,aim,aimAt,delay,untilOk,listen,after,
        touch,walk,approach,speak,insist,mark,pretty}=c
 const story=()=>threads[id]||{}
 // Boston leans forward in several places. His eyes can be considerably
 // closer to the object than the point straddled by his feet.
 function sight(p){
   const d=C.position.clone().sub(p)
   aim(Math.atan2(d.x,d.z),Math.atan2(-d.y,hypot(d.x,d.z)))
 }
 function* low(want=true){
    if(!!crouch!==want){tap('KeyC');yield* delay(.298)}
    insist(!!crouch===want,'Posture')
 }
 function* inside(name){
    const p=places[name]
    yield* approach(p.x,p.z+p.front*1.423,1.046)
    if(dist(p.x,p.z)>2.76)yield* walk(p.x,p.z+p.front*1.434)
    yield* touch(p.x,p.z,undefined,false,1.14)
    yield* untilOk(()=>room===name,2.4,'door to '+name)
    yield* listen()
 }
 function* lookDown(){
    const p=indoor.counter.work.position
    if(dist(p.x,p.z)>2.696)yield* walk(p.x,p.z+1.51)
    yield* touch(p.x,p.z)
    insist(activity?.table,'No table')
    yield* delay(.318);yield* listen()
 }
 function* shop(name){
    yield* inside(name);yield* lookDown()
 }
 function* stand(){
    if(activity)tap('Space')
    yield* delay(.228)
    insist(!activity,'Still at table')
 }
 function* exit(){
    yield* stand()
    yield* walk(0,2.52);yield* touch(0,3.57)
    insist(!room,'Still in '+room)
    yield* delay(.224)
 }
 // A locked mouse emits relative steps. In the unlocked dry run, send the
 // equivalent absolute page coordinate, with the same integer precision.
 function mouse(u,v){
    const hand=activity.hand
    const px=(u+1)*innerWidth*.5,py=(1-v)*innerHeight*.5
    insist(abs(u)<1&&abs(v)<1,'Off screen '+[u,v])
    document.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',bubbles:true,
       clientX:Math.round(px),clientY:Math.round(py),
       movementX:Math.round((u-hand.x)*innerWidth*.5),movementY:Math.round((hand.y-v)*innerHeight*.5)}))
 }
 function* point(name,at=null){
    const a=activity
    insist(a?.table,'Not at table '+name)
    const item=a.parts.find(p=>p.name===name)
    insist(item,'Unknown part '+name)
    const world=at?at.clone().add(a.board.position):item.node?
       item.node.localToWorld(new V(0,item.up||0,0)):item.at.clone().add(a.board.position)
    const p=world.project(C)
    mouse(p.x,p.y);yield
    insist(action&&a.hover===item,'Pointing at '+name+' found '+a.hover?.name+' ('+[p.x,p.y].map(pretty)+')')
 }
 function* tool(name,wait=.383,at=null,keep=false){
    yield* untilOk(()=>time>=activity.until,4,'hands free '+name)
    yield* point(name,at)
    if(keep)press('KeyE')
    else tap()
    yield* delay(wait)
 }
 function* sequence(...names){for(const name of names)yield* tool(name)}
 function* bake(){
    yield* speak('hester');yield* shop('cook')
    for(let batch=0;batch<2;batch++){
       for(let stone=0;stone<4;stone++){
          for(const part of ['bowl','knead','knead','stone'+stone])yield* tool(part,.553)
       }
       yield* delay(8.32)
       for(let i=3;i>=0;i--)yield* tool('stone'+i,.416)
       insist(story().baked===4,'Bread batch '+batch)
       yield* listen()
    }
    yield* exit()
    yield* approach(189.14,124.359,.673)
    const a=ventGroup.position,t=story()
    aim(Math.atan2(x-a.x,z-a.z),-.263)
    yield* low();yield* delay(1.08)
    // Wait for a break in the watch, then follow the plate through the slot.
    function* slit(dx,dz,howLong){
       yield* untilOk(()=>breadWindow.clear()&&contacts.some(c=>abs(c.p.x-a.x-dx)<.04&&abs(c.p.z-a.z-dz)<.056),42,'loaf')
       const target=contacts.find(k=>hypot(k.p.x-a.x-dx,k.p.z-a.z-dz)<.043)
       sight(target.p);yield
       const choice=contacts.find(k=>k.fn===action)
       if(c.trace)console.log('Passage slit',dx,t.loaf,
          ...C.position.toArray().map(pretty),C.rotation.order,
          JSON.stringify(contacts.map(k=>['point',...k.p.toArray(),'local',...k.p.clone().applyMatrix4(C.matrixWorldInverse).toArray(),k.r].map(p=>typeof p==='number'?pretty(p):p))))
       insist(choice&&hypot(choice.p.x-target.p.x,choice.p.z-target.p.z)<.05,
          'Wrong piece '+[dx,dz,choice?.p.x,choice?.p.z,t.loaf,directHand.position()?.x,
          C.rotation.y,contactAt()?.p.x,contacts.map(c=>c.p.x)])
       if(howLong)press('KeyE')
       else tap()
       yield
       yield* delay(howLong||.914)
       release('KeyE')
    }
    yield* slit(0,-.18)
    for(let i=0;i<6&&t.loaf===1;i++){yield* slit(.213,-.206,.976);yield* delay(.875)}
    for(let i=0;i<7&&t.stage===2;i++){
       yield* untilOk(()=>contacts.some(k=>abs(k.p.x-(a.x-.214))<.042),67,'second prisoner')
       yield* listen()
       yield* slit(-.214,-.26,1.06);yield* delay(.839)
    }
    insist(t.shared,'Share a piece '+[t.stage,t.loaf])
    yield* listen();yield* approach(183,121,1);yield* touch(183,122.91);yield* listen()
 }
 function* newspaper(){
    yield* speak('wood');yield* shop('book')
    const t=story()
    for(let i=0;i<16;i++){
       const j=t.order[i]
       if(i!==j)yield* sequence('scrap'+j,'scrap'+i)
    }
    yield* listen()
    for(const col of [0,1]){yield* tool('column'+col);yield* listen()}
    for(const p of specimens){
       yield* tool('compare',.316,new V(p.x+(p.enos[0]-.5)*p.w,.066,p.z+(p.enos[1]-.5)*p.d))
       yield* listen()
    }
    insist(t.names===3,'Two names')
    yield* exit()
    yield* shop('cooper')
    yield* tool('shipRoll',.69)
    yield* tool('unroll',1.73,null,true);release('KeyE')
    yield* listen();yield* delay(.36)
    yield* tool('captain');yield* listen()
    yield* tool('driver')
    yield* exit()
    yield* speak('cooper');yield* speak('hyde')
 }
 function* weights(){
    yield* speak('dinah');yield* shop('store')
    const t=story()
    for(const count of [3,6,9]){
       insist(t.count===count,'Test set '+count)
       for(let trial=0;trial<2&&t.candidates.length>1;trial++){
          if(t.result!==null)tap('KeyC')
          yield* delay(.53)
          const m=t.candidates.length/3
          for(let i=0;i<m*2;i++)yield* sequence('w'+t.candidates[i],i<m?'pan-1':'pan1')
          yield* tool('pull');yield* listen()
       }
       insist(t.candidates.length===1,'One light weight')
       yield* sequence('w'+t.candidates[0],'case');yield* listen()
    }
    yield* exit();yield* speak('dinah')
 }
 function* tower(){
    yield* speak('sexton');yield* shop('church')
    for(const change of changes){
       yield* delay(7)
       for(const i of change)yield* tool('note'+i)
       yield* listen()
    }
    insist(story().stage===2,'Bells')
    yield* stand();yield* walk(-1.79,1.62);yield* walk(-1.74,-.69)
    yield* touch(-2.93,-1.68);insist(activity?.tower,'Tower')
    tap('KeyC');yield* delay(.26)
    for(const {goal:p}of loftBeads){
       sight(p);yield;press('KeyE');yield* delay(1.42);release('KeyE')
       yield* listen()
    }
    insist(story().spotted===7,'Watch points '+story().spotted)
    yield* stand();yield* walk(-1.71,1.81);yield* exit();yield* speak('sexton')
 }
 function* stitch(){
    yield* speak('grace');yield* shop('tailor')
    for(const [i,[width,height,groups]]of samples.entries()){
       for(const path of groups)for(const hole of path)yield* tool('lace'+i+'-'+hole)
       yield* listen()
    }
    insist(story().stage===2,'Seams')
    yield* exit();yield* speak('hyde');yield* speak('grace')
 }
 function* morris(){
    yield* speak('doyle');yield* shop('innEast')
    const t=story()
    for(let n=0;n<90&&!t.over;n++){
       yield* listen();yield* delay(1.82)
       const m=t.m
       if(t.over)break
       if(m.turn!==1){yield* delay(.831);continue}
       const choice=boardChoice(m,1)
       if(m.take)yield* tool('hole'+choice,.931)
       else{
          insist(choice,'Mill')
          if(choice[0]>=0)yield* tool('hole'+choice[0],1.096)
          yield* tool('hole'+choice[1],1.659)
       }
    }
    yield* listen();yield* exit()
 }
 function* colour(){
    yield* speak('mrs')
    const t=story()
    for(const {items,i}of dyeStands){
       const {u,v}=items.find(o=>o.kind===requiredDyes[i])
       yield* approach(u,v,1.67);yield* touch(u,v);yield* listen()
       insist(t.bag&1<<i,'Plant '+i)
    }
    yield* shop('herbs')
    for(let n=0;n<12&&!t.complete;n++){
       const [from,to]=jugSolution(t.levels)
       yield* tool('pour'+from,.491);yield* tool('pour'+to,1.892)
    }
    yield* listen();yield* exit()
 }
 function* bowl(){
    yield* speak('turner')
    yield* approach(alleyStart-1.516,alleyZ+.29,1.24)
    yield* touch(alleyStart-.48,alleyZ+.29);yield* listen()
    const a=activity,t=story()
    insist(a?.kind==='bowl','Alley')
    for(let n=0;n<12&&!t.complete;n++){
       yield* untilOk(()=>!t.other||t.complete,29,'turn to bowl')
       if(t.complete)break
       yield* listen()
       const pin=tallPins.find(m=>m.pin.visible)
       aim(-HALF-(pin.base[1]-.131)/pin.base[0])
       press('KeyE');yield* delay(1.08);release('KeyE')
       yield* delay(.128)
       insist(a.flight,'Wood released')
       yield* untilOk(()=>!a.flight||a.endAt,14,'Pin movement')
    }
    yield* listen();yield* untilOk(()=>!activity,8,'End bowling')
 }
 function* fish(){
    yield* speak('pieter')
    for(const hole of fishHoles){
       yield* approach(hole.u,5,.91);yield* walk(hole.u,hole.v+1.36)
       yield* touch(hole.u-.516,hole.v)
       const a=activity
       insist(a?.kind==='angling','Cast from wharf '+hole.i)
       yield* listen();tap()
       const begin=time
       while(a.step==='cast'){
          insist(time<begin+7,'Range')
          yield
          aim(Math.atan2(x-a.center[0],z-a.center[1]))
          if(abs(a.power-dist(...a.center))<.54)tap()
       }
       yield* untilOk(()=>a.step==='wait'&&bobber.position.y<sea-.45,12,'Fish biting')
       tap();yield
       insist(a.step==='pull','Strike')
       while(a.step==='pull'){
          if(a.tension<.534)press('KeyE')
          else release('KeyE')
          yield
          insist(time<begin+80,'Line stuck')
       }
       release('KeyE')
       insist(a.step==='show','Fish landed')
       yield* delay(4);yield* listen();yield* walk(hole.u,5)
    }
    yield* speak('ferryman')
 }
 function* freight(){
    yield* speak('porter')
    const t=story()
    for(const order of [[1,3,2,4,4,2,3,1],[8,2,5,3,1,7,4,6]]){
       yield* shop('quay')
       for(const [i,weight]of order.entries()){
          const j=t.hold.indexOf(weight,i)
          if(i===j)continue
          yield* sequence('case'+i,'case'+j)
          if(activity?.endAt)break
       }
       yield* listen();yield* exit()
       if(t.stage===2)yield* speak('cooper')
    }
    insist(t.stage===4,'Manifest')
    yield* approach(209,5,.75);yield* walk(209,-14.45)
    yield* touch(206,-14.71)
    insist(rowTask?.kind==='cargo','Board lighter')
    const begin=time
    while(rowTask){
       const [u,v]=freightWay[rowTask.gate]
       c.stroke(u-1,v)
       yield
       insist(time<begin+310,'Freight marks '+rowTask?.gate)
    }
    steer()
    insist(t.stage===5,'Unload '+t.attempts)
    yield* walk(-116,3);yield* speak('jonas')
 }
 function* seating(){
    const u=dutch.u,v=dutch.v
    yield* approach(u-1.99,v-11.116,1.07);yield* speak('mercy')
    const t=story()
    insist(t.met,'Mercy')
    function* grab(){
       const [a,b]=endOfBench(t.place||benchOrigin,1,1.327)
       yield* touch(a,b,undefined,false,.2)
       insist(activity?.kind==='bench','Carrying bench')
       yield* listen()
    }
    function* roll(code,arrive){
       press(code)
       const begin=time
       while(!arrive(activity.p)){
          yield
          insist(time<begin+24,'Bench '+[code,activity.p?.map(pretty),activity.obstacle])
       }
       release(code)
    }
    function* turn(q){
       const begin=time
       do{
          aim(q,-.35);yield
          insist(time<begin+5,'Turning bench')
       }while(abs(normTurn(activity.p[2]-q))>.0045)
    }
    yield* walk(u-1.667,v-15.58);yield* walk(u+.732,v-15.68)
    yield* grab();yield* turn(PI)
    yield* roll('KeyD',p=>p[0]<.013)
    yield* roll('KeyW',()=>activity.obstacle==='bolt')
    yield* roll('KeyS',p=>p[1]<-12.111)
    tap('Space');yield* listen()
    yield* walk(u-1.069,v-14.396);yield* walk(u-1.162,v-9.617)
    yield* walk(u+.142,v-9.823);yield* touch(u+.247,v-8.697)
    yield* low();yield* touch(u+.247,v-8.697);yield* listen()
    insist(t.bolt,'Second leaf')
    yield* low(false)
    yield* walk(u-1.166,v-9.557);yield* walk(u-1.061,v-14.48);yield* walk(u,v-14.394)
    yield* grab();yield* turn(PI)
    yield* roll('KeyW',p=>p[1]>=-5.791);yield* listen()
    yield* roll('KeyA',p=>p[0]>=.795)
    yield* roll('KeyW',()=>activity.obstacle==='stool');yield* listen()
    tap('KeyC')
    yield* roll('KeyW',p=>p[1]>=3.129)
    tap('KeyC')
    yield* roll('KeyW',p=>p[1]>=4.025)
    yield* turn(HALF);yield* roll('KeyW',p=>p[0]<.027)
    yield;tap();yield* delay(.571);yield* listen()
    insist(t.front&&t.complete,'Set the pew down')
    yield* touch(u,v+5.961);yield* listen()
    yield* walk(u+1.835,v+3.057);yield* walk(u-.523,v+3.049)
    yield* touch(mercy.x,mercy.z);yield* listen()
 }
 function* fire(){
    yield* approach(128.9,60.442,1.267)
    yield* delay(.162)
    const smoke=hotSpots[0].at
    yield* touch(smoke.x,smoke.z,undefined,false,.193)
    const b=activity
    insist(b?.kind==='buckets','Fire')
    yield* walk(126.49,60.135)
    for(const index of [0,0,1,1,2,3]){
       yield* untilOk(()=>b.passing?.progress>=3.795,29,'Bucket')
       const p=b.passing.position
       yield* touch(p.x,p.z,undefined,false,.243)
       insist(b.held,'Full bucket')
       yield* delay(.792)
       yield* walk(128.356,60.122)
       if(index===3){tap('KeyC');yield* delay(.529)}
       sight(hotSpots[index].at)
       yield* delay(3.84)
       const wet=b.helped
       press('KeyE');yield* delay(.488);release('KeyE')
       yield* delay(1.51)
       insist(b.helped>wet,'Douse '+index+' '+b.heat)
       if(index===3){tap('KeyC');yield* delay(.587)}
       yield* walk(126.489,60.028)
       yield* touch(bucketPost.x,bucketPost.z,undefined,false,.259)
       yield* delay(1.871)
       insist(!b.held,'Returned bucket')
    }
    yield* untilOk(()=>!activity&&story().complete,78,'Aftermath')
    insist(journey.brigade.saved,'Saved the goods')
    yield* listen()
    const timeOut=time+65
    while(streetHands.some(g=>g.reclaim)){
       const stuck=streetHands.filter(g=>g.reclaim).map(g=>[g.key,...[g.x,g.z,g.gaze-time,g.wait-time].map(pretty),
          g.reclaim.path.length,g.reclaim.path[0],g.reclaim.path.at(-1),g.reclaim.along])
       insist(time<timeOut,'Tools '+JSON.stringify(stuck))
       yield
    }
    yield* speak('price');yield* speak('price')
    insist(journey.comments.coalStory,'Price should remember')
 }
 function* fruit(){
    yield* speak('elias')
    const t=story()
    for(const q of pluck){
       yield* approach(q.u,q.v+1.46,.6);yield* touch(q.u,q.v+.279)
       insist(activity?.kind==='picking','Basket')
       yield* listen();tap()
       const a=activity,at=time
       while(activity===a){
          // On the first tree catch the bad one, follow Elias's
          // warning and save the pair. Dodge it on the other two.
          const p=a.track,dest=p?p.shade===2&&q.i?(p.u>0?-1.24:1.23):p.u:a.basket
          steer(0,a.basket>dest+.135,a.basket<dest-.135)
          yield
          if(a.reject){
             if(a.reject.take==null&&time-a.reject.at>2.87&&action)tap()
          }else if(!p&&action&&a.t>14)tap()
          insist(time<at+110,'Fruit left '+q.i)
       }
       steer()
       insist(t.picked&1<<q.i,'Tree '+q.i)
       yield* listen()
    }
    yield* shop('orchard');yield* tool('basket')
    yield* tool('handle',6.42,null,true);release('KeyE')
    yield* listen();yield* tool('slide',3.15)
    yield* listen();yield* point('bar')
    for(let i=0;i<28&&t.stage===2;i++){
       press('KeyE');yield* delay(i===0?.86:.46)
       release('KeyE');yield* delay(.9)
    }
    insist(t.stage===3,'Cider '+[t.load,t.revolutions,t.pressed,activity?.hover?.name,activity?.press?.pressure].join(' / '))
    yield* listen();yield* exit()
    yield* speak('honey');yield* shop('homeFarm')
    yield* sequence('weight','board');yield* delay(1.07)
    for(const i of [0,2]){yield* tool('claim'+i);yield* listen()}
    yield* exit()
 }
 function* grinding(){
    yield* speak('hugh')
    const t=story()
    yield* approach(raceX+3.51,sluiceZ,.79);yield* touch(raceX+2.192,sluiceZ)
    yield* listen()
    insist(activity===climbGate.task,'Millrace')
    for(let i=windJam.length-1;i>=0;i--)yield* tool('pin'+i,.535)
    yield* listen();yield* tool('iron');yield* listen();yield* stand()
    insist(t.stage===2,'Gate')
    yield* shop('mill')
    for(let i=0;i<2;i++){
       yield* tool('flour')
       const begin=time
       while(activity){
          const g=activity.grinding()
          if(!g.running)break
          steer(0,g.feed-g.request>.031,g.request-g.feed>.031)
          yield
          insist(time<begin+66,'Mill feed')
       }
       steer();yield* listen();insist(t.portion>i,'Flour')
    }
    yield* exit();yield* approach(bankSeat[0],bankSeat[1],1.84)
    yield* touch(...bankSeat);yield* listen();yield* stand()
 }
 function* dog(){
    yield* speak('eliza')
    const t=story()
    yield* approach(3,171)
    yield* low()
    for(let q=0;q<15&&t.inPen!==63;q++){
       const g=flock.find(f=>!(t.inPen&(1<<f.key))),m=folds[g.band]
       yield* approach(m.u,188,1.013)
       yield* touch(g.x,g.z,undefined,false,1.01)
       yield* delay(1.11)
       const end=time+10
       while(!(t.inPen&(1<<g.key))&&time<end)yield
       if(c.trace)console.log('Passage flock',g.key,...[g.x,g.z,collie.x,collie.z,dogPoint.target,t.inPen,x,z].map(pretty))
    }
    insist(t.stage===2,'Folds '+t.inPen)
    for(const p of folds){
       yield* approach(p.u-1,184)
       const pt=p.latch.getWorldPosition(new V())
       yield* touch(pt.x,pt.z);yield* delay(1)
    }
    insist(t.stage===3,'Bars')
    yield* listen();yield* low(false)
    yield* approach(-124.38,181.82,.88);yield* low();yield* delay(.21)
    for(const b of [181.328,181.82,182.312])yield* touch(-125.4,b)
    insist(t.stage===4,'Missing lamb')
    yield* low(false);yield* speak('eliza')
 }
 function* coins(){
    yield* approach(6,122,1.042)
    yield* touch(martin.x,martin.z);yield* listen()
    const t=story(),d=lottery.bed.position
    yield* touch(6,d.z+.154)
    const a=activity
    insist(a?.kind==='pitch','Table')
    for(const [u,v]of [[0,0],[.236,.236],[-.236,-.118]]){
       yield* delay(5.46);yield* listen()
       insist(a.anim==='lead'&&action,'Throw '+a.anim)
       const pt=new V(d.x+v,d.y+.002,d.z-u).project(C)
       mouse(pt.x,pt.y);yield
       const [angle,p]=tossToward(u,v,0)
       insist(abs(a.angle-angle)<.02,'Aim')
       press('KeyE')
       yield* delay(Math.acos(1-2*p)/(.856*PI)-.009)
       release('KeyE');yield
    }
    yield* delay(1.41);yield* listen()
    insist(a.anim==='end'&&t.scores?.[0]>0,'Scoring '+t.scores)
    if(!t.complete){
       yield* delay(1.75);tap();yield* untilOk(()=>a.anim==='study'&&action,3,'Pick up a counter')
       insist(a.anim==='study'&&action,'Inspect')
       tap();yield* delay(.82)
       insist(t.complete&&journey.kits.portrait,'Old coin')
       yield* listen();yield* delay(1.29)
    }
    yield* stand()
 }
 function* dice(){
    yield* approach(-14,60.7,1.58)
    yield* touch(-14,60.7,undefined,false,1.14)
    yield* listen()
    yield* walk(-1.651,1.82)
    yield* touch(ivBoardX,ivBoardZ)
    const a=activity,t=story(),o=indoor.scene.userData.ordinary
    insist(a?.kind==='barlow','Seat')
    function play(thing){
       const p=o[thing].position.clone()
       if(thing==='cup')p.y+=a.anim==='return'?-.08:.09
       p.add(o.table.position).project(C)
       mouse(p.x,p.y)
       insist(action,'Missed '+thing+' '+a.anim)
       tap()
    }
    let asked=false,seen=false,end=time+450
    while(activity===a&&time<end){
       yield
       if(activity!==a)break
       if(a.anim==='arrival'&&!a.covered&&a.visit>1.316)play('cup')
       if(a.anim==='ready'&&time-a.started>2.681&&time>a.next&&time-a.lastDie>.753){
          play(t.pot>=7||t.scores[0]+t.pot>=15?'cup':'die')
       }
       if(a.anim==='speak'&&voiceId==='ivFix9')asked=true
       if(a.anim==='speak'&&voiceId==='ivFix13')seen=true
       if(a.anim==='return'&&time-a.start>1.04)play('cup')
    }
    insist(t.won&&asked&&seen&&t.covered&&!coatWon,'Lost story '+JSON.stringify([a.anim,t,asked,seen,coatWon]))
    yield* listen()
    yield* walk(-.051,1.452);yield* walk(-.012,-2.197);yield* walk(-1.657,-2.213)
    yield* touch(pegX,-3.383)
    insist(t.complete&&coatWon&&bribe,'Coat')
    yield* listen();yield* walk(-.15,-1.813)
    yield* exit()
 }
 function* coach(){
    yield* speak('isaac');yield* speak('jacob')
    const t=story()
    yield* shop('wheel')
    for(let i=0;i<3;i++){
       for(let q=-1;q<=70;q++){
          const [u,v]=lerpCurve(curves[i],Math.max(0,q)/70)
          const p=activity.linePoint(u,v).add(activity.board.position).project(C)
          mouse(p.x,p.y);yield* delay(.058)
          if(q===-1)tap()
       }
       yield* listen()
       insist(t.cuts===i+1,'Cuts '+t.cuts)
    }
    yield* exit()
    yield* shop('smith')
    yield* sequence('air','air')
    const pins=[0,4,2,6,1,5,3,7]
    for(let turn=0;t.set<8&&turn<24;turn++){
       const state=$('stance').textContent
       // The band can cool between aiming and striking. Read the
       // raised pin again before each hit, including on a cold miss.
       if(state.startsWith('Cold'))yield* tool('air')
       else if(state.startsWith('Too hot'))yield* delay(.52)
       else yield* tool('iron'+pins[t.set])
    }
    insist(t.set===8,'Iron '+t.set)
    yield* tool('water');yield* listen();yield* exit()
    yield* speak('daniel')
    insist(t.stage===5,'Box')
    function* drive(){
       const [u,v]=homeCart(t)
       yield* approach(u,v);yield* touch(u,v)
       const a=activity
       insist(a?.kind==='driver','Driver')
       const end=time+357
       while(activity&&time<end){
          let [i,j]=a.route[a.next]
          const e=normTurn(Math.atan2(x-i,z-j)-a.angle)
          const last=a.next===a.route.length-1
          const finish=last&&a.v<2.1
          steer(abs(e)<.654||finish,e>.07,e<-.07,
                !finish&&(abs(e)>.662||last&&dist(i,j)<8))
          yield
       }
       steer()
       insist(!activity,'Cart '+[a.next,t.attempts,x,z,a.v,a.angle].map(pretty))
       yield* listen()
    }
    yield* drive()
    insist(t.stage===6,'Arrival')
    yield* speak('doyle');yield* speak('grace')
    yield* inside('tailor');yield* walk(2.96,.711);yield* walk(3.1,-.633)
    yield* touch(3.008,-1.867);yield* listen();yield* touch(3.008,-1.867)
    insist(t.stage===9,'Pass')
    yield* walk(3,1.77);yield* exit()
    yield* speak('doyle')
    yield* drive()
 }
 function* trial(){
    yield* speak('kitty');yield* shop('sailmaker')
    const t=story()
    for(let changes of sheetChanges){
       for(let [i,n]of changes.entries())for(let k=0;k<abs(n);k++)yield* tool("line"+i+(n<0?'l':'r'))
       yield* delay(1.46);yield* listen()
    }
    insist(t.stage===2,'Rigging')
    yield* exit();yield* approach(-168,3.5,.62)
    yield* walk(-168,-11.21)
    yield* touch(-171.154,-11.306)
    const a=activity
    insist(a?.sailing,'Aboard')
    let end=time+886,tack=-1,old=-1
    while(activity&&time<end){
       const k=a.leg,[u,v]=riverCourse[k],d=dist(u,v)
       if(k!==old&&c.trace)console.log('Passage tack',k,...[time,x,z,a.wind,a.angle,a.v,d].map(pretty))
       old=k
       let course=Math.atan2(x-u,z-v)
       if(k===1&&x>u+2){
          if(z< -86)tack=1
          if(z> -34)tack=-1
          if(abs(normTurn(course-a.wind))<1.037)course=a.wind+1.037*tack
       }
       const e=normTurn(course-a.angle-a.hand*.134)
       steer(a.boom>a.ideal+.035,e>.036,e<-.036,a.boom<a.ideal-.035)
       if(k===2&&d<10.035&&a.v>1.29)press('KeyE')
       else release('KeyE')
       if(a.spill===1){
          aim(a.angle+.21,-.684)
          if(action)tap()
       }
       yield
    }
    steer();release('KeyE')
    insist(t.stage===3&&t.pumped,'Docked '+[t.stage,t.pumped,t.attempts,a.leg,a.spill])
    yield* listen();yield* speak('kitty')
 }
 function* potter(){
    yield* speak('maggie')
    const t=story()
    for(let {u,v,k,packing}of freightBins){
       yield* approach(u,v+1.54,.77);yield* touch(u,v+.107);yield* listen()
       if(k===2){
          yield* touch(u+.24,v+.066)
          yield* untilOk(()=>t.straw&&packing.position.x>.535,3,'straw')
          yield* touch(u+.343,v+.202);yield* listen()
       }
    }
    insist(t.stage===2,'Tack')
    yield* speak('maggie')
    yield* shop('potter')
    for(let i=0;i<7;i++){
       yield* point('clay',activity.linePoint(.126+clayMarks[i],.241,clayHeight(i)))
       press('KeyE');yield* delay(1.64);release('KeyE');yield* delay(.37)
    }
    insist(t.stage===4,'Shaped '+t.size);yield* listen()
    yield* tool('ink')
    press('KeyE')
    for(let i=0;i<=142;i++){
       const u=i/142
       const p=activity.linePoint(.126+.134*u*cos(u*16),.241,.35+.135*u*sin(u*16)).add(activity.board.position).project(C)
       mouse(p.x,p.y);yield* delay(.047)
    }
    release('KeyE');yield* delay(.81);yield* listen()
    yield* tool('ink');yield* listen();yield* exit()
    yield* speak('elias')
 }
 function* beams(){
    const w=timberWork
    yield* speak('bess')
    const t=story()
    insist(t.stage===1,'Bess')
    yield* walk(farmFoot[0],farmFoot[1],.151)
    yield* touch(farmX+ladderAt,farmZ+atRail(1.211),undefined,false,.31)
    const a=activity
    insist(a?.kind==='barn','Ladder')
    steer(1)
    yield* untilOk(()=>a.walk,8,'climb')
    steer()
    function* over(u,v){
       const till=time+12
       while(time<till&&hypot(u-x+farmX,v-z+farmZ)>.12){
          aim(0,-.782)
          const ix=farmX+u-x,iz=farmZ+v-z
          steer(iz<-.075,ix<-.075,ix>.075,iz>.075)
          yield
       }
       steer()
       insist(time<till,'Cross '+[u,v,a.bay,a.slip,a.low,a.duck])
    }
    if(!a.low)tap('KeyC')
    yield* over(plankWays[0],bentRows[0]);yield* over(plankWays[0],bentRows[1])
    yield* over(plankWays[1],bentRows[1])
    steer(1);yield* delay(1.11);steer()
    yield* touch(farmX+2.31,farmZ+1.74,undefined,true,.109)
    yield* delay(.88);release('KeyE');yield* delay(.89)
    insist(a.fed>.26&&!t.settled,'Part pay out')
    yield* touch(farmX+2.31,farmZ+1.74,undefined,true,.109)
    yield* delay(1.54);release('KeyE')
    insist(t.settled,'Lower end')
    yield* over(plankWays[1],bentRows[2]);yield* over(plankWays[2],bentRows[2])
    yield* over(plankWays[2],bentRows[3]);yield* over(plankWays[2],-6.551)
    yield* over(-4.38,-6.551)
    tap('KeyC');yield* delay(.534);yield* listen()
    yield* untilOk(()=>!w.queue.length&&w.place==='lane',30,'Bess on lane')
    yield* touch(w.signal.x,w.signal.z)
    insist(a.wait,'First wave')
    yield* listen();aim(1.678,-.216)
    yield* untilOk(()=>!w.queue.length&&w.place==='crossing',31,'Bess at crossing')
    yield* delay(.74)
    yield* touch(w.signal.x,w.signal.z)
    insist(t.stage===2,'Second wave')
    yield* listen()
    tap('Space');yield* delay(2.53)
    insist(!activity&&dist(...farmFoot)<.4,'Off ladder')
    yield* untilOk(()=>!w.queue.length,27,'Bess returning')
    yield* speak('bess')
 }
 function* net(){
    yield* speak('judith');yield* shop('fish')
    const t=story()
    for(let i=0;i<42&&t.stage===1;i++){
       const [from,to]=untangleHint(t.nodes)
       insist(from!=null&&to!=null,'Floats '+t.nodes)
       yield* sequence('peg'+from,'peg'+to);yield* listen()
    }
    insist(t.stage===2,'Lost');yield* exit()
    yield* shop('cooper')
    yield* tool('notice0');yield* listen()
    yield* sequence('lower','notice1')
    yield* listen();yield* tool('lower');yield* exit()
    insist(t.stage===3,'Two papers')
    const b=oysterBoats[2]
    yield* approach(b.u,b.v+2.431,.65)
    yield* low()
    yield* touch(b.u,b.v+.957);yield* listen()
    insist(t.stage===4,'Found Ned');yield* low(false)
    for(const cover of netCovers){
       const {u,v,i}=cover
       for(let turn=0;t.safe<i&&turn<4;turn++){
          yield* approach(u,v-1.432,.548)
          if(dist(u,v)>2.546)yield* walk(u,v-1.422,.214)
          const g=sheerLegs[t.safe]
          const throwHere=t.safe<2&&canThrow()
          if(throwHere){
             const k=g.anchor
             aim(Math.atan2(x-k[0]+8.91,z-k[1]-15.04),.548)
             yield* delay(.067);tap('KeyQ')
             insist(pebble,'Ready to throw')
             yield* delay(pebble.duration+1.046)
          }
          yield* untilOk(()=>throwHere&&shadowSlip.retire>time+7||
             (t.safe===7?g.yaw<1.78&&g.x<348:g.yaw<.286&&g.z<g.anchor[1]+1.9),32,'Lookout '+i)
          yield* touch(u,v)
          insist(shadowSlip.to,'No whistle '+i)
          yield* untilOk(()=>!shadowSlip.to,32,'Follow '+i)
          if(c.trace)console.log('Passage whistle',i,t.safe,t.attempts)
          yield* listen()
       }
       insist(t.safe>=i,'Ned '+[i,t.safe,t.attempts])
    }
    yield* approach(judith.x,judith.z,2.19);yield* listen()
    insist(t.stage===6,'Judith arrived '+t.stage)
    yield* approach(348.966,39.5,.76);yield* touch(pullLocation.x,pullLocation.z)
    yield* listen();insist(t.complete&&!t.public,'Witness')
 }
 function* laundry(){
    yield* speak('hyde')
    const t=story()
    yield* approach(332,97)
    yield* low()
    for(const b of linenBins){
       const i=b.i,[u,v]=[[340.08,93.8],[348.77,85.35],[357.54,96.21]][i]
       for(let m=0;m<5&&!(t.counted&1<<i);m++){
          const before=t.attempts
          try{
             yield* low()
             // Come in from the closest edge of the yard. Wait for a
             // clear approach instead of running straight back at him.
             if(i===0){
                yield* approach(332,97,.9)
             }else if(i===1){
                if(x>333&&z>87)yield* approach(332,97,1)
                yield* approach(331,79,.86)
                yield* approach(349,79,.66)
             }else{
                if(z<86){
                   yield* approach(349,79,.89)
                   yield* approach(366,79,.89)
                }else yield* approach(332,102,.79)
                yield* approach(366,102,.711)
                yield* approach(358,102,.742)
             }
             const limit=time+76
             const clear=()=>i===0?factor.x>352&&factor.z<88:
                i===1?factor.x>359&&factor.z>90:factor.x<344&&factor.z<94
             while(!clear()&&time<limit)yield
             if(!i&&!racks[0].down){
                yield* approach(336.5,96,.86);yield* touch(337.7,96);yield* delay(.251)
             }
             if(i===2)yield* approach(357.54,100.55,.53)
             if(i===1)yield* approach(349,81,.594)
             if(i===2&&factor.x>348){
                aim(Math.atan2(x-344,z-100),.421);tap('KeyQ');yield
             }
             yield* approach(u,v,.721)
             if(dist(b.u,b.v)>2.36)yield* walk(u,v)
             yield* touch(b.u,b.v,undefined,true)
             yield* delay(1.79);release('KeyE')
          }catch(e){
             release('KeyE');steer()
             if(t.attempts===before)throw e
             yield* listen()
          }
          if(c.trace)console.log('Passage lid',i,t.counted,t.attempts,...[factor.x,factor.z,x,z].map(pretty))
          if(t.stage===2)break
       }
    }
    insist(t.stage===2,'Covers')
    yield* low(false);yield* listen()
    yield* speak('hyde');insist(t.stage===3,'Buyer')
    yield* shop('boat')
    yield* sequence('rag1','rag0')
    yield* delay(2)
    for(const [i,j] of [[0,3],[7,9],[2,14],[4,12],[6,11],[1,15]])yield* sequence('rag'+i,'rag'+j)
    yield* listen();insist(t.stage===4,'Rags')
    yield* exit();yield* speak('hyde')
 }
 function* atTable(){
    for(const p of afterVisits){
       if(!wishToTell(p))continue
       yield* touch(.197,-.451);yield* delay(.709)
       insist(activity?.kind==='remember','No sketch')
       yield* listen()
       yield* point('remember-'+p.id)
       tap();yield
       insist(journey.shared?.[p.id],'Not shared '+p.id)
       yield* delay(1.43);yield* listen()
       insist(!activity,'Sketch still open')
    }
    insist(!stillToTell(),'Story untold')
 }
 function* partOfStreet(w,mark,aim){
    const {u,v}=w
    yield* approach(u,v+1.75,.762)
    yield* walk(u,v+1.54)
    yield* listen()
    yield* touch(w.g.x,w.g.z,w.g.group.position.y+1.342,false,.412)
    yield* listen()
    yield* touch(u,v+mark,w.y+aim,false,.316)
    yield* delay(.644);yield* listen()
 }
 function* cleanFlax(){
    const f=sweepings
    yield* partOfStreet(f,.052,.111)
    const a=activity
    insist(a?.kind==='flax','Come to the fan')
    for(let i=0;i<13&&a.state!=='clean';i++){
       yield* untilOk(()=>f.windAt(time+.856)>1.179,17.53,'Wind')
       press('KeyE');yield* delay(.543);release('KeyE')
       yield* delay(.166);press('KeyA');yield* delay(.107);release('KeyA')
       yield* untilOk(()=>a.state==='clean'||a.state==='rest',3.16,'Straw falls')
       yield* delay(.49);yield* listen()
    }
    insist(a.state==='clean','Chaff')
    tap()
    yield* untilOk(()=>!activity,3.19,'Pour into sack')
    yield* listen()
    if(journey.comments.seedPending){
       yield* touch(f.u,f.v+.123,f.y+.055,false,.175)
       insist(activity?.kind==='corners','Wage')
       yield* delay(.91);yield* listen()
       press('KeyD');yield* delay(.851);release('KeyD')
       press('KeyA');yield* delay(.869);release('KeyA')
       yield* listen()
       press('KeyE');yield* delay(1.49);release('KeyE')
       yield* untilOk(()=>!activity,3.5,'Cloth empty')
       yield* listen()
    }
    yield* touch(f.g.x,f.g.z,f.g.group.position.y+1.321,false,.381)
    yield* listen()
 }
 function* foundRule(){
    const f=shortMeasure
    yield* partOfStreet(f,.067,.064)
    const a=activity
    insist(a?.kind==='bevel','At the chest')
    const r=()=>a.report()
    function* doIt(wait=.833){
       tap();yield* delay(wait);yield* listen()
    }
    for(let i=0;i<6;i++)yield* doIt(i===1?1.757:1.034)
    insist(r().p===1,'Read the paper '+r().paperStep)
    press('KeyD');yield* delay(1.757);release('KeyD');yield* doIt(1.226)
    press('KeyA');yield* delay(.813);release('KeyA');yield* doIt()
    press('KeyD')
    yield* untilOk(()=>r().p===4,5.54,'Find the short foot')
    release('KeyD')
    yield* listen()
    yield* doIt(1.412);yield* doIt(.847);yield* doIt(1.262)
    insist(r().p===5&&r().gotOld,'Short piece')
    press('KeyD')
    yield* untilOk(()=>r().error<.014,1.868,'Bevel angle')
    release('KeyD');yield* doIt(1.769)
    press('KeyA')
    yield* untilOk(()=>r().shift<.0013,2.97,'Place blank')
    release('KeyA');yield* doIt(1.174)
    press('KeyE');yield* delay(1.94);release('KeyE')
    yield* untilOk(()=>r().p===8,7.29,'Saw')
    yield* listen()
    press('KeyW');yield* delay(1.272);release('KeyW');yield* listen()
    insist(r().p===9,'Fit')
    for(let i=0;i<4;i++)yield* doIt(.592)
    yield* delay(1.173);yield* listen()
    insist(r().p===10,'Both ends down')
    press('KeyD');yield* delay(2.633);release('KeyD')
    yield* listen();yield* doIt(1.361)
    insist(!activity&&f.progress()===11,'Notice')
    yield* touch(f.post.x,f.post.z,f.post.y,false,.178)
    yield* delay(.83);tap()
    yield* untilOk(()=>!activity,4.27,'Nail in post')
    yield* listen()
 }
 function* bubbleGame(){
    const w=cooperYard,{g,davy,u,v,y}=w
    yield* approach(u,v+1.795,.604)
    yield* walk(u,v+1.511,.176);yield* listen()
    function* chat(f){
       yield* touch(f.x,f.z,f.group.position.y+f.h*.771,false,.18)
       yield* listen()
    }
    function* start(){
       yield* touch(u-.331,v+.041,y+.106,false,.16)
       yield* delay(1.468);yield* listen()
       insist(activity?.kind==='oak','At the rack')
    }
    const mode=()=>activity?.report?.().mode
    const turn=function*(state,t=.844){
       tap();yield* delay(t);yield* listen()
       insist(mode()===state,'Bench needs '+state+' at '+mode())
    }
    yield* chat(davy);yield* chat(g);yield* start()
    let stopped=-1
    for(let i=0;i<3;i++){
       yield* turn('hold')
       yield* turn('ready',1.383)
       press('KeyE');yield* delay(.942);release('KeyE')
       yield* delay(.155)
       if(mode()==='empty')stopped=activity.report().slot
       yield* delay(3.792);yield* listen()
       insist(mode()===(i<2?'rack':'judge'),'Blow '+i+' '+JSON.stringify(activity.report()))
    }
    // The order on the rack can change. Use the test that produced no bubble.
    insist(stopped>=0,'Remember the blocked stick')
    for(let tries=0;tries<3&&activity.report().slot!==stopped;tries++){
       tap('KeyD');yield* delay(.17)
    }
    tap();yield* untilOk(()=>mode()==='study',2.43,'Select oak')
    yield* listen()
    if(mode()==='study')tap()
    yield* untilOk(()=>mode()==='choice',3.254,'Offer oak')
    yield* listen()
    tap('KeyA');yield* delay(.19)
    tap();yield* delay(2.17);yield* listen()
    yield* untilOk(()=>!activity,3.003,'Withdraw the button')
    yield* chat(g);yield* chat(g)
    yield* start()
    press('KeyA');yield* delay(.62);release('KeyA')
    press('KeyW');yield* delay(.034);release('KeyW')
    for(let n=0;n<9&&!journey.comments.kegFly;n++){
       yield* untilOk(()=>mode()==='ready',4.98,'Dip again')
       yield* delay(.611);press('KeyE');yield* delay(.962);release('KeyE')
       yield* delay(2.375)
    }
    yield* listen();tap('Space');yield* delay(.562)
    insist(!activity&&streetDone('oak'),'Fly '+JSON.stringify([journey.comments.kegPaid,journey.comments.kegFly]))
 }
 function* hearingTheCase(){
    function* route(...points){
       for(let p of points)yield* walk(...p,.103)
    }
    function* realObject(where,delayAfter=.19){
       const p=where.clone().project(C)
       mouse(p.x,p.y);yield
       insist(action,'Could not take hold of '+where.toArray().map(pretty))
       tap()
       yield* delay(delayAfter)
    }
    function* tryDirection(i){
       const a=activity
       const [q,p]=indoor.glass.angleFor(i)
       const start=time
       while(hypot(a.angle-q,a.tilt-p)>.022){
          insist(time-start<7,'No reflection')
          steer(a.tilt>p+.011,a.angle>q+.013,a.angle<q-.013,a.tilt<p-.011)
          yield
       }
       steer()
       yield* delay(.428)
       insist(a.nearest?.tile.hand===i&&a.nearest.distance<.078,'Facing the wrong way')
       tap();yield* delay(.672)
       yield* listen()
    }
    function* stairs(){
       yield* route([.562,2.528],[.59,-2.55],[-.596,-2.468],[-.595,2.478],[2.683,2.453])
    }
    function* down(oneMore){
       yield* route([2.701,2.458],[-.58,2.456],[-.57,-2.518],[.53,-2.462],[.541,2.548])
       if(oneMore)yield* route([-.594,2.468],[-.584,-2.492],[.534,-2.447],[.564,2.48])
    }
    function* pastDoor(){
       yield* route([2.687,1.779],[2.713,-1.736])
       const door=indoor.lock
       yield* touch(door.handle.x,door.handle.z)
       yield* delay(1)
       insist(door.pos===0,'Door open')
       yield* touch(door.eye.x,door.eye.z)
       yield* delay(.88)
       insist(activity?.kind==='glass','At the hole')
    }
    function* backThrough(){
       const door=indoor.lock
       yield* untilOk(()=>!activity,5.476,'leave mirror')
       yield* touch(door.handle.x,door.handle.z)
       yield* delay(1.018)
       insist(door.pos===1,'Behind the door')
       yield* route([2.733,.779])
    }
    function* testTheStep(){
       const {U,Z,base}=crookedStep
       const before=base.position
       yield* walk(U-.151,Z+1.26,.119)
       yield* listen()
       yield* touch(U,Z+.083)
       yield* delay(.412);yield* listen()
       const t=silverStory().tread
       insist(activity?.kind==='tread'&&t,'A squeaky step')
       const {hole,target,hammerRest,bridge,scraps}=activity.kit
       const world=p=>p.clone().add(before)
       const at=function*(v,what){
          const p=world(v).project(C)
          mouse(p.x,p.y);yield
          insist(action&&activity.selected===what,'Expected '+what+', found '+activity.selected+' at '+[p.x,p.y].map(pretty))
       }
       function* pull(early=false){
          yield* at(hole,'pull')
          press('KeyE');yield* delay(.106)
          if(!t.caught){
             steer(0,0,1)
             yield* untilOk(()=>t.caught,.973,'The claw slid off')
             steer()
          }
          steer(0,0,0,1)
          yield* untilOk(()=>early?t.raised:t.removed,.977,'Taking a second bite')
          steer();release('KeyE')
          yield* delay(1.265);yield* listen()
       }
       yield* at(hammerRest,'hammer')
       tap();yield* delay(.613);yield* listen()
       yield* pull(true)
       yield* at(bridge,'stone')
       tap();yield* delay(1.467);yield* listen()
       insist(t.braced,'Brace with brick')
       yield* pull()
       for(let i of [2,0,1]){
          yield* at(scraps[i].rest,i+1)
          tap();yield* delay(.421)
          const gap=world(target).project(C)
          mouse(gap.x,gap.y);yield* delay(1.267);yield* listen()
          insist(i===2?t.thick:!i?t.soft:t.fit,'Fitting shim '+i)
       }
       for(let i=0;i<8&&!t.fixed;i++){
          yield* at(target,'hit')
          press('KeyE');yield* delay(i===1?.857:.066)
          release('KeyE');yield* delay(.827);yield* listen()
       }
       yield* delay(1.912)
       insist(t.fixed&&t.hard&&!activity,'Board still moves')
    }
    function* wornPlaces(){
       yield* route([3.825,1.911])
       const table=caseSight.table
       yield* touch(table.x,table.z)
       yield* delay(.472);yield* listen()
       insist(activity?.kind==='crank','Could not inspect the tabletop')
       const {base,socket,marks}=indoor.crank
       for(let p of marks){
          yield* realObject(base.localToWorld(p.clone()),.52)
          yield* listen()
       }
       insist(silverStory().marks,'Four rings in the finish')
       yield* realObject(base.localToWorld(socket.clone()),1.687)
       yield* listen()
       insist(silverStory().clock&&activity.selected==='crank','Missing clock')
       tap();yield* delay(1.188);yield* listen()
       insist(Math.abs(activity.angle)>.41,'Crank would not turn')
       tap('Space');yield* delay(1.386);yield* listen()
       yield* stand()
    }
    const {u,v,g}=beforeHisName
    yield* approach(u,v+1.473,.468)
    yield* listen()
    yield* touch(g.x,g.z)
    yield* listen()
    const s=silverStory()
    insist(s.philip,'Still no pen')
    yield* testTheStep()
    yield* inside('lease')
    yield* stairs()
    yield* listen()
    yield* route([3.266,1.609])
    for(let i=0;i<4;i++){
       const a=indoor.phoebe.a
       yield* touch(a.x,a.z);yield* listen()
    }
    insist(s.dog,'She has not told us about the dog')
    yield* wornPlaces()
    yield* pastDoor()
    yield* listen()
    yield* backThrough()
    yield* down(true)
    yield* route([1.88,2.194],[3.508,1.951],[3.669,-1.137])
    yield* touch(chestAt.x,chestAt.z)
    yield* listen()
    insist(activity?.kind==='chest','Did not find the green chest')
    const chest=indoor.chest
    for(let n=0;n<chest.boards.length;n++){
       const b=chest.boards.find(q=>!(s.boards&q.bit)&&q.over.every(t=>s.boards&t.bit))
       insist(b,'Reached bottom of stack')
       for(let d of [0,-.236,.219,-.39,.393]){
          const p=b.piece.localToWorld(new V(b.w*d,.021,0)).project(C)
          mouse(p.x,p.y);yield
          if(activity.selected===b.i+1)break
       }
       insist(action&&activity.selected===b.i+1,'Another board in front')
       tap()
       yield* delay(1.16)
    }
    yield* listen()
    for(let key of ['lift','take']){
       mouse(0,0);yield
       insist(activity.selected===key,'Got '+activity.selected+' at chest')
       tap();yield* delay(1.42);yield* listen()
    }
    insist(s.glass===1,'No glass in hand')
    yield* route([3.659,1.923],[1.871,2.201],[.564,2.483],[.551,-2.436],[-.601,-2.439],[-.588,2.486])
    yield* stairs()
    yield* route([3.72,1.916])
    yield* touch(caseSight.table.x,caseSight.table.z)
    yield* listen()
    yield* pastDoor()
    yield* listen()
    yield* tryDirection(-1)
    yield* tryDirection(1)
    insist(s.wrongView&&s.tested,'The two reflections')
    yield* backThrough()
    yield* route([4.265,1.548])
    yield* listen()
    const fireside=i=>indoor.tiles.find(o=>o.hand===i).world
    const horseback=fireside(1)
    yield* touch(horseback.x,horseback.z)
    yield* delay(.606);yield* listen()
    yield* realObject(fireside(-1),.712);yield* listen()
    yield* realObject(horseback,1.452);yield* listen()
    yield* realObject(horseback.clone().add(new V(0,.061,0)),1.58);yield* listen()
    yield* realObject(horseback,.891);yield* listen()
    insist(activity?.kind==='watch','No case on hearth')
    const item=indoor.find
    yield* realObject(item.button.getWorldPosition(new V()),.975)
    yield* listen()
    yield* realObject(item.paper.getWorldPosition(new V()),1.62)
    yield* listen()
    tap();yield* delay(.587)
    const sister=indoor.phoebe.a
    yield* touch(sister.x,sister.z);yield* listen()
    insist(s.where==='phoebe','Did not leave the case')
    yield* down()
    yield* touch(.171,3.184)
    yield* listen()
    yield* approach(u,v+1.426,.453)
    yield* touch(g.x,g.z)
    yield* listen()
    yield* touch(u,v)
    yield* delay(.687)
    insist(activity?.kind==='losses','The list')
    mouse(.264,-.316);yield
    press('KeyE');yield* delay(6.93);release('KeyE')
    yield* listen()
    yield* untilOk(()=>!activity,6,'Ink')
    yield* inside('lease')
    yield* route([-2.481,2.448],[-2.331,.568])
    yield* listen()
    yield* touch(-3.847,-.066)
    yield* listen()
    insist(activity?.kind==='teatime','Invitation')
    const h=indoor.hostess,t=s.afternoon
    const where=q=>q.clone().applyMatrix4(h.board.matrixWorld)
    yield* realObject(where(new V(-.017,.079,-.106)),3.013)
    yield* listen()
    yield* realObject(where(new V(-.372,.047,.26)),3.231)
    yield* listen()
    insist(t.drank,'Did not drink')
    yield* realObject(where(new V(.424,.023,.03)),1.171)
    yield* untilOk(()=>t.heard===1,52,'Read other entry')
    tap()
    yield* untilOk(()=>t.open,4,'Unfold')
    yield* delay(.852);tap()
    yield* untilOk(()=>t.heard===9,133,'Listen at tea')
    yield* realObject(where(h.bread.position),2.014)
    yield* listen()
    yield* stand()
    yield* listen()
    yield* route([-2.59,2.488],[.526,2.478],[.536,-2.481],[-1.92,-2.502])
    yield* touch(indoor.overlook.center,-3.277)
    yield* delay(3.346);yield* listen()
    press('KeyA');yield* delay(1.128*C.aspect/1.784);release('KeyA')
    press('KeyZ');yield* delay(2.622);yield* listen()
    insist(activity.focus>.97&&C.fov<23,'No focus at sash')
    release('KeyZ')
    insist(s.gravel,'No view from the window')
    tap()
    yield* untilOk(()=>!activity,3.845,'Close sash')
    yield* route([.574,-2.414],[.553,2.476])
    yield* touch(.171,3.184)
    insist(!room,'Leave stone house')
 }
 function* borrowedIron(){
    const {a,b,y}=bareHouse
    const {a:A,b:B,y:Y}=twoFeet
    const stage=shutterYard.half
    const p=()=>journey.pairWork
    const step=(u,v)=>walk(a+u,b+v,.055)
    const home=(u,v)=>walk(A+u,B+v,.073)
    const here=(u,v,h)=>new V(u+a,h+y,v+b)
    const near=(u,v,h)=>new V(u+A,h+Y,v+B)
    function* pick(target,hold=false,wait=.177){
       for(let t=time;t<=time&&time-t<wait;){
          sight(typeof target==='function'?target():target)
          yield
       }
       insist(action,'Lost contact '+[pretty(yaw),pretty(pitch),shutterYard.high,activity?.mode,stage.doing,stage.nails.working?.k]+' '+JSON.stringify(contacts.slice(0,5).map(c=>c.p.toArray().map(pretty))))
       if(hold)press('KeyE')
       else tap()
       yield
    }
    yield* approach(a+4.868,b,.243)
    yield* delay(.184)
    yield* walk(a+4.84,b+2.826,.182)
    yield* listen()
    for(let name of ['cilla','jasper','jasper','jasper','cilla']){
       let g=locals[name]
       yield* pick(new V(g.x,g.group.position.y+1.301,g.z))
       yield* listen()
    }
    yield* walk(a+4.766,b+.016,.106)
    yield* step(2.128,0);yield* step(.273,.731);yield* step(-.179,.441)
    mark('Under the flight')
    yield* listen()
    yield* pick(here(-1.061,.139,1.071),true)
    yield* untilOk(()=>p()?.turn===2,6.27,'lift stairs')
    release('KeyE');yield* delay(.427)
    yield* listen()
    yield* step(-.48,2.838);yield* step(-1.392,2.76)
    yield* step(-2.144,2.73);yield* step(-2.104,.321)
    yield* step(-2.134,-2.55);yield* step(-1.672,-2.91)
    yield* listen()
    insist(shutterYard.high===2,'No loft')
    yield* pick(here(-.542,-3.356,2.766))
    yield* delay(1.103)
    insist(shutterYard.carrying,'No loose plank')
    yield* step(-.31,-2.816)
    yield* pick(here(-.287,.01,2.76))
    yield* delay(1.044)
    yield* low();yield* step(-.304,-.067);yield* listen()
    yield* pick(here(-.303,-.706,2.766))
    yield* delay(.873)
    insist(shutterYard.carrying,'Left the span')
    yield* step(1.578,-.069)
    yield* pick(here(1.586,2.68,2.775))
    yield* delay(1.144)
    yield* step(1.588,3.331)
    yield* low(false)
    yield* step(1.658,3.78)
    yield* delay(.714)
    mark('Above the street')
    const ring=()=>new V(-.093,.039,-.177).applyQuaternion(stage.turn.quaternion).add(stage.turn.position).add(here(0,0,0))
    sight(ring());yield* listen()
    for(let k=0;k<3&&!p().onSill;k++){
       yield* untilOk(()=>stage.gust<.105,13,'lull at the window')
       yield* pick(ring,true,.099)
       yield* untilOk(()=>stage.doing==='lift'||!stage.doing,3.186,'clear lower hook')
       release('KeyE')
       yield* untilOk(()=>!stage.doing,4.1,'draw inside')
       yield* delay(.51)
    }
    insist(p().onSill,'No shutter on blocks')
    yield* listen()
    for(const i of [3,2,1,0,4,5,6,7]){
       let q=stage.leaf.heads[i].g.position.clone().applyQuaternion(stage.turn.quaternion).add(stage.turn.position)
       yield* pick(q.add(here(0,0,0)),true,.487)
       insist(stage.nails.working?.k===i,'Wrong nail '+i+' got '+stage.nails.working?.k)
       yield* untilOk(()=>stage.nails.working?.popped,2.17,'pull nail')
       yield* delay(.14)
       release('KeyE')
       yield* untilOk(()=>!stage.nails.working,2.813,'clear jaw')
       insist(p().plucked&(1<<i),'Cracked '+i)
       yield* listen()
    }
    yield* pick(stage.line.base.clone().add(here(0,0,0)),false,.589)
    yield* untilOk(()=>p().tied,3.191,'hitch')
    yield* listen()
    yield* pick(stage.line.base.clone().add(here(0,0,0)),true,.493)
    yield* untilOk(()=>stage.doing==='lower',4.03,'lower leaf')
    release('KeyE')
    yield* untilOk(()=>p().resolution,9.638,'handoff')
    yield* delay(.683)
    yield* listen()
    yield* step(1.743,3.872)
    yield* pick(here(2.327,2.743,2.863))
    yield* delay(1.49)
    yield* pick(here(2.339,2.645,2.762))
    yield* delay(3.468)
    insist(!shutterYard.high,'Still above the street')
    yield* step(1.35,0);yield* step(4.993,0)
    yield* step(4.99,B-b);yield* home(1.231,-.077)
    yield* home(-.152,-.221)
    yield* delay(.909);yield* listen()
    mark('The red house')
    yield* pick(near(-.631,-1.669,.682))
    yield* delay(1.386);yield* listen()
    insist(activity?.mode==='fit','No board at pillow')
    yield* pick(near(-2.206,-1.579,.477))
    yield* delay(2.189);yield* listen()
    yield* pick(near(-2.561,-1.389,.481))
    yield* delay(1.312);yield* listen()
    yield* pick(near(-2.448,-2.213,.524),true)
    yield* delay(3.11);release('KeyE')
    yield* untilOk(()=>p().fitted&&!activity,7.5,'drive nails')
    yield* listen()
    yield* home(-1.825,-.672)
    yield* pick(near(-2.45,-1.721,.421))
    yield* delay(9.339);yield* listen()
    insist(p().looked,'Skipped candle')
    yield* home(-1.335,-.096);yield* home(.72,-.179)
    for(let name of ['jasper','cilla','cilla']){
       const g=locals[name]
       yield* pick(new V(g.x,g.group.position.y+1.301,g.z))
       yield* listen()
    }
    yield* home(1.27,-.852);yield* listen()
    yield* pick(near(1.471,-2,.864))
    insist(activity?.kind==='duet','Never reached fiddle')
    mark('At the table')
    const began=time
    let beat=-1,part=-1,turn=-1,last=-68,double=-1
    while(activity){
       insist(time-began<388,'Never left the table')
       const q=activity
       if(q.mode==='knock'&&!listening()&&!q.player.hits)tap('KeyE')
       if(q.mode==='count'&&!listening()&&time-last>.391){tap('KeyA');last=time}
       if(q.mode==='play'&&q.music){
          const song=q.music
          if(q.part!==part){part=q.part;turn=-1;beat=-1}
          const bar=Math.round(song.beat/song.bar)
          if(bar>beat&&song.beat>=bar*song.bar){tap('KeyA');beat=bar}
          const index=Math.floor(song.beat/18)
          if(part>1&&index>turn&&song.beat-index*18>.572){
             if(double<0){tap('KeyD');double=time}
             else if(time-double>.184){tap('KeyD');turn=index;double=-1}
          }
       }
       yield
    }
    insist(p().dances&&p().spins>2&&p().rhythm>12,'No duet')
    yield* home(1.228,-.14)
    yield* delay(1.72);yield* listen()
    yield* home(4.919,.005)
 }
 const jobs={boards:borrowedIron,silver:hearingTheCase,oak:bubbleGame,flax:cleanFlax,bevel:foundRule,friends:atTable,brother:net,wash:laundry,gable:beams,sail:trial,clay:potter,forge:coach,pitch:coins,barlow:dice,apple:fruit,grist:grinding,sheep:dog,aisle:seating,brigade:fire,fish:fish,cargo:freight,bell:tower,stitch:stitch,board:morris,herb:colour,skittles:bowl,bread:bake,news:newspaper,scales:weights}
 yield* low(false)
 insist(jobs[id],'No such visit '+id)
 yield* jobs[id]()
 yield* low(false)
 yield* listen()
}
