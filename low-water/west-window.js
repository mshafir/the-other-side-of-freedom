// King's acquaintance is in the stocks. This other family and the way
// they get his meal in are invented. Give Boston a reason to walk up the
// hill in company. The count, the cup and the young man's confidence must
// remain available independently of this walk.
function westWindow(g,k){
 const u=places.gaol.visitingBay,z0=124.525,base=height(u,z0)
 const hatch=visitingHatch(u,base)
 const pair=[g,k],progress={age:0,lift:-1}
 const checkpoint=o=>[o.x,o.z,o.yaw,o.next]
 const where=o=>dist(o.x,o.z)
 let walk=null,day=-1,tag=null
 function leave(){
    walk=null
    for(let a of pair){
       a.together=false;a.walkingSpeed=1.09
       a.gaze=Math.min(a.gaze,time+1)
    }
 }
 function ready(){
    return !room&&!phase&&!activity&&!rowTask&&!transition&&!inPrologue&&!inSaddle()&&
       !inYard&&!journey.rest&&!tailWatch&&!escortActive()
 }
 function address(who){
    if(g.atWindow)return false
    if(phase||journey.day||journey.jail||g.next>12||!footTrade.togetherNow(g))return false
    if(walk){
       if(!listening()&&time>=walk.next-3)nextStop(true)
       return true
    }
    if(journey.comments.pWayOut&&time-(progress.last??-100)<7)return false
    const c=journey.comments
    const lines=[]
    if(who===k&&!c.pWayGoing&&g.x<119)lines.push('pWayGoing')
    if(!c.pWayWhoIn)lines.push('pWayWhoIn','pWayStep')
    lines.push('pWayTrial','pWayOut')
    // Let him hear what the joiner said even if he catches Joan on the step.
    if(listening()&&['lead','saLead','saLead2','saLead3','street','out'].includes(voiceId??queue[0])){
       converse(...lines);currentTalker=g
    }else sayHere(g,...lines)
    for(let id of lines)c[id]=true
    walk={at:time,last:time,next:time+16,called:false}
    g.wait=k.wait=time+2.168
    for(let a of pair){a.together=true;a.gaze=time+3.3}
    c.pWayOut=true
    return true
 }
 function nextStop(force=false){
    if(!walk||listening()||!ready()||!footTrade.togetherNow(g)||where(g)>6.3)return
    const c=journey.comments
    let lines
    if(g.x>162&&c.pWayWindow&&!c.pWayPass)lines=['pWayPass']
    else if(g.x>143&&!c.pWayWindow)lines=['pWayWindow','pWayIsIt','pWayWas']
    else if(g.x>99&&!c.pWayShut)lines=['pWayShut','pWayTrack']
    else if(!c.pWaySling)lines=['pWaySling','pWayNo','pWayKnew']
    else if(!c.pWayPie)lines=['pWayPie','pWayPie2']
    else if(!c.pWayVisit)lines=['pWayVisit','pWayWant']
    else if(!c.pWayHome)lines=['pWayHome','pWaySon','pWaySon2','pWaySon3']
    else if(!c.pWaySummer)lines=['pWaySummer','pWaySummer2']
    else if(g.x>67&&!c.pWayJoan)lines=['pWayJoan','pWayEllis']
    else if(force&&!c.pWayDoor)lines=['pWayDoor']
    if(!lines)return
    c[lines[0]]=true;walk.next=time+19
    // Don't stop and turn to the player on every line.
    converse(...lines);currentTalker=g
 }
 function along(){
    if(!walk)return
    const d=where(g)
    if(!ready()||g.led||k.led||g.next>13||journey.day||journey.jail||d>17||d>6.41&&time-walk.last>14.51){
       leave()
       progress.last=time
       return
    }
    ambientDue=Math.max(time+2,ambientDue)
    if(d>6.41){
       if(!walk.called&&time-walk.last>3.2&&!listening()){
          walk.called=true;converse('pWayAfar');currentTalker=g
       }
       if(walk.called)g.gaze=time+.51
       g.wait=time+.09
       return
    }
    walk.last=time
    const pace=1.762+.617*clamp((5.21-d)*.322)
    g.walkingSpeed=k.walkingSpeed=pace
    if(time>walk.next||g.x>143&&!journey.comments.pWayWindow)nextStop()
 }
 function begin(){
    if(g.atWindow||journey.comments.westVisit===journey.day+1)return false
    leave()
    g.atWindow=k.atWindow=true
    g.angle=0;k.angle=-.89
    Object.assign(progress,{age:0,lift:-1,help:false,done:0,greeting:0,speech:0})
    return true
 }
 function release(){
    for(let a of pair){a.atWindow=false;a.gaze=time+.33}
    g.wait=k.wait=time+.43
    g.loading=1
    g.burden(false,.09)
    g.next=18;g.trail=[]
    g.angle=HALF
    hatch.close()
 }
 function reset(){
    tag=journey;day=journey.day
    leave()
    if(g.atWindow)release()
 }
 // Preserve a walk (or a visit already in progress) when reloading a save.
 function pack(){
    if(!g.atWindow&&!walk||phase||room)return
    return {pair:pair.map(checkpoint),visit:g.atWindow?{...progress}:null,
       talk:walk?Math.max(0,walk.next-time):null}
 }
 function resume(rec){
    if(!rec?.pair||rec.pair.length!==2||rec.pair.some(a=>!Array.isArray(a)||a.length!==4||
       !a.every(Number.isFinite)||!free(a[0],a[1])||a[3]<0||a[3]>=g.path.length||!Number.isInteger(a[3])))return
    reset()
    pair.forEach((a,i)=>{
       const [x,z,angle,next]=rec.pair[i]
       Object.assign(a,{x,z,angle,yaw:angle,next,paceWay:angle,trail:[],meeting:null,wait:time+.27})
    })
    if(rec.visit&&begin()){
       const v=rec.visit
       if(Number.isFinite(v.age)&&Number.isFinite(v.lift))Object.assign(progress,{
          age:clamp(v.age,0,74),lift:clamp(v.lift,-1,26),help:!!v.help,
          speech:clamp(v.speech|0,0,7),greeting:clamp(v.greeting|0,0,2)})
    }else if(Number.isFinite(rec.talk)){
       walk={at:time,last:time,next:time+clamp(rec.talk,0,20)}
       g.together=k.together=true
    }
 }
 function moveClose(a,u,v,q,dt){
    const dx=u-a.x,dz=v-a.z,d=hypot(dx,dz)
    if(d>.023&&movePerson(a,u,v,Math.min(1.372,3.17*d+.174),dt))return true
    a.yaw+=clamp(normTurn(q-a.yaw),-dt*3.947,dt*3.947)
    return false
 }
 function pose(a,dt){
    const t=progress.lift<0?-10:progress.age-progress.lift
    const mom=a===g
    const at=mom?moveClose(a,u,z0,0,dt):moveClose(a,u+1.31,123.61,-.89,dt)
    const carrying=mom&&t>-.6&&t<39.1
    const watch=activeFace===a
    const lean=mom?smooth((progress.age-.683)/1.23)*(.22+.083*sin(.78*t))*smooth((40-t)/1.88):0
    const glance=mom?(watch&&voiceId==='pWayLift'?.664:-.134+.096*sin(.84*t)):.113*cos(time)
    a.group.position.set(a.x,underfoot(a.x,a.z)-.016,a.z);a.group.rotation.y=a.yaw
    a.pace(a.step,at?1:0,glance,watch,0,null,voiceShape,lean)
    if(mom){
       a.loading=1
       a.burden(at,dt,carrying)
       if(carrying)hatch.pose(a,t)
    }
    return true
 }
 function raise(help){
    const p=progress
    if(!g.atWindow||p.lift>=0)return
    p.lift=p.age;p.help=help
    if(help){
       journey.comments.helpHatch=true
       if(currentTalker===g||!listening()){converse('pWayLift');currentTalker=g}
    }
    if(where(g)<14){cue('latch',.29,0,.872);cue('creak',.18,0,1.107,.294)}
 }
 function house(dt,busy){
    const p=progress
    p.age+=dt
    const near=!busy&&ready()&&dist(u,125)<7.16&&journey.jail!==1&&
       !(journey.jail===3&&dist(183,122)<10.6)
    const c=journey.comments
    const speak=(...lines)=>{
       if(!near||listening())return false
       converse(...lines);currentTalker=g;c[lines[0]]=true
       return true
    }
    if(near)ambientDue=Math.max(ambientDue,time+3)
    if(p.lift<0){
       if(p.age>1.33&&!p.greeting&&speak('pWayFirst'))p.greeting=1
       else if(p.age>4.8&&p.age<9&&p.greeting===1&&speak('pWayLatch','pWayLatch2'))p.greeting=2
       if(p.age>2.14&&near&&dist(u,125.274)<3.255)
          reach(u,base+1.412,125.31,.277,()=>raise(true))
       if(p.age>15.1)raise(false)
    }
    const t=p.lift<0?-10:p.age-p.lift
    if(t>1.88&&p.speech===0&&t<7&&speak('pWayGo'))p.speech=1
    else if(t>5.02&&p.speech<2&&t<11&&speak('pWayBoy','pWayBack'))p.speech=2
    else if(t>12.4&&p.speech<3&&t<21&&speak('pWayBird','pWayHere','pWaySee'))p.speech=3
    else if(t>25.5&&p.speech<4&&t<32&&speak('pWayRead','pWayTooth','pWayAtooth','pWayComb','pWayFine2','pWayWe'))p.speech=4
    else if(t>39&&p.speech<5&&p.help&&speak('pWaySpare'))p.speech=5
    if(t>46.2){
       c.westVisit=journey.day+1
       release()
       return
    }
    hatch.update(progress.age,t,p.help,dist(u,125)<19)
 }
 function step(dt,busy){
    if(tag!==journey||day!==journey.day)reset()
    hatch.root.visible=!phase&&!inPrologue&&dist(u,125)<60
    if(phase||inPrologue){if(walk)leave();return}
    along()
    if(g.atWindow)house(dt,busy)
    else if(hatch.root.visible)hatch.close()
 }
 return {address,step,pack,resume,begin,pose,progress,hatch,leave,
    get following(){return !!walk},get visiting(){return !!g.atWindow},raise}
}


