// Boston can share the news he brought back, or leave it until tomorrow.
// The landmarks on the worn sheet are taken from the player's actual walk.
const afterVisits=[
 {id:'apple',x:-255,z:183,lines:()=>['tableOrchard','apNews2','tableWife','tableFarm','apNews5','apNews6']},
 {id:'gable',x:-43,z:183,lines:()=>['tableWood','tableWhose','tableJoseph','beamKing','beamKing2','beamKing3','beamKing4']},
 {id:'news',x:150,z:99,lines:()=>['tableWharf','tableThree','tableJail','homeHow',...(tale('news').names===3?['glassHome','glassTry']:[])]},
 {id:'brother',x:322,z:21,lines:()=>['tableNet','tableFound','tableOther','netName2','netFriend']}
]
const wishToTell=k=>!!threads[k.id]?.complete
const inHisPocket=()=>afterVisits.some(wishToTell)
const stillToTell=()=>afterVisits.some(p=>wishToTell(p)&&!journey.shared?.[p.id])
function wetFold(g,w,h){
 if(!paperBase)paperBase=basemap()
 g.drawImage(paperBase,0,0,w,h)
 g.save()
 g.scale(w/sheetWidth,h/sheetHeight)
 g.translate(332,57)
 // Narrow tide lines and blooms in the paper. Do not wash out the writing.
 let seed=71
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function stain(x,z,r){
   g.save();g.translate(x,z)
   for(let j=0;j<3;j++){
      g.beginPath()
      for(let n=0;n<172;n++){
         const a=n*tau/172,d=r*(1.03+.06*sin(5*a)+.094*cos(4*a)+.011*sin(21*a))*(1-.079*j)+random()*2.1
         g.lineTo(d*cos(a),d*sin(a)*.743)
      }
      g.closePath()
      g.strokeStyle='#62381242';g.lineWidth=.64;g.stroke()
      g.fillStyle=j?'#66350e0a':'#72431524';g.fill()
   }
   g.restore()
 }
 for(let spot of [[319,234,106],[266,142,15],[309,137,6],[243,208,25],[-285,-34,83],[-172,13,23],[-167,-14,11],[-227,51,6],[158,-34,48],[-124,261,63]])stain(...spot)
 for(const p of afterVisits){
    if(!wishToTell(p))continue
    const light=g.createRadialGradient(p.x,p.z,17,p.x,p.z,51)
    light.addColorStop(0,'#ead0a2');light.addColorStop(1,'#edd6a300')
    g.fillStyle=light;g.fillRect(p.x-58,p.z-54,115,110)
    const ink=journey.shared?.[p.id]?'#6e6044':'#8d3119'
    g.save();g.translate(p.x,p.z);g.lineCap='round';g.lineJoin='round'
    g.strokeStyle=ink;g.lineWidth=1.543
    g.beginPath()
    for(let n=0;n<103;n++){
       const a=1.401+.066*n
       const d=34.7+.023*n+cos(a*3)*1.14+.6*sin(n*.16)+.38*random()
       g.lineTo(d*cos(a),.876*d*sin(a))
    }
    g.stroke()
    g.rotate(-.097)
    function line(s,b=1.416,col='#492a19',c){
       g.beginPath()
       for(let i=0;i<s.length;i+=2)g.lineTo(s[i],s[i+1])
       if(c){g.fillStyle=c;g.fill()}
       g.strokeStyle=col;g.lineWidth=b;g.stroke()
    }
    if(p.id==='gable'){
       line([-22,17,-22,-7,0,-23,25,-8,25,16,-22,17],1.48,'#482819','#b47e58')
       for(let i=0;i<11;i++)line([4*i-21,-6,4*i-21,16],.526)
       line([-27,-6,-1,-25,13,-25,29,-9,17,-7,0,-20,-24,-4],1.21,'#41281c','#836044')
       line([-25,-6,0,-24,22,-6,25,-7],1)
       line([-12,16,-12,-4,6,-5,7,16],1.41,'#3d2117','#654431')
       line([15,-13,9,23],2.07);line([23,-11,17,23],1.636)
       for(let z=-10;z<21;z+=5)line([15-.17*(z+11),z,23-.17*(z+11),z],1.451)
    }else if(p.id==='apple'){
       g.beginPath();g.moveTo(0,-12)
       g.bezierCurveTo(-19,-24,-28,-4,-15,15)
       g.bezierCurveTo(-7,26,-3,16,5,21)
       g.bezierCurveTo(19,25,29,-24,0,-12)
       g.fillStyle='#ae5135';g.fill();g.lineWidth=1.461;g.strokeStyle='#542918';g.stroke()
       line([0,-10,2,-18,8,-24],2.23)
       line([2,-16,-4,-24,-17,-24,-9,-18,2,-16],1.02,'#422918','#6d763d')
       for(let n=0;n<9;n++)line([n+8,14-n*1.56,1+n,18-n*1.45],.63)
       line([-14,-7,-16,-4,-16,0],2.416,'#e7c590')
    }else if(p.id==='news'){
       line([-24,-16,14,-21,23,14,-16,21,-24,-16],1.771,'#432619','#e4ce9e')
       line([-19,-10,10,-14],2.77)
       for(let i=0;i<2;i++)for(let k=0;k<7;k++)line([-18+i*15+.621*k,-6+3.1*k-2*i,-7+i*15+k*.621,-7+3.1*k-i*2],.845)
       line([2,-4,26,-25,15,-23,10,-17,2,-4],1.18,'#4f2c1b','#b97c54')
       line([26,-25,-11,11],1.43)
    }else {
       line([-25,4,23,4,15,15,-17,15,-25,4],1.32,'#45291e','#ab6843')
       line([-21,8,19,8],1.29)
       line([1,3,0,-24],2.142)
       line([-2,-21,-19,0,-2,0,-2,-21],1.16,'#563423','#efe0bd')
       line([4,-16,16,-1,4,-1,4,-16],1.16,'#563423','#a94221')
       for(let n=0;n<4;n++)line([-21+n*11,20,-16+n*11,18,-12+n*11,20],1.21,'#4b5153')
    }
    if(journey.shared?.[p.id]){
       line([18,21,25,30,44,4],3.753,'#dfc89c')
       line([18,21,25,30,44,4],1.724,'#382a18')
    }
    g.restore()
 }
 g.restore()
}


