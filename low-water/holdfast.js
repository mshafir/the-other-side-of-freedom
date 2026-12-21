// A tail on the shutter takes the weight. The coil at the window keeps
// getting smaller as Boston pays it out. Feet of rope, not a progress bar.
function holdfast(parent,materials){
 const {steel,shine}=materials
 const all=groupAt(parent)
 const base=new V(2.631,3.538,3.031)
 const coil=groupAt(all)
 const tether=groupAt(all)
 const line=ropeLength(tether,.0112),tail=ropeLength(tether,.0124),tension=ropeLength(tether,.0117)
 const finger=new V()
 const lashing=groupAt(parent),parts=[]
 const peg=new V(3.224,3.648,3.347)
 for(let j=0;j<9;j++){
    const s=sin(j*24.201)
    const y=.0083*j-.012
    const g=bit(coil,new T.TorusGeometry(.078+.0031*s,.0106,8,31),j%3?oldHemp:darkerHemp,
       .008*s,y,.0042*sin(j*27.39),1.424,.992,1)
    g.rotation.set(HALF+.051*s,.0161*s,-.073*j,'XYZ')
    parts.push(g)
 }
 spoolCable(coil,[[-.046,.049,.043],[-.124,.031,.034],[-.173,.005,.069],
       [-.268,-.007,.028],[-.262,-.009,-.027],[-.198,-.008,-.048]],.0113,oldHemp,22)
 bit(all,tarLine,steel,peg.x,peg.y,peg.z,.063,.057,.091).rotation.y=HALF
 bit(all,cube,steel,3.211,3.625,3.246,.048,.059,.192)
 bit(all,coinShape,shine,3.209,3.652,3.221,.012,.01,.012)
 const bight=new T.TorusGeometry(.042,.0102,7,23)
 for(let j of [-1,0,1]){
    const loop=bit(lashing,bight,j===0?darkerHemp:oldHemp,0,j*.014,0,1.161,1,1)
    loop.rotation.set(.064,HALF,j*.033)
 }
 const to=new V(),start=new V(),tip=new V(),mid=new V()
 function align(leaf,p,t=0,lower=0,hands=null){
    all.visible=!p.resolution
    coil.position.copy(base)
    const on=!!(p.tied||t>0||lower>0)
    tether.visible=lashing.visible=on&&all.visible
    for(let j=0;j<9;j++)parts[j].visible=lower<1.09-j*.109
    if(!tether.visible)return
    to.set(-.097,.064,.008).applyQuaternion(materials.loop.quaternion).add(materials.tug.position)
      .applyQuaternion(leaf.quaternion).add(leaf.position)
    start.copy(base);start.y+=.034*(1-lower)
    lashing.position.lerpVectors(start,to,t)
    lashing.position.y+=.136*sin(PI*t)
    lashing.quaternion.copy(leaf.quaternion)
    tip.copy(lashing.position)
    mid.lerpVectors(start,peg,clamp(6.252*lower))
    mid.y+=.098*sin(clamp(6.23*lower)*PI)
    tail(start,mid)
    finger.copy(mid)
    if(hands?.fist.visible&&lower>.114)finger.lerp(hands.fist.position,smooth((lower-.114)/.071)*smooth((1-lower)/.141))
    tension(mid,finger);line(finger,tip)
    if(hands&&t<1)hands.take(sin(PI*t)**.6,tip)
 }
 return {align,base,peg,coil,rope:line}
}
function hookRattle(t){
 const high=4.333
 cue('creak',t*.88,-.128,.715+time%1*.328)
 cue('thunk',t,.106,1.121,.053)
 cue('iron',t*.748,-.227,1.264,.174)
}
