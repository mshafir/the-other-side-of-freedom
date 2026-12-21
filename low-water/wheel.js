
// A chalk line on the work, then the smith's iron. The saw and iron do not
// share a timer. The carpenter can lift the saw to negotiate each turn.
const curves=[
 [[-.81,.171],[-.64,.102],[-.48,.047],[-.16,-.024],[.1,-.038],[.44,-.022],[.68,.046],[.81,.088]],
 [[-.814,.114],[-.54,-.053],[-.37,-.107],[-.18,-.132],[-.158,.017],[-.027,.014],[.003,-.137],[.179,-.128],[.416,-.084],[.81,.134]],
 [[-.812,.133],[-.63,.01],[-.59,-.196],[-.45,-.22],[-.42,-.068],[-.248,-.123],[.004,-.174],[.198,-.134],[.328,-.027],[.483,-.026],[.556,-.154],[.643,-.076],[.813,.149]]
]
function lerpCurve(line,k){
 let t=clamp(k)*(line.length-1),index=Math.min(line.length-2,Math.floor(t))
 const [a,b]=line[index],[u,v]=line[index+1]
 return [a+(u-a)*(t-index),b+(v-b)*(t-index)]
}
function bowSaw(a,table,t){
 const bed=closeWork(a,table,.538,{h:.769,z:.425,down:.714,fov:71,aspect:1.641,front:.044,limit:1.081})
 const {parent}=bed
 a.workY=.468*bed.size+.004
 a.linePoint=(u,v)=>bed.at(u,.468,v)
 const {frame,rod}=narrowSaw(parent)
 const planks=curves.map((c,i)=>wheelBlank(parent,c,i))
 const hand=tableArm(table,'grip',true)
 const elbow=new V(),fist=new V(),heldAt=new V()
 crookBench(parent)
 const guide=inkPlate(parent,0,.47,-.036,1.76,.722,()=>{},1380,571,{transparent:true,depthWrite:false})
 let gripped=false,last=0,fresh=0,ct=0,across=0,held=false
 let now=clamp(t.cutAlong||0),fall=-10,flung=-1,heft=0,angle=0,aiming=false
 t.cuts??=0
 const shavings=[]
 for(let i=0;i<22;i++){
  const c=loopAt(parent,0,.131,0,.005+rand()*.012,.002,i%2?0xd1a166:0xe8c483,3.567)
  c.visible=false;shavings.push(c)
 }
 function mark(){
   let points=curves[Math.min(t.cuts,2)]
   guide.redraw((g,w,h)=>{
     g.clearRect(0,0,w,h);g.translate(w*.5,h*.5+.036*w/1.76)
     function stroke(color,weight,amt){
       g.beginPath();g.lineWidth=weight;g.lineCap=g.lineJoin='round'
       g.strokeStyle=color
       for(let i=0;i<=Math.ceil(amt*125);i++){
          let [u,v]=lerpCurve(points,Math.min(amt,i/125))
          g.lineTo(u*w/1.76,v*h/.722)
       }
       g.stroke()
     }
     g.globalAlpha=.67
     stroke('#76502b',21,1);stroke('#fff7d4',14,1)
     g.globalAlpha=1
     if(now>0){stroke('#95623a',18,now);stroke('#382010',6,now)}
     // Grainy chalk dust at the bend. All marks live on the wood.
     g.globalCompositeOperation='destination-out'
     fleck(g,w,h,10645)
   })
 }
 mark()
 function release(){gripped=false;aiming=false;held=false}
 function grip(handle=false){
   if(gripped){release();return}
   gripped=true;fresh=time;held=holding||keys.KeyE
   aiming=handle;across=now
   a.feel(227)
 }
 const blade=bed.part('handle',rod,.111,()=>grip(true),()=>!gripped,.543)
 blade.hit=(u,v)=>Math.hypot(u/blade.r,v/(bed.size*.185))
 bed.area('saw',0,.468,-.022,.988,.443,()=>{
   const p=bed.cursor()
   if(gripped||hypot(p.x-frame.position.x,p.z-frame.position.z)<.146)grip(false)
   else label('Pick up the saw at the end of the cut.')
 })
 a.onStart=()=>{
   now=clamp(t.cutAlong||0);fall=-10;flung=-1;mark()
   for(let o of shavings)o.visible=false
   if(t.stage===2)converse(now>.006?'rimAgain':'rimFollow')
   else a.leave(.61)
 }
 a.status=()=>t.cuts>=3?'Three curves cut':(gripped?'Draw along the chalk    ·    E   release':'E   Grip the saw on the cut')+'    ·    '+(t.cuts+1)+' / 3'
 a.hint='Point at the saw, then tap E. Trace the pale line to the right. Slow down on bends. Pick up the cut again at the saw.'
 a.undo=release
 a.onEnd=()=>{release();a.grip=false;hand.off();heft=0
   t.cutAlong=t.cuts<3?now:0}
 a.update=dt=>{
   const p=bed.cursor()
   if(held&&!holding&&!keys.KeyE){
     if(now-across>.03)release()
     else held=false
   }
   const elapsed=time-fall
   for(let [i,k]of planks.entries()){
      const current=i===Math.min(2,t.cuts),apart=i===flung
      k.g.visible=current||apart&&elapsed<.471
      if(!k.g.visible)continue
      const off=clamp(elapsed/.411)
      k.waste.position.y=apart?-.349*off*off:0
      k.waste.position.z=.264+(apart?.382*off:0)
      k.waste.rotation.x=apart?.591*off:0
      k.g.position.z=apart?0:-.526*(1-smooth((elapsed-.224)/.346))
      k.g.position.y=apart?0:.077*(1-smooth((elapsed-.224)/.346))
      if(apart&&!current)k.g.position.x=1.762*smooth((elapsed-.213)/.265)
      else k.g.position.x=0
   }
   guide.visible=t.cuts<3&&elapsed>.397
   if(t.cuts<3)guide.position.z=planks[t.cuts].g.position.z-.036
   const points=curves[Math.min(2,t.cuts)]
   let [u,v]=lerpCurve(points,now)
   if(aiming&&hypot(p.x-u,p.z-v)<.143){aiming=false;fresh=time}
   if(gripped&&!aiming&&dt&&t.cuts<3&&time-a.until>0){
     let d=hypot(p.x-u,p.z-v)
     let best=d,next=now
     for(let i=1;i<=19;i++){
       let f=now+i*.004,[m,n]=lerpCurve(points,f)
       let k=hypot(m-p.x,n-p.z)
       if(k<best){best=k;next=f}
     }
     let tol=.084+.012*Math.min(4,Math.floor(t.attempts/3))
     if(next>now&&best<tol){
       t.cutAlong=now=clamp(next)
       mark()
       if(time-last>.067){
         let o=shavings[ct++%shavings.length]
         o.visible=true;o.position.set(u+j(.047),.476,v+.047+j(.064));o.rotation.z=j(3)
         rustle(824+rand()*780,.13,.156);last=time
       }
       fresh=time
     }else if(d>.142&&time-fresh>.119){
       release();t.attempts++
       if(t.cuts===2&&now>.24&&now<.8&&!spoken.has('rimNail'))say('rimNail')
       else if(t.attempts%4===1)converse('rimLost')
     }
     if(now>=.984){
       release();impact(156);impact(134,.376,.074);fall=time;flung=t.cuts;t.cuts++;t.cutAlong=0;a.until=time+.56
       if(t.cuts===3){
         for(let o of shavings)o.visible=false
         nextBeat('forge',3,['rimDone'],'Set the iron at the smith’s')
         a.leave(1.02)
       }else{
         speech(...(t.cuts===1?['rimGood','rimShift']:['rimLast']))
         now=0;mark()
         for(let o of shavings)o.visible=false
         saveWalk(true)
       }
     }
   }
   a.grip=gripped
   const [du,dv]=lerpCurve(points,now+.018)
   const target=now>=.994?0:Math.atan2(v-dv,du-u)
   angle+=normTurn(target-angle)*(1-Math.exp(-17*dt))
   const moving=gripped&&!aiming&&time-fresh<.134
   const jolt=moving?.095*sin(34.2*time):0
   frame.visible=t.cuts<3&&elapsed>.376
   frame.position.set(u,.441+jolt,v)
   frame.rotation.y=angle*.106
   rod.rotation.y=angle*.894
   // Let go where the cut ended. The next blank can slide in
   // underneath while the hand is coming back to the left side.
   const grasping=gripped&&frame.visible
   heft=clamp(heft+dt*(grasping?4.06:-3.84))
   if(heft>.011&&activity===a){
      if(grasping){
         // The saw sits proud of the blank. Its bed has both a scale
         // and a translation, so use the actual centre of the handle.
         rod.localToWorld(heldAt.set(0,.536,0))
         table.worldToLocal(heldAt)
      }
      const ease=1-smooth(heft)
      fist.copy(heldAt)
      fist.y+=.046*ease;fist.z+=.522*ease;fist.x-=.273*ease
      elbow.set(-.549+fist.x*.411,.462,.638)
      hand.show(fist,0,clamp(-.739-.596*fist.x+.126*angle,-1.21,-.327),0,elbow)
   }else hand.off()
 }
}

