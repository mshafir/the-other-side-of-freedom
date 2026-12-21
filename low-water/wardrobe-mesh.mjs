// Temporary decoder for wardrobe-fit.py. No changes to any of the source glbs.
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import fs from 'node:fs'
import {join} from 'node:path'
await MeshoptDecoder.ready
const [dir,...names]=process.argv.slice(2)
for(const name of names){
 const file=fs.readFileSync('cast/'+name+'.glb')
 const size=file.readUInt32LE(12)
 const gltf=JSON.parse(file.subarray(20,20+size))
 const bytes=file.subarray(28+size)
 const prim=gltf.meshes[0].primitives[0]
 const albedo=gltf.materials[prim.material].pbrMetallicRoughness.baseColorTexture.index
 const img=gltf.images[gltf.textures[albedo].source]
 const {byteOffset=0,byteLength}=gltf.bufferViews[img.bufferView]
 fs.writeFileSync(join(dir,name+'.jpeg'),bytes.subarray(byteOffset,byteOffset+byteLength))
 for(let [source,dest,format]of [[prim.indices,'tri',5123],[prim.attributes.TEXCOORD_0,'uv',5126],[prim.attributes.POSITION,'point',5126]]){
   const acc=gltf.accessors[source]
   if(acc.componentType!==format||acc.byteOffset)throw Error('Unexpected '+dest+' format for '+name)
   const {byteOffset=0,byteLength,count,byteStride,mode,filter}=gltf.bufferViews[acc.bufferView].extensions.EXT_meshopt_compression
   const arr=new Uint8Array(count*byteStride)
   MeshoptDecoder.decodeGltfBuffer(arr,count,byteStride,bytes.subarray(byteOffset,byteOffset+byteLength),mode,filter)
   fs.writeFileSync(join(dir,name+'.'+dest),arr)
 }
}
