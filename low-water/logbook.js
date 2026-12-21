
// Checkpoint files hold facts about the walk, never meshes, audio or clocks.
// Rehearsing the escape keeps a second copy of the last Sunday afternoon.
let saveOK=true,lastAuto=-15,fieldMap=false,inkRoute=false,pageIndex=0,paperBase=null
let previousRecord=null,lastBookmark=null
const WALK_FORMAT=4
function readWalk(bookmark=false){
 try{
   const s=localStorage.getItem(mainSaveKey+(bookmark?'.Sunday':''))
   if(!s)return null
   let data=JSON.parse(s)
   if(data?.schema===WALK_FORMAT&&data.journey?.kits&&data.threads&&Array.isArray(data.position))return data
 }catch(e){saveOK=false}
 return null
}
function packWalk(){
 let origin=inSaddle()?[...dismountAt(mount),yaw,-.076]:rowTask?.from||(room?returnSpot:null)||[x,z,yaw,pitch]
 if(activity?.from)origin=activity.from
 if(activity?.kind==='lift')origin=stepClear(activity.cart)
 if(activity?.kind==='bench')origin=[...endOfBench(activity.last,1),activity.last[2],-.5]
 const record={schema:WALK_FORMAT,journey,threads,position:origin,phase,room,met,fitted,waterCup,helped,befriended,trained,coatWon,barrelPlan,boxMoved,gateOpen,
  nailMask:nailHeads.reduce((f,n,i)=>f|(n.visible?0:1<<i),0),weight,studied,stickOwned,tidesKnown,routeName,pursuits,caught,
  spoken:[...spoken],quiet,pass,page:episodeIndex[pageIndex-1]?.id,
  savedAt:Date.now(),closed:!!finished}
 if(room==='lease'){
    const h=indoor.place
    record.stairs=[h.level,h.flight??-1,x,z,yaw,pitch]
 }
 const level=shutterYard.record()
 if(level)record.openFrame=level
 const gallery=gaolRound.record()
 if(gallery)record.gallery=gallery
 if(room==='circle'){
    const words=queue.slice()
    if(voiceId&&time<until)words.unshift(voiceId)
    record.supper={place:[x,z,yaw,pitch],words}
 }
 record.pie=footTrade.visiting.pack()
 if(activity?.kind==='soundings')record.scow=activity.state()
 if(activity?.kind==='landing')record.landing=activity.state()
 if(inPrologue&&activity?.kind==='pilot'){
   const {step,u,v,hand,along,bite}=activity
   record.deck={step,u,v,hand,along,bite,yaw,pitch}
   if(activity.hinge)Object.assign(record.deck,{u:.701,v:3.344,yaw:-.114,pitch:-.825})
 }
 return record
}
function saveWalk(force=false){
 if(!started||journey.skip||(!force&&(transition||time-lastAuto<.13))||SIMULATION&&!window.testSaves)return
 try{
  const serialized=JSON.stringify(packWalk())
  localStorage.setItem(mainSaveKey,serialized)
  if(!phase&&room!=='home'&&journey.day===2)localStorage.setItem(mainSaveKey+'.Sunday',serialized)
  lastAuto=time;saveOK=true
 }catch(e){saveOK=false}
}
function resumeWalk(record){
 if(!record)return
 hush()
 journey=record.journey
 Object.assign(threads,record.threads)
 if(record.deck){beginPilot(record.deck);return}
 if(record.landing){startArrival(record.landing);return}
 ;({met,fitted,waterCup,helped,befriended,trained,coatWon,barrelPlan,boxMoved,gateOpen,weight,studied,stickOwned,tidesKnown,pursuits,caught,quiet}=record)
 phase=record.phase
 if(journey.watch===2)journey.watch=1
 if(journey.ferry===2)journey.ferry=1
 spoken=new Set(record.spoken)
 if(record.page)remember(record.page)

 nailHeads.forEach((o,i)=>o.visible=!(record.nailMask&(1<<i)))
 nails=nailHeads.filter(o=>!o.visible).length;lowBoard.open=!!journey.boardDown
 if(boxMoved){boxWall.open=true;box.position.x=4.87;wall(4.87,57.3,1.55,1.43,1.32)}
 restoreYard();churchDoor(tale('aisle'))
 resetStreet();resetFord();saddleReady()
 routeName=record.routeName||''
 branch.visible=!stickOwned
 travelerRestore()
 if(phase===0){
   let [a,b,c=0,p=-.11]=record.position
   if(!free(a,b)||b<-.2&&!deck(a,b)){a=-6;b=83;c=0}
   travelTo(a,b,c,p)
   shutterYard.restore(record.openFrame)
   night=0;light()
   if(record.scow&&journey.day===1&&journey.ferry===3){night=.076;light();stepOnScow(record.scow);return}
   if(record.room==='lease'){enter('lease');enterLease(record.stairs)}
   else if(record.room==='home')enter('home')
   else if(record.room==='workshop')enter('workshop')
   else if(record.room&&trades[record.room])enter(record.room)
   else if(['stable','tavern'].includes(record.room))enter(record.room)
   footTrade.visiting.resume(record.pie)
   if(!gaolRound.restore(record.gallery)&&journey.jail===1)journey.jail=0
   label(dayNotice())
 }else if(phase===1){
   beginNight()
   if(record.position[1]<-5&&record.position[1]>-111){
     pass=record.pass
     const v=-Math.min(fordRetries[pass],Math.max(6,-record.position[1]))
     routeName=record.routeName
     travelTo(ford(v),v,0,-.18);safe=true
     staff.visible=stickOwned
     label('Low water   ·   The last sandbar')
   }
 }else if(phase===4){
   if(record.room==='circle')enterTogether(false,record.supper)
   else if(record.room==='landing')arriveAtHall(true)
   else arrived()
 }else{
   if(phase===2&&journey.atBank===2){
      journey.atBank=1
      spoken.delete(9)
   }
   resumeTrail()
   if(journey.rest&&phase===2){
      const [u,v]=daylightHide
      travelTo(u-.71,v,-.22,.042);crouch=true
      night=.13;light();shelterBegin(journey.underThorn||0);speech(...inTheBushes[shelter.stage]);label(shelter.stage===4?'Seven that evening':'Daylight  ·  Wait under cover')
   }
 }
}
function travelerRestore(){
 if(studied>=4){walker=110;seen=true}
 else{walker=studied?-route[studied][0]:0;waiting=watching=false;seen=studied>0}
}
function clearRun(){
 try{localStorage.removeItem(mainSaveKey);localStorage.removeItem(mainSaveKey+'.Sunday')}catch{}
}

