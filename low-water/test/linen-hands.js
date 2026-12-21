// Feed the real hold, release and turn controls. The hand must keep
// the bow in the finger curl, including when a player interrupts a lift.
// Work in lid coordinates so a sleeve on the far side counts even if
// the camera cannot see the grip. Include the curved rim in the slab.
function testLidSpace(b,hand,at){
 const r=testHands.find(g=>g.hand===hand)
 const local=new T.Matrix4().copy(b.top.matrixWorld).invert()
 const elbow=r.fore.clone().add(r.cuff.position)
 r.mount.localToWorld(elbow)
 const segment=[at.clone(),r.wrist.clone(),elbow,C.localToWorld(r.end.clone())]
 for(const p of segment)p.applyMatrix4(local)
 let nearest=1,which,wall=1
 const point=new V()
 for(let j=0;j<3;j++)for(let k=0;k<=16;k++){
    point.lerpVectors(segment[j],segment[j+1],k/16)
    const edge=Math.max(0,hypot((point.x+.458)/.494,point.z/.668)-1)*.494
    const height=Math.max(0,abs(point.y-.016)-.026)
    const radius=j===0?.045:.058
    const gap=hypot(edge,height)-radius
    point.applyMatrix4(b.top.matrixWorld).sub(b.base.position)
    const side=Math.max(0,hypot(point.x/.49,point.z/.663)-1)*.49
    wall=Math.min(wall,hypot(side,Math.max(0,point.y-.77))-radius)
    if(gap<nearest){nearest=gap;which=[j,k,point.toArray().map(v=>+v.toFixed(3))]}
 }
 return {nearest,which,wall}
}
function rehearseLid({shots,angle=.56,releaseAt=1.821}={}){
 const b=linenBins[0],t=tale('wash')
 let clearance=1,atClearance,blocked=0,framing=0,rim=1
 let grips=0,withdrawals=0,offset=0,velocity=0,span=0,roll=0
 if(activity)endActivity()
 if(room)leave()
 night=phase=0
 journey.day=1
 for(const hz of shots?[60]:[24,60,120])for(const side of shots?[1]:[-1,1])for(const release of shots?[releaseAt]:[.237,1.061,1.433,1.821]){
    const dt=1/hz
    wickerLift.clear()
    t.stage=1;t.counted=0;suspicion=0;t.first=t.second=true
    b.open=0;b.pulling=false;keys={};hush()
    factor.x=359;factor.z=87;factor.looking=time+6
    travelTo(b.u+1.6*cos(angle)*side,b.v+1.6*sin(angle),Math.atan2(cos(angle)*side,sin(angle)),-.112)
    crouch=true;advance(.325,dt)
    attn(b.u,b.v)
    const last=new V(),eye=new V(),eyePrev=new V(),at=new V(),q=new T.Quaternion()
    let visible=false,held=false
    const start=time
    for(let i=0;i<3*hz;i++){
       const timeHeld=time-start
       keys.KeyE=timeHeld<release
       update(dt)
       dressFingers(S)
       if(shots)shots(timeHeld)
       const {left,right}=wickerLift
       check(!left.hand.visible||!right.hand.visible,'Extra hand on the bow')
       const hand=left.hand.visible?left.hand:right.hand
       if(!hand.visible){visible=false;continue}
       hand.getWorldPosition(at)
       const {nearest,which,wall}=testLidSpace(b,hand,at)
       rim=Math.min(rim,wall)
       if(nearest<0)blocked++
       if(nearest<clearance){clearance=nearest;atClearance=[hz,side,release,+timeHeld.toFixed(3),+b.open.toFixed(3),...which]}
       if(visible){
          velocity=Math.max(velocity,Math.min(at.distanceTo(last),eye.copy(at).sub(C.position).distanceTo(eyePrev))/dt)
          roll=Math.max(roll,q.angleTo(hand.quaternion))
       }
       if(timeHeld>.724&&timeHeld<release){
          const bow=b.top.localToWorld(new V(-.458,.067,(hand===left.hand?-1:1)*.757))
          offset=Math.max(offset,at.distanceTo(bow))
          span=Math.max(span,at.distanceTo(C.position))
          held=true;grips++
          if(b.open>=.999){
             for(const p of [b.top.localToWorld(new V(-.486,-.032,-.157)),b.base.localToWorld(new V(-.063,.765,(b.i-1.5)*.177))]){
                p.project(C);framing=Math.max(framing,abs(p.x),abs(p.y))
             }
          }
       }
       last.copy(at);eyePrev.copy(at).sub(C.position);q.copy(hand.quaternion);visible=true
    }
    check(held===(release>.6),'Missed the handle')
    check(!wickerLift.active&&(b.open===1)===(release>=1.51),'Lid after release '+[release,hz,b.open])
    withdrawals++
 }
 check(offset<1e-5&&span<.88&&velocity<5.4&&roll<.5,'Wicker '+[angle,offset,span,velocity,roll])
 check(!blocked&&rim>0,'Arm through the basket '+[angle,rim,clearance,...(atClearance||[])])
 check(framing<.935,'Missing the marks '+[angle,framing])
 return {grips,withdrawals,offset,span,velocity,roll,clearance,blocked,framing,rim}
}
tests.lidHands=()=>({runs:[.56,-.823,1.31,-.084].map(angle=>rehearseLid({angle}))})
window.lidShots=(times,angle,releaseAt)=>{
 startSim()
 const frames=[]
 rehearseLid({angle,releaseAt,shots:t=>{
    if(t>=times[frames.length]){
       light();render()
       frames.push(R.domElement.toDataURL('image/jpeg',.93))
    }
 }})
 return frames
}