function setTire(a,parent,t){
 const hub=ashWheelAt(parent),bands=[]
 const palm=tableArm(parent,'palm')
 const hand=new V(),elbow=new V()
 const bellows=smallBellows(parent)
 const coolPan=quenchPan(parent)
 const hammer=swageTools(parent)
 let order=[0,4,2,6,1,5,3,7],smash=-10,pump=-3,water=-10,ran=false
 // Let the next click land during the recovery of a blow. The hand
 // still finishes the stroke. Retain only one intended tool, tied to
 // its original location even if the pointer leaves the pin.
 let nextTouch=null
 a.duringStroke=item=>{
   const quench=item.name==='water'&&t.set===8
   if(nextTouch||!quench&&a.until-time>.254)return
   if(quench||t.set<8&&(item.name==='air'||item.name==='iron'+order[t.set]))nextTouch=item
 }
 let active=-1,temp=.31,airHeld=false,prior=0,hit=.24,handDown=0
 a.forge={get temp(){return temp},get pump(){return pump},get smash(){return smash}}
 function blow(){
   if(time-pump<.32||t.set>=8)return
   if(!ran){hammer.take();active=-1;a.until=time+.316}
   ran=true
   temp=clamp(temp+.207)
   pump=time;airHeld=holding||keys.KeyE;rustle(550,.56,.248)
   if(airHeld&&temp>=.497&&temp<.936&&!listening())say('ironHold')
 }
 function strike(i){
   if(t.set>=8||t.stage!==3)return
   if(temp<.498){say('hotCold');impact(249);return}
   if(temp>.944){say('hotBurn');return}
   if(i!==order[t.set]){say('hotMove');return}
   active=i;smash=time
   hit=hammer.strike(i,t.set===7)
   impact(533,hit,.09,.251);impact(1024,hit+.012,.054,.319);rustle(1847,.38,.11,hit)
   a.until=time+hit+.072
   t.set++;temp-=.064
   if(t.set===8){a.until=time+hit+1.022;speech('hotDunk')}
 }
 function cool(){
   if(time-water<1.57)return
   const wait=.232*handDown
   prior=temp;water=time+wait;a.until=water+1.794
   rustle(1287,.864,.31,.683+wait);cue(alternateCue('splash',5),.324,.42,1.165,.576+wait)
   temp=.018;ran=airHeld=false
   if(t.set<8&&prior>.393&&!listening())say('ironWater')
   if(t.set===8){
    journey.kits.edge=true
    nextBeat('forge',4,['hotRight','hotPay'],'A keen blade   ·   Daniel at the change of horses')
    a.leave(1.852+wait)
   }
 }
 t.set??=0
 for(let i=0;i<8;i++){
   const piece=tireBand(hub,i)
   bands.push(piece)
   a.part('iron'+i,piece.nailhead,.139,()=>strike(i))
 }
 // In the tall overview the far rim was more than a metre away.
 // Work from the edge of the bench, and shift over the water only
 // after the player has picked it up. Keep the targets still for aim.
 a.camera=()=>{
    const pour=prefs.still?0:smooth((time-water+.07)/.36)*(1-smooth((time-water-1.22)/.531))
    const d=tableScale(a,1.706,80.94,1.026)
    C.position.set(parent.position.x-.026+.229*pour,
       parent.position.y+.879*d+.173*pour,parent.position.z+.198*d)
    C.rotation.set(-1.323,0,0);C.updateMatrixWorld(true)
 }
 a.area('air',.579,.183,.257,.173,.236,blow)
 a.area('water',.628,.238,-.277,.176,.179,cool)
 a.hint='Pump the bellows on the right until the metal is orange. Hit the raised brass pin, then the one opposite. After all eight, use the water.'
 a.onStart=()=>{if(t.stage===3)converse('hotFeed','hotStrike');else a.leave(.63)}
 a.status=()=>t.set>=8?'Water   ·   Quench the iron':(temp<.498?'Cold    ·    Work the bellows':temp>.944?'Too hot    ·    Let it cool':'Orange    ·    Strike the raised pin')+'      '+t.set+' / 8'
 a.onEnd=()=>{
    nextTouch=null
    hammer.reset();coolPan(time,3);palm.off();airHeld=ran=false;active=-1;handDown=0;smash=-10;water=-3;pump=-3;bellows.scale.y=1
 }
 a.update=dt=>{
    if(nextTouch&&time>=a.until&&activity===a){
       const next=nextTouch
       nextTouch=null
       if(!a.endAt){
          a.lastTouch=time
          next.fn()
          R.shadowMap.needsUpdate=true
       }
    }
    if(airHeld&&!holding&&!keys.KeyE)airHeld=false
    if(airHeld&&time-pump>.585&&t.set<8)blow()
    hammer(active,time-smash)
    coolPan(time,time<water?3:(time-water)/1.388)
    if(ran)temp=clamp(temp-dt*.059)
    const stroke=clamp((time-pump-.097)/.471)
    const press=smooth(stroke/.381)*(1-smooth((stroke-.41)/.53))
    bellows.scale.y=1-.625*press
    const pumping=time-pump<.754&&time-water>1.721
   handDown=clamp(handDown+dt*(pumping?4.15:-4.631))
   if(activity===a&&handDown>.017){
       const close=smooth(handDown)
       hand.set(0,.176,.239).multiply(bellows.scale).applyQuaternion(bellows.quaternion).add(bellows.position)
       hand.y+=.042+.161*(1-close);hand.z+=.371*(1-close)
       elbow.set(.742,.416,.897)
       palm.show(hand,-.21,.22,HALF+.213,elbow)
    }else palm.off()
    const heat=temp+(prior-temp)*(1-smooth((time-water-.713)/.411))
    // A cold band is dark iron. A red heat still needs another pull.
    // Keep the working orange separate from the yellow of an overheated rim.
    const workable=smooth((heat-.465)/.054),over=smooth((heat-.914)/.05)
    const col=new T.Color(0xca1e08).lerp(new T.Color(0xff6509),workable)
       .lerp(new T.Color(0xffdb73),over)
    const strength=(.015+.379*smooth((heat-.128)*3.164)+workable*(.517+.481*heat))*1.28
    for(let [i,o] of bands.entries()){
       const done=order.indexOf(i)<t.set,next=i===order[t.set]
       o.o.material.color.setHex(0x483f3a)
       o.o.material.emissive.copy(col)
       o.o.material.emissiveIntensity=strength*(.957+.061*cos(i*4.773)+.045*sin(time*5.5+i))
       o.nailhead.material.color.setHex(done?0x38261a:next?0xffdf7e:0x865535)
       o.nailhead.material.emissive.setHex(next?0xef9d38:0x000000)
       const sink=i===active?smooth((time-smash-hit+.004)/.064):1
       const height=i===active?1-sink:next?1:done?0:.3
       o.nailhead.position.y=.075+.064*height
       o.shaft.scale.y=.069*height+.006
       o.shaft.position.y=.072+.033*height
       o.obj.position.y=done?.025*(1-sink):.025
    }
 }
}
registerRoom('wheel','forge','jacob',bowSaw,'wheel',{intro(t){
 if(t.stage<2)nextBeat('forge',2,['rimDeal','rimLay'])
 else if(t.stage===2){if(!recentlySaid('rimLay'))speech('rimLay')}
 else speech('rimDone')
}})
registerRoom('smith','forge','isaac',setTire,'iron',{intro(t){
 if(!t.stage)optionalTalk(locals.isaac)
 else if(t.stage<3)speech("rimJacob")
 else if(t.stage>3)speech('hotPay')
}})

