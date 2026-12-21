
// Positions in metres from the work surface. Keep the point of contact fixed
// between finger and thumb as the hand rotates, including when the other
// player reaches over from the far side. The sleeve turns about the wrist.
function handOnTable(where,{far=false,pale=false,coat=null,point=false,reach=.31,behind=.82,rest=null,fromBelow=false}={}){
 const hand=groupAt(where),sign=far?-1:1
 hand.visible=false
 if(!point)hand.userData.fine={value:0}
 if(pale)hand.userData.skinTone=new T.Color(4.279,5.429,5.921)
 const cuff=makeFist(hand,point?'point':'pinch')
 if(far)cuff.userData.across=true
 if(coat)cuff.children[0].material.color.setHex(coat)
 const thumb=hand.userData.thumbnail
 const gripPoint=new V(),elbow=new V()
 const origin=new V(),p=new V(),stride=new V(),next=new V()
 const foot=softSpot(where,0,0,.192,.291,.002,.471)
 foot.visible=false
 let ready=false,last=-1
 const facing=new T.Quaternion(),pose=new T.Euler(0,0,0,'YXZ')
 function off(){hand.visible=foot.visible=false}
 function show(at,amount=1,closed=0,roll=0,floor=.012,turn=0,tilt=0){
   if(!rest&&amount<.002){off();return}
   if(!ready){
      hand.traverse(o=>{
        if(!o.isMesh)return
        o.castShadow=o.receiveShadow=true
        if(/^(fine-pinch|ordinary-grip)(?:-stone-house-probes)?$/.test(o.material.customProgramCacheKey())){
           o.customDepthMaterial=skinDepth(o,'pinching'+point)
           ready=true
        }
      })
   }
   hand.visible=true
   const relax=1-amount
   const yaw=Math.atan2(.322-sign*at.x,.776-sign*at.z)-.273+turn
   const incline=-.53+.167*relax-.071*closed+tilt
   // Figure the pinch point first. When the cursor crosses the wrist
   // line, the shortest turn through that spot can approach a half
   // revolution. Turn around the fingertip at a finite rate.
   facing.setFromEuler(pose.set(incline,(far?PI:0)+yaw,1.539+roll+.103*relax))
   const dt=time-last
   if(dt>=0&&dt<.177)hand.quaternion.rotateTowards(facing,8.71*dt)
   else hand.quaternion.copy(facing)
   last=time
   if(point){
      gripPoint.set(.011,.03,-.086)
   }else{
      hand.userData.fine.value=closed
      if(thumb)thumb.position.set(-.0032,.06033-.0187*closed,-.0481-.013*closed)
      gripPoint.set(-.002,.029-.007*closed,-.057-.003*closed)
   }
   // A player moves the elbow sideways along the table edge between
   // turns. Approaching every piece diagonally from the same corner
   // made a small reach cover over a metre in a tenth of a second.
   if(fromBelow)belowFrame(where,origin,sign,.232)
   else if(rest)origin.copy(rest)
   else origin.set(.118*sign+.58*at.x,.126,.478*sign+.064*at.z)
   const reachIn=amount+.037*sin(tau*amount)
   next.lerpVectors(origin,at,reachIn)
   next.y+=.041*sin(reachIn*PI)
   if(dt>0&&dt<.163){
      stride.subVectors(next,p)
      if(amount<.998||stride.lengthSq()>13.69*dt*dt)stride.clampLength(0,dt*3.67)
      p.add(stride)
   }else p.copy(next)
   hand.position.copy(p).sub(gripPoint.applyQuaternion(hand.quaternion))
   elbow.set(sign*reach+.356*p.x,.222+.29*p.y,sign*behind)
   sleeveToElbow(hand,cuff,elbow,.492,2.67)
   foot.visible=true
   foot.position.set(p.x+.038*sign,floor+.001,p.z+.071*sign)
   foot.rotation.set(-HALF,yaw,0,'YXZ')
   foot.material.opacity=amount*clamp(.512-(p.y-floor)*2.203,0,.49)
 }
 // Follow a place on the table, with a continuous approach and
 // retreat. Moving the cursor or interrupting a speaker can change
 // the destination mid-gesture without resetting the arm.
 let level=0,previous=-1
 const destination=new V()
 function indicate(at,roll=0,floor=.008,turn=0,tilt=0){
   const dt=time-previous
   previous=time
   if(dt>.19||dt<0)level=0
   const step=clamp(dt,0,.064)
   if(at){
     destination.copy(at)
     level=Math.min(1,level+step/.306)
   }else level=Math.max(0,level-step/.319)
   show(destination,smooth(level),0,roll,floor,turn,tilt)
 }
 workHands.set(hand,()=>{
   off();level=0;last=previous=-1
 })
 return {hand,show,off,indicate}
}


