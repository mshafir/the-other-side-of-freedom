
// A length of small stuff measured in the work's own units. Follow a centre
// line in space. The sections are transported round its bends with the lay
// of the fibres fixed to distance, so tightening a line does not flatten it.
let lineLay
function bentLine(parent,radius=.009,slices=24,side=8,tone=null){
 const shape=new T.CylinderGeometry(1,1,1,side,slices,true)
 const {position:p,normal:n,uv}=shape.attributes
 const points=Array.from({length:slices+1},()=>new V())
 const y=new V(),x=new V(),z=new V(),normal=new V()
 const obj=bit(parent,shape,tone||(lineLay??=hempLay()),0,0,0,1,1,1)
 obj.frustumCulled=false
 const ss=[],cc=[]
 for(let j=0;j<=side;j++){
    const a=j*tau/side
    ss.push(sin(a));cc.push(cos(a))
 }
 function through(fn,offset=0){
    for(let k=0;k<=slices;k++)fn(points[k],k/slices,k)
    let d=offset
    for(let k=0;k<=slices;k++){
       const a=points[k]
       y.subVectors(points[Math.min(slices,k+1)],points[Math.max(k-1,0)]).normalize()
       if(!y.lengthSq())y.set(0,0,1)
       if(!k)z.set(0,1,0)
       if(abs(z.dot(y))>.995){if(abs(y.x)<.92)z.set(1,0,0);else z.set(0,0,1)}
       x.crossVectors(y,z).normalize()
       z.crossVectors(x,y).normalize()
       if(k)d+=a.distanceTo(points[k-1])
       for(let j=0;j<=side;j++){
          const i=(slices-k)*(side+1)+j
          normal.copy(x).multiplyScalar(ss[j]).addScaledVector(z,cc[j])
          n.setXYZ(i,normal.x,normal.y,normal.z)
          p.setXYZ(i,a.x+radius*normal.x,a.y+radius*normal.y,a.z+radius*normal.z)
          uv.setXY(i,j/side,d/(radius*4.13))
       }
    }
    p.needsUpdate=n.needsUpdate=uv.needsUpdate=true
    return d
 }
 return {obj,through,points}
}
function woundLine(parent,path,r=.012,n=48,closed=false){
 const o=laidCord(parent,lineLay??=hempLay(),path,r,n,closed)
 const {position:p,uv}=o.geometry.attributes
 const first=new V(),last=new V()
 let d=0
 for(let i=0;i<p.count;i+=8){
    first.fromBufferAttribute(p,i);if(i)d+=first.distanceTo(last)
    last.copy(first)
    for(let j=0;j<8;j++)uv.setXY(i+j,j/7,d/(4.13*r))
 }
 return o
}
