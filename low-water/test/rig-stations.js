// Sweep both polers through an entire round trip independently of camera
// distance. Shots are optional and use the same render path as the game.
// Measure the actual gap between the posed palm and the working tool.
window.rehearseFerry=({dt=1/30,start=0,to=319.03,level=.216,shots=[],day=0})=>{
   if(activity)endActivity()
   travelTo(-18.264,2.183)
   const images=[],measures={}
   const startTime=123.74
   journey.day=passage.day=day
   passage.world.visible=ferryScow.visible=true
   for(const o of passage.sides)o.last=null
   const pos=new V(),upPole=new V(),D=new V(),u=new V()
   let n=0
   function limit(key,num,tick,tip,threshold,more){
      const r=measures[key]??={total:0,bad:0,max:-1}
      r.total++
      if(num>threshold)r.bad++
      if(num>r.max){
        r.max=+num.toFixed(4);r.t=+tick.toFixed(3)
        r.pts=tip.map(v=>v.toArray().map(x=>Math.round(x*1000)))
        r.more=more
      }
   }
   if(shots.length){
      R.setPixelRatio(1);R.setSize(943,648,false)
      C.aspect=943/648;C.fov=35;C.updateProjectionMatrix()
   }
   for(let i=0;i*dt<to-start;i++){
      const tick=start+i*dt
      passage.clock=tick;time=tick+startTime;sea=level+.031*cos(time*.0571)
      landingFrame()
      z=ferryScow.position.z
      for(const o of passage.sides){
         pushFromBed(o,dt)
         const {worker:g,s,handle}=o
         g.group.updateWorldMatrix(true,false)
         const B=handle.position
         upPole.set(0,1,0).applyQuaternion(handle.quaternion)
         if(o.last)limit('tipSpeed'+s,pos.copy(B).addScaledVector(upPole,5.548).distanceTo(o.last)/dt,tick,[B,upPole],9)
         for(const [k,arm]of g.gear.hands.entries()){
            const m=g.h
            pos.copy(arm.dest)
            pos.set(-pos.z,pos.y,pos.x).multiplyScalar(m).applyMatrix4(g.group.matrixWorld)
            D.subVectors(pos,B)
            const along=D.dot(upPole)
            const off=D.addScaledVector(upPole,-clamp(along,.01,5.548)).length()
            const name=s+'/'+k
            limit(name,1000*off,tick,[pos,B,upPole,arm.contact,arm.dest,arm.shoulder],28,[g.yaw,along])
            limit('arm'+name,1000*arm.contact.distanceTo(arm.dest)*m,tick,[arm.contact,arm.dest,arm.shoulder],30,[g.yaw,along])
         }
         ;(o.last??=new V()).copy(B).addScaledVector(upPole,5.548)
      }
      if(shots.length){
         horseOnBoard(dt)
         while(n<shots.length&&shots[n][0]<=tick+dt*.43){
            const [t,s=1,theta=0,h=1.17,range=3.14,v=1.104]=shots[n++]
            const man=passage.sides.find(q=>q.s===s).worker.group
            C.position.copy(man.position).addScaledVector(pos.set(s*cos(theta),0,sin(theta)),range)
            C.position.y+=h
            C.lookAt(pos.copy(man.position).add(u.set(.13*s,v,0)))
            C.updateMatrixWorld()
            R.shadowMap.needsUpdate=true
            render()
            images.push(R.domElement.toDataURL('image/jpeg',.937))
         }
      }
   }
   return {measures,images}
}
window.rehearseWheel=({shots=[],dt=1/30,cycles=1})=>{
 if(activity)endActivity()
 const images=[],measures={}
 R.setPixelRatio(1);R.setSize(887,666,false);C.aspect=887/666;C.fov=35;C.updateProjectionMatrix()
 for(const b of porters.all){
    const g=b.g
    g.gaze=-32
    const s0=time
    travelTo(g.x+3,g.z-.5)
    g.group.visible=true
    g.group.position.set(g.x,underfoot(g.x,g.z)-.016,g.z)
    g.group.rotation.y=g.yaw
    let orders=shots.filter(([i])=>i===b.i)
    let n=0
    for(let k=0;k*dt<5.15*cycles;k++){
       const t=k*dt%5.15
       time=s0+k*dt
       b.rest=t>=1.32&&t<=3.81?1:0
       b.rate=b.rest||b.planted?0:1
       b.traveled+=dt*b.rate
       g.step+=dt*b.rate*5.063
       b.place(b,dt,10)
       g.pace(g.step,b.rate,.071,false,0,null,voiceShape,.12-.697*g.gear.fold.value)
       for(let [index,arm]of g.gear.hands.entries()){
          const loc=g.key+index,v=measures[loc]??={max:0,bad:0,total:0}
          if(g.gear.power.value.getComponent(index)<.85)continue
          const dist=arm.contact.distanceTo(arm.dest)*g.h*1000
          if(dist>28)v.bad++
          v.total++
          if(dist>v.max){
              v.max=+dist.toFixed(3);v.t=+t.toFixed(2);v.fold=g.gear.fold.value
              v.pts=[arm.contact,arm.dest,arm.shoulder].map(a=>a.toArray().map(x=>Math.round(x*1000)))
          }
       }
       while(n<orders.length&&t>=orders[n][1]-.004){
          const [i,at,yaw=1.35,h=1.148,range=3.62,x=0,y=.856,z=.413]=orders[n++]
          const a=new V(x,y,z),aim=g.group.localToWorld(a),theta=g.yaw+yaw
          C.position.copy(aim).add(new V(range*sin(theta),h-y,range*cos(theta)))
          C.lookAt(aim);C.updateMatrixWorld()
          R.shadowMap.needsUpdate=true;render()
          images.push(R.domElement.toDataURL('image/jpeg',.922))
       }
    }
 }
 return {images,measures}
}

