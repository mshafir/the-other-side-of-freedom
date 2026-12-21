// A passerby can listen, greet a householder, or take the free seat.
// The people outside the houses are fictional. They only know things that
// are public, that the player tells them, or that they could have seen.
const callers=[]
function callFromSteps(x,key,model,seat,h,tone,prop=false,skirt=false){
 const pod=stoops.find(p=>p.x===x)
 if(!pod)throw Error('Porch missing at '+x)
 const [u,v,face]=pod.seats[seat]
 const gear=wrists[model]?movementRig(model,h):null
 const g=actorAt(key,key,model,u,v,face,h,'porch',{tint:tone,gear,seat:true,stoopDress:skirt})
 g.pod=pod;g.seat=seat;g.gear=gear;g.yaw=face
 g.sitFloor=pod.level+(skirt?.009:.036)
 g.group.position.set(u,g.sitFloor,v)
 g.group.children.filter(o=>o.isMesh&&o.material.transparent).forEach(o=>o.visible=false)
 let boot=softSpot(S,u+sin(face)*.353,v,.52,.591,pod.level+.008,.516)
 g.shoeShade=boot
 const seatShade=softSpot(S,u,v,.465,.602,pod.level+.51,.481)
 g.benchShade=seatShade
 callers.push(g)
 return g
}
const stoopSeed=seed
const martin=callFromSteps(6,'martin','caleb',0,1.752,0x8daac9,true)
const rebecca=callFromSteps(149,'rebecca','laundry',1,1.642,0xb2898f,false,true)
const wim=callFromSteps(58,'wim','miller',0,1.78,0xcf9273)
const mrsScudder=callFromSteps(58,'scudder','maggie',1,1.637,0x808da5,false,true)
const amos=callFromSteps(-86,'amos','smith',0,1.817,0x69a29a)
const winnie=callFromSteps(127,'win','judith',1,1.699,0xb38575,false,true)
const jemima=callFromSteps(-67,'jemima','shepherd',1,1.634,0xc88876,false,true)
const levi=callFromSteps(222,'levi','micah',0,1.796,0xbd7565)
const lottery=squareTable(martin.pod)
seed=stoopSeed
function porchFace(g,dt,watch=false){
 let a=g.angle,p=g.pod
 const d=dist(g.x,g.z),at=(g===activeFace||g===currentTalker&&listening()||d<4.367||g.gaze>time||watch)
 let q=at?normTurn(Math.atan2(x-g.x,z-g.z)-a):
  ((g===wim||g===mrsScudder)&&activeFace?.pod===p)?0:
  p.turn*(g.seat?1:-1)*(.479+.365*sin(.456*time+p.x))
 let f=clamp(q,-1.158,1.158)
 g.look=(g.look||0)+(f-(g.look||0))*(1-Math.exp(-4.382*dt))
 const body=g.look*.184
 g.yaw=a+body
 g.group.rotation.y=g.yaw
 g.group.position.set(g.x,g.sitFloor,g.z)
 g.pace(0,0,g.look-body,g===activeFace,g===activeFace?.219:0)
 if(g.gear){
   g.greeting=clamp((g.greeting||0)+(g===activeFace?1:-1)*dt*3.913)
   for(let i of [0,1]){
     const sign=i?-1:1
     const lead=i?0:smooth(g.greeting)
     const rise=lead*(.047+.031*sin(time*6.33))+(1-lead)*.008*cos(time*2.19)
     if(g===winnie||g===mrsScudder||g===jemima){
       const high=g===jemima?.611:g===winnie?.613:.592
       const palm=g===winnie?.148:g===jemima?.117:.105
       g.gear.grip(i,new V(palm*sign,high+g.h*.167+rise*.51,.296+.033*i),1,.914,-.398,.371)
     }else if(g===martin){
       // His casting hand has a single owner while sitting at the board.
       // A second target from the idle pose would restart its return.
       if(i&&activity?.kind==='pitch'&&!activity.counterOnly)continue
       const h=g.h*.199+g.pod.level-g.sitFloor+.756
       g.gear.grip(i,new V(.205*sign,h+.019+rise,.469+rise*.221),1,.883,-.221,.186)
     }else{
       g.gear.grip(i,new V(.144*sign,.621+g.h*.199+rise,.316),1,.883,-.315,.162)
     }
   }
 }
}
function noticedAtDoor(g){
 const j=journey,mem=j.comments
 switch(g.key){
   case 'rebecca':
    return waterCup?'stoopCup':j.jail>=5?'stoopPast':keys.ShiftLeft?'stoopRun':'stoopCall'
   case 'martin':return !tale('pitch').stage?'tpCall':null
   case 'win':return j.brigade?'stoopAsh':keys.ShiftLeft?'stoopHand':null
   case 'wim':return mem.stoopBoard3?null:'stoopWim'
   case 'amos':return keys.ShiftLeft?'stoopSlow':j.day>=1?'stoopShip':'stoopAmos'
   case 'jemima':return inSaddle()?'stoopRider':tale('forge').complete?'stoopCoach':'stoopBag'
   case 'levi':return tale('cargo').complete?'stoopWork':'stoopSeat2'
 }
}
function smallTalk(g,inSeat=false){
 const log=journey.comments,p=g.pod
 function give(...arr){
   let words=arr.filter(Boolean)
   for(let line of words)log[line]=true
   g.gaze=time+3
   if(listening()&&currentTalker?.pod===p)converse(...words)
   else sayHere(g,...words)
   saveWalk()
   return true
 }
 switch(g.key){
   case 'rebecca':
    if(journey.day===journey.rear?.day&&journey.comments.metBanks&&!log.marchBoot)return give('marchBoot','marchBoot2')
    if(!log.stoopSon)return give('stoopSon','stoopSon2','stoopSon3','stoopSon4','stoopSon5')
    if(!log.stoopSon6)return give('stoopSon6','stoopSon7','stoopSon8','stoopSon9')
    if(!log.stoopSon10)return give('stoopSon10','stoopSon11','stoopSon12','stoopSon13')
    if(inSeat&&!log.stoopWindow)return give('stoopWindow','stoopWindow2','stoopWindow3','stoopWindow4','stoopWindow5')
    if(tale('bread').complete&&!log.stoopBread)return give('stoopBread')
    return give(log.stoopWindow?'stoopAway':log.stoopRun?'stoopQuiet':'stoopRun')
   case 'win':{
    const fire=journey.brigade
    if(fire&&!log.stoopAfter){
      log.stoopAfter=true
      return give(fire.saved?'stoopBlue':fire.helped?'stoopNoBlue':'stoopMissing','stoopRemember')
    }
    if(!fire&&!log.stoopSmell)return give('stoopSmell')
    if(!log.stoopBurn)return give('stoopBurn','stoopBurn2','stoopBurn3','stoopBurn4','stoopBurn5','stoopBurn6')
    return give(fire?'stoopBucket':'stoopRemember')
   }
   case 'wim':case 'scudder':
    if(!log.stoopBoard)return give('stoopBoard','stoopBoard2','stoopBoard3','stoopBoard4','stoopBoard5')
    if(!log.stoopDone)return give(log.stoopFront?'stoopFar':log.stoopCorner?'stoopStart':'stoopBoard5')
    return give(g===wim?'stoopHigh':log.stoopSonLaw?'stoopHome':'stoopSonLaw')
   case 'jemima':
    if(!log.stoopRoad)return give('stoopRoad','stoopRoad2','stoopRoad3','stoopRoad4','stoopRoad5','stoopRoad6')
    if(tale('forge').complete&&!log.stoopCoach)return give('stoopCoach','stoopPay')
    return give(log.stoopPay?'stoopWait':'stoopPay')
   case 'levi':
    if(!log.stoopLoad)return give('stoopLoad','stoopLoad2','stoopLoad3','stoopLoad4','stoopLoad5')
    if(!log.stoopBridge)return give('stoopBridge','stoopBridge2','stoopBridge3')
    return give(tale('cargo').complete?'stoopWork':'stoopLevi')
   case 'amos':
    if(log.slipWhy&&!log.stoopName)return give('stoopName','stoopName2','stoopName3','stoopName4','stoopName5')
    if(journey.jail>=5&&!log.stoopHere)return give('stoopHere','stoopHere2','stoopHere3','stoopHere4','stoopHere5','stoopHere6','stoopHere7','stoopHere8')
    if(!log.stoopRiver)return give('stoopRiver','stoopRiver2','stoopRiver3')
    if(tale('brother').complete&&tale('brother').public&&!log.stoopRed)return give('stoopRed')
    return give(journey.day?'stoopReady':'stoopNo')
   case 'martin':
    return invitePitch()
 }
}


