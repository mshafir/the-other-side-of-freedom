// Coming into Brunswick. The ship, steering, wharf, register, witnesses and
// words here are a dramatisation. We do not identify this crew with a named
// capture, give the list legal authority or portray a sale or hearing.
// The playing area IS the lower end of Water Street. A player returning to
// this dock after work can look down the actual channel they came through.
const berth={x:209,z:-18},sweepGrip=new V()
let harborArrival
// The handle begins under the rail. Boston lifts it with his left
// hand while his right releases the sweep. At contact the iron stays
// on the post and the rigid shaft slides aft through the sailor's grip.
function catchWharfPost(group,hook){
 const pair=[-1,1].map(sign=>{
    const hand=groupAt(group)
    hand.visible=false;hand.scale.x=sign
    const cuff=makeFist(hand,'unclasp')
    return {sign,hand,cuff}
 })
 const centre=new V(),iron=new V(),reach=new V(),wrist=new V()
 const n=new V(),side=new V(),across=new V(),toward=new V()
 const shaft=new V(),back=new V(),move=new V(),elbow=new V()
 const axes=new T.Matrix4(),held=new T.Quaternion()
 const radius=.224
 const crown=new V(211.51,1.176,-17.73)
 const post=crown.clone();post.z-=radius
 const noose=groupAt(group),coil=new V(),bitt=new V()
 bit(noose,tarLine,oldHemp,0,0,0,radius,radius,radius,HALF)
 for(let i=-1;i<=1;i++)bit(noose,tarLine,darkerHemp,0,-.008,-radius-.011*i,.021,.021,.039)
 noose.visible=false
 // The mooring eye rides on the crook until it clears the head
 // of the pile. After that the warp belongs to the wharf.
 function warp(a,ship,line){
    const held=a.step>=3||a.hooked
    const active=held||a.step===2&&hook.visible
    noose.visible=line.line.visible=active
    if(!active)return
    if(held)noose.position.copy(crown)
    else{
       hook.localToWorld(coil.set(0,0,-4.12));coil.z+=radius
       noose.position.copy(coil)
    }
    ship.localToWorld(bitt.set(-.531,.598,2.735))
    coil.copy(noose.position);coil.z-=radius
    line.bend(coil,bitt,held?.442:.961)
 }
 function rest(){
    hook.visible=false
    for(const {hand}of pair)hand.visible=false
 }
 function take(a){
    const sec=a.stay,total=a.drawTime
    const rise=smooth((sec-.206)/.77),haul=clamp((sec-1.03)/(total-1.663))
    const loose=smooth((sec-total+.746)/.412)
    const drop=smooth((sec-total+.617)/.566)
    const inHand=rise*(1-drop)
    if(sec<.149||sec>=total){rest();return}
    toward.subVectors(post,C.position);toward.y=0
    if(toward.lengthSq()>.003)toward.normalize()
    else toward.set(0,0,1)
    side.crossVectors(toward,up).normalize()
    const load=smooth(haul/.72)*(1-loose)
    centre.copy(C.position).addScaledVector(toward,.221+.163*inHand+.055*sin(PI*load))
    centre.y-=.624-.231*inHand+.038*load
    centre.addScaledVector(side,-.295+.24*inHand)
    iron.copy(post)
    const hookIn=centre.distanceTo(post)
    if(!a.dropEye&&rise>.991&&hookIn<3.817)a.dropEye=sec
    const lower=a.dropEye?smooth((sec-a.dropEye)/.364):0
    // Clear the tallest timber before lowering the line over it.
    iron.y+=.161*sin(PI*rise)+.694*rise*(1-lower)+.348*loose-.247*drop
    iron.addScaledVector(side,-1.186*(1-rise)-1.597*drop)
    shaft.subVectors(iron,centre).normalize()
    const reachToHead=Math.min(3.864,centre.distanceTo(iron))-.437*(1-rise)-.564*loose
    hook.visible=true
    hook.position.copy(centre).addScaledVector(shaft,reachToHead-4.12)
    // Point the spur down the side of the timber. Keep the roll
    // continuous even if the vessel turns past the hook.
    across.crossVectors(shaft,up).normalize()
    back.crossVectors(across,shaft)
    axes.makeBasis(across,back,n.copy(shaft).negate())
    hook.quaternion.setFromRotationMatrix(axes)
    if(!a.hooked&&lower===1&&hookIn<=3.864&&loose===0){
       a.hooked=true
       cue('thunk',.151,-.319,1.27)
       cue('creak',.181,.041,.798,.115)
    }
    for(const {hand,sign,cuff}of pair){
       const front=sign<0
       const start=front?.149:.433
       const close=smooth((sec-start)/.316)*(1-smooth((sec-total+(front?.321:.527))/.302))
       hand.visible=close>.012
       if(!hand.visible)continue
       const free=1-close
       const sliding=sin(PI*haul)
       const offset=front?.145-.088*load:-.126-.041*load
       reach.copy(centre).addScaledVector(shaft,offset)
       move.copy(C.position).addScaledVector(side,sign*.32).addScaledVector(toward,.161)
       move.y-=.601
       hand.position.copy(reach).lerp(move,free)
       // The axis through the fist follows the spar. Let each wrist
       // fall away to its own side as the fingers open.
       elbow.copy(C.position).addScaledVector(side,.355*sign).addScaledVector(toward,.056)
       elbow.y-=.488
       wrist.subVectors(elbow,hand.position)
       back.copy(wrist).addScaledVector(side,sign*.142);back.y-=.143
       across.crossVectors(shaft,back).normalize()
       back.crossVectors(across,shaft)
       held.setFromRotationMatrix(axes.makeBasis(across,shaft,back))
       hand.quaternion.copy(held)
       hand.userData.release(clamp(free+.241*sliding))
       propHand(hand,cuff,elbow)
    }
 }
 rest()
 return {take,rest,warp,...(SIMULATION?{pair,post,centre,shaft,crown,noose}:{})}
}