// Sweep each standing cast through a full stride at five cadences.
// The two fitted leg transforms are planar rotations about the joints.
// Checking their scale independently catches a stretched shin even
// when the ankle still appears to land at the right point.
window.rehearseSteps=()=>{
 const before=time,models=new Set()
 let poses=0,stretch=0,shorten=0
 for(const {name,opts,feet} of testFigures){
    if(!feet||!standingLegs.has(name))continue
    const key=name+'-'+opts.h
    if(models.has(key))continue
    models.add(key)
    for(const run of [0,.278,.42,.65,1]){
       for(let i=-42;i<360;i++){
          time+=1/95
          feet.advance(tau*i/360,1,run)
          if(i<0)continue
          for(const m of feet.links){
             const ratio=hypot(m.x,m.y)
             stretch=Math.max(stretch,ratio-1)
             shorten=Math.max(shorten,1-ratio)
          }
          poses++
       }
    }
 }
 time=before
 return {poses,models:models.size,stretch,shorten}
}


// Exercise both strokes, including a snag and looking up at the bank.
// Measure the skinned palm against the shaft's actual transform, across
// the different coordinate systems of a river boat and a whaleboat.
window.rehearseOars=()=>{
 const w=earlyBoats??=rigAtSea(),before=time
 const distances={},v=new V(),u=new V(),shaft=new V(),pin=new V(),axis=new V(),turn=new T.Quaternion()
 const rest=new Map()
 function profile(q,crew,phase){
    const {pace,oar,row}=crew,boat=crew.g||crew.group,b=oar||row
    const study=pace.crew
    const frame=distances[q]??={samples:0}
    const h=crew.ht||1.233
    const bound=(k,n,t=0)=>{
       if(!Number.isFinite(n))throw new Error(k+' is not finite')
       if(frame[k]==null||n>frame[k]){frame[k]=n;frame[k+'At']=[phase,t]}
    }
    turn.copy(boat.quaternion).invert()
    pin.copy(b.position).sub(boat.position).applyQuaternion(turn)
    if(oar)axis.set(1,0,0)
    else axis.set(0,0,1)
    axis.applyQuaternion(b.quaternion).applyQuaternion(turn)
    if(axis.x<0)axis.negate()
    for(const [i,a] of study.arms.entries()){
       frame.samples++
       const {top,palm,elbow,wrist,upper,lower,excess}=a
       const at=study.rest[i],bones=study.transform
       const hand=v.copy(at[3]).applyMatrix4(bones[3*i+2])
       const gap=hand.distanceTo(palm)
       shaft.copy(hand).multiplyScalar(h).sub(pin)
       const station=shaft.dot(axis)
       if(!rest.has(a))rest.set(a,station)
       bound('slip',abs(station-rest.get(a))*1000,i)
       bound('gap',(gap+shaft.addScaledVector(axis,-station).length())*1000,i)
       bound('reach',1000*h*excess,i)
       bound('stretch',Math.max(abs(1-top.distanceTo(elbow)/upper),abs(1-wrist.distanceTo(elbow)/lower)),i)
       bound('angle',v.subVectors(wrist,elbow).angleTo(u.subVectors(palm,wrist))*180/PI,i)
       bound('fold',v.subVectors(elbow,top).angleTo(u.subVectors(wrist,elbow))*180/PI,i)
       const hinge=v.copy(at[1]).applyMatrix4(bones[3*i]).distanceTo(u.copy(at[1]).applyMatrix4(bones[3*i+1]))
       const joint=v.copy(at[2]).applyMatrix4(bones[3*i+1]).distanceTo(u.copy(at[2]).applyMatrix4(bones[3*i+2]))
       bound('joint',1000*h*Math.max(hinge,joint),i)
       // Highest part of the knee lies inboard of the grips.
       const m=i?.132:-.132
       bound('knee',(h*.466-(pin.y+(h*m-pin.x)/axis.x*axis.y)+.019)*1000,i)
    }
 }
 for(let mode=0;mode<3;mode++){
    const effort=[1,.43,0][mode]
    for(let k=0;k<240;k++){
       const a=k/240
       time=before+mode*4+3*a
       dipWhaler(w.ship,w.watchmen,tau*a,effort,time)
       for(let [j,r]of w.watchmen.entries())profile('sea'+j,r,mode+a)
       patrolOars(a,0,mode===0?0:mode===1?.45:1,a)
       if(window.readRowers&&k%7===0){
          window.readRowers(w.watchmen,'whaleboat')
          window.readRowers(patrolOars.crew,'night patrol')
       }
       for(let [j,r]of patrolOars.crew.entries())profile('river'+j,r,mode+a)
    }
 }
 time=before
 return distances
}

