// Keep the same UVs, pose shader and tangent space across distances. Only
// the index buffer changes. Generate once per source mesh, never per person.
import { MeshoptSimplifier } from "three/addons/libs/meshopt_simplifier.module.js"
const castVariants=new Map(),dressedModels=[]
function streamModel(source,name) {
 if(!source.index||castVariants.has(source))return
 const base=source.attributes.position
 let states=[source,source,source]
 castVariants.set(source,states)
 source.userData.study=name
 if(!MeshoptSimplifier.supported)return
 MeshoptSimplifier.ready.then(()=>{
   const pos=new Float32Array(base.count*3),uv=source.attributes.uv
   const extra=new Float32Array(base.count*2)
   for(let j=0;j<base.count;j++){
     pos[j*3]=base.getX(j);pos[j*3+1]=base.getY(j);pos[j*3+2]=base.getZ(j)
     if(uv){extra[j*2]=uv.getX(j);extra[j*2+1]=uv.getY(j)}
   }
   let indices=source.index.array
   const water=name==='sloop'
   for(let i=1;i<=2;i++){
     const amount=i===1?(water?9410:5060):(water?3840:1370)
     if(indices.length<=amount*3)continue
     const [b]=MeshoptSimplifier.simplifyWithAttributes(
       indices,pos,3,extra,2,[.16,.16],null,amount*3,i===1?.009:.028,["Permissive"])
     const lod=new T.BufferGeometry()
     for(let k in source.attributes)lod.setAttribute(k,source.attributes[k])
     lod.setIndex(new T.BufferAttribute(b,1))
     lod.boundingBox=source.boundingBox
     lod.boundingSphere=source.boundingSphere
     lod.userData.study=name+'-'+i
     states[i]=lod
     indices=b
   }
 })
}
function watchDetail(o,name){
 const variants=castVariants.get(o.geometry)
 if(!variants)return
 // Sloops keep rigging longer, small objects such as casks shed detail first.
 const radius=name==='sloop'?8.8:name==='wagon'?3.51:name==='cask'||name==='dog'?.73:1.6
 dressedModels.push({o,variants,radius})
}
const viewOffset=new V()
function selectDetail(cam=C){
  const focus=(68/cam.fov)*[.64,.83,1,1.26][quality]
  for(const {o,variants,radius}of dressedModels){
    if(o.userData.fitted)continue
    let par=o
    while(par&&par!==S&&par.visible)par=par.parent
    if(par!==S)continue
    o.getWorldPosition(viewOffset)
    const d=viewOffset.distanceToSquared(cam.position)/(focus*radius)**2
    o.geometry=variants[d<20.25?0:d<196?1:2]
  }
}

