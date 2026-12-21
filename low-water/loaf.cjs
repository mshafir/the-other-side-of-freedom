// Pack the OBJ and its two PBR maps from ambientCG's 3DBread003 SQ 1K set.
// The stock and the close-up share a centred, metre-scale mesh.
// Usage: node loaf.cjs /directory/containing/extracted/archive
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const base=path.resolve(process.argv[2],'3DBread003_SQ-1K-JPG')
const p=[],t=[],n=[],a=[],b=[],c=[],f=[],points=new Map()
const source=fs.readFileSync(base+'.obj','utf8').trim().split(/\r?\n/)
for(const l of source){
 const [k,...v]=l.split(/\s+/)
 if(k==='v')p.push(v.map(Number))
 if(k==='vt')t.push(v.map(Number))
 if(k==='vn')n.push(v.map(Number))
 if(k!=='f')continue
 const indices=v.map(r=>{
   if(!points.has(r)){
      const [i,j,k]=r.split('/').map(x=>+x-1)
      points.set(r,a.length/3)
      a.push(...p[i]);b.push(t[j][0],1-t[j][1]);c.push(...n[k])
   }
   return points.get(r)
 })
 for(let j=1;j+1<indices.length;j++)f.push(indices[0],indices[j],indices[j+1])
}
const extent=[0,1,2].map(i=>[Math.min(...p.map(t=>t[i])),Math.max(...p.map(t=>t[i]))])
const size=extent.map(([lo,hi])=>hi-lo)
for(let i=0;i<a.length;i++){
 const [min,max]=extent[i%3]
 a[i]-=(max+min)*.5
}
const chunks=[],views=[]
let total=0
const add=bytes=>{
 const x=Buffer.from(bytes)
 const j=views.length
 views.push({buffer:0,byteOffset:total,byteLength:x.length})
 const pad=Buffer.alloc((4-(x.length%4))%4)
 chunks.push(x,pad)
 total+=x.length+pad.length
 return j
}
const attr=[a,b,c,f].map((arr,i)=>({
 bufferView:add(i===3?new Uint16Array(arr).buffer:new Float32Array(arr).buffer),
 count:arr.length/[3,2,3,1][i],type:['VEC3','VEC2','VEC3','SCALAR'][i],componentType:i===3?5123:5126
}))
attr[0].max=size.map(x=>x*.5)
attr[0].min=size.map(x=>-x*.5)
const images=['Color','NormalGL'].map((kind,i)=>{
 const data=execFileSync('ffmpeg',['-loglevel','error','-i',base+'_'+kind+'.jpg','-vf',i?'scale=448:448:flags=lanczos':'scale=768:768:flags=lanczos','-q:v',i?'5':'3','-frames:v','1','-f','image2pipe','-c:v','mjpeg','-'])
 return {bufferView:add(data),mimeType:'image/jpeg'}
})
if(points.size>=65536)throw Error('Use 32 bit indices')
const asset={asset:{version:'2.0',copyright:'ambientCG CC0, 3DBread003'},buffers:[{byteLength:total}],bufferViews:views,accessors:attr,
 materials:[{pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.843,baseColorTexture:{index:0}},normalTexture:{index:1,scale:.74}}],
 images,textures:[{source:0},{source:1}],scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],
 meshes:[{primitives:[{attributes:{POSITION:0,TEXCOORD_0:1,NORMAL:2},indices:3,material:0}]}]}
const raw=JSON.stringify(asset)
const json=Buffer.from(raw.padEnd(4*Math.ceil(raw.length/4),' '))
function header(...numbers){return Buffer.from(new Uint32Array(numbers).buffer)}
const glb=Buffer.concat([header(0x46546C67,2,total+28+json.length,json.length,0x4e4f534a),json,header(total,0x004e4942),...chunks])
fs.writeFileSync(path.resolve(__dirname,'cast/loaf.glb'),glb)
console.log('3DBread003',size,points.size,'vertices',f.length/3,'triangles',glb.length,'bytes')