// Boston can interrupt his pull by switching sides, braking or
// reaching over the gunwale. Check contact in the rendered pose.
window.rehearseSculls=({rate=60,shots=[],cargo=false}={})=>{
 if(activity)endActivity()
 phase=0;room='';time=45;night=.114;sea=.22
 beginRowTask(cargo?'cargo':'rescue',-17,-8,.96)
 const r=rowTask
 bow.position.set(x,sea,z)
 bow.rotation.set(0,.96,0,'YXZ')
 const measures={},b=new V(),tip=new V(),reach=new V(),origin=new V(),images=[]
 const mark=(name,value)=>{
   const m=measures[name]??={max:-1,min:1e4}
   if(value>m.max){m.max=+value.toFixed(4);m.t=+(time-45).toFixed(3)}
   if(value<m.min)m.min=+value.toFixed(4)
 }
 const actors=scullArms.map(arm=>({arm,f:testHands.find(v=>v.cuff===arm.sleeve),old:new V(),tip:new V()}))
 let next=0
 const dt=1/rate
 for(let i=0;i<rate*17;i++){
    const t=i*dt
    time=45+t
    const brake=t>=2.787&&t<4.361||t>=5.65&&t<6.013||t>=12.472&&t<15.948
    const thrust=t<8.936
    const side=t>6.182&&t<12.471?Math.sign(sin(1.206*t)):0
    if((thrust||side)&&time-r.last>(side?.414:.69)){
       r.last=time;r.stroke=side
    }
    if(brake)r.back=(r.back||0)+dt
    else r.back=0
    yaw=.96+(t<2.331?0:1.581*sin(1.571*(t-2.331)))
    pitch=-.658
    C.position.set(x,sea+1.29,z)
    C.rotation.set(pitch,yaw,0)
    bow.position.set(x,sea,z)
    if(cargo){
       if(!loadCheck)loadCheck=holdFast()
       const release=45.024+Math.floor(t/1.3)*1.3
       r.shifting={out:1-smooth((time-release-.271)/.487),release,roll:0}
    }
    pullTogether(r,dt,thrust,brake)
    dressFingers(S)
    for(let pair of actors){
       const {arm,f}=pair
       const e=arm.ball.getWorldPosition(b)
       const sh=arm.pivot.localToWorld(reach.copy(arm.shoulder))
       const m=arm.palm.getWorldPosition(origin)
       const v=f.mount.localToWorld(tip.copy(f.fore).add(f.cuff.position))
       mark('slide',arm.slide)
       mark('upper',sh.distanceTo(e))
       mark('fore',f.fore.length())
       mark('wrist',f.angle*180/PI)
       mark('end',v.distanceTo(e))
       mark('cuff',e.distanceTo(f.end.clone().applyMatrix4(C.matrixWorld)))
       mark('actual',f.wrist.distanceTo(e))
       mark('reach',sh.distanceTo(f.wrist))
       if(i>0){
          mark('handSpeed',pair.old.distanceTo(m)*rate)
          mark('elbowSpeed',pair.tip.distanceTo(e)*rate)
       }
       pair.old.copy(m);pair.tip.copy(e)
    }
    if(next<shots.length&&t+dt*.2>=shots[next]){
       R.shadowMap.needsUpdate=true;render()
       images.push(R.domElement.toDataURL('image/jpeg',.947))
       next++
    }
 }
 return {measures,images}
}

// Find where the bow crosses the forearm. Probe the actual surface
// in the shader, including waist adjustments, elbow bend and cuffs.
window.rehearseBasket=()=>{
 const {sarah,armful,goods}=withToby()
 const f=testFigures.find(e=>e.group===sarah.group)
 if(!window.skinSample)window.scanSurfaces('.')
 let o
 f.body.traverse(c=>{if(c.isMesh)o=c})
 const pt=new V(),m=new T.Matrix4(),result=[]
 const start=time
 for(let i=0;i<42;i++){
    time+=1/41
    armful(.5-.5*cos(tau*i/41))
    o.updateWorldMatrix(true,false);goods.updateWorldMatrix(true,false)
    m.copy(goods.matrixWorld).invert().multiply(o.matrixWorld)
    window.skinSample(o,'sarah-test',i,(g,p,index,d)=>{
       let height=-2,at=0
       const pos=g.attributes.position
       const axis=new V()
       for(let k=0;k<index.length;k++){
          const id=index[k]
          if(pos.getZ(id)>-.065||pos.getY(id)<.438||pos.getY(id)>.693)continue
          const other=index[k%3===2?k-2:k+1]
          pt.fromArray(d,4*id).applyMatrix4(m)
          axis.fromArray(d,4*other).applyMatrix4(m)
          if(abs(pt.z-axis.z)<1e-7)continue
          // Cross the two withies at their two centre planes.
          for(const z of [-.007,.007]){
             const t=(z-pt.z)/(axis.z-pt.z)
             if(t<0||t>1)continue
             const x=pt.x+t*(axis.x-pt.x)
             if(abs(x)>.151)continue
             const bend=Math.sqrt(Math.max(0,1-(x/.215)**2))
             const reach=pt.y+t*(axis.y-pt.y)-.087-.244*bend**.847
             if(reach>height){
                height=reach
                at=x
             }
          }
       }
       result.push([i,Math.round(813*height),Math.round(813*at)])
    })
 }
 time=start
 return result
}

