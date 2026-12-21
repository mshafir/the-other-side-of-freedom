
// On the second walk Jonas needs a second pair of hands. The first two
// casts *compare* the beds. Once the lighter is afloat you can stop and
// take an extra reading as often as you please.
function boatMan(g){
 if(journey.ferry===4){
   journey.ferry=5
   sayHere(g,'shoalWho','shoalWho2','shoalWho3','tideBusy','where')
   stateNote('N  ·  Come back Sunday, or keep exploring')
   return
 }
 if(journey.ferry===5)return sayHere(g,'where')
 if(journey.ferry!==3)return sayHere(g,'jonasEarly')
 const task=journey.shoal??={readings:0}
 if(task.shoved)return sayHere(g,'shoalCome2','rings')
 if(task.told){
   if(!task.asked){
     task.asked=true
     return sayHere(g,'shoalHeavy','shoalDry','rings')
   }
   return sayHere(g,'shoalAgain','rings')
 }
 task.told=true
 sayHere(g,'shoalLost','shoalSaved','shoalWhere','shoalOnce','shoalWork','shoalCome')
 stateNote('On the left at the end of the long wharf')
}
function offTheScow(g,on){
 g.gear.power.value.set(0,0)
 g.group.rotation.x=g.group.rotation.z=0
 if(on){
   g.x=cutEnd[0]+.18;g.z=-2.378;g.yaw=g.angle=0
   g.atTie=true;g.trail=[]
 }else{
   ;[g.x,g.z]=g.anchor
   g.atTie=false;g.yaw=g.angle=1.2
 }
 g.group.position.set(g.x,underfoot(g.x,g.z),g.z)
 g.group.rotation.y=g.yaw
}
function boatSteps(){
 if(room||phase||journey.day!==1||journey.ferry!==3||inSaddle()||dist(-117.99,-9.756)>6)return
 // Someone who spotted the boat first can hail Jonas from here.
 const p=boatToUnload.base
 const jump=()=>{
   if(!journey.shoal?.told){
      const s=journey.shoal??={readings:0}
      s.told=true
      sayHere(locals.jonas,'shoalLost','shoalSaved','shoalWhere','shoalOnce','shoalGate')
      stateNote('Step onto the stern')
   }else fade('',()=>stepOnScow(),true)
 }
 for(let i of [-1,0,1]){
    const c=new V(i*.824,i?.569:.371,2.976).applyMatrix4(p.matrixWorld)
    if(dist(c.x,c.z)<4.721)reach(c.x,c.y,c.z,.964,jump)
 }
 if(!listening()&&dist(-118,-10.09)<3.72&&journey.shoal?.told)say('shoalGate')
}
function stepOnScow(restart){
 const o=boatToUnload
 const log=journey.shoal??={readings:0,told:true}
 const a={kind:'soundings',interact:true,log,stepAshore:true,
   from:restart?.from||[-116.694,-9.163,1.451,-.266],
   u:cutStart[0],v:cutStart[1],heading:cutStart[2],handOver:0,previous:0,run:0,roll:0,brake:false,
   stroke:0,wait:0,slow:0,lastAct:time,lastMark:time,aimAt:time+19,groundAt:-32,
   planted:0,lastPulse:time,voiceGap:time,grounds:0,bend:0,attempts:0,steady:0,
   useKey:()=>{if(a.flung&&!a.log.barrel){if(action)use()}else throwWeight(a)},
   hint:()=>cutHint(a),tick:dt=>stepSounding(a,dt),
   action:()=>throwWeight(a),secure:()=>catchHoop(a),
   state(){
       const {u,v,heading,from,grounds,bend}=a
       return {u,v,heading,from,grounds,bend,yaw,pitch}
   },
   onEnd(done){
      lineMotion.set.visible=o.staff.visible=false
      $('aim').hidden=true
      hush()
      if(done||a.moor){
         a.from=[cutEnd[0]-.12,-.153,-.122,-.162]
         journey.ferry=4
         tidesKnown=true
         offTheScow(locals.jonas,true)
         const recap=log.barrel==='caught'?['shoalCalm','shoalCost']:['shoalLean','shoalLean2']
         sayHere(locals.jonas,'shoalHere',...recap,
             a.steady>83?'shoalLate':'shoalFall2','shoalWatch','shoalDanger')
      }else{
         offTheScow(locals.jonas,false)
         if(a.t>7)speech('shoalAgain')
      }
      scowAtRest()
   }
 }
 startActivity(a)
 a.log.shoved=!!log.shoved
 a.log.told=true
 action=null
 o.base.visible=true
 for(let g of o.grips)g.guy.line.visible=false
 if(restart){
    const {u,v,heading,grounds,bend}=restart
    Object.assign(a,{u,v,heading,grounds,bend})
    yaw=restart.yaw;pitch=restart.pitch
 }else{
    yaw=1.555;pitch=-.231
 }
 if(log.readings!==3){
   if(voiceId==='shoalGate'||voiceId==='shoalCome')converse('shoalAim')
   else speech(log.readings===1?'shoalStrip':log.readings===2?'shoalOpposite':'shoalAim')
   label('Aim over the water    ·    E   cast the line')
 }else{
   speech('shoalCome2','shoalWave')
   label('W   push towards your view    ·    S   plant the pole    ·    E   cast')
 }
 cue('woodboat',.21,.227,1.17)
 stepSounding(a,.001)
 saveWalk(true)
}
function cutHint(a){
 if(a.flung&&!a.log.barrel)return 'Look down. Catch the loose barrel on the boards in front of you with E.'
 if(a.moor)return 'Jonas will tie up. Ask him about his brother.'
 if(a.drop&&!a.drop.haul)return 'Let the weight settle. Use E again to haul in the line.'
 if(a.drop&&a.drop.haul)return 'The bottom sticks to the tallow. Dark mud means the channel. Sand means trouble for a boat.'
 if(a.log.readings!==3)return a.log.readings===1?
   'Aim to the right of the stones, where the strip of rough water breaks. Cast into that gap with E.':
   'Face the little patch of white water off the bow. Cast with E and look for sand or shell.'
 const [tx,tz]=cutWay(a)
 const diff=normTurn(Math.atan2(x-tx,z-tz)-yaw)
 return (abs(diff)>1.94?'Look behind you. ':abs(diff)>.25?diff>0?'Look to the left. ':'Look to the right. ':'Straight ahead. ')+
    (a.bend>=3?'Bring her up to the red cloth with W.':'Aim for smooth water. W to push, S to stop, E for another cast.')
}
function castWhich(a){
 const f=abs(normTurn(yaw-a.heading))
 if(f>1.492||pitch< -1.121||pitch>.473)return null
 // At the first bar Boston can reach the pale ridge or the dark gap
 // with the same arm action. Very low casts land short of both.
 const practice=a.log.readings!==3
 if(practice&&(sin(yaw)<.629||yaw<.6&&yaw>0))return null
 const h=clamp(-pitch-.316,0,.656)
 const range=practice?clamp((x-warpingBend[0][0]+.079)/sin(yaw),4.97,10.651)-h*5.227:6.749-h*5.233
 const u=x-range*sin(yaw),v=z-range*cos(yaw)
 if(u> -119.862||v> -3.422)return null
 const bed=height(u,v)
 const depth=Math.max(.062,sea-bed)
 let kind=depth>.96?2:depth<.534?1:3
 if(practice&&(v< -24||h>.396||u> -127.736))kind=0
 return {at:time,end:new V(u,sea+.023,v),depth,kind,hit:.334+.923*Math.sqrt(range/6.36)}
}
function throwWeight(a){
 if(a.moor||a.flung&&!a.log.barrel||a.handOver>time)return
 const t=a.drop
 if(t){
   if(!t.haul&&time-t.at>t.hit+.113)t.pulling=true
   else if(t.sampled&&!t.putAway&&time-t.haul>1.861)t.putAway=time
   return
 }
 if(a.run>.286||a.stroke){
    if(!a.stopHint&&murmur('shoalStop'))a.stopHint=true
    return
 }
 a.lastAct=time
 const cast=castWhich(a)
 if(!cast){
    if(!listening())converse(pitch>.43?'shoalToo':'shoalCast')
    if(time>a.warnAt||!a.warnAt){label('Look over the bow');a.warnAt=time+5}
    return
 }
 // A second look at the bottom is still possible after picking up the
 // pole. Reverse whatever part of the pickup has already happened.
 if(a.log.readings===3){
    cast.fromPole=true
    cast.at+=lineLift+Math.min(poleLift,time-(a.poleAt??-5))
 }
 a.drop=cast
 a.attempts++
 a.planted=1

 if(!a.log.fat){
    a.log.fat=true
    converse('shoalFat','shoalFat2')
 }
}
function wetLine(a){
 const d=a.drop,t=time-d.at
 if(t<0)return
 if(!d.castHeard){
    d.castHeard=true
    rustle(1248,.562,.138,.107,-.047)
    cue('creak',.11,.15,1.21)
 }
 if(!d.wet&&t>d.hit){
    d.wet=true
    disturb(d.end.x,d.end.z,1.786)
    cue('splash3',.324,soundPlace(d.end.x,d.end.z),1.17)
    cue('drip1',.155,.41,1.087,.382)
 }
 if(!d.haul){
    if(!d.pulling&&t>d.hit+.643&&!a.log.reel&&!listening()){
       a.log.reel=true
       converse('shoalHold')
    }
    if(t>d.hit+(d.pulling?.498:d.depth*.413+1.48)){
       d.haul=time
       rustle(852,.791,.129,.051,.152)
       cue('splash1',.173,.026,1.342,.26)
       cue('drip2',.184,-.113,1.171,.844)
    }
    return
 }
 const y=time-d.haul
 if(!d.sampled&&y>.914){
    d.sampled=true
    const was=a.log.readings
    const bottom=d.kind===1?'shoalSand':d.kind===3?'shoalShell':d.kind===2?'shoalMud':null
    const bit=d.kind===2?2:d.kind?1:0
    a.log.readings|=bit
    if(!d.kind)converse('shoalWide')
    else if(was===3)converse(bottom)
    else if(was&bit){
       converse(was===1?'shoalStrip':'shoalOpposite')
       if(a.attempts>=3)label(cutHint({...a,drop:null}))
    }else{
       converse(bottom,bit===1?'shoalSand2':'shoalClear')
       if(a.log.readings!==3)converse(bit===1?'shoalStrip':'shoalOpposite')
    }
    a.handOver=was!==3&&a.log.readings===3?Infinity:0
    d.words=bottom
    d.waitForVoice=!!bottom&&was!==3&&!(was&bit)
    saveWalk(true)
 }
 if(d.waitForVoice&&d.words===voiceId&&!d.spoke)d.spoke=time
 if(y>3.073&&!d.putAway&&(!d.waitForVoice||!listening()||d.spoke&&time-d.spoke>1.958||y>12.616))d.putAway=time
 if(d.putAway&&time-d.putAway>.628){
    if(a.log.readings===3)a.poleAt=d.putAway+.628
    a.drop=null;a.planted=0;a.lastAct=time;a.aimAt=time+21
    if(a.handOver===Infinity){
       a.handOver=0
       converse('shoalPush','shoalPole','shoalWave')
       label('W   push    ·    S   plant the pole    ·    E   sound the bottom')
    }
 }
}

