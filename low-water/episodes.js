
// A lead can come from a neighbour, an object or an open door. Their decisions
// live with the town. Rehearsing an escape never reopens a settled promise.
const episodeIndex=[],stories={},trades={},leadByName={},streetEvents=[]
let activity=null
function episode(id,title,who,details){
 const info={id,title,who,...details}
 episodeIndex.push(info);stories[id]=info
 for(let k of [who,...(details.others||[])]) (leadByName[k]??=[]).push(info)
 if(details.tick)streetEvents.push(info)
 return info
}
function portrait(k,what){
 const g=locals[k]
 return [g.x,g.z,what||titles[g.role]]
}
function address(k,what){
 const b=places[k]
 return [b.x,b.z+b.front*.68,what||b.name]
}
function optionalPoint(id){
 const story=stories[id],t=tale(id)
 if(!story)return null
 if(t.complete)return null
 const dest=story.where?.(t)
 if(Array.isArray(dest))return dest
 if(dest&&places[dest]&&(!locals[dest]||id==='bread'||id==='brother'))return address(dest)
 return portrait(dest||story.who)
}
function optionalCopy(id){
 let t=tale(id),info=stories[id]
 if(!info)return ''
 return t.complete?t.coda||info.coda:info.note(t)
}
function remember(id){
 let page=episodeIndex.findIndex(i=>i.id===id)
 if(page>=0){journey.tack=null;pageIndex=page+1}
}
function nextBeat(id,stage,words=[],message){
 let t=tale(id)
 t.stage=stage
 remember(id)
 if(words.length)speech(...words)
 if(message)label(message)
 saveWalk(true)
}
function resolve(id,outcome,kit,...lines){
 const t=tale(id)
 if(!t.complete){
   t.complete=true
   t.coda=outcome
   t.at=journey.session
   if(kit)journey.kits[kit]=true
   journey.choices[id]=kit||'kept'
   note(293,293,1,.028);note(440,440,1,.033,.13)
   label(stories[id].title+'   ·   '+(kitLabel[kit]||'Kept in my notes'))
   saveWalk(true)
 }
 if(lines.length)speech(...lines)
 remember(id)
}
const kitLabel={
 feed:'Bread for the road',dog:'A familiar scent',shawl:'Dark shawl',edge:'A sharpened blade',
 balanced:'Steady cargo', line:'A longer boat hook', sight:'A glass for long distances', knot:'A sound splice',
 strong:'Save your breath',echo:'A quieter tread',quiet:'Ward has a message for his company',rag:'A soft wrap for your boots',
 lamp:'A hooded light',seal:'An impression in wax',fat:'Greased hinges',cork:'Cork plug',
 coat:'An errand for Barlow',word:'A word between us',oars:'A well-trimmed oar',refuge:'A place under cover',post:'A word at the inn'
}
function optionalTalk(g){
 let choices=leadByName[g.key]
 if(!choices)return false
 for(let e of choices){
   let t=tale(e.id)
   if(!t.complete&&e.wants?.(t,g.key)){
      remember(e.id)
      e.say(t,g.key);return true
   }
 }
 for(let e of choices){
   if(g.key!==e.who&&!e.accept?.(tale(e.id),g.key))continue
   let t=tale(e.id)
   if(t.complete){
     if(e.return)e.return(t,g.key)
     else sayHere(g,...e.again)
   }else{remember(e.id);e.say(t,g.key)}
   return true
 }
 return false
}
function optionalTick(dt,moving){
 crookedStep.walk(dt,moving)
 if(phase){
   timberWork.barn.visible=phase===1&&dist(farmX,farmZ)<66
   netGroup.visible=netLights.visible=false
   climbGate.work.visible=watermill.root.visible=watermill.seat.visible=beeGrove.root.visible=apiary.visible=appleBoughs.visible=false
   for(let o of dyeStands)o.bed.visible=phase===1&&dist(o.u,o.v)<44
   alley.visible=phase===1&&dist(-25,138)<62
   jarCrates.visible=phase===1&&dist(-135,5)<65;inYard=false;daysail.hull.visible=false
   washDeck.visible=phase===1&&dist(349,91)<65
   keysRope.visible=phase===1&&dist(298,133)<45
   flockRoot.visible=phase===1&&dist(10,180)<58
   strays.visible=straggler.group.visible=hack.visible=tackle.visible=cargoMoored.visible=trainingLine.visible=ventGroup.visible=false
   return
 }
 if(!tailWatch){
  atTheMarket(dt,moving)
  atShopWindow()
  halfDoors.contact()
  const b=places.lease
  crookedStep.offer()
  if(dist(b.x,b.z)<2.88&&z>b.z-.146)reach(b.x,b.y+1.371,b.z,.924,()=>thumbLatch.open('lease'))
  for(let kind of Object.keys(trades)){
    const p=places[kind]
    if(dist(p.x,p.z)>2.84||p.front*(z-p.z)<-.37)continue
    reach(p.x,p.y+1.37,p.z,.835,()=>thumbLatch.open(kind))
  }
  for(let f of streetEvents)f.tick(tale(f.id),dt,moving)
 }
}
function optionalHint(){
 if(activity){label(typeof activity.hint==='function'?activity.hint():activity.hint||'Space to stand back.');return true}
 if(!phase&&!room&&!rowTask&&!tailWatch&&dist(beforeHisName.u,beforeHisName.v)<3.174){
    const s=silverStory()
    if(!s.done||!s.heardBack){
       label(s.signing?'Put a hand on Philip’s list. Hold the sheet steady for him.':
         s.where==='pocket'||s.where==='phoebe'?'Speak to Philip at the table beside the green door.':
         s.done?'Inside the green door. Look for Phoebe in the room to the left.':
         s.philip?'Go in the green door beside the steps. Phoebe is upstairs.':
         'Ask the man with the quill what he’s writing.')
       return true
    }
 }
 if(!phase&&!room&&!rowTask&&journey.comments.ruleAt===11&&dist(shortMeasure.u,shortMeasure.v)<4.86){
   label('Hold the paper against the white board just to the left of Ralph’s bench.');return true
 }
 if(room&&indoor.counter){
   let c=indoor.counter
   label(c.tip?.()||'Look at the work on the table, or speak to the person behind it.')
   return true
 }
 if(!phase&&!room&&!rowTask&&pageIndex>0&&!tailWatch){
   let e=episodeIndex[pageIndex-1]
   if(!e||tale(e.id).complete)return false
   label(optionalCopy(e.id));return true
 }
 return false
}
function registerRoom(kind,id,keeper,make,theme='trade',extra={}){
 trades[kind]={id,keeper,make,theme,...extra}
}
function enterTrade(){
 let b=indoor.counter
 if(!b)return
 const e=trades[room],t=tale(e.id)
 b.arrive?.()
 // On a second visit the camera can be inside one frame before the
 // first indoor tick. Seat the owner now, before the door clears.
 b.perform?.()
 if(t.complete){if(e.onReturn)e.onReturn(t);return}
 remember(e.id)
 if(e.intro)e.intro(t)
 else if(!t.stage&&e.keeper)optionalTalk(locals[e.keeper])
 else if(e.welcome)speech(...e.welcome)
}
function offerCounter(dt){
 const b=indoor.counter
 const def=trades[room]
 if(!b||!def)return
 let t=tale(def.id)
 b.perform?.()
 if(b.special)b.special(t,dt)
 if(indoor.scene.userData.delivery)offerJar(indoor.scene.userData.delivery)
 if(def.keeper&&dist(b.a,b.b)<4.18){
   reachPerson(b.a,1.334,b.b,.427,()=>{
    let k=locals[def.keeper]
    if(def.talk)def.talk(t)
    else if(!optionalTalk(k))speech(k.line||'goOn')
   })
 }
 if(b.work&&!(room==='potter'&&t.stage===5)&&dist(b.work.position.x,b.work.position.z)<3.28&&(!t.complete||def.replay||def.read)){
   reach(b.work.position.x,b.work.position.y+.108,b.work.position.z,.67,()=>beginBench(b))
 }
}
function startActivity(act){
 if(activity)return
 keys={};crouch=false;action=null;holding=false
 $("cue").textContent=$("stance").textContent=""
 $("contact").hidden=$("aim").hidden=true
 $("label").style.opacity=0
 chart=false;showChart()
 staff.visible=false
 activity=act
 act.started=time;act.t=0
 document.body.classList.add("engaged")
 act.onStart?.()
}
function endActivity(done=false){
 const act=activity
 if(!act)return
 activity=null;action=null;keys={};holding=false
 document.body.classList.remove('engaged','atbench')
 $('finger').hidden=true
 $("stance").textContent=$("cue").textContent=""
 $("shade").style.boxShadow=""
 act.onEnd?.(done)
 if(act.table)act.clearHands?.()
 if(act.view){C.fov=68;C.updateProjectionMatrix()}
 if(act.from){
   travelTo(...act.from)
   if(act.low){crouch=true;eye=underfoot(x,z)+.9;C.position.y=eye}
 }
 R.shadowMap.needsUpdate=true
 saveWalk(true)
}
function activityKey(code){
 if(!activity)return false
 if(inPrologue&&["KeyN","Space","Backspace"].includes(code))return true
 if(['KeyH','KeyP','Escape'].includes(code))return false
 if(code==='Space'&&activity.putBack){activity.putBack();return true}
 if(code==='Space'||code==='Backspace'||code==='KeyN'){
   endActivity()
   return true
 }
 if(code==='KeyE'){if(activity.useKey)activity.useKey();else use();return true}
 if(code==='KeyC')activity.undo?.()
 else activity.key?.(code)
 return true
}
function activityTick(dt){
 const a=activity
 if(a.streetAt&&!room&&!phase){
    // Keep passers-by and wagons moving in an outdoor close view. Leave the
    // person whose hands we are using and all choice points to that view.
    updatesInTown(dt,false,a.streetAt)
    scratchAbout(dt)
    contacts.length=0;action=null
 }
 const keeper=room&&indoor?.counter
 // Solve a shared load after both grips have moved. Reading the bar
 // one frame early let Elias trail it by a handspan on slower displays.
 const together=keeper&&a===keeper.task&&a.assist
 if(keeper){
    roomLight()
    if(!together)keeper.perform?.()
 }
 a.t+=dt;action=null
 a.tick(dt)
 if(together&&activity===a)keeper.perform?.()
 if(activity&&a===activity&&a.endAt&&a.endAt<=time){
    if(a.stepAshore)fade('',()=>endActivity(true),true)
    else endActivity(true)
 }
}
function startOver(s){
 if(s.ending)return
 s.undo?.()
}
function inspectInside(){
 if(room&&trades[room])enterTrade()
}