const chairLegs=groupAt(S)
const testingFist=groupAt(C)
const rapSleeve=makeFist(testingFist)
testingFist.visible=false
function sitAt(g){
 const p=g.pod
 const [u,v,f]=p.seats[1-g.seat],angle=normTurn(f+PI)
 x=u;z=v;eye=p.level+1.273
 yaw=angle;pitch=-.108
 chairLegs.add(passengersLegs)
 passengersLegs.position.set(-.303,-.104,.628)
 passengersLegs.visible=true
 chairLegs.position.set(u,p.level,v)
 chairLegs.rotation.y=angle
 passengersLegs.userData.left.position.y=.717
 cue('creak',.167,.213,1.27)
}
function standFrom(g){
 passengersLegs.visible=false;passengersLegs.removeFromParent()
 passengersLegs.position.set(0,0,0)
 g.gaze=time+1.38
 ambientDue=time+5
}
function shareSeat(g){
 const pos=C.position.clone(),rotation=C.quaternion.clone()
 const a={kind:'stoop',interact:true,from:[x,z,yaw,pitch],
   hint:'Look at your neighbor to talk. Space to stand up.',
   onStart(){
     sitAt(g)
     smallTalk(g,true)
     if(g===jemima)coatPocket.sit()
   },
   onEnd(){if(g===jemima)coatPocket.close();standFrom(g)},
   tick(dt){
     const turn=g.seat?-HALF:HALF
     yaw=turn+clamp(normTurn(yaw-turn),-1.701,1.701)
     yaw+=dt*1.281*((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))
     pitch=clamp(pitch,-1.24,.91)
     const t=smooth(a.t/.46)
     C.position.set(x,eye+.0043*sin(time*1.2),z).lerp(pos,1-t)
     C.rotation.set(pitch,yaw,0);C.quaternion.slerp(rotation,1-t)
     C.updateMatrixWorld()
     passengersLegs.visible=t>.938
     updatesInTown(dt,false)
     contacts.length=0
     if(t>=1){
       reachPerson(g.x,g.pod.level+1.127,g.z,.594,()=>smallTalk(g,true))
       if(g===jemima)coatPocket.tick(a,dt)
       if(a.t>.72&&(keys.KeyW||keys.KeyS))endActivity()
     }
   }}
 startActivity(a)
}
function rapWall(pt,front,options){
 const before=C.position.clone(),rotation=C.quaternion.clone()
 // Turn square to the wall even if Boston approached it diagonally.
 // Line his middle knuckle up with the bare strip beyond the shutter.
 const facing=options?.normal||(front?new V(0,0,wim.pod.turn):new V(Math.sign(pt.x-wim.x),0,0))
 const focus=pt.clone().addScaledVector(facing,front?.4695:.493)
 focus.add(new V(-.129*facing.z,.172,.129*facing.x))
 let angle=Math.atan2(facing.x,facing.z)
 const a={kind:'rap',from:[x,z,yaw,pitch],low:crouch,shots:0,
   onStart(){testingFist.visible=true},
   onEnd(){testingFist.visible=false},
   tick(dt){
     let t=smooth(Math.min(a.t,.97-a.t)/.267)
     C.position.copy(before).lerp(focus,t)
     C.rotation.set(-.18,angle,0);C.quaternion.slerp(rotation,1-t)
     const push=Math.max(0,1-abs(a.t-.344)*8.05,1-abs(a.t-.588)*8.975)
     testingFist.position.set(.147-.028*push,-.51+.387*t+.014*push,-.351-.119*push)
     testingFist.rotation.set(.223+.167*push,.41-.265*push,-2.031+.179*push)
     const arm=new V(.374,-.386,.034).sub(testingFist.position)
     arm.applyQuaternion(testingFist.quaternion.clone().invert()).sub(rapSleeve.position)
     rapSleeve.quaternion.setFromUnitVectors(up,arm.normalize())
     if(options?.glass)updatesInTown(dt,false)
     if(a.shots<2&&a.t>=.343+.244*a.shots){
       a.shots++
       if(options?.glass){
         impact(379,.001,.05,.078)
         impact(1424,.009,.019,.111)
         impact(823,.011,.031,.099)
         cue('creak',.044,.304,1.48,.065)
       }else if(front){
         rustle(1677,.038,.29,0,.139)
         impact(691,.001,.057,.044)
         impact(403,.003,.058,.053)
       }else{
         rustle(641,.059,.212,0,.08)
         impact(211,.003,.097,.18)
         impact(126,.009,.076,.221)
       }
     }
     if(a.t>.97){
       endActivity(true)
       if(options?.reply)return options.reply()
       const m=journey.comments
       if(!m.stoopDone){
         speech(front?'stoopFront':'stoopCorner')
         m[front?'stoopFront':'stoopCorner']=true
         if(!m.stoopCorner||!m.stoopFront){
           if(front)converse('stoopFar')
         }
         saveWalk(true)
       }
     }
   }}
 startActivity(a)
}
function brickHouse(){
 const p=wim.pod,b=p.b
 const log=journey.comments
 const knock=(u,h,v,r,front)=>reach(u,h,v,r,()=>rapWall(new V(u,h,v),front))
 if(!log.stoopBoard||log.stoopDone||dist(p.x,p.z)>16)return
 if(log.stoopCorner&&log.stoopFront&&dist(p.x,p.z)<3.624){
   if(!listening()&&time>=talkUntil){
     log.stoopDone=true
     sayHere(wim,'stoopDone','stoopDone2','stoopDone3','stoopDone4','stoopDone5')
     saveWalk(true)
   }
   return
 }
 if(log.stoopCorner&&log.stoopFront)return
 for(let s of [-1,1]){
    let a=p.x+s*b.w*.5
    // The strips between the shutter and the corner post are always clear.
    const height=b.y+1.431
    let u=a-s*.313,v=p.z-p.turn*.086
    if(!log.stoopFront&&dist(u,v)<2.22&&(z-v)*p.turn>.08){
       knock(u,height,v,.469,true)
    }
    u=a+s*.015
    if(!log.stoopCorner&&(x-u)*s>.091){
       for(let i of [.44,1.111,2.102]){
          v=p.z-i*p.turn
          if(dist(u,v)<2.367)knock(u,height,v,.447,false)
       }
    }
 }
}
function visitPorches(dt,moving){
 const engaged=activity||rowTask||tailWatch||inYard||escortActive()
 const porchLight=!phase&&!room
 lottery.bed.visible=phase<2&&!room&&dist(martin.x,martin.z)<52
 for(const g of callers){
   const d=dist(g.x,g.z),p=g.pod
   g.group.visible=g.shoeShade.visible=g.benchShade.visible=porchLight&&d<55
   if(!g.group.visible)continue
   porchFace(g,dt,activity?.host===g)
   if(d>9||engaged&&!inSaddle()||blocked(x,z,g.x,g.z))continue
   const onStreet=(z-p.z)*p.turn>0
   if(!onStreet)continue
   if(moving&&d<7.413&&journey.session>11&&time>=ambientDue&&!listening()&&
      !watching&&dist(183,121)>18&&dist(43,46)>11&&time>talkUntil+.7&&!transition){
     const line=noticedAtDoor(g)
     if(line&&!journey.comments[line]&&murmur(line)){
       journey.comments[line]=true;g.gaze=time+3.3
       currentTalker=g;ambientDue=time+21
     }
   }
   if(inSaddle())continue
   if(d<3.556)reachPerson(g.x,p.level+1.093,g.z,.553,()=>smallTalk(g))
   if(g===martin||g===mrsScudder||g===wim)continue
   const [u,v]=p.seats[1-g.seat]
   if(dist(u,v)<2.616&&abs(x-p.x)<p.width+.51)
      reach(u,p.level+.529,v,.443,()=>shareSeat(g))
 }
 if(!phase&&!engaged)brickHouse()
}

