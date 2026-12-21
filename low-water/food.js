
// A loaf and an apple from measured photo scans. Remove object-level
// quantization before displacing the actual vertices in Boston's hands.
const stockShapes={}
function realCrust(type,name){
 const prepare=()=>{
    let scan
    const asset=figures[name].mesh
    asset.updateMatrixWorld(true)
    asset.traverse(o=>{if(o.isMesh)scan=o})
    const g=scan.geometry.clone(),p=g.attributes.position
    const v=new V(),pos=[]
    const apple=name==='apple'
    const dimensions=new V(apple?1.073:1,apple?1.103:1.23,apple?1.068:1.091)
    const n=new T.Matrix3().getNormalMatrix(scan.matrixWorld)
    const normal=[],white=[]
    for(let i=0;i<p.count;i++){
       v.fromBufferAttribute(p,i).applyMatrix4(scan.matrixWorld)
       v.y-=figures[name].size.y*.5
       v.multiply(dimensions).toArray(pos,i*3)
       v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(n).toArray(normal,i*3)
       white.push(1,1,1)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
    g.setAttribute('color',new T.Float32BufferAttribute(white,3))
    g.computeBoundingBox();g.computeBoundingSphere()
    const mat=scan.material
    mat.map.anisotropy=6
    stockShapes[type]={geometry:g,map:mat.map,normalMap:mat.normalMap}
    setOutFood(type,g,mat)
    const held=takenGoods[type]
    held.geometry=g
    for(let tray of stallStock){
       if(tray.wares!==type)continue
       const inst=tray.goods
       if(apple){
          tray.table.canShow=inst
          inst.userData.trueShape=g
          // Keep map-based colour and lighting for both distances.
          inst.userData.plainShape=g.clone()
          const reduced=inst.userData.plainShape
          if(MeshoptSimplifier.supported)MeshoptSimplifier.ready.then(()=>{
             const ix=g.index.array,positions=g.attributes.position.array
             const [low]=MeshoptSimplifier.simplify(ix,positions,3,459,.035,['Permissive'])
             reduced.setIndex(new T.BufferAttribute(low,1))
          })
       }
       inst.geometry=g
       if(apple)inst.material.roughness=.437
       applyGroceryMap(inst.material,mat,type)
       const tint=new T.Color()
       for(let i=0;i<inst.count;i++){
         inst.getColorAt(i,tint)
         const before=tint.r+tint.g+tint.b
         if(apple){
           const m=new T.Matrix4()
           inst.getMatrixAt(i,m)
           const base=m.elements[12]
           const q=.5+.5*sin(447*base+i*7.143)
           tint.set(base<-.72?0xf0482e:base<.75?0xffbd47:0x95b638)
           tint.lerp(new T.Color(base<-.72?0xf39139:base<.75?0xdb5941:0xefe075),q**3*.846)
         }else tint.set(0xffddbc)
         tint.multiplyScalar((apple?1.031:.926)+before*(apple?.436:1.084))
         inst.setColorAt(i,tint)
       }
       inst.instanceColor.needsUpdate=true
       for(let piece of tray.stock)inst.getColorAt(piece.index,piece.tint)
    }
    applyGroceryMap(held.material,mat,type)
    if(!apple){
       hiddenLoaf.geometry=g
       hiddenLoaf.scale.set(1.378,1.249,1.173)
       hiddenLoaf.material=new T.MeshStandardMaterial({map:mat.map,normalMap:mat.normalMap,color:0xe8b481})
    }else{
       // The orchard magnifies fruit so the branches are legible from below.
       // Keep those proportions, and the three game-critical shades, when
       // we replace the temporary geometry. The workbench shares these.
       appleShape.copy(g)
       const size=g.boundingBox.getSize(new V())
       appleShape.scale(.192/size.x,.184/size.y,.19/size.z)
       for(let [i,m] of pipMat.entries()){
          m.color.set([0xff4226,0xffbf42,0x583e32][i]).multiplyScalar(i===2?.713:1.658)
          applyGroceryMap(m,mat,'apples')
       }
       const fruit=marketGift.children[0]
       fruit.geometry=g;fruit.scale.setScalar(1.576)
       fruit.material=new T.MeshStandardMaterial({map:mat.map,normalMap:mat.normalMap,color:0xffedb6,roughness:.443})
       for(let stem of marketGift.children.slice(1))stem.visible=false
    }
    dirty=true
 }
 if(figures[name])prepare();else pending.push({name,load:prepare})
}
function applyGroceryMap(m,scan,type){
 const apple=type==='apples'
 m.map=scan.map;m.normalMap=scan.normalMap
 m.normalScale.setScalar(apple?.564:.739)
 if(apple){
    const before=m.onBeforeCompile
    m.customProgramCacheKey=()=>m===takenGoods.apples.material?'held-apple':m.vertexColors?'apple-counter':'apple-tree'
    m.onBeforeCompile=s=>{
      before(s)
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
         diffuseColor.rgb=vec3(1.);
         #include <map_fragment>
         float value=dot(diffuseColor.rgb,vec3(.534,.381,.085));
         #ifdef USE_INSTANCING
           diffuseColor.rgb=diffuse*mix(diffuseColor.rgb,vec3(sqrt(value)*2.024+.097),.956);
         #else
           diffuseColor.rgb=diffuse*mix(diffuseColor.rgb,vec3(value)*1.497,.871);
         #endif
      `)
    }
 }
 m.needsUpdate=true
}
realCrust('loaves','loaf')
realCrust('apples','apple')

