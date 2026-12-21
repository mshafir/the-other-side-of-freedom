
// Local archaeological palettes. The three calibrated measures,
// their painted details and Mrs Van Dyke's quarrel are dramatized.
function jugGlaze(i){
 const colors=['#894121','#ece1cc','#c7863e']
 const paint=painted((g,w,h)=>{
   const old=seed;seed=9311+i
   g.fillStyle=colors[i];g.fillRect(0,0,w,h)
   const stain=g.createLinearGradient(0,0,0,h)
   stain.addColorStop(0,'#542108ac');stain.addColorStop(.137,'#b4672100')
   stain.addColorStop(.25,'#36140000');stain.addColorStop(.31,'#632d1947')
   stain.addColorStop(.45,'#2a1f1a00');stain.addColorStop(.64,'#341f120a')
   stain.addColorStop(.704,'#76522556');stain.addColorStop(1,'#6a280200')
   g.fillStyle=stain;g.fillRect(0,0,w,h);fleck(g,w,h,19271)
   const pigment=i===0?'#5f210d':i===1?'#203b59':'#732d17'
   for(let s of [.12,.171,.319,.711,.781,.812]){
      g.fillStyle=pigment;g.fillRect(0,s*h,w,2+rand()*5)
   }
   if(i!==1){
      for(let j=0;j<22;j++){
         g.fillStyle=j%2?'#edd090cc':'#4516009b'
         g.beginPath();g.arc((j+.5)*w/22,h*.765,5,0,tau);g.fill()
      }
   }
   if(i===2){
      // Alternating trails of pale and dark slip drawn into points.
      for(let j=0;j<12;j++){
         g.beginPath()
         for(let t=0;t<=w;t++){
           const phase=t/w*tau*21
           g.lineTo(t,206+j*13.7+27*cos(phase)+9*cos(phase*2))
         }
         g.strokeStyle=j%2?'#ffdf99':'#5e280e';g.lineWidth=9;g.stroke()
      }
   }else if(i===1){
      g.strokeStyle=pigment;g.fillStyle=pigment
      for(let j=0;j<7;j++){
         g.save();g.translate((j+.5)*w/7,h*.528)
         g.rotate(j*.71)
         g.lineWidth=5
         g.beginPath();g.arc(0,0,10,0,7);g.fill()
         for(let k=0;k<6;k++){
            g.rotate(PI/3)
            g.beginPath();g.ellipse(37,1,22,9,.07,0,tau);g.stroke()
            g.beginPath();g.arc(53,16,3.7,0,tau);g.fill()
         }
         g.restore()
      }
   }else{
      for(let j=0;j<129;j++){
         g.fillStyle=j%5===0?'#f8c0670d':'#4112040d'
         g.fillRect(rand()*w,rand()*h,w,rand()*9)
      }
   }
   seed=old
 },1080,581)
 return new T.MeshStandardMaterial({map:paint,roughness:.294,metalness:.029,bumpMap:paint,bumpScale:.0013})
}
function measureJug(base,i,n){
 const u=(i-1)*.641
 const r=[.202,.175,.149][i],y=[.375,.308,.249][i],v=-.046
 const jug=groupAt(base,u,.018,v)
 const outer=jugGlaze(i)
 const profile=[[0,0],[.87,0],[.925,.011],[.929,.049],[.876,.078],[.887,.116],
     [.928,.331],[.966,.656],[.974,.837],[1,.962],[.997,.993],[.957,1],
     [.914,.994],[.906,.964],[.889,.66],[.823,.134],[.768,.074],[0,.073]]
 const shape=vessel(profile,84)
 const p=shape.attributes.position,uv=shape.attributes.uv
 for(let j=0;j<p.count;j++){
    const u=uv.getX(j)*tau,t=p.getY(j),x=p.getX(j),z=p.getZ(j)
    const growth=1+.0041*cos(5*u)+.0046*sin(9*u+t*8.471)
    const mouth=smooth((t-.814)*6.18)*(abs(x)**41)*.089
    p.setXYZ(j,x*(growth+mouth)*r,y*(t+.0054*sin(6*u)*smooth((t-.75)*4)+.22*mouth),z*growth*r)
    uv.setY(j,t)
 }
 shape.computeVertexNormals()
 bit(jug,shape,outer,0,0,0,1,1,1)
 const dipped=new T.MeshStandardMaterial({color:[0x74331a,0xddd5c3,0xa25c29][i],roughness:.28})
 const curve=new T.CatmullRomCurve3([
   new V(0,.862*y,.914*r),new V(0,y*.84,r+.069),new V(0,y*.763,r+.111),
   new V(0,y*.44,r+.119),new V(0,y*.258,r+.097),new V(0,y*.217,r*.817)
 ])
 const handle=new T.TubeGeometry(curve,52,.027,18,false)
 bit(jug,handle,dipped,0,0,0,1,1,1)
 for(let end of [.86,.224])bit(jug,knobShape,dipped,0,y*end,(end>.5?.95:.896)*r,.045,.043,.027)
 const sap=innerLiquid(jug,r*.899,y*.977,y*.078,0x502009,.087)
 const spot=softSpot(base,u,v,.753,.759,.008,.721)
 const grip=curve.getPoint(.48)
 // Scratched hazel tally, a dark stroke for every pint in the measure.
 const wood=groupAt(base,u,.006,.477)
 wood.rotation.y=.033*sin(17*i+.58)
 bit(wood,new RoundedBoxGeometry(.519,.024,.162,2,.008),surface('old_planks_02',0x986a3c),0,.014,0,1,1,1)
 const measure=inkPlate(wood,0,.027,0,.504,.146,()=>{},806,232)
 softSpot(base,u,.483,.818,.259)
 for(let j of [-1,1])nail(wood,j*.238,.027,0,.0059)
 return {u,v,y,r,jug,grip,sap,spot,measure}
}
function tomorrowDye(base){
 const plants=[]
 for(let j=0;j<3;j++){
    const i=groupAt(base,[-.16,.184,-.426][j],.049,-.453)
    let heads=livingPlant(i,requiredDyes[j])
    if(j===2){
       heads.scale.set(.573,.83,.481)
       heads.position.z=-.025
    }else{
       i.rotation.z=j?-1.39:1.42
       i.rotation.y=-.452
       heads.scale.set(j?.28:.42,.366,.372)
    }
    plants.push(i)
 }
 const plate=vessel([[0,0],[.133,0],[.18,.039],[.18,.046],[.172,.047],[.132,.012],[0,.01]])
 bit(base,plate,0x934b24,-.394,.015,-.482,.961,1,1)
 for(let i of [0,1]){
    spoolAt(base,i?.812:-.806,-.54,i?0x6f321e:0xf1d982,.972)
    for(let k=0;k<10;k++){
       const turn=loopAt(base,i?.601:-.633,.016+.008*k,-.468,.089+.007*cos(k),.011,i?0x863626:0xd7ad69)
       turn.scale.x=1.43;turn.rotation.z=-.128
    }
 }
 return mask=>plants.forEach((m,i)=>m.visible=!!(mask&(1<<i)))
}


