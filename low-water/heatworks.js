
// All distances are in room units. Dark firebricks are baked into the same
// batches as the walls. The bed of coals and hood make separate shadows.
function coalBed(set,env,a,h,b,r=.4,power=6,flames=true){
 const {scene,candles}=env
 const fire=groupAt(scene,a,h,b)
 const rock=firewoodShape()
 const ash=timberFrame(set,surface('rock_face_03'),rock)
 const live=timberFrame(fire,charcoalSkin(flames?1.22:.943),rock)
 for(let k=0;k<237;k++){
    const u=k*2.399969,rho=Math.sqrt(k/237)
    const x=cos(u)*r*rho,z=sin(u)*r*rho*.703
    const y=.086*(1-rho*rho)+.014*cos(u*24)
    const t=.53+.31*abs(sin(k*6.768))
    if(k%3&&k<191)live.add(x,y+.006,z,.069*t,.038*t,.067*t,cos(u),-k*.57,u)
    else ash.add(a+x,h+y,b+z,.085*t,.041*t,.064*t,k*.524,u,.69,[0x574f41,0xb6a695,0x413832,0x9c8270,0x28211b][k%5])
 }
 for(let i=0;i<5;i++){
    const angle=i*1.632
    const x=.363*r*cos(angle),z=.233*r*sin(angle)
    live.add(x,.081+.027*i,z,r*.563,.046,.053,.146,angle-.912,.138*sin(i))
 }
 ash.end()
 const hot=live.end()
 hot.castShadow=false
 fireSkin??=liveFire()
 const plume=groupAt(fire,0,.072,0)
 if(flames)for(let i=0;i<8;i++){
    const o=mesh(handPlane,fireSkin,plume)
    o.position.set(r*.456*cos(i*4.431),.124+.076*cos(i*7.131),r*.324*sin(i*3.92))
    o.scale.set(.46,.45+.152*sin(i*8.125),1)
    o.rotation.y=i*2.183
 }
 const glow=new T.Sprite(new T.SpriteMaterial({map:flameMap,color:0xff7a1f,
    transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending}))
 glow.scale.set(2.771*r,.424,1);glow.position.set(0,.098,.167);fire.add(glow)
 const light=new T.PointLight(0xff983b,power,4.17)
 light.position.set(.053,.273,.211)
 light.userData.power=power
 light.userData.heat=true
 fire.add(light);candles.push(light)
 return {fire,plume,glow,light,hot}
}
function woodStack(set,env,a,h,z,n=7,depth=.683){
 const raw=timberFrame(set,surface('bark_willow',0x685347),new T.CylinderGeometry(1,.93,1,9))
 const ends=timberFrame(set,new T.MeshStandardMaterial({roughness:.931}),new T.CylinderGeometry(.94,1,1,9))
 for(let j=0;j<3;j++){
    const span=n-j
    for(let i=0;i<span;i++){
       const x=a+(i-(span-1)*.5)*.186,y=h+.086+.157*j+.009*sin(i-j)
       const b=z+.057*sin(j*15+i*4.476),r=.089+.009*cos(i*8.12+j*13.8)
       raw.add(x,y,b,r,depth,r,HALF,0,i*3.12345)
       ends.add(x,y,b+depth*.5,r*.93,.007,r*.92,HALF,0,i*3.12345,[0xb08356,0xd29f67,0x946944][(i+j)%3])
       const angle=i+j*8.25
       threadLine(set,x,y,b+depth*.5+.005,x+.081*cos(angle),y+.079*sin(angle),b+depth*.5+.004,.0038,0x362b26)
    }
 }
 raw.end();ends.end()
}
function bakeHouse(back,fixtures){
 // Project the oven into the room. The same opening and brick floor are
 // visible from Hester's side and from the end of the peel.
 const rise=.793
 const set=groupAt(back,0,0,rise)
 const fire=groupAt(fixtures.scene,0,0,rise)
 const env={...fixtures,scene:fire,
   board:(x,h,z,...args)=>fixtures.board(x,h,z+rise,...args),
   block:(x,z,...args)=>fixtures.block(x,z+rise,...args),
   contact:(x,z,...args)=>fixtures.contact(x,z+rise,...args)}
 const {board,block,contact}=env
 const at=-.244,spring=1.32,r=.533
 const brick='brick_wall_04',stone='rustic_stone_wall'
 const color=0xac7854
 board(at,1.023,-4.07,2.754,2.046,.802,0x6f4738,brick)
 board(at,2.681,-4.146,2.59,1.094,.925,0xc09678,'worn_plaster_wall')
 block(at,-3.69,2.997,2.228);contact(at,-3.091,4.932,2.091)
 // The opening below keeps the next charge of dry wood off the floor.
 board(at,.486,-3.693,2.766,.974,.22,0x2b1c18,brick)
 board(at,.087,-3.151,2.824,.171,1.231,0x594333,stone)
 woodStack(set,env,at,.196,-3.154,8,.83)
 for(let s of [-1,1]){
   board(at+s*1.121,.492,-3.216,.576,.958,1.218,0x9a7854,stone)
   board(at+s*1.282,1.345,-3.177,.214,1.002,.954,0xb28a63,brick)
 }
 board(at,.997,-3.153,2.927,.167,1.389,0x92765d,stone)
 board(at,1.094,-3.246,2.705,.087,1.129,0x6b4432,brick)
 board(at,1.515,-3.742,1.301,.842,.071,0x1a120e,brick)
 // A real arch makes the inside readable when viewed from the end of the shelf.
 const arch=new T.Shape()
 arch.moveTo(-1.335,0);arch.lineTo(-r,0)
 arch.absarc(0,0,r,PI,0,true)
 arch.lineTo(1.335,0);arch.lineTo(1.335,.896);arch.lineTo(-1.335,.896);arch.closePath()
 const vault=new T.ExtrudeGeometry(arch,{depth:.968,bevelEnabled:false,curveSegments:23})
 bit(set,vault,surface(brick,0x966446),at,spring,-3.716,1,1,1)
 for(let s of [-1,1]){
    board(at+s*.938,1.227,-3.233,.81,.223,.951,0x9e7257,brick)
    board(at+s*(r+.091),1.213,-2.737,.205,.218,.124,0x753d2a,stone)
 }
 // Splayed heads. Blackened undersides. The key brick is slightly deeper.
 const lining=surface(stone,0x3c2a21)
 lining.side=T.DoubleSide
 skin(set,(u,v)=>[at+(r-.004)*cos(PI*u),spring+(r-.004)*sin(PI*u),-2.716-v*.982],34,2,lining,1.3,.716)
 for(let i=0;i<19;i++){
   const t=(i+.5)*PI/19,q=r+.093
   const width=PI*q/19
   board(at+q*cos(t),spring+q*sin(t),-2.765,.205+(i===9?.069:0),width-.007,.197,
        [0x945537,0x6b3926,0xb87d58,0x8e4d28][i%4],stone).rotation.z=t
 }
 board(at,2.717,-3.277,2.641,1.182,.874,0xe2cb9b,'worn_plaster_wall')
 board(at,2.159,-3.167,2.782,.129,1.056,0xb68b65,brick)
 board(at,2.261,-3.158,2.863,.078,1.126,0x90614a,brick)
 const heat=coalBed(set,env,at+.186,1.138,-3.376,.306,1.854,false)
 heat.light.position.set(.081,.183,.179)
 heat.glow.material.opacity=.234
 // A peel with a bevel, a scuffle and two rakes.
 for(let i=0;i<3;i++){
   const x=1.681+i*.286
   const end=x+.169+.174*i
   threadLine(set,x,.11,-2.388,end,2.582+i*.134,-2.765,.022,i?0x916e4d:0x704835)
   if(i){
     threadLine(set,x-.121,.09,-2.376,x+.131,.098,-2.375,.019,ironTone)
     for(let k=0;k<5;k++)threadLine(set,x-.108+.057*k,.094,-2.375,x-.115+.057*k,.009,-2.321,.012,ironTone)
   }else{
     bit(set,knobShape,0xb58851,x,.297,-2.355,.199,.302,.025).rotation.x=-.14
     board(x+.011,.219,-2.363,.335,.368,.047,0xb59062).rotation.x=-.14
   }
 }
 block(1.572,-2.683,1.066,.76)
 stockBread(back,fixtures)
}
function stockBread(set,{board,block,contact}){
 // The house loaves on the battens are larger than the little ones in
 // the two mixed orders. All of them use the same crust.
 const shelf=-3.173
 const scan=stockShapes.loaves,dim=scan.geometry.boundingBox.getSize(new V())
 const tray=timberFrame(set,new T.MeshStandardMaterial({map:scan.map,normalMap:scan.normalMap,roughness:.83}),scan.geometry)
 for(let d of [-1,1])for(let s of [-1,1])board(shelf+.972*d,1.221,-3.357+.33*s,.082,2.444,.091,0x775433)
 let n=0
 for(let y of [.344,.808,1.272,1.736,2.2]){
   for(let i=0;i<5;i++)board(shelf,y,-3.358+(i-2)*.16,2.071,.056,.133,0xbe996c)
   for(let j=0;j<9;j++){
      const x=shelf-.74+j%5*.369,z=-3.204-Math.floor(j/5)*.325
      if(y===.808&&j===4||y===2.2&&j>3||y<1&&j%4===2)continue
      const s=1+.064*cos(n*3.147)
      tray.add(x,y+.031,z,.318*s/dim.x,.161/dim.y,.241*s/dim.z,0,.177*sin(7.41*n),0,[0xd2904b,0xb86831,0xe6a24c][n++%3])
   }
 }
 tray.end()
 block(shelf,-3.364,2.125,.812);contact(shelf,-3.346,3.48,1.733)
}


