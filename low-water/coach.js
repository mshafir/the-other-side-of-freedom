
// The two circuits stay within the walkable town. The driver is responsible
// for a clean run and for the consequences of letting a passenger travel.
const eastRun=[[-66,69],[-48,69],[-45,54],[-44,35],[-22.5,33.73],[-17,32.56],[-7,32.61],[11,34],[38,34],[59,34],[79,34],[96,34],[96,54],[96,68],[119,68],[145,68],[165,68],[189,69],[209,70],[209,91],[210,111],[235,113],[256,115],[274,116],[296,119],[298,128]]
const westRun=[[293,127],[276,119],[253,114],[230,112],[209,111],[186,111],[168,111],[151,111],[130,111],[111,111],[94,111],[70,111],[53,111],[39,111],[17,111],[-4,111],[-23,111],[-44,112],[-65,113],[-85,114],[-117.47,116.92],[-109.184,91.76],[-103,71],[-86,70],[-67,68]]
const hack=groupAt(S),ironHorse=groupAt(hack,0,0,-2.73),wheels=groupAt(hack),roadFlags=groupAt(S)
const horseMove=animateFigure(ironHorse,"mare",{h:1.824})
ironHorse.rotation.y=PI
const cartModel=cast(wheels,"wagon",0,1.69,HALF,1.458)
for(let s of [-1,1]){
 bit(hack,cube,wood,s*.476,.752,-1.817,.062,.083,3.374)
 threadLine(hack,s*.21,1.37,.234,s*.234,1.173,-3.672,.016,0x37221a)
 threadLine(hack,s*.507,.637,-2.162,s*.246,1.17,-3.07,.032,0x63351e)
 bit(hack,cube,0x523023,s*.659,1.114,.272,.092,.15,1.291)
}
bit(hack,cube,0x8c5530,0,1.04,.031,1.48,.125,.321)
const coachMarkers=[]
for(let i=0;i<26;i++){
 let flag=groupAt(roadFlags)
 for(let s of [-1,1]){
   let post=groupAt(flag,s*2.581,0,0)
   bit(post,pole,0x735133,0,1.018,0,.046,2.47,.046)
   bit(post,cube,0xa52d1d,0,1.763,0,.245,.807,.058)
   bit(post,cube,0xe7cd98,0,1.923,0,.258,.117,.069)
 }
 coachMarkers.push(flag)
}
hack.visible=roadFlags.visible=false
function furl(x,z,yaw){
 hack.position.set(x,height(x,z),z)
 hack.rotation.set(0,yaw,0)
 ironHorse.position.y=height(x-2.73*sin(yaw),z-2.73*cos(yaw))-height(x,z)
}
function reinsWest(v){return v===10||v===6||v===7||v===8||v===9}
function homeCart(t){
 let route=reinsWest(t.stage)?westRun:eastRun
 let [a,b]=route[0],[m,n]=route[1],ang=Math.atan2(a-m,b-n)
 return [a,b,ang]
}
function startCart(t){
 const west=t.stage===10
 const route=west?westRun:eastRun
 const runner={kind:'driver',v:0,checkpoint:0,next:1,route,steering:0,angle:0,step:0,knock:0,hoof:0,lastFree:null}
 function plant(){
   let i=runner.checkpoint
   let [a,b]=route[i],[u,v]=route[i+1]
   const ang=Math.atan2(a-u,b-v)
   travelTo(a,b,ang,-.196)
   furl(a,b,ang);runner.angle=ang;runner.v=runner.steering=0;runner.next=i+1
 }
 runner.onStart=()=>{
  roadFlags.visible=hack.visible=true
  plant()
  for(let [i,m] of coachMarkers.entries()){
   if(i>=route.length){m.visible=false;continue}
   let [a,b]=route[i],[u,v]=route[Math.max(0,i-1)]
   m.position.set(a,height(a,b),b)
   m.rotation.y=Math.atan2(u-a,v-b)
  }
  if(!west)speech('postOff')
 }
 runner.onEnd=done=>{
   roadFlags.visible=false
   if(!done){
     const [a,b]=route[0]
     travelTo(a,b-1.68,PI,-.21)
   }
   furl(...homeCart(t))
 }
 function resetToRoad(reason){
   plant()
   t.attempts++
   label(reason+'  ·  Back between the flags')
   if(reason==='Too close')speech('postHit')
 }
 runner.undo=()=>resetToRoad("Back on the road")
 runner.hint="W urges the mare on, S slows her. A and D steer. Slow to a walk at corners, aim between the red pennants, C to set back on the road."
 runner.tick=dt=>{
   let r=runner,k=r.next,[u,v]=route[k],d=dist(u,v)
   const tether=Math.atan2(x-u,z-v)
   const facing=normTurn(tether-r.angle)
   let left=!!(keys.KeyA||keys.ArrowLeft),right=!!(keys.KeyD||keys.ArrowRight)
   const brake=keys.KeyS||keys.ArrowDown,go=keys.KeyW||keys.ArrowUp
   let pace=go?keys.ShiftLeft?8.78:6.53:0
   let peopleNear=townsfolk.filter(g=>g.group.visible&&g.kind==='walk'&&dist(g.x,g.z)<8&&inView(g.x,g.z,.894))
   for(let g of peopleNear)g.gaze=time+.54
   if(peopleNear.length&&r.v>4.9&&time>r.knock){say('postHold');r.knock=time+2}
   if(peopleNear.length)pace=Math.min(3.92,pace)
   r.v+=clamp((brake?0:pace)-r.v,-dt*(brake?8.64:2.67),dt*2.31)
   const turn=1.45-clamp((r.v-3.32)/6)*.66
   let command=(left?1:0)-(right?1:0)
   r.steering+=(command-r.steering)*clamp(dt*8.81)
   let delta=turn*r.steering*dt
   if(!command&&abs(facing)<.44)delta+=clamp(facing,-.239,.239)*dt*1.03
   r.angle+=delta
   yaw=r.angle+clamp(normTurn(yaw-r.angle+delta),-.946,.946)*(1-clamp(dt*.79))
   pitch=clamp(pitch,-.895,.397)
   const f=r.v*dt,nx=x-sin(r.angle)*f,nz=z-cos(r.angle)*f
   // A step before the hub hits a solid obstruction, check the shaft and horse.
   const hx=nx-2.47*sin(r.angle),hz=nz-2.47*cos(r.angle)
   let hit=solid(nx,nz,.73)||solid(hx,hz,.418)||!free(hx,hz)
   if(hit&&r.v>.18){
     if(r.v>3.9){impact(101);return resetToRoad("Too close")}
     r.v=0
   }else{x=nx;z=nz}
   const [l,m]=route[k-1]
   const len=hypot(l-u,m-v)
   let travel=clamp(((x-l)*(u-l)+(z-m)*(v-m))/(len*len))
   const miss=hypot(x-(l+travel*(u-l)),z-(m+travel*(v-m)))
   if(miss>10.13){resetToRoad("Missed a turn");return}
   if(k===route.length-1&&d<9.5&&!west)say('postBrake')
   if(d<3.44){
     if(k===route.length-1){
       if(r.v>2.47){
         $('stance').textContent='S  ·  Rein her in'
         r.v*=Math.exp(-dt*2.75)
       }else{
         endActivity(true)
         travelTo(u+1.38,v+1.48,west?0:PI)
         if(west)resolve('forge',t.waited?"He found his pass and kept his seat. Daniel said he’d vouch for me at the Crown.":"I rang the bell. The man stayed behind. Daniel said he’d try to hold tomorrow’s seat.",'post','postSafe',t.waited?'postNext':'postShut')
         else nextBeat('forge',6,['postLate'],'The Cross Keys   ·   Ask the man by the door')
         return
       }
     }else{
       if(k%4===0)r.checkpoint=k
       r.next++
     }
   }
   r.step+=r.v*dt
   if(r.v>.52&&r.hoof<=time){r.hoof=time+1.45/(1+r.v);clop(.16,.216);rustle(126,.26,.18,.067)}
   furl(x,z,r.angle)
   horseMove(r.step*3.27,clamp(r.v/3.6),r.steering*.39,false,0)
   ironHorse.rotation.y=PI+.085*r.steering
   wheels.rotation.z=.022*sin(r.step*3.14)
   C.position.set(x,height(x,z)+2.176+.031*sin(r.step*2.86),z)
   C.rotation.set(pitch,yaw,-r.steering*r.v*.004)
   for(let i=0;i<coachMarkers.length;i++)coachMarkers[i].visible=i>=r.next&&i<Math.min(r.next+4,route.length)
   updatesInTown(dt,false)
   contacts.length=0
   for(let g of people)g.group.visible=false
   for(let g of townsfolk)if(g.group.visible&&g.kind==='walk'&&dist(g.x,g.z)<4.38){
     let off=(g.x-x)*cos(r.angle)-(g.z-z)*sin(r.angle)
     let bump=clamp(1.59-abs(off),0,dt*2.611)*(off<0?-1:1)
     let a=g.x+cos(r.angle)*bump,b=g.z-sin(r.angle)*bump
     if(free(a,b)){g.x=a;g.z=b}
   }
   if(k===route.length-1&&d<3.44)return
   let turnText=""
   if(k<route.length-1){
     let [mu,mv]=route[k+1],diff=normTurn(Math.atan2(u-mu,v-mv)-Math.atan2(l-u,m-v))
     if(abs(diff)>.64&&d<13.4){
       turnText=diff>0?'Left at the flags':'Right at the flags'
       if(d<9&&r.v>5.638)say('postSlow')
     }
   }
   $('stance').textContent=(turnText||(abs(facing)>.32?(facing>0?'A   ·   Left':'D   ·   Right'):'Red pennants'))+'    ·    '+(r.v<.2?'W   Set off':r.v>5.51?'Canter':r.v>2.4?'Trot':'Walk')+'    ·    S   Check'
 }
 startActivity(runner)
}


