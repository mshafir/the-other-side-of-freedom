// The painter leads from the small boat to a pile at the water's edge.
// The three strands meet at the cut. Each releases and unlays separately.
const finalBerth={x:launchX+.41,z:launchZ+2.29,yaw:-2.792}
const bitt=new V(.098,.816,1.814)
const shorePin=new V(launchX+1.286,1.027,launchZ-.757)
const cleat=new V()
function claspKnife(hand){
 const knife=groupAt(hand)
 const steel=new T.MeshStandardMaterial({color:0xc2bcae,metalness:.42,roughness:.278,map:texture('rock_face_03Diffuse')})
 const edge=new T.MeshStandardMaterial({color:0xeae8d5,metalness:.326,roughness:.247})
 const bone=surface('rock_face_03',0xf6dfbc)
 const brass=new T.MeshStandardMaterial({color:0xb19156,metalness:.613,roughness:.361})
 // The two handle scales stop short of the iron pivot.
 bit(knife,vessel([[0,-.071],[.013,-.068],[.015,-.056],[.014,-.041],[.014,.051],[.014,.065],[.011,.069],[0,.069]]),turnedIron,0,0,0,1.12,1,.619)
 bit(knife,vessel([[0,-.069],[.013,-.069],[.017,-.064],[.017,-.05],[.014,.032],[.015,.05],[0,.052]]),bone,0,0,0,1,1,.86)
 for(let end of [-1,1]){
   for(let n of [-.056,.04])bit(knife,coinShape,brass,0,n,end*.0132,.0022,.004,.0022).rotation.x=HALF
   bit(knife,coinShape,brass,.0001,.062,end*.009,.0038,.0037,.0038).rotation.x=HALF
   for(let i=0;i<3;i++)bit(knife,cube,brass,0,.05+i*.002,end*.0086,.019,.0007,.0019)
 }
 // Distinct bevel, gently convex cutting edge, file cut to open the back.
 const curve=u=>.078+.141*u
 const lower=u=>-.011-.007*sin(u*PI)+.013*u**4
 const upper=u=>.013+.002*sin(PI*u)-.011*u**6
 for(let side of [-1,1]){
   skin(knife,(s,t)=>{
     const u=side>0?1-s:s
     return [lower(u)+(upper(u)-lower(u))*(.218+.782*t),curve(u),side*.0024*(1-u**5)]
   },30,3,steel)
   skin(knife,(s,t)=>{
     const u=side>0?1-s:s
     return [lower(u)+.218*t*(upper(u)-lower(u)),curve(u),side*.0024*t*(1-u**5)]
   },30,2,edge)
   bit(knife,knobShape,turnedIron,.006,.13,side*.0024,.0014,.016,.00036)
 }
 steel.side=edge.side=T.DoubleSide
 skin(knife,(u,t)=>[upper(u),curve(u),.0024*(1-u**5)*(2*t-1)],27,1,steel)
 bit(knife,cube,steel,0,.074,0,.024,.018,.005)
 for(let mat of [steel,brass,turnedIron,edge])joinByMaterial(knife,mat)
 knife.traverse(o=>o.castShadow=false)
 return knife
}
function mooringGear(){
 const clew=groupAt(bow),pier=groupAt(skiffs,shorePin.x,0,shorePin.z)
 const wool=surface('rough_linen',0xe3bd83),oak=paintedPlank(0xb6956a),stain=paintedPlank(0x756551)
 const metal=new T.MeshStandardMaterial({color:0x51473e,metalness:.4,roughness:.403})
 bit(pier,coinShape,oak,0,.412,0,.106,1.731,.106)
 bit(pier,coinShape,stain,0,.038,0,.109,.647,.109)
 bit(pier,coinShape,metal,0,1.231,0,.111,.045,.111)
 for(let k=0;k<8;k++){
   let a=k*PI/4
   bit(pier,knobShape,metal,.107*sin(a),1.231,.107*cos(a),.009,.01,.009)
 }
 const wind=(s,n,r,x,y,z,k)=>{
   spoolCable(s,Array.from({length:n*12+1},(_,i)=>{
     let t=i*PI/6
     return [x+r*cos(t+k),y-.046*i/12,z+r*sin(t+k)]
   }),.0193,wool,n*36)
 }
 wind(pier,3,.125,0,1.026,0,PI)
 spoolCable(pier,[[-.13,.897,.014],[-.125,.854,.097],[-.06,.996,.144],[.044,1.071,.133],
   [.129,1.009,.061],[.145,.843,-.05],[.124,.672,-.134],[.117,.426,-.167],[.153,.302,-.199],[.086,.211,-.279]],.02,wool,42)
 bit(clew,cube,stain,0,.671,1.781,.898,.069,.215)
 for(let k of [-1,1])nail(clew,k*.383,.71,1.721,.012)
 const p=groupAt(clew,.098,.814,1.791)
 bit(p,coinShape,metal,0,-.126,0,.064,.045,.065)
 bit(p,coinShape,oak,0,-.04,0,.046,.214,.047)
 bit(p,coinShape,metal,0,.066,0,.053,.026,.054)
 wind(p,3,.066,0,.003,0,HALF)
 spoolCable(p,[[0,-.089,.07],[.091,-.074,.037],[.064,-.014,-.067],[.031,.039,-.098],[-.036,.013,-.097],
  [-.067,-.056,-.073],[.047,-.087,.083],[.158,-.092,.061],[.201,-.09,-.126],[.246,-.188,-.292],[.321,-.231,-.411]],.0194,wool,49)
 for(let g of [clew,pier])for(let mat of [wool,oak,metal,stain])joinByMaterial(g,mat)
 return {clew,pier}
}
function threeStrands(){
 const root=groupAt(skiffs)
 const loose=new T.MeshLambertMaterial({color:0xe9cf92,side:T.DoubleSide})
 const strands=[0,1,2].map(k=>{
   const hemp=surface('rough_linen',[0xffdfa5,0xf0ca92,0xeac593][k])
   const theta=k*tau/3
   const cut=[.516,1.527].map((length,i)=>{
     const end=groupAt(root)
     const points=[]
     const count=Math.floor(length*145)
     const dir=i?1:-1,r=.0137
     for(let w=0;w<=count;w++){
       let y=length*w/count,t=theta+dir*y*46
       points.push([r*cos(t),dir*y,r*sin(t)])
     }
     // Local Y always follows the mooring, including at the parted ends.
     const line=spoolCable(end,points,.0129,hemp,count)
     const uv=line.geometry.attributes.uv
     for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*length*3.5,uv.getY(j)*.366)
     let fray=groupAt(end)
     for(let q=0;q<13;q++){
        let a=q*2.424,x=r*cos(theta)+.0092*sin(a),z=r*sin(theta)+.0092*cos(a)
        spoolCable(fray,[[x,dir*.009,z],[x-.002*Math.cos(a),0,z],[x+.002*sin(q),-dir*.009,z+.001*cos(q)],
         [x+.006*cos(q*3),-dir*(.014+.0064*cos(q*7.8)),z+.008*sin(q)]],.00186,loose,6)
     }
     joinByMaterial(fray,loose)
     const pos=line.geometry.attributes.position
     pos.setUsage(T.DynamicDrawUsage)
     const looseLength=new Float32Array(pos.count)
     for(let j=0;j<pos.count;j++){
        looseLength[j]=smooth(1-abs(pos.getY(j))/.181)
        const fuzz=1+.016*sin(j*3.737)
        pos.setX(j,pos.getX(j)*fuzz)
     }
     return {end,fray,length,pos,rest:pos.array.slice(),looseLength,was:0}
   })
   return {cut,theta}
 })
 const center=new V(),bearing=new V(),tip=new V(),reverse=new T.Quaternion()
 function draw(a,b,c,apart,finished){
    const turning=finished>0?smooth(finished*2.818):0
    for(let [k,{cut,theta}]of strands.entries()){
       let gone=clamp((apart*3-k-.94)*14)
       for(let [i,s]of cut.entries()){
          const dir=i?1:-1,base=i?b:a
          center.copy(c)
          center.x-=dir*.061*turning
          center.z+=.051*sin(theta)*turning
          center.y-=(i?1.019:.153)*turning
          if(i&&turning)center.x+=.379*turning
          const {end,fray,length}=s
          end.position.copy(center)
          bearing.subVectors(base,center).multiplyScalar(dir)
          end.scale.y=bearing.length()/length
          end.quaternion.setFromUnitVectors(up,bearing.normalize())
          fray.visible=gone>0
          if(gone!==s.was||gone&&turning){
             const pos=s.pos,v=s.rest
             tip.set(-.036*dir*(1-.245*cos(theta)),-.037*(1.08+sin(theta)),.021*dir+.024*cos(theta))
             tip.multiplyScalar(gone).applyQuaternion(reverse.copy(end.quaternion).invert())
             tip.y/=end.scale.y
             for(let q=0;q<pos.count;q++){
                const gain=s.looseLength[q]
                if(gain===0)continue
                pos.setXYZ(q,v[q*3]+gain*tip.x,v[q*3+1]+gain*tip.y,v[q*3+2]+gain*tip.z)
             }
             pos.needsUpdate=true
             fray.position.copy(tip)
             s.was=gone
          }
       }
    }
 }
 return {root,draw}
}
const boatLine=(()=>{
 const {pier,clew}=mooringGear()
 const braid=threeStrands()
 const hand=groupAt(bow),cuff=makeFist(hand)
 claspKnife(hand)
 const posture=new T.Matrix4()
 const target=shorePin.clone()
 const glint=new V(),world=new V(),work=new V()
 function align(a=null){
    // Work in boat space so the boat is free to roll. Only the post stays still.
    bow.updateWorldMatrix(true,false)
    target.copy(shorePin);target.x-=.096;target.z+=.077
    bow.worldToLocal(target)
    const press=a?.rise||0,stroke=a?.stroke||0
    const cut=a?.cut??0,tail=a?.severed?time-a.severed:0
    work.lerpVectors(bitt,target,.263)
    work.y-=.043-.026*press+.011*cos(stroke)*press
    work.z+=.0067*sin(stroke)*press
    glint.copy(work)
    cleat.copy(bitt)
    bow.localToWorld(cleat)
    bow.localToWorld(glint)
    braid.root.position.copy(bow.position)
    braid.root.quaternion.copy(bow.quaternion)
    braid.draw(bitt,target,work,cut,tail)
    hand.visible=!!a&&a.t>1.05&&tail<1.399
    if(!hand.visible)return
    const tilt=.168*(1-press)-.293+.042*sin(stroke)
    const angle=1.136+.123*(1-press)
    const along=new V(sin(angle),tilt,cos(angle)).normalize()
    const across=new V().crossVectors(up,along).normalize()
    const high=new V().crossVectors(along,across)
    posture.makeBasis(high,along,across)
    hand.quaternion.setFromRotationMatrix(posture)
    hand.rotateY(-.327-.024*sin(stroke))
    const low=1-press
    const advance=.15+.042*sin(stroke)*press
    hand.position.copy(work).addScaledVector(along,-advance)
    hand.position.x-=.089*low+.021*smooth(tail*2.94)
    hand.position.y+=.033-cut*.041-.037*low-.282*smooth(tail*1.55)
    hand.position.z-=.421*low+.521*smooth(tail*1.8)
    if(a.t<1.87)hand.position.y-=.382*(1-smooth((a.t-1.05)/.82))
    sleeveToElbow(hand,cuff,world.set(-.824,.635+.067*press,1.079))
 }
 const show=(there)=>{
   hand.visible=false
   clew.visible=braid.root.visible=pier.visible=there
 }
 show(false)
 return {align,show,hand,clew,braid,glint}
})()