// A double-chamber bellows. The leather moves between the two fixed
// cheeks, with the nose of the tool as its hinge.
function shopBellows(env,set,x,y,z){
 const {board,scene,block}=env
 const bright=0xb58856
 const lips=groupAt(scene,x,y,z)
 const dark=surface('rough_linen',0x49271a)
 dark.side=T.DoubleSide
 function outline(u){
   const t=PI*2*u,a=(1-cos(t))*.5
   return [a*2.454,.535*sin(t)*(.495+.732*a)]
 }
 function boardEnd(holder,h){
   const form=new T.Shape()
   for(let i=0;i<=52;i++){
      const [x,z]=outline(i/52)
      if(!i)form.moveTo(x,z)
      else form.lineTo(x,z)
   }
   form.closePath()
   const plank=new T.ExtrudeGeometry(form,{depth:.034,bevelSize:.006,bevelThickness:.005,bevelSegments:1})
   bit(holder,plank,surface('weathered_planks',0xa67242),0,h,0,1,1,1).rotation.x=-HALF
   for(let i=0;i<72;i++){
      const [x,z]=outline(i/72)
      bit(holder,knobShape,i%3?0x392516:bright,x,h+.023,-z,.014,.014,.014)
   }
   for(let i of [.611,1.39,1.888])bit(holder,cube,0x553728,i,h+.047,0,.095,.066,i<1?.61:.897)
 }
 const fixed=groupAt(set,x,y,z)
 boardEnd(fixed,0)
 for(let s of [-1,1]){
    const g=groupAt(s<0?lips:fixed)
    const tip=groupAt(g)
    tip.rotation.z=.189*s
    boardEnd(tip,0)
    bit(tip,cube,0x835236,2.168,.023,0,1.008,.101,.081)
    const bag=(u,v)=>{
       const [x,z]=outline(u),edge=.056*sin(PI*2*v)*Math.sqrt(Math.max(0,x))
       return [x*(1-v*.016),x*v*s*.19+.02,z*(.974+edge+.022*cos(v*8*PI))]
    }
    skin(g,bag,52,18,dark,2.6,.451)
    for(let v of [.25,.5,.75])railLine(g,u=>bag(u,v),.011,0x4d2c1e,58,true)
    if(s<0)joinStillLife(g)
 }
 const pipe=bit(fixed,new T.CylinderGeometry(.057,.105,.724,16),ironTone,-.236,0,0,1,1,1)
 pipe.rotation.z=HALF
 for(let u of [.379,1.809]){
   board(x+u,.704,z,.106,1.439,.096,0x462f20)
   board(x+u,1.196,z,.117,.173,.98,0x745037)
   for(let s of [-1,1])board(x+u,1.395,z+s*.463,.088,.471,.082,0x503223)
 }
 board(x+1.175,.671,z,1.521,.103,.114,0x634022)
 const lever=groupAt(scene,x+1.688,2.603,z)
 const bar=bit(lever,coinShape,0x986639,.231,.021,.032,.033,2.454,.042)
 bar.rotation.z=HALF
 bit(lever,coinShape,0x372513,-.657,0,.017,.047,.267,.048).rotation.x=HALF
 bit(lever,cube,0x5a3921,-.843,-.067,.043,.239,.134,.144)
 board(x+1.688,2.935,z,.071,.701,.087)
 const line=bit(scene,pole,0x87623c,x+2.517,1.961,z,.012,1.669,.016)
 const tube=bit(scene,coinShape,0x9d7544,x+.687,2.039,z,.02,1.3,.02)
 bit(fixed,coinShape,0x72422a,.703,.304,0,.063,.118,.068)
 block(x+1.219,z,2.729,1.139)
 return (b)=>{
    lips.scale.y=1-.628*b
    lever.rotation.z=.086+.289*b
    const lower=y-.484*lips.scale.y
    const upper=2.614+.873*sin(lever.rotation.z)
    line.scale.y=upper-lower
    line.position.y=lower+line.scale.y*.5
    tube.scale.y=2.581-sin(lever.rotation.z)-1.497
    tube.position.y=1.497+tube.scale.y*.5
 }
}
function smithHouse(set,env){
 const {board,scene,block,contact}=env
 const a=.118,stone='rustic_stone_wall',brick='brick_wall_04'
 board(a,.411,-3.219,2.876,.869,1.289,0x796046,stone)
 board(a,.833,-3.173,3.018,.162,1.374,0x6c5140,brick)
 board(a,.92,-3.177,3.019,.072,1.391,0x684f43,stone)
 board(a,1.33,-3.641,2.771,1.209,.244,0x37231b,brick)
 for(let s of [-1,1]){
    board(a+1.239*s,1.25,-3.413,.239,.984,.713,0x75553b,brick)
    board(a+1.163*s,2.168,-3.326,.11,.956,.116,0x664d3b,stone)
 }
 // Slightly battered hood. A strap caps the row where it flares.
 board(a,3.148,-3.346,1.343,1.24,1.077,0x694937,brick)
 const hood=new T.BoxGeometry(1,1,1,6,5,3)
 const pts=hood.attributes.position
 for(let i=0;i<pts.count;i++){
   const k=pts.getY(i)+.5
   pts.setXYZ(i,pts.getX(i)*(3.062-1.706*k),pts.getY(i)*1.147,pts.getZ(i)*(1.42-.4*k)-k*.18)
 }
 hood.computeVertexNormals()
 bit(set,hood,surface('worn_plaster_wall',0x6c503d),a,2.319,-3.103,1,1,1)
 board(a,1.807,-3.123,3.217,.181,1.496,0x503c2b,brick)
 board(a,1.756,-2.359,3.269,.122,.072,0x2b1e16)
 for(let j=-4;j<=4;j++)bit(set,knobShape,ironTone,a+j*.372,1.751,-2.313,.023,.025,.017)
 block(a,-3.149,3.042,1.404)
 const heat=coalBed(set,env,a,.977,-3.036,.593,7.651,true)
 for(let i=0;i<72;i++){
   const x=.277+1.731*cos(13.761*i),z=-2.313+.435*sin(11.26*i)
   bit(set,new T.IcosahedronGeometry(1,0),[0x433524,0x281e17,0x1c1914][i%3],x,.013,z,.036,.018,.027).rotation.y=i*5.747
 }
 contact(a,-2.643,3.881,1.259)
 // Each set of tongs has one jaw turned back over the other.
 for(let i=0;i<6;i++){
    const g=groupAt(set,a-.628+i*.284,.926,-2.456)
    const L=.627+.123*sin(i*4.713)
    g.rotation.z=sin(5.832*i)*.119
    for(let s of [-1,1]){
       threadLine(g,.057*s,0,0,-.016*s,-L*.711,0,.012,0x352c26)
       threadLine(g,-.016*s,-L*.711,0,-.027*s,-L*.94,.032,.018,0x4c4037)
       threadLine(g,-.027*s,-L*.94,.032,-.007*s,-L,.04,.011,0x372922)
    }
    bit(g,knobShape,0x594439,0,-L*.611,.007,.024,.023,.029)
    threadLine(g,0,-.077,-.177,0,.039,.036,.012,0x3e3026)
 }
 const mounted=shopBellows(env,set,1.604,1.411,-3.019)
 // Hammer heads on pegs and recently finished shoes.
 board(-3.071,2.243,-2.961,2.81,.173,.171,0x4f301e)
 for(let i=0;i<7;i++){
    const u=-4.189+i*.375
    board(u,2.213,-3.209,.071,.084,1.194,0x51321e)
    const curve=loopAt(set,u,2.061,-2.751,.106,.021,0x32271e,PI*1.267)
    curve.rotation.set(.044,0,-.429)
    for(let s of [-1,1]){
       threadLine(set,u+.098*s,2.023,-2.753,u+.073*s,1.944,-2.755,.02,0x302924)
    }
    threadLine(set,u,2.146,-2.871,u,2.141,-2.701,.015,0x3c291e)
 }
 scene.userData.shopMotion=(t,counter)=>{
    const bellows=counter.task.forge
    const pump=Math.exp(-Math.max(0,t-(bellows?.pump??-12))*4.3)
    const spark=Math.exp(-Math.max(0,t-(bellows?.smash??-12))*8.4)
    mounted(pump)
    const heatLevel=.66+(bellows?.temp??.31)+pump*.706
    heat.plume.scale.y=heatLevel
    heat.glow.material.opacity=.33+.234*heatLevel
    heat.light.userData.power=6.643*heatLevel+7*pump+3*spark
 }
}


