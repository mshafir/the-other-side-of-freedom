// Drive the post interaction through normal controls, including the
// refusal of an approach that still carries too much speed.
window.tryTheHook=({hz=60,drop=false,still=false,u=214.82,v=-22.7,heading=.318,fast=false,shots=[]})=>{
 startSim()
 const old=prefs.still
 prefs.still=+still
 const a=startArrival()
 keys={KeyW:true};update(.017);keys={}
 check(a.step===1,'No stroke')
 const {arm,hook,catchHook}=harborArrival
 const {pair,post,shaft,crown,noose}=catchHook
 const actors=[{hand:arm,sign:1},...pair].map(({sign,hand})=>({
    sign,hand,r:testHands.find(x=>x.hand===hand),turn:new T.Quaternion(),
    place:new V(),world:new V(),held:false
 }))
 const camera=new V(),sleeve=new V(),right=new V()
 const M=new T.Matrix4(),finger=new V(),tip=new V(),q=new T.Quaternion()
 const distances={},when={},frames=[]
 let next=0,now=0,count=0,hands=0,planted=0,last=false
 let lastTip=new V(),lastAngle=new T.Quaternion()
 const peak=(k,n)=>{
    check(Number.isFinite(n),'Non-finite '+k)
    if(distances[k]==null||n>distances[k]){
       distances[k]=+n.toFixed(6)
       when[k]=+now.toFixed(4)
    }
 }
 advance(.75,1/hz)
 const trial=(speed)=>{
    Object.assign(a,{u,v,heading,section:2,pace:speed,spin:0,cross:54})
    attn(post.x,post.z)
 }
 if(fast){
    trial(2.613)
    check(a.step===1&&a.bump&&!hook.visible,'Grabbed the post at speed')
 }
 trial(1.347)
 check(a.step===2,'No post')
 const born=time
 for(let i=0;now<a.drawTime+.093;i++){
    const dt=drop&&i%15===9?.067:1/hz
    update(dt)
    now=time-born
    dressFingers(S)
    count++
    right.set(cos(yaw),0,-sin(yaw))
    C.updateMatrixWorld(true)
    M.copy(C.matrixWorldInverse)
    if(hook.visible){
       peak('extension',Math.abs(hook.scale.z-1))
       hook.localToWorld(tip.set(0,0,-4.12))
       if(a.hooked)peak('moored',crown.distanceTo(noose.position))
       if(!a.hooked){
          tip.z+=.224;peak('bight',tip.distanceTo(noose.position));tip.z-=.224
       }
       if(a.hooked&&now<a.drawTime-.755){
          planted++;peak('iron',tip.distanceTo(post))
       }
       if(last){
          peak('ironSpeed',tip.distanceTo(lastTip)/dt)
          peak('shaftTurn',hook.quaternion.angleTo(lastAngle)/dt)
       }
       lastTip.copy(tip);lastAngle.copy(hook.quaternion)
    }
    last=hook.visible
    for(const h of actors){
       const {hand,sign,r}=h
       if(!hand.visible){h.held=false;continue}
       hands++
       sleeve.copy(C.position).addScaledVector(right,.192*sign)
       sleeve.y-=.216
       sleeve.x+=.064*sin(yaw);sleeve.z+=.064*cos(yaw)
       const item=hand===arm?'oar':'hook'
       peak(item+'Reach',sleeve.distanceTo(r.wrist))
       peak(item+'Sleeve',r.drape)
       peak(item+'Rim',r.inFrame?-r.end.z:0)
       peak(item+'Fold',r.angle*180/PI)
       if(item==='hook'&&now>.79&&now<a.drawTime-.521){
          finger.subVectors(hand.position,hook.position)
          const at=finger.dot(shaft)
          peak('handOnShaft',finger.addScaledVector(shaft,-at).length())
          peak('offEnd',Math.max(0,-at,at-4.1))
       }
       camera.copy(r.wrist).applyMatrix4(M)
       r.mount.getWorldQuaternion(q)
       if(h.held){
          peak(item+'Speed',Math.min(camera.distanceTo(h.place),h.world.distanceTo(r.wrist))/dt)
          peak(item+'Turn',q.angleTo(h.turn)/dt)
       }
       h.place.copy(camera);h.world.copy(r.wrist);h.turn.copy(q);h.held=true
    }
    if(shots.length>next&&now>=shots[next]){
       render()
       frames.push({t:now,frame:R.domElement.toDataURL('image/jpeg',.9)})
       next++
    }
 }
 const released=!arm.visible&&!pair.some(a=>a.hand.visible)&&!hook.visible
 prefs.still=old
 return {distances,when,count,hands,planted,frames,released,done:a.hooked,sec:a.drawTime}
}

