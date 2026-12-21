// Kitty braces against the starboard shroud. Work in the deck frame, so the
// grip follows the same heel and pitch as the line, even in a quick tack.
function sailCoach(){
 const gear=movementRig('kitty',1.68,true)
 const speak=animateFigure(masterSailor,'kitty',{h:1.68,gear})
 const low=new V(...daysail.station(.52,1)),high=new V(0,5.554-.32,-.186*6.01)
 const inverse=new T.Quaternion(),glove=new V()
 let watch=0,warn=0,brace=0,old=0,dip=0,look=0
 function pose(a,dt,fill,leak){
   const talking=roleOf(voiceId)==='sail'
   const duck=1-smooth((abs(a.trim-.32)-.143)/.342)
   const strain=clamp((abs(a.lean)*4.68+.334*abs(a.hand)+.29*fill))
   const damp=(f,rate)=>1-Math.exp(-f*rate)
   watch+=((talking?1:0)-watch)*damp(dt,4.674)
   warn+=((leak?1:0)-warn)*damp(dt,3.148)
   brace+=(strain-brace)*damp(dt,3.302)
   old+=(a.lean-old)*damp(dt,4)
   dip+=(duck-dip)*damp(dt,6.421)
   // Check the canvas on the far side of each tack, and check the water
   // coming aboard before looking at the man with the bucket.
   const scan=smooth((sin(time*.795-.441)-.069)*1.45)
   const up=scan*(1-watch)*(1-warn)
   const listen=clamp(warn+watch)
   look+=((.347+.293*sin(time*.44)+.294*scan+.36*a.hand)*(1-listen)-.664*listen-look)*damp(dt,4.07)
   gear.fold.value=.028+.075*brace+.118*dip+.184*warn+.012*cos(time*1.494)
   // Keep the feet on the deck. The movement happens in knees and back.
   masterSailor.rotation.y=.315
   masterSailor.rotation.z= -.56*old-.013*cos(time*1.55)
   const height=1.324+.071*brace-.142*warn-.068*dip+.067*up+.015*cos(time*1.613)
   glove.lerpVectors(low,high,(height-low.y)/(high.y-low.y))
   inverse.copy(masterSailor.quaternion).invert()
   glove.sub(masterSailor.position).applyQuaternion(inverse)
   gear.grip(0,glove,1,.418,.204,-.741)
   speak(0,0,look,talking,.116+.059*brace,null,voiceShape,.245*warn-.94*up-.197*watch)
 }
 pose.reset=()=>{watch=warn=brace=old=dip=look=0}
 pose.gear=gear
 return pose
}

