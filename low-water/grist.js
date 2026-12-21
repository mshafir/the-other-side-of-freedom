
// The mill occupies the end of the west road. This particular site is conjectural.
// The water level rises toward the head race. The same gate drives the visible
// buckets outside and the gears inside. All the lumber on a shaft shares a batch.
const raceX=-279.51, raceY=12.183, sluiceZ=146.2, bankSeat=[-282.91,189.72]
const sluiceFlow={value:0}
function timberFrame(parent,mat,shape=cube){
 const list=[]
 return {
   add(u,y,v,w,h,d,rx=0,ry=0,rz=0,tone=0xffffff){
     dummy.position.set(u,y,v);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix()
     list.push([dummy.matrix.clone(),tone])
   },
   end(){
     const group=new T.InstancedMesh(shape,mat,list.length)
     list.forEach(([m,c],i)=>{group.setMatrixAt(i,m);group.setColorAt(i,new T.Color(c))})
     group.castShadow=group.receiveShadow=true
     parent.add(group)
     return group
   }
 }
}
function sluiceWater(parent,line,width,swirl=false){
 const vertices=[],uvs=[],triangles=[]
 let run=0
 for(let j=0;j<line.length;j++){
   const [h,z,w=1]=line[j]
   if(j)run+=hypot(h-line[j-1][0],z-line[j-1][1])
   for(let i=0;i<=8;i++){
     vertices.push((i/8-.5)*width*w,h,z)
     uvs.push(i/8,run)
     if(i&&j){
       let a=j*9+i
       triangles.push(a-10,a-9,a,a-10,a,a-1)
     }
   }
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 shape.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));shape.setIndex(triangles)
 const surfaceWater=flumeLight(swirl)
 return mesh(shape,surfaceWater,parent)
}
function raceLevel(z){return raceY+.0033*(z-130)}
function buildMill(){
 const root=groupAt(S,raceX,0,130)
 const y=10.31,wheel=groupAt(root,0,y,0)
 let oak=surface('weathered_planks',0xc69968)
 const stone=surface('rustic_stone_wall',0xad947a),iron=surface('rock_face_03',0x55504b)
 const timbers=timberFrame(root,oak),blades=timberFrame(wheel,oak)
 bit(wheel,coinShape,oak,.744,0,0,.307,4.962,.307).rotation.z=HALF
 for(let s of [-1,1]){
   bit(wheel,coinShape,iron,s*.928,0,0,.366,.153,.366).rotation.z=HALF
   for(let i=0;i<6;i++)blades.add(s*.805,0,0,.149,.138,3.24,i*PI/6)
   for(let i=0;i<30;i++){
     let a=tau*i/30
     blades.add(s*.823,1.644*cos(a),1.644*sin(a),.136,.319,.353,a,0,0,i%2?0xe8c6a1:0xffffff)
     blades.add(s*.91,1.645*cos(a),1.645*sin(a),.052,.077,.075,a,0,0,0x574635)
     blades.add(s*.813,1.127*cos(a),1.127*sin(a),.193,.113,.246,a,0,0,0xc6b7ac)
   }
 }
 for(let i=0;i<30;i++){
    let a=tau*i/30
    blades.add(0,1.624*cos(a),1.624*sin(a),1.589,.397,.054,a-.47,0,0,0xb9aa92)
    blades.add(0,1.49*cos(a),1.49*sin(a),1.587,.062,.341,a,0,0,0x8e7766)
 }
 blades.end()
 // Axle bearing, stone tailrace and the supports for the overhead trough.
 for(let s of [-1,1]){
   bit(root,cube,stone,s*1.345,8.734,0,.471,2.893,1.048)
   timbers.add(s*1.345,y-.191,0,.502,.18,1.18,0,0,0,0x99826d)
   for(let side of [-1,1]){
     timbers.add(s*1.345,y-.077,side*.412,.371,.58,.22)
     timbers.add(s*1.37,9.178,side*1.037,.137,2.481,.205,-side*.66)
   }
   timbers.add(s*1.36,y+.32,0,.394,.16,1.061)
   for(let k=0;k<7;k++){
     let v=-k*2.437-1
     bit(root,cube,stone,s*1.25,height(raceX+s*1.27,130+v)-.071,v,.342,.769,2.459)
   }
 }
 let end=57.619
 for(let j=0;j<16;j++){
   let v=(j+.5)*end/16,b=raceLevel(v+130),floor=height(raceX,v+130)
   timbers.add(0,b-.086,v,2.13,.164,end/16+.03,-.0033,0,0,0x9a8e7a)
   for(let s of [-1,1]){
     timbers.add(s*1.011,b+.142,v,.112,.441,end/16+.03,-.0033)
     timbers.add(s*.888,(b+floor)*.5-.2,v,.168,Math.max(.591,b-floor+.4),.194)
     timbers.add(s*1.084,b+.058,v,.105,.743,.175)
     if(j<10)for(let d of [-1,1])timbers.add(s*.896,b-.933,v+d*.638,.142,1.881,.155,d*.811)
   }
   timbers.add(0,b-.218,v,2.384,.149,.194)
 }
 // Intake and catwalk with a red cloth tied to the ladder.
 bit(root,cube,stone,0,11.96,57.45,2.75,1.288,1.22)
 bit(root,cube,0x352923,0,raceLevel(187)+.145,56.834,1.896,.391,.064)
 const at=sluiceZ-130
 let g=height(raceX+1.5,sluiceZ),h=raceLevel(sluiceZ)
 for(let s of [-1,1]){
    timbers.add(s*1.526,h-.164,at,.989,.117,3.347)
    timbers.add(s*1.119,h+.327,at-.997,.137,1.367,.217)
 }
 for(let s of [-1,1]){
    timbers.add(2.049,g+(h-g)*.5,at+.32*s,.123,h-g+.89,.123,0,0,.127)
 }
 for(let i=0;i<=12;i++)timbers.add(2.261-.039*i,g+.33*i,at,.133,.074,.686)
 const cloth=bit(root,new T.PlaneGeometry(.744,.553,7,6),surface("distressed_painted_planks",0xff4634),2.166,g+1.864,at-.31,1,1,1)
 cloth.rotation.set(0,HALF,.157);cloth.material.side=T.DoubleSide
 let p=cloth.geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,.051*sin(i*.911)+.032*cos(i*5))
 timbers.end()
 const gate=groupAt(root,0,h,at-.996)
 bit(gate,cube,oak,0,.271,0,2.092,.558,.111)
 bit(gate,cube,iron,0,.445,.06,2.158,.107,.043)
 let ring=loopAt(gate,0,.633,.009,.116,.03,0x35271e)
 ring.rotation.x=-.51
 const upper=sluiceWater(root,Array.from({length:87},(_,i)=>[raceLevel(187-(42*i/86))+.21,57-42*i/86]),1.912)
 const waterpath=Array.from({length:33},(_,i)=>[raceLevel(145.13-15.13*i/32)+.179,15.13-15.13*i/32])
 const lower=sluiceWater(root,waterpath,1.912)
 let trail=[]
 for(let k=0;k<=34;k++){
   let a=k*.091,r=1.818+.078*sin(k*.584)
   trail.push([k<5?12.349-.404*(k/5)**2:y+cos(a)*r,-sin(a)*r,.91+.057*cos(k*1.54)])
 }
 const foam=sluiceWater(root,trail,1.693,true)
 const run=sluiceWater(root,Array.from({length:46},(_,i)=>{
   let v=-1-i*.348
   return [height(raceX,130+v)+.126,v]
 }),2.29)
 bit(root,cube,stone,0,height(raceX,113.8)+.02,-16.64,2.881,.828,1.42)
 bit(root,cube,0x261d14,0,height(raceX,113.8)+.151,-15.915,1.947,.497,.067)
 const shower=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshLambertMaterial({color:0xd5ddd4,transparent:true,opacity:.53}),428)
 root.add(shower);shower.frustumCulled=false
 root.visible=false
 wall(raceX,159.8,2.46,58.65,4.68)
 wall(raceX,121.9,3.19,17.11,2)
 wall(raceX+1.941,sluiceZ,.77,3.06,3.74)
 const seat=groupAt(S,bankSeat[0],height(...bankSeat),bankSeat[1])
 bit(seat,cube,oak,0,.493,0,2.249,.128,.457)
 for(let s of [-1,1])bit(seat,cube,oak,s*.838,.153,0,.162,.593,.396)
 const book=groupAt(seat,.743,.579,.038)
 bit(book,cube,0x493025,0,.052,0,.174,.082,.257)
 bit(book,cube,0xdfc192,.01,.048,0,.162,.052,.245)
 book.rotation.y=.231
 wall(...bankSeat,2.29,.547,.58);seat.visible=false
 return {root,wheel,upper,lower,gate,foam,run,shower,seat,h,b:0,next:0}
}
const watermill=buildMill()
// One axle. Indoor and outdoor scenes tick separately, but the miller
// cannot shut off the current in one room and leave the wheel turning.
function millSpeed(t,dt){
 const live=t.stage>=2&&!t.shut&&!(time<watermill.latch)
 watermill.b=clamp(watermill.b+(live?1:-1)*dt*1.74)
 watermill.gate.position.y=watermill.h+watermill.b*.339
 watermill.wheel.rotation.x-=dt*watermill.b*.67
 sluiceFlow.value=watermill.b
 return watermill.b
}
function advanceMill(t,dt){
 const {root,seat,lower,shower,foam,run}=watermill
 seat.visible=dist(...bankSeat)<64
 root.visible=dist(raceX,148)<114
 if(!root.visible)return
 let live=millSpeed(t,dt)>.01,d=dist(raceX,130)
 lower.visible=live;shower.visible=foam.visible=live&&d<41;run.visible=live
 if(live&&d<39){
   for(let i=0;i<shower.count;i++){
     let n=((i*.05677+time*(1.157+.271*sin(i)))%1)
     dummy.position.set(.903*sin(64*i)+.261*n*cos(47*i),8.513+n*(1.949-n*2.58)*(.84+.29*sin(i*25)),-1.139-.723*n-.491*sin(i))
     dummy.scale.set(.011+.013*n,.038-.032*n,.021);dummy.rotation.set(-.521+n*1.39,0,0);dummy.updateMatrix()
     shower.setMatrixAt(i,dummy.matrix)
   }
   shower.instanceMatrix.needsUpdate=true
   if(d<34&&watermill.next<time){
     const v=.233*clamp(1-d/34)**2,pan=soundPlace(raceX,130)
     rustle(735,.542,v,.018,pan);rustle(1820,.622,v*.51,.041,pan)
     note(74,53,.23,v*.43,.07,pan,'triangle');watermill.next=time+.313
   }
 }
}