// The copper. Steam catches the light above the wash and the clothes are
// draped under their own weight over two lines, out of the way of the fire.
function copperRoom(set,env){
 const {scene,board,contact,block}=env
 const u=-.854,z=-3.087,wall='brick_wall_04'
 for(let s of [-1,1]){
   board(u+.577*s,.483,z,.516,.966,1.249,0x9f6949,wall)
   board(u+.326*s,.341,z+.489,.116,.675,.415,0x755133,wall)
 }
 board(u,.351,z-.346,.834,.718,.506,0x382518,wall)
 board(u,.821,z,1.629,.482,1.332,0xac714c,wall)
 board(u,.074,z+.143,.901,.149,1.149,0x583621,'rustic_stone_wall')
 board(u,.31,z+.671,.573,.388,.022,0x40281b,wall)
 bit(set,cube,ironTone,u,.469,z+.7,.648,.361,.032)
 for(let i=0;i<4;i++)bit(set,cube,0x231915,u,.346+.077*i,z+.721,.486,.035,.017)
 board(u,1.088,z,1.788,.076,1.434,0x805137,wall)
 board(u,2.179,z-.516,1.634,2.221,.316,0x926447,wall)
 board(u,2.221,z-.528,1.838,.136,.476,0x653a29,wall)
 const copper=new T.MeshStandardMaterial({color:0xb26c41,metalness:.624,roughness:.348,side:T.DoubleSide})
 const pot=vessel([[0,-.311],[.286,-.311],[.493,-.104],[.568,.056],[.603,.222],[.636,.239],[.634,.261],[.578,.281],[.567,.241],[.512,.076],[.387,-.147],[0,-.273]],51)
 bit(set,pot,copper,u,1.11,z+.113,1,1,1)
 bit(set,coinShape,0x727777,u,1.291,z+.113,.566,.022,.566,{metalness:.41,roughness:.261})
 const towel=surface('rough_linen',0xdcdacc);towel.side=T.DoubleSide
 skin(set,(x,v)=>{
    const fold=.024*cos(x*33+v*.67)+.016*cos(x*54+v*4)
    const t=1-smooth((v-.536)*4)
    return [u+(x-.5)*.525-.131,1.469-.559*t-.157*smooth((v-.572)*3.47)+fold,
       z+.741-.14*v-.302*smooth((v-.64)*3.8)+.115*t+fold]
 },31,21,towel,.64,.897)
 threadLine(set,u+.253,1.15,z+.024,u+.714,1.894,z-.023,.042,0x6a462c)
 const fire=coalBed(set,env,u,.161,z+.426,.261,2.995)
 fire.light.position.z=.347
 fire.plume.scale.y=.524
 const steam=roomVapor(scene,u-.053,1.281,z+.076,.71,1.274,18)
 scene.userData.shopMotion=t=>steam(t,.486)
 block(u,-3.068,1.892,1.721);contact(u,-3.181,2.896,2.178)
 // The taller linen frame and a load of shirts are on the cool side.
 for(let s of [-1,1]){
    board(-3.318+1.094*s,.882,-3.119,.117,1.764,.15,0x705338)
    board(-3.315+1.083*s,.156,-3.133,.112,.169,.916,0x7c552e)
 }
 board(-3.333,1.697,-3.061,2.34,.132,.089,0x855733)
 const linen=surface('rough_linen',0xf0e0bd);linen.side=T.DoubleSide
 for(let i=0;i<4;i++){
   const wrap=(q,v)=>{
      const x=-4.152+i*.531+(q-.5)*.514
      const y=1.787-(1.02+.164*sin(i*5.8))*abs(v*2-1)
      const d=.128*Math.tanh((v-.5)*24)+.037*sin(19*q+.713*v)+.013*cos(44*q)
      return[x,y+.012*cos(q*22.79),-3.06+d]
   }
   skin(set,wrap,22,24,i%2?linen:towel,.576,1.691)
   railLine(set,x=>wrap(x,.969),.0061,0x85776a,31)
 }
 block(-3.318,-3.113,2.384,1.216);contact(-3.318,-3.207,4.086,2.313)
 const top=u=>[-4.71+8.324*u,2.821-.215*sin(PI*u),-1.86+.161*sin(u*tau)]
 railLine(set,top,.0091,0xae8c63)
 for(let i=0;i<5;i++){
   const middle=i<3?.061+i*.119:.824+(i-3)*.105
   const hem=(u,v)=>{
      const f=top(middle+.102*(u-.5)),k=1-v
      return [f[0],f[1]-k*(.832+.188*sin(i*8.37))+.042*sin(u*PI*2)*k,
         f[2]+.056*sin(u*22.589+k*1.61)+k*(.055*sin(58*u+v*1.436)+.087*cos(10*u))]
   }
   skin(set,hem,41,26,i%2?linen:towel,.78,1.04)
   for(let q of [.073,.924])bit(set,cube,0x845334,...hem(q,.973),.029,.142,.054).rotation.z=q*.132
 }
}
function farmHearth(set,env){
 const {scene,board,block,contact}=env
 // An old open kitchen with no side jambs. Upper courses rest on a
 // projecting timber lintel. An iron pot hangs directly over the coal bed.
 const a=-.166,z=-3.081
 board(a,.072,z,2.685,.143,1.676,0x926941,'brick_wall_04')
 board(a,1.01,-3.739,2.27,2.049,.154,0x533728,'brick_wall_04')
 board(a,1.833,-3.123,2.489,.214,1.581,0x55331d)
 board(a,1.955,-3.078,2.655,.109,1.676,0x734529)
 board(a,2.587,-3.187,2.409,1.287,1.409,0xd8c6a1,'worn_plaster_wall')
 board(a,2.653,-3.166,2.52,.067,1.516,0xbba781,'worn_plaster_wall')
 block(a,-3.151,2.823,1.873);contact(a,z,4.217,3.118)
 for(let s of [-1,1]){
   const x=a+s*1.09
   board(x,1.558,-3.177,.129,.927,.119,0x603d23).rotation.x=.801
   threadLine(set,x,1.929,-2.38,x,3.184,-2.367,.011,0x392b21)
 }
 for(let i=0;i<4;i++){
   const x=a+.278*i-.413
   const plate=bit(set,coinShape,i%2?0xc5bbb3:0xd5d2cd,x,2.113,-2.503,.121,.017,.121,{metalness:.255})
   plate.rotation.x=1.271
   const rim=loopAt(set,x,2.113,-2.493,.096,.0065,0x335176)
   rim.rotation.x=1.271
 }
 const kettle=groupAt(set,a,.482,z+.041)
 const iron=vessel([[0,.025],[.165,.019],[.213,.067],[.242,.193],[.204,.29],[.186,.341],[.203,.354],[.183,.374],[.151,.37],[.164,.271],[.172,.119],[0,.053]],31)
 bit(kettle,iron,ironTone,0,0,0,1,1,1)
 bit(kettle,coinShape,0x463e34,0,.356,0,.181,.021,.181)
 bit(kettle,new T.TorusGeometry(.214,.011,7,37,PI),ironTone,0,.274,0,1,1,1)
 for(let i=0;i<17;i++){
   const link=loopAt(kettle,0,.501+i*.046,0,.023,.006,0x2b251f)
   link.scale.set(.819,1.359,1);link.rotation.set(0,HALF*(i%2),0)
 }
 for(let s of [-1,1]){
   const log=bit(set,new T.CylinderGeometry(.066,.079,1.115,18),surface('bark_willow',0x463629),a,.208,z+.111+.215*s,1,1,1)
   log.rotation.set(.017,.071*s,1.563+.022*s)
 }
 coalBed(set,env,a,.159,z+.096,.458,5.463,true)
 // Two empty skeps with a few unfinished coils alongside the implements.
 const side=-3.069
 board(side,.91,-3.269,2.76,.109,1.06,0x92663c)
 for(let s of [-1,1])for(let t of [-1,1])board(side+1.191*s,.452,-3.298+t*.379,.125,.915,.1,0x63422e)
 for(let i=0;i<2;i++){
   const hive=apiary.children[i].clone(true)
   hive.position.set(side-.879+i*.941,.974,-3.271)
   hive.rotation.y=-.176+.611*i
   set.add(hive)
 }
 for(let i=0;i<9;i++)loopAt(set,side+.956,.995+.033*i,-3.149,.294,.024,0xc19965)
 woodStack(set,env,side,.036,-3.259,9,.891)
 block(side,-3.213,2.829,1.184);contact(side,-3.264,4.526,2.071)
 // Crockery, a churn and a chair in the other corner.
 cabinetByFire(set,env)
}
function cabinetByFire(set,{board,block,pot,contact}){
 const paint=0x607779,x=3.027,z=-3.269
 for(let y of [.356,.881,1.36,1.837,2.357])board(x,y,z,2.736,.069,.724,paint)
 for(let s of [-1,1])board(x+1.32*s,1.186,z,.111,2.373,.732,paint)
 board(x,2.418,z,2.841,.112,.838,paint)
 for(let n=0;n<3;n++)for(let k=0;k<7;k++){
   let a=x+(k-3)*.353,y=.941+n*.474
   const plate=bit(set,coinShape,n%2?0x996040:0xe0d2b1,a,y+.128,z,.157,.023,.157)
   plate.rotation.x=1.244
   const rim=loopAt(set,a,y+.128,z+.011,.133,.009,n%2?0x6d482b:0x365779)
   rim.rotation.x=1.244
 }
 for(let j=0;j<6;j++)pot(2.011+.403*j,.39,z,.133,.303,0x92563d)
 block(x,z,2.803,.867);contact(x,z,4.11,1.736)
 const churn=groupAt(set,2.668,0,-2.14)
 bit(churn,new T.CylinderGeometry(.192,.271,.953,28),surface('weathered_planks',0xad7953),0,.477,0,1,1,1)
 for(let y of [.089,.684,.899])loopAt(churn,0,y,0,.274-y*.081,.018,0x544033)
 bit(churn,coinShape,0xaf7943,0,1.203,0,.033,1.263,.033)
 block(2.668,-2.14,.616,.61)
}


