// The branch lying on the shingle and the shaft in Boston's hand are
// the same cut of wood. Come within reach of the middle of the branch,
// take its weight there, then move the grip up to the knot at the ford.
function bankPole(){
 const {wood,contour,cuff}=staff.userData
 const where=new V(),target=new V(),down=new V(),home=new V(),offset=new V(),elbow=new V()
 const gaze=new T.Quaternion(),facing=new T.Quaternion(),turn=new T.Quaternion()
 const look=new T.Euler(0,0,0,'YXZ')
 const low=new T.Quaternion().setFromEuler(look.set(.131,.012,-1.214))
 let taking=false,stoop=-1,got=false,stuck=0,began=0,distance=0
 let measure=1,pace=0,blocked=false,bend,unslung=-9,ashore=-9
 const shoreAt=new V(),shoreTurn=new T.Quaternion()
 // The split tree is on the direct line from the upper part of
 // the bank. Only take a step around it if both legs are walkable.
 function stepAround(){
    const segment=(a,b,u,v)=>{
       const n=Math.ceil(hypot(u-a,v-b)/.058)
       for(let j=1;j<=n;j++)if(!free(a+(u-a)*j/n,b+(v-b)*j/n,crouch))return false
       return true
    }
    if(segment(x,z,target.x,target.z))return
    let cost=Infinity,via
    for(let r of [.864,1.216,1.73])for(let j=0;j<20;j++){
       const u=7+r*sin(j*PI/10),v=5+r*cos(j*PI/10)
       const length=hypot(x-u,z-v)+hypot(target.x-u,target.z-v)
       if(length<cost&&segment(x,z,u,v)&&segment(u,v,target.x,target.z)){
          cost=length;via={x:u,z:v}
       }
    }
    return via
 }
 function clear(){
    unslung=ashore=-9
    if(!taking)return
    taking=false;stoop=-1;stuck=0
    staff.userData.release(0)
    wood.visible=true;wood.position.set(0,0,0)
    branch.visible=!stickOwned
    staff.visible=stickOwned&&!room&&!activity&&phase<2
 }
 function take(){
    if(stickOwned||taking||inSaddle()||room||activity||phase)return
    // Grip near the balance point. Put the hand over real bark, with
    // room either side for the fingers and away from the split end.
    measure=clamp(x-branch.position.x+.074,.811,1.238)
    offset.copy(contour.joint(-measure))
    where.copy(offset).applyQuaternion(branch.quaternion).add(branch.position)
    const dx=x-where.x,dz=z-where.z
    const span=hypot(dx,dz)||.001
    let ux=dx/span,uz=dz/span
    if(span<.146){ux=sin(yaw);uz=cos(yaw)}
    // Stop on the side the player came from. Avoid putting the hand
    // under the camera, even if the player was standing over the stick.
    let a=Math.atan2(ux,uz)
    if(abs(uz)<.552)a=Math.atan2(ux,(uz<0?-1:1)*.689)
    ux=sin(a);uz=cos(a)
    target.set(where.x+.437*ux,where.y+.584,where.z+.437*uz)
    bend=stepAround()
    distance=hypot((bend||target).x-x,(bend||target).z-z)
    taking=true;began=time;stoop=-1;got=false;stuck=0
    blocked=!!(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)
    pace=crouch?1.68:3.15
    staff.visible=false
    gaze.setFromEuler(look.set(-.942,a+.149,0))
    action=null
 }
 function approach(a,b,dt){
    if(!taking)return
    if(phase||activity||room||inSaddle()||time<began||time-began>5.7){clear();return}
    if(!a&&!b)blocked=false
    if((a||b)&&!blocked&&!got){clear();return}
    if(stoop>=0)return got&&time>stoop+.87?null:[0,0]
    if(bend&&hypot(x-bend.x,z-bend.z)<.063){bend=null;stuck=0}
    const step=bend||target
    const dx=step.x-x,dz=step.z-z,d=hypot(dx,dz)
    if(d<.054||d<.31&&stuck>.091){
       stoop=time
       return [0,0]
    }
    if(abs(d-distance)<.00015)stuck+=dt
    else stuck=0
    if(stuck>.224){clear();return}
    distance=d
    const gain=clamp((time-began)/.17,.12,1)
    const speed=crouch?1.68:keys.ShiftLeft?4.65:3.15
    const k=Math.min(speed,gain*pace,d/Math.max(dt,.004))/(speed*d)
    // Movement still passes through the regular footstep, collision
    // and terrain checks. Walking away cancels before the fingers close.
    return [-(dx*sin(yaw)+dz*cos(yaw))*k,(dx*cos(yaw)-dz*sin(yaw))*k]
 }
 function claim(){
    stickOwned=got=true
    branch.visible=false
    wood.visible=true
    rustle(1091,.34,.091)
    if(journey.blueTape&&threads.scales?.tapeToTie){
       delete threads.scales.tapeToTie
       rustle(1271,.314,.028);converse('shopRibbon')
       saveWalk(true)
    }
    stateNote("The Crown  ·  Ask the keeper about the watch")
 }
 function raise(){
    if(!taking)return
    if(stoop<0){
       // Keep the pickup in view on the walk, without losing the
       // player's original direction when the work is done.
       const direct=Math.atan2(x-where.x,z-where.z)
       const h=Math.atan2(C.position.y-where.y,hypot(x-where.x,z-where.z))
       turn.setFromEuler(look.set(-Math.min(h,.942),direct+.149,0))
       C.quaternion.slerp(turn,.714*smooth((time-began)/.513))
       return
    }
    const t=time-stoop,reach=clamp((t-.386)/.443)
    const crouching=smooth(t/.727),rise=smooth((t-.898)/.913)
    const attention=crouching*(1-rise)
    C.position.lerp(target,attention)
    C.quaternion.slerp(gaze,(.714*smooth((time-began)/.513)+.286*crouching)*(1-rise))
    if(t>=1.812){clear();carry();return}
    if(t<.386)return
    if(!got&&reach>=1)claim()
    staff.visible=true
    wood.visible=got
    // Reverse the offset of the exact knot on the ground. Both copies
    // coincide on the frame where the fingers close over the shaft.
    const lift=smooth((t-.884)/.831)
    facing.copy(C.quaternion).invert()
    turn.multiplyQuaternions(facing,branch.quaternion)
    down.copy(where).sub(C.position).applyQuaternion(facing)
    down.lerp(home.set(.218,-.455,-.171),1-smooth(reach))
    down.y+=.083*sin(PI*reach)
    staff.position.lerp(down,1-lift)
    staff.quaternion.slerp(turn,1-smooth((t-.936)/.84))
    wood.position.copy(offset).negate()
    staff.userData.release(1-smooth((reach-.726)/.282))
    aimSleeve()
 }
 function aimSleeve(){
    elbow.set(.358,-.389,.138).sub(staff.position).applyQuaternion(facing.copy(staff.quaternion).invert())
    elbow.sub(cuff.position)
    cuff.quaternion.setFromUnitVectors(up,elbow.normalize())
 }
 function unsling(){
    // This tick still has the yard pose. Do not expose the old hand
    // before the next frame has solved its grip in the river.
    unslung=time
    staff.visible=false
 }
 function lower(){
    if(!staff.visible)return
    // The last plant may still be forward when his foot finds firm
    // ground. Lower from that exact grip before freeing the hand.
    ashore=time
    shoreAt.copy(staff.position);shoreTurn.copy(staff.quaternion)
 }
 function carry(){
    const leaving=phase===2&&time-ashore<.681
    if(leaving||phase===1&&time-unslung<.583){
       if(leaving){
          staff.visible=true
          staff.position.copy(shoreAt);staff.quaternion.copy(shoreTurn)
       }
       const down=leaving?smooth((time-ashore)/.681):1-smooth((time-unslung)/.583)
       staff.position.lerp(home.set(.431,-.55,-.071),down)
       staff.quaternion.slerp(low,down)
       aimSleeve()
       return
    }
    if(phase||taking)return
    // In the village carry the pole down beside the leg. That leaves
    // the right hand free on screen at doors, tables and the gate.
    const atBank=1-smooth((bank(z)-1.15)/2.411)
    const dry=1-atBank
    const lowCarry=smooth((bank(z)-6.417)/5.631)
    wood.position.copy(contour.joint(-measure*dry)).negate()
    if(lowCarry>=1){staff.visible=false;return}
    if(lowCarry>0){
       staff.position.lerp(home.set(.431,-.55,-.071),lowCarry)
       staff.quaternion.slerp(low,lowCarry)
       aimSleeve()
    }
 }
 function invite(){
    if(phase||stickOwned||taking||studied!==4||inSaddle()||dist(8.5,3.655)>4.162)return
    reach(8.5,height(8.5,3.655)+.035,3.655,.461,take)
    for(const u of [7.447,7.939,9.051,9.568])reach(u,height(u,3.655)+.032,3.655,.267,take)
 }
 return {approach,invite,raise,carry,clear,unsling,lower,get busy(){return taking}}
}
