// An old door cut down across the grain for the back of an army cart. The
// opening is through the timber. Inside the cart it frames the passerby.
function reworkedBoards(d){
 const {shaft,oak,end,trim}=d
 const blue=surface('distressed_painted_planks',0x385e71)
 const hinge=groupAt(shaft,0,.172,1.105)
 const red=satchelCanvas(0xd53b25),rust=wheelEdge
 const iron=new T.MeshStandardMaterial({map:texture('rock_face_03Diffuse'),color:0xa78e66,metalness:.529,roughness:.538})
 const board=new T.Shape()
 board.moveTo(-.607,0);board.lineTo(.607,0);board.lineTo(.607,.403)
 board.lineTo(-.606,.402);board.closePath()
 const cat=new T.Path()
 cat.moveTo(-.21,.047);cat.lineTo(-.21,.184)
 cat.bezierCurveTo(-.207,.342,.027,.342,.031,.19)
 cat.lineTo(.031,.047);cat.closePath()
 board.holes.push(cat)
 let geo=new T.ExtrudeGeometry(board,{depth:.055,curveSegments:20,bevelSegments:2,bevelSize:.004,bevelThickness:.003})
 geo.clearGroups()
 const uv=geo.getAttribute('uv'),pos=geo.getAttribute('position')
 for(let k=0;k<uv.count;k++){
    const u=pos.getX(k),v=pos.getY(k)
    uv.setXY(k,.316+v*.736+pos.getZ(k)*.34,.409+u*.622)
 }
 bit(hinge,geo,blue,0,0,-.0275,1,1,1)
 for(let s of [-1,1]){
    bit(hinge,cube,s<0?oak:trim,0,.203+s*.187,0,1.282,.036,.071)
    for(let u of [-.575,-.304,.132,.529])bolt(hinge,rust,u,.203+.189*s,.039,.0114)
    bit(hinge,cube,oak,s*.433,.204,-.046,.093,.374,.044)
    bit(hinge,cube,rust,s*.38,.109,.039,.057,.227,.014)
    for(let v of [.05,.117,.195])bolt(hinge,iron,s*.38,v,.047,.0125)
    bit(hinge,coinShape,iron,s*.38,.0,.01,.036,.118,.036).rotation.z=HALF
    bit(shaft,coinShape,rust,s*.38,.172,1.11,.021,.214,.021).rotation.z=HALF
    bit(shaft,cube,oak,s*.653,.31,1.029,.061,.528,.059)
    for(let v of [.322,.379]){
       bit(shaft,cube,rust,s*.664,.172+v,1.095,.074,.039,.185)
       bolt(shaft,iron,s*.667,.172+v,1.184,.019)
    }
    bit(hinge,cube,rust,s*.575,.35,.043,.107,.063,.028)
    bit(hinge,coinShape,iron,s*.57,.352,.063,.028,.082,.029).rotation.z=HALF
    for(let v of [.085,.264])bolt(hinge,iron,s*.444,v,.031,.009)
 }
 bit(hinge,coinShape,rust,.242,.181,.033,.018,.017,.018).rotation.x=HALF
 bit(hinge,new T.TorusGeometry(.042,.0067,7,29),iron,.242,.148,.046,1,1,1)
 for(let mat of [oak,iron,rust])joinByMaterial(hinge,mat)
 const pins=[],sides=[]
 for(let s of [-1,1]){
   const pin=groupAt(shaft,s*.576,.529,1.182)
   bit(pin,vessel([[0,-.11],[.009,-.11],[.012,.083],[.015,.103],[.008,.114]],11),iron,
       0,0,0,1,1,1).rotation.z=-HALF*s
   const ring=bit(pin,new T.TorusGeometry(.042,.008,7,21),red,-s*.111,.002,.007,1,1,1)
   spoolCable(pin,[[-s*.094,-.019,.017],[-s*.115,-.054,.013],[-s*.124,-.071,.028],[-s*.097,-.134,.031],
     [-s*.124,-.193,.011]],.015,red)
   spoolCable(pin,[[-s*.109,-.032,.019],[-s*.11,-.046,.023],[-s*.135,-.057,.009],[-s*.158,-.123,.013]],.009,red)
   joinByMaterial(pin,red)
   const chain=[]
   for(let i=0;i<14;i++){
     let l=bit(shaft,new T.TorusGeometry(.019,.0046,5,11),rust,0,0,0,1,1.54,1)
     chain.push(l)
   }
   sides.push(chain)
   pins.push(pin)
 }
 // The back of the box should be empty enough to read the outline of the hole.
 const linen=satchelCanvas(0xb1a384),wool=satchelCanvas(0x836e54),buckle=paintedPlank(0x422a16)
 const bags=groupAt(shaft)
 for(let i=0;i<5;i++){
    const k=i%3
    const p=groupAt(bags,k*.341-.341,i<3?.311:.565,.041+(k===0?.163:0)+.021*i)
    p.rotation.set(.066*sin(8.7*i),.21*sin(1.6*i),.034,'YXZ')
    bit(p,new RoundedBoxGeometry(.347,.273,.447,3,.042),i%2?wool:linen,0,0,0,1,1,1)
    for(let s of [-1,1]){
       bit(p,cube,buckle,s*.102,0,0,.044,.285,.437)
       bit(p,cube,buckle,s*.102,0,.223,.044,.221,.017)
       bolt(p,iron,s*.102,.011,.24,.016)
    }
 }
 for(let m of [linen,wool,buckle,iron])joinByMaterial(bags,m)
 softSpot(shaft,0,.116,2.26,1.82,.173,.966)
 movingShadows(hinge,bags,...pins)
 const knot=new V(),start=new V()
 function pose(q){
   const reach=q.hold||0,down=q.drop||0,arm=smooth((q.pull||0)/.535)
   const shifted=smooth((q.raise||0)*1.18)
   let sag=.067*arm-.104*shifted
   let fall=smooth(clamp((down-.28)/.613))
   const spread=smooth((down-.76)/.34)
   const angle=sag*(1-fall)+fall*(HALF-.061+.213*sin((down-.872)*12.3)*Math.exp(-Math.max(0,down-.857)*4.3))
   hinge.rotation.set(angle,.021*arm*(1-fall)*q.first,-.049*(arm-shifted)*(1-fall)*q.first,'XYZ')
   for(let i=0;i<2;i++){
      const s=i?1:-1,pin=pins[i],own=q.first===s
      const e=own?arm:smooth(down/.235)
      pin.visible=e<.999
      pin.position.set(s*(.576-e*.246),.529+(own?-.037:.038)*e,1.182+e*e*.123)
      pin.rotation.set(-e*.432,.387*e,.138*s*sin(tau*e))
      const chain=sides[i]
      start.set(s*.664,.54,1.139)
      knot.set(s*.613,.371,.008).applyQuaternion(hinge.quaternion).add(hinge.position)
      let bow=.171*(1-spread),sway=.078*(1-spread)+.021
      for(let j=0;j<chain.length;j++){
         const link=chain[j],f=j/(chain.length-1)
         link.position.lerpVectors(start,knot,f)
         link.position.y-=bow*sin(f*PI)
         link.position.x+=s*sway*sin(f*PI)
         link.rotation.set(Math.atan2(knot.z-start.z,knot.y-start.y-bow*PI*cos(f*PI)),j%2*HALF+.218*s,0,'XYZ')
      }
   }
 }
 function ring(s){
    const pin=pins[s===1?1:0]
    return pin.localToWorld(new V(-.116*s,-.048,.016))
 }
 function opening(){
    return hinge.localToWorld(new V(-.093,.242,.031))
 }
 return {hinge,opening,ring,pins,pose}
}


