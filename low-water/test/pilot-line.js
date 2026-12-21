// Try the pilot boat from several sides. Animate in the actual two moving
// hulls, including a wet line, a second attempt and a glance mid-throw.
window.tryWhalerLine=({hz=60,miss=false,still=false,peek=0,duck=false,drop=false,step=7,
                        u=-.48,v=1.411,shots=[]}={})=>{
 startSim()
 if(activity)endActivity()
 const old=prefs.still
 prefs.still=+still
 const a=beginPilot({u,v,step,hand:3,bite:0,along:miss?.228:.782,yaw:1.61,pitch:-.471})
 hush()
 crouch=duck
 advance(.493,1/hz)
 if(step===7)pilotAct()
 check(a.step===8,'No coil')
 const {line,ship,heaving:h}=a.art
 const {hand,grip,arm}=h
 const r=testHands.find(q=>q.hand===hand)
 const measurements={},when={},stills=[]
 let next=0,throws=0,poses=0,frames=0,wet=false,was=false
 const grab=new V(),turn=new T.Quaternion(),oldQ=new T.Quaternion(),temp=new V(),prior=new V()
 const stow=new V(),previous=new V(),prevPalm=new V(),elbow=new V()
 const wrist=new V(),axis=new T.Quaternion(),before=new T.Quaternion()
 const v0=new V(),w=new V(),q=new V(),t0=time
 const y0=yaw,p0=pitch
 let rz=yaw,rx=pitch
 function peak(name,num,age){
    if(measurements[name]==null||num>measurements[name]){
       measurements[name]=num;when[name]=+age.toFixed(4)
    }
 }
 for(let i=0;i<hz*17;i++){
    const dt=drop&&i%43===11?.082:1/hz
    const t=time-t0
    const s=ship.localToWorld(w.set(.451,1.21,-2.611))
    const f=a.cast
    const angle=Math.atan2(C.position.x-s.x,C.position.z-s.z)
    const amt=step===8?1:smooth((t-.666)/.622)
    if(!f.wind){
       yaw=y0+normTurn(angle-y0)*amt
       pitch=p0+(-.158-p0)*amt
       rz=yaw;rx=pitch
    }else if(peek){
       const age=time-a.throwAt
       const u=smooth((age-.154)/.622)*(1-smooth((age-1.295)/.773))
       yaw=rz+peek*u;pitch=rx-.546*u
    }
    const asked=[yaw,pitch]
    update(dt)
    check(abs(yaw-asked[0])+abs(pitch-asked[1])<.001,'Lost control on deck')
    dressFingers(S)
    const age=f.wind?time-a.throwAt:-1,born=time-t0
    frames++
    if(f.splashed)wet=true
    if(shots[next]!=null&&born>=shots[next]){
       render()
       stills.push([next++,R.domElement.toDataURL('image/jpeg',.928)])
    }
    check(line.visible,'Lost line')
    line.localToWorld(grab.copy(grip))
    line.getWorldPosition(stow)
    line.getWorldQuaternion(turn)
    arm.mug.palm.localToWorld(q.set(0,-.004,-.009))
    if(i){
       peak('coil',stow.distanceTo(previous)/dt,born)
       peak('spin',turn.angleTo(oldQ)/dt,born)
       peak('cox',q.distanceTo(prevPalm)/dt,born)
       peak('elbow',arm.elbow.distanceTo(elbow)*1.813/dt,born)
       peak('lean',C.position.distanceTo(prior)/dt,born)
    }
    if(a.landed&&age>=h.arrives&&age<=h.arrives+.361)peak('catch',grab.distanceTo(q),born)
    if(a.step===9&&a.stay>1.143)peak('fast',stow.distanceTo(h.post.clone().applyMatrix4(a.art.root.matrixWorld)),born)
    elbow.copy(arm.elbow);previous.copy(stow);oldQ.copy(turn);prior.copy(C.position)
    prevPalm.copy(q)
    if(hand.visible){
       poses++
       const rig=hand.getWorldPosition(v0)
       if(time-f.at>.552&&age<h.release)peak('hold',grab.distanceTo(rig),born)
       hand.getWorldQuaternion(axis).multiply(r.mount.quaternion)
       peak('rim',+r.inFrame,born)
       peak('drape',r.drape,born)
       peak('reach',temp.set(.192,-.216,.064).applyAxisAngle(up,f.y).add(C.position).distanceTo(r.wrist),born)
       if(was){
          peak('speed',r.wrist.distanceTo(wrist)/dt,born)
          peak('wrist',axis.angleTo(before)/dt,born)
       }
       wrist.copy(r.wrist);before.copy(axis)
    }
    was=hand.visible
    if(a.step===9&&a.stay>1.774)break
    if(a.step!==8||born<1.354||!action||f.wind)continue
    if(miss&&!throws)check(!a.withinReach,'Too close to miss')
    else if(!a.withinReach)continue
    use()
    check(f.wind,'Did not cast')
    throws++
 }
 prefs.still=old
 return {landed:a.step===9,wet,throws,poses,frames,measurements,when,stills}
}
