
const ventGroup=groupAt(S,189.14,underfoot(189.14,125.37)+.781,125.666)
const hiddenLoaf=new T.Mesh(knobShape,new T.MeshStandardMaterial({color:0xaa5929}))
ventGroup.visible=false
episode("bread","The last loaf","hester",{
 where:t=>t.stage===1?"cook":t.stage===2?(journey.jail<5?[177,115,"Across from the well"]:[189.15,124,'Low opening by the jail window']):t.stage===3?[183,121,"At the stocks"]:null,
 note:t=>[
  "Hester says the jail is always last in line for bread. Her shop is behind the market.",
  "Finish Hester’s two orders in the bakehouse. Knead twice on the floured board, then match the color of the sample loaf.",
  journey.jail<5?"I should take the water in first. Go to the jail, across from the well.":
  t.loaf===2?"His plate and an open hand. I’ve got one piece left. Hold it out to one or the other while the guard’s away.":
  t.loaf===1?"Reach for the plate while the guard’s away. Keep hold until he takes it.":
  "Left as I look at the stocks. Crouch under the first window. Tear the loaf where the guard can’t see.",
  t.shared?"I gave the man at the next window the heel. Did the rest get through to the stocks?":
  "I put both pieces on the plate. Did they reach my friend? Ask him at the stocks."
 ][t.stage],
 say(t){
   if(!t.stage)return nextBeat("bread",1,['bakeLine','bakeHelp','bakeDeal'],'The bakehouse   ·   Hester’s two orders')
   if(t.stage===1)speech('bakeDough','bakeReady','bakeNear')
   else speech(t.stage===2?'bakeJail':'bakeBack')
 },
 return(t){
    if(!t.reported){
      t.reported=true
      speech('slitHow',...(t.shared?['slitShare','slitFed']:['slitTurn','slitNice']),
          ...(t.gave?['slitGave','slitQuiet']:['bakeFound','bakeReturn']))
      t.toldHer=!!t.gave
    }else if(t.gave&&!t.toldHer){
      t.toldHer=true
      speech('slitGave','slitQuiet')
    }else if(t.gave)speech('slitQuiet')
    else speech('bakeFound','bakeReturn')
 },
 tick(t,dt,moving){
   ventGroup.visible=dist(189,124)<38
   if(ventGroup.visible)breadWindow.tick(t,dt,moving)
 }
})
function receipt(){
 const t=tale('bread')
 if(t.stage===3&&!t.complete){
   const memory=t.shared?'I gave the heel to the man at the next window. Both of them ate.':'He put some aside for morning.'
   resolve('bread',memory+' The weights at the loading shed balance at ten.', 'feed', 'bakeGive','bakeReply',t.shared?'slitTwo':'bakeHalf','bakeHush')
   return true
 }
 return false
}
const doughBase=painted((g,w,h)=>{
 g.fillStyle='#e5d5b8';g.fillRect(0,0,w,h)
 for(let k=0;k<6734;k++){
  g.fillStyle=k%4?'#43230814':'#fffced46'
  const d=.53+rand()*3.89
  g.fillRect(rand()*w,rand()*h,d,d*.49)
 }
})
function breadOven(a,table,t){
 const rootZ=-.923,size=.517,boardZ=.562
 const parent=groupAt(table,0,0,rootZ)
 parent.scale.setScalar(size)
 const bench=groupAt(parent,0,0,boardZ)
 function area(id,u,h,v,w,d,fn){
   const back=id.startsWith('stone')
   const z=rootZ+(v+(back?0:boardZ))*size
   return a.area(id,u*size,h*size,z,w*size,d*size,fn)
 }
 a.view=true
 a.camera=()=>{
   const span=tableScale(a,1.629,53,1.058)
   C.position.copy(table.position).add(new V(0,.584*span,-.725+.761*span))
   C.rotation.set(-.672,0,0)
   C.updateMatrixWorld(true)
 }
 const turns=[]
 let stock=0,pressure=0,tray=0,readyUntil=0,tag=''
 const rates=[17,14.5,11,8.6]
 const serving=()=>t.baked>=4
 // The four stones use the same crust as the baker's tray. Change
 // browning, roughness, height and flour independently as the loaf rises.
 const rawDough=new T.Color(0xfff9eb),warm=new T.Color(0xffd981)
 const dark=new T.Color(0xd2803b),burnt=new T.Color(0x210f04)
 function brown(obj,k){
  const ready=smooth((k-.171)*1.727)
  const crust=obj.crust
  crust.color.copy(rawDough).lerp(warm,ready).lerp(dark,smooth((k-.761)*10.34)).lerp(burnt,smooth((k-1.108)*25.42))
  crust.color.multiplyScalar(1.04+.384*ready)
  crust.roughness=.93-.29*ready
  crust.normalScale.setScalar(.24+.63*ready)
  obj.mix.value=smooth((k-.363)*2.291)
 }
 const loaf=(p,u,h,v,k)=>{
  let obj=groupAt(p,u,h,v)
  const scan=stockShapes.loaves
  obj.mix={value:0}
  const crust=obj.crust=new T.MeshStandardMaterial({map:scan.map,normalMap:scan.normalMap})
  crust.customProgramCacheKey=()=>'rising-loaf'
  crust.onBeforeCompile=shader=>{
    shader.uniforms.crusting=obj.mix
    shader.uniforms.dough={value:doughBase}
    shader.fragmentShader='uniform float crusting;uniform sampler2D dough;\n'+shader.fragmentShader
       .replace('#include <map_fragment>',`
        vec4 flour=texture2D(dough,vMapUv*1.7);
        vec4 toast=texture2D(map,vMapUv);
        diffuseColor *= mix(flour,toast,crusting);
       `)
  }
  const dim=scan.geometry.boundingBox.getSize(new V())
  bit(obj,scan.geometry,crust,0,0,0,.344/dim.x,.169/dim.y,.248/dim.z)
  brown(obj,k)
  return obj
 }
 // Set the stones into the same hearth that can be seen behind Hester.
 // The right one is close to the embers banked against the brick.
 for(let i=0;i<4;i++){
   let u=(i-1.5)*.441
   bit(parent,coinShape,surface('rock_face_03',0x4e4432),u,.026,-.14,.198,.06,.203)
   bit(parent,coinShape,surface('rock_face_03',[0x817265,0x897463,0x9c7152,0xb86642][i]),u,.064,-.14,.184,.02,.188)
   let o=loaf(parent,u,.135,-.14,0);o.visible=false
   turns.push({stage:-1,obj:o,u})
 }
 bankedEmbers(parent)
 bit(bench,vessel([[0,0],[.11,.02],[.173,.091],[.202,.184],[.192,.186],[.18,.139],[.11,.07],[0,.034]]),0xb87a40,-.794,.015,.369,1,1,1)
 doughLump(bench,-.794,.145,.369,.173,true)
 loopAt(bench,-.794,.189,.369,.198,.009,0xe1b877)
 kneadingSlab(bench)
 const raw=groupAt(bench,-.267,.123,.385)
 doughLump(raw,0,0,0,.163)
 foldedBreadCloth(bench)
 loaf(bench,.82,.123,.383,.953)
 const bill=inkPlate(bench,.293,.007,.383,.486,.37,()=>{},830,620)
 bill.rotation.order='YXZ'
 bill.rotation.y=.063
 const work=kneadingWork(a,table,raw,turns,loaf,brown,size,rootZ,rootZ+size*(boardZ+.385))
 if(SIMULATION)a.baking={...work,turns,raw}
 t.baked??=0
 function pull(i){
   let k=turns[i]
   if(t.stage>=2)return
   if(k.stage===-1){
     if(stock<3)return say('bakeDough')
     work.lift('load',i)
     k.stage=0;stock=0;rustle(832,.531,.098)
   }else if(k.stage<.85)say('bakeWait')
   else if(k.stage>1.125){
     t.attempts++
     if(!listening())speech('bakeBad')
     work.lift('out',i,k.stage)
     k.stage=-1;rustle(321,.3,.158)
   }else{
     work.lift('out',i,k.stage)
     k.stage=-1;impact(169);rustle(563,.48,.091)
     if(!serving()){
       t.baked++
       if(t.baked===1)say("bakeGood")
       if(t.baked===2)say("bakeFew","bakeFew2")
       if(t.baked===3&&!listening())say('breadBack','breadSeen')
       if(t.baked===4){
        for(let k of turns)k.stage=-1
        stock=0
        converse("bakeRush")
        saveWalk(true)
       }
     }else{
       if(!tray)readyUntil=time+16
       if(++tray===4){
         nextBeat("bread",2,['bakeWin','slitPie','bakeJail'])
         a.leave(Math.max(1.44,work.waitForPeel()+.16))
       }
     }
   }
 }
 // One continuous motion is optional. Drag from bowl to board, fold
 // forward and back, run the peel up the sill. A release off the stones
 // leaves the dough on the board. Tapping works through the same steps.
 const boardX=-.267*size,front=rootZ+size*(boardZ+.385)
 let stroke
 function take(fromBowl){
   if(!holding&&!keys.KeyE)return
   stroke={fromBowl,carry:fromBowl?0:1,peel:false,dx:0,dz:0,
      start:a.hand.clone(),pivot:a.pointer.clone()}
   a.grip=true
 }
 function fold(){
   if(stock>=3||time-pressure<.209)return false
   work.lift('fold');pressure=time;stock++;a.feel(132);rustle(335,.21,.088)
   return true
 }
 function slide(){
   const g=stroke
   if(!g)return
   const {x,z}=a.pointer
   if(!holding&&!keys.KeyE){
      const where=a.hover?.name
      if(stock===3&&where?.startsWith('stone')&&g.start.distanceToSquared(a.hand)>.003){
         const i=+where.slice(5)
         if(turns[i].stage<0)pull(i)
      }
      work.released(g,!stock)
      stroke=null;a.grip=false
      return
   }
   g.carry=clamp(1+(x-boardX)/(.527*size))
   if(g.fromBowl){
      if(a.hover?.name!=='knead'||!fold())return
      g.fromBowl=false;g.pivot.copy(a.pointer)
   }
   const onBoard=abs(x-boardX)<.175&&abs(z-front)<.124
   if(onBoard&&stock===2&&g.pivot.distanceToSquared(a.pointer)>.0069&&fold())g.pivot.copy(a.pointer)
   if(stock===3&&z<front-.103&&time-pressure>.148)g.peel=true
   if(g.peel){
      g.px=clamp(x,-.412,.412)
      g.pz=clamp(z,rootZ-.171*size,front)
   }else{
      g.dx=clamp(x-boardX,-.054,.054)*.842
      g.dz=clamp(z-front,-.037,.037)
   }
 }
 area('bowl',-.794,.207,.369,.185,.183,()=>{
   if(!stock){work.lift('bowl');stock=1;rustle(473,.33,.183);take(true)}
 })
 area('knead',-.267,.122,.385,.21,.162,()=>{
   if(!stock)return say('bakeDough')
   fold();take(false)
 })
 for(let [i,k]of turns.entries())area('stone'+i,k.u,.137,-.14,.198,.179,()=>pull(i))
 a.onStart=()=>{
    if(!t.baked)converse("bakeDough","bakeReady","bakeNear")
    else if(serving())speech('bakeRush')
 }
 a.onEnd=()=>{work.off();stroke=null;a.grip=false;tray=0;stock=0;for(let b of turns)b.stage=-1}
 a.hint=()=>serving()?'Use all four stones. Load the leftmost first and move right. Serve four within sixteen seconds of one another.':'Take dough, work it twice on the floured board, set it on a stone. Lift when it looks like the sample. You can work on several at once.'
 a.status=()=>t.stage>=2?'Two orders ready':(serving()?'Hot batch '+tray+'/4'+(tray?'   ·   '+Math.ceil(readyUntil-time)+' s':''):'First order '+t.baked+'/4')+'      ·      '+['Lift dough from the bowl','Fold on the board','Fold once more','Choose a stone'][stock]
 a.update=dt=>{
   if(activity===a&&!listening()&&!stock&&t.stage===1&&!serving()&&time>a.lastTouch+3.68&&
      turns.filter(k=>k.stage>=0).length===1&&turns.some(k=>k.stage>=0&&k.stage<.613))say('breadPinch')
   if(t.stage===1&&serving()&&tray&&time>readyUntil){tray=0;t.attempts++;speech('bakeCold')}
   slide()
   let mark=t.baked+'-'+tray
   if(mark!==tag){
    tag=mark
    bakeOrders(bill,t,tray)
   }
   const squash=.376*Math.exp(-abs(time-pressure-.136)*13)
   raw.visible=!!stock
   raw.scale.set(1+squash*.57,.825-squash,1+squash*.616)
   raw.position.z=.385;raw.position.x=-.267
   raw.position.y=.055+.07*raw.scale.y
   raw.rotation.y=stock*1.26-1.26*(1-smooth((time-pressure)*4.3))
   for(let [i,k]of turns.entries()){
     k.obj.visible=k.stage>=0
     if(!k.obj.visible)continue
     const old=k.stage
     k.stage+=dt/rates[i]
     if(k.stage>=.851&&old<.851){rustle(1796,.524,.099);impact(230+i*46,0,.044)}
     if(old<1.13&&k.stage>=1.13){rustle(880,.53,.174)}
     brown(k.obj,k.stage)
     k.obj.scale.y=.592+.571*smooth(k.stage*1.37)
     k.obj.position.y=.073+.084*k.obj.scale.y
   }
   work.tick(stroke,stock)
 }
}
registerRoom('cook','bread','hester',breadOven,'oven',{
 intro(t){if(!t.stage)nextBeat('bread',1,['bakeLine','bakeHelp','bakeDeal']);else if(t.stage===2)speech("bakeJail")}
})

