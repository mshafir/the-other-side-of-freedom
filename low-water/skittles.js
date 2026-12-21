
import * as Bowl from 'cannon-es'
// The lane sits on a householder’s own ground. The house rules are deliberately
// short. No money, two balls to clear a frame, three ends apiece, optional trick.
const alleyStart=-32.27,alleyZ=138.7
const alleyLevel=Math.max(...[-34,-31,-29,-25,-23,-21,-19,-18].map(u=>height(u,alleyZ+1.71)))+.147
const alley=groupAt(S,alleyStart,alleyLevel,alleyZ),timberLane=groupAt(alley)
let tallPins=[],ballPitch=.159
const standingBall=groupAt(alley,-.48,.63,.29)
const rollingBall=groupAt(alley,0,0,0)
function lignumVitae(parent,rad,col){
 let mat=surface('raw_plank_wall',col)
 let o=bit(parent,new T.SphereGeometry(rad,40,28),mat,0,0,0,1,1,1)
 loopAt(o,0,0,0,rad,.0034,0xceb791)
 loopAt(o,0,0,0,rad-.002,.0029,0xd2ad76).rotation.x=.045
 loopAt(o,0,0,0,rad,.0027,0x7d572b).rotation.z=HALF
 return o
}
const boxwood=lignumVitae(standingBall,ballPitch,0x72482e),roadBall=lignumVitae(rollingBall,ballPitch,0x674934)
rollingBall.visible=false
function setupPins(){
 const board=surface('weathered_planks',0xa57b54)
 for(let i=0;i<11;i++){
   const v=(i-5)*.281
   for(let j=0;j<3;j++){
      let x0=-1+j*4.876,y=.033
      bit(timberLane,cube,board,x0+2.423,-.078,v,4.871,.156,.28)
      if(i%2===0)for(let d of [.096,4.723])nail(timberLane,x0+d,.002,v,.011)
   }
 }
 bit(timberLane,cube,board,6.31,-.463,0,14.63,.651,3.121)
 for(let s of [-1,1]){
   bit(timberLane,cube,board,6.31,.116,s*1.586,14.65,.221,.077)
   for(let i=0;i<9;i++){
     const a=-.44+i*1.712
     bit(timberLane,cube,0x604232,a,.066,s*1.686,.111,.522,.143)
   }
 }
 bit(timberLane,cube,0x533628,13.422,.264,0,.143,.813,3.31)
 wall(alleyStart+6.336,alleyZ,14.678,3.373,.343)
 for(let x of [0,1,11.29]){
   bit(timberLane,cube,0x523420,x,.002,0,.021,.005,2.83)
   for(let k=0;k<9;k++){
     bit(timberLane,cube,k===4?0xe3b762:0x452818,x+.091,.004,(k-4)*.291,k===4?.218:.097,.006,.039)
   }
 }
 for(let i=0;i<3;i++){
   bit(timberLane,cube,board,-.461,.231,.261+(i-1)*.197,.653,.464,.195)
 }
 const shape=vessel([[0,0],[.087,0],[.088,.043],[.101,.118],[.101,.141],[.081,.192],[.045,.241],[.042,.332],[.05,.363],[.073,.399],[.068,.431],[.042,.458],[0,.472]],24)
 for(let i=0;i<9;i++){
    const u=Math.floor(i/3),v=i%3
    const base=[11.29+(u+v-2)*.334,(u-v)*.334]
    const pin=groupAt(alley,base[0],.236,base[1])
    bit(pin,shape,i===8?0xbf3823:i===4?0xfffbf2:surface('raw_plank_wall',0xdac093),0,-.236,0,1,1,1)
    for(let a of [0,.052])loopAt(pin,0,.037+a,0,.044,.0048,i===4?0x153f58:i===8?0xd99b6e:0x843621)
    if(i===4)bit(pin,coinShape,0xe1daba,0,.15,0,.063,.094,.063)
    let shade=softSpot(alley,...base,.403,.362,.014,.624)
    tallPins.push({base,pin,shade,i})
 }
 const tally=groupAt(alley,1.966,.843,-1.986)
 bit(tally,cube,0x57351c,0,-.38,0,.09,1.132,.12)
 bit(tally,cube,0x57351c,0,.26,0,1.68,.936,.074)
 const slate=inkPlate(tally,0,.272,.042,1.593,.851,()=>{},768)
 slate.rotation.x=0;tally.rotation.y=-.721
 return slate
}
const woodenScore=setupPins()
alley.visible=false
actorAt('turner','turner','carpenter',-24.66,120.74,PI,1.75,'chat',{tint:0x68868a})
actorAt('bowlGuest','guest','miller',-30.941,135.59,2.87,1.755,'chat',{tint:0x938763})
function bowlScore(t){
 woodenScore.redraw((g,w,h)=>{
   g.fillStyle='#383937';g.fillRect(0,0,w,h);fleck(g,w,h,3200)
   inscription(g,'K I N G',w*.27,65,54,'#e3d8bf','normal')
   inscription(g,'W A R D',w*.75,65,52,'#e3d8bf','normal')
   g.fillStyle='#c8bfa9';g.fillRect(23,100,w-46,4);g.fillRect(w*.49,14,4,h-32)
   for(let i=0;i<2;i++)for(let k=0;k<3;k++){
     let q=t.card?.[i]?.[k]||0
     for(let l=0;l<q;l++){
       let x=61+w*.474*i+l*29,y=132+k*82
       if(l===4)g.fillRect(x-123,y+29,123,6)
       else g.fillRect(x,y+7*cos(i*5+l),5,54)
     }
   }
 })
}
function uprightPins(){
 for(let {pin,base,shade}of tallPins){
  pin.position.set(base[0],.236,base[1]);pin.rotation.set(0,0,0);shade.position.set(base[0],.012,base[1])
  pin.visible=shade.visible=true
 }
}
function shotPhysics(bonus=false){
 const vec=Bowl.Vec3
 const world=new Bowl.World({gravity:new vec(0,-9.8,.092),allowSleep:true})
 world.solver.iterations=10
 world.defaultContactMaterial.friction=.239;world.defaultContactMaterial.restitution=.167
 function boundary(u,v,h,w,d,f){
   world.addBody(new Bowl.Body({mass:0,shape:new Bowl.Box(new vec(w*.5,h*.5,d*.5)),position:new vec(u,f,v)}))
 }
 boundary(6,0,.16,16,3.39,-.08)
 boundary(13.414,0,1,.19,3.27,.25)
 const maple=new Bowl.Material({friction:.27,restitution:.33})
 function pinBody(u,v){
   const body=new Bowl.Body({mass:.73,material:maple,position:new vec(u,.237,v),angularDamping:.118,linearDamping:.035,sleepTimeLimit:.284})
   body.addShape(new Bowl.Cylinder(.096,.089,.15,9),new vec(0,-.161,0))
   body.addShape(new Bowl.Sphere(.096),new vec(0,-.092,0))
   body.addShape(new Bowl.Cylinder(.046,.071,.191,8),new vec(0,.029,0))
   body.addShape(new Bowl.Sphere(.067),new vec(0,.167,0))
   world.addBody(body);body.sleep();return body
 }
 for(let side of [-1,1]){
   const rail=new Bowl.Body({mass:0,material:new Bowl.Material({friction:.09,restitution:.867}),shape:new Bowl.Box(new vec(7.265,.179,.036)),position:new vec(6.21,.063,side*1.586)})
   world.addBody(rail)
 }
 const ball=new Bowl.Body({mass:3.53,shape:new Bowl.Sphere(ballPitch),material:new Bowl.Material({friction:.387,restitution:.767}),position:new vec(-1,1,0),angularDamping:.114,linearDamping:.026})
 world.addBody(ball);ball.sleep()
 let lastSound=-1
 let thumps=0
 function knock(e){
    if(!e.contact||abs(e.contact.getImpactVelocityAlongNormal())<.65||time<lastSound+.027)return
    thumps++;lastSound=time
    impact(319+thumps%4*63,0,.111,.163)
    rustle(764,.142,.146)
 }
 ball.addEventListener('collide',knock)
 for(let piece of tallPins){
   piece.body=pinBody(...piece.base)
   piece.body.addEventListener('collide',knock)
 }
 function setBits(upright=true){
   for(let {body,pin,base,shade,i}of tallPins){
     if(bonus&&![0,1,3,4,8].includes(i)){
       pin.visible=shade.visible=false;body.position.y=-3;body.sleep();continue
     }
     let moved=pin.quaternion.x**2+pin.quaternion.z**2>.139
     if(!upright&&(moved||!pin.visible)){
       pin.visible=shade.visible=false;body.position.y=-3;body.sleep();continue
     }
     body.position.set(bonus?(i===8?12.652:i===4?10.43:base[0]-.849):base[0],.237,bonus?(i===0?-1.101:i===1?1.097:i===3?1.215:base[1]):base[1]);body.quaternion.set(0,0,0,1)
     body.velocity.setZero();body.angularVelocity.setZero();body.sleep();body.aabbNeedsUpdate=true
     pin.visible=shade.visible=true
     pin.position.copy(body.position);pin.quaternion.copy(body.quaternion)
     shade.position.set(pin.position.x,.014,pin.position.z)
   }
 }
 function send(side,speed,yaw,spin){
    ball.position.set(0,.168,side)
    ball.velocity.set(speed,0,speed*yaw)
    ball.angularVelocity.set(speed*yaw/ballPitch+spin*18,spin*12,-speed/ballPitch)
    ball.aabbNeedsUpdate=true;ball.wakeUp();thumps=0
    rollingBall.visible=true
    impact(164);rustle(235,1.362,.187)
 }
 function tick(dt){
   world.step(1/144,dt,16)
   rollingBall.position.copy(ball.position);rollingBall.quaternion.copy(ball.quaternion)
   let sum=0,down=0,swing=0
   for(let {body,pin,i,shade}of tallPins){
     if(pin.visible){
       pin.position.copy(body.position);pin.quaternion.copy(body.quaternion)
       shade.position.set(pin.position.x,.009,pin.position.z)
     }
     const tilt=pin.quaternion.x**2+pin.quaternion.z**2
     if(!pin.visible||tilt>.139||pin.position.y<.182){sum++;down|=1<<i}
     else swing=Math.max(swing,tilt)
   }
   return {sum,down,swing}
 }
 return {setBits,send,ball,tick}
}
function startBowling(t,bonus=false){
 const play=shotPhysics(bonus),from=[x,z,yaw,pitch]
 const a={kind:'bowl',from,step:0,armed:-1,side:0,bank:0,flight:false,play,score:0,bonus}
 let rush=0,scope=0,retry=0,ended=0
 const baseYaw=-HALF
 a.onStart=()=>{
   alley.visible=true;standingBall.visible=false
   keys={};play.setBits()
   t.card=[[0,0,0],[0,0,0]]
   t.other=0;t.end=0;t.shot=0
   t.rounds=(t.rounds||0)+1
   travelTo(alleyStart-.782,alleyZ,baseYaw,-.174)
   bowlScore(t)
   if(bonus)speech("pinElse")
   else if(t.rounds===1)speech("pinStance","pinScore")
 }
 a.onEnd=()=>{
  uprightPins();standingBall.visible=true;rollingBall.visible=false
  if(!ended&&!bonus&&!t.complete)label('The wood is out back for another round.')
 }
 a.hint=()=>bonus?'Knock down the far red pin, leave the white one. Bank off the boards or come from one side.':'A and D move. Aim with your view. Hold E to draw back and release to roll. W and S put side on the ball.'
 const score=()=>t.card.map(r=>r[0]+r[1]+r[2])
 function bowl(speed,turn,roll){
    if(a.flight)return
    play.send(a.side,speed,turn,roll);a.flight=true;scope=time
    a.armed=-1;a.v=speed;a.hand=turn
    a.report=null
 }
 function ready(){
   a.side=0;a.bank=0;a.armed=-1;pitch=-.147;yaw=-HALF;scope=time
   rollingBall.visible=true;a.flight=false
 }
 function remark(board){
    // Ward pays attention to the one still rocking, or to the awkward
    // split. If he has had his say the wood can speak for itself.
    const n=board.sum,comments=t.heard??={}
    const before=t.card[t.other][t.end-1]||0
    const options=!n?['pinSoft']:t.other?
      [board.swing>.011&&'pinWait',n===8&&'pinOneLeft',n<4&&'pinFunny',t.end===0&&'pinShame','pinTrap','pinShame']:
      [n===7&&'pinTop',n===8&&'pinCorner',n>=7&&'pinNarrow',n>before&&before>0&&'pinBetter',n>5&&'pinCare','pinRim','pinBetter']
    const id=options.find(q=>q&&!comments[q])
    if(id&&!listening()){comments[id]=true;converse(id)}
 }
 function rollOut(){
   let board=a.report
   if(bonus){
     const made=(board.down&256)&&!(board.down&16)
     if(made){
       t.trick=true;ended=1;label('Red down   ·   White standing')
       speech('pinDone');a.endAt=time+3.356;a.flight=false
     }else {
       retry++
       if(retry>4)label('Start a step to one side. Aim just outside the far board.')
       if(!listening())speech(retry%2?'pinMiss':'pinNear')
       play.setBits();ready()
     }
     return
   }
   t.card[t.other][t.end]=board.sum;bowlScore(t)
   t.shot++
   if(board.sum<9&&t.shot===1){
    play.setBits(false)
    remark(board)
   }else{
      t.shot=0
      if(t.other===0){
        t.other=1
        if(!listening())say(board.sum>=8?'pinFine':'pinNow')
      }else{
        t.other=0;t.end++
        if(t.end===1)converse('pinMine','pinKnee','pinKnee2')
      }
      play.setBits()
   }
   if(t.end===3){
     ended=1
     let [p,q]=score()
     t.best=Math.max(t.best||0,p)
     const call=p===q?'pinDraw':p>q?'pinWon':'pinLost'
     if(!t.complete){
       t.first=[p,q]
       resolve('skittles','We played three ends out of sight of the street. '+p+' pins to his '+q+'. Ward asked me to tell the men at the watch house he could stand again.','quiet',call,'pinFinal','pinOffer','pinWhich','pinGout')
     }else speech(call,'pinRest')
     label('King   '+p+'   ·   Ward   '+q)
     a.endAt=time+3.347;a.flight=false
   }else ready()
 }
 function houseTurn(){
    // He knows how to pick a spare, but is liable to leave the back corner.
    let aim=tallPins.filter(k=>k.pin.visible)
    if(!aim.length)return
    let target=aim[Math.floor((aim.length-1)*.36)]
    const side=.73*cos(t.end*3.26+.829)
    a.side=side
    let err=[.008,.023,-.008][t.end]
    const angle=(target.base[1]-side)/target.base[0]+err+.00733*sin(t.end*7+t.shot*2)
    if(time-scope>1.494)bowl(7.47,angle,0)
 }
 a.tick=dt=>{
    let px=alleyStart-.831,py=alleyLevel+1.31,pz=alleyZ
    if(ended)return
    let [king,ward]=score()
    if(a.flight){
      a.report=play.tick(dt)
      let p=play.ball.position
      let downrange=clamp(p.x,0,10.21), f=smooth(downrange/10.21)
      px=alleyStart-.78+downrange*.926;py=alleyLevel+1.32-.668*f
      pz=alleyZ+a.side*(1-f)*.642
      yaw=-HALF;pitch=-.149-.101*f
      let q=time-scope
      if(q>Math.min(6.1,12.43/a.v+1.55)||p.y<-.44){
         play.ball.sleep();rollingBall.visible=false;rollOut()
      }
    }else{
      const player=!t.other||bonus
      if(player){
         const spread=Number(!!keys.KeyD)-Number(!!keys.KeyA)
         a.side=clamp(a.side+dt*1.34*spread,-1.306,1.306)
         yaw=baseYaw+clamp(normTurn(yaw-baseYaw)+dt*.17*(Number(!!keys.ArrowLeft)-Number(!!keys.ArrowRight)),-.287,.287)
         a.bank=clamp(a.bank+dt*1.386*(Number(!!keys.KeyW)-Number(!!keys.KeyS)),-1,1)
         pitch=clamp(pitch,-.457,.042)
         action=()=>{if(a.armed<0)a.armed=time}
         if((holding||keys.KeyE)&&a.armed<0)a.armed=time
         if(a.armed>=0){
            rush=clamp((time-a.armed)/1.22)
            if(!holding&&!keys.KeyE)bowl(3.45+6.38*rush,Math.tan(baseYaw-yaw),a.bank)
         }else rush=0
      }else{rush=clamp((time-scope)*.618);houseTurn()}
      pz+=a.side
      rollingBall.visible=true
      const bx=.894-.493*rush
      rollingBall.position.set(bx,.561-.19*rush,a.side+Math.tan(baseYaw-yaw)*(bx+.78))
      roadBall.rotation.z=time*.169
      if(player&&time>a.started+14&&time-scope>10&&!listening())say('pinOut')
    }
    if(ended)return
    let hint=a.flight?'':t.other?'Ward rolls':a.armed>=0?'Release   ·   '+Math.round(rush*100)+'%':'A / D   Step     ·     Hold E   Draw back'
    $('stance').textContent=(bonus?'Red only':('King   '+king+'     Ward   '+ward+'     ·     End '+(t.end+1)))+(hint?'       '+hint:'')
    $('cue').textContent=a.flight||t.other?'':abs(a.bank)>.05?(a.bank>0?'Right spin':'Left spin')+'  '+Math.round(abs(a.bank)*100)+'%':'W / S   Twist'
    C.position.set(px,py,pz)
    C.rotation.set(pitch,yaw,0)
 }
 startActivity(a)
}
episode('skittles','Out of sight of the upper road','turner',{
 others:['bowlGuest'],accept:(t,k)=>k==='bowlGuest',
 where:t=>t.stage?[alleyStart-1.421,alleyZ,'The back yard']:'turner',
 note:t=>t.stage?'Take the dark ball behind the turner’s house. Two throws per turn. Roll toward the pins. Ward wants the game kept out of the street.':'Will has his own rules for a quiet game behind the turner’s house.',
 say(t,k){
  if(!t.stage)return nextBeat('skittles',1,['pinCall','pinPair','pinWho','pinPorch','pinMoney','pinMoney2','pinRoll'],'The private alley behind the turner’s house')
  if(k==='bowlGuest')speech('pinRim')
  else speech('pinBack','pinRoll')
 },
 return:(t,k)=>speech(k==='bowlGuest'?'pinRest':t.trick?'pinTalk':'pinElse'),
 tick(t){
    alley.visible=dist(-25,138)<62
    if(!alley.visible||dist(alleyStart-.48,alleyZ+.29)>2.579)return
    reach(alleyStart-.48,alleyLevel+.64,alleyZ+.29,.411,()=>{
       if(!t.stage)return optionalTalk(locals.turner)
       startBowling(t,t.complete&&!t.trick)
    })
 }
})