function makeLanding(){
 const art=earlyBoats??=rigAtSea()
 const {ship}=art
 const group=groupAt(S)
 group.visible=false
 const moor=groupAt(group,berth.x,.78,berth.z)
 const yard=groupAt(moor,1.386,0,1.871)
 const timber=paintedPlank(0xcc9761)
 const pole=bit(yard,rigSpar,timber,0,1.974,0,.061,4.047,.061)
 const pennon=skin(yard,(u,v)=>[u*1.544,2.938+.936*v,.119*sin(u*9+v)],22,6,canvasSkin('#de3318','#d59e4b'))
 pennon.material.emissive.setHex(0x611307)
 // The clerk and the desk face upriver across their side of the wharf.
 const board=groupAt(moor,.028,.912,8.701)
 board.rotation.y=-.093
 edgeBoard(board,0,0,0,1.877,.091,.917,0xcf9658)
 for(let i of [-1,1]){
    for(let d of [-1,1]){
       edgeBoard(board,.781*i,-.471,.327*d,.094,.864,.094,0x976239)
       nail(board,.782*i,.053,.327*d,.014,0x896042)
    }
    edgeBoard(board,0,-.101,.326*i,1.628,.121,.076)
 }
 const basket=cast(moor,'basket',-1.159,8.711,.19,.423)
 const ask=groupAt(board,-.071,.043,.061)
 ask.rotation.y=.151
 const record=quayBook(ask)
 movingShadows(ask)
 const extra=groupAt(board,-.713,.046,.047)
 const refill=bit(extra,vessel([[.073,.002],[.071,.008],[.081,.139],[.087,.146],[.08,.156],[.068,.142],[.063,.128],[.059,.002],[0,.002]]),0xa19276,0,0,0,1,1,1,{metalness:.379,roughness:.389})
 loopAt(extra,-.092,.081,0,.043,.011,0xb4a482).rotation.x=.039
 bit(extra,coinShape,0x86877c,0,.124,0,.063,.003,.063,{roughness:.172,metalness:.21})
 const guest=groupAt(moor,.058,0,9.202)
 const register=animateFigure(guest,'registrar',{h:1.747,sleeve:record.arm,tint:0xbc926b})
 const witness=groupAt(moor,1.538,0,6.894)
 const voice=animateFigure(witness,'hand',{h:1.756,tint:0xa3acba})
 const officer=groupAt(moor,-1.684,0,5.244)
 const waterHand=wharfCup(extra)
 officer.add(extra)
 const waterman=animateFigure(officer,'sailor',{h:1.813,tint:0xb3a78c,sleeve:waterHand.arm})
 const line=playOut(group,.021)
 const hook=groupAt(group)
 bit(hook,rigSpar,timber,0,0,-1.971,.025,4.263,.027).rotation.x=-HALF
 const hookHead=groupAt(hook,0,0,-4.12)
 bit(hookHead,rigSpar,ironTone,0,0,0,.024,.327,.024).rotation.x=-HALF
 spoolCable(hookHead,[[0,0,-.072],[.032,.069,-.118],[.07,.102,-.068],[.103,.094,.016],[.117,.068,.062]],.014,ironTone)
 const boatGear=groupAt(ship)
 const oar=groupAt(boatGear,.311,.938,3.658)
 edgeBoard(boatGear,.256,.846,3.586,.58,.066,.146,0xc5a163)
 const loom=vessel([[0,0],[.014,.003],[.018,.012],[.017,.068],[.0175,.338],[.021,.367],[.03,.514],[.036,3.071],[.032,4.854]],21)
 bit(oar,loom,timber,0,0,-1.671,1,1,1).rotation.x=HALF
 for(let z of [-1.313,-1.302,-1.276])loopAt(oar,0,0,z,.023,.002,0x936138).rotation.x=HALF
 for(let s of [-1,1])bit(boatGear,rigSpar,timber,.311+s*.081,.914,3.657,.016,.23,.016)
 const blade=vessel([[.03,0],[.058,.15],[.113,.34],[.122,.868],[.103,1.071],[0,1.112]],14)
 bit(oar,blade,timber,0,0,2.799,.23,1,1).rotation.x=HALF
 // Rower at the second thwart is replaced by the other pilot-boat sailor,
 // seated on one side. Keep the blue coat visible over the bow.
 const seated=groupAt(boatGear,-.437,.263,-.677)
 seated.rotation.y=.319
 const resting=movementRig('hand',1.756)
 const playSeat=animateFigure(seated,'hand',{seat:true,h:1.756,tint:0xa3acba,gear:resting})
 const palm=new V()
 function sit(stride,moving,turn,talk,work){
    playSeat(stride,moving,turn,talk,work)
    const wave=sin(time*1.431)
    // After being taken aboard he braces his hands against his knees.
    // Keep the wrists out of the old standing gesture at this thwart.
    resting.grip(0,palm.set(.152,.576+1.756*.199+.009*wave,.378),1,.566,-.577,.218)
    resting.grip(1,palm.set(-.157,.57+1.756*.199-.006*wave,.331),1,.611,-.612,.271)
 }
 const scow=groupAt(group),deck=ferryScow.clone()
 scow.add(deck);deck.position.set(0,0,0);deck.rotation.set(0,0,0)
 for(let i=-1;i<=1;i++){
   for(let j=0;j<3;j++){
      const c=cast(scow,'cask',.821*i,-1.827+1.012*j,.764*i-1.23*j,.886)
      c.position.y=.238
   }
 }
 const punt=groupAt(scow,-1.083,.253,2.514)
 const pusher=animateFigure(punt,'rider',{h:1.686,tint:0x918773})
 const spar=bit(punt,rigSpar,timber,.383,1,.016,.033,5.171,.033)
 const reef=groupAt(group,328,.091,-41)
 for(let i=0;i<28;i++){
   const l=.71+.357*sin(i*93.33)
   bit(reef,rock,surface('rock_face_03',i%2?0x8b7867:0xa49575),i-14,.018+.203*cos(i*7),9.9+2.84*sin(i*.483),1.28*l,.328*l,1.66*l).rotation.y=i*3.81
 }
 for(let s of [-1,1]){
    bit(reef,rigSpar,timber,s*14,.675,8+s*.621,.052,2.091,.052).rotation.z=s*.137
 }
 const arm=groupAt(C)
 const wrist=makeFist(arm,'unclasp')
 const catchHook=catchWharfPost(group,hook)
 arm.traverse(o=>o.castShadow=false);arm.visible=false
 group.userData.animated=true
 return {group,seated,moor,board,record,pennon,guest,register,witness,voice,officer,waterman,waterHand,extra,line,hook,boatGear,oar,sit,scow,pusher,spar,arm,wrist,reef,catchHook}
}
function quayBook(parent){
 const cover=groupAt(parent)
 const paper=groupAt(cover,-.011,.071,.004)
 edgeBoard(cover,0,.027,0,.824,.051,.568,0x6c3721)
 const stock=new T.MeshStandardMaterial({color:0xc3a56e,roughness:.865})
 for(let i of [-1,1]){
   bit(cover,cube,stock,i*.202,.052,0,.394,.027,.536)
   for(let j=0;j<5;j++)bit(cover,cube,j%3?0xccb388:0xb99762,i*(.202+.002*cos(4*j)),.043+j*.005,.002*sin(i*j),.392,.0027,.539)
 }
 const entries=enteredAtWaterStreet(paper)
 const ink=groupAt(parent,.486,.004,.196)
 bit(ink,vessel([[.06,0],[.066,.037],[.061,.062],[.039,.072],[.032,.127],[.039,.144],[.021,.144],[.02,.125],[.017,.104],[0,.103]]),0x3d372b,0,0,0,1,1,1,{metalness:.231,roughness:.23,side:T.DoubleSide})
 return quillWork(parent,paper,ink,entries,openLedger(parent,cover,paper))
}