// Exercise the near lip of the hatch and both sides of the grille. Track
// one physical point through the change of owner and check that the base,
// the rim and the outside of the loop all clear the timbers and ironwork.
window.checkHatch=(rate=60)=>{
   if(activity)endActivity()
   rowTask=null;phase=0;room=null
   travelTo(182.98,121.476)
   const stats={frames:0,landings:0,releases:0,closest:1,transfer:0,world:0,angle:0,level:0,slide:0}
   const last=new V(),pt=new V(),handle=new V(),turn=new T.Quaternion(),prev=new T.Quaternion()
   for(let [u,v,watch]of [[182.98,121.476,0],[182.44,121.111,1],[183.412,121.09,1],[182.914,121.386,2],[182.872,121.248,3]]){
      time+=2
      x=u;z=v;crouch=true
      eye=height(x,z)+.994
      gaolView.sip=gaolView.taken=time-14
      gaolView.drop=time+.38
      let held=true
      const start=time
      for(let i=0;i<rate*2.29;i++){
         time=start+i/rate
         const age=time-gaolView.drop
         journey.jail=age<0?4:5
         waterCup=age<0;helped=!waterCup
         C.position.set(x,eye,z)
         const gaze=age<-.037&&watch!==1
         const tx=gaze?183:182.585,tz=gaze?122.91:121.757
         yaw=Math.atan2(x-tx,z-tz)
         pitch=Math.atan2(gaolFloor+(gaze?.938:.561)-eye,hypot(tx-x,tz-z))
         if(watch===2)yaw-=1.517*smooth((age-.233)/.454)
         if(watch===3)pitch+=1.05*smooth((age-.472)/.614)
         C.rotation.set(pitch,yaw,0)
         carryWater()
         dressFingers(S)
         if(!!(handCup.visible&&cupHeld.visible)===offeredCup.visible)throw Error('Lost or doubled vessel at '+[u,v,age,handCup.visible,cupHeld.visible,offeredCup.visible])
         const current=offeredCup.visible?offeredCup:cupHeld
         current.getWorldPosition(pt).sub(barred.position)
         current.getWorldQuaternion(turn)
         if(i>0){
            const speed=last.distanceTo(pt)*rate
            stats.world=Math.max(stats.world,speed)
            stats.angle=Math.max(stats.angle,prev.angleTo(turn)*rate)
            if(held&&offeredCup.visible){stats.transfer=Math.max(stats.transfer,speed);stats.releases++}
            if(age>=onLedge+1/rate)stats.slide=Math.max(stats.slide,speed)
         }
         if(age>=onLedge){
            if(age<onLedge+1/rate)stats.landings++
            stats.level=Math.max(stats.level,abs(pt.y-.516),abs(turn.x),abs(turn.z))
            handle.set(.154,.149,0).applyQuaternion(turn).add(pt)
            const gap=(p,r)=>Math.min(p.x+.537-r,-.296-p.x-r)
            if(abs(handle.z+.972)<.038)stats.closest=Math.min(stats.closest,gap(handle,.013))
            if(abs(pt.z+.972)<.115)stats.closest=Math.min(stats.closest,gap(pt,.085))
            if(abs(pt.z+1.008)<.114)stats.closest=Math.min(stats.closest,.729-pt.y-.18)
         }
         stats.frames++
         held=!offeredCup.visible
         last.copy(pt);prev.copy(turn)
      }
   }
   return stats
}

// Check the actual change across each triangle in the surface and
// five nail beds. Long edges across a crease turn into visible fins.
function articulationCheck(hand){
   const p=new V(),q=new V(),a=new V(),b=new V()
   const stats={edge:0,wrongNormals:0,pieces:0}
   hand.traverse(o=>{
      const g=o.geometry,normal=g?.morphAttributes.normal?.[0]
      if(!normal)return
      stats.pieces++
      const initial=g.attributes.position,end=g.morphAttributes.position[0]
      for(let i=0;i<normal.count;i++){
         p.fromBufferAttribute(g.attributes.normal,i);q.fromBufferAttribute(normal,i)
         if(p.dot(q)<-.16)stats.wrongNormals++
      }
      for(let i=0;i<g.index.count;i+=3){
         for(let c=0;c<3;c++){
            const u=g.index.array[i+c],v=g.index.array[i+(c+1)%3]
            p.fromBufferAttribute(initial,u);q.fromBufferAttribute(initial,v)
            a.fromBufferAttribute(end,u);b.fromBufferAttribute(end,v)
            stats.edge=Math.max(stats.edge,1000*(a.distanceTo(b)-p.distanceTo(q)))
         }
      }
   })
   return stats
}

// There are two exits here. Set the full cup in the player's hand, or
// lift it to his mouth and return it to the stones. Measure the actual
// path past the bucket rim. The iron bow is just wide enough on one side.
window.checkWindlass=(rate=60)=>{
   if(activity)endActivity()
   rowTask=null;phase=0;room=null
   const rig=testHands.find(f=>f.model==='unclasp'&&f.hand!==handCup&&f.hand.parent.parent===S)
   const {hand}=rig
   const stats={frames:0,dipped:0,palm:0,transfer:0,lever:0,angle:0,edge:0,wrongNormals:0,settle:0,wall:0,bow:0,unload:0}
   const p=new V(),q=new V(),a=new V(),b=new V(),test=new V(),last=new V(),buf=new T.Matrix4()
   Object.assign(stats,articulationCheck(hand))
   for(const visit of [0,1]){
      const w=wellCamera('0:3:'+visit,false)
      const {cup}=w
      const figure=[]
      cup.traverse(o=>{
        if(!o.isMesh||o===w.clear)return
        o.updateMatrix()
        const v=o.geometry.attributes.position
        for(let k=0;k<v.count;k++)figure.push(new V().fromBufferAttribute(v,k).applyMatrix4(o.matrix))
      })
      const op=activity
      let depth=0
      const pace=1/rate
      for(let i=0;i<rate*7&&activity;i++){
         update(pace)
         stats.frames++
         const lift=op.up?op.t-op.up:-1
         if(!activity)break
         dressFingers(S)
         if(hand.visible){
            stats.angle=Math.max(stats.angle,rig.angle*180/PI)
            if(lift>=.738&&lift<3.811){
               p.set(.152,.108,0).applyQuaternion(cup.quaternion).add(cup.position)
               stats.palm=Math.max(stats.palm,1000*p.distanceTo(hand.position))
            }
            if(lift<.033&&op.t>.52){
               p.set(1.448,1.789-.279*cos(6.61*op.f),.279*sin(6.61*op.f))
               stats.lever=Math.max(stats.lever,1000*p.distanceTo(hand.position))
            }
         }
         if(lift>1.08&&lift<2.25){
            // Standing wall and inside of the opening, down from the rim.
            b.copy(w.pail.position).add(a.copy(w.tub.position).applyQuaternion(w.pail.quaternion))
            const lower=1.224-cup.position.y-.18*cos(cup.rotation.z)+.082*sin(cup.rotation.z)
            depth=Math.max(depth,lower)
            buf.makeRotationFromQuaternion(w.pail.quaternion).invert()
            for(let v of figure){
               test.copy(v).applyQuaternion(cup.quaternion).add(cup.position).sub(b).applyMatrix4(buf)
               const r=hypot(test.x,test.z)
               if(test.y<0&&r<.201&&test.y>-.304){
                  const pen=1000*Math.min(r-(.172+.137*test.y),-test.y)
                  if(pen>stats.wall){stats.wall=pen;stats.wallAt=[lift,test.toArray()]}
               }
               if(abs(test.x)<.009&&abs(test.z)<.181){
                  const z=abs(test.z)
                  const arc=z<.092?.279:.279-.041*smooth((z-.092)/.074)
                  const pen=1000*Math.min(.009-abs(test.x),test.y-arc+.009)
                  if(pen>stats.bow){stats.bow=pen;stats.bowAt=[lift,test.toArray()]}
               }
            }
         }
         cup.getWorldPosition(last)
      }
      if(activity||!op.up)throw Error('Did not draw the water')
      if(depth>.029)stats.dipped++
      if(!visit){
         if(!handCup.visible||!waterCup)throw Error('Lost the full cup')
         stats.transfer=cupHeld.getWorldPosition(test).distanceTo(last)
      }else{
         stats.settle=cup.getWorldPosition(test).distanceTo(last)
      }
      let prev=w.pail.position.y
      for(let i=0;i<rate*2.17;i++){
         update(pace)
         stats.unload=Math.max(stats.unload,Math.abs(w.pail.position.y-prev)*rate)
         prev=w.pail.position.y
      }
   }
   return stats
}

