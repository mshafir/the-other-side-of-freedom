
// Household objects. The meal echoes the one on the open boat.
function biscuitTray(parent,count){
 const plate=vessel([[0,.001],[.092,.001],[.141,.007],[.178,.023],[.182,.029],[.179,.033],[.154,.025],[.121,.016],[.061,.015],[0,.015]],56)
 bit(parent,plate,0x926742,0,0,0,1,1,.925,{roughness:.482})
 const spot=softSpot(parent,0,0,.61,.543,.002)
 const cakeMap=painted((g,w,h)=>{
   g.fillStyle='#c68b42';g.fillRect(0,0,w,h)
   for(let k=0;k<13200;k++){
     let x=w*rand(),y=h*rand(),d=rand()**4*4.33+.315
     g.beginPath();g.ellipse(x,y,d,d*.835,0,0,7)
     g.fillStyle=k%5===0?'#6224068a':k%2?'#5d310e46':'#fee5b15c';g.fill()
   }
 },320,320)
 for(let n=0;n<count;n++){
   const crown=groupAt(parent,.0083*sin(n*3),n*.037+.035,-.007*cos(n))
   const geo=new T.SphereGeometry(1,48,22)
   const p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     let u=p.getX(i),v=p.getZ(i),h=p.getY(i)
     const a=Math.atan2(u,v),r=Math.max(.0001,hypot(u,v))
     let d=r**.84*(1+.013*sin(5*a+n)+.016*cos(9*a-1)+.008*sin(19*a))
     let raised=Math.sign(h)*abs(h)**.354
     p.setXYZ(i,u*d/r,raised*(1+.067*sin(4*a*r)+.056*sin(3.971*a*r)),v*d/r)
   }
   geo.computeVertexNormals()
   bit(crown,geo,0xffedce,0,0,0,.129,.023,.114,{map:cakeMap,bumpMap:cakeMap,bumpScale:.0059,roughness:.91})
   crown.rotation.y=n*.38-.21;crown.rotation.x=.028*sin(n)
   if(n===count-1){
    for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++){
      if(hypot(i,k)>2.28)continue
      let u=i*.044,v=k*.037
      let h=(1-(u/.132)**2-(v/.12)**2)**.18*.023
      bit(crown,knobShape,0x643d20,u,h+.0009,v,.0059,.00281,.0059)
    }
   }
 }
}
function homeCircle(env,lobby){
 const {scene,board,pot,bottle,candle,table,block,fill,contact}=env
 table(-.33,-.417,2.506,1.381,.793)
 candle(-1.27,.861,-.792)
 const cup=drinkingCup(scene)
 const crust=groupAt(scene,-.533,.85,-.055)
 biscuitTray(crust,0)
 layIn(crust,'loaf',-.031,.016,-.007,.084,.123)
 softSpot(crust,-.026,0,.294,.215,.019,.72)
 for(let k=1;k<42;k++){
   const a=.187+.072*sin(291*k),b=.096+.063*cos(34.17*k)
   const n=.0011+.0031*(.5+.5*sin(17.341*k))
   const crumb=bit(crust,rock,k%3?0xbc843d:0xefcb86,a,-.004,b,.877*n,n,1.17*n)
   crumb.rotation.y=k*1.56
 }
 const portrait=sendBearer(scene,true)
 portrait.position.copy(passAtHome)
 portrait.rotation.y=-.381;portrait.visible=false
 layIn(scene,'bowl',-1.015,.85,-.487,.109,.725)
 layIn(scene,'bowl',-.621,.85,-.527,.114,.851)
 layIn(scene,'spoon',-.71,.849,-.321,.023,.926)
 softSpot(scene,-.71,-.321,.317,.27,.847,.542)
 for(let u of [-1.015,-.621,-.17])softSpot(scene,u,u>-.55?-.823:-.519,.378,.397,.847,.621)

 bottle(-.17,.861,-.823)
 // A row of pewtered plates, a patchwork cover and a low seat facing Violet.
 for(let k=0;k<2;k++){
   board(-3.22,1.25+k*.52,-3.45,2.23,.06,.413,0x62432e)
   for(let j=0;j<6;j++){
     let o=bit(scene,coinShape,k===0?0x8c9a97:0xd1baa1,-4.06+j*.332,1.445+k*.52,-3.453,.143,.023,.143,{metalness:.21})
     o.rotation.x=1.31
     loopAt(scene,o.position.x,o.position.y,-3.437,.117,.008,k?0x607786:0x717263).rotation.x=-.241
   }
 }
 table(-3.81,-2.73,1.311,1.341)
 candle(-4.07,.862,-3.012);pot(-3.54,.862,-2.59,.173,.25)
 board(3.667,.48,-2.178,1.785,.262,2.582,0x583524)
 block(3.67,-2.18,1.8,2.58)
 bit(scene,knobShape,0xe6d4ad,3.668,.702,-2.06,.922,.166,1.442)
 board(3.722,1.735,-3.727,1.94,.132,.441)
 for(let i=0;i<4;i++)pot(3.061+i*.435,1.819,-3.645,.131,.199,0x927654)
 table(-.174,.819,1.805,.376,.411)
 for(let k of [-1,1])board(-.174+k*.737,.246,.82,.089,.46,.329,0x7a522f)
 for(let m=0;m<7;m++)board(-2.361+.091*m,.011,1.76,.089,.021,2.492,m%2?0x624332:0x9d7751)
 const violet=groupAt(scene,.95,0,-1.202),will=groupAt(scene,-1.956,0,-.461),neighbour=groupAt(scene,-2.938,0,-1.296)
 const arm=latchArm(lobby,violet)
 const steps=[
   {o:violet,p:animateFigure(violet,'welcome',{room:true,h:1.65,sleeve:arm}),role:'violet',arm},
   {o:will,p:animateFigure(will,'will',{room:true,h:1.797,tint:0xf1ded0}),role:'friend'},
   {o:neighbour,p:animateFigure(neighbour,'shepherd',{room:true,h:1.668,tint:0xb19163}),role:'none'},
 ]
 for(let {o}of steps)block(o.position.x,o.position.z,.49,.42)
 const l=new T.PointLight(0xffbe84,4,6)
 l.position.set(-.336,1.907,.704);scene.add(l)
 fill.intensity=.689
 scene.userData.reunion={...cup,...supperHands(scene),...cutBread(scene),memories:bringBackSketch(scene),crust,steps,portrait,lobby}
}
function enterTogether(walk=false,record=null){
 if(walk){
   room='circle'
 }else{
   enter('circle')
   z=2.813;x=.103;pitch=-.216;yaw=-.055
   const {steps,lobby:l}=indoor.scene.userData.reunion
   l.hinge.rotation.y=1.529;l.approach=null
   l.light.intensity=1.642;l.stepIn=null;l.travel=0
   l.fist.visible=false
   steps[0].o.position.set(.95,0,-1.202)
   if(record?.place)[x,z,yaw,pitch]=record.place
 }
 const a=indoor.scene.userData.reunion
 a.reach=a.seat=null
 a.mug.position.copy(cupAt);a.mug.rotation.set(0,-.089,0)
 a.dose(0,.109,0,0);a.drink.visible=true;a.shade.material.opacity=.831
 a.portrait.visible=a.sheet.visible=false
 a.lobby.fist.visible=false;a.glow.intensity=0
 reply=5
 if(!record){
    journey.coda=0;journey.crust=false;journey.shared=null
 }
 a.sheet.userData.tuck.value=0
 a.cuff.userData.body=null
 a.memories.reset(!!record)
 const n=journey.coda||0
 a.piece.visible=!(n&&journey.crust)
 a.crumbs.visible=false
 if(n&&!journey.crust)a.dose(0,.037,0,0)
 if(n>=3)a.portrait.visible=true
 if(n===4)setDown(a)
 else if(record&&record.words)speech(...record.words)
 else speech('homeSay','homeNoise','homeBread')
 if(walk)saveWalk(true)
}
function homeHint(){
 label(['Take bread or water from the near end of the table.','You made a promise at the stocks. Speak to the man on the left.',stillToTell()?'Point to places on the paper to tell your friends more, or turn to Violet to show her your pass.':'Speak to Violet and show her your pass.','Sit down on the low bench.','Stay with Violet.'][journey.coda||0])
}
function atSupper(a,dt,n){
 for(let [i,{o,p,role}]of a.steps.entries()){
   if(i===0){
     if(n===4)continue
     if(a.lobby.stepIn!=null){violetAtDoor(a,dt);continue}
     a.steps[0].arm.take(o,a.lobby.handle,0,0)
   }
   let u=o.position.x,v=o.position.z
   const angle=Math.atan2(x-u,z-v)
   o.rotation.y+=normTurn(angle-o.rotation.y)*clamp(dt*2.5)
   p(0,0,.082*sin(time*.24+i*1.65),!!voiceId&&roleOf(voiceId)===role,voiceId==='homeKeep'?.849:i===0?.24:0)
 }
}
function meetAgain(dt){
 const a=indoor.scene.userData.reunion
 const n=journey.coda||0
 if(n===4)sitTogether(a,dt)
 atSupper(a,dt,n)
 a.memories.unfold()
 if(a.reach)homeReach(a)
 if(a.reach)return
 const busy=listening()
 if(n===2)a.memories.discuss()
 if(busy&&![
    ['homeBread'],['homeWonder'],['tableShow','tableKeep','homeThank'],['homePass2'],[]
 ][n].includes(voiceId))return
 function show(k,point,w,r,fn){
    if(dist(k,point)<3.426)reach(k,w,point,r,fn)
 }
 switch(n){
 case 0:
    if(dist(-.51,-.021)<2.33)reach(-.503,.922,-.027,.244,()=>cupOrPaper(a,'bread'))
    if(dist(cupAt.x,cupAt.z)<2.291)
       reach(cupAt.x,cupAt.y+.068,cupAt.z,.249,()=>cupOrPaper(a,'water'))
    break
 case 1:
    if(dist(-1.956,-.461)<3.934)reachPerson(-1.956,1.414,-.461,.613,()=>{
     journey.coda=2
     const tried=journey.comments.stockPin==='notch'
     converse('homeWhere','homeFor','homeRan','homeTell','homeTwelve','homeRepeat',
       ...(tried?['tableWhat','tableCup','tableCup2','tableCup3','tableCup4']:[]),...(inHisPocket()?['tableFold','tableWet','tableLay','tableShow']:['homeThank']))
     saveWalk(true)
    })
    break
 case 2:
   if(dist(.95,-1.202)<3.426)reachPerson(.95,1.347,-1.202,.704,()=>cupOrPaper(a,'letter'))
   break
 case 3:
    show(-.197,.819,.447,.616,()=>setDown(a))
    break
 case 4:
    if(time-a.seat.time>7.14)fade('New York',finish)
    break
 }
}
