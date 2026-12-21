// A repair that can be inspected from either tack. Both meshes share one
// doubly sampled seam. Pull the upper lip away from the foot when it parts.
// Keep the actual boom, gaff, hoops, sail and cloth for the rest of the voyage.
function workingSail(sail,root,patches){
 const {yard,boom,mainsail,hoops,high,length,gaff,sparBase}=sail
 mainsail.visible=false
 const cols=134,lower=5,rows=66,edge=.279,foot=.064,width=length/cols
 const p=new V()
 const cover=mainsail.material
 cover.normalScale.set(.451,.477)
 function panel(m,bottom){
    const part=skin(boom,(u,v)=>[0,v*high,u*length],cols,m,cover)
    const g=part.geometry
    const uv=g.attributes.uv
    const grid=[]
    for(let i=0;i<=m;i++){
       const f=i/m
       const h=bottom?foot+(edge-foot)*f:edge+(high-edge)*(f<.195?f*.776:(f-.195)*1.054+.1515)
       const k=bottom?0:clamp((h-1.06)/(high-1.06))
       const q=h/high
       const taper=smooth((h-.56)/(high-.56))
       const index=(m-i)*(cols+1)
       grid.push({h,k,q,taper,index,lip:bottom?-1:1})
       for(let j=0;j<=cols;j++)uv.setXY(index+j,j/cols,q)
    }
    part.frustumCulled=false
    return {grid,part,g,pos:g.attributes.position}
 }
 const bottom=panel(lower,true),top=panel(rows,false)
 const frays=[]
 const seam=[]
 for(let i=0;i<=cols;i++){
    const z=width*i
    const j=Math.round((z-.643)/1.301),d=z-.643-1.301*j
    const bay=j>=0&&j<3
    const reach=[.423,.368,.518][j]
    const weak=bay?smooth((reach-abs(d-.039*sin(17*z)+j*.025))/.183):0
    const rand=sin(z*421.91+sin(233*z))
    const drift=cos(z*9.402+.411)
    const nick=weak*(.013*rand+.033*drift+.021*sin(z*23.64)+(j===1?.103:-.105)*d)
    const axis=2.84*z/length,wave=z*19.71,corrugated=.469*sin(z*3.817)
    seam.push({weak,z,t:i/cols,nick,j,rand,drift,crack:0,flap:0,
       lobe:sin(axis),slip:sin(wave)*sin(z*2.89/length),shift:cos(wave)*sin(z*2.89/length),
       bend:corrugated,fine:0})
    if(weak>.08){
      for(let k of [-1,1]){
        for(let a=0;a<2;a++)frays.push({i,k,
          dz:.014*cos(i*81.2+.814*a)+.031*a,dx:.021*sin(i*13.417+3.2*k),h:.017+.065*abs(sin(77.24*i+a*.573))})
      }
    }
 }
 const fringeMat=new T.LineBasicMaterial({color:0xe7d0a9})
 const threads=new T.BufferGeometry()
 const ends=new T.BufferAttribute(new Float32Array(frays.length*6),3)
 threads.setAttribute('position',ends)
 const fringe=new T.LineSegments(threads,fringeMat)
 fringe.frustumCulled=false
 boom.add(fringe)
 for(const h of patches){
   const copy=h.patch.clone()
   copy.material=patchSkin(patches.indexOf(h),true)
   h.cloth.add(copy)
   copy.position.x=-.065
   h.reverse=copy
   h.patch.frustumCulled=copy.frustumCulled=false
 }
 const down=new V(0,1,0)
 const gooseneck=groupAt(boom,0,0,.061)
 loopAt(gooseneck,0,-.02,-.061,.092,.019,0x483728)
 for(let z of [.169,.404,4.668,5.332,5.498]){
   const loop=loopAt(boom,0,.033,z,.106,.008,0x80603b)
   loop.rotation.set(.531,0,HALF)
 }
 let work=0,furl=0,moving=0,wind=1,cut=0,hand=0
 let sway=0,exposed=0
 function setGaff(h,raise){
    yard.position.set(0,h+.5*raise,(gaff+.16)*.5)
    p.set(0,raise,gaff+.16)
    yard.scale.y=p.length()
    yard.quaternion.setFromUnitVectors(down,p.normalize())
    for(let i=0;i<7;i++)hoops[i].position.y=boom.position.y+(i*h/6)
 }
 function shape(z,q){
    const u=clamp(z/length)
    const spread=-.431*sin(2.84*u)*sin(q*2.58+.27)
    return (spread+.027*sin(z*19.71+q*3.12+sway)*sin(2.89*u))*(1-moving)
 }
 // Work around one sewn eye at a time. The upper canvas takes the wind
 // before the signal to let go. Tension never teleports the grip.
 function strain(z,y){
    const d=Math.min(abs(z-.643),abs(z-1.944),abs(z-3.245))
    const support=.18+.82*smooth((d+abs(y-.181))/.44)
    const hold=1-.853*smooth(.71*(hand*1.301-z+.677))
    const hollow=sin(clamp(y)*PI)
    const flap=support*hollow*(.196*sin(z*10.136+y*2.996-time*14.63)+.096*sin(z*16.58+y*6.419-time*8.1))
    return hold*((1-wind)*flap+wind*(.125+.01*sin(time*8.1))*hollow*support)+.032*hollow*sin(d*27+y*8.1)
 }
 function bow(z,h){
    const raised=shape(z,h/high)
    const low=work>0?work*strain(z,(h-.092)/.971):0
    return raised+low
 }
 function updatePanel(panel){
    const {pos,grid,g}=panel
    for(const {h,k,q,taper,index,lip} of grid){
       const advance=.597*q*(1-.94*moving)
       const bend=smooth(.93-k)*smooth(k*14)
       const compression=moving*k*(high-1.486)
       const pinch=furl*smooth((h-.03)/1.155)*.923
       const root=h-compression-pinch
       const slope=smooth((h-.552)/.28)
       const rise=smooth((h-foot)/.116)
       const tear=lip*smooth(1-abs(h-edge)/(lip<0?.208:.483))
       const rolled=moving*bend
       const bag=-.431*sin(q*2.58+.27)*(1-moving)
       const pullX=.027*cos(q*3.12+sway)*(1-moving),pullY=.027*sin(q*3.12+sway)*(1-moving)
       const full=work>0&&h<1.064
       const a=(h-.092)/.971
       const furlH=.043*furl*rise
       for(let j=0;j<=cols;j++){
          const {z,t,nick,crack,rand,drift,flap,lobe,slip,shift,fine}=seam[j]
          const pull=tear*crack
          const ripple=flap
          const w=z-taper*t*(length-gaff)
          const pleat=PI*k*14+fine
          let x=bag*lobe+pullX*slip+pullY*shift
          if(full)x+=work*strain(z,a)
          if(rolled)x+=rolled*(.174*sin(pleat)+.019*sin(2.83*pleat))
          x+=pull*(.093+.072*ripple)
          if(furlH)x+=furlH*sin(18*h+z*6.13)
          const y=root+advance*t*slope+nick*(1-slope)*rise
             +pull*(.077+.024*rand+.037*ripple)
             +(rolled?rolled*(.021*cos(pleat)+.019*drift):0)
          pos.setXYZ(index+j,x,y,w+.051*slope+.017*pull*rand)
       }
    }
    pos.needsUpdate=true
    g.computeVertexNormals()
 }
 function cloth(a){
    for(let i=0;i<3;i++){
       const c=patches[i],free=i>=hand
       const first=free&&i===hand
       const tug=first?a.hold:0
       const loose=free?(1-wind)*(1-tug):0
       const t=c.knot
       // Pin to corresponding bay on both sides of the sheet.
       c.eye.position.set(bow(t,edge),edge-furl*.108,t)
       c.tie.visible=!free
       c.loose.visible=free
       c.loose.rotation.set(.046+loose*.293*sin(time*13+i*2.43),0,.278*sin(time*3+i*2))
       c.loose.scale.y=.763+loose*.27
       c.mat.emissive.setRGB(.48,.167,.021).multiplyScalar(first&&a.slack?.74:0)
       const p=c.patch.geometry.attributes.position,uv=c.patch.geometry.attributes.uv
       for(let n=0;n<p.count;n++){
          const x=p.getZ(n),v=uv.getY(n)
          const swing=.012*sin(x*45.+v*4.11)+.005*cos(v*21+x*37)
          const fold=.014*cos(18*v+6*x)
          const billow=.055*loose*(1+sin(13.8*time+27*x))*v*v
          const corner=v*.152*sin(x*1.731+i*.633)
          const h=.423*v+v*corner+fold
          p.setXY(n,.036+swing+billow+bow(t+x,h+.097),h*(1-.68*furl))
       }
       p.needsUpdate=true;c.patch.geometry.computeVertexNormals()
    }
 }

 function reshape(a){
    exposed=0
    sway=.315*sin(time*1.673)
    moving=work+furl
    const y=high-moving*(high-1.486)-.923*furl
    setGaff(y,.598*(1-.94*moving))
    for(const s of seam){
      const rip=s.weak*smooth((cut-.097-.138*s.z)*4.2)
      const tied=s.j<hand?1:s.j===hand?clamp(a.hold/.937):0
      const sheet=1-smooth((work-.161)*2.23)
      s.crack=rip*(1-tied)*(.287+.713*sheet)
      s.flap=s.crack?sin(time*16.831+s.z*13.281)+.32*s.drift:0
      s.fine=s.bend+.084*sin(s.z*15.925+time)
      exposed+=width*s.crack
    }
    updatePanel(top);updatePanel(bottom)
    fringe.visible=exposed>.001
    if(fringe.visible){
       let k=0
       for(const {i,k:side,dz,dx,h} of frays){
          const above=side>0
          p.fromBufferAttribute(above?top.pos:bottom.pos,(above?rows*(cols+1):0)+i)
          ends.setXYZ(k++,p.x,p.y,p.z+dz*.53)
          const f=seam[i].crack
          ends.setXYZ(k++,p.x+dx*f,p.y-h*f*side,p.z+dz*(.53+.43*f))
       }
       ends.needsUpdate=true
    }
    root.visible=work>.31||hand===3
    if(root.visible)cloth(a)
 }
 function pull(a){
    const n=a.step
    const lower=smooth((1-a.haul)/.916)
    work=n===3||n===4?lower:0
    furl=n>6?lower:0
    wind=n===3?smooth(a.pressure):1
    hand=n>=4?3:a.hand
    if(n>=2&&a.tearAt==null){
       if(n>3||n===3&&a.stay<.11&&a.haul<.11)a.tearAt=time-2
       else if(n===3||voiceId==='pRip'||(voiceId==='pDust2'&&until-time<.555)||
          !queue.includes('pRip')&&a.stay>.653){
          a.tearAt=time
          cue('snap',.221,-.134,.715)
          cue('tear',.231,-.292,.858,.137)
          cue('flag',.164,-.196,.795,.451)
       }
    }
    cut=a.tearAt==null?0:time-a.tearAt
    boom.rotation.y=-.427*(1-smooth(work*1.314))-.024*work
    boom.position.y=sparBase-1.011*work
    reshape(a)
 }
 const prize={hold:0,slack:false}
 function upriver(){
    hand=3;wind=1;furl=.482;work=0;cut=2
    boom.position.y=sparBase
    reshape(prize)
 }
 return {pull,upriver,root,patches,top,bottom,fringe,get exposed(){return exposed}}
}