// Find the lip triangle in the unposed portrait, then follow the actual
// vertices returned by the GPU as his face turns. The cup transform is
// measured separately so that a bad pose cannot pass just by changing
// the target in the arm code.
window.checkSip=()=>{
   if(!window.skinSample)window.scanSurfaces('.')
   if(activity)endActivity()
   room=null;rowTask=null;phase=0
   let head
   prisoner.traverse(o=>{if(o.isMesh)head=o})
   const temp=new V(),tip=new V(),pos=new V(.019,.706,0),verts=[new V(),new V(),new V()],wt=new V()
   const stats={count:0,slip:0,error:0,span:0}
   let found
   function read(g,p,index,data){
      if(!found){
         const at=g.attributes.position
         for(let i=0;i<index.length;i+=3){
            let front=true
            for(let j=0;j<3;j++){
               const v=verts[j].fromBufferAttribute(at,index[i+j])
               if(v.z>.204||abs(v.y-.706)>.045)front=false
               v.z=0
            }
            if(!front||!T.Triangle.getBarycoord(pos,...verts,wt)||Math.min(wt.x,wt.y,wt.z)<-.000001)continue
            found=index.slice(i,i+3)
            break
         }
         if(!found)throw Error('No lip surface')
      }
      temp.set(0,0,0)
      for(let j=0;j<3;j++)temp.addScaledVector(verts[j].fromArray(data,4*found[j]),wt.getComponent(j))
      temp.applyMatrix4(head.matrixWorld)
      cupHeld.localToWorld(tip.set(0,.179,-.08))
      const mm=1000*tip.distanceTo(temp)
      stats.slip=Math.max(mm,stats.slip)
      stats.error=Math.max(stats.error,Math.abs(tip.y-temp.y)*1000)
      stats.span=Math.max(stats.span,C.position.distanceTo(handCup.getWorldPosition(tip)))
      stats.count++
   }
   for(const [u,v] of [[182.98,121.476],[182.38,121.08],[183.53,121.242]]){
      journey.jail=3;waterCup=true;helped=false
      gaolView.drop=gaolView.taken=gaolView.sip=time-12
      travelTo(u,v,Math.atan2(u-183,v-122.91),-.055)
      crouch=true
      hush();advance(.57);hush()
      offerDrink()
      advance(1.17,.027)
      for(let i=0;i<28;i++){
         update(1/26)
         window.skinSample(head,'lower-lip',i,read)
      }
      advance(1.65,.051)
   }
   return stats
}

// Interrupt each craftsman at many points in his working cycle. The tool
// must be back on the bench before either arm releases the handle.
window.tradeTest=(rate=60)=>{
 const r={},dt=1/rate,saved=[x,z,time,activeFace]
 let poses=0
 const names=[firstTrade,secondTrade,thirdTrade]
 const arr=v=>v.toArray().map(q=>Math.round(q*1000))
 for(let work of names){
   const {g}=work
   const [u,v]=g.anchor
   const out=r[g.key]={}
   const inside=[new V(),new V()]
   function doWork(start,duration,answer){
      time+=1;work.clock=start;work.greeting=0;work.held=false
      g.yaw=g.angle
      const angle=g.angle+1.929
      x=u+1.764*sin(angle);z=v+1.764*cos(angle)
      const max=(key,w,data)=>{
         if(!out[key]||w>out[key].val)out[key]={val:+w.toFixed(5),...data()}
      }
      let wait=-1
      for(let frame=0;frame<duration*rate;frame++){
         const t=frame*dt
         activeFace=answer&&t>.267&&t<1.646?g:null
         time+=dt
         work.work(dt,1.764)
         poses++
         for(let [i,arm] of g.gear.hands.entries()){
            if(!arm)continue
            const gap=1000*g.h*arm.dest.distanceTo(arm.contact)
            const when=()=>({t:+t.toFixed(3),clock:+work.clock.toFixed(3),ready:+work.greeting.toFixed(3),weight:+work.weight.toFixed(3),facing:+(g.yaw-g.angle).toFixed(3),loc:arr(arm.contact),to:arr(arm.dest),goal:arr(arm.goal)})
            if(work.weight>.75){
               max((answer?'ask':'stroke')+i,gap,when)
               if(work.weight>.979)max('held'+i,gap,when)
               if(frame&&wait>.75)max('speed'+i,g.h*arm.dest.distanceTo(inside[i])/dt,when)
            }
            inside[i].copy(arm.dest)
         }
         wait=work.weight
      }
   }
   doWork(0,31,false)
   for(let k=0;k<79;k++)doWork(.191*k,3.882,true)
 }
 ;[x,z,time,activeFace]=saved
 return {r,poses}
}

