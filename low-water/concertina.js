// The Gazette. One texture covers every strip, including both halves
// inside the tuck. Pulling on the lower edge straightens two equal lengths
// of paper. The second offer is printed on the far side of the first crease.
function twoRewards(material){
 const root=groupAt(S)
 root.visible=false
 const n=28,rows=145
 const page=new T.PlaneGeometry(1,1,n,rows)
 const p=page.attributes.position,uv=page.attributes.uv
 const w=.177,d=.201
 for(let i=0;i<uv.count;i++){
    const X=uv.getX(i),Y=1-uv.getY(i)
    uv.setXY(i,(104+754*X)/1078,1-(558+850*Y)/1578)
 }
 const paper=mesh(page,material,root)
 paper.castShadow=false
 paper.receiveShadow=true
 paper.frustumCulled=false
 const crease=.305,uncurl=.742
 // Soil stays in the fibres, including when the clipping is folded again.
 const dye=new Float32Array(p.count*3)
 page.setAttribute('color',new T.BufferAttribute(dye,3))
 const mat=material.clone()
 mat.side=T.FrontSide;mat.vertexColors=true;mat.needsUpdate=true;paper.material=mat
 let last=-99,lastMark=-1
 const segment=d*(uncurl-crease)*.5
 function size(amount){
    return d-segment*(1+cos(PI*amount))
 }
 function wave(open,rolled=0,mark=0){
    if(abs(open+rolled-last)<.00005&&lastMark===mark)return
    const paint=lastMark!==mark
    lastMark=mark
    last=open+rolled
    const c=.5*(uncurl+crease)
    const length=size(open)
    const theta=(PI-.022)*(1-open)
    const edge=(1-open)
    for(let j=0;j<=rows;j++){
       const t=j/rows
       const b=clamp((t-crease)*d,0,segment)
       const a=clamp((t-c)*d,0,segment)
       const z=d*t-b*(1-cos(theta))-.5*length
       const cr=Math.exp(-abs(t-crease)*86)-.883*Math.exp(-abs(t-c)*124)+.421*Math.exp(-abs(t-uncurl)*142)
       const h=-b*sin(theta)*(1-3.53*open*(1-open))+(.00084+.00075*edge)*cr-.0029*edge*smooth((t-crease)*26)-.0027*edge*smooth((t-c)*31)
       const tear=.00052*sin(188*t)+.00038*sin(75*t)+.0016*Math.exp(-abs(t-.893)*96)
       for(let i=0;i<=n;i++){
          const u=i/n,k=j*(n+1)+i,x=u-.5
          const depth=clamp((z+.5*length)/length)
          const lip=.00071*cos(137*u)*sin(24*z/d+.81)+.00047*cos(u*31+z*13/d)
          const curl=.021*x*x+.0081*x*x*sin(6*z/d)+.0019*sin(z*9/d+u*7)
          const fall=rolled*(.0038*sin(12*t)+.069*x*x+.032*depth**4)
          p.setXYZ(k,w*x+tear*.77,h+lip*.67+curl+fall,z+.00067*cos(37*u)+.00033*sin(t*111+3*u)+.001*edge*(a/segment))
          if(paint){
             const shade=.984-.098*abs(cr)-.069*clamp(13*(Math.max(abs(x),abs(t-.5))-.436))
             const stain=mark===1?
                (1-smooth((hypot((u-.868)*1.32,t-.862)-.154)*19))*(.082+.527*grainAt(k,379)):
                mark===2?(1-smooth((hypot((u-.109)*1.19,t-.916)-.213)*12))*(.161+.26*grainAt(k,91)):0
             dye[3*k]=shade-.64*stain
             dye[3*k+1]=shade-.84*stain
             dye[3*k+2]=shade-stain
          }
       }
    }
    if(paint)page.attributes.color.needsUpdate=true
    p.needsUpdate=true;page.computeVertexNormals()
 }
 wave(0)
 function onFace(u,v){
    const k=Math.round(clamp(v)*rows)*(n+1)+Math.round(clamp(u)*n)
    return new V(p.getX(k),p.getY(k),p.getZ(k)).applyQuaternion(root.quaternion).add(root.position)
 }
 return {root,wave,onFace,size}
}
// Hold either outer edge without covering the type. Mirroring in the plane
// of the leaflet preserves which side of the sheet the thumb belongs on.
function leavesHand(side){
 const hand=groupAt(S)
 hand.userData.tuck={value:.436}
 const cuff=makeFist(hand,'palm')
 hand.visible=false;hand.scale.z=side
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
    new V(0,-1,0),new V(0,0,-1),new V(1,0,0)))
 const arm=new V(),axis=new V(),inv=new T.Quaternion()
 function hold(where,heading,amount,tilt=0,dip=0){
    hand.visible=amount>.01
    if(!hand.visible)return
    const curl=hand.userData.tuck.value=.495-.2*amount
    hand.userData.thumbnail.position.set(-.0195+.006*curl,.0518-.016*curl,-.0125-.025*curl)
    hand.quaternion.copy(heading).multiply(q)
    hand.rotateY(side*(-.326+tilt))
    hand.rotateX(dip)
    arm.set(.016*side,-.01345,.014).applyQuaternion(heading).add(where)
    hand.position.copy(fromEyes(.296*side,-.35,.103)).lerp(arm,amount)
    axis.copy(fromEyes(.298*side,-.295,.162)).sub(hand.position).applyQuaternion(inv.copy(hand.quaternion).invert())
    axis.z*=side
    axis.sub(cuff.position)
    cuff.scale.y=clamp((axis.length()+.072)/.487,.753,2.13)
    cuff.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 return {hand,hold,hide(){hand.visible=false}}
}
