// A light is a candle inside a tinned-iron case. The handle sits in a
// hook or a hand. Each translucent horn panel warms towards the candle.
// The bell stays on the same post but has a separate arm and a plaited pull.
const hornFrame=new T.MeshStandardMaterial({color:0x584632,roughness:.506,metalness:.44,map:texture('rock_face_03Diffuse')})
const turnedIron=new T.MeshStandardMaterial({color:0x574a3e,metalness:.357,roughness:.428})
function hornBox(lamp){
 const cut=groupAt(lamp)
 const r=.093
 const top=vessel([[.023,.121],[.107,.121],[.113,.124],[.115,.131],[.11,.136],[.059,.168],[.056,.184],[.062,.186],[.063,.193],[.054,.196],[.043,.201],[.019,.204],[0,.206]],32)
 const base=vessel([[0,-.134],[.091,-.134],[.092,-.138],[.102,-.138],[.108,-.134],[.107,-.128],[.103,-.123],[.103,-.107],[.097,-.101],[.072,-.101],[.061,-.095],[0,-.094]])
 bit(cut,top,turnedIron,0,0,0,1,1,1)
 bit(cut,base,turnedIron,0,0,0,1,1,1)
 bit(cut,vessel([[.083,.119],[.093,.116],[.097,.101],[.1,.099],[.101,.096],[.094,.093],[.094,.082],[.087,.077]]),hornFrame,0,0,0,1,1,1)
 for(let k=0;k<6;k++){
    const t=k*PI/3
    const root=groupAt(cut)
    root.rotation.y=t
    bit(root,cube,turnedIron,0,.01,.091,.011,.226,.011)
    bit(root,cube,hornFrame,0,-.048,.096,.008,.102,.005)
    for(let i=0;i<4;i++){
       const theta=t+i*PI/12
       const dot=bit(cut,knobShape,hornFrame,.056*sin(theta),.176,.056*cos(theta),.0056,.0057,.001)
       dot.rotation.y=theta
    }
 }
 spoolCable(cut,[[-.015,.193,0],[-.016,.212,0],[-.052,.263,0],[-.041,.307,0],[0,.32,0],[.041,.307,0],[.052,.263,0],[.016,.212,0],[.015,.193,0]],.0066,turnedIron,33)
 bit(cut,cube,hornFrame,.041,.094,.087,.014,.014,.028)
 bit(cut,cube,hornFrame,.041,-.087,.087,.014,.014,.028)
 for(let h of [-.101,.112,.136]){
   const ring=bit(cut,new T.TorusGeometry(h>.12?.113:.097,.004,5,29),hornFrame,0,h,0,1,1,1)
   ring.rotation.x=HALF
 }
 const mist=new T.MeshStandardMaterial({color:0xb49763,transparent:true,depthWrite:false,roughness:.427,opacity:.674,emissive:0xff902b})
 const panes=bit(cut,new T.CylinderGeometry(r,r,.221,6,1,true),mist,0,.006,0,1,1,1)
 panes.castShadow=false
 const light={value:.01}
 mist.onBeforeCompile=s=>{
    s.uniforms.candleLight=light
    s.vertexShader='varying vec2 horn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n horn=uv;')
    s.fragmentShader='varying vec2 horn; uniform float candleLight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       float grit=fract(sin(dot(floor(horn*vec2(130.,60.)),vec2(5.646,74.16)))*232.263);
       float warm=1.-abs(sin(horn.x*18.849));
       float lumen=exp(-17.*pow(abs(horn.y-.447),2.))*(.6+.48*grit)*(1.56-.921*warm);
       totalEmissiveRadiance=vec3(1.,.346+.151*lumen,.071+.067*lumen)*candleLight*(.43+2.15*lumen);
       diffuseColor.a=.721+.12*grit;
    `)
 }
 bit(cut,coinShape,0xe6d7b5,0,-.065,0,.019,.081,.019)
 bit(cut,coinShape,0x211913,0,-.019,0,.0021,.016,.0021)
 const flame=bit(cut,vessel([[0,0],[.012,.009],[.013,.023],[.006,.036],[0,.053]],13),new T.MeshBasicMaterial({color:0xffedd0}),0,-.018,0,1,1,1)
 flame.castShadow=false
 for(let m of [turnedIron,hornFrame])joinByMaterial(cut,m)
 cut.traverse(o=>o.castShadow=false)
 lamp.userData.lit=light;lamp.userData.flame=flame
 lamp.userData.cut=cut
 return cut
}
function fixedLamp(l){
 const metal=turnedIron
 const arm=groupAt(S,l.position.x,l.position.y,l.position.z)
 const base=l.position.x===-18
 if(base){l.position.x-=.266;l.position.z-=.24}
 arm.position.copy(l.position)
 arm.rotation.y=base?-HALF:0
 bit(arm,cube,metal,0,.381,-.09,.038,.034,.414)
 bit(arm,cube,metal,0,.3,0,.018,.171,.016)
 bit(arm,cube,metal,0,.269,0,.027,.018,.043)
 spoolCable(arm,[[0,.121,-.215],[0,.287,-.054],[0,.34,.104],[0,.398,.074],[0,.415,.039]],.015,metal,31)
 bit(arm,knobShape,metal,0,.41,.031,.015,.015,.015)
 joinByMaterial(arm,metal)
 sceneryTiles.push({o:arm,u:arm.position.x,v:arm.position.z,r:66})
 return arm
}
function crownBell(){
 const metal=turnedIron
 const support=groupAt(S,-18,3.872,61.4)
 bit(support,cube,metal,0,.083,-.108,.053,.053,.672)
 spoolCable(support,[[0,-.306,-.391],[0,-.35,-.321],[0,-.176,-.092],[0,.045,.156],[0,.124,.214]],.016,metal,32)
 bit(support,rigSpar,metal,0,.028,.008,.014,.105,.018)
 bit(support,knobShape,metal,0,.103,.219,.026,.026,.026)
 for(let k of [-1,1]){
   bit(support,cube,metal,.049*k,.039,0,.02,.098,.049)
   bit(support,knobShape,metal,.055*k,.01,0,.016,.016,.016)
 }
 joinByMaterial(support,metal)
 const bronze=bellBody.material
 bronze.color.setHex(0xad8245)
 bronze.map=texture('rock_face_03Diffuse')
 bronze.normalMap=texture('rock_face_03nor_gl');bronze.normalScale.set(.152,.152)
 bronze.roughness=.459;bronze.metalness=.293
 const edge=new T.MeshStandardMaterial({color:0xbd8a43,metalness:.451,roughness:.414})
 for(let [h,r]of [[-.269,.215],[-.279,.222],[-.083,.17],[-.096,.173],[-.036,.148]]){
   bit(bellMount,new T.TorusGeometry(r,.0045,6,52),edge,0,h,0,1,1,1).rotation.x=HALF
 }
 const pin=groupAt(bellMount)
 bit(pin,rigSpar,metal,0,-.238,0,.014,.363,.014)
 bit(pin,knobShape,metal,0,-.283,0,.047,.053,.048)
 bit(pin,new T.TorusGeometry(.03,.006,7,21),metal,0,-.437,.004,1,1,1)
 cable(pin,[[0,-.402,0],[-.007,-.643,-.006],[.01,-.91,.004],[.003,-1.117,.006]],.0134,0xb69561,64)
 const pull=vessel([[0,.098],[.039,.083],[.04,.071],[.028,.056],[.032,.039],[.049,-.012],[.046,-.036],[.052,-.052],[.051,-.067],[.032,-.073],[0,-.083]],19)
 bit(pin,pull,paintedPlank(0x956945),0,-1.154,0,1,1,1)
 for(let h of [-.069,-.048,.051,.087])
   bit(pin,new T.TorusGeometry(h>0?.034:.05,.003,5,28),edge,0,-1.154+h,0,1,1,1).rotation.x=HALF
 joinByMaterial(pin,metal);joinByMaterial(pin,edge);bellMount.remove(pin)
 joinByMaterial(bellMount,edge);bellMount.add(pin)
 movingShadows(bellMount)
 return pin
}
let tailorWatchGeometry
function walkingLight(g,i){
 const arm=fittedArm([new V(-.018,.762,-.104),new V(-.013,.617,-.143),new V(.023,.486,-.144),new V(.023,.486,-.144)],
   new V(1,.214,.038),new V(-.365,-.614,-.424))
 arm.mask=`
    float zone=tailored;
    float lower=1.-smoothstep(.568,.675,position.y);
    float pinch=0.;
 `
 arm.key='watch-coat'
 arm.trim=geometry=>tailorWatchGeometry??=freeCoatSleeve(geometry,true)
 if(g===guards[2]||g===guards[3])listSleeve(arm)
 if(g===guards[2]||g===guards[3]){
    const boy=g===guards[3]
    arm.key+=boy?'-junior':'-senior'
    arm.lineCoat=s=>watchClothes(s,boy)
    g.rolling=true
    g.light.userData.reader=g
 }
 g.lookDown=g.rollTurn=g.closeLamps=g.tug=0
 g.height=g===guards[3]?1.734:1.825+.021*sin(2.6*i)
 g.lift=g.armWalk=0
 g.pace=animateFigure(g.group,'watch',{h:g.height,tint:[0x94796a,0xbdd0e4,0xddc8a6,0x98a3a6,0xc6c5a5][i],sleeve:arm})
 g.arm=arm;g.index=i;g.role="watch"
 softSpot(g.group,0,0,1.35,1.137,.039,.874)
 g.aim=new V();g.axis=new V()
 g.bend=watchWrist(g)
 if(g===guards[2]||g===guards[3])g.listHand=holdList(g,g===guards[3])
}
function watchBearer(g,walk,dt){
 const searching=g.mode!=='walk'
 const challenge=g===challenged
 const looking=g.alert>.061||challenge
 const atPaper=!walk&&g.reliefWalk&&changingWatch.stage==='paper'
 g.lift+=((looking?.941:atPaper?(g===guards[3]?.936:.676):searching?.643:.082)-g.lift)*clamp(dt*5.34)
 const turning=g.rolling?followRoll(g,dt,atPaper,looking):0
 const glimpse=looking?normTurn(Math.atan2(x-g.x,z-g.z)-g.yaw):atPaper?turning:.37*sin(time*.941+g.index)
 g.pace(g.stride,walk?1:0,glimpse,activeFace===g||challenge&&roleOf(voiceId)===(g===guards[3]?'relief':'watch'),0,null,voiceShape,g.lookDown)
 // Keep the tail of a step when a sentry stops to address someone.
 g.armWalk+=clamp((walk?1:0)-g.armWalk,-dt*4.938,dt*5.648)
 const swing=g.armWalk*cos(g.stride*.983)
 const h=.531+.218*g.lift+.011*swing+.003*cos(time*2.69)
 const forward=.197+.047*g.lift+.024*g.armWalk*sin(g.stride)-.101*g.tug
 const side=-.198+.044*g.lift-.008*sin(time*1.74)-.127*g.tug
 g.aim.set(forward,h,side)
 g.axis.set(1,.204+.65*g.lift,.034*swing).normalize()
 g.bail.position.set(-side*g.height,h*g.height+.017,forward*g.height)
 g.bail.rotation.set(.019*sin(1.683*time+g.index)+.163*swing-.063*g.lift,-.341,.072*sin(2.14*time),'ZXY')
 g.bend()
 g.listHand?.tick(g,walk,dt)
}
function lightWatch(){
 for(let [i,[l,p]] of lamps.entries()){
   const level=phase<2||phase===2&&l.userData.across?smooth((night-.151)/.699):0
   const wick=level*(1+.035*sin(time*5.6+i)+.036*cos(time*15.661+i*2)+.022*sin(time*9+i*.173))
   const {lit,flame,halo}=l.userData
   if(!lit)continue
   flame.visible=level>=.064
   flame.rotation.z=.196*cos(time*3.463+i)
   lit.value=wick
   if(halo)halo.material.opacity=wick*.593
   l.intensity=wick*p*.781*(1-.309*(l.userData.reader?.closeLamps||0))
 }
}
for(let [l] of lamps){
  hornBox(l)
  if(l.parent===S)fixedLamp(l)
}
const bellTongue=crownBell()
const savedWalkSeed=seed
guards.forEach(walkingLight)
seed=savedWalkSeed