// On the lawn as the weather turns, drive the three lifts all the way
// from grass to drying bench. Use the matrix from the actual garment,
// including the forward bend at both hips. The two hems are part of the
// cloth itself, and must stay inside the palms even during a turn.
window.liftLinen=(hz=60,help=false)=>{
   const g=locals.hyde
   const w0=awaitLaundry()
   if(help){reachWash(w0);keys.KeyE=true}
   const a=new V(),b=new V(),old=[new V(),new V()]
   const readings={aim:0,hem:0,reach:0,speed:0,total:0}
   const where={}
   function record(key,n,w,j){
      if(n>readings[key]){
         readings[key]=+n.toFixed(4)
         where[key]=[w.i,w.scene,+w.life.toFixed(3),+w.wait.toFixed(3),j]
      }
   }
   for(let i=0;i<hz*64;i++){
      update(1/hz)
      const w=carryingWash.job()
      if(journey.lawn.away===7&&!w)break
      if(!w||w.arrived||!g.group.visible)continue
      for(let j=0;j<2;j++){
         const power=g.gear.power.value.getComponent(j)
         if(power<.985){old[j].set(0,0,0);continue}
         const hand=g.gear.hands[j]
         const roll=g.gear.fold.value
         a.copy(hand.original[3]).applyMatrix4(hand.matrices.value[2])
         record('aim',a.distanceTo(hand.contact)*g.h*1000,w,j)
         record('reach',a.distanceTo(hand.goal)*g.h*1000,w,j)
         a.y-=.465
         a.applyAxisAngle(frontG,-1.255*roll)
         a.x+=.202*sin(.696*roll)-.224*sin(1.247*roll)
         a.y+=.039+.202*cos(.696*roll)+.224*cos(1.247*roll)
         g.group.localToWorld(a.set(-a.z,a.y,a.x).multiplyScalar(g.h))
         if(old[j].lengthSq()>0)record('speed',hz*a.distanceTo(old[j]),w,j)
         old[j].copy(a)
         if(w.life>1.046){
            b.fromBufferAttribute(w.bed.sheet.geometry.attributes.position,j?10:54)
            record('hem',b.distanceTo(a)*1000,w,j)
         }
         readings.total++
      }
   }
   keys={}
   return {readings,where,done:journey.lawn.away}
}

// A captured pointer flick must not leave a full pot behind Boston or
// send his right hand through his body. Separate the deliberate look
// from the residual sway in camera space. Test the turn at different
// look speeds and both extremes of pitch.
window.testWalkingCup=(hz=60)=>{
   const q=new T.Quaternion(),up=new V(),old=new V()
   const ticks=[[-.61,-.09],[.79,-.202],[-1.42,-.162],[1.617,-.173],[-1.21,-.201],[-2.99,-.1],
      [3.129,-.1],[-3.104,-.1],[.27,-.1],[-1.96,-.1]]
   const stats={hz,frames:0,smallest:1,largest:0,side:0,tilt:0,leave:0}
   if(activity)endActivity()
   room=null;rowTask=null;phase=0
   x=48;z=61;helped=false;glassUp=false;waterCup=true
   gaolView.taken=gaolView.drop=gaolView.sip=-1000
   C.position.set(x,1.655,z)
   lastCup=-1000;moveTime=0
   function aim(angle,tilt,swing){
      yaw=angle;pitch=tilt;time+=1/hz
      C.rotation.set(tilt,yaw,0,'YXZ')
      carryWater()
      if(!handCup.visible)throw Error('No water at street level')
      const p=handCup.position
      stats.frames++
      if(swing){
         stats.largest=Math.max(stats.largest,p.x)
         stats.smallest=Math.min(stats.smallest,p.x)
         if(stats.frames>1)stats.side=Math.max(stats.side,old.distanceTo(p))
      }
      old.copy(p)
      handCup.getWorldQuaternion(q)
      const lean=up.set(0,1,0).applyQuaternion(q).angleTo(cupUp)
      stats.tilt=Math.max(stats.tilt,lean*180/PI)
      stats.leave=Math.max(stats.leave,abs(normTurn(aimCup-yaw)))
   }
   for(let [a,b] of ticks)for(let i=0;i<hz*.41;i++)aim(a,b,true)
   for(let i=0;i<8*hz;i++)aim(1.882*sin(i/hz*3.19),1.32*sin(i/hz*2.91),false)
   waterCup=false;handCup.visible=false
   return stats
}


