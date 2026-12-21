// Lift the coil from the deck and throw to the officer. Exercise the miss,
// too. The heaving line should be back aboard for another throw.
window.tryTheLine=({hz=60,miss=false,drop=false,still=false,shots=[],late=false,look=0,glance=false})=>{
 startSim()
 if(activity)endActivity()
 const old=prefs.still
 prefs.still=+still
 hush();phase=3;journey.ashore=false;journey.loose=true;journey.onStage=true
 rowTask=null
 resumeTrail()
 night=.942;light()
 advance(.731,1/hz)
 const p=rowTask.comingIn,hand=handLine.hand,loop=handLine.root
 const rig=testHands.find(r=>r.hand===hand)
 const data={},when={},images=[],at=[]
 const tip=new V(),last=new V(),prior=new T.Quaternion(),q=new T.Quaternion()
 const eye=new V(),high=new V(),knuckle=new V(),edge=new V(),prevPalm=new T.Quaternion(),deck=new T.Matrix4(),finger=new V(),camera=new V(),previousEye=new V()
 const prevLoop=new V(),prevTurn=new T.Quaternion()
 const peak=(k,v,t)=>{
   if(!Number.isFinite(v))throw Error('Bad measurement '+k)
   if(data[k]==null||data[k]<v){data[k]=+v.toFixed(6);when[k]=+t.toFixed(4)}
 }
 let count=0,total=0,lastHand=false,lastLoop=false,next=0
 let a=frontRope.getWorldPosition(new V())
 attn(a.x,a.z)
 check(!!p.liftAt,'No coil')
 const record=(t,stage)=>{
    const xyz=v=>v.toArray().map(n=>Math.round(n*1000))
    at.push({s:stage,t:+t.toFixed(2),c:xyz(C.position),o:xyz(frontRope.getWorldPosition(a)),arm:hand.visible?xyz(rig.wrist):null,
       h:xyz(hand.position),b:xyz(onPier.hand),rope:loop.visible?xyz(loop.position):null,post:xyz(stageProps.lineup)})
 }
 for(const stage of [0,1]){
    if(stage){
       if(miss){yaw=0;pitch=look;update(.013);use()}
       else attn(onPier.hand.x,onPier.hand.z)
       check(p.throwAt&&p.success!==miss,'Unexpected throw')
    }
    const born=time,end=stage?(miss?3.561:3.047):late?4.116:1.691
    for(let i=0;time-born<end;i++){
       const dt=drop&&i%26===7?.0667:1/hz
       if(late&&!stage&&time-born>1.31)yaw+=.341*dt
       const moving=glance&&time-born>.231&&time-born<1.395
       if(moving){
           pitch=clamp(pitch+dt*(stage?-.86:.764),-1.316,1.316)
           yaw+=dt*(stage?-1.782:1.561)
       }
       const asked=[yaw,pitch]
       update(dt)
       if(moving)check(abs(normTurn(asked[0]-yaw))+abs(pitch-asked[1])<.001,'Overrode the player at the pier')
       dressFingers(S)
       const t=time-born
       const k=stage?'cast':'lift'
       total++
       if(shots.length&&(!i||i%Math.max(1,Math.round(hz/5))===0))record(t,stage)
       while(shots[next]?.[0]<stage)next++
       const snap=shots[next]
       if(snap&&snap[0]===stage&&t>=snap[1]){
          render()
          images.push([next,R.domElement.toDataURL('image/jpeg',.934)])
          next++
       }
       bow.updateWorldMatrix(true,false)
       deck.copy(bow.matrixWorld).invert()
       eye.copy(C.position).applyMatrix4(deck)
       if(i)peak(k+'Lean',eye.distanceTo(previousEye)/dt,t)
       previousEye.copy(eye)
       if(loop.visible){
          if(lastLoop&&i){
             peak(k+'Loop',loop.position.distanceTo(prevLoop)/dt,t)
             peak(k+'Spin',loop.quaternion.angleTo(prevTurn)/dt,t)
          }
          prevLoop.copy(loop.position);prevTurn.copy(loop.quaternion)
       }
       lastLoop=loop.visible
       const palm=onPier.palm
       palm.localToWorld(knuckle.set(.049,-.011,.092))
       onPier.group.children[1].localToWorld(edge.copy(onPier.arm.toHand))
       peak('seam',knuckle.distanceTo(edge),t)
       if(i)peak('palmTurn',prevPalm.angleTo(palm.quaternion)/dt,t)
       prevPalm.copy(palm.quaternion)
       if(loop.visible){
           loop.localToWorld(knuckle.copy(handLine.grip))
           if(!stage||t<.445)peak('ropeInHand',knuckle.distanceTo(hand.position),t)
           if(!miss&&stage&&t>=1.12&&t<2.004)peak('caught',knuckle.distanceTo(onPier.hand),t)
       }
       if(!hand.visible){lastHand=false;continue}
       count++
       high.set(.192,-.216,.064).applyAxisAngle(up,p.bodyY).add(C.position)
       peak(k+'Reach',rig.wrist.distanceTo(high),t)
       peak(k+'Sleeve',rig.drape,t)
       peak(k+'Angle',rig.angle*180/PI,t)
       peak(k+'Rim',rig.inFrame?-rig.end.z:0,t)
       tip.copy(rig.wrist).applyMatrix4(deck)
       rig.mount.getWorldQuaternion(q)
       finger.copy(rig.wrist).applyMatrix4(C.matrixWorldInverse)
       if(lastHand&&i){
          peak(k+'Speed',Math.min(last.distanceTo(tip),finger.distanceTo(camera))/dt,t)
          peak(k+'Turn',prior.angleTo(q)/dt,t)
       }
       camera.copy(finger);last.copy(tip);prior.copy(q)
       lastHand=true
    }
 }
 const ready=miss?!p.liftAt&&!p.throwAt&&frontRope.visible:!!p.tied
 prefs.still=old
 clearReception()
 rowTask=null
 return {ready,total,count,data,when,images,at}
}
