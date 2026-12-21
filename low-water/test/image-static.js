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
