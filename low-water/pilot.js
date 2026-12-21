// The eight days, five days' food, capture on the ninth day, the request for
// bread and water and the destination are from King, 1798 p.109. No vessel,
// particular captor, home port of the whaleboat, month or year is identified.
let inPrologue=false,earlyBoats
const openSeaX=-1330,openSeaZ=-74
function rigAtSea(){
 const root=groupAt(S,openSeaX,0,openSeaZ)
 root.visible=false
 const sail=craft(root,10.92,3.45,1.181,{top:8.128,jib:true,boom:2.048,dye:'#c8b99d',color:0x4b5351})
 let pilot=sail.hull
 const oak=paintedPlank(0xbc8851)
 const helm=pilotHelm(sail)
 const {hamper,cover,sack}=shipBox(pilot)
 const locker=breadLocker(hamper,cover,sack)
 // Stand on the forward side of the tiller. Boston comes up from
 // astern. The same station sets the walking obstruction and first step.
 const man=groupAt(pilot,-.448,sail.deckAt(.5+3.081/10.76)+.013,3.081)
 man.rotation.y=1.51
 const gear=movementRig('hand',1.756)
 gear.indicate=shipsFinger(gear.hands[0],man,1.756)
 const aboard=animateFigure(man,'hand',{h:1.756,tint:0xa3acba,gear})
 const pail=cast(pilot,'cask',-.956,-.75,.944,.768)
 pail.position.y=sail.deckAt(.431)
 const braces=groupAt(pilot,.008,.046,-2.013)
 const belay=belayingPins(braces)
 pilotTrappings(sail)
 const spy=telescope(pilot)
 sail.waterIn.visible=false
 const line=throwingCoil(pilot,-1.026,.859,1.201)
 bit(pilot,cube,oak,-1.092,.794,1.175,.869,.119,.88)
 for(let k of [-1,1]){
    const pin=groupAt(pilot,1.46*k,.711,1.089)
    bit(pin,rigSpar,oak,0,0,0,.08,.37,.083)
    bit(pin,cube,oak,0,.142,0,.088,.072,.44)
    for(let d of [-.032,.025,.063])loopAt(pin,0,d,0,.096,.018,0x5b412c)
 }
 const patch=patching(sail)
 const low=patch.root,stitches=patch.patches
 const whale=craft(root,8.19,1.996,.942,{open:true,color:0x454334})
 const ship=whale.hull,watchmen=[]
 seaRoll(ship,-.524,.379,-1.217,1.61,.127,-.012,0xab8059)
 seaRoll(ship,.364,.452,2.78,1.093,.162,-.149,0x776e51)
 hank(ship,-.381,.391,2.634,.182)
 const cox=groupAt(ship,.02,.279,-2.815)
 cox.rotation.y=.323
 const arm=boatmanSleeve()
 setBoatStance(arm,cox)
 const helmsman=animateFigure(cox,'sailor',{h:1.813,tint:0xb3a78c,sleeve:arm})
 const pair=closeAlongside(man,gear,aboard,sail,cox,arm,helmsman,pilot,helm,hamper)
 outfitWhaler(ship,whale,oak,watchmen)
 const meal=groupAt(ship,.041,.728,-2.311)
 meal.visible=false
 bit(meal,cube,oak,0,0,0,1.223,.068,.477)
 const service=whalerMeal(meal)
 const distant=cast(root,'sloop',-22,-168,.66,12.93)
 distant.position.y=-1.35
 const debris=groupAt(root,1.2,0,-96)
 threadLine(debris,-2.442,.093,0,2.5,.873,1.128,.188,0x5a3722)
 bit(debris,cube,0xc6a55a,1.471,.681,.517,.925,.53,.912).rotation.y=.22
 const heaving=whalerLine(root,pilot,ship,whale,arm,line,oak)
 const boarders=groupAt(pilot)
 const mates=[]
 for(let i=0;i<2;i++){
   const deck=groupAt(boarders,i===0?.714:-.347,sail.deckAt(i===0?.48:.212),i===0?-.249:-3.013)
   deck.rotation.y=i===0?-1.338:.233
   mates.push(animateFigure(deck,i===0?'ferryman':'farmer',{h:1.691+.081*i,tint:i===1?0xad785c:0xb4c6d5}))
 }
 const actions=seamanHands(spy)
 return {offing:viewOfTheHook(root),helm,actions,service,pair,locker,boarders,mates,root,sail,pilot,man,hamper,sack,cover,belay,spy,line,stitches,low,patch,ship,cox,watchmen,meal,distant,debris,heaving,helmsman,aboard}
}