function carryJug(table,bed){
 const palm=tableArm(table)
 const left=tableArm(table,'palm',true)
 const arm=new V(),at=new V()
 function drop(){
    palm.off()
    left.off()
 }
 function take(item,p,reach,angle,loaded){
    drop()
    if(reach<.014)return
    // Reach for the near loop, and support the gallon with the free
    // hand when lifting from the counter.
    // All the handles face the near edge. Retain the same grip even
    // when the lip crosses vertical during a leftward pour.
    at.copy(item.grip).applyQuaternion(item.jug.quaternion).add(p).multiplyScalar(bed.size)
    at.y+=.004+(1-reach)*.073
    at.z+=(1-reach)*.349
    at.x+=.126*(1-reach)
    arm.set(.31+.356*at.x,.205,.711)
    palm.show(at,0,0,angle,arm,null,-.337+.324*cos(angle))
    if(loaded>.012){
       // Support the heavy earthen jug under the rim of its foot.
       // The open hand retreats before the foot reaches the counter.
       at.set(-.142,.029,.076).applyQuaternion(item.jug.quaternion).add(p).multiplyScalar(bed.size)
       at.x-=.027+.138*(1-loaded)
       at.y+=.043*(1-loaded);at.z+=(1-loaded)*.361
       arm.set(-.421,.224,.682)
       left.show(at,-.11,-.253,HALF+angle*.619,arm)
    }
 }
 return {take,drop}
}

