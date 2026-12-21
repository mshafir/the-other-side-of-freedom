
// Hoisting, pressing and making new casks. Grain sacks use the same
// winding cord and folded, narrow neck, but each is sewn a little differently.
// One coarse weave for both the open sacks on the scale and the full ones
// waiting for the hoist. Compress the ribs near the tie, leave the cloth taut
// at the belly and let the grain slump to one side when it's set down.
function sackCloth(set,k,open=false,hung=false){
 const stitch=surface('rough_linen',[0xb19873,0xcabc9d,0xb7a684][abs(k)%3])
 stitch.side=T.DoubleSide
 stitch.vertexColors=true
 stitch.normalScale.setScalar(1.16)
 const profile=open?
    [[0,0],[.144,.003],[.196,.026],[.227,.111],[.231,.247],[.21,.336],[.191,.388],
     [.203,.437],[.204,.451],[.194,.457],[.188,.446],[.179,.404],[.162,.347],[0,.332]]:
    [[0,.003],[.173,.007],[.262,.024],[.302,.113],[.324,.269],[.314,.384],[.302,.517],
     [.262,.632],[.179,.714],[.104,.77],[.083,.801],[.102,.841],[.135,.883],[.139,.911],
     [.132,.913],[.102,.876],[.04,.85],[0,.844]]
 const path=new T.CatmullRomCurve3(profile.map(([r,y])=>new V(r,y,0)))
 const m=open?48:56,n=open?48:54
 const wall=new T.LatheGeometry(path.getPoints(n),m)
 const p=wall.attributes.position,uv=wall.attributes.uv,colors=[]
 const phase=k*2.369
 const seam=[[],[]]
 for(let j=0;j<p.count;j++){
    let u=p.getX(j),v=p.getZ(j),y=p.getY(j)
    const a=uv.getX(j)*tau,f=open?y*2:y
    const flat=smooth(f*9),tie=open?0:smooth((f-.451)*3.01)
    const edge=smooth((f-(open?.59:.785))*8.04)
    const rim=sin(6*a+phase)+.56*sin(11*a+.537*phase)
    const point=a+.042*sin(phase+f*7.228)
    const pucker=sin(point*13+phase)+.713*cos(point*19-1.7*phase)
    const roll=f-.151-.032*sin(2*a-1.168*f+phase)-.061*cos(3*a+f+phase)
    const folds=.087*Math.exp(-168*roll*roll)*cos(44.1*roll)
        +.039*sin(3*point+phase)+.041*sin(5*a+.727*f-k)+.022*cos(8*point+6.151*f)
        +(.011+tie*.094+edge*.036)*pucker+.018*rim*edge
    const ridge=Math.pow(abs(sin(a)),77)
    const w=1+folds+.033*ridge
    const push=(open?.019:hung?.032:.106)*sin(.913*k)*(1-f)
    const ht=Math.max(0,y+flat*((open?.007:.014)*rim*edge+.0062*sin(3*a+k+f)*flat))
    p.setXYZ(j,u*w+push,ht,v*w*(open?1.026:1.097))
    const grit=.071*sin(6.163*a+f*5.1+k)+.042*sin(a*8.913-.33*k+f*21.8)
    const rub=(.579+.38*smooth(f*4))*(.97+grit+folds*.972-.26*ridge)*(1-.333*tie*(1-edge))
    colors.push(rub,rub*(.872+.128*flat),rub*(.71+.29*flat))
    if((abs(uv.getX(j)-.25)<.0001||abs(uv.getX(j)-.75)<.0001)&&y>.014&&f<(open?.886:.783)&&j%(n+1)<n*.74){
       seam[+(u>0)].push([p.getX(j)+.003*Math.sign(u),ht,p.getZ(j)])
    }
    uv.setXY(j,(open?.922:1.307)*a/tau,ht*.865+.624*sin(phase))
 }
 wall.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 wall.computeVertexNormals()
 bit(set,wall,stitch,0,0,0,1,1,1)
 for(let v of seam)if(v.length>2)spoolCable(set,v,.00336,0x9c845d,28)
}
function grainBag(parent,x,h,z,k=0,hung=false){
 const sack=groupAt(parent,x,h,z)
 sackCloth(sack,k,false,hung)
 for(let j of [-1,0,1])loopAt(sack,0,.8+.011*j,0,.098,.0087,0x775237)
 railLine(sack,t=>[.089*sin(t*4),.806-.022*sin(t*tau),.103+.062*sin(t*PI)],.009,0x99764f)
 railLine(sack,t=>[.013-.071*t,.799-.241*t,.121+.173*t+.011*sin(t*tau)],.0075,0x806041)
 sack.rotation.y=.571*sin(k*8.24)
 return sack
}
function sackHoist(set,{scene,board,contact,block}){
 const beam=0x725338,stand=0xa1784d
 // A joisted upper floor, a trap for the hoist and a bolted frame
 // crossed by knee braces, with a simple hand line.
 for(let i=-5;i<6;i++){
   let x=i*.866
   if(i!==-2&&i!==-3)board(x,2.851,-2.813,.857,.104,2.253,0xa88763,'old_planks_02')
 }
 // Bracket the gear spindle and bed the waterwheel shaft.
 board(2.742,3.285,-.332,.423,.192,1.476,beam)
 board(2.718,3.173,.016,.413,.197,.349,0x5d422d)
 board(2.718,3.497,-.972,.199,1.402,.181,beam)
 board(2.722,3.64,-1.703,.179,1.881,.168,beam).rotation.x=-.891
 board(2.151,.662,.021,.253,1.321,.266,beam)
 board(2.138,1.204,.01,.421,.24,.498,beam)
 block(2.156,.027,.423,.496)
 for(let s of [-1.367,1.314,4.196,-4.23]){
    board(s,1.445,-2.31,.189,2.886,.209,beam)
    board(s,2.686,-2.803,.166,.237,2.265,beam)
    for(let j of [-1,1]){
       if(abs(s+.728*j)>4.67)continue
       board(s+.359*j,2.257,-2.324,.117,1.043,.143,stand).rotation.z=-.819*j
    }
    block(s,-2.334,.268,.341)
    contact(s,-2.363,.889,.967)
 }
 board(.121,2.681,-2.27,9.644,.216,.224,beam)
 // Spout from the bin to a sloping shoe.
 const hopper=groupAt(set,.466,1.813,-3.079)
 const cone=vessel([[.091,-.317],[.895,.504],[.862,.561],[.076,-.236]],4)
 bit(hopper,cone,paintedPlank(0xaa7547),0,.017,0,1,1,1).rotation.y=PI/4
 for(let s of [-1,1]){
   board(.466+.704*s,1.183,-2.819,.124,2.371,.113,stand)
   board(.467,1.546,-3.034+.264*s,1.63,.111,.103,beam)
   board(.466+.644*s,2.364,-3.079,.087,.137,1.387,beam)
   board(.466,2.377,-3.075+.636*s,1.277,.124,.084,beam)
 }
 board(.466,2.64,-3.147,.269,.535,.347,stand)
 board(.366,1.357,-3.078,.238,.341,.165,beam).rotation.z=-.379
 board(.11,1.252,-2.951,.88,.073,.298,stand).rotation.z=.37
 for(let s of [-1,1])board(.127,1.313,-2.951+s*.142,.861,.12,.033,beam).rotation.z=.371
 const grey=surface('rock_face_03',0xb7ae93)
 for(let y of [.419,.746])bit(set,coinShape,grey,-.269,y,-2.982,.804,.317,.804)
 for(let y of [.294,.579,.868])loopAt(set,-.269,y,-2.982,.806,.024,0x564a3a)
 board(-.237,.147,-2.977,1.768,.251,1.713,0x725133)
 block(.019,-2.933,2.389,1.867);contact(.01,-3,4.241,2.945)
 lineBrake(set,-2.148,3.371,-1.994,.139,.369)
 board(-2.151,3.759,-2.025,.134,.751,.131,beam)
 threadLine(set,-2.226,3.244,-2.074,-2.926,1.178,-2.717,.021,0x745338)
 const a=-2.117
 const horse=groupAt(scene,a,3.004,-1.965)
 threadLine(horse,0,0,0,0,-1.31,0,.024,0xb48b56)
 for(let i=0;i<9;i++)loopAt(horse,0,-1.158-.021*i,0,.038,.012,0x856135)
 const hook=loopAt(horse,0,-1.402,0,.107,.019,0x40382d,1.71*PI)
 hook.rotation.set(0,.79,-1.629)
 grainBag(horse,0,-2.344,0,7,true)
 joinStillLife(horse)
 block(a,-1.967,.853,.856);contact(a,-1.966,1.281,1.468)
 for(let i=0;i<6;i++){
   let x=1.82+.584*(i%4),z=-2.643-.61*Math.floor(i/4)
   const bag=grainBag(set,x,2.901,z,i)
   bag.scale.setScalar(.931+.091*cos(i))
 }
 let last=0
 scene.userData.shopMotion=(t,b)=>{
    const dt=Math.min(.077,Math.max(0,t-last));last=t
    const turning=millSpeed(tale('grist'),dt)
    if(turning)b.turnGears(dt*turning)
    horse.rotation.z=.034*sin(t*.931)+.013*sin(t*.612)
    horse.rotation.x=.023*cos(t*1.611)
    horse.rotation.y=.24*sin(t*.59)
 }
}
function oakRims(set,{board,block,contact}){
 const chestnut=0xa67b4a
 board(0,1.74,-3.627,3.336,.136,.274,0x6d4929)
 for(let s of [-1,1])board(s*1.416,1.038,-3.526,.154,2.121,.172,0x905d36)
 for(let j=0;j<3;j++){
   const x=(j-1)*1.074
   const root=groupAt(set,x,1.668-.172*(j%2),-3.36)
   for(let i=0;i<4;i++){
      const radius=.324+.042*i
      // Cut separate felloes. Their saw marks and flat ends are visible.
      const arc=new T.BoxGeometry(1,1,1,3,28,2)
      const pos=arc.attributes.position
      for(let k=0;k<pos.count;k++){
        const x=pos.getX(k),a=pos.getY(k)*(1.41+.036*i)
        const r=radius+.107*x
        pos.setXYZ(k,r*cos(a),r*sin(a),pos.getZ(k)*.073)
      }
      arc.computeVertexNormals()
      const rim=bit(root,arc,surface('weathered_planks',i===3?0x9d632e:i%2?0xdfaf7b:0xa57647),0,.127,.079*i,1,1,1)
      rim.rotation.z=PI*.5+.309*sin(.641*i+j)
      rim.rotation.x=.153
   }
   threadLine(root,0,.392,-.367,0,.392,.314,.039,0x815734)
   board(x,2.018,-3.65,.129,.584,.158,0x775235)
 }
 // Straight-grained spoke stock and hubs are racked separately.
 for(let h of [.21,.681,1.067])board(0,h,-3.368,3.118,.078,.773,0x835331)
 for(let i=0;i<4;i++){
    const x=-1.218+i*.812
    for(let k=0;k<5;k++){
       let h=.298+.072*k
       board(x,h,-3.312,.657,.056,.364,chestnut).rotation.y=.163*cos(k*7+i)
    }
 }
 for(let i=0;i<7;i++){
    let x=-1.24+i*.412
    const h=groupAt(set,x,.895,-3.426)
    h.rotation.y=.18*sin(i*4.382)
    const part=vessel([[.052,-.236],[.098,-.238],[.126,-.184],[.151,-.057],[.151,.088],[.119,.175],[.104,.236],[.048,.24],[.049,-.242]],26)
    bit(h,part,surface('weathered_planks',chestnut),0,0,0,1,1,1).rotation.x=HALF
    for(let s of [-1,1])loopAt(h,0,0,.177*s,.119,.012,0x3f3129).rotation.x=0
 }
 block(0,-3.343,3.14,1.13);contact(0,-3.417,5.016,1.665)
 for(let i=0;i<88;i++){
    const r=.014+.016*abs(sin(41.412*i))
    const shaving=new T.TorusGeometry(r,.004,5,11,PI*.91+.653*sin(i))
    const piece=bit(set,shaving,i%3?0xd4a365:0xbe8e4f,.823+1.62*sin(44.61*i),.014,-1.843+.749*cos(51.034*i),1,1,1)
    piece.rotation.set(1.169,.324*sin(i),i*11.715)
 }
}


