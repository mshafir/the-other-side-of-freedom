// Extract the current procedural layout for the offline irradiance bake.
// No game logic, characters, temporary goods or movable doors in this file.
window.pollLightScene=()=>{
 const stuff=[clapboard,brick,masonry,shingle,lime,cube,pole,bole,bough,crown,shutters,lathe,sawpit,paneBox,flourSack,baleSkin,quayPlank,driftPile,spur,wand]
 const lights=limbOcclusion.flat(),jambs=[]
 // The two sloped halves of a sewn awning. Sags, frayed ends and ties
 // move at runtime. Include the big planes for reflection and bounce.
 for(const {u,v,w,y,frame} of stallStock){
    const [kind,front,back,ridge]=frame
    if(!['tilt','lean'].includes(kind))continue
    const col=new T.Color(frame[5])
    for(let side of [-1,1]){
       const drop=ridge-(side>0?front:back),ty=y+.164+ridge-.5*drop
       lights.push(16,col.r,col.g,col.b,w+.514,0,0,0,.083,.083*drop*side,0,-drop*side,1.12,u,ty,v+.562*side)
    }
    lights.push(6,.381,.24,.137,w,0,0,0,.163,0,0,0,1.03,u,y+.896,v+.49)
 }
 for(let [u,v]of yardBarrels)lights.push(12,.218,.164,.113,.437,0,0,0,.982,0,0,0,.437,u,height(u,v)+.509,v)
 for(const {X,Z,rot,L,base,h,depth} of ricks){
    const across=abs(sin(rot))>.5,w=across?depth:L*2,d=across?L*2:depth
    lights.push(6,.143,.086,.054,w,0,0,0,h,0,0,0,d,X,base+h*.5,Z)
 }
 for(let {id,tone,X,Y,Z,sx,sy,sz} of wallProfiles){
    if(X< -355||X>432||Z< -34||Z>280)continue
    lights.push(id,tone.r,tone.g,tone.b,sx,0,0,0,sy,0,0,0,sz,X,Y,Z)
 }
 for(const {o,shape}of sceneryTiles){
   const id=(shape||o.geometry)===clearBox?14:shape===framingBeam||shape===lapBoard||shape===longOak||shape===cedarStake||shape===chestnutRail||shape===splitPale?6:stuff.indexOf(shape||o.geometry)+1
   if(id<1||id>20)continue
   const c=new T.Color(),m=new T.Matrix4()
   for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,m)
     const t=m.elements
     if([1,2,3,4,5,6,11,13,14].includes(id)){
        for(let k=0;k<16;k+=4)jambs.push(t[k],t[k+1],t[k+2])
     }
     if(t[12]<-355||t[12]>432||t[14]<-34||t[14]>280)continue
     let w=Math.hypot(t[0],t[1],t[2]), h=Math.hypot(t[4],t[5],t[6]),d=Math.hypot(t[8],t[9],t[10])
     if(w*d*h<.12&&id!==10||h<.065||Math.max(w,d,h)<.47)continue
     o.getColorAt(i,c)
     if(id===14)c.setRGB(.4,.4,.4)
     lights.push(id,c.r,c.g,c.b)
     for(let k=0;k<16;k+=4)lights.push(t[k],t[k+1],t[k+2])
   }
 }
 function encode(row){
   const data=new Uint8Array(row.buffer)
   let str=''
   for(let i=0;i<data.length;i+=12288)str+=String.fromCharCode(...data.subarray(i,i+12288))
   return btoa(str)
 }
 const base=new Float32Array(1504*576*2)
 for(let j=0;j<576;j++)for(let i=0;i<1504;i++){
   const x=-336+.5*i+.25,z=-24+.5*j+.25,k=(i+j*1504)*2
   base[k]=streetHeight(x,z)
   base[k+1]=Math.min(smooth((roadAt(x,z)[0]+1.45)*.392),grassStrength(x,z))
 }
 const sheets=wallSheets.flatMap(({ox,oz,right,across,nx,nz,len,y,max,ax,ay})=>[ox,oz,right,across,nx,nz,len,y,max,ax,ay,contactScale])
 return [base,lights,glassSites,sheets,jambs].map(a=>encode(new Float32Array(a)))
}

// Compressed geometry layout audit for scanned figure poses.
window.armMesh=(n,readPaint=false)=>{
 let out
 figures[n].mesh.traverse(o=>{
   if(!o.isMesh)return
   const p=o.geometry.attributes.position,arr=new Float32Array(p.count*3)
   for(let i=0;i<p.count;i++){
     arr[3*i]=p.getX(i);arr[3*i+1]=p.getY(i);arr[3*i+2]=p.getZ(i)
   }
   const encode=data=>{
     let s=''
     const bytes=new Uint8Array(data.buffer)
     for(let i=0;i<bytes.length;i+=12288)s+=String.fromCharCode(...bytes.subarray(i,i+12288))
     return btoa(s)
   }
   out=[encode(arr),encode(new Uint32Array(o.geometry.index.array))]
   if(readPaint){
      const img=o.material.map.image
      const canvas=document.createElement('canvas')
      const w=canvas.width=img.width,h=canvas.height=img.height
      const ctx=canvas.getContext('2d')
      ctx.drawImage(img,0,0)
      const bytes=ctx.getImageData(0,0,w,h).data
      const t=o.geometry.attributes.uv,paint=new Uint8Array(p.count*3)
      for(let i=0;i<p.count;i++){
         const k=Math.floor(t.getX(i)*(w-1))+w*Math.floor(t.getY(i)*(h-1))
         for(let c=0;c<3;c++)paint[3*i+c]=bytes[4*k+c]
      }
      out.push(encode(paint))
   }
 })
 return out
}
