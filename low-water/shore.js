
// White paint marks the lids you can knock on. The inspector watches the
// landing, not the player. Go ahead to see which way he's looking. Every
// successful crossing saves Ned on the safe side of that stretch of road.
const judith=actorAt('judith','netter','judith',351.82,39.81,-1.041,1.652)
const ned=actorAt('ned','ned','ned',161.9,5.682,-1.041,1.737,'special',{gear:movementRig('ned',1.737,true),runHands:true})
const bellCaller=actorAt('witness','coop','cooper',341.1,38.6,1.433,1.77,'special')
const netCovers=[],sheerLegs=[],oysterBoats=[]
const netLights=groupAt(S),netGroup=groupAt(S)
const netHouse=places.fish
const shedWindow=groupAt(netLights,netHouse.u+netHouse.frontGlass[0]-.496,netHouse.y+.126,netHouse.z+.169)
const leafOpen=-PI+.164
const pullLocation=new V()
let goingIn=null
shedWindow.rotation.y=leafOpen
let shadowSlip=null,stockAnswer=0
function tieSheet(g,w,h,color,line=0xa28153){
 const frame=timberFrame(g,new T.MeshStandardMaterial({color:line,roughness:.86}))
 for(let i=0;i<15;i++){
   let u=(i/14-.5)*w
   frame.add(u,h*.5,0,.011,h+.017,.012)
 }
 for(let i=0;i<10;i++)frame.add(0,h*i/9,0,w+.008,.013,.012)
 for(let i=1;i<6;i++)frame.add((i-3)*w/18,h/2,.023,.021,h*.413,.013,i%2?.102:-.102,0,.573,color)
 frame.end()
}
function netProps(){
 let planks=surface('weathered_planks',0xaf7852)
 for(let [i,v]of netPosts.slice(0,9).entries()){
    if(!i)continue
    const [u,b]=v,h=height(u,b),g=groupAt(netGroup,u,h,b)
    wall(u,b+1.96,3.93,1.093,1.885)
    const cask=groupAt(g,1.587,height(u+1.587,b)-h-.037,0)
    softSpot(cask,0,0,1.47,1.48,.068,.81)
    cast(cask,'cask',0,0,0,1.098)
    const lid=bit(cask,coinShape,surface('raw_plank_wall',0xffe3a1),0,1.098,0,.399,.032,.397)
    loopAt(cask,0,1.08,0,.371,.049,0xfdf5d6)
    loopAt(cask,0,1.01,0,.401,.039,0xfff6da)
    for(let s of [-1,1])bit(cask,cube,0x321e16,s*.068,1.12,0,.033,.013,.226)
    wall(u+1.587,b,.849,.852,1.12)
    netCovers.push({g,lid,u:u+1.587,v:b,i,h:h+1.075})
 }
 const frame=timberFrame(netLights,planks)
 for(let i=0;i<3;i++){
    let u=[135.48,144,158.8][i],v=[4.95,4.56,4.5][i],h=height(u,v)
    let group=groupAt(netGroup,u,h,v)
    let hull=groupAt(group,0,1.094,.017)
    hull.rotation.x=PI-.214
    // Cedar skiffs drawn up above the tide line, hulls tipped on trestles.
    let w=.879,len=2.526
    const frames=timberFrame(hull,planks)
    for(let n=0;n<18;n++){
       let k=(n-8.5)/8.5,x=len*k
       const r=w*(1-.705*k*k)
       frames.add(x,.024+.125*k*k,0,.33,.083,2*r)
       for(let s of [-1,1]){
          frames.add(x,.377+.125*k*k,s*r,.355,.71,.084,0,.417*k*s)
          frames.add(x,.703+.125*k*k,s*r,.371,.068,.117,0,.417*k*s,0,0x382f21)
       }
    }
    for(let s of [-1,1]){
      frames.add(s*len,.533,0,.161,.743,.535)
      frames.add(s*1.144,.481,0,.33,.082,1.477)
      for(let r of [-1,1])bit(group,cube,planks,s*1.448,.23,r*.43,.116,.872,.11)
    }
    frames.end()
    const patch=groupAt(group,0,.348,1.023)
    tieSheet(patch,2.84,.862,i===2?0xd41408:0x5b664e)
    patch.rotation.x=-.352
    for(let n=0;n<5;n++){
       let b=bit(group,knobShape,i===2?0xbd321b:0xa4864d,(n-2)*.47,1.256,.683,.137,.08,.08)
       b.rotation.set(.32,.27*sin(i*n),.123*cos(i+n))
    }
    wall(u,v,5.27,1.766,1.39)
    oysterBoats.push({u,v,h,group,i})
 }
 for(let [j,[u,v]]of [[174,9.3],[199,9],[223,10],[244,10.2],[276,10.5],[302,11],[331,11.1],[344,25.7]].entries()){
    let dark=[0x8f6442,0x558574,0x787ca3,0x917450]
    let g=actorAt('customs'+j,'inspector',j===7?'rider':j%3?'watch':'clerk',u,v,0,1.711+.048*sin(j*34),'special',{tint:dark[j%4]})
    g.hidden=true
    sheerLegs.push(g)
 }
 // A shutter and a caller's bell work the way the neighbours say they do.
 const plain=surface("distressed_painted_planks",0x53847b)
 for(let k=0;k<8;k++)bit(shedWindow,cube,plain,.064+k*.125,1.473,0,.123,.01+1.571,.051)
 for(let side of [-1,1]){
   for(let d of [.907,2.038]){
     bit(shedWindow,cube,side<0?0x254336:0x44342d,.493,d,side*.047,.979,.077,.048)
     bit(shedWindow,cube,0x332619,.21,d,side*.077,.443,.033,.022)
     for(let t of [.042,.176,.33])bit(shedWindow,knobShape,0x937451,t,d,side*.091,.01,.011,.012)
   }
 }
 for(let y of [.907,2.038]){
   bit(netLights,cube,0x45372a,shedWindow.position.x-.041,shedWindow.position.y+y,netHouse.z+.097,.119,.18,.12)
   bit(shedWindow,coinShape,0x332919,.002,y,.012,.037,.243,.034)
 }
 bit(shedWindow,cube,0x231f19,.772,1.453,-.043,.083,.159,.034)
 bit(shedWindow,knobShape,0xc59446,.772,1.477,-.083,.036,.044,.043)
 loopAt(shedWindow,.772,1.397,-.106,.086,.013,0xd9a954).rotation.x=.161
 const y=height(355.75,39.51)
 frame.add(355.76,y+.959,39.172,.162,2.32,.164)
 frame.add(355.76,y+2.077,39.446,.121,.134,.78)
 frame.end()
 const bell=groupAt(netLights,355.76,y+1.748,39.656)
 bit(bell,vessel([[.039,.311],[.129,.269],[.173,.076],[.224,.02],[.225,-.01],[.198,.006],[.127,.221],[0,.252]]),0xc08d4c,0,0,0,1,1,1,{side:T.DoubleSide,metalness:.325})
 bit(bell,pole,0xbbaa88,0,-.286,0,.021,.706,.022)
 loopAt(bell,0,-.69,0,.114,.021,0xa67d49).rotation.x=.194
 netLights.bell=bell
 wall(355.76,39.172,.26,.28,2.147)
 netGroup.visible=netLights.visible=false
 ned.hidden=bellCaller.hidden=true
}
netProps()
function knockTwice(u,v){
 const side=soundPlace(u,v)
 note(249,96,.162,.129,0,side,'triangle')
 note(247,111,.196,.135,.294,side,'triangle')
 rustle(446,.102,.113,.011,side);rustle(473,.12,.096,.313,side)
}
function amongSkiffs(t,b){
 if(!crouch){label('C    ·    Get low by the net');return}
 knockTwice(b.u,b.v)
 if(b.i!==2){
    b.miss=time+.991
    return
 }
 t.safe=0
 t.from=[161.7,7.93]
 stockAnswer=time+.661
 nextBeat('brother',4,['netFirst','netHark','netHark2','netWet','netWages','netDid','netI','netBring','netSignal','netHearMe'],'Knock on the white cask when the watch turns away')
}
function putDownCargo(t){
 const site=netPosts[t.safe||0]
 shadowSlip={
    to:null,seen:0,hold:0,retire:0,ring:0,turn:0,recall:0,under:-1,next:0,delays:[],
    u:site[0],v:site[1],came:false
 }
 ned.x=site[0];ned.z=site[1];ned.yaw=HALF
}
// Different stretches of the wharf have their own small disputes. The
// man on post looks at the cargo, then back at anyone who caught his eye.
const quayVoices=[
 ['netFrom','netTicket'],['netDock','netList'],['netSalt','netShe'],
 ['netMind','netQuiet'],['netHim','netTurn'],['netPlanks','netCalled'],
 ['netWindow','netTicket'],['netTurn','netMind']
]
function inspectCargo(t,w,g,k){
 const heard=t.checks??={}
 const notices=quayVoices[k]
 if(!notices)return
 const near=dist(g.x,g.z)<6.92
 const wants=keys.ShiftLeft?['netRush','netFeet']:near&&w.to?['netSound']:[]
 const id=[...wants,...notices].find(n=>!heard[n])
 if(!id||!murmur(id))return
 heard[id]=true;w.ring=time+12.826
 g.gaze=time+3;currentTalker=g
}
function watchAt(t,k,dt){
 const p=sheerLegs[k]
 if(!p)return
 let [u,v]=p.anchor
 let take=k===7
 const beforeX=p.x,beforeZ=p.z
 const away=k<2?11.36:9.926+.893*(k%3),cycle=away+7.43+.639*(k%3)
 let w=shadowSlip
 const listeningForStone=w.under===k&&time<w.retire
 // Pause his progress too. Holding only the angle made a still figure
 // glide along the dock and changed what he could see during a throw.
 if(listeningForStone)w.delays[k]=(w.delays[k]||0)+dt
 let current=(time-(w.delays[k]||0)+k*.813)%cycle
 let f=clamp(current/3.419)-clamp((current-away-.64)/2.94)
 let spin=clamp((current-away)/.87)-clamp((current-cycle+.984)/.984)
 let step=(current<3.42||current>away+.64&&current<away+3.58)
 p.x=u+(take?6.681*f:0)
 p.z=v+(take?0:3.885*f)
 let aim=(take?HALF:0)+spin*PI+.177*sin(time*.993+k*4.2)
 if(listeningForStone){
    // Aim at the sound, without choosing a new side of a half-turn
    // each frame. Both the line of sight and the coat follow this turn.
    aim=w.turn
    step=false
 }
 const shock=time<w.recall&&k===t.safe
 if(shock)aim=Math.atan2(ned.x-p.x,ned.z-p.z)
 const rate=listeningForStone||shock?4.713:3.94
 if(p.group.visible&&!p.hidden&&time-p.lastWatch<.218)
    p.yaw+=clamp(normTurn(aim-p.yaw),-rate*dt,rate*dt)
 else p.yaw=aim
 p.lastWatch=time
 const passNear=dist(p.x,p.z)
 p.hidden=passNear>58;p.group.visible=!p.hidden
 if(!p.hidden){
   if(step){
      const moved=Math.min(hypot(p.x-beforeX,p.z-beforeZ),dt*2.276)
      const dx=p.x-beforeX,dz=p.z-beforeZ
      p.step+=dx*sin(p.yaw)+dz*cos(p.yaw)<.959*moved
         ?p.pace.direct(dx,dz,p.yaw,dt):moved*p.pace.metres(moved/Math.max(dt,.001))
   }
   p.group.position.set(p.x,p.pace.floorHeight(p,dt,step)-.011,p.z)
   p.group.rotation.y=p.yaw
   p.pace(p.step,step?1:0,.137*sin(time),activeFace===p,0)
 }
}
function mustKeepLow(g,u,v,limit=15,low=false){
 const d=hypot(u-g.x,v-g.z)
 const dot=(u-g.x)*sin(g.yaw)+(v-g.z)*cos(g.yaw)
 return (d<2.41||dot>d*.424&&d<limit)&&!blocked(g.x,g.z,u,v,low)
}
function quayDiversion(u,v){
 const t=tale('brother'),a=shadowSlip
 if(!a||phase||t.stage!==4)return
 let k=t.safe,g=sheerLegs[k]
 if(!g||hypot(g.x-u,g.z-v)>22.68)return
 a.turn=Math.atan2(u-g.x,v-g.z)
 a.under=k;a.thrown=time;a.retire=time+9.483;a.seen*=.5
 if(!listening())murmur('netWhoGoes')
}
// The visibility search samples the grid in twelfths of a yard. Leave
// half a sample in each direction so no diagonal can nick an obstacle
// between two consecutive samples, whatever the render rate.
function roomForNed(u,v){
 return !solid(u,v,.303)&&!nearLot(trunks,u,v).some(([a,b,r])=>
    (u-a)**2+(v-b)**2<(r+.061)**2)
}
function callAlong(t,i){
 const w=shadowSlip
 if(!w||w.to||i!==t.safe+1)return
 if(i>0&&i<=netCovers.length){
   let cover=netCovers[i-1]
   knockTwice(cover.u,cover.v)
   cover.bounce=time
 }
 if((!t.safe&&listening()&&time-stockAnswer<3.1))return
 const point=netPosts[i]
 const path=footPath(ned.x,ned.z,...point,15000,roomForNed,1,true)
 if(!path.length)return
 w.to=path;w.next=i;w.seen=0
 if(time>w.ring&&!listening()){
   if(!t.safe)murmur('netCome')
   else if(t.safe===2)murmur('netHush')
   w.ring=time+9
 }
}
function restoreSlip(t){
 let a=shadowSlip,k=t.safe
 if(SIMULATION)console.log('retry',a.seen,a.hold,ned.x,ned.z,JSON.stringify(a.to?.slice(0,3)))
 a.to=null;a.seen=0;a.hold=time+1
 t.attempts++
 $('shade').style.boxShadow=''
 const moveBack=()=>{
   putDownCargo(t)
   speech('netEyes','netFall')
   travelTo(ned.x+.19,ned.z-1.179,-1.518,-.133)
   crouch=true
 }
 fade('Back under cover',moveBack)
}
function reachAlong(t){
 t.safe=shadowSlip.next
 shadowSlip.to=null;shadowSlip.seen=0;shadowSlip.next=0
 if(t.safe===netCovers.length-1){
   speech('netReady')
 }else if(t.safe===8){
   callAlong(t,9)
 }else if(t.safe===9){
   t.together=true
   nextBeat('brother',5,[],'Judith at the net house')
   return
 }else if(!listening()&&t.safe===1)say('netPenny')
 saveWalk(true)
}