// The hands at the oyster cart and the half door are separate meshes.
// Reconstruct each forearm end, including the body fold, independently
// of the palm transform. Exercise every part of the looping motion.
window.testPairedHands=(hz=60,dropped=false)=>{
 startSim()
 hush()
 if(activity)endActivity()
 room=null;phase=0;journey.day=0;rowTask=null
 const r=halfDoors.list.find(g=>g.key==='della')
 const store={}
 for(const g of [oysterPitch.nan,r.g]){
    const door=g===r.g
    if(door){
       travelTo(r.b.x,r.b.z+r.s*1.51,r.s===1?0:PI,-.21)
       r.open=0;r.target=true;r.wait=0;r.depart=time+5;r.pull=0
    }else travelTo(g.x+2.45,g.z,HALF,-.216)
    const {gear}=g
    const last=[new V(),new V()],actual=new V(),expected=new V()
    const start=time
    let observations=0,max={gap:0},speed={peak:0}
    for(let tick=0;time-start<(door?8.3:23);tick++){
       const dt=(dropped?(tick%39===2?2.11:1+.21*cos(13.67*tick)):1)/hz
       time+=dt;actorFrame(dt)
       const t=time-start
       if(door){
          if(t>4.21)r.target=false
          voiceId=t>2&&t<3.56?'plateTea':null
          halfDoors.animate(dt,false)
       }else oysterPitch.tick(dt)
       setBothFeet()
       if(!g.group.visible)continue
       const fold=gear.fold.value
       for(let i=0;i<2;i++){
          const arm=gear.hands[i],{hand,point}=gear.checkEnds[i]
          const m=arm.matrices.value[1]
          actual.copy(arm.original[2]).applyMatrix4(m)
          if(fold){
             actual.y-=.465
             actual.applyAxisAngle(frontG,-1.255*fold)
             actual.x+=.202*sin(.696*fold)-.224*sin(1.247*fold)
             actual.y+=.039+.202*cos(.696*fold)+.224*cos(1.247*fold)
          }
          g.group.localToWorld(actual.set(-actual.z,actual.y,actual.x).multiplyScalar(g.h))
          hand.localToWorld(expected.copy(point))
          const gap=actual.distanceTo(expected)*1000
          const peak=observations>0?last[i].distanceTo(expected)/dt:0
          const info=()=>({i,t:+t.toFixed(4),leaf:door?r.open:null,pulse:door?null:(time*.158)%1})
          if(gap>max.gap)max={gap,...info()}
          if(peak>speed.peak)speed={peak,...info()}
          last[i].copy(expected)
       }
       observations++
    }
    store[g.key]={observations,max,speed}
 }
 voiceId=null
 return store
}


// Follow the entire out-and-back, including the transition to the next
// passage. Measure changes in a moving deck frame as well as world space.
window.testFerryPassengers=({hz=60,day=0,level=.306,drop=0}={})=>{
   startSim()
   room=null;rowTask=null;phase=0
   travelTo(-15,-55)
   const p=passage
   journey.day=p.day=day
   time=23.4
   const store={},old=new Map()
   let frames=0
   p.horseDay=-1
   for(let elapsed=0;elapsed<(day===0?341:68);){
      const dt=((drop&&frames%81===0?1.969:1)+(drop?.195*Math.cos(frames*8.16):0))/hz
      elapsed+=dt;time+=dt;actorFrame(dt)
      p.clock=day?elapsed:elapsed%319;p.clockStep=dt
      sea=level+.036*sin(time*.83)
      landingFrame()
      for(const o of p.sides)pushFromBed(o,dt)
      horseOnBoard(dt)
      boardingPassenger(dt)
      setBothFeet()
      frames++
      for(const g of [p.man,p.alice,{group:p.horse,key:'horse'},...p.sides.map(o=>o.worker)]){
         const m=g.group,name=g.key
         if(!m.visible)continue
         const data=store[name]??={frames:0}
         const pos=m.position,a=m.rotation.y
         const rel=pos.clone().sub(ferryScow.position)
         const last=old.get(name)
         if(last){
            const {pt,prev,rot}=last
            function check(metric,value){
               if(!(metric in data)||data[metric].v<value)data[metric]={v:+value.toFixed(4),t:+elapsed.toFixed(4),z:+pos.z.toFixed(3)}
            }
            check('step',rel.distanceTo(prev)/dt)
            check('y',Math.abs(pos.y-pt.y)/dt)
            check('turn',Math.abs(normTurn(a-rot))/dt)
            check('stride',Math.abs((g.step||0)-last.step)/dt)
            if(g===p.man){
               const arm=g.gear.hands[0]
               const end=arm.original[3].clone().applyMatrix4(arm.matrices.value[2])
               const tip=m.localToWorld(end.set(-end.z,end.y,end.x).multiplyScalar(g.h))
               check('lead',tip.distanceTo(leadB)*1000)
               check('raise',arm.elbow.y-arm.shoulder.y)
               check('back',arm.shoulder.x-arm.toHand.x)
            }
         }
         old.set(name,{pt:pos.clone(),prev:rel,rot:a,step:g.step||0})
         data.frames++
      }
   }
   return store
}