// A branch remains pinned if any of the branches on top crosses it. Aim along
// the actual branch rather than selecting its centre. Occlusion follows the pile.
const windJam=[
 [-.73,-.57,.751,-.783],[-.847,.451,.79,.762],[-.434,-.832,-.711,.69],
 [.817,-.82,.456,.695],[-.736,-.291,.554,.789],[-.847,.147,.863,-.478],
 [-.592,.743,.208,-.816],[-.417,-.77,.814,.51],[-.891,.267,.44,.49],
 [.821,-.149,-.21,-.606],[-.608,-.735,-.259,.075]
]
const allBranches=(1<<windJam.length)-1
function pinsBranch(mask,index){
 const [a,b,c,d]=windJam[index]
 for(let j=windJam.length-1;j>index;j--){
    if(mask&(1<<j))continue
    let [u,v,r,s]=windJam[j]
    const ccw=(a,b,c,d,f,g)=>(c-a)*(g-b)>(d-b)*(f-a)
    if(ccw(a,b,c,d,u,v)!==ccw(a,b,c,d,r,s)&&ccw(u,v,r,s,a,b)!==ccw(u,v,r,s,c,d))return j
 }
 return -1
}
function makeJam(){
 const tHeight=watermill.h+.193,b=workSurface(S,raceX,sluiceZ)
 b.work.position.y=tHeight
 const a=b.task
 a.kind='pickwood'
 let woodPieces=[],sprung=-1,wobble=0
 const gripping=wetHands(b.work)
 const strata=[0,0,1,1,2,3,4,5,5,5,4]
 let last=-1,misses=0,drawn=0,raised=0,take=false,drag=false,earned=0
 const target=new V()
 const local=new V(),line=new V()
 for(let [j,[u,v,c,d]]of windJam.entries()){
    const w=(u+c)*.5,l=(v+d)*.5,h=.041+strata[j]*.067+.008*sin(j*2.62),angle=Math.atan2(c-u,d-v),r=hypot(c-u,d-v)*.5
    let part=groupAt(b.work,w,h,l)
    part.rotation.y=angle
    const cut={part,h,w,l,spine:driftBranch(part,j,r),zeit:0}
    woodPieces.push(cut)
    let reach=a.area('pin'+j,w,h,l,.1,r,()=>{
       const t=tale('grist')
       let held=pinsBranch(t.lifted||0,j)
       line.set(a.hand.x,a.hand.y,.384).unproject(C).sub(C.position).normalize()
       local.copy(C.position).addScaledVector(line,(b.work.position.y+h-C.position.y)/line.y).sub(b.work.position)
       const at=clamp(.5+((local.x-w)*sin(angle)+(local.z-l)*cos(angle))/(2*r),.101,.899)
       gripping.pick(cut,time,at,held!==-1);a.until=time+.412
       drag=false
       if(held!==-1){
         sprung=held;wobble=time;impact(174)
         misses++
         if(!listening()){
            if(misses>4&&!recentlySaid('rackLittle',34))converse('rackLittle')
            else if(last===j&&misses>2)converse('burrHeavy','burrWrong')
            else if(last===j)converse('grTwo')
            else if(t.mis)converse('burrStill')
            else speech('grCatch')
         }
         t.mis=true;last=j;return
       }
       t.lifted=(t.lifted||0)|(1<<j)
       rustle(541,.37,.204);impact(117,.3)
       cut.zeit=time;earned++
       if(!listening()&&t.lifted!==allBranches){
          if(misses&&last===j)say('rackCatch')
          else if(earned===1)say('rackEasy')
          else if(earned===3)say('rackDrop','rackBoth')
          else if(earned===5&&!journey.kits.line&&at<.39)say('rackFirst','rackClimb')
          else if(earned===8)say('rackWatch','rackAnswer')
       }
       if(t.lifted===allBranches){
          take=false
          drawn=time
          converse('grTurn')
       }
       a.until=time+.476;saveWalk(true)
    },()=>!(tale('grist').lifted&(1<<j)))
    reach.hit=(x,z)=>{
      let m=abs(x*cos(angle)-z*sin(angle)),p=Math.max(0,abs(x*sin(angle)+z*cos(angle))-r)
      return hypot(m,p)/.103-.015*j
    }
 }
 a.area('hook',1.578,-.272,-.113,.181,.876,()=>{
    take=true;drag=!!(holding||keys.KeyE)
    target.set(1.347,.261,-.315)
    impact(179);rustle(519,.304,.117)
    if(!recentlySaid('rackHand',21))converse('rackHand')
 },()=>!take&&!journey.kits.line&&!drawn)
 a.undo=()=>{take=drag=false;gripping.reset()}
 a.area('iron',0,.447,-.987,.201,.172,()=>{
    const t=tale('grist')
    if(t.lifted!==allBranches){impact(119);if(!listening())converse(t.mis?'rackLate':'grEase');return}
    gripping.reachGate();raised=time;watermill.latch=time+.312
    nextBeat('grist',2,['burrRise','burrAll','grGo','grInside'],'The mill door')
    impact(155,.251);rustle(1737,.734,.176,.278)
    a.leave(2.194)
 },()=>tale('grist').stage===1)
 a.onStart=()=>{
   const t=tale('grist')
   a.from=[x,z,yaw,pitch]
   gripping.reset();drawn=raised=0;last=-1;misses=0
   take=drag=false;earned=0
   if(!t.lifted)converse('grTop',recentlySaid('grEase')?null:'grEase')
   if(t.lifted!==allBranches&&journey.kits.line&&!t.hookOwner){
     t.hookOwner=true
     converse('rackBorrow','rackFerry','rackRecognize','rackTurn')
   }else if(!t.lifted&&!journey.kits.line&&!recentlySaid('rackLook'))converse('rackLook')
   else if(t.lifted===allBranches)speech('grTurn')
   for(let i=0;i<3;i++)impact(148,i*.18,.076)
   woodPieces.forEach((p,i)=>{p.part.visible=!(t.lifted&1<<i);p.zeit=0})
   if(t.lifted===allBranches)drawn=time-.554
 }
 a.onEnd=()=>{
    gripping.reset()
    watermill.latch=0
    woodPieces.forEach(({part},i)=>{part.visible=!(tale('grist').lifted&1<<i)})
 }
 a.hint=()=>{
    if(tale('grist').lifted===allBranches){
       if(!recentlySaid('burrBoth'))converse('burrBoth')
       return 'Pull the iron ring on the gate.'
    }
    if(!recentlySaid('burrWrong'))converse('burrWrong')
    return 'Look for an unbroken stick on top. A stick that moves is pinning down the one you tried.'
 }
 a.camera=()=>{
   const v=smooth(a.t/.76)
   const close=drawn?smooth((time-drawn-.239)/.768):0
   const pull=raised?smooth((time-raised-.188)/.62):0
   const atGate=raised?smooth((time-raised)/.311):0
   const over=close+(1-close)*atGate
   let s=tableScale(a,1+.414*v-.376*over,68+3*over,1.161)
   C.position.set(raceX+(1-v)*2.417,tHeight+1.74*s-2.496*(1-v)-.861*over+.234*pull,sluiceZ+1.012*s-1.431*over)
   C.rotation.set((-.994+.398*over+.115*pull)*v,1.254*(1-v),0);C.updateMatrixWorld(true)
 }
 a.update=dt=>{
    if(a.t<.806)a.until=time+.04
    let t=tale('grist')
    advanceMill(t,dt)
    a.status=t.stage!==1?'':t.lifted===allBranches?'Lift the gate':'Lift the loose branches'
    woodPieces.forEach(({part,h,w,l,zeit},i)=>{
      let point=zeit?smooth((time-zeit-.117)*2.324):0
      const mark=snagShade[i]
      if(point>.12||!part.visible){mark.set(17,17,19,19)}
      else mark.fromArray(windJam[i])
      if(t.lifted&(1<<i)&&(!zeit||point===1)){part.visible=false;return}
      if(!part.visible)return
      let e=sprung===i?Math.max(0,1-(time-wobble)*1.38):0
      const sway=.013*cos(time*4.1+i)+.014*sin(time*2.38+i)
      part.position.y=h+.073*e*abs(sin(24*time))+.49*point+.006*sin(time*4.76+i)
      part.position.x=w+1.96*point**2
      part.position.z=l+.048*point
      part.rotation.z=.233*point+e*.132*sin(time*21)+sway*.143
      part.rotation.x=-.288*point+e*.217*sin(time*18)+sway*.131
    })
    let point=null
    if(take&&!drawn){
       const piece=a.hover
       const i=piece?.name.startsWith('pin')?+piece.name.slice(3):-1
       const h=i===-1?.314:woodPieces[i].h+.094
       line.set(a.hand.x,a.hand.y,.384).unproject(C).sub(C.position).normalize()
       local.copy(C.position).addScaledVector(line,(b.work.position.y+h-C.position.y)/line.y).sub(b.work.position)
       local.x=clamp(local.x,-.98,1.611);local.z=clamp(local.z,-.882,.85)
       target.lerp(local,1-Math.exp(-dt*18.36))
       point=target
       if(drag&&!holding&&!keys.KeyE){
          drag=false
          if(i>=0&&time>=a.until)piece.fn()
       }
    }
    a.grip=take
    gripping.animate(time,watermill.b,point)
 }
 return b
}
const climbGate=makeJam()
climbGate.work.visible=false
function byTheWater(t){
 let a={kind:'pause',from:[x,z,yaw,pitch]}
 a.onStart=()=>{
   travelTo(bankSeat[0],bankSeat[1],-.207,-.087)
   if(!t.complete){
     resolve('grist','His book. Every Sunday he finished his work and read alone until sunset. Now there’s a seat by the water where I can sit a while, too.',null,'grTime','grBook','grBook2')
   }else speech('grQuiet')
 }
 a.tick=dt=>{
    advanceMill(t,dt)
    C.position.set(x,height(x,z)+1.263+.316*(1-smooth(a.t/1.48)),z-.1)
    C.rotation.set(pitch,yaw,0)
    action=()=>endActivity(true)
 }
 a.hint='Take a moment. Look downhill. Stand with Space.'
 startActivity(a)
}