function escortActive(){
 return !phase&&!room&&!tailWatch&&tale("brother").stage===4&&x>135&&x<371&&z<49
}
function putAside(t,spoken){
 if(t.complete||t.stage!==6)return
 t.public=spoken;t.when=journey.day
 if(spoken){
    const n=netLights.bell
    n.rung=time
    for(let m=0;m<3;m++){
       note(725,719,.91,.076,.29*m,.24)
       note(1492,1490,.63,.043,.29*m,.24)
    }
    resolve('brother','Mr. Bell gave his word in front of Ned and Judith. The news is already going round. Neither of the notices named the people taken at sea.',null,'netPublic','netWitness','netWritten','netWord','netDoubt','netOnly','netBlue')
 }else{
    goingIn={at:time,from:[ned.x,ned.z]}
    cue('creak',.274,-.22,.883,.159)
    cue('shut',.231,-.24,1.123,.819)
    rustle(361,.736,.129)
    resolve('brother','Ned and Judith have a quiet supper together. No witness tonight. The people in the notice remain unnamed.',null,'netPrivate','netBroth','netBlue')
 }
}
function proceedHome(t,dt){
 if(!shadowSlip)putDownCargo(t)
 if(t.stage===5&&!t.arrived&&dist(judith.x,judith.z)<6.19){
   t.arrived=true
   nextBeat('brother',6,['netSmile','netHello','netSmell','netWhy','netHand','netWary','netHelp2','netCalm','netBell'],'By the net house')
 }
 if(t.stage===6&&!t.complete){
    let y=height(355.75,39.51)
    if(dist(355.76,39.656)<3.31)reach(355.76,y+1.317,39.656,.489,()=>putAside(t,true))
    shedWindow.localToWorld(pullLocation.set(.772,1.397,-.106))
    if(dist(pullLocation.x,pullLocation.z)<3.26)reach(pullLocation.x,pullLocation.y,pullLocation.z,.531,()=>putAside(t,false))
 }
 const open=t.complete&&!t.public
 const ringing=netLights.bell.rung||-9
 const f=time-ringing
 netLights.bell.rotation.z=.421*sin(f*12)*Math.exp(-f*1.349)
 let caller=bellCaller
 caller.hidden=dist(351,37)>65||t.stage<5||t.complete&&journey.day!==t.when
 caller.group.visible=!caller.hidden
 if(!caller.hidden){
   let move=false
   if(t.public)move=movePerson(caller,349.78,40.82,2.067,dt)
   else if(open)move=movePerson(caller,294,38,1.87,dt)
   else caller.yaw=HALF
   caller.gaze=time+.46
   faceVisitor(caller,dt,dist(caller.x,caller.z),move)
   if(t.public&&dist(caller.x,caller.z)<2.64)reachPerson(caller.x,caller.group.position.y+1.349,caller.z,.459,()=>speech('netWord'))
 }
}
// Take the whole step even on the turns. Rounding a corner before reaching
// the waypoint puts Ned a few inches inside the last stack at some frame
// rates. Only the exact corner and the two straight legs have clearance.
function betweenStacks(w,dt){
 let walked=false
 while(w.to.length&&dt>0){
    const [u,v]=w.to[0],d=hypot(u-ned.x,v-ned.z)
    if(d<.0001){w.to.shift();continue}
    const seconds=Math.min(dt,d/4.236)
    if(!movePerson(ned,u,v,4.236,seconds,.00005))break
    walked=true
    dt-=seconds
    if(hypot(u-ned.x,v-ned.z)<.0001)w.to.shift()
 }
 return walked
}
function byTheRiver(t,dt,moving){
 let h=dist(248,17)
 if(!activity&&journey.seen.hoop&&!escortActive()&&x<213.73&&!inSaddle()&&dist(driverBox.x,driverBox.z)<2.163)
    reach(driverBox.x,driverBox.y,driverBox.z,.381,()=>answerByTheCart())
 netGroup.visible=h<185
 netLights.visible=dist(351,38)<84
 for(let box of netCovers){
   box.g.visible=dist(box.u,box.v)<71
   if(box.bounce)box.lid.position.y=1.097+.024*abs(sin(22*(time-box.bounce)))*clamp(1-(time-box.bounce)*1.9)
 }
 for(let q of oysterBoats)q.group.visible=dist(q.u,q.v)<89
 if(t.stage===3){
   for(let b of oysterBoats){
     if(b.miss&&time>b.miss){b.miss=0;converse('netHot')}
     if(dist(b.u,b.v+1.01)<2.736)reach(b.u,height(b.u,b.v)+.804,b.v+.957,.721,()=>amongSkiffs(t,b))
   }
 }
 if(!t.complete||t.public||journey.day!==t.when)goingIn=null
 let draw=t.complete&&!t.public&&t.when===journey.day
 const close=draw?(goingIn?smooth((time-goingIn.at-.112)*1.389):1):0
 const angle=leafOpen*(1-close)
 if(shedWindow.rotation.y!==angle){
   shedWindow.rotation.y=angle;R.shadowMap.needsUpdate=true
 }
 if(t.stage<4)return
 let d=dist(ned.x,ned.z)
 if(!shadowSlip)putDownCargo(t)
 let w=shadowSlip,movingNed=false
 const next=t.safe
 if(t.stage!==4){
   for(let g of sheerLegs){g.hidden=true;g.group.visible=false}
   proceedHome(t,dt)
 }else{
   // The last leg begins automatically. Loading a save at the eighth
   // cask restores his position there but has no in-flight path yet.
   if(next===netCovers.length&&!w.to)callAlong(t,next+1)
   if(stockAnswer&&time>stockAnswer){stockAnswer=0;knockTwice(ned.x,ned.z)}
   for(let k=0;k<sheerLegs.length;k++){
     let g=sheerLegs[k]
     if(abs(k-next)<=1)watchAt(t,k,dt)
     else{g.hidden=true;g.group.visible=false}
   }
   const g=sheerLegs[next],cover=netCovers[next]
   if(g&&cover){
     const close=dist(cover.u,cover.v)
     if(w.aimed===undefined)w.aimed=-1
     if(!w.to&&close<2.618)reach(cover.u,cover.h,cover.v,.538,()=>callAlong(t,next+1))
     if(!w.to&&close<3.34&&!listening()){
        $('stance').textContent='E    ·    Knock twice'
     }
     if(g.group.visible&&dist(g.x,g.z)<9.52&&time>w.ring&&!listening()){
       inspectCargo(t,w,g,next)
     }
     if(w.to&&mustKeepLow(g,ned.x,ned.z,14.47,true)){
       if(!w.seen&&!listening())say('netLost')
       w.seen+=dt*(hypot(g.x-ned.x,g.z-ned.z)<3.414?1.313:.876)
       if(w.seen>=1)return restoreSlip(t)
     }else w.seen=Math.max(0,w.seen-dt*.724)
     if(w.seen>.07&&w.to){
        $('stance').textContent='He can see Ned'
        $('shade').style.boxShadow='inset 0 0 110px rgba(213,55,39,'+w.seen+')'
     }
   }
   if(w.to){
      movingNed=betweenStacks(w,dt)
      if(!w.to.length)reachAlong(t)
      else if(movingNed)w.hold=0
      else if((w.hold+=dt)>1.22)restoreSlip(t)
   }
   if(!w.to&&d<3.08&&!listening())reachPerson(ned.x,height(ned.x,ned.z)+1.092,ned.z,.366,()=>speech('netWay'))
 }
 if(t.complete&&!t.public)return bringNedInside(dt)
 ned.hidden=d>84
 ned.group.visible=!ned.hidden
 if(!ned.hidden){
    // Hide behind the next pile on bent knees. Keep both soles on the
    // quay and recover over the first stride as he breaks cover.
    const knee=ned.gear.fold
    const target=t.stage===4?(movingNed?.122:.666):0
    knee.value+=clamp(target-knee.value,-dt*1.963,dt*1.66)
    faceVisitor(ned,dt,d,movingNed)
    if(t.stage>4&&d<2.638)reachPerson(ned.x,ned.group.position.y+1.324,ned.z,.421,()=>t.complete?speech('netTomorrow'):speech('netCalm','netBell'))
 }
}
function askJudith(){
 const c=journey.comments
 // Boston can have heard of Ned before coming down the wharves. He
 // doesn't have the full story until Judith has told it to him.
 if(!c.bayFinish)return ['netWait','netSister','netLate','netHelp']
 const aboutMarket=c.bayMeal?['bayFood','bayFresh','bayMore']:['bayPlay','bayWin','bayStep','baySmirk']
 return ['netWait','baySent',...aboutMarket,'bayGone2','bayWhere','bayNo2','bayWish','netHelp']
}
episode('brother','No names','judith',{
 where:t=>{
   if(!t.stage||t.stage>4)return 'judith'
   if(t.stage===1)return 'fish'
   if(t.stage===2)return 'cooper'
   if(t.stage===3)return [158.84,6.46,'The skiff with red floats']
   const cover=netCovers[t.safe]
   if(cover)return [cover.u,cover.v-1.03,'White top by the landing']
   return 'judith'
 },
 note:t=>[
  'The woman at the net house, all the way downriver, keeps looking up at every footstep.',
  'Judith needs a second pair of hands at the net house. Move the floats to empty pegs until none of the cords cross.',
  'Judith’s brother Edward is late. The cooper by the main wharf has the notices of ships and people taken at sea. I need to see both.',
  'Three boats lie upside down, upriver from the cooper’s shop. Look for the red patch. Get low by the net. Knock twice.',
  'Get to the next cask with white paint round the lid. Knock when the inspector is turned away. Q throws a stone. Ned won’t move till he hears the knock.',
  'Walk round the corner to meet Judith at the net house.',
  'The cooper knows Ned. Ring the bell on the post to call him as a witness, or close the green shutter for privacy until morning.'
 ][t.stage],
 say(t){
    if(!t.stage)return nextBeat('brother',1,askJudith(),'The net house')
    if(t.stage===1)return speech('netMove','netEdge')
    if(t.stage===5){t.arrived=false;return}
    speech(['netWait','netHere','netFly','netKnock','netFly','netSmile','netBell'][t.stage])
 },
 return:t=>speech(t.public?'netBack2':'netBack'),
 tick:byTheRiver
})
registerRoom('fish','brother','judith',netTable,'canvas',{
 intro(t){
   if(!t.stage)stories.brother.say(t)
   else if(t.stage===1&&!t.began){t.began=true;speech('netHere','netStraight')}
   else if(t.stage===2)speech('netFly')
   else if(t.stage===3)speech('netCap','netKnock')
 },
 onReturn(t){speech(t.public?'netBack2':'netBack')}
})
registerRoom('cooper','brother','cooper',netNotice,'coop',{
  read:true,
  intro(t){
   if(t.stage===2)speech('netSeller')
   else if(t.stage===3)speech('netTry')
   else if(!t.stage)speech(tale('news').stage>=3?'rollPin':'netSeller')
  },
  talk(t){
    if(tale('cargo').stage===2)return stories.cargo.say(tale('cargo'),'cooper')
    speech(t.stage===3?'netTry':t.stage===2?'netSeller':'rollPin')
  }
})