// Full grip for a handle, broad palm for dough. The physical tool supplies
// an axis or a palm plane, in the same units as the room.
// A place to lower a tool hand between jobs. Lens-relative depth
// keeps a retreat continuous on a tall window as well as a wide one.
function belowFrame(where,v,side=1,width=.272){
 const depth=Math.min(.242,.194*C.projectionMatrix.elements[5])
 return where.worldToLocal(C.localToWorld(v.set(side*width,-.427,-depth)))
}
function tableArm(parent,model='grip',left=false,{pale=false,coat=null}={}){
 const hand=groupAt(parent),mirror=left?-1:1
 hand.visible=false
 hand.scale.x=mirror
 if(pale)hand.userData.skinTone=new T.Color(4.279,5.429,5.921)
 const sleeve=makeFist(hand,model)
 if(coat)sleeve.children[0].material.color.setHex(coat)
 const socket=new V(),back=new V(),lastWrist=new T.Quaternion()
 let ready=false
 function off(){hand.visible=false}
 function show(at,pitch,yaw,roll,elbow,offset,twist=0,maxArc=Infinity){
    if(!ready){
       hand.traverse(o=>{
         if(!o.isMesh)return
         o.castShadow=o.receiveShadow=true
         if(/^(fine-pinch|ordinary-grip)(?:-stone-house-probes)?$/.test(o.material.customProgramCacheKey())){
           o.customDepthMaterial=skinDepth(o,hand.userData.fine?'pinching-at-work':'grip-at-work')
           ready=true
         }
       })
    }
    const ease=hand.visible&&maxArc<PI
    if(ease)lastWrist.copy(hand.quaternion)
    hand.visible=true
    if(pitch?.isQuaternion)hand.quaternion.copy(pitch)
    else hand.rotation.set(pitch,yaw,roll,'YXZ')
    if(twist)hand.rotateY(twist)
    if(ease)hand.quaternion.copy(lastWrist.rotateTowards(hand.quaternion,maxArc))
    hand.position.copy(at)
    if(offset){
       socket.copy(offset);socket.x*=mirror
       hand.position.sub(socket.applyQuaternion(hand.quaternion))
    }
    back.copy(elbow).sub(hand.position).applyQuaternion(jointQ.copy(hand.quaternion).invert())
    back.x*=mirror
    back.sub(sleeve.position)
    sleeve.scale.y=clamp((back.length()+.067)/.492,.64,2.96)
    sleeve.quaternion.setFromUnitVectors(up,back.normalize())
 }
 const jointQ=new T.Quaternion()
 workHands.set(hand,off)
 return {hand,sleeve,show,off}
}


// Work at arm's length, even for puzzles laid out in the craft's own
// units. Hits remain in metres. On a narrow window the eye backs away.
function closeWork(a,table,size,{h=.713,z=.431,down=1.026,fov=58,aspect=1.672,
  x=0,y=.004,front=0,limit=1.34}={}){
 const parent=groupAt(table,x,y,front)
 parent.scale.setScalar(size)
 const at=(u,b,v)=>new V(x+size*u,y+size*b,front+size*v)
 const point=new V()
 function cursor(){
    return point.set((a.pointer.x-x)/size,0,(a.pointer.z-front)/size)
 }
 a.view=true
 a.camera=()=>{
    const span=tableScale(a,aspect,fov,limit)
    C.position.copy(table.position).add(new V(x,y+h*span,front+z*span))
    C.rotation.set(-down,0,0)
    C.updateMatrixWorld(true)
 }
 function area(name,u,b,v,rx,rz,fn,when){
    return a.area(name,x+u*size,y+b*size,front+v*size,rx*size,rz*size,fn,when)
 }
 function part(name,node,r,fn,when,up=0){
    return a.part(name,node,r*size,fn,when,up)
 }
 return {area,part,at,cursor,parent,size}
}

