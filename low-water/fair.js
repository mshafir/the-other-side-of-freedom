// Goods laid in three wooden trays under sun-bleached canvas. Build whole
// messes of produce once. Instance the same outlines with local UVs, bruises,
// flour, stems and flecks. Market stock never belongs to Boston by default.
const canopies=[],rowOfWares=[]
function surfacePart(base,tint,displace){
 const g=base.clone(),p=g.attributes.position,uv=g.attributes.uv
 const colour=new Float32Array(p.count*3)
 let c=new T.Color(tint)
 for(let i=0;i<p.count;i++){
   let [a,h,b,t=c]=displace(p.getX(i),p.getY(i),p.getZ(i),c.clone(),uv.getX(i),uv.getY(i))
   p.setXYZ(i,a,h,b);t.toArray(colour,i*3)
 }
 g.setAttribute("color",new T.BufferAttribute(colour,3))
 g.computeVertexNormals()
 return g
}
function bunch(shape,col,a,h,b,w,t,d,rx=0,ry=0,rz=0){
 const p=shape.clone()
 if(!p.attributes.color){
   const q=new T.Color(col),arr=[]
   for(let i=0;i<p.attributes.position.count;i++)arr.push(q.r,q.g,q.b)
   p.setAttribute('color',new T.Float32BufferAttribute(arr,3))
 }
 dummy.position.set(a,h,b);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,t,d)
 dummy.updateMatrix()
 return p.applyMatrix4(dummy.matrix)
}
const freshShapes={}
function marketShapes(){
 const pea=new T.SphereGeometry(1,10,7),spot=new T.SphereGeometry(1,6,4),stick=new T.CylinderGeometry(.88,1,1,6)
 let apple=surfacePart(vessel([[0,.053],[.015,.06],[.037,.051],[.051,.023],[.047,-.007],[.033,-.036],[.012,-.04],[0,-.031]],11),
  0xffffff,(a,h,b,c)=>{
    const t=.51+.49*sin(5*Math.atan2(a,b))
    return [a*(1+t*.036),h+t*.0021,b*(1+t*.036),c.multiplyScalar(.627+h*6.1+.211*t)]
  })
 freshShapes.apples=joinGeometry([apple,bunch(stick,0x57472b,.004,.064,0,.0024,.029,.0022,0,0,-.211)])
 let loaves=surfacePart(new T.SphereGeometry(1,24,18),0xfff6e4,(a,h,b,c)=>{
   const scuff=cos(14.7*a+2.37*b+sin(9*a+3*b)*.31)
   const slash=smooth((scuff-.65)*4.3)*smooth((h-.41)*3.8)
   const stain=.86+.083*cos(7*b+cos(6*a+2.1*h))+.09*sin(11*a+3.4*b)+.077*cos(h*9.64)
   c.multiplyScalar(stain*(1+.671*slash))
   if(h>0)c.lerp(new T.Color(0xffeed2),h*.265)
   return [.175*a,.089*Math.max(-.6,h)-.012*slash,.127*b,c]
 })
 freshShapes.loaves=loaves
 let carrot=surfacePart(vessel([[0,.108],[.025,.108],[.038,.088],[.04,.049],[.033,.02],[.02,-.073],[.008,-.12],[0,-.162]],11),
   0xfffcda,(a,h,b,c)=>[a+.0094*cos(h*21),h,b,c.multiplyScalar(.917+.104*sin(h*641+a*54))])
 freshShapes.roots=joinGeometry([carrot,...[-1,1,0].map(k=>bunch(stick,0x537331,k*.008,.127,0,.006,.061,.005,0,.46,k*.64))])
 let wax=surfacePart(vessel([[0,.146],[.018,.139],[.023,.127],[.027,.015],[.027,-.122],[.026,-.138],[.014,-.14],[0,-.14]],10),0xfffcce,
    (a,h,b,c)=>[a+.003*cos(8*h),h,b,c.multiplyScalar(.83+.1*sin(h*472))])
 freshShapes.wax=joinGeometry([wax,bunch(stick,0x68482b,0,.151,0,.0019,.023,.0019,0,0,-.19)])
 freshShapes.fish=freshCatch()
 function freshCatch(){
   const lot=[]
   let flank=surfacePart(vessel([[0,-.221],[.031,-.19],[.048,-.142],[.06,-.121],[.064,-.084],[.055,0],[.034,.082],[.018,.131],[.013,.157],[0,.182]],20),
     0x95a5a3,(a,h,b,c)=>{
       const belly=smooth(-b*14+.38)
       const dorsal=smooth(b*22-.36)
       const stripe=smooth((cos(b*379+sin(h*26)*.841)-.22)*3)*smooth((h+.162)*36)
       c.lerp(new T.Color(0xe4dcc5),belly).lerp(new T.Color(0x3a4d4b),dorsal)
       c.multiplyScalar(1-.346*stripe+.086*sin(h*344+7*a))
       return [h,a*.667,b+.119*h*h,c]
     })
   lot.push(flank)
   for(let q of [-1,1]){
     lot.push(bunch(pea,0x5c6054,.18,.007,.026*q,.067,.006,.024,0,-.55*q,.13))
     lot.push(bunch(spot,0xb6955f,-.175,.027,.016*q,.014,.006,.013))
     lot.push(bunch(spot,0x140d0c,-.178,.031,.016*q,.008,.004,.008))
     lot.push(bunch(spot,0x746444,-.043,.04,.024*q,.052,.004,.011,0,.44*q))
   }
   lot.push(bunch(pea,0x65675b,-.044,.01,.061,.065,.005,.023,0,-.185,0))
   return joinGeometry(lot)
 }
}
function marketMaterial(shiny=false){
 const opt={roughness:shiny?.347:.77,vertexColors:true,side:T.DoubleSide}
 const m=new T.MeshStandardMaterial(opt)
 m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 p=fract(vSeed*143.24);
     float f=mix(fract(p.y*(p.x+.2775)*72.41953),.41,smoothstep(.004,.027,length(fwidth(vSeed))));
     float dry=fract(dot(floor(vSeed*47.26),vec2(34.556,156.44)));
     diffuseColor.rgb*=.82+.177*dry+.144*f;
     diffuseColor.rgb+=vec3(.033,.027,.016)*step(.9664,f);
   `)
   s.fragmentShader='varying vec2 vSeed;\n'+s.fragmentShader
   s.vertexShader='varying vec2 vSeed;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSeed=uv;')
 }
 return m
}
function displayGoods(slot){
 const {u,v,w,y,wares,tone}=slot
 const base=groupAt(S,u,y,v)
 slot.table=base;slot.stock=[]
 rowOfWares.push(base)
 const fish=wares==='fish'
 const finish=marketMaterial(fish)
 const colours={apples:[0xc14326,0xdd9c33,0xb1bd4e],loaves:[0xd48b45,0xaf5625,0xd39754],
   roots:[0xd57827,0xefd090,0xe8901a],fish:[0xdeddd8,0xffffff,0xe1eded],wax:[0xf1c584,0xd89d45,0xf8d08d]}
 let stock=[]
 for(let i=-1;i<2;i++){
   const center=i*w*.306,load=[]
   const thick=(slot.index+7)*(i+4)*1.34
   const topLayer=sin(thick)<-.423&&!(slot.index===1&&i===-1)?1:0
   let choicest=0,pick=0
   const [nx,ny,ox,oy,layers,h,scatter]={
     apples:[11,6,.111,.108,4,.078,.039],loaves:[4,3,.337,.239,2,.127,.031],roots:[14,2,.083,.338,5,.066,.073],
     wax:[15,2,.072,.321,5,.057,.011],fish:[3,5,.44,.137,3,.071,.024]
   }[wares]
   for(let k=0;k<layers;k++){
    const X=nx-Math.min(k,nx-1),Y=ny-Math.min(k,ny-1)
    for(let i1=0;i1<X;i1++)for(let i2=0;i2<Y;i2++){
     // The last customer takes things from the front edge. Leave a hollow
     // rather than erasing everything on top of the same side of every heap.
     if(k&&k===layers-1&&topLayer&&i1>=X*.33)continue
     if(k>1&&k===layers-1&&!topLayer&&rand()<.219)continue
     if(k&&i2===Y-1&&rand()<.117&&i1===0)continue
     const a=center+(i1+.5-X*.5)*ox+j(scatter*.731)+.034*sin(thick)*k
     const b=(i2+.5-Y*.5)*oy+.493+j(scatter*.816)+.013*cos(thick)*k
     let f=(fish?.924:1)+j(.188)
     let elevation=.994+(k+1)*h+j(.029)+.009*cos(a*9.13+b*7.14+21.3*thick)
     const place=wares==='roots'||wares==='wax'
     dummy.position.set(a,elevation,b)
     const round=wares==='apples',bread=wares==='loaves'
     dummy.rotation.set((place?1.564:0)+j(round?.883:.217),j(round?4.8:fish?.217:bread?.827:.281)+(fish&&i%2||bread&&rand()<.46?PI:0),j(round?1.263:.187))
     load.push([a-center,b,elevation+({apples:.053,loaves:.106,roots:.054,fish:.067,wax:.046})[wares]*f])
     dummy.scale.set(f,.98*f,f);dummy.updateMatrix()
     let col=new T.Color(colours[wares][i+1]).multiplyScalar((.947+j(.31))*(.836+.12*k))
     const grab=elevation-.06*abs(a-center)+.031*b
     if(grab>choicest){choicest=grab;pick=stock.length}
     stock.push([dummy.matrix.clone(),col])
    }
   }
   slot.stock.push({index:pick,matrix:stock[pick][0],tint:stock[pick][1],center,load})
   softSpot(base,center,.471,w*.417,1.64,.953,.612)
   bit(base,cube,0x5c402a,center,.992,.49,w*.264,.053,.687).castShadow=false
 }
 const inst=new T.InstancedMesh(freshShapes[wares],finish,stock.length)
 stock.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,c)})
 inst.receiveShadow=true
 base.add(inst)
 slot.goods=inst
 softSpot(base,0,.45,8.37,2.4,.052,.524)
 base.visible=false
}

function layMarket(){
 const saved=seed;seed=1709
 marketShapes()
 for(let tray of stallStock){
   displayGoods(tray);canopy(tray);troughs(tray)
 }
 seed=saved
}
layMarket()
function shopFronts(u,v){
 cottonDesk.work.visible=hypot(139-u,60-v)<49
 for(let g of rowOfWares){
   const d=hypot(g.position.x-u,g.position.z-v)
   g.visible=d<42
   if(g.canShow)g.canShow.geometry=d<8.36&&quality?g.canShow.userData.trueShape:g.canShow.userData.plainShape
   if(g.visible)attendCloths(g,windClock.value)
 }
}
const marketGift=groupAt(S)
bit(marketGift,appleShape,pipMat[0],0,0,0,.677,.706,.687)
bit(marketGift,pole,0x372211,.004,.071,-.004,.003,.034,.003).rotation.z=-.246
bit(marketGift,knobShape,0x688238,.022,.083,0,.028,.003,.011).rotation.z=.214
marketGift.visible=false
marketGift.scale.setScalar(.746)
marketGift.traverse(o=>o.castShadow=false)
const offering=groupAt(S)
const openHand=groupAt(offering,-.001,-.025,.004)
openHand.rotation.z=-HALF
makeFist(openHand,'palm')
offering.visible=false
offering.traverse(o=>o.castShadow=false)
const fruitStep={take:-5,feed:-5,at:new V()}
function offerFruit(dt,s){
 const gift=marketGift,state=fruitStep
 offering.visible=false
 const earned=journey.comments.mountGood
 if(!earned||phase||inSaddle()||time-state.feed>.68&&journey.appleFed){
   gift.visible=false
   return
 }
 const [a,b]=[119.34,49.793]
 const h=height(121,49)+1.273
 if(!journey.appleInHand&&!journey.appleFed){
   gift.visible=dist(a,b)<27
   gift.position.set(a,h,b)
   if(dist(a,b)<2.7&&!blocked(a,b,x,z))reach(a,h,b,.28,()=>{
      journey.appleInHand=true
      state.take=time;state.at.copy(gift.position)
      rustle(696,.36,.043)
      if(!listening())speech('mountFed')
   })
   return
 }
 const muzzle=new V(-.082,1.246,-1.383).applyQuaternion(ridingHorse.quaternion).add(ridingHorse.position)
 const wobble=prefs.still?0:.009*sin(moveTime)+.0026*sin(2.371*time)
 let pos=new V(Math.min(.237,.224*C.aspect),-.213+wobble,-.466).applyQuaternion(C.quaternion).add(C.position)
 if(time-state.take<.442)pos.lerp(state.at,1-smooth((time-state.take)/.439))
 if(journey.appleInHand&&dist(muzzle.x,muzzle.z)<1.982&&!blocked(muzzle.x,muzzle.z,x,z)){
   reach(muzzle.x,muzzle.y+.123,muzzle.z,.456,()=>{
     state.feed=time;state.at.copy(pos);s.fedAt=time
     journey.appleInHand=false;journey.appleFed=true
     cue('snort',.198,soundPlace(muzzle.x,muzzle.z),1.237,.73)
     for(let i of [0,.095,.33,.396,.64])rustle(2513,.119,.118,.624+i)
     converse('mountCrunch')
   })
 }
 if(journey.appleFed){
   muzzle.y-=.218*smooth(2*(time-state.feed))
   pos.copy(state.at).lerp(muzzle,smooth((time-state.feed)/.621))
 }
 gift.visible=!glassUp&&!(waterCup&&dist(183,122)<6)
 gift.position.copy(pos)
 gift.rotation.z=wobble*2.15-.139
 offering.visible=gift.visible
 offering.position.copy(pos)
 offering.quaternion.copy(C.quaternion)
 openHand.rotation.set(-.41*pitch+.031*cos(time*1.131),-.192,-HALF+.154,'YXZ')
 if(offering.visible)staff.visible=false
}


// Stallholders are sources of local news. They don't all know the same
// things. Only the two stalls by the well can hear each other's prices.
const smallVendors=[]
function addTraders(){
 const saved=seed;seed=814573
 const roles=[
   ['breadstall','seam',1.591,0xffb997,'breadTouch',['breadTrade','breadAsk','breadPenny']],
   null,
   ['roots','farmer',1.706,0x8f88a2,'rootsTouch',['rootsSee','rootsWho','rootsRider']],
   ['chandler','chandler',1.68,0xffffff,'wickCall',['wickSpool']],
   ['marketfish','miller',1.798,0x95a7fd,'fishTouch',['fishShop','fishAsked','fishAnswer']],
   ['windfalls','inn',1.72,0x8bbeb2,'westTouch',['westApple'],['westChoice','westWhose','westTree']],
   ['landingfish','micah',1.81,0xffffff,'westTouch2',['westFish','westGone','westWait'],['westTell']],
   ['reddish','laundry',1.722,0xb9998a,'rootFeel',['rootOther','rootOffer','rootAfter'],['rootTell']],
   ['rushlight','miller',1.819,0xb6857c,'lightTouch',['lightOther','lightPlain','lightPlain2'],['lightBrother']],
 ]
 for(let [i,tray]of stallStock.entries()){
    if(!roles[i])continue
    const [role,model,h,tint,touch,chat,more]=roles[i]
    const {u,v,w}=tray
    const g=actorAt(role,role,model,u+(i%2?.187:-.274),v-.503,0,h,'seller',{tint,gear:wrists[model]?movementRig(model,h):null})
    g.stand=tray
    g.contact=touch;g.chat=chat;g.more=more
    smallVendors.push(g)
 }
 seed=saved
}
addTraders()
function tradeChat(g){
 const id=g.key,s=journey.comments,say=(...lines)=>passRemark(g,lines)
 if(neighbourSaw(g)||restingStall(g))return
 if(id==='chandler'){
   if(journey.kits.fat)return say(s.wickNext?'wickVisit':'wickNext')
   if(!s.wickSpool)return say('wickSpool','wickDouble','wickRod')
   return say('wickHold')
 }
 if(id==='breadstall'){
   if(tale('bread').complete&&(tale('bread').shared||tale('bread').gave)&&!s.slitBook)return say('slitBook')
   if(tale('bread').complete&&!s.breadJail2)return say('breadJail2')
   if(tale('bread').stage===2&&!s.breadJail)return say('breadJail')
   if(journey.noticedSale&&!s.breadNotice)return say('breadNotice','breadNo','breadSoft')
 }
 if(id==='roots'&&tale('forge').complete&&!s.rootsChange)return tale('forge').waited?
    say('rootsChange','rootsYes'):say('rootsChange','rootsNo','rootsAlone')
 if(id==='marketfish'){
   if(tale('fish').stage&&!s.fishCaught)return say('fishCaught')
   if(s.fishShop&&!tale('fish').stage)return say('fishNow')
 }
 if(id==='windfalls'&&tale('apple').complete&&!s.westTold)return say('westTold')
 if(id==='landingfish'&&tale('brother').public&&!s.westNed)return say('westNed')
 if(id==='reddish'&&tale('wash').complete&&!s.rootStory)return say('rootStory')
 if(id==='rushlight'&&journey.kits.fat&&!s.lightReply)return say('lightReply')
 if(id==='roots'&&s.rootsSee&&!s.waitBuyer)return say('waitBuyer','waitBuyer2','waitBuyer3')
 if(!s[g.chat[0]])return say(...g.chat)
 if(g.more&&!s[g.more[0]])return say(...g.more)
 if(!s[g.contact])return say(g.contact)
 g.gaze=time+1.24;g.greet=time
 if(!s[g.key+'@today'+journey.day]){
    s[g.key+'@today'+journey.day]=true
    return say(g.contact)
 }
}
function atTheMarket(dt,moving){
 for(let g of smallVendors){
   const {u,v,y}=g.stand
   if(dist(u,v)>6.67)continue
   if(g.key==="chandler")presentWick(u,v)
   if(z>v+.63&&dist(u,v)<4.18)offerGoods(g)
   if(journey.day===2||!moving||listening()||time<ambientDue||escortActive()||inYard||dist(u,v)>5||journey.session<12||!inView(u,v,.66))continue
   const c={breadstall:'breadCall',roots:'rootsCall',marketfish:'fishCalls',chandler:'wickCall'}[g.key]
   if(c&&!journey.comments[c]&&murmur(c))journey.comments[c]=true
 }
 if(dist(121,49)<4.28&&z>49.62)offerGoods(locals.dinah)
 if(journey.day!==2&&!journey.comments.wickFish&&!listening()&&time>=ambientDue&&dist(121,59.5)<6.3){
    if(murmur('wickFish')){
      journey.comments.wickFish=true;converse('wickBoth','wickBoth2')
    }
 }
 seeMarketNotice()
}

