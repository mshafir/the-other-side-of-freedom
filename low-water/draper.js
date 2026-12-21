// A second counter in Dry Goods, with its own line of sight. The inventory
// follows the market-house advertisement of 18 July. The figures and exchanges
// are fictional. The woman here is a neighbour of the named merchant.
function drapersStock(b,env){
 const {scene,board,table,block,pot,bottle}=env
 const first=scene.children.length,holdSeed=seed
 seed=61751
 const bolts=groupAt(scene)
 const wood=0x835739,edge=0xb68754,shade=0x4f3324
 const cloth=printPalette
 const printed=new Map()
 function backing(pattern){
   if(printed.has(pattern))return printed.get(pattern)
   const tex=calico(pattern)
   const material=windowLight(new T.MeshStandardMaterial({map:tex,roughness:.86,vertexColors:true,side:T.DoubleSide}),false)
   printed.set(pattern,material);return material
 }
 let strips=new Map()
 function add(g,style,color,tx,ty,tz,rot){
   g.rotateY(rot);g.translate(tx,ty,tz)
   g.computeVertexNormals()
   if(g.index)g=g.toNonIndexed()
   if(!strips.has(style))strips.set(style,[])
   strips.get(style).push(g)
 }
 function parcel(u,h,v,w,l,d,which,style=0,rot=0){
   const g=clothBolt(w,l,d,which)
   add(g,style,cloth[which%cloth.length],u,h,v,rot)
 }
 function drawers(x,v,w){
   board(x,.329,v,w,.64,.745,wood)
   board(x,.679,v,w+.102,.083,.799,edge)
   for(let j=0;j<2;j++)for(let i=-2;i<=2;i++){
     const tx=x+i*w*.196,ty=.2+j*.271
     board(tx,ty,v+.377,w*.185,.235,.034,0x976336)
     board(tx,ty,v+.401,w*.137,.137,.015,wood)
     const pull=bit(bolts,coinShape,0xab8150,tx,ty,v+.43,.031,.062,.031,{roughness:.337,metalness:.452})
     pull.rotation.x=HALF
   }
 }
 for(let side of [-1,1]){
   const x=side*3.09,v=-3.313,w=2.94
   drawers(x,v,w)
   block(x,v,w,.858)
   board(x,1.592,v-.282,w,2.08,.059,shade)
   for(let j=1;j<=5;j++)board(x,.686+j*.397,v,w+.068,.043,.648,0xad7d51)
   for(let j=0;j<=4;j++)board(x+(j-2)*.721,1.71,v,.051,2.059,.663,wood)
   for(let i=0;i<4;i++)for(let j=0;j<5;j++){
     const tx=x+(i-1.5)*.721,ty=.724+j*.397
     if(side===1&&(i===1||i===3&&j<2)){
       for(let k=0;k<3;k++){
         if(i!==1||j===1)bottle(tx+(k-1)*.18,ty,v+.112*sin(k*2.23))
         else pot(tx+(k-1)*.207,ty,v+.134*cos(4*k),.081,.144+.09*rand(),j%2?0x936545:0x938264)
       }
       continue
     }
     const count=2+Number(rand()>.37)
     for(let k=0;k<count;k++){
       const id=Math.floor(rand()*cloth.length)
       parcel(tx+.017*sin(k*5.4+j+3*i),ty+.105*k,v+rand()*.101,.546+rand()*.08,.105,.506+rand()*.17,id,id===8?2:rand()<.55?0:1+Math.floor(rand()*4),.12*(.5-rand()))
     }
   }
 }
 // The taller right-hand table is for bulky stock, not another interaction.
 table(3.947,-.544,1.13,2.772)
 for(let i=0;i<4;i++)for(let j=0;j<2+i%3;j++)parcel(3.912-.102*sin(2*i+j),.857+j*.129,-1.534+i*.665,.616,.131,.859,i*3+j,1+(i+j)%4,1.48+.25*rand())
 for(let [style,gs] of strips){
    const m=mesh(joinGeometry(gs),backing(style),bolts)
    m.castShadow=m.receiveShadow=true
    for(let g of gs)g.dispose()
 }
 fitWoodwork(scene,scene.children.slice(first),false)
 const u=-2.943,v=.218
 table(u,v,2.561,1.215)
 const c=workSurface(scene,u,v)
 dressCounter(c)
 b.ribbon=c
 b.special=()=>{
   if(dist(u,v)>3.128)return
   for(let j of [-.584,.025,.625]){
      reach(u+j,.911,v,.348,()=>beginBench(c))
   }
 }
 seed=holdSeed
}
