// Three composite after-work walks. The journal remembers observations, while
// patrol positions, tide and what the player can get away with remain live.
function stateNote(txt){
 label(txt)
 if(typeof saveWalk==='function')saveWalk()
}
function dayNotice(){
 return ['After work  ·  At the jail','Another evening  ·  The ferry','Sunday  ·  Low water'][journey.day]
}
function travelTo(u,v,angle=0,look=-.1){
 x=u;z=v;yaw=angle;pitch=look;eye=underfoot(u,v)+1.59;crouch=false;keys={};action=null
 C.position.set(u,eye,v);C.rotation.set(pitch,yaw,0);lastDry=[x,z]
}
function directions(){
 if(room||phase>1)return null
 if(phase)return safe?[ford(z-6),z-6,'The far bank']:[7,5,'Split tree']
 if(journey.day===0){
  if(journey.jail===0)return [177,115,'Jail · Across from the well']
  if(journey.jail===1)return [176,115,'The turnkey']
  if(journey.jail===2&&!waterCup)return [181,103,'The well on the upper road']
  if(journey.jail<5)return [183,122,'The man from New York']
  return [-21,6,'Next walk · Ferry']
 }
 if(journey.day===1){
  if(journey.ferry===1)return [-16,-4,'Board the skiff']
  if(journey.ferry===3)return journey.shoal?.told?[-116,-9.31,'Grounded boat · Long wharf']:[-118,6,'Jonas · The long wharf']
  if(journey.ferry===4)return [cutEnd[0],-1,'Jonas · Red cloth']
  if(journey.ferry>=5)return [7,5,'Sunday · The forked tree']
  return [-21,6,'Ferry landing']
 }
 if(studied<4||!stickOwned)return [8,4,'Watch the crossing']
 if(journey.watch===0)return [-14,60,'Crooked Crown · Keeper']
 if(journey.watch===1)return [43,45,'The watch house']
 if(journey.watch===2)return [locals.rounds.x,locals.rounds.z,'The watchman']
 return [1,84,'Supper']
}
function dailyHint(){
 if(room||phase!==0)return false
 let p=directions(),answer=''
 if(rowTask)return rowHint()
 if(journey.day===0){
   answer=journey.jail===0?(z>56&&x<24&&x> -32?
    'Down the cart road, then turn right past the stockade. M opens the map.':
    'Past the church tower to the upper road. Ask the turnkey by the gate across from the well.'):
    journey.jail===1?'Listen for the count by the gate. The turnkey will let you in.':
    journey.jail===2?waterCup?'Crouch at the stocks. Aim at the young man to give him water.':'Fill the cup at the well across the upper road.':
    journey.jail===3?'Wait by the young man. When the watch walks away, crouch and talk again.':
    journey.jail===4?'Set the cup on the ledge to the right of the stocks.':
    'N for your next walk, or stay and explore.'
 }else if(journey.day===1){
  answer=['Find the man in the blue cap beside the ferry landing.','Look from the end of the ferry dock toward the little boat on your right.','Take the line at each floating keg.',journey.shoal?.told?'On the left as you walk out along the long wharf. Look down into the boat loaded with barrels.':'Upstream, at the head of the long wharf. Ask Jonas in the white shirt.','Talk to Jonas under the red cloth. Ask about his brother.','N for Sunday, or walk back and see how the town changes.'][journey.ferry]
 }else if(studied<4){
  answer=watching?boatNear()?'Turn to Jonas or crouch while the boat goes by.':'Follow the white shirt. Hold Z for a closer look. Aim and press E when he turns.':'At the forked tree, aim at the man about to wade and press E.'
 }else if(!stickOwned)answer='Take the branch from the ground below the split tree.'
 else if(journey.watch===2)answer='When he turns, watch the ground for his fresh heels. Crouch at a wall to listen.'
 else if(journey.watch===1)answer='Watch the man outside the watch house from a few steps back.'
 else if(!journey.watch)answer='Talk to the keeper inside the Crown about the night watch. N skips to supper.'
 else answer='N to sit down to supper. Or prepare another route out of the yard.'
 label(answer+(p&&dist(p[0],p[1])>20&&journey.watch!==2?'  ·  M for map':''))
 return true
}
function outing(){
 if(journey.day===2)return false
 if(journey.day===0&&journey.jail<5||journey.day===1&&journey.ferry<5){
  if(room)label('Finish this walk before you turn in. H for a hint.')
  else dailyHint()
  return true
 }
 hush()
 fade(journey.day===0?'Another day after work':'Sunday afternoon',()=>{
  journey.day++
  journey.mountAt=null;saddleReady()
  resetStreet();night=0;light()
  travelTo(-6,83)
  label(dayNotice())
  if(journey.day===1)speech('outFerry')
  else speech('fordSunday')
  saveWalk()
 })
 return true
}
function storyTalk(g){
 switch(g.key){
 case 'joiner':
  if(journey.shedNoise&&!journey.comments.shedVisit){
    journey.comments.shedVisit=true
    sayHere(g,'shedVisit','shedNod',gateOpen?'shedCome':null)
  }else if(gateOpen&&!journey.comments.shedCome&&!journey.comments.shedVisit){
    journey.comments.shedCome=true
    sayHere(g,'shedCome')
  }else if(!journey.day)sayHere(g,'lead','street')
  else if(journey.day===1)sayHere(g,'outFerry')
  else sayHere(g,fitted?'sashDone':'sashWait')
  return true
 case 'keeper':
  if(journey.jail<2)gaolRound.count(g)
  else if(journey.jail===2)sayHere(g,waterCup?'inside':'gaolWater')
  else if(journey.comments.shownCup&&dist(locals.jailWatch.x,locals.jailWatch.z)<10.3)sayHere(g,'blank','barsClear')
  else sayHere(g,'blank')
  return true
 case 'ferryman':
  if(!journey.day)sayHere(g,journey.jail>=5?'nextVisit':'atFerry')
  else if(journey.ferry<2){
   journey.ferry=1
   sayHere(g,'ferryAsk','ferryReply','ferryDing','ferryStart')
   stateNote('The little boat at the end of the ferry dock')
  }else if(journey.ferry<=4)sayHere(g,'ferryThanks','tideLow')
  else sayHere(g,'ferryNight')
  return true
 case 'jonas':
  if(journey.day===2){talkOnBank(g);return true}
  boatMan(g)
  return true
 }
 return false
}
const barred=new T.Group(),gaolFloor=height(183,122)
S.add(barred);barred.position.set(183,gaolFloor,122.91)
const prisoner=cast(barred,"captive",0,.15,0,1.21)
const offeredCup=new T.Group()
barred.add(offeredCup)
offeredCup.visible=false