function coopOnEnd(set,u,y,v,h=1,opened=true){
 const oa=groupAt(set,u,y,v)
 const staveGeometry=new T.BoxGeometry(1,1,1,3,12,1)
 const pos=staveGeometry.attributes.position
 for(let j=0;j<pos.count;j++){
   const t=pos.getX(j),q=pos.getY(j)+.5,z=pos.getZ(j)
   const a=t*.278,r=.325+.073*sin(PI*q)+.029*z
   pos.setXYZ(j,r*sin(a),q,r*cos(a))
 }
 staveGeometry.computeVertexNormals()
 const stock=timberFrame(oa,surface('weathered_planks',0xc08b51),staveGeometry)
 for(let i=0;i<22;i++){
    if(opened&&i>12&&i<21)continue
    const f=i*tau/22
    stock.add(0,0,0,1,1+.013*cos(11.31*i),1,0,f,0,[0xe5dbcb,0xf3e3d9,0xffffff][i%3])
 }
 stock.end()
 for(let y of opened?[.141,.24]:[.075,.231,.793,.925]){
    const r=.346+.074*sin(y*PI)
    bit(oa,vessel([[r-.011,-.027],[r,-.024],[r+.005,.021],[r,.027],[r-.011,.026],[r-.011,-.028]],32),opened?0x754629:0x403632,0,y,0,1,1,1)
 }
 bit(oa,coinShape,surface('old_planks_02',0xb28256),0,.078,0,.326,.048,.326)
 if(!opened)bit(oa,coinShape,surface('old_planks_02',0xb28256),0,.921,0,.33,.046,.33)
 oa.scale.setScalar(h)
 oa.rotation.y=.331
 return oa
}
function coopStaveHoop(set,x,y,z,r,k){
 const hoop=groupAt(set,x,y,z)
 const layer=bit(hoop,vessel([[r-.009,-.028],[r+.007,-.028],[r+.01,.028],[r-.007,.029],[r-.009,-.028]],48),
      surface('weathered_planks',k%2?0xb8864c:0x866339),0,0,0,1,1,1)
 for(let i=0;i<4;i++){
   const t=.035*i-.077
   const tie=loopAt(hoop,r*sin(t),0,r*cos(t),.029,.005,0x926633)
   tie.rotation.set(0,HALF+t,0)
 }
 hoop.rotation.set(HALF,.23*sin(k),-.53*cos(k*7.1))
 return hoop
}
function coopersStock(set,env){
 const {board,block,contact}=env
 // The workshop is also where the player sees the full-sized version
 // of the casks rolling down the ways next door.
 board(-.176,2.164,-3.662,3.229,.218,.119,0x70513a)
 for(let i=0;i<3;i++){
    const x=-1.116+i*1.003
    board(x,2.163,-3.402,.067,.086,.702,0x87583d)
    for(let j=0;j<5;j++){
       const r=.312+.026*j
       coopStaveHoop(set,x,2.184-r,-3.561+j*.094,r,j+i)
    }
    board(x-.009,1.921,-3.412,.064,.597,.071,0x72502e).rotation.x=.82
 }
 for(let i=0;i<3;i++){
    let x=-1.182+.937*i,z=-3.169+.117*sin(i*6)
    const c=coopOnEnd(set,x,0,z,1.036+.156*cos(7.57*i),i!==0)
    c.rotation.y=-.294+i*1.16
    contact(x,z,1.856,1.754)
 }
 block(-.234,-3.173,3.031,1.242)
 for(let i=0;i<9;i++){
    const x=1.526+.316*i
    const length=2.367+.407*sin(i*4.847)
    board(x,.47*length,-3.221,.291,length,.091,0xa57843).rotation.set(-.28,.092,-.127)
 }
 block(2.894,-3.231,2.974,1.126)
}
function pressShed(set,env){
 const {board,block,contact}=env
 // A sloped floor under the reserve press. The reconstruction uses the
 // layered cheese and wooden screw familiar from the player's workbench.
 for(let s of [-1,1]){
    for(let k of [-1,1])board(1.097*s,.426,-3.044+.489*k,.157,.872,.156,0x684731)
    board(1.152*s,1.487,-3.073,.209,2.979,.284,0x815634)
    board(1.144*s,2.329,-3.069,.223,.861,.165,0x855831).rotation.z=s*.788
    for(let y of [.904,2.531])board(s*1.143,y,-3.063,.262,.117,.315,0x433428)
 }
 board(0,2.654,-3.093,2.992,.338,.357,0x805134)
 for(let k=0;k<6;k++)board(0,.734,-3.706+k*.263,2.611,.154,.266,0x603e2b)
 for(let s of [-1,1])board(1.074*s,.531,-3.148,.174,.184,1.634,0x583f29)
 for(let i=0;i<4;i++){
   const height=.835+i*.141
   board(0,height,-3.057,1.572,.051,1.149,0xba834e).rotation.y=.026*cos(i)
   const mash=new RoundedBoxGeometry(1.479,.139,1.087,3,.11)
   bit(set,mash,surface('rough_linen',i%2?0xab754b:0xd3ab74),.027*sin(i),height+.079,-3.058,1,1,1)
 }
 board(0,1.446,-3.041,1.7,.166,1.233,0x88542c)
 board(0,1.568,-3.079,.859,.123,.578,0x5c381f)
 bit(set,coinShape,surface('weathered_planks',0x7a4f2d),0,2.475,-3.073,.164,1.736,.166)
 railLine(set,t=>[.166*cos(t*tau*18),1.652+1.603*t,-3.073+.166*sin(t*tau*18)],.029,0x86562f,287)
 board(0,3.097,-3.077,2.511,.112,.118,0x99643a).rotation.y=.298
 for(let s of [-1,1])board(s*1.127,1.057,-2.855,.137,.238,.256,0x372919)
 block(0,-3.037,2.979,1.621);contact(0,-3.045,4.411,2.897)
 // The trough drains into a stave tub.
 const tub=coopOnEnd(set,-1.186,.003,-1.971,.671,false)
 block(-1.186,-1.971,.558,.553);contact(-1.202,-1.96,1.371,1.437)
 for(let s of [-1,1])board(-1.186+s*.091,.793,-2.268,.036,.084,.705,0x6e4c30).rotation.x=.207
 board(-1.188,.759,-2.253,.177,.051,.735,0x765235).rotation.x=.216
 // These are the same scanned apples as the fruit stall, considerably
 // smaller than the fruit seen high overhead in the picking game.
 const apple=stockShapes.apples
 const batch=stallStock.find(s=>s.wares==='apples')
 const g=batch?.goods?.userData?.plainShape||apple?.geometry||appleShape
 const dim=g===appleShape?new V(.192,.184,.19):g.boundingBox.getSize(new V())
 const skin=new T.MeshStandardMaterial({map:fruitBump,roughness:.419})
 if(apple)applyGroceryMap(skin,apple,'apples')
 const fruit=timberFrame(set,skin,g)
 const grades=[0xff6338,0xf1c95e,0xc6391a,0xcb8c3b,0xf68d36,0xcbc574,0xc43113]
 const windfall=(x,h,z,i,r,low=false)=>{
    const scale=1+.091*sin(i*4.927)
    const tint=new T.Color(grades[i%grades.length]).multiplyScalar((low?.855:1.19)+sin(18.66*i)*.214)
    fruit.add(x,h,z,2*r*scale/dim.x,1.953*r/dim.y,2*r*scale/dim.z,sin(i*6.877),i,i*.941,tint)
 }
 for(let i=0;i<3;i++){
    const x=1.61+i*.718,z=-2.224+.309*cos(i*2)
    bushel(set,x,0,z,.349)
    // Stack in offset layers, leaving a few gaps.
    for(let j=0;j<47;j++){
       const a=tau*j*.618+.11*i,r=.295*Math.sqrt(j/47)
       const y=.381-r*.394
       windfall(x+r*sin(a),y,z+r*cos(a),j+i*67,.043)
       if(j<34)windfall(x-r*cos(a),y-.077,z+r*sin(a),j+i*97,.044,true)
    }
    block(x,z,.707,.694)
 }
 const scatter=[]
 for(let i=0;i<55&&scatter.length<17;i++){
    const x=1.777+1.146*sin(i*2.213),z=-1.234+.459*cos(i*.647)
    if(hypot(x-1.304,z+1.202)<.377||hypot(x-1.61,z+1.915)<.386||
        scatter.some(([u,v])=>hypot(u-x,v-z)<.105))continue
    scatter.push([x,z])
    const r=.047+.006*cos(2.2*i)
    windfall(x,r*.935,z,i,r)
    softSpot(set,x,z,.16,.153,.006,.846)
 }
 fruit.end()
}
function ladeDoors(set,{board,contact,block,scene}){
 const red=0x703d2b
 // A line of outdoor light leaking under the loading doors and at
 // the meeting rails. Leave the actual entrance in its own light.
 board(0,1.532,-3.749,3.672,3.072,.097,0x251911)
 const edge=new T.MeshBasicMaterial({color:0xffdca2})
 for(let i of [-1,1]){
   for(let j=0;j<6;j++){
      const x=(j+.5)*.283*i
      board(x,1.509,-3.635,.28,2.898,.106,j%2?0x825434:0x905a3a)
      if(j===1||j===4){
        bit(set,cube,edge,x+.1415,.987+(j%2)*.793,-3.595,.003,1.716,.009)
      }
   }
   for(let y of [.344,2.527]){
      board(i*.847,y,-3.537,1.682,.165,.094,0x6e482c)
      bit(set,cube,ironTone,i*1.324,y,-3.463,.846,.091,.072)
      for(let k=0;k<4;k++)bit(set,knobShape,0x56483d,i*(.988+k*.21),y,-3.416,.023,.023,.027)
   }
   board(i*1.779,1.579,-3.587,.156,3.179,.191,red)
   board(i*.846,1.451,-3.494,.123,2.488,.079,0x875332).rotation.z=i*.593
   const ring=loopAt(set,i*.126,1.265,-3.383,.093,.018,0x403226)
   ring.rotation.x=.47
   bit(set,knobShape,fireBrass,i*.123,1.346,-3.483,.047,.039,.083)
 }
 board(0,3.039,-3.573,3.803,.16,.211,0x673f2a)
 board(0,1.452,-3.319,3.701,.16,.134,0x614025)
 for(let i of [-1,1])bit(set,cube,ironTone,1.592*i,1.41,-3.383,.107,.268,.247)
 bit(set,cube,edge,0,1.628,-3.601,.008,2.691,.036)
 bit(set,cube,edge,0,.053,-3.598,3.36,.029,.041)
 const spill=new T.PointLight(0xffe0ac,2.037,2.168)
 spill.position.set(.746,.151,-3.398);scene.add(spill)
 block(.012,-3.554,3.809,.538)
 const gear=lineBrake(set,-1.406,3.102,-2.319,.133,.41)
 loopOfLine(set,-1.456,1.614,-3.217,.312,1.314,8)
 threadLine(set,-1.42,2.688,-2.317,-1.407,1.534,-3.276,.019,0xa47f4d)
 threadLine(set,-1.289,2.899,-2.247,-.913,.76,-2.66,.019,0x926b42)
 const hook=loopAt(set,-.931,.639,-2.677,.146,.019,0x332a23,PI*1.61)
 hook.rotation.set(0,.423,-1.571)
 for(let i=0;i<3;i++){
    const y=.139+.27*i
    const bale=bit(set,new RoundedBoxGeometry(1.012,.276,.635,3,.081),surface('rough_linen',i%2?0x73624a:0xc09c62),-.918,y,-2.691,1,1,1)
    for(let s of [-1,1]){
       railLine(set,t=>[-.914+.289*s,y+.147*Math.tanh(4.31*cos(t*tau)),-2.69+.32*Math.tanh(4.31*sin(t*tau))],.014,0x6f4d2d,24,true)
    }
 }
 block(-.913,-2.691,1.054,.671);contact(-.92,-2.711,2.038,1.373)
}

