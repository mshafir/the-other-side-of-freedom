
// A minor incident invented for the game. The well, all eight sets of
// hands, the fire and the splash remain in street space throughout.
const bucketPost=relayPoint(false,0,new V())
function marketBucket(b,id,...more){
 if(!id||b.said.has(id))return false
 b.said.add(id)
 converse(id,...more);return true
}
function atTheWell(b,dt){
 // Keep the street controls. Step close or hold the bucket further back
 // for range. The centre of the barrow is always visible from the well.
 yaw+=dt*1.641*((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))
 const a=+!!(keys.KeyW||keys.ArrowUp)-!!(keys.KeyS||keys.ArrowDown)
 const r=+!!keys.KeyD-!!keys.KeyA
 const speed=(crouch?1.749:b.held&&!b.thrown?2.653:keys.ShiftLeft?4.66:3.256)*dt/Math.max(1,hypot(a,r))
 const u=x+(r*cos(yaw)-a*sin(yaw))*speed,v=z-(a*cos(yaw)+r*sin(yaw))*speed
 const open=(u,v)=>free(u,v)&&!townsfolk.some(g=>g.group.visible&&g.kind!=="special"&&
   hypot(g.x-u,g.z-v)<.489&&dist(g.x,g.z)>hypot(g.x-u,g.z-v))
 if(open(u,z))x=u
 if(open(x,v))z=v
 if(a||r){
    moveTime+=dt*7.28
    if(time>stepAt){footsteps(false);stepAt=time+(crouch?.483:.377)}
 }
 if(dist(126,60)>15&&!b.stopping){
    if(dist(126,60)>20){endActivity();return}
    marketBucket(b,'coalAway')
 }
 eye+=(height(x,z)+(crouch?.91:1.588)-eye)*clamp(dt*9.81)
 C.position.set(x,eye+(prefs.still?0:.031*sin(moveTime)),z)
 C.rotation.set(pitch,yaw,0)
 updatesInTown(dt,!!(a||r));contacts.length=0
 passItAlong(b,dt)
}
function receiveBucket(b){
 const p=b.passing
 if(b.held||!p)return
 b.held=p;b.passing=null;b.offered=p.position.clone();b.offeredTurn=p.quaternion.clone()
 b.taking=true;b.reached=time;b.end=null
 b.nearX=x;b.nearZ=z;b.lastArm=time;b.heldSlope=clamp(-pitch,.155,1.22)
 b.high=Math.max(0,pitch+.155)
 b.close=0;b.stopTaking=false;b.stopGiving=false
 b.lift=Infinity;b.nextPail=Infinity;b.fling=Infinity;b.pull=0;b.thrown=false
 b.handoff=null
 if(b.sent===0){marketBucket(b,'coalHandle');b.first=time}
 cue('creak',.212,.127,.951)
 cue(alternateCue('drip',5),.132,.131,1.057,.122)
}
function sendBack(b){
 if(b.emptying||b.toLine!=null)return
 cue('creak',.118,-.269,1.144)
 b.nearX=x;b.nearZ=z;b.toLine=time;b.returned=null;b.stopGiving=false;b.pass=0
 if(b.sent===1)marketBucket(b,'coalThanks')
}
function handsReady(b){
 const p=b.passing
 if(b.held){
    if(!b.thrown){
       if(b.charging){
          b.pull=smooth((time-b.draw)/.544)
          if(!(holding||keys.KeyE)||time-b.draw>1.66){
             b.thrown=true
             beginPour(b)
          }
       }else if(time>b.lift+.314){
          const lift=()=>{
             b.charging=true;b.draw=time
             cue('creak',.067,.321,1.152)
          }
          action=lift
          // Allow free aim and misses. There is no lock-on reticle.
          if(b.left[3]&&b.heat[3]>.34&&crouch&&dist(barrowX,barrowZ)<3.7)marketBucket(b,'coalKnee')
       }
    }else if(b.toLine==null&&time-b.fling>.812&&b.emptying==null){
       const d=dist(bucketPost.x,bucketPost.z)
       const g=locals.hannah
       if(d<1.45){
         const hand=()=>sendBack(b)
         reach(bucketPost.x,bucketPost.y,bucketPost.z,.762,hand)
         reach(g.x,g.group.position.y+1.336,g.z,.662,hand)
         if(d<.422&&inView(g.x,g.z,.426))sendBack(b)
       }
       if(!b.stopping&&time-b.fling>1.73){
          if(!marketBucket(b,'coalGive')&&time-b.fling>5.96)marketBucket(b,b.sent===1?'coalEmpty':'coalBack')
       }
    }
    raiseWater(b)
    return
 }
 if(p&&p.progress>3.619){
    if(time-b.ready>4.18)marketBucket(b,'coalOffer')
    const v=p.position,g=locals.perry
    if(dist(v.x,v.z)<1.53&&!b.stopping){
       const take=()=>receiveBucket(b)
       reach(v.x,v.y-.141,v.z,.462,take)
       reach(g.x,g.group.position.y+1.274,g.z,.521,take)
    }
    if(!b.sent&&time-b.ready>12.17)marketBucket(b,'coalLift')
    if(!b.sent&&time-b.ready>24.32)marketBucket(b,'coalHelp')
 }
}
function onTheFire(b,shot){
 const {goal,winner,hidden,above}=shot
 b.thrown=true
 b.pull=0
 const pan=soundPlace(goal.x,goal.z)
 cue(alternateCue('splash',5),.576,pan,.836)
 cue(alternateCue('drip',5),.22,pan,.739,.136)
 if(winner==null){
    b.misses++
    const id=hidden?'coalBed':above?'coalShort':shot.goal.y<barrowY+.092?'coalWide':'coalHigh'
    if(!marketBucket(b,id)&&!listening())marketBucket(b,'coalHigh')
    return
 }
 rustle(3307,.916,.248,.026,pan)
 b.douse=time;b.helped++
 vapor.value.set(goal.x-barrowX,1,goal.z-barrowZ)
 b.left[winner]--
 // Steam can momentarily hide a second hot seam but cannot destroy it.
 b.heat[winner]*=.379
 if(!b.left.some(n=>n>0)){
    finishBuckets(b,true)
    return
 }
 if(b.left[winner]===0&&!b.left[0]){
    const next=b.left.findIndex(n=>n>0)
    b.fanned[next]=true
    marketBucket(b,hotSpots[next].line)
 }else marketBucket(b,'coalGot')
}
function finishBuckets(b,helped){
 if(b.stopping)return
 b.stopping=time
 b.done=helped
 b.saved=helped&&b.damage[4]<.976
 b.finishLines=0
 if(b.held&&!b.thrown){b.held.water.visible=false;b.fling=time-2;b.thrown=true}
 if(!b.saved)b.damage[4]=1
 if(!helped){vapor.value.set(-.262,1,-.19);b.douse=time}
 if(!listening()||queue.length<2)marketBucket(b,'coalOver','coalCheck')
 else speech('coalOver','coalCheck')
}
function settleMarket(b){
 if(!b.stopping||listening())return
 if(b.finishLines===0){
    b.finishLines++
    marketBucket(b,'coalOut',...(b.helped?['coalClose','coalHand']:[]))
 }else if(b.finishLines===1){
    b.finishLines++
    marketBucket(b,b.saved?'coalSaved':'coalLate')
 }else endActivity(true)
}
function flareUp(b,dt){
 const age=b.ready?time-b.ready:0
 if(!b.stopping){
    if(b.rally>2.92)marketBucket(b,'coalClear')
    if(b.rally>4.689)marketBucket(b,'coalA')
    if(b.rally>6.584)marketBucket(b,'coalB')
    if(age>8.4&&!listening()&&age<23)marketBucket(b,'emberLane')
    if(age>17.6&&dist(129.094,58.903)<1.533&&!listening())marketBucket(b,'emberFoot')
    if(age>19&&!b.helped&&!listening())marketBucket(b,'coalSoot')
    if(age>61.2&&b.left.slice(0,3).some(Boolean)&&!listening())marketBucket(b,'coalFire')
    if(age>128)finishBuckets(b,false)
 }
 for(let [i,k]of b.left.entries()){
   if(age>[0,14.4,28.191,71.031][i])b.fanned[i]=true
   const level=b.stopping||k===0?0:b.fanned[i]?
       (i===3?.514:i===2?.817:k>1?1.063:.712):0
   b.heat[i]+=clamp(level-b.heat[i],-dt*3.222,dt*(i===0?.786:.491))
 }
 const chain=b.ready?dt:0
 for(let i=0;i<4;i++)b.damage[i]=Math.min(1,b.damage[i]+chain*b.heat[i]*.022)
 if(!b.stopping&&age>9&&b.heat.some(v=>v>.092))b.damage[4]=clamp((age-9)/83)
 smokeOverMarket(b)
}
function cleanUpAfterFire(b,done){
 const t=tale('brigade')
 if(!b.stopping&&b.t<2.5){
    t.stage=0
 }else if(!t.complete){
    // Walking away leaves other hands to finish the work. It can never
    // eliminate the well, a stall, its owner or any other playable lead.
    const saved=!!b.saved
    if(!saved)b.damage[4]=1
    const helped=b.helped>0
    const outcome=saved?'The blue cloth was sound underneath. Abby will be able to fill her mother’s order.':
     helped?'We stopped the fire at the cart. The blue cloth was lost.':'Other hands finished the work. The stalls are safe. The blue cloth was lost.'
    journey.brigade={saved,helped,day:journey.day,ash:b.damage.slice(),hits:b.helped,buckets:b.sent}
    t.stage=2;t.helped=b.helped;t.misses=b.misses
    resolve('brigade',outcome,saved?'recognized':null)
 }
 standDown()
 for(let o of alarmHands)o.hand.visible=false
 wetRush.visible=wetCurtain.visible=false
 smokeOverMarket()
 flashLight.intensity=0
 crouch=false
 if(!done)hush()
}
function raiseAlarm(){
 if(activity||phase||inSaddle()||journey.brigade)return
 const t=tale('brigade')
 t.stage=1
 remember('brigade')
 const b={
   kind:'buckets',interact:true,round:0,sent:0,helped:0,misses:0,douse:-999,
   damage:[0,0,0,0,0],heat:[.136,0,0,0],left:singes.map(a=>a[3]),fanned:[true,false,false,false],
   said:new Set(),onStart(){
     startRelay(b)
     cue('creak',.324,.118,.59)
     speech('coalCall')
   },
   undo(){crouch=!crouch},
   hint(){
      if(b.stopping)return 'Listen for Abby. Space steps out of line.'
      if(!b.ready)return 'Step into the gap between the well and the fire. Two lines are forming.'
      if(!b.held)return 'Take a full bucket from Perry in the red waistcoat. He’s at the end of the line beside the well.'
      if(b.thrown)return 'Give the empty to Hannah opposite him, in the green jacket. Look at her and use E.'
      if(!b.left.slice(0,3).some(Boolean))return 'Crouch with C to see the loose matting under the cart. Face the glow and use E.'
      return 'Face the flame and splash with E. Hold to throw farther, or step closer. Watch for more smoke.'
   },
   onEnd(done){cleanUpAfterFire(b,done)},
   tick(dt){
      if(b.stopping)settleMarket(b)
      if(activity!==b)return
      atTheWell(b,dt)
      if(activity!==b)return
      flareUp(b,dt)
      handsReady(b)
      throwingDrops(b,dt)
      $("stance").textContent=""
   }
 }
 startActivity(b)
}
function visitBarrow(){
 if(!barrow.visible||activity||inSaddle()||phase||dist(barrowX,barrowZ)>5.625)return
 if(journey.brigade)return
 if(!listening()&&time>=ambientDue&&!journey.comments.coalSee&&inView(barrowX,barrowZ,.832)&&journey.session>12){
    if(murmur('coalSee'))journey.comments.coalSee=true
 }
 for(let [a,h,b]of singes){
   if(dist(barrowX+a,barrowZ+b)>2.793)continue
   reach(barrowX+a,barrowY+h+.038,barrowZ+b,.515,raiseAlarm)
 }
}
function marketLife(){
 barrow.visible=dist(barrowX,barrowZ)<81&&phase<2
 if(!barrow.visible)shards.holder.visible=false
 if(barrow.visible&&!activity)smokeOverMarket()
 for(let w of wetPatches){
    if(!w.visible)continue
    w.material.opacity=.785*(1-smooth((time-w.born-23)/105))
    w.visible=w.material.opacity>.003&&barrow.visible
 }
}
episode('brigade','At the well','abby',{
 where:()=>[barrowX-1.28,barrowZ,'Barrow by the well'],
 note:t=>t.stage===1?'Step up to the damp matting again. Perry needs a hand with the buckets.':
   'Abby smells smoke by the market well. The small cart loaded with cloth is on the side nearest the candle stall. Look low by the wheel.',
 say(){speech('coalSee')},
 tick:visitBarrow
})
kitLabel.recognized='A familiar face on the watch'

