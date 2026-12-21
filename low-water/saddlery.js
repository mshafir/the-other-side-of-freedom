// Keep the cut leather between the seams of the source scan. These
// finishes can share the same three images on the brush and stirrup leathers.
function harnessHide(colour,relief=.38,dry=.778){
 const mat=new T.MeshStandardMaterial({color:colour,map:texture('fabric_leather_02Diffuse'),
   normalMap:texture('fabric_leather_02nor_gl'),normalScale:new T.Vector2(relief,relief),
   roughnessMap:texture('fabric_leather_02Rough'),roughness:dry,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       vMapUv=vec2(.446+.522*uv.x,uv.y*.916+.037);
       vNormalMapUv=vRoughnessMapUv=vMapUv;
    `)
 }
 mat.customProgramCacheKey=()=>'saddlery'
 return mat
}
function saddleBand(parent,leather,path,width,side,thick=.0041){
 const spline=new T.CatmullRomCurve3(path.map(p=>new V(...p)))
 const geo=new T.CylinderGeometry(1,1,1,12,39,true)
 const {position:p,uv}=geo.attributes
 const temp=new V(),normal=new V(),tip=new V(),along=new V(),length=spline.getLength()
 const edge=new V(0,0,1),across=new V()
 for(let i=0;i<40;i++){
   let s=i/39
   spline.getPointAt(s,tip);spline.getTangentAt(s,along)
   normal.crossVectors(edge,along).normalize()
   across.crossVectors(along,normal).normalize()
   for(let k=0;k<=12;k++){
      const a=tau*k/12,id=i*13+k,x=sin(a),h=cos(a)
      temp.copy(tip).addScaledVector(across,width*.5*clamp(x*1.105,-1,1)).addScaledVector(normal,thick*clamp(h*2,-1,1))
      p.setXYZ(id,temp.x,temp.y,temp.z)
      uv.setXY(id,.54+x*.184+.048*side,s*length*1.48)
   }
 }
 geo.computeVertexNormals()
 const o=mesh(geo,leather,parent)
 o.receiveShadow=true
 return o
}
function saddleFasten(gear,k,z,strap,edge){
 const buckle=groupAt(gear,.372*k,1.204,z)
 buckle.rotation.z=k*.22
 const brass=fireBrass
 const top=.024,wide=.026
 const corners=[]
 for(let i=0;i<4;i++){
    const a=i*HALF
    for(let v=0;v<=1;v+=.25){
       let y=a+HALF*v
       corners.push(new V(.003,.022*Math.sign(sin(a+.54))+.008*sin(y),
         .019*Math.sign(cos(a+.54))+.009*cos(y)))
    }
 }
 bit(buckle,new T.TubeGeometry(new T.CatmullRomCurve3(corners,true),32,.00334,7,true),brass,0,0,0,1,1,1)
 for(let [x,h,r]of [[.001,0,.0033],[.007,top,.0046]]){
   threadLine(buckle,x,h,-wide,x,h,wide,r,brass)
 }
 threadLine(buckle,0,0,0,.009,top+.004,0,.003,brass)
 bit(buckle,smallSaddlePiece,strap,-.005,.056,.001,.008,.054,.032)
 for(let n=0;n<5;n++){
    const t=1.152-n*.038
    bit(gear,coinShape,edge,k*(.378-(1.142-t)*.019),t,z-.042*(1.152-t),.0036,.0035,.0036).rotation.z=HALF
 }
}
const smallSaddlePiece=new RoundedBoxGeometry(1,1,1,2,.131)
function saddleStitch(gear,line,trim,n){
 const path=new T.CatmullRomCurve3(line.map(p=>new V(...p)))
 const parts=new V(),end=new V()
 for(let i=0;i<n;i++){
    path.getPointAt((i+.17)/n,parts)
    path.getPointAt((i+.847)/n,end)
    threadLine(gear,...parts.toArray(),...end.toArray(),.00174,trim)
 }
}
