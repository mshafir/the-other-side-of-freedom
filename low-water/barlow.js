
// The Crown's house game. The currency is chalk. The coat is a favour after
// the visitor's request, never a wager or a way to purchase the man's liberty.
function innMarks(o,t){
 const {die,mark,cup,shadow}=o
 mark.position.x=die.position.x;mark.position.z=die.position.z
 let gap=clamp((die.position.y-boardHigh-dieHalf)/.153)
 mark.material.opacity=die.visible?.956-.712*gap:0
 mark.scale.set(.103+gap*.085,.098+gap*.069,1)
 shadow.position.x=cup.position.x;shadow.position.z=cup.position.z
 shadow.position.y=abs(cup.position.x)<.317?boardHigh+.0029:.0017
 shadow.material.opacity=.894-.515*clamp(cup.position.y/.32)
 sums(o.slate,t)
}
function tapStick(v=1){
 cue('thunk',v*.118,.737,1.47)
 impact(876,.003,v*.115,.043)
 impact(298,.003,v*.029,.124)
}
function takeSeat(a,dt){
 // The player leans back to see Crane, then follows the cup to the board.
 const k=a.anim,u=a.visit
 const timeIn=k==='arrival'||k==='speak'||k==='depart'
 let crane=timeIn?smooth((u-3.112)/1.958)-smooth((u-6.187)/1.783):0
 const look=k==='speak'&&roleOf(voiceId)==='crane'
 const die=k==='toss'||k==='flight'||k==='tap'||k==='other'
 const pace=1-Math.exp(-dt*4.26)
 const hide=k==='arrival'&&u<3.19
 const witness=k==='speak'&&!look
 const sitting=a.anim==='ready'&&a.t<5||k==='meet'
 a.tilt+=((sitting?.469:hide?.658:die?.643:.524)-a.tilt)*pace
 a.look+=((look?.834:witness?.145:.798)-a.look)*pace
 const aspect=Math.max(1,1.429/C.aspect)
 const damper=prefs.still?0:.0033
 // Keep the board within a seated arm's reach. Shift the weight
 // onto the table for the throw, then lean away to follow the cane.
 const own=(k==='toss'||k==='flight')&&!a.other
 const leanIn=own||k==='reverse'||k==='return'||a.sweep!=null?1:0
 a.overDie=(a.overDie||0)+(leanIn-(a.overDie||0))*(1-Math.exp(-dt*6.6))
 const low=prefs.still?0:a.overDie
 const seat=new V(ivBoardX+.014+.145*crane,1.376+.067*crane-.062*low+sin(time*1.517)*damper,
    .731+.537*crane-.161*low)
 const focus=smooth(a.t/.512)
 C.position.copy(seat).lerp(a.origin,1-focus)
 const lean=(a.tilt+.039+.055*low)*(1-crane)+(.086+.06*clamp(1-a.look))*crane
 let arrival=.179*sin(PI*smooth((u-2.75)/3.061))*(timeIn?1:0)
 C.rotation.set(-lean,-(crane*(.215+.711*a.look)+arrival),0)
 C.quaternion.slerp(a.rotation,1-focus)
 const fov=clamp(2*Math.atan(Math.tan((69.92-6.27*crane)*PI/360)*aspect)*180/PI,56,89)
 const f=68+(fov-68)*focus
 if(C.fov!==f){C.fov=f;C.updateProjectionMatrix()}
 C.updateMatrixWorld(true)
}
function placeCup(o,s,at){
 const {cup}=o
 const turn=s
 const lift=sin(PI*s)
 cup.position.set(.433+(at.x-.433)*s,.002+.139*lift+(boardHigh+.141)*turn,.121+(at.z-.121)*s)
 // Roll the pot about the forearm. Keeping the handle on the same
 // side throughout would require it to turn through his fingers.
 cup.rotation.set(0,-.232+1.057*turn,PI*turn,'YXZ')
}
function gripMug(o,s,w){
 const {grasp,cuff,cup}=o
 grasp.visible=w>.012
 if(!grasp.visible)return
 grasp.position.set(.103,.087,0)
 grasp.position.applyQuaternion(cup.quaternion).add(cup.position)
 grasp.position.lerp(belowFrame(o.table,throwFrom,1,.288-.17*s),1-w)
 grasp.userData.release(smooth((1-w)*2.582))
 grasp.quaternion.copy(cup.quaternion)
 cuff.userData.braced=1
 putSleeve(grasp,cuff,new V(.49,.168,.901))
}
const dieTouch=new V(),throwFrom=new V()
function playHand(o,x,y,z,pull,roll=0,closed=0){
 const {wrist,sleeve}=o
 wrist.visible=pull>.012
 if(!wrist.visible)return
 wrist.userData.fine.value=closed
 if(wrist.userData.thumbnail)wrist.userData.thumbnail.position.set(-.0032,.06033-.0187*closed,-.0481-.013*closed)
 wrist.rotation.set(-.653+.17*roll,.241,1.48-.413*roll,'YXZ')
 dieTouch.set(-.002,.029-.007*closed,-.057-.003*closed).applyQuaternion(wrist.quaternion)
 wrist.position.set(x,y,z).sub(dieTouch)
 wrist.position.lerp(belowFrame(o.table,throwFrom,1,.163+.214*x),1-pull)
 wrist.position.y+=.041*sin(PI*pull)
 putSleeve(wrist,sleeve,new V(.513,.121,.982))
}
function tossToTray(a,t,o,side){
 if(t.visited&&t.won&&!t.complete)return
 // He starts to lean in during the pause after the other throw.
 // A die that ran off the tray can be picked up without a second cue.
 a.gather=side&&a.anim==='other'?clamp(time-a.next+.184,0,.31):0
 a.anim='toss';a.start=time;a.other=side
 a.last=o.die.position.clone()
 a.aimed=false;a.hover=null
 a.throw=bones(side)
 a.source.copy(a.throw.origin)
}
// Measure the die from the pad of the first finger. Keep that same
// offset through the first free frame as the hand opens.
function takeBone(o,p,lift,roll,closed,away=0){
 playHand(o,p.x+.005,p.y+.0417+.044*sin(PI*away),p.z+.026+.063*away,lift,roll,closed)
}
function throwMotion(a,t,o,dt){
 const {die,wrist}=o
 if(a.anim==='toss'){
    const u=time-a.start
    const side=a.other
    const up=smooth((u-(side?.265:.308))/.315)
    const down=smooth((u-.611)/.126)
    const flight=a.source.clone()
    flight.y+=.071*(1-down)
    die.position.lerpVectors(a.last,flight,up)
    if(!side)takeBone(o,die.position,smooth(u/.292),.64*up,.143+.29*smooth((u-.182)/.12))
    if(u>.737){
       a.throw.release(die)
       a.anim='flight';a.release=time
    }
 }else if(a.anim==='flight'){
    const away=smooth((time-a.release)/.277)
    if(!a.other)takeBone(o,a.source,1-away,.64,.433*(1-away),away)
    let n=a.throw(die,dt)
    if(n){
       wrist.visible=false
       a.throw=null
       if(n===-1){
          // Off the tray, or cocked on its rim. Don't alter either score.
          restDie(die,t.face);tossToTray(a,t,o,a.other)
          return
       }
       settleTavern(a,t,o,n)
    }
 }
}
function saveCup(a,t,o){
 a.anim='tap';a.start=time;a.ink=false
}
function nextHand(a,t,bar){
 a.anim=bar?'other':'ready'
 t.opp=bar?1:0
 a.next=time+(bar?.688:.119)
 a.linger=time
 a.lock=false
 a.aimed=false
}
function recordScore(a,t){
 const owner=t.opp
 t.scores[owner]+=t.pot
 t.pot=0
 let won=t.scores[owner]>=15
 if(won){
    t.decision=owner?2:1
    t.opp=0
    a.anim='decide'
    a.next=time+.61
    return
 }
 if(!listening()){
    if(!owner){
       const turn=t.scores[0]===t.scores[1]?'ivTied':
         !recentlySaid(78,88)?78:t.scores[0]>t.scores[1]&&!recentlySaid('ivScratch',90)?'ivScratch':'ivReady'
       if(!recentlySaid(turn,16))converse(turn)
    }
    else if(t.scores[0]===t.scores[1])converse('ivTied')
    else if(t.scores[1]<t.scores[0])converse('ivHow')
    else if(Math.random()<.52)converse('ivFun')
 }
 nextHand(a,t,!owner)
}
function settleTavern(a,t,o,n){
 const side=t.opp
 t.face=n;t.rolls++
 t.pot=n===1?0:t.pot+n
 a.lastDie=time
 if(n===1){
    if(!listening()){
       if(side)converse(t.curses?'ivWorse':'ivBad')
       else converse((t.rolls%2)?77:'ivOne')
    }
    if(side)t.curses=true
    nextHand(a,t,!side)
 }else if(side){
    t.curses=false
    const done=t.scores[1]+t.pot>=15
    const chance=t.scores[0]>=13&&t.scores[1]<9
    if(done||t.pot>=7&&!chance){
       recordScore(a,t)
    }else{
       if(!listening()&&t.scores[1]+t.pot>11)converse('ivNear')
       nextHand(a,t,true)
    }
 }else{
    nextHand(a,t,false)
    if(!listening()){
       let cue=t.pot+t.scores[0]>=15?'ivCare':t.pot>=9?'ivBig':n===6?'ivSix':n===2?'ivLow':null
       if(cue&&time-a.said>4.39){a.said=time;converse(cue)}
    }
 }
 if(!t.visited&&t.rolls>=2)t.knock=true
 saveWalk(true)
}
function onCane(a,t,o){
 a.soundCover=false;a.placed=false;a.anim='arrival';a.visit=0;a.step=-1;a.next=time+4.316
 a.covered=false
 a.lock=false
 a.turnCall=false
 a.stick=0
 a.aimed=false
 t.knock=true
 o.stranger.visible=false
 tapStick()
 cue('floor2',.183,.71,.837,.146)
 tapVisit(a)
}
function tapVisit(a){
 speech('ivBoot')
 a.boot=true
}
function putCupOver(a,t,o){
 if(a.anim!=='arrival'||a.covered||a.lock)return
 a.covered=true
 // Leave the hand just long enough to settle the cup in plain sight.
 a.sweep=time
 a.hide=new V(clamp(o.die.position.x,-.205,.151),boardHigh+dieHalf,clamp(o.die.position.z,-.121,.121))
 a.from=o.die.position.clone()
 a.aimed=false
 rustle(723,.24,.089,.002,.22)
}
function talkWithCrane(a,t,o){
 a.anim='speak'
 a.visit=5.678
 t.covered=!!a.covered
 const greeting=t.covered?['ivWhat','ivWhat2','ivWhat3']:['ivCaught','ivCaught2','ivCaught3','ivCaught4']
 // When the visitor notices it, *only* the chalk lying loose goes.
 if(!a.covered){
    t.pot=0;t.opp=0
    a.wipe=true
 }
 speech(...greeting,'ivFix','ivFix2','ivFix3','ivFix4','ivFix5','ivFix6','ivFix7','ivFix8','ivFix9','ivFix10','ivFix11','ivFix12','ivFix13')
}
function craneLeaves(a,t,o){
 a.anim='depart';a.visit=5.691
 speech('ivOff',a.covered?'ivParty':'ivCut')
}
function craneMoves(a,t,o,dt){
 let k=a.anim
 if(k!=='speak')a.visit+=dt
 const u=a.visit
 let angle=smooth((u-2.197)/.808)-smooth((u-3.864)/.931)+smooth((u-7.068)/.822)-smooth((u-8.821)/.672)
 o.hinge.rotation.y=angle*1.487
 o.doorLamp.intensity=angle*2.116
 o.stranger.visible=u>2.697&&u<8.858
 const events=[[.786,()=>tapStick(.862)],[1.55,()=>tapStick(.938)],[2.11,()=>cue('latch',.345,.791,.773)],[2.31,()=>cue('creak',.234,.84,1.08)],[4.724,()=>cue('shut',.317,.319,1.26)],[7.214,()=>cue('latch',.205,.765,1.3)],[8.329,()=>cue('creak',.245,.69,1.47)],[9.369,()=>cue('shut',.305,.844)]]
 while(a.stick<events.length&&u>=events[a.stick][0])events[a.stick++][1]()
 if(a.covered&&a.sweep!=null){
    let tm=time-a.sweep,rise=smooth((tm-.246)/.56)
    let w=smooth(tm/.246)-smooth((tm-.806)/.338)
    placeCup(o,rise,a.hide)
    o.die.position.lerpVectors(a.from,a.hide,rise)
    gripMug(o,rise,w)
    if(tm>.793&&!a.soundCover){
       impact(671,.002,.101,.14);impact(438,.042,.034,.18)
       a.soundCover=true
    }
    if(tm>1.155)a.sweep=null
 }
 if(k==='arrival'){
    if(!a.covered&&!a.turnCall&&u>2.293&&!listening()){a.turnCall=true;converse('ivCup')}
    if(u>4.316)a.lock=true
    if(u>5.678)talkWithCrane(a,t,o)
 }else if(k==='speak'){
    if(a.wipe&&voiceId==='ivCaught4'){
       a.wipe=false;rustle(791,.389,.098,.003,0)
    }
    if(!listening())craneLeaves(a,t,o)
 }else if(k==='depart'&&u>=9.527){
    t.visited=true;t.knock=false
    a.anim='return';a.start=time
    if(!t.covered)afterCrane(a,t,o)
 }
}
function afterCrane(a,t,o){
 o.stranger.visible=o.wrist.visible=o.grasp.visible=false
 o.hinge.rotation.y=0
 o.doorLamp.intensity=0
 if(!t.traded){converse('ivWife','ivWife2');t.traded=true}
 if(t.decision){a.anim='decide';a.next=time+.64}
 else nextHand(a,t,t.opp)
 saveWalk(true)
}
function liftTavernCup(a,t,o){
 if(a.anim!=='return')return
 a.anim='reverse';a.start=time
}
function decision(a,t){
 if(t.decision===1){
   if(t.complete){
      t.games=(t.games||1)+1
      speech(45,'ivNice')
      endActivity(true)
      return
   }
   t.won=true
   nextBeat('barlow',3,[45,'ivDraw','ivPatch','ivPatch2','ivPatch3','ivPatch4','ivPatch5','ivTake'])
   endActivity(true)
 }else if(t.decision===2){
   t.losses=(t.losses||0)+1
   t.decision=0
   t.opp=0;t.scores=[0,0]
   a.anim='ready';a.aimed=false;a.linger=time
   if(t.losses===1)speech(61,'ivAgain')
   else if(t.losses<5)converse(['ivSecond','ivThird','ivStill'][t.losses-2])
   else if(!recentlySaid('ivAgain',71))converse('ivAgain')
   saveWalk(true)
 }
}


