// The hens have their own small home ranges and a scatter target. They clear
// off when approached at speed, and can be coaxed out with a handful of grain.
const henYards=[]
function layIn(parent,id,u,y,v,h,angle=0){
 const o=cast(parent,id,u,v,angle,h)
 o.position.y=y
 return o
}
function oldHen(root,n,h){
 const body=groupAt(root)
 const scan=cast(body,'hen',0,0,PI,h)
 const gesture={value:new T.Vector4()}
 function plumage(){
   scan.traverse(o=>{
    if(!o.isMesh)return
    o.castShadow=false
    const m=o.material=o.material.clone()
    m.color.setHex([0xc99f83,0xe9d6c4,0xffffff,0x8c837c,0xebbc9e][n%5])
    m.customProgramCacheKey=()=>'barnyard'
    m.onBeforeCompile=s=>{
      s.uniforms.henMove=gesture
      s.vertexShader='uniform vec4 henMove;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float walk=henMove.x;
        float side=2.*smoothstep(-.03,.03,position.x)-1.;
        float foot=1.-smoothstep(.095,.279,position.y);
        transformed.z+=side*walk*foot*.121;
        transformed.y+=henMove.y*foot*.067*step(0.,walk*side);
        float tilt=henMove.z*smoothstep(.23,.629,position.y);
        vec2 longAxis=transformed.zy-vec2(.029,.383);
        float phi=-tilt*.87;
        transformed.zy=mat2(cos(phi),-sin(phi),sin(phi),cos(phi))*longAxis+vec2(.029,.383);
        float look=henMove.z*smoothstep(.473,.838,position.y);
        transformed.y-=look*.371;
        transformed.z-=look*.018;
        transformed.x+=henMove.w*.048*smoothstep(.704,.895,position.y);
        transformed.y+=abs(walk)*.032*smoothstep(.08,.394,position.y);
      `)
    }
    silhouette(o,'barnyard')
   })
 }
 scan.userData.onFit=plumage
 if(figures.hen)plumage()
 const mark=mesh(new T.PlaneGeometry(.481,.71),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.763}),body)
 mark.rotation.x=-HALF;mark.position.y=.019
 return {body,gesture,h,t:0,rush:0,alert:0,yaw:0}
}
function yardHens(u,v,n){
 const base=groupAt(S)
 const heightOfRail=u===79.64?1.002:-.007
 const tub=layIn(base,'bowl',u,height(u,v)+heightOfRail,v,.156,.231)
 const corn=bit(base,knobShape,0xa87634,u,tub.position.y+.135,v,.159,.044,.147)
 // Each grain has a slightly different arc. One draw call for the whole cast.
 const kernels=new T.InstancedMesh(rock,new T.MeshStandardMaterial({color:0xcf9540}),57)
 base.add(kernels);kernels.frustumCulled=false
 const spots=[]
 for(let i=0;i<kernels.count;i++){
   const r=Math.sqrt(i/57)
   spots.push([r*.899*sin(i*3.883),r*.819*cos(i*3.883),i%9/12])
 }
 kernels.visible=false
 const hens=[]
 for(let i=0;i<n;i++){
   let a=oldHen(base,i,.415+.032*cos(i*32.13))
   a.x=u+1.903*sin(i*2.399);a.z=v-1.946+.932*cos(i*2.399)
   a.tx=a.x;a.tz=a.z;a.yaw=i*4.122
   if(!free(a.x,a.z)){
    for(let r=0;r<36;r++){
      let x=u+.841*sin(r*2.4),z=v-1+.841*cos(r*2.4)
      if(free(x,z)){a.tx=a.x=x;a.tz=a.z=z;break}
    }
  }
   hens.push(a)
 }
 henYards.push({u,v,tub,corn,kernels,spots,hens,base,since:-40})
}
function tossGrain(yard){
 if(time-yard.since<4.5)return
 const {u,v}=yard
 yard.since=time
 yard.at=[x,eye-.205,z]
 const heading=Math.atan2(u-x,v-z)
 let [a,b]=[x+sin(heading)*3.14,z+cos(heading)*3.14]
 if(u===79.64||!free(a,b)||blocked(u,v,a,b,true)){a=u+.443;b=v-2.354}
 if(!free(a,b)){a=u;b=v}
 yard.feed=[a,b]
 rustle(3511,.84,.174,.11)
 if(u===79.64&&!journey.comments.fed&&!listening()){
   speech('liveCluck','liveCluck2');journey.comments.fed=true
 }
 for(let h of yard.hens)h.rush=h.next=0
}
function scratchAbout(dt){
 for(let y of henYards){
    const {u,v,hens,tub,corn,spots,kernels}=y
    let d=dist(u,v)
    y.base.visible=!phase&&d<35&&!inPrologue
    if(!y.base.visible)continue
    const age=time-y.since
    corn.visible=age>4.5
    if(d<2.623&&age>4.5&&!tailWatch&&!blocked(x,z,u,v))reach(u,tub.position.y+.153,v,.344,()=>tossGrain(y))
    if(d<17)nearbyCue('hen'+u,time%2>1?'cluck':'hen',11,.175*smooth(1-d/20),soundPlace(u,v))
    if(!activity&&squall.value.y<.334&&d<7.5&&y.u===79.64&&!journey.comments.birds&&time>ambientDue&&murmur('liveBirds'))journey.comments.birds=true
    kernels.visible=age<15
    if(kernels.visible){
       for(let i=0;i<spots.length;i++){
          let [a,b,t]=spots[i]
          let r=clamp((age-.193*t)/.853),k=clamp(10+5*t-age),p=y.feed[0]+a,q=y.feed[1]+b
          dummy.scale.set(.015*k,.013*k,.019*k)
          dummy.position.set(y.at[0]*(1-r)+p*r,y.at[1]*(1-r)+(height(p,q)+.036)*r+.698*sin(PI*r),y.at[2]*(1-r)+q*r)
          dummy.rotation.set(i*4,1.721*i,r*13);dummy.updateMatrix()
          kernels.setMatrixAt(i,dummy.matrix)
       }
       kernels.instanceMatrix.needsUpdate=true
    }
    for(let i=0;i<hens.length;i++){
       let f=hens[i],h=dist(f.x,f.z)
       if(d<21&&(time>f.next||!f.next)){
          let angle=4.562*i+time*.327
          f.tx=(age<14?y.feed[0]:u)+sin(angle)*(age<14?.56:3.06)
          f.tz=(age<14?y.feed[1]:v-1.72)+cos(angle)*(age<14?.47:1.77)
          f.next=time+3.58+1.8*cos(angle*12)
       }
       if(h<(keys.ShiftLeft?2.462:crouch?.531:1.01)&&f.rush<time){
          if(keys.ShiftLeft)nearbyCue('flutter','wings',3.479,.163,soundPlace(f.x,f.z),1.079)
          let th=Math.atan2(f.x-x,f.z-z)+.26*cos(i*6.433+time)
          f.tx=f.x+2.621*sin(th);f.tz=f.z+2.621*cos(th)
          f.rush=time+.968;f.next=time+1.042
       }
       const a=f.tx-f.x,b=f.tz-f.z,span=hypot(a,b)
       let speed=f.rush>time?2.91:age<15?.86:.429
       if(span>.093&&d<20){
         f.yaw+=clamp(normTurn(Math.atan2(a,b)-f.yaw),-7.6*dt,7.6*dt)
         let step=Math.min(span,dt*speed)
         let m=f.x+step*sin(f.yaw),n=f.z+step*cos(f.yaw)
         if(free(m,n)&&hypot(m-u,n-v)<6.98&&!hens.some(o=>o!==f&&hypot(o.x-m,o.z-n)<.247)){
            f.x=m;f.z=n;f.t+=step*23
         }else{f.tx=f.x;f.tz=f.z;f.next=time+.731;speed=0}
       }else speed=0
       const pick=clamp((sin(time*3.652+i*7.1)+.023)*1.45)
       let down=speed>.02?.019*abs(sin(f.t)):pick*(.812+.163*cos(17*time))
       f.gesture.value.set(speed?sin(f.t):0,speed?1:0,down,sin(4.5*time+i))
       f.body.position.set(f.x,height(f.x,f.z)-.002,f.z);f.body.rotation.y=f.yaw
    }
 }
}
for(let range of ranges)yardHens(...range)
