
// Shadow atlas for the lanterns. There is one row for each of the five
// pooled lights. A row is six 90 degree projections. Only bake a moving
// flame when it's near the player and its position has changed.
// Store the position of the projection with the row. A changing light
// priority can never make a guard borrow the projection of a lamp-post.
const flamePixels=256,flameCount=5
const fireDepth=new T.DepthTexture(6*flamePixels,flameCount*flamePixels,T.UnsignedIntType)
fireDepth.compareFunction=T.LessEqualCompare
fireDepth.minFilter=fireDepth.magFilter=T.LinearFilter
const fireAtlas=new T.WebGLRenderTarget(6*flamePixels,flameCount*flamePixels,{depthTexture:fireDepth})
// The shadow sampler is linked during daylight as well. Allocate its
// depth buffer before the first colour pass, while every lamp is out.
R.initRenderTarget(fireAtlas)
const fireEye=new T.PerspectiveCamera(90,1,.163,9.36)
const fireShell=new T.Scene()
const fireSilhouette=new T.MeshDepthMaterial({colorWrite:false,side:T.DoubleSide})
const fireLook=new V()
const fireDirections=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]
const fireHolders=Array.from({length:flameCount},(_,i)=>({i,p:new V(),stamp:-10,light:null}))
const fireIndices=fireHolders.map(()=>{
 const v=new T.Vector4(0,0,0,-1)
 v.clone=()=>v
 return v
})
fireDepth.clone=()=>fireDepth
for(const shader of ['lambert','phong','standard','physical','toon']){
 Object.assign(T.ShaderLib[shader].uniforms,{fireDepth:{value:fireDepth},fireIndices:{value:fireIndices}})
}
T.ShaderChunk.lights_pars_begin+=`
#if NUM_DIR_LIGHT_SHADOWS > 0 && NUM_POINT_LIGHTS >= 5
 uniform highp sampler2DShadow fireDepth;
 uniform vec4 fireIndices[5];
 float wickShadow(vec3 at,vec3 position,vec3 face,vec4 light){
    if(light.w<0.)return 1.;
    vec3 r=at-position;
    float ds=dot(r,r);
    if(ds>79.||ds<.034)return 1.;
    // Cube-face projection in world coordinates, inverse of fireEye.
    vec3 q=((vec4(at+.016*face,1.)-viewMatrix[3])*viewMatrix).xyz-light.xyz;
    vec3 m=abs(q);
    float z=max(max(m.x,m.y),m.z);
    if(z<.174)return 1.;
    float side=0.;
    vec2 coord;
    if(z==m.x){
       side=step(q.x,0.);
       coord=vec2(sign(q.x)*q.z,q.y);
    }else if(z==m.y){
       side=2.+step(q.y,0.);
       coord=vec2(-q.x,-sign(q.y)*q.z);
    }else{
       side=4.+step(q.z,0.);
       coord=vec2(-sign(q.z)*q.x,q.y);
    }
    vec2 texel=1./(vec2(6.,5.)*256.);
    vec2 uv=vec2(side,light.w)+clamp(.5+.5*coord/z,vec2(.006),vec2(.994));
    // Matrix projection depth, with a small normal and receiver bias.
    float depth=(9.36/(9.36-.163))*(1.-.163/(z-.018-.0021*z));
    vec3 c=vec3(uv/vec2(6.,5.),depth);
    vec2 a=texel*vec2(.29,.796);
    float seen=texture(fireDepth,c+vec3(a,0.));
    seen+=texture(fireDepth,c-vec3(a,0.));
    a=texel*vec2(-.796,.29);
    seen+=texture(fireDepth,c+vec3(a,0.));
    seen+=texture(fireDepth,c-vec3(a,0.));
    return mix(.196+.201*seen,1.,smoothstep(48.,79.,ds));
 }
#endif
`
{
 const hook='getPointLightInfo( pointLight, geometryPosition, directLight );'
 if(!T.ShaderChunk.lights_fragment_begin.includes(hook))throw Error('Point light shader has changed')
 T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(hook,`
   ${hook}
   #if NUM_DIR_LIGHT_SHADOWS > 0 && NUM_POINT_LIGHTS >= 5 && (UNROLLED_LOOP_INDEX < 5)
     if(directLight.visible){
        if(receiveShadow)
          directLight.color*=wickShadow(geometryPosition,pointLight.position,geometryNormal,fireIndices[UNROLLED_LOOP_INDEX]);
        // A flame is inside a hand-sized diffuser. Reduce scorching at
        // the cuff and let a little warmth wrap the knuckles and sleeve.
        vec3 toLamp=pointLight.position-geometryPosition;
        float reach=dot(toLamp,toLamp);
        directLight.color*=mix(.175,1.,smoothstep(.024,.517,reach));
        float spill=.018+.031*(1.-smoothstep(.08,.89,reach));
        reflectedLight.indirectDiffuse+=spill*directLight.color*diffuseColor.rgb;
     }
   #endif
 `)
}
// The large instanced batches are for daylight and cover whole streets.
// For the much shorter falloff of a candle, keep only nearby solids.
const wickYards=new Map(),wickBatches=new Map(),wickProps=[]
let wickPrepared=false
function prepareWicks(){
 const m=new T.Matrix4()
 const occlude=[clapboard,brick,masonry,shingle,lime,cube,pole,bole,bough,shutters,lathe,sawpit,paneBox,flourSack,baleSkin,quayPlank,driftPile]
 for(let {X:u,Y:y,Z:v,sx,sy,sz} of wallProfiles){
    if(u< -61||u>72||v< -125||v>99)continue
    const r=.5*hypot(sx,sy,sz),m=new T.Matrix4().makeScale(sx,sy,sz).setPosition(u,y,v)
    spatialRegister(wickYards,u,v,10+r,10+r,{u,v,r,m,shape:cube})
 }
 for(let {o,shape,u,v,facade} of sceneryTiles){
    if(facade)continue
    if(o.isInstancedMesh){
       if(!occlude.includes(shape))continue
       for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,m)
          const e=m.elements
          // There are no lanterns in the back fields.
          if(e[12]<-61||e[12]>72||e[14]<-125||e[14]>99)continue
          const w=hypot(e[0],e[1],e[2]),h=hypot(e[4],e[5],e[6]),d=hypot(e[8],e[9],e[10])
          if(w*d*h<.006||e[13]>14)continue
          let r=.5*hypot(w,h,d)
          const item={u:e[12],v:e[14],r,m:m.clone(),shape}
          spatialRegister(wickYards,e[12],e[14],10+r,10+r,item)
       }
    }else if(u> -59&&u<66&&v<95&&v> -125){
       o.traverse(mesh=>{
          if(!mesh.castShadow||!mesh.isMesh||mesh.material.transparent||mesh.isInstancedMesh)return
          const part=new T.Mesh(mesh.geometry,fireSilhouette)
          part.matrixAutoUpdate=false
          fireShell.add(part)
          wickProps.push({u,v,mesh,part})
       })
    }
 }
 wickPrepared=true
}
function readyShell(p){
 if(!wickPrepared)prepareWicks()
 for(let b of wickBatches.values())b.count=0
 for(let f of nearLot(wickYards,p.x,p.z)){
    if((f.u-p.x)**2+(f.v-p.z)**2>(f.r+9.2)**2)continue
    let b=wickBatches.get(f.shape)
    if(!b){
       b=new T.InstancedMesh(f.shape,fireSilhouette,1536)
       b.matrixAutoUpdate=false
       b.instanceMatrix.setUsage(T.DynamicDrawUsage)
       b.frustumCulled=false;b.count=0
       fireShell.add(b);wickBatches.set(f.shape,b)
    }
    if(b.count<1536)b.setMatrixAt(b.count++,f.m)
 }
 for(let b of wickBatches.values()){
    b.visible=!!b.count
    if(b.visible){b.instanceMatrix.clearUpdateRanges();b.instanceMatrix.addUpdateRange(0,b.count*16);b.instanceMatrix.needsUpdate=true}
 }
 for(let {mesh,part,u,v}of wickProps){
    part.visible=false
    if((u-p.x)**2+(v-p.z)**2>238)continue
    let o=mesh
    while(o&&o!==S&&o.visible)o=o.parent
    if(o!==S)continue
    part.visible=true
    mesh.updateWorldMatrix(true,false)
    part.matrix.copy(mesh.matrixWorld);part.matrixWorldNeedsUpdate=true
 }
}
function fireFaces(row){
 const p=row.p
 readyShell(p)
 fireEye.position.copy(p)
 const dest=R.getRenderTarget(),auto=R.autoClear
 R.autoClear=false
 fireAtlas.scissorTest=true
 fireAtlas.scissor.set(0,row.i*flamePixels,flamePixels*6,flamePixels)
 R.setRenderTarget(fireAtlas)
 R.clear(false,true,false)
 for(let i=0;i<6;i++){
    fireEye.up.set(0,i===2||i===3?0:1,i===2?-1:i===3?1:0)
    fireLook.set(...fireDirections[i]).add(p)
    fireEye.lookAt(fireLook)
    fireAtlas.viewport.set(i*flamePixels,row.i*flamePixels,flamePixels,flamePixels)
    R.setRenderTarget(fireAtlas)
    R.render(fireShell,fireEye)
    R.render(peopleShadows,fireEye)
 }
 R.autoClear=auto
 R.setRenderTarget(dest)
}
function castLanterns(){
 for(let v of fireIndices)v.w=-1
 if(phase>1||night<.525||quality<2||!lampPool[0].intensity||atSea.value)return
 const now=started?time:coverTime
 const still=SIMULATION&&!window.benchmarking
 const active=[]
 for(let [j,lamp]of lampPool.entries()){
    const distance=lamp.position.distanceToSquared(C.position)
    if(!lamp.intensity||distance>484)continue
    let row=fireHolders.find(r=>r.light===lamp.userData.from)
    if(!row){
       row=fireHolders.find(r=>!r.light||!lampPool.some(l=>l.intensity&&l.userData.from===r.light))
       if(!row)continue
       row.light=lamp.userData.from
       row.stamp=-999
    }
    const d=lamp.position.distanceToSquared(row.p)
    const since=now>=row.stamp?now-row.stamp:2000
    const age=d>.013?.032:distance<54?.124:.243
    active.push({lamp,row,j,distance,since,d,age,score:since/age*30/Math.max(16,distance)+d*4})
 }
 active.sort((a,b)=>b.score-a.score)
 let passes=0
 for(let {lamp,row,j,distance,since,age,d} of active){
    if((still||passes<1||since>22&&passes<2)&&
       (still||since>age||d>.037)){
       row.p.copy(lamp.position)
       fireFaces(row)
       row.stamp=now;passes++
    }
    if(row.stamp===now||since<3.9&&d<.218)
       fireIndices[j].set(row.p.x,row.p.y,row.p.z,row.i)
 }
}