function putGrist(a,base,t){
 const rig=setOfStones(base)
 const rod=tendingRod(base,rig)
 const meal=mealBin(base,rig)
 const wheat=shakingWheat(base,rig)
 const mine=tableArm(base),teacher=tableArm(base,'palm',true,{pale:true,coat:0x544632})
 const touch=handOnTable(base)
 const p=new V(),elbow=new V()
 const sack=groupAt(base)
 const pin=groupAt(base)
 t.portion??=0
 let setBack=-10,effort=0,remind=0,resetTime=0,beat=0,held=0,press=0
 let feed=.5,request=.5,done=t.rest||0,running=false,soundAt=0,rattle=0
 let aid=0,pass=0,reach=-10,sample=-10,again=false,pour=0
 const tolerance=()=>.117+Math.min(.059,(t.attempts||0)*.016)
 // Give the two-handed lift its own time before the feed challenge
 // begins. Both grips, the camera and the moving wheat use the same
 // clock. Keep the lever, hints and grinding on wall time.
 const untilRunning=1.986*sackTempo
 const opening=()=>{
    if(!t.stage)stories.grist.say(t,'hugh')
    else if(t.stage===1)speech('grWhere')
    else if(t.stage===2)beginGrist(t)
    else if(t.stage===3&&(t.portion||!recentlySaid('grTry')))converse(t.portion?'grNext':'grTry')
    else if(t.stage===4)speech('grPath')
    else if(t.complete&&t.hookOwner&&!t.bargain){t.bargain=true;converse('rackReturn','rackKeep','rackWord')}
    else if(t.complete&&!recentlySaid('burrAfter'))converse('burrAfter','burrAfter2','burrAfter3')
 }
 a.view=true
 a.camera=()=>{
    const age=(time-resetTime)/sackTempo
    const lift=running?smooth(age/.466):0
    const follow=running?smooth((age-.462)/.569):0
    const close=running?smooth((age-1.91)/.65):1-smooth((time-setBack-.18)/.45)
    const lean=smooth((time-sample)/.466)*smooth((2.832-time+sample)/.721)
    // Reach under the sack, then step across to the handle as the grain
    // comes through. In the close view the board itself fills the frame.
    const across=lift*(1-close)
    const d=tableScale(a,1.597-.203*close-.176*across-.475*lean,53+(20.76-5.51*follow)*across+5*close,1)
    const back=t.reversed?1-t.portion:Math.min(t.portion,1)
    const rear=(back?0:.184)*(1-follow)
    C.position.copy(base.position).add(p.set(.533*close-(1.016-.414*follow)*across-.232*lean,
       .441+.955*d+(-.514+.493*follow)*across-.392*close-.475*lean,1.567*d-.839*close-(1.019+rear+.016*follow)*across-.613*lean))
    C.rotation.set(-.562-.517*close+(-.139+.387*follow)*across-.441*lean,.031-.031*close-.146*across*follow,0)
    C.updateMatrixWorld(true)
 }
 a.onStart=()=>{
    reach=sample=setBack=-10
    opening()
 }
 a.onEnd=()=>{
    if(running){running=false;t.rest=done}
    mine.off();teacher.off();touch.off()
    aid=pass=press=held=0;sample=reach=-10
    a.update(0)
 }
 a.hint=()=>{
   if(t.stage!==3)return optionalCopy('grist')
   if(!running)return 'Tip an open sack on the left into the hopper.'
   if(!aid){
      aid=Math.max(time,resetTime+untilRunning);pass=0
      if(!recentlySaid('burrHelp',12))converse('burrHelp')
   }
   return 'Follow Hugh’s hand. A and D or drag the handle. When the stones squeal, move right. If they knock, move left.'
 }
 a.grinding=()=>({running,feed,request,done,effort,aid,sample,pass,press,pour})
 function first(which){
    if(t.stage!==3){opening();return}
    if(which){
       t.reversed=!t.reversed
       if(!t.attempts)converse('burrSlip')
    }
    if(!recentlySaid('burrLift')&&!t.portion&&!t.attempts)converse('burrLift')
    else if(t.rest&&!recentlySaid('burrHard'))converse('burrHard')
    else if(t.portion&&t.reversed&&!recentlySaid('burrDust2'))converse('burrDust','burrDust2')
    t.shut=false;running=true;done=t.rest||0
    feed=request=.5;effort=remind=aid=pass=pour=0;press=held=0
    sample=reach=-10;again=false;resetTime=time
    a.until=time+1.883*sackTempo
    impact(167);rustle(819,1.054,.264,.211);rustle(1457,.948,.407,.828*sackTempo)
 }
 a.part('flour',sack,.257,()=>first(false),()=>!running&&t.portion<2)
 a.part('secondSack',pin,.251,()=>first(true),()=>!running&&!t.portion)
 const ready=()=>!running&&t.stage>=2
 a.area('skirt',-.369,.204,.188,.381,.147,()=>{
    impact(112,.044,.063)
    if(!recentlySaid('burrOpen'))converse('burrOpen','burrOpen2','burrOpen3')
 },ready)
 a.area('hopper',-.449,.944,-.197,.322,.312,()=>{
    if(!recentlySaid('burrShort'))converse('burrShort','burrShort2','burrShort3')
 },ready)
 a.area('shoe',-.379,.528,-.101,.288,.154,()=>{
    if(!recentlySaid('burrTap'))converse('burrTap','burrTap2','burrTap3')
 },ready)
 a.area('meal',-.34,.138,.544,.313,.174,()=>{
    if(!t.portion&&!t.rest){
       if(!recentlySaid('burrBlank'))converse('burrBlank')
       return
    }
    sample=time;rustle(840,.579,.33,.275)
    if(!t.sample){
       t.sample=true;converse('burrFeel','burrFeel2','burrFeel3')
    }else if(!recentlySaid('burrSad'))converse('burrSad','burrSad2')
 },ready)
 function pull(){
    if(!running){
       if(!recentlySaid('burrCount'))converse('burrCount','burrCount2')
       return
    }
    if(time-resetTime<untilRunning)return
    reach=time
    feed=clamp(.5+(a.pointer.x-.598)/.858)
 }
 a.area('arm',.598,.227,.118,.606,.419,pull,()=>t.stage>=2)
 a.workY=.224
 function speakWhileWorking(now){
    if(!t.portion){
       if(now>5.821&&!t.millStory&&!listening()){
          t.millStory=true
          converse('burrQuestion','burrNo','burrNo2','burrHis','burrDriver')
       }
    }else if(t.millStory&&!t.askDriver&&now>3.61&&!listening()){
       t.askDriver=true
       converse('burrOrder','burrOrder2','burrBook')
    }else if(done>.674&&!t.heard&&!listening()){
       t.heard=true
       say('grClose')
    }
 }
 function tend(dt,now){
    let input=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
    if(input)feed=clamp(feed+input*dt*.731)
    else if((holding||keys.KeyE)&&(a.hover?.name==='arm'||time-reach<.169))pull()
    const j=t.portion
    const burst=j?.143*sin(now*1.574)*cos(now*.536)+.043*sin(now*2.072):0
    request=clamp(.5+(.246*sin(now*(j?.829:.518))+.127*sin(now*.261)+burst)*smooth(now*.37),.084,.916)
    if(aid){
       const t=time-aid
       pass=smooth(t/.464)*smooth((6.781-t)/.72)
       feed+=(request-feed)*(1-Math.exp(-dt*pass*27))
       if(t>=6.781){
          if(!listening())converse('burrHelp2')
          aid=pass=0
       }
    }
    let err=feed-request,amount=abs(err),bad=amount>tolerance()
    if(time>soundAt){
       let excess=clamp((amount-.047)*4),vol=.044+excess*.048
       if(err<-.092)note(738+184*excess,945+143*excess,.262,vol*.22,.05,.08,'triangle')
       else if(err>.096)impact(67,.078,vol,.091)
       else note(144,119,.17,.019)
       rustle(184+484*clamp(1-err*2),.29,.128)
       soundAt=time+.277
    }
    if(bad){
      effort=clamp(effort+dt*(.078+.406*amount))
      remind+=dt
      if(remind>1.097&&!listening()&&time>rattle){
         if(t.attempts>1&&!recentlySaid('burrGuide',64))converse('burrGuide')
         else speech(err>0?'grThick':'grThin')
         rattle=time+7
      }
    }else{
      if(!again&&remind>1.281&&err>0&&!listening()){
         say('burrSpot');again=true
      }
      effort=clamp(effort-dt*.246)
      remind=0
      done=clamp(done+dt/(j?22:17))
      speakWhileWorking(now)
    }
    if(effort===1){
       t.shut=true;setBack=time;running=false;t.attempts++;t.rest=Math.max(0,done-.196);done=t.rest
       impact(107,.068,.141,.224)
       converse('grTorn');saveWalk(true)
    }else if(done===1){
       setBack=time;running=false;t.rest=0;done=0;t.portion++;impact(124)
       // Keep the end of his father's story audible, even on a fast run.
       if(t.portion===1){
          nextBeat('grist',3);converse('grNext')
       }else{
         nextBeat('grist',4,[],'A seat above the water')
         converse('grBoy','grRead','grWell','grSit','grPath')
         a.leave(2.348)
       }
    }
 }
 a.update=dt=>{
    const active=a===activity,now=time-resetTime
    if(running&&active&&now>=untilRunning)tend(dt,now-untilRunning)
    const work=running&&now>=untilRunning
    const power=t.stage>1?sluiceFlow.value*(work?clamp(.82+.673*(request-feed),.31,1.29):.188):0
    if(time>beat&&power>.25){beat=time+.186/power;impact(101,.014,.048,.097)}
    rig.crank(dt,power,feed)
    const hand=rod.read(feed,request,tolerance(),effort)
    const rate=clamp(.384+.73*feed,.21,.99)
    const loading=now/sackTempo
    wheat.update(loading,t,running,done,feed,rate)
    sack.position.copy(wheat.stocks[t.reversed?1-t.portion:Math.min(t.portion,1)]?.at||wheat.stocks[0].at)
    pin.position.copy(wheat.stocks[t.reversed?0:1].at)
    sack.position.y=pin.position.y=.467
    pour=running?clamp((loading-.834)/.877):0
    const fill=.5*(t.portion+done)
    meal.update(fill,dt,running&&loading>1.376,rate)
    mine.off();teacher.off();touch.off()
    if(active){
       let amount=running?smooth((loading-2.206)/.312):0
       held=dt?held+clamp(amount-held,-2.97*dt,4.19*dt):amount
       if(held>.041){
          hand.y+=.048*pass+.033*(1-held)
          hand.x+=.062*(1-held)
          hand.z+=.461*(1-held);hand.x+=.162*(1-held)
          mine.show(hand,-.091,.279-.219*feed,.149,
             elbow.set(.861+feed*.232,.346,1.725),null,-.119)
       }
       if(running&&pass>0){
          p.copy(hand);p.y-=.063
          p.z-=1.06*(1-pass);p.x+=.473*(1-pass)
          teacher.show(p,.117,PI-.39,1.407,
             elbow.set(1.067+feed*.328,.478,-.581),new V(.048,.01,-.075))
       }
       if(!running&&time-sample<2.6){
          const age=time-sample
          let down=smooth(age/.505)*smooth((2.61-age)/.633)
          let up=smooth((age-.658)/.59)
          p.set(-.283+.175*up,.084+.051*fill+.245*up,.464+.175*up)
          touch.show(p,down,.632+.343*cos(age*9),-.39,.046,.148,-.102)
       }
    }
    press=held
    a.grip=running
    a.status=t.stage!==3?'':running?(work?('A / D    ·    '+(effort>.61?feed<request?'More grain':'Ease off':(t.portion===0?'First sack':'Second sack')+'   '+Math.round(done*100)+'%')):''):'Tip in a sack'
 }
}