function innControls(a,t,o,dt=0){
 const dot=$('finger')
 const cover=a.anim==='arrival'&&!a.covered&&!a.lock
 const lift=a.anim==='return'
 const ours=a.anim==='ready'&&a.t>.512&&time>=a.next
 dot.hidden=true
 action=null
 if(!cover&&!lift&&!ours)return
 const visible=o.cup.position.clone()
 visible.y+=lift?-.083:.087
 let mug=visible.add(o.table.position).project(C)
 let die=o.die.position.clone().add(o.table.position).project(C)
 if(!a.aimed&&dt){a.hand.copy(ours?die:mug)}
 if(dt){
    let i=+(!!(keys.KeyD||keys.ArrowRight))-+(!!(keys.KeyA||keys.ArrowLeft))
    let j=+(!!(keys.KeyW||keys.ArrowUp))-+(!!(keys.KeyS||keys.ArrowDown))
    if(i||j)a.aimed=true
    let rate=keys.AltLeft?.277:1.552
    a.hand.x=clamp(a.hand.x+dt*rate*i/C.aspect,-.98,.98)
    a.hand.y=clamp(a.hand.y+dt*rate*j,-.98,.98)
 }
 const distance=p=>hypot(C.aspect*(a.hand.x-p.x),a.hand.y-p.y)
 const dm=distance(mug),dd=distance(die)
 const over=dm<.237&&(dm<dd||cover||lift)
 const tray=dd<.199
 if(over){
    if(cover)action=()=>putCupOver(a,t,o)
    else if(lift)action=()=>liftTavernCup(a,t,o)
    else if(t.pot)action=()=>saveCup(a,t,o)
    else action=()=>{if(!listening())speech('ivTry')}
 }else if(ours&&tray)action=()=>tossToTray(a,t,o,false)
 dot.hidden=false
 dot.className=action?'contact':''
 dot.style.left=50+50*a.hand.x+'%'
 dot.style.top=50-50*a.hand.y+'%'
}
function nextRoll(a,t,o,dt){
 const k=a.anim
 if(k==='tap'){
   const u=time-a.start
   const rise=smooth(u/.216)-smooth((u-.231)/.298)
   playHand(o,.473,.174-.046*rise,.154,rise,-.106)
   if(u>.218&&!a.ink){
      a.ink=true
      impact(734,0,.114,.174);impact(235,.021,.068,.091)
      rustle(1971,.296,.042,.163,-.317)
      o.cup.rotation.x=.089
   }
   o.cup.rotation.x*=Math.exp(-dt*17.9)
   if(u>.54){
      o.wrist.visible=false
      o.cup.rotation.x=0
      recordScore(a,t)
      saveWalk(true)
   }
   return
 }
 if(k==='toss'||k==='flight')return throwMotion(a,t,o,dt)
 if(k==='arrival'||k==='speak'||k==='depart')return craneMoves(a,t,o,dt)
 if(k==='return'){
    // Give the player the first chance to uncover it.
    if(time-a.start>8&&!listening())liftTavernCup(a,t,o)
    return
 }
 if(k==='reverse'){
    let u=time-a.start
    const back=1-smooth((u-.361)/.593)
    const w=smooth(u/.361)-smooth((u-.954)/.274)
    placeCup(o,back,a.hide)
    gripMug(o,back,w)
    if(u>.937&&!a.placed){a.placed=true;impact(682,.003,.067,.121)}
    if(u>1.254)afterCrane(a,t,o)
    return
 }
 if(!t.visited&&t.knock&&time>=a.next){
    if(!listening())onCane(a,t,o)
    // Keep playing through the explanation unless the game is over.
    if(a.anim==='arrival'||k==='decide')return
 }
 if(k==='other'&&time>a.next)return tossToTray(a,t,o,true)
 if(k==='decide'&&time>a.next&&!listening())return decision(a,t)
 if(k==='ready'&&!listening()&&time-a.linger>11&&time-a.nudge>13){
    a.nudge=time
    if(!t.pot)converse(t.rolls?'ivAfter':'ivTry')
    else if(t.pot<7)converse(a.saidTime?'ivGreed':'ivHold')
    else converse(t.scores[0]+t.pot>=15?'ivCare':'ivBrake')
    a.saidTime=true
 }
}
function startBarlow(){
 const t=tale('barlow')
 if(activity||room!=='tavern'||t.won&&!t.complete)return
 if(t.complete&&t.decision===1){
    t.opp=0;t.decision=0;t.pot=0;t.scores=[0,0];t.throws=0
 }
 const o=indoor.scene.userData.ordinary
 const first=!t.played,unknown=!t.stage
 t.played=true
 const a={
   kind:'barlow',table:true,view:true,
   hand:new T.Vector2(),origin:C.position.clone(),rotation:C.quaternion.clone(),
   tilt:.478,look:.77,sweep:null,stick:0,step:-1,visit:0,covered:false,
   next:time+.632,lastDie:0,lock:false,nudge:time,linger:time,said:-17,
   source:new V(),anim:t.decision?'decide':t.opp?'other':'ready',
   hint:()=>a.anim==='arrival'?'Hide the die under the cup before he reaches the table.':a.anim==='return'?'Lift the cup.':'Aim at the die to throw. The cup banks points. A one loses the pot. First to 15. Space to stand.',
   onAim(){a.aimed=true;innControls(a,t,o)},
   useKey(){
      if(a.anim==='arrival'&&!a.lock)return putCupOver(a,t,o)
      if(a.anim==='return')return liftTavernCup(a,t,o)
      use()
   },
   tick(dt){
     roomLight()
     nextRoll(a,t,o,dt)
     if(a!==activity)return
     takeSeat(a,dt)
     inCompany(o,dt,a)
     innControls(a,t,o,dt)
     innMarks(o,t)
   },
   onStart(){
      document.body.classList.add('atbench')
      if(first)nextBeat('barlow',2,[unknown?'ivName':null,44,'ivPennies','ivMark','ivWatch','ivWatch2','ivWatch3'])
      else{
         remember('barlow')
         if(!t.visited&&t.knock)speech('ivWatch')
         else speech(t.complete&&!t.scores[0]&&!t.scores[1]?'ivSit':'ivReturn')
      }
   },
   onEnd(done){
     resetInn(o,t)
     if(!done)hush()
   }
 }
 startActivity(a)
 a.tick(.001)
}