// Right hand meets the ring and then the worn upper edge of the hole. A
// loose sleeve bridges back to the elbow, even if the player turns to Banks.
function helpingHand(){
 const hand=groupAt(S)
 const cuff=makeFist(hand)
 hand.visible=false
 function show(q,gate){
    hand.visible=false
    const pull=q.pull||0,rise=q.raise||0,d=q.drop||0
    const pin=pull>0&&pull<.714
    if(!pin&&!(rise>0&&d<.51))return
    const point=pin?gate.ring(q.first):gate.opening()
    const k=pin?smooth(pull/.154)*(1-smooth((pull-.468)/.224)):
       smooth(rise/.252)*(1-smooth((d-.236)/.268))
    if(k<.01||activity||room||phase||!inView(point.x,point.z,.244)||dist(point.x,point.z)>1.82)return
    hand.visible=true
    handCup.visible=offering.visible=marketGift.visible=staff.visible=false
    const p=fromEyes(.218,-.368,-.212),elbow=fromEyes(.316,-.526,.009)
    hand.position.lerpVectors(p,point,k)
    hand.position.x+=pin?.041:.018
    hand.position.y+=pin?.036:-.041
    hand.rotation.set(-.268+rise*.41,HALF+.032,.221+(pin?.136:-1.218),'YXZ')
    sleeveToElbow(hand,cuff,elbow,.486,4.13)
 }
 return {show,hand}
}