// A short purchase, led aft along the port gunwale. Follow the swing of the
// boom from the deck, leaving the helmsman's face and the benches clear.
function sheetAndTiller(){
 const {hull,boom}=daysail,iron=0x45392d
 const wood=paintedPlank(0x976338),rope=0xb09567
 const rudder=groupAt(hull,0,.748,3.016)
 bit(rudder,cube,wood,0,-.57,.059,.094,1.28,.181)
 bit(rudder,cube,wood,0,-.912,.237,.063,.593,.216).rotation.x=-.134
 for(let y of [-.22,-.541,-.884]){
   bit(rudder,cube,iron,0,y,.068,.121,.063,.226)
   bit(rudder,coinShape,iron,0,y,-.039,.046,.174,.046)
 }
 const bar=groupAt(rudder)
 bar.rotation.x=-1.251
 const length=1.207,grasp=1.043
 const stick=vessel([[.031,-.045],[.035,.183],[.023,grasp-.17],[.019,grasp-.089],[.017,grasp+.059],[.021,length-.025],[.018,length-.004],[.001,length]],20)
 bit(bar,stick,wood,0,0,0,1,1,1)
 for(let h of [.054,.114,grasp-.097,length-.046])
    bit(bar,coinShape,h<.14?iron:0x866647,0,h,0,h<.14?.037:.022,.014,h<.14?.037:.022)
 for(let x of [-.033,.033])bit(bar,knobShape,iron,x,.083,0,.011,.023,.02)
 const helm=groupAt(hull),stroke=makeFist(helm,'unclasp')
 const sheet=groupAt(hull),ease=makeFist(sheet,'unclasp')
 sheet.scale.x=-1
 helm.traverse(o=>o.castShadow=false);sheet.traverse(o=>o.castShadow=false)
 const link=()=>bit(hull,coinShape,rope,0,0,0,.011,1,.011)
 const cleat=new V(-.914,.689,1.613)
 const hook=new V(-.18,.492,-.381)
 const feed=new V(-.847,.544,-.392)
 function pulley(at,parent){
   const g=groupAt(parent,at.x,at.y,at.z)
   bit(g,knobShape,wood,0,0,0,.043,.07,.059)
   loopAt(g,0,0,0,.056,.009,iron).rotation.x=HALF
   threadLine(g,-.052,0,0,.052,0,0,.013,iron)
 }
 const block=new V(0,-.129,.731)
 pulley(block,boom);pulley(hook,hull);pulley(feed,hull)
 threadLine(boom,0,0,.731,0,-.098,.731,.017,iron)
 threadLine(hull,...hook,...feed,.012,rope)
 threadLine(hull,...feed,...cleat,.012,rope)
 threadLine(hull,cleat.x,.512,cleat.z,...cleat,.027,wood)
 pulley(cleat,hull)
 const lift=link(),haul=bentLine(hull,.014,11,11),tail=bentLine(hull,.014,49,11)
 const travel=new V(),along=new V(),elbow=new V(),hold=new V(),returnLine=new V(),below=new V()
 function run(item,A,B){
   along.subVectors(B,A)
   item.position.lerpVectors(A,B,.5)
   item.scale.y=along.length()+.006
   item.quaternion.setFromUnitVectors(up,along.normalize())
 }
 const curve=new T.CubicBezierCurve3(hold,returnLine,new V(),below)
 const under=new V(),support=new T.Quaternion(),offset=new T.Quaternion(),free=new T.Quaternion().setFromEuler(new T.Euler(-.026,-1.086,.166))
 stroke.userData.across=true
 function update(a,idle,take,haulIn,dt,catchAt,turn,push,shipEye){
   rudder.rotation.y=-.035-.211*a.hand
   travel.copy(block).applyQuaternion(boom.quaternion).add(boom.position)
   run(lift,hook,travel)
   // Follow the iron handle with the near hand, then open the fingers of
   // the tiller hand and give the base of the pail a push as it comes up.
   helm.visible=!idle
   if(helm.visible){
     helm.quaternion.multiplyQuaternions(rudder.quaternion,bar.quaternion)
     helm.position.set(0,grasp,0).applyQuaternion(helm.quaternion).add(rudder.position)
     helm.rotateY(.777-.203*a.hand)
     const {bucket}=daysail
     under.set(.029,.002,.043).applyQuaternion(bucket.quaternion).add(bucket.position)
     support.setFromAxisAngle(frontG,bucket.rotation.z-HALF)
     support.multiply(offset.setFromAxisAngle(up,-.022))
     const drop=take*(1-push)
     helm.quaternion.slerp(free,take).slerp(support,push)
     helm.position.y-=.253*drop
     helm.position.z-=.109*drop
     helm.position.x+=.064*drop
     helm.position.lerp(under,push)
     helm.position.x+=.089*sin(PI*push)
     helm.position.y-=.069*sin(PI*push)
     helm.position.z-=.074*sin(PI*push)
     stroke.userData.braced=1
     helm.userData.release(.994*Math.max(take,smooth(push/.344)))
     elbow.set(.349-.166*take+.083*sin(push*PI)+.031*drop,-.324-.098*take,.076+.313*drop).add(shipEye)
     sleeveToElbow(helm,stroke,elbow)
   }
   const load=clamp((1.406-a.boom)/1.353)
   a.pressing=(a.pressing||0)+(haulIn-(a.pressing||0))*clamp(dt*7.421)
   const pull=load*.681+.061*sin(time*.921)+.143*a.pressing
   hold.set(-.661+.042*pull,1.174+.146*pull+.023*sin(time*1.73),2.088+.171*pull)
   const slack=idle?1:take
   sheet.visible=!idle
   if(sheet.visible){
     sheet.position.lerpVectors(hold,catchAt,slack)
     sheet.position.x+=.063*sin(slack*PI)
     sheet.position.y+=.054*sin(slack*PI)
     sheet.userData.release(.867*sin(slack*PI))
     sheet.quaternion.setFromUnitVectors(up,along.subVectors(hold,cleat).normalize()).slerp(turn,slack)
     elbow.set(-.266,-.393,.108).add(shipEye)
     sleeveToElbow(sheet,ease,elbow)
   }
   // The free end comes out above the fingers, loops and falls back to deck.
   hold.lerp(returnLine.set(-.793,.58,1.816),slack)
   const len=haul.through((p,t)=>p.lerpVectors(cleat,hold,t))
   returnLine.copy(hold).addScaledVector(along.subVectors(hold,cleat).normalize(),.336-.228*slack)
   curve.v2.set(-.816+.047*sin(time*2.73),.865+.089*pull-.296*slack,2.266+.067*pull-.289*slack)
   below.set(-.553,.401,2.211)
   tail.through((p,t)=>curve.getPoint(t,p),len)
 }
 return {update,helm,sheet,rudder}
}