// One sheet of paper. The outer quarters roll out of the centre crease
// and can be drawn close without leaving the room or cutting any dialogue.
function bringBackSketch(scene){
 const b=workSurface(scene,.197,-.451),{work,task:a}=b
 work.position.y=.848
 const width=.694,depth=width*sheetHeight/sheetWidth
 const root=groupAt(work),hand=groupAt(work),sleeve=makeFist(hand,'point')
 const base=painted(()=>{},2208,990);base.anisotropy=8
 const face=new T.MeshStandardMaterial({side:T.DoubleSide,map:base,roughness:.93,emissive:0x282018,emissiveMap:base})
 const underneath=softSpot(root,.008,.011,width*1.456,depth*1.471,.001,.799)
 function warp(i,j){
    const crease=u=>.0048*Math.exp(-1141*u*u)
    return .0045+.00179*sin(j*8.2+i*3.14)+.00114*cos(j*19-i*29)+crease(i-.5)-.469*(crease(i-.25)+crease(i-.75))
       +.00506*smooth((i-.836)*7)*smooth((.377-j)*4.9)
 }
 const leaves=[]
 for(let k=0;k<4;k++){
    const pivot=groupAt(root,[-.25,-.25,0,.25][k]*width,0,0)
    const sheet=skin(pivot,(u,v)=>{
       const t=(u+k)/4
       return [(t-.5)*width-pivot.position.x+.00029*sin(v*81),warp(t,v),(.5-v)*depth+.00031*sin(173*t)+.00035*cos(57*t)]
    },29,44,face)
    const uv=sheet.geometry.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setX(j,(k+uv.getX(j))/4)
    sheet.castShadow=false;leaves.push(pivot)
 }
 const near=softSpot(work,0,0,.111,.073,.014,.82)
 const atCursor=new V(),elbow=new V(),pocket=new V()
 const from=new V(),spin=new T.Quaternion()
 hand.scale.setScalar(.862)
 let placed=null,pointed=null,tip='',nudged=false
 const redraw=()=>{
    const g=base.image.getContext('2d')
    wetFold(g,2208,990);base.needsUpdate=true
 }
 function origin(){return !inHisPocket()||!journey.coda||journey.coda<2}
 function show(start=0){
    placed=time-start
    work.visible=true
    redraw()
    if(!start)rustle(2111,.239,.12,-.18)
 }
 function reset(resuming=false){
    work.visible=hand.visible=near.visible=false
    placed=pointed=null
    if(resuming&&!origin())show(7)
 }
 reset()
 function unfold(){
    if(origin()){work.visible=false;return}
    if(placed===null){
       if(listening()&&journey.coda===2&&!['tableLay','tableShow'].includes(voiceId))return
       show()
    }
    const age=time-placed
    const open=smooth((age-.439)/1.18)
    const arrive=smooth(age/.68)
    root.position.set(.03*(1-arrive),.132*(1-arrive),.311*(1-arrive))
    root.rotation.x=-.682*(1-arrive)
    leaves[0].rotation.z=(PI-.053)*(1-open)
    leaves[3].rotation.z=-(PI-.087)*(1-smooth((age-.812)/1.016))
    underneath.scale.x=width*(.693+.726*open)
    if(age<1.427)underneath.material.opacity=.899*arrive
    else if(age<1.652&&!nudged){nudged=true;rustle(1414,.34,.073,-.057)}
 }
 function share(p){
    if(pointed||!wishToTell(p))return
    pointed={p,at:time}
    journey.shared??={}
    const first=!journey.shared[p.id]
    journey.shared[p.id]=1
    // Give Violet the last word after what Boston chooses to tell her.
    converse(...p.lines())
    if(first&&!stillToTell())converse('homeThank')
    else if(first&&Object.keys(journey.shared).length===1)converse('tableKeep')
    a.leave(1.417);saveWalk(true)
 }
 for(let p of afterVisits){
   const u=((p.x+332)/sheetWidth-.5)*width
   const v=((p.z+57)/sheetHeight-.5)*depth
   a.area('remember-'+p.id,u,.006,v,.055,.05,()=>share(p),()=>wishToTell(p))
 }
 a.kind='remember'
 a.onStart=()=>{
   from.copy(C.position);spin.copy(C.quaternion)
   pointed=null
   document.body.classList.add('atSill','showingThem')
   tip=''
 }
 a.onEnd=()=>{
   if(pointed)redraw()
   hand.visible=near.visible=false;pointed=null
   document.body.classList.remove('atSill','showingThem')
   C.position.copy(from);C.quaternion.copy(spin)
 }
 a.hint=()=>'Put a finger on one of the sketches in red. Space puts the paper down.'
 function focus(){
   const leave=pointed?smooth((time-pointed.at-.991)/.414):0
   return (prefs.still?1:smooth(a.t/.526))*(1-leave)
 }
 a.camera=()=>{
   const d=Math.max(1,1.76/C.aspect)
   C.position.copy(from).lerp(new V(work.position.x,work.position.y+d*.33,work.position.z+d*.107),focus())
   const face=new T.Quaternion().setFromEuler(new T.Euler(-1.274,0,0,'YXZ'))
   C.quaternion.copy(spin).slerp(face,focus())
   C.updateMatrixWorld(true)
 }
 a.update=dt=>{
   unfold();roomLight(false)
   atSupper(indoor.scene.userData.reunion,dt,2)
   const spot=pointed?a.parts.find(o=>o.name==='remember-'+pointed.p.id):a.hover
   const aim=spot?.at
   if(aim&&tip!==spot.name&&!pointed){
      tip=spot.name
      rustle(1541,.039,.081)
   }
   const t=pointed?time-pointed.at:-3
   const tap=pointed&&t<.57?sin(t*PI/.57):0
   const u=clamp((aim||a.pointer).x,-.329,.329),v=clamp((aim||a.pointer).z,-.144,.138)
   // Lean in first. Draw back the pointing finger while the paper
   // is still near, before looking up at the people around the table.
   const settle=prefs.still?smooth(a.t/.314):smooth((a.t-.374)/.298)
   const m=settle*(1-smooth((t-.563)/.41))
   atCursor.set(u,.011+.004*(1-tap)+.026*(1-m)+(aim?0:.012),v+.009)
   const enter=!hand.visible
   hand.visible=near.visible=m>.007
   const along=.472+m*(.18-1.739*u)
   const yaw=enter?along:hand.rotation.y+clamp(along-hand.rotation.y,-dt*6.87,dt*6.87)
   hand.rotation.set(-.219+.054*tap,yaw,1.354,'YXZ')
   atCursor.sub(new V(.005,.033,-.084).multiplyScalar(hand.scale.x).applyQuaternion(hand.quaternion))
   pocket.set(.291,-.317,-.068).applyQuaternion(C.quaternion).add(C.position).sub(work.position)
   atCursor.lerp(pocket,1-m)
   const change=atCursor.distanceTo(hand.position)
   hand.position.lerp(atCursor,enter?1:Math.min(1-Math.exp(-dt*24.36),dt*2.98/Math.max(.001,change)))
   elbow.set(.512,.024,.314+.26*v)
   elbow.sub(hand.position).applyQuaternion(hand.quaternion.clone().invert()).divide(hand.scale).sub(sleeve.position)
   sleeve.scale.y=clamp((elbow.length()+.224)/.484,.945,2.3)
   sleeve.quaternion.setFromUnitVectors(up,elbow.normalize())
   near.position.set(u,.012,v+.009);near.material.opacity=.663*m
   if(t>.184&&!pointed.tapped){
      pointed.tapped=true;impact(634,.037,.057,.123);rustle(1732,.18,.066)
   }
 }
 a.status=()=>''
 function discuss(){
    if(!work.visible||time-placed<1.363||dist(work.position.x,work.position.z)>3.442)return
    if(listening()&&voiceId!=='tableShow'&&voiceId!=='tableKeep')return
    reach(work.position.x,.862,work.position.z,.372,()=>{
       beginBench(b)
       if(!journey.shared)converse('tableFinger')
    })
 }
 return {b,reset,unfold,discuss}
}

