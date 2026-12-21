// Test only. Never packaged in the game. All movement and attention use gameplay predicates.
function footprint(){
 const near=[]
 for(let i=1;i<watchRounds.length;i++) {
   let t=footPath(...watchRounds[i-1],...watchRounds[i])
   near.push(t.length)
 }
 const stuck=[]
 for(const g of townsfolk){
  if(!free(g.x,g.z)&&g.kind!=='animal')stuck.push(g.key)
 }
 const way=[],q=[[-6,83]],dirs=[[1,0],[0,1],[-1,0],[0,-1]]
 const seen=new Set()
 while(q.length){
   let [u,v]=q.pop(),k=u*4096+v
   if(seen.has(k))continue
   seen.add(k)
   for(let [a,b]of dirs){
    if(v+b<0||seen.has((u+a)*4096+v+b))continue
    if(free(u+a,v+b)&&free(u+a*.5,v+b*.5))q.push([u+a,v+b])
   }
 }
 const targets=[]
 for(let g of townsfolk)if(g.kind==='chat')targets.push([g.x,g.z,g.key])
 for(let b of buildings)if(b.key&&b.key!=="gaol")targets.push([b.x,b.z,b.key+'Door'])
 const blocked=[]
 for(let [u,v,k]of targets){
   let ok=false
   for(let a=Math.round(u)-2;a<=Math.round(u)+2;a++)for(let b=Math.round(v)-2;b<=Math.round(v)+2;b++)if(hypot(u-a,v-b)<2.1&&seen.has(a*4096+b)){ok=true;break}
   if(!ok)blocked.push(k)
 }
 // For a second, conservative comparison keep only the central streets
 // from Water Street to the upper road. No pastures or outlying farms.
 const inside=buildings.filter(b=>b.u>=bounds.west&&b.u<=bounds.east&&b.v>=0&&b.v<=bounds.south)
 const coreSites=inside.filter(b=>b.u>=-168&&b.u<=212&&b.v<=116)
 let core=0
 for(let u=-168;u<=212;u++)for(let v=0;v<=116;v++)
    if(seen.has(u*4096+v))core++
 return {area:seen.size,buildings:buildings.length,storyPath:near,stuck,blocked,inside:inside.length,core,fronts:coreSites.length}
}
window.audit=footprint
window.origins=()=>({x,z,room,phase,journey,threads})

window.testMap=()=>{
 started=true;paused=false;openBook()
}

tests.waterfront=()=>{
 const piers=[]
 for(let [u,w,len]of docks){
  for(let v=6;v> -len;v-=.25){
    if(!free(u,v)){piers.push([u,v,nearLot(lots,u,v).filter(r=>!r.open&&abs(u-r.x)<r.w+.26&&abs(v-r.z)<r.d+.26),nearLot(trunks,u,v).filter(([a,b,r])=>hypot(a-u,b-v)<r)]);break}
  }
 }
 return {piers}
}


tests.cartLanes=()=>{
 for(let path of [eastRun,westRun]){
   const obstacles=new Set()
   for(let k=1;k<path.length;k++){
    let [u,v]=path[k-1],[m,n]=path[k]
    for(let i=0;i<=80;i++){
     let a=u+(m-u)*i/80,b=v+(n-v)*i/80
     for(let r of nearLot(lots,a,b))if(!r.open&&abs(r.x-a)<r.w+.87&&abs(r.z-b)<r.d+.87)obstacles.add([r.x,r.z,r.w,r.d].map(t=>+t.toFixed(2)).join(':'))
     for(let [l,h,r]of nearLot(trunks,a,b))if(hypot(a-l,b-h)<.84+r)obstacles.add([l,h].join(':'))
    }
   }
   console.log('traffic',Array.from(obstacles).join(' '))
 }
}


function townGrid(x1,z1,x2,z2,step=1){
 for(let v=z1;v<=z2;v+=step){
   let str=''
   for(let u=x1;u<=x2;u+=step){
     str+=free(u,v)?(roadAt(u,v)[0]<0?'·':u%10===0?'+':' '):'#'
   }
   console.log(v,str)
 }
}
tests.washLanes=()=>townGrid(266,28,358,110,2)

tests.east=()=>townGrid(323,75,372,104)
tests.westport=()=>townGrid(-143,0,-94,29)
tests.orch=()=>townGrid(-288,115,-185,206,2)
tests.pinsGrid=()=>townGrid(-43,112,10,155)
tests.herb=()=>townGrid(107,82,133,118)

tests.pinCalibration=()=>{
 let p=shotPhysics(),successes=0,paths=[]
 for(let side of [0,.9,-.92,1.2,-1.05])for(let n=0;n<45;n++){
    p.setBits(true)
    let angle=n<3?(n-1)*.033:.07+(n-4)*.0054
    p.send(side,8.49,angle,0)
    let f,q,ar=0
    for(let i=0;i<52;i++){
       f=p.tick(.064)
       if(p.ball.position.x>10&&!q)q=p.ball.position.z
    }
    if((f.down&256)&&!(f.down&16)){successes++;paths.push([side,+angle.toFixed(3),f.sum])}
    if(n<5&&side===0)console.log('aim',side,angle,q,f.sum,f.down)
 }
 return {successes,paths:paths.slice(0,9)}
}


tests.beeYard=()=>{
 townGrid(-240,177,-133,214)
 return {trees:orchardTrees.map(([u,b])=>[+u.toFixed(2),+b.toFixed(2),free(u,b+1.65)]),heights:Array.from({length:21},(_,i)=>height(-239+i*5,196))}
}
tests.harvestT=()=>{
 townGrid(-149,179,-116,211)
 return {trees:orchardTrees.slice(0,18).map(([u,b])=>[+u.toFixed(1),+b.toFixed(1),free(u,b+1.65)])}
}


tests.millSite=()=>{
 townGrid(-306,98,-249,173)
 return {grade:Array.from({length:27},(_,i)=>[-280,98+i*3,+height(-280,98+i*3).toFixed(3)])}
}

tests.waterLots=()=>{
 const whole=o=>Object.fromEntries(Object.entries(o).map(([k,n])=>[k,typeof n==='number'?+n.toFixed(3):n]))
 return {docks,offshore,homes:buildings.filter(b=>b.v<=35).map(b=>[b.u,b.v,b.w,b.d,b.front,b.key]),
 walls:walls.filter(r=>r.z-r.d<26).map(({x,z,w,d,h})=>whole({x,z,w,d,h})),
 trees:blocks.filter(([u,v,r])=>v-r<=26),
 grades:Array.from({length:681},(_,i)=>Array.from({length:27},(_,k)=>+(height(i-300,k)).toFixed(3)))}
}
tests.quays=()=>{
 townGrid(125,0,364,42,2)
 return buildings.filter(o=>o.u>130&&o.v<45).map(o=>[o.key,+o.u.toFixed(1),+o.v.toFixed(1),o.w,o.d])
}
tests.wrong=()=>{
 let quotes=Object.keys(spokenTakes).filter(k=>!spokenTakes[k][2])
 return {quotes}
}

tests.casks=()=>{
 let sites=netPosts.map(([u,v])=>free(u,v))
 let lanes=sheerLegs.map((g,i)=>{
    let [u,v]=g.anchor
    return Array.from({length:8},(_,j)=>free(u+(i===7?j:0),v+(i===7?0:j*.54))?0:1).join('')
 })
 let paths=netPosts.slice(0,-1).map(([u,v],i)=>footPath(u,v,...netPosts[i+1]).length)
 return {sites,lanes,paths,judith:free(351.82,39.81)}
}

// Page-reload tests go through the real menu and actual JSON on file://.
// Only the test bundle may call the following.
window.checkedState=()=>{
 const rec=readWalk(),copy=readWalk(true)
 const progress=s=>s&&[s.phase,s.journey.underThorn??'-',s.journey.strands||0,s.journey.way||0,s.journey.ashore?'ashore':s.journey.onStage?'dock':s.journey.loose?'free':'-',s.journey.day,s.journey.jail,s.journey.ferry,s.journey.watch,s.journey.shoal?.readings??'-',s.scow?.bend??'-',s.deck?.step??'-',s.landing?.step??'-',s.landing?.section??'-',s.landing?.objection??'-',s.journey.entry??'-',s.threads.news?.names??'-',s.journey.coda??'-',s.journey.crust?'loaf':'-',Object.keys(s.journey.shared||{}).join('/'),s.room,s.nailMask,(s.journey.sashWork?.step??'-'),(s.journey.sashWork?.pulled.length??'-'),s.closed,Object.values(s.threads).filter(t=>t.complete).length].join(' ')
 return {local:progress(rec),sunday:progress(copy),here:progress(packWalk()),pos:[x,z],activity:activity?.kind,finished,saveOK,
  book:episodeIndex.map(s=>s.id).filter(id=>threads[id]?.complete),kit:journey.kits,session:journey.session}
}
window.bookmark=()=>{
 saveWalk(true)
 const pair={lowWater:1,current:readWalk(),sunday:readWalk(true)}
 readCopy(JSON.stringify(pair))
 return window.checkedState()
}
tests.openBox=()=>{
  let a=activity||beginPilot()
  hearAll();pilotAct();hearAll()
  check(a.step===1,"Box")
}
tests.needle=()=>{
  let a=activity
  hearAll();check(a?.step===1,'Open')
  pilotAct();hearAll()
  aboardWalk(.036,2.31);aboardWalk(.638,-.856)
  pilotAct();hearAll()
  aboardWalk(.894,-.795)
  nextLuff(a)
  pilotAct();keys={KeyE:true};advance(1.129);keys={}
  check(a.hand===1,'Tie')
}
tests.glass=()=>{
 let a=activity
 hearAll()
 check(a?.step===3&&a.hand===1,'Torn')
 for(let i=1;i<3;i++){
   aboardWalk(.894,-.795+i*1.292)
   nextLuff(a)
   pilotAct();keys={KeyE:true};advance(1.129);keys={}
   check(a.hand===i+1,'Tie '+[i,a.hand,a.stay,a.phase,a.hold,a.pressure])
 }
 check(a.step===4,'Mended')
 aboardWalk(.827,-2.311);aboardWalk(.348,-3.423);pilotAct();hearAll()
 check(a.step===5,'Glass '+[a.step])
}
tests.passToWhale=()=>{
 let a=activity
 hearAll()
 check(a?.step===5,'Day nine')
 activityKey("KeyC");yaw=-.738;pitch=-.01;advance(1.737);check(a.seen,'Boat')
 hearAll();advance(.32);hearAll();check(a.step===6,'Whale '+a.step)
 pilotAct()
 aboardWalk(.471,-2.111);aboardWalk(.51,.412);aboardWalk(-.48,1.411);hearAll()
 pilotAct();hearAll()
 let wait=0
 while(!a.withinReach&&wait++<174)update(.066)
 const p=a.art.ship.localToWorld(new V(0,1.14,-1.31))
 yaw=Math.atan2(x-p.x,z-p.z);pitch=-.161;update(.063)
 check(action,'Throw');use();advance(2.6);hearAll()
 check(a.step===9,'Alongside '+[a.along,wait,a.landed])
}
tests.sailOn=()=>{
 let a=activity;hearAll()
 check(a?.step===9,'On pilot')
 pilotAct();hearAll()
 check(a.step===10,'Aboard')
 pilotAct();advance(2.43);pilotAct();advance(3.562);hearAll()
 check(a.step===11,'Ate')
 pilotAct();hearAll();advance(.21);hearAll()
 check(activity?.kind==='landing'&&inPrologue,'River')
}
tests.atLastStack=()=>{
 advance(.2);bringNed(false,true)
 const t=tale('brother')
 check(t.stage===4&&t.safe===8&&shadowSlip.next===9,'Save at last cask')
}
tests.finishNet=()=>{
 const t=tale('brother')
 check(t.stage===4&&t.safe===8,'Restored at last cask')
 advance(.2)
 approach(judith.x,judith.z,2.19)
 for(let i=0;i<480&&t.stage!==6;i++)update(1/30)
 check(t.stage===6,'Ned never came home')
 hearAll();netEnd(true)
}
tests.checkBook=()=>{
 let old=pageIndex
 if(!fieldMap)openBook()
 check(fieldMap,'Open')
 mapKey('KeyR')
 let seenPages=new Set()
 for(let i=0;i<=episodeIndex.length;i++){
   let reading=$('leafBody').textContent
   check(reading&&!/undefined|NaN/.test(reading),'Note '+i)
   seenPages.add(reading)
   mapKey('KeyH');mapKey('ArrowRight')
 }
 check(seenPages.size>15,'Turn')
 mapKey('KeyR');openBook()
 pageIndex=old
}
tests.riverEdge=()=>{
 go(11,-7.65)
 check(safe&&phase===1,'Still on sand')
}
tests.hideout=()=>{
 for(let pt of [[66,-150],[115,-156],[150,-178],[185,-178,1],[215,-176],[265,-181],[306,-188],[345,-191],[369,-241],[436,-237],[472,-227]])alongTrail(...pt)
 toggleDive();attn(daylightHide[0]-.62,daylightHide[1])
 check(journey.rest,'Hide')
}
tests.findRed=()=>{
 check(journey.underThorn===0,'Hiding')
 const until=time+61
 while(shelter.stage<2&&time<until){
    keys={KeyD:shelter.stage===1&&x<daylightHide[0]+.794}
    update(.065)
 }
 keys={}
 check(shelter.stage===2&&!shelter.retries,'Search')
}
tests.waitDog=()=>{
 check(journey.underThorn===2&&x>daylightHide[0],'Second gap')
 const until=time+61
 while(shelter.stage<4&&time<until){
    keys={KeyA:shelter.stage===2&&x>daylightHide[0]-.819}
    update(.065)
 }
 keys={}
 check(shelter.stage===4&&!shelter.retries,'After dog')
}
tests.behind=avoidSearch


// Estimate what one color pass submits, sorted by stream, to catch runaway meshes.
window.drawCost=([u,v,X,Z,f=-.11,tm=0,h=1.61])=>{
 room='';phase=tm>=1?Math.floor(tm):0;night=tm>1?(phase===2?.87:.72):tm;hideGround()
 x=u;z=v;eye=underfoot(x,z)+h
 yaw=Math.atan2(u-X,v-Z);pitch=f
 C.position.set(x,eye,z);C.rotation.set(pitch,yaw,0)
 light();updatesInTown(0,false);street(0,false);campaignTick(0,false);optionalTick(.001,false)
 lightDistrict()
 S.updateMatrixWorld(true)
 const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse))
 const rows={}
 const names={cube,pole,bole,bough,spur,wand,crown,shoots,rock,shingle,brick,shutters,masonry,clapboard,paneBox,metalwork,lathe,finepost,lime,ironRing,windfall}
 const figuresByGeo={}
 for(let [k,fig]of Object.entries(figures))fig.traverse?.(o=>{if(o.isMesh)figuresByGeo[o.geometry.uuid]=k})
 S.traverseVisible(o=>{
   if(!o.isMesh||o.frustumCulled&&!fr.intersectsObject(o))return
   let g=o.geometry
   let key=Object.keys(names).find(k=>names[k]===g)||g.userData.study||figuresByGeo[g.uuid]||g.type
   let n=(g.index?.count||g.attributes.position.count)/3*(g.instanceCount||o.count||1)
   if(n>2300&&key==='PlaneGeometry')key+=' '+Math.round(n)
   const bin=rows[key]??=[0,0]
   bin[0]++;bin[1]+=Math.round(n)
 })
 return Object.fromEntries(Object.entries(rows).sort((a,b)=>b[1][1]-a[1][1]))
}

// Independent branch fixtures, privileged only in the test bundle.
tests.neighbours=()=>{
 const set=(id,values={})=>Object.assign(tale(id),{complete:true,at:0},values)
 const peek=n=>passingNews(wandering[n])
 journey.session=600
 set('brother',{public:false,when:0});journey.day=1
 check(!peek(14)&&!peek(15),'Private location reached other people')
 journey.comments={}
 check(returnVisit(judith)&&queue.join()==='livePrivate,livePrivate2','Quiet supper')
 hush()
 tale('brother').public=true
 check(peek(14)?.[0]==='liveBrother'&&peek(15)?.[0]==='netGossip','Public witness')
 set('news',{to:'hyde'})
 check(!peek(1),'Confidential list went public')
 tale('news').to='porter'
 check(peek(1)?.[0]==='liveThree','Driver never passed the names')
 set('scales');journey.choices.scales='word'
 check(peek(0)?.[0]==='liveScene','Market confrontation')
 journey.choices.scales='feed'
 check(peek(0)?.[0]==='liveWeight','Market private correction')
 const bread=tale('bread');bread.stage=1
 check(optionalPoint('bread')[0]===places.cook.x,'Directions to baker')
 let t=tale('brother')
 t.stage=2;t.complete=false
 check(optionalPoint('brother')[0]===places.cooper.x,'Directions to shop')
 t=tale('news');t.stage=3;t.complete=false
 check(optionalPoint('news')[0]===locals.cooper.x,'Directions to cooper')
 let result=[]
 for(let [id,role,line]of [
  ['forge',4,'liveWait'],['grist',5,'liveSack'],['sail',6,'liveRig'],
  ['bread',15,'liveCoat'],['wash',2,'liveLinen'],['sheep',12,'liveDog'],
  ['herb',17,'liveHue'],['bell',3,'liveBlue'],['fish',14,'liveLine'],
  ['skittles',8,'livePins'],['stitch',9,'liveHem'],['cargo',1,'liveBarrel']
 ]){
    set(id,{waited:true,stage:5,first:[21,19]})
    const words=peek(role)
    check(words?.[0]===line,id+' news '+JSON.stringify(words))
    for(let word of words)check(takeSeconds[word]>.05,'No speech '+word)
    check(wandering[role].role===roleOf(line),'Speaker mismatch '+line)
    result.push(line)
 }
 journey.kits.quiet=true
 journey.jail=5
 let man=locals.rounds
 travelTo(man.x,man.z-1.78,PI,0)
 update(.05)
 attn(man.x,man.z)
 check(journey.ward===2&&queue[0]==='liveWard','Message from Ward')
 hearAll()
 check(!tellWatch(man),'Message repeated')
 const trigger=guards[0]
 beginNight();hush()
 travelTo(trigger.x-.62*sin(trigger.yaw),trigger.z-.62*cos(trigger.yaw),0,0)
 for(let k=0;k<9&&!challenged;k++){
    travelTo(trigger.x+1.41*sin(trigger.yaw),trigger.z+1.41*cos(trigger.yaw))
    advanceActor(trigger,.074,false)
 }
 check(!!challenged,'No opportunity to talk')
 attn(trigger.x,trigger.z)
 check(!challenged&&excusedUntil>time+14.1&&queue.includes('liveWard6'),'Night watch does not remember Ward')
 return {result,ward:journey.ward}
}
tests.walkers=()=>{
 const fixed=wandering.filter(o=>!o.path||o.path.length<2)
 check(!fixed.length,'Walker without path')
 const fail=[]
 for(let [i,g] of wandering.entries()){
    travelTo(0,-180)
    let minx=g.x,minz=g.z,maxx=g.x,maxz=g.z,moved=0
    z+=4.2
    for(let k=0;k<4900;k++){
      time+=.112
      let start=[g.x,g.z]
      amble(g,.112)
      minx=Math.min(minx,g.x);minz=Math.min(minz,g.z);maxx=Math.max(maxx,g.x);maxz=Math.max(maxz,g.z)
      moved+=hypot(start[0]-g.x,start[1]-g.z)
    }
    if(moved<340||hypot(maxx-minx,maxz-minz)<22)fail.push([i,g.line,Math.round(moved),+(g.x).toFixed(1),+(g.z).toFixed(1)])
 }
 return {fail}
}
tests.hens=()=>{
 const errors=[]
 for(let [k,y] of henYards.entries()){
   if(k>0&&!free(y.u,y.v))errors.push(['bowl',k])
   let u=y.u+.11,v=y.v-1.44
   if(!free(u,v))errors.push(['stand',k])
   travelTo(u,v,PI,-.68)
   update(.063)
   attn(y.u,y.v,.58)
   check(y.feed,'No kernels')
   advance(6.575)
   if(!y.hens.some(h=>hypot(h.x-y.feed[0],h.z-y.feed[1])<1.025))errors.push(['feed',k,y.hens.map(h=>sizes([h.x,h.z])),sizes(y.feed)])
   hush()
 }
 return {errors}
}
tests.inventory=()=>{
 let lines=Object.keys(spokenTakes),count=0,by={}
 for(let id of lines){
   let role=roleOf(id)
   check(!!titles[role],'Unknown role '+role)
   check(takeSeconds[id]>.11,'Missing voice '+id)
   by[role]=1
   count+=takeSeconds[id]
 }
 return {roles:Object.keys(by).length,recordings:lines.length+linesTotal(),length:count,rooms:Object.keys(trades),all:episodeIndex.map(e=>e.id),inhabitants:townsfolk.length}
}
function linesTotal(){return lines.length}

tests.henyard=()=>{
 for(const {u,v}of henYards){
   console.log('ground',u,v)
   townGrid(Math.round(u)-6,Math.round(v)-6,Math.round(u)+6,Math.round(v)+3)
 }
 return {hearths:hearths.slice(1,8),oven:hearths.find(h=>abs(h[0]-75)<8&&abs(h[2]-53)<8)}
}
tests.lanes=()=>{
 for(let g of wandering)console.log(g.line,g.path.map(([a,b],i)=>{
   const [c,d]=g.path[(i+1)%g.path.length]
   return footPath(a,b,c,d,10000,free,1,true).length
 }).join('/'))
}


tests.liveryGrid=()=>townGrid(1,67,27,91,1)


tests.rideOut=()=>{
 door(13,75.4,'stable')
 hearAll()
 go(-2.67,2);attn(-3.5,2);go(0,.3)
 toggleDive();advance(1);attn(0,-1.4,1.4)
 hearAll();check(horse,'Earn trust');outside()
 approach(10.25,77.47,2)
 attn(10.25,77.47);check(inSaddle(),'Mount')
 hearAll()
 activityKey('KeyM');check(fieldMap,'Open map while mounted')
 mapKey('KeyM')
 keys={KeyW:true,ShiftLeft:true}
 advance(1.61,.024)
 let first=[x,z]
 check(x<7.1,'Cross yard '+JSON.stringify(first))
 keys={KeyS:true};advance(1.01);activityKey('Space')
 hearAll();check(!inSaddle()&&free(x,z),'Dismount')
 let arrivals=[]
 for(let [a,b] of [[121,36],[-73,33],[195,112],[-276,139],[96,64]]){
   travelTo(a,b)
   if(!onFarRoad(a,b))continue
   callMare();check(mount.path,'No recall '+[a,b])
   for(let i=0;mount.path&&i<380;i++)update(.068)
   const d=dist(mount.u,mount.v)
   check(d<3.054,'Horse short '+[mount.u,mount.v,d])
   attn(mount.u,mount.v);check(inSaddle(),'Mount at '+[a,b])
   advance(1);activityKey("Space");hearAll()
   check(free(x,z),'Dismount at '+[a,b])
   arrivals.push([a,b,d.toFixed(2)])
 }
 check(arrivals.length>=4,"Not enough recalls")
 return {first,arrivals}
}


tests.hallPlot=()=>{
 townGrid(110,13,147,52)
 return {seeds:blocks.filter(([u,v])=>u>110&&u<147&&v>=14&&v<48),audit:footprint()}
}
tests.wicks=()=>{
 const p=cottonDesk.work.position
 talk('chandler');check(journey.comments.wickSpool,'Asked about spool')
 approach(p.x,p.z+1.44)
 attn(p.x,p.z);check(activity?.kind==='cotton','Wick bench');hearAll()
 function cut(d){
   keys.KeyE=true;touchItem("thread",.041)
   let t=time
   while(activity?.cutting&&activity.drawn<d&&time-t<8)update(.034)
   keys.KeyE=false;update(.012);hearAll()
 }
 cut(.259)
 check(!journey.wicks&&voiceId==null,'Short wick')
 for(let d of cordLengths)cut(d)
 check(!activity&&journey.kits.fat&&journey.wicks===3,'Complete wicks')
 return {work:journey.wicks,earned:journey.kits.fat}
}
tests.seeGoods=()=>{
 let seen=[]
 for(let [idx,slot]of stallStock.entries()){
   const g=idx===1?locals.dinah:smallVendors.find(p=>p.stand===slot)
   const {u,v}=slot
   journey.day=1
   travelTo(u,v+1.96);advance(.16)
   attn(g.x,g.z);check(queue.length||listening(),'Stall '+g.key)
   seen.push(queue.slice())
   hearAll()
   const id=g.key
   // Every tray is reachable from directly outside it, except for two
   // repurposed to offer a loose apple and a tallow work surface.
   for(let j of [1,2,0]){
      if(id==='dinah'&&j===0||id==='chandler'&&j===2)continue
      const X=u+slot.stock[j].center
      travelTo(X,v+1.899)
      journey.day=j===1?2:1
      advance(.17)
      attn(X,v+.668,.18)
      if(j===1){
         check(!activity&&time-slot.table.tarps[j].since<.15,'Cover '+id)
         advance(.69)
         attn(X,v+.668,.18)
      }
      const a=activity
      check(a?.kind==='sample'&&a.i===j,'Pick up '+[id,j,a?.kind,a?.i])
      advance(.724)
      use();advance(.32)
      check(a.presses===1&&thumbprint.value.x>.9,'Press '+id)
      activityKey("Space");advance(.619)
      const mat=new T.Matrix4(),sample=slot.stock[j]
      slot.goods.getMatrixAt(sample.index,mat)
      check(!activity&&!unwrapped.visible&&sample.matrix.elements.every((v,n)=>abs(v-mat.elements[n])<.0001),'Return '+id)
      hearAll()
   }
 }
 return {seen,trays:stallStock.length*3-2}
}
tests.appleForMare=()=>{
 travelTo(117,54,0)
 befriended=horse=true
 journey.mountAt=[116.4,54,-HALF]
 saddleReady();exerciseMare(.003);mountMare();hearAll()
 mount.speed=7.77;advance(.014);check(journey.comments.mountMarket,'Market speed')
 keys={KeyS:true};advance(.9,.02);keys={}
 hearAll();advance(.09)
 check(journey.comments.mountGood,'Slowed down')
 activityKey('Space');hearAll()
 approach(119.4,51.5,1.11)
 attn(119.34,49.793);hearAll()
 check(journey.appleInHand,'Pick up apple')
 let pos=new V(-.082,1.246,-1.383).applyQuaternion(ridingHorse.quaternion).add(ridingHorse.position)
 approach(pos.x,pos.z,1.834)
 attn(pos.x,pos.z);advance(1.5)
 check(journey.appleFed,'Fed mare')
 return {fed:journey.appleFed}
}


window.profileScene=async (scene,level=2,frames=45)=>{
 // Run gameplay and rendering in animation frames instead of the much
 // faster logic-only controller. Keep the default player FOV and quality.
 window.benchmarking=true
 prefs.quality=level;applyPrefs()
 if(activity)endActivity()
 room="";inPrologue=false
 if(typeof scene==='string')window.look(scene)
 else {
   startSim()
   window.viewAt(scene.run||scene)
 }
 hush()
 const ctx=R.getContext(),ex=ctx.getExtension('WEBGL_debug_renderer_info')
 const device=ex?ctx.getParameter(ex.UNMASKED_RENDERER_WEBGL):'WebGL 2'
 let ticks=[],drawing=[],times=[],calls=[],verts=[],last=0,longest=[]
 for(let i=-12;i<frames;i++){
   await new Promise(resolve=>requestAnimationFrame(resolve))
   let a=performance.now()
   if(i>=0)times.push(a-last)
   last=a
   if(scene.run){
      const p=clamp(i/frames)
      const [u,v,X,Z]=scene.run
      const t=p*scene.distance/hypot(X-u,Z-v)
      // Walk the actual renderer over a tile boundary and turn to look
      // sideways twice. Timing tests use the full controller elsewhere.
      x=u+t*(X-u);z=v+t*(Z-v)
      yaw=Math.atan2(u-X,v-Z)+.537*sin(p*9.413)
   }else if(!activity)yaw+=.0018
   R.info.autoReset=false;R.info.reset()
   update(1/60)
   let b=performance.now()
   let programs=R.info.programs.length
   let allocated=R.info.memory.textures
   render()
   let c=performance.now()
   if(window.studyPrograms&&R.info.programs.length>programs){
      for(let record of R.info.programs.slice(programs)){
         console.log("Shader",i,Math.round(c-b),record.name,record.cacheKey.slice(-95))
      }
   }
   if(c-a>23)longest.push([i,+x.toFixed(1),+z.toFixed(1),Math.round(c-a),R.info.programs.length-programs,R.info.memory.textures-allocated,R.info.render.calls])
   if(i>=0){
     ticks.push(b-a);drawing.push(c-b)
     calls.push(R.info.render.calls);verts.push(R.info.render.triangles)
   }
   R.info.autoReset=true
 }
 function stats(x){
   let avg=x.reduce((a,b)=>a+b,0)/x.length
   x.sort((a,b)=>a-b)
   const at=n=>+x[Math.floor((x.length-1)*n)].toFixed(2)
   return [+avg.toFixed(2),at(.5),at(.95),at(1)]
 }
 const dims=R.getDrawingBufferSize(new T.Vector2()).toArray()
 return {device,dims,level,longest:longest.sort((a,b)=>b[3]-a[3]).slice(0,7),ms:stats(times),logic:stats(ticks),draw:stats(drawing),calls:stats(calls)[1],triangles:stats(verts)[1],FPS:+(1000/stats(times)[0]).toFixed(1)}
}


// Verify exported axis, height, extremities and the joint ranges used for each pose.
window.meshMeasures=(name,direction=1)=>{
 const g=figures[name]
 if(!g)return null
 const bounds=[]
 g.mesh.updateMatrixWorld(true)
 g.mesh.traverse(o=>{
   if(o.isMesh){
     const a=o.geometry.attributes.position,v=new V(),L=[0,1,2].filter(n=>n!==direction)
     const count=direction===1?20:24
     const sections=Array.from({length:count},()=>[1e6,-1e6,1e6,-1e6,0])
     const raw=new T.Box3().setFromBufferAttribute(a)
     for(let i=0;i<a.count;i++){
       const at=v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).toArray()
       const h=at[direction],j=clamp(Math.floor((h/g.size.getComponent(direction)+(direction===1?0:.5))*count),0,count-1)
       const s=sections[j],p=at[L[0]],q=at[L[1]]
       s[0]=Math.min(s[0],p);s[1]=Math.max(s[1],p)
       s[2]=Math.min(s[2],q);s[3]=Math.max(s[3],q)
       s[4]++
     }
     bounds.push({raw:[raw.min.toArray(),raw.max.toArray()],offset:o.matrixWorld.elements,colour:o.material.color.toArray(),sections:sections.map(s=>s.map(n=>Number(n.toFixed(3))))})
   }
 })
 return bounds
}

// Neutral portrait rig for checking the normalized jaw and eyeline heights.
window.faceLine=(list,pose=0,wider=false)=>{
 const hall=new T.Scene(),w=innerWidth/innerHeight,columns=5,space=wider?1.21:.21
 const cam=new T.OrthographicCamera(-w*space*1.5,w*space*1.5,space*1.5,-space*1.5,.03,16)
 hall.background=new T.Color(0x3b4147)
 hall.add(new T.HemisphereLight(0xfffaf3,0xf7e1cf,2.39))
 const lamp=new T.DirectionalLight(0xfff6ed,2.87)
 lamp.position.set(-3.5,4,5)
 hall.add(lamp)
 cam.position.z=4
 for(let [i,name]of list.entries()){
   const g=new T.Group()
   g.position.set((i%columns-2)*w*3*space/columns,space*(1-Math.floor(i/columns)),(Math.floor(i/columns))*.86)
   hall.add(g)
   const size=figures[name].size.y
   if(pose){
     const family=groupAt(g,0,wider?-.5:-.902)
     if(pose<0){
       const variant=pose===-3?1.09:pose===-2?HALF:0
       family.rotation.y=variant
       const pp=groupAt(family)
       pp.scale.setScalar(1/1.735)
       const gait=animateFigure(pp,name,{h:1.735})
       gait((i%columns)*tau/5+.21,1,.01,false)
       const plane=bit(family,cube,0x78838f,0,-.021,0,1.2,.042,1.2)
       continue
     }
     const step=animateFigure(family,name,{h:1})
     step(0,0,.032,true)
     voiceShape.a=pose;voiceShape.accent=.571;voiceShape.round=.531;time+=1.3;for(let i=0;i<12;i++){time+=.04;step(0,0,.013,true)}
     step(0,0,.012,true)
   }else{
     const m=cast(g,name,0,0,name==='captive'?PI:-HALF,size)
     m.position.y=wider?-.5:name==='captive'?-.76:-.9
   }
   if(!wider)for(let j=-9;j<=9;j++){
     const bar=mesh(cube,new T.MeshBasicMaterial({color:j%5===0?0xffae24:0x96bdb2}),g)
     bar.position.set(-.102,.01*j,.42)
     bar.scale.set(j%5===0?.061:.031,.0007,.001)
   }
 }
 R.render(hall,cam)
}

// View a purchased model on all four sides before fitting it to a prop.
window.rigViews=(name,position=[0,.5,0],size=.55)=>{
 const hall=new T.Scene()
 $('overlay').style.display='none'
 const ratio=innerWidth/innerHeight
 const cam=new T.OrthographicCamera(-ratio*size,ratio*size,size,-size,.03,16)
 hall.background=new T.Color(0x4e5559)
 hall.add(new T.HemisphereLight(0xfefbee,0xd3ecff,2.18))
 const lamp=new T.DirectionalLight(0xfff0d9,2.87)
 lamp.position.set(-2.5,4,4.1)
 hall.add(lamp);cam.position.z=4
 for(let i=0;i<4;i++){
  const holder=groupAt(hall,(i-1.5)*size*ratio*.5)
  holder.rotation.y=HALF*(i-1)
  const model=cast(holder,name,0,0,0,1)
  model.position.fromArray(position).multiplyScalar(-1)
 }
 R.render(hall,cam)
}


// Project anatomically relevant points on a seated scan to check the
// eye and lip bounds when replacing the model or a baked animation.
function locateGaze(i){
 if(i>2)return
 let pts=i===2?[[288,215],[431,215],[362,375]]:[[297,270],[392,270],[350,380]]
 const nearest=pts.map(c=>[])
 prisoner.traverse(o=>{
    if(!o.isMesh)return
    const pos=o.geometry.attributes.position
    const p=new V(),temp=new V(),v=visitorMotion.value
    for(let k=0;k<pos.count;k++){
       p.fromBufferAttribute(pos,k)
       const {x:a,y:h,z:b}=p
       if(h<.608||b>.29)continue
       const tr=smooth((h-.369)/.31),tilt=v.y*smooth((h-.584)/.117),turn=v.x*smooth((h-.584)/.117)
       p.sub(temp.set(.02,.649,.318))
       p.applyAxisAngle(temp.set(1,0,0),-tilt)
       p.applyAxisAngle(temp.set(0,1,0),-turn)
       p.add(temp.set(.02,.649,.318))
       p.y+=tr*(v.z*.005-.021*v.w)-gaolView.reach.value*.108+gaolView.tuck.value*.021
       p.z-=tr*(v.z*.004+.076*v.w)+gaolView.reach.value*.31
       p.x+=-v.w*.037+gaolView.tuck.value*.012-gaolView.reach.value*.014
       p.applyMatrix4(o.matrixWorld).project(C)
       for(let [j,[u,w]]of pts.entries()){
          const d=hypot((1+p.x)*innerWidth/2-u,(1-p.y)*innerHeight/2-w)
          nearest[j].push([d,a,h,b])
       }
    }
 })
 return nearest.map(r=>r.sort((a,b)=>a[0]-b[0]).slice(0,2).map(q=>q.map(i=>i.toFixed(4))))
}


tests.congregation=()=>{
 townGrid(148,31,211,93)
 console.log('plots',buildings.filter(b=>b.u>146&&b.u<211&&b.v>30&&b.v<100).map(b=>[b.u,b.v,b.w.toFixed(1),b.d.toFixed(1),b.style].join(':')).join(' '))
 const ob=blocks.filter(([a,b])=>a>147&&a<210&&b>34&&b<90)
 console.log('trees',JSON.stringify(ob.map(t=>sizes(t))))
}


function testAisle(near=false){
 const t=tale('aisle'),u=dutch.u,v=dutch.v
 const here=()=>t.place||benchOrigin
 function grab(s=1){
    attn(...endOfBench(here(),s,1.327),.191)
    check(activity?.kind==='bench','No bench')
    hearAll()
 }
 if(!t.met){
   approach(u-1.99,v-11.116,1.07)
   talk('mercy')
 }
 check(t.met,'Mercy did not call out')
 function roll(key,until,max=500){
    let i=0
    keys={[key]:true}
    for(;i<max&&!until(activity.p);i++)update(1/31)
    keys={}
    check(i!==max,key+' cannot follow, bench at '+sizes(activity.p)+' obstacle '+activity.obstacle+' '+benchBlow(...activity.p,false))
 }
 function turn(q){
    yaw=q
    for(let i=0;i<126&&abs(normTurn(activity.p[2]-q))>.003;i++){
       yaw=q;update(1/36)
    }
    check(abs(normTurn(activity.p[2]-q))<.016,'No swing '+sizes(activity.p)+' '+activity.obstacle)
 }
 if(!t.bolt){
   go(u-1.667,v-15.58)
   go(u+.732,v-15.68)
   grab();turn(PI)
   roll('KeyD',([a])=>a<.013)
   roll('KeyW',()=>activity.obstacle==='bolt')
   roll('KeyS',([a,b])=>b< -12.111)
   activityKey('Space');hearAll()
   go(u-1.069,v-14.396)
   go(u-1.162,v-9.617)
   go(u+.142,v-9.823)
   attn(u+.247,v-8.697)
   check(!t.bolt,'Bolt at eye level')
   toggleDive();advance(.32)
   attn(u+.247,v-8.697)
   check(t.bolt,'bolt jammed')
   hearAll()
   if(crouch)toggleDive()
   go(u-1.166,v-9.557)
   go(u-1.061,v-14.48)
   go(u,v-14.394)
 }
 grab()
 turn(PI)
 roll('KeyW',([a,b])=>b>= -5.791)
 hearAll()
 check(t.asked,'Did not hear Mercy')
 if(near){
   turn(-HALF)
   roll('KeyW',([a])=>a>=4.439)
 }else{
   roll('KeyA',([a])=>a>=.795)
   roll('KeyW',()=>activity.obstacle==='stool')
   hearAll()
   check(t.lastStool,'Caleb did not see low stool')
   activityKey('KeyC')
   roll('KeyW',([a,b])=>b>=3.129)
   activityKey('KeyC')
   roll('KeyW',([a,b])=>b>=4.025)
   turn(HALF)
   roll('KeyW',([a,b])=>a<.027)
 }
 update(.03);use();advance(.584)
 check(t.complete&&t.front!==near,'Seat not taken '+activity?.p)
 hearAll()
 if(!near){
    attn(u,v+5.961);hearAll()
    go(u+1.835,v+3.057);go(u-.523,v+3.049)
    attn(mercy.x,mercy.z);hearAll()
 }
 return {place:sizes(here()),far:t.front}
}
tests.aisle=()=>testAisle()
tests.nearBench=()=>testAisle(true)
function pewPicture(i){
  if(activity?.kind==='bench')endActivity()
  const t=tale('aisle')
  const [U,V]=endOfBench(benchOrigin,1)
  travelTo(U,V,pewYaw,-.219);update(.005)
  t.bolt=true;doorSpring=time-3
  t.mercy=i<3?0:7
  t.place=i<3?benchOrigin.slice():i<8?[.858,-5.862,PI]:[.81,.658,PI]
  heaveBench(t)
  if(i===2||i===5||i===7||i===9||i===12||i===14)activityKey('KeyC')
  advance(i===15?.411:1.133,.032)
  pitch=[-.316,-1.013,-1.11,-.205,-.965,-.867,-.208,-.208,-.278,-.419][i]||-.225
  update(.04)
  if(i>=6&&i<=7||i>=10){
    const id=i>=10?i-10:i-6
    const [dx,dz,y0,dy]=[[-.807,1.207,1.215,1.061],[-.826,.408,1.183,1.098],[.503,1.107,1.195,1.021],[.257,1.934,1.47,1.139],[-.411,1.012,1.36,1.022],[-.915,1.5,.92,.728]][id]
    C.position.set(caleb.x+dx,dutch.y+y0,caleb.z-dz)
    C.lookAt(caleb.x,dutch.y+dy,caleb.z)
    C.fov=id>=2?43:61
    C.updateProjectionMatrix()
  }
  hush();$("tools").style.display="none";light();render()
}


tests.agnes=()=>{
 const t=tale('aisle'),u=dutch.u,v=dutch.v
 check(t.complete,'need bench first')
 approach(171,35)
 advance(.15)
 check(t.occupied,'bench not occupied')
 const [a,b]=t.front?[u-.544,v+5.067]:[u+4.742,v-4.308]
 approach(a,b,.497)
 update(.052)
 check(agnes.group.visible,'missing Agnes')
 attn(agnes.x,agnes.z);hearAll()
 check(t.hello===1,'no introduction')
 if(!t.front)approach(u+.281,v+5.346,.257)
 else go(u,v+5.18)
 yaw=Math.atan2(x-agnes.x,z-agnes.z);advance(.3)
 attn(agnes.x,agnes.z);hearAll()
 check(t.hello===(t.front?3:2),'did not call')
 if(!t.front)approach(a,b,.498)
 attn(agnes.x,agnes.z);hearAll()
 check(t.hello===4,'no reply')
 return {hello:t.hello,front:t.front}
}


tests.cuffs=()=>{
 const out=[]
 for(let [name] of Object.entries(armsInUse)){
   const rows=[]
   figures[name].mesh.traverse(o=>{
      if(!o.geometry)return
      const {position:p,cuffWeight:w}=o.geometry.attributes
      if(!w)return
      for(let v of [-1,1]){
         const pts=[]
         for(let k=0;k<w.count;k++)if(w.getX(k)>.74&&p.getZ(k)*v>0&&p.getY(k)<.558)pts.push([p.getX(k),p.getY(k),p.getZ(k)])
         if(pts.length<15){rows.push('-');continue}
         const low=Math.min(...pts.map(q=>q[1]))
         const near=[low+.037,.492,.55].map(h=>{
            let row=pts.filter(a=>abs(a[1]-h)<.012)
            return row.length?[0,2].map(i=>Math.round(row.reduce((n,q)=>n+q[i],0)*1e3/row.length)).join(','):'?'
         })
         rows.push(Math.round(low*1000)+' @ '+near.join('  '))
      }
   })
   out.push(name+' | '+rows.join(' | '))
 }
 return {out}
}

tests.lanesNearWell=()=>{
 townGrid(108,52,138,66)
 return {trees:nearLot(trunks,131,59),loads:streetHands.map(g=>[g.key,g.x,g.z,free(g.x,g.z)])}
}

function alarmBench(task,seconds){
 travelTo(127.65,60.05,-HALF,-.196)
 advance(.47);hush()
 let b={kind:'buckets',round:0,heat:[.68,.5,.28,0],damage:[.13,.45,.35,0,0],douse:-999,
   onStart(){startRelay(b)},
   onEnd(){standDown()},interact:true,
   tick(dt){
      C.position.set(x,underfoot(x,z)+1.55,z);C.rotation.set(pitch,yaw,0)
      updatesInTown(dt,false)
      passItAlong(b,dt)
      smokeOverMarket(b)
   }}
 startActivity(b)
 if(task>3)while(!b.ready&&b.rally<17)advance(.043)
 advance(seconds/100,.018)
}
tests.handLine=()=>{
 alarmBench(4,322)
 const b=activity
 check(b.passing.progress>3.74,'Full pail')
 const put=relayLocals.map(h=>[h.i,h.g.x,h.g.z,h.arrived,free(h.g.x,h.g.z)])
 const t=b.rally
 endActivity()
 travelTo(125,70)
 advance(60)
 return {t,put,waiting:streetHands.filter(g=>g.reclaim).map(g=>[g.key,g.x,g.z])}
}

function testAlarm(steps=99,posed=false,late=0){
 if(!posed)approach(128.9,60.442,1.268)
 else travelTo(128.322,60.512,-HALF,-.215)
 advance(.137)
 const c=hotSpots[0].at
 attn(c.x,c.z,.17)
 const b=activity
 check(b?.kind==='buckets','Start alarm '+b?.kind)
 if(steps===0)return b
 if(!posed)go(126.49,60.135)
 else travelTo(126.52,60.258,1.163,-.236)
 advance(1.24)
 if(steps===1)return b
 let t=time
 while(!(b.passing?.progress>3.746)&&time-t<26)advance(.064)
 check(b.passing,'Passing')
 const water=b.passing.position
 const take=()=>{
   let i=0
   while(!b.passing&&i++<160)advance(.061)
   while(b.passing&&b.passing.progress<3.794&&i++<255)advance(.061)
   const p=b.passing?.position
   check(p,'Waiting too long for a full bucket')
   attn(p.x,p.z,.209)
   check(b.held,'Took water')
 }
 if(steps===2){
    yaw=Math.atan2(x-water.x,z-water.z);pitch=-.269;advance(.096)
    return b
 }
 advance(late)
 for(let [i,index]of [0,0,1,1,2,3].entries()){
    take()
    if(steps===3){advance(.209,.013);return b}
    advance(.781,.039)
    const low=index===3
    if(!posed)go(128.356,60.122)
    else travelTo(128.359,60.121)
    if(low){activityKey('KeyC');advance(.517)}
    const at=hotSpots[index].at
    yaw=Math.atan2(x-at.x,z-at.z)
    pitch=Math.atan2(at.y-C.position.y,dist(at.x,at.z))
    const roll=posed?.483:3.91
    advance(roll,.051)
    if(steps===4)return b
    const before=b.helped
    keys.KeyE=true;use();advance(.483,.023)
    if(steps===5)return b
    keys={}
    if(steps===6||steps===7||steps===8){advance([.192,.338,.633][steps-6],.013);return b}
    advance(1.52,.043)
    check(b.helped>before,'missed '+[index,JSON.stringify(b.heat),b.sent,b.misses,b.stopping,b.t,b.thrown,JSON.stringify(b.shot)])
    if(low){activityKey('KeyC');advance(.591)}
    if(!posed)go(126.489,60.028)
    else{travelTo(126.478,60.088);advance(.386)}
    attn(bucketPost.x,bucketPost.z,.236)
    if(steps===9){advance(.292,.012);return b}
    advance(.759)
    if(steps===10){advance(.646);pitch=-.228;yaw=1.009;advance(.033);return b}
    check(!b.held,'Empty went to other line')
    if(!posed)advance(1.117)
 }
 if(!posed){
   advance(43)
   check(!activity&&tale('brigade').complete&&!!journey.brigade.saved===!late,'Aftermath '+JSON.stringify(journey.brigade))
 }
 return b
}
tests.brigade=()=>{
 const b=testAlarm()
 const a=streetHands.filter(g=>g.reclaim)
 const stuck=()=>JSON.stringify(streetHands.filter(g=>g.reclaim).map(g=>[g.key,+g.x.toFixed(2),+g.z.toFixed(2),g.reclaim.path.length,g.reclaim.path[0],g.reclaim.path.at(-1)]))
 if(a.length)console.log('Reclaiming',stuck());advance(38);check(stuck()==='[]','Worker lost goods '+stuck())
 const result={...journey.brigade,age:b.t}
 talk('price');talk('price')
 check(journey.comments.coalStory,'Memory')
 return result
}
tests.blazeLate=()=>testAlarm(99,false,61).t
// Reproduce somebody standing on a porter's old position as the line breaks up.
// Reach the parcel on the same ground without making the player move.
tests.droppedPlanks=()=>{
   const b=testAlarm(2)
   const h=relayLocals.find(h=>h.g.key==='giles')
   const g=h.g
   check(h.drop&&h.arrived,'Carpenter did not join')
   activityKey('Space')
   check(g.reclaim&&h.finish,'Did not leave planks')
   x=h.backX;z=h.backZ
   const begin=time
   let took=false
   while(g.reclaim&&time<begin+36){
      update(1/30)
      if(g.lifting&&!took){
         took=true
         check(hypot(g.x-h.finish.x,g.z-h.finish.z)<=.921,'Lifted across the street')
         check(dist(g.x,g.z)>.484,'Lifted through Boston')
      }
   }
   check(!g.reclaim&&took&&recoverableLoad(g),'Left the planks in the street')
   advance(36)
   check(!streetHands.some(g=>g.reclaim),'Stranded a second worker')
}
tests.leavingFire=()=>{
 const b=testAlarm(1)
 activityKey('Space')
 advance(1)
 check(!activity&&!journey.brigade&&!tale('brigade').complete,'Cancel while the alarm is rising')
 advance(21)
 testAlarm(2)
 activityKey('Space')
 advance(41)
 check(!journey.brigade.saved&&!journey.brigade.helped&&tale('brigade').complete,'The townspeople must finish')
 check(!streetHands.some(g=>g.reclaim),'Load '+JSON.stringify(streetHands.filter(g=>g.reclaim).map(g=>[g.key,g.x,g.z,g.reclaim.path[0],g.reclaim.path.at(-1)])))
 return journey.brigade
}
tests.slowFire=()=>{
 const b=testAlarm(2)
 advance(163.2)
 check(!activity&&!journey.brigade.saved&&tale('brigade').complete,'Bystander')
 return {stage:tale('brigade').stage,time:b.t,ash:journey.brigade.ash}
}

tests.knownWatch=()=>{
 const b=testAlarm()
 check(b.noticed,'Nobody saw the help')
 const g=marketWatch
 check(journey.comments.emberThanks||dist(g.x,g.z)<4.65,'No thanks from the watchman '+g.x+','+g.z)
 if(!journey.comments.emberThanks)talk(g.key)
 hearAll()
 check(journey.comments.emberThanks,'Missed the brother')
 advance(59)
 const watchSpot=g.path[g.next]
 // Intercept him on the next leg instead of walking to a stale position.
 travelTo(...watchSpot)
 let wait=0
 while(dist(g.x,g.z)>1.44&&wait<60){advance(.181);wait+=.181}
 check(dist(g.x,g.z)<2,'No meeting on his rounds')
 attn(g.x,g.z);hearAll()
 check(journey.comments.emberLie,'The news did not reach the watch')
 journey.ward=2
 journey.vouched=true
 journey.day=2
 const trigger=guards[0]
 beginNight();hush()
 const near=g=>travelTo(g.x+1.39*sin(g.yaw),g.z+1.39*cos(g.yaw))
 near(trigger)
 for(let k=0;k<15&&!challenged;k++){
    near(trigger)
    advanceActor(trigger,.074,false)
 }
 check(!!challenged,'No opportunity to talk at the gate')
 check(queue.includes('coalPass'),'No recognition, '+queue)
 attn(trigger.x,trigger.z)
 check(!challenged&&excusedUntil>time+15.3&&queue.includes('coalPass3'),'No reply on watch')
 const start=time
 hush()
 for(let k=0;k<17;k++){time+=.072;near(trigger);advanceActor(trigger,.072,false)}
 check(!challenged&&trigger.alert===0,'Permission immediately revoked')
 time+=18
 for(let k=0;k<11;k++){time+=.072;near(trigger);advanceActor(trigger,.072,false)}
 check(!challenged&&trigger.alert>.51,'Should not give permission twice '+trigger.alert)
 return {oneReply:asked,noticed:b.noticed,elapsed:time-start}
}


tests.wagonWidth=()=>{
 const t=highRoad
 const out={},blocked={}
 const still=townsfolk.filter(g=>!g.path&&g.kind!=='animal')
 for(let r=-.856;r<=.856;r+=.428){
   let crowd=[]
   for(let i=.1;i<t.len;i+=.5){
      const {u,v}=t.sample(i,r)
      const add=(k,d=0)=>{
        let p=out[k]??={hi:1e6,lo:-1e6}
        p.hi=Math.min(r,p.hi);p.lo=Math.max(r,p.lo)
        p.u=u.toFixed(1);p.v=v.toFixed(1)
      }
      for(const w of nearLot(lots,u,v)){
        if(!w.open&&abs(u-w.x)<w.w+.875&&abs(v-w.z)<w.d+.875)add([w.x,w.z,w.w,w.d].join(','))
      }
      for(const [a,b,s]of nearLot(trunks,u,v))if(hypot(u-a,v-b)<s+.69)add('Tree '+a+','+b)
      for(let g of still)if(hypot(u-g.x,v-g.z)<1.34)add('By '+g.key)
   }
 }
 return {len:t.len,out}
}


tests.cartGrid=()=>{
 townGrid(-233,51,-193,89)
 townGrid(204,27,229,44)
 townGrid(-35,23,-4,39)
 return {locations:[[-217,69],[216,36],[-26,34],[182,34]].map(([u,v])=>[u,v,...nearLot(trunks,u,v)])}
}


tests.traffic=()=>{
 let max=0,col=0,pass=0,duo=0,greatest=0
 const sample=roadCarts.map(d=>({go:0,held:0,long:0,hits:0}))
 travelTo(-6,83)
 for(let i=0;i<5370;i++){
    let a=roadCarts.map(d=>d.s)
    time+=.087
    for(let [q,d]of roadCarts.entries()){
       const s=sample[q]
       const prev=d.s
       const ds=cartAge(d,.087,33)
       s.go+=ds
       if(!ds)s.long=Math.max(s.long,s.held+=.087)
       else s.held=0
       const {u,v}=progressOf(d,0),p=progressOf(d,drayLength)
       const yaw=Math.atan2(u-p.u,v-p.v)
       d.u=u;d.v=v;d.yaw=yaw
       for(let l of [-1.131,-.374,.436,1.168,2.61,3.934]){
          const a=u-l*sin(yaw),b=v-l*cos(yaw)
          const r=l>1.3?.491:.809
          if(solid(a,b,r)||nearLot(trunks,a,b).some(([u,v,w])=>hypot(u-a,v-b)<w+r-.166)){
             if(s.hits<4)console.log('touch',q,[a,b,r].map(z=>+z.toFixed(2)).join(),d.s)
             s.hits++
          }
       }
    }
    const [e,w]=roadCarts
    if(hypot(w.u-e.u,w.v-e.v)<10){
       duo++
       for(let k of [-1.07,.01,1.102,2.739,3.831])if(gapToCart(w,e.u-k*sin(e.yaw),e.v-k*cos(e.yaw))<(k>1.3?.382:.746))col++
    }
 }
 check(sample.every(q=>q.go>=highRoad.len&&q.hits===0&&q.long<6),'Stopped round or clipping '+JSON.stringify(sample))
 check(duo>0&&!col,'Opposing traffic')
 return {sample,col,duo,len:highRoad.len}
}


function boardAtMarket(west,step=99){
 journey.jail=5;journey.day=1
 const d=roadCarts[west?1:0],t=cartRecord(d)
 d.s=highRoad.nearest(west?126:106,34)
 d.speed=3.46
 alignToRuts(d)
 const at=cartLocal(d,1.731,0,-5.84)
 travelTo(at.x,at.z,d.yaw+2.8,.11)
 advance(.037);hush()
 if(step===0)return d
 attn(d.speaker.x,d.speaker.z,.242)
 check(!activity&&d.waved>time,'Driver should brake for a call')
 advance(2.138)
 check(d.speed<.05,'Still moving')
 const board=cartLocal(d,1.634,0,-.704)
 go(board.x,board.z,.11)
 if(step===1)return d
 const target=cartLocal(d,.619,.921,-.735)
 attn(target.x,target.z,.28)
 check(activity?.cart===d,'No lift on offer')
 advance(1.571)
 if(step===2)return d
 hearAll()
 return d
}
function faceSeat(d,u,h,v,t=.031){
 const p=cartLocal(d,u,h,v)
 yaw=Math.atan2(x-p.x,z-p.z)
 pitch=clamp(Math.atan2(p.y-C.position.y,dist(p.x,p.z)),-1.32,1.32)
 advance(t,.016)
}
function rideOn(w,step=99,help=true){
 const d=boardAtMarket(w,step)
 if(step<3)return d
 const a=activity,t=cartRecord(d)
 const checkLook=what=>check(!!action,what+' '+JSON.stringify(contacts.map(c=>sizes(c.p.toArray())))+' '+sizes(C.position.toArray()))
 faceSeat(d,.686,1.254,-.764)
 if(step===3)return d
 checkLook('Wood')
 use()
 check(t[w?'haulTally':'liftGlass'],'Did not discuss object')
 hearAll()
 if(!a.shifting){
    faceSeat(d,-.31,1.918,-.675)
    if(step===4)return d
    if(step===10){use();advance(1.852);faceSeat(d,-.309,2.078,-.771);return d}
    checkLook('Conversation')
    use();hearAll()
 }
 let i=0
 check(t[w?'haulMum':'liftHome'],'No second conversation '+JSON.stringify(t))
 while(!a.shifting&&i++<2200)advance(.077)
 check(a.shifting,'No movement')
 faceSeat(d,.267,1.483,.221)
 advance(2.23)
 if(step===5)return d
 if(help){
    faceSeat(d,.486,1.412,.02+d.loosen*.071)
    checkLook('Load')
    use()
    check(a.grabbed,'No grip')
    advance(.729)
    faceSeat(d,.584,1.318,.122)
    if(step===6)return d
    checkLook('Knot');use()
    advance(1.22)
    check(!a.shifting&&t.load==='caught'&&!liftHand.visible,'Load loose')
 }else{
    advance(15.111)
    check(!a.shifting&&t.load==='lost'&&d.fell,'Load did not fall')
    if(step===8){advance(.14);faceSeat(d,0,.514,2.551);return d}
 }
 if(step===7)return d
 let spot=packWalk().position
 check(free(...spot)&&gapToCart(d,spot[0],spot[1])>.361,'Cannot save safely')
 advance(15.4);hearAll()
 faceSeat(d,.588,1.211,-1.249)
 checkLook('Stop');use()
 check(a.out!=null,'No dismount')
 advance(2.149)
 check(!activity&&free(x,z)&&gapToCart(d,x,z)>.36,'Unsafe descent')
 check(!liftHand.visible,'Holding rope on street')
 return {role:d.speaker.role,result:t,km:a.distance*.001,h:+a.t.toFixed(2)}
}
tests.byCart=()=>rideOn(false)
tests.byBread=()=>rideOn(true)
tests.lostCart=()=>rideOn(false,99,false)
tests.lostBread=()=>rideOn(true,99,false)


tests.rollBlock=()=>{
 journey.jail=5;journey.day=1
 const clears=[]
 function stepAway(d,u,v){
    const at=cartLocal(d,u,0,v)
    travelTo(at.x,at.z,d.yaw+PI,.008)
 }
 for(let d of roadCarts){
    d.s=highRoad.nearest(d.west?125:104,34)
    d.speed=d.west?3.8:3.4;d.waved=d.linger=-10
    alignToRuts(d)
    stepAway(d,.064,-9.95)
    let t=0
    for(;t<4.91;t+=.041){
       update(.041)
       check(gapToCart(d,x,z)>.532,'Ran down by '+d.speaker.role)
    }
    check(d.speed===0,'Horse refuses to stop')
    let a=d.s
    stepAway(d,1.742,-4.63)
    advance(5.181)
    check(abs(d.s-a)>4,'No restart')
    clears.push(+abs(d.s-a).toFixed(2))
    d.s=highRoad.nearest(228,111);alignToRuts(d)
 }
 return clears
}
tests.byCartLate=()=>{
 const d=boardAtMarket(false)
 const q=cartRecord(d)
 q.load='caught'
 // Talk first and find the spoon after he has nothing left to say.
 for(let i=0;i<3;i++){
   faceSeat(d,-.31,1.92,-.698);check(action,'Other thought');use();hearAll()
 }
 faceSeat(d,-.31,1.92,-.698);check(!action,'Unanswered')
 faceSeat(d,.682,1.26,-.761);check(action,'No spoon');use();hearAll()
 faceSeat(d,-.31,1.92,-.698);check(action,'More to say');use()
 check(q.liftHome,'No new topic')
 endActivity()
 check(!passengersLegs.visible&&!liftHand.visible&&free(x,z),'Stuck on cart')
 return q
}


tests.askPassenger=()=>{
 const p=passage,t=journey.comments
 travelTo(-23.662,3.374,-.817,-.203)
 advance(.201)
 const call=(g,k)=>{
    attn(g.x,g.z,.19);hearAll()
    check(t[k],k+' '+JSON.stringify(t))
 }
 for(let id of ['slipThere','slipNear'])call(p.alice,id)
 check(!t.slipWord,'No privacy')
 go(-25.64,3.424)
 advance(.72);hearAll()
 for(let id of ['slipWord','slipName'])call(p.alice,id)
 check(t.slipName&&!t.slipAgain,'Spoke too freely')
 // Follow up on another day, then talk to the guard and one of the crew.
 journey.day=1
 advance(.34);call(p.alice,'slipAgain')
 go(-22.27,2.953)
 for(let id of ['slipCross','slipWhy'])call(p.watch,id)
 go(-22.895,2.628)
 yaw=0;keys.KeyW=1;advance(1);keys={}
 check(z>=1.86,'Walked through the rail')
 hearAll()
 go(-21.971,3.349)
 go(-19.307,3.557)
 go(-19.299,-3.335)
 for(let id of ['slipPaper','slipStory'])call(p.sides[0].worker,id)
 return {from:t.passDay,news:t.slipAgain,admit:t.slipWhy}
}
tests.passiveFerry=()=>{
 travelTo(-17.1,8.65)
 let sides=0,low=600,left=false,arrived=false,people=0,horse=0,jumps=0
 let last={},hist={},oldY
 const p=passage
 for(let i=0;i<4217;i++){
    const dt=.079
    time+=dt;sea=.306+.071*cos(time*.062)
    ferryCrowd(dt)
    const ratio=p.clock
    const here=ferryScow.position.z
    if(!p.near)left=true
    if(here< -104.5)arrived=true
    if(p.near&&arrived)sides++
    for(let g of p.people){
       const a=g.x,b=g.z
       if(!g.group.visible)continue
       if(last[g.key]&&hypot(a-last[g.key][0],b-last[g.key][1])>.48){
          if(jumps<5)console.log('jump',ratio,g.key,sizes(last[g.key]),sizes([g.x,g.z]))
          jumps++
       }
       last[g.key]=[g.x,g.z]
       for(let q of p.people)if(g.key<q.key&&q.group.visible&&hypot(a-q.x,b-q.z)<.468){
          hist[g.key+'/'+q.key]??=ratio;people++
       }
       if(g!==p.man&&p.horse.visible){
          const m=p.horse.position,c=cos(p.horse.rotation.y),s=sin(p.horse.rotation.y)
          const across=(a-m.x)*c-(b-m.z)*s
          const fore=(a-m.x)*s+(b-m.z)*c
          if(hypot(across,Math.max(0,abs(fore)-.796))<.481){
             hist[g.key+'/mare']??=ratio;horse++
          }
       }
       if(abs(here-b)<4&&abs(a-ferryScow.position.x)<1.27)low=Math.min(low,g.group.position.y-sea)
    }
 }
 check(p.cycle===1&&left&&arrived&&sides>0,'Travel cycle '+p.clock)
 check(!people&&!horse&&!jumps&&low>.075,'On deck '+JSON.stringify({people,horse,jumps,hist,low}))
 return {sides,low,people,horse,jumps,hist}
}

window.testPorches=()=>stoops.map(({x,z,level,turn,steps,b,seats,len})=>[
  b.key||'-',x,+z.toFixed(2),level,turn,steps,b.siding.finish,...seats,len,
  ...townsfolk.filter(g=>Math.hypot(g.x-x,g.z-z)<3).map(g=>g.key)
])


window.porchStudy=()=>stoops.map(({x,z,level,turn,steps,b,seats,len,width})=>({
  key:b.key,x,z,turn,w:b.w,d:b.d,v:b.v,...b.siding,
  cut:seats.map(([u,v])=>townsfolk.filter(g=>Math.hypot(g.x-u,g.z-v)<1.425).map(g=>g.key)),
  side:['west','east'].map((s,k)=>[.7,1.91,3.025].map(t=>{
      const a=x+(k*2-1)*(b.w*.5+.91),c=z-t*turn
      return [a,c,free(a,c)]
  }))
}))


// Opposite approaches. The mare sees the team before either horse passes
// through the other. Once Boston is down, she yields and the cart continues.
tests.reinIn=()=>{
 const result=[]
 journey.jail=5;journey.day=1;befriended=horse=true
 for(let d of roadCarts){
    d.s=highRoad.nearest(d.west?82:55,34)
    d.speed=3.7;d.linger=d.waved=-1
    alignToRuts(d)
    const a=progressOf(d,15.119)
    journey.mountAt=[a.u,a.v,d.yaw+PI]
    saddleReady()
    travelTo(a.u,a.v)
    exerciseMare(.017)
    mountMare()
    check(inSaddle(),'Unable to get up on road')
    keys={KeyW:true,ShiftLeft:true}
    let min=14
    for(let i=0;i<105;i++){
      update([.015,.071,.08,.03][i%4])
      min=Math.min(min,cartToMare(d))
    }
    check(inSaddle()&&min>=.547&&d.speed<.046&&abs(mount.speed)<.064,'Collision '+[min,d.speed,mount.speed,cartToMare(d)])
    keys={}
    activityKey('Space')
    const c=progressOf(d,5.68)
    travelTo(c.u+cos(d.yaw)*4.04,c.v-sin(d.yaw)*4.04,d.yaw)
    const begin=d.s
    for(let i=0;i<133;i++){
       update(.056)
       min=Math.min(min,cartToMare(d))
    }
    check(abs(d.s-begin)>7.33&&min>.547,'Wheel stuck on rein '+[min,d.s-begin,cartToMare(d),mount.offRoad?.a])
    result.push([min,d.s-begin,mount.u,mount.v].map(n=>+n.toFixed(2)))
    d.s=highRoad.nearest(172,111);alignToRuts(d)
 }
 return {braking:result}
}
tests.parkedMare=()=>{
 const d=boardAtMarket(false)
 const at=progressOf(d,22)
 befriended=horse=true
 journey.mountAt=[at.u,at.v,d.yaw]
 saddleReady()
 let old=d.s,gap=100
 for(let i=0;i<301&&activity?.cart===d;i++){
   update(.053)
   gap=Math.min(gap,cartToMare(d))
 }
 check(d.s-old>25&&gap>.54,'Boarding with horse '+[d.s-old,gap])
 return {gap,delta:d.s-old}
}


window.checkLeaf=()=>{
 const points=[]
 for(const t of sceneryTiles)if(t.shape===shoots){
   let m=new T.Matrix4()
   for(let i=0;i<t.o.count;i++){
      t.o.getMatrixAt(i,m)
      const e=m.elements
      points.push([e[12],e[13],e[14]])
   }
 }
 const places=[[196,6],[73,51],[-7,83],[130,51],[-50,3],[200,-116],[-214,182],[200,-157],[1170,-116]]
 return {count:points.length,rows:places.map(([a,b])=>{
    const v=points.filter(([u,h,v])=>(a-u)**2+(v-b)**2<19**2)
    const near=v.sort(([x,,z],[u,,w])=>(x-a)**2+(z-b)**2-(u-a)**2-(w-b)**2)
    return [a,b,v.length,v.filter(([x,h,z])=>h-height(x,z)<2.127).length,...(near.find(([x,h,z])=>h-height(x,z)<1.812)||[]).map(n=>+n.toFixed(2))]
 })}
}

function cranePicture(j){
 if(activity)endActivity()
 const o=handWharf
 room="";phase=0;journey.day=j===18?2:0
 journey.crane={};getReady(o)
 travelTo(215.446,.732,-.742,-.499)
 hideGround();hush();light();advance(.28)
 if(j<=10){
    attn(216.023,.153)
    check(currentCrane(o),'missed rope')
    advance([.81,2.33,5.31,7.89,9.151,10.997,12.26,13.146,13.73,14.508,15.61][j],1/48)
 }else{
    if(j!==18)advance([0,6.731,11.683,13.24,15.981,18.611,20.076][j-11]||0,1/36)
    if(j===11||j===12)travelTo(220.432,.817,2.123,-.208)
    if(j===13||j===14||j===15)travelTo(216.134,-2.087,-.532,-.196)
    if(j===16||j===17||j===18)travelTo(222.704,7.752,.549,.051)
    update(.03)
 }
 render()
 return [o.mode,+o.elapsed.toFixed(3),+o.speed.toFixed(2),voiceId,o.load[0].load.position.toArray().map(q=>+q.toFixed(2))]
}
function justBelow(o,until,t=30){
 for(let i=0;i<t*36&&!until();i++)update(1/36)
 check(until(),'Crane '+[o.count,o.mode,o.elapsed,activity?.kind])
}
tests.crane=()=>{
 if(dist(215,0)>30)approach(215.97,.7)
 go(215.64,.816)
 const o=handWharf
 const pull=()=>{
   if(o.mode==='land'||o.mode==='home'){
      const delivered=o.count
      attn(216.023,.153)
      check(!activity,'brake on return')
      justBelow(o,()=>o.mode==='ready')
      check(o.load[delivered].load.position.z< -3.76,'delivered barrel moved')
   }
   attn(216.023,.153)
   check(currentCrane(o),'At windlass')
   justBelow(o,()=>o.mode==='down'&&activity.direction===o.count)
 }
 pull()
 justBelow(o,()=>o.mode==='land')
 check(o.shock&&o.log.falls===1,'no impact')
 justBelow(o,()=>!activity)
 pull()
 keys.KeyE=true
 advance(3.05)
 check(o.stuck&&o.speed<.001,'hold')
 keys.KeyE=false
 let attempts=0
 for(let k=0;k<32*12&&o.mode==='down';k++){
    if(o.speed>.52||o.clearance<=.179&&o.speed>.208){
       holding=true;attempts++
    }else if(o.speed<.114)holding=false
    update(1/32)
 }
 holding=false
 check(o.mode==='land'&&!o.shock&&o.log.handled===2,'brake')
 justBelow(o,()=>!activity)
 pull()
 keys.KeyE=true;advance(.932)
 activityKey('Space');keys={};advance(.6)
 justBelow(o,()=>o.mode==='done')
 check(o.count===3&&o.log.done===3&&!activity,'load')
 go(216.163,-1.755)
 hush()
 attn(o.cox.x,o.cox.z)
 check(journey.comments.wharfMet,'recognition')
 hearAll()
 attn(o.cox.x,o.cox.z)
 check(journey.comments.wharfAsked,'ask')
 hearAll()
 attn(o.cox.x,o.cox.z)
 check(journey.comments.wharfPlain,'apology')
 hearAll()
 return {loads:o.log,attempts}
}
tests.quayLeave=()=>{
 journey.crane={};journey.day=0;hush()
 travelTo(215.083,.63,-.672,-.162)
 const o=handWharf
 advance(.46);attn(216.023,.154);advance(2.917)
 check(currentCrane(o),'no windlass')
 activityKey('Space')
 go(216.26,2);approach(219,9);advance(34)
 check(!o.log.handled&&!activity&&o.log.done>0,'stuck')
 journey.day=2;advance(5.12)
 check(!o.cox.group.visible&&!o.gear.group.visible,'working Sunday')
 return {state:o.mode}
}


// Sections through scan-space shoulders, wrists and palms. Some figures
// have a rolled sleeve in contact with a coat, which welds them together.
window.armBands=(name)=>{
 const out=[]
 figures[name].mesh.traverse(o=>{
   const p=o.geometry?.attributes.position
   if(!p)return
   for(let side of [-1,1])for(let i=17;i<=32;i++){
     const h=i/50
     let row=[],bins=Array(12).fill(0)
     for(let k=0;k<p.count;k++)if(abs(p.getY(k)-h)<.0099&&side*p.getZ(k)>.067){
       let z=p.getZ(k)*side,a=p.getX(k)
       if(z>.122)row.push([a,z])
       const k1=Math.floor((z-.067)*100)
       if(k1<12)bins[k1]++
     }
     const avg=i=>Math.round(1000*row.reduce((v,p)=>v+p[i],0)/Math.max(row.length,1))
     out.push([side,h,avg(0),avg(1),bins.map(b=>b?'0123456789'[Math.min(9,Math.ceil(b/3))]:'.').join('')])
   }
 })
 return out
}

// Exercise the same contact/keyboard path for the loose barrel as for
// picking up a tow, with the moving camera and occlusion still active.
function castOnRidge(at,long=false){
 const a=activity
 const [u,v]=warpingBend[at]
 const target=v+(long?(at===1?-6.171:5.939):0)
 yaw=Math.atan2(x-u,z-target)
 pitch=Math.atan2(sea-eye,hypot(x-u,z-target))
 update(.011)
 check(action,'Weight')
 use()
 check(!!a.drop,'Weight thrown')
}
function simScow(method){
 const a=activity,log=a.log
 const raw=()=>sizes([a.u,a.v,a.run,normTurn(a.heading),yaw])
 hearAll()
 for(let hard of method==='resume'?[]:method==='reverse'?[false,true]:[true,false]){
    castOnRidge(0,hard)
    advance(2.133)
    activityKey('KeyE')
    advance(4.05)
    hearAll()
    for(let i=0;i<100&&a.drop;i++)update(.074)
    check(log.readings&(hard?1:2),'Bed '+hard+' '+log.readings+' '+raw())
 }
 hearAll()
 if(method==='read')return
 const marks=[],at=time
 let failed=0
 for(let i=0;i<4300&&activity;i++){
    const target=cutWay(a)
    if(a.moor){advance(.138);continue}
    const next=()=>Math.atan2(a.u-target[0],a.v-target[1])
    let aim=next()
    if(method==='wrong'&&!a.grounds&&time-at<17)aim=1.672
    const turn=normTurn(aim-yaw)
    keys={KeyW:true}
    if(turn>.086)keys.KeyA=true
    if(turn<-.086)keys.KeyD=true
    pitch=-.224
    if(a.flung&&!log.barrel&&time-a.flung>2.523&&method!=='lost'){
       keys={}
       const p=boatToUnload.keg.getWorldPosition(new V())
       attn(p.x,p.z)
       check(log.barrel==='caught','Catch a cask')
    }
    if(method==='lost'&&a.flung&&!log.barrel)keys={}
    update(.056)
    if(i%44===0){
       marks.push([i,a.bend,raw(),a.grounds,log.barrel].join('  '))
       if(marks.length>1&&i%176===0)console.log('Pole',marks.slice(-4))
    }
 }
 check(!activity,'Fail pole '+raw()+' '+a.bend)
 keys={}
 check(log.barrel===(method==='lost'?'lost':'caught'),'Catch outcome')
 check(!a.log.replay,'Default')
 return {barrel:log.barrel,grounds:a.grounds,steady:Math.round(a.steady),pole:Math.round(time-at)}
}
tests.deepFirst=()=>simFerry('reverse')
tests.dropBarrel=()=>simFerry('lost')
tests.badShoal=()=>simFerry('wrong')
tests.ferryOnly=()=>simFerry('first')
tests.boardScow=()=>simFerry('moor')
tests.twoCasts=()=>simFerry('read')


// Deliberately staged view in the simulation build, independent of the
// full playthrough above. Inspect the throw, the return and each bend.
function soundingView(n){
 if(activity)endActivity()
 journey.day=1;journey.ferry=3;journey.shoal={readings:0,told:true}
 night=.076;light();hideGround()
 travelTo(-116,-9.068,1.477,-.407)
 scowAtRest();updatesInTown(.047,false)
 if(n>=0){
    if(n>=10)journey.shoal.readings=3
    stepOnScow()
    hush()
    const a=activity
    a.log.fat=true
    a.log.reel=true
    advance(.21)
    if(n===1){yaw+=PI;pitch=-.112}
    if(n>=2&&n<10){
      castOnRidge(0,n!==8&&n!==9)
      if(n===9)a.drop.kind=3
      advance([.159,.336,.684,1.111,2.28,5.263,5.303,5.319][n-2],.031)
    }
    if(n>=10){
       if(n>10&&n<14){
           a.stroke=.003
           a.log.shoved=true
           if(n===12||n===13){yaw+=PI;pitch=-.139}
           advance(n===12?.043:.58,.031)
       }
       if(n>=14&&n<=19){
          a.u=-133.729;a.v=-15.649;a.heading=1.955;a.bend=1
          yaw=a.heading;pitch=n===15?-.612:n>15?-.843:-.266
          a.log.shoved=true
          a.flung=time-.132
          advance([1.141,1.084,2.383,4.564,6.316,6.821][n-14],.04)
          if(n===19){catchHoop(a);advance(.366)}
       }
       if(n>=20&&n<28){
          const [u,v,h,bend]=[[-127.5,-15.8,1.443,0],[-131,-15.638,2.084,1],[-137,-12.167,1.925,1],[-142.39,-11.193,1.052,2],
             [-146.68,-14.568,1.427,2],[-150.41,-15.602,2.69,3],[-154.199,-10.779,2.987,3],[-155.121,-6.997,3.25,3]][n-20]
          a.u=u;a.v=v;a.heading=yaw=h;a.bend=bend
          a.log.shoved=true;a.log.barrel='caught';pitch=-.238
       }
       if(n===28||n===29){endActivity(true);advance(.13)}
       if(n===29){travelTo(-155.63,3.69,.122,-.29)}
    }
    update(.01)
 }
 $('tools').style.display='none';$('label').style.opacity=0
 render()
 return [n,activity?.drop?.kind,activity?.u,activity?.v]
}

// The skiff can arrive on either side of the scow while it is still in
// motion. A stopped hand on the tiller has to be able to get clear.
tests.fendOff=()=>{
 const cases=[]
 journey.day=1
 for(let [side,at,depth] of [[-1,34,-5.659],[1,39,-5.271],[-1,46,-9.04],[1,40,-9.223],[1,5,-18.23],[-1,4,-19.864]]){
   passage.day=-1
   travelTo(slipX+side*8.626,depth)
   ferryCrowd(.033)
   passage.clock=at
   beginRowTask('rescue',x,z,side*HALF)
   keys={KeyW:true}
   let fore=0,closest=90,fended=0,under=0
   for(let j=0;j<189;j++){
      update(.035)
      const near=dist(slipX,ferryScow.position.z)
      if(brushWorkboat(rowTask,true))under++
      closest=Math.min(closest,near)
      if(rowTask.skimAt)fended++
      if((x-slipX)*side<0)fore++
   }
   keys={KeyS:true}
   const start=[x,z]
   advance(3.54,.042)
   let backed=hypot(x-start[0],z-start[1])
   check(Number.isFinite(x)&&Number.isFinite(z),'Invalid skiff')
   check(under<=6,'Through scow '+[side,at,depth,under])
   check(!brushWorkboat(rowTask,true),'Scow holds bow')
   check(backed>1.07,'S failed to clear '+[side,depth])
   cases.push([side,at,depth,under,fore,fended,+closest.toFixed(2),+backed.toFixed(2)])
   keys={};cancelRow()
 }
 return {cases}
}
tests.atShoalEarly=()=>{
 startSim()
 journey.day=1;journey.ferry=3
 travelTo(-116.238,-9.622,1.632,-.327)
 attn(-119.03,-9.941,.862)
 hearAll()
 check(journey.shoal?.told&&!activity,'From dock')
 attn(-119.03,-9.941,.862)
 check(activity?.kind==='soundings','Grounded lighter')
 castOnRidge(0,true)
 advance(9.367)
 check(journey.shoal.readings===1,'Sand')
 endActivity()
 check(journey.shoal.readings===1&&free(x,z)&&deck(x,z),'Back ashore')
 attn(-119.03,-9.941,.862)
 hearAll()
 castOnRidge(0,false)
 advance(9.81)
 hearAll()
 check(journey.shoal.readings===3,'Mud')
 yaw=1.037;keys={KeyW:true};advance(4.594)
 keys={KeyS:true};advance(1.426);keys={}
 const record=JSON.parse(JSON.stringify(packWalk()))
 const pos=[x,z]
 endActivity()
 resumeWalk(record)
 advance(.044)
 const back=dist(...pos)
 check(activity?.kind==='soundings'&&back<.36,'Resume mid-channel '+back)
 advance(1)
 // A stalled crew may take a fresh reading here.
 activityKey('KeyE')
 check(activity.drop,'Re-read')
 advance(8)
 endActivity()
 check(journey.shoal.readings===3&&free(x,z)&&deck(x,z),'Resume on wharf')
 return {back,record:record.scow}
}


tests.sandDeck=()=>{
 simFerry('moor')
 hearAll()
 castOnRidge(0,true)
 advance(7)
 hearAll()
 check(journey.shoal?.readings===1,'First return')
}
tests.darkCut=()=>{
 check(activity?.kind==='soundings'&&journey.shoal?.readings===1,'On board again')
 hearAll()
 castOnRidge(0,false)
 advance(6.581)
 hearAll()
 check(journey.shoal?.readings===3,'On to the cut')
 yaw=1.051;keys={KeyW:true}
 advance(5.323)
 keys={KeyS:true};advance(1.618);keys={}
 check(activity.u< -125&&activity.u> -129,'Wrong bend')
}
tests.endsOfWharf=()=>{
 check(activity?.kind==='soundings'&&journey.shoal.readings===3&&activity.u< -125,'Restored at second bend')
 simScow('resume')
 hearAll()
 check(journey.ferry===4,'Reach the landing')
}
tests.hisBrother=()=>{
 check(journey.ferry===4&&dist(...[cutEnd[0],-2.378])<3.68,'Landing post')
 advance(.12)
 talk('jonas')
 check(journey.ferry===5,'Meet me on Sunday')
 rehearse()
}

tests.partCord=()=>{
 reachWhaler()
 for(let n=0;activity?.kind==='painter'&&n<600&&!journey.strands;n++){
    keys={KeyE:activity.flash<.147};update(.061)
 }
 keys={}
 check(journey.strands===1/3&&!journey.loose,'Parted one strand')
}
tests.sawAgain=()=>{
 check(phase===3&&!rowTask&&journey.channel===3,'On the bank again')
 for(let p of [[1108,-93],[1108,-76,1],[1099,-74,1]])alongTrail(...p)
 attn(cleat.x,cleat.z)
 check(activity.cut===1/3,'One strand was cut')
 drawKnife()
 check(journey.loose,'Cut free')
}
tests.betweenBeds=()=>{
 check(rowTask?.kind==='channel'&&journey.way===0,'Rowing again')
 advance(7)
 for(let i=0;i<1847&&journey.way<2;i++){
    let [a,b]=z<12?[1132,12]:[1117,75]
    steerTo(a-.19*clamp(b-z,0,13),b)
 }
 check(journey.way===2,'Between the oyster beds')
}
tests.toLanding=()=>{
 check(rowTask?.kind==='channel'&&z>18,'Skiff beyond first bed')
 for(let i=0;i<2202&&!rowTask.comingIn;i++){
    let [a,b]=z<75?[1117,75]:[islandX,islandLand+1]
    steerTo(a-.19*clamp(b-z,0,13),b)
 }
 check(rowTask.comingIn,'Came to the dock')
}
tests.coilStep=()=>{
 check(rowTask.comingIn&&!queue.includes('away')&&voiceId!=='away','At stairs')
 coilUp();castToOfficer();disembarkNow()
}
tests.followToOffice=()=>{
 check(!rowTask&&journey.ashore,'On right pier')
 followToOffice()
}


// Second crossing. Steer through normal strokes, including broad routes
// around the beds. Check a collision and a deliberate course reversal.
function castOffTrial(k=0){
 phase=3;journey.loose=true;journey.way=k;resumeTrail()
}
function headSkiff(a,b,radius=2){
 const p=rowTask
 let nearest=1e5
 for(let i=0;i<1810&&rowTask===p&&!p.comingIn;i++){
    const old=dist(a,b)
    nearest=Math.min(nearest,old)
    if(old<radius)return
    steerTo(a-.33*clamp(old,0,8),b)
 }
 check(p.comingIn&&b>islandLand-.5,"Couldn't steer toward "+[a,b]+" nearest "+nearest.toFixed(2)+' '+sizes([x,z]))
}
tests.rowEarly=()=>{
 castOffTrial()
 const old=caught
 const p=rowTask
 keys={KeyW:true}
 for(let i=0;i<290&&caught===old;i++)update(.044)
 check(caught===old+1&&p.kind==='channel','Pulling both oars gets away')
 keys={};advance(7.5)
 check(!p.threat&&caught===old+1,'Still in danger')
 tests.betweenBeds()
 tests.toLanding()
 finishStage()
}
tests.longSkiff=()=>{
 castOffTrial()
 advance(8)
 const p=rowTask
 for(let t of [[1180,-1],[1196,19],[1197,33],[1196,63],[1172,86],[1151,118],[islandX,islandLand+1]])headSkiff(...t)
 check(p.comingIn&&!p.rattle,'Outside the left-hand beds')
 finishStage()
}
tests.skiffWest=()=>{
 castOffTrial()
 advance(7)
 const p=rowTask
 for(let t of [[1070,-16],[1067,17],[1072,58],[1073,84],[1110,101],[1140,120],[islandX,islandLand+1]])headSkiff(...t)
 check(p.comingIn&&!p.rattle,'Outside the right-hand beds')
 finishStage()
}
tests.sharpShell=()=>{
 castOffTrial(1)
 const p=rowTask
 for(let i=0;i<617&&!p.rattle;i++)steerTo(1115,7)
 check(p.rattle,'Catch a blade')
 keys={KeyS:true};advance(2.66)
 check(p.v<-.5,'Back water')
 keys={}
 for(let t of [[1130,2],[1132,19],[1117,68],[1117,83],[1141,120],[islandX,islandLand+1]])headSkiff(...t)
 check(p.comingIn,'On to Staten')
}
tests.bumpPost=()=>{
 castOffTrial(3)
 const p=rowTask
 for(let i=0;i<587&&!p.bumps&&!p.comingIn;i++)steerTo(islandX-5.5,islandLand)
 check(p.bumps,'Touch the timbers')
 keys={KeyS:true};advance(2.51);keys={}
 headSkiff(islandX,islandLand+1,.961)
 check(p.comingIn,'Through on a second try')
 finishStage()
}
tests.fallBack=()=>{
 phase=3;resumeTrail();reachWhaler()
 advance(1.95)
 activityKey('Space')
 advance(1.232)
 check(crouch&&!activity&&!transition,'Out and back on the shore')
 attn(cleat.x,cleat.z);drawKnife()
}


tests.turnLamp=()=>{
 phase=3;travelTo(1099,-74,-1.291,-.132)
 hideGround();spoken.add('ckSeen')
 crouch=true;update(.052)
 const initial=skiffGuard.x
 keys={KeyQ:true};liftPebble();advance(.577);keys={};letFly()
 advance(2.441)
 check(skiffGuard.trick&&skiffGuard.x>initial+1,'Diversion '+[skiffGuard.x,initial,distraction?.u,distraction?.v])
 attn(cleat.x,cleat.z)
 return drawKnife()
}
tests.turnLampReady=()=>{
 journey.kits.edge=journey.kits.knot=true
 const r=tests.turnLamp()
 check(r.elapsed<11.5&&!r.sawLight,'Both preparations and the stone '+JSON.stringify(r))
 return r
}
tests.knotKnife=()=>{
 phase=3;travelTo(1099,-74);hideGround();crouch=true;update(.04)
 journey.kits.edge=journey.kits.knot=true
 attn(cleat.x,cleat.z)
 check(activity.cut>.203,'Knows the knot')
 const r=drawKnife()
 check(r.elapsed<15,'Sharp blade time')
 return r
}


function concealInWheels(kind=1,frame=-1){
 if(frame>=0){if(activity)endActivity();journey.bridgeHelp=false;spoken.delete('rdSpoon');spoken.delete('rdRed')}
 if(phase!==2){phase=2;night=.932;sea=0;travelTo(141.416,-205.184,-1.916,-.144);trackClear();light();hideGround()}
 if(phase===2&&x<90){
    alongTrail(68,-149);alongTrail(117,-156);alongTrail(122,-179)
    alongTrail(140.61,-204.15,1)
 }
 hush()
 if(!crouch)toggleDive()
 if(kind)journey.wagons={samuel:{journeys:1,liftGlass:true,liftHome:true,load:'caught'}}
 const s=freightNight
 advance(.86)
 let start=time
 let caughtAt=caught
 check(Number.isFinite(bridgeWatch.px+bridgeWatch.pz+bridgeWatch.angle),'Watch in position')
 function view(tx,tz,y=1.29){
   let q=underfoot(tx,tz)+y
   yaw=Math.atan2(x-tx,z-tz);pitch=Math.atan2(q-C.position.y,dist(tx,tz))
   C.rotation.set(pitch,yaw,0)
   render()
   return [x,z,redCart.u,redCart.v,bridgeWatch.px,bridgeWatch.pz,exposure]
 }
 if(frame===0)return view(144,-206.21,1.154)
 check(s.red>wheelAt-.153,'Cart at bridge '+s.red)
 attn(redCart.u-1,redCart.v,1.25)
 if(frame===9){advance(.343,.03);render();return}
 check(activity?.kind==='rap','Tap the boards');advance(.99,.03)
 check(s.ask&&[voiceId,...queue].includes(kind?'rdSam':'rdNew'),'Knock')
 if(frame===1){advance(1.344);return view(redCart.speaker.x,redCart.speaker.z,1.842)}
 if(kind)check(queue.includes('rdWife')&&queue.includes('rdDebt'),'Known passenger')
 else check(queue.includes('rdOwn')&&queue.includes('rdAway'),'Stranger')
 for(let j=0;j<652&&!s.started;j++)update(.071)
 check(s.started,'Cart moving')
 let peak=0
 function step(){
   check(caughtAt===caught,'Spotted by bridge watch')
   peak=Math.max(peak,exposure)
   update(.061)
 }
 for(let i=0;i<450&&!s.stop;i++){
   const near=redCart.u-x
   const vu=redCart.u-1.405,vv=roadOver(vu)
   keys={KeyW:near>1.64}
   yaw=Math.atan2(x-vu,z-vv)
   step()
   if(frame===2&&redCart.u>159)return view(redCart.u,redCart.v,1.191)
   if(frame===3&&redCart.u>171)return view(bridgeWatch.px,bridgeWatch.pz,1.416)
 }
 check(s.stop,'Reached guard')
 keys={}
 if(frame===4){
    advance(4.321)
    return view(bridgeWatch.px,bridgeWatch.pz,1.276)
 }
 const through=()=>{
   if(frame===5)return view(bridgeWatch.px,bridgeWatch.pz,1.356)
 }
 go(172.85,-205.374,.113)
 if(frame===5){advance(1.37);return through()}
 for(let i=0;i<300&&x<184.12;i++){
   yaw=-HALF;keys={KeyW:true};step()
   if(frame===6&&x>174.8)return view(bridgeWatch.px,bridgeWatch.pz,1.31)
   if(frame===7&&x>176.11)return view(bridgeWatch.px,bridgeWatch.pz,1.28)
   if(frame===8&&x>180.58)return view(bridgeWatch.px,bridgeWatch.pz,1.199)
 }
 keys={}
 check(x>184&&caught===caughtAt,'Past guard')
 go(189,-201.74)
 check(caught===caughtAt,'Clear of bridge')
 const crossing=time-start
 advance(17.478)
 check(redCart.u>182,'Cart released '+redCart.u)
 return {crossing,peak}
}
tests.bySpoon=()=>concealInWheels()
tests.byBarrels=()=>concealInWheels(0)


tests.roadCaught=()=>{
 phase=2;night=.944;journey.road=1;travelTo(157.26,-206.703,-HALF,-.118);trackClear();hideGround();light()
 const loss=caught
 for(let j=0;j<211&&loss===caught;j++){
    keys={KeyW:x<178}
    update(.067)
 }
 keys={}
 check(loss<caught,'Guard on open road '+[bridgeWatch.px,bridgeWatch.pz,bridgeWatch.alert,exposure])
 advance(2.88)
 check(phase===2&&dist(128,-183)<1.55,'Reset near bridge')
}
tests.roadRush=()=>{
 phase=2;night=.944;journey.road=1;travelTo(176.29,-205.353,-HALF,-.061);trackClear();hideGround()
 Object.assign(freightNight,{ask:true,started:true,red:174.39,heard:true,stop:time||.1})
 const loss=caught
 for(let j=0;j<118&&loss===caught;j++){
    keys={ShiftLeft:true,KeyA:j%5===0,KeyD:j%5!==0}
    update(.058)
 }
 keys={}
 check(loss<caught,'Guard can hear you '+[bridgeWatch.px,bridgeWatch.pz,bridgeWatch.alert,exposure])
 advance(2.88)
 check(phase===2&&dist(128,-183)<1.55,'Back in cover')
}


window.collar=()=>{
 const o=nightDog.group
 o.position.set(0,0,0);o.rotation.set(0,0,0)
 o.updateWorldMatrix(true,true)
 const by={}
 const p=new V()
 o.children[0].traverse(mesh=>{
   if(!mesh.isMesh)return
   const g=mesh.geometry.attributes.position
   for(let n=0;n<g.count;n++){
      p.fromBufferAttribute(g,n).applyMatrix4(mesh.matrixWorld)
      const i=Math.round(p.z*100)
      const r=by[i]??=[10,0,0,0]
      r[0]=Math.min(r[0],+p.y.toFixed(3));r[1]=Math.max(r[1],+p.y.toFixed(3));r[2]=Math.max(r[2],+abs(p.x).toFixed(3));r[3]++
   }
 })
 return by
}


function dayDogLook(k){
 const [look,view]=k.split(':').map(Number)
 const dog=nightDog.group
 if(phase!==2){
  if(activity)endActivity()
  phase=2;night=.921;sea=0
  travelTo(319,-216,-HALF,-.361);trackClear();light();hideGround()
 }
 const near=look>=0
 if(near)return approachRoadDog(look,view)
 const u=320,v=-216
 const height=underfoot(u,v)
 dog.visible=true
 dog.position.set(u,height,v)
 dog.rotation.y=-HALF
 nightDog.anim(0,0,0,0,.092)
 if(look===-3)return sightHound()
 if(look===-2)C.position.set(u-.92,height+.656,v)
 else C.position.set(u,height+.62,v+.848)
 C.lookAt(u-.284,height+.457,v)
 light()
 render()
}


function approachRoadDog(frame=-1,view=0,friend=true,panic=false){
 if(activity)endActivity()
 phase=2;night=.962;sea=0;journey.road=2;journey.kits.dog=friend
 travelTo(319,-216,-HALF,-.361);trackClear();light();hideGround()
 hush();crouch=true
 const g=nightDog
 g.px=322.39;g.pz=-216;g.angle=-HALF
 advance(.377)
 check(!blocked(x,z,g.px,g.pz,true),'Field')
 attn(g.px,g.pz)
 check(activity?.kind==='sniff','Recognize dog')
 if(frame>=0){
    if(frame>0)advance(frame,.04)
    if(view){
       C.position.set(319.029,underfoot(x,z)+.677,-215.222)
       C.lookAt(x+.462,underfoot(x,z)+.462,z)
    }
    render();return [x,z,nightDog.px,activity?.waiting]
 }
 if(panic){advance(.655);keys={KeyD:true};advance(.31);keys={}}
 else advance(6.71)
 check(!activity&&!!watchDog.friendly===!panic,'Still hand')
 if(!panic){
    alongTrail(343,-213,1)
    check(caught===0,'Turned dog')
 }else check(watchDog.startled>time&&exposure>0,'Dog sounded')
}
tests.pet=()=>approachRoadDog()
tests.petNew=()=>approachRoadDog(-1,0,false)
tests.petMove=()=>approachRoadDog(-1,0,false,true)


function sightHound(points=[]){
 const g=nightDog.group
 phase=2;night=.067;light()
 let pos=g.position
 const aim=new V(.074,.574,.374)
 g.rotation.set(0,0,0)
 nightDog.anim(0,0,0,0,0,new T.Vector4())
 C.fov=32;C.updateProjectionMatrix()
 C.position.copy(pos).add(aim).add(new V(.218,0,.352))
 C.lookAt(aim.clone().add(pos))
 render()
 const ray=new T.Raycaster()
 return points.map(([xx,yy])=>{
    ray.setFromCamera({x:xx/450-1,y:1-yy/270},C)
    const hit=ray.intersectObject(g.children[0],true)[0]
    if(!hit)return null
    return hit.object.worldToLocal(hit.point).toArray().map(k=>k.toFixed(5))
 })
}
window.noseDots=points=>{window.look('hound--3');return sightHound(points)}


function tryCrossBeam(kind=1,frame=-1){
 phase=2;night=.92;sea=0;journey.road=1
 const side=kind===2?-1:1
 const start=splitCreek-9.773*side
 travelTo(start,-177.843,-HALF*side,-.36)
 trackClear();hideGround();light();hush()
 const loss=caught;advance(.63)
 if(kind>0){
    const p=stringPoint(x-splitCreek+side*.981)
    attn(p.x,p.z)
    check(gripLine.grasp&&crouch,'Hand over line')
    yaw=-HALF*side
    advance(.49)
 }
 if(frame>=0){
    keys={KeyW:true}
    advance(frame,.046)
    keys={}
    if(kind===1)yaw=-1.014
    else yaw=1.008
    pitch=-.534
    C.rotation.set(pitch,yaw,0)
    render()
    return [steadyHand.visible, steadyHand.position.toArray().map(n=>n.toFixed(2)),x,z]
 }
 for(let i=0;i<300&&loss===caught&&side*(x-splitCreek)<11.797;i++){
   keys={KeyW:true,ShiftLeft:!kind}
   update(.053)
 }
 keys={}
 if(kind>0){
    check(caught===loss&&side*(x-splitCreek)>11.72,'Balance')
    advance(.553)
    check(!gripLine.grasp&&!steadyHand.visible,'Release the line')
 }else{
    check(caught>loss,'Too quick across the log')
    advance(3.4)
    check(dist(128,-183)<1,'Bank after a slip')
 }
}
tests.beam=()=>tryCrossBeam()
tests.beamBack=()=>tryCrossBeam(2)
tests.beamMiss=()=>tryCrossBeam(0)


function hideBush(hold=false){
 phase=2;night=.26;journey.rest=true
 const [u,v]=daylightHide
 travelTo(u-.71,v,-.22,.042)
 trackClear();hideGround();hush()
 shelterBegin()
 advance(.207)
 if(hold){
    attn(u+.017,v-.636)
    check(shelter.held,'Catching the branch')
    keys={KeyE:true}
 }
}
function showThorns(k){
 const [i,t,side=0,view=0]=k.split(':').map(Number)
 hideBush(side===3)
 const s=shelter,g=hiddenMan,[u,v]=daylightHide
 if(i>0){
    s.stage=i;s.mark=time-t+.471;s.car=u-2.071
    g.x=u-1.323;g.z=v-2.75;g.yaw=i===3&&t>6?-2.41:0
    farmDog.visible=i===3
    dayCart.speed=0
 }
 if(side===1)x=u+.754
 if(side===2)x=u-.677
 if(side===3)x=u-.677
 if(side===4)x=u
 if(side===5)x=u+1.087
 if(side===6)x=u-1.081
 if(t>6&&i===0)converse('rest','fly')
 advance(i===0?t:side===3?.873:.487,.04)
 if(view===1)C.lookAt(u-.849,leafRoof.position.y+1.146,v-2.422)
 if(view===2)C.lookAt(hiddenMan.x,hiddenRider.position.y+1.063,hiddenMan.z)
 if(view===6)C.lookAt(twigHand.position.clone())
 if(view===7)C.lookAt(u-.045,leafRoof.position.y+1.33,v-1.37)
 if(view===3){C.position.set(u-4,leafRoof.position.y+1.1,v-3.56);C.lookAt(u-.872,leafRoof.position.y+.916,v-1.41)}
 if(view===4)C.lookAt(u+.136,leafRoof.position.y+.553,v-.62)
 if(view===5)C.lookAt( farmDog.position.clone().add(new V(0,.34,0)))
 hush();render()
 return [hideHour,s.stage,hiddenRider.position.y-leafRoof.position.y,dayCart.u,s.sprig,windowInfo.calls,windowInfo.triangles]
}
tests.thicket=()=>{
 hideBush(true)
 const s=shelter
 advance(1.16)
 check(s.sprig>.97,'Held')
 const pt=thornTwig.localToWorld(sprigHold.clone())
 check(pt.distanceTo(twigHand.getWorldPosition(new V()))<.024&&pt.distanceTo(C.position)<.794,'Contact with the twig')
 for(let i=0;i<1010&&s.stage<4;i++)update(.071)
 keys={}
 check(s.stage===4&&!s.retries,'No sidestep')
 hearAll();advance(1.3);use()
 check(phase===3,'Marsh')
}
tests.slipThorn=()=>{
 hideBush()
 for(let i=0;i<334&&shelter.retries===0;i++)update(.072)
 check(shelter.stage===1&&shelter.retries===1,'Looked without cover')
 shelter.retries=0;avoidSearch()
}


// The meadow has two through routes. These controllers use the firmer
// but watched ground. Sample different points in the watchmen's patrols.
function hayLane(mode='quiet',delay=0,end=1068) {
   const started=time
   if(phase!==3){phase=3;journey.channel=0;resumeTrail()}
   advance(delay)
   const before=caught
   let peak=0,rivals=0,stuck=0,mud=0,flushed=0,lastX=x
   for(let i=0;i<5000&&x<end;i++){
      const target=x+1.28
      let bird=roostFlocks.find(g=>abs(x-g.u)<27)
      const careful=mode==='quiet'
      let low=careful&&(bird&&abs(bird.u-x)<11.317||x>934&&x<951||x>1013&&x<1044)
      const bend=bird&&careful?3.374*smooth((10-abs(target-bird.u))/6):0
      const v=cutSwath(target)+bend
      yaw=Math.atan2(x-target,z-v)
      if(crouch!==!!low)toggleDive()
      keys={KeyW:1,ShiftLeft:mode==='rush'||mode==='quiet'&&!crouch&&(x<798||x>847&&x<903||x>964&&x<998||x>1044)}
      const u=x
      update(.063)
      const next=crew.filter(g=>g.group.visible&&g.alert>.033)
      if(next.length)rivals+=.063
      if(exposure>peak)peak=exposure
      for(let f of roostFlocks)if(f.disturbed>started)flushed|=1<<roostFlocks.indexOf(f)
      if(caught!==before||transition)break
      if(underfoot(x,z)<.174)mud+=.063
      lastX=x
      if(abs(x-u)<.002)stuck++
      if(stuck>25)break
   }
   keys={}
   const out={peak:+peak.toFixed(3),detected:+rivals.toFixed(3),finished:x>=end,gate:lastX,mud,flocks:flushed,stuck,caught:caught-before,t:time-started}
   return out
}
tests.hayLane=()=>{
 const run=hayLane()
 check(run.finished&&!run.flocks,'Quiet route '+JSON.stringify(run))
 handOffHay()
 return {fast:run}
}
function handOffHay(){
 for(let pt of [[1074,-102],[1084,-100],[1108,-93],[1108,-76,1],[1099,-74,1]])alongTrail(...pt)
 attn(cleat.x,cleat.z)
 check(activity?.kind==='painter','Boat from hay lane')
}
tests.hayRush=()=>hayLane('rush')
tests.hayWalk=()=>hayLane('walk')
tests.swath=()=>{
 const runs=[]
 for(let mode of ['quiet','rush','walk']){
    let passed=0,seen=0,troubled=0,flocks=0,max=0,where=[]
    for(let i=0;i<14;i++){
      journey.channel=0;transition=null;phase=3;resumeTrail()
      const v=hayLane(mode,i*2.713)
      if(v.finished)passed++;else where.push(Math.round(v.gate))
      if(v.peak>.1||v.caught)seen++
      if(v.stuck>25)troubled++
      flocks+=v.flocks;max=Math.max(max,v.peak)
    }
    const r={mode,passed,seen,troubled,flocks,max,where}
    console.log('hay',JSON.stringify(r))
    runs.push(r)
 }
 return {runs}
}
function setForBirds(index=0,dx=13,side=1){
   phase=3;journey.channel=index;resumeTrail()
   const g=roostFlocks[index],a=g.u-dx,b=cutSwath(a)+side
   travelTo(a,b,Math.atan2(a-g.u,b-g.v),-.082)
   advance(.075)
   return g
}
tests.saltStone=()=>{
 const f=setForBirds(0,13.4,1)
 toggleDive()
 keys.KeyQ=true;liftPebble();advance(.118);keys={};letFly()
 advance(1.86)
 check(journey.turnedGulls&&f.birds.every(g=>g.flying>=0),'Aim for the gulls')
 const watch=crew.find(g=>g.name==='meadow')
 check(watch.flurry?.byStone,'No change of course')
 const near=hypot(watch.px-f.u,watch.pz-f.v)
 advance(4.4)
 check(hypot(watch.px-f.u,watch.pz-f.v)<near-4,'No investigation')
 check(!exposure,'Spotted behind the hay')
 return {near,at:[watch.px,watch.pz]}
}
function seeFlock(s){
 const [i,dx,side,flight,p]=s.split(':').map(Number)
 const g=setForBirds(i,dx,side)
 if(flight>=0){flushMeadow(g,true);advance(flight)}
 pitch=p||-.163
 update(.018);$('tools').style.display='none';render()
 return [g.birds[0].flying,night,windowInfo.calls]
}
function seeSprat(t,real=false){
 const d=boardAtMarket(true)
 let start=time
 pitch=-.079
 if(!real)overtakeMare(d)
 else{
    while(!cartRecord(d).haulHay&&time-start<95&&activity)advance(.065)
    check(cartRecord(d).haulHay,'Lem never saw the gull')
 }
 advance(t,.029)
 if(!real){$('tools').style.display='none';render()}
 return {t0:time-start-t,age:time-gullRun?.at,voice:voiceId}
}
tests.lemBird=()=>seeSprat(2.35,true)


function callForks(i,dt=0,when=0){
 const flock=highRoost[i]
 const x0=flock.u-1.26,b=cutSwath(x0)
 phase=3;journey.channel=i;resumeTrail()
 travelTo(x0,b,Math.atan2(x0-flock.u,b-flock.v),.012)
 toggleDive()
 advance(.326+dt);keys={KeyQ:true};liftPebble();advance(.13);keys={};letFly()
 check(pebble,'No pebble clear of Boston')
 let side=pebble.contact,aim=sizes(pebble.finish.toArray())
 advance(when)
 return {aim,side}
}
function shotOfFork(k){
 lastCast=time-5
 const [i,age]=k.split(':').map(Number)
 const r=callForks(i,0,age)
 $('tools').style.display='none';render()
 return [r.aim,r.side,highRoost[i].disturbed]
}
tests.offSwath=()=>{
 const results=[]
 for(let i=0;i<3;i++){
    const shot=callForks(i,2,1.314),f=highRoost[i]
    const g=crew.find(g=>g.kind===3&&abs(g.u-f.u)<19)
    check(g.flurry?.side&&g.flurry.byStone&&f.birds.every(g=>g.flying>=0),'High birds '+i+' '+JSON.stringify(shot))
    const before=caught,at=time
    const bend=roostFlocks[i].u
    // Walk the strip, including the occupied part. Let the sentry
    // investigate the empty poles instead of an accidental flush.
    for(let j=0;x<bend+8&&j<191;j++){
       if(x>bend-7&&crouch)toggleDive()
       const to=x+.87
       yaw=Math.atan2(x-to,z-cutSwath(to)-.69)
       keys={KeyW:1}
       update(.072)
       check(caught===before,'Side diversion '+i+' '+[g.px,g.pz,g.angle,time-at])
    }
    keys={}
    results.push({age:time-at,u:x,where:[g.px,g.pz],shot})
    check(x>bend+7,'No pass')
 }
 return {results}
}


// Footprint survey in world metres. Used when siting household yards.
window.firewoodYards=()=>({ricks,choppingBlocks})
window.riverTown=()=>({
 walls:walls.filter(o=>o.x>-320&&o.x<393&&o.z>=0).map(({x,z,w,d,h,gap,cargo})=>[x,z,w,d,h,+(!!gap),+(!!cargo)].map(a=>+a.toFixed(2))),
 buildings:buildings.map(({u,v,w,d,front,style,key,roof,H,y})=>[u,v,+w.toFixed(3),+d.toFixed(3),front,style,key,roof,+H.toFixed(2),+y.toFixed(2)]),
 trees:blocks.filter(q=>q[1]>=0&&q[1]<260&&q[0]>-319&&q[0]<400).map(q=>q.map(a=>+a.toFixed(2))),
 people:townsfolk.map(g=>[g.key,...g.anchor]),
 doors:stoops.map(s=>[s.x,s.z,s.width,s.len]), roads
})


function yardLens(s){
 if(activity)endActivity()
 const [n,sec=.37,opt=0]=s.split(':').map(Number)
 const t=tale('gable'),w=timberWork,g=w.g
 travelTo(...farmFoot)
 w.stage=null
 t.stage=n===0?0:1;t.settled=n>4;t.complete=false
 hush();light();advance(.32)
 if(n===0){
   travelTo(g.x+1.37,g.z+1.11,.912,-.193)
   if(sec>0)speech('beamBefore')
   advance(sec,.023)
 }else{
   upTheBarn(t)
   if(n<2){
      keys={KeyW:true}
      advance(sec,.0183)
      keys={}
   }else{
      const a=activity
      a.t=9;a.walk=true
      const pos=[
         [ladderAt,5.76,0,-.81],[1.482,2.096,-.72,-.713],
         [1.641,2.192,-.868,-.712],[-.852,-3.034,0,-.246],[-1.316,-5.79,1.303,-.534],
         [-4.237,-6.447,1.334,-.292],[-4.237,-6.447,1.331,-.292],[-4.237,-6.447,1.96,-.171],
         [1.62,1.964,-.346,-.643]
      ][n-2]
      a.fx=pos[0];a.fz=pos[1];a.bay=clamp(Math.round((5.76-a.fz)/3.84),0,3)
      x=farmX+a.fx;z=farmZ+a.fz;yaw=pos[2];pitch=pos[3]
      if(n===5||opt===1)a.low=true
      advance(.685)
      if(n===4){lowerBoard(a);keys={KeyE:true}}
      if(n===8||n===9){
         waveToBess(a)
         if(n===9)hearAll()
      }
      advance(sec,.034)
      keys={}
   }
 }
 $('tools').style.display=opt===2?'none':''
 render()
 return [sizes(C.position.toArray()),w.place,sizes(w.signal.toArray()),w.side,!!action]
}
function playGable(miss=false){
 const w=timberWork,t=tale('gable')
 talk('bess')
 check(t.stage===1,'Bess')
 go(farmFoot[0],farmFoot[1],.151)
 attn(farmX+ladderAt,farmZ+atRail(1.211),.31)
 let a=activity
 check(a?.kind==='barn','Ladder')
 keys={KeyW:true}
 for(let k=0;k<120&&!a.walk;k++)update(.062)
 check(a.walk,'Over rail')
 function over(u,v,upright=false){
    yaw=0;pitch=-.782
    const till=time+11
    while(time<till&&hypot(u-x+farmX,v-z+farmZ)>.101){
       let ix=farmX+u-x,iz=farmZ+v-z
       keys={KeyW:iz<-.075,KeyS:iz>.075,KeyD:ix>.075,KeyA:ix<-.075}
       update(.044)
    }
    keys={}
    check(time<till,'Cross '+[u,v,a.bay,a.slip,a.low,a.duck])
 }
 if(miss){
    keys={KeyW:true,ShiftLeft:true}
    advance(1.76)
    check(t.attempts===1&&a.low,'Caught on edge')
 }
 if(!a.low)activityKey('KeyC')
 over(plankWays[0],bentRows[0]);over(plankWays[0],bentRows[1])
 over(plankWays[1],bentRows[1])
 keys={KeyW:true};advance(1.11)
 check(z>farmZ+1.446&&!t.settled,'Raised plank')
 keys={}
 attn(farmX+2.31,farmZ+1.74,.109)
 keys={KeyE:true};advance(.88)
 check(a.fed>.26&&!t.settled,'Part pay out')
 keys={};advance(.893)
 attn(farmX+2.31,farmZ+1.74,.109)
 holding=true;advance(1.535);holding=false
 check(t.settled,'Lower end')
 over(plankWays[1],bentRows[2])
 over(plankWays[2],bentRows[2])
 activityKey('KeyC');keys={KeyW:true};advance(1.061);keys={}
 check(z>farmZ-3.66&&z<farmZ-3.172,'Stopped by brace '+[x,z])
 activityKey('KeyC')
 over(plankWays[2],bentRows[3])
 over(plankWays[2],-6.551)
 over(-4.38,-6.551)
 activityKey('KeyC');advance(.534);hearAll()
 check(!w.queue.length&&w.place==='lane','Did not come out to lane '+[w.g.x,w.g.z,w.queue])
 attn(w.signal.x,w.signal.z)
 check(a.wait,'First wave')
 hearAll()
 let lost=0,hidden=0
 for(let i=0;i<571&&w.queue.length;i++){
    yaw=1.678;pitch=-.216
    update(.053)
    if(!clothInView(C.position,w.signal))hidden++
    if(Math.abs(w.side)<.956){
       check(!clothInView(C.position,w.signal),'Can see hands')
       lost++
    }
 }
 check(lost>2&&hidden>lost&&w.place==='crossing'&&!w.queue.length,'How long was she missing? '+[w.place,lost,hidden,w.g.x,w.g.z])
 advance(.739);attn(w.signal.x,w.signal.z)
 check(t.stage===2,'Second wave')
 hearAll()
 activityKey('Space');advance(2.53)
 check(!activity&&dist(...farmFoot)<.4,'Off ladder')
 advance(9.281)
 check(!w.queue.length,'Did not come back')
 talk('bess')
 check(t.complete,'Who went?')
 return {lost,hidden,slips:t.attempts,story:t.coda}
}
tests.gable=()=>playGable()
tests.missGable=()=>playGable(true)


function onJemimasSteps(full){
 const g=jemima,[u,v]=g.pod.seats[0]
 if(full)approach(u,v,1.881)
 else{
    if(activity)endActivity()
    travelTo(u,v+1.32,0,-.472);light();advance(.01);hush()
    journey.comments.stoopRoad=true
    journey.comments.nutThank=false
 }
 attn(u,v,.256)
 check(activity&&activity.kind==='stoop','Sitting at change of horses')
 for(let j=0;j<604&&coatPocket.current()!=='on';j++)advance(.067)
 advance(.58)
 check(coatPocket.current()==='on','Interrupt')
 yaw=chairLegs.rotation.y-.32;pitch=-1.147
 advance(.19)
}
function shellLens(s){
 const [age=0,q=-.31,p=-1.145,side=0,f=68]=s.split(':').map(Number)
 onJemimasSteps(false)
 if(age>0){hearAll();check(action,'no view of nut');use();advance(age,.03)}
 yaw=chairLegs.rotation.y+q;pitch=p
 update(.015)
 C.fov=f;C.updateProjectionMatrix()
 if(side){
    let o=chairLegs.localToWorld(new V(.135,.684,-.331))
    C.position.set(.139+side,.802,-.132)
    chairLegs.localToWorld(C.position);C.lookAt(o)
    $('tools').style.display='none'
 }else $('tools').style.display=''
 render()
 return [coatPocket.current(),sizes(C.position.toArray()),!!action]
}
tests.nut=()=>{
 onJemimasSteps(true)
 hearAll()
 check(action,'Taking walnut')
 use();advance(3.21)
 check(coatPocket.current()==='wait'&&journey.comments.nutThank,'He lets go')
 const off=chairLegs.localToWorld(coatPocket.slip.clone())
 attn(off.x,off.z,.23);hearAll();advance(3.67)
 check(coatPocket.current()==='sleep','Scurried off')
 endActivity()
 check(!coatPocket.s.base.visible,'Clear lap')
 return {nut:journey.comments.nutThank}
}


tests.nutKeep=()=>{
 onJemimasSteps(true)
 hearAll();use();advance(3.21)
 check(coatPocket.current()==='wait'&&journey.comments.nutKept,'Kept walnut')
 endActivity()
 hearAll()
 onJemimasSteps(true)
 check(!coatPocket.s.stone.visible,'He comes back empty handed')
 hearAll();use();advance(1.727)
 check(coatPocket.s.stone.visible&&!journey.comments.nutKept,'He takes it back')
 advance(3.33);endActivity()
 hearAll()
 onJemimasSteps(true)
 check(coatPocket.s.stone.visible,'Another walnut')
 hearAll();use();advance(.38)
 yaw+=1.43;advance(.68)
 check(!journey.comments.nutKept&&journey.comments.nutMove&&coatPocket.current()==='gone','Startled him')
 advance(2.4)
 check(!coatPocket.s.base.visible,'He needs no further cue')
 endActivity()
 return {kept:false}
}


function caughtAtLunch(spec){
 const [index=0,dur=0,distance=1.486,extra=.19,fov=53]=spec.split(':').map(Number)
 const s=nutRuns.spots[index]
 const u=s.a,v=s.b
 if(activity)endActivity()
 journey.day=0;spoken.add('wife');light();hush()
 travelTo(u+extra,v-distance,0,-.316)
 yaw=Math.atan2(extra,-distance)
 crouch=true;eye=height(x,z)+.892;C.position.y=eye
 nutRuns.reset(s)
 if(dur>0)s.flee=time
 advance(dur,.024)
 if(dur===0)advance(.618,.042)
 const o=nutRuns.r.base
 const look=o.position.clone()
 look.y+=.134
 yaw=Math.atan2(x-look.x,z-look.z);pitch=Math.atan2(look.y-C.position.y,dist(look.x,look.z))
 C.rotation.set(pitch,yaw,0)
 C.fov=fov;C.updateProjectionMatrix()
 $('tools').style.display='none'
 render()
 return [sizes(look.toArray()),o.visible,s.wary,s.flee]
}
tests.nutField=()=>{
 spoken.add('wife')
 const [s,rail]=nutRuns.spots
 const arrive=(p,v)=>{travelTo(p.a,p.b-v,PI,-.421);crouch=true;hush()}
 arrive(s,1.16);advance(.862)
 check(nutRuns.r.base.visible&&!s.flee&&spoken.has('nutNibble'),'Came quietly')
 crouch=false;advance(.57)
 check(s.flee,'Startled by steps')
 advance(3)
 check(!nutRuns.r.base.visible,'Up walnut bole')
 arrive(rail,1.446)
 advance(.567)
 check(nutRuns.r.base.visible&&!rail.flee,'Came quietly to crops')
 crouch=false;advance(2.271)
 check(rail.second&&!rail.dive,'Fled down rail')
 const next=nutRuns.r.base.position.x
 check(abs(next-(rail.a+rail.run*2))<.1,'Landed on next post')
 travelTo(next,rail.b-1.324,PI,.01)
 advance(3.23)
 check(rail.gone&&!nutRuns.r.base.visible,'Into grass')
 arrive(s,2.165)
 Object.assign(tale('herb'),{stage:1,bag:3})
 advance(.79)
 check(spoken.has('nutDye')&&nutRuns.r.base.visible,'Came for dye')
 return {nutDye:true,post:next}
}
tests.stalks=()=>{
 const report=[]
 phase=2;hush()
 for(const field of cornfields.filter(s=>s.road)){
    const {beds,bearing}=field
    const by=(k,l)=>beds.find(t=>!t.cut&&t.k===k&&t.l===l)
    const a=beds.find(t=>!t.cut&&by(t.k+1,t.l)&&by(t.k,t.l+4)&&by(t.k+1,t.l+4)&&by(t.k,t.l+2))
    check(a,'Whole planted rows in field')
    const b=by(a.k,a.l+4)
    const dx=.838*cos(bearing),dz=-.838*sin(bearing)
    const da=.42*cos(bearing),db=-.42*sin(bearing)
    crouch=true
    check(stalkScreen(a.a,a.b,b.a,b.b),'Blind across stems')
    check(!stalkScreen(a.a+dx,a.b+dz,b.a+dx,b.b+dz),'Visible between stems')
    const narrow=stalkScreen(a.a+da,a.b+db,b.a+da,b.b+db)
    crouch=false
    const open=stalkScreen(a.a+da,a.b+db,b.a+da,b.b+db)
    check(narrow&&!open,'Crouching changes cover')
    travelTo(a.a,a.b)
    brushedLeaves(.07,true)
    check(brushSound>.974&&spoken.has('nutSnap'),'Clattering leaves')
    hush();crouch=true;yaw=bearing
    let loud=0
    for(let i=0;i<56;i++){
       x=a.a+(b.a-a.a)*i/56+dx
       z=a.b+(b.b-a.b)*i/56+dz
       brushedLeaves(.067,true)
       if(i>3)loud=Math.max(loud,brushSound)
    }
    check(loud<.111&&spoken.has('nutHide'),'Quiet row')
    report.push([beds.length,loud,threadingCorn])
 }
 return {report}
}


function lockerLens(spec){
 const [stage=0,age=.34,pos=0]=spec.split(':').map(Number)
 if(activity)endActivity()
 let a=beginPilot()
 if(pos===1){a.u=.019;a.v=2.68}
 if(pos===2){a.u=.542;a.v=3.492}
 hearAll();pilotAct()
 if(stage>0){
   hearAll()
   pilotAct()
 }
 advance(age,.019)
 $('label').style.transition='none';$('label').style.opacity=0
 render()
 return [a.step,sizes([a.u,a.v,a.eye,yaw,pitch]),a.stay]
}


function firstMeal(bite){
 if(activity)endActivity()
 const a=beginPilot()
 Object.assign(a,{step:10,along:1,hand:3,bite,u:-.693,v:.182,haul:.015})
 yaw=0;pitch=-.358;a.art.ship.visible=true
 hush();advance(.72)
 return a
}
function lowerBread(a,dt){
 const v=a.art.service.cup.localToWorld(new V(0,.115,0))
 yaw=Math.atan2(x-v.x,z-v.z)
 pitch=Math.atan2(v.y-C.position.y,dist(v.x,v.z))
 update(dt)
}
function hardBreadLens(spec){
 const [what=0,t=0,b=0,tilt=0,fov=62]=spec.split(':').map(Number)
 const a=firstMeal(b)
 if(t>0){
    pilotAct(what===1&&!b?1:0)
    if(what>=2)keys={KeyE:true}
    if(what===2&&t>.911){
       advance(.91,.025)
       for(let d=.91;d<t;d+=.0167)lowerBread(a,Math.min(.0167,t-d))
    }else advance(t,.026)
    keys={}
 }
 if(tilt){C.rotateX(tilt)}
 C.fov=fov;C.updateProjectionMatrix()
 $('label').style.transition='none';$('label').style.opacity=0
 render()
 return [a.bite,a.taste?.wet,a.taste?.dip,voiceId,a.step]
}
tests.seaBite=()=>{
 const a=firstMeal(0)
 pilotAct()
 advance(2.628)
 check(a.bite===1&&!journey.dipped&&a.art.service.far.visible&&!a.art.service.piece.visible,'Break biscuit')
 pilotAct();advance(4.14);hearAll()
 check(a.bite===3&&a.step===11&&a.art.service.cup.visible,'Finished at the whaleboat bench')
 return {ate:true}
}
tests.sipFirst=()=>{
 const a=firstMeal(0)
 pilotAct(1)
 advance(4.332)
 check(a.bite===2&&a.step===10,'Cup first')
 pilotAct()
 keys={KeyE:true}
 advance(1.87)
 check(a.taste&&!a.taste.drop,'Waiting for dunk')
 for(let i=0;i<189;i++)lowerBread(a,.021)
 keys={}
 hearAll()
 check(journey.dipped&&a.bite===3&&a.step===11,'Moistened')
 return {soaked:true}
}


function lookForMate(spec){
 let [mode,t=1.21,off=0]=spec.split(':').map(Number)
 if(activity)endActivity()
 let a=mode<2?beginPilot():firstMeal(mode===2?1:2)
 if(mode===1){hush();converse('pCup')}
 if(mode===4||mode===5){a.bite=0;a.presenting=true;hush();converse(mode===4?'pEat':'pOver')}
 if(mode<2||mode===4||mode===5){
    yaw=mode<2?-.074:.015;pitch=-.237
    advance(t,.022)
 }else {
    advance(t,.047)
    const p=a.art.man.localToWorld(new V(0,1.177,0))
    yaw=Math.atan2(x-p.x,z-p.z)+off;pitch=Math.atan2(p.y-C.position.y,dist(p.x,p.z))
    advance(.09)
    if(mode===6)converse('seaCold')
    if(mode===7)converse('seaFirst')
    if(mode>=6)advance(1.455)
 }
 $('label').style.transition='none';$('label').style.opacity=0
 render()
 return [voiceId,a.lookedAway,sizes(a.art.man.position.toArray()),sizes([yaw,pitch])]
}


tests.shareCrust=()=>{
 const sides=[]
 for(let part of [1,2]){
   const a=firstMeal(part)
   advance(6.1)
   const focus=()=>{
     const p=a.art.man.localToWorld(new V(0,1.478,0))
     yaw=Math.atan2(x-p.x,z-p.z);pitch=Math.atan2(p.y-C.position.y,dist(p.x,p.z))
   }
   focus();advance(.19)
   if(part===1){check(action,'Speak to shipmate');use();advance(.143)}
   else {focus();advance(1.336)}
   const expected=part===1?'seaFirst':'seaCold'
   check(a.lookedAway&&voiceId===expected,'Mate noticed')
   check(a.speaker('mate')===a.art.man,'Audio follows him')
   hearAll();sides.push(expected)
   pilotAct();advance(4.211);hearAll()
   check(a.step===11&&a.bite===3,'No double request')
 }
 return {sides}
}
tests.earlyCloth=()=>{
 const a=beginPilot()
 advance(.174);pilotAct()
 check(a.hinge&&a.step===1&&!queue.includes('pCup'),'He already saw it')
 advance(2.36)
 pilotAct();advance(1.613)
 aboardWalk(.036,2.31);aboardWalk(.638,-.856)
 pilotAct()
 check(a.step===3&&!queue.includes('pRip')&&!queue.includes('pLook'),'No late cues')
 check(queue.includes('pPull')&&queue.length<=3&&!queue.includes('pDust'),'Listen for flapping')
 return {deck:[voiceId,...queue]}
}


function firstWatchLens(key){
   const [zoom=1,t=0,r=.307,h=.013,u=.371,v=-3.551]=key.split(':').map(Number)
   beginPilot()
   const a=activity
   takeFirstWatch(a);delete a.lifting
   Object.assign(a,{step:4,u,v,hand:3,watchReady:true,zoom:!!zoom})
   yaw=r;pitch=h
   speech("pWages2","pWages3","pWages4","pWages5","pWages6","pGlass")
   advance(.752)
   a.crossFrom=5.917;a.runAcross=t;a.scanAge=t
   advance(.046)
   hush()
   $("sub").textContent='';$('stance').textContent='';$('label').style.opacity=0
   render()
   return [C.fov,C.position.y,a.bearing??0]
}

function watchOnDeck(choice='pair'){
 const a=beginPilot()
 hush()
 Object.assign(a,{step:4,u:choice==='tower'?-.523:.379,v:-3.381,hand:3})
 if(choice==='pair')converse('pWages2','pWages3','pWages4','pWages5','pWages6','pWatch')
 pilotAct()
 activityKey('KeyC')
 const follows=[]
 function tick(){
   update(.049)
   if(voiceId&&!follows.includes(voiceId))follows.push(voiceId)
 }
 for(let j=0;j<29;j++)tick()
 check(a.watchReady&&a.zoom,'Raise')
 if(choice!=='pair'&&choice!=='lower')yaw=choice==='ship'?-.052:choice==='away'?-1:.073
 if(choice==='lower')activityKey('KeyC')
 for(let i=0;i<2323&&a.step===4;i++){
    if(choice==='ship'&&a.scanAge>3)yaw=.028
    if(choice==='pair'&&a.pastLight)yaw=.042
    tick()
 }
 const info=JSON.stringify([a.step,a.scanned,a.study,a.scanAge,a.bearing,a.lamps,a.pastLight,follows])
 check(a.step===5,'Switch '+info)
 if(choice==='pair'||choice==='ship'){
    check(a.scanned===choice&&a.pastLight&&follows.includes('seaMercy'),'Find '+info)
    check(!follows.includes('pWatch'),'Watches '+info)
    if(choice==='pair')check(a.lamps&&follows.includes('seaBrits'),'Tower '+info)
 }else if(choice==='tower'){
    check(a.scanned==='tower'&&follows.includes('seaCasks'),'Shore '+info)
 }else check(!a.scanned,'No interest '+info)
 console.log(info)
}
tests.twoLights=()=>watchOnDeck()
tests.oneLight=()=>watchOnDeck("tower")
tests.watchSail=()=>watchOnDeck("ship")
tests.lowerGlass=()=>watchOnDeck("lower")
tests.missLights=()=>watchOnDeck("away")

function strideStudy(command){
 const [name,on,range,run,scene,frames=16,say,shape]=command.split(':')
 const [X,Z]=[[4.42,76],[129.03,53.741],[97.14,33.49],[106,133],[184.71,112]][Number(scene)]
 let d=Number(range),pace=Number(run)
 steadyView.enabled(!!Number(on))
 window.viewAt([X,Z,X,Z-d,-.041,0,1.57,0])
 const visitor=new T.Group()
 S.add(visitor)
 const wave=animateFigure(visitor,name,{h:1.754})
 const base=underfoot(X,Z-d)
 for(let n=-frames;n<=0;n++){
   visitor.position.set(X+pace*n,base,Z-d)
   visitor.rotation.y=pace?HALF-.36:0
   voiceShape.a=say==null?.554+.33*sin(n*.243):+say
   voiceShape.round=shape==null?.3:+shape
   voiceShape.accent=.437
   time+=1/60
   wave(n*.146,pace?1:0,pace?-.173:0,!pace)
   render()
 }
 visitor.removeFromParent()
 return [steadyView.sample,frame.width,windowInfo.calls]
}

// Check eyelid and mouth fitting without changing the town lighting rig.
// The fine ruled edges are 5mm apart in the normalized head.
function expressionPlate(spec){
 const [page,live=0,marked=0]=spec.split(':').map(Number)
 const hall=new T.Scene(),span=.152,w=innerWidth/innerHeight,cols=5,rows=3
 const cam=new T.OrthographicCamera(-span*cols*.5,span*cols*.5,span*cols/(2*w),-span*cols/(2*w),.03,17)
 hall.background=new T.Color(0x303031)
 hall.add(new T.HemisphereLight(0xfffaf3,0xf7e1cf,2.28))
 const lamp=new T.DirectionalLight(0xffedd6,2.67)
 lamp.position.set(-3.5,3.5,5)
 hall.add(lamp);cam.position.z=4
 const all=Object.entries(faceMeasures).slice(page*15,page*15+15)
 for(let [i,[name,dims]] of all.entries()){
   let [my,mz,mx,ey]=dims
   if(name==='agnes')my+=.182
   if(name==='captive')continue
   const s=span*cols/(w*rows)
   const g=groupAt(hall,((i%cols)-2)*span,(1-Math.floor(i/cols))*s-.018,-.611*Math.floor(i/cols))
   const raw=figures[name].mesh
   const f=groupAt(g,mz,-my,-mx)
   if(live){
     const pose={value:new T.Vector4(live===2?.966:0,.34,live===3?1:.0,.214)}
     const copy=raw.clone()
     f.add(copy);copy.rotation.y=-HALF;copy.position.set(0,0,0)
     copy.traverse(o=>{if(o.isMesh){
       o.material=o.material.clone();o.material.customProgramCacheKey=()=>'portrait'
       o.material.onBeforeCompile=t=>fitFace(t,name,pose)
     }})
   }else{
     const copy=raw.clone()
     f.add(copy);copy.position.set(0,0,0);copy.rotation.y=-HALF
   }
   for(let h of hall.children)if(h.isGroup)h.visible=(h===g)
   const begin=Math.floor(innerWidth*(i%cols)/cols),end=Math.floor(innerWidth*(i%cols+1)/cols)
   const y=Math.floor(innerHeight*(2-Math.floor(i/cols))/rows)
   R.setScissor(begin,y,end-begin,Math.ceil(innerHeight/rows))
   R.setScissorTest(true)
   if(marked){
     const turn=new T.MeshBasicMaterial({color:0xff9e52})
     const line=new T.MeshBasicMaterial({color:0x72e6ee})
     for(let side of [-1,1]){
        for(let j=-6;j<15;j++){
           bit(g,cube,j%2?turn:line,side*.059,j*.005,.409,j%2?.002:.008,.0005,.0006)
        }
        for(let j=0;j<10;j++)bit(g,cube,j%2?turn:line,side*j*.005,.069,.409,.00054,j%2?.003:.006,.0006)
        for(let y of [0,ey])bit(g,cube,y?turn:line,side*(y?.038:.031),y,.42,.015,.00053,.0006)
        bit(g,cube,turn,side*.021,ey+.013,.42,.00074,.012,.0008)
     }
   }
   R.render(hall,cam)
 }
 R.setScissorTest(false)
 return all.map(a=>a[0])
}

window.measureCentre=()=>{
 let report={}
 for(let [name,[a,b,c,d,e,f]] of Object.entries(gazeMeasures)){
   const [originY,originZ,originX]=faceMeasures[name]
   let o
   figures[name].mesh.traverse(p=>{if(p.isMesh)o=p})
   const copy=new T.Mesh(o.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}))
   let [left,right,lip]=[[a,b],[c,d],[e,f]].map(([u,h])=>{
      const r=new T.Raycaster(new V(1,originY+h*.001+(name==='agnes'?.182:0),originZ+u*.001),new V(-1,0,0))
      return Math.round((r.intersectObject(copy)[0]?.point.x-originX)*1000)
   })
   report[name]=[left,right,lip]
 }
 return report
}
function rivingStudy(params){
 if(activity)endActivity()
 const [part,mark=.45] =params.split(':').map(Number)
 const r=riving,c=journey.comments
 delete c.shave
 c.joel=part>2;c.joelCry=true;r.away=c.joel?1:0
 r.waved=-4
 hush()
 travelTo(205.23,89.6,HALF,-.172)
 light()
 advance(.217)
 if(part<4||part>8){
   if(part>=9){
      c.shave={at:journey.session-(part===10?321:0),day:journey.day}
      r.waved=time-mark
   }
   const poses=[[206,89.12,202.616,89.52,-.254],[205.1,88.166,202.947,89.418,-.168],[202.78,88.314,203.37,89.442,-.235],[202.425,89.294,200.27,89.91,-.023],
      [],[],[],[],[],[204.46,90,200.39,90,-.041],[197.8,107.14,199.68,93.16,.143],[205.41,91.639,202.11,89.893,-.271],[201.8,89.685,200.2,90,.263]]
   const [X,Z,x0,z0,y0]=poses[part]
   travelTo(X,Z,Math.atan2(X-x0,Z-z0),y0)
   update(.032)
   if(part<3)holdJoelsTool(r,.03,1,mark)
 }else{
   startRiving()
   const a=activity
   advance(.61)
   function set(h){a.hand.y=(.018-h)/.115;update(.031);use()}
   if(part===4){a.hand.y=mark}
   if(part>=5){set(.051);advance(.32);a.hand.y=mark}
   if(part>=6){set(.053);advance(.385)}
   if(part>=7){use();advance(mark)}
   if(part>=8){advance(.654);holding=true;use();a.hand.y=-.617;advance(mark);holding=false}
   update(.022)
 }
 $('tools').style.display='none';steadyView.enabled(true)
 for(let i=0;i<14;i++)render()
 return [activity?.part,r.wedge.visible,r.fixed.visible,r.joel.group.visible]
}
tests.rive=()=>{
 const r=riving,c=journey.comments
 approach(205,89.74,.271)
 advance(.436)
 const window=()=>attn(r.room.position.x-.05,r.house.v,.189)
 window();hearAll()
 check(!c.joel&&!c.hatty,'A wave before work')
 attn(r.joel.x,r.joel.z);hearAll()
 check(c.joel&&!activity,'An invitation')
 function takeTool(){
   attn(r.u,r.v);hearAll();check(activity?.kind==='riving','Pick up froe')
 }
 takeTool()
 keys.KeyE=true;update(.05);use();hearAll()
 check(activity.tries===1,'An inch too far')
 activityKey('Space');advance(.133)
 check(!activity&&!c.shave&&!r.left.pos.visible&&r.wedge.visible,'Return both tools')
 takeTool()
 const a=activity
 function line(y0){
   let k=y0<a.hand.y?'KeyS':'KeyW'
   keys[k]=true;advance(abs(y0-a.hand.y)/.94,.021)
   keys[k]=false;update(.018);use();hearAll()
 }
 line(-.276)
 check(a.part===1,'Heel first')
 line(-.177)
 check(a.part===1&&a.tries===1,'Toe hits knot')
 activityKey('KeyC')
 check(a.part===0,'Lift the froe')
 line(-.255);line(-.334)
 check(a.part===2,'The eye is clear')
 use();hearAll();advance(.831);hearAll()
 check(a.part===3&&a.strike===1,'The back of the blade')
 keys.KeyE=true;keys.KeyS=true;update(.031);use();advance(.222)
 keys={};advance(.1)
 check(a.open>.16&&a.open<.73,'A split just visible')
 const open=a.open
 advance(.358)
 check(open===a.open,'A pause in levering')
 keys.KeyE=true;keys.KeyS=true;update(.013);use()
 advance(.964);keys={}
 check(a.part===4,'Pry away a shingle')
 advance(1.628);hearAll()
 check(!activity&&c.shave&&!c.hatty&&r.bolt.body.visible&&!r.fixed.visible,'A shingle to dress')
 window();advance(.667)
 check(r.wave.visible&&c.hatty,'At the window')
 hearAll()
 window();hearAll()
 check(!r.wave.visible&&c.named,'Another wave')
 return {errors:c.shave.tries,kerf:[c.shave.heel,c.shave.tip]}
}
tests.riveBack=()=>{
 const r=riving
 check(journey.comments.shave,'A shingle has been made')
 approach(205.081,90.17,.45)
 advance(.452)
 check(r.fixed.visible&&!r.bolt.body.visible,'The new shingle')
 attn(r.joel.x,r.joel.z);hearAll()
 check(journey.comments.ladder,'Time to hide the ladder')
 return {roof:r.fixed.visible}
}
window.walkerPages=()=>({
 pages:episodeIndex.map((it,i)=>[i+1,it.id,it.title,it.who,optionalPoint(it.id),optionalCopy(it.id)]),
 spots:Object.entries(places).map(([id,o])=>[id,o.name,o.u,o.v,o.z]),
 legs:wandering.map(g=>[g.key,g.role,g.model,g.goods,g.x,g.z])})

tests.pages=()=>{
 if(!fieldMap)openBook()
 const turned=new Set(),n=episodeIndex.length
 check(fieldMap,'Open pages')
 const missing=[],unlabelled=[],closed=[],ok=[]
 for(let m of paperMarks){
    const pick=pageMark(m.a,m.b)
    if(pick!==m)missing.push([m.name,pick?.name])
    markPaper(m.a,m.b)
    const l=takeBearing()
    if(m.target&&stories[m.target]&&episodeIndex[pageIndex-1]?.id!==m.target)missing.push(m.name)
    if(!l?.where||!Number.isFinite(l.a+l.b+l.metres))unlabelled.push(m.name)
    else if(!l.path.length&&hypot(l.u-l.a,l.v-l.b)>12)closed.push([m.name,l.a,l.b])
    else ok.push(m.name)
 }
 markPaper(-187,152);check(!pageIndex&&journey.tack,'Mark open road')
 mapKey('KeyR')
 for(let i=0;i<n;i++){
   mapKey('Tab')
   check(pageIndex>0&&inkRoute,'Nearby story')
   turned.add(pageIndex)
 }
 check(turned.size===n,'Missing '+n+' vs '+[...turned])
 mapKey('KeyR');openBook()
 return {n,ok:ok.length,missing,unlabelled,closed}
}
function wayTestActor(i,angle=0,d=2.11,inHand=false){
 const g=i<18?wandering[i]:streetHands[i-18]
 let pt
 for(let step=0;step<26;step++){
   const a=angle+step*.261,u=g.x+d*sin(a),v=g.z+d*cos(a)
   if(free(u,v)&&!blocked(g.x,g.z,u,v)){pt=[u,v,a];break}
 }
 check(pt,'No view line '+g.key)
 travelTo(...pt)
 g.wait=time+3
 advance(.146)
 yaw=Math.atan2(x-g.x,z-g.z);pitch=Math.atan2(g.group.position.y+g.h*.817-C.position.y,dist(g.x,g.z))
 update(.012)
 C.updateMatrixWorld(true)
 hush()
 if(inHand){keys.KeyG=true;advance(.56);use();keys={}}
 else hint()
 const w=wayfarer.active()
 check(w?.g===g,'No guide '+g.key+' '+w?.g.key)
 check(lineText(w.line),'Missing direction '+w.line)
 return w
}
function waysLens(i){
 const [n,wait=1,u=0,v=0,a=0,d=2.21]=i.split(':').map(Number)
 hush();started=true;paused=false
 wayfarer.end();selectedEntry(0)
 $("overlay").style.display="none"
 if(n<0){
    travelTo(u,v,a,-.036)
    keys.KeyG=true
    advance(wait)
 }else{
    if(u||v)journey.tack=[u,v,'Through town']
    wayTestActor(n,a,d)
    advance(wait)
 }
 C.updateMatrixWorld(true)
 render()
}
tests.guide=()=>{
 const w=wayTestActor(11)
 advance(.92);check(pocket.set.visible&&w.phase==='ask','Show sketch')
 const g=w.g
 check(w.road,'No lead')
 const [u,v]=[g.x,g.z]
 let waited=false,walk=0,arrived=false
 for(let i=0;i<1260;i++){
    if(w.phase==='lead'&&w.waited){
      waited=true
      const d=dist(g.x,g.z)
      yaw=Math.atan2(x-g.x,z-g.z)
      keys.KeyW=d>2.22
      walk++
    }
    if(w.phase==='point'){arrived=true;keys={}}
    advance(.058)
    if(!wayfarer.active())break
 }
 check(waited&&arrived&&!wayfarer.active()&&!g.led&&hypot(u-g.x,v-g.z)>8.962,'Walk '+JSON.stringify({waited,arrived,walk,phase:w.phase,range:dist(g.x,g.z),leg:w.leg,road:w.road.length,travel:hypot(u-g.x,v-g.z)}))
 check(!pocket.set.visible,'Paper still up')
 hearAll()
 const stationary=wayTestActor(18,0,2.11,true)
 check(!stationary.road,'Lead by market hand')
 advance(12.366)
 check(!wayfarer.active()&&!stationary.g.led,'Release worker')
 keys.KeyG=true;advance(.8);check(pocket.set.visible,'Use G')
 keys.KeyG=false;advance(.8);check(!pocket.set.visible,'Release G')
 let asked=0
 for(let person of [...streetHands,...wandering]){
   for(let tail of ['East','West','River','Fields','Near',...(person.kind==='walk'?['Come','Stay']:[])]){
       const id='road'+person.role+tail
       check(lineText(id)&&roleOf(id)===person.role,'No voice '+id)
   }
   asked++
 }
 return {walk,waited,arrived,asked}
}


function tableAt(i,natural=false,at=null,today=0){
 marketCustomers.stop(.039)
 hush();phase=0;room='';inPrologue=false
 journey.day=today
 const [name,who,u,v,a,b]=[
 ['giles','breadstall',112.976,52.616,110.56,49.817],
 ['beth','dinah',117.854,52.265,120.323,50.168],
 ['fenn','roots',132.937,52.406,135.01,51.15],
 ['abby','chandler',133.02,63.206,135.242,61.248],
 ['hal','marketfish',109.019,57.285,110.101,59.46]
 ][i]
 const g=locals[name],h=locals[who]
 travelTo(...(at||[u,v]))
 yaw=Math.atan2(x-a,z-b);pitch=-.129
 update(.008)
 ambientDue=talkUntil=0
 hush()
 if(!natural){
    g.gaze=g.wait=0
    check(marketCustomers.approach(i),'Approach '+i+' '+[g.key,g.x,g.z,g.gaze,g.hidden])
 }
 const reset=time
 for(let k=0;k<920;k++){
    const t=marketCustomers.current()
    if(t?.active&&t.visitor===g)return t
    if(!natural&&!t)break
    update(.067)
 }
 check(false,'No scene '+[i,g.x,g.z,g.hidden,voiceId,marketCustomers.current()?.visitor.key,marketCustomers.current()?.stall,marketCustomers.current()?.arrival,time-reset])
}
function customerOutcomes(natural=false){
 const seen=[]
 for(let i of [2,4,1,0,3]){
    const t=tableAt(i,natural)
    for(let j=0;j<967&&marketCustomers.current()===t;j++)update(.067)
    check(!marketCustomers.current()&&journey.comments[t.word],'Wait until settled '+[t.word,t.step,t.ended])
    check(!t.host.bargain&&!t.visitor.bargain,'Did not let them go')
    seen.push([t.word,t.step,Math.round(time-t.began)])
 }
 return {seen,marketCatch:journey.marketCatch}
}
tests.sales=()=>customerOutcomes()
tests.fromStreet=()=>customerOutcomes(true)
function passingFenn(wide){
 const t=tableAt(2)
 for(let i=0;i<512&&voiceId!=='rootFree4';i++)update(.042)
 check(voiceId==='rootFree4'&&queue.includes('rootFree5'),'Waiting for Fenn')
 const finish=until
 travelTo(t.host.x,t.host.z-(wide?14:12))
 update(.038)
 check(!marketCustomers.current()&&!queue.length,'A new line followed Boston')
 check(voiceId==='rootFree4'&&until===finish,'Cut Fenn short')
 while(time<finish+.14)update(.04)
 check(voiceId!=='rootFree5','Voice from across the square')
 return {finish}
}
tests.passFenn=()=>passingFenn(true)
tests.justAway=()=>passingFenn(false)
function rootStep(state){
  for(let i=0;i<599;i++){
     const d=onionThrow.see()
     if(d?.state===state)return d
     update(.043)
  }
  check(false,'No onion '+[state,onionThrow.see()?.state,voiceId,JSON.stringify(journey.marketCatch)])
}
function onionAim(p){
 yaw=Math.atan2(x-p.x,z-p.z);pitch=Math.atan2(p.y-C.position.y,dist(p.x,p.z));update(.003)
}
function fetchOne(){
 const d=rootStep('rolling')
 for(let i=0;i<66&&!d.atRest;i++)advance(.067)
 const p=onionThrow.plant.position
 check(d.atRest&&height(p.x,p.z)-p.y>-.069,'Not settled '+[d.atRest,p.x,p.y,p.z])
 if(dist(p.x,p.z)>1.86)go(p.x,p.z,1.114)
 onionAim(p)
 check(action,'No pickup')
 use()
 check(d.state==='taking','Did not collect '+[p.x,p.y,p.z])
 rootStep('held')
 return d
}
function aimFenn(g){
 onionAim(new V(g.x,g.group.position.y+g.h*.756,g.z))
 use()
}
tests.tossToFenn=()=>{
 const t=tableAt(2)
 const d=fetchOne()
 const p=onionThrow.plant.position
 if(dist(t.visitor.x,t.visitor.z)<1.761)go(133.6,52.8)
 hearAll()
 aimFenn(t.visitor)
 rootStep('done');hearAll();advance(2.321)
 check(!marketCustomers.current()&&journey.marketCatch?.high&&!t.visitor.bargain,'Did not catch '+JSON.stringify(journey.marketCatch)+[marketCustomers.current()?.word,d.short,t.visitor.bargain?.word,dist(t.visitor.x,t.visitor.z)])
 return journey.marketCatch
}
tests.intercept=()=>{
 const t=tableAt(2,true,[135.333,51.993])
 let d=rootStep('offer')
 onionAim(new V(135.2,t.host.group.position.y+1.805,49.32))
 advance(.916);use()
 d=rootStep('held')
 check(d.intercepted,'Should have caught it')
 hearAll()
 aimFenn(t.host)
 rootStep('offer')
 fetchOne()
 go(t.visitor.x,t.visitor.z,.757)
 aimFenn(t.visitor)
 rootStep('done');hearAll();advance(2.2)
 check(!marketCustomers.current()&&journey.marketCatch?.kind==='given','Direct handoff '+[d.state,d.short])
 return journey.marketCatch
}
function customersLens(spec){
 const [i,when=0,sub=0,X,Z,A,B,P]=spec.split(':').map(Number)
 started=true;paused=false
 for(let key of Object.keys(journey.comments))if(/^(tray|root[A-Z])/.test(key))delete journey.comments[key]
 $('overlay').style.display='none'
 if(i===1&&sub===8){
    tale('scales').complete=true
    journey.choices.scales='feed'
 }
 const t=tableAt(i,false,i===2&&sub===6?[135.333,51.993]:null)
 if(i===2){
    if(sub===6){
      rootStep('offer')
      onionAim(new V(135.2,t.host.group.position.y+1.805,49.32))
      advance(.916);use()
    }else if(sub>=3&&sub<6){
      fetchOne()
      if(sub>3){if(dist(t.visitor.x,t.visitor.z)<1.761)go(133.6,52.8);aimFenn(t.visitor)}
    }else if(sub===1)rootStep('offer')
    else if(sub===2)rootStep('rolling')
 }else if(sub>0&&sub<8){
    for(let k=0;k<630&&t.step+1<sub;k++)advance(.036)
 }
 advance(when,.028)
 if(Number.isFinite(X)){
    travelTo(X,Z,Math.atan2(X-A,Z-B),P??-.09)
    update(.001)
 }
 render()
 const d=onionThrow.see()
 return [i,t.step,d?.state,d?.atRest,sizes(onionThrow.plant.position.toArray())]
}

tests.applesPaid=()=>paidApples(true)
tests.applesRefused=()=>paidApples(false)
function paidApples(quiet){
  tale('scales').complete=true;journey.choices.scales=quiet?'feed':'word'
  const t=tableAt(1,true)
  check(t.word===(quiet?'trayPaid':'trayNot'),'Wrong customer')
  hearAll();advance(2.54)
  check(!marketCustomers.current()&&journey.comments[t.word],'Never spoke')
  check(marketCustomers.apples()===(quiet?3:0),'Wrong amount')
  return {word:t.word,apples:marketCustomers.apples()}
}
tests.laterSale=()=>{
 const seen=[]
 journey.brigade={helped:true,saved:true,day:0}
 journey.comments.trayWood=journey.comments.trayMan=true
 for(let i of [0,3,4]){
    const t=tableAt(i,true,null,1)
    hearAll();advance(2.54)
    check(!marketCustomers.current()&&journey.comments[t.word],'Never spoke '+t.word)
    seen.push(t.word)
 }
 check(seen.join(' ')==='trayBarrel trayFlame trayKept','Wrong part '+seen)
 return {seen}
}
tests.onionWalk=()=>{
 const t=tableAt(2)
 const d=fetchOne()
 advance(12.688)
 check(d.help&&hypot(t.goal[0]-t.visitor.x,t.goal[1]-t.visitor.z)>.431,'No step back')
 go(126,55.94)
 advance(2.176)
 check(!marketCustomers.current()&&!onionThrow.plant.visible&&!onionThrow.hand.visible,'Abandoned onion followed player')
 return {state:d.state}
}
tests.streetExchange=()=>{
 startSim();hush()
 if(room)leave()
 phase=0;inPrologue=false
 travelTo(112,44)
 for(const urgent of [false,true]){
    ambientDue=talkUntil=time-1
    check(murmur('bayCry2','bayCry3','bayCatch'),'Could not start a call')
    playback()
    check(voiceId==='bayCry2','Overheard call')
    time=until+.014
    playback()
    check(voiceId==='bayCry3','Second person did not answer')
    time=until-.874
    speech(urgent?'coalCall':'coalNews')
    if(urgent)check(!voiceId&&queue[0]==='coalCall','Missed a warning')
    else{
       check(voiceId==='bayCry3'&&queue.length===1&&queue[0]==='coalNews','Talked over Luke')
       time=until+.014;playback()
       check(voiceId==='coalNews','Never heard Price')
    }
    hush()
 }
}
tests.marketCut=()=>{
 const t=tableAt(0)
 advance(2)
 talkTo(t.visitor)
 check(!marketCustomers.current()&&!t.host.bargain&&!t.visitor.bargain&&!queue.some(id=>/^tray/.test(id)),'Still talking over Boston')
 return {id:voiceId,next:queue[0]}
}


function farApproach(v=-97.064){
 started=true;paused=false;initSound()
 $('overlay').style.display='none'
 inPrologue=false
 if(activity)endActivity()
 phase=night=1;journey.day=2;room='';sea=.16
 journey.road=journey.atBank=0
 hideGround();light();hush();resetFord();pass=3;safe=true;wet=true;air=6
 travelTo(ford(-87),-87,.015,-.002)
 advance(5.731,.047)
 travelTo(ford(v),v,.158,.078)
 advance(.43,.01)
}
function bankView(spec){
 const [wait=0,v=-97.064,u=0,a=8.154,b=-111.27,d=-.017]=spec.split(':').map(Number)
 farApproach()
 x=u||ford(v)
 z=v
 yaw=Math.atan2(x-a,z-b)
 pitch=d
 if(v<-109)phase=2
 advance(wait,.032)
 update(.007);hushIfOutside()
 render()
 const g=farWatch.keeper,h=farWatch.partner
 return [sizes([g.x,g.z,g.yaw,g.lift,h.x,h.z,h.yaw,C.position.y]),voiceId]
 function hushIfOutside(){
   if(v>-93)hush()
 }
}
tests.acrossStill=()=>{
 farApproach()
 let ids=[]
 for(let n=0;n<330;n++){
    if(voiceId!=null&&!ids.includes(voiceId))ids.push(voiceId)
    if(voiceId===7||voiceId===8)check(activeFace===farWatch.speaker(voiceId),'Who said it? '+voiceId)
    update(.047)
 }
 check(ids.join(' ')==='7 8 farDoubt','Broken crossing '+ids)
 check(farWatch.keeper.x<1.7&&farWatch.partner.x<farWatch.keeper.x,'Men stayed')
 let ledger=journey.riverFalls
 go(15,-114);hearAll()
 check(phase===2&&journey.riverFalls===ledger&&journey.atBank===3,'Crossed')
 return {ids}
}
tests.acrossWet=()=>{
 farApproach(-95.886)
 toggleDive();go(ford(-97.33),-97.33)
 check(farWatch.running.saw===null,'Cannot hear them before surfacing')
 toggleDive();advance(.33);check(voiceId===7,'First line')
 go(15,-113.98)
 hearAll()
 check(phase===2&&journey.atBank===3&&journey.heardAcross,'Heard')
 return {reply:farWatch.running.answer}
}


function riverPosition(u,v,t=5){
 started=true;paused=false;initSound()
 $('overlay').style.display='none'
 inPrologue=false
 if(activity)endActivity()
 room='';hush();resetFord()
 time=t
 phase=night=1;journey.day=2
 journey.watch=0;journey.atBank=0;journey.road=0
 hideGround();light()
 pass=3;safe=true;wet=true;stickOwned=staff.visible=true
 keys={};holding=false;chart=false
 travelTo(u,v)
 update(.002)
}
function holdMove(i=0,t=2.331,hand=true,dr=0,at=null){
 const [v,u]=route[i+1]
 const s=ledgeStones[i][0]
 const back=[2.26,2.06,2.03,2.17][i]
 riverPosition(...(at||[u+back,v+[-.254,.492,.756,.097][i]]),t)
 check(clearOfLedge(x,z),'Already in the stones '+[i,x,z])
 let p
 const h=sea+.134
 yaw=Math.atan2(x-s.x,z-s.z)
 pitch=Math.atan2(h-C.position.y,dist(s.x,s.z))
 update(.005)
 p=stoneGrip.point()
 if(!p)return null
 onionAim(p)
 if(hand){
   check(action,'No key over lip '+[i,sea,p.x,p.y,p.z])
   keys={KeyE:true};use()
 }
 return p
}
function handView(spec){
 const [i,t=2.33,age=.623,turn=0,tilt=-.167,lit=0]=spec.split(':').map(Number)
 const p=holdMove(i,t,age>=0)
 if(!p)return ['unreachable',i,sea]
 if(lit){swept=riverClock-4.1;pass=i}
 advance(Math.max(age,.005),.016)
 yaw+=turn
 pitch=tilt
 advance(.046,.016)
 render()
 return [i,stoneGrip.held(),sizes([sea,x,z,C.position.y,p.x,p.y,p.z]),time]
}
tests.holdAll=()=>{
 let pos=[]
 for(let i of [0,1,2,3])for(let t of [21,62,135,2175]){
    const p=holdMove(i,t)
    check(p,'No hold at '+[i,x,z,sea])
    advance(.55,.033)
    check(stoneGrip.held()&&C.position.y>sea+.027&&C.position.y<sea+.299,'Too high or low '+[i,C.position.y,sea])
    pos.push([i,sizes([p.y,sea,C.position.y])])
    yaw-=2;advance(.173)
    check(stoneGrip.held(),'Lost with look')
    if(i===0){keys={KeyE:true,KeyA:true}}
    else if(i===1)toggleDive()
    else keys={}
    advance(.563)
    check(!stoneGrip.active()&&!stoneGrip.hand.visible,'Still grasping')
 }
 return {pos}
}


function oarView(spec){
 const [i,d,dt=0,tilt=0,drift=0,pole=0,offset=0]=spec.split(':').map(Number)
 const ferry=patrolBoats[i].boat
 const [gate,u,v,s]=patrolRun[i]
 const z0=-(gate+.87+dt)
 riverPosition(ford(z0)+drift,z0,21)
 pass=i
 if(pole)probing=2.696
 advance(d,.033)
 yaw=Math.atan2(x-ferry.position.x,z-ferry.position.z)+offset
 pitch=Math.atan2(ferry.position.y+1.1-C.position.y,dist(ferry.position.x,ferry.position.z))+tilt
 update(.002);$('label').style.opacity=0
 render()
 return [sizes([x,z,sea,ferry.position.x,ferry.position.z]),voiceId,sizes(lampPool.slice(0,2).map(l=>l.intensity)),ferry.visible,alarm,pass]
}
function wadeTogether(t=13){
 riverPosition(ford(-6),-6,t)
 pass=0
 let table=[]
 for(let i=0;i<3;i++){
    const [v,u]=route[i+1],s=ledgeStones[i][0]
    const [h,k]=[[2.26,-.254],[2.06,.492],[2.03,.756]][i]
    go(u+h,v+k,.129)
    yaw=Math.atan2(x-s.x,z-s.z);pitch=-.42;update(.01)
    const p=stoneGrip.point()
    check(p,'No ledge '+[i,swept,alarm])
    onionAim(p)
    check(action,'No grip '+[i,alarm])
    table.push([i,sizes([x,z,air,riverClock-swept,alarm])])
    keys={KeyE:true};use()
    advance(.441)
    check(stoneGrip.held(),'Not braced '+i)
    let n=0
    while(pass===i&&++n<330)update(.058)
    check(pass===i+1&&stoneGrip.held(),'Boat '+[i,swept,alarm])
    keys={}
    advance(.413)
 }
 check(!journey.riverFalls&&journey.rests.length>=3,'Crossing '+[journey.riverFalls,journey.rests])
 // Slip to the left of the fork before cutting back across the current.
 go(-7.31,-70.87)
 go(10,-93)
 go(15,-111.1)
 return table
}
tests.handsOnly=()=>({high:wadeTogether(12),low:wadeTogether(56)})
tests.oarStart=()=>{riverPosition(ford(-6),-6,40);pass=0;time=40;return {p:phase,pass}}
tests.refind=()=>{
 const near=[]
 for(let i=0;i<3;i++){
    let [gate]=patrolRun[i],b=-(gate+1.611)
    riverPosition(ford(b),b,11)
    pass=i
    const n=caught
    advance(i===1?14:8)
    check(caught===n+1&&pass===i&&!swept&&!oarWatch.bump&&abs(z+fordRetries[pass])<.11,'Wrong sandbar '+[i,pass,swept,oarWatch.bump])
    near.push([pass,x,z])
 }
 return {near}
}
tests.breathless=()=>{
 riverPosition(ford(-8),-8,31);pass=0
 journey.kits.strong=false;toggleDive();advance(6.15)
 check(!dive&&winded&&air<.499,'Breath held too long')
 toggleDive();check(!dive,'Dived too early')
 advance(2.514);check(!winded,'No second wind')
 advance(2);journey.kits.strong=true;toggleDive();advance(6.189)
 check(dive&&air<1.176&&air>.62,'No reward')
 toggleDive();return {winded,air}
}


function checkPost(spec,draw=false){
 const [n=1,age=1.1,turn=.0,d=1.08]=spec.split(':').map(Number)
 inPrologue=false;if(activity)endActivity(true)
 phase=night=0;time+=6;room='';keys={};hush()
 journey.day=n;seen=true;watching=false;journey.readPost=0;holding=false
 spoken.delete('tideFirst');spoken.delete('tideThird')
 hideGround();light()
 travelTo(uprightAtBank+d*sin(turn),-1+d*cos(turn),turn,-.731)
 update(.071);update(.016)
 check(action,'No mark '+[n,d,turn])
 if(age>=0){
    use();holding=true;advance(age);pitch=-.691;update(.008)
    check(tideMark.hand.visible,'No hand '+age)
    if(age>.643)check(voiceId===(n===2?'tideThird':'tideFirst'),'No reply')
 }
 if(draw)render()
 const result=[sizes([x,z,sea,C.position.y]),age,voiceId]
 if(!draw){
    holding=false;advance(2.14);check(!tideMark.hand.visible,'Stuck at post')
 }
 return result

}
tests.tidePeg=()=>({day:checkPost('1:1.16'),eve:checkPost('2:1.14:.6')})


tests.lastBlade=()=>{
 check(pass===1&&phase===1&&z>-8,'Watch credit gave distance '+[pass,z])
 walkFord(1,4)
 check(pass===2&&swept&&!dive,'Last light approaching '+[pass,swept,dive])
}
tests.touchGrass=()=>{
 check(pass===2&&phase===1&&z===-60,'Restart beyond a lantern')
 walkFord(3,6)
 go(15,-114)
 check(phase===2&&journey.atBank===2,'Unfinished prayer')
}
tests.giveThanks=()=>{
 check(phase===2&&journey.atBank===1,'Kneeling after reload')
 advance(.25)
 check(voiceId===9&&crouch,'Prayer lost on reload')
 hearAll()
 check(!crouch&&journey.atBank===3,'Kneeling never ends')
}
function bankContact(spec){
 const [d=.91,tilt=-.775,turn=0]=spec.split(':').map(Number)
 spoken=new Set()
 farApproach(-97.881)
 go(15,-114)
 let q=0
 while(!crouch&&++q<476)update(.04)
 yaw=turn;pitch=tilt;advance(d,.033);render()
 return [voiceId,crouch,bankRest.touch.visible,sizes(bankRest.touch.position.toArray()),sizes(C.position.toArray())]
}
tests.groundRun=()=>{
 farApproach(-94.487)
 go(15,-114)
 const ids=[]
 let prayer=0
 for(let i=0;i<570;i++){
    // Pass the double trunk on the inland side, then run for the road.
    yaw=x<26?-.706:-1.232
    keys={KeyW:true,ShiftLeft:true}
    update(.038)
    if(voiceId&&!ids.includes(voiceId))ids.push(voiceId)
    if(voiceId===9)prayer++
    check(!bankRest.touch.visible,'Hand slides in dirt while running')
    if(x>83)break
 }
 keys={}
 check(x>72,'Stuck running inland '+[x,z])
 check(journey.atBank===3&&!crouch&&prayer&&ids.includes('farWait')&&!ids.includes('farThanks'),'Running '+ids.join(' '))
 return {ids}
}

// Event dispatch belongs to Playwright. The simulation only sets up
// a view and advances the clock after the physical key or button goes down.
tests.touchSet=()=>({target:checkPost('1:-1')})
tests.keySet=()=>({target:checkPost('2:-1:.266')})
tests.contactDown=()=>{
 check(holding||keys.KeyE,'Missing button event')
 advance(.92,.03)
 check(tideMark.hand.visible,'Missed the painted tide post')
 const word=journey.day===2?'tideThird':'tideFirst'
 check(voiceId===word,'Unexpected answer '+voiceId)
 return {reply:voiceId}
}
tests.contactUp=()=>{
 check(!holding&&!keys.KeyE,'Stuck button')
 advance(2.21)
 check(!tideMark.hand.visible,'Stuck at the tide post')
}
window.outcome=()=>({finished,room,phase,caught,entry:journey.entry,book:episodeIndex.filter(e=>threads[e.id]?.complete).map(e=>e.id)})


function atTheLedger(spec,draw=false){
 const [kind,t='1.01',tilt='0',side='0',back='0',detail='0',access='0']=spec.split(':')
 let a=activity
 if(draw||a?.kind!=='landing'){
    a=startArrival({step:6,section:2,trial:0,seen:{},drink:true})
    prefs.captions=access==='1'?2:1;prefs.still=Number(access)
    applyPrefs()
    a.shown=false;a.firstWord=a.finishWord=-32
    travelTo(209+Number(side),-10.305-Number(back),PI-.024,-.559)
    hush();until=time+16;advance(3.08,.035)
    hush();advance(.113)
 }
 const book=harborArrival.record.inspection
 const pos=book.blank()
 if(kind==='page'){
    pitch=Math.atan2(pos.y-C.position.y,hypot(pos.x-C.position.x,pos.z-C.position.z))
    yaw=Math.atan2(C.position.x-pos.x,C.position.z-pos.z)
    update(.016);check(action,'No direct line');use()
 }
 if(kind==='face')attn(209.058,-8.798)
 if(kind==='quiet')go(209,-12.81)
 if(kind!=='wait')check(a.objection===kind,'Heard '+a.objection)
 if(draw){
    advance(Number(t),.027)
    if(tilt!=='0')pitch+=Number(tilt)
    update(.002)
    if(Number(detail))C.position.lerp(pos,+detail)
    $('label').textContent=''
    render()
    return [a.objection,book.point.visible,sizes(C.position.toArray()),sizes(pos.toArray())]
 }
 hearAll();advance(.187);hearAll()
 check(!book.point.visible,'Hand after leaving')
}
tests.insist=()=>atTheLedger('page')
tests.object=()=>atTheLedger('face')
tests.leaveIt=()=>atTheLedger('quiet')

function overNews(side,u,v,select=true,wait=.17){
 const a=activity,p=specimens[side]
 check(a?.table,'No reading table')
 const spot=new V(p.x+(u-.5)*p.w,.066,p.z+(v-.5)*p.d)
 spot.add(a.board.position).project(C)
 check(abs(spot.x)<.99&&abs(spot.y)<.99,'No view '+[u,v])
 a.hand.set(spot.x,spot.y);update(.03)
 check(action&&a.hover?.name==='compare','No glass over '+[u,v]+' '+a.hover?.name)
 if(select)use()
 advance(wait)
}
function newsPair(view=0){
 if(activity)endActivity()
 const t=tale('news')
 Object.assign(t,{stage:2,seen:3,names:0,order:Array.from({length:16},(_,i)=>i),complete:false})
 enter('book')
 beginBench(indoor.counter)
 hush();advance(1.387,.023)
 if(view===1)overNews(0,...specimens[0].enos,true,.294)
 if(view===2)overNews(1,...specimens[1].enos,true,.294)
 if(view===3)overNews(1,.291,.715)
 if(view===4){overNews(1,...specimens[1].enos);hearAll();overNews(0,...specimens[0].enos);hearAll();activityKey('KeyC');advance(.21)}
 if(view===5){overNews(1,...specimens[1].enos);hearAll();overNews(0,...specimens[0].enos);hearAll()}
 if(view===6)overNews(0,.222,.531,false)
 if(view===8)overNews(0,.147,.073,false)
 if(view===9)overNews(1,.712,.214,false)
 if(view===10)overNews(0,.359,.439,false)
 if(view===7)overNews(1,.416,.618,false)
 render()
 return [t.names,t.qualification,t.stage]
}
tests.withLoupe=()=>{
 const t=tale('news')
 newsPair()
 overNews(1,.297,.719)
 check(t.qualification,'Read the qualification')
 hearAll()
 overNews(1,...specimens[1].enos)
 check(t.names===2&&t.stage===2,'Find the man')
 hearAll()
 stand();lean();hearAll()
 check(t.names===2&&t.stage===2,'Still found')
 overNews(0,...specimens[0].enos)
 check(t.names===3&&t.stage===3,'Both found')
 hearAll()
 activityKey('KeyC');advance(.113)
 touchItem('column1');hearAll()
 touchItem('ribbon');advance(.91)
 overNews(1,...specimens[1].enos)
 hearAll()
 stand()
 check(!document.body.classList.contains('twoNotices'),'Glass not put away')
}


function byCandle(src){
 const [kind,n,which='news']=src.split(':')
 if(activity)endActivity()
 phase=4
 enterTogether();hush()
 x=-.31;z=1.48;pitch=-.404;yaw=-.12
 advance(.23)
 const a=indoor.scene.userData.reunion
 if(kind==='loaf'){
    attn(-.503,-.027)
    check(journey.crust,'Missed bread')
    advance(+n,.033)
 }else{
   for(let p of afterVisits)tale(p.id).complete=which!=='single'||p.id==='apple'
   journey.coda=1
   attn(-1.956,-.461)
   hearAll();advance(.233)
   if(kind==='sheet'){
      yaw=-.247;pitch=-.332;advance(+n,.032)
   }else{
      attn(.197,-.451);advance(.71)
      check(activity?.kind==='remember','Cannot open sketch')
      if(kind==='point'){
         touchItem('remember-'+which,.089);advance(+n,.035)
      }else{hearAll();advance(+n,.037)}
   }
 }
 $('tools').style.display='none'
 render()
 return [activity?.kind,journey.coda,journey.crust,voiceId,journey.shared]
}
tests.supperCut=()=>{
 check(room==='circle','Reached table')
 hearAll()
 go(-.395,1.667)
 attn(-.503,-.027)
 check(journey.crust,'No crust');hearAll()
 attn(-1.956,-.461)
 hearAll()
 check(journey.coda===2,'Tell the friend')
}
function recallEach(list){
 for(let key of list){
    hearAll();attn(.197,-.451);advance(.702)
    check(activity?.kind==='remember','No story '+key)
    touchItem('remember-'+key,.213)
    check(journey.shared?.[key],key+' not shared')
    advance(1.37);hearAll()
    check(!activity,'Leave table')
 }
}
tests.bothNames=()=>{recallEach(['news']);check(stillToTell(),'No story left')}
tests.introduce=()=>{
 check(journey.coda===2&&journey.crust&&journey.shared?.news&&!journey.shared?.brother,'Shared stories lost')
 recallEach(['brother'])
 check(!stillToTell(),'Who else?')
}
tests.passAtHome=()=>{
 attn(.95,-1.202);hearAll()
 check(journey.coda===3,'Give pass')
}
tests.stay=()=>{
 hearAll()
 attn(-.282,.819);hearAll()
 advance(.2)
 check(finished,'Home')
}
tests.bothMeals=()=>{
 phase=4;enterTogether()
 for(let p of afterVisits)tale(p.id).complete=true
 tests.supperCut()
 recallEach(['brother','news','apple','gable'])
 tests.passAtHome()
 tests.stay()
}


tests.upRoad=()=>townGrid(0,98,235,123)
tests.mainWalk=()=>({closed:townsfolk.filter(a=>a.x>=-6&&a.x<197&&a.z>94&&a.z<119).map(g=>[g.key,g.x,g.z])})

function roadFile(n){
 hush()
 journey.day=0
 const q=muster.start(94)
 q.t=.36
 if(n>=5)Object.assign(q,{stage:'wait',stop:4,age:2.251,invited:true,speed:0})
 if(n>=7)Object.assign(q,{first:-1,pull:n===7?.387:2.8})
 if(n>=8){q.raise=.89;q.grasp=true}
 if(n>=10){q.drop=n===10?1.385:n===11?2.281:4;q.grasp=false;q.seated=q.drop>3}
 const p=[
  [65,111,77,108.221,-.076],
  [73.45,108.2,76.59,108.25,-.201],
  [75.08,110,76.55,108.87,-.294],
  [74.62,106.58,76.61,107.76,-.204],
  [85,104,92,108,-.078],
  [97.37,110.862,95.3,108,-.139],
  [96.515,108.51,95.24,108.222,-.335],
  [96.012,108.521,95.168,108.603,-.418],
  [96.168,108.433,95.095,108.35,-.413],
  [96.55,108,95.108,108.5,-.291],
  [97.11,110,95.32,108.14,-.217],
  [97.202,110.31,95.31,108.21,-.237],
  [97.55,108.815,95.33,108.18,-.091],
  [95.35,111.09,95.22,108.185,-.119],
  [94.24,106.36,95.33,108.11,-.172]
 ][n]
 const stats=window.viewAt(p)
 return [stats,muster.d.u,muster.d.v,muster.banks.x,muster.banks.z]
}

tests.seeColumn=()=>{
 if(room!=='workshop')enter('workshop')
 hearAll()
 if(!fitted)trySash()
 go(3.71,1.575);go(2.82,1.32);attn(2.54,.52);hearAll()
 outside()
 approach(13,112,1.517);go(13,112)
 const {d}=muster
 check(journey.rear&&muster.d.root.visible,'No army traffic')
 approach(d.u-19,112,1.58)
 for(let i=0;i<172&&journey.rear.stage==='road';i++){
    yaw=Math.atan2(x-d.u,z-d.v)
    if(dist(d.u,d.v)>6)keys={KeyW:1}
    update(.07)
 }
 keys={}
 check(journey.rear.stage==='wait','Did not stop')
 hearAll()
 const a=d.u
 approach(a+2.57,110.26,.533)
 go(a+2.57,109.37,.21)
 yaw=Math.atan2(x-d.u,z-d.v);pitch=-.21;hearAll()
 check(journey.rear.invited,'No offer to lift the board')
 return {army:journey.rear,gate:[d.u,d.v]}
}
function tryRear(s){
 const {d,gate}=muster,q=journey.rear
 go(d.u+2.498,d.v-s*.694,.132)
 const r=gate.ring(s)
 attn(r.x,r.z)
 advance(1.49)
 check(q.first===s,'Did not take the pin '+s+' '+JSON.stringify(q))
 hearAll()
 return {q}
}
tests.pinRed=()=>tryRear(-1)
tests.pinRight=()=>tryRear(1)
tests.bothRings=()=>{
 const {d,gate}=muster,q=journey.rear
 const r=gate.ring(-q.first)
 attn(r.x,r.z)
 check(!q.drop&&!q.grasp,'Could force the stuck pin or picked the wrong contact')
 hearAll()
}
tests.shiftHand=()=>{
 const {d,gate}=muster,q=journey.rear
 go(d.u+2.261,d.v+.189,.167)
 const a=gate.opening()
 attn(a.x,a.z)
 advance(.974)
 check(q.tried&&!q.drop,'Let go too soon '+JSON.stringify(q))
 hearAll()
}
tests.liftTail=()=>{
 const {d,gate}=muster,q=journey.rear
 go(d.u+2.14,d.v+.082,.111)
 const a=gate.opening()
 attn(a.x,a.z)
 keys.KeyE=true
 advance(1.57)
 keys={}
 check(q.drop,'Did not release tailboard '+JSON.stringify(q))
 advance(3.712);hearAll()
 check(q.seated&&journey.comments.marchRide,'Man never got up')
 return {q}
}
tests.letPass=()=>{
 const q=journey.rear
 // Count playable seconds. The driver will not leave mid-instruction and a
 // guard, passer-by or the shower can also hold up his departure.
 const at=q.wait
 advance(34.2)
 check(q.stage==='wait'&&!q.drop,'Left no time to take the other handle '+JSON.stringify(q))
 for(let t=0;t<373&&q.stage==='wait';t++)update(.074)
 check(q.stage==='left'&&q.wait>46&&q.wait<=46.081,'Cart has not departed on time '+JSON.stringify(q))
 hearAll()
 check(!q.seated&&!journey.comments.marchRide,'Man got a lift without me')
 return {at,wait:q.wait}
}
tests.afterMarch=()=>{
 talk('keeper')
 check(journey.jail===2,'Count '+journey.jail)
 approach(183,121,1.01);toggleDive();go(182.98,121.476);advance(.55)
 attn(183,122.91);hearAll()
 check(journey.jail===3,'Cup '+journey.jail)
 for(let i=0;i<200&&abs(locals.jailWatch.x-183)<6.68;i++)update(.068)
 attn(183,122.91);hearAll()
 attn(182.42,122.38);hearAll()
 check(journey.jail===5,'Jail')
 rehearse()
}
tests.columnInfo=()=>({muster:journey.rear})


// Exercise the actual gallery contacts. Never move the guard to force a
// window. Observe where he is as the confidences and the count play.
function cupVisit(first,second,shot,offset=0){
 const g=locals.jailWatch
 if(activity)endActivity()
 phase=0;room='';journey.day=journey.jail=0
 delete journey.comments.shownCup;delete journey.comments.cupReply;delete journey.comments.stockPin
 helped=crouch=false;waterCup=true;gaolView.sip=gaolView.taken=gaolView.drop=-100
 travelTo(178.3,114.353,PI-.204,.027)
 g.x=179.383;g.z=119.622;g.yaw=PI
 hush();advance(.8)
 const log=[]
 const test=(name,condition,count=1024)=>{
   for(let i=0;i<count;i++){
      if(condition())return
      if(voiceId!==log.at(-1)?.[0])log.push([voiceId,Math.round(g.x*10)/10,Math.round(g.z*10)/10])
      update(.067)
      if(['count','count2'].includes(voiceId)&&activeFace!==g)check(false,'Wrong counter')
      if(['road','ferryman',42,'remember'].includes(voiceId))
        check(abs(g.x-183)>5.328,'Guard could hear '+[g.x,g.z])
   }
   check(false,'Gallery '+name+' '+JSON.stringify(log))
 }
 function show(aim,h=1.32){
    const [u,v]=aim||[g.x,g.z]
    yaw=Math.atan2(x-u,z-v);pitch=Math.atan2(gaolFloor+h-eye,dist(u,v))
    update(.016);light();render()
    return [voiceId,activeFace?.key,sizes([g.x,g.z,g.yaw]),sizes([x,z]),journey.comments.cupReply,gaolRound.checking()]
 }
 attn(176.95,115.74)
 test('count',()=>voiceId==='count')
 advance(.59)
 if(shot==='count')return show()
 if(first){
    attn(g.x,g.z)
    check(journey.comments.shownCup,'raised at post')
    if(shot==='raise'){advance(.86);return show()}
 }
 hearAll()
 check(journey.jail===2,'Admitted')
 go(182.97,121.338)
 toggleDive();advance(.491)
 attn(183,122.9)
 if(shot==='lock'||shot==='bolt'){
    test('bolt',()=>gaolRound.checking())
    advance(1.61)
    const dx=shot==='bolt'?1.36:1.84
    travelTo(g.x+dx,g.z-(shot==='bolt'?-.16:1.614),.02,-.081)
    return show([g.x+.187,g.z+.316],1.146)
 }
 const touching=shot==='touchPin'||shot==='warn'
 if(touching){
   test('the wood',()=>voiceId===(shot==='touchPin'?'drag':'why2'))
   advance(.371)
   attn(183.525,122.275,.14)
   const before=journey.comments.stockPin
   check(before===(shot==='touchPin'?'notch':'late'),'Iron or wood '+before)
   advance(1.362)
   check(ironwork.inspection()>.976,'Reach to fastener')
   check(gaolRound.valid(gaolRound.record()),'Record with extra lines')
 }
 test('Question',()=>gaolRound.questioning())
 if(touching)check(!ironwork.inspection(),'Let go when I hear him')
 if(shot==='approach'){advance(offset);return show()}
 test('man',()=>voiceId==='barsWhat'||voiceId==='barsAgain')
 advance(.277)
 if(shot==='watch')return show()
 if(second==='skip'){moveLine();advance(.148);second='still'}
 if(second==='leave'){
    go(181.7,117.22);go(181.7,109.241)
    advance(2.762)
    check(!gaolRound.questioning(),'Stuck on walking away')
    go(183.01,121.429);second='still'
 }
 if(second==='sip')attn(183,122.91)
 if(second==='lift')attn(g.x,g.z)
 if(shot==='drink'){advance(1.573);return show([183,122.91],.916)}
 if(shot==='answer'){advance(.71);return show()}
 hearAll()
 check(journey.comments.cupReply===second,'wrong reply '+[first,second,journey.comments.cupReply])
 for(let i=0;i<230&&gaolRound.guarding();i++)update(.068)
 attn(183,122.91)
 check(journey.jail===4,'confidence')
 test('word',()=>voiceId===(touching?42:'remember'))
 advance(.56);attn(182.42,122.38)
 check(voiceId===(touching?42:'remember')&&queue.includes('answer'),'let him finish')
 if(touching)check(queue.includes('remember')&&queue.includes('barsSame'),'lost his last words')
 hearAll()
 check(journey.jail===5&&helped&&!waterCup,'Left the cup')
 return log
}
tests.notch=()=>cupVisit(true,'lift','touchPin')
tests.nailWarning=()=>cupVisit(false,'still','warn')
tests.showCup=()=>cupVisit(true,'lift')
tests.anotherSip=()=>cupVisit(false,'sip')
tests.cupWaiting=()=>cupVisit(false,'still')
tests.showTwice=()=>cupVisit(false,'lift')
tests.skipGuard=()=>cupVisit(false,'skip')
tests.leaveGuard=()=>cupVisit(false,'leave')
function awaitYardLine(id){
 for(let i=0;i<1406&&voiceId!==id;i++)update(.072)
 check(voiceId===id,'Gallery missed '+id)
}
tests.countingAtPost=()=>{
 toTheJail()
 const g=locals.keeper
 approach(g.x,g.z,2.19)
 attn(g.x,g.z)
 awaitYardLine('count');advance(1.013)
}
tests.withTheCup=()=>{
 awaitYardLine('count');advance(.41)
 let g=locals.jailWatch
 attn(g.x,g.z);check(journey.comments.shownCup,'Show water')
 hearAll();check(journey.jail===2,'Admitted at post')
 approach(183,121,1.01);toggleDive();go(182.98,121.476);advance(.55)
 attn(183,122.91)
 awaitYardLine('drag')
 advance(1.22)
}
tests.keysBehind=()=>{
 check(crouch&&waterCup,'Lost cup or stood up')
 awaitYardLine('drag')
 awaitYardLine('barsAgain')
 check(gaolRound.questioning(),'Did not recognize cup on return')
 advance(.697)
}
tests.lastWords=()=>{
 awaitYardLine('barsAgain')
 const g=locals.jailWatch
 check(g.x>169&&g.x<197,'Lost position on gallery')
 attn(183,122.91);hearAll()
 check(journey.comments.cupReply==='sip','No second drink')
 for(let i=0;i<277&&gaolRound.guarding();i++)update(.052)
 attn(183,122.91)
 awaitYardLine('remember')
 advance(.767)
}
tests.leaveWater=()=>{
 awaitYardLine('remember')
 advance(1.131)
 attn(182.42,122.38)
 check(voiceId==='remember'&&queue.includes('answer'),'Answer before end of question')
 hearAll()
 check(journey.jail===5,'Jail')
 rehearse()
}

// A full loaf or a shared one. Drive the exact look and use ray that
// a player uses. Keep the other window's hand in play during a partial
// release and a pass of the guard.
function deliverLoaf(shared=true,shot='',amount=.473,trial=false,reload=false){
 const a=ventGroup.position,g=locals.jailWatch,t=tale('bread')
 const show=()=>{
   light();render()
   return [t.loaf,t.stage,breadWindow.clear(),voiceId,t.shared,sizes([x,z,C.position.y,a.y,g.x]),contacts.map(c=>sizes(c.p.toArray()))]
 }
 function touch(which){
   const p=which===0?[a.x,a.z-.18]:which===1?[a.x+.213,a.z-.206]:[a.x-.214,a.z-.26]
   const can=()=>contacts.find(c=>abs(c.p.x-p[0])<.04&&abs(c.p.z-p[1])<.06)
   let n=0
   for(;n<781;n++){
      update(.045)
      if(can()&&breadWindow.clear())break
   }
   check(n<781,'No bread '+[which,t.loaf,x,z,g.x,g.z,g.yaw,breadWindow.clear()])
   const chosen=can()
   yaw=Math.atan2(C.position.x-p[0],C.position.z-p[1])
   pitch=Math.atan2(chosen.p.y-C.position.y,hypot(C.position.x-p[0],C.position.z-p[1]))
   update(.009)
   check(action,'Lost a piece at the window')
   use();keys={}
 }
 if(trial||shot){
    if(activity)endActivity()
    phase=0;room='';journey.jail=5;journey.day=0
    helped=true
    waterCup=false;t.stage=2;t.complete=t.reported=t.gave=false;t.loaf=0;t.shared=false
    travelTo(189.14,124.5,PI,-.239)
    g.x=172.1;g.z=119.633;g.yaw=-HALF
    hush();advance(.18)
 }else if(!reload||!t.loaf)approach(189.14,124.359,.673)
 else check(crouch&&dist(a.x,a.z)<2.43,'Posture at slit')
 yaw=Math.atan2(x-a.x,z-a.z)
 pitch=Math.atan2(a.y-C.position.y,dist(a.x,a.z))
 if(shot==='find'){advance(.145);return show()}
 if(!crouch)toggleDive()
 pitch=-.263
 advance(1.12)
 if(shot==='offer')return show()
 if(!t.loaf){
    touch(0)
    check(t.loaf===1,'Still whole')
    if(reload)return
 }
 if(shot==='tear'){advance(amount,.019);return show()}
 advance(.91)
 if(shot==='opened')return show()
 if(trial){
   touch(1);keys.KeyE=true;advance(.343);keys={};advance(.743)
   check(t.loaf===1,'Let go was ignored')
 }
 let ok=t.loaf===2
 const restartAtPlate=ok
 for(let i=0;i<6&&!ok;i++){
    touch(1);keys.KeyE=true
    if(shot==='give'){advance(amount,.027);return show()}
    advance(.975)
    keys={};ok=t.loaf===2
    if(!ok)advance(.877)
 }
 check(ok,'Plate in')
 if(!restartAtPlate&&reload)return
 if(shot==='plate'){advance(.596);return show()}
 if(trial){
    for(let n=0;n<2000&&breadWindow.clear();n++)update(.034)
    check(!breadWindow.clear(),'No watch')
    advance(.23);attn(a.x,a.z-.18)
    check(queue.includes('bakeSee')||voiceId==='bakeSee','Guard let it by')
    check(t.loaf===2,'Looted')
 }
 if(shot==='choice'||shot==='share'||shot==='both'){
   for(let k=0;k<512&&!contacts.some(c=>abs(c.p.x-(a.x-.214))<.042);k++)update(.036)
   advance(.516)
   if(shot==='choice')return show()
 }
 for(let i=0;i<7&&t.stage===2;i++){
    // Give even the quickest player a chance to hear the request.
    for(let n=0;n<1440&&!contacts.some(c=>abs(c.p.x-(a.x-.214))<.042);n++)update(.048)
    if(voiceId==='slitHand')hearAll()
    touch(shared?2:1);keys.KeyE=true
    if(shot==='share'||shot==='both'){advance(amount,.027);return show()}
    advance(.481,.017)
    if(shared&&trial&&breadWindow.clear()&&i===0){
       check(t.loaf===2&&recentlySaid('slitOne',1),'No reply while giving the heel')
       check(!recentlySaid('slitWarm',1),'Prisoner felt the bread too soon')
    }
    advance(.585,.017)
    keys={};if(t.stage===2)advance(.867)
 }
 check(t.stage===3&&t.shared===shared,'Window '+[t.loaf,t.shared])
 hearAll()
 if(shared&&trial)check(lineHistory.get('slitWarm')>lineHistory.get('slitOne'),'Reversed replies')
 approach(183,121,1);attn(183,122.91)
 check(t.complete&&!!journey.kits.feed,'Bread')
 hearAll()
 if(trial&&!shared){
    approach(189.14,124.253,.528)
    if(!crouch)toggleDive()
    yaw=Math.atan2(x-a.x,z-a.z);pitch=-.29
    for(let k=0;k<6&&!t.gave;k++){
       advance(.849)
       touch(2);keys.KeyE=true
       const {right,small}=breadWindow
       let carried=0
       for(let i=0;i<64;i++){
          update(1/60)
          if(!t.gave&&small.visible){
             check(right.visible&&right.position.distanceTo(small.position)<.119,'The spare roll left his fingers')
             carried++
          }
       }
       if(t.gave)check(carried>16&&right.visible,'Missed the handover of the spare roll')
       keys={}
    }
    check(t.gave&&!!journey.kits.feed===(journey.choices.scales==='feed'),'Gave a roll')
    advance(.41,.025)
    check(!breadWindow.right.visible,'The roll is gone but his hand is still out')
    hearAll()
 }
 if(trial){talk('hester');check(t.reported&&(!t.gave||t.toldHer),'No news in the bakery')}
}
tests.tearLoaf=()=>{check(!tale('bread').loaf,'Unbroken');deliverLoaf(true,'',0,false,true)}
tests.passSlice=()=>{check(tale('bread').loaf===1,'Torn');deliverLoaf(true,'',0,false,true)}
tests.feedTwo=()=>{check(tale('bread').loaf===2,'One piece passed');deliverLoaf(true,'',0,false,true)}
tests.shareLoaf=()=>deliverLoaf(true,'',0,true)
tests.wholeLoaf=()=>deliverLoaf(false,'',0,true)

// The inn yard is a local distraction. Test the bell pull itself with
// the same view and input path as a player. No contact through the wall.
function startCider(dark=1,plan=true){
 startSim();room='';transition=null
 phase=night=dark;journey.day=dark?2:1;light()
 journey.watch=0;safe=false
 resetStreet();barrelPlan=invited=plan
 travelTo(-19.104,62.497,0,-.24)
 crouch=!!dark
 update(.046);hush()
}
function pullCord(){
  const p=bellTongue.localToWorld(new V(0,-1.154,0))
  attn(p.x,p.z,.673,p.y)
}
function ciderStudy(when=3,a=0){
 const day=a===1||a===2||a===10
 startCider(day?0:1,!day)
 pullCord()
 if(!day){advance(1.307,.041);pullCord()}
 advance(when,.049)
 const eyes=[
   [-18.621,62.883,-13.927,60.226,-.104],[-17,62.77,-14,59.476,-.061],[-14.068,62.782,-14,59.302,-.075],
   [-18.496,65.193,-14,63,-.134],[-20.661,66.903,-13,61.928,-.171],[-10.641,68.065,-14,62.923,-.196],
   [-17.685,63.523,-14,63.631,-.19],[-14.345,68.231,-14,60.48,-.165],
   [-18.645,62.114,-13.833,62.089,-.364,4.741],[-11.241,63.329,-14,63.553,-.265],
   [-16.625,67.732,-14,64,-.33]
 ]
 const [X,Z,u,v,p,h]=eyes[a]
 window.viewAt([X,Z,u,v,p,phase,h??1.634,journey.day])
 return [houseBell.state(),guards.slice(0,2).map(g=>[g.x,g.z,g.yaw].map(v=>+v.toFixed(2))),voiceId,queue,caught]
}
tests.ciderDay=()=>{
 startCider(0,false)
 pullCord();advance(5.676)
 const p=houseBell.keep
 check(p.group.visible&&houseBell.state().angle>.99&&!invited,'No answer at the door')
 go(-15.64,61.282)
 attn(p.x,p.z,.864,p.group.position.y+1.45);advance(.321)
 check(invited&&barrelPlan&&!room,'Speaking to the keeper at the sill')
 hearAll();advance(11.1)
 check(!p.group.visible&&houseBell.state().angle===0,'Door still open')
 door(-14,60.7,'tavern')
 outside()
}
tests.ciderNight=()=>{
 startCider()
 pullCord()
 advance(1.483)
 check(!houseBell.state().work,'Too soon')
 pullCord()
 advance(4.32)
 check(houseBell.state().work&&!invited,'No help on the second bell')
 check(guards.filter(houseBell.bearing).length===2&&time>excusedUntil,'Must draw just two lights')
 advance(5.836)
 check(houseBell.state().barrel<64.64&&houseBell.men.every(g=>g.group.visible),'Barrel did not move')
 const n=caught
 go(-19,58.5)
 go(-19,54.4)
 go(-19,51.75)
 check(!transition&&caught===n&&z<53,'Lane still blocked')
 advance(16)
 check(houseBell.state().finished&&!guards.some(houseBell.bearing),'Guard still on duty at door')
 resetStreet();update(.02)
 check(invited&&houseBell.state().barrel===65&&!houseBell.keep.group.visible,'Cider unavailable on retry')
}
tests.ciderHand=()=>{
 startCider()
 pullCord();advance(.776);pullCord()
 go(-16.682,62.428)
 go(-14.25,63.43);advance(2.2)
 check(houseBell.state().invitation,'Men overlooked Boston')
 attn(-14,64.602,.8);advance(.511)
 check(houseBell.state().joined,'Kick missed')
 advance(7)
 check(houseBell.state().blockedAt>1.428&&houseBell.state().barrel>64.2,'Cask ran over Boston')
 go(-12.685,63.121)
 advance(3.817)
 check(houseBell.state().barrel<63.04,'Cask stuck')
}
tests.ciderOne=()=>{
 startCider(1,false)
 pullCord();advance(2.58)
 check(!houseBell.state().work&&houseBell.state().angle>.981&&!invited,'One pull caused a diversion')
 advance(8.61)
 check(!houseBell.keep.group.visible&&!guards.some(houseBell.bearing),'Cask on a nuisance call')
}
tests.crownLane=()=>{
 check(phase===1&&!room&&invited,'Need the keeper’s plan')
 if(!crouch)toggleDive()
 const caught0=caught
 if(z>80){go(-20.324,82.992);go(-20.324,79.797)}
 for(let n=0;n<301;n++){
    let g=guards[0]
    if(g.x< -16.775&&g.z<70.37&&cos(g.yaw)<-.824)break
    update(.074)
 }
 for(let [u,v]of [[-20.319,72.28],[-20.324,68.11],[-19.298,64.476],[-19.216,62.753]]){
   go(u,v)
   check(!transition&&caught===caught0,'Our approach was seen')
 }
 pullCord();advance(1.2);pullCord()
 advance(6.038)
 check(guards.slice(0,2).every(houseBell.bearing),'Lights still on lane')
 for(let [u,v]of [[-19.721,58.487],[-19.316,56],[-19.576,52.83],[-9.781,50.078],[-6.367,44.186],[-3.559,35.226]]){
    go(u,v)
    check(caught===caught0&&!transition,'Left too late')
 }
 check(routeName==='Tavern yard','Wrong way')
 approach(11,1);go(11,-5);check(safe&&caught===caught0,'Bank via the Crown')
}

tests.visit=()=>{
  window.testSaves=true
  advance(.471)
  saveWalk(true)
  render()
  check(journey.skip&&!room&&!paused&&started,'Practice did not start')
  if(!phase||phase===1&&z>25)check(free(x,z,crouch),'Practice inside a wall')
  if(!phase)check(!townsfolk.some(g=>g.group.visible&&dist(g.x,g.z)<.43),'Starting on top of someone')
  return {place:[x,z],safe,day:journey.day,phase,invited,crouch,line:voiceId}
}

function fittingStand(spec){
 const [names,turn='0',variant='0',step='0']=spec.split(':')
 const scene=new T.Scene()
 const castNames=names.split(',')
 const width=castNames.length*.879
 const size=Math.max(1.045,width/(C.aspect*2))
 const cam=new T.OrthographicCamera(-size*C.aspect,size*C.aspect,size,-size,.03,28)
 scene.background=new T.Color(0x736e66)
 scene.add(new T.HemisphereLight(0xfff4dc,0xebe6dc,1.531))
 const l=new T.DirectionalLight(0xffedd2,3.1)
 l.position.set(-3.21,5.04,3.79)
 scene.add(l)
 cam.position.set(0,.925,4.55)
 for(let [i,key]of castNames.entries()){
   const root=groupAt(scene,(i-(castNames.length-1)/2)*.879,0,0)
   root.rotation.y=+turn
   const opts={h:1.8,tint:0xffffff,privateCast:true}
   if(variant!=='0')opts.attire=streetDress(key,variant.split(',')[i])
   const walk=animateFigure(root,key,opts)
   walk(+step,+step?1:0,0,false,0)
 }
 R.render(scene,cam)
 return castNames
}

function shopScene(action,step=.85,angular=.32){
 if(activity)endActivity()
 enter('store')
 const c=indoor.counter.ribbon
 hush();x=-3.114;z=1.897;pitch=-.288;yaw=.08
 advance(.12);hush()
 if(action==='door'){
   x=-.353;z=2.51;pitch=-.161;yaw=.36;advance(.123)
 }else if(action==='back'){
   x=-2.51;z=-1.017;pitch=-.018;yaw=.18;advance(.111)
 }else if(action==='guest'){
   x=-1.23;z=2.054;pitch=-.28;yaw=.787;advance(.111)
 }else if(action!=='look'){
   beginBench(c)
   if(c.task.study)c.task.study(action,+angular)
   advance(+step)
 }
 render()
 return [R.info.render.calls,R.info.render.triangles,c.task.report?.()]
}


function dryStock(){
 check(room==='store','Not at the drapers')
 const c=indoor.counter.ribbon,p=c.work.position
 go(p.x,p.z+1.336)
 attn(p.x,p.z)
 check(activity===c.task,'Merchant offered measuring board')
 advance(.72);hearAll()
 return c.task
}
function stretchTo(a,mark,drag=false){
 const place=new V(mark,.07,.224).add(a.board.position).project(C)
 check(abs(place.x)<.98&&abs(place.y)<.98,'Pin must be within reach')
 a.hand.set(place.x,place.y)
 advance(.35)
 check(a.hover?.name==='pullTape','No tape at hand')
 if(drag)holding=false
 else activityKey('KeyE')
 advance(.91)
 check(a.report().shown,'Rule visible after pinning')
 hearAll()
}
tests.dryGoods=()=>{
 const start=time
 enterShop('store')
 const t=tale('scales')
 check(lineHistory.get('shopBefore')>start&&!(lineHistory.get('marketAsk')>start),'Offsite fruit seller spoke at counter')
 let a=dryStock()
 touchItem('foldingFan',.82)
 check(a.report().focus==='fan','Open the fan')
 touchItem('foldingFan',.89)
 check(!a.report().focus,'Fold up')
 hearAll()
 touchItem('gilt',.86)
 hearAll()
 touchItem('goods',.86);hearAll()
 check(a.report().section==='stock','Read column header')
 activityKey('Space');advance(.91)
 touchItem('hearing',.91)
 hearAll()
 check(a.report().section==='case'&&t.shopNotice&&lineHistory.get('shopOnly')>start,'Read the hearing notice')
 activityKey('Space');advance(.97)
 touchItem('spindle')
 check(a.report().held,'Take the tape')
 stretchTo(a,a.report().at+.496)
 check(!journey.blueTape,'Short measure')
 touchItem('pin')
 check(a.report().held,'Pin returned to spindle')
 stretchTo(a,a.report().at+1.024)
 check(!journey.blueTape,'Long measure')
 holding=true
 touchItem('spindle')
 stretchTo(a,a.report().at+.915,true)
 check(journey.blueTape&&t.yardTried===3,'Drag tape to a yard')
 stand();go(.1,1.846);lean();hearAll()
 check(activity===indoor.counter.task&&t.count===3&&!t.complete,'Still able to weigh')
 stand();outside()
}
tests.shopEdward=()=>{
 const t=tale('brother')
 check(t.stage===2&&!t.complete,'Find the October paper first')
 const before=time
 enterShop('store')
 const a=dryStock()
 touchItem('gilt',.82);hearAll()
 touchItem('hearing',.82);hearAll()
 check(lineHistory.get('shopNed')>before&&tale('scales').heardEdward,'Distinguish July and October')
 check(t.stage===2&&!t.complete,'Never advance Judith through the Malton notice')
 activityKey('Space');advance(.94)
 stand();go(.12,1.94);outside()
}

tests.inJuly=()=>{inSilence(true);bringNed(false);return netEnd(false,true)}
tests.visitTape=()=>{
 enterShop('store')
 const a=dryStock(),p=a.report()
 const pixel=point=>{
    point.project(C)
    return [(1+point.x)*innerWidth*.5,(1-point.y)*innerHeight*.5]
 }
 const pin=a.parts.find(b=>b.name==='pin')
 return {pin:pixel(pin.node.localToWorld(new V(0,.056,0))),
   aim:pixel(new V(p.at+.9144,.07,.205).add(a.board.position))}
}
tests.tapeDown=()=>{
 check(holding&&activity.report().held,'Spindle did not catch')
 advance(.311)
 check(!journey.blueTape,'Lifted, not yet pinned')
}
tests.tapePull=()=>{
 advance(.416)
 check(holding&&activity.report().held,'Pin slipped')
}
tests.tapeUp=()=>{
 advance(.951)
 check(!holding&&!activity.report().held,'Did not release')
 check(journey.blueTape&&tale('scales').yardBest<.37,'Rule failed at true yard '+tale('scales').yardBest)
 hearAll()
 stand();go(.03,1.944);outside()
}

function handSet(tilt=-.1,side=.06){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-.344,.344,.344/C.aspect,-.344/C.aspect,.03,9)
 scene.background=new T.Color(0x776d5a)
 scene.add(new T.HemisphereLight(0xfff4dc,0xebe6dc,1.336))
 const l=new T.DirectionalLight(0xfffaf1,3.431)
 l.position.set(-.481,2.023,1.56);scene.add(l)
 cam.position.set(0,.013,1.23)
 for(let [j,name] of ['grip','pinch','point','palm'].entries()){
    const u=(j-1.5)*.172
    const p=groupAt(scene,u,0,0),hand=groupAt(p)
    makeFist(hand,name).visible=false
    hand.position.set(.012,0,[0,.028,.027,.045][j])
    let m=+side
    p.rotation.set(-tilt,[1.162,.94,.514,.323][j]+m,0,'XYZ')
 }
 R.render(scene,cam)
 return Array.from(fittedNails,([k,g])=>[k,+(g.boundingSphere?.radius*1000).toFixed(2)])
}


window.tapeArrow=(index)=>{
 const a=activity,board=a.board.position,info=a.report()
 const end=index?new V(info.at+.912,.07,.204).add(board):a.parts.find(i=>i.name==='pin').node.localToWorld(new V(0,.056,0))
 const p=end.project(C).sub(new V(a.hand.x,a.hand.y,0))
 return {x:p.x*C.aspect/1.36,y:p.y/1.36}
}
window.tapePass=t=>advance(t,.021)
tests.tapeCheck=()=>{
 advance(1)
 check(journey.blueTape&&tale('scales').yardBest<.53,'Keyboard pin missed')
}

// The footpath to a street window has to be real. A ray placed right on
// top of piled cordwood or a porch post would not test the player's view.
function windowApproach(b,i){
 const s=b.front, u=b.u+s*b.frontGlass[i],v=b.v+s*b.d*.5
 let chosen,score=Infinity
 for(let k=0;k<14;k++)for(let n=-6;n<=6;n++){
    const a=u+.196*n,z=v+s*(.642+.123*k),d=hypot(u-a,v-z)
    const cost=abs(1.584-d)+.42*abs(u-a)
    if(cost>score||solid(a,z,.33)||!free(a,z)||blocked(a,z,u,v+.21*s))continue
    if(townsfolk.some(g=>hypot(g.x-a,g.z-z)<.61))continue
    const path=plottedWalk(a,z,b.u,b.z+b.front*5.761,4000)
    if(!path)continue
    score=cost;chosen=[a,z,u,v-.14*s,Math.atan2(b.y+1.532-underfoot(a,z)-1.61,d+.14)]
 }
 return chosen
}
window.shopApproach=()=>{
 const out={}
 for(let b of outFront)for(let i of [0,1]){
   out[b.key+(i?'B':'A')]=windowApproach(b,i)||null
 }
 return out
}


function seeShutter(position,seconds){
 const t=tale('brother')
 Object.assign(t,{stage:6,complete:false,safe:9,public:false})
 goingIn=null
 putDownCargo(t)
 let [a,b,u,v,p]=[
    [350.446,44.764,351.812,37.744,-.03],
    [348.701,39.611,349.092,37.41,.093],
    [353.25,42.625,352.933,37.45,.054],
    [354.643,41.028,352.898,37.311,.124]
 ][position]
 travelTo(a,b,Math.atan2(a-u,b-v),p)
 update(.01)
 if(seconds>0){
   putAside(t,false)
   advance(seconds,.041)
 }
 $('tools').style.display='none';hush()
 light();render()
 return [ned.x,ned.z,ned.hidden,netHouse.shopHinge.rotation.y]
}


function studyThumb(kind,clock,side=0){
 if(activity)endActivity()
 const b=places[kind]
 travelTo(b.x+Number(side),b.z+2.06*b.front,b.front>0?0:PI,-.142)
 let a=thumbLatch.open(kind)
 advance(Number(clock),.019)
 hush();$('tools').style.display='none'
 light();render()
 return [kind,a?.t,b.shopHinge.rotation.y]
}


// Walkable positions beside low benches or piles can differ from the
// architectural centreline. Exercise the same contact ray and the taps.
function paneAction(key,i,clock=null){
 const b=places[key],path=windowApproach(b,i)
 check(path,'No footway at '+key+i)
 const [a,z1,u,v,p]=path
 travelTo(a,z1,Math.atan2(a-u,z1-v),p)
 advance(.112)
 const line=atCasement(key,i)
 if(!line?.length)return false
 const aim=b.v+b.front*(b.d*.5+.198)
 attn(u,aim,.194)
 check(activity?.kind==='rap','Tap '+key+i)
 if(clock!==null){
    advance(clock,.024)
    light();render();return
 }
 advance(1.066)
 check(journey.comments[line[0]],'Heard '+key+i+' '+line[0])
 hearAll()
 return line[0]
}
tests.windows=()=>{
 if(room)leave()
 const checked=[]
 const spokenBefore={...journey.comments}
 for(let b of outFront){
    for(let i of [0,1]){
       journey.comments={...spokenBefore}
       const reply=paneAction(b.key,i)
       check(reply,'Missing window '+b.key+i)
       checked.push(reply)
    }
 }
 journey.comments=spokenBefore
 return {count:checked.length}
}
tests.newDoors=()=>{
 if(room)leave()
 for(let b of outFront){
    travelTo(b.x,b.z+b.front*1.292,b.front>0?0:PI)
    attn(b.x,b.z,.161)
    check(activity?.kind==='thumb','Handle at '+b.key)
    advance(.567)
    check(abs(b.shopHinge.rotation.y)>.047,'Unlatched '+b.key)
    activityKey('Space')
    check(!room&&!activity&&b.shopHinge.rotation.y===0,'Closed after interrupting '+b.key)
    attn(b.x,b.z,.161)
    // Stop on the exact tick of the handoff, before the next room update.
    for(let n=0;n<90&&activity?.kind==='thumb';n++)update(.016)
    check(room===b.key&&b.shopHinge.rotation.y===0,'Through the door '+b.key)
    check(hypot(C.position.x-x,C.position.z-z)<.01&&C.position.y>1.4&&C.position.y<1.7,'First view inside '+b.key)
    leave();hush()
    check(hypot(C.position.x-x,C.position.z-z)<.01,'First view outside '+b.key)
 }
 return {count:outFront.length}
}


// Watch the hands and mouth from either side of a street trade.
function workLens(slug){
 const [key,mode,direction='0',engaged]=slug.split(':')
 const g=locals[key],j=outsideWork.get(g),[u,v]=g.anchor
 j.clock=+mode;g.gaze=0;g.yaw=g.angle
 j.weight=1;j.greeting=0;j.held=false;j.until=0
 const [a,b,f,h,k=0,e=.407]=[[.7,3.119,-.158,1.571],[.361,1.64,-.36,1.431],[-1.729,.761,-.21,1.347],[2.086,.717,-.251,1.422],[-1.239,3.71,-.126,1.615],[.24,1.431,-.477,1.46],[.409,4.371,-.18,1.626],[-.502,1.551,-.346,1.361],[.609,1.192,-.54,1.381,-.038,.534],[.202,1.457,-.051,1.669]][+direction]
 if(engaged){
   j.weight=0;j.greeting=1;j.held=true;j.until=time+3
   g.yaw=Math.atan2(a,b)
 }
 return window.viewAt([u+a,v+b,u+k,v+e,f,0,h,1])
}

function tradeStart(who){
 const job=outsideWork.get(locals[who])
 const gx=job.g.x,gz=job.g.z
 const [a,b]=who==='jacob'?[-.419,.762]:who==='isaac'?[-.542,.577]:[0,.738]
 const xx=gx+a,zz=gz+b
 travelTo(xx+.226,zz+1.227,.132,-.21)
 check(free(x,z),'Accessible bench '+who)
 hush();update(.027)
 attn(xx,zz,.049)
 check(activity?.kind===({isaac:'rose',jacob:'curl',cooper:'hoop'})[who],'Hands at '+who)
 return job
}
function filingsLens(data){
 const [who,stage,out]=data.split(':')
 if(activity)endActivity()
 startSim();hush()
 if(room)leave()
 phase=0;journey.day=1
 const j=tradeStart(who)
 advance(+stage,.033)
 if(out){
    if(out==='turn'){use();keys.KeyE=true;advance(.449,.029);keys={}}
    else if(out==='return'){activityKey('Space');advance(.382,.029)}
    else if(out==='more'){use();advance(.985)}
    else{advance(+out,.033)}
 }
 $('overlay').style.display='none';$('tools').style.display='none'
 render()
 return [activity?.kind,j.clock,j.greeting,voiceId,queue]
}


function byDriverCase(){
 const p=driverBox
 travelTo(p.x-1.071,p.z+.52,-1.128,-.19)
 check(free(x,z),'Approach to case')
 hush();update(.023)
 attn(p.x,p.z,.11)
 check(activity?.kind==='tally','Tap on packing case')
}
function knockLens(data){
 const [where,stage,tap]=data.split(':')
 if(activity)endActivity()
 startSim();hush()
 if(room)leave()
 phase=0;journey.day=1
 journey.seen.three=where==='second'?1:0
 journey.seen.hoop=where==='box'?1:0
 if(where==='box')byDriverCase()
 else {tradeStart('cooper');hearAll()}
 advance(+stage,.028)
 if(tap!=null){use();advance(+tap,.024)}
 $('overlay').style.display='none';$('tools').style.display='none'
 render()
 return [activity?.kind,thirdTrade.duet?.age,thirdTrade.blows,activity?.ready,voiceId]
}
function returnTap(delays){
   update(.023);use()
   for(let d of delays){advance(d,.031);use()}
}
function waitForMe(){
   for(let i=0;i<2240&&!activity.ready;i++)update(.033)
   check(activity.ready,'Give me a turn')
}
tests.chips=()=>{
 if(room){leave();hush()}
 const seen=!!journey.seen.southNails,prior=lineHistory.get('saDown')
 for(let who of ['isaac','jacob']){
    const j=tradeStart(who)
    advance(.35)
    activityKey('Space');advance(1.101)
    check(!activity&&!looseEnds.visible&&!journey.seen[who==='isaac'?'rose':'curl'],'Step away without remainder')
    yaw=.171;pitch=.1
    advance(12.4)
    check(j.blows>=4&&j.shown>=4&&j.weight>.976,'Return to work '+who)
    tradeStart(who)
    advance(1.773)
    check(!!action,'Can lift '+who)
    use();advance(.311);check(activity.held>.67,'Fine grip')
    hearAll()
    check(recentlySaid(who==='isaac'?'roseHear':'curlHere'),'Response to looking '+who)
    activityKey('Space');advance(1.117)
    check(!activity&&!looseEnds.visible,'Leave cleanly')
    hearAll()
    check(who!=='isaac'||journey.seen.southNails&&recentlySaid('roseQuiet')&&(seen?lineHistory.get('saDown')===prior:recentlySaid('saDown')),'Witness and memory')
    const key=who==='isaac'?'rose':'curl'
    check(journey.seen[key]===1,'Examined')
    tradeStart(who);advance(1.4);use();advance(.45);activityKey('Space');advance(.99)
    check(!activity&&journey.seen[key]===2,'Handled again')
    hearAll()
    if(who==='isaac')check(!recentlySaid('saDown',3),'Memory does not repeat')
 }
}
tests.hoop=()=>{
 check(!!journey.seen,'Observation persistent')
 const j=tradeStart('cooper')
 hearAll();advance(.818);use();advance(1.74)
 check(!activity.ready&&recentlySaid('beatOnce'),'Premature')
 waitForMe()
 check(j.blows>=6,'Three strokes twice '+j.blows)
 returnTap([.388,.383])
 check(!journey.seen.three&&activity.repeat===2,'No credit for equal times')
 waitForMe()
 returnTap([.391,.888]);advance(.163)
 check(journey.seen.three&&!activity.ready&&activity.round===1,'Three grouped')
 activityKey('Space')
 check(!activity&&!streetFist.visible&&!j.duet,'Step away between rhythms')
 tradeStart('cooper');waitForMe()
 returnTap([.684,.35]);advance(2.546)
 check(!activity.ready&&activity.repeat===1,'Missed one')
 waitForMe()
 returnTap([.622,.236,.284,.513]);advance(.735)
 check(!activity&&journey.seen.hoop&&!j.duet&&!streetFist.visible,'Learned five fast')
 hearAll()
 byDriverCase();advance(.583);returnTap([.61,.62,.63,.64]);advance(.366)
 check(!journey.seen.five&&recentlySaid('beatOther'),'Does not answer a straight five')
 hearAll()
 returnTap([1.221,.53,.481,1.392]);advance(.841)
 check(!activity&&journey.seen.five&&queue.includes('beatCart3'),'Knows it, played slowly')
 hearAll();byDriverCase();advance(.434);returnTap([.811,.319,.33,.89]);advance(.89)
 check(!activity&&recentlySaid('beatGood'),'Still knows')
}


// Material isolation in the live street for measuring scan seams.
function surfaceView(description){
 const [key,variant='play',x0,z0]=description.split(':')
 const g=locals[key],u=g.x,v=g.z,info=[]
 let swaps=[]
 g.group.traverse(o=>{
    if(!o.isMesh||o.material.transparent||!o.geometry?.attributes.cuffWeight)return
    const mat=o.material
    info.push([mat.type,mat.map?.image?.width,mat.normalMap?.image?.width,mat.side,mat.vertexColors,mat.color.getHexString(),mat.roughness])
    swaps.push(()=>{o.material=mat})
    if(variant==='color')o.material=new T.MeshBasicMaterial({map:mat.map,color:mat.color,vertexColors:mat.vertexColors})
    if(variant==='face')o.material=new T.MeshNormalMaterial()
    if(variant==='lit')o.material=mat.clone()
    if(variant==='flat')o.material=new T.MeshStandardMaterial({color:0xf1eee8,side:mat.side})
    if(variant==='dots')o.material=new T.MeshBasicMaterial({map:mat.map,color:0xffffff})
    if(variant==='plain'||variant==='skin'){
       const plain=o.material=mat.clone()
       if(variant==='skin'){plain.normalMap=null;plain.roughnessMap=null;plain.aoMap=null}
       else{plain.map=painted(g=>{g.fillStyle='#ede7d3';g.fillRect(0,0,4,4)},4,4)}
       plain.onBeforeCompile=mat.onBeforeCompile
       plain.customProgramCacheKey=()=>variant+mat.customProgramCacheKey()
    }
 })
 window.viewAt([u+(+x0||.245),v+(+z0||.715),u,v,-.06,0,g.h*.679,1])
 for(const reset of swaps)reset()
 return info
}
window.doorTrials=()=>{
 const wrong=[]
 for(let {g,stations} of doorRounds){
   let a=g.x,b=g.z
   for(let [u,v]of stations.slice(1).concat([stations[0]])){
     const n=Math.ceil(Math.max(1,hypot(u-a,v-b)*33))
     for(let i=0;i<=n;i++){
         let m=a+(u-a)*i/n,r=b+(v-b)*i/n
         if(!free(m,r)){wrong.push([g.key,m,r]);break}
     }
     a=u;b=v
   }
 }
 return wrong
}

function frontStudy(data){
 const [id,stage,range,pan,low]=data.split(':')
 startSim();hush()
 const g=locals[id],f=g.daily
 const s=+stage||0,n=+range||1.51,h=+low||g.h*.827
 const y=g.yaw
 phase=0;journey.day=1
 x=g.x-25;z=g.z+39
 time+=.21
 for(let j=0;j<s*36;j++){
    time+=1/36
    faceVisitor(g,1/36,42,goAboutDay(g,1/36,42))
 }
 const a=g.yaw+(+pan||0)
 const [u,v]=[g.x+n*sin(a),g.z+n*cos(a)]
 x=u;z=v;yaw=a;pitch=-.26
 for(let i=0;i<37;i++){
    time+=.027
    faceVisitor(g,.027,n,goAboutDay(g,.027,n))
 }
 window.viewAt([u,v,g.x,g.z,Math.atan2(g.h*.615-h,n),0,h,1])
 return [id,g.x,g.z,g.yaw,g.daily.stop]
}

function tryInStreet(id,walk=false){
 const g=locals[id]
 if(walk){
    for(let tries=0;tries<6&&dist(g.x,g.z)>1.962;tries++)approach(g.x,g.z,1.53)
 }
 else{
    let q=g.key==='kitty'?.136:Math.sign(g.anchor[1]-100)*(PI*.49)
    const s={hugh:PI,elias:0,maggie:.31,daniel:0}
    q=s[id]??q
    travelTo(g.x+sin(q)*1.696,g.z+cos(q)*1.696,q,-.25)
 }
 check(free(x,z),'Free at '+id)
 advance(1.15,.063)
 const p=g.daily.goods.getWorldPosition(new V());if(id==='elias')p.copy(localPoint(g.daily.goods,0,1.153,.383))
 attn(p.x,p.z)
 check(activity?.kind===id+'Hand','Hand-to-hand at '+id+' '+activity?.kind)
 advance(.753,.033)
 return activity
}
function directFinger(a,k){
 const p=a.spots().find(w=>w[0]===k)[1]
 fingerOn(a,p)
 a.onAim()
 check(a.hover===k&&action,'Contact '+a.kind+' item '+k+' at '+a.hand.toArray())
}
function liftKnot(a,k,amt=.631){
 directFinger(a,k)
 keys.KeyE=true
 use();advance(.154,.025)
 keys.KeyW=true
 advance(amt,.016)
 keys={}
}
function tryingLens(data){
 if(activity)endActivity()
 startSim();hush()
 if(room)leave()
 phase=0;journey.day=1
 const [who,k,n]=data.split(':')
 if(who==='elias')locals.elias.daily.given=0
 const a=tryInStreet(who)
 const centre=a.spots().map(([k,p])=>[k,...p.clone().project(C).toArray().slice(0,2)])
 if(k==='pull'||k==='loop')liftKnot(a,k==='pull'?1:0,+n)
 else if(k){directFinger(a,+k);keys.KeyE=true;use();if(['hugh','maggie'].includes(who))keys.KeyD=true;advance(+n,.027);keys={}}
 $('overlay').style.display='none';$('tools').style.display='none'
 render()
 return [activity?.kind,centre,voiceId,queue]
}
tests.tryLoop=()=>{
 const a=tryInStreet('kitty',true)
 liftKnot(a,0,.422)
 advance(.42)
 check(a.wrong&&!journey.seen.bight,'Mistake should not win it')
 hearAll()
 liftKnot(a,1,.955)
 advance(2.03)
 check(!activity&&journey.seen.bight===1,'Short end came away')
 hearAll()
}

tests.threeDoors=()=>{
 let a=tryInStreet('maggie',true)
 directFinger(a,-1)
 keys.KeyE=true;use();keys.KeyD=true
 advance(.737,.022);keys={};advance(.294)
 check(journey.seen.delta&&journey.seen.printFound,'Both details of the pot')
 activityKey('Space');advance(.927);hearAll()
 check(!activity,'Put the pot back')
 for(const k of [1,0]){
    a=tryInStreet('elias',true)
    directFinger(a,k)
    use();advance(3.52,.043)
    check(!activity&&journey.seen.pippins===2-k,'Choice of apple')
    check(!locals.elias.daily.samples[k].visible,'Taken from his hand')
    hearAll()
 }
 a=tryInStreet('hugh',true)
 directFinger(a,0)
 keys.KeyE=true;use();advance(.917,.031)
 for(let k of ['KeyA','KeyD','KeyA','KeyD']){
    keys[k]=true;advance(.347,.034);keys[k]=false
 }
 keys={};advance(2.13)
 check(!activity&&journey.seen.scoop,'Grain rub')
 hearAll()
}
tests.frontKnot=()=>{tryInStreet('kitty')}
window.knotSpots=()=>activity.spots().map(([id,pt])=>{
 const q=pt.project(C)
 return [innerWidth*(.5+.5*q.x),innerHeight*(.5-.5*q.y)]
})
window.knotTick=duration=>{
 advance(duration,.034)
 return [!!journey.seen.bight,!!activity?.grip,!!activity?.wrong,activity?.kind]
}

window.hideSample=()=>{
 const o=saddleHorse.children[0]
 positionMare(mount,0)
 ridingHorse.updateWorldMatrix(true,true)
 let table=[]
 for(let k=0;k<=8;k++){
   const v=-1.02+.114*k
   const row=[+v.toFixed(2)]
   for(let j=0;j<10;j++){
     let y=.84+j*.092
     const ray=new T.Raycaster(localPoint(ridingHorse,1,y,v),new V(-1,0,0).applyQuaternion(ridingHorse.quaternion))
     let hit=ray.intersectObject(o,true)[0]
     row.push(hit?Math.round((1-hit.distance)*100):'-')
   }
   table.push(row)
 }
 return [table,figures.mare.size,o.scale.toArray(),o.children[0].position.toArray()]
}

function tryShoulder(side){
 const p=localPoint(ridingHorse,side*.243,1.113,-.503),n=localPoint(ridingHorse,side*1.61,1.133,-.52)
 travelTo(n.x,n.z,Math.atan2(n.x-p.x,n.z-p.z),-.217)
 advance(.11)
 attn(p.x,p.z)
 check(activity?.kind==='curry','Unable to choose brush')
 advance(.717,.034)
 return activity
}
function currySweep(a,f,count){
 const points=[[.171,.356],[-.071,-.352],[-.123,.318],[-.211,-.453],[.026,.416],[.018,-.443],[.055,.383],[.086,-.487],[.221,.37],[-.094,-.35]]
 for(let i=0;i<count;i++){
    keys.KeyE=!!(i%2)
    const [u,v]=points[i]
    let h=a.hand
    const start=h.clone(),side=f
    for(let k=1;k<=15;k++){
       h.set(start.x+(side*u/C.aspect-start.x)*k/15,start.y+(v-start.y)*k/15)
       update(.021)
    }
 }
}
function brushStudy(data){
 if(activity)endActivity()
 startSim();hush()
 if(room)leave()
 phase=0;journey.day=1
 const [side,k,n]=data.split(':')
 const d=+side
 befriended=horse=true
 journey.seen.brush=1;journey.seen.groomL=journey.seen.groomR=null
 travelTo(10.25,78.97);saddleReady();exerciseMare(.02)
 if(d===0){
    const g=locals.daniel
    journey.seen.brush=0
    travelTo(g.x+.12,g.z+1.76,.031,-.27)
    advance(1.41)
    const p=localPoint(g.daily.goods)
    attn(p.x,p.z)
    check(activity?.kind==='groom','Take the brush')
    advance(+k||.01,.032)
 }else{
    const a=tryShoulder(d)
    if(k==='down'){keys.KeyE=true;advance(+n,.021)}
    else if(k==='out'){endActivity();advance(.17)}
    else if(+k)currySweep(a,d,+k)
    if(n==='step')endActivity()
 }
 $('overlay').style.display='none';$('tools').style.display='none'
 render()
 return [activity?.kind,journey.seen.groomL,journey.seen.groomR,voiceId,queue]
}

tests.dandy=()=>{
 borrowMare();hearAll();advance(.487)
 const g=locals.daniel
 for(let n=0;n<6&&dist(g.x,g.z)>2.07;n++)approach(g.x,g.z,1.583)
 advance(1.487,.024)
 const p=localPoint(g.daily.goods)
 attn(p.x,p.z)
 check(activity?.kind==='groom','Get the brush from Daniel')
 advance(1.956)
 check(!activity&&journey.seen.brush,'Keep the brush')
 hearAll()
 for(let side of [1,-1]){
    const p=localPoint(ridingHorse,side*1.585,1.116,-.51),aim=localPoint(ridingHorse,side*.24,1.113,-.503)
    approach(p.x,p.z,.187)
    attn(aim.x,aim.z)
    check(activity?.kind==='curry','Groom the near shoulder')
    advance(.724)
    currySweep(activity,side,10);keys={}
    check(curryWorks.did(side),'Brushed side '+side+' '+JSON.stringify(activity?.progress?.()))
    activityKey('Space');advance(.807);hearAll()
 }
 attn(mount.u,mount.v)
 check(inSaddle(),'Mount again after grooming')
 advance(.882)
 keys.KeyW=true;advance(1.43);keys={}
 check(hypot(mount.u-10.25,mount.v-77.47)>1.59,'Get moving again')
 activityKey('Space');advance(1.011)
 check(!inSaddle()&&journey.seen.brushed,'Dismount')
}

window.curRouteTests=()=>curWays.map((way,i)=>way.map(([x,z],k)=>{
 const [a,b]=way[(k+1)%way.length]
 return [x,z,free(x,z),quietRun(x,z,a,b)]
}))
function curSetup(i,known=false,d=2.23){
 if(activity)endActivity()
 startSim();hush()
 if(room)leave()
 journey.day=0;phase=0;night=0
 const q=yardDogs[i],g=q.g
 homeCur(q)
 journey.seen[g.key+'ear']=known?1:0
 travelTo(g.x-d,g.z,-HALF,-.4)
 light();advance(.36,.038)
 return q
}
function meetCur(text){
 const [n,amt,kind,look]=text.split(':')
 const i=+n,q=curSetup(i,kind==='fetch'),g=q.g
 if(kind==='sit'){
   crouch=true;pitch=-.177;advance(+amt,.033)
 }else{
   attn(g.x,g.z)
   check(activity?.kind===(kind==='fetch'?'fetch':'pat'),'Interact with dog')
   if(kind==='ear')keys.KeyE=true
   if(kind==='fetch'&&look){
      advance(2.839,.037)
      check(activity.part==='aim','facing the grass')
      yaw+=.375
      keys.KeyE=true;advance(.625,.029);keys={}
   }
   advance(+amt,.033)
 }
 if(look==='profile'){
   C.position.set(x+.439,g.group.position.y+.647,z+1.15)
   C.lookAt(x+.553,g.group.position.y+.549,z)
 }
 render()
 return [q.i,activity?.part||activity?.kind,+g.x.toFixed(3),+g.z.toFixed(3),activity?.reached]
}

window.curFind=(i,lo,hi,low,high)=>{
 const bad=[]
 for(let x=lo;x<=hi;x+=.5){
   for(let z=low;z<=high;z+=.5){
      if(!free(x,z))bad.push([x,z])
   }
 }
 return bad
}

tests.hounds=()=>{
 for(const route of window.curRouteTests())for(const [u,v,stand,line]of route)check(stand&&line,'Dog path by '+[u,v])
 for(let i of [4,0,2,3,1]){
    const q=curSetup(i),g=q.g
    if(i===4){
       attn(g.x,g.z)
       advance(.295,.03)
       keys.KeyA=true;advance(.073);keys={}
       check(!curTrust(q)&&q.startled>time,'Moved too soon')
       advance(2.57,.028)
       if(dist(g.x,g.z)>2.38){
          travelTo(g.x-2.03,g.z,-HALF,-.392)
          advance(.121)
       }
    }
    attn(g.x,g.z)
    check(activity?.kind==='pat','Offer a hand '+g.key)
    advance(3.018,.043)
    check(curTrust(q)===1&&curPalm.visible&&q.pose.toArray().every(Number.isFinite),'Dog smells hand')
    keys.KeyE=true;advance(1.9,.034);keys={}
    check(activity?.scrub>1.73,'Second ear '+g.key)
    advance(3.8,.05)
    check(!activity&&q.companion>time&&!curPalm.visible,'Dog nearby '+g.key)
    if(i===3){
       journey.day=1;advance(.1)
       check(q.today===1&&curTrust(q)===1,'Remembers a day later')
    }
 }
 const q=yardDogs[1],g=q.g
 attn(g.x,g.z)
 advance(3.48,.036)
 check(activity?.kind==='fetch'&&activity.part==='aim','Taking the wood')
}
window.chipWatch=(n=0)=>{
   if(n>0)advance(n,.033)
   const a=activity,q=yardDogs[1]
   return {part:a?.part,power:a?.power,go:a?.turns,feints:a?.foiled,home:chipGame.rail.parent===q.g.group,
      known:curTrust(q),tally:journey.seen.fetch,hand:!!a?.raised,at:dist(q.g.x,q.g.z)}
}
tests.chipLoop=()=>{
 const q=yardDogs[1],g=q.g
 let throws=0
 for(let turns of [.251,-.95,-.77,1.31,.883,-.137]){
    const a=activity
    check(a.part==='aim','Throw again')
    yaw=a.bearing+turns
    keys.KeyE=true;advance(.681,.03);keys={}
    advance(.491,.033)
    if(a.part==='feint'){advance(.88);continue}
    check(a.part==='run','Run')
    throws++
    const p=a.range
    for(let t=0;t<12&&a.part!=='wait';t+=.037){
       update(.037)
       check(free(g.x,g.z)&&Number.isFinite(g.yaw),'Return crosses obstacle '+[g.x,g.z])
    }
    check(a.part==='wait'&&a.down&&p>2.6&&dist(g.x,g.z)<1.311&&chipGame.rail.parent===g.group,'Got it '+[a.part,a.range,a.down,dist(g.x,g.z)])
    update(.034);check(action&&dist(C.position.x,C.position.z)<.092,'Reach wood on return '+turns)
    activityKey('KeyE');advance(2.361)
 }
 check(throws>=5,'Enough room to run')
 const tally=activity.turns
 activityKey('Space')
 check(chipGame.rail.parent===g.group&&journey.seen.fetch===tally&&!activity,'End game')
}

window.streetFittings=()=>Object.fromEntries(Object.keys(places).map(id=>{
 const b=places[id]
 return [id,{u:b.u,z:b.z,s:b.front,y:b.y,
  feet:walls.filter(w=>abs(w.x-b.u)<b.w*.5+1.1&&abs(w.z-b.z)<3.38&&w.h<=1.36).map(w=>[w.x,w.z,w.w,w.d,w.h,height(w.x,w.z),underfoot(w.x,w.z)].map(k=>+k.toFixed(4)))}]
}))
window.patchAt=(u,v,du,dv,r=.4)=>Array.from({length:Math.ceil(dv/r)},(_,j)=>Array.from({length:Math.ceil(du/r)},(_,i)=>{
  const x=u+i*r,z=v+j*r
  let t=free(x,z)
  if(!t)return '#'
  const density=grassStrength(x,z)
  return density>.7?'.':density>.3?',':'_'
}).join(''))

function lawnRun(horse=false){
 if(activity)endActivity()
 startSim();hush()
 if(room)leave()
 phase=0;night=0;journey.day=1
 travelTo(297.063,109.484,-.105,-.638)
 light()
 const d=greenWash.init()
 advance(.579,.039)
 const mover=horse?mount:tread.boston
 tread.erase(mover)
 if(horse){
    for(let i=0;i<91;i++)tread.steps(mount,297.19,109.34-i*.036,'horse',1.4)
 }else{
    keys.KeyW=true;advance(1.552,.038);keys={}
 }
 check(d.boots.length>0,'Print on linen')
 const [i,u,v]=d.boots[0]
 const target=greenWash.surface(i,u,v)
 travelTo(target.x+.411,target.z+1.56,Math.atan2(.411,1.56),-.793)
 advance(.286)
 return {target,d}
}
function linenStudy(spec){
 let [name,t='0']=spec.split(':')
 const {target,d}=lawnRun(name==='hoof')
 if(name==='clean'){
   attn(target.x,target.z)
   check(activity?.kind==='green','Clean linen')
   advance(.677)
   if(+t){
     keys.KeyE=true
     const p=activity.hand
     for(let i=0;i<+t;i++){
        p.set(.063*cos(i*.588),.117*sin(i*.588));update(.033)
     }
     keys={}
   }
 }
 render()
 return [d.boots.length,d.boots[0]?.[5],activity?.kind]
}

function laundryFrame(side){
 if(activity)endActivity()
 startSim()
 if(room)leave()
 night=phase=0;hush();light()
 const b=linenBins[0],r=racks[0]
 const [s,amount,gear]=side.split(':')
 journey.day=1
 r.down=!!+gear;r.amount=+gear;r.cover.open=!r.down
 const t=tale('wash')
 t.stage=1;t.counted=0;suspicion=0;t.second=t.first=true
 factor.x=358;factor.z=90
 b.open=0
 travelTo(b.u+1.406*(+s),b.v+.747,Math.atan2(1.406*(+s),.747),-.286)
 crouch=true
 advance(.662,.044)
 if(+amount>0){
    attn(b.u,b.v)
    keys.KeyE=true;advance(+amount,.031);keys={}
 }
 render()
 return [b.open,C.position.y,b.y,t.counted]
}

tests.greenBleach=()=>{
   const {target,d}=lawnRun()
   check(d.boots.every(b=>!b[4])&&d.boots.length>=2&&d.boot,'Boot prints')
   const before=d.boots.length,t=tale('wash'),stage=t.stage
   attn(target.x,target.z)
   check(activity?.kind==='green','Follow dirty print')
   advance(.702)
   const a=activity
   keys.KeyE=true
   for(let i=0;i<64&&activity===a;i++){
      a.hand.set(.054*cos(.693*i),.097*sin(.693*i));update(.028)
   }
   keys={}
   if(activity)activityKey('Space')
   advance(.983)
   check(!activity&&d.helps>=1&&d.boots.length<before&&stage===t.stage,'Clean independently')
   check(soundRecord(packWalk()),'Save lawn prints')
   journey.day=2;advance(.103)
   check(!greenWash.init().boots.length,'Clean tomorrow')
   const h=lawnRun(true)
   check(h.d.boots.length>1&&h.d.boots.every(b=>b[4]===1)&&h.d.hoof,'Mark of the mare')
}

function tryPorch(s){
 const [sec,over]=s.split(':').map(Number)
 if(activity)endActivity()
 startSim();hush()
 if(room)leave()
 phase=night=0;journey.day=1;light()
 const g=locals.hyde
 travelTo(308.657,108.249,.106,-.101)
 update(.041)
 if(!washPorch.test()[0])attn(309.26,106.564)
 advance(sec,.051)
 if(over){
    C.position.set(304.46,8.145,108.122)
    C.lookAt(308.22,6.52,105.459)
 }
 render()
 return [g.x,g.z,g.daily.errand?.stops,washPorch.test(),journey.comments.lawnPeek]
}

tests.porchLine=()=>{
 if(activity)endActivity()
 startSim();hush()
 if(room)leave()
 phase=night=0;journey.day=1;light()
 const g=locals.hyde
 travelTo(308.657,108.249,.106,-.101)
 advance(.109)
 attn(309.26,106.564)
 check(washPorch.test()[0],'Pull the red end')
 advance(1.129)
 travelTo(310.773,107.907,1.15,-.11)
 advance(4.98,.061)
 check(!washPorch.blind()&&!journey.comments.lawnPeek&&washPorch.test()[4],'Can see around cloth')
 travelTo(308.47,108.383,.013,-.05)
 advance(2.26,.048)
 check(washPorch.blind()&&journey.comments.lawnPeek,'Cloth screens the figure')
 attn(309.26,106.564)
 advance(1)
 check(!washPorch.blind()&&!washPorch.test()[0],'See the figure again')
 advance(19.38)
 check(!g.daily.errand&&g.x<306.2,'Back to work')
}

function useYard(name){
  if(activity)endActivity()
  startSim();hush()
  if(room)leave()
  phase=night=0;journey.day=1;light()
  const [px,pz,u,v]={
    palm:[-136.333,30.267,-136.364,28.773],
    patch:[235.583,78.443,235.36,79.938],
    cut:[234.87,78.498,234.661,79.898],
    flowers:[116.624,79.297,116.754,80.716],
    bowl:[116.023,79.194,115.879,80.716],
  }[name]
  travelTo(px,pz,Math.atan2(px-u,pz-v),-.51)
  update(.035)
  attn(u,v,.267)
  advance(.612,.032)
  return activity
}
function aimBenchSpot(a,k){
  const p=a.spots().find(([key])=>key===k)?.[1].project(C)
  check(p&&abs(p.x)<1&&abs(p.y)<1,'Item in view '+k+' '+JSON.stringify(p))
  a.hand.copy(p)
  update(.014)
  check(a.hover===k,'Missed '+k+' found '+a.hover)
  use();keys={}
}
function yardStudy(cfg){
 const [name,sec,part]=cfg.split(':')
 const a=useYard(name)
 if(name==='palm'&&sec){
    aimBenchSpot(a,'flap')
    advance(+sec,.027)
    if(part){aimBenchSpot(a,'palm');advance(+part,.031)}
    const last=cfg.split(':')[3]
    if(last){aimBenchSpot(a,'pin');advance(+last,.032)}
 }
 else if(a?.locked&&sec)advance(+sec,.027)
 else if(a?.spots&&sec){
    const spots=a.spots()
    aimBenchSpot(a,part||spots[0][0])
    advance(+sec,.027)
 }
 render()
 return [a?.kind,a?.spots?.().map(([k,p])=>[k,...p.project(C).toArray().slice(0,2).map(x=>x.toFixed(3))]),journey.comments.leafLine]
}

tests.blooms=()=>{
  const a=useYard('flowers')
  check(a?.kind==='florets'&&journey.comments.leafLine,'Take Mrs. Van Dyke’s flowers')
  const {carry}=pickingBlooms,old=carry.map(o=>o.position.clone())
  for(let i=0;i<3;i++){
    const [k]=a.spots()[0]
    aimBenchSpot(a,k)
    advance(.877,.041)
    check(journey.comments.leafSmell&&leftPull.visible&&carry[k].position.distanceTo(old[k])>.134,'Lift the flower')
    advance(1.938,.041)
    check(!leftPull.visible&&a.spots().length===2-i,'Drop the flower in the mortar')
  }
  advance(.61)
  check(!activity&&carry.every((o,k)=>o.position.equals(old[k])),'Return to the street')
  const b=useYard('bowl')
  check(!b&&journey.comments.leafBlue,'Try Mrs. Van Dyke’s bowls')
}

tests.thimble=()=>{
 for(let key of ['patch','cut']){
    const a=useYard(key)
    check(a?.kind==='sleeve'&&a.first===key,'Choose the '+key)
    advance(1.373,.03)
    if(key==='patch')check(onTheBias.show()>.97&&journey.comments.sleeveOne,'Examine the sleeve')
    else check(journey.comments.sleeveSnip&&onTheBias.halves[1].rotation.y>.133,'Shears over paper')
    advance(2.514,.043)
    check(!a.locked&&!rightPull.visible,'Put it down')
    aimBenchSpot(a,key)
    advance(1.08)
    check(a.locked&&rightPull.visible,'Lift it again')
    activityKey('Space')
    advance(.62)
    check(!activity&&!looseEnds.visible&&onTheBias.show()===0,'Leave mid action')
 }
}

tests.tryPalm=()=>{
 const a=useYard('palm'),{self,palm,pin,open}=sailmakersBench
 const rest=palm.position.clone(),start=pin.position.clone()
 check(a?.kind==='sailPalm'&&journey.comments.ropeTuck&&!open(),'Kitty’s old canvas')
 aimBenchSpot(a,'flap')
 advance(2)
 check(!self.visible&&open()===1,'Lift the canvas')
 for(let i=0;i<2;i++){
   aimBenchSpot(a,'palm');advance(2.21)
   check(!a.locked&&self.visible&&self.position.equals(palm.position),'Slip on the leather')
   check(journey.comments.ropePalm&&journey.comments.ropeDisk,'Show the thimble')
   aimBenchSpot(a,'pin');advance(1.998)
   check(a.locked&&a.rang&&pin.position.distanceTo(start)>.13,'Eye on the plate')
   advance(2.71)
   check(!a.locked&&pin.position.equals(start),'Set down the needle')
   aimBenchSpot(a,'palm');advance(2.21)
   check(!self.visible&&palm.position.equals(rest),'Take off the palm')
 }
 aimBenchSpot(a,'palm');advance(1.384)
 activityKey('Space');advance(.612)
 check(!activity&&!self.visible&&open()===0&&palm.position.equals(rest),'Leave mid demonstration')
}

function showerAt(set){
 const [age,ax,az,bx,bz,pit=-.084,day=0,eye=1.614]=set.split(':').map(Number)
 if(activity)endActivity()
 startSim();hush()
 if(room)leave()
 phase=night=0;journey.day=day
 journey.showers={day,begin:journey.session-age}
 travelTo(ax,az,Math.atan2(ax-bx,az-bz),pit)
 update(.03);light()
 C.position.y+=eye-1.59
 render()
 return [squall.value.toArray(),passingShower.roofs.under(ax,az),passingShower.roofs.eaves.length]
}

function anglePan(age=68){
 if(activity)endActivity()
 startSim();hush();if(room)leave()
 const r=riving
 phase=night=0;journey.day=1;journey.session=443;journey.showers={day:1,begin:443-age}
 Object.assign(journey.comments,{weatherTest:2,joel:true,shave:{day:0,at:19},hatty:true,named:true})
 travelTo(r.room.position.x+1.68,r.house.v-.31,HALF,-.341)
 advance(.061)
 light()
 return localPoint(patchWeather.piece,0,.038,.053)
}
function panShot(params){
 const [sec,pull]=params.split(':').map(Number)
 const p=anglePan()
 if(sec===-1){
    travelTo(riving.room.position.x+3.66,riving.house.v+.36,HALF,-.021)
    update(.022)
 }else if(sec>0){
    attn(p.x,p.z,.115)
    check(activity?.kind==='tinPan','Reach the pan')
    advance(sec,.032)
    if(pull){
       keys.KeyE=true
       aimBenchSpot(activity,'tin')
       keys.KeyE=true;activity.hand.y=-.966
       advance(pull,.023)
    }
 }
 render()
 return [p.toArray(),patchWeather.amount(),journey.comments.tinWet,activity?.kind]
}

function wetStreet(u,v,x2,z2,age=56,pit=-.181,day=0){
 if(activity)endActivity()
 startSim();hush();if(room)leave()
 phase=night=0;journey.day=day;journey.session=Math.max(journey.session,123)
 journey.showers={day,begin:journey.session-age}
 travelTo(u,v,Math.atan2(u-x2,v-z2),pit)
 update(.031);light()
}
function takeStalks(p){
 const [at=0,hang=0,d=1]=p.split(':').map(Number)
 delete journey.seen.sprigs
 wetStreet(124.007,77.738,124.14,79.619,64,-.31)
 const {branch,total}=pickingBlooms
 if(at>0){
    attn(124.4,79.49,.228)
    const a=activity
    check(a?.kind==='gather','Take the flower stick')
    advance(.82)
    if(at>.012){aimBenchSpot(a,'lift');advance(at,.032)}
    if(hang>0){
       aimBenchSpot(a,d);advance(hang,.026)
    }
 }
 render()
 return [activity?.kind,total(),branch.position.toArray()]
}
tests.stalks=()=>{
 const r=pickingBlooms
 takeStalks('1.67')
 activityKey('Space');advance(.691)
 check(!activity&&!r.total()&&r.branch.position.length()<.0001,'Put flowers back')
 takeStalks('2.14:1.711:0')
 advance(1.1);hearAll()
 check(!activity&&r.total()&&r.branch.position.distanceTo(r.high)<.0001&&!r.wantsHelp(),'Dry in the back')
 check(journey.comments.sagDone&&soundRecord(packWalk()),'Thanked for the flowers')
 journey.day++;advance(.21)
 check(!r.total()&&r.branch.position.length()<.0001,'Next morning')
}
tests.catchRain=()=>{
 const p=anglePan(53)
 const c=journey.comments,r=riving
 check(r.fixed.visible&&c.riveTested&&patchWeather.piece.visible,'Mended roof')
 attn(r.room.position.x+.055,r.house.v,.094)
 hearAll()
 check(c.tinEar&&!c.tinTouch,'Feel the bottom')
 attn(p.x,p.z,.135)
 advance(2.43)
 const a=activity
 check(a?.kind==='tinPan'&&!a.locked&&c.tinTouch&&!patchWeather.amount(),'Tap dry tin')
 aimBenchSpot(a,'tin')
 keys.KeyE=keys.KeyS=true;advance(1.436,.03);keys={};advance(.871)
 check(c.tinWet&&patchWeather.amount()>.16,'Rain from the eave')
 activityKey('Space');advance(.633);hearAll()
 check(!activity&&patchWeather.amount()>.16&&!patchWeather.hand.visible,'Return full tin')
 attn(r.room.position.x+.055,r.house.v,.11)
 hearAll()
 check(c.tinSmile&&soundRecord(packWalk()),'Something to make a pie in')
}
tests.rainWalk=()=>{
 startSim();hush();if(room)leave();phase=night=0
 travelTo(-6,83);journey.opening=1;journey.day=0;delete journey.showers
 advance(.132)
 const b=squall.value,r=passingShower.roofs
 check(journey.showers&&b.length()<1,'Blue overhead')
 advance(27)
 check(b.x>.09&&!b.y&&!b.z,'Cloud before rain')
 advance(38)
 check(b.x>.98&&b.y>.78&&b.z>.748,'Rain over the town')
 check(r.under(183,121.81)&&!r.under(183,119.721)&&r.under(172,45.9),'Awning')
 check(covered.every(p=>r.under(...p.slice(0,2)))&&villageWells.every(p=>r.under(...p.slice(0,2))),'Market and wells')
 check(!r.under(farmX,farmZ),'Through the empty rafters')
 r.around(180,120)
 check(r.samples.every(Number.isFinite),'Shield the street')
 check(soundRecord(packWalk()),'Save wet street')
 advance(43)
 check(!b.y&&b.x<.26&&b.z>.918,'Puddles')
 advance(202)
 check(!b.x&&!b.y&&!b.z,'Clear')
}


function measureHyde(set){
 const [spin,weight,fall,d=1.842]=set.split(':').map(Number)
 startSim();hush();if(room)leave()
 const g=locals.hyde
 const a=g.anchor[0],b=g.anchor[1]
 phase=0
 travelTo(a+d*sin(spin),b+d*cos(spin),spin,-.297-.208*fall)
 update(.04)
 g.group.position.set(a,underfoot(a,b)-.016,b)
 g.group.rotation.y=0
 g.gear.fold.value=fall
 const at=new V(.252-.041*fall,.947-.829*fall,.364+.011*fall)
 for(let i=0;i<2;i++)g.gear.grip(i,new V(at.x*(i?-1:1),at.y,at.z),weight,.71,-.587,.15)
 light();render()
 return [spin,weight,fall,g.gear.hands[0].elbow.toArray()]
}

function awaitLaundry(){
 const g=locals.hyde
 if(activity)endActivity()
 g.x=g.anchor[0];g.z=g.anchor[1];g.angle=g.yaw=.32;g.gaze=0
 g.daily.clock=6;g.daily.stop=g.daily.next=0;g.daily.errand=null
 delete journey.lawn
 wetStreet(300.184,110.51,299.586,107.7,28,-.39)
 advance(.094)
 return carryingWash.job()
}
function laundryReport(){
 const w=carryingWash.job()
 return [w?.scene,w?.i,w?.life,w?.assist,journey.lawn?.away,locals.hyde.x,locals.hyde.z,w?.route]
}
function reachWash(w){
 check(w,'Martha on the lawn')
 const {i,end,fx,fz}=w
 travelTo(end.x+fx*.952,end.z+fz*.952,Math.atan2(fx,fz),-.734)
 advance(.048)
 const target=greenWash.surface(i,.5,.873)
 attn(target.x,target.z,.204)
 check(activity?.kind==='twoEnds','Take the far hem '+JSON.stringify(laundryReport()))
}
function foldAway(params){
 const [t=1,own=0,angle=.291,d=4.21,look=0]=params.split(':').map(Number)
 const w=awaitLaundry()
 if(own){
    reachWash(w)
    for(let i=0;i<150&&w.life<.948;i++)advance(.042)
    if(own===1)keys.KeyE=true
 }else{
    const f=look===1?[300,105.49]:[299.041,107.251]
    travelTo(f[0]+sin(angle)*d,f[1]+cos(angle)*d,angle,-Math.atan(.956/d))
 }
 advance(t,.036);render()
 return laundryReport()
}
tests.underCover=()=>{
 const w=awaitLaundry()
 check(w?.i===2,'Start with the square nearest the bench')
 reachWash(w)
 advance(3.513)
 check(activity?.kind==='twoEnds'&&carryingWash.job()===w&&w.life<1.159,'Wait for Boston')
 activityKey('Space');advance(.71)
 check(!w.aid&&!activity&&!w.got,'Leave the near end')
 advance(34)
 check(journey.lawn.away===7&&!journey.lawn.together&&!carryingWash.job(),'Sheets on the bench '+JSON.stringify(laundryReport()))
 check(soundRecord(packWalk()),'Save a clean wash')
}
tests.helpWash=()=>{
 const w=awaitLaundry()
 reachWash(w);keys.KeyE=true
 advance(3.541,.034);keys={}
 for(let i=0;i<238&&carryingWash.job()===w;i++)advance(.047)
 check(!activity&&w.got&&journey.lawn.together===4,'Together '+JSON.stringify(laundryReport()))
 for(let j=0;j<140&&!carryingWash.job();j++)advance(.04)
 const w2=carryingWash.job()
 check(w2&&w2.i===0,'A second turn '+JSON.stringify(laundryReport()))
 reachWash(w2)
 advance(2.811)
 holding=true;advance(2.457);holding=false
 advance(25)
 check((journey.lawn.away===7)&&(journey.lawn.together===5)&&soundRecord(packWalk()),'All in '+JSON.stringify(laundryReport()))
}


tests.downpour=()=>{
 startSim();hush();if(room)leave()
 const c=journey.comments
 journey.jail=5;journey.opening=1;journey.session=653
 const issues=[]
 function stand(u,v,g,id,run=false){
    hush();ambientDue=talkUntil=0
    delete c[id]
    wetStreet(u,v,g.x,g.z,63)
    if(run){keys.KeyW=keys.ShiftLeft=true}
    advance(id==='roofShop'?2.437:.241,.042);keys={}
    if(!c[id]||voiceId!==id){issues.push([id,voiceId,g.x,g.z,dist(g.x,g.z),blocked(x,z,g.x,g.z),g.group.visible,!!inYard])
       return
    }
    const n=journey.session
    hearAll();advance(.382)
    check(!queue.includes(id)&&!(voiceId===id&&listening())&&journey.session-n>.261,'One comment only')
 }
 stand(74,43.27,locals.hester,'roofBuns')
 stand(171.63,41.944,locals.cook,'roofShop')
 stand(-26.74,117.89,locals.turner,'roofDrum')
 stand(123.412,77.647,locals.mrs,'roofGlass')
 tale('news').stage=3
 stand(118.755,118.296,locals.wood,'roofPrint')
 stand(186.18,29.55,locals.cooper,'roofCask')
 stand(238.092,29.325,locals.rover,'roofHead')
 stand(-128.471,109.661,locals.jacob,'roofLane',true)
 stand(177.621,120.192,locals.keeper,'roofStand')
 const watch=locals.jailWatch
 for(let k=0;k<270&&watch.z>120.649;k++)advance(.091)
 stand(watch.x+1.256,watch.z-1.73,watch,'roofKeys')
 befriended=true;journey.mountAt=[-66.742,65.86,.35];saddleReady()
 stand(-69.915,65.414,locals.daniel,'roofOats')
 hush();ambientDue=talkUntil=0
 wetStreet(171.644,46.124,163,46,59)
 advance(3.55)
 travelTo(173,42.4,0,-.14);advance(1.811)
 check(c.roofPost,'Out from under the porch')
 advance(42.38);check(c.roofBird,'On the road after the shower')
 check(!issues.length,'Missing rain calls '+JSON.stringify(issues))
 return Object.keys(c).filter(v=>v.startsWith('roof'))
}
tests.greenSky=()=>{
 startSim();hush();if(room)leave()
 const g=locals.hyde
 const [a,b]=g.anchor
 travelTo(a,b+6,.42,-.256)
 journey.day=0;journey.opening=1;journey.session=371
 journey.showers={begin:0,day:0};advance(.49)
 check(journey.showers.local&&journey.comments.washSky,'Catch the weather on a long walk')
 const d=greenWash.init()
 d.boots.push([1,.4,.5,.307,0,.667])
 advance(72)
 check(d.away===5&&d.boots.length===1&&d.told&&d.rain,'Leave prints on the lawn '+JSON.stringify(laundryReport()))
 const p=packWalk()
 check(soundRecord(p),'Save lawn in rain')
 p.journey.lawn.away=8;check(!soundRecord(p),'Invalid linen mask')
}


function tillerAim(spec){
 startSim();hush()
 if(activity)endActivity()
 const a=beginPilot()
 const [step,u,v,sec,view=-1,height=1,txt]=spec.split(':')
 a.step=+step;a.u=+u;a.v=+v;a.gust=time
 hush()
 if(txt)converse(txt)
 const world=a.art
 if(+view===1){
    for(let v=0;v<+sec;v+=.029){
       const p=world.man.localToWorld(new V(0,1.168,0))
       yaw=Math.atan2(C.position.x-p.x,C.position.z-p.z)
       pitch=Math.atan2(p.y-C.position.y,hypot(p.x-C.position.x,p.z-C.position.z))
       update(.029)
    }
 }else advance(+sec,.028)
 if(+view===2||+view===3){
    const pt=world.helm.rudderAt(+view===2?.924:.461)
    C.position.copy(world.pilot.localToWorld(new V(+u,+height,+v)));C.lookAt(pt)
 }
 if(+view===4){
    C.position.copy(world.pilot.localToWorld(new V(+u,+height,+v)))
    C.lookAt(world.man.localToWorld(new V(0,1.069,0)))
 }
 if(+view===5){
    C.position.copy(world.pilot.localToWorld(new V(+u,+height,+v)))
    C.lookAt(world.helm.rudderAt(.068))
 }
 if(+view>=6){
    const h=+view===7?3.29:+view===6?2.226:1.526
    C.position.copy(world.pilot.localToWorld(new V(+u,+height,+v)))
    C.lookAt(world.pilot.localToWorld(new V(-.394,h,-.136)))
 }
 $('label').style.transition='none';$('label').style.opacity=0
 render()
 return [a.step,world.helm.stock.rotation.y,world.man.rotation.y,world.patch.exposed]
}


function eyeLine(spec){
 const [t,seat]=spec.split(':')
 startSim();hush()
 if(activity)endActivity()
 const a=beginPilot()
 if(seat)Object.assign(a,{u:-.093,v:2.992})
 movingOn(3.821);pilotAct();movingOn(1.973)
 pilotAct()
 const time0=time
 if(+t>0)advance(+t,.032)
 $('label').style.transition='none';$('label').style.opacity=0
 render()
 return [a.step,a.u,a.v,yaw,pitch,voiceId,time-time0,a.art.patch.exposed]
}


// One piece of canvas before, during and after the rip. Looking up after
// the bread box is optional. Never seize the player's mouse to show it.
tests.ripped=()=>{
 const a=beginPilot(),patch=a.art.patch
 movingOn(3.821);pilotAct();movingOn(1.973)
 check(a.step===1&&!patch.fringe.visible,'Intact sail')
 pilotAct()
 advance(.342)
 const face=.72
 pitch=face
 advance(2.073)
 check(abs(pitch-face)<.012,'Steered over player')
 afterReply('pRip',1.562)
 check(patch.fringe.visible&&patch.exposed>1.52&&!patch.root.visible,'Open seam '+patch.exposed)
 pitch=.089
 aboardWalk(.059,2.31);aboardWalk(.638,-.856)
 pilotAct();movingOn(1.438)
 check(patch.root.visible&&patch.fringe.visible,'Lost torn edge')
 let n=patch.exposed
 for(let i=0;i<3;i++){
    aboardWalk(.894,-.795+i*1.292)
    nextLuff(a)
    pilotAct()
    keys={KeyE:true};advance(1.129);keys={}
    check(a.hand===i+1&&patch.exposed<n-.094,'Repair missed '+[a.hand,i,n,patch.exposed])
    n=patch.exposed
 }
 advance(2.639)
 check(!patch.fringe.visible&&patch.root.visible&&patch.exposed===0,'Three closed eyes')
 check(a.art.sail.boom.position.y>2.026&&patch.patches.every(h=>h.tie.visible&&!h.loose.visible),'Lifted and tied')
}


function stockReach(spec){
 const [sec,view=0]=spec.split(':').map(Number)
 startSim()
 if(activity)endActivity()
 ironwork.clear()
 delete journey.comments.stockPin
 journey.jail=3;waterCup=true;helped=false;gaolView.drop=gaolView.sip=-10
 travelTo(183.011,121.311,PI,-.088)
 crouch=true
 locals.jailWatch.x=195.72
 hush();advance(.684);hush()
 speech('drag','why','why2','listen')
 advance(1.774)
 yaw=Math.atan2(x-183.528,z-122.261)
 pitch=Math.atan2(gaolFloor+.19-C.position.y,dist(183.528,122.261))
 update(.016)
 if(sec>0){
    check(action,'At the clasp')
    use();advance(sec,.026)
 }
 if(view===1){
   C.position.set(182.964,gaolFloor+.449,121.871)
   C.lookAt(183.518,gaolFloor+.24,122.266)
   C.fov=36;C.updateProjectionMatrix()
 }
 if(view===2){
   C.position.set(183.674,gaolFloor+.558,121.938)
   C.lookAt(183.516,gaolFloor+.211,122.27)
   C.fov=35;C.updateProjectionMatrix()
 }
 $('label').style.transition='none';$('label').style.opacity=0
 light();render()
 return [x,z,pitch,yaw,!!action,journey.comments.stockPin,ironwork.inspection()]
}


function atTheCart(spec){
 const [s=0,tm=1.831,day=0]=spec.split(':').map(Number)
 startSim()
 if(activity)endActivity()
 hush()
 const {u,v,foot}=oysterPitch.set,n=oysterPitch.nan,k=oysterPitch.luke
 journey.day=day;phase=0
 travelTo(u+1.338,v+.14,HALF,-.397)
 advance(.277)
 time+=tm-(time%(1/.158))
 update(.011)
 hush()
 const marks=[
   [1.31,.026,1.567,-.192,.882,.087],
   [.731,-.38,1.211,-.11,.967,.073],
   [.878,.467,1.512,.277,.905,.207],
   [3.982,-1.59,1.467,-.262,1.135,.406],
   [-3.11,.079,1.719,-.124,1.111,.168],
   [.986,-2.39,1.328,-.402,1.232,-.019],
   [1.929,.122,1.624,-.274,1.188,-3.66],
   [.534,-4.527,1.257,-.414,1.117,-3.83],
   [.018,.858,1.342,-.367,1.033,.058],
   [4.716,3.661,1.529,.217,1.438,-3.161]
 ]
 const [a,b,h,q,c,r]=marks[s]
 C.position.set(u+a,foot+h,v+b)
 C.lookAt(u+q,foot+c,v+r)
 $('label').style.transition='none';$('label').style.opacity=0
 light();render()
 return [sizes(oysterPitch.opening.toArray()),sizes(n.group.position.toArray()),Math.round(time*.158%1*100)]
}


function arriveCart(empty=false){
 if(activity)endActivity()
 hush()
 const {u,v}=oysterPitch.set
 journey.day=empty?2:0;phase=0
 const l=journey.comments
 delete l.bayMeal
 travelTo(u+1.249,v+.317,HALF,-.651);advance(.46)
 if(empty)attn(u+.41,v-.17,.175)
 else attn(u+.28,v+.20,.175)
 check(activity?.kind==='shells','Did not pick up a shell '+[activity?.kind,x,z])
 check(empty?!l.bayMeal:l.bayMeal===1,'Meal on wrong day '+[empty,l.bayMeal])
 return activity
}
const aimBasket=(off=0,h=0)=>{
 const p=oysterPitch.opening
 yaw=Math.atan2(x-p.x,z-p.z)+off
 pitch=Math.atan2(p.y-eye,dist(p.x,p.z))+h
}
function reachBasket(t=.062,tm=1.13){
 keys={KeyE:true};activityKey('KeyE');advance(t,.033)
 keys={};advance(tm,.027)
}
function tossFrame(spec){
 const [tm=3.36,empty=0,hold=0,release=0,where=0,shots=0]=spec.split(':').map(Number)
 startSim()
 const g=arriveCart(empty)
 advance(tm,.037)
 if(shots){
    reachBasket(.047,4.262)
    aimBasket()
 }
 if(shots>1){
    reachBasket(.86,4.723)
    aimBasket()
 }
 yaw+=where
 if(hold>0)reachBasket(hold,release)
 advance(.004)
 light();render()
 return [g.mode,g.hits,g.last,g.ready,sizes([x,eye,z,yaw,pitch]),sizes(oysterPitch.opening.toArray())]
}
tests.shells=()=>{
 const a=arriveCart()
 advance(3.27);hearAll()
 const test=(mode,hits)=>check(a.mode===mode&&a.hits===hits,[mode,hits,a.mode,a.hits,a.last,a.ready,sizes([yaw,pitch]),sizes(oysterPitch.opening.toArray())].join(' · '))
 test('wait',0)
 aimBasket(.115)
 reachBasket(.051,2.872);test('wait',0)
 check(a.last==='rim'&&a.hits===0,'Bounced over rim '+a.last)
 aimBasket()
 // A short mouse press, then use the keyboard for the second try.
 holding=true;use();advance(.051);holding=false;advance(3.316)
 test('wait',1)
 aimBasket()
 reachBasket(.923,3.311);test('wait',2)
 // Aim a basket's width past the walker. Release as he passes
 // through the centre line, so he'll reach the mark during flight.
 const u=oysterPitch.set.u
 let n=0
 while(oysterPitch.luke.x>u-.1&&n++<600)advance(.015)
 while(oysterPitch.luke.x<u-.1&&n++<1200)advance(.015)
 yaw=.019;pitch=-.177
 keys={KeyQ:true};activityKey('KeyQ')
 advance(.903,.025);keys={}
 advance(1.264,.032)
 check(a.hits===3&&journey.comments.bayRound,'Moving basket '+[a.mode,a.last,a.hits,oysterPitch.luke.x])
 check([voiceId,...queue].includes('bayJudith'),'No story about Ned '+[voiceId,...queue])
 advance(1.067)
 check(!activity&&oysterPitch.set.pick.g.visible,'Finished round')
 hearAll()
 const old=tale('brother')
 check(!old.stage,'Told story for Judith')
 check(askJudith().includes('bayFood')&&!askJudith().includes('netSister'),'Failed to recognize Judith')
 const ate=journey.comments.bayMeal
 delete journey.comments.bayMeal
 check(askJudith().includes('bayPlay'),'Forgot the game')
 journey.comments.bayMeal=ate
 old.stage=4
 const {nan}=oysterPitch
 attn(nan.x,nan.z,.18)
 check([voiceId,...queue].includes('bayHold'),'No change in news '+[voiceId,...queue])
 hearAll()
}
tests.coldBay=()=>{
 const a=arriveCart(true)
 advance(2.16);hearAll()
 check(a.mode==='wait'&&!oysterPitch.set.bed.visible&&oysterPitch.set.flap.visible,'Sunday sales')
 yaw+=.356;reachBasket(.071,2.112)
 check(a.dropped===1&&oysterPitch.missed.some(x=>x.visible),'Missed shell '+[a.last,a.dropped])
 activityKey('Space');advance(.337)
 check(!activity&&oysterPitch.set.pick.g.visible,'No retreat')
}


function catFrame(spec){
 const [a=.05,y=.245,z=.491,open=1,sh=.132,sx=-.174,face=0,strike=0,t=.6]=spec.split(':').map(Number)
 startSim()
 if(activity)endActivity()
 hush()
 const {u,v,h}=netCat
 journey.day=0;phase=0
 travelTo(u+.43,v+1.526,0,-.388)
 advance(.452)
 C.position.set(u+a,h+y,v+z)
 const cat=netCat.cat
 const aim=new V(u+sx,h+sh,v+.064)
 const focus=face===1?new V(u+.74,h+.071,v+.16):face===2?new V(u-.23,h+.38,v+1.17):C.position
 cat.act(t,.4,open,strike,focus,0,0,0)
 C.lookAt(aim)
 $('contact').hidden=$('aim').hidden=true
 $('label').style.transition='none';$('label').style.opacity=0
 light();render()
 return [sizes(cat.nose.toArray()),sizes(cat.toe.toArray()),sizes([u,h,v])]
}


function meetCat(){
 if(activity)endActivity()
 hush()
 const {u,h,v}=netCat
 phase=journey.day=0
 travelTo(u+.154,v+1.54,0,-.487)
 advance(.697)
 const p=netCat.look
 attn(p.x,p.z,.13)
 check(activity?.kind==='tabby','Unable to reach cat')
 return activity
}
function corkFrame(spec){
 const [tm=1.23,held=0,after=0,hx=.213,hy=.217]=spec.split(':').map(Number)
 startSim()
 const a=meetCat()
 a.hand.set(hx,hy)
 advance(tm,.036)
 keys={KeyE:true};advance(held,.023);keys={};advance(after,.015)
 const {u,v,h,cat,rope}=netCat
 light();render()
 return [a.tried,a.caught,a.slipped,sizes(cat.toe.clone().sub(new V(u,h,v)).toArray()),sizes(rope.cork.position.toArray())]
}
tests.cork=()=>{
 const t=tale('brother')
 t.stage=6;t.complete=false
 travelTo(netCat.u+.154,netCat.v+1.54,0,-.487)
 advance(.34)
 check(!contacts.some(c=>c.p.distanceTo(netCat.look)<.174),'Distracted while leading Ned')
 t.complete=true
 const a=meetCat()
 advance(1.564)
 keys={KeyE:true}
 advance(1.591,.053)
 check(a.tried===1&&a.caught===1,'Cork did not land '+[a.tried,a.caught])
 keys={}
 advance(1.791)
 a.hand.set(.987,-.834)
 holding=true;advance(1.628,.023);holding=false
 check(a.tried===2&&a.slipped===1,'Late slip '+[a.tried,a.caught,a.slipped])
 activityKey('Space')
 check(!activity,'Cat stuck')
 check(journey.comments.bayCat,'No one to feed the cat')
}

tests.courts=()=>{
 const keysAtStart=journey.comments.yardGates|0
 for(const r of plankGates){
   const {u,v,i,s}=r
   const open=!!(keysAtStart&(1<<i))
   const gate=kitchenGates[i]
   check(!open&&solid(u,v),'Gate starts open '+i)
   for(let side of [s,-s]){
     const reach=v+1.308*side
     travelTo(u,reach,side>0?0:PI,-.24)
     check(!solid(u,reach),'Visitor has no standing room '+i)
     advance(.1)
     attn(gate.point.x,gate.point.z,.23)
     advance(1.141)
     check(r.shut.open&&!r.swung.open&&!solid(u,v),'Gate did not swing in '+[i,side])
     travelTo(u,v)
     advance(.13)
     attn(gate.point.x,gate.point.z,.25)
     advance(1.14)
     check(!solid(u,v),'Gate closed on Boston '+i)
     travelTo(u,v-1.095*s)
     advance(.13)
     attn(gate.point.x,gate.point.z,.23)
     advance(1.179)
     check(solid(u,v)&&r.swung.open,'Gate did not latch '+i)
   }
 }
 check(!(journey.comments.yardGates|0),'Gate bit still set')
}
let showHog
function hogView(code){
 const [q=0,k=1,r=1.6,dip=.331,h=.612,see=0,ff=0,res=0,t=1.83]=code.split(':').map(Number)
 if(!showHog){
    const g=groupAt(S)
    showHog={g,hog:buildShoat(g)}
 }
 const {g,hog}=showHog
 const u=-215,v=37
 g.position.set(u,height(u,v),v)
 g.rotation.y=0
 const ax=u+sin(q)*r,az=v+cos(q)*r+see
 const pitch=Math.atan2(dip-h+height(u,v)-height(ax,az),r)
 const a=window.viewAt([ax,az,u,v+see,pitch,0,h,k])
 hog.move(t,ff,res,dip<.17?1:0,0,1,dip>.378?1:.04,.214)
 render()
 return a
}

function pigPiece(wait=.1){
 const {p,meal,animal}=cabbageThief
 if(wait)advance(wait)
 const f=cabbageThief.animal
 return [sizes([x,z,f.x,f.z,f.yaw,f.move]),f.drive>time?f.impulse:0,+(time-f.feed<22),+!!f.safe,+!!p.inside.shut.open,voiceId,...queue]
}
function touchPigGate(r,s=1){
 const q=kitchenGates[r.i]
 const v=r.v+1.285*s
 travelTo(r.u+.263,v,s>0?0:PI,-.352)
 check(free(x,z),'Visitor obstructed '+r.i+' '+sizes([x,z]))
 advance(.171)
 attn(q.point.x,q.point.z,.209)
 advance(1.181)
}
function tipApple(wait=3.32){
 const {p,meal}=cabbageThief
 const {x:a,z:b}=meal.point
 travelTo(a+1.174,b+.811,1,-.543)
 check(free(x,z),'Pail obstructed')
 advance(.123)
 attn(a,b,.168)
 check(activity?.kind==='mash','Pail did not lift '+[activity?.kind,voiceId])
 if(wait)advance(wait)
}
function movePig(show=false){
 const {p}=cabbageThief
 touchPigGate(p.street)
 check(p.street.shut.open,'Outer latch')
 touchPigGate(p.inside)
 check(p.inside.shut.open,'Inner latch '+pigPiece())
 if(!show)travelTo(-210,39)
}
tests.netMeal=()=>{
 const {p,silas,patience}=cabbageThief
 movePig()
 tipApple()
 let log=[]
 for(let i=0;i<12;i++)log.push(pigPiece(.643))
 check(cabbageThief.animal.z>p.mid+.868,'Did not find feed '+JSON.stringify(log))
 touchPigGate(p.inside)
 check(!p.inside.shut.open&&journey.comments.pigTied,'Latch still up '+pigPiece())
 check(journey.comments.pigBait,'No recollection of feed')
 hearAll()
 for(const [k,g]of [['pigRail',patience],['pigArmy',silas],['pigKeep',patience]]){
    let n=0
    while(!journey.comments[k]&&n++<3){
       travelTo(g.x+1.071,g.z+.51,1.19)
       advance(.141)
       attn(g.x,g.z,.199)
       hearAll()
    }
    check(journey.comments[k],'Missing story '+k)
 }
 journey.day++
 travelTo(silas.x+.857,silas.z+.835,1)
 advance(.372)
 check(cabbageThief.animal.z>p.mid&&!p.inside.shut.open,'Overnight')
 attn(silas.x,silas.z,.199);hearAll()
 check(journey.comments.pigReturn,'Overnight memory')
}
tests.netDrive=()=>{
 const {p}=cabbageThief
 movePig()
 touchPigGate(p.garden,-1)
 check(p.garden.shut.open,'Closed garden')
 travelTo(p.u+.329,p.back-.975,PI,-.36)
 advance(.321)
 keys={KeyW:true}
 let log=[]
 for(let i=0;i<39;i++)log.push(pigPiece(.087))
 keys={}
 advance(.928)
 check(cabbageThief.animal.z>p.mid+.551,'Did not drive '+JSON.stringify(log))
 touchPigGate(p.inside,-1)
 check(journey.comments.pigTied&&!journey.comments.pigBait,'Did not secure '+pigPiece())
}
tests.netLoose=()=>{
 const {p}=cabbageThief
 touchPigGate(p.garden,-1)
 travelTo(p.u+.144,p.mid-.885,0,-.41)
 advance(1.293)
 keys={KeyW:true}
 let log=[]
 for(let i=0;i<17;i++)log.push(pigPiece(.094))
 keys={};advance(1.21)
 check(journey.comments.pigLoose,'Not loose '+JSON.stringify(log))
 travelTo(-209.8,38)
 advance(12.627)
 const f=cabbageThief.animal
 check(f.z>p.back,'Did not return '+pigPiece())
 movePig()
 tipApple()
 advance(24)
 check(f.z<p.mid,'Would not come out '+pigPiece())
}
function pigShow(code){
 startSim()
 const [n,s]=code.split(':').map(Number)
 const {p,meal,animal}=cabbageThief
 if(n===1&&!activity)tipApple(0)
 if(n===1)advance(s,.047)
 else if(n===2){
    travelTo(-208.16,40.52,1.52,-.123)
    advance(s,.031)
 }else if(n===3){
    travelTo(-213.487,43.695,1.28,-.431)
    advance(.463)
    attn(meal.point.x,meal.point.z,.171)
    advance(s,.052)
 }else{
    movePig()
    tipApple()
    travelTo(-213.06,44.71,-.328,-.657)
    advance(s)
 }
 render()
 return pigPiece(0)
}

// Walk both routes from the cart road. Only the approach is placed.
// Use a contact point on the iron at each step. Never change a latch or
// place a target artificially, even to recover from a timing miss.
function pennage(fed){
 const {p,silas,meal,patience}=cabbageThief
 travelTo(-193.21,49.71,HALF,-.17)
 advance(.281)
 go(-207.34,49.57,.27)
 go(-209.46,41.024)
 hearAll()
 go(-209.462,patience.z)
 attn(patience.x,patience.z,.19)
 hearAll()
 go(-209.267,46.791)
 go(p.front+.169,p.south+1.087)
 const door=(r,open)=>{
    const pt=kitchenGates[r.i].point
    attn(pt.x,pt.z,.151)
    advance(.876)
    check(!!r.shut.open===open,'Wrong side of gate '+r.i+' '+pigPiece())
 }
 door(p.street,true)
 go(p.front+.126,42.754)
 go(p.u+.038,p.mid+1.094)
 door(p.inside,true)
 if(fed){
    go(-213.191,43.746)
    attn(meal.point.x,meal.point.z,.131)
    advance(3.31)
    check(cabbageThief.animal.used,'Did not tip')
    // Stay in the pen but step clear of the run to the trough.
    go(-215.256,44.39)
    advance(3.27)
    go(-215.506,42.732)
 }else{
    go(-214.36,44.361)
    go(p.front+.136,p.south-.613)
    go(p.front+.061,p.south+1.27)
    door(p.street,false)
    go(-209.368,46.949)
    go(-209.28,33.676)
    go(p.u+.246,p.back-1.325)
    door(p.garden,true)
    go(p.u+.254,p.back+1.319)
    door(p.garden,false)
    go(p.u+.182,p.mid-.848)
 }
 advance(.633)
 check(cabbageThief.animal.z>p.mid+.566,'Animal turned '+pigPiece())
 door(p.inside,false)
 check(journey.comments.pigTied,'No tie '+pigPiece())
 check(!!journey.comments.pigBait===fed,'Herd and feed mixed up')
 if(fed){
    go(-215,44.954)
    go(p.front+.146,45.273)
    go(p.front+.054,47.453)
 }else{
    go(p.u+.162,p.back+1.13)
    door(p.garden,true)
    go(p.u+.194,p.back-1.245)
 }
 go(-209.681,z)
 go(-209.563,40.251)
 advance(2)
 hearAll()
 go(-209.554,silas.z)
 attn(silas.x,silas.z,.272)
 hearAll()
}
tests.fromRoad=()=>pennage(true)
tests.fromFerry=()=>pennage(false)

function gamepadSession(id='Standard Gamepad'){
 let elapsed=3184
 function frame(buttons=[],axes=[0,0,0,0],seconds=.067){
    const pad=buttons&&{index:1,id,mapping:'standard',axes,buttons:Array.from({length:17},(_,i)=>({value:+buttons.includes(i),pressed:buttons.includes(i)}))}
    const dt=.0166667,n=Math.max(1,Math.round(seconds/dt))
    for(let i=0;i<n;i++){
       elapsed+=dt*1e3
       handsOnPad.reading(pad,elapsed,dt)
       if(!paused&&!fieldMap&&!transition)update(dt)
       handsOnPad.prompts()
    }
 }
 return frame
}
tests.controls=()=>{
 const pad=gamepadSession()
 const start=-196
 travelTo(start,50,0,-.073)
 pad([], [.117,.069,.068,.096])
 check(!handsOnPad.using,'Dead zone')
 pad([],[0,-.531,0,0],1)
 check(handsOnPad.using&&$('contact').textContent==='A'&&z<48.89&&z>48.26,'Analogue speed '+z)
 const before=z
 pad([2],[0,-1,0,0],.532)
 check(before-z>2.3&&before-z<2.622,'Running speed '+[before,z])
 const lastYaw=yaw,oldPitch=pitch
 pad([],[0,0,-.9,.621],.376)
 check(yaw-lastYaw>.433&&pitch-oldPitch<-.098,'Pad did not aim')
 pad()
 pad([1],undefined,.61)
 check(crouch,'Toggle repeated')
 pad();pad([1]);pad()
 check(!crouch,'Crouch state')
 pad([3]);pad()
 check(fieldMap,'No pad map')
 pad([15]);pad()
 check(pageIndex===1,'Turn page '+pageIndex)
 pad([2]);pad()
 check(pageIndex===0,'Main page')
 pad([12]);pad()
 check(inkRoute,'No trail')
 pad([],[0,0,.625,.46],.4)
 check(!document.getElementById('penTip').hidden&&pointOfPen.live,'No pencil')
 pad([0]);pad()
 check(journey.tack,'No mark')
 pad([1]);pad()
 check(!fieldMap&&!keys.KeyC&&!crouch,'Map close crouched')
 pad([4]);check(keys.KeyG,'No pocket')
 pad();check(!keys.KeyG,'Pocket stuck')
 pad([5],undefined,.31);pad()
 check(!stoneThrown(),'Throw available in an ordinary garden')
 phase=1;journey.day=2;night=.84
 pad([5],undefined,.394);check(stoneThrown(),'No pebble')
 pad();check(pebble,'No throw')
 pad([9]);pad()
 check(paused,'Pause')
 pad([9]);pad()
 check(!paused&&!keys.KeyQ,'Return')
 pad([2]);window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft'}))
 pad();check(keys.ShiftLeft,'Lost physical key')
 window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftLeft'}))
 check(!keys.ShiftLeft,'Key not released')
 pad([2]);pad(null)
 check(paused&&!handsOnPad.using&&!keys.ShiftLeft,'Disconnect')
}


tests.controlsOars=()=>{
 const pad=gamepadSession('054c DualSense')
 tests.keySet()
 pad([7])
 check($('contact').textContent==='×','Sony button labels')
 tests.contactDown()
 pad([7,0]);pad([0]);check(keys.KeyE,'Released one of two buttons')
 pad();tests.contactUp()
 beginRowTask('rescue',-26.59,-18.716,1.124)
 pad([4]);check(rowTask.stroke===-1&&rowTask.v>0,'No left oar')
 pad([],undefined,.45)
 pad([5]);check(rowTask.stroke===1&&rowTask.v>1.71,'No right oar')
 pad([5],[0,1,0,0],.482)
 check(!keys.KeyQ,'Stone in boat')
}
tests.padTape=()=>{
 const pad=gamepadSession()
 const pos=tests.visitTape()
 const pixel=()=>[(1+activity.hand.x)*innerWidth*.5,(1-activity.hand.y)*innerHeight*.5]
 function track(keys,to){
    for(let i=0;i<172;i++){
        const [a,b]=pixel()
        const dx=to[0]-a,dy=to[1]-b
        if(hypot(dx,dy)<1.29)return
        const n=hypot(dx,dy)
        const speed=clamp(n*.05+.313,.381,.874)
        pad(keys,[0,0,dx/n*speed,dy/n*speed],.016)
    }
    throw Error('Pad could not aim at '+to+' from '+pixel())
 }
 track([],pos.pin)
 pad([7],undefined,.21)
 check(activity.report().held,'Trigger did not lift tape')
 track([7],pos.aim)
 pad([7],undefined,.26)
 check(activity.report().held,'Spindle slipped')
 pad()
 tests.tapeUp()
}


tests.padMenu=()=>{
 const pad=gamepadSession()
 const tap=key=>{pad([key]);pad()}
 const focus=()=>document.activeElement
 const select=id=>{
    for(let i=0;i<15&&focus()!==$(id);i++)tap(13)
    check($(id)&&focus()===$(id),'Could not select '+id+' from '+focus()?.id)
    tap(0)
 }
 pad([9]);pad()
 check(paused&&focus()===$('go'),'Could not pause on controller')
 select('controls')
 check(document.querySelector('.padKeys'),'Wrong How to play')
 select('otherControls')
 check(!document.querySelector('.padKeys'),'Show keys')
 tap(1)
 select('options')
 tap(13)
 const old=prefs.volume,step=old>=95?14:15
 check(focus().dataset.pref==='volume','Slider')
 tap(step);check(abs(old-prefs.volume)===5,'Volume setting')
 tap(step===14?15:14);check(prefs.volume===old,'Restore volume')
 for(const key of ['speech','effects','surroundings','quality','still','captions']){
    tap(13)
    check(focus().dataset.pref===key,'Settings order, expected '+key+' got '+focus().dataset.pref)
 }
 const captions=prefs.captions
 tap(captions===2?14:15);check(abs(captions-prefs.captions)===1,'Subtitle setting')
 tap(captions===2?15:14)
 tap(1)
 select('origins');select('openPapers')
 check($('underGlass'),'No archive')
 const first=$('leafTopic').textContent
 tap(5)
 check($('leafTopic').textContent!==first,'Next leaf')
 tap(4)
 check($('leafTopic').textContent===first,'Previous leaf')
 tap(1);check(!$('underGlass')&&$('openPapers'),'Back from paper')
 tap(1);check(!!$('go'),'Back from history')
 tap(1);check(!paused&&!crouch,'Unpause')
 check($('map').textContent.startsWith('Y')&&$('help').textContent.startsWith('↑'),'Toolbar prompts')
 handsOnPad.pointer()
 check($('map').textContent.startsWith('M')&&$('help').textContent==='Hint','Mouse label')
}

function doorScene(code){
 startSim()
 const [key,...args]=code.split(':')
 const [age=3,space=1.55,side=0,slope=-.18,work=0,dir=0]=args.map(Number)
 const r=halfDoors.list.find(q=>q.key===key)
 const {b,g,s}=r
 if(activity)endActivity(false)
 journey.comments.loopInvite=true
 const before=x
 travelTo(b.x+s*side,b.z+space*s,(s<0?PI:0)+Math.atan2(side,space+.211),slope)
 r.target=false;r.open=0;moveLeaf(b,0);r.root.visible=g.group.visible=false
 if(age>0)halfDoors.answer(r)
 advance(Math.max(.03,age),.034)
 if(work&&r.yarn){
    r.yarn.begin()
    if(dir)keys[dir<0?'KeyA':'KeyD']=true
    advance(work,.027)
    keys={}
 }else if(work&&key==='della'){
    r.piece.pickUp();advance(Math.abs(work),.014)
    if(dir){
       let a=activity
       a.useKey();advance(Math.abs(dir),.012)
       if(dir<0){
          a.hand.y=-.68;a.onAim()
          advance(.25,.018);a.useKey();advance(.266,.017)
       }
    }
 }else if(work&&key==='clem'){
    journey.comments.cupTries=0
    r.piece.pickUp(Math.abs(work)-1);advance(.89,.012)
    if(dir<0){
       aCup(Math.abs(work)-1);advance(-dir,.013)
    }else if(dir>0){
       for(let k=0;k<3;k++){aCup(k);advance(.63,.014)}
       aCup(work-1);advance(dir,.014)
    }
 }else if(work&&key==='matt'){
    r.piece.pickUp();advance(.91,.016)
    if(work>0){
       pressGameKey({code:'KeyE',preventDefault(){}})
       advance(work,.00833)
       if(dir>=0){releaseGameKey('KeyE');advance(dir,.00833)}
    }
 }
 render()
 return [r.key,r.open,x,z,b.z,!!action,voiceId,activity?.kind]
}


function theRedHouse(slow=false){
 const r=halfDoors.list.find(r=>r.key==='lydia')
 const {b}=r
 travelTo(b.x,b.z+3.32,0,-.23)
 hush();talkUntil=time-.053
 advance(1.715,.054)
 if(!r.open){
    go(b.x,b.z+1.213)
    attn(b.x,b.z+.14,.192,b.y+1.489)
    advance(2.74)
 }
 check(r.open>.86,'No answer at the red house')
 if(slow)hearAll()
 go(b.x,b.z+1.36)
 attn(b.x,b.z+.146,.221,b.y+r.sill+.083)
 check(activity?.kind==='skein','Could not grasp wool')
 return r
}
function tipWool(leave=false,slow=false){
 const r=theRedHouse(slow)
 const a=activity,q=journey.comments
 if(slow)hearAll()
 const seen=[]
 let start=time
 for(let i=0;activity&&i<2880;i++){
    const {stage,turns,tip}=a
    if(seen.at(-1)?.[1]!==stage)seen.push([+(time-start).toFixed(1),stage,turns,voiceId])
    keys={}
    if(slow&&stage==='wind'&&turns<2&&(!q[turns?'loopRight':'loopLeft']||listening())){update(.055);continue}
    if(slow&&stage==='wind'&&(i%33)<6){update(.055);continue}
    if(stage==='wind')keys[tip>0?'KeyD':'KeyA']=true
    if(stage==='knot')keys.KeyE=true
    if(stage==='decide'&&time>=a.decision+.47){
       pressGameKey({code:leave?'Space':'KeyE',preventDefault(){}})
       if(activity)releaseGameKey('KeyE')
    }
    update(.055)
 }
 check(!activity&&q.loopLearned,'Held too long '+JSON.stringify(seen))
 check(leave?q.loopDeclined:q.loopFinished,'Wrong outcome at the sill '+JSON.stringify(seen))
 hearAll()
 check(leave?lineHistory.has('loopAway')&&lineHistory.has('loopLet')===!!q.loopChair:lineHistory.has('loopTide'),'No parting line')
 return seen
}
tests.wool=()=>{window.skeinQA=tipWool(false)}
tests.dropWool=()=>{
 tipWool(true)
 check(!journey.comments.loopFinished&&!lineHistory.has('loopTide'),'Knows Violet after leaving early')
 go(110,29)
 tipWool(false)
}
tests.socks=()=>{
 const q=journey.comments
 check(tale('sheep').complete,'Meet Eliza before Lydia')
 const ask=()=>passageStory(passage.watch)
 const talk=()=>optionalTalk(locals.eliza)
 for(let i=0;i<2;i++){ask();hearAll()}
 check(q.slipWhy,'Sentry introduction')
 tipWool(false,true)
 check(q.loopKin&&lineHistory.has('loopHounds')&&lineHistory.has('loopNo'),'Did not recall dog or sentry')
 talk();hearAll()
 check(q.loopEliza&&lineHistory.has('loopSame'),'Eliza did not know him')
 ask();hearAll()
 check(q.loopHeld&&lineHistory.has('loopMan')&&lineHistory.has('loopShort'),'No sentry memory')
 ask();hearAll()
 check(q.loopReturn&&lineHistory.has('loopMorning'),'No message for Lydia')
 ask();hearAll()
 check(q.loopKennel&&lineHistory.has('loopMine'),'Sentry has no interest in his dog')
 talk();hearAll()
 check(q.loopAsk,'No answer from Eliza')
 halfDoors.answer(halfDoors.list.find(r=>r.key==='lydia'))
 hearAll()
 check(q.loopTell&&lineHistory.has('loopTell4'),'No second meeting')
}
tests.unmet=()=>{
 tipWool(true)
 check(!lineHistory.has('loopBack')&&lineHistory.has('loopTaken'),'Guessed husband without evidence')
 for(let i=0;i<3;i++){passageStory(passage.watch);hearAll()}
 check(lineHistory.has('loopStopped')&&!lineHistory.has('loopGuard'),'Sentry credits a stranger with finishing the socks')
}
window.stepSkein=()=>window.skeinQA


function frontStep(key){
 const r=halfDoors.list.find(r=>r.key===key),{b,s}=r
 travelTo(b.x,b.z+s*1.412,s===1?0:PI,-.22)
 hush()
 advance(.23)
 attn(b.x,b.z+s*.134,.239,b.y+1.531)
 advance(2.827);hearAll()
 check(r.open>.98&&r.target,'No answer at '+key)
 return r
}
function tryTurner(){
 const r=frontStep('matt')
 const {b}=r,m=r.piece.point
 attn(b.x-m.x,r.root.position.z-m.z,.124,b.y+m.y-.077)
 check(activity?.kind==='bilbo','Could not take cup')
 hearAll()
 return activity
}
function tossOnce(a,dur,dir=0,dt=.01667,dist=0){
 check(['rest','kept'].includes(a.state),'Bad toss start '+a.state)
 pressGameKey({code:'KeyE',preventDefault(){}})
 advance(dur,dt)
 releaseGameKey('KeyE')
 update(dt)
 const start=time
 let motion=0
 while(a.state==='air'&&time<start+1.25){
    if(dist&&time-start>.175){const k=dir>0?'KeyD':'KeyA';keys[k]=motion<dist;motion+=dt}
    update(dt)
 }
 keys={}
 check(a.hit,'Ball stuck on cord')
 advance(.88,dt)
 return a.good
}
tests.bilbo=()=>{
 const a=tryTurner()
 const catchAt=[.545,.751,.423,.874]
 for(let i=0;i<5;i++){
   check(tossOnce(a,catchAt[i%4])===i+1,'Missed catch '+(i+1))
   hearAll()
 }
 check(lineHistory.has('toyThree')&&lineHistory.has('toyFive'),'No reaction to record')
 check(!tossOnce(a,.1),'Weak toss counted')
 hearAll()
 check(lineHistory.has('toyLose'),'Missing reset')
 check(!tossOnce(a,.65),'Caught away from rim')
 check(tossOnce(a,.67,-1,.01667,.118),'Sliding cup failed')
 hearAll()
 for(let i=0;i<8;i++)check(tossOnce(a,catchAt[i%4],0,i<4?.0333:.0644)===i+2,'Slow refresh '+i)
 endActivity()
 hearAll()
 check(lineHistory.has('toyTomorrow')&&lineHistory.has('toyTell')&&journey.comments.toyRecord===9,'No saved record')
 halfDoors.answer(halfDoors.list.find(r=>r.key==='matt'))
 hearAll()
 check(lineHistory.has('toyChild'),'No second visit')
}


function aCup(j){
 const a=activity
 check(a&&a.kind==='cups','No cup')
 a.hand.x=(j-1)*.64;a.onAim()
 check(a.slot===j,'Reached for wrong cup')
 pressGameKey({code:'KeyE',preventDefault(){}})
 releaseGameKey('KeyE')
}


function testClem(leak){
 const r=frontStep('clem'),q=journey.comments
 const {b,root,sill}=r
 attn(b.x-.264,root.position.z-.228,.076,b.y+sill+.105)
 const a=activity
 check(a?.kind==='cups'&&a.slot===2,'Did not reach the cup under the hand')
 advance(.82,.018)
 keys.KeyA=true;advance(.646,.033);keys={}
 check(a.slot===0,'A ignored')
 for(let j of [0,1,2]){
    aCup(j)
    advance(.676,.021)
 }
 check(a.state==='choose','No choice')
 hearAll()
 check(lineHistory.has('cupFill'),'Unasked choice')
 aCup(leak?0:2)
 advance(4.96,.02)
 hearAll()
 if(leak){
    check(activity===a&&a.state==='listen'&&q.cupWet&&q.cupTries===1&&!q.cupKept,'No leak/shuffle')
    check(lineHistory.has('cupLeak')&&lineHistory.has('cupChange'),'No recognition')
    for(let j of [2,2,0,1,0]){aCup(j);advance(.649,.032)}
    advance(3.94,.04);hearAll()
 }
 check(!activity&&q.cupKept&&lineHistory.has('cupSick')&&q.cupTries===(leak?2:1),'Cup will not hold water')
 if(!q.plateBed){
    halfDoors.answer(r);hearAll()
    check(q.cupHead&&lineHistory.has(q.plateSeen?'cupKnow':'cupHead'),'Clem did not give directions')
 }
 return r
}
tests.cups=()=>{testClem(true)}
tests.cupKeeps=()=>{testClem(false)}


function handleDella(r){
 const {b,sill,root}=r
 attn(b.x,root.position.z-.209,.092,b.y+sill+.066)
 const a=activity
 check(a?.kind==='dish','Could not reach the dish')
 advance(.977,.019)
 return a
}
function lookForWire(r,slow=false){
 const a=handleDella(r)
 if(slow)hearAll()
 const use=()=>{pressGameKey({code:'KeyE'});releaseGameKey('KeyE')}
 use();advance(.82,.024)
 check(a.stage==='back'&&a.stitch===1,'Wrong side up')
 if(slow){
    hearAll()
    use();advance(1.11,.018);hearAll()
    check(!!activity&&!journey.comments.plateBed,'False positive wire')
    keys.KeyA=true;advance(.79,.036);keys={}
    check(a.stage==='front','Cannot turn over')
    keys.KeyD=true;advance(.937,.032);keys={}
 }
 keys.KeyS=true;advance(.399,.031);keys={}
 check(a.stitch===2,'Third twist out of reach')
 use();advance(5,.027)
 hearAll()
 check(!activity&&journey.comments.plateBed&&lineHistory.has('plateDare'),'No account of breakage')
}
function refused(){
 const r=frontStep('della')
 handleDella(r)
 pressGameKey({code:'Space',preventDefault(){}})
 releaseGameKey('Space')
 advance(1.24);hearAll()
 check(!activity&&!journey.comments.plateBed,'Wrong side should be a mystery')
 return r
}
function neighborCall(r){
 const {b}=r
 if(dist(b.x,b.z)>3||!r.open)return frontStep(r.key)
 attn(b.x,b.z-.134,.16,b.y+1.516)
 hearAll()
 return r
}
tests.dish=()=>{
 const r=refused()
 check(lineHistory.has('plateEarly')&&!lineHistory.has('plateShut'),'Assumed work in the yard')
 lookForWire(r,true)
 check(!lineHistory.has('plateWhere'),'Guessed the visit to the other house')
 neighborCall(r)
 check(lineHistory.has('plateBoil'),'No return visit')
}
tests.clue=()=>{
 const c=testClem(false)
 journey.comments.pigTied=true
 const r=frontStep('della')
 check(lineHistory.has('plateSent')&&!lineHistory.has('plateWhy'),'Did not get the lead')
 lookForWire(r)
 check(lineHistory.has('plateWhere'),'No message to Clem')
 neighborCall(c)
 check(lineHistory.has('cupOld2'),'Not asked to go back')
 neighborCall(r)
 check(lineHistory.has('plateBroom')&&!lineHistory.has('plateGate'),'Forgot the gate')
}
tests.bed=()=>{
 const r=frontStep('della')
 lookForWire(r)
 const c=frontStep('clem')
 neighborCall(c)
 check(lineHistory.has('cupFew4')&&!lineHistory.has('cupHead'),'No memory of break')
 neighborCall(r)
 check(lineHistory.has('plateWing')&&lineHistory.has('plateGate'),'No bird')
}
tests.loopChair=()=>{
 tipWool(true,true)
 check(journey.comments.loopChair&&lineHistory.has('loopLet'),'No farewell after joke')
}


tests.padDoors=()=>{
 const pad=gamepadSession()
 const r=theRedHouse(true)
 const a=activity
 let switched=false
 for(let j=0;j<671&&activity;j++){
    const {tip,stage}=a
    const pull=stage==='wind'?tip:0
    if(stage==='decide')switched=true
    pad(stage==='knot'?[7]:stage==='decide'?[1]:[],[pull,0,0,0],.0666)
 }
 pad()
 check(!activity&&switched&&journey.comments.loopDeclined,'Could not leave with pad')
 const cups=frontStep('clem')
 const {b,sill,root}=cups
 attn(b.x,root.position.z-.228,.08,b.y+sill+.105)
 advance(.786)
 const c=activity
 for(const j of [1,0,2,2]){
    for(let i=0;i<42&&c.slot!==j;i++)pad([],[0,0,Math.sign(j-c.slot),0],.033)
    check(c.slot===j,'Cup aim with right stick')
    pad([7]);pad([],undefined,.536)
 }
 advance(4.186);hearAll()
 check(!activity&&journey.comments.cupKept,'Cup with pad')
 const d=handleDella(frontStep('della'))
 pad([0]);pad([],undefined,.836)
 pad([],[0,1,0,0],.433)
 check(d.stage==='back'&&d.stitch===2,'Third stitch with pad')
 pad([7]);pad([],undefined,4.256)
 check(!activity&&journey.comments.plateMoved&&!journey.comments.plateBed,'Premature reply')
 hearAll()
 check(!activity&&journey.comments.plateBed,'Plate with pad')
 const m=tryTurner()
 pad([7],undefined,.55);pad([],undefined,.81)
 check(m.good===1,'Trigger for toy')
 pad([1]);pad()
 check(!activity,'Cannot leave')
}


tests.interruptedDoor=()=>{
 const q=journey.comments
 const d=frontStep('della')
 const a=handleDella(d)
 hearAll();a.useKey();advance(.85);hearAll()
 a.hand.y=-.71;a.onAim();a.useKey();advance(.823,.017)
 check(q.plateMoved&&!q.plateBed,'Learned the answer before she spoke')
 endActivity()
 travelTo(-169,16);advance(.4)
 check(!listening(),'Doorstep voices followed Boston')
 const c=frontStep('clem')
 neighborCall(c)
 check(!q.cupFew&&!lineHistory.has('cupFew'),'Quoted someone we left')
 neighborCall(d)
 check(q.plateBed&&lineHistory.has('plateDare'),'Della did not pick up where we stopped')
 neighborCall(c)
 check(q.cupFew&&lineHistory.has('cupOld2'),'Returned with no question')
}


function fordSight(spec){
 const [progress=18.356,slope=-.24,heading=-.323,run=0,offset=0,age=3.6,pull=0,sub=1.711]=spec.split(':').map(Number)
 riverPosition(ford(-progress)+offset,-progress,21.81)
 yaw=heading;pitch=slope
 pass=progress<32?0:progress<61?1:2
 swept=1;riverClock=1+age-sub;oarWatch.bump=0
 sea=.151;journey.kits.strong=false
 keys=run?{KeyW:true}:{}
 toggleDive()
 const d=clamp(pull,0,sub)
 advance(sub-d,.021)
 if(d){pressGameKey({code:'KeyE'});advance(d,.0167)}
 keys={}
 hush();render()
 return [phase,dive,pass,riverClock-swept,sea,height(x,z),C.position.y,x,z,staff.visible,bedGrip.inspect()]
}


// Match the shaft as held in camera space against the actual bed in
// world space. A painted, camera-locked stick cannot satisfy this check.
function plantAt(w=0,angle=-.32,dt=.0166667,v=-12){
 riverPosition(ford(v)+w,v,21.81)
 yaw=angle;pitch=-.33;journey.kits.strong=false
 toggleDive()
 advance(.643,dt)
}
function feelBed(){
 const q=bedGrip.inspect()
 const tip=staff.localToWorld(staff.userData.wood.position.clone().add(new V(...q.last)))
 const delta=tip.distanceTo(new V(...q.end))
 const dh=q.hit[1]-height(q.hit[0],q.hit[2])
 return {...q,delta,dh}
}
tests.pole=()=>{
 const results=[]
 // Save the dry state of both hems and both shirt sleeves. A fixed
 // roughness from the older costume missed three of the four pieces.
 const cloth=bedGrip.sleeves.flatMap(cuff=>cuff.children.slice(0,2).map(m=>{
    const {material}=m
    return {material,color:material.color.clone(),roughness:material.roughness}
 }))
 for(let dt of [1/60,1/15]){
    plantAt(0,-.32,dt)
    pressGameKey({code:'KeyE'})
    advance(1,dt)
    let q=feelBed()
    check(cloth.length===4&&cloth.every(({material,color,roughness})=>
       material.color.r<.74*color.r&&material.roughness<roughness-.09),'Dry sleeve under water')
    check(q.steady&&q.lifting>.952&&q.seated&&q.down&&!q.stone,'No purchase '+JSON.stringify(q))
    check(q.delta<.001&&abs(q.dh)<.001,'Detached tip '+JSON.stringify(q))
    const anchored=new V(...q.end)
    pitch=.45;advance(.763,dt)
    q=feelBed()
    check(q.steady&&q.delta<.001&&anchored.distanceTo(new V(...q.end))<.0003,'Shifted while looking up '+JSON.stringify(q))
    advance(3.804,dt)
    check(dive&&air>.268&&air<.511,'Time under water '+[dive,air])
    results.push([dt,air,q.delta])
    advance(.771,dt);releaseGameKey('KeyE')
    check(winded&&!dive&&bedGrip.atRest()===0,'Held too long')
    advance(.681,dt)
    check(staff.userData.cuff.scale.y===1&&staff.userData.wood.position.length()<.001,'Sleeve stayed down')
 }
 plantAt(3.25,-1.57)
 pressGameKey({code:'KeyE'});advance(.97)
 let wet=feelBed()
 check(!wet.steady&&wet.seated&&wet.lifting===0,'Mud held '+JSON.stringify(wet))
 releaseGameKey('KeyE');advance(.522)
 check(!bedGrip.inspect().seated,'Could not replant')
 plantAt(.04,-.3)
 pressGameKey({code:'KeyE'});advance(.98)
 check(bedGrip.inspect().steady,'No steady')
 keys.KeyW=true;advance(.067);keys={}
 check(!bedGrip.inspect().steady&&!bedGrip.inspect().down,'Walking stayed planted')
 advance(.63);pressGameKey({code:'KeyE'});advance(.881)
 check(bedGrip.inspect().steady,'No second plant')
 yaw+=1.531;advance(.139)
 check(!bedGrip.inspect().steady,'Hard turn dragged the bed')
 releaseGameKey('KeyE');surfaceNow()
 resetFord()
 check(cloth.every(({material,color,roughness})=>
    material.color.equals(color)&&abs(material.roughness-roughness)<.0001),'Wet after reset')
 plantAt(.25,-1.73,1/60,-21)
 pressGameKey({code:'KeyE'});advance(.787)
 const ledge=feelBed()
 check(ledge.stone&&ledge.shorter>.1&&ledge.delta<.001&&ledge.steady,'Missed ledge '+JSON.stringify(ledge))
 releaseGameKey('KeyE');surfaceNow();advance(.621)
 check(staff.userData.wood.position.length()<.001,'Pole did not return')
 return {results,ledge:ledge.shorter}
}
tests.underPad=()=>{
 const pad=gamepadSession()
 plantAt(.26)
 pad([7],undefined,.917)
 check(bedGrip.inspect().steady,'Trigger failed')
 pad([],undefined,.501)
 check(!bedGrip.inspect().seated,'Trigger stuck')
 pad([0],undefined,.784)
 check(bedGrip.inspect().steady,'South button failed')
 pad([1]);pad()
 check(!dive&&!bedGrip.atRest(),'Failed to surface')
 pad([1]);pad([7],undefined,1.013)
 check(dive&&bedGrip.inspect().steady,'Failed to return')
 pad(null,undefined,.998)
 check(paused&&!keys.KeyE&&dive,'Disconnect must pause the crossing')
 const breath=air
 $('go').click();advance(.42)
 check(!paused&&!bedGrip.inspect().down&&air>breath-.46,'Stayed planted on resume')
}
tests.dipSet=()=>{plantAt();action=null}
tests.dipHeld=()=>{
 check(holding&&bedGrip.inspect().down,'Pointer failed')
 advance(.838,.031)
 check(bedGrip.inspect().steady,'Plant not held')
}
tests.dipEnd=()=>{
 advance(.736)
 check(!holding&&!bedGrip.inspect().down&&!bedGrip.inspect().seated,'Release failed')
 surfaceNow()
}

tests.oneMemory=()=>{
 phase=4;enterTogether()
 for(let p of afterVisits)tale(p.id).complete=true
 tests.supperCut()
 recallEach(['gable'])
 check(stillToTell(),'No choice to leave the others until tomorrow')
 tests.passAtHome();tests.stay()
 check(Object.keys(journey.shared).join(',')==='gable','Recited the other stories')
}

function beginSkids(day=0,act=true){
 if(activity)endActivity()
 inPrologue=false;phase=0;night=0
 journey.day=day;journey.session=100;delete journey.dryGoods
 dryFreight.info.day=-33
 room="";keys={};holding=false;hush();startSim();ambientDue=time+32
 hideGround();light()
 travelTo(150.623,-4.222,-HALF,-.364);advance(.611)
 const o=dryFreight.info
 check(o.root.visible&&o.open,'Missing rack!')
 let item=o.casks[dryFreight.request()-1]
 if(act){
    attn(151.765,item.v,.077)
    check(activity?.kind==='falls','Wrong cask '+[day,dryFreight.request(),voiceId])
 }
 return o
}
function descent(a,t=16,soft=false,max=.021,pad=null){
 let pressed=false,wait=0
 for(let i=0;i<t/max&&activity;i++){
    if(a.t>t)break
    const at=a.hang,p=Math.min(...a.s)/a.o.run
    const stop=soft&&p>.862&&Math.max(...a.v)>.233&&at==null
    const brake=at===null&&soft&&p>.819&&a.v[0]+a.v[1]>.595
    const release=at===null||(time-a.lastBump>.778)
    if(pad)pad(brake||stop?[0]:[],[!release||at==null?0:at===0?-.95:.95,0,0,0],max)
    else{
       keys={KeyA:release&&at===0,KeyD:release&&at===1,KeyE:brake||stop}
       update(max)
    }
 }
 keys={}
 return [a.hang??'-',sizes(a.s),sizes(a.v),a.snags,+a.t.toFixed(2),a.o.log]
}
function skidScene(spec){
 const [t=-1,day=0,style=0]=spec.split(':').map(Number)
 const o=beginSkids(day,t>=0)
 const a=activity
 let info=[]
 if(t>=0){
   hush()
   if(style===1)advance(t,.01667)
   else info=descent(a,t,!!style)
 }else if(t===-2){
   travelTo(150.253,-1.39,-2.618,-.212);advance(.167)
 }else if(t===-3){
   travelTo(151.135,-5.93,-.612,-.231);advance(.192)
 }
 render()
 return [time,voiceId,info]
}
tests.controlFall=()=>{
 const o=beginSkids(0)
 const a=activity
 const result=descent(a,28,true)
 check(!activity&&o.log&&o.log.impact==='even','Stalled load '+JSON.stringify(result))
 return result
}
tests.burst=()=>{
 const o=beginSkids(1)
 const a=activity
 const result=descent(a,23)
 check(!activity&&o.log&&o.log.impact==='cloud','Should spill '+JSON.stringify(result))
 return result
}

function streetLoad(query='0'){
 const [i,d=3,y=1,p=.45,mode=0,h=1.57,t=.341]=query.split(':').map(Number)
 beginSkids(0,false)
 const b=porters.all[i],g=b.g
 b.progress=p*b.len
 Object.assign(b,{blocked:0,rest:0,turn:0,push:1,rate:1})
 g.gaze=0;b.burden.visible=true
 travelTo(...b.start)
 advance(.018)
 const a=(g.x+b.u)/2+.22*sin(g.yaw),w=(g.z+b.v)/2+.22*cos(g.yaw)
 const aim=g.yaw+y
 const u=a+d*sin(aim),v=w+d*cos(aim)
 travelTo(u,v,aim,0)
 advance(t,.016667)
 let Y=underfoot(g.x,g.z)+.949
 if(mode===1)Y+=.38
 const A=(g.x+b.u)/2,V=(g.z+b.v)/2
 travelTo(u,v,Math.atan2(u-A,v-V),Math.atan2(Y-underfoot(u,v)-h,hypot(u-A,v-V)))
 if(h<1.3)crouch=true
 advance(.05,.01667)
 C.position.y=underfoot(x,z)+h
 C.updateMatrixWorld()
 render()
 return {x:g.x,z:g.z,yaw:g.yaw,rate:b.rate,lift:underfoot(b.u,b.v)-underfoot(g.x,g.z),vis:g.group.visible,p:[x,z],free:free(x,z)}
}

tests.wheels=()=>{
 beginSkids(0,false)
 const report=[]
 for(let b of porters.all){
    const {g}=b
    let min=100,steep=0,steps=0,worst=null,turn=0,stuck=null
    const p=b.progress/b.len
    const u=b.u-3*cos(b.theta),v=b.v+3*sin(b.theta)
    travelTo(u,v,b.theta-HALF)
    // Two round trips. Model the full turn at a .05s interval, with no
    // camera pointed at either of the two stops.
    travelTo(-153,99,0)
    b.progress=0
    const timeOut=b.len*4.8+68
    let laps=0
    for(let q=0;q<timeOut;q+=.05){
       porters.tick(.05,false)
       let k=b.push
       if(k!==turn){turn=k;laps++}
       if(laps>=6)break
       if(!free(g.x,g.z)||!free(b.u,b.v))stuck??=sizes([g.x,g.z,b.u,b.v])
       const slope=abs(underfoot(g.x,g.z)-underfoot(b.u,b.v))
       if(slope>steep){steep=slope;worst=sizes([g.x,g.z])}
       min=Math.min(min,roadAt(g.x,g.z)[0]);steps++
    }
    report.push([g.key,laps,Math.round(steep*100),worst,stuck])
 }
 check(report.every(v=>!v[4]&&v[1]>4),'Road '+JSON.stringify(report))
 return {report}
}
tests.clearing=()=>{
 beginSkids(0,false)
 const b=porters.all[0],{g}=b
 journey.comments={};hush();ambientDue=time-.2
 travelTo(b.u,b.v-1.22,0,-.19)
 advance(.92,.01667)
 check(b.blocked>.6&&journey.comments.bblClear&&b.rate===0,'Clear '+[b.blocked,b.rate,voiceId,x,z,b.u,b.v])
 const old=b.v
 check(porters.under(b.u,b.v-.478),'Nothing stops the wheel')
 travelTo(g.x-1.87,g.z,-HALF,-.174)
 hearAll()
 advance(1.84)
 check(b.v<old&&journey.comments.bblMake,'Why wait '+[b.rate,b.v,old,voiceId])
 travelTo(g.x-1.7,g.z,-HALF,-.134)
 attn(g.x,g.z);hearAll()
 check(journey.dryGoods?.solAsked,'No message for Kipp')
 travelTo(g.x-1.7,g.z,-HALF,-.124);attn(g.x,g.z);hearAll()
 check(journey.comments.bblBreak,'No reply')
 travelTo(g.x-1.7,g.z,-HALF,-.124)
 update(.01)
 check(wayfarer.ask(),'No directions')
 advance(3.45)
 check(g.led&&g.led.phase==='point'&&g.led.arm!=null,'Hands '+[g.led?.phase,g.led?.arm,voiceId])
 advance(13)
 check(!g.led,'Stuck pointing')
 journey.day=2;advance(.02)
 check(!porters.all.some(b=>b.g.group.visible),'Sunday')
}
tests.wheelTalk=()=>{
 beginSkids(0,false)
 journey.brigade={day:0,saved:true,helped:true}
 journey.dryGoods={0:{which:2,impact:'cloud',angle:0}}
 for(let t of ['grist','wash','sail'])tale(t).complete=true
 journey.comments={}
 const log=[]
 for(let b of porters.all){
    const {g}=b
    if(!b.i)b.progress=13.02
    travelTo(g.x+1.94*cos(g.yaw),g.z-1.94*sin(g.yaw),g.yaw+HALF,-.18)
    ambientDue=time+19
    attn(g.x,g.z)
    advance(.11)
    log.push(voiceId)
    check(activeFace===g,'Face '+[activeFace?.key,g.key,voiceId])
    hearAll()
    if(!b.i){attn(g.x,g.z);advance(.1);log.push(voiceId);hearAll()}
 }
 check(log.join(' ')==='bblPaid bblHard trayBrown trayHarm trayGrist trayRinse trayRig','Reaction '+log)
 return {log}
}

tests.fairway=()=>{
 beginSkids(0,false);travelTo(-113,73)
 const report=porters.all.map(b=>[b.g.key,999])
 // Follow two uninterrupted circuits without fast travel between
 // corners. Force all moving collisions on even when not visible.
 const cams=roadCarts.map(d=>d.root.visible)
 for(let j=0;j<10900;j++){
    const dt=.08
    for(let d of roadCarts){
       d.root.visible=true
       d.s=(highRoad.len+d.s+d.dir*dt*(d.speed=3.488))%highRoad.len
       const {u,v,angle}=progressOf(d,0)
       d.u=u;d.v=v
       const t=progressOf(d,drayLength)
       d.yaw=Math.atan2(u-t.u,v-t.v)
    }
    porters.tick(dt,false)
    for(let b of porters.all){
       for(let d of roadCarts)if(hypot(d.u-b.u,d.v-b.v)<8){
          const {g}=b
          for(let k=0;k<4;k++){
             const u=g.x+(b.u-g.x)*k/3,v=g.z+(b.v-g.z)*k/3,s=gapToCart(d,u,v)
             if(report[b.i][1]>s)report[b.i]=[g.key,+s.toFixed(3),k,sizes([u,v,d.u,d.v,b.progress,b.rate,b.rest,b.turn])]
          }
       }
    }
 }
 check(report.every(t=>t[1]>.374),'Near miss '+JSON.stringify(report))
 return {report}
}

tests.loading=()=>{
 const o=beginSkids(0,false)
 attn(151.765,o.casks[0].v,.114)
 advance(.149)
 check(!activity&&voiceId==='bblOne','Should have heard one, '+voiceId)
 hearAll()
 attn(151.765,o.casks[2].v,.112)
 advance(.149)
 check(!activity&&voiceId==='bblThree','Should have heard three, '+voiceId)
 hearAll()
 attn(151.765,o.casks[1].v,.112)
 const a=activity
 advance(.79)
 check(a?.kind==='falls'&&a.item.body.position.x>152.13,'Took the wrong one')
 activityKey('Space')
 advance(.082)
 check(!activity&&!o.log&&!o.work&&a.item.foot.visible&&voiceId==='bblQuit','Interrupted '+voiceId)
 hearAll()
 attn(151.765,a.item.v,.112)
 const t=activity
 let status=descent(t,32,true)
 check(!activity&&o.log?.impact==='even'&&t.snags<=2,'Snag '+JSON.stringify(status))
 hearAll()
 advance(.11)
 check(action&&abs(normTurn(yaw-Math.atan2(x-o.kipp.x,z-o.kipp.z)))<.176,'Lost her '+[yaw,pitch,x,z,o.kipp.x,o.kipp.z])
 use();hearAll()
 const h=journey.dryGoods
 check(h.risked&&h.refused&&!h.covered,'Never asked '+JSON.stringify(h))
 update(.01)
 use();hearAll()
 check(h.covered,'She never answered')
 window.testSaves=true
 try{
   saveWalk(true);const saved=readWalk()
   check(saved&&soundRecord(saved),'Invalid saved game')
   journey.dryGoods={};update(.07)
   check(!o.log,'Rack did not reset')
   resumeWalk(saved);advance(.217)
   check(o.log?.impact==='even'&&journey.dryGoods.covered&&journey.dryGoods.refused&&dist(150.623,-4.222)<.03,'Lost her at reload '+[x,z,o.log?.impact])
   check(o.casks[1].body.position.x>155&&o.casks[1].body.visible&&!o.casks[1].foot.visible,'Flour came back')
 }finally{window.testSaves=false}
 journey.day=1;advance(.29)
 check(o.day===1&&!o.log&&dryFreight.request()===3&&o.casks.every(c=>c.body.visible&&c.foot.visible),'Reset')
 attn(151.765,o.casks[2].v,.112)
 check(activity?.kind==='falls','Second order')
 hush();advance(4.41)
 activityKey('Space')
 check(!activity&&!o.log&&o.casks[2].foot.visible,'Unload')
 return {h}
}
tests.padFall=()=>{
 const o=beginSkids(1)
 const a=activity
 const pad=gamepadSession()
 const result=descent(a,39,true,1/60,pad)
 check(!activity&&o.log?.impact==='even','Pad '+JSON.stringify(result))
 pad(null)
 return result
}
tests.mouseFall=()=>{
 const o=beginSkids(0),a=activity
 const dt=.01667
 const snags=new Set()
 for(let i=0;i<dt**-1*33&&activity;i++){
    const {hang,v,s}=a
    const brake=Math.min(...s)>.814*o.run&&v[0]+v[1]>.47
    if(hang!=null)snags.add(hang)
    const live=hang!=null&&time-a.lastBump>.869
    holding=live||brake
    benchCursor({clientX:innerWidth*(live?(hang?.753:.241):.5),clientY:.736*innerHeight})
    update(dt)
 }
 holding=false
 check(!activity&&o.log?.impact==='even'&&snags.size===2,'Mouse '+JSON.stringify([a.hang,o.log,[...snags]]))
 return {impact:o.log}
}


function withToby(d=1.683,side=-.56,day=0){
 if(activity)endActivity()
 inPrologue=false;phase=0;night=0
 journey.day=day;journey.session=100;delete journey.papers
 room='';keys={};holding=false;hush();startSim();ambientDue=time+18
 hideGround();light()
 const b=eightDollars,g=b.toby
 travelTo(g.x+d*sin(side),g.z+d*cos(side),side,-.231);advance(.47)
 return b
}
function tobyScene(code){
 const [stage,t=.389,d=1.721,side=-.69,flag=0]=code.split(':').map(Number)
 if(stage===12){const b=catchClip();advance(t,.01667);render();return b.log()}
 const b=withToby(d,side)
 const h=b.log()
 if(stage>=1){
    const g=b.toby
    if(stage<9&&stage>=3){h.loose=true;h.taken=7;h.day=0;h.mark=flag}
    const v=b.book.root.position
    attn(v.x,v.z,.098)
    check(activity?.kind==='leather','No book '+[activity?.kind,x,z,v.x,v.z])
    const a=activity
    hush()
    if(stage!==1&&stage!==3){
       advance(.71)
       a.useKey()
       if(stage>=5&&stage<9){
          advance(.913)
          a.useKey()
          if(stage>5){
             advance(.945)
             a.useKey()
          }
       }
    }
    if(stage>8){
       advance(1.37);hush()
       if(stage===9)travelTo(29.04,108.72,Math.atan2(-3.35,1.38),-.439)
       if(stage===10)travelTo(44.27,105.61,.199,-.706)
       if(stage===11)travelTo(43.22,108.09,-.91,-.221)
    }
    advance(t,1/60)
 }
 render()
 return {stage,h,a:activity?.kind,phase:activity?.stage,slips:b.wind.slips.map(s=>sizes(s.root.position.toArray()))}
}

function leatherCatch(b){
 const p=b.book.root.position
 attn(p.x,p.z,.111)
 const a=activity
 check(a?.kind==='leather','No leather '+[p.x,p.z,voiceId])
 advance(.683)
 pressGameKey({code:'KeyE',preventDefault(){}});releaseGameKey('KeyE')
 advance(1.646)
 check(!activity&&b.log().loose,'No flight')
}
function turnTuck(b,skip=false,pad=null){
 const p=b.book.root.position
 function push(){pressGameKey({code:'KeyE',preventDefault(){}});releaseGameKey('KeyE')}
 attn(p.x,p.z,.116)
 const a=activity
 check(a?.kind==='leather'&&!a.starting,'Not in hand '+[voiceId,p.x,p.z,x,z,activity?.kind,b.wind.busy()])
 if(!skip)hearAll()
 advance(.714)
 if(pad){pad([],[-1,0,0,0],.33);pad([],[],.098)}
 else if(skip)push()
 else{
    benchCursor({clientX:innerWidth*(1+a.grip.x)*.5,clientY:innerHeight*(1-a.grip.y)*.5})
    check(action,'No catch');use()
 }
 advance(.943)
 check(a.stage===1,'Cover '+a.stage)
 if(pad){pad([],[0,-1,0,0],.16);pad([],[],.09)}
 else push()
 advance(.956)
 if(!skip)hearAll()
 check(a.stage===2,'Wrong panel '+a.stage)
 if(pad){pad([],[0,1,0,0],.84);pad([],[],.09)}
 else if(skip)push()
 else{
    benchCursor({clientX:innerWidth*(1+a.grip.x)*.5,clientY:innerHeight*(1-a.grip.y)*.5})
    check(action,'No bottom edge')
    holding=true;use()
    for(let i=0;i<17;i++){
       benchCursor({movementX:-1,movementY:innerHeight*.013},true)
       update(.019)
    }
    holding=false
 }
 advance(1.317)
 check(a.unfold===1&&b.log().read,'Unfold '+[a.stage,a.unfold,b.log().read])
 if(!skip)hearAll()
 push();advance(.765)
 check(!activity,'Kept the clipping')
 hearAll()
}
tests.eight=()=>{
 const b=withToby(),g=b.toby,h=b.log()
 leatherCatch(b)
 const q=b.wind.slips[0].root.position
 const [u,v]=[32.194,108.182]
 go(u,v,.213,true);advance(1.524,.019)
 check(h.taken&1&&h.trod,'Not under foot '+[x,z,q.x,q.z,h.taken])
 go(34.245,109.187,.151);advance(1.485)
 check(h.taken&4,'Missed letter '+[x,z,h.taken])
 const a=b.sarah
 approach(a.x,a.z,1.847)
 advance(1.747)
 attn(a.x,a.z);advance(1.753)
 check(h.taken===7,'The bill '+[h.caught,h.taken,voiceId,x,z])
 approach(g.x,g.z,1.699);hearAll()
 turnTuck(b)
 check(h.foldHeard&&h.mark===1&&h.gave,'Unfold '+JSON.stringify(h))
 for(let i=0;i<4&&!h.done;i++)talk(g.key)
 check(h.done,'He was still there '+[voiceId,JSON.stringify(h)])
 for(let i=0;i<6&&!h.sent;i++)talk(g.key)
 check(h.sent,'Perry '+JSON.stringify(h))
 check(soundRecord(packWalk()),'Save')
 return {h}
}
tests.eightLater=()=>{
 const b=withToby(),g=b.toby
 leatherCatch(b)
 advance(8.1)
 const rec=JSON.parse(JSON.stringify(packWalk()))
 resumeWalk(rec);advance(.29)
 const h=b.log(),p=b.wind.slips[0].root.position
 check(b.wind.slips[0].landed&&free(p.x,p.z+.659),'Can’t reach rail')
 go(p.x,p.z+1.503,.226)
 attn(p.x,p.z);advance(1.351)
 check(h.taken&1&&h.mark===2&&h.caught,'No clipping '+JSON.stringify(h))
 approach(g.x,g.z,1.698);hearAll()
 turnTuck(b,true)
 check(!h.foldHeard&&h.gave,'Gesture '+JSON.stringify(h))
 talk(g.key)
 check(h.chair&&h.taken!==7,'Cannot miss bill')
 return {h}
}
tests.eightPad=()=>{
 const b=withToby()
 const h=b.log()
 h.loose=true;h.taken=7;h.day=0
 advance(.61)
 const pad=gamepadSession()
 turnTuck(b,true,pad)
 pad(null)
 return h
}

function catchClip(){
 const b=withToby(.928,.129),p=b.book.root.position
 attn(p.x,p.z,.112)
 const a=activity
 advance(.654)
 a.useKey()
 advance(1.141,.016667)
 const item=b.wind.slips[0]
 const u=item.root.position
 check(!activity&&item.root.visible,'Missing newsprint')
 attn(u.x,u.z,.126)
 check(b.log().snatch&&b.log().taken===1,'Missed the clipping '+[x,z,voiceId,activity?.kind,b.log().taken])
 return b
}
tests.caughtByHand=()=>{
 const b=catchClip()
 advance(2.212)
 check(!b.wind.slips[0].root.visible&&!b.wind.busy(),'Still holding')
 journey.day=2;advance(.195)
 check(!b.toby.group.visible&&!b.sarah.group.visible&&!b.book.root.visible,'Sunday')
 return b.log()
}
tests.wordAtMarket=()=>{
 const b=withToby(1.6,-.323)
 journey.papers={taken:7,loose:true,read:2,sent:true,done:1,day:0}
 travelTo(125,44);advance(.437)
 talk('perry');talk('perry')
 check(journey.comments.lpMarket&&journey.comments.lpWind,'Two kinds of news')
}


function rideRoad(index,tm=.38,draw=true,near=4.24,y=1.61){
 if(activity)endActivity()
 inPrologue=false;phase=0;night=0
 journey.day=0;journey.session=100
 room='';keys={};holding=false;hush();startSim();ambientDue=time+18
 hideGround();light()
 const f=footTrade.visitors[index],i=f.path[0],angle=Math.atan2(f.path[1][0]-i[0],f.path[1][1]-i[1])
 Object.assign(f,{x:i[0],z:i[1],next:1,trail:[],wait:0,meeting:null,gaze:0,yaw:angle})
 if(f.partner)Object.assign(f.partner,{x:f.partner.path[0][0],z:f.partner.path[0][1],next:1,trail:[],wait:0,meeting:null,gaze:0,yaw:angle})
 const add=f.partner?.574:0
 travelTo(f.x+sin(angle)*near+cos(angle)*add,f.z+cos(angle)*near-sin(angle)*add,angle,-.131)
 advance(tm,.03333)
 if(draw){render();return [f.tag,f.x,f.z,f.group.visible,free(x,z)]}
 return f
}
function roadStreet(spec){
 const [k=0,t=.46,d=4.28]=spec.split(':').map(Number)
 return rideRoad(k,t,true,d)
}
tests.roadStops=()=>{
 rideRoad(0,.25,false)
 const all=footTrade.visitors
 const stops=[]
 for(const g of all)for(const [i,[u,v]] of g.path.entries()){
    if(!free(u,v))stops.push([g.extra,i,u,v])
 }
 check(!stops.length,'Obstruction '+JSON.stringify(stops))
 return {legs:all.map(g=>g.path.length).reduce((a,b)=>a+b)}
}


tests.roadMiles=()=>{
 rideRoad(0,.05,false)
 const people=footTrade.visitors
 journey.comments.westVisit=journey.day+1
 travelTo(-301,89)
 const t0=time,track=people.map(g=>({n:g.tag,legs:new Set(),far:0,worst:0,distance:0}))
 const apart=[]
 // Cover long routes and the return journey with the same dt as a walker
 // who is out of sight. At this scale even long intervals must stay solid.
 for(let tick=0;tick<3360;tick++){
    time=t0+.25*tick
    for(let i=0;i<people.length;i++){
       const g=people[i],q=track[i],u=g.x,v=g.z
       footTrade.far(g,.25)
       if(g.leader){
          const gap=hypot(g.x-g.leader.x,g.z-g.leader.z)
          q.worst=Math.max(q.worst,gap)
          if(gap>4.5)q.far++
          if(gap>4.5&&apart.length<2)apart.push([i,tick,...[g.x,g.z,g.leader.x,g.leader.z].map(Math.round)])
       }
       q.distance+=hypot(g.x-u,g.z-v)
       const [a,b]=g.path[(g.next+g.path.length-1)%g.path.length]
       if(hypot(a-g.x,b-g.z)<1.28)q.legs.add((g.next+g.path.length-1)%g.path.length)
    }
 }
 time=t0
 const results=track.map((q,i)=>[i,Math.round(q.distance),people[i].leader?[q.far,Math.round(q.worst)]:people[i].path.map((_,j)=>j).filter(j=>!q.legs.has(j))])
 check(results.every(([i,dist,s])=>dist>368&&(people[i].leader?s[0]<138:s.length<2)),JSON.stringify([results,apart]))
 return results
}


function visitWindow(code='0'){
 const [t=-1,v=0,help=1]=code.split(':').map(Number)
 rideRoad(0,.08,false)
 let b=footTrade.visiting
 const {u,y}=b.hatch.root.position,win=places.gaol.visitingBay
 const [a,k]=footTrade.visitors
 if(a.atWindow)Object.assign(a,{atWindow:false})
 Object.assign(a,{x:win,z:124.524,yaw:0,paceWay:0,next:18,trail:[]})
 Object.assign(k,{x:win+1.31,z:123.61,yaw:-.891})
 k.atWindow=false
 delete journey.comments.westVisit
 const pts=[
   [win-1.256,123.154,win,124.945,-.141],
   [win+.985,124.124,win,125.323,-.117],
   [win-1.226,124.58,win,125.217,-.187],
   [win-.768,124.701,win,125.263,-.34],
   [win+2.14,121.77,win+.243,124.336,-.124],
   [win-1.084,124.4,win,125.263,.131],
   [win-.792,124.58,win,125.18,.004]
 ]
 const [x0,z0,w,r,p]=pts[v]
 travelTo(x0,z0,Math.atan2(x0-w,z0-r),p)
 crouch=v>4
 startSim()
 check(b.begin(),'Did not begin')
 b.progress.age=t<0?5:6+t
 b.progress.lift=t<0?-1:6
 b.progress.help=!!help;hush()
 for(let i=0;i<22;i++){
    const clock=b.progress.age
    update(.021);b.progress.age=clock
 }
 render()
 return [a.next,a.yaw,free(x,z),a.gear.power.value.toArray(),y,b.hatch.note.position.toArray()]
}
function visitBaker(help=true){
 const a=rideRoad(0,.071,false),k=a.partner,b=footTrade.visiting
 Object.assign(journey,{jail:0,day:0})
 for(const item of [a,k]){item.atWindow=false;item.wait=time+.52}
 const u=places.gaol.visitingBay
 delete journey.comments.westVisit
 Object.assign(a,{x:u,z:124,yaw:0,next:18,trail:[]})
 Object.assign(k,{x:u+1.31,z:123.61,yaw:-.891})
 travelTo(u-1.261,123.469,Math.atan2(-1.261,-1.6),-.115)
 check(b.begin(),'No west window')
 hush();advance(6.96)
 check(lineHistory.has('pWayFirst')&&lineHistory.has('pWayLatch'),'No greeting or latch')
 if(help){
    attn(u,125.31,.151);advance(.6)
    check(b.progress.help&&journey.comments.helpHatch&&b.hatch.mine.visible,'The latch still sticks')
    advance(3.41)
 }else{
    advance(12.17)
    check(!b.progress.help&&!b.hatch.mine.visible,'Unasked help')
 }
 const fresh=()=>a.load.getObjectByName('dinner').visible&&!a.load.getObjectByName('crumbs').visible
 const crumbs=()=>!a.load.getObjectByName('dinner').visible&&a.load.getObjectByName('crumbs').visible
 check(fresh(),'Pie missing on the way in')
 check(!journey.jail&&a.load.visible&&b.hatch.hand.visible,'Reach '+[b.progress.age,b.progress.lift,a.load.visible])
 advance(5.3)
 check(!a.load.visible,'Basket left on ledge')
 advance(13.1)
 check(a.load.visible&&b.hatch.hand.visible&&b.hatch.note.visible&&b.hatch.roll.visible,'Empty hand')
 const record=JSON.parse(JSON.stringify(packWalk()))
 check(record.pie?.visit?.age>20,'No save')
 check(crumbs(),'Pie still there')
 advance(6)
 check(b.hatch.note.visible&&b.hatch.page.visible,'No list')
 if(help){resumeWalk(record);advance(.1)
    check(crumbs(),'Pie came back on reload')
    check(a.atWindow&&b.hatch.roll.visible&&b.hatch.note.visible,'Loaded too late or too early')
    advance(8)
 }
 advance(18.82)
 check(!b.visiting&&journey.comments.westVisit&&!!lineHistory.has('pWaySpare')===help,'Incorrect outcome '+JSON.stringify({...b.progress,t:time,help}))
 check(!b.hatch.note.visible&&!b.hatch.hand.visible&&a.load.visible,'Hands still on the shelf')
 check(crumbs(),'Pie back on the road')
 return {help,lines:[...lineHistory.keys()].filter(s=>String(s).startsWith('pWay'))}
}
tests.westTalk=()=>visitBaker()
tests.westWait=()=>visitBaker(false)


function withJoan(mode='follow'){
 toTheJail()
 const [a,k]=footTrade.visitors,v=footTrade.visiting
 const status=()=>JSON.stringify({t:Math.round(time),location:[x,z].map(Math.floor),to:a.next,visible:a.group.visible,following:v.following,at:v.visiting,d:Math.floor(dist(a.x,a.z)),
    joan:sizes([a.x,a.z]),ellis:sizes([k.x,k.z]),meta:[k.detour,k.meeting?.slice(0,2),k.nextLook,k.wait,dist(k.x,k.z),a.wait,a.gaze,!!a.acrossAisle,a.walkingSpeed],carts:muster.carts.filter(d=>d.root.visible&&hypot(a.x-d.u,a.z-d.v)<9).map(d=>[aheadOfCart(d,a.x,a.z),d.speed,d.u,d.v,d.yaw]),porter:porters.all.filter(o=>hypot(a.x-o.u,a.z-o.v)<9).map(o=>[o.u,o.v,o.g.tag]),tr:a.trail.slice(0,2),couple:footTrade.togetherNow(a),words:[...lineHistory.keys()].slice(-7)})
 check(a.group.visible&&dist(a.x,a.z)<11,'She left before the door opened '+status())
 approach(a.x,a.z,1.95)
 attn(a.x,a.z,.483)
 advance(.12)
 check(v.following,'No invitation '+status())
 if(mode==='break'){
    advance(36.5)
    check(!v.following&&lineHistory.has('pWayAfar')&&dist(a.x,a.z)>7,'No chance to drop out '+status())
    return {lost:dist(a.x,a.z)}
 }
 let wait=false,stuck=0,quit=false,leg=0,when=time
 const steps=[]
 for(let n=0;n<4366;n++){
    if(a.next!==leg){
       leg=a.next;steps.push([leg,Math.round(time-when)])
    }
    if(!v.following&&a.next<13)break
    if(v.visiting&&a.z>124.41)break
    const d=dist(a.x,a.z)
    if(d>1.76){
       if(blocked(x,z,a.x,a.z)||stuck>8){
          keys={}
          approach(a.x,a.z,1.706)
          stuck=0
       }else{
          yaw=Math.atan2(x-a.x,z-a.z);pitch=-.124
          keys={KeyW:1}
       }
    }else keys={}
    const oldX=x,oldZ=z
    advance(.066)
    if(keys.KeyW&&hypot(x-oldX,z-oldZ)<.003)stuck++
    else stuck=0
    if(!wait&&a.x>61){
       keys={};wait=true;advance(5.86)
       check(v.following,'Not waiting '+status())
    }
    if(!quit&&a.x>84&&mode==='reload'){
       quit=true
       const data=JSON.parse(JSON.stringify(packWalk()))
       check(data.pie?.talk!=null,'No walk recorded')
       resumeWalk(data);advance(.1)
       check(v.following,'Walk ended on load '+status())
    }
 }
 keys={}
 check(v.visiting,'Lost the family '+status()+JSON.stringify(steps))
 advance(.76)
 check(lineHistory.has('pWayTrial')&&lineHistory.has('pWayWhoIn')&&lineHistory.has('pWayStep')&&lineHistory.has('pWayOut'),'Who are they? '+status())
 check(lineHistory.has('pWayHome')&&lineHistory.has('pWayPie')&&lineHistory.has('pWayShut'),'Lost exchange '+status())
 const stopped=time
 approach(places.gaol.visitingBay-1.13,124.335,.37)
 advance(2.64)
 const u=places.gaol.visitingBay
 check(dist(u,125.3)<2.5,'The latch is out of reach '+status())
 attn(u,125.31,.168);advance(1.34)
 check(v.progress.help,'Bolt '+status())
 advance(45.47)
 check(!v.visiting&&lineHistory.has('pWaySpare')&&journey.comments.westVisit,'No news '+status())
 talk('keeper')
 check(journey.jail===2,'No way back to the main story '+status())
 return {walk:Math.round(stopped-when),steps,mode,lines:[...lineHistory.keys()].filter(s=>String(s).startsWith('pWay'))}
}
tests.joan=()=>withJoan()
tests.ellis=()=>withJoan('reload')
tests.leaveJoan=()=>withJoan('break')


function trafficJam(early){
 const g=rideRoad(6,.13,false)
 travelTo(85.76,108.95)
 g.recheck=0;g.between=null
 g.x=early?84.566:87.24;g.z=early?109.32:108.66
 const data=[[90.675,110.142],[88.633,108.186]]
 const teams=muster.carts.slice(0,2)
 const saved=teams.map(d=>[d.u,d.v,d.yaw,d.speed,d.root.visible])
 for(let i=0;i<2;i++){
    const d=teams[i];d.u=data[i][0];d.v=data[i][1]
    d.speed=0;d.root.visible=true;d.yaw=HALF
 }
 const start=time
 let min=99
 for(let n=0;n<227;n++){
    time+=.051
    const ok=early?passingWheel(g,.051):betweenTeams(g,.051)
    if(ok==null||!g.between)break
    if(early||time-start>.357)min=Math.min(min,...teams.map(d=>gapToCart(d,g.x,g.z)))
 }
 const away=teams.map(d=>gapToCart(d,g.x,g.z))
 check(Math.min(...away)>1.28&&min>.221,'Between teams '+[g.x,g.z,away,min])
 teams.forEach((d,i)=>{[d.u,d.v,d.yaw,d.speed,d.root.visible]=saved[i]})
 const seconds=time-start
 time=start
 return {seconds,away,min}
}
tests.ruts=()=>trafficJam(false)
tests.skirt=()=>trafficJam(true)


tests.earlyLight=()=>{
 const a=beginPilot()
 hush()
 Object.assign(a,{step:4,u:.379,v:-3.381,hand:3})
 converse('pWages2','pWages3','pWages4','pWages5','pWages6','pWatch')
 pilotAct();activityKey('KeyC')
 advance(3.21,.037)
 check(a.earlyLight==='pair'&&listening()&&!a.scanned,'Remember the two lights '+[a.earlyLight,a.scanned])
 const before=a.art.offing.sail.position.x
 yaw=-.443
 advance(9.436,.041)
 const side=a.art.offing.sail.position.x
 check(side<before-1.487&&a.earlyLight==='pair'&&listening(),'No passage during the talk')
 for(let i=0;i<480&&!a.scanned;i++)advance(.055)
 check(a.scanned==='pair','No reply with the glass turned away')
 yaw=.023;advance(31.3,.036)
 check(a.step===5&&lineHistory.has('seaLamp'),'Missed the bearing '+a.step)
 return {before,side,report:a.scanned}
}


tests.morningSight=()=>{
 tests.earlyLight()
 const a=activity,{pilot,distant,debris,ship}=a.art
 hush()
 const ray=new T.Raycaster(),dir=new V(),target=new V()
 ray.near=.03;ray.far=7
 function above(object,x,y){
    object.getWorldPosition(target)
    target.x+=x;target.y+=y
    return target
 }
 function clear(object,x,y){
    ray.set(C.position,dir.subVectors(above(object,x,y),C.position).normalize())
    const block=ray.intersectObject(pilot,true).find(hit=>{
       for(let node=hit.object;node;node=node.parent)if(!node.visible)return false
       return true
    })
    check(!block,'Obstructed bearing '+[object===distant?'canvas':object===ship?'oars':'spar',x,y,block?.distance])
    return target.project(C).x
 }
 const before=distant.position.z
 let sail,oars
 for(let frame=0;frame<200;frame++){
    update(.055)
    pilot.updateWorldMatrix(true,true)
    sail=clear(distant,0,6.25);oars=clear(ship,0,.75)
    clear(distant,-3,9);clear(distant,3,3);clear(debris,0,.46)
    check(sail<-.09&&sail>-.95&&oars>.25,'Sail to port, oars to starboard '+[sail,oars])
 }
 check(distant.visible&&debris.visible&&distant.position.z<before-3.6,'The sail should be moving away')
 function hold(object,y,seconds=1.68){
    const offset=above(object,0,y).sub(C.position)
    yaw=Math.atan2(-offset.x,-offset.z)
    pitch=Math.atan2(offset.y,hypot(offset.x,offset.z))
    advance(seconds,.017)
 }
 activityKey('KeyC')
 hold(distant,6.25,.296)
 hold(debris,.46,.189)
 check(!spoken.has('pWrong')&&!spoken.has('pDrift'),'Mistook a sweep for a sighting')
 activityKey('KeyC');advance(.12,.017)
 const lowering=C.fov
 activityKey('KeyC');advance(.095,.017)
 check(lowering>C.fov&&lowering<68&&!$('glass').hidden,'Glass lost on a partial lift')
 hold(distant,6.25)
 check(spoken.has('pWrong')&&!a.seen,'No response to the sail')
 hush();hold(debris,.46)
 check(spoken.has('pDrift')&&!a.seen,'No response to the spar')
 hush();hold(ship,.75)
 check(a.seen&&a.step===5,'The approaching boat should trigger the alarm')
 endActivity()
 beginPilot({step:5,u:.388,v:-3.395,hand:3,along:0,bite:0,yaw:.369,pitch:-.042})
 advance(.33,.03)
 check(above(activity.art.distant,0,6.25).project(C).x<-.09,'Restored the old obstructed bearing')
 return {sail,oars,bearings:1000}
}

function wellCamera(spec,draw=true){
 const [t=1,k=1,j=0]=spec.split(':').map(Number)
 if(activity)endActivity()
 inPrologue=false;phase=night=0;room=''
 journey.day=0;journey.session=12
 waterCup=false;helped=!!j
 hush();startSim();ambientDue=time+20
 hideGround();light()
 const w=wellWorks.units[k]
 w.fall=null // Isolated test starts with a fresh windlass.
 travelTo(w.u+.755,w.v+1.866,.263,-.486)
 advance(.081)
 if(t>=0){
   attn(w.u+.43,w.v+.756)
   check(activity?.kind==='windlass','Missing windlass')
   keys.KeyE=true
   advance(t,.038)
 }
 if(draw){render();return [activity?.kind,activity?.f,waterCup,w.cup.position.toArray(),free(x,z)]}
 return w
}
tests.windlass=()=>{
 for(let i=0;i<8;i++){
   const w=wellCamera('4.93:'+i,false)
   check(!activity&&waterCup&&free(x,z),'No water at well '+i)
 }
}
tests.crank=()=>{
 const w=wellCamera('1.1',false)
 keys={}
 advance(2.3)
 check(activity?.kind==='windlass'&&!waterCup,'Releasing the crank')
 const f=activity.f
 advance(.57)
 check(abs(f-activity.f)<.001,'Lost the ratchet')
 endActivity()
 check(!waterCup&&!activity,'Left with cup by mistake')
 update(.01)
 attn(w.u+1.366,w.v)
 check(activity?.kind==='windlass','No direct contact with crank')
 for(let j=0;j<6&&activity&&!activity.up;j++){advance(1);use()}
 advance(3.743)
 check(!activity&&waterCup,'Could not wind in stages')
}


function bucketCamera(spec,draw=true){
 const [t=-1,h=-1,c=-1]=spec.split(':').map(Number)
 wellCamera('-1:0:1',false)
 journey.brigade={day:0,helped:3,saved:true}
 let r=journey.comments
 delete r.sunReturned
 delete r.sunRetrieved
 travelTo(120.517,61.79,-.124,-.6)
 advance(.167)
 if(c>=0){
   r.sunRetrieved=true
   const g=streetHands.find(o=>o.key==='hannah')
   Object.assign(g,{x:119.152,z:61.981,yaw:1.211,wait:time+3})
   travelTo(119.169,63.989,0,-.144)
   advance(.361)
   attn(g.x,g.z)
   check(activity?.kind==='sunRays','Missing conversation with Hannah')
   advance(.936)
   if(c>0){use();advance(c)}
 }else if(t>=0){
   attn(120.558,60.771)
   check(activity?.kind==='ironHook','No hook')
   if(h<0)advance(t)
   else{
     advance(.931)
     keys.KeyA=true;advance(.913,.017);keys={}
     keys.KeyE=true
     update(.014);use()
     advance(t,.022)
     keys={}
     advance(h,.028)
   }
 }
 if(draw){render();return [activity?.kind,activity?.end?.toArray(),activity?.heading,x,z,r.sunRetrieved]}
}
tests.fifteen=()=>{
 bucketCamera('1',false)
 const c=journey.comments
 keys.KeyE=true;use();advance(1);keys={};advance(.74)
 check(!c.sunRetrieved&&activity?.tries===1,'Could not miss')
 keys.KeyA=true;advance(.91);keys={};advance(.821)
 keys.KeyE=true;use();advance(1);keys={};advance(3.617)
 check(c.sunRetrieved&&!activity,'Missed bail, keyboard')
 hearAll()
 const record=JSON.parse(JSON.stringify(packWalk()))
 resumeWalk(record)
 update(.1)
 const post=journey.comments
 check(post.sunRetrieved&&!post.sunReturned,'Forgot the sun')
 const near=k=>{
    let g=streetHands.find(o=>o.key===k)
    travelTo(g.x,g.z+1.79,0,-.164);attn(g.x,g.z)
    return g
 }
 near('giles')
 hearAll()
 check(post.wdFound&&lineHistory.has('wdTruth'),'No Giles admission')
 near('perry')
 hearAll()
 check(post.wdCarry,'Perry did not know the sun')
 near('hannah')
 hearAll()
 check(activity?.kind==='sunRays'&&!post.sunReturned&&lineHistory.has('wdLittle'),'No chance to turn it')
 use();advance(2.083);hearAll();advance(.91)
 check(!activity&&post.sunReturned&&secondSun.homePail.visible&&lineHistory.has('wdNo'),'No handoff')
 near('giles')
 hearAll();near('hannah');hearAll()
 check(post.wdLastG&&post.wdGrin,'No answer')
}
tests.hookMouse=()=>{
 bucketCamera('1',false)
 const target=secondSun.hitch.clone().add(wellWorks.units[0].body.position).project(C)
 benchCursor({clientX:(target.x+1)*innerWidth/2,clientY:(1-target.y)*innerHeight/2})
 advance(.492)
 holding=true;update(.016);use();advance(.536)
 holding=false;advance(3.917)
 check(journey.comments.sunRetrieved&&!activity,'Missed handle with pointer')
}
tests.findHook=()=>{
 bucketCamera('-1',false)
 const c=journey.comments
 const g=streetHands.find(o=>o.key==='giles')
 talkTo(g);hearAll()
 check(c.coalLost&&lineHistory.has('wdLook'),'Giles gave no clue')
 const h=streetHands.find(o=>o.key==='hannah')
 talkTo(h);hearAll()
 check(c.wdHelp,'No hint from Hannah')
 attn(120.558,60.771);advance(1.18);endActivity()
 check(!activity&&!c.sunRetrieved,'Left well early')
}


// Decode the actual embedded performances at device rate with the same
// pause edits as live play. Use a separate page. No sounds reach the speakers.
window.checkRecordings=async(rate=48000)=>{
 const before=audio,fail=[],drift=[],roles=new Set(),durations=[]
 const parts=[...baseAudio.keys(),...Object.keys(spokenTakes)]
 let next=0,total=0,trimmed=0
 audio=new OfflineAudioContext(1,256,rate)
 const worker=async()=>{
   for(;next<parts.length;){
      const id=parts[next++]
      try{
         const raw=typeof id==='number'?baseAudio[id]:spokenTakes[id][2]
         const source=await audio.decodeAudioData(payloadBytes(raw).buffer)
         const final=phraseVoice(id,source)
         if(source!==final)trimmed++
         const data=final.getChannelData(0)
         let max=0,energy=0
         for(let j=0;j<data.length;j+=7){max=Math.max(max,abs(data[j]));energy+=data[j]*data[j]}
         if(!(max>.018&&energy>.016&&final.duration>.125)||!lineText(id)||!roleOf(id))
            fail.push([id,final.duration,max,roleOf(id),lineText(id)?.length])
         const delta=final.duration-takeSeconds[id]
         if(abs(delta)>.055)drift.push([id,delta,final.duration,takeSeconds[id]])
         roles.add(roleOf(id));total+=final.duration
         durations.push([id,final.duration,max,Math.sqrt(energy*7/data.length)])
      }catch(e){fail.push([id,e.message.slice(0,100)])}
   }
 }
 try{await Promise.all(Array.from({length:7},worker))}
 finally{audio=before}
 return {count:parts.length,rate,trimmed,roles:roles.size,total,fail,drift,durations}
}

// A real browser pointer drives these cases, including down, capture, drag,
// hold and release. Coordinates come from the camera at game speed.
window.pointerScene=(command)=>{
 if(command==='deck'){
    startSim()
    beginPilot()
    advance(1.282,.016)
 }else if(command==='loose'){
    const a=activity
    check(a.step===2,'Sack')
    advance(2.813)
    aboardWalk(.036,2.31);aboardWalk(.638,-.856)
    pilotAct()
    aboardWalk(.894,-.795)
    nextLuff(a)
    check(a.step===3,'Cloth')
 }else if(command==='again'){
    check(activity.step===3&&activity.hand===1,'First tie')
    aboardWalk(.894,.497)
    nextLuff(activity)
 }else if(command==='shop'){
    if(activity)endActivity()
    const b=places.potter
    travelTo(b.x,b.z+b.front*1.292,b.front>0?0:PI,-.14)
    advance(.146)
 }else if(typeof command==='number')advance(command,.016)
 else if(Array.isArray(command)){
    freeView(command[0],command[1])
 }
 function freeView(n,offset){
    const p=contacts[n].p
    yaw=Math.atan2(C.position.x-p.x,C.position.z-p.z)+offset
    pitch=clamp(Math.atan2(p.y-C.position.y,dist(p.x,p.z)),-1.216,1.235)
    update(.012)
 }
 C.updateMatrixWorld(true)
 const rel=p=>[(p.x+1)*innerWidth*.5,(1-p.y)*innerHeight*.5].map(Math.round)
 const hand=directHand.position()
 return {where:room||activity?.kind||'town',step:activity?.step,mended:activity?.hand,held:holding,yaw,pitch,
    cue:!$('contact').hidden,hover:!!(hand&&contactAt(hand)),action:!!action,
    points:contacts.map(c=>({screen:rel(c.p.clone().project(C)),distance:+c.p.distanceTo(C.position).toFixed(2),
         world:sizes(c.p.toArray()),r:c.r,who:!!c.person,selected:c.fn===action}))}
}

// The shipping column is physically beside two notices used for Judith's
// search. Keeping their progress independent matters in either order.
window.rollHands=(command)=>{
   if(command==='start'){
      enter('cooper')
      beginBench(indoor.counter)
      advance(.674)
   }else if(command==='hear')hearAll()
   else advance(command,.016)
   C.updateMatrixWorld(true)
   const parts={}
   for(const item of activity.parts){
      if(item.when&&!item.when())continue
      let p=item.node?item.node.localToWorld(new V(0,item.up||0,0)):item.at.clone().add(activity.board.position)
      p.project(C)
      parts[item.name]=[Math.round((1+p.x)*innerWidth*.5),Math.round((1-p.y)*innerHeight*.5)]
   }
   const n=tale('news')
   return {parts,held:holding,grip:!!activity.grip,pinned:!!n.openedReport,heard:n.shipReport||0,hover:activity.hover?.name}
}
function viewShipNews(spec){
   const [s,done]=spec.split(':').map(Number)
   const t=tale('news')
   t.stage=3;t.openedReport=false
   enter('cooper')
   beginBench(indoor.counter)
   hush();advance(.636)
   if(s>=0){
      touchItem('shipRoll',.476)
      if(s>0){
        keys={KeyE:true};touchItem('unroll',s)
        if(done){keys={};advance(.602)}
      }
   }
   hush();render()
}
function tryColumn(reopen=false){
   const n=tale('news'),b=tale('brother')
   const names=n.names,prior=b.looked
   touchItem('shipRoll');advance(.26);hearAll()
   if(!reopen){
      keys={KeyE:true};touchItem('unroll',.57)
      keys={};advance(.86)
      check(!n.openedReport,'Pin caught on short pull')
      keys={KeyE:true};touchItem('edge',1.676);keys={}
      advance(.641)
   }
   check(n.openedReport,'Not pinned')
   touchItem('casualties');hearAll()
   check(n.shipReport===2,'Last line did not identify a captain')
   check(b.looked===prior&&n.names===names,'Changed the notices')
}
tests.firstLeaf=()=>{
   enterShop('cooper');lean();hearAll()
   tryColumn()
   check(!tale('news').stage,'The binder should still be waiting')
}
tests.lastLeaf=()=>{
   const t=tale('news')
   check(room==='cooper'&&t.openedReport&&t.shipReport===2,'Lost part of the shipping report')
   lean();hearAll()
   tryColumn(true)
   touchItem('captain');hearAll()
   check(t.shipReport===3,'Lost the count when he got a name')
   stand();outside()
}
tests.clippingSmall=()=>{
   enter('cooper');beginBench(indoor.counter);hearAll()
   tryColumn()
   touchItem('driver');advance(.206)
   check(!activity.grip,'Still pressing')
   tryColumn(true)
   touchItem('captain');hearAll()
   check(tale('news').shipReport===3,'Hidden captain')
   activityKey('KeyC');advance(.611)
   touchItem('notice0');touchItem('lower')
   check(!tale('brother').looked,'Early reading changed Judith')
}
function sendShipNews(who,early){
   const n=tale('news'),b=tale('brother')
   const old=window.lineReport
   window.lineReport=[]
   tests.firstEnos()
   overNews(1,...specimens[1].enos);hearAll()
   check(n.stage===3&&n.names===3,'News comparison')
   stand();outside()
   if(!early)talk('cooper')
   // Start the other investigation at the stage where the two notices count.
   b.stage=2
   enterShop('cooper');lean();hearAll()
   touchItem('notice1');hearAll();touchItem('lower')
   check(b.looked===2&&b.stage===2,'First of two notices')
   tryColumn()
   touchItem('captain');hearAll()
   check(n.shipReport===3&&n.names===3&&b.looked===2&&b.stage===2,'Mixed paperwork')
   touchItem('driver');advance(.221)
   touchItem('notice0');hearAll();touchItem('lower')
   check(b.stage===3&&n.stage===(early?3:4),'Second notice')
   stand();outside()
   if(early)talk('cooper')
   talk(who)
   const words=window.lineReport.map(l=>l.id)
   window.lineReport=old
   check(n.complete&&n.to===who,'Recipient')
   for(const k of ['rollCount','rollTwo','rollCarry',who==='hyde'?'rollLeave':'rollAsk'])
      check(words.includes(k),'Missing reply '+k)
   check(words.includes('rollWhich')===early,'When Boston knew')
   check(words.includes('rollRisk'),'Evidence incomplete')
   check(!words.includes(who==='hyde'?'rollAsk':'rollLeave'),'Wrong reply')
}
tests.newsBefore=()=>sendShipNews('porter',true)
tests.newsAfter=()=>sendShipNews('hyde',false)


// Chronology of a rainy junction. An axle must leave two disturbances.
// Do not let the same movement change the dirt under a raised stone.
tests.wheelMarks=()=>{
 startSim();hush();if(room)leave();phase=night=0
 for(const {x:u,z:v,d,w,exit,through}of beddedYards){
    check(onSlabs(u,v)==='brick','Hard course')
    check((onSlabs(u,v+exit*(d*.5+.31))==='floor')===through,'Boards')
    check(!onSlabs(u+w,v),'Off the stone')
    const who={}
    const before=tread.rings.value.map(q=>q.z)
    for(let i=0;i<=15;i++)tread.steps(who,u,v+1.16-i*.152)
    check(tread.rings.value.every((q,i)=>q.z===before[i]),'A dry step rings on the stone')
    showerAt('118:'+(u-.43)+':'+(v+exit*(d*.5+3.27))+':'+u+':'+v+':-.336:1:1.299')
 }
 showerAt('145:137:30:135:46:-.108:0:1.003')
 const who={}
 tread.wipe()
 tread.cart(who,136,33.961,HALF,.17,1.3,1.16)
 tread.cart(who,136.439,33.961,HALF,.178,1.3,1.16)
 render()
 let tyres=tread.rings.value.filter(q=>q.z===time)
 check(tyres.length===2&&Math.abs(tyres[0].y-tyres[1].y)>1.3,'Two wheels '+tyres.length)
 const lastRoof=passUniforms.pondVertical.value
 check(frame.texture.type!==T.HalfFloatType||lastRoof.w===1,'Wet road pass')
 advance(.223);render()
 check(tread.ringTime.value===time,'Heightfield and reflection clocks')
 tread.wipe();render()
 check(tread.rings.value.every(q=>q.z<0),'Clear the street')
}

function throughGlass(code){
 const [i=1,tilt=0,angle=0,fov=12]=code.split(':').map(Number)
 seeStone('2:3.115:-.692:4.15:2.82')
 const {glass,lock}=indoor
 lock.reset(false)
 Object.assign(silverStory(),{glass:2,tested:false,where:'wall',pried:0})
 indoor.recess.bind()
 indoor.phoebe.reset(silverStory())
 indoor.phoebe.tick(silverStory(),.311,indoor.place,null)
 const [a,b]=glass.angleFor(i)
 glass.byWindow(a+angle,b+tilt)
 C.position.copy(lockEye())
 const mid=glass.plate.getWorldPosition(new V())
 C.lookAt(mid)
 C.fov=fov;C.updateProjectionMatrix()
 render()
 return sizes([a,b,mid.x,mid.y,mid.z])
}
function seeStone(code){
  if(activity)endActivity()
  $("overlay").style.display="none";started=true;paused=false
  const [n,x0,z0,u,v,tilt=-.11,height=1.571,fov=68]=code.split(':').map(Number)
  phase=0
  if(room!=='lease'){travelTo(72,26.78,0,-.1);enter('lease')}
  enterLease([n,-1,x0,z0,Math.atan2(x0-u,z0-v),tilt])
  update(.02)
  for(let k=0;k<34;k++)indoor.phoebe.tick(silverStory(),.029,indoor.place,null)
  C.position.y=stairHeight(indoor.place)+height
  C.fov=fov;C.updateProjectionMatrix()
  $('tools').style.display='none'
  render()
  const {count,used,id,baked}=indoor.atlas
  return [id,count,used,baked]
}
window.leaseCharts=()=>theInnerRoom().atlas


function stoneWalk(u,v,dt=.045){
 let n=0,fall=0,last=dist(u,v)
 keys={KeyW:true}
 while(dist(u,v)>.089){
   yaw=Math.atan2(x-u,z-v)
   update(dt)
   const d=dist(u,v)
   if(last<d+.001)fall++
   else fall=0
   if(n++>247||fall>14)throw Error('On stairs '+sizes([u,v,x,z])+JSON.stringify(indoor.place))
   last=d
 }
 keys={};update(.024)
}
function tryHouse(){
 journey.day=1
 travelTo(72,27.682,.051,-.106)
 update(.02)
 const p=places.lease
 const at=contacts.find(h=>hypot(h.p.x-p.x,h.p.z-p.z)<.43)
 check(at,'No way in')
 interact(contacts.indexOf(at))
 for(let k=0;k<43&&!room;k++)update(.04)
 update(.062)
 check(room==='lease','The door of the stone house')
}
tests.stoneWalk=()=>{
 tryHouse()
 const q=(a,b)=>stoneWalk(a,b)
 function level(i){
   const h=indoor.place
   check(h.flight==null&&h.level===i,'Wrong landing '+JSON.stringify(h))
 }
 function half(i){
   const record=JSON.parse(JSON.stringify(packWalk()))
   check(soundRecord(record),'Cannot carry the staircase save')
   const y=stairHeight(indoor.place)
   check(indoor.place.flight===i,'Which staircase '+JSON.stringify(indoor.place))
   resumeWalk(record)
   check(room==='lease'&&abs(y-stairHeight(indoor.place))<.001&&indoor.place.flight===i,'Did not come back on the stairs')
 }
 q(-2.713,2.481);q(-2.592,-.173);q(-2.599,-2.18);q(-3.61,-2.12);q(-2.521,-2.237)
 q(-2.66,2.489);q(.571,2.476)
 q(.517,.356);half(1)
 q(.57,2.51);level(1)
 q(.567,-2.538);level(2)
 q(-2.454,-2.274)
 q(-.61,-2.491);q(-.61,2.498)
 q(-2.317,2.488);q(2.65,2.499)
 q(2.716,1.013);q(2.72,-1.628)
 q(2.726,2.459);q(-.587,2.451)
 q(-.576,-2.467);q(.559,-2.472);q(.526,.081);levelSide()
 function levelSide(){check(indoor.place.flight===1,'At stair rail')}
 q(.578,2.508);level(1)
 q(2.654,2.484);q(2.738,-1.341);q(2.737,2.49)
 q(-.624,2.476);q(-.581,-2.493);q(.61,-2.519)
 q(.537,.315);half(0)
 q(.504,-2.437);level(1)
 q(.591,2.526);level(0)
 q(1.986,2.251);q(3.597,1.956);q(3.792,.103)
 q(3.574,1.961);q(1.963,2.25);q(.54,2.466)
 q(.539,-2.44);level(1)
 q(-.63,-2.519);q(-.591,2.489)
 const out=contacts.find(h=>h.p.z>3.05&&h.p.x<.351)
 check(out,'Opening the front door')
 interact(contacts.indexOf(out))
 check(!room&&free(x,z)&&hypot(x-72,z-27)<1.54,'On the stoop')
 return {upper:true,cellar:true}
}


function greenView(spec){
 const [stage=0,dx=-.043,dy=-.034]=spec.split(':').map(Number)
 if(activity)endActivity()
 const s=silverStory()
 s.glass=0;s.opened=stage>12
 seeStone('0:3.688:-1.137:3.687:-2.342:-.701')
 let b=indoor.chest
 s.stack=b.boards.map(t=>t.i).reverse().slice(0,Math.min(stage,12))
 s.boards=s.stack.reduce((n,i)=>n|1<<i,0)
 b.reset(s)
 if(stage===16){
    s.glass=1;s.opened=true
    seeStone('1:.592:-2.525:.736:1.498:.202')
 }else{
    freeGlass()
    activity.hand.set(dx,dy)
    for(let n=0;n<11;n++)update(.028)
    if(stage===14||stage===15){
      use()
      for(let n=0;n<(stage===14?13:43);n++)update(.025)
    }
 }
 $('tools').style.display='none'
 render()
 return [s.boards,s.opened,activity?.selected,b.boards.map(q=>Math.ceil(q.y*100))]
}


function resumeInside(){
 const r=JSON.parse(JSON.stringify(packWalk()))
 check(soundRecord(r),'Invalid save in stone house')
 resumeWalk(r);update(.04)
 check(room==='lease','Resume outside stone house')
}
function goToChest(){
 stoneWalk(-.636,1.965)
 stoneWalk(-.601,-2.479)
 stoneWalk(.578,-2.462)
 stoneWalk(.581,2.481)
 stoneWalk(1.875,2.201)
 stoneWalk(3.454,1.908)
 stoneWalk(3.678,-1.121)
}
function insidePin(fn,what){
 update(.03)
 let k=contacts.findIndex(fn)
 check(k!==-1,'No '+what+' '+contacts.map(q=>sizes(q.p.toArray())).join('/'))
 interact(k)
}
function chestTouch(){
 insidePin(q=>q.p.distanceTo(chestAt)<.316,'fence')
 advance(.152)
 check(activity?.kind==='chest','Did not start on chest')
}
function chestPull(i){
 const a=activity
 const b=indoor.chest.boards[i]
 let p
 for(const f of [0,-.236,.219,-.39,.393]){
    p=b.piece.localToWorld(new V(b.w*f,.021,0))
    fingerOn(a,p);a.onAim()
    if(a.selected===i+1)break
 }
 check(a.selected===i+1&&action,'Reach board '+i+' found '+a.selected)
 use()
 check(a.lift?.q===b,'Wrong board in hand '+i)
 // Both a short tug on a trapped board and a full lift have to settle.
 for(let n=0;a.lift&&n<44;n++)update(.032)
 check(!a.lift,'Lift never settled '+i)
}
function lidAndGlass(){
 const a=activity
 a.hand.set(0,0);a.onAim()
 check(a.selected==='lift','No lid')
 use();advance(1.27,.033)
 a.hand.set(0,0);a.onAim()
 check(a.selected==='take','No glass '+a.selected)
 use();advance(1.279,.036)
 check(!activity&&silverStory().glass===1,'not holding it')
}
function takeGlassUp(){
 const q=stoneWalk
 q(3.649,1.91);q(1.883,2.195)
 q(.561,2.5);q(.56,-2.456)
 q(-.601,-2.471);q(-.608,2.517);q(.555,2.543)
 q(.551,-2.531);q(-.569,-2.491)
 q(-.59,2.471);q(2.667,2.475);q(3.731,1.93)
 check(indoor.place.level===2,'Not on the right floor')
}
tests.stoneChest=()=>{
 tryHouse()
 goToChest()
 chestTouch()
 chestPull(0)
 check(!silverStory().boards,'Under another')
 // Pull two loose pieces in a different order after a save and restore.
 let count=0
 while(silverStory().boards!==indoor.chest.full){
    let left=indoor.chest.boards.filter(b=>!(b.bit&silverStory().boards))
    let b=left.find(b=>b.over.every(o=>silverStory().boards&o.bit))
    check(b,'No loose piece')
    chestPull(b.i)
    check(silverStory().boards&b.bit,'Stuck on board '+b.i)
    if(++count===4){
       keys={};endActivity()
       resumeInside()
       check(silverStory().stack.length===4,'Lost the stack')
       chestTouch()
    }
 }
 lidAndGlass()
 resumeInside()
 check(silverStory().glass===1,'Lost the glass')
 takeGlassUp()
 insidePin(q=>q.p.distanceTo(caseSight.table)<.14,'table')
 check(silverStory().glass===2,'Did not place the glass')
 traceGlass(60,false)
 return {boards:count,opened:silverStory().opened,glass:silverStory().glass}
}


function shutAndSee(){
 stoneWalk(2.697,1.709);stoneWalk(2.738,-1.796)
 const q=indoor.lock
 insidePin(t=>t.p.distanceTo(q.handle)<.04,'ring')
 advance(.976)
 check(!q.open&&q.pos===0,'Door not shut '+q.pos)
 insidePin(t=>t.p.distanceTo(q.eye)<.04,'hole')
 advance(1.46,.024)
 check(activity?.kind==='glass','No view')
}
function sightTurn(a,id,delay=1.107){
 let [u,v]=indoor.glass.angleFor(id)
 let dx=(u-a.angle)/.326
 let dy=(a.tilt-v)/.264
 // Exercise the same mouse travel as an unlocked cursor.
 const cursor=(x,y)=>benchCursor({clientX:(.5+.5*x)*innerWidth,clientY:(.5-.5*y)*innerHeight})
 cursor(-dx/2,-dy/2)
 holding=true;use()
 cursor(dx/2,dy/2)
 update(.011)
 holding=false;advance(delay,.031)
}
tests.mirrorAtDoor=()=>{
 tests.stoneChest()
 shutAndSee()
 const a=activity,s=silverStory()
 for(let hand of [-1,1]){
    sightTurn(a,hand)
    check(a.nearest.tile.hand===hand&&a.nearest.distance<.012,'Shadow of horse '+JSON.stringify([hand,a.angle,a.tilt,a.nearest.distance]))
    holding=true;use();advance(.068,.034);holding=false;advance(.381,.024)
    if(hand<0)check(s.wrongView&&!s.tested&&a===activity,'He was going the other way')
 }
 check(s.tested,'Good sight')
 advance(3.615,.039)
 check(!activity,'Held on at mirror')
 const d=indoor.lock
 insidePin(q=>q.p.distanceTo(d.handle)<.051,'ring')
 advance(.984,.038)
 check(d.pos===1,'Reopen door')
 stoneWalk(2.759,.789)
 return {wrong:s.wrongView,seen:s.tested,door:d.open}
}


function paperView(spec){
 if(activity)endActivity()
 const [n=0,t=.863]=spec.split(':').map(Number)
 seeStone('2:4.19:1.63:5.52:2.11:-.558')
 let s=silverStory()
 s.where='case';s.catch=n>0;s.paper=n>1;s.pried=2
 let a=palmCase()
 advance(.78,.026)
 const target=n===0?indoor.find.button:indoor.find.paper
 fingerOn(a,target.getWorldPosition(new V()));a.onAim()
 if(n<2&&t>0){use();advance(t,.026)}
 $('tools').style.display='none'
 render()
 return [a.selected,a.caught,a.unroll]
}


function tileTouch(a,p,k){
 fingerOn(a,p);a.onAim()
 check(a.selected===k&&action,'No tile '+k+' '+a.selected+' '+a.hand.toArray())
 use()
}
function tileView(spec){
 const [t=0,u=1,when=.18]=spec.split(':').map(Number)
 if(activity)endActivity()
 const s=silverStory()
 s.where='wall';s.pried=t===2||t===3?1:t>=4?2:0
 seeStone('2:4.479:1.739:5.5:1.548:-.656')
 const a=tileWork(u)
 const p=indoor.tiles.find(q=>q.hand===u).world
 advance(.241,.023)
 if(t===1){tileTouch(a,p,u+'/4');advance(when,.028)}
 if(t===3){
    tileTouch(a,p.clone().add(new V(0,.061,0)),'gap')
    advance(when,.03)
 }
 if(t===4){
    tileTouch(a,p,'case')
    advance(when,.028)
 }
 $('tools').style.display='none';render()
 return [activity?.kind,activity?.selected,s.pried]
}


function seatAtFire(aim=1){
 const spot=indoor.tiles.find(q=>q.hand===aim).world
 insidePin(t=>t.p.distanceTo(spot)<.05,'rider')
 advance(.156,.026)
 return spot.clone()
}
function tapTheGlaze(either=true){
 const a=activity
 if(either){
    const other=indoor.tiles.find(q=>q.hand<0)
    tileTouch(a,other.world,'-1/4');advance(.491,.032)
    check(!silverStory().pried,'Wrong side opened')
 }
 const tile=indoor.tiles.find(q=>q.hand>0)
 tileTouch(a,tile.world,'1/4')
 advance(1.419,.027)
 check(silverStory().pried===1,'Tile stayed tight')
 return tile.world.clone()
}
function pryLoose(p){
 tileTouch(activity,p.clone().add(new V(0,.061,0)),'gap')
 advance(1.51,.042)
 check(silverStory().pried===2&&!indoor.recess.bend.visible,'Spoon in wall')
 tileTouch(activity,p,'case')
 advance(.818,.021)
 check(activity?.kind==='watch','No watch')
}
function openTheCase(save=false){
 let s=silverStory()
 let h=indoor.find
 tileTouch(activity,h.button.getWorldPosition(new V()),'button')
 advance(.857,.032)
 check(s.catch,'No press')
 if(save){
    endActivity();resumeInside()
    s=silverStory()
    seatAtFire()
    check(s.catch&&s.where==='case'&&activity?.kind==='watch','Closed again')
 }
 tileTouch(activity,h.paper.getWorldPosition(new V()),'paper')
 advance(1.375,.031)
 check(s.paper,'Unable to turn watch paper over')
 tileTouch(activity,h.paper.getWorldPosition(new V()),'away')
 advance(.197,.036)
 check(!activity&&s.where==='pocket','Case not in hand')
}
tests.openCase=()=>{
 tests.mirrorAtDoor()
 stoneWalk(4.281,1.512)
 seatAtFire(-1)
 const p=tapTheGlaze()
 endActivity()
 resumeInside()
 check(silverStory().pried===1,'No loose tile')
 seatAtFire()
 pryLoose(p)
 openTheCase(true)
 return {paper:silverStory().paper,where:silverStory().where}
}


function stairsFromBed(){
 stoneWalk(2.727,2.49);stoneWalk(-.576,2.483);stoneWalk(-.584,-2.479)
 stoneWalk(.55,-2.57);stoneWalk(.562,2.588)
 insidePin(q=>q.p.z>3.05&&q.p.x<.55,'exit')
 check(!room,'Still behind the green door')
}
function inkForBrother(){
 const {g,u,v}=beforeHisName
 travelTo(u,28.971,.03,-.113);advance(.194,.026)
 insidePin(q=>q.person&&hypot(q.p.x-g.x,q.p.z-g.z)<.1,'brother');hearAll()
 const s=silverStory()
 check(s.signing,'No offer to hold the paper')
 function edge(){
    insidePin(q=>hypot(q.p.x-u,q.p.z-v)<.11,'page')
    check(activity?.kind==='losses','Not writing')
    advance(.419,.031)
    const a=activity
    a.hand.set(.276,-.42);benchHit(a)
    check(action,'Not over the paper')
    keys={KeyE:true};use()
 }
 edge()
 advance(3.82,.033)
 keys={};advance(.423,.03)
 const n=s.mark
 check(n>.22&&n<.754,'No ink on list '+n)
 check(beforeHisName.page.getWorldPosition(new V()).project(C).length()<1.02,'Written page is out of sight')
 advance(.764,.049)
 check(n===s.mark,'Kept going without us')
 endActivity()
 edge()
 advance(4.106,.03)
 keys={};advance(5.357,.037)
 check(s.done&&!activity&&s.mark===1,'List incomplete '+s.mark)
 hearAll()
 insidePin(q=>hypot(q.p.x-u,q.p.z-v)<.11,'reread')
 check(activity?.read,'Lost our page')
 advance(.333)
 use()
 advance(.242)
 check(!activity,'Stuck by the page')
 return {with:s.where,entry:s.mark}
}
tests.lossList=()=>{
 tests.openCase()
 hearAll()
 insidePin(q=>q.person,'sister');hearAll()
 check(silverStory().where==='phoebe','Case not received')
 stairsFromBed()
 return inkForBrother()
}


tests.foundFirst=()=>{
 tryHouse()
 stoneWalk(.543,2.457)
 stoneWalk(.549,-2.479)
 stoneWalk(-.609,-2.48);stoneWalk(-.593,2.473)
 stoneWalk(2.712,2.367)
 stoneWalk(4.231,1.548)
 seatAtFire(1)
 pryLoose(tapTheGlaze(false))
 openTheCase(false)
 hearAll()
 check(!silverStory().glass&&!silverStory().tested,'Got the answer anyway?')
 stairsFromBed()
 const out=inkForBrother()
 check(out.with==='philip','Did we tell her instead?')
 return out
}
function accountView(spec){
 const [t=0,at=.275]=spec.split(':').map(Number)
 if(activity)endActivity()
 if(room)leave()
 $('overlay').style.display='none';started=true;paused=false;phase=0
 const {u,v}=beforeHisName
 travelTo(u,28.971,.03,-.113)
 const s=silverStory()
 s.where='pocket';s.mark=0;s.signing=s.done=false
 advance(.236,.026)
 beforeHisName.speak()
 advance(.902,.026)
 beforeHisName.beginAccount()
 advance(.391,.024)
 const a=activity
 a.hand.set(at,-.42)
 benchHit(a);keys={KeyE:true};use()
 advance(Math.min(6.746,t),.03)
 keys={}
 if(t>6.746)advance(t-6.746,.023)
 $('tools').style.display='none'
 render()
 return [a.kind,s.mark,s.done]
}


function sillTestView(spec){
 const [time,yaw=0,pitch=-.142,zoom=0,day=2]=spec.split(':').map(Number)
 if(activity)endActivity()
 seeStone('2:-1.943:-2.306:-2.58:-3.281:-.51')
 if(time){
    journey.day=day;night=[0,.076,.16][day];sea=[.306,.223,-.038][day];light()
    const a=windowSeat()
    keys.KeyZ=!!zoom
    a.lookAt=yaw;a.lower=pitch
    advance(time,.031)
    render()
    keys.KeyZ=false
    return [a.t,a.onSill,a.turning,a.tilt,a.focus,C.fov,sea]
 }
}
function keptView(spec){
 const [t=3,side=1]=spec.split(':').map(Number)
 seeStone(side?'2:4.129:1.718:4.273:.607:-.236:1.401:46':'2:3.343:1.082:4.27:.469:-.171:1.363:51')
 const s=silverStory()
 s.where='phoebe'
 advance(t,.026)
 render()
 return [s.where,time]
}


tests.stool=()=>{
 tryHouse()
 stoneWalk(.569,2.464)
 stoneWalk(.55,-2.469)
 stoneWalk(-1.98,-2.472)
 const u=indoor.overlook.center
 insidePin(q=>abs(q.p.x-u)<.28&&q.p.z< -2.71,'sash')
 check(activity?.kind==='bedroom','No seat')
 advance(3.318,.042)
 const a=activity
 check(a.onSill&&a.open===1,'No further than the sill')
 hearAll()
 check(silverStory().river&&!silverStory().gravel,'No need to look?')
 keys={KeyA:true}
 advance(1.187,.032)
 keys={KeyZ:true}
 advance(2.54,.041)
 check(a.focus>.99&&C.fov<24,'Window too wide to study ripples')
 keys={}
 check(silverStory().gravel,'Cannot see the gravel '+a.turning)
 const m=document.createElement('div')
 fordChart(m)
 check(m.firstChild.getAttribute('aria-label').includes('gravel'),'No pencil marks')
 check(!studied,'Upstairs view gave a turn away')
 use()
 advance(2.453,.028)
 check(!activity&&!indoor.overlook.windowPlane.visible,'Did not shut the window')
 resumeInside()
 check(silverStory().gravel,'Forgot the view')
 return {sill:true}
}


function leafShot(spec){
 if(activity)endActivity()
 const [i=0,d=.47,shift=0]=spec.split(':').map(Number)
 const s=silverStory()
 Object.assign(s,{where:'philip',done:true,pried:2,glass:2,tested:true,follow:false,afternoon:null})
 const t=leafVisit()
 seeStone(shift===1?'1:-2.167:1.167:-3.719:-.77:-.187:1.422:52':'1:-3.62:1.158:-3.789:-.676:-.138:1.513:55')
 t.open=i===8||i===9
 t.heard=i===8?4:0;t.reading=t.open
 if(!i)return [i]
 if(i===2)t.served[0]=.843
 const h=indoor.hostess
 h.reset(s)
 const a=h.sit()
 advance(.916,.021)
 if(i!==7&&i!==8){
    const key=i===2?'cup':i===1?'pot':i===3?'bread':'paper'
    h.tipTo(a,key)
    a.onAim()
    if(i===1)keys={KeyE:true}
    use()
    if(i===6||i===9){
       advance(1,.027);use()
    }
 }
 advance(d,.026)
 keys={};render()
 return [i,a.selected,a.lean,t.open,t.heard,t.served]
}


tests.teaGuest=()=>{
 const list=tests.lossList()
 tryHouse()
 stoneWalk(-2.398,2.411);stoneWalk(-2.346,.606)
 insidePin(q=>q.p.x< -3.81&&q.p.y>.87,'a place at table')
 check(activity?.kind==='teatime','Waiting for an invitation')
 const h=indoor.hostess
 function aim(s,expected=s){
    const a=activity
    h.tipTo(a,s)
    a.onAim()
    check(action&&a.selected===expected,'Cannot touch '+s+' here '+a.selected)
    use()
 }
 let t=leafVisit()
 hearAll()
 aim('pot');advance(2.941,.031)
 check(t.served[0]>.176&&t.inPot<1.277&&!activity.pouring,'No tea '+JSON.stringify(t))
 hearAll()
 aim('cup');advance(3.294,.03)
 check(t.drank&&!activity.sip,'Did not finish')
 hearAll()
 aim('paper')
 advance(1.154,.032)
 check(activity.inspect&&!t.open&&t.reading,'Still at the cup')
 hearAll();advance(.398);hearAll()
 check(t.heard===1,'Did not get far enough '+t.heard)
 advance(.963)
 check(!listening()&&t.heard===1&&!t.open,'Jumped the fold')
 use();advance(1.523,.031)
 check(t.open,'Stuck folded')
 advance(.605,.04);hearAll();advance(.148)
 check(t.heard===2,'Phoebe stopped early '+t.heard)
 endActivity();resumeInside()
 t=leafVisit()
 insidePin(q=>q.p.x< -3.381&&q.p.y<1,'the sheet')
 check(activity?.kind==='teatime'&&t.heard===2&&t.open&&t.drank,'Forgot the story')
 for(let j=0;j<10&&!t.witness;j++){
    advance(2.657,.051);hearAll()
 }
 check(t.witness&&t.heard>=8,'No witness')
 advance(2.674);hearAll()
 aim('bread');advance(2.014)
 check(t.bread&&!h.bread?.visible,'The bread')
 hearAll()
 endActivity()
 return {...list,said:t.heard,cup:t.drank}
}


function liftedLatch(spec){
 const [t=0,done=0,u=72.461,v=28.036,l=0]=spec.split(':').map(Number)
 if(activity)endActivity()
 if(room)leave()
 const x=72+l
 window.viewAt([u,v,x,25.81,l?-.081:-.14,0,1.529,1])
 started=true;paused=false
 const s=silverStory()
 s.done=!!done;s.follow=false
 travelTo(u,v,Math.atan2(u-x,v-25.718),l?-.081:-.14)
 update(.061)
 if(t){
    thumbLatch.open('lease')
    advance(t,.016)
 }
 render()
 return [activity?.kind,room,C.position.toArray().map(v=>v.toFixed(2)),!!rooms.lease,Object.fromEntries(Object.entries(places.lease.stoop).filter(([k])=>!['b','seats'].includes(k)))]
}


function windingView(spec){
 const [t=0,w=0,z=0,turn=0]=spec.split(':').map(Number)
 if(activity)endActivity()
 seeStone('2:3.979:1.963:3.848:2.783:-.762')
 const s=silverStory()
 s.clock=s.sunday=false
 s.done=false;s.glass=0
 if(!t)return
 const a=emptyTable(w>0)
 advance(t,.019)
 if(w<0){
    const {base,marks}=indoor.crank
    const p=base.localToWorld(marks[-w-1].clone()).project(C)
    a.hand.set(p.x,p.y);a.see()
    keys.KeyE=true;use()
    advance(.241,.014);keys={}
 }
 if(z&&w>0){
    a.angle=z;a.roll=turn
    advance(.191,.023)
 }
 render()
 return [s.clock,a.selected,s.felt,a.angle]
}

function stepVisit(spec){
 const [stage=0,when=1.19,choice=1,plain=0]=spec.split(':').map(Number)
 if(activity)endActivity()
 if(room)leave()
 const b=crookedStep,{base,U,Y,Z}=b
 const p0=U-.156,z0=Z+1.213
 window.viewAt([p0,z0,U,Z,-.819,0,1.54,1])
 started=true;paused=false
 travelTo(p0,z0,-.119,-.881)
 const s=silverStory()
 const t=s.tread={heard:!!plain}
 update(.07)
 const report=[]
 const a=b.begin()
 const {hole,scraps,bridge,target,hammerRest}=a.kit
 const see=()=>{render();return [stage,a.selected,report,Object.keys(t).join(','),t.drive]}
 function face(v,k=true){
    const p=v.clone().add(base.position).project(C)
    a.hand.set(p.x,p.y);a.onAim()
    report.push([a.selected,+p.x.toFixed(2),+p.y.toFixed(2)])
    if(k){keys.KeyE=true;use()}
 }
 function letGo(d=.684){
    keys={};advance(d,.024)
 }
 function slide(dx,dy,d=.058){
    a.hand.x+=dx/C.aspect;a.hand.y+=dy;a.onAim();advance(d,.025)
 }
 advance(stage===0?when:.728,.027)
 if(stage===0)return see()
 face(hammerRest)
 letGo(stage===1?when:.781)
 if(stage===1)return see()
 face(hole)
 slide(.502,0,stage===2?when:.24)
 if(stage===2){keys={};return see()}
 slide(0,-.426)
 letGo(stage===3?when:.492)
 if(stage===3)return see()
 face(bridge);letGo(stage===4?when:1.526)
 if(stage===4)return see()
 face(hole);slide(0,-.446)
 letGo(stage===5?when:1.193)
 if(stage===5)return see()
 face(scraps[choice].rest);letGo(stage===6?when:.231)
 if(stage===6)return see()
 face(target,false);letGo(stage===7?when:1.354)
 if(stage===7||choice!==1)return see()
 for(let i=0;i<stage-7;i++){
    if(!activity)break
    face(target)
    advance(.092,.023)
    letGo(i===stage-8?when:.76)
 }
 return see()
}

// Continue one repair across five saves. Re-open the activity with the
// hands empty. Each time the next action should follow from the visible
// position of the tool, nail, brick and oak, including a half-driven shim.
tests.stepRecord=()=>{
 stepVisit('3:.622:1:1')
 let a=activity,t=silverStory().tread
 const {base,nail}=crookedStep
 const resume=field=>{
    check(t[field],'Did not reach '+field+' '+JSON.stringify(t))
    const mark=t[field]
    const record=JSON.parse(JSON.stringify(packWalk()))
    check(soundRecord(record),'Rejected tread save '+field)
    endActivity()
    resumeWalk(record);advance(.393)
    t=silverStory().tread
    check(t[field]===mark,'Lost '+field)
    if(!t.removed)check(abs(nail.position.y-.084)<.003,'Lost nail lift '+field)
    if(t.fixed)return
    a=crookedStep.begin()
    advance(.655,.025)
    check(a?.kind==='tread','No hammer '+field)
 }
 function at(v,tag,hit=true){
    const p=v.clone().add(base.position).project(C)
    a.hand.set(p.x,p.y);a.onAim()
    if(!hit)return
    check(a.selected===tag,'Expected '+tag+', saw '+a.selected)
    keys.KeyE=true;use()
 }
 function letGo(d=.711){keys={};advance(d,.024)}
 resume('raised')
 check(a.hint().includes('brick'),'Wrong next tool')
 at(a.kit.bridge,'stone');letGo(1.432)
 resume('braced')
 at(a.kit.hammerRest,'hammer');letGo()
 at(a.kit.hole,'pull')
 a.hand.y-=.461;a.onAim();advance(.087,.025);letGo(1.226)
 resume('removed')
 const wrong=a.kit.scraps[0]
 at(wrong.rest,1);letGo(.61)
 const before=wrong.item.position.clone()
 at(wrong.rest,'back');letGo(.039)
 check(before.distanceTo(wrong.rest)>.035&&before.distanceTo(wrong.item.position)<.03,'Shim snapped back')
 letGo(.805)
 check(wrong.shade.visible&&wrong.item.position.distanceTo(wrong.rest)<.0001&&!t.fit,'Oak did not return to the pile')
 at(a.kit.scraps[1].rest,2);letGo(.241)
 at(a.kit.target,null,false);letGo(1.449)
 resume('fit')
 const tap=()=>{at(a.kit.target,'hit');advance(.092,.023);letGo()}
 tap()
 resume('drive')
 for(let n=0;n<7&&!t.fixed;n++)tap()
 resume('fixed')
 check(!crookedStep.begin(),'Repaired tread can still be pried')
 return {done:t.fixed,taps:t.drive}
}


tests.watchMarks=()=>{
 windingView('.749:-1')
 const s=silverStory()
 check(s.felt===1&&!s.marks&&!s.clock,'First impression '+s.felt)
 function home(){
    const r=JSON.parse(JSON.stringify(packWalk()))
    check(soundRecord(r),'Tabletop save rejected')
    endActivity()
    resumeWalk(r);advance(.082)
    check(room==='lease'&&indoor.place,'Lost the bedroom')
 }
 home()
 check(silverStory().felt===1,'Forgot the ring')
 const a=emptyTable()
 advance(.598,.027)
 const {base,marks,socket}=indoor.crank
 function at(where,hit){
    const p=base.localToWorld(where.clone()).project(C)
    a.hand.set(p.x,p.y);a.see()
    check(a.selected===hit,'Expected '+hit+', got '+a.selected)
    keys.KeyE=true;use()
    advance(.185,.023);keys={};advance(.199)
 }
 for(let i=1;i<4;i++)at(marks[i],'wood')
 check(silverStory().marks,'Lost a foot of furniture')
 at(socket,'key')
 advance(.948)
 check(silverStory().clock,'Did not take the key')
 use();advance(.324)
 check(a.angle>.11,'Jammed crank')
 home()
 const latest=silverStory()
 check(latest.marks&&latest.clock,'No recollection of clock')
 emptyTable(true)
 advance(1.563)
 check(latest.sunday,'Retold the same anecdote')
 endActivity()
 return {marks:latest.felt,clock:latest.clock}
}


function belowLamp(spec){
 if(room)leave()
 if(activity)endActivity()
 journey.day=2;journey.watch=1
 const [u=-6.789,v=76.103,l=0,r=0,age=.615,facing=.027,tilt=0,toss=0,delay=0]=spec.split(':').map(Number)
 window.viewAt([u,v,u,v-2,0,1,.9,2])
 started=true;paused=false
 resetStreet()
 phase=night=1;sea=.016;crouch=true;light()
 x=u;z=v;eye=underfoot(u,v)+.9
 yaw=facing;pitch=tilt
 if(delay)advance(delay,.024)
 keys={KeyZ:true,KeyA:l<0,KeyD:l>0,KeyW:r>0,KeyS:r<0}
 if(toss){keys.KeyQ=true;liftPebble()}
 advance(age,.028)
 render()
 return [free(x,z,true),...C.position.toArray().map(k=>+k.toFixed(3)),+listenRound.length.toFixed(3),+guards[0].alert.toFixed(3),...guards.slice(0,2).map(q=>q.mode)]
}


tests.plantFeet=()=>{
 const idle=belowLamp('-6.787:76.097:0')
 const g=guards[0]
 const start=[x,z]
 check(!listenRound.glimpse(g)&&!g.alert,'Cover already exposed')
 check(listenRound.ear(g).away,'Nothing to damp the steps')
 const throwFrom=(length)=>{
    keys.KeyQ=true;liftPebble()
    advance(length,.018)
    letFly();keys.KeyQ=false
    check(pebble,'No pebble')
    const path=pebble
    restPebble();tossTime=-30
    return path
 }
 const low=throwFrom(.111)
 check(low.finish.z>72||low.duration<.132,'Cleared the sacks '+low.finish.z)
 keys.KeyD=true
 advance(.416,.021)
 const moved=C.position.x
 check(moved>x+.6&&z===start[1]&&x===start[0],'Failed to hold ground')
 check(listenRound.glimpse(g),'No line of sight')
 check(g.mode==='walk'&&g.doubt>.061,'Caught a brief glimpse '+g.doubt)
 const high=throwFrom(.092)
 check(high.finish.z<70&&high.origin.x>start[0]+.442,'Throw clipped the stack '+[high.finish.z,high.contact,high.origin.x])
 keys={}
 advance(.32,.018)
 check(g.mode==='walk'&&listenRound.length<.008,'Spotted after pulling back '+g.doubt)
 const doubt=g.doubt
 keys={KeyZ:true,KeyW:true};advance(.762,.022)
 check(g.mode==='search'&&g.doubt>doubt,'Repeated look unnoticed '+g.doubt)
 check(C.position.y>eye+.701&&!listenRound.ear(g).away,'Never saw over load')
 keys={}
 advance(.44,.013)
 check(!listenRound.length&&!g.alert,'Camera lingered')
 const rail=belowLamp('3.52:58.121:1:0:.963:0')
 check(C.position.x<3.834&&C.position.x>3.594,'Entered the shed through a wall '+C.position.x)
 keys={}
 return {right:moved,ear:doubt,clear:high.finish.z,rail}
}


function dutySight(spec){
 const [a=11,u=-1.081,v=12.146,look=0,face=-.757,h=.92,angle=-.014,frame=48,cross=0,sightX=u,sightZ=v]=spec.split(':').map(Number)
 belowLamp([u,v,0,0,.046,face,angle,0,0].join(':'))
 currentTalker=null;hush();$('tools').style.display='none'
 const info=()=>[changingWatch.stage,changingWatch.line,x.toFixed(2),z.toFixed(2),caught,
     ...changingWatch.pair.map(g=>[+g.x.toFixed(1),+g.z.toFixed(1),g.mode,+g.alert.toFixed(2),g.reliefWalk?.route.length].join(','))]
 keys={KeyZ:true}
 advance(a,.041)
 if(cross){keys.KeyW=true;advance(.362,.022)}
 if(look){
    C.position.set(sightX,underfoot(sightX,sightZ)+h,sightZ)
    C.rotation.set(angle,face,0)
    C.fov=frame;C.updateProjectionMatrix()
 }
 render()
 return [info(),voiceId,free(u,v,true),time.toFixed(1)]
}
tests.passList=()=>{
 const notes=[]
 const g=changingWatch.pair
 dutySight('1.95:9.625:16.544:0:.942')
 for(let i=0;i<100;i++){
   const stage=changingWatch.stage
   if(i%8===0)notes.push([stage,changingWatch.line,...g.map(m=>[+m.x.toFixed(1),+m.z.toFixed(1),m.mode].join(','))])
   if(stage==='gone'||caught)break
   advance(1,.048)
 }
 check(changingWatch.stage==='gone','Still waiting '+JSON.stringify(notes))
 check(lineHistory.has('listFather')&&lineHistory.has('listHour')&&!caught,'Missing the talk')
 return {notes}
}


tests.droppedPaper=()=>{
 const [man,lad]=changingWatch.pair
 const details=[]
 const at=()=>[+time.toFixed(1),changingWatch.stage,changingWatch.line,voiceId,man.mode,lad.mode,man.reliefWalk?.route.length,lad.reliefWalk?.route.length]
 dutySight('2.03:6.58:10.562:0:1.422')
 let n=0
 while(n++<360&&voiceId!=='listKeeps')advance(.11,.027)
 check(voiceId==='listKeeps','Never opened the paper '+at())
 keys.KeyW=true
 advance(.388,.019)
 check(C.fov<53&&C.position.y>eye+.71,'Camera low '+[eye,C.position.y,C.fov])
 check(man.lookDown>.7&&lad.lookDown>.48,'Eyes not on paper '+[man.lookDown,lad.lookDown])
 yaw=.733;pitch=.058
 keys.KeyQ=true;liftPebble()
 advance(.206,.019)
 letFly();keys.KeyQ=false
 check(pebble,'Stone in hand')
 const {finish,contact,duration}=pebble
 check(finish.z<6&&duration>.17,'Short throw '+[contact,finish.toArray()])
 keys={KeyZ:true}
 advance(duration+.245,.02)
 check(changingWatch.stage==='away','They paid him no mind '+at())
 check(voiceId!=='listKeeps'&&lad.mode==='search'&&man.mode==='search','Kept reading '+at())
 details.push([contact,finish.x,finish.z],at())
 yaw=1.422;pitch=-.04
 for(let k=0;k<46;k++){
    if(caught||changingWatch.stage==='gone')break
    advance(2.75,.035)
    if(k<15||k%6===0)details.push(at())
 }
 check(!caught&&changingWatch.stage==='gone','Never resolved '+JSON.stringify(details))
 check(lineHistory.has('listKeeps')&&lineHistory.has('listCross')&&lineHistory.has('listHour'),'Missing lines')
 const spoken=Array.from(lineHistory.keys()).filter(q=>/^list/.test(q))
 check(spoken.includes('listBack2')||spoken.includes('listInk2'),'Did not restart '+spoken)
 return {spoken,details}
}
tests.youngerGuard=()=>{
 let reply=[]
 const trigger=guards[3]
 for(let [setup,word,answer] of [
   ['ward','liveWardNight','listHart'],['smoke','listWell','listWellYes'],['bribe','listKing','listCoat'],
   ['good','listKing','listMare']]){
    journey.ward=setup==='ward'?2:0
    journey.kits.recognized=setup==='smoke'
    coatWon=setup==='bribe'
    journey.vouched=setup==='good'
    beginNight();hush()
    for(let k=0;k<11&&!challenged;k++){
       travelTo(trigger.x+1.424*sin(trigger.yaw),trigger.z+1.424*cos(trigger.yaw))
       advanceActor(trigger,.062,false)
    }
    check(challenged===trigger&&(queue.includes(word)||voiceId===word),'Wrong question '+[setup,voiceId,...queue])
    attn(trigger.x,trigger.z)
    check(!challenged&&(queue.includes(answer)||voiceId===answer),'Bad answer '+[answer,voiceId,...queue])
    reply.push([...queue])
 }
 return {reply}
}
tests.quickPass=()=>{
 const [man,lad]=changingWatch.pair
 const log=[]
 dutySight('2.03:6.58:10.562:0:1.422')
 let n=0
 while(n++<260&&voiceId!=='listShine')advance(.116,.026)
 check(voiceId==='listShine','Not in place '+changingWatch.stage)
 keys={KeyZ:true,KeyW:true}
 advance(.718,.037)
 check(man.lookDown>.714&&lad.lookDown>.512,'Still looking up')
 check(!man.alert&&!lad.alert,'Heads or tails')
 keys={KeyW:true};yaw=-.376;pitch=-.121
 let wait=0
 while(!safe&&!transition&&wait<13){
   if(z<5.31)yaw=.107
   advance(.42,.035)
   log.push([+x.toFixed(1),+z.toFixed(1),man.mode,lad.mode])
   wait+=.42
 }
 check(safe&&!caught&&!pursuits,'Did not cross '+JSON.stringify(log))
 check(!changingWatch.onList(voiceId),'Speaking after escape')
 return {wait,pursuits,log}
}



// A walk from the front step. The simulated walker can see the ends
// of the planks, but the height and feet are all from the game.
function frameTrip(n=99,act=false){
 const {a,b,y}=bareHouse
 window.viewAt([a+4.714,b,a,b,-.15,0,1.59,1])
 delete journey.pairWork;started=true;paused=false
 shutterYard.restore();travelTo(a+4.761,b,HALF,-.21)
 const pos=()=>[+(x-a).toFixed(2),+(z-b).toFixed(2),+shutterYard.lift.toFixed(2),shutterYard.high,shutterYard.carrying,!!shutterYard.edge,crouch]
 const log=[],trace=()=>log.push(pos())
 function move(u,v,seconds=6,attempt=false){
    const steps=Math.ceil(seconds/.021)
    const x1=a+u,z1=b+v
    keys={KeyW:true}
    for(let i=0;i<steps;i++){
       if(dist(x1,z1)<.061)break
       yaw=Math.atan2(x-x1,z-z1)
       update(.021)
       if(shutterYard.edge)break
    }
    keys={}
    update(.036);trace()
    check(attempt||dist(x1,z1)<.067,'Shy of '+u+','+v+' here '+pos()+' saw '+JSON.stringify(log.slice(-6)))
 }
 const look=(u,v,h)=>{
    yaw=Math.atan2(x-a-u,z-b-v)
    pitch=clamp(Math.atan2(y+h-C.position.y,dist(u+a,b+v)),-1.32,1.32)
    advance(.213,.026)
 }
 const useAt=(u,v,h)=>{
    look(u,v,h)
    check(action,'No action at '+pos()+' for '+[u,v,h]+' saw '+contacts.map(({p})=>sizes(p.toArray())))
    use()
 }
 const save=()=>{
    const q=JSON.parse(JSON.stringify(packWalk()))
    check(q.openFrame,'No record '+pos())
    const y0=shutterYard.lift
    resumeWalk(q);advance(.313,.027)
    check(abs(shutterYard.lift-y0)<.121,'Feet changed '+pos())
 }
 const result=()=>({log,move,look,useAt,save,pos,trace})
 advance(.47,.033)
 if(n===0)return result()
 move(2.128,0);move(.273,.731);move(-.179,.441)
 look(-1.062,.106,1.026)
 if(n===1)return result()
 useAt(-1.061,.139,1.071)
 advance(.651,.031)
 check(journey.pairWork.turn===1,'Crank missed first catch')
 keys={KeyE:true}
 useAt(-1.061,.139,1.071)
 advance(1.481,.031)
 if(n===2)return result()
 advance(2.383,.037);keys={}
 check(journey.pairWork.turn===2,'Treads loose')
 move(-.48,2.838);move(-1.392,2.76)
 move(-2.144,2.73);look(-2.13,-1.644,2.394)
 if(n===3)return result()
 move(-2.104,.321)
 check(shutterYard.lift>.94,'Too low')
 if(act==='save')save()
 look(-2.14,-2.56,2.263)
 if(n===4)return result()
 move(-2.134,-2.55);move(-1.672,-2.91)
 check(shutterYard.high===2,'Failed rise')
 look(-.673,-3.33,2.736)
 if(n===5)return result()
 useAt(-.542,-3.356,2.766);advance(.846,.026)
 check(shutterYard.carrying,'Never lifted')
 if(n===6)return result()
 move(-.31,-2.816);look(-.287,.01,2.76)
 if(n===7)return result()
 use();advance(.956,.024)
 check(journey.pairWork.laid===1,'No span '+pos())
 if(n===8)return result()
 if(act==='save')save()
 if(act==='slip'){
    move(-.31,-1.247);move(.693,-1.47,1,true)
    check(shutterYard.edge,'No slip '+pos())
    advance(.643,.024)
    if(n===9)return result()
    use();advance(1.073,.03)
    check(shutterYard.high===2&&!shutterYard.edge,'Did not recover')
    move(-.31,-1.29)
 }
 if(!crouch)toggleDive()
 move(-.304,-.067);look(-.303,-.706,2.766)
 if(n===10)return result()
 use();advance(.766,.034)
 check(shutterYard.carrying,'No plank on shoulder '+pos())
 move(1.578,-.069)
 look(1.586,2.68,2.775)
 if(n===11)return result()
 use();advance(.886,.037)
 check(journey.pairWork.laid===2,'No second span '+pos())
 if(act==='draw'){
    if(crouch)toggleDive()
    move(1.572,1.442);move(.845,1.431,1,true)
    check(shutterYard.edge,'Not hanging '+pos())
    advance(.53,.023)
    pressGameKey({code:'KeyC'});releaseGameKey('KeyC');advance(.916,.034)
    check(!shutterYard.high,'Not on ground '+pos())
    const u=journey.pairWork.peg
    move(u,1.142);look(u+.077,0,1.334)
    if(n===13)return result()
    useAt(u+.07,0,1.311);advance(1.328,.031)
    check(journey.pairWork.laid===1,'Did not fall back')
    move(-.248,2.893);move(-2.131,2.729)
    move(-2.142,-2.54);move(-2.131,-3.062)
    if(!crouch)toggleDive()
    move(u,-2.753);move(u,-.037)
    check(shutterYard.high===2&&!shutterYard.edge,'Did not make it to middle again')
    return result()
 }
 move(1.588,3.331)
 check(shutterYard.high===2&&journey.pairWork.across,'Not across')
 if(crouch)toggleDive()
 advance(.483,.028)
 if(act==='save')save()
 look(3.121,3.741,3.941)
 if(act==='ladder'){
    move(1.733,3.882)
    look(2.327,2.743,2.863)
    if(n===14)return result()
    useAt(2.327,2.743,2.863);advance(1.4,.031)
    check(journey.pairWork.ladder,'No unroll')
    save()
    look(2.339,2.645,2.762)
    if(n===15)return result()
    useAt(2.339,2.645,2.762)
    advance(1.382,.027)
    if(n===16)return result()
    advance(1.921,.03)
    check(!shutterYard.high,'Did not reach ground '+pos())
    look(2.342,2.34,1.632)
    if(n===17)return result()
    useAt(2.342,2.34,1.632)
    advance(3.291,.031)
    check(shutterYard.high===2,'Not back up '+pos())
    trace()
 }
 return result()
}
function missingFlight(key){
 const [n,run='none',u,v,h,face,tilt,w]=key.split(':')
 const p=frameTrip(+n,run)
 if(run==='inside')shutterYard.half.worktop()
 if(run==='near')shutterYard.half.suspended(-.181)
 if(run==='wind')shutterYard.half.suspended(-1.222)
 if(u!=null){
   C.position.set(+u+bareHouse.a,+h+bareHouse.y,+v+bareHouse.b)
   C.rotation.set(+tilt,+face,0)
   C.fov=+w||57
   C.updateProjectionMatrix()
 }
 render()
 return p.pos()
}
tests.overJoists=()=>frameTrip(99,'slip').log
tests.plankSaving=()=>frameTrip(99,'save').log

tests.drawPlank=()=>frameTrip(99,'draw').log
tests.openLadder=()=>frameTrip(99,'ladder').log
// Reach each moving part with the view ray, including the choice of
// iron or cedar. Never access a hit callback or install a nail directly.
function shuttersTest(k=88,variant='both'){
 const walk=frameTrip(99)
 const {a,b,y}=bareHouse
 const h=shutterYard.half
 const dot=new V()
 const state=()=>journey.pairWork
 const q=[]
 const shot=()=>({walk,h,l:state(),log:q,aim,wait,hold,lift})
 const log=()=>q.push([h.doing,h.nails.working?.k,h.nails.working?.tension?.toFixed(2),
    h.gust.toFixed(2),state().onSill,state().tied,state().plucked,state().resolution])
 function aim(p,dt=.29){
    const goal=typeof p==='function'?p:()=>p
    for(let t=0;t<dt;t+=.031){
       const target=goal()
       const u=C.position.x-target.x-a,v=C.position.z-target.z-b
       yaw=Math.atan2(u,v)
       pitch=clamp(Math.atan2(target.y+y-C.position.y,hypot(u,v)),-1.32,1.32)
       update(.031)
    }
 }
 function hold(){
    keys.KeyE=true
    check(action,'No touch '+JSON.stringify(q.slice(-4))+' here '+walk.pos()+' look '+[yaw,pitch]+' targets '+contacts.map(({p})=>sizes(p.toArray())))
    use();update(.017);log()
 }
 function lift(){keys.KeyE=false;update(.024);log()}
 function wait(goal,limit=7){
    let n=0
    while(!goal()&&n<limit){update(.027);n+=.027}
    log()
    check(goal(),'Stuck at '+[k,variant]+' here '+JSON.stringify(q.slice(-6)))
 }
 walk.move(1.658,3.78);walk.look(3.253,3.931,4.108)
 advance(.415,.035)
 if(!k)return shot()
 if(variant==='break'){
    const pin=h.lower.position.clone()
    pin.x-=.126
    aim(pin);hold();lift();advance(1.526,.021)
    check(state().pinTried&&!state().resolution,'No warning')
    if(k===1)return shot()
    aim(pin);hold();wait(()=>h.doing==='break',1.967)
    advance(.636,.026)
    if(k===2)return shot()
    lift();wait(()=>state().resolution)
    check(!state().wood&&state().iron===2,'Wrong break')
    return shot()
 }
 wait(()=>h.gust<.177)
 const ring=()=>dot.set(-.093,.039,-.177).applyQuaternion(h.turn.quaternion).add(h.turn.position)
 aim(ring,.152)
 if(k===1)return shot()
 hold()
 if(h.doing==='reach'){lift();wait(()=>!h.doing);wait(()=>h.gust<.11);aim(ring,.043);hold()}
 check(h.doing==='catch','No catch')
 advance(.621,.031)
 if(k===2)return shot()
 wait(()=>h.doing==='lift',1.335);lift()
 advance(.831,.025)
 if(k===3)return shot()
 wait(()=>state().onSill)
 advance(.531,.031)
 if(k===4)return shot()
 if(variant!=='whole'){
    const fire=n=>()=>dot.copy(h.leaf.heads[n].g.position).applyQuaternion(h.turn.quaternion).add(h.turn.position)
    if(variant==='edge'){
       aim(fire(0));hold();advance(1.236,.028);lift()
       check(!state().plucked,'Buried one released')
       aim(fire(3));hold();advance(3.332,.027);lift()
       check(state().cracks&&!state().plucked,'Split not recorded')
    }
    let count=0
    for(let n of [3,2,1,0,4,5,6,7]){
       if(variant==='one'&&n===4)break
       aim(fire(n),.49)
       if(k===5&&!count)return shot()
       hold()
       check(h.nails.working?.k===n,'Wrong nail '+n+' got '+JSON.stringify(q.slice(-3)))
       advance(.471,.026)
       if(k===6&&!count)return shot()
       wait(()=>h.nails.working?.popped,1.791)
       advance(.178,.021)
       if(k===7&&!count)return shot()
       lift()
       advance(.201,.027)
       if(k===8&&!count)return shot()
       wait(()=>!h.nails.working)
       check(state().plucked&(1<<n),'No nail '+n+' log '+JSON.stringify(q.slice(-4)))
       count++
       if(k===9&&count===3)return shot()
       if(k===10&&count===4)return shot()
       if(variant==='edge'&&count===4)walk.save()
    }
 }
 if(k===11)return shot()
 aim(h.line.base,.566)
 hold();lift()
 wait(()=>state().tied,1.819)
 if(k===12)return shot()
 aim(h.line.base,.441)
 hold()
 wait(()=>h.doing==='lower')
 lift()
 advance(.911,.027)
 if(k===13)return shot()
 advance(1.911,.027)
 if(k===14)return shot()
 advance(1.707,.031)
 if(k===15)return shot()
 wait(()=>state().resolution)
 const goal=variant==='one'?1:variant==='whole'?0:2
 check(state().wood&&state().iron===goal,'Lost something '+JSON.stringify(state()))
 advance(.461,.031)
 if(variant==='edge')walk.save()
 return shot()
}
for(const k of ['one','both','whole','break','edge'])tests['iron'+k]=()=>{const {log,l}=shuttersTest(99,k);return {...l,log:log.slice(-2)}}
function windowLeaf(key){
 const [n,k,mode,delta]=key.split(':')
 const w=shuttersTest(+n,k)
 if(delta)advance(+delta,.031)
 if(mode==='wide')C.fov=68
 if(mode==='narrow')C.fov=41
 if(mode==='other'){
    C.position.set(bareHouse.a+5.224,bareHouse.y+3.883,bareHouse.b+3.61)
    C.rotation.set(.04,1.617,0)
 }
 C.updateProjectionMatrix();render()
 return w.log.slice(-1)
}
function afterShutter(s){
 const [part,v,q,h,i,j,u,l,way]=s.split(':')
 let state
 const {a,b,y}=bareHouse
 if(part==='early'){
    const t=frameTrip(0)
    state=journey.pairWork
    advance(+v||.01,.033)
 }else{
    const q=shuttersTest(+(part||99),way)
    state=q.l
    advance(+v||.01,.032)
 }
 const {J,P}=shutterYard.pair
 const f=g=>[+(g.x-a).toFixed(3),+(g.z-b).toFixed(3),+g.yaw.toFixed(2),g.group.visible]
 if(q!=='auto'){
    const who=q==='p'?P:q==='j'?J:null
    if(who){
       const look=new V(+h,+i,+j).applyAxisAngle(up,who.yaw)
       C.position.copy(who.group.position).add(look)
       C.lookAt(who.x,who.group.position.y+(+u||1.27),who.z)
    }else{
       C.position.set(+q+a,+h+y,+i+b);C.lookAt(+j+a,+u+y,+l+b)
    }
 }
 render()
 return [f(J),f(P),state.iron]
}
// Short camera checks begin just outside the door, with a specified
// delivery. Other tests walk there from the loft by way of the ladder.
function drafted(n=48,iron=2,opening=null){
 if(activity)endActivity()
 let p
 const {a,b}=twoFeet
 if(!opening){
    p=frameTrip(0)
    travelTo(a+.211,b+.241,1.041,-.466)
    const s=journey.pairWork
    Object.assign(s,{resolution:1,iron,wood:1,landed:journey.session-21.32,plucked:iron===2?255:iron===1?15:0,across:1})
 }else p=opening
 const {move,look,useAt,trace,save}=p
 const shiftU=a-bareHouse.a,shiftV=b-bareHouse.b
 const Y=(u,v,h)=>look(u+shiftU,v+shiftV,h)
 const state=()=>journey.pairWork
 const info=()=>({p,activity:activity?.kind,mode:activity?.mode,state:state(),show:[x-a,z-b],Y,view,operate})
 const view=(u,v,h)=>{
    let target=new V(u+a,h+twoFeet.y,v+b)
    for(let i=0;i<5;i++){
       const du=C.position.x-target.x,dv=C.position.z-target.z
       yaw=Math.atan2(du,dv)
       pitch=Math.atan2(target.y-C.position.y,hypot(du,dv))
       update(.023)
    }
 }
 const operate=(...q)=>{
    view(...q)
    check(action,'No action at '+q+' from '+p.pos()+' '+activity?.kind+' '+contacts.map(o=>sizes(o.p.toArray())))
    use();update(.021)
 }
 if(!opening){
    advance(.12,.028)
    move(shiftU-.152,shiftV-.221)
 }
 Y(-.641,-1.709,.671)
 if(!n)return info()
 operate(-.631,-1.669,.682)
 check(activity?.mode==='fit','Board not picked up '+[activity?.mode,x,z])
 advance(1.301,.031)
 if(n===1)return info()
 operate(-2.206,-1.579,.477)
 advance(.482,.021)
 if(n===2)return info()
 advance(1.683,.021)
 if(n===3)return info()
 view(-2.562,-1.391,.489)
 if(n===4)return info()
 operate(-2.561,-1.389,.481)
 advance(1.119,.028)
 if(n===5)return info()
 keys.KeyE=true
 operate(-2.448,-2.213,.524)
 advance(.663,.026)
 if(n===6)return info()
 advance(.901,.031)
 if(n===7)return info()
 advance(1.135,.031)
 keys.KeyE=false
 if(n===8)return info()
 advance(3.86,.026)
 check(!activity&&state().fitted,'Not installed '+JSON.stringify(state()))
 move(shiftU-1.825,shiftV-.672)
 Y(-2.756,-1.81,.381)
 if(n===9)return info()
 operate(-2.45,-1.721,.421)
 check(activity?.mode==='feel','No candle '+[activity?.kind,state().aired])
 advance(3.334,.029)
 if(n===10)return info()
 advance(5.321,.032)
 if(!iron){
    operate(-2.757,-1.326,.696)
    advance(1.453,.033)
    check(state().aired,'Closed '+activity?.kind)
    if(n===11)return info()
    operate(-2.315,-1.851,.425)
    advance(2.571,.027)
    if(n===12)return info()
    advance(2.562,.025)
    if(n===13)return info()
    advance(4.253,.031)
    operate(-2.824,-1.314,.692)
    advance(1.483,.031)
    check(!state().aired,'Still open')
 }
 if(n>=46){
    const q=JSON.parse(JSON.stringify(packWalk()))
    resumeWalk(q)
    advance(.33,.022)
    check(state().fitted&&state().looked,'Lost board or the candle')
 }
 return info()
}
function draftShot(k){
 const [number,n]=k.split(':')
 const t=drafted(+number,+n)
 render()
 return [t.mode,t.state.fitted,t.state.iron,t.state.aired]
}
tests.cedarTick=()=>drafted(66,2).state
tests.ironTick=()=>drafted(66,0).state

// The tabletop plays in the house. Start from a delivered shutter,
// then exercise both a passive listener and a player setting the pace.
function hearJasper(s=233,iron=2,mode='both',open=null,quick=false){
 const {a,b,y}=twoFeet
 const lodge=open||drafted(0,iron)
 const state=()=>journey.pairWork
 const {p,view,operate}=lodge
 const info=(n=0)=>({mode:activity?.mode,t:activity?.t,id:voiceId,part:activity?.part,beat:activity?.music?.beat,heard:state().played,
     hand:activity?.player,done:state().dances,turn:state().spins,frames:n})
 p.move(a-bareHouse.a+1.269,b-bareHouse.b-.852)
 advance(.207,.03);view(1.442,-2,.874)
 if(s<0)return info()
 const {tinAt}=shutterYard.pair.duet.kit
 operate(...(quick?[tinAt.x,tinAt.z,.871]:[1.471,-2,.864]))
 check(activity?.kind==='duet','Fiddle at supper '+[activity?.kind,voiceId,x-a,z-b,JSON.stringify(state()).slice(-214)])
 const k=activity
 let wood=-3,sign=-1,now=-3,stage=-1,turns=0,n=0
 const lead=[]
 function tap(cup){
    const key=cup?'KeyD':'KeyA'
    activityKey(key);keys[key]=false
 }
 while(activity&&k.t<s){
    update(.031)
    if(!activity)break
    n++
    if(mode==='look')continue
    if(mode==='quit'&&k.t>6.833&&!k.stand){k.stand=true;activityKey('Space');continue}
    if(mode==='cut'&&k.mode!=='play')moveLine()
    if(k.mode==='knock'&&!listening()&&!k.player.hits)tap(false)
    if(k.mode==='count'&&!listening()&&time-now>.447){
       tap(false);now=time
    }
    if(k.mode==='play'&&k.music){
       let m=k.music
       if(stage!==k.part){stage=k.part;turns=0;wood=-2;sign=-1;lead.push([stage,+m.pace.toFixed(2)])}
       const beat=Math.round(m.beat/m.bar)
       if(m.beat>=beat*m.bar&&wood!==beat){tap(false);wood=beat}
       const index=Math.floor(m.beat/14)
       if(k.part>1&&m.beat>index*14+.418&&m.beat<index*14+1.407&&index>sign){
          if(!turns){tap(true);turns=time}
          else if(time-turns>=.202){tap(true);turns=0;sign=index}
       }
    }
 }
 if(s>250){
    check(!activity,'Playing forever '+JSON.stringify(info()))
    const q=JSON.parse(JSON.stringify(packWalk()))
    resumeWalk(q);advance(.254,.026)
    if(mode==='quit'){
       check(!state().dances,'Credited unfinished tune')
       return info(n)
    }
    check(state().played===iron+2&&state().dances>=1,'Missing tune '+JSON.stringify(info()))
    if(mode!=='look'&&iron>0)check(state().spins>=2,'No turns '+JSON.stringify(info()))
    if(mode!=='look')check(state().rhythm>5,'Missed rhythm '+JSON.stringify([lead,info()]))
 }
 return {...info(n),lead}
}
function fiddleShot(k){
 const [s,i,u,c,f,g,h,j,way]=k.split(':')
 const q=hearJasper(+s,+i||2,way||'both',way==='warm'?drafted(44,+i||2):null)
 if(u&&u!=='auto'){
    const {a,b,y}=twoFeet
    C.position.set(+u+a,+c+y,+f+b)
    C.lookAt(+g+a,+h+y,+j+b)
 }
 render()
 return [q.mode,q.part,q.id,q.t,q.beat,q.turn,q.hand?.turns]
}
tests.atSupper=()=>hearJasper(336,0,'look')
tests.twoTunes=()=>hearJasper(365,1,'both')
tests.rant=()=>hearJasper(375,2,'both')
tests.hearAgain=()=>hearJasper(365,2,'quit')