// The room is let into a wall facing the yard. Leave room for the
// watchman's path along the gallery, and for the cup passed at knee height.
wall(183,123.924,4.403,3.995,2.836)
function prison(dt){
 const g=locals.jailWatch
 barred.visible=dist(183,122)<77
 youngMan(dt,g)

 if(dist(183,121)>39)return
 if(journey.jail===1){
  if(!listening()||(voiceId==='inside'&&time-voiceStart>.44)){
    journey.jail=2;stateNote('The middle bay  ·  Keep low by the stocks')
  }
 }
 gaolRound.procedure(dt)
 ironwork.invite()
 const d=dist(183,122.21)
 if(d<6&&journey.jail===0&&!listening()&&!spoken.has('barsLook')&&!spoken.has('gate'))say(x>184.8?'barsLook':'gate')
 if(d<4.75&&journey.jail>=5&&tale('bread').stage===3&&!tale('bread').complete&&!listening())say('barsBread')
 if(d<5.3&&journey.jail===2&&!listening())say(40)
 if(d>2.77||journey.jail<2||time-gaolView.sip<3.61||time-gaolView.drop<clearRail)return
 const close=gaolRound.guarding()
 if(journey.jail===4){
   if(!listening()||voiceId===42||voiceId==='remember')reach(182.585,gaolFloor+.561,121.757,.449,()=>{
     if(!crouch){if(!listening())say('drink');labelOnce('railLow','C  ·  Get down where he can reach');return}
     if(z<120.93||abs(x-182.75)>.944){if(!listening())say('nearHatch');labelOnce('rail','Come up to the wooden ledge.');return}
     setDownCup()
     impact(231);converse('answer',60,...(journey.comments.stockPin?['barsSame']:[]))
     stateNote('N  ·  Another evening after work')
   })
   return
 }
 if((listening()||gaolRound.questioning())&&journey.jail===3)return
 reachPerson(183,gaolFloor+.966,122.91,.572,()=>{
   if(journey.jail>=5){if(!receipt())speech('remember','answer');return}
   if(!waterCup)return speech("gaolWater")
   if(!crouch){speech("drink");label("C  ·  Get down where he can reach");return}
   if(journey.jail===2){
     if(z<120.966||abs(x-183)>.679){
       if(!listening())say('nearHatch')
       labelOnce('hatch','Come up to the opening.')
       return
     }
     met=true;journey.jail=3;offerDrink()
     fx(true)
     if(voiceId===40)converse("low",41,"drag","why","why2","listen")
     else speech("low",41,"drag","why","why2","listen")
   }else if(close){
     if(journey.comments.warnedAtBar)speech('barsDown')
     else{journey.comments.warnedAtBar=true;speech('wait')}
     label("Wait for him to check the end doors.")
   }else{
     journey.jail=4
     speech("road","ferryman",42,"remember")
     stateNote("Set the cup on the wooden ledge.")
   }
 })
}
function campaignTick(dt,moving){
 if(phase)return
 prison(dt)
 ferryWork(dt)
 followWatch(dt)
 if(journey.day===0){
   if(z<72&&journey.jail===0&&x<35&&z>30)say('out')
   if(journey.jail===0&&x>35&&x<137&&z>44&&z<145)say('wife')
 }
 if(journey.day===2&&studied===4&&stickOwned&&!journey.watch&&dist(8,4)<16)say('nightListen','crown')
}

