
// The same joinery is used in the back rooms, with quite different uses for
// the floor, lighting and storage. Most lettering is part of a print or tool.
function fitRoom(kind,env){
 const {scene,board,table,block,people,bottle,pot,candle,contact,fill,key}=env
 const def=trades[kind],{keeper,theme}=def
 const info=tale(def.id)
 const plan=tradePlan(kind)
 const quiet=['linen','herbs','chapel','paper','wash'].includes(theme)
 const open=['oven','iron','coop','corn','clay'].includes(theme)
 const a=plan.a,v=plan.z
 let b={a:a+(a>=0?-.69:.68),b:v-1.41,tip:()=>optionalCopy(def.id)}
 // Keep the tall hopper, sample pot and screw out of the sightline.
 if(kind==='potter')b.a=-.943
 if(kind==='orchard'){b.a=1.304;b.b=-1.202}
 if(kind==='mill')b.a=.811
 if(kind==='fish'){b.a=a-.016;b.b=v-.945}
 if(kind==='quay'){b.a=a-.062;b.b=v-1.089}
 if(kind==='cook'){b.a=1.164;b.b=-.74}
 if(def.make){
   Object.assign(b,workSurface(scene,a,v))
   if(kind==='cook'){
      b.work.position.y=1.14
      table(a,v-.323,1.804,.802,1.085)
   }else table(a,v,2.69,1.47,.8,plan)
   if(['book','herbs','innEast','tailor'].includes(kind))candle(a-1.153,.857,v-.41)
   if(!plan.industrial&&kind!=='cook')pot(a+1.214,.858,v-.48,.091,.127,open?0x775943:plan.paint)
   def.make(b.task,b.work,info)
   b.task.update?.(0)
 }else{b.a=.65;b.b=-1.92}
 if(keeper){
   let g=locals[keeper]
   const model=groupAt(scene,b.a,0,b.b)
   counterMotion(b,g,model)
   b.hit=block(b.a,b.b,.47,.47)
   model.rotation.y=b.standing=a*.18
    if(kind==='orchard')b.walkAisle([[.655,-1.279],[-.827,-1.186]])
 }
 fill.intensity=theme==='iron'?.89:quiet?1.48:1.24
 key.intensity=theme==='iron'?71:quiet?137:108
 if(theme==='iron')key.color.setHex(0xffc683)
 const lightwood=quiet?0xba9774:0x98694a
 function bolts(u,y,b,w,col){
   board(u,y,b,w,.147,.56,col,'worn_plaster_wall')
   for(let d of [-.38,.38])board(u+d*w,y,b,.037,.15,.57,0xb39770)
 }
 function cabinet(u,b,w,n=4,base=.54,dy=.5){
  for(let i=0;i<n;i++)board(u,base+i*dy,b,w,.064,.525,lightwood)
  for(let i of [-1,1])board(u+i*w*.49,(base+n*dy)*.5,b,.082,base+n*dy,.56,wood)
  block(u,b,w,.56)
 }
 function crates(u,v,n){
  for(let k=0;k<n;k++){
    let a=u+.036*sin(k*11)
    board(a,k*.65+.314,v,.88,.623,.72)
    for(let i of [-1,1]){
      board(a+i*.39,k*.65+.31,v,.11,.659,.78,0x705035)
      board(a,k*.65+.31+i*.247,v,.83,.104,.756,0x885c36)
    }
  }
  block(u,v,1,.78);contact(u,v,1.52,1.34)
 }
 function papers(a,h,b,color,ang,n=6){
   for(let i=0;i<n;i++){
    let o=bit(smallItems,cube,i===n-1?color:0xe5cea2,a,h+i*.009,b,.323,.008,.448)
    o.rotation.y=ang+.021*sin(i*13)
   }
 }
 function jugRack(u,b){
   cabinet(u,b,2.46)
   for(let i=0;i<4;i++)for(let k=0;k<8;k++){
    let a=u-1+k*.283,y=.569+i*.5
    if(i<2||theme==='clay'){
      let c=[0xb27c44,0xa07c50,0x553f32,0xcca371,0x526351][(i+k)%5]
      pot(a,y,b,.076+(k%3)*.017,.156+.178*rand(),c)
      if(theme==='herbs'){
       bit(scene,coinShape,0x68472f,a,y+.25,b,.066,.134,.066)
       board(a,y+.144,b+.104,.137,.075,.016,0xe7d6b2)
      }
    }else if((i+k)%4)bottle(a,y,b)
   }
 }
 function caseOfBooks(u,b){
   cabinet(u,b,2.6)
   for(let row=0;row<4;row++){
    let y=.57+row*.5
    for(let n=0;n<18;n++){
      let a=u-1.1+n*.125,k=n+row*18
      const col=[0x6a3922,0x423326,0x9c5e2d,0x3d4b48,0x782d1c,0x876849][(k*17+row)%6]
      let h=.264+rand()*.16
      board(a,y+h*.5,b,.106,h,.371,col)
      for(let f of [.35,.76])bit(smallItems,cube,0xe4ad57,a,y+f*h,b+.189,.094,.007,.008)
    }
   }
 }
 function meal(u,b,r=.38){
  grainBag(scene,u,.001,b,Math.round(11+u*17-b*33)).scale.setScalar(r/.378)
  block(u,b,r*1.6,r*1.65);contact(u,b,r*3.9,r*3.4)
 }
 function bigWheel(a,b,y,r){
   let obj=groupAt(scene,a,y,b);obj.rotation.x=HALF+.087
   loopAt(obj,0,0,0,r,.051,wood)
   loopAt(obj,0,0,0,r+.048,.024,0x363231)
   for(let m=0;m<7;m++)bit(obj,cube,0x9b6f43,0,0,0,.047,.046,r*1.96).rotation.y=PI*m/7
   bit(obj,coinShape,0x85562f,0,0,0,.16,.26,.16)
   block(a,b,r*2,.39)
 }
 const shelves=scene.children.length
 const smallItems=groupAt(scene)
 if(theme==='paper'){
   caseOfBooks(3.079,-3.497)
    table(-3.077,-2.81,2.68,1.42)
    for(let i=0;i<5;i++)papers(-4.01+i*.466,.858,-2.881,0xd7b474,i*.144,i*6+8)
    for(let i of [-1,1])board(-3.08+i,1.69,-2.83,.121,1.67,.141,wood)
    board(-3.08,2.33,-2.83,2.36,.18,.2,wood)
    board(-3.08,1.36,-2.83,1.75,.2,.86,wood)
    part(scene,pole,wood,-3.08,1.988,-2.83,.091,1.37,.092)
    board(-3.08,2.047,-2.83,1.15,.065,.061).rotation.y=.46
 }else if(theme==='chapel'){
   // The capped pews and reading desk occupy both walls.
 }else if(theme==='canvas'){
   // Boat work and line work need a clear loft floor.
 }else if(theme==='linen'||theme==='wash'){
   let shades=[0x708485,0xa2806f,0xd6cca7,0x6e3733,0x383e46,0x978767]
   cabinet(3.05,-3.36,2.72)
   for(let i=0;i<4;i++)for(let k=0;k<3;k++){
     let n=k+i*3
     bolts(3.074+.04*sin(n*7),.648+.5*i+.146*k,-3.31,1.94+rand()*.46,shades[(n+5)%6])
   }
   if(theme==='wash'){
    for(let i=0;i<3;i++){
     let a=3.966-i*.95
     let tub=bit(scene,coinShape,0x865536,a,.346,2.653,.429,.7,.429)
     loopAt(scene,a,.594,2.653,.424,.021,0x423d3a)
     bit(scene,coinShape,0x708487,a,.703,2.653,.398,.013,.399)
     block(a,2.653,.87,.87)
    }
   }
 }else if(theme==='iron'||theme==='wheel'){
    if(theme==='wheel')bigWheel(3.18,-3.41,1.095,1)
    for(let i=0;i<7;i++){
      let a=-4.18+i*.326,n=1.66+rand()*1.23
      board(a,n*.5,-3.22,.105,n,.128,theme==='iron'?0x463f37:0x927151).rotation.z=.12
    }
    block(-3.11,-3.29,2.68,.69)
    if(theme==='iron'){
       bit(scene,coinShape,wood,3,.406,-.768,.401,.785,.401)
       bit(scene,cube,0x382f27,3,.915,-.768,.473,.277,.385,{metalness:.34})
       bit(scene,cube,0x3b3532,3,1.096,-.768,.751,.151,.361,{metalness:.53})
       bit(scene,new T.ConeGeometry(.142,.456,24),0x4b4137,3.584,1.092,-.768,1,1,1).rotation.z=-HALF
       block(3,-.78,1.1,.85)
    }else bigWheel(-3.216,3.16,.939,.831)
 }else if(theme==='pub'||theme==='pins'){
    jugRack(3.12,-3.42)
    table(-3.14,-2.24,2.43,1.21)
    for(let i=0;i<4;i++){
      pot(-4+i*.52,.861,-2.12,.084,.182);bottle(-4.126+i*.51,.861,-2.47)
    }
    candle(-2.33,.861,-2.13)
    contact(-3.3,1.99,2.3,2.2)
    people.push(cast(scene,'guest',-3.3,1.99,-1.2,1.412))
    block(-3.3,1.99,1.14,1.37)
 }else if(theme==='store'){
   drapersStock(b,env)
 }else if(kind==='homeFarm'){
   // The kitchen gear and skeps are all in the old house.
 }else if(['clay','herbs','oven'].includes(theme)){
   if(theme!=='oven')jugRack(-3.09,-3.36)
   if(theme==='oven'){
     for(let k=0;k<5;k++)meal(2.527+(k%3)*.73,-3.161+Math.floor(k/3)*.722)
   }else if(theme==='clay')jugRack(3.12,-3.47)
   table(3.92,.099,1.19,2.92)
   for(let i=0;i<7;i++)pot(3.84+.25*sin(i),.864,-1.065+i*.36,.147,.356+rand()*.144)
 }else{
   for(let k=0;k<3;k++)crates(-4.08+k*1.03,-2.987,3-(k%3))
   if(kind!=='cooper')for(let i=0;i<4;i++){
     let a=2.322+i%2*1.237,b=-3+i*.49
     if(kind==='mill')meal(a,b)
     else{
      cast(scene,'cask',a,b,i,1.117)
      contact(a,b,1.91,1.69);block(a,b,.85,.85)
     }
   }
 }
 joinStillLife(smallItems)
 fitWoodwork(scene,scene.children.slice(shelves),false)
 if(def.furnish)def.furnish(b,env)
 return b
}