function beginPilot(checkpoint=null){
 inPrologue=true
 journey.day=0;phase=0;chart=false;showChart()
 const art=earlyBoats??=rigAtSea()
 const {locker,service,boarders,mates,root,sail,pilot,man,hamper,cover,sack,belay,spy,line,stitches,low,patch,ship,cox,watchmen,meal,distant,debris,helmsman,aboard}=art
 let a={kind:"pilot",u:.281,v:4.558,step:0,interact:true,hand:0,zoom:false,view:true,along:0,seen:0,
    steady:0,hold:0,pulling:0,stitch:0,stay:0,eye:1.571,haul:1,wet:0,art,bite:0,taste:0,throwAt:-10,lastStep:0,lastBump:0,pressure:0,slack:false}
 a.speaker=role=>role==='mate'?man:role==='cox'?cox:null
 const hints=[
  'On your right, beside the sailor. Walk closer and open the wooden bread box with E.',
  'Look into the open box. Take the empty flour sack.',
  'Walk to the mast. Look for the coil of rope just above waist height.',
  'Start at the mast and move back. Hold E on a stitched ring while the sail flaps. Release it when the wind fills the cloth.',
  'At the pointed end of the boat, take the brass telescope on the rail.',
  'C to raise the glass. Scan along the water on your right. Keep the long boat in view for a moment.',
  'Look back along the deck. Lower the sail with the rope at the mast.',
  'On the left as you face the bow, find the coil sitting on the side rail. Keep it in your hands.',
  'Follow the whaleboat with your eyes. Throw with E when the bow comes close.',
  'Face the other boat. Use the rail to step across.',
  'You can have the cup and the bread on the board in front of you.',
  'Look at the man in the blue coat. Ask him where you’re going.',
  'Brunswick, New Jersey. Listen to what happened next.'
 ]
 a.hint=()=>a.step===4&&a.watchReady?'You have the watch. C to raise the glass. Find two lights and keep them in view, or lower it to wait for morning.':hints[a.step]
 function step(n,...texts){
   a.step=n;a.stay=0;a.guideAt=0;a.hold=0
   // The crew can see what is in Boston's hands. Never let a backlog
   // of instructions describe something he finished several steps ago.
   if(n<=9){
      const door={pCup:1,pLook:2,pRip:3,pCloth:4,pPull:4,pMiss:4,pNone:4,
        pStrain:4,pFast:4,pEasy:7,pHelp:9,pNear:9,pAgain:9}
      queue=queue.filter(id=>!(door[id]<=n))
      if(n===2&&queue.includes('pBiscuit'))queue=queue.filter(id=>!['pDust','pLook'].includes(id))
      if(n===3&&queue.length>1){
         const pair=voiceId==='pBiscuit'?'pReply':voiceId==='pLook'?'pDust2':null
         queue=queue.filter(id=>id===pair||!['pBiscuit','pReply','pDust','pDust2'].includes(id))
      }
   }
   if(texts.length)converse(...texts)
   saveWalk(true)
 }
 a.onStart=()=>{
   $("tools").classList.remove('finale')
   document.body.classList.add('crossing')
   meal.visible=false
   root.visible=man.visible=cox.visible=true;water.material.uniforms.ocean.value=1
   water.position.y=sea=0;night=.346;light()
   travelTo(openSeaX,openSeaZ,-.073,-.194)
   a.gust=time
   speech("pFive","pBiscuit","pReply","pCup")
   label('At sea   ·   The eighth day')
   locker.idle()
   art.heaving.store()
   C.rotation.set(pitch,yaw,0)
   R.shadowMap.needsUpdate=true
 }
 a.undo=()=>{
   if(a.hinge||a.step===2&&a.bundle&&!a.bundle.clear)return
   if(a.step===5||a.step===4&&a.watchReady){a.zoom=!a.zoom;a.steady=0;a.bearing=null}
   else if(a.step<10)crouch=!crouch
 }
 a.onEnd=()=>{
   art.actions.set.visible=false
   root.visible=false;water.material.uniforms.ocean.value=0
   $('glass').hidden=true;$('glass').style.opacity=''
   document.body.classList.remove('crossing')
   night=0;sea=.306;light()
   inPrologue=false;hush();resetStreet()
   lastWorldX=lastSunX=Infinity
   R.shadowMap.needsUpdate=true
 }
 let flashAt=-5
 // The same boat seen through the glass rounds the bow. Never jump it from
 // one side to the other while the player watches.
 const sweep=new T.CatmullRomCurve3([[66,0,-77],[47,0,-54],[29,0,-34],[6,0,-18],[-10,0,-9],[-14.6,0,-3],[-10.1,0,-1.3],[-3.282,0,-1.1]].map(p=>new V(...p)))
 let passed=0
 function alignBoat(k){
    let u=sweep.getPointAt(k),heading=sweep.getTangentAt(k)
    ship.position.x=u.x;ship.position.z=u.z
    // Bow to the rowers' backs. Start rounding before reaching the
    // tightest point and keep the turn in one continuous revolution.
    // Interpolating atan2 across the stern used to spin the whole crew.
    const tangent=Math.atan2(-heading.x,-heading.z)
    const arc=smooth((k-.825)/.175)
    const helm=2.186+(tau-.118-2.186)*arc
    ship.rotation.y=tangent+normTurn(helm-tangent)*smooth((k-.799)/.053)
 }
 function clothPull(i){
   if(i!==a.hand)return
   a.pulling=1
   if(!a.slack&&a.pressure>.64&&a.stay>3.3)say('pMiss')
 }
 function morningView(){
    pitch=-.031;yaw=-.127
 }
 function grasp(){
    a.haul=1
    speech("pRelief");step(6,'pHail','pEasy')
    a.zoom=false
 }
 function standBy(p,offset,reachDist,r,fn){
   const q=p.localToWorld(new V(...offset))
   if(hypot(q.x-C.position.x,q.z-C.position.z)<reachDist)(p===cox?reachPerson:reach)(q.x,q.y,q.z,r,fn)
   return q
 }
 function sightBoat(dt){
   const picked=ship.localToWorld(new V(-.23,1.293,-.21))
   let g=C.getWorldDirection(new V())
   const dot=p=>g.dot(p.sub(C.position).normalize())
   const front=dot(picked)
   if(a.zoom&&!a.seen&&(a.scope??0)>.715){
     // Let the glass pass over other objects without calling them out.
     const bearing=dot(distant.getWorldPosition(new V()).add(new V(0,6.25,0)))>.9982?'pWrong':
        dot(debris.localToWorld(new V(0,.46,0)))>.9984?'pDrift':null
     if(a.bearing!==bearing){a.bearing=bearing;a.acquired=time}
     if(bearing&&time-a.acquired>.33)say(bearing)
     if(front>.99834)a.steady+=dt
     else a.steady=Math.max(0,a.steady-2*dt)
     if(a.steady>1.35&&!a.seen){a.seen=1;converse('pMen','pStop','pFlag','pTaken')}
   }
   if(!a.zoom)action=()=>a.zoom=true
   if(a.seen&&!listening())grasp()
   const p=ship.getWorldPosition(new V())
   if(!a.seen&&time>a.lastBump){
     a.lastBump=time+2.1
     let r=Math.atan2(C.position.x-p.x,C.position.z-p.z)
     for(let w of [0,.31])rustle(735,.49,.264,w,clamp(-sin(r-yaw)))
   }
   if(!a.seen&&!a.steady&&a.stay>16&&!listening())say('pEye')
   let dir=normTurn(Math.atan2(C.position.x-p.x,C.position.z-p.z)-yaw)
   let hint=abs(dir)<.087?'Straight ahead':dir<0?'Oars to the right':'Oars to the left'
   $("stance").textContent=a.seen?'':(a.zoom?(a.steady>0?'Hold steady':a.stay>17?hint:'C   Lower glass'):'C   Raise glass')
 }
 function sendLine(){art.heaving.send(a)}
 function shiftCrew(dt,t){
   const approaching=a.step>=6&&a.step<=8
   if(a.step===5){
     if(a.seen)passed=clamp(passed+dt*.035,0,.695)
     alignBoat(passed)
   }else if(a.step>=6){
     if(approaching){
       const span=a.step===6?.32:a.step===7?.57:.803-.161*cos(a.stay*.78)
       a.along+=clamp(span-a.along,-dt*.068,dt*.113)
     }else if(a.step>=9)a.along+=clamp(1-a.along,0,dt*.271)
     let expected=.695+.305*a.along
     if(passed===0)passed=expected
     passed+=clamp(expected-passed,-.021*dt,dt*.038)
     alignBoat(passed)
   }
   boarders.visible=a.step>=10
   if(boarders.visible)mates.forEach((move,k)=>move(0,0,sin(t+k)*.348,false,.071))
   ship.visible=a.step>=5
   const cadence=time*3.11
   rideSwell(ship,time,1.731)
   whalerWake.value.set(ship.position.x,ship.position.z,ship.rotation.y,ship.visible?clamp(1-a.along):0)
   const local=ship.worldToLocal(C.position.clone())
   const target=a.step<10?Math.atan2(local.x-.02,local.z+2.815):.021
   cox.rotation.y+=clamp(normTurn(target-cox.rotation.y),-dt*2.214,dt*2.214)
   art.pair.soldier(a,dt)
   let rowing=clamp(1-a.along*1.48)
   dipWhaler(ship,watchmen,cadence,rowing,t,a.step<10)
 }
 function seeAround(dt){
   let n=a.step,fwd=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown)),
    side=Number(!!keys.KeyD)-Number(!!keys.KeyA)
   const speed=dt*(crouch?1.042:1.827)/Math.max(1,hypot(fwd,side))
   yaw+=dt*(a.zoom?.32:1.34)*(Number(!!keys.ArrowLeft)-Number(!!keys.ArrowRight))
   const boxing=locker.face(a)
   if(a.lifting)liftToLight(a,dt)
   if(!boxing&&!a.lifting&&!art.heaving.stepIn(a)&&n!==5&&!a.zoom&&n<10){
     let v=clamp(a.v-speed*(fwd*cos(yaw)+side*sin(yaw)),-3.657,4.648)
     let edge=Math.max(.36,sail.station(.5+v/10.763,.96)[0]-.271)
     let u=clamp(a.u+speed*(side*cos(yaw)-fwd*sin(yaw)),-edge,edge)
     let obstructions=[[0,-2.03,.279],[-.956,-.75,.568],[.803,2.576,.6],[man.position.x,man.position.z,.415]]
     if(n===3)obstructions.push([0,clamp(v,-2,3.59),.251])
     for(let [m,b,r]of obstructions){
        let d=hypot(u-m,v-b)
        if(d<r&&d>.0001){u=m+r*(u-m)/d;v=b+r*(v-b)/d}
     }
     a.v=clamp(v,-3.669,4.647);a.u=clamp(u,-edge,edge)
     if((fwd||side)&&time-a.lastStep>.45){
       a.lastStep=time;soundStep('floor',0,1.069)
     }
   }
   if(a.liftEyes){
     const l=a.liftEyes
     if(n!==2||side||fwd||abs(normTurn(yaw-l.py))>.001||abs(pitch-l.px)>.001)a.liftEyes=null
     else{
        const lift=smooth((time-l.since)/1.12)
        const target=Math.atan2(a.u+1.076,a.v+.062)
        l.py=yaw=l.yaw+normTurn(target-l.yaw)*lift
        l.px=pitch=l.pitch+(.109-l.pitch)*lift
        if(lift>=1)a.liftEyes=null
     }
   }
   if(!boxing&&!locker.rise(a))a.eye+=(Number(crouch?.946:1.562)-a.eye)*clamp(dt*11)
   pitch=clamp(pitch,-1.383,.935)
   let target=a.step>=10?ship.localToWorld(new V(.062,1.424,-1.032)):pilot.localToWorld(locker.lean(a,new V(a.u,sail.deckAt(.5+a.v/10.76)+a.eye,a.v)))
   if(n===4&&a.lifting){
      const t=a.stay-a.watchAt
      const weight=smooth(t/.557)*(1-smooth((t-.618)/.622))
      target.lerp(pilot.localToWorld(new V(.114,1.522,-3.641)),weight)
   }
   art.heaving.lean(a,target)
   C.position.copy(target)
   C.rotation.set(pitch+.0031*sin(time*1.85),yaw,(a.zoom?.003:(prefs.still?0:.29*pilot.rotation.z)))
   // The rim leaves the eye with the tube. Reversing a partial lift
   // should also reverse the same change of focus.
   const near=n>=4&&n<=6?a.scope??0:0,mask=$('glass')
   C.fov=68-55.6*smooth((near-.427)/.573)
   mask.hidden=near<=.566
   if(!mask.hidden)mask.style.opacity=String(smooth((near-.566)/.273))
   C.updateProjectionMatrix();C.updateMatrixWorld(true)
   x=C.position.x;z=C.position.z
   art.pair.atEnd(a,dt)
 }
 a.tick=dt=>{
   let t=time*1.22,n=a.step
   a.stay+=dt
   water.material.uniforms.t.value=time
   const hue=n<5?.397:.13
   if(abs(night-hue)>.011){night=hue;light()}
   S.fog.density=n<5?.0071:n===5?.00627:.00911
   S.fog.color.setHex(n<5?0xd8a785:0xbbc8ce)
   sun.color.setHex(n<5?0xffb674:0xffe1b0)
   sun.intensity=n<5?4.29:3.993
   amb.color.setHex(n<5?0xcdd5ea:0xc3d8f1)
   amb.groundColor.setHex(n<5?0xb4835e:0x958372)
   amb.intensity=n>=5?1.795:1.696
   if(time-a.lastStep>3.35){rustle(200,.74,.126);a.lastStep=time}
   rideSwell(pilot,time,3.45)
   spy.visible=n<5&&!a.watchReady
   let gust=.5+.5*cos((time-a.gust)*1.406)
   a.pressure=gust;a.slack=gust<.477
   let slack=n===3?1-gust:.045
   let target=n===3?.084:n>6?.015:1
   a.haul+=(target-a.haul)*clamp(dt*2.146)
   sail.trimRig(.427,-1,1-slack,.653,time,1,n<=6?1:a.haul)
   patch.pull(a)
   if(n===3){
     if(a.slack&&time>(a.flagAt||0)){
       a.flagAt=time+2.4
       cue('flag',.138,-.247,1.182)
     }
     if(a.slack&&time>flashAt){flashAt=time+.289;rustle(446,.347,.24,.007,-.252)}
   }
   shiftCrew(dt,t)
   seeAround(dt)
   locker.tick(a)
   art.offing.set(a)
   distant.visible=debris.visible=n===5
   if(n===5){
      // Keep the retreating sail clear of the near edge of our own canvas.
      const away=82*(1-Math.exp(-a.stay/116))
      distant.position.set(-22-.08*away,-1.35+.038*sin(time*1.43),-168-away)
      distant.rotation.z=.023*sin(time)
   }
   if(art.heaving.go(a,dt))step(9,'pTrust','pWait','pFoot')
   meal.visible=n>=10
   service.tick(a,dt,()=>step(11,'pShare','pName'))
   $('cue').textContent=$('stance').textContent=''
   if(n<=1){
    if(!a.hinge)standBy(hamper,[0,n===1?.322:.529,n===1?.063:.197],2.744,n?.339:.437,()=>{
       if(a.step===0){
          locker.openBox(a)
          step(1,"pDust","pLook")
       }else{
          locker.gather(a);step(2,'pDust2','pRip','pGive','pFlour','pFlour2')
       }
    })
    if(!n)$('stance').textContent=a.stay<13?'W A S D   Move    ·    Mouse   Look    ·    E   Use':'The bread box'
    else if(!a.hinge&&a.stay>5.4){
       $('stance').textContent='Look under the cloth'
       if(!listening()&&a.stay>12.367)say('seaBox')
    }
   }else if(n===2||n===6){
     if(n===2&&a.stay>18.749&&!listening()&&a.v>.816)say('seaCover','seaCover2')
     if(n===6||!a.bundle||a.stay>a.bundle.rise)standBy(belay,[0,.061,.04],2.723,.479,()=>{
       impact(267);rustle(389,.667,.168)
       if(n===2){step(3,'pCloth','pPull');a.gust=time}
       else step(7,'pHold','pHelp')
     })
   }else if(n===3){
      a.stitch=a.hand
      if(!listening()&&!a.pulling){
         const lag=a.stay-(a.knotted??0)
         if(a.hand===1&&lag>6.58)say('seaCover3')
         if(a.hand===2&&a.v<-.632&&lag>9.932)say('seaPoint')
      }
      let q
      const eye=stitches[a.hand]?.eye
      if(eye)q=standBy(eye,[a.u<0?-.041:.041,0,0],2.124,.373,()=>clothPull(a.hand))
      if(a.hand<3&&q){
        let facing=directHand.gripped(q)||C.getWorldDirection(new V()).dot(q.clone().sub(C.position).normalize())>.951
        const drawing=(keys.KeyE||holding)&&a.pulling&&facing&&q.distanceTo(C.position)<2.437
        if(drawing){
           if(a.slack)a.hold+=dt
           else{a.hold=Math.max(0,a.hold-dt*1.33);if(a.pressure>.858)say('pNone')}
        }else{a.pulling=0;a.hold=Math.max(0,a.hold-dt*.222)}
        if(a.hold>.943){
           a.hand++;a.knotted=a.stay;a.hold=0;a.pulling=0
           impact(331);rustle(690,.31,.136);cue('thunk',.073,.073,1.738)
           if(a.hand<3){converse(a.hand===1?'pStrain':'pFast');saveWalk(true)}
           else{step(4,'pKeep','pWages','pWages2','pWages3','pWages4','pWages5','pWages6','pWatch');R.shadowMap.needsUpdate=true}
        }
        $('stance').textContent=(a.hold>.08?'Drawing tight…':a.slack?'Hold E   ·   Tie the cloth':'Wait for the sail to flap')+'   '+a.hand+' / 3'
      }
   }else if(n===4){
     if(!a.watchReady)standBy(spy,[0,.069,0],1.426,.522,()=>{
        if(a.watchReady)return
        takeFirstWatch(a);crouch=false
     })
     if(a.watchReady&&!a.zoom&&!action)action=()=>a.undo()
     if(nightWatchReady(a,dt))fade('The ninth morning',()=>{
       morningView();a.u=.388;a.v=-3.395;keys={};a.zoom=false;crouch=false;a.scope=0
       step(5,'pWake','pFine')
     })
     if(!a.watchReady&&!listening())$('stance').textContent='Take the glass at the bow'
     if(a.watchReady&&a.step===4){spy.visible=false;$('stance').textContent=a.zoom?'C   Lower the glass':'C   Try the glass'}
   }else if(n===5)sightBoat(dt)
   else if(n===7)standBy(line,[0,.04,0],1.38,.436,()=>{
     art.heaving.take(a)
     step(8);rustle(876,.352,.167)
   })
   else if(n===8&&a.step===8){
      const bow=ship.localToWorld(new V(.533,1.117,-1.942))
      const rail=pilot.localToWorld(new V(-1.46,.856,1.087))
      const fr=C.getWorldDirection(new V()).dot(bow.clone().sub(C.position).normalize())
      const ready=!a.cast.wind&&time-a.cast.at>=1.127
      a.withinReach=ready&&bow.distanceTo(rail)<9.37
      if(fr>.887&&ready)action=sendLine
      if(a.stay>5&&!listening()&&ready)say('pNear')
      $('stance').textContent=!ready?'':fr<.887?'Look over the left rail':a.withinReach?'E   ·   Throw the line':'Wait until he comes closer'
   }else if(n===9){
     const gap=pilot.localToWorld(new V(-1.484,.775,-.612)).distanceTo(ship.localToWorld(new V(.844,.711,.326)))
     if(gap<1.535){
       standBy(ship,[.77,.719,.06],4.52,1.521,()=>fade('Aboard the whaleboat',()=>{
         pitch=-.294;yaw=0;crouch=false
         a.presenting=true
         step(10,'pOver','pHungry','pKind','pDays','pEat')
       }))
       if(!listening())$('stance').textContent='Step across'
     }
   }else if(n===10){
     art.pair.glance(a,dt)
   }else if(n===11&&!listening()){
      standBy(cox,[0,1.342,0],3.314,.63,()=>step(12,'pAnswer','pBruns'))
   }else if(n===12&&!listening()){
      fade("Upriver   ·   Later",()=>startArrival())
   }
   art.actions.use(a,dt)
   if(!(n===4&&a.watchReady)&&n<10&&a.stay>22&&!listening()&&a.stay>(a.guideAt||0)){
      label(a.hint());a.guideAt=a.stay+29
   }
 }
 startActivity(a)
 if(checkpoint){
    const p=checkpoint
    if(p.step>0){
      hush();Object.assign(a,{step:p.step,u:p.u,v:p.v,hand:p.hand,along:p.along,bite:p.bite,
        gust:time,throwAt:time-2.56,watchReady:p.step>=5,haul:p.step>6?.015:p.step===3?.084:1})
      pitch=p.pitch;yaw=p.yaw
      // The original ninth-morning checkpoint looked straight into the jib.
      if(p.step===5&&yaw===.369&&pitch===-.042)morningView()
      if(p.step===8)art.heaving.take(a,true)
      a.enteredLate=p.step>=10
      a.presenting=p.step===10&&!a.bite
      if(p.step===1)crouch=true
      let replay=[[],['pDust','pLook'],['pDust2','pRip','pGive','pFlour','pFlour2'],['pCloth','pPull'],
       ['pKeep','pWages','pWages2','pWages3','pWages4','pWages5','pWages6','pWatch'],['pWake','pFine'],['pRelief','pHail','pEasy'],
       ['pHold','pHelp'],['pHelp'],['pTrust','pWait','pFoot'],['pOver','pHungry','pKind','pDays','pEat'],['pShare','pName'],['pAnswer','pBruns']]
      if(p.step===3&&p.hand>0)replay[3]=[p.hand===1?'pStrain':'pFast']
      speech(...replay[p.step])
      label(p.step>=5?'The ninth morning':'At sea  ·  The eighth day')
    }
 }
 return a
}
function finishPilot(){
 const fromLanding=activity?.kind==='landing'
 if(activity?.kind==='pilot'||activity?.kind==='landing')endActivity(true)
 resetStreet();journey.begun=true
 const shop=places.workshop
 travelTo(shop.x,shop.z+1.084)
 if(fromLanding)converse('bound','pPromise')
 enter("workshop");saveWalk(true)
 label('Brunswick   ·   After work   ·   H for a hint')
}


