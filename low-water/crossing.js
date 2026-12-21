// Three incidents on the water. The first patrol leaves with the
// watch, the second fouls an oar and the last crew listens for splashes.
// All three can be beaten by holding on instead of going under.
const patrolRun=[
 // trigger, course centre, track, direction, rate, time to middle
 [18.21,18.39,-27.31,-1,4.19,4.701],
 [38.6,1.951,-51.32,1,3.737,4.207],
 [66.37,-7.18,-75.832,-1,4.416,4.479]
]
const fordRetries=[6,32,60,85]
let oarWatch
function clearBoat(){
 oarWatch={bump:0,tug:false,heard:false,called:false}
 stroke=-1
 swept=alarm=0
 for(let p of patrolBoats){
    p.lead=-26
    p.rate=0
    p.receding=null
    p.boat.visible=false
    p.holder.position.set(0,0,0)
 }
}
function hitMud(age){
 if(age<.68||oarWatch.tug)return
 oarWatch.tug=true
 const ferry=boatInFord()
 const pan=soundPlace(ferry.position.x,ferry.position.z)
 cue('thunk',.261,pan,.827)
 cue('creak',.23,pan,.891,.095)
 rustle(452,.363,.195,.167,pan)
 disturb(ferry.position.x+1.67,ferry.position.z+3.12,1.331)
 if(!listening()||voiceId==='shHand')speech('shOar','shFree','shJoin')
 else converse('shOar','shJoin')
}
function placeCrew(k,age,standby=0){
 const p=patrolBoats[k],{boat:ferry,holder:glow}=p
 const [,u,v,s,pace,crossing]=patrolRun[k]
 const delayed=k===pass&&oarWatch.bump?riverClock-oarWatch.bump:0
 const hold=delayed?smooth((delayed-.263)/.55)*(1-smooth((delayed-5.423)/1.13)):0
 const close=k===pass&&oarWatch.heard?smooth((age-1.145)/1.414)*(1-smooth((age-4.03)/3.42)):0
 const oar=age<0?age:age-.031*sin(tau*age)
 const speed=1-.956*hold
 let course=(oar-crossing)*pace
 if(delayed){
    // Back water and try to free a blade, then take up the stroke.
    const stop=clamp(delayed-.17,0,.633)
    const letGo=clamp(6.61-delayed,0,.899)
    course=-pace*crossing-1.827-2.031*(1-stop/.633)**2+1.827*(1-letGo/.899)**2-.217*hold*sin(5.37*delayed)
 }
 const swing=close*(.47-.099*age)
 p.rate=.96*speed*(1-close*.17)*(1-.89*standby)
 ferry.visible=true
 glow.visible=true
 glow.position.set(-.235*close,-.15*close,-s*.52*close)
 ferry.rotation.y=(s===1?0:PI)-s*(swing+.054*hold+.028*sin(time*1.72))
 ferry.rotation.z=speed*(sin(time*2)*.032+.016*cos(oar*tau))+.064*hold*sin(5.52*delayed)
 ferry.rotation.x=.022*sin(time*1.368)+.131*hold+.028*close
 ferry.position.set(u+s*(course-1.741*close),sea+.042*sin(time*3)-.017*hold,v+.214*sin(age*1.27)+1.327*close)
 const moving=standby>.84?.269*sin(time*1.74)*.061:age
 p.pace(delayed?Math.min(delayed,.518)+.018*cos(8*delayed):moving,k,hold,s*close)
}
function noticeSplash(age){
 if(oarWatch.heard||age>3.9||dive||stoneGrip.held())return
 const knock=probing>.313
 const gasp=time-atSurface<.694
 const walk=(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown)&&age>1.3
 if(!knock&&!gasp&&!walk)return
 oarWatch.heard=true
 if(knock)speech('shPole','shSound')
 else if(gasp)speech('shOver')
 else if(journey.riverFalls>0)speech('shDip','shFrog')
 else speech('shStill','shSound')
}
function retryFord(){
 surfaceNow()
 clearBoat()
 stoneGrip.reset()
 caught++
 journey.riverFalls=(journey.riverFalls||0)+1
 z=-fordRetries[pass]
 x=ford(z)
 lastDry=[x,z]
 air=6;winded=false
 deep=0
 $("shade").style.boxShadow=""
 $("stance").textContent=""
 label("Spotted. Try again from the last shoal.")
 speech('shSpot')
 fx(true)
}
// A boat already behind you keeps rowing. The next can start to
// close, even if you reached the second shoal while an oar was stuck.
function sendOff(){
 for(let [k,p] of patrolBoats.entries()){
    if(p.receding==null)continue
    const age=time-p.receding
    if(age<38.75&&dist(p.boat.position.x,p.boat.position.z)<147)placeCrew(k,age)
    else {p.receding=null;p.boat.visible=false}
 }
}
function willApproach(k,progress,dt){
 const p=patrolBoats[k]
 const gap=patrolRun[k][0]-progress
 const goal=-(k===1?1.033:0)-Math.min(23,gap*.524)
 const before=p.lead
 p.lead=Math.max(before,goal)
 const idle=smooth((gap-1)/11.6)
 if(p.lead< -21){p.boat.visible=false;return}
 const age=p.lead+idle*.46*cos(time*.46+2*k)
 placeCrew(k,age,idle*clamp(1-(p.lead-before)/Math.max(.001,dt)))
}
function fordTraffic(dt){
 if(!oarWatch)clearBoat()
 const progress=-z
 const hint=$('stance')
 hint.textContent=dive?'C  ·  Surface':winded?'Catch your breath':""
 if(journey.watch===3&&pass===0&&progress>7&&!journey.noticed)pass=1
 sendOff()
 for(let k=pass+1;k<3;k++)willApproach(k,progress,dt)
 if(pass>=3){
    if(!listening()&&!dive&&progress>84&&progress<90)say('shLittle')
    return
 }
 const ferry=boatInFord()
 const [gate,,,,pace,crossing]=patrolRun[pass]
 const distance=progress-gate
 if(!swept&&!oarWatch.bump&&distance<0){
    willApproach(pass,progress,dt)
    if(!listening()&&!dive&&distance>-8.8&&!spoken.has('shHand')){
       if(pass===0)say(tidesKnown?'shDive':'shRock')
       if(pass===1)say('shEdge')
    }
    if(!listening()&&!dive&&pass===2&&distance>-9)say('shNext')
    if(!dive&&!winded&&pass===0&&prefs.guidance&&!stoneGrip.active())hint.textContent="C  ·  Duck beneath the water"
    return
 }
 if(!oarWatch.bump&&!swept){
    stroke=-1
    if(pass===1){
       oarWatch.bump=riverClock
       for(let k of ['shOar','shFree','shJoin','boatMud'])loadTake(k)
    }else{
       swept=riverClock
       if(!listening()&&pass===0)speech(journey.riverFalls?'shThird':'boatApproach')
    }
    cue('creak',.238,pass%2?-.56:.56,.716)
 }
 if(oarWatch.bump){
    const q=riverClock-oarWatch.bump
    placeCrew(1,0)
    hitMud(q)
    if(q<6.61){
       if(!dive&&!stoneGrip.held()&&prefs.guidance&&q>.782)hint.textContent="One oar has stuck"
       return
    }
    oarWatch.bump=0
    swept=riverClock
    if(!listening()&&!oarWatch.tug)speech('boatMud')
 }
 const age=riverClock-swept
 if(pass===2){
    noticeSplash(age)
    if(!oarWatch.heard&&!listening()&&age>2.84&&!oarWatch.called){
       oarWatch.called=true
       if(dive)speech('boatBack')
       else speech('shBoots','shLift')
    }
 }
 placeCrew(pass,age)
 oars(age)
 const hidden=stoneGrip.held()
 const db=hypot((x-ferry.position.x)/6.49,(z-ferry.position.z)/16.84)
 const danger=!hidden&&db<1+(oarWatch.heard?.071:0)
 if(dive)x+=dt*.16*sin(time*.65)*(1-bedGrip.atRest())
 if(hidden)$('cue').textContent=''
 if(danger&&!dive&&alarm===0)rustle(306,.34,.24,0,soundPlace(ferry.position.x,ferry.position.z))
 alarm=clamp(alarm+(danger&&!dive?dt*(oarWatch.heard?.938:.837):-dt*1.82))
 $('shade').style.boxShadow=alarm?'inset 0 0 95px rgba(255,139,45,'+alarm+')':''
 if(hidden)hint.textContent=""
 else if(!dive&&!winded){
   if(danger)hint.textContent="Lantern over the ford  ·  C to dive"
   else if(age<3)hint.textContent=(tidesKnown||journey.watch===3)
       ?'Oar stroke '+(1+Math.floor(age))+' / 3  ·  Dive on three'
       :'Oars approaching  ·  C to dive'
   else if(age<crossing+7/pace)hint.textContent='C  ·  Stay low as the light crosses'
   else hint.textContent='Clear'
 }
 if(alarm>=1){retryFord();return}
 if(age>8.94){
    patrolBoats[pass].receding=time-age
    oarWatch={bump:0,tug:false,heard:false,called:false}
    pass++
    swept=alarm=0
    $('shade').style.boxShadow=''
    saveWalk(true)
 }
}

