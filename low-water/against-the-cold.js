// Fixed room details that can be seen and heard without going in.
// Only the fire and the tattered cloth along the mortises move.
function cillaKeeps(scene,root){
 const old=seed;seed=182162
 const sootBox=groupAt(root)
 const dark=new T.MeshStandardMaterial({color:0x37291e,roughness:.77})
 const ash=new T.MeshStandardMaterial({color:0x262427,metalness:.413,roughness:.42})
 const glaze=new T.MeshStandardMaterial({color:0x9f532e,roughness:.34})
 const willow=paintedPlank(0xa47954)
 const nut=paintedPlank(0x6f4e3d)
 const flare=groupAt(scene)
 const shelf=groupAt(scene)
 const meal=groupAt(scene)
 let light
 const windowFill=lamp(scene,2.658,1.928,-1.833,0)
 // Cool light enters the front window by day. The hearth still lights
 // the back of the dress and the carved wood at the other side.
 windowFill.userData.tint=0xffedd1
 windowFill.userData.throw=4.97
 const piece=(shape,col,...args)=>bit(shelf,shape,col,...args)
 function stew(){
    const bowl=groupAt(shelf,-.11,.339,1.973)
    const black=vessel([[0,0],[.104,.006],[.153,.027],[.196,.081],[.202,.132],[.198,.197],
       [.173,.237],[.16,.249],[.159,.286],[.169,.29],[.17,.30],[.154,.299],[.143,.286],[.156,.22],[.188,.092],[.12,.023],[0,.01]],38)
    bit(bowl,black,ash,0,0,0,1,1,1)
    for(let s of [-1,1])bit(bowl,tarLine,ash,s*.185,.201,0,.048,.034,.156)
    bit(bowl,new T.TorusGeometry(.213,.006,7,33,PI),ash,0,.192,0,.979,.937,1).rotation.x=.178
    for(let i=0;i<3;i++){
       const theta=i*tau/3
       threadLine(bowl,.119*cos(theta),.051,.119*sin(theta),.16*cos(theta),-.089,.16*sin(theta),.016,ash)
    }
    bit(bowl,coinShape,nut,0,.239,0,.141,.012,.141)
    bit(bowl,coinShape,ash,0,.223,0,.154,.018,.154)
    bit(bowl,looseCord,glaze,0,.29,0,.142,.141,.089).rotation.x=HALF
    threadLine(shelf,.419,1.224,2.178,.418,1.175,1.932,.021,ash)
    threadLine(shelf,.419,1.175,1.932,-.124,1.18,1.922,.021,ash)
    threadLine(shelf,.419,.776,2.127,.422,1.18,2.135,.017,ash)
    threadLine(shelf,-.116,.789,1.918,.418,.823,2.128,.008,ash)
    for(let i=0;i<7;i++){
       const ring=piece(tarLine,ash,-.11,.74+.064*i,1.918,.024,.052,.078)
       ring.rotation.y=i%2?1.528:.163
    }
    piece(tarLine,ash,-.11,1.17,1.923,.028,.044,.132).rotation.y=HALF
    const stand=groupAt(shelf,0,0,2.349)
    for(let s of [-1,1]){
       piece(cube,ash,.348*s,.142,1.979,.039,.046,.561)
       for(let j of [-1,1])bit(stand,pole,ash,.361*s,.123,-.363+j*.218,.026,.116,.023)
       piece(coinShape,ash,.367*s,.201,1.712,.022,.302,.022)
       piece(knobShape,ash,.367*s,.356,1.712,.036,.046,.037)
    }
    const {fire,light:point,glow}=coalBed(flare,{scene:flare,candles:[]},-.089,.061,2.028,.377,2.37,true)
    point.removeFromParent()
    glow.position.z=-.316
    glow.scale.x=.771;glow.material.opacity=.323
    light=lamp(flare,.017,.391,1.606,2.693)
    // The marks left by years of smoke climb under the mantel.
    fire.rotation.y=PI
 }
 function smoked(yard,v){
    const soot=groupAt(yard,0,.01,v)
    const smoke=painted((c,w,h)=>{
       c.fillStyle='#130d0700';c.fillRect(0,0,w,h)
       const g=c.createRadialGradient(109,182,0,109,141,146)
       g.addColorStop(0,'#0e0904eb');g.addColorStop(.597,'#130c0791');g.addColorStop(1,'#0c080200')
       c.fillStyle=g;c.fillRect(0,0,w,h)
       for(let i=0;i<4593;i++){
          c.fillStyle=i%2?'#57362911':'#17120c07'
          c.fillRect(rand()*w,rand()*h,1+rand()*3,rand()*14)
       }
    },234,235)
    const smokeSkin=new T.MeshBasicMaterial({map:smoke,transparent:true,depthWrite:false})
    const wall=mesh(handPlane,smokeSkin,soot)
    wall.position.set(0,.706,.031)
    wall.rotation.y=PI;wall.scale.set(1.517,1.274,1)
    const above=mesh(handPlane,smokeSkin,soot)
    above.position.set(0,1.156,-.661)
    above.scale.set(1.98,.568,1);above.rotation.y=PI
    above.material=smokeSkin.clone();above.material.opacity=.569
    const ground=mesh(handPlane,smokeSkin,soot)
    ground.position.set(0,.059,-.372)
    ground.scale.set(2.193,1.064,1);ground.rotation.x=-HALF
    for(let i=0;i<13;i++){
       const x=j(.661),z=j(.244)-.376
       const coal=bit(soot,rock,dark,x,.052,z,.017+rand()*.046,.025+rand()*.038,.071)
       coal.rotation.set(j(.213),j(3),j(.205))
    }
    joinByMaterial(soot,dark)
 }
 function patch(u,z,width,t,angle=0){
    const g=groupAt(shelf,u,.038,z)
    g.rotation.y=angle
    const cloth=fabricForm(31,11,(s,r)=>{
       const wave=sin((s+.24)*25.003+r*1.21)
       return [(s-.5)*width,.65*r+.018*wave-.044*s,.039*wave+.006*sin(r*29.39+.137*s)+.021*sin(53*s),.72+.101*wave+.132*r]
    })
    const cover=mesh(cloth,pieceLinen(t,false,0xb49f75),g)
    cover.castShadow=cover.receiveShadow=true
    for(let k=0;k<=5;k++){
       const v=k/5
       bit(g,pole,dark,(v-.5)*width,.58-.041*v,.045,.013,.092,.012).rotation.x=HALF
    }
 }
 function dishes(){
    const pot=vessel([[.103,0],[.186,.053],[.198,.081],[.197,.091],[.177,.079],[.099,.009],[0,.007],[0,0],[.103,0]])
    for(let j of [0,1,2,3]){
       const cyl=piece(pot,j%2?glaze:nut,-2.473,.899+j*.017,2.093,.916,.753,.916)
       cyl.rotation.z=.013*sin(j*2)
    }
    const jug=waterPitcher(shelf)
    jug.position.set(-1.925,.893,2.119);jug.scale.setScalar(1.507);jug.rotation.y=1.03
    const jar=vessel([[.0,0],[.062,0],[.08,.031],[.094,.126],[.09,.164],[.062,.189],[.048,.197],[.057,.203],[.056,.219],[.044,.214],[.043,.197],[.072,.171],[.07,.073],[0,.033]])
    for(let [j,x] of [-2.636,-2.343,-2.116,-1.846].entries()){
       const glass=piece(jar,j===2?nut:glaze,x,1.301,2.089,1,.977+.161*cos(j*181),1)
       piece(cube,willow,x,1.304+.216*glass.scale.y,2.086,.103,.017,.109).rotation.y=j*.686
    }
    const stack=groupAt(meal,-2.224,1.868,2.083)
    foldedGoods(stack,0,0,0,.417,.333,.076,1,true,.089)
    foldedGoods(stack,.021,.077,.005,.374,.369,.074,0,false,-.061)
    layIn(meal,'bowl',.881,1.569,1.601,.12,.469)
    layIn(meal,'spoon',.637,1.574,1.715,.043,-.844)
    layIn(meal,'pot',-.755,1.571,1.681,.188,-.681)
    for(let i=0;i<3;i++)piece(coinShape,glaze,.026+(.091*i),1.624,1.617,.038,.114,.036)
    layIn(meal,'loaf',.721,.806,-2.34,.117,.44)
    layIn(meal,'bowl',1.024,.812,-2.293,.082,-.173)
    const bucket=layIn(meal,'bucket',-1.645,.018,1.513,.313,-.252)
    const folded=foldedGoods(meal,2.542,.459,1.951,.358,.441,.09,1,false,-.071)
    layIn(meal,'basket',2.432,.455,1.524,.28,.47)
    const bag=groupAt(shelf,2.677,1.279,2.218)
    bit(bag,looseCord,nut,.049,.152,0,.149,.191,.197).rotation.y=HALF
    bit(bag,knobShape,nut,0,-.068,0,.091,.187,.219)
    bit(bag,knobShape,willow,-.046,.011,.019,.071,.089,.214)
    bit(bag,knobShape,ash,-.113,-.038,.019,.016,.016,.015)
    const a=groupAt(shelf,2.765,1.55,1.396)
    const apron=fabricForm(29,31,(s,t)=>{
       const wave=.017*sin(29*s+3*t)+.027*cos(14*s+t+.032*sin(5*t))
       return [wave-(1-t)*.116+.031*cos(t*5),-.719*t+.021*cos(9*s),(.46*t+.013)*(s-.5),.81+3.31*wave+.046*sin(t*17.81)]
    })
    mesh(apron,pieceLinen(3,false,0x96815b),a)
 }
 smoked(scene,twoFeet.d*.5-.386)
 smoked(sootBox,bareHouse.d*.5-.386)
 stew();dishes()
 patch(-2.901,1.786,1.984,0,HALF)
 patch(-2.65,-2.58,.831,2)
 const brush=groupAt(shelf,2.269,.029,-2.59)
 brush.rotation.z=-.243
 bit(brush,pole,willow,0,.667,0,.024,1.342,.024)
 for(let i=0;i<41;i++){
    const u=j(.121)
    threadLine(brush,u,.006,j(.044),u*.246,.369,j(.022),.008,i%3?oldHemp:darkerHemp)
 }
 bit(brush,tarLine,dark,0,.327,0,.061,.049,.153).rotation.x=HALF
 // The owner chose a mixture of usable things, close to hand.
 for(let m of [oldHemp,darkerHemp,ash,dark,glaze,willow,nut])joinByMaterial(shelf,m)
 for(let [x,z,w,d,level]of [[0,1.907,2.867,1.134,.062],[-2.169,2.06,2.223,1.377,.003],[2.467,1.877,1.055,2.161,.002],
     [1.366,-2.072,2.418,1.449,.003],[-2.339,2.091,.97,.63,.905],[-1.395,1.486,.951,.516,.008]])
    softSpot(meal,x,z,w,d,level,.617)
 seed=old
 return {light,update(dt,wind){
    sootBox.visible=abs(z-bareHouse.b)<19.32&&abs(x-twoFeet.a)<19.312
    if(!scene.visible)return
    windowFill.intensity=1.819*(1-night)*(.941-.39*wind)
    fireHour.value=time
    fireLow.value=.791+wind*.05
    light.intensity=(2.916+.711*cos(17.74*time)+.163*cos(5.815*time)+.142*cos(29.21*time))*(.846+.279*night)
    if(light.userData.halo)light.userData.halo.visible=false
 }}
}

