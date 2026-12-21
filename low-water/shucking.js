// A second sound at the market besides calling out a price. Listen
// closely and it's the flat shell coming off, then the two valves hitting
// a basket. Unless Boston stops for a taste these two keep up their work.
function shellStall(){
 const seed0=seed
 seed=32711
 const set=oysterCart(101.091,61.07)
 const {cart,u,v,foot,bed,flap,stock,flesh,tool,lunch}=set
 const hands=movementRig('judith',1.623,true)
 hands.ends={value:[new V(),new V()]}
 const nan=actorAt('nan','oyster','judith',u-.679,v-.036,HALF,1.623,'shells',
    {gear:hands,tint:0xcb8657})
 const luke=actorAt('luke','lime','farmer',u-.388,v-3.79,0,1.765,'shells',
    {gear:movementRig('farmer',1.765),tint:0x756e63})
 const shellHand=groupAt(flesh.g,.011,-.019,.069)
 shellHand.userData.fine={value:.15}
 shellHand.rotation.set(-.15,-.2,.17,'YXZ')
 shellHand.scale.set(-.651,.651,.651)
 shellHand.userData.skinTone=new T.Color(1.57,1.41,1.217)
 makeFist(shellHand,'pinch').visible=false
 shellHand.userData.thumbnail.position.set(-.0032,.06033-.0187*.15,-.0481-.013*.15)
 const bladeHand=groupAt(tool,-.006,0,0)
 bladeHand.scale.setScalar(.812)
 bladeHand.rotation.set(.811,3.23,1.51,'YXZ')
 bladeHand.userData.skinTone=shellHand.userData.skinTone
 makeFist(bladeHand).visible=false
 const joint=new T.MeshStandardMaterial({color:0x693826,roughness:.706})
 for(let h of [bladeHand,shellHand]){
   const seam=bit(h,knobShape,joint,.049,-.012,.092,.0296,.0293,.0344)
   seam.rotation.set(.136,.338,.026)
   seam.castShadow=false
 }
 if(SIMULATION)hands.checkEnds=[shellHand,bladeHand].map(hand=>({hand,point:new V(.049,-.011,.093)}))
 const atCuff=new V(),atPalm=new V(),axis=new V()
 const shellFall=new V(),shellLanding=new V(),oldHinge=new T.Quaternion(),tempTurn=new T.Quaternion()
 let priorLid=-1
 function heldBy(i,hand){
    const where=p=>nan.group.worldToLocal(hand.localToWorld(p))
    where(atCuff.set(.049,-.011,.093))
    where(atPalm.set(0,0,0))
    const wrist=hands.ends.value[i].set(atCuff.z,atCuff.y,-atCuff.x).multiplyScalar(1/nan.h)
    axis.subVectors(atPalm,atCuff).normalize()
    axis.set(axis.z,axis.y,-axis.x)
    hands.intoChest(wrist,axis)
    const span=hands.hands[i].palm
    atPalm.copy(wrist).addScaledVector(axis,span)
    hands.hands[i].pose(atPalm,axis,.012,null,true)
    hands.power.value.setComponent(i,1)
 }
 const creel=groupAt(S)
 creel.visible=false
 const round=rushBasket(creel)
 round.scale.set(.889,.47,.541)
 const liner=bit(creel,coinShape,0x564032,0,.061,0,.274,.062,.243)
 const pieces=[]
 for(let i=0;i<28;i++){
    const a=2.397*i,d=.039*Math.sqrt(i)
    pieces.push([d*sin(a),.135+.053*sin(i*34),d*cos(a),i*3.1415/7,.34*cos(i*5),.541*cos(i*4),.841+.231*sin(i*27)])
 }
 stock.load(creel,pieces,true)
 const sheen=bit(cart,coinShape,0xf5e0ce,.441,.887,.476,.067,.003,.035,{roughness:.08,transparent:true,opacity:.128})
 const near=groupAt(S)
 const hand=groupAt(near)
 hand.userData.tuck={value:0}
 const cuff=makeFist(hand,'pinch')
 const tossed=stock.clam(near)
 const {g:shell,soft,top,fluid}=tossed
 top.visible=false
 shell.scale.setScalar(1.226)
 near.visible=false
 const missed=Array.from({length:9},(_,i)=>{
    const sub=stock.clam(S,i%3)
    sub.g.visible=sub.soft.visible=sub.fluid.visible=sub.top.visible=false
    return sub.g
 })
 const onBoard=new V(0,0,0),a=new V(),b=new V()
 const actorLook=(g,targetX,targetZ)=>normTurn(Math.atan2(targetX-g.x,targetZ-g.z)-g.yaw)
 const opening=new V(),body=new V()
 const swivel=new T.Quaternion()
 seed=seed0
 let warning=0,checkDoor=0,served=-40
 let lid=false,done=false,available=false,lastCycle=-1,lastDay=-1,moving=0
 let bottomCount=0
 const watching=()=>!!activity&&activity.kind==='shells'
 const handTarget=(g,object,i,point,t=.86,down=-.417,side=.04)=>{
    g.gear.grip(i,g.group.worldToLocal(object.localToWorld(point)),1,t,down,side)
 }
 function handwork(g,dt,d,sunday){
    const speaking=activeFace===g||roleOf(voiceId)===g.role
    const talk=speaking||d<3&&time<g.gaze
    const pen=talk?actorLook(g,x,z):watching()?actorLook(g,luke.x,luke.z):.046*cos(time*1.241)
    const pulse=(time*.158)%1,j=Math.floor(time*.158)
    const gather=smooth((pulse-.023)/.176)
    const bedTime=smooth((pulse-.714)/.221)
    const lift=gather-bedTime
    const flick=smooth((pulse-.463)/.076)
    const flight=clamp((pulse-.538)/.055)
    const shuck=lift*(1-flick)*smooth((pulse-.171)/.089)
    const rub=sin(pulse*92)*shuck
    const sit=clamp(.074+.034*sin(time*1.347)+(1-lift)*.223)
    g.group.position.set(g.x,underfoot(g.x,g.z)-.014,g.z)
    g.group.rotation.y=g.yaw=HALF+.186*(1-lift)-.108*lift
    g.gear.fold.value=sunday||d>19?0:.143+.082*(1-lift)
    g.pace(0,0,pen,speaking,sit,null,voiceShape,talk?-.076:.357)
    const p=flesh.g
    p.visible=tool.visible=!sunday&&d<19
    if(sunday||d>19){g.gear.power.value.set(0,0);return}
    // Bring the knife back to the shell bed during the return stroke.
    // Resetting its offset on the next shell pulled it 7 cm in a tick.
    const home=smooth((pulse-.825)/.155)
    const retreat=smooth((pulse-.674)/.147)*(1-home)
    const center=-.289+.162*lift+.011*rub
    p.position.set(-.277+.116*lift,.941+.085*lift+.079*sin(lift*PI)+.011*rub,center+.11*lift)
    p.rotation.set(.103*sin(4*time),-HALF+.178+.056*rub,.139*flick*(1-home),'YXZ')
    p.scale.setScalar(1.245)
    const top=flesh.top
    top.rotation.set(-flick*1.434-.081*shuck,0,0)
    top.position.set(0,-.005,-.07)
    // Pop the lid at its hinge and flick it into the discard pile.
    // Capture release in cart space so the shell cannot follow her wrist.
    top.visible=flight<1
    if(flight>0&&top.visible){
       if(priorLid!==j){
          shellFall.copy(top.position).multiply(p.scale).applyQuaternion(p.quaternion).add(p.position)
          shellLanding.set(-.127+.104*cos(j*1.291),.859,.948+.036*sin(j*4.1))
          oldHinge.multiplyQuaternions(p.quaternion,top.quaternion)
          priorLid=j
       }
       tempTurn.copy(p.quaternion).invert()
       top.position.lerpVectors(shellFall,shellLanding,flight)
       top.position.y+=.594*flight*(1-flight)
       top.position.sub(p.position).applyQuaternion(tempTurn).divide(p.scale)
       top.quaternion.setFromAxisAngle(up,2.113*flight).multiply(oldHinge).premultiply(tempTurn)
       top.rotateX(-1.476*flight)
    }
    flesh.soft.visible=flesh.fluid.visible=pulse<.716
    tool.position.copy(p.position)
    tool.position.z+=.142-.028*shuck+.072*retreat
    tool.position.y+=.049-.041*shuck+.009*rub
    tool.rotation.set(-.056+.217*rub,HALF+.251-.29*lift,-.342+shuck*.351,'YXZ')
    heldBy(0,shellHand)
    heldBy(1,bladeHand)
    if(j!==lastCycle){lastCycle=j;done=false;lid=false}
    if(d<9.7&&flick>.03&&!lid){
       lid=true
       cue('shellTip',.138/(1+.173*d),soundPlace(g.x,g.z),.893)
    }
    if(d<8&&flight>=.978&&!done){
       done=true
       cue('shellBed',.12/(1+.163*d),soundPlace(g.x,g.z),.743)
    }
 }
 function collect(g,dt,d){
   const game=watching()?activity:null
   const count=game?.hits??0
   const near=count===0,far=count===1
   const turn=near?0:far?.113:-.118
   const rhythm=game?sin((time-game.across)*.793+.518):0
   const sway=game?.again?rhythm:0
   const tx=near?u-.388+.943*sway:far?u+.559+1.112*sway:u-.146+1.421*rhythm
   const tz=near?v-3.79:far?v-6.858:v-6.533
   const dx=tx-g.x,dz=tz-g.z
   const step=Math.min(hypot(dx,dz),dt*(near||far?1.354:1.74))
   const walk=step>.000003
   let stride=0
   if(walk){
      const len=hypot(dx,dz)
      g.x+=dx/len*step;g.z+=dz/len*step
      stride=step/Math.max(.004,dt)
      g.step+=g.pace.direct(dx*step/len,dz*step/len,g.yaw,dt)
   }
   moving+=(stride-moving)*clamp(dt*9.63)
   if(game)game.ready=(!near&&!far||hypot(g.x-tx,g.z-tz)<.315)
   const point=game||d<4
   const aim=point?Math.atan2(x-g.x,z-g.z):Math.atan2(nan.x-g.x,nan.z-g.z)
   const bodyAim=clamp(normTurn(aim),-.532,.537)+turn
   const face=clamp(normTurn(aim-g.yaw),-.96,.96)
   g.yaw+=clamp(normTurn(bodyAim-g.yaw),-2.33*dt,2.33*dt)
   const wave=sin(time*2.316)
   const dip=game?.caught?smooth((time-game.caught)/.147)*(1-smooth((time-game.caught-.158)/.341)):0
   g.group.position.set(g.x,underfoot(g.x,g.z)-.013,g.z)
   g.group.rotation.y=g.yaw
   g.pace(g.step,moving*.771,face,activeFace===g,.135+.301*dip,null,voiceShape,.12+.31*dip)
   const along=.38+.042*dip+.026*sin(g.step)*moving
   creel.position.set(sin(g.yaw)*along,.782-.154*dip+.028*cos(g.step*2)*moving+.014*wave,cos(g.yaw)*along).add(g.group.position)
   creel.rotation.set(.026-.143*dip,g.yaw,.027*wave+.037*turn,'YXZ')
   handTarget(g,creel,0,a.set(.343,.229,-.022),.732,-.831,-.426)
   handTarget(g,creel,1,b.set(-.359,.222,-.039),.784,-.832,-.39)
   opening.set(0,.348,0)
   creel.localToWorld(opening)
 }


 function tellNews(){
    const t=tale('brother'),old=journey.comments
    const first=!old.bayFinish
    old.bayFinish=true
    if(t.complete||t.stage>4){
       if(t.complete&&t.public)return ['bayReveal','bayPay']
       return ['bayHush','bayHush2','bayHush3']
    }
    if(t.stage===2)return ['bayAsk','bayAsk2']
    if(t.stage===3)return ['bayAsk','bayAsk3']
    if(t.stage===4)return ['bayLoose','bayHold']
    if(t.stage===1)return ['bayEven','bayLate']
    if(first)return ['bayFinish','bayWho','bayBoy','bayJudith']
    return ['bayQuiet','bayQuiet2']
 }
 function meet(g){
    const l=journey.comments
    if(squall.value.y>.368&&!l.bayRain){
       l.bayRain=true;sayHere(nan,'bayRain');return
    }
    if(g===nan&&l.bayCat&&!l.bayCatHome){
       l.bayCatHome=true;sayHere(g,'bayCat2','bayCat3','bayCat4');return
    }
    if(g===luke&&l.bayRound&&!l.bayHeat){
       l.bayHeat=true
       sayHere(g,'bayHeat','bayNot','bayWorse','bayTen');return
    }
    if(g===luke&&!l.bayMan){
       l.bayMan=true;sayHere(luke,'bayMan','bayWhose','bayBurn');return
    }
    if(l.bayRound&&l.bayLast!==newsKey()){
       l.bayLast=newsKey();sayHere(g,...tellNews());return
    }
    if(l.bayRound){
       if(g===nan&&!l.bayAgain){l.bayAgain=true;sayHere(g,'bayHome','bayNow2')}
       else sayHere(luke,'bayBench')
       return
    }
    if(journey.day===2){sayHere(nan,'baySunday');return}
    if(available&&!l.bayTry){
       l.bayTry=true
       sayHere(nan,'bayTry','bayMe','bayFree');return
    }
    if(l.bayTry&&!available){sayHere(nan,'bayLedge');return}
    sayHere(g,!available?'bayAgain':'baySip')
 }
 function newsKey(){
   const taleNow=tale('brother')
   return taleNow.complete?taleNow.public?'open':'quiet':taleNow.stage
 }
 function begin(eat){
    if(activity||inSaddle()||waterCup&&dist(183,122)<19||room||rowTask||phase)return
    const l=journey.comments
    if(eat){l.bayMeal=journey.day+1;available=false}
    l.bayTry=true
    throwShell({set,nan,luke,opening,creel,hand,near,cuff,shell,tossed,missed,eat,
       tossAside(){return missed[bottomCount++%missed.length]},
       aside(){served=time},tellNews,newsKey})
 }
 function outside(){
    if(activity||inSaddle()||glassUp||transition||fieldMap||rowTask||room||phase||tailWatch||muster.busyHand())return
    const d=dist(u,v),nl=dist(luke.x,luke.z),l=journey.comments
    if(d>23&&nl>4.2)return
    if(d<2.777&&x>u+.432){
       if(available)reach(u+.28,foot+.941,v+.2,.212,()=>begin(true))
       reach(u+.41,foot+1.017,v-.17,.197,()=>begin(false))
    }
    if(dist(nan.x,nan.z)<3.146)reachPerson(nan.x,foot+1.366,nan.z,.495,()=>meet(nan))
    if(nl<3.068)reachPerson(luke.x,luke.group.position.y+1.473,luke.z,.452,()=>meet(luke))
    if(listening()||time<warning||time<talkUntil||time<ambientDue||time-served<34)return
    if(journey.day===2){
       if(d<4.479&&!l.baySunday&&murmur('baySunday')){warning=time+18;l.baySunday=true}
       return
    }
    if(d<3.427&&available&&!l.bayTry&&inView(nan.x,nan.z,.41)&&murmur('bayTry')){
       warning=time+28;l.bayTry=true
       converse('bayMe','bayFree')
    }else if(d<13.8&&time>checkDoor){
       const dialogue=[['bayCry'],['bayCry2','bayCry3','bayCatch'],['baySeat','bayPart','bayStrike'],['bayHide'],['bayOpen']]
       const id=dialogue.find(ids=>!l[ids[0]])
       if(id&&murmur(...id)){
          l[id[0]]=true
          checkDoor=time+27;warning=time+18
       }
    }
 }
 function tick(dt){
    const d=dist(u,v)
    const visible=!phase&&!room&&d<57
    cart.visible=!room&&phase<2&&d<84
    nan.group.visible=luke.group.visible=creel.visible=visible
    if(!visible){
       for(const g of missed)g.visible=false
       return
    }
    const sunday=journey.day===2
    available=!sunday&&journey.comments.bayMeal!==journey.day+1
    lunch.g.visible=available
    bed.visible=!sunday;flap.visible=sunday
    if(lastDay!==journey.day){
       lastDay=journey.day
       for(const g of missed)g.visible=false
    }
    handwork(nan,dt,d,sunday)
    collect(luke,dt,dist(luke.x,luke.z))
    outside()
 }
 return {tick,begin,nan,luke,set,opening,creel,missed}
}
const oysterPitch=shellStall()

