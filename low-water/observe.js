// The remembered ford and Sunday walks come from King's memoir. Jonas,
// the brother with his shoes and the danger of being noticed are a scene.
// Nothing read or heard here is a password for crossing the actual river.
function travellersShoe(g,s){
 const uppers=new T.MeshStandardMaterial({color:0x402d24,roughness:.531,side:T.DoubleSide})
 const piping=new T.MeshStandardMaterial({color:0x261e18,roughness:.712,side:T.DoubleSide})
 const sole=new T.MeshStandardMaterial({color:0x714932,roughness:.897,side:T.DoubleSide})
    function last(q,angle,scale){
      const r=.051*Math.pow(Math.max(0,sin(PI*q)),.243)*(.948+.108*cos(9*q)+.241*q)
      const h=.068+.033*cos(3.76*q)+.026*sin(5*q)+.009*sin(q*11)
      return [s*.013*sin(q*3.3)+r*scale*cos(angle),h*sin(angle),q*.286]
    }
    const a=s=>PI*s
    skin(g,(u,v)=>last(u,a(v),1),28,14,uppers)
    skin(g,(u,v)=>{
      const [x]=last(u,0,1)
      return [x,-.007+v*.014,u*.286]
    },22,1,piping)
    skin(g,(u,v)=>{
       let [x,,z]=last(u,PI*v,1.031)
       return [x,-.015+.014*(u-.34)**2,z]
    },25,6,sole)
    for(let k of [-1,1])skin(g,(u,v)=>{
      let [x,,z]=last(u,k===1?0:PI,1.036)
      return [x,-.016+.021*v+.013*(u-.34)**2,z]
    },25,2,piping)
    bit(g,knobShape,0x221910,.006*s,-.016,.041,.041,.021,.046)
    bit(g,knobShape,0x120e0b,.004,.091,.051,.033,.019,.047)
    bit(g,knobShape,0x533b2d,.006,.082,.114,.052,.012,.031).rotation.x=.369
    spoolCable(g,[[-.021,.093,.096],[.021,.093,.096],[.023,.079,.13],[-.021,.079,.13]],.0036,0xc29458,14,true)
 }