const keysRope=groupAt(S,299.341,places.innEast.y+1.692,132.43)
bit(keysRope,pole,0x956834,0,.26,0,.022,1.666,.022)
bit(keysRope,knobShape,0xd4a162,0,-.54,0,.091,.157,.089)
keysRope.visible=false
function coachTick(t,dt){
 const done=t.complete
 const passenger=locals.rover
 if(!done&&t.stage>=6&&t.stage<10){
   passenger.x=301.14;passenger.z=130.314
 }else if(passenger.x>300){
   passenger.x=passenger.anchor[0];passenger.z=passenger.anchor[1]
 }
 const [u,v,ang]=homeCart(t)
 keysRope.visible=dist(298,133)<46
 hack.visible=!done&&t.stage>=4&&dist(u,v)<60
 if(!hack.visible)return
 furl(u,v,ang)
 if(dist(u,v)<3.28&&(t.stage===5||t.stage===10))reach(u,1.221,v,.924,()=>startCart(t))
 if(t.stage===7&&!t.waited&&dist(299.34,132.43)<2.797){
    reach(299.34,keysRope.position.y-.54,132.43,.44,()=>{
      toll(580,.066);toll(607,.05,.147)
      nextBeat("forge",10,['postLeaving','postAware','postReturn'],'Return to the driver’s seat')
    })
 }
}
function findPass(b,env){
 const {board,block,scene}=env
 const coats=threeInMending(scene,board,block)
 b.special=()=>{
   let t=tale('forge')
   for(let [i,{u,holder,inner}]of coats.entries()){
     const exposed=i===1&&t.stage===8&&!!t.peek
     holder.rotation.z=.009*sin(1.09*time+i*1.743)+inner.update(time,exposed,exposed)
     if(t.stage===8&&dist(u,-1.91)<2.61){
      reach(u-.181,1.736,-1.867,.302,()=>{
       inner.tryIt(time)
       rustle(764,.37,.12)
       if(i!==1){
         // Grace remembers which coats he tried. A second miss gets the
         // location, even if the lamplight makes the colours hard to tell.
         if(!recentlySaid('postSleeve',8)){
           const clue=t.wrongCoat?'postSleeve':'postOther'
           if(!recentlySaid('postOther',3))speech(clue)
         }
         t.wrongCoat=true
         return
       }
       if(!t.peek){t.peek=true;speech('postFind');return}
       inner.take(time)
       t.waited=true
       nextBeat("forge",9,[],"Bring the folded pass back to the Cross Keys")
      })
     }
   }
 }
}
episode('forge','The last seat','isaac',{
 others:['jacob','daniel','doyle','grace','rover'],
 accept:(t,k)=>['jacob','daniel'].includes(k),
 wants:(t,k)=>['doyle','rover'].includes(k)&&(t.stage===6||t.stage===7||t.stage===9)||k==='grace'&&t.stage===7,
 where:t=>[null,'jacob','wheel','smith','daniel',[-66,69,'Reins by the yard'],'doyle','grace','tailor','doyle',[293,127,'Driver’s seat · Cross Keys']][t.stage],
 note:t=>[
  'The smith north of the change of horses is having trouble fitting a wheel.',
  'Jacob, the wheelwright up the road, needs a carpenter to cut new wood for the rim.',
  'Inside the wheelwright’s. Grip the saw and trace three curves along the chalk.',
  'Go to the smith. Pump the bellows until the metal glows orange. Strike each raised pin, then use the water.',
  'The smith put an edge on my knife. I can ride with Daniel at the change of horses.',
  'Take the reins by the road. Daniel knows the way. Steer through red pennants and slow down for turns.',
  'One of the passengers has a problem. Talk to the man just outside the Cross Keys.',
  'Pull the bell to leave the passenger behind, or hold the coach and find Grace by the tailor’s shop.',
  'Someone left a pass in a coat. Look to the right inside the tailor’s. Turn out the blue lining and take the paper.',
  'Get this back to the man outside the Cross Keys. I hope they’re still there.',
  'Take the reins again. Daniel wants to go back by the upper road.'
 ][t.stage],
 say(t,k){
  if(k==='doyle'||k==='rover'){
    if(t.stage===9)return nextBeat('forge',10,['postLost','postPrice','postTruth','postLaw','postReturn'],'The return trip   ·   Take the reins')
    if(t.stage===7)return speech('postTwo','postBell')
    return nextBeat('forge',7,['postDoor','postProblem','postPass','postHome','postWait','postTwo','postBell'],'The traveler’s pass   ·   Or ring for departure')
  }
  if(k==='grace')return nextBeat('forge',8,['postAnswer','postLint'])
  if(k==='jacob'&&t.stage<3)return nextBeat('forge',2,['rimDeal','rimLay'])
  if(k==='daniel'){
    if(t.stage===4)return nextBeat('forge',5,['postAsk','postKing','postTurn'],'The reins at the foot of the yard')
    if(t.stage>4)return speech(t.stage===5?'postTurn':'postReturn')
    return speech('spent')
  }
  if(!t.stage)return nextBeat('forge',1,['rimAsk','rimWhat','rimSplit','rimGrin','rimJacob'])
  if(t.stage===2&&k==='jacob')return speech("rimLay")
  speech(t.stage<=2?'rimJacob':t.stage===3?'hotFeed':'hotPay')
 },
 return:(t,k)=>speech(k==='daniel'?'postNext':k==='jacob'?'rimDone':'hotLater'),
 tick:coachTick
})
