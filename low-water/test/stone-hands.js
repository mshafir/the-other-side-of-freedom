// A quick tap used to teleport the visible hand to the predicted release
// pose for one frame. Test the input boundary as well as rendered frames.
tests.handful=()=>{
 let casts=0,poses=0,fast=0,spin=0,drift=0
 const prior=new V(),palm=new V(),q=new T.Quaternion()
 for(const hz of [24,60,120])for(const held of [0,.038,.117,.237,.937]){
    restPebble();resetStreet();phase=1;night=1;tossTime=-9
    travelTo(3.012,68.537,.266,.327)
    advance(.15)
    keys={KeyQ:true};liftPebble()
    const step=1/hz
    let visible=false,thrown=false
    function sample(){
       if(handCast.visible){
          if(visible){
             fast=Math.max(fast,handCast.position.distanceTo(prior)/step)
             spin=Math.max(spin,handCast.quaternion.angleTo(q)/step)
          }else{
             C.updateMatrixWorld(true)
             palm.copy(handCast.position).project(C)
             check(palm.y<-.95,'Throw appeared above the lower edge '+palm.y)
          }
          if(!pebble?.thrown){
             palm.copy(rockInHand).applyQuaternion(handCast.quaternion).add(handCast.position)
             check(stone.visible&&palm.distanceTo(stone.position)<1e-5,'Stone slipped before release')
          }
          prior.copy(handCast.position);q.copy(handCast.quaternion);poses++
       }
       visible=handCast.visible
    }
    for(let k=0;k<Math.round(held*hz);k++){update(step);sample()}
    const at=handCast.position.clone(),before=handCast.quaternion.clone()
    keys={};letFly()
    check(pebble,'No throw on key release')
    check(visible===handCast.visible&&at.distanceTo(handCast.position)<1e-6&&
      before.angleTo(handCast.quaternion)<1e-5,'Aiming moved the wrist')
    for(let k=0;k<.919*hz;k++){
       // Look to the left while the arm comes up. Sample the first
       // ballistic frame independently of the player's input frame.
       if(!thrown)yaw+=step*.72
       update(step);sample()
       if(!thrown&&pebble?.thrown){
          castPose(releasePose,castRelease,pebble.charge,1)
          palm.copy(rockInHand).applyQuaternion(releasePose.quaternion).add(releasePose.position)
          drift=Math.max(drift,1000*palm.distanceTo(pebble.origin))
          thrown=true
       }
    }
    check(thrown&&!handCast.visible,'Throw failed to finish')
    casts++
 }
 keys={KeyQ:true};restPebble();tossTime=-9;liftPebble()
 advance(.378);check(handCast.visible,'No hand to cancel')
 keys={};restPebble();advance(.13)
 check(!stoneThrown(),'Cancelled throw still active')
 check(drift<1,'Stone jumped on release '+drift+' mm')
 check(fast<6&&spin<13,'Throw too sudden '+fast+' '+spin)
 return {casts,poses,fast,spin,drift}
}

// Use the door and table contacts. Look away just as the feet of the
// glass settle and fail if they keep rotating with the camera.
function traceGlass(hz,turn){
 const g=indoor.glass,up=g.exchange?.up
 check(g.exchange,'Lost the frame')
 const pos=g.base.position.clone(),q=g.base.quaternion.clone()
 const start=time
 let peak=0,spin=0,firstTouch
 for(let i=0;i<2*hz&&g.exchange;i++){
   if(turn&&time-start>.213&&time-start<.734)yaw+=2.33/hz
   update(1/hz)
   peak=Math.max(peak,g.base.position.distanceTo(pos)*hz)
   spin=Math.max(spin,g.base.quaternion.angleTo(q)*hz)
   pos.copy(g.base.position);q.copy(g.base.quaternion)
   if(g.exchange?.contact&&firstTouch==null)firstTouch=time-start
   if(!up&&firstTouch!=null){
      check(pos.distanceTo(caseSight.table)<1e-4,'Table slid away')
   }
   if(up)check(pos.y>-.016,'Glass through the hall floor '+pos.y)
 }
 check(!g.exchange&&firstTouch>.39&&firstTouch<.957,'Mistimed release '+firstTouch)
 check(spin<11.2&&peak<5,'Jump at the table '+[peak,spin,hz,up])
 return [peak,spin]
}
tests.glassHands=()=>{
 tryHouse()
 const s=silverStory(),g=indoor.glass
 let high=0,fast=0,n=0
 for(let hz of [24,60,120])for(let low of [false,true])for(let hall of [true,false]){
    s.glass=hall?-1:1
    crouch=low
    enterLease(hall?[1,-1,-.369,2.627,.069,-.098]:[2,-1,3.681,1.921,2.912,-.362])
    const p=hall?new V(-.927,.438,1.361):caseSight.table
    insidePin(h=>h.p.distanceTo(p)<.04,hall?'glass in hall':'table')
    check(s.glass===(hall?1:2),'Wrong room for the glass')
    const [v,w]=traceGlass(hz,true)
    high=Math.max(high,v);fast=Math.max(fast,w);n++
    if(!hall&&low){
       enterLease([2,-1,x,z,yaw,pitch])
       check(g.base.position.distanceTo(p)<.0001&&!g.exchange,'Duplicate lift')
    }
 }
 return {motions:n,peak:high,turn:fast}
}