function visitingHatch(u,y){
 const root=groupAt(S,u,y,125.79)
 root.visible=false
 const oak=paintedPlank(0x7f5a3b),pale=paintedPlank(0xc39a65)
 const edge=paintedPlank(0x5e432c)
 const metal=new T.MeshStandardMaterial({color:0x453731,roughness:.54,metalness:.26})
 const nailHead=new T.MeshStandardMaterial({color:0x958576,roughness:.365,metalness:.38})
 const black=new T.MeshBasicMaterial({color:0x0f0805})
 const parts=[oak,pale,edge,metal,nailHead]
 const glint=(o,a,h,b)=>bit(o,knobShape,nailHead,a,h,b,.011,.011,.008)
 bit(root,cube,black,0,1.31,.012,1.071,.604,.02)
 for(const j of [-1,1]){
    bit(root,cube,oak,.524*j,1.313,-.13,.077,.563,.361)
    bit(root,cube,edge,.483*j,1.325,-.353,.049,.607,.094)
    bit(root,cube,pale,.576*j,1.314,-.316,.143,.66,.035)
    bit(root,cube,metal,.544*j,1.449,-.37,.054,.495,.123)
    bit(root,cube,oak,.391*j,.842,-.339,.068,.083,.647).rotation.x=-.633
    bit(root,cube,edge,.393*j,.959,-.406,.073,.107,.616)
    for(let s of [-1,1])glint(root,j*.544,1.462+s*.196,-.431)
 }
 // The sill is higher than the running feet of the old beams.
 for(let i=0;i<5;i++){
   bit(root,cube,i%2?pale:oak,0,1.028,-.121-i*.142,1.277,.063,.14)
   for(let j of [-1,1])bit(root,knobShape,metal,j*.54,1.058,-.114-i*.142,.01,.006,.009)
 }
 bit(root,cube,edge,0,1.64,-.258,1.29,.09,.243)
 bit(root,cube,pale,0,1.648,-.433,1.37,.036,.172)
 for(const mat of parts)joinByMaterial(root,mat)
 const grate=groupAt(root,0,1.355,-.277)
 for(let j=-3;j<4;j++){
    bit(grate,cube,j%3?oak:edge,j*.138,0,0,.136,.575,.048)
    glint(grate,.138*j,.174,-.053);glint(grate,.138*j,-.176,-.053)
 }
 for(let j of [-1,1])bit(grate,cube,metal,0,.175*j,-.035,.986,.053,.023)
 for(const mat of parts)joinByMaterial(grate,mat)
 const lift=groupAt(grate,0,.027,-.05)
 for(const s of [-1,1]){
    bit(lift,rigSpar,metal,s*.098,0,-.041,.011,.082,.011).rotation.x=HALF
    bit(lift,cube,metal,s*.098,.018,-.006,.043,.104,.028)
    glint(lift,s*.098,.055,-.021)
 }
 bit(lift,rigSpar,nailHead,0,0,-.08,.015,.246,.015).rotation.z=HALF
 bit(lift,rigSpar,oak,0,0,-.08,.0185,.148,.0185).rotation.z=HALF
 const brace=bit(grate,cube,metal,0,-.178,-.047,.028,.301,.034)
 return windowExchange(root,grate,lift,brace,u,y)
}


