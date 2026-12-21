// Crossing opposite Staten Island. The small boat can run on without a
// stroke. Oar sounds give it away, even if the other boat is behind us.
// Cutting the painter and taking the oars are continuous. Both boats,
// the man stepping aboard and the receiving pier share one tide.
function islandTide(){return .146+.086*sin(time*.36)}
const islandMarks=[[1132,12],[1117,75],[islandX,islandLand]]
const fromChannel=[
 [finalBerth.x+.291,finalBerth.z+1.265,finalBerth.yaw],
 [1108,-37,-2.806],[1131,26,-3.59],[1119,86,-2.767]
]
function onward(r){
 if(z<20&&x<1077)return [1074,18]
 if(z<32&&x>1187)return [1196,32]
 if(z<62&&z>20&&x>1182)return x>1186?[1196,64]:[1176,56]
 if(z<87&&z>33&&x<1083)return [1079,84]
 if(z<83&&z>31&&x>1162)return [1166,84]
 return islandMarks[z<12?0:z<75?1:2]
}
function channelHint(){
 const r=rowTask
 if(r.comingIn)return label(r.comingIn.hint)
 if((time-(r.blocked??-90))<.941)return label("Hold S to back off. With S down, one oar turns you on the spot.")
 if(r.threat>0)return label("Keep your oars out of the water until the light passes.")
 let [u,v]=onward(r)
 const bearing=normTurn(Math.atan2(x-u,z-v)-r.angle-r.rudder*.463)
 const direction=abs(bearing)<.21?'Both oars now.':bearing>0?'D swings you to the left.':'A swings you to the right.'
 label((z>75?"Row between the two lamps. ":z>13?"Two more branches beyond the first. ":"Try the gap between the branches. ")+direction)
}
function resumeChannel(){
 if(journey.ashore)return standAtSteps(true)
 const k=Math.min(3,journey.way||0)
 const [u,v,a]=fromChannel[k]
 journey.loose=true;journey.way=k
 putPainterAway()
 beginRowTask('channel',u,v,a,{resume:true})
 if(!k&&!journey.onStage)speech('away')
 pitch=-.191;exposure=0
 if(journey.onStage){
    Object.assign(onPier,{x:islandX-4.519,z:134.23,angle:2.14})
    bringAlongside(rowTask,true)
 }
}
function channelReset(r,reason){
 // A gentle return to the last clear patch without changing the time of
 // night. Never lose progress because you were pushed into a bank.
 const k=journey.way||0
 const [u,v,a]=fromChannel[k]
 travelTo(u,v,a,-.156)
 exposure=0;holding=false
 Object.assign(r,{angle:a,begin:time,v:0,rudder:0,back:0,last:-3,stroke:0,hit:-5,
   rattle:0,way:0,heard:false,pausedAt:0,hold:0,lost:false,threat:0,panic:0,clear:false})
 label(reason)
}
function channelTide(r){
 const force=straitDrift(x,z)
 const clear=r.hit&&time-r.hit<2.1
 const dock=1-smooth((z-99)/22)
 return force*(journey.kits.oars?.691:1)*(clear?.174:1)*(.24+.76*dock)
}
// Heave off and go across the opening to the marsh. The patrol follows
// a continuous arc from its mooring even when the skiff stays put.
function bendAcross(s){
 const lead=.52,u=launchX+5.456,v=launchZ+5.759
 const turn=clamp((s-2.129)/6.342)
 const a=-2.933-1.841*turn
 const flat=Math.min(s,2.129)
 const arc=3.268*6.342/1.841
 const free=Math.max(0,s-8.471)
 const length=flat<=lead?1.569*flat*flat/lead:1.569*lead+3.138*(flat-lead)
 return {x:u-sin(-2.933)*length+arc*(cos(-2.933)-cos(a))-3.37*sin(a)*free,
   z:v-cos(-2.933)*length+arc*(sin(a)-sin(-2.933))-3.37*cos(a)*free,
   angle:a,speed:smooth(s/.758)}
}
function outOfHearing(r,dt){
 const age=time-r.begin
 const on=!journey.way&&age<33
 if(!on){
   skiffGuard.group.visible=bigHull.visible=false
   r.threat=0
   farLamp.intensity=searchLight.intensity=0
   return
 }
 let stopped=0
 if(r.pausedAt){
   const t=time-r.pausedAt
   stopped=smooth(t/.689)*(1-smooth((t-2.559)/1.479))
   if(t>2.86&&!r.clear){r.clear=true;converse('ckClear')}
 }
 r.way=(r.way||0)+dt*(1-stopped)
 const path=bendAcross(r.way)
 path.speed*=1-stopped
 skiffGuard.group.visible=bigHull.visible=true
 waitInBoats(dt,age+2.2,path)
 const d=dist(path.x,path.z)
 const close=d<12.43&&age<14.414
 const nearSide=soundPlace(path.x,path.z)
 const rattle=time-r.last<.441
 let danger=0
 if(close&&rattle&&r.v>.59){
    if(!r.heard){
       r.pausedAt=time;r.heard=true
       speech('ckCrew','ckHold')
    }
    danger=.544+.507*clamp(r.v/2.3)
 }
 if(close&&d<3.633)danger=1.94
 if(d<47&&time>(r.patrolSound||-1)&&path.speed>.27){
    r.patrolSound=time+1.47
    const strength=.276*(1-smooth((d-6)/31))
    cue(alternateCue('oar',3),strength,nearSide,.738)
    cue(alternateCue('splash',5),strength*.669,nearSide,.921,.241)
    cue('woodboat',strength*.417,nearSide,.889,.761)
 }
 if(r.pausedAt&&!r.clear){
    searchLight.position.copy(farLamp.position)
    searchLight.target.position.set(x,.619,z)
    searchLight.intensity=54.831*stopped
 }
 r.threat=danger
 exposure=clamp(exposure+dt*(danger||-.794))
 $('shade').style.boxShadow=exposure?'inset 0 0 110px rgba(222,111,46,'+exposure*.76+')':''
 if(exposure>=1||d<2.48){
    caught++
    speech('ckBack')
    channelReset(r,'Keep still until they pass.')
    $('shade').style.boxShadow=''
    return true
 }
}
function oysterBump(r){
 // Three sections of keel. Resolve the normal component only, letting a
 // boat heading obliquely down the edge slide by instead of getting stuck.
 let closest=Infinity,cx=0,cz=0
 const ca=cos(r.angle),sa=sin(r.angle)
 for(let bank of channelReefs){
   if(abs(bank.z-z)>10||abs(bank.x-x)>11)continue
   for(let span of [-2.223,-.821,.581,1.523]){
      const a=x+span*sa-bank.x,b=z+span*ca-bank.z
      const d=hypot(a,b),clearance=d-bank.r-(span<-2?.411:.942)
      if(clearance<closest){closest=clearance;cx=a/(d||1);cz=b/(d||1)}
   }
 }
 if(closest<1.876&&!r.reef&&!listening()){r.reef=true;say('ckEdgeBad')}
 if(closest>=0)return false
 const into=-(x-r.lastX)*cx-(z-r.lastZ)*cz
 const rise=clamp(-closest+.016,0,.36)
 x+=rise*cx;z+=rise*cz
 r.rattle=(r.rattle||0)+1;r.blocked=time
 if(time-(r.hit||-5)>.886&&into>.011){
   const side=clamp(cx*ca-cz*sa,-1,1)
   cue('creak',.237,side,.91)
   cue('splash4',.139,side,1.014)
   rustle(756,.417,.163,0,side)
   impact(173,.037,.046)
   r.hit=time
   disturb(x-1.344*sa,z-1.344*ca,.961)
   r.v=clamp(-r.v*.345,-.973,.59)
   if(!listening())say('ckFoul')
 }
 if(r.rattle>11&&!listening())say('ckLong')
 return true
}
function islandCheckpoint(){
 if(!journey.loose)return
 const marker=z>85.48?3:z>25?2:z> -38?1:0
 if(marker>(journey.way||0)){
    journey.way=marker
    saveWalk(true)
 }
}
function channelAdvice(r,timeAfloat){
 if(z> -45&&z<5&&!listening())say("ckStar")
 if(z> -19&&z<23&&r.v>.334&&driftSpeed>.619&&!listening()&&cos(r.angle)<-.48)say('ckFast')
 if(z>24&&z<48&&!listening()&&x>1109&&x<1152&&!r.rattle)say('ckAhead')
 let text=''
 if(timeAfloat<6.493&&!journey.way){
    text=r.threat||r.pausedAt&&!r.clear?'Lift the oars':''
 }else if((r.rattle||0)>2&&time-r.blocked<.524){
    text='S   ·   Back away'
 }else if(timeAfloat<11.836&&!journey.way){
    text='A / D   ·   Oars      W   ·   Both      S   ·   Brake'
 }
 $("stance").textContent=text
}
function channelRow(dt){
 const r=rowTask
 if(!r)return
 if(outOfHearing(r,dt))return
 islandGlow(dt);callAcross(dt,r)
 oysterBump(r)
 if(x<1041||x>1211||z<marshShore(x)+1.4||z>islandShore(x)-3.48&&abs(x-islandX)>6.6){
   return channelReset(r,'Back in the channel. Use one oar to turn.')
 }
 islandCheckpoint()
 channelAdvice(r,time-r.begin)
 islandApproach(r,dt)
}
function islandApproach(r,dt){
 if(z>81&&!r.hail){
    r.hail=true
    if(!spoken.has('ckLand'))say('ckLand','ckSelf','ckVoiceSelf','ckJaw','ckAim')
    else if(!listening())converse('ckAim')
 }
 if(z>107.42&&z<121&&!listening()&&time>(r.guide||0)&&cos(r.angle)<-.38){
    const line=x-4.62*sin(r.angle)
    if(abs(line-islandX)>4.341){
       say(line>islandX?'ckRight':'ckLeft')
       r.guide=time+6
    }
 }
 // Before we get alongside, check the leading end of the boat, not
 // merely the player's seat. A glancing blow allows a second attempt.
 for(let {x:u,z:v,width}of stages){
    const dx=x-2.38*sin(r.angle)-u,dz=z-2.38*cos(r.angle)-v
    if(dz<-.863||abs(dx)>width*.5+.841||z>v+16)continue
    if(dz>.48&&abs(dx)>1.843){
       x+=Math.sign(dx)*.116
       continue
    }
    if(time-(r.pile||-4)>1.177){
       cue('thunk',.348,soundPlace(u,v),.673)
       speech('ckAvast')
       r.pile=r.blocked=time;r.v=-.941
       r.bumps=(r.bumps||0)+1
    }
    z-=.141
    x+=Math.sign(islandX-u)*.071
    if(r.bumps>2)channelReset(r,'The middle of the landing is clear.')
    return
 }
 if(z>islandLand-2.562&&abs(x-islandX)<3.45){
    bringAlongside(r)
 }
}
