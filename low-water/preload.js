// Start compiling the different shaders while the player is still looking
// over the river. Compiling one example of each material saves several
// long frames on first meeting the mare, the animals and the quay crowds.
function samplesOf(scene){
 const samples=new T.Group()
 const materials=new Set(),samplesSeen=new Set()
 scene.traverse(o=>{
   if(!o.isMesh&&!o.isSprite&&!o.isLine&&!o.isPoints)return
   const m=o.material
   if(!m||materials.has(m))return
   materials.add(m)
   if(!Array.isArray(m)){
     const key=[m.type,m.customProgramCacheKey(),m.side,!!m.vertexColors,!!m.flatShading,m.alphaTest>0,!!m.transparent,m.fog,
         !!m.map,!!m.normalMap,!!m.roughnessMap,!!m.aoMap,!!m.metalnessMap,!!m.displacementMap,!!m.alphaMap,!!m.bumpMap,!!m.emissiveMap,
         !!o.isInstancedMesh,!!o.instanceColor,!!o.geometry?.attributes?.tangent].join('/')
     if(samplesSeen.has(key))return
     samplesSeen.add(key)
   }
   // Share a reference during traversal, without changing parentage.
   samples.children.push(o)
 })
 return samples
}
let priming=null
function preloadGraphics(){
 if(priming)return priming
 const target=R.getRenderTarget(),begin=performance.now()
 try {
    R.setRenderTarget(quality<2?null:frame)
    // The mare appears as soon as the player turns into the market road.
    // Send the large coat map while the first exterior is already in view.
    figures.mare?.mesh.traverse(o=>{if(o.material?.map?.image)R.initTexture(o.material.map)})
    const world=samplesOf(S)
    const programs=R.compileAsync(world,C,S)
    R.setRenderTarget(cutouts)
    const casters=samplesOf(peopleShadows)
    const depth=R.compileAsync(casters,walkersLight,peopleShadows)
    const info={world:world.children.length,depth:casters.children.length,submitted:Math.round(performance.now()-begin)}
    priming=Promise.all([programs,depth]).then(()=>({...info,ready:Math.round(performance.now()-begin)}))
    return priming
 }finally{R.setRenderTarget(target)}
}
// Start the one extra interior atlas while the town is opening. Waiting
// until the first visit would make the stair hall dark on the first frame.
for(let id of Object.keys(TEXTURES))if(id.startsWith("stone-"))texture(id)
function prepareTown(){
 const warm=()=>preloadGraphics().catch(e=>console.warn('Preparing scene',e))
 if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:380})
 else setTimeout(warm,43)
}
if(SIMULATION)window.preloadGraphics=async()=>{
 const info=await preloadGraphics()
 const at=performance.now()
 behindGreenDoor(true)
 return {...info,shopfront:Math.round(performance.now()-at)}
}


// The opening view contains almost no people. When the browser is idle
// during decoding, send the maps used on the first street in small batches.
// Filter by cast and total pixels. Never queue a complete copy of every prop.
const firstMaterials=(()=>{
 const work=[],seen=new Set()
 let queued=false,area=0
 const ceiling=46*1024*1024
 function pump(){
    if(!work.length||queued||started||quality<2)return
    queued=true
    const upload=()=>{
       queued=false
       if(started||quality<2){work.length=0;return}
       const t=performance.now()
       do{R.initTexture(work.shift())}while(work.length&&performance.now()-t<4)
       pump()
    }
    if(window.requestIdleCallback)requestIdleCallback(upload,{timeout:124})
    else setTimeout(upload,8)
 }
 function prepare(image){
    const src=image?.image
    if(!src||!src.width||!src.height||seen.has(image.source))return
    const size=src.width*src.height
    if(!size||area+size>ceiling)return
    area+=size
    seen.add(image.source)
    work.push(image)
    pump()
 }
 const common=new Set(['grip','palm','sailor','watch','hand','walker','will','carpenter','mare','cooper','smith','judith','maggie','farmer','laundry','market','shepherd','cask','reed','bench','hen','dog','turner','chandler','pieter'])
 return (name,object)=>{
   if(SIMULATION||started||quality<2||!common.has(name))return
   object.traverse(o=>{if(o.isMesh)prepare(o.material?.map)})
 }
})()