const riverShoes=(()=>{
 const sling=groupAt(person)
 // Passed through both quarters, behind the neck and over one shoulder.
 spoolCable(sling,[[-.16,1.212,-.196],[-.193,1.438,-.169],[-.142,1.493,-.042],[-.135,1.473,.088],[-.088,1.377,.147],
   [.094,1.371,.127],[.15,1.466,.051],[.149,1.464,-.101],[.086,1.337,-.18],[-.01,1.255,-.198]],.0084,0x907455,44)
 const pair=groupAt(sling,-.077,1.242,-.192)
 for(let s of [-1,1]){
    const g=groupAt(pair,s*.073,s*.013,-.005)
    g.rotation.set(HALF+.08,-.14,-s*.18)
    travellersShoe(g,s)
 }
 return (wave,walk)=>{
   sling.position.set(.014*wave*walk,.011*abs(wave)*walk+.002*sin(time*1.74),0)
   pair.rotation.z=wave*walk*.264
   pair.rotation.x=.19+.15*walk*cos(time*3.68)
 }
})()
const bankScene={foot:0,boat:null,wait:0,slip:-20,leave:0,gear:groupAt(S,11.488,underfoot(11.488,3.491),3.491)}
const tiedLine=hank(bankScene.gear,0,.02,0,.308)
bankScene.gear.visible=false
const standingPart=cable(bankScene.gear,[[0,.113,-.194],[-.241,.018,-.49],[-.11,.013,-.561],[.061,.013,-.391],[-.062,.059,-.433],[-.016,.018,-.544],[.272,.051,-.827],[.323,.016,-1.13]],.0184,0x987455,72)
function jonasComes(g,dt){
 if(journey.day===1&&journey.ferry===4){
   if(!g.atTie)offTheScow(g,true)
   return false
 }
 if(g.backFromScow&&journey.day!==1){g.atTree=g.backFromScow=g.going=false;g.trail=[];offTheScow(g,false)}
 if(g.atTie){
    g.atTie=false
    if(journey.day===1){g.backFromScow=g.atTree=true;g.going=false}
    else offTheScow(g,false)
 }
 const stillHere=journey.day===2&&(studied<4||time<bankScene.leave||listening()&&g.atTree)
 if(stillHere&&!g.atTree){
    g.x=12.09;g.z=4.126;g.angle=g.yaw=-1.854
    g.atTree=true;g.trail=[]
 }
 if(g.atTree&&(!stillHere||g.going)){
   if(!g.going){
     g.going=true
     // The rail ends at the landward end of the little landing.
     // Walk between the posts first. A shortest path from the tie
     // used to send Jonas straight through a rail and off the side.
     const staging=cutStage(g.x,g.z)
     const lead=staging?[cutEnd[0]+.18,6.017]:[g.x,g.z]
     g.trail=footPath(...lead,...g.anchor,29000,free,1,true)
     if(staging)g.trail.unshift(lead)
   }
   if(g.gaze>time||g===activeFace||dist(g.x,g.z)<1.031)return false
   if(g.trail.length&&hypot(g.trail[0][0]-g.x,g.trail[0][1]-g.z)<.107)g.trail.shift()
   if(g.trail.length){
     if(movePerson(g,...g.trail[0],1.256,dt))return true
     g.trail=[]
   }
   if(hypot(g.anchor[0]-g.x,g.anchor[1]-g.z)<1.4||dist(g.x,g.z)>51){
     ;[g.x,g.z]=g.anchor;g.atTree=g.going=false;g.angle=1.2
   }else if(g.wait<time){
     g.wait=time+1;g.trail=footPath(g.x,g.z,...g.anchor)
   }
 }
 return false
}
function singleWader(){
 const active=studied<4?watching&&!waiting:walker<107
 const v=-walker,u=ford(v)
 const step=walker*4.216
 const move=active?.818:0
 person.position.set(u,height(u,v)+.023*move*(.43+cos(2*step)),v)
 person.rotation.y=PI+Math.atan2(ford(v+.37)-ford(v-.37),.74)
 stepWader(step,move,waiting?-.38:0,0)
 riverShoes(sin(step),move)
 if(time>bankScene.foot&&v<-1&&v>-107){
   disturb(u+.147*sin(step),v,active?.961:.49)
   if(active&&dist(u,v)<16)cue(alternateCue('drip',5),clamp(.29-dist(u,v)*.017),soundPlace(u,v),.745)
   bankScene.foot=time+(active?.428:1.293)
 }
}
function boatNear(){
 return bankScene.boat&&bankScene.boat.age>1&&bankScene.boat.age<11.88&&!phase
}
function talkOnBank(g){
 if(boatNear()){
    const t=bankScene.boat
    if(!t.cover&&!t.seen){
      t.cover=true
      g.gaze=time+5
      bankScene.slip=time
      cue('creak',.202,.16,.777)
      const knot=journey.lentHand?'fordQuiet':'fordBusy'
      if(voiceId==='fordBack'||voiceId==='fordBoat2')converse(knot)
      else sayHere(g,knot)
      journey.lentHand=true
    }
    return
 }
 const j=journey.bankTalk||0
 if(!j&&studied<4)sayHere(g,'fordMend','fordVisit','fordBorrow','fordReason')
 else if(j===1&&studied<4)sayHere(g,'fordCold','fordWinter')
 else if(!journey.nameAsked){
   journey.nameAsked=true
   sayHere(g,'fordName','fordTell')
 }else if(!journey.thought){
   journey.thought=true
   sayHere(g,'fordTied','fordSame')
 }else if(studied<4)sayHere(g,watching?'fordPlain':'fordWrong')
 else sayHere(g,'fordNo')
 journey.bankTalk=j+1
}
function patrolAtFord(dt,local){
 const f=bankScene,which=studied===1?1:studied===3?2:0
 glow.visible=false;ferry.visible=false
 if(watching&&local&&which&&!(journey.bankWatch&which)&&!f.boat){
    // Let the warning reach the bank before the boat can see Boston.
    // Keep the wader moving. He can wait at his next turn.
    if(queue.length||time<until-.476)return
    stroke=-1
    f.boat={age:0,which,start:time,notice:0}
 }
 const t=f.boat
 if(!t)return
 const i=t.which,back=i===2
 t.age+=dt
 const q=t.age
 const u=back?36-2.934*q:-19+3.36*q
 const v=-13.67+1.436*cos(q*.28)
 if(!t.warned&&q>.612&&local){
    t.warned=true
    if(back)converse('fordBack')
    else converse('fordBoat','fordBoat2')
 }
 if(q>=16.269){
    f.boat=null
    journey.bankWatch=(journey.bankWatch||0)|i
    return
 }
 ferry.visible=true;ferry.rotation.y=back?PI:0
 ferry.position.set(u,sea+.047*sin(time*3),v);ferry.rotation.z=sin(time*2)*.032
 patrolOars(q,i===2?6:5)
 if(q>=3&&q<6&&local)oars(q-3)
 const aboard=local&&q>5.45&&q<11.87
 if(t.cover&&!t.asked&&aboard){
    t.asked=true
    if(!journey.hadWord){
       journey.hadWord=true
       converse('fordAsk','fordHelp','fordPass')
    }else converse('fordHail')
 }
 if(aboard&&!t.cover&&!t.seen){
    const looking=inView(person.position.x,person.position.z,.943)&&pitch>-.493
    t.notice=clamp(t.notice+dt*(looking&&!crouch?.575:-1.78))
    if(t.notice>=1){
      t.seen=true
      if(journey.noticed)converse('fordAgain')
      else converse('fordCall','fordLie','fordCall2')
      journey.noticed=1
      saveWalk(true)
    }
 }
 if(!t.past&&q>=11.87){
   t.past=true;journey.bankWatch=(journey.bankWatch||0)|i
   if(local&&!t.seen&&!t.asked){
      if(crouch)converse('fordDown')
      if(!back)converse('fordGone')
   }
 }
 if(local&&q>.94&&q<11.87&&!t.cover&&!t.seen){
    const g=locals.jonas
    reach(g.x,g.group.position.y+1.41,g.z,.743,()=>talkOnBank(g))
    reach(11.488,bankScene.gear.position.y+.123,3.491,.485,()=>talkOnBank(g))
    if(t.notice>.025)$('stance').textContent='C  ·  Get down or turn away'
 }
}
function studyFord(dt){
 const f=bankScene,local=dist(10,4)<10.131&&!inSaddle()
 f.gear.visible=journey.day===2&&!!locals.jonas.atTree&&dist(10,4)<25
 const opening=clamp((time-f.slip)/1.07)
 tiedLine.rotation.y=-.65*smooth(opening)
 standingPart.scale.z=1-.34*sin(PI*opening)
 $('aim').hidden=!(watching&&studied<4&&local)
 if(journey.day!==2){ferry.visible=false;return}
 patrolAtFord(dt,local)
 if(studied===4){
    walker=Math.min(110,walker+dt*1.448)
    return
 }
 if(!local){if(chart){chart=false;showChart()}return}
 const p=person.position
 function bearing(d,fn){
    reach(p.x,p.y+1.229,p.z,d,fn)
    contacts.at(-1).bearing=true
 }
 if(!watching){
   bearing(.855,()=>{
     watching=true;walker=studied?-route[studied][0]:0
     f.wait=0
     if(!studied)say('fordWatch')
     chart=true;showChart()
   })
   return
 }
 const [b,a]=route[studied+1]
 const bank=Math.hypot(1,(ford(-walker+.15)-ford(-walker-.15))/.3)
 const rate=1.71+.151*cos(walker*.359)
 walker=Math.min(-b,walker+dt*rate/bank)
 waiting=walker>=-b
 if(!waiting||boatNear())return
 if(studied===1&&!(journey.bankWatch&1)||studied===3&&!(journey.bankWatch&2))return
 if(f.wait>4&&!focusing&&!listening())$('stance').textContent='Hold Z to look closer'
 f.wait+=dt
 if(!listening()&&f.wait>8&&!inView(a,b,.975))say(studied?'fordWaiter':'fordPlain')
 if(!listening()&&f.wait>17)say(studied<2?'fordLine':'fordWade')
 if(!inView(a,b,.991))return
 bearing(Math.max(.74,-b*.046),()=>{
   studied++;waiting=false;f.wait=0
   rustle(1782,.177,.069,.027,-.203)
   showChart()
   if(studied===1){
      if(journey.comments.silver?.gravel)say('sashDown','sashBend','shSee')
      else say('fordFirst','shSee')
   }
   if(studied===2){
      if(journey.shoal?.readings===3)say('shoalRip','shoalKnow','fordCut')
      else say('fordMiddle','fordCut')
      say('shBreak','shLow','shSnag')
   }
   if(studied===3)say('fordTurn')
   if(studied===4){
     watching=false
     f.leave=time+18
     say('fordDaylight','fordSpy','fordNo')
     if(journey.noticed)say('fordAll','fordEnd')
     stateNote('The forked tree   ·   Take a branch to feel the bottom.')
   }
   saveWalk(true)
 })
}
function putOffBank(){
 bankScene.wait=0;bankScene.boat=null
 glow.visible=true
 bankScene.gear.visible=ferry.visible=person.visible=false
 watching=waiting=false
 if(studied>=4)walker=110
}
function watchFocus(dt){
 const canUse=!room&&!activity&&!rowTask&&!phase&&keys.KeyZ
 const telescope=!!(canUse&&journey.kits.sight)
 const study=!!(canUse&&journey.day===2&&dist(10,4)<11)
 if(glassUp!==telescope){glassUp=telescope;$("glass").hidden=!glassUp}
 const lean=phase===1&&!safe&&listenRound.weight>.002&&!room&&!activity&&!transition
 const focus=lean&&!prefs.still?smooth(listenRound.weight)*(.316+.684*smooth(listenRound.length/.55)):0
 const target=telescope?16:study?22:68-24*focus
 if(Math.abs(C.fov-target)>.001&&(focusing||telescope||study||lean)){
    C.fov=prefs.still?target:C.fov+(target-C.fov)*Math.min(1,dt*16.72)
    if(Math.abs(C.fov-target)<.086)C.fov=target
    C.updateProjectionMatrix()
 }
 focusing=study||telescope||lean||focusing&&C.fov<68
}