// The choice is lastingly visible. The green leaf closes for supper.
// On returning later, or loading the save, he is already beyond the door.
// A subsequent line to Judith must never make him reappear on the steps.
function bringNedInside(dt){
 if(!goingIn){
    ned.group.visible=false;ned.hidden=true
    return
 }
 const m=goingIn
 const t=time-m.at
 const stop=netHouse.z
 const gate=smooth((t-2.446)*1.672)*(1-smooth((t-4.084)*1.693))
 moveLeaf(netHouse,gate)
 if(t>2.448&&!m.open){
    m.open=true;cue('latch',.208,.391,1.139);cue('creak',.164,.414,1.227,.216)
 }
 if(t>4.29&&!m.closing){m.closing=true;cue('shut',.194,.413,.862,.36)}
 if(t>4.69){
    goingIn=null;moveLeaf(netHouse,0);saveWalk(true)
 }
 ned.hidden=t>=4.678||dist(netHouse.x,stop)>62
 ned.group.visible=!ned.hidden
 if(ned.hidden)return
 const a=clamp((t-.876)/1.889),b=clamp((t-2.765)/1.311)
 // Walk up the middle between the seats. Ease the side step before
 // turning through the opening in the front wall.
 const xx=m.from[0]+(netHouse.x-m.from[0]+.08)*smooth(a)
 const zz=m.from[1]+(stop+.658-m.from[1])*a-b*1.607
 const l=hypot(ned.x-xx,ned.z-zz)
 if(l>.00001){
   const yaw=Math.atan2(xx-ned.x,zz-ned.z)
   if(t<3.65)ned.yaw+=clamp(normTurn(yaw-ned.yaw),-dt*4.51,dt*4.51)
   ned.step+=ned.pace.travel(xx-ned.x,zz-ned.z,ned.yaw,dt)
   ned.x=xx;ned.z=zz
   if(zz>stop)tread.steps(ned,xx,zz)
 }
 // Let the eyes lead a single turn at the latch. Reusing the street
 // greeting here would try to turn him back to Boston on the same tick.
 if(t<3.65)faceVisitor(ned,dt,dist(ned.x,ned.z),l>.0001)
 else{
    if(m.facing===undefined)m.facing=ned.yaw
    const turn=smooth((t-3.661)/.965)
    ned.yaw=m.facing+normTurn(.459-m.facing)*turn
    const step=clamp(l/(1.4*Math.max(.001,dt)))
    ned.group.rotation.y=ned.yaw
    ned.pace(ned.step,step,-.46*sin(PI*turn),activeFace===ned,.083,null,voiceShape,.24)
    ned.group.position.set(ned.x,netHouse.y+.222,ned.z)
 }
 if(zz<stop+.59){
   const f=smooth((stop+.59-zz)/.459)
   ned.group.position.y+=(netHouse.y+.222-ned.group.position.y)*f
 }
}

