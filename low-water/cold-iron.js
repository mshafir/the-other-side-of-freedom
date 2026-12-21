// Faces, jaws and sleeve pivot in the frame of the tool. Its tips
// actually touch the nail head during the pull. The same hand can
// hold the ring on the shutter or feed the line over the sill.
function oldPincers(root,materials){
 const {steel,shine,soot}=materials
 const kit=groupAt(root)
 const rivet=groupAt(kit)
 // Viewed from above, sprung tails toward the carpenter (+X).
 const jaws=[]
 for(let sign of [-1,1]){
    const g=groupAt(kit)
    const q=[
      [.245,-.025,sign*.058],[.213,-.011,sign*.054],[.107,-.007,sign*.035],
      [.062,-.003,sign*.017],[.033,-.003,sign*.006],[0,-sign*.004,0],
      [-.011,-.004,-sign*.012],[-.031,-.004,-sign*.022],
      [-.047,-.004,-sign*.018],[-.052,-.002,-sign*.005]
    ]
    spoolCable(g,q,.0081,steel,46)
    bit(g,cube,steel,-.05,-.005,-sign*.011,.017,.021,.017).rotation.x=sign*.026
    bit(g,cube,shine,-.051,-.009,-sign*.004,.008,.011,.004)
    bit(g,knobShape,steel,.235,-.021,sign*.056,.016,.009,.011)
    bit(g,coinShape,steel,0,-sign*.004,0,.017,.009,.017)
    bit(g,coinShape,soot,0,sign*.009,0,.011,.004,.011)
    joinByMaterial(g,steel)
    jaws.push({sign,g})
 }
 bit(rivet,coinShape,shine,0,0,0,.008,.036,.008)
 const hand=groupAt(root),cuff=makeFist(hand)
 const other=groupAt(root),upCuff=makeFist(other,'palm')
 const fist=groupAt(root),downCuff=makeFist(fist)
 other.scale.x=-1
 const inv=new T.Quaternion()
 const sideAxis=new V(),ringAxis=new V(),backAxis=new V(),frame=new T.Matrix4()
 const tail=new V(),out=new V(),temp=new V(),low=new V()
 const ropeTurn=new T.Quaternion().setFromEuler(new T.Euler(.177,-HALF+.163+.11*.039,-.274,'YXZ'))
 const from=new V(2.226,3.541,3.754)
 const f=new T.Euler(0,PI+.521,.019,'YXZ')
 const down=new T.Quaternion().setFromEuler(f)
 const across=new T.Quaternion().setFromEuler(new T.Euler(0,HALF,HALF,'ZYX'))
 function elbow(s){
    return tail.set(.363*s,-.575,.09).applyAxisAngle(up,yaw).add(C.position).sub(root.getWorldPosition(temp))
 }
 function prop(g,sleeve,s){
    const e=elbow(s)
    if(s<0){
       // The palm has been reflected. Remove the reflection only from
       // the local displacement, not from the wrist itself.
       e.sub(g.position).applyQuaternion(inv.copy(g.quaternion).invert())
       e.x*=g.scale.x;e.sub(sleeve.position)
       sleeve.scale.y=clamp((e.length()+.091)/.461,.876,2.973)
       sleeve.quaternion.setFromUnitVectors(up,e.normalize())
    }else propHand(g,sleeve,e,.447)
 }
 function reset(){
    kit.position.copy(from);kit.quaternion.copy(down)
    hand.visible=other.visible=fist.visible=false
    for(const {g,sign} of jaws)g.rotation.y=.029*sign
 }
 function pull(point,n,t,w,h,grasp){
    const v=t,handed=n<4?-1:1,turn=PI+1.052*handed
    hand.scale.x=handed
    // When the nail lifts the small radius on the back of the jaws
    // rolls across the strap. The crescent opens on the return.
    const angle=.341+.106*sin(t*PI)+.369*w
    f.set(0,turn,angle,'YXZ')
    kit.quaternion.setFromEuler(f)
    out.set(.051,.011,0).applyQuaternion(kit.quaternion).add(point)
    kit.position.lerpVectors(from,out,v);kit.position.y+=.123*sin(v*PI)+h
    kit.quaternion.slerp(down,1-v)
    for(const {g,sign} of jaws)g.rotation.y=sign*(.029+.083*smooth((t-.492)*1.975))
    hand.visible=grasp>.019
    if(hand.visible){
       // Positive X runs down the handles. Follow the actual hinge
       // through the lift instead of gripping at a fixed world angle.
       hand.position.set(.129,-.006,0).applyQuaternion(kit.quaternion).add(kit.position)
       hand.quaternion.copy(kit.quaternion).multiply(across)
       if(grasp<1){
          const open=1-grasp
          // A player can take the nearest nail while looking straight
          // down. Enter through the lower edge even at that angle.
          hand.position.lerp(belowFrame(root,low,handed,.277),open)
          hand.position.y+=.047*sin(open*PI)
       }
       prop(hand,cuff,handed)
    }
 }
 function steady(t,at,rise=0,s=-1){
    other.scale.x=s
    other.visible=t>.03
    if(!other.visible)return
    other.position.copy(at)
    other.position.y+=.031*rise
    if(t<1){
       other.position.lerp(belowFrame(root,low,s),1-t)
       other.position.y+=.086*sin(PI*t)
    }
    other.rotation.set(.134+rise*.091,-1.41,1.472*s,'YXZ')
    prop(other,upCuff,s)
 }
 function take(t,at,vertical=false,tilt=0,axis=null,out=null,transfer=0){
    fist.visible=t>.026
    if(!fist.visible)return
    fist.position.copy(at)
    if(t<1){
       fist.position.lerp(belowFrame(root,low),1-t)
       fist.position.y+=.051*sin(PI*t)
    }
    if(axis){
       ringAxis.copy(axis).normalize()
       backAxis.set(-1,-.139,.236)
       if(out)backAxis.addScaledVector(out,.711)
       sideAxis.crossVectors(ringAxis,backAxis).normalize()
       backAxis.crossVectors(sideAxis,ringAxis)
       fist.quaternion.setFromRotationMatrix(frame.makeBasis(sideAxis,ringAxis,backAxis))
       if(transfer)fist.quaternion.slerp(ropeTurn,transfer)
    }else fist.rotation.set(.177,-HALF+.163+.11*tilt,vertical?-.274:-1.456+tilt,'YXZ')
    prop(fist,downCuff,1)
 }
 reset()
 return {reset,steady,pull,take,kit,hand,other,fist,from}
}