// The two American whaleboats share construction, stance and oar locks.
function outfitWhaler(ship,whale,oak,men,stations=[-1.807,-.636,.665,1.881]){
 for(let [k,z]of stations.entries()){
    let s=k%2===0?1:-1
    let ht=1.229+.063*sin(k),aim=new T.Vector4(),feet=whale.deckAt(.5+z/8.08)+.011
    let bench=groupAt(ship,0,feet+ht*(k%2?.252:.233)-.028,z)
    const bw=whale.station(.5+z/8.08,.91)[0]*1.962
    bit(bench,cube,oak,0,0,0,bw,.067,.281)
    const g=groupAt(ship,-s*.042,feet,z+(k%2?.213:.159))
    const lockZ=z+(k%2?.556:.476)
    const [lockX,lockY]=whale.station(.5+lockZ/8.08,1)
    const lockHeight=feet+ht*.437
    let oar=groupAt(ship,s*(lockX-.069),lockHeight,lockZ)
    aim.pin=(oar.position.x-g.position.x)/ht
    bit(ship,cube,oak,oar.position.x,(lockY+lockHeight)/2-.039,lockZ,.129,lockHeight-lockY+.028,.218)
    oar.rotation.order='YXZ'
    bit(oar,carveOar(Math.abs(aim.pin)*ht+.364,2.831),oak,0,0,0,1,1,1).rotation.z=-HALF*s
    bladeStock(oar,s,oak)
    for(let d of [-1,1])bit(ship,rigSpar,oak,s*(lockX-.069),lockHeight+.016,lockZ+d*.077,.023,.19,.023)
    let pace=animateFigure(g,k%2?'boatman':'waterman',{h:ht,rower:true,oar:aim,tint:[0x526f7c,0x9d5c36,0xfaa753,0x777473][k]})
    men.push({g,oar,s,pace,z,ht,aim})
 }
}
function dipWhaler(ship,watchmen,cadence,rowing,t,full=true,speaking=false){
   for(let [i,m]of watchmen.entries()){
     m.g.visible=m.oar.visible=full||i>1
     let th=cadence+.14*i
     const stroke=sin(th)*.203*rowing
     m.oar.rotation.y=m.s*(stroke+(1-rowing)*.033)
     m.oar.rotation.z=m.s*((-.091*cos(th)-.197)*rowing-(1-rowing)*.152)
     const dy=Math.tan(m.oar.rotation.z)/cos(m.oar.rotation.y),dz=-Math.tan(m.oar.rotation.y)
     const p=m.oar.position,q=m.g.position
     m.aim.set((p.y-q.y+(q.x-p.x)*dy)/m.ht,(p.z-q.z+(q.x-p.x)*dz)/m.ht,dy,dz)
     m.pace(th,rowing,.13*sin(t),i===1&&speaking)
     if(ship.visible&&m.oar.visible&&rowing>.4&&time>(m.splash||0)&&cos(th)>.64){
       m.splash=time+1.37
       oarTip.set(3.277*m.s,0,0)
       wetBlade(m.oar,oarTip,1.371)
     }
   }
}
