// A few bunches of arching sedges at the damp foot of the slope.
// Placement is invented. The later vegetation record for Raritan
// Landing describes a different part of the floodplain.
function wetFeet(){
 const saved=seed
 seed=43053765
 const p=[],uv=[],c=[],faces=[]
 function blade(u,y,v,h,a,span,base,tip,dy,r,k){
    const off=p.length/3
    const sway=.218*sin(73.747*k)
    const spread=.71+.47*cos(3.118*k)
    const height=h*spread
    const root=r*.034
    const hue=rand()
    const tint=new T.Color(base?0x9b783c:hue>.857?0xb19b48:hue>.44?0x8d913d:0x5d7834)
    const turn=j(.643)
    for(let i=0;i<=span;i++){
       const t=i/span
       const w=base?(.0016+.0025*smooth((t-.73)*13))*(1-.645*smooth((t-.956)*31)):
          (.00229+.00074*sin(4.174*k))*h*(1.1-.463*t-.579*smooth((t-.62)/.38))
       const side=tip*t*t+t*.1
       const radius=root+(base?.073:side)*h*t
       const d=a+sway*t,tilt=a+turn*t-.83
       const x=u+cos(d)*radius,z=v+sin(d)*radius
       const b=y-.037+height*t*(base?1.166:1.08-(.173+.827*dy)*t*t)
       const col=tint.clone().multiplyScalar((.327+.716*t)*(.819+.214*sin(a+1.234*k)))
       const colour=base&&t>.73?new T.Color(0x674825):col
       for(let s of [-1,1]){
           p.push(x+w*s*cos(tilt),b+w*s*.361,z+w*s*sin(tilt))
           uv.push(t*.7+.3,t*h)
           c.push(...colour.toArray())
       }
       if(i){
          const m=off+2*i
          faces.push(m-2,m-1,m,m,m-1,m+1)
       }
    }
 }
 function clump(u,v,high){
   const y=height(u,v)
   if(y<-.24||y>1.3||wetWalk(u,v)<.933)return
   const n=48+Math.floor(rand()*44)
   for(let k=0;k<n;k++){
      const spread=.156+.64*rand(),a=k*2.401+j(.177)
      const h=high*(.631+.457*rand())
      const stem=k<5
      blade(u+.069*cos(a),y,v+.069*sin(a),h,a,stem?8:6,stem,spread*.734,spread*.691,rand(),k)
   }
 }
 for(let [u,v]of [[10.49,-112.51],[11.62,-114.64],[12.73,-115.99],[13.117,-117.41],[11.3,-111.1],
   [17.803,-112.243],[19.43,-112.411],[21.17,-113.54],[17.241,-114.706],[17.38,-116.06],[17.51,-117.63],[23.81,-111.27],[24.11,-111.13],
   [7.85,-115.72],[5.384,-111.842],[6.281,-111.114],[5.113,-113.51]]){
    const size=.731+.484*rand()
    for(let jx=0;jx<5;jx++)clump(u+j(.716),v+j(.557),size*(.691+rand()*.326))
 }
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.onBeforeCompile=s=>{
    s.uniforms.windClock=windClock
    s.uniforms.stepHere={value:C.position}
    s.vertexShader='uniform vec3 stepHere; uniform float windClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 d=position.xz-stepHere.xz;
      float height=uv.y;
      float sway=.057*cos(position.x*1.7+position.z*.52+windClock*1.921)+.041*sin(position.x*2.184+windClock*2.863);
      transformed.xz+=height*height*vec2(sway,sway*.49);
      float brush=(1.-smoothstep(.074,.684,length(d)))*(1.-smoothstep(1.17,1.93,abs(position.y-stepHere.y)));
      transformed.xz+=d/max(.069,length(d))*height*height*.496*brush;
      transformed.y-=height*.714*brush;
    `)
 }
 const stem=mesh(reedSurface(p,c,uv,faces),mat)
 stem.receiveShadow=true
 sceneryTiles.push({o:stem,shape:stem.geometry,span:12,u:15,v:-114,r:57})
 const stones=[],earth=[]
 for(let i=0;i<2675;i++){
    const x=15+j(11.61),z=-115+j(8.78)
    const margin=wetWalk(x,z)
    if(margin>.942&&rand()<.85)continue
    const k=rand()
    const radius=(.005+.061*k**4)*(.457+.608*margin)
    const d=height(x,z)
    if(d<-.09||margin<.6&&radius>.023)continue
    const r=radius*(.42+rand()*.55)
    const h=radius*(.263+.462*rand())
    const colour=pick([0x775c49,0x9b8877,0x9e7257,0x63534c,0x644438,0xa08569])
    const g=cutShale({i,x,z,a:radius,b:r,h:d+.714*h,c:cos(i),s:sin(i)},radius<.018?1:2,i,d-.51*h,colour)
    stones.push(g)
    if(radius>.036)earth.push(g)
 }
 const gravel=mesh(joinGeometry(stones),tideStone())
 gravel.receiveShadow=true
 const detail=joinGeometry(earth)
 sceneryTiles.push({o:gravel,shape:gravel.geometry,wood:[detail,detail],span:3,u:15,v:-115,r:39})
 seed=saved
}
wetFeet()