// A player may start the slide on returning to a loaded mill. Recreate the
// grip from the posed palm matrix, including the lean, then compare to the
// bar in its own coordinate frame while it is moving between the machines.
window.testTrayLift=({hz=60,early=false}={})=>{
 startSim()
 keys={};holding=false
 if(activity)endActivity()
 if(room)leave()
 resetStreet();phase=0;hush()
 const t=Object.assign(tale('apple'),{stage:2,load:3,revolutions:1,pressed:0})
 enter('orchard');advance(.42);hush();lean();hush()
 const a=activity,b=indoor.counter,f=testFigures.find(g=>g.group===b.figure)
 if(!early)advance(3.98,1/hz)
 const {gear,h}=f.opts
 const {bar}=a.assist
 const hand=new V()
 const result={delay:0,contact:0,back:-1,elbow:-1,together:0,carried:0,left:0,right:0,miss:0}
 const begin=time
 touchItem('slide',.003)
 let last=0
 for(let k=0;time-begin<6.73;k++){
    const dt=(k%23===7?1.84:1+.27*cos(k*.561))/hz
    update(dt)
    if(t.load===3){result.delay=time-begin;continue}
    const {weight,progress}=a.assist
    if(weight>.98&&progress>=.045&&progress<.946){
       result.carried++
       result.miss=Math.max(result.miss,weight-Math.max(gear.power.value.x,gear.power.value.y))
       if(Math.min(gear.power.value.x,gear.power.value.y)>.99)result.together++
    }
    for(let i=0;i<2;i++){
       const amt=gear.power.value.getComponent(i)
       if(amt<.752||weight<.001)continue
       const arm=gear.hands[i]
       result.elbow=Math.max(result.elbow,arm.elbow.y-arm.shoulder.y)
       result.back=Math.max(result.back,arm.shoulder.x-arm.toHand.x)
       if(amt<.995)continue
       result[i?'right':'left']++
       hand.copy(arm.original[3]).applyMatrix4(arm.matrices.value[2])
       const w=gear.fold.value
       hand.y-=.465
       hand.applyAxisAngle(frontG,-1.255*w)
       hand.x+=.202*sin(.696*w)-.224*sin(1.247*w)
       hand.y+=.039+.202*cos(.696*w)+.224*cos(1.247*w)
       b.figure.localToWorld(hand.set(-hand.z,hand.y,hand.x).multiplyScalar(h))
       bar.worldToLocal(hand)
       const gap=hypot(hand.x-(i?-.076:.076),hand.y-.004,hand.z+.007)
       result.contact=Math.max(result.contact,gap*1000)
    }
    if(weight===0&&last>0)break
    last=weight
 }
 result.done=t.load===2&&a.assist.progress===1
 endActivity();leave();hush()
 return result
}

// Drop the last barrel. A skipped return used to show up on the frame
// after the regular play check ended, when the hook was already empty.
window.testCrank=({hz=60,brake=false}={})=>{
 startSim()
 keys={};holding=false
 if(activity)endActivity()
 if(room)leave()
 resetStreet();hush();phase=journey.day=0
 journey.crane={0:{done:2}}
 travelTo(215.64,.816,-.742,-.499)
 const o=handWharf,g=o.gear
 getReady(o);advance(.357);hush()
 attn(216.023,.153)
 check(currentCrane(o),'Take the brake')
 const result={frames:0,gripping:0,elbow:0,wrist:0,gap:0,shaft:0,hand:0,jib:0,step:0,crank:0,stowing:0}
 const v=new V(),p=new V(),q=new V(),r=new V(),bar=new V()
 let last=null
 while(result.frames<40*hz){
    const dt=(result.frames%53===8?1.777:1+.18*sin(result.frames*.681))/hz
    if(brake&&o.mode==='down'){
       if(o.speed>.511||o.clearance<=.168&&o.speed>.204)holding=true
       else if(o.speed<.11)holding=false
    }else holding=false
    update(dt)
    const turn=o.drum.rotation.x,angle=o.jib.rotation.y
    if(last){
       if(Math.abs(turn-last.turn)/dt>result.crank){
          result.crank=Math.abs(turn-last.turn)/dt
          result.when=[o.mode,o.elapsed,turn-last.turn,o.speed,o.boltHeight,dt]
       }
       result.step=Math.max(result.step,last.foot.distanceTo(g.group.position))
       result.jib=Math.max(result.jib,Math.abs(angle-last.angle)/dt)
       result.shaft=Math.max(result.shaft,o.hook.position.distanceTo(last.hook)/dt)
    }
    const points=[]
    for(let i=0;i<2;i++){
       const arm=g.gear.hands[i],w=g.gear.power.value.getComponent(i)
       if(w<.996)continue
       p.subVectors(arm.elbow,arm.shoulder)
       q.subVectors(arm.toHand,arm.elbow)
       r.subVectors(arm.dest,arm.toHand)
       result.elbow=Math.max(result.elbow,p.angleTo(q)*180/PI)
       result.wrist=Math.max(result.wrist,q.angleTo(r)*180/PI)
       v.copy(arm.original[3]).applyMatrix4(arm.matrices.value[2])
       const tilt=g.gear.fold.value
       v.y-=.465
       v.applyAxisAngle(frontG,-1.255*tilt)
       v.x+=.202*sin(.696*tilt)-.224*sin(1.247*tilt)
       v.y+=.039+.202*cos(.696*tilt)+.224*cos(1.247*tilt)
       g.group.localToWorld(v.set(-v.z,v.y,v.x).multiplyScalar(g.h))
       bar.set(i?1.313:1.047,wharfCrank.throw,0)
       o.drum.localToWorld(bar)
       result.gap=Math.max(result.gap,v.distanceTo(bar)*1000)
       if(last?.points[i])result.hand=Math.max(result.hand,last.points[i].distanceTo(v)/dt)
       points.push(v.clone())
       result.gripping++
    }
    if(o.mode==='done'&&o.elapsed<o.stow)result.stowing++
    last={points,turn,angle,hook:o.hook.position.clone(),foot:g.group.position.clone()}
    result.frames++
    if(o.mode==='done'&&o.elapsed>o.stow+2.142)break
 }
 holding=false;hush()
 result.ok=o.log.done===3&&o.mode==='done'&&!activity&&!g.gear.power.value.lengthSq()
 result.falls=o.log.falls||0
 return result
}
