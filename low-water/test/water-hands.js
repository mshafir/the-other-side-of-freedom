// Follow the palms from under water until they are below the screen.
// Let the player keep E down when coming up, willingly or out of air.
window.tryThePole=({hz=60,w=0,angle=-.32,up=-.36,turn=0,still=false,drop=false,early=false,step=false,
                     release=false,back=false,airOut=false,shots=[]}={})=>{
 startSim()
 const old=prefs.still
 prefs.still=+still
 const [left,right]=bedGrip.sleeves
 const arms=[left,right].map(cuff=>{
    const r=testHands.find(t=>t.cuff===cuff)
    return {r,hand:r.hand,point:new V(),before:new T.Quaternion(),seen:false}
 })
 plantAt(w,angle,1/hz)
 const start=time,at=early?.215:1.384
 const shoulder=new V(),camera=new V(),upAxis=new V(0,1,0)
 const inverse=new T.Matrix4(),rotate=new T.Quaternion(),p=new V()
 const distances={},when={},frames=[]
 let now=0,next=0,count=0,hands=0,held=0,drain=0,risen=0,on=false,off=false,again=false,open=false
 const peak=(k,n)=>{
    check(Number.isFinite(n),'Non-finite pole '+k)
    if(distances[k]==null||n>distances[k]){
       distances[k]=+n.toFixed(6)
       when[k]=+now.toFixed(4)
    }
 }
 pressGameKey({code:'KeyE'})
 for(let j=0;now<(airOut?7.96:back?4.15:2.641);j++){
    const dt=drop&&j%11===1?.064:1/hz
    if(release&&now>.706&&keys.KeyE)releaseGameKey('KeyE')
    yaw=angle+turn*sin(now*3.663)
    pitch=-.331+(up+.331)*smooth((now-.114)/.59)
    keys.KeyW=step&&now>.826&&now<1.062
    if(!airOut&&!off&&now>at){
       toggleDive()
       off=true
    }
    if(back&&off&&!again&&now>at+.176){
       toggleDive()
       releaseGameKey('KeyE')
       pressGameKey({code:'KeyE'})
       again=true
    }
    if(again&&now>at+1.838&&dive)toggleDive()
    update(dt)
    now=time-start
    count++
    if(winded)drain++
    if(!dive)risen++
    C.updateMatrixWorld(true)
    dressFingers(S)
    inverse.copy(C.matrixWorldInverse)
    const data=bedGrip.inspect()
    for(const [i,arm] of arms.entries()){
       let {hand,r,point,before}=arm
       const shown=hand.visible&&staff.visible
       if(!shown){
          if(arm.seen)peak('leftExit',arm.edge)
          arm.seen=false
          continue
       }
       hands++
       hand.updateWorldMatrix(true,false)
       hand.getWorldPosition(p)
       hand.getWorldQuaternion(rotate)
       camera.copy(p).applyMatrix4(inverse)
       const sign=i?1:-1
       shoulder.set(sign*.192,-.216,.064).applyAxisAngle(upAxis,yaw).add(C.position)
       const m=Math.max(.1,-camera.z)
       const weight=Math.max(Math.abs(camera.x)*C.projectionMatrix.elements[0],Math.abs(camera.y)*C.projectionMatrix.elements[5])/m
       const distance=r.wrist.distanceTo(shoulder)
       peak('reach',distance)
       if(weight<1&&camera.z<-.1)peak('inSight',distance)
       peak('sleeve',r.drape)
       if(!i&&weight<1)peak('seenSleeve',r.drape)
       peak('edge',r.inFrame?-r.end.z:0)
       peak('wrist',r.angle*180/PI)
       arm.edge=1-weight
       if(!i&&!arm.seen)peak('leftEntry',arm.edge)
       if(arm.seen){
          peak(i?'speed':'free',p.distanceTo(point)/dt)
          peak(i?'turn':'swing',rotate.angleTo(before)/dt)
       }
       if(!i){
          if(!dive)on=true
          if(data.steady&&data.weight>.95){
             const shaft=staff.userData.contour.joint(-.181-data.shorter)
             staff.userData.wood.localToWorld(shaft)
             peak('gap',shaft.distanceTo(p));held++
          }
          if(hand.children[0].children[0].getObjectByProperty('isMesh',true)?.morphTargetInfluences?.[0]>.78)open=true
       }
       before.copy(rotate);point.copy(p);arm.seen=true
    }
    if(next<shots.length&&now>=shots[next]){
       render()
       frames.push({t:now,frame:R.domElement.toDataURL('image/jpeg',.94)})
       next++
    }
 }
 releaseGameKey('KeyE')
 const clear=!dive&&!arms[0].hand.visible
 prefs.still=old
 return {count,hands,held,drain,risen,on,open,clear,distances,when,frames}
}
