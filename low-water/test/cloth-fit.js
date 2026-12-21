// Inspect a narrow row through the rendered skirt at each stocking
// vertex. Intersect the actual cloth triangles along the front/back
// axis. Ignore the open area below the hem. Output is in millimetres.
window.checkHems=(steps=32,sideStep=false)=>{
 const start=time,report={}
 if(!window.skinSample)window.scanSurfaces('.')
 const seen=new Set()
 for(const f of testFigures){
    const {name,opts,feet,step}=f
    if(!feet||!lowerHem[name]||seen.has(name)||opts.gear?.wash)continue
    seen.add(name)
    let o
    f.body.traverse(x=>{if(x.isMesh)o=x})
    const row=report[name]={poses:0,checks:0,front:0,back:0,misses:0}
    let k=0,speed=0
    function inspect(g,source,index,d,scale){
       const sock=g.attributes.underHem.array
       const bins=Array.from({length:40},()=>[])
       const at=y=>Math.floor(100*y)+5
       for(let t=0;t<index.length;t+=3){
          const i=index[t],j=index[t+1],q=index[t+2]
          if(sock[i]||sock[j]||sock[q])continue
          const y0=d[i*4+1],y1=d[j*4+1],y2=d[q*4+1]
          const last=Math.min(39,at(Math.max(y0,y1,y2)))
          for(let h=Math.max(0,at(Math.min(y0,y1,y2)));h<=last;h++)bins[h].push(t)
       }
       row.poses++
       for(let i=0;i<sock.length;i++){
          if(!sock[i])continue
          const x=d[4*i],y=d[4*i+1],z=d[4*i+2]
          let near=Infinity,far=-Infinity
          for(let t of bins[at(y)]||[]){
             const a=4*index[t],b=4*index[t+1],c=4*index[t+2]
             const u0=d[a+1],v0=d[a+2]
             const by=d[b+1]-u0,bz=d[b+2]-v0,cy=d[c+1]-u0,cz=d[c+2]-v0
             const det=by*cz-cy*bz
             if(abs(det)<1e-11)continue
             const q=((y-u0)*cz-(z-v0)*cy)/det
             if(q<0||q>1)continue
             const r=((z-v0)*by-(y-u0)*bz)/det
             if(r<0||q+r>1)continue
             const a0=d[a]*(1-q-r)+d[b]*q+d[c]*r
             // A ray near an uneven hem can leave through the open
             // bottom. Count only the original outer fabric panel.
             const x0=source[index[t]*3]*(1-q-r)+source[index[t+1]*3]*q+source[index[t+2]*3]*r
             const [front,back]=skirtCuts[name]||[.103,.103]
             if(x0<-.84*back)near=Math.min(near,a0)
             if(x0>.84*front)far=Math.max(far,a0)
          }
          function push(gap,key){
             row.checks++
             if(gap>9)row.misses++
             if(gap<=row[key])return
             row[key]=Math.ceil(gap)
             row[key+'At']=[speed,k,+source[i*3+1].toFixed(3),x,y,z,near,far].map(a=>+a.toFixed(3))
          }
          if(isFinite(far))push((x-far)*scale,'front')
          if(isFinite(near))push((near-x)*scale,'back')
       }
    }
    for(speed of (sideStep?[-1,1,2,3]:[1.28,1.906,2.415,3.367])){
       for(k=-9;k<steps;k++){
          time+=1/32
          if(sideStep)step.direct(.03*sin(speed*HALF),.03*cos(speed*HALF),0,.04)
          else step.metres(speed)
          step(tau*k/steps,1,0,false)
          if(k>=0)window.skinSample(o,name,k,inspect)
       }
    }
 }
 time=start
 return {report,strain:window.gpuPoseReadings()}
}