// An exchange in the same coordinates as the sill and the two sets of
// hands. The basket goes through the hatch, never into Boston's inventory.
function windowExchange(root,grate,lift,brace,u,y){
 const hand=groupAt(root),mine=groupAt(root)
 hand.userData.skinTone=new T.Color(0xffefd3)
 const sleeve=makeFist(hand,'point'),coat=makeFist(mine,'grip')
 const note=groupAt(root),roll=groupAt(note)
 const parchment=surface('rough_linen',0xf1d7a0)
 const line=paintedPlank(0x443626)
 bit(roll,rigSpar,parchment,0,0,0,.016,.069,.016).rotation.x=HALF
 for(const s of [-1,1])bit(roll,new T.TorusGeometry(.0164,.0011,4,24),parchment,0,0,.0341*s,1,1,1)
 for(let i=0;i<7;i++)
    bit(roll,cube,line,.0162,-.002,-.028+i*.006,.0014,.006,.0014).rotation.x=.33*cos(21*i)
 const page=groupAt(note)
 bit(page,cube,parchment,0,0,0,.142,.107,.0012)
 for(let i=0;i<3;i++){
    const l=i===2?.024:.093-i*.013
    bit(page,cube,line,.038-l*.5,.023-.02*i,-.0011,l,.0016,.0007).rotation.z=.026
 }
 for(let s of [-1,1]){
    bit(roll,cube,parchment,s*.021,.006,.003,.034,.003,.051).rotation.z=s*.303
    bit(roll,cube,line,s*.029,.011,.003,.011,.003,.002).rotation.z=s*.356
 }
 const liftTo=new V(),pin=new V(),arm=new V()
 const startQ=new T.Quaternion(),targetQ=new T.Quaternion()
 const active=(time,start,end)=>smooth((time-start)/(end-start))
 const pivot=new V(),point=new V(),posePoint=new V()
 // Barred shutters never expose an unmodelled room to the player's eye.
 function hardware(r,stick){
    grate.position.y=1.355+.561*r+.018*stick
    brace.position.y=-.178+.068*Math.max(r,stick)
    lift.position.y=.027+.057*Math.max(r,stick)
    lift.rotation.x=-.626*Math.max(r,stick)
 }
 function close(){
    hardware(0,0)
    hand.visible=mine.visible=note.visible=false
 }
 close()
 function update(age,t,help,near){
    if(!near){mine.visible=false;return}
    const rise=active(t,.533,1.389)-active(t,31.53,32.421)
    const jar=t<0?Math.pow(.5+.5*sin(age*4.126),5)*active(age,1.36,2.539)*.447:
       active(t,.297,.61)-active(t,.885,1.772)
    hardware(rise,jar)
    mine.visible=help&&t>0&&t<2.076&&dist(u,125.31)<3.5
    if(mine.visible){
       const up=active(t,.153,.508)-active(t,1.37,1.914)
       // A short lean keeps the wrist at arm's length, including from a crouch.
       // A fixed camera or looking away leaves the latch travelling on its own.
       const d=dist(u,125.31),forward=inView(u,125.32,.54)
       if(!prefs.still&&forward){
          const lean=(active(t,0,.49)-active(t,1.449,2.062))*clamp((d-.734)*3.314)
          const shift=Math.sign(x-u||1)*clamp(abs((x-u)/d)*.823,.442,.74)
          const high=1.547+.407*rise
          pin.set(u+shift,y+high,125.238-Math.sqrt(.682-shift*shift))
          C.position.lerp(pin,lean)
          startQ.copy(C.quaternion)
          C.lookAt(u,y+1.359+.43*rise,125.307)
          targetQ.copy(C.quaternion)
          C.quaternion.copy(startQ).slerp(targetQ,lean*.854)
       }
       mine.visible=forward&&C.position.distanceTo(pin.set(u,y+1.401+.561*rise,125.307))<1.366
       arm.set(.28,-.54,-.23).applyQuaternion(C.quaternion).add(C.position)
       root.worldToLocal(arm)
       liftTo.set(0,.006,-.113);lift.localToWorld(liftTo);root.worldToLocal(liftTo)
       mine.position.copy(arm).lerp(liftTo,up)
       mine.rotation.set(.37+.148*up,Math.atan2(x-u,z-125.31)+.28,-1.466-.062*up,'YXZ')
       arm.set(.334,-.668,-.042).applyQuaternion(C.quaternion).add(C.position)
       root.worldToLocal(arm)
       propHand(mine,coat,arm)
    }
    if(t<0)return
    const take=active(t,3.146,4.21)-active(t,5.239,6.78)
    const back=active(t,18.59,20.7)-active(t,25.119,26.48)
    const returning=t>13
    const send=returning?back:take
    hand.visible=send>.011
    hand.rotation.set(.123+1.114*back,-.054-.112*back,-.027+.034*sin(t*2.51))
    hand.position.set(.04+.121*(1-back),1.248+.06*back+.007*sin(t*2.167)*send,.123-(returning?.694:.491)*send)
    if(returning&&t<25.12){
       // The basket is still sliding. The boy's finger must stay in the
       // same opening until his mother has the note.
       hand.position.z=Math.min(.123,-.574+1.021*(1-active(t,18.31,21.361)))
       hand.position.x=.044
    }
    propHand(hand,sleeve,arm.set(.13,1.163,.28))
    note.visible=t>18.784&&t<38.65
    if(note.visible){
       const ease=active(t,24.217,25.409),open=active(t,25.41,26.12)-active(t,36.763,37.8)
       note.position.set(.016,.032,-.049).applyQuaternion(hand.quaternion).add(hand.position)
       pin.set(.17-.053*open,1.393+.004*open+.01*sin(2*t),-.763-.164*open)
       note.position.lerp(pin,ease)
       note.position.y-=active(t,37.65,38.65)*.419
       note.rotation.copy(hand.rotation)
       if(t>=24.217){
          note.rotation.x=1.26+(.446*open-1.26)*ease
          note.rotation.z=.058*sin(3*t)*ease
       }
       roll.visible=open<.517
       page.visible=!roll.visible
       page.scale.x=clamp(open,.08,1)
    }
 }
 function pose(g,t){
    const pushing=active(t,.057,2.137)-active(t,37.39,38.976)
    const slide=active(t,3.586,6.75)-active(t,18.31,21.361)
    const reach=active(t,1.507,3.684)-active(t,4.08,6.571)
    const lifting=active(t,0,1.842)-active(t,2.09,2.83)
    const load=g.load
    // Close the last handspan between the street and the sill.
    g.group.position.z+=.246*pushing
    // Set the base on the sill before pushing. Only the last few inches
    // of travel are carried by the person on the inside.
    point.set(u,y+1.154+.063*lifting,125.233+.051*reach+1.021*slide)
    g.group.worldToLocal(point)
    load.position.lerp(point,pushing)
    load.rotation.x*=1-pushing
    load.rotation.y*=1-pushing
    load.rotation.z*=1-pushing
    load.visible=slide<.987
    g.uncover(t>=13)
    const hands=1-active(t,3.383,4.253)+active(t,35.8,37.178)
    const reading=active(t,22.797,24.121)-active(t,37.84,38.68)
    for(let i=0;i<2;i++){
       posePoint.set(i?-.221:.221,.133,0).add(load.position)
       if(i===0&&reading>0){
          pivot.copy(note.position)
          pivot.x+=.038;pivot.y-=.042
          root.localToWorld(pivot)
          g.group.worldToLocal(pivot)
          posePoint.lerp(pivot,reading)
       }
       g.gear.grip(i,posePoint,Math.max(hands,i?0:reading),.67,-.239,-.46)
    }
 }
 return {root,hand,mine,note,roll,page,lift,hardware,pose,update,close}
}

