// Small fore-and-aft rig, drawn from station curves. Local forward is -Z.
// Identical construction on the pilot boat and the smaller trial boat. Seams,
// ribs, stern seats and gunwales follow the curve rather than intersecting boxes.
const rigSpar=new T.CylinderGeometry(.74,1,1,13,1,true)
function spoolCable(parent,knots,diameter=.02,dye=0xbc9458,n=16,close=false){
 const points=knots.map(k=>new V(...k))
 let t=new T.CatmullRomCurve3(points,close)
 const geometry=new T.TubeGeometry(t,n,diameter,6,close)
 return bit(parent,geometry,dye,0,0,0,1,1,1)
}
function paintedPlank(tone=0xba9b77){
 const mat=surface('weathered_planks',tone)
 mat.side=T.DoubleSide
 return mat
}
function skin(parent,F,m,n,mat,s=1,t=1){
 const g=new T.PlaneGeometry(1,1,m,n)
 const p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
   const u=uv.getX(i),v=uv.getY(i)
   p.setXYZ(i,...F(u,v));uv.setXY(i,u*s,v*t)
 }
 g.computeVertexNormals()
 let o=mesh(g,mat,parent)
 o.receiveShadow=o.castShadow=true
 return o
}
function craft(parent,L,B,D,flags={}){
 const stern=groupAt(parent)
 const oak=paintedPlank(0xdbb686),side=paintedPlank(flags.color||0x735545),inside=paintedPlank(0xb48c62),trim=paintedPlank(0x875932),pale=paintedPlank(0xeedebb)
 const ydeck=D*.26
 function station(u,v,d=0){
    let k=2*u-1,wide=.996-.71*k**2+.21*k-.102*k**4,
     beam=B*.5*(.2+.8*Math.pow(v,.396))*Math.max(.021,wide),
     y=D*(v-.46+k*k*(.424-.146*k)),z=k*L*.493
    return [Math.max(0,beam-d),y,z]
 }
 for(let j of [-1,1]){
  for(let i=0;i<10;i++){
    let q=i/10
    const mat=i===9?pale:i===8?trim:i>4?side:inside
    skin(stern,(u,v)=>{
      const [a,h,b]=station(u,q+v*.103,-.012*(1-v))
      return [j*a,h,b]
    },38,2,mat,L*.46,.147)
    if(i>4)skin(stern,(u,v)=>{
      const [a,h,b]=station(u,q+v*.101,.036)
      return [j*a,h,b]
    },38,2,inside,L*.46,.147)
  }
  for(let i=0;i<=18;i++){
    let q=.052+i*.052
    skin(stern,(u,v)=>{
      let [a,h,b]=station(q+(u-.5)*.016,v*.55+.429,.042+.04*sin(u*PI))
      return [a*j,h,b]
    },3,6,oak,.134,1.2)
  }
  skin(stern,(u,v)=>{
    let [a,h,b]=station(u,1.012,.154*v-.032)
    return [j*a,h,b]
  },39,2,oak,L*.378,.155)
  for(let v of [.993,.868]){
    let pts=[]
    for(let l=0;l<=32;l++){
      let [a,y,b]=station(l/32,v)
      pts.push([j*(a+.023),y,b])
    }
    spoolCable(stern,pts,.024,trim,64)
  }
 }
 for(let i of [0,1]){
  skin(stern,(u,v)=>{
    let [a,h,b]=station(i,v)
    return [a*(u*2-1),h,b]
  },6,11,oak)
 }
 // Floors, thwarts, blocks, and the worn line of the keel.
 const deckAt=(u)=>ydeck+D*.277*(2*u-1)**2
 plankDeck(stern,L,B,station,deckAt,flags.open)
 for(let u of flags.open?[.107,.889]:flags.jib?[.128,.274,.607,.859,.925]:[.128,.27,.434,.61,.828,.92]){
   let [a,h,b]=station(u,.92)
   const w=a*1.94,l=u>.8?.36:.288
   bit(stern,cube,oak,0,h-.069,b,w,.063,l)
   for(let s of [-1,1]){
     for(let d of [-1,1])nail(stern,(a-.094)*s,h-.035,b+l*.27*d,.012)
     bit(stern,cube,inside,(a-.161)*s,h-.194,b,.054,.258,l*.77)
   }
 }
 if(flags.open)return {hull:stern,station,deckAt}
 const mastAt=-.186*L,top=flags.top||L*.814
 let upright=bit(stern,rigSpar,oak,0,(top+ydeck)*.5,mastAt,.081,top-ydeck,.081)
 for(let h of [.67,.81,top-.48,top-.33]){
   loopAt(stern,0,h,mastAt,h>1?.071:.089,.014,0x30261b)
 }
 for(let s of [-1,1]){
   let [a,h,b]=station(.52,1)
   threadLine(stern,s*a,h,b,0,top-.32,mastAt,.016,0x382f22)
   let block=bit(stern,knobShape,trim,s*a*.948,h+.276,b-.03,.073,.114,.073)
   threadLine(stern,s*(a-.02),h,b-.03,s*(a-.19),h+.69,b-.202,.012,0x745936)
 }
 const front=station(.018,1)
 threadLine(stern,0,front[1],front[2],0,top,mastAt,.022,0x6f4c2c)
 hank(stern,-.31,deckAt(.384)+.006,-.116*L,.204)
 hank(stern,-.399,deckAt(.609)+.006,.109*L,.19)
 const sparBase=flags.boom||2.111,boom=groupAt(stern,0,sparBase,mastAt)
 const length=.508*L,gaff=.751*length,high=top-sparBase-.373
 const soar=canvasSkin(flags.dye||'#bd7651','#543b28')
 soar.normalMap=texture('rough_linennor_gl')
 soar.normalScale=new T.Vector2(.346,.33)
 const mainsail=skin(boom,(u,v)=>[0,high*v+u*v*.596,u*(length*(1-v)+gaff*v)+.051],18,21,soar)
 const cloth=mainsail.geometry.attributes.position
 bit(boom,rigSpar,trim,0,-.022,length*.511,.046,length+.35,.046).rotation.x=HALF
 const yard=threadLine(boom,0,high,0,0,high+.598,gaff+.16,.058,0x765739)
 const hoops=[]
 for(let i=0;i<7;i++)hoops.push(loopAt(stern,0,sparBase+i*high/6,mastAt,.102,.015,0x8f6945))
 let jib=null,head=null
 if(flags.jib){
    const J=canvasSkin('#e4d7b7','#805d3e')
    jib=skin(stern,(u,v)=>[.28*sin(u*PI)*(1-v),1.09+(top-1.42)*v+.31*u*(1-v),mastAt-(L*.275*(1-u)+.108)*(1-v)],12,17,J)
    head=jib.geometry.attributes.position
 }
 const signal=flags.signal??L*.029
 const telltale=groupAt(stern,.87*B*.5,1.17,signal)
 threadLine(stern,.87*B*.5,D*.53,signal,.87*B*.5,1.58,signal,.019,0x573d2b)
 const rib=new T.PlaneGeometry(.601,.103,13,1)
 rib.translate(.293,0,0);rib.rotateY(-HALF)
 const pennant=mesh(rib,new T.MeshLambertMaterial({color:0xc43218,side:T.DoubleSide}),telltale)
 const bucket=groupAt(stern,-B*.302,deckAt(.69),L*.195)
 const bucketS=vessel([[.12,0],[.191,.321],[.169,.323],[.109,.061],[.037,.043],[.003,.043]],30)
 bit(bucket,bucketS,inside,0,0,0,1,1,1)
 for(let h of [.05,.278])loopAt(bucket,0,h,0,.125+h*.21,.012,0x443e31)
 let grip=loopAt(bucket,0,.281,0,.177,.011,0x453f36,PI);grip.rotation.x=-.791
 const waterIn=bit(bucket,coinShape,0x52605e,0,.267,0,.145,.006,.145,{metalness:.13,roughness:.126})
 function trimRig(deg,side,fill,air,t,amt=1,fore=1){
   const flutter=1-fill
   boom.rotation.y=deg*side
   boom.scale.y=amt
   let uv=mainsail.geometry.attributes.uv
   for(let i=0;i<cloth.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      const bag=side*(.39*fill+.09)*sin(u*2.84)*sin(v*2.58+.27)
      cloth.setX(i,bag+u*flutter*(.115*sin(t*18.14+17*u+13*v)+.051*sin(t*23+u*16)))
   }
   cloth.needsUpdate=true;mainsail.geometry.computeVertexNormals()
   if(jib){
     let uv=jib.geometry.attributes.uv
     for(let i=0;i<head.count;i++){
      let u=uv.getX(i),v=uv.getY(i)
      let pull=v*fore
      head.setXYZ(i,side*.438*(1-v)*sin(2.11*u)*fore+u*flutter*.071*sin(t*12+22*v)+.086*sin(26*v)*(1-fore),
        1.09+(top-1.42)*pull+.31*u*(1-v)*fore+.098*(1-fore)*sin(u*8.97-v*39),
        mastAt-(L*.275*(1-u)+.108)*(1-pull))
     }
     head.needsUpdate=true;jib.geometry.computeVertexNormals()
   }
   telltale.rotation.y=air
   const p=rib.attributes.position
   for(let i=0;i<p.count;i++){
     let u=p.getZ(i)
     p.setX(i,u*.11*sin(18*u+t*9.7))
   }
   p.needsUpdate=true
 }
 trimRig(.27,1,.74,.54,0)
 return {hull:stern,boom,hoops,yard,mainsail,high,length,gaff,sparBase,telltale,bucket,grip,waterIn,upright,trimRig,station,deckAt}
}


function bladeStock(oar,sign,wood){
 const blade=vessel([[.027,0],[.039,.143],[.073,.269],[.091,.704],[.087,.89],[.064,.937],[0,.95]],12)
 bit(oar,blade,wood,sign*2.697,0,0,.363,1,1).rotation.z=-HALF*sign
 const leather=bit(oar,rigSpar,0x58452d,0,0,0,.048,.29,.048)
 leather.rotation.z=-HALF*sign
 for(let d of [-.145,.149]){
    const ring=loopAt(oar,d,0,0,.044,.0062,0xd4b990)
    ring.rotation.set(0,HALF,0)
 }
}

