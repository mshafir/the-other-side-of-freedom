// Take one of the actual leather pails, cast a measured throw and
// give the empty back. Test at the eye heights for both sides of the cart.
window.tryBucket=({hz=60,drop=false,reach=0,knee=false,lean=0,pull=.927,breakOff='',early=false,shots=[],study=false})=>{
 startSim()
 if(activity)endActivity()
 const u=126.49+reach,v=60.135
 travelTo(u,v)
 const images=[],data={},when={},motion=[]
 const peak=(k,a,t)=>{
    if(!Number.isFinite(a))throw Error('Invalid value '+k)
    if(data[k]==null||data[k]<a){data[k]=+a.toFixed(5);when[k]=+t.toFixed(4)}
 }
 const pc=crowdPails[0],hands=alarmHands.map(({hand})=>testHands.find(r=>r.hand===hand))
 const g=relayLocals[3],h=relayLocals[4]
 for(const a of [g,h]){
    a.g.x=a.at[0];a.g.z=a.at[1];a.arrived=true
 }
 const b={passing:pc,said:new Set(),sent:2,heat:[1,1,1,1],left:[2,2,1,1],held:null,emptying:null}
 pc.visible=true;pc.progress=3.879;pc.rotation.set(.056,-.267,.082)
 relayPoint(true,pc.progress,pc.position)
 for(let k=0;k<41;k++){meetPlayer(g,b,.04,1,false);meetPlayer(h,b,.04,1,true)}
 const contact=pc.position.clone()
 const see=target=>[Math.atan2(x-target.x,z-target.z),Math.atan2(target.y-C.position.y,dist(target.x,target.z))]
 const [take,down]=see(contact)
 yaw=take;pitch=down
 C.rotation.set(pitch,yaw,0)
 const turnYaw=Math.atan2(u-130.34,v-60.793)
 const [give,upSeat]=see(bucketPost)
 const t0=time
 receiveBucket(b)
 const previous=[new V(),new V()],orient=[new T.Quaternion(),new T.Quaternion()],step=[0,0]
 const view=new V(),body=new V(),origin=new V(),facing=new T.Quaternion(),space=new T.Quaternion()
 const arm=new V(),point=new V(),handle=new V()
 let i=0,n=0,pic=0
 const start=early?.657:.915
 const flick=start+(early?.037:1.002),turnBack=flick+1.36,giveAt=turnBack+.987
 for(;i<hz*6;i++){
    const dt=drop&&i%47===22?.072:1/hz
    time+=dt
    const t=time-t0
    const r=smooth((t-start)/.771),s=smooth((t-turnBack)/.815)
    yaw=take+normTurn(turnYaw-take)*r+normTurn(give-turnYaw)*s
    pitch=down+(lean-down)*r+(upSeat-lean)*s
    if(breakOff){
       // The player reverses and retreats as the weight changes hands.
       const at=breakOff==='take'?.205:breakOff==='lift'?.337:giveAt+(breakOff==='give'?.273:.402)
       const a=clamp(t-at,0,.715)
       const orient=at<1?take:give
       x=u+a*3.17*sin(orient);z=v+a*3.17*cos(orient)
       yaw+=a*3.058
    }
    crouch=knee&&t>start&&t<turnBack
    eye+=(height(x,z)+(crouch?.91:1.588)-eye)*clamp(dt*9.81)
    C.position.set(x,eye,z);C.rotation.set(pitch,yaw,0)
    if(t>=flick&&!b.thrown){
       b.thrown=true
       beginPour(b)
    }else if(!b.thrown)b.pull=pull*smooth((t-flick+.514)/.514)
    if(t>giveAt&&b.toLine==null&&!b.stopGiving)sendBack(b)
    if(b.taking)meetPlayer(g,b,dt,1,false)
    meetPlayer(h,b,dt,1,true)
    raiseWater(b)
    if(!b.held||breakOff==='give'&&b.stopGiving&&b.toLine==null||breakOff==='lift'&&t>1.11)break
    if(b.shot&&!b.shot.from&&time>=b.shot.start)startWater(b.shot,pc)
    if(b.shot?.from&&time>b.shot.start+b.shot.life)b.pull=0
    dressFingers(S)
    space.copy(C.quaternion).invert()
    const active=t<flick-.55?'take':t<turnBack?'cast':'give'
    const q=point.copy(pc.position).sub(C.position).applyQuaternion(space)
    if(t<flick+1.19&&t>=flick){
       peak('bail',-q.z,t)
       const base=body.set(0,-.474,0).applyQuaternion(pc.quaternion).add(pc.position).sub(C.position).applyQuaternion(space)
       peak('base',-base.length(),t)
       if(b.shot?.from&&time<b.shot.start+splashSpan){
          const lip=arm.set(0,-.189,-.119).applyQuaternion(pc.quaternion).add(pc.position)
          peak('lip',lip.sub(b.shot.from).distanceTo(waterTail(b.shot,pc,time-b.shot.start)),t)
       }
    }
    let path=[t]
    for(let [j,a]of hands.entries()){
       if(!a.hand.visible){step[j]=0;continue}
       a.mount.updateWorldMatrix(true,false)
       a.mount.getWorldQuaternion(facing);facing.premultiply(space)
       const side=j===0?-1:1
       view.copy(a.wrist).sub(C.position).applyQuaternion(space)
       origin.set(.192*side,-.216,.064).applyAxisAngle(up,yaw).add(C.position)
       const span=a.wrist.distanceTo(origin)
       peak(active+'Span'+j,span,t)
       peak('angle'+j,a.angle*180/PI,t)
       peak('rim'+j,a.inFrame?-a.end.z:0,t)
       if(step[j]){
          const speed=view.distanceTo(previous[j])/dt
          const rate=facing.angleTo(orient[j])/dt
          peak(active+'Speed'+j,speed,t)
          peak(active+'Turn'+j,rate,t)
       }
       if(j===1&&t>flick-.031&&t<turnBack){
          handle.set(0,0,0).applyMatrix4(a.mount.matrixWorld)
          peak('miss',handle.distanceTo(pc.position),t)
       }
       if(study)path.push(j,span,...view.toArray(),...q.toArray())
       step[j]++
       previous[j].copy(view);orient[j].copy(facing)
       n++
    }
    if(study)motion.push(path.map(k=>+k.toFixed(4)))
    if(t>=shots[pic]){
       render()
       images.push([pic,R.domElement.toDataURL('image/jpeg',.95)])
       pic++
    }
 }
 // Follow the pail after it has left Boston's hands. Hannah steps
 // backwards while turning towards Beth, who takes it next.
 if(b.emptying===pc){
    const person=h.g
    h.wait=0;person.yaw=h.turned
    b.stopping=b.ready=true;b.chain=b.rally=0
    const prior=[new V(),new V()]
    let up=[false,false]
    while(pc.progress<1.067){
       const dt=1/hz
       time+=dt
       carryPail(pc,b,false,dt)
       reaching(h,b,dt)
       for(const [k,arm] of person.gear.hands.entries()){
          const w=person.gear.power.value.getComponent(k)
          const t=pc.progress
          if(w>.75){
             point.subVectors(arm.elbow,arm.shoulder)
             view.subVectors(arm.toHand,arm.elbow)
             peak('relayFlex',point.angleTo(view)*180/PI,t)
             peak('relayGap',arm.dest.distanceTo(arm.contact)*person.h*1000,t)
             peak('relayClose',-arm.contact.x*person.h,t)
             if(up[k])peak('relayElbow',arm.elbow.distanceTo(prior[k])*person.h/dt,t)
          }
          up[k]=w>.75
          prior[k].copy(arm.elbow)
       }
    }
 }
 pc.visible=false;crouch=false
 for(let a of alarmHands)a.hand.visible=false
 relayPoint(false,0,bucketPost)
 return {data,when,n,frames:i,returned:b.emptying===pc,kept:b.held===pc,declined:b.passing===pc,images,motion}
}