function beginGrist(t){
 nextBeat('grist',3,['grBag','grSize','grFamily','grSunday','grTaught','grLay','grBell','grEars','grTry'],'The millstones')
}
episode('grist','A Sunday of his own','hugh',{
 where:t=>t.stage===1?[raceX+2.22,sluiceZ,'Red cloth on the ladder']:t.stage===2||t.stage===3?'mill':t.stage===4?[...bankSeat,'The seat at the end of the trough']:'hugh',
 note:t=>[
   'Something has brought the big wheel on the mill to a stop.',
   'The ladder is on the far side of the mill. Climb up at the red cloth. Free the sticks lying on top before you pull at the ones underneath.',
   'The wheel is turning. Go inside the stone mill and speak to Hugh.',
   'Two sacks of wheat. Keep the iron pointer between the chalk marks on the wooden arm. A squeal means feed more. A knock means slow down.',
   'Follow the trough up the hill. A book marks a place to sit at the very end.'
 ][t.stage],
 say(t){
   if(!t.stage)nextBeat('grist',1,['grStop','grStone','grArm','grStep','grWhere','grEase'],'Behind the mill')
   else if(t.stage===1)speech('grWhere')
   else if(t.stage===2&&room==='mill')beginGrist(t)
   else speech(t.stage===2?'grInside':t.stage===3?'grBell':'grPath')
 },
 again:['grBide'],
 tick(t,dt){
   advanceMill(t,dt)
   climbGate.work.visible=watermill.root.visible&&t.stage<2
   if(!watermill.root.visible)return
   if(t.stage<2&&dist(raceX+2.212,sluiceZ)<3.073){
     reach(raceX+2.192,height(raceX+2.05,sluiceZ)+1.834,sluiceZ,.882,()=>{
        if(!t.stage)nextBeat('grist',1)
        beginBench(climbGate)
     })
   }
   if(dist(...bankSeat)<2.819){
      reach(bankSeat[0],height(...bankSeat)+.519,bankSeat[1],.74,()=>{
        if(t.stage>=4)byTheWater(t)
        else speech('grQuiet')
      })
   }
 }
})
registerRoom('mill','grist','hugh',putGrist,'corn',{
 intro(t){
    if(t.stage===2)beginGrist(t)
    else stories.grist.say(t)
 },
 onReturn(){speech('grStop2')},
 furnish(b,env){
   const {scene,block,contact}=env
   let big=groupAt(scene,3.321,1.45,.04)
   block(3.38,.044,1.769,2.917);contact(3.38,.044,2.02,4)
   const oak=surface('weathered_planks',0xc99866)
   let wheel=groupAt(big)
   bit(wheel,coinShape,oak,0,0,0,.28,2.861,.28).rotation.z=HALF
   let spokes=timberFrame(wheel,oak)
   for(let i=0;i<30;i++){
     let k=tau*i/30
     spokes.add(0,1.19*cos(k),1.19*sin(k),.346,.216,.259,k)
     spokes.add(-.147,1.243*cos(k),1.243*sin(k),.365,.115,.107,k,0,0,0x7b5033)
     if(i<5)spokes.add(0,0,0,.169,.158,2.306,k*3)
   }
   spokes.end()
   let gear=groupAt(big,-.574,1.17,-.01)
   bit(gear,coinShape,oak,0,.17,0,.088,1.41,.09)
   for(let side of [-1,1])bit(gear,coinShape,oak,0,side*.219,0,.333,.131,.334)
   for(let i=0;i<8;i++)bit(gear,coinShape,0x895326,.289*sin(i*PI/4),0,.289*cos(i*PI/4),.046,.372,.048)
   b.turnGears=dt=>{
     wheel.rotation.x+=dt*.676;gear.rotation.y=wheel.rotation.x*30/8
   }
 }
})

