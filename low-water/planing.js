// Clamp the lifted sash on edge. The grain drawing includes runout from
// both sides of the central knot. The iron must arrive at each bruise from
// the end of the stile, and leave before the knot.
const viceX=-1.539,viceZ=.196,viceY=1.213
const onEdge=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
   new V(0,0,-1),new V(1,0,0),new V(0,-1,0)))
function forePlane(parent){
 const p=groupAt(parent)
 // A short beech body with a mortise to clear the shavings. Wedge in front
 // of the iron. Leave a dark line at the very bottom for the mouth.
 const stock=(x,y,z,w,h,d,c)=>edgeBoard(p,x,y,z,w,h,d,c)
 stock(-.068,.035,0,.11,.07,.068,0xc49057)
 stock(.082,.035,0,.082,.07,.068,0xc19864)
 for(let s of [-1,1]){
   stock(.014,.034,.029*s,.075,.069,.012,0xb68449)
   stock(.001,.0035,.031*s,.245,.007,.007,0x6e4924)
 }
 stock(.017,.009,0,.056,.018,.056,0x66431d)
 stock(.028,.03,0,.033,.044,.057,0xa36d31).rotation.z=-.321
 bit(p,new RoundedBoxGeometry(.008,.152,.042,2,.0019),sashMetal,-.047,.062,0,1,1,1).rotation.z=.677
 bit(p,cube,brightIron,-.002,.004,0,.008,.013,.044).rotation.z=.678
 stock(-.031,.066,0,.017,.109,.041,0x855528).rotation.z=.576
 stock(-.048,.105,0,.024,.026,.042,0xa87035).rotation.z=.49
 stock(-.069,.112,0,.013,.014,.039,0x59361b).rotation.z=.564
 // Dark endgrain and scars where someone has struck the heel.
 for(let i=0;i<4;i++)bit(p,knobShape,0x6c381e,-.123,.028+.016*sin(i*4),.011*cos(i*4),.0007,.006,.004)
 for(let [x,y,d] of [[-.088,.052,.005],[.062,.039,.003]]){
    bit(p,coinShape,0x654123,x,y,.034,d,.002,d).rotation.x=HALF
    bit(p,coinShape,0x774624,x,y,-.034,d,.002,d).rotation.x=HALF
 }
 return p
}
function paintGrain(g,w,h,passes){
 g.fillStyle='#d4a568';g.fillRect(0,0,w,h)
 let i=0,noise=()=>{i++;let x=sin(i*101.345)*6171;return x-Math.floor(x)}
 const knot=.524*h
 for(let k=-5;k<h+45;k++){
    g.beginPath()
    let grain=noise(),s=.83+noise()*.314
    for(let x=-2;x<w+7;x+=4){
       const dist=(x-w*.5)/w
       const growth=h*Math.exp(-dist*dist*71)*s
       const y=k-growth*.602+(grain-.5)*4+Math.sin(.023*x+k*.084)*2.31
       g.lineTo(x,y+noise()*.79)
    }
    g.strokeStyle=grain<.4?'#fbf0bb63':grain>.79?'#40190d4e':'#672b1319'
    g.lineWidth=.31+grain;g.stroke()
 }
 let shade=g.createRadialGradient(w*.5,knot,0,w*.499,knot,h*.713)
 shade.addColorStop(0,'#46240ee5');shade.addColorStop(.491,'#813c14a2');shade.addColorStop(1,'#9e623517')
 g.fillStyle=shade;g.fillRect(w*.407,0,w*.187,h)
 for(let r=.578;r>.016;r-=.014){
    g.strokeStyle=noise()>.59?'#ffd3895b':'#4825136e'
    g.lineWidth=noise()*2.31+.43
    g.beginPath()
    for(let j=0;j<=142;j++){
       const a=tau*j/142
       const radius=r+h*.000519*sin(a*2.41+r)+.023*cos(8*a+r*.49)
       const px=w*.5+cos(a)*h*1.37*radius+h*.057*sin(r*8)
       const py=knot+sin(a)*h*.734*radius+.141*(px-w*.5)
       g.lineTo(px,py)
    }
    g.stroke()
 }
 for(let j=0;j<23;j++){
    g.strokeStyle=j%3===0?'#e9ad76ad':'#48201097';g.lineWidth=.4+noise()*1.44
    g.beginPath();g.moveTo(w*.472,knot+noise()*11)
    g.quadraticCurveTo(w*.505,knot+h*.154,w*(.518+.043*noise()),knot-17*noise());g.stroke()
 }
 fleck(g,w,h,5841)
 // The iron cuts the proud paint first, then the timber it was covering.
 for(let k=0;k<2;k++){
   const s=k*2-1
   g.save();g.translate(w*(.5+s*.239),h*.5)
   if(passes[k]){
     for(let i=0;i<132;i++){
       let t=(noise()-.5)*h
       g.fillStyle=i%6?'#ffe9bb1c':'#f4bb7331'
       g.fillRect(-w*(.132+noise()*.043),t,w*(.269+noise()*.073),noise()*3.7)
     }
   }
   if(passes[k]<2){
     const width=passes[k]?.064:.101
     for(let i=0;i<527;i++){
       let t=(noise()-.5)*.88
       let off=sin(t*6.5+s)*.009+(noise()-.5)*width
       let l=(.068+.763*noise())*width*(1.-4*t*t)
       g.fillStyle=['#26302e9c','#3e645f6b','#556c67bb','#bbaba1c3','#35423fc4'][i%5]
       g.fillRect((off-l*.5)*w,h*t,w*l,1+2*noise())
     }
   }
   g.restore()
 }
}
function curledShaving(parent,i){
 let path=[]
 for(let j=0;j<=38;j++){
    const a=j/38*Math.PI*3.28-.672,r=.0141+.00137*j
    path.push(new V(.012+r*sin(a),.052+r*(1-cos(a)),.0021*j))
 }
 const shape=new T.PlaneGeometry(1,1,1,38)
 const pos=shape.attributes.position
 for(let i=0;i<path.length;i++)for(let t=0;t<2;t++){
    let p=path[i]
    pos.setXYZ(i*2+t,p.x+.0008*cos(i*7+t),p.y,p.z+.017*(t-.5))
 }
 shape.computeVertexNormals()
 const o=bit(parent,shape,i%2?0xd9ab69:0xf9d59b,0,0,0,1,1,1,{side:T.DoubleSide,roughness:.614})
 o.visible=false
 return o
}
function fitJoinersBench(scene,o){
 // The wooden cheek can close on the thin upright without crushing glass.
 const vice=groupAt(scene,viceX,0,viceZ)
 const cheek=groupAt(vice)
 edgeBoard(cheek,0,.82,.072,1.22,.202,.079,0x997344)
 edgeBoard(cheek,0,.914,.068,1.212,.038,.081,0xbd824a)
 for(let s of [-1,1]){
   const x=s*.55
   edgeBoard(vice,x,.849,-.072,.13,.19,.071,0x7c5233)
   bit(cheek,coinShape,timber('old_planks_02',0x9a6330,false),x,.822,.121,.048,.263,.048).rotation.x=HALF
   for(let j=0;j<3;j++)loopAt(cheek,x,.822,.186+j*.017,.048,.002,0x592f19).rotation.x=.005
   bit(cheek,coinShape,timber('old_planks_02',0xba8751,false),x,.789,.214,.017,.298,.017).rotation.z=s*.28
   bit(cheek,knobShape,0x85562a,x+s*.043,.65,.214,.024,.029,.023)
 }
 const blade=forePlane(scene)
 const shade=softSpot(scene,0,0,.467,.159,.957,.81)
 const stile=inkPlate(vice,0,viceY+.0006,0,.967,.046,()=>{},2048,104)
 const glass=bit(o.leaf,cube,new T.MeshPhysicalMaterial({color:0x877f66,roughness:.283,metalness:.246,opacity:.28,transparent:true,depthWrite:false,clearcoat:.71}),
   0,.482,0,.009,.871,.934)
 glass.castShadow=false
 const whorls=Array.from({length:5},(_,i)=>curledShaving(vice,i))
 Object.assign(o,{vice,cheek,blade,shade,stile,glass,whorls})
}
function updateEdge(o,s,gripped){
 o.glass.visible=o.stile.visible=gripped
 o.cheek.position.z=gripped?-.006:.026
 const pattern=s.passes.join()
 if(pattern!==o.pattern){
   o.stile.redraw((g,w,h)=>paintGrain(g,w,h,s.passes))
   o.pattern=pattern
 }
 for(let [i,ribbon] of o.whorls.entries()){
    ribbon.visible=i<s.passes[0]+s.passes[1]
    ribbon.position.set(-.496+.116*i,.933,-.277-.122*abs(sin(1.843*i)))
    ribbon.rotation.set(.124,i*4.17,-.22)
    ribbon.scale.setScalar(.681+.157*sin(i*7))
    ribbon.geometry.setDrawRange(0,Infinity)
 }
 o.blade.position.set(viceX+.273,.961,-.112)
 o.blade.rotation.set(0,.251,0)
 o.shade.position.set(o.blade.position.x,.962,-.112)
 o.shade.rotation.z=.251
 o.shade.visible=true
}
function holdPlane(o,u,dir,rise,blade,curled){
 const reach=new V(viceX+u,viceY+rise,viceZ)
 const side=dir>0?0:PI
 o.blade.position.copy(reach)
 o.blade.rotation.set(0,side,blade,'YXZ')
 o.shade.visible=false
 const palm=o.hand
 palm.visible=true
 palm.position.copy(reach).add(new V(-.052*dir,.112,.039))
 palm.rotation.set(-.178,dir>0?.17:.924,1.379,'YXZ')
 putSleeve(palm,o.cuff,new V(viceX+.386,1.263,1.011))
 if(curled){
   const v=curled.ribbon
   v.position.set(u+.017*dir,.019+viceY,.021)
   v.rotation.set(dir===1?.42:-.42,side,0,'YXZ')
   v.scale.setScalar(.994)
   v.geometry.setDrawRange(0,6*Math.round(38*curled.fraction))
   v.visible=true
 }
}
function shaveNoise(rough){
 if(rough){
    for(let i=0;i<7;i++){
       rustle(753+58*i,.063,.206,i*.041,-.18)
       impact(263+i*14,.039*i,.034,.044)
    }
 }else{
    rustle(1387,.23,.114,0,-.19)
    rustle(2143,.172,.117,.077,-.1)
    rustle(956,.303,.156,.087,.1)
    rustle(1768,.202,.104,.209,.24)
 }
}
