// Optional GPU measurements, available only in the simulator.
// Draw one point per vertex with the *same* onBeforeCompile pose as
// the game. Record the position in a floating-point render target.
// A hand can stay on its mark while still pulling at a triangle joined
// to an apron or knee. Bone measurements alone cannot see that.
{
 const SIZE=256
 let buffer
 const samples=new WeakMap(),parts=new WeakMap(),probes=new Map()
 const s=new T.Scene(),viewer=new T.PerspectiveCamera(),out=new Float32Array(SIZE*SIZE*4)
 const rows={},lookup=new WeakMap(),p=new V(),q=new V(),d=new V()
 const ticks=new Set(),people=new Set()
 let filter,frame=0,measures=0
 function geometry(o){
    let base=lookup.get(o)
    if(!base){
       // Tailored cuffs, the washerwoman's hands and the resting
       // dress can replace a model *after* its distance variants were
       // cached. Match the renderer, which keeps the fitted geometry.
       base=o.userData.fitted?o.geometry:dressedModels.find(v=>v.o===o)?.variants[0]||o.geometry
       lookup.set(o,base)
    }
    if(!base?.index)return
    if(!parts.has(base)){
       const original=base.attributes.position,n=original.count
       if(n>SIZE*SIZE)throw Error('Increase the vertex readback texture')
       const source=new Float32Array(n*3),indices=base.index.array
       for(let k=0;k<n;k++)p.fromBufferAttribute(original,k).toArray(source,k*3)
       const lens=new Float32Array(indices.length)
       const points=new T.BufferGeometry()
       // The hand shader can open its fingers before fitting the wrist.
       // A copy of only the static attributes reads a closed fist throughout.
       points.morphAttributes=base.morphAttributes
       points.morphTargetsRelative=base.morphTargetsRelative
       for(let j in base.attributes)points.setAttribute(j,base.attributes[j])
       for(let k=0;k<indices.length;k++){
          const i=indices[k],j=indices[k%3===2?k-2:k+1]
          lens[k]=p.fromArray(source,i*3).distanceTo(q.fromArray(source,j*3))
       }
       parts.set(base,{source,points,indices,lens,height:Math.ceil(n/SIZE)})
    }
    return parts.get(base)
 }
 function instrument(o,g){
    let thing=probes.get(o)
    if(thing)return thing
    const m=o.material.clone()
    m.customProgramCacheKey=()=>o.material.customProgramCacheKey()+'-readback'
    m.onBeforeCompile=(shader,r)=>{
       o.material.onBeforeCompile(shader,r)
       shader.vertexShader='varying vec3 testPoint;\n'+shader.vertexShader.replace(/}\s*$/, `
          testPoint=transformed;
          gl_PointSize=1.;
          gl_Position=vec4((vec2(float(gl_VertexID%256),float(gl_VertexID/256))+.5)/128.-1.,0.,1.);
       }`)
       shader.fragmentShader='varying vec3 testPoint; void main(){ gl_FragColor=vec4(testPoint,1.); }'
    }
    m.depthTest=m.depthWrite=m.transparent=false
    m.blending=T.NoBlending
    const o2=new T.Points(g.points,m)
    o2.frustumCulled=o2.matrixAutoUpdate=false
    probes.set(o,o2)
    return o2
 }
 function sample(o,key,town,read){
    const g=geometry(o)
    if(!g)return
    o.updateWorldMatrix(true,false)
    const h=o.getWorldScale(p).y,thing=instrument(o,g)
    if(o.morphTargetInfluences)thing.morphTargetInfluences=o.morphTargetInfluences
    thing.matrix.copy(o.matrixWorld)
    thing.matrixWorldNeedsUpdate=true
    s.add(thing)
    const before=R.getRenderTarget(),clear=R.autoClear
    R.autoClear=true
    R.setRenderTarget(buffer)
    R.render(s,viewer)
    R.readRenderTargetPixels(buffer,0,0,SIZE,g.height,out)
    R.setRenderTarget(before)
    R.autoClear=clear
    s.remove(thing)
    const {source,indices,lens}=g
    const scale=h*1000
    if(read)read(g.points,source,indices,out,scale)
    let peak=0,at=-1,count=0,worst=0,measured=0
    const row=rows[key]??={reads:0,peak:0}
    row.reads++;measures++
    for(let k=0;k<indices.length;k++){
       const i=indices[k],j=indices[k%3===2?k-2:k+1]
       if(out[i*4+3]!==1)throw Error('Vertex readback failed '+[key,k,i,out[i*4+3]])
       p.fromArray(out,i*4);q.fromArray(out,j*4)
       const len=p.distanceTo(q),delta=(len-lens[k])*scale
       if(!Number.isFinite(delta))throw Error('Non-finite vertex on '+key)
       if(delta>45&&len>1.8*lens[k])count++
       if(delta>peak){peak=delta;at=k;worst=len;measured=lens[k]}
    }
    if(peak>row.peak){
       const i=indices[at],j=indices[at%3===2?at-2:at+1]
       const vec=(v,k,n)=>p.fromArray(v,k*n).toArray().map(u=>Math.round(u*1000))
       Object.assign(row,{peak:+peak.toFixed(2),time:+time.toFixed(3),town,voiceId,mode:activity?.kind||room,ids:[i,j],count,
          was:+(measured*scale).toFixed(2),now:+(worst*scale).toFixed(2),
          initial:[vec(source,i,3),vec(source,j,3)],actual:[vec(out,i,4),vec(out,j,4)]})
    }
 }
 function seen(key,a,meters){
    if(!filter.test(key))return false
    if(!probes.seen)probes.seen=new Map()
    const stack=probes.seen.get(key)||[]
    if(stack.length>=32)return false
    outer:for(const b of stack){
       for(let k=0;k<a.length;k++)if(abs(a[k]-b[k])>meters)continue outer
       return false
    }
    stack.push(a)
    probes.seen.set(key,stack)
    return true
 }
 window.scanSurfaces=source=>{
    if(!R.extensions.has('EXT_color_buffer_float'))throw Error('No floating point target')
    filter=new RegExp(source)
    buffer=new T.WebGLRenderTarget(SIZE,SIZE,{type:T.FloatType,format:T.RGBAFormat,magFilter:T.NearestFilter,minFilter:T.NearestFilter,depthBuffer:false})
    window.skinSample=sample
    window.gpuPoseReadings=()=>({rows,measures})
    window.skinFigure=(f,town)=>{
       const key=f.rigKey
       const state=[f.stride.value.x,f.stride.value.y,f.gesture.value.x*2,f.stride.value.w*6,
          f.passing.value.x,f.passing.value.y,(f.opts.gear?.fold?.value||0)*2]
       for(let i=0;i<2;i++){
          const arm=f.opts.gear?.hands[i]||(i?f.opts.sleeve?.other:f.opts.sleeve)
          if(!arm?.original)continue
          const w=f.opts.gear?f.opts.gear.power.value.getComponent(i):1
          state.push(w,w*arm.dest.x*6,w*arm.dest.y*6,w*arm.dest.z*6)
       }
       if(seen(key,state,.569))f.body.traverse(o=>{if(o.isMesh)sample(o,key,town)})
    }
    window.skinArm=(f,i,town)=>{
       const key=i+' arm '+f.model
       const data=f.hand.userData
       const state=[data.curl?.value||data.tuck?.value||data.fine?.value||0,f.angle,f.drape||0,f.span||0]
       if(!seen(key,state,.316))return
       f.mount.children[0].traverse(o=>{if(o.isMesh)sample(o,key,town)})
       f.cuff.traverse(o=>{if(o.isMesh)sample(o,key+' shirt',town)})
    }
    window.readRowers=(crew,town)=>{
       for(let [i,c]of crew.entries()){
          const key='oars '+i+' '+town,arm=c.pace.crew.arms
          const state=arm.flatMap(a=>a.palm.toArray())
          if(!seen(key,state,.048))continue
          const body=c.g||c.group
          body.children.find(v=>v.userData?.onFit).traverse(o=>{if(o.isMesh)sample(o,key,town)})
       }
    }
 }
}

