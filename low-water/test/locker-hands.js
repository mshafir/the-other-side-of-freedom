// Test the bread locker as played, then circle back to it after opening
// the lid. That second action can be started from either end of the deck.
window.tryLocker=({hz=60,side=false,far=0,busy=false,still=false,glance=false,shots=[],drop=false})=>{
 startSim()
 if(activity)endActivity()
 const old=prefs.still
 prefs.still=+still
 const a=beginPilot(),b=a.art
 const {fist,open,canvasFolds}=b.locker
 const axis=new V(),hand=new V(),look=new T.Quaternion(),inHand=new V(),last=new V(),till=new T.Quaternion(),view=new V(),eye=new V()
 const shoulder=new V(),joint=new V(),tip=new V(),from=new T.Matrix4(),left=new T.Quaternion(),images=[]
 const rigs=[fist,open].map(o=>testHands.find(r=>r.hand===o))
 let index=0,total=0,n=0
 const data={},when={}
 const peak=(k,value,t)=>{
    if(!Number.isFinite(value))throw Error('Non-finite value '+k)
    if(data[k]==null||data[k]<value){
       data[k]=+value.toFixed(6);when[k]=+t.toFixed(4)
    }
 }
 if(side){a.u=.028;a.v=2.694}
 advance(.44,.027)
 for(let stage of [0,1]){
    if(stage&&far){
       if(far===1){a.u=.731;a.v=4.565}
       if(far===2){a.u=-.558;a.v=1.866}
       if(far===3){a.u=.971;a.v=1.471}
       if(far===4){a.u=-.791;a.v=3.111}
       crouch=false;advance(.517,.017)
    }
    pilotAct()
    const at=time,letter=stage?'sack':'lid'
    const rig=rigs[stage]
    let lastFrame=false
    for(let i=0;i<hz*4;i++){
       if(stage===0&&!a.hinge||stage===1&&a.stay>3.85)break
       const dt=drop&&i%39===17?.0667:1/hz
       const t=time+dt-at
       if(stage&&busy){
          keys={KeyW:t<1.724,KeyD:t<.734}
          if(t>.167&&t<1.35)yaw+=dt*2.6
          if(i===Math.round(.334*hz))a.undo()
       }
       const looking=stage&&glance&&t>.317
       if(looking)pitch=Math.min(.72,pitch+dt*2.515)
       const asked=pitch
       update(dt)
       if(looking)check(abs(pitch-asked)<.001,'Looked away from the sail')
       dressFingers(S)
       total++
       b.pilot.updateWorldMatrix(true,false)
       from.copy(b.pilot.matrixWorld).invert()
       view.copy(C.position).applyMatrix4(from)
       if(i)peak(letter+'Body',view.distanceTo(eye)/dt,t)
       eye.copy(view)
       while(shots[index]?.[0]<stage)index++
       const snap=shots[index]
       if(snap&&snap[0]===stage&&t>=snap[1]){
          render()
          const jpg=R.domElement.toDataURL('image/jpeg',.949)
          images.push([index,jpg]);index++
       }
       if(!rig.hand.visible){lastFrame=false;continue}
       n++
       rig.mount.updateWorldMatrix(true,false)
       hand.copy(rig.wrist).applyMatrix4(from)
       rig.mount.getWorldQuaternion(look)
       left.copy(b.pilot.quaternion).invert()
       look.premultiply(left)
       const yawAt=(rig.cuff.userData.body?a.bundle.bodyYaw:yaw)-b.pilot.rotation.y
       shoulder.set(.192,-.215,.064).applyAxisAngle(up,yawAt).add(eye)
       peak(letter+'Reach',hand.distanceTo(shoulder),t)
       peak(letter+'Sleeve',rig.drape,t)
       peak(letter+'Angle',rig.angle*180/PI,t)
       peak(letter+'Rim',rig.inFrame?-rig.end.z:0,t)
       inHand.copy(hand).sub(view).applyQuaternion(left.multiply(C.quaternion).invert())
       if(lastFrame){
          peak(letter+'Pace',hand.distanceTo(last)/dt,t)
          peak(letter+'View',inHand.distanceTo(joint)/dt,t)
          peak(letter+'Turn',look.angleTo(till)/dt,t)
       }
       lastFrame=true
       last.copy(hand);till.copy(look);joint.copy(inHand)
       if(stage&&canvasFolds.visible){
          // The opened box has a solid lip. Sweeping the actual cloth
          // catches a hand which works but pulls the linen through oak.
          canvasFolds.updateMatrix()
          let wood=0,worst=0
          const e=canvasFolds.matrix.elements
          for(const g of canvasFolds.children){
             const p=g.geometry.attributes.position
             const c=cos(g.rotation.y),s=sin(g.rotation.y)
             for(let k=0;k<p.count;k++){
                const u=p.getX(k)*c+p.getZ(k)*s,v=p.getZ(k)*c-p.getX(k)*s,h=p.getY(k)
                const y=e[1]*u+e[5]*h+e[9]*v+e[13]
                if(y>.482||y<.047)continue
                const x=abs(e[0]*u+e[4]*h+e[8]*v+e[12]),z=abs(e[2]*u+e[6]*h+e[10]*v+e[14])
                if(x<.402&&z<.304&&(x>.362||z>.261)){
                   wood++
                   worst=Math.max(worst,.482-y)
                }
             }
          }
          peak('clip',wood,t)
          peak('depth',worst,t)
       }
       if(!stage){
          tip.set(.042,-.009,0)
          b.cover.userData.pull.localToWorld(tip)
          fist.getWorldPosition(axis)
          if(b.cover.rotation.x<-.032&&b.cover.rotation.x>-.36)peak('brass',tip.distanceTo(axis),t)
       }
    }
    keys={}
 }
 const result={data,when,n,total,step:a.step,images}
 endActivity();prefs.still=old
 return result
}