function clockNote(sec){
 const minutes=Math.floor(sec/60)
 return (minutes>=60?Math.floor(minutes/60)+'h ':'')+minutes%60+' min'
}
// Map ink is generated from the exact same streets, doorways, wharves and walls.
function currentPlace(){
 if(room&&places[room])return places[room].name||room
 if(inMeeting(x,z))return 'Dutch church'
 if(z<8)return 'Water’s edge'
 if(dist(farmX,farmZ)<12)return 'The open barn'
 if(z>165)return 'The fields'
 if(x<-185)return 'Upriver'
 if(x>270)return 'The lower road'
 if(z>99&&x>38)return 'The upper road'
 if(x>94&&x<164&&z>22&&z<70)return 'Market'
 if(z<27)return 'Water Street'
 if(x>-32&&x<24&&z>38&&z<91)return 'Joiner’s yard'
 return 'Brunswick'
}
function mapTarget(){
 if(!phase&&journey.tack)return journey.tack
 if(!pageIndex||phase)return directions()
 const id=episodeIndex[pageIndex-1]?.id
 return id?optionalPoint(id):directions()
}
function activeHint(){
 if(!phase&&journey.tack)return 'I can show the mark to somebody on the road. Hold G to look at the sketch while walking.'
 if(pageIndex&&!phase)return optionalCopy(episodeIndex[pageIndex-1].id)
 if(phase===1)return 'Get to the split tree. Crouch behind the crates. A thrown stone will draw a man away from his post.'
 if(!journey.day){
   if(journey.jail===0)return 'A man I knew in New York is here. I’ll ask at the jail across from the well. They might let me take him some water.'
   if(journey.jail===1)return 'Wait by the gate until they’ve counted the men.'
   if(journey.jail===2)return waterCup?'He’s in the middle bay. I need to crouch where he can reach me.':'There’s a cup beside the well on the other side of the upper road.'
   if(journey.jail<5)return 'The guard looks in at the end doors. That’s when we can talk. The wooden ledge runs between the bars, to the right of his feet.'
   return 'The road is watched. I’ll go to the ferry after work next time. N ends this walk.'
 }
 if(journey.day===1)return [
 'The old man in the blue cap works at the ferry. What does he do when the boat can’t run?',
 'The little boat is at the end of the dock. I can help catch the drifting kegs.',
 'I need to get a line round three kegs and turn for home.',
 journey.shoal?.told?'Jonas needs help getting off the bar. His boat is on the left as I walk out along the wharf.':'I should tell Jonas about his barrels. White shirt. Upstream at the long wharf.',
 'I can ask Jonas now about his brother. He’s at the little landing by the red cloth.',
 'Broken water over shallow ground. If a boat bottoms out there, what about a man on foot? N brings me back on Sunday.'
 ][journey.ferry]
 if(studied<4)return 'Find the bare forked tree near the landing. Watch the wader’s feet. Mark each turn as he pauses.'
 if(!stickOwned)return 'That fallen branch can probe ahead in the dark.'
 return ['The keeper at the Crooked Crown should know which man has the watch tonight. I can risk it now with N.',
 'Watch him outside the little building on Queen Street. Keep a good distance when he turns.',
 'He leaves a deep heel print when he turns. I can follow that round the corner.',
 'One in the morning. I can make preparations, or sit down to supper with N.'][journey.watch]
}
function drawBook(){
 if(!fieldMap)return
 if(!paperBase)paperBase=basemap()
 const target=mapTarget(),entry=episodeIndex[pageIndex-1],main=!entry||phase
 const tack=!phase&&journey.tack
 const ribbon=entry&&!main&&tale(entry.id).complete
 $('place').textContent=currentPlace()
 $('leafName').textContent=tack?'On the road':main?(phase?'Sunday night':dayNotice()):entry.title
 $('leafBody').textContent=activeHint()
 const g=$('parchment').getContext('2d')
 g.drawImage(paperBase,0,0)
 g.save();g.scale(3,3);g.translate(332,57)
 const [u,v]=leafOrigin()
 if(!phase)lineOnTheFarm(g)
 if(target){
   const l=takeBearing(target,inkRoute)
   if(inkRoute)pencilRoute(g,l)
   pencilRing(g,l.a,l.b)
   const yards=Math.round(l.metres*1.09361)
   $('leafWhere').textContent=(l.where||'Brunswick')+'  ·  '+(yards<3?'Here':yards+' yd'+(l.path.length?' on foot':''))
   if(inkRoute&&!l.path.length&&yards>6)$('leafWhere').textContent+='  ·  No path found'
 }else $('leafWhere').textContent=ribbon?'Finished':''
 compassNib(g,u,v);g.restore()
 const count=episodeIndex.filter(e=>threads[e.id]?.complete).length
 $('bookFoot').textContent=(!phase?'← →  stories     Tab  nearby     R  main     ':'')+(inkRoute?'H  hide route':'H  trace route')+'     M  fold'
 $('keeps').textContent=[waterCup&&'Water',fitted&&'Window',coatWon&&'Coat',befriended&&'Mare',journey.kits.fat&&'Tallow',barrelPlan&&'Bell',nails===2&&'Loose board',gateOpen&&'Hoist',stickOwned&&'Branch',count&&(count+(count===1?' story':' stories'))].filter(Boolean).join('   ·   ')
 $('markHint').textContent=phase?'Under cover':'Click to mark  ·  Hold G on the road'
}
function mapKey(code){
 if(['KeyM','Escape','KeyP','KeyE','Enter'].includes(code))return openBook()
 if(['Home','KeyR','Digit0'].includes(code))selectedEntry(0)
 if(!phase&&['ArrowLeft','ArrowRight','KeyD','KeyA'].includes(code)){
   const steps=episodeIndex.length+1
   selectedEntry((pageIndex+(['ArrowLeft','KeyA'].includes(code)?-1:1)+steps)%steps)
 }
 if(!phase&&code==='Tab')seekNearby()
 if(code==='KeyH')inkRoute=!inkRoute
 drawBook()
}
function openBook(){
 if(!started||transition||paused||finished||rowTask||activity&&!inSaddle())return
 if(phase>1)return hint()
 if(chart||!room&&((watching&&studied<4&&dist(10,4)<12)||phase&&z<3)){
  chart=!chart;showChart();return
 }
 if(!fieldMap){
   directHand.clear()
   fieldMap=true;keys={};action=null;holding=false;drag=null;pressAt=null
   lowerNib()
   $("contact").hidden=true
   inkRoute=!phase&&((journey.traced&&journey.traced===(pageIndex||'main'))||!!journey.tack)
   if(phase)pageIndex=0
   audio?.suspend()
   $('folio').hidden=false;drawBook()
 }else{
   if(!phase)journey.traced=inkRoute?(pageIndex||'main'):null
   fieldMap=false;$('folio').hidden=true;lowerNib()
   audio?.resume()
 }
}

