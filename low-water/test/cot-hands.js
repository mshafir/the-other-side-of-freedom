// The working hinge and the two new nails are different endings to the
// same lift. Check both from the free camera and again with reduced motion.
window.tryTheCatch=({iron=2,hz=60,drop=false,still=false,watch=false,turn=0,shots=[]})=>{
 startSim()
 const prev=prefs.still
 prefs.still=+still
 const t=drafted(watch?9:5,iron)
 const {redRoom,draft}=shutterYard.pair
 const {palm,reachHand,swinging,glass,hammer,tapped,bar}=draft
 const frames=[],distances={},when={}
 const point=new V(),other=new V(),root=new V(),last=new V()
 const actors=[palm,reachHand,swinging,glass.hand].map(({hand},i)=>({
    hand,r:testHands.find(x=>x.hand===hand),old:new V(),turn:new T.Quaternion(),held:false,sign:i===0?-1:1
 }))
 let next=0,now=0,count=0,hands=0,tool=0,was=false,started=false,pressed=0,hammerWas=false
 const peak=(key,x)=>{
   check(Number.isFinite(x),'Invalid '+key)
   if(distances[key]==null||x>distances[key]){
      distances[key]=+x.toFixed(6)
      when[key]=+now.toFixed(4)
   }
 }
 if(watch)t.operate(-2.45,-1.721,.421)
 else{
    keys.KeyE=true
    t.operate(-2.448,-2.213,.524)
 }
 const born=time
 for(let n=0;n<hz*13&&activity?.kind==='draft';n++){
   const dt=drop&&n%13===5?.069:1/hz
   if(turn)yaw+=turn*(sin((now+dt)*3.1)-sin(now*3.1))
   update(dt)
   now=time-born
   if(activity?.kind!=='draft')break
   dressFingers(S)
   C.updateMatrixWorld(true)
   redRoom.updateWorldMatrix(true,false)
   count++
   if(hammer.visible){
      tool++
      check(iron&&swinging.hand.visible,'Unexpected hammer')
      hammer.localToWorld(point.set(0,-.179,0))
      swinging.hand.getWorldPosition(other)
      peak('grip',point.distanceTo(other))
      if(hammerWas)peak('handle',point.distanceTo(last)/dt)
      last.copy(point)
      hammerWas=true
      if(palm.hand.visible){
         palm.hand.getWorldPosition(other)
         peak('intersect',Math.max(0,.175-other.distanceTo(point)))
      }
   }else if(!watch&&draft.ironFoot.visible&&draft.stop.visible&&bar.rotation.x<-.0001){
      started=true
      pressed++
      if(bar.rotation.x>-.155)was=true
   }
   for(const [j,h] of actors.entries()){
      const {hand,r}=h
      if(!hand.visible){h.held=false;continue}
      hands++
      const k=['left','right','hit','lamp'][j]
      // Boston faces the wall. Free look at the second nail or the
      // catch need not carry his shoulders all the way round.
      root.copy(C.position)
      root.y-=.216
      root.x+=.064
      root.z-=h.sign*.192
      peak(k+'Reach',root.distanceTo(r.wrist))
      peak(k+'Fold',r.angle*180/PI);peak(k+'Cloth',r.drape)
      peak(k+'Edge',r.inFrame?-r.end.z:0)
      hand.getWorldPosition(point)
      if(h.held){
         peak(k+'Speed',h.old.distanceTo(point)/dt)
         peak(k+'Turn',hand.quaternion.angleTo(h.turn)/dt)
      }
      h.held=true;h.old.copy(point);h.turn.copy(hand.quaternion)
      if(watch){
         glass.lampStand.getWorldPosition(other);redRoom.worldToLocal(other)
         peak('down',.575-other.y)
      }
   }
   if(next<shots.length&&now>=shots[next]){
      render()
      frames.push({t:now,frame:R.domElement.toDataURL('image/jpeg',.93)})
      next++
   }
 }
 keys={}
 const ok=t.state.fitted&&(!watch||t.state.looked)&&!activity
 const free=actors.every(({hand})=>!hand.visible)
 prefs.still=prev
 return {ok,free,distances,when,frames,count,hands,tool,pressed,started,was,sec:now}
}