// A small run of blue-and-white tiles, drawn for this room. The little boat
// is a recurring motif, not a tracing of a tile from Raritan Landing.
function blueTile(n){
 const map=painted(g=>{
    g.fillStyle='#e4dfc7';g.fillRect(0,0,256,256)
    g.strokeStyle='#38597c';g.lineWidth=3
    const stroke=points=>{
       g.beginPath()
       for(let [a,b]of points)g.lineTo(a,b)
       g.stroke()
    }
    for(let i=0;i<4;i++){
       g.save();g.translate(128,128);g.rotate(i*HALF);g.translate(-128,-128)
       g.beginPath();g.arc(37,37,16,PI,HALF*.79,false);g.stroke()
       stroke([[11,33],[32,32],[36,11],[43,18],[31,41],[11,48]])
       g.restore()
    }
    g.beginPath();g.arc(128,128,103,0,tau);g.stroke()
    g.strokeStyle='#496792';g.lineWidth=1.6;g.beginPath();g.arc(128,128,108,0,tau);g.stroke()
    g.fillStyle='#3d5980'
    const hull=[[54,146],[76,172],[163,174],[195,147],[156,155],[89,153],[54,146]]
    stroke(hull);g.fill()
    g.lineWidth=4;stroke([[112,161],[109,53],[108,73],[85,63],[109,56]])
    g.strokeStyle='#3c5c88'
    g.fillStyle='#61799b5e'
    const sail=[[111,73],[158+n*4,85],[175,123],[172,139],[111,142],[111,73]]
    stroke(sail);g.fill()
    stroke([[103,82],[58,137],[103,131],[103,82]])
    g.lineWidth=2
    for(let j=0;j<19;j++){
       const x=63+118*(.5+.5*sin(j*19.89+n*.593)),h=178+16*(.5+.5*sin(21.25*j))
       stroke([[x,h],[x+11,h-2],[x+18,h+1]])
    }
    g.lineWidth=4
    for(let j=0;j<n+1;j++){
       const x=142+j*14,h=64-11*sin(j*4.73)
       stroke([[x-11,h-7],[x,h],[x+11,h-6]])
    }
    for(let i=0;i<486;i++){
       g.fillStyle=i%3?'#92563626':'#fff9e34d'
       g.fillRect(127+128*sin(52.021*i),126+128*sin(7.316*i),.95,1.311)
    }
 })
 return new T.MeshStandardMaterial({map,roughness:.444})
}
function paintedMantel(set,env){
 const {board,scene}=env
 const red=0x744337,cream=0xd6bd96
 const colors=[0,1,2].map(i=>timberFrame(set,blueTile(i),handPlane))
 for(let s of [-1,1]){
    board(s*.826,.646,-3.024,.337,1.286,.131,cream,'worn_plaster_wall')
    board(s*.973,.691,-2.932,.081,1.341,.174,red)
    for(let i=0;i<7;i++)colors[(i+(s+1))%3].add(s*.771,.144+.174*i,-2.949,.164,.167,.092)
 }
 for(let i=0;i<9;i++)colors[i%3].add((i-4)*.173,1.302,-2.987,.17,.161,.091)
 for(let c of colors)c.end()
 board(0,2.431,-3.086,2.113,1.811,.091,red)
 board(0,2.362,-3.017,1.881,1.448,.091,0x92523b)
 for(let h of [1.711,2.974,3.155]){
   board(0,h,-2.941,2.147,.076,.108,red)
   board(0,h+.066,-2.963,2.227,.059,.147,0x915239)
 }
 for(let s of [-1,1]){
   board(.874*s,2.349,-2.942,.067,1.216,.11,red)
   board(1.045*s,2.349,-2.973,.107,1.662,.113,red)
 }
 const tray=bit(set,coinShape,0x968771,0,2.34,-2.918,.489,.044,.489,{roughness:.357,metalness:.659})
 tray.rotation.x=HALF
 for(let r of [.426,.465,.337])loopAt(set,0,2.34,-2.891,r,.012,0xa3a094).rotation.x=0
 for(let j of [-1,1]){
    const a=.669*j
    bit(set,knobShape,fireBrass,a,2.277,-2.949,.127,.248,.042)
    railLine(set,t=>[a,2.223+.077*(1-cos(t*PI*2)), -2.919+.26*t],.016,0xa28347)
    bit(set,coinShape,fireBrass,a,2.291,-2.653,.068,.084,.068)
    bit(set,coinShape,0xdbc9a8,a,2.419,-2.649,.024,.176,.024)
    bit(set,coinShape,0x583325,a,2.514,-2.649,.003,.024,.003)
 }
 waterJug(set,1.169,1.513,-3.051)
 aleMug(set,-1.108,1.516,-2.964,.992)
}