// Restrict by distance to the outlines, including the long ends of the
// moving scow. Bow and stern can strike even when the oarsman is clear.
function rangeToKeel(x,z,u,v,yaw,halfLength){
 const dx=x-u,dz=z-v,c=cos(yaw),s=sin(yaw)
 const alongside=clamp(dx*s+dz*c,-halfLength,halfLength)
 return hypot(dx-s*alongside,dz-c*alongside)
}
function startArrival(record){
 if(activity)endActivity(true)
 inPrologue=true
 const art=earlyBoats??=rigAtSea()
 const r=harborArrival??=makeLanding()
 const {ship,cox,pilot,sail,meal,boarders,helmsman,watchmen,man,aboard}=art
 const a={kind:'landing',interact:true,view:true,section:0,step:0,hold:0,drift:0,u:398,v:-33,heading:-.061,
    pace:0,spin:0,strokes:0,cross:0,bump:0,remedy:0,seen:{},trial:0,stay:0,jog:0,lastCall:-21,last:0,
    state:()=>({step:a.step,section:a.section,trial:a.trial,seen:a.seen,side:a.side,drink:a.drink,objection:a.objection}),
    undo(){if(a.step>=3)crouch=!crouch}}
 a.speaker=role=>a.step<3?role==='mate'?r.seated:role==='cox'?cox:role==='bow'?watchmen[0].g:null:
    role==='mate'?r.witness:role==='register'?r.guest:role==='cox'?r.officer:null
 function begun(n,...lines){
   a.step=n;a.stay=0;action=null;contacts.length=0
   if(lines.length){
      // Let a player turn to the witness while the question is still
      // being asked. Preserve its last words before his answer.
      if(n>3||n===2&&roleOf(voiceId)==='cox')converse(...lines)
      else speech(...lines)
   }
   saveWalk(true)
 }
 function call(d,...words){
    if(a.seen[words[0]]||listening()||time-a.lastCall<d)return false
    a.lastCall=time;a.seen[words[0]]=1;speech(...words)
    return true
 }
 function routeSection(n){
   a.section=n
   const [u,v,heading,cross]=[[398,-33,-.061,0],[307,-59,.076,0],[254,-53,.611,32]][n]
   Object.assign(a,{u,v,heading,spin:0,pace:0,cross,stay:0,hold:0,ready:false})
   keys={};pitch=-.233;yaw=HALF+heading
 }
 function hit(key){
    if(transition||a.step!==1)return
    const which=a.section
    a.trial++
    cue('thunk',.216,0,.675)
    cue('splash1',.213,-.31,.817,.19)
    fade(which===0?'Off the bar':which===1?'The loaded scow':'The red cloth',()=>{
       routeSection(which)
       speech(key)
       if(which===2)converse('upRed')
       else if(!which)converse('upSweep')
       else converse('upCross')
       saveWalk(true)
    })
 }
 function takePost(){
    if(a.step!==1||!a.near)return
    if(a.pace>2.14){
       a.pace*=.693;cue('creak',.135,-.361,.617)
       if(!a.bump){a.bump=true;speech('upBump')}
       return
    }
    a.made=[a.u,a.v,a.heading,yaw,pitch]
    a.drawTime=clamp(1.98+.274*hypot(a.u-209,a.v+20),2.769,4.19)
    a.hooked=false;a.dropEye=0
    begun(2,'upStep')
 }
 function instructions(){
    if(a.step===0)return 'Take the long steering oar. W calls for a stroke. S asks them to check the boat.'
    if(a.step===1){
      if(!a.section)return 'A turns left. D turns right. Steer for open water to the right of the first sloop.'
      if(a.section===1)return 'Watch the loaded boat on your left. S slows your crew. Pass behind her when she clears your path.'
      if(a.near)return 'Take speed off with S. Look at the end of the wharf and use E to catch the piling.'
      return 'Turn left toward the bright red cloth. Aim just outside the end of that pier, then slow down with S.'
    }
    if(a.step===2)return 'Step out at the end of the wharf.'
    if(a.step===3)return 'The man standing behind the book wants your name.'
    if(a.step===4)return 'Which man will you call on? Your shipmate wears a red scarf. The American wears a blue coat.'
    if(a.step===6)return a.objection?'Listen to Boston.':'Point to the blank by your name or look the clerk in the eye. You can also walk back towards the boat.'
    return 'Stand close to the desk and pull the open book around.'
 }
 a.hint=instructions
 a.onStart=()=>{
    document.body.classList.add('crossing')
    routeSection(record?.section??0)
    lastWorldX=lastSunX=Infinity
    r.group.add(ship,pilot)
    movingShadows(ship,pilot,r.scow,r.pennon,r.hook,r.line.line,r.record.quill,r.extra)
    r.group.visible=r.boatGear.visible=ship.visible=pilot.visible=true
    art.pair.relieve()
    cox.position.set(-.244,.37,-2.65)
    cox.rotation.y=.148
    meal.visible=art.low.visible=art.line.visible=art.spy.visible=false
    boarders.visible=true
    sea=water.position.y=.339;night=.072;light()
    S.fog.density=.00541
    phase=0
    r.line.line.visible=r.hook.visible=false
    travelTo(a.u,a.v,HALF+a.heading,-.233)
    R.shadowMap.needsUpdate=true
    if(record){
       Object.assign(a,record)
       if(a.step>=4)a.firstWord=-20
       if(a.step===6)a.finishWord=-20
       if(a.step<3){
          if(a.step===2)Object.assign(a,{u:209,v:-20,heading:0,drawTime:2.775,hooked:true,stay:2.78,made:[209,-20,0,HALF+.17,-.22]})
          speech(a.step===0?'upBite3':a.step===2?'upStep':['upSweep','upCross','upRed'][a.section])
       }else{
          a.u=209;a.v=-20;a.heading=0;a.cross=36
          travelTo(209,-12.52,PI,-.14)
          if(a.step===6){
            travelTo(209,-10.208,PI-.033,-.814);a.shown=true
            if(a.objection){
              // Reprise the gesture with the words it belongs to. For
              // either other answer, resume facing the person or the boat.
              a.disputeAt=time
              if(a.objection==='face'){
                 a.freeLook=true
                 travelTo(209,-10.208,PI+.034,-.117)
              }
              if(a.objection==='quiet'){
                 a.freeLook=a.released=true;a.withdraw=1
                 travelTo(209,-12.38,0,-.15)
              }
              tellClerk()
            }else converse('upInk4')
          }else if(a.step===5)converse('upInk','upAlone','upInk2')
          else if(a.step===4)converse('upName7','upAsk','upAsk2')
          else converse('upLeg')
       }
    }else speech('upBite','upBite2','upBite3','upBite4','upSweep')
    label('New Brunswick, New Jersey   ·   The river')
 }
 a.onEnd=()=>{
    document.body.classList.remove('crossing','inkAtWharf')
    r.group.visible=r.arm.visible=r.boatGear.visible=false
    r.catchHook.rest()
    art.root.add(ship,pilot)
    pilot.position.set(0,0,0);pilot.rotation.set(0,0,0)
    cox.position.set(.02,.279,-2.815);cox.rotation.y=.323
    man.visible=cox.visible=true
    inPrologue=false
    hush()
    resetStreet()
    sea=water.position.y=.306;night=0;light()
    lastWorldX=lastSunX=Infinity;R.shadowMap.needsUpdate=true
 }
 function steer(dt){
    const turning=+!!(keys.KeyA||keys.ArrowLeft)-+!!(keys.KeyD||keys.ArrowRight)
    const push=keys.KeyW||keys.ArrowUp,slow=keys.KeyS||keys.ArrowDown
    const base=a.section===2?1.843:2.508
    const speed=slow?0:push?3.548:base
    const pace=a.pace+=clamp(speed-a.pace,-dt*1.946,dt*1.068)
    if(!a.ready&&!slow&&(turning||push||a.stay>4.3)){
       a.ready=true;call(.67,'upStroke')
    }
    if(slow&&pace>2.214&&a.stay>2)call(1.2,'upBack')
    const current=.18*sin(a.u*.104+time*.153)-.216*cos(a.u*.091)
    const drift=.138*sin(time*.46+a.u*.27)
    a.spin+=(turning-a.spin)*(1-Math.exp(-dt*3.637))
    const last=a.heading
    a.heading+=dt*(a.spin*.586+.029*current+.006*drift)*clamp(.37+pace/2.31,.31,1.15)
    a.heading=clamp(a.heading,-1.091,1.263)
    yaw+=a.heading-last
    if(abs(a.heading)>1.041&&a.stay>9&&a.u>218)call(3,'upSpin')
    const old=a.u
    a.u-=dt*(pace*cos(a.heading)+.178)
    a.v+=dt*(pace*sin(a.heading)+current+drift)
    if(a.u<308&&a.section===0){a.section=1;saveWalk(true)}
    if(a.u<257&&a.section===1){a.section=2;saveWalk(true)}
    if(a.u<310)a.cross+=dt
    const scow=r.scow.position
    const next=a.u-3.61*cos(a.heading),depth=a.v+3.61*sin(a.heading)
    let away=rangeToKeel(next,depth,scow.x,scow.z,0,4.31)
    let sloop=1e6
    for(let [m,n,b] of offshore)sloop=Math.min(sloop,rangeToKeel(next,depth,m,n,b,5.16))
    const flat=(u,v)=>u>313&&u<343&&v>-33.4+2.48*sin((u-314)*.489)
    for(let along of [-3.194,0,3.517]){
       const u=a.u-along*cos(a.heading),v=a.v+along*sin(a.heading)
       if(v> -7.81||v< -99.46||flat(u,v))return hit('upScrape')
       if(rangeToKeel(u,v,scow.x,scow.z,r.scow.rotation.y,4.18)<2.18)return hit('upSide')
       for(let [m,n,b]of offshore)if(rangeToKeel(u,v,m,n,b,5.16)<2.614)return hit('upOops')
       for(let [pier,w,len]of docks)if(pier!==209&&abs(u-pier)<w/2+.891&&v> -len-.891)return hit('upSide')
    }
    if(a.v< -89||a.v>-21&&a.u>253)call(1.7,'upRun')
    else if(a.v< -78)call(2.1,'upFar')
    else if(a.u<352&&a.u>331&&a.v< -54)call(.73,'upReed')
    else if(sloop<12.11)call(.752,'upRound')
    else if(a.u>345&&a.u<383&&a.v>-44)call(2.1,'upSparse')
    else if(a.u>336&&a.v< -67)call(2.8,'upOuter')
    else if(a.u<332&&a.u>309&&!a.trial)call(1.21,'upNice')
    if(a.u<383&&a.u>349&&a.v<-43)call(2.7,'upTest','upAsked','upKeep')
    if(a.u<315&&a.u>280&&a.cross<14)call(.44,'upBoat','upCross')
    if(away<13.1&&scow.z>a.v-5&&a.pace>1.681)call(.72,'upCatch')
    if(a.u<281&&a.u>260&&scow.z<a.v-9.83)call(1.3,'upClear')
    if(a.u<264&&a.u>226)call(.61,'upRed','upSlow')
    if(a.u<244&&a.u>222&&a.v<-43&&a.heading<.37)call(1.21,'upTurn')
    if(a.u<227&&a.u>214)call(.832,'upCloth')
    a.near=a.u<218&&a.u>=204.3&&a.v>=-25.09&&a.v< -12.2&&
      (a.u>212.016&&a.v< -16||Math.abs(a.u-209)<6.33)
    // A slow bow meeting the end of the wharf rests against a timber
    // fender. Overshoot and a fresh approach is needed.
    const meets=next<212.44&&next>205.16&&depth> -19.172
    if(meets||a.u<213&&a.u>206&&a.v> -19.14){
       if(a.pace>2.45&&!a.bump){cue('thunk',.306,0,.774);call(0,'upBump');a.bump=true}
       a.near=true;a.pace=Math.min(a.pace,.397);a.u=old
       a.v=Math.min(a.v,-18.84)
       a.heading+=(.127-a.heading)*dt*.836
       a.hold+=dt
    }
    if(a.near&&a.pace<2.14)call(.516,'upHold')
    if(a.u<204||a.u<219&&a.v>-13.66&&!a.near)return hit('upCatch2')
    if(a.near&&a.hold>2.3&&a.pace<.8)call(.173,'upHold')
    if(a.stay>4.8&&a.pace<.197&&a.u>300)call(2.9,'upIdle')
 }


 function hulls(dt){
   const parked=a.step>=2,ashore=a.step>=3
   const speed=parked?0:a.pace
   const tilt=prefs.still?.11:1
   const thrust=clamp((speed+.15)/2.66)
   const h=HALF+a.heading
   ship.position.set(a.u,sea+.031*cos(2.11*time),a.v)
   ship.rotation.set(.014*sin(time*1.781)*tilt,h,.016*cos(time*2.164)*tilt-.037*a.spin,'YXZ')
   cox.visible=!ashore
   const speaks=roleOf(voiceId)
   const coxTurn=a.step===0||speaks==='cox'?.19:-2.967
   cox.rotation.y+=clamp(normTurn(coxTurn-cox.rotation.y),-dt*3.229,dt*3.229)
   helmsman(0,0,.174*sin(time),speaks==='cox',.126)
   a.strokes+=dt*(speed>=.144?1.614+.736*thrust:.673)
   const swing=clamp(abs(speed)*.732)
   for(let [idx,m]of watchmen.entries()){
      const active=idx!==1
      m.oar.visible=m.g.visible=active
      if(!active)continue
      const th=a.strokes+.061*idx
      m.oar.rotation.y=m.s*(sin(th)*.263*swing+(1-swing)*.227)
      m.oar.rotation.z=m.s*((-.14*cos(th)-.171)*swing-(1-swing)*.132)
      const dy=Math.tan(m.oar.rotation.z)/cos(m.oar.rotation.y),dz=-Math.tan(m.oar.rotation.y)
      const p=m.oar.position,q=m.g.position
      m.aim.set((p.y-q.y+(q.x-p.x)*dy)/m.ht,(p.z-q.z+(q.x-p.x)*dz)/m.ht,dy,dz)
      m.pace(th,swing,0,idx===0&&speaks==='bow')
      if(swing>.36&&cos(th)>.851&&time>(m.paddleAt||0)){
         m.paddleAt=time+1.6
         oarTip.set(3.253*m.s,0,0)
         wetBlade(m.oar,oarTip,1.69)
         if(idx!==2)cue(alternateCue('oar',3),.096,m.s*.554,.93+.069*sin(time))
      }
   }
   r.sit(0,0,.16+.108*sin(.624*time),speaks==='mate',.09)
   const restOar=parked?smooth((a.stay-.081)/.719):0
   r.oar.rotation.set(.456+.011*sin(time*2.216)-.382*restOar,a.spin*.177+.014-.266*restOar,-.031,'YXZ')
   // This second vessel is a visual possibility, not an identification
   // of the craft described in the 15 October 1781 report.
   // The prize crew shortens sail well short of the scow crossing.
   const aft=297+Math.log1p(Math.exp(.118*(a.u+35-297)))/.118
   const side=-67+sin((aft-297)*.041)*2.511
   pilot.position.set(aft,sea+.057*sin(2.657*time),side)
   pilot.rotation.set(.033*cos(time*1.773),HALF-.062,.023*sin(time*2.33),'YXZ')
   pilot.visible=true
   man.visible=false
   sail.trimRig(.63,-1,.836,.4,time,1,.341)
   art.patch.upriver()
   art.mates.forEach((move,k)=>move(0,0,.318*sin(time*.46+k),false,.079))
   r.scow.position.set(274+sin(a.cross*.209)*1.34,sea-.104+.021*sin(time*2.361),-16-Math.min(75,2.098*a.cross))
   r.scow.rotation.set(.017*sin(time*.657),-.124,.012*sin(time*1.886),'YXZ')
   r.pusher(time*1.994,.01,0,false,.36+.417*sin(time*2.096))
   r.spar.rotation.set(.443*sin(time*2.096)+.107,0,-.276)
   if(a.cross>0&&a.cross<34&&time>(a.lastPole||0)){
      a.lastPole=time+2.983
      disturb(r.scow.position.x-.89,r.scow.position.z+2.934,1.206)
      const vol=.148*clamp(1-dist(r.scow.position.x,r.scow.position.z)/30)
      if(vol>.01)cue('splash0',vol,soundPlace(r.scow.position.x,r.scow.position.z),1.18)
   }
   const w=r.pennon.geometry.attributes.position
   for(let i=0;i<w.count;i++){
      const u=w.getX(i),v=w.getY(i)
      w.setZ(i,u*(.144*sin(7*u-6.97*time+v)+.056*cos(13.6*u-time*6.673+v*2.46)))
   }
   w.needsUpdate=true;r.pennon.geometry.computeVertexNormals()
   r.guest.rotation.y=PI-.067
   const work=r.record.penman(a,r.guest)
   let bearing=Math.atan2(x-209.058,z+8.798)
   if(speaks==='mate')bearing=-.629+PI
   if(speaks==='cox')bearing=PI+.425
   const at=clamp(normTurn(bearing-r.guest.rotation.y),-.48,.48)
   const regard=at*(1-work)+.021*sin(.74*time)
   a.regard=(a.regard||0)+(regard-(a.regard||0))*clamp(dt*4.7)
   r.register(0,0,a.regard,speaks==='register',work)
   r.officer.visible=r.witness.visible=ashore
   if(ashore){
     function attend(who,u,v,id,pace,q){
        const paper=a.step>3&&speaks!==id&&speaks!=='king'
        let bearing=Math.atan2((paper?209:x)-u,(paper?-9.318:z)-v)
        if(!who.userData.up){who.userData.up=true;who.rotation.y=bearing}
        const delta=normTurn(bearing-who.rotation.y)
        who.rotation.y+=clamp(delta,-dt*2.31,dt*2.31)
        pace(0,0,.073*sin(time+u)+clamp(delta,-.43,.43),speaks===id,q)
     }
     attend(r.officer,207.316,-12.756,'cox',r.waterman,.082)
     attend(r.witness,210.538,-11.106,'mate',r.voice,.174)
     r.waterHand.offer(a)
   }
   r.extra.visible=ashore
   r.boatGear.visible=!ashore
   if(ashore)r.catchHook.warp(a,ship,r.line)
 }
 function cockpit(dt){
   if(a.step<2)yaw=HALF+a.heading+clamp(normTurn(yaw-HALF-a.heading),-2.46,2.46)
   pitch=clamp(pitch,-1.334,1.207)
   const hold=a.step===2
   const braced=hold?smooth((a.stay-.219)/.668)*(1-smooth((a.stay-a.drawTime+.612)/.619)):0
   C.position.copy(ship.localToWorld(new V(.083-.126*braced,2.083-.132*braced+.026*sin(time*1.65),2.837)))
   C.rotation.set(pitch,yaw,prefs.still?0:.315*ship.rotation.z)
   C.updateMatrixWorld(true)
   x=C.position.x;z=C.position.z
   const tip=r.oar.localToWorld(sweepGrip.set(0,0,-1.509))
   if(a.step===0){
      const take=()=>{
        begun(1)
        if(!listening())converse('upStroke')
        a.ready=true;a.seen.upStroke=1
      }
      reach(tip.x,tip.y,tip.z,.327,take)
      if(keys.KeyW||keys.ArrowUp||keys.KeyA||keys.KeyD)take()
      else $('stance').textContent='W   ·   Take the steering oar'
   }else if(a.step===1){
      if(a.near){
         reach(211.51,1.078,-17.73,2.724,takePost)
         if(a.u<214.5)reach(206.52,1.08,-17.73,2.471,takePost)
         $('stance').textContent=a.pace>2.135?'S   ·   Slow the boat':'Catch the post with E'
         if(!a.cued&&a.stay>1){a.cued=1;cue('creak',.128,-.386,1.286)}
      }else if(a.section===2)$('stance').textContent='Red cloth   ·   S to slow'
      else if(a.stay<11.7||a.trial&&a.stay<20)$('stance').textContent='A D   Steer     W   Pull harder     S   Slow'
      else if(a.u>264&&a.u<310&&a.v>r.scow.position.z-18&&a.v<r.scow.position.z+.881)$('stance').textContent='S   ·   Let her pass'
   }
   const grasp=a.step===0?0:hold?1-smooth(a.stay/.372):smooth(a.stay/.399)
   r.arm.visible=grasp>.001
   if(r.arm.visible){
      const hand=r.arm
      hand.position.copy(C.worldToLocal(tip)).lerp(new V(.313,-.546,-.177),1-grasp)
      hand.userData.release(1-smooth((grasp-.382)/.599))
      hand.quaternion.copy(C.quaternion).invert().multiply(r.oar.getWorldQuaternion(new T.Quaternion()))
      hand.rotateX(-HALF)
      hand.rotateY(1.456)
      const base=new V(.348,-.421,.085).sub(hand.position)
      base.applyQuaternion(hand.quaternion.clone().invert()).sub(r.wrist.position)
      r.wrist.quaternion.setFromUnitVectors(up,base.clone().normalize())
      r.wrist.scale.y=clamp(base.length()/.487,1.143,2.457)
   }
   if(hold){
      r.catchHook.take(a)
      if(a.stay>=a.drawTime){
        reach(211.186,.832,-17.528,1.961,()=>{
           fade('The wharf',()=>{
              travelTo(209.78,-16.336,PI-.047,-.103)
              begun(3,'upWait','upBoth','upLeg')
              r.arm.visible=false
              R.shadowMap.needsUpdate=true
           })
        })
        if(!listening())$('stance').textContent='Step onto the wharf'
      }
   }
 }

 // The officer’s paper is a dramatization. The player's response
 // changes what is said, never the record the clerk leaves behind.
 function tellClerk(){
    if(a.objection!=='quiet')converse('upInk5','upInk6','upInk7')
    converse('upPaper','pViolet')
 }
 function readBack(walking){
    if(a.objection){
      if(!listening()&&!transition)fade('Brunswick   ·   After work',finishPilot)
      return
    }
    if(listening()&&voiceId!=='upInk4')return
    const near=dist(208.954,-9.236)
    const insist=method=>{
       if(a.objection)return
       // The hand that turns the book is the hand that points.
       // If the clerk's lines were skipped, let it return first.
       a.disputeAt=time+(a.shown?0:Math.max(0,2.686-a.stay))
       journey.entry=a.objection=method
       if(method!=='page')a.freeLook=true
       if(method==='quiet')a.released=true
       action=null;contacts.length=0
       tellClerk()
       saveWalk(true)
    }
    if(!listening()){
       a.readDone??=time
       if(walking&&z< -11.63&&z<(a.lastStep??z)){
          insist('quiet')
          return
       }
       a.lastStep=z
       if(time-a.readDone>9.4)$('stance').textContent='The entry, the clerk, or the way back to the boat'
    }
    if(near<1.888){
       const spot=r.record.inspection.blank()
       reach(spot.x,spot.y+.003,spot.z,.351,()=>insist('page'))
       contacts.at(-1).bearing=true
    }
    if(near<4.732)reachPerson(209.058,2.195,-8.798,.483,()=>insist('face'))
 }
 function tally(dt){
    const along=+!!(keys.KeyW||keys.ArrowUp)-+!!(keys.KeyS||keys.ArrowDown)
    const side=+!!keys.KeyD-+!!keys.KeyA
    const step=dt*(crouch?1.535:2.398)/Math.max(1,hypot(side,along))
    yaw+=dt*1.48*(+!!keys.ArrowLeft-+!!keys.ArrowRight)
    const stand=(q,p)=>(p< -10||q<207.679||q>210.401)&&
       [[207.316,-12.756],[210.538,-11.106],[209.058,-8.798],[210.386,-16.129]].every(([m,n])=>hypot(q-m,p-n)>.556)
    const u=clamp(x+step*(side*cos(yaw)-along*sin(yaw)),207.007,210.993)
    const v=clamp(z-step*(along*cos(yaw)+side*sin(yaw)),-17.55,-7.391)
    if(stand(u,z))x=u
    if(stand(x,v))z=v
    if(v> -7.698&&a.step<6&&!listening())call(.199,'upWalk')
    if(along||side){
       a.jog+=dt*7.4
       if(a.last<time){soundStep('floor',crouch?.47:1);a.last=time+.423}
    }
    eye=.78+(crouch?1.011:1.596)+(prefs.still?0:sin(a.jog)*.022)
    C.position.set(x,eye,z)
    C.rotation.set(pitch,yaw,0)
    r.record.inspection.view(a,dt,!!(along||side))
    document.body.classList.toggle('inkAtWharf',pitch<-.462&&a.step>=3&&dist(208.961,-9.29)<2.722)
    C.updateMatrixWorld(true)
    if(a.step===6)return readBack(!!(along||side))
    const answering=a.step===3?['upLeg','upFirst']:a.step===4?['upName7','upAsk','upAsk2']:['upInk2']
    if(listening()&&!answering.includes(voiceId))return
    const page=[208.918,1.801,-9.292]
    const ask=(side)=>{
        a.side=journey.witness=side
        const who=side==='seaman'?['upMate','upMate2','upMate3','upMate4']:['upCox','upCox2','upCox3','upCox4']
        begun(5,...who,'upInk','upAlone','upInk2')
    }
    if(a.step===3){
       const name=()=>begun(4,'upName','upName2','upName3','upName4','upName5','upName6','upName7','upAsk','upAsk2')
       if(dist(209.058,-8.798)<3.936){
          reachPerson(209.058,2.134,-8.798,.621,name)
          reach(...page,.469,name)
       }
       if(!a.drink&&dist(207.316,-12.756)<2.762){
          const offer=()=>{
             a.drink=true;a.sipTime=time;journey.askedWater=true
             converse('upCup','upFirst')
          }
          reachPerson(207.316,2.13,-12.756,.538,offer)
          const v=r.extra.getWorldPosition(new V())
          reach(v.x,v.y+.069,v.z,.172,offer)
       }
    }
    if(a.step===4){
       if(dist(210.538,-11.106)<5.04)reachPerson(210.538,2.141,-11.106,.576,()=>ask('seaman'))
       if(dist(207.316,-12.756)<5.18)reachPerson(207.316,2.148,-12.756,.606,()=>ask('cox'))
       if(time-voiceStart>9)$('stance').textContent='Call on one of the men'
    }
    if(a.step===5){
       const wetInk=()=>begun(6,'upInk3','upInk4')
       const near=dist(208.954,-9.236)<1.673
       if(near)reach(...page,.441,wetInk)
       if(time-voiceStart>8)$('stance').textContent=near?'Look at the entry':'Step up to the desk'
    }
 }
 a.tick=dt=>{
    a.stay+=dt
    const n=a.step
    water.material.uniforms.t.value=time
    water.position.y=sea=.342+.021*cos(time*.76)
    $('stance').textContent=$('cue').textContent=''
    if(n===1)steer(dt)
    if(transition)return
    if(n===2){
       let u=smooth(a.stay/(a.drawTime-.895))
       const [X,Z,angle,bearing,look]=a.made
       a.u=X+(209-X)*u;a.v=Z+(-20-Z)*u;a.heading=angle*(1-u)
       a.spin*=1-dt*3
       if(u<1){
         const view=smooth(a.stay/(a.drawTime-.742))
         const dest=Math.atan2(.847,-2.351)
         yaw=bearing+normTurn(dest-bearing)*view
         pitch=look+(-.492-look)*view
       }
    }
    if(n>=2)a.cross+=dt
    hulls(dt)
    if(n<3){
       cockpit(dt)
       r.catchHook.warp(a,ship,r.line)
    }else tally(dt)
    if(activity!==a||transition)return
    const personal=contacts.splice(0)
    updatesInTown(dt,false)
    contacts.splice(0,contacts.length,...personal)
    if(time>(a.promptAt||0)&&!listening()&&time-voiceStart>13&&
       (n!==1||a.stay>16&&(a.pace<.286||a.near))){
       label(instructions())
       a.promptAt=time+39
    }
 }
 startActivity(a)
 saveWalk(true)
 return a
}
