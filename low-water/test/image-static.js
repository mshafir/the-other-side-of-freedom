// Use the game's actual shader on the current GPU. Autocorrelation on the
// short axis of the old sine pattern caught stripes that a whole-row mean
// (or a downsampled screenshot) missed. Avoid scene or browser scaling here.
window.pixelStudy=(w,h)=>{
 const test=flatPass(`
   void main(){
     gl_FragColor=vec4(vec3(noise1(gl_FragCoord.xy)),1.);
   }
 `)
 const target=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
 const pixels=new Uint8Array(w*h*4)
 const save=R.getRenderTarget()
 R.setRenderTarget(target);R.render(test,screenCam)
 R.readRenderTargetPixels(target,0,0,w,h,pixels)
 R.setRenderTarget(save); target.dispose();test.children[0].material.dispose()
 function measure(axis){
    let sample=0, bias=0, spread=0, correlation=0, tiles=0
    const count=axis===1?w:h, span=axis===1?h:w
    for(let i=0;i<span;i++){
       let a=0
       const start=i*(axis===1?w:1)
       for(let u=0;u<count;u++){
          const j=(start+u*axis)*4
          const v=pixels[j]-127.5
          sample++;bias+=v;spread+=v*v
          if(u)correlation+=v*(pixels[j-axis*4]-127.5)
          a+=v
          if(u%64===63){tiles+=a*a;a=0}
       }
    }
    return [bias/sample,Math.sqrt(spread/sample),correlation/spread,
       Math.sqrt(tiles/(span*Math.floor(count/64)))/64]
 }
 return [measure(1),measure(w)]
}
window.testStaticView=(level,view)=>{
 quality=level;resize()
 started=true;paused=false
 window.viewAt(view)
 for(let i=0;i<10;i++)render()
}

// Read the actual portal in two fresh game sessions. A faster first
// approach is a loss if it shows the loading view for even one frame.
function inspectGreenDoor(target,last){
 return async warm=>{
   await preloadGraphics()
   const state=()=>JSON.stringify([journey,threads,seed,phase,room,C.position,C.quaternion])
   const old=state(),before=R.getRenderTarget(),refresh=R.shadowMap.needsUpdate
   if(rooms.lease)throw Error('Use a new browser context for each window test')
   if(warm){
      behindGreenDoor(true)
      if(!rooms.lease||state()!==old||last.x!==-999)throw Error('Preview changed game state or viewpoint')
   }
   const b=places.lease,front=b.v+b.d*.5-.039
   const result=[]
   for(const [x,z] of [[3.1,12.61],[-2,10.2],[.41,4.38],[-1.36,2],[.11,.931],[2.14,3.497],[-3.217,7.871],[-5.23,10.11]]){
      time+=.417
      C.position.set(b.u+x,b.y+1.623,front+z)
      C.lookAt(b.u,b.y+1.36,front)
      C.updateMatrixWorld(true)
      const count=R.info.programs.length,t=performance.now()
      behindGreenDoor()
      const ms=performance.now()-t
      if(last.distanceTo(C.position)>.00001)throw Error('Wrong viewpoint at window')
      if(before!==R.getRenderTarget()||refresh!==R.shadowMap.needsUpdate)throw Error('Renderer state changed')
      const {width:w,height:h}=target
      const Frame=target.texture.type===T.HalfFloatType?Uint16Array:Uint8Array
      const pixels=new Frame(w*h*4)
      R.readRenderTargetPixels(target,0,0,w,h,pixels)
      let lo=Infinity,hi=0
      for(let i=0;i<pixels.length;i+=4){
         lo=Math.min(lo,pixels[i]);hi=Math.max(hi,pixels[i])
      }
      if(hi-lo<8)throw Error('Empty room texture')
      const sum=await crypto.subtle.digest('SHA-256',pixels)
      result.push({ms,programs:R.info.programs.length-count,w,h,pixels:Array.from(new Uint8Array(sum))})
   }
   return result
 }
}

// Look toward the patrol across the cut in the salt hay. Render only the
// twigs that could reach the eye. The near camera stays still for both
// passes. Moving the walker back gives the same hedge at rest in the wind.
window.watchThroughBrush=()=>{
 const u=1108,v=-76.07
 const w=112,h=66
 const test=new T.Scene(),lens=new T.PerspectiveCamera(68,w/h,.045,.43)
 const target=new T.WebGLRenderTarget(w,h),data=new Uint8Array(w*h*4)
 const eye=C.position.clone(),clock=windClock.value,save=R.getRenderTarget()
 const background=R.getClearColor(new T.Color()),alpha=R.getClearAlpha()
 const poses=[],m=new T.Matrix4()
 for(const tile of sceneryTiles){
    if(tile.shape!==shoots||abs(tile.u-u)>tile.span+2||abs(tile.v-v)>tile.span+2)continue
    for(let i=0;i<tile.o.count;i++){
       tile.o.getMatrixAt(i,m)
       if(hypot(m.elements[12]-u,m.elements[14]-v)<2)poses.push(m.clone())
    }
 }
 const bush=new T.InstancedMesh(shoots,staticMats.get(shoots),poses.length)
 poses.forEach((p,i)=>bush.setMatrixAt(i,p))
 test.add(bush,new T.AmbientLight(0xffffff,2))
 lens.rotation.set(-.1,PI,0,'YXZ')
 function cover(outside){
    C.position.copy(lens.position)
    if(outside)C.position.x+=8
    R.render(test,lens)
    R.readRenderTargetPixels(target,0,0,w,h,data)
    let n=0
    for(let j=0;j<data.length;j+=4)if(data[j]+data[j+1]+data[j+2]>8)n++
    return n/(w*h)
 }
 let rest=0,pass=0
 const gusts=99
 try{
    R.setRenderTarget(target);R.setClearColor(0)
    for(let i=0;i<gusts;i++){
       lens.position.set(u,1.436+.006*sin(i*.5),v)
       windClock.value=[4.17,9520.11,9525.06][i]??i*.317
       rest=Math.max(rest,cover(true))
       pass=Math.max(pass,cover(false))
    }
 }finally{
    C.position.copy(eye);windClock.value=clock
    R.setRenderTarget(save);R.setClearColor(background,alpha)
    target.dispose();bush.dispose()
 }
 return {gusts,rest,pass}
}
