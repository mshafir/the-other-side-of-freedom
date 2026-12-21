// Learn how a boat answers a single oar before the night crossing.
// Hull heading is separate from the head, so the player can look over either shoulder.
let rowTask=null,driftSpeed=0,rollMoment=0,rowingYaw=0,haulMode=0
const cargoKegs=[],trainingLine=new T.Group()
S.add(trainingLine)
for(let i=0;i<3;i++){
 const keg=new T.Group();trainingLine.add(keg)
 const cask=cast(keg,'cask',0,0,0,.81)
 cask.position.y=-.42
 part(keg,pole,wood,0,.824,0,.036,1.21,.036)
 cargoKegs.push(keg)
}
const ferryScow=new T.Group()
S.add(ferryScow)
ferryScow.position.set(-22.59,.102,-5.36)
// The skiff, fishing float and dock were each assigning their own
// height to the entire river on the first frame of an activity. Keep a
// single moving surface through a change of work on the Brunswick bank.
// A cut to another day or the night escape sets its own tide directly.
let lastBankLevel=-10,bankDay=-1
function streetTide(dt){
 return bankLevel([.306,.223,-.038][journey.day]+.071*cos(time*.062),dt)
}
function bankLevel(target,dt){
 const continuous=bankDay===journey.day&&time>lastBankLevel&&time-lastBankLevel<.159&&dt>0
 lastBankLevel=time;bankDay=journey.day
 if(!continuous)return target
 return sea+clamp(target-sea,-.127*dt,.127*dt)
}
function ferryWork(dt){
 const g=locals.ferryman
 const active=journey.day===1
 trainingLine.visible=active&&journey.ferry>=1&&dist(-42,-8)<131
 if(trainingLine.visible)animateKegs(dt)
 if(g.group.visible&&dist(-21,6)<8&&active&&journey.ferry===0)say("askBoat")
 if(active&&journey.ferry===1&&dist(-17,-4)<5.65){
   reach(-16.67,.55,-4,1.47,()=>beginRowTask('rescue',-17,-8,.96))
 }
 boatSteps()
}
function beginRowTask(kind,u,v,angle,extra={}){
 chart=false;showChart();keys={};action=null;crouch=false
 rowTask={kind,angle,got:0,begin:time,v:0,rudder:0,stroke:0,lift:0,last:-2,from:[x,z,yaw],...extra}
 x=u;z=v;yaw=angle;pitch=kind==='channel'?(extra.resume?-.191:-.213):-.328
 // A render can land between cutting free and the first oar update.
 // Solve the resting grip here, before the old freight pose can show.
 rowingBody.rotation.y=0
 if(kind==='cargo')trimFreight(rowTask,0,false)
 placeRower(rowTask,0,false,false,0)
 bow.visible=true;setSkiffReady(true)
 seating.visible=frontRope.visible=kind!=='cargo'
 staff.visible=false
 if(kind==='rescue'){
   if(voiceId==='ferryStart'||queue.includes('ferryStart'))converse('ferryAim')
   else speech('ferryAim')
   trainingLine.visible=true;rowTask.tows=[]
 }
 if(kind==='channel'){if(!extra.resume)speech('away');return}
 label('A / D   ·   Pull an oar     W   ·   Both oars     S   ·   Brake')
}
function stepOars(dt){
 let r=rowTask
 let thrust=!!(keys.KeyW||keys.ArrowUp),brake=!!(keys.KeyS||keys.ArrowDown)
 const oar=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 yaw+=dt*1.3*(Number(!!keys.ArrowLeft)-Number(!!keys.ArrowRight))
 if((oar||thrust)&&time-r.last>(oar?.414:.69)){
   const alternating=oar&&r.stroke!==oar
   const pivot=r.kind==='channel'&&oar&&brake
   if(!pivot)r.v=clamp(r.v+(alternating?1.58:oar?.81:1.09),0,4.91)
   else r.v*=.167
   r.rudder+=oar*(pivot?1.047:thrust?.436:.573)
   r.last=time;r.stroke=oar
   cue(alternateCue('oar',3),.378,oar*.607,.924+Math.random()*.153)
   cue(alternateCue('splash',5),.153,oar*.416,.793+Math.random()*.17,.184)
 }
 r.v*=Math.exp(-dt*(brake?3.1:.574))
 if(brake){
    // First check the way, then back the blades. Especially useful
    // with a tow on the wrong side of the ferry.
    r.back=oar&&r.kind==='channel'?0:(r.back||0)+dt
    r.v-=dt*(r.back>.68&&(r.kind==='rescue'||r.kind==='channel')?3.814:.37)
 }else r.back=0
 r.rudder*=Math.exp(-dt*1.73)
 let change=r.rudder*dt
 r.angle+=change;yaw+=change
 if(abs(normTurn(yaw-r.angle))>2.63)yaw=r.angle+clamp(normTurn(yaw-r.angle),-2.63,2.63)
 pitch=clamp(pitch,-1.01,.519)
 const swift=r.kind==='channel'?journey.kits.oars?.78:1.17:r.kind==='cargo'?1.03:.489
 driftSpeed=swift*(.59+.48*sin(z*.197+time*.31)+.24*cos(x*.12))
 if(r.kind==='cargo')trimFreight(r,dt,brake)
 let side=r.kind==='cargo'?(r.list||0):0
 if(r.kind==='channel')driftSpeed=channelTide(r)
 let dx=dt*(-sin(r.angle)*r.v+driftSpeed+side*cos(r.angle))
 let dz=dt*(-cos(r.angle)*r.v+side*sin(r.angle))
 let a=x+dx,b=z+dz
 if(r.kind==='channel'){
   r.lastX=x;r.lastZ=z
   const push=smooth(1-(time-r.begin)/5)
   if(!r.resume||!journey.way)b+=dt*push*.941
 }
 if(r.kind==='rescue'){
   a=clamp(a,-97,-6);b=clamp(b,-48,-5.1)
   if(a> -52&&a< -46&&b> -10.6){b=-10.64;r.v*=.55}
 }
 x=a;z=b
 if(r.kind!=='channel')ferryHasWay(r)
 placeRower(r,dt,thrust,brake,side)
}
function placeRower(r,dt,thrust,brake,side){
 bow.position.set(x,sea+.039*sin(time*2.14),z)
 bow.rotation.set(.016*sin(time*1.69),r.angle,.015*cos(time*1.741)+.025*r.rudder+side*.083,'YXZ')
 pullTogether(r,dt,thrust,brake)
 C.position.set(x,bow.position.y+1.29,z); C.rotation.set(pitch,yaw,bow.rotation.z*.4)
 water.position.y=sea;water.material.uniforms.t.value=time
 action=null
}
function rowHint(){
 if(rowTask.kind==='channel')channelHint()
 else if(rowTask.kind==='rescue')label(rowTask.got===7?'Round the outer end of the ferry. Hold S to back off. Land beside the short dock.':'Pull A to turn right or D to turn left. Bring the flag close, then face it and use E.')
 else if(rowTask.shifting?.out>.1)label('The loose end is round the right oar. Take it off by hand or hold S to check the boat.')
 else label('Head between the pale and red flags. Watch for the current as you turn.')
 return true
}
function cancelRow(){
 if(!rowTask||rowTask.kind==='channel')return
 const r=rowTask;rowTask=null
 if(r.kind==='cargo'){
    potsRun.visible=cargoDeck.visible=false
    cargoMoored.visible=frontRope.visible=seating.visible=true
 }
 bow.visible=false;trainingLine.visible=false
 travelTo(...r.from);hush()
 $("stance").textContent=""
 label('Back at the landing')
}
function rowActivity(dt){
 const r=rowTask
 if(r.kind==='channel'&&r.comingIn)return dockAtIsland(r,dt)
 const tide=.147+.092*sin(time*.36)
 sea=r.kind==='channel'?islandTide():phase?tide:bankLevel(tide,dt)
 if(!phase)ferryCrowd(dt)
 stepOars(dt)
 if(r.kind==='channel')return channelRow(dt)
 if(r.kind==='cargo')return freightRun(dt)
 animateKegs(dt)
 let have=0
 for(let [i,keg]of cargoKegs.entries()){
   let p=keg.position
   if(r.got&(1<<i)){have++;continue}
   if(dist(p.x,p.z)<(journey.kits.line?7.2:5.24)){
    reach(p.x,p.y+.66,p.z,1.077,()=>{
     takeTow(i,r)
     r.got|=1<<i
     r.v*=.37;impact(116);rustle(835,.621,.21)
     if(!have&&voiceId==='ferryAim')converse('ferryOne')
     else speech(r.got===7?'ferryLand':have?'ferryTwo':'ferryOne')
    })
   }
 }
 if(have<3){
   let nearest=cargoKegs.filter((o,j)=>!(r.got&(1<<j))).sort((a,b)=>dist(a.position.x,a.position.z)-dist(b.position.x,b.position.z))[0]?.position
   const close=nearest&&dist(nearest.x,nearest.z)<(journey.kits.line?7.2:5.24)
   $("stance").textContent=close?'Catch the rope  ·  E':have+' / 3     ·     A  /  D   oars     W  both     S  brake'
   if(nearest&&!inView(nearest.x,nearest.z,-.16)&&time-r.begin>14)labelOnce('astern','Look over your shoulder. D turns the bow left, A turns right.')
 }else{
  let d=dist(-17,-6)
  $("stance").textContent="Ferry landing    ·    "+Math.round(d)+" yards"
  if(d<6.21){
    rowTask=null;bow.visible=false;trainingLine.visible=false
    travelTo(-19,2.2,2.666)
    journey.ferry=3
    speech('ferryThanks','tideLow');stateNote('Long wharf   ·   Upriver, past the rope walk')
    $("stance").textContent=""
  }
 }
}

