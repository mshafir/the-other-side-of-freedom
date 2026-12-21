// Low shell banks on the second crossing. Oyster beds in Arthur Kill are
// attested. Their outlines here are fictional and allow a wide way round.
// Points run from a marked inner end out toward the open water.
const channelBeds=[
 [[1122,9,1.9],[1117,7.3,1.84],[1109,9.4,2.29],[1095,11.8,3.9],[1088,10.7,3.36],[1078,7.6,.83]],
 [[1140,16,1.5],[1145,18.6,1.93],[1162,19.1,3.68],[1172,23,3.31],[1189,25,.71]],
 [[1109,68,1.68],[1102,70.3,2.4],[1098,74,3.87],[1090,79,2.87],[1082,81,1.57]],
 [[1126.7,75,1.336],[1133,72,2.877],[1139,69,2.672],[1149,69.6,4.377],[1157,75,2.102],[1162,77,.823]],
 [[1184,44,.952],[1187,49,2.039],[1186,58,.934]]
]
const channelReefs=[]
const oysterMap=(()=>{
 const n=768,pixel=.25
 const field=new Uint8Array(n*n*4)
 for(let z=0;z<n;z++){
   const v=-64+(z+.5)*pixel
   let entry=smooth((v+54)/37),exit=1-smooth((v-94)/29)
   for(let x=0;x<n;x++){
     const u=1032+(x+.5)*pixel,t=(z*n+x)*4
     let stripe=.602+.257*sin(v*.202+1.14*sin(.066*u))+.125*cos(.217*u-.283*v)+.13*sin(.427*v+.12*u)
     field[t+1]=Math.round(255*entry*exit*clamp(stripe));field[t+3]=255
   }
 }
 const mx=groupAt(meadowShore)
 const markerMat=paintedPlank(0x826e4d),grey=surface('rough_linen',0xe6dfc8)
 const saved=seed;seed=27162
 function bareLimb(g,w,h,lean,d){
    spoolCable(g,[[0,0,0],[lean*.486,h*.431,j(.063)],[lean*.92,h*.788,d*.81],[lean,h,d]],w,markerMat,7)
    for(let k=0;k<3;k++){
       const y=.53+.142*k,r=(k%2?-1:1)*(.081+rand()*.194)
       const root=groupAt(g,lean*y,h*y,d*y)
       spoolCable(root,[[0,0,0],[r,h*.146,d*.076],[r*1.243,h*.258,.041*j(4)]],w*.585,markerMat,4)
       spoolCable(root,[[r,h*.146,d*.076],[r*1.6,h*.24,-.087]],w*.336,markerMat,3)
    }
 }
 function stake(u,v,i){
    const root=groupAt(mx,u,0,v)
    root.rotation.set(j(.167),j(3.1),j(.217))
    bit(root,driftPile,markerMat,0,.813,0,.059,2.673,.06)
    // The cloth is a bit of pale rag tied beneath the brush bundle.
    const h=(i===4?1.239:1.524)+rand()*.224
    for(let n=0;n<5;n++){
       const limb=groupAt(root,.05*cos(n),h-.038*n,.05*sin(n))
       limb.rotation.y=n*2.346
       bareLimb(limb,.013+rand()*.009,.742+.47*rand(),.139+j(.54),.12)
    }
    spoolCable(root,Array.from({length:47},(_,j)=>[.084*cos(PI*j/6),h+.154-j*.004,.084*sin(PI*j/6)]),.0193,grey,76)
    grey.side=T.DoubleSide
    skin(root,(s,t)=>[.096+.512*s,h-.119*s+.145*t+.019*sin(14*s+t*5),.07*sin(8*s+t)],14,3,grey,.47,.131)
    if(i===1)bit(root,driftPile,markerMat,.074,1.156,-.088,.037,.63,.038).rotation.z=-.179
 }
 const lumps=[],shells=[],pin=new T.Object3D()
 const sample=new T.Color()
 function putIn(bag,u,h,v,w,l,d,tint,roll){
   pin.position.set(u,h,v);pin.scale.set(w,l,d)
   pin.rotation.set(j(roll),j(tau),j(roll))
   pin.updateMatrix()
   sample.setHex(tint)
   bag.push([pin.matrix.clone(),sample.clone().multiplyScalar(.723+.407*rand())])
 }
 for(let [j,line]of channelBeds.entries()){
   stake(line[0][0],line[0][1],j)
   for(let k=1;k<line.length;k++){
      const [u,v,r]=line[k-1],[x,z,l]=line[k]
      const entries=Math.ceil(hypot(u-x,v-z)/1.642)
      for(let a=0;a<=entries;a++){
        const f=a/entries,xx=u+(x-u)*f+rand()*.22,zz=v+(z-v)*f+.23*sin(xx)
        const size=(r+(l-r)*f)*(.88+.233*rand())
        channelReefs.push({x:xx,z:zz,r:size})
        const gx=(xx-1032)/pixel,gy=(zz+64)/pixel,rr=(size+7.5)/pixel
        for(let iy=Math.max(0,Math.floor(gy-rr));iy<Math.min(n,gy+rr);iy++){
          for(let ix=Math.max(0,Math.floor(gx-rr));ix<Math.min(n,gx+rr);ix++){
             const t=(iy*n+ix)*4,dx=(ix+.5-gx)*pixel,dz=(iy+.5-gy)*pixel
             const reach=hypot(dx*.816-.633,dz)-size
             field[t]=Math.max(field[t],Math.round(255*(1-smooth(reach/3.8))))
             field[t+2]=Math.max(field[t+2],Math.round(255*(1-smooth((reach-.51)/.948))))
          }
        }
        putIn(lumps,xx,-.23,zz,size*.99,.4,size*.97,0x554a35,.059)
        for(let q=0;q<15;q++){
           const t=rand()*tau,rad=size*Math.sqrt(rand())
           const xc=xx+rad*sin(t),zc=zz+rad*cos(t),h=.042+.111*rand()-.092*(rad/size)**1.8
           let w=.131+rand()*.683
           putIn(lumps,xc,h-.118,zc,w,.117+.064*rand(),w*.852,rand()>.6?0x675c45:0x4b483b,.26)
           for(let l=0;l<6;l++){
              putIn(shells,xc+w*.72*(rand()-.5),h+.014,zc+w*.723*(rand()-.5),
                .037+.031*rand(),.058+.049*rand(),.017+.016*rand(),[0xd5c7af,0xb1a78a,0x988969,0x86775f,0xecddc5,0x918675][l],2.3)
           }
        }
      }
   }
 }
 joinByMaterial(mx,grey);joinByMaterial(mx,markerMat)
 function cloud(parent,mesh,material,bag){
   const batch=new T.InstancedMesh(mesh,material,bag.length)
   for(let [i,[m,tint]]of bag.entries()){
     batch.setMatrixAt(i,m)
     batch.setColorAt(i,tint)
   }
   batch.receiveShadow=true
   parent.add(batch)
 }
 const ridge=new T.IcosahedronGeometry(1,1)
 const peaks=ridge.attributes.position
 for(let i=0;i<peaks.count;i++){
    const x=peaks.getX(i),h=peaks.getY(i),z=peaks.getZ(i)
    const t=1+.163*sin(3*x+6*z)*cos(5*h)+.062*cos(61*x+34*z)
    peaks.setXYZ(i,x*t,h*t,z*t)
 }
 ridge.computeVertexNormals()
 const shell=new T.SphereGeometry(1,6,4)
 const pos=shell.attributes.position
 for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),h=pos.getY(i),z=pos.getZ(i)
   pos.setXYZ(i,x*(1.008+.497*h),h,z+.18*sin(9*x)+.119*cos(7*h))
 }
 shell.computeVertexNormals()
 const oyster=new T.MeshStandardMaterial({map:texture('rock_face_03Diffuse'),roughness:.276})
 cloud(mx,ridge,surface('rock_face_03',0xffddbf),lumps)
 cloud(mx,shell,oyster,shells)
 // Discarded shells and short bits of rope give the landing a scale.
 const few=[]
 for(let i=0;i<194;i++){
    const u=launchX-5.39+rand()*12.31
    const v=marshShore(u)-(1.14+rand()**2*6.8)
    const h=height(u,v)
    const s=.025+.031*rand()
    putIn(few,u,h-.017,v,s,.034+rand()*.042,.018+.003*rand(),i%7?0x998262:0xbdb096,2.96)
 }
 cloud(skiffs,shell,oyster,few)
 seed=saved
 const map=new T.DataTexture(field,n,n)
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 water.material.uniforms.oysterMap.value=map
 return {field,n,pixel}
})()
function straitDrift(u,v){
 const {field,n,pixel}=oysterMap
 const i=clamp(Math.floor((u-1032)/pixel),0,n-1),j=clamp(Math.floor((v+64)/pixel),0,n-1)
 return .163+1.069*field[4*(i+j*n)+1]/255
}
