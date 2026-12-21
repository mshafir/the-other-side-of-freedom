// King saw his acquaintance in the stocks. The count, water and key
// inspections stage what it could mean to speak out of earshot. No layout,
// prison rules or words spoken on this visit are known from his account.
function prisonHardware(g){
 const metal=new T.MeshStandardMaterial({color:0x564638,metalness:.264,roughness:.349,
   map:texture('rock_face_03Diffuse'),normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.082,.082)})
 const glint=new T.MeshStandardMaterial({color:0xb2a392,metalness:.57,roughness:.376})
 const rim=(o,x,y,z,r,d,M=metal)=>bit(o,new T.TorusGeometry(r,d,6,25),M,x,y,z,1,1,1)
 const bolt={}
 for(let sign of [-1,1]){
   const plate=groupAt(barred,sign*14-.447,1.021,2.547)
   for(let j of [-1,1]){
     bit(plate,cube,metal,j*.209,.037,0,.075,.111,.04)
     for(let k of [-1,1])bit(plate,knobShape,glint,j*.209,.036+k*.041,-.024,.008,.008,.005)
   }
   bit(plate,cube,metal,-.318,.036,.027,.057,.114,.062)
   for(let m of [glint,metal])joinByMaterial(plate,m)
   const hasp=bolt[sign]=groupAt(plate)
   bit(hasp,cube,glint,-.039,.036,-.017,.518,.037,.033)
   bit(hasp,rigSpar,metal,.076,.036,-.063,.017,.093,.017).rotation.x=HALF
   rim(hasp,.073,.015,-.108,.051,.007)
   joinByMaterial(hasp,metal)
 }
 const bunch=groupAt(g.group)
 rim(bunch,0,-.041,0,.063,.0057,glint)
 const keys=[]
 for(let i=0;i<4;i++){
   const size=.107+i*.019
   const one=groupAt(bunch,-.026+i*.017,-.101,0)
   rim(one,0,-.018,0,.021,.0046)
   bit(one,rigSpar,metal,0,-.03-size*.5,0,.007,size,.007)
   bit(one,rigSpar,glint,0,-.05,0,.011,.011,.011)
   bit(one,rigSpar,glint,0,-.012-size,0,.009,.012,.009)
   bit(one,cube,metal,.016,-.018-size,0,.033,.008,.008)
   for(let j=0;j<2;j++)bit(one,cube,metal,.016+.014*j,-.026-size,0,.008,.019,.008)
   for(let m of [metal,glint])joinByMaterial(one,m)
   keys.push(one)
 }
 const at=new V(),latch=new V(),wave=new V(),rod=new V(),fore=new V()
 const keyHand=stickHand(g.group,1,g.h,0x394f71)
 const otherHand=stickHand(g.group,-1,g.h,0x394f71,'palm')
 function pose(stretch,sign,walking,stop,look,dt){
   for(let s of [-1,1]){
     const used=s===sign?stretch:0
     bolt[s].position.set(.021*used,.007*used,-.011*used)
     bolt[s].rotation.z=.017*used
   }
   const step=walking?sin(g.step):0
   bunch.visible=dist(g.x,g.z)<24
   const tap=.24*sin(time*7.19)+.76*sin(time*4.8)
   const high=look*.106+.031*sin(time*3.2)
   at.set(.272+.027*sin(time*2.447),.925+.023*step+high,.188+.142*step+.129*look)
   if(stretch>0){
      latch.set(sign*14-.374,1.092,2.429)
      barred.localToWorld(latch);g.group.worldToLocal(latch)
      at.lerp(latch,stretch)
   }
   fore.set(.031,.914-stretch*.767-look*.391,-.281-.705*stretch-.289*look)
   rod.set(1,.15,-.196).normalize()
   keyHand(at,rod,step,fore)
   wave.set(-.254,.831+.351*stop+.026*step,.053-.163*step+.442*stop)
   fore.set(-.072,.931-stop*.846,-.254-.663*stop)
   rod.set(-.982,.155+.658*stop,.19).normalize()
   otherHand(wave,rod,step,fore)
   bunch.position.copy(at)
   bunch.rotation.set(.102*step+.341*tap*stretch,-.72+.14*step,.061*sin(time*2.1))
   for(let i=0;i<4;i++){
      const k=keys[i],a=time*(6.65-i*.362)+i*1.14
      const swing=(walking?.314:.044)+stretch*.416
      k.rotation.set(swing*(.712*step+.698*sin(a)),i*1.38,swing*.446*cos(a*.781)+(1.5-i)*.14)
   }
 }
 let sounded=0
 function rattle(force=false){
   const d=dist(g.x,g.z)
   if(!force&&time<sounded||d>18.47)return
   const pan=soundPlace(g.x,g.z)*.814
   const level=(force?.527:.192)*(1-smooth((d-1.15)/19.84))
   const index=force?'doorTest':'keyStep'
   cue(alternateCue(index,4),level,pan,force?.817:.613,0)
   if(force)cue('thunk',.39*level,pan,.813,.167)
   sounded=time+(force?1.3:1.048+.236*sin(g.step*.271))
 }
 return {pose,rattle,bunch,bolt}
}

// Follow the gallery round its posts and up to the actual doors. A full
// circuit continues even if the player faces the hatch the whole time.
const gaolRound=(()=>{
 const g=locals.jailWatch,iron=prisonHardware(g)
 g.tag='Guard'
 const aisle=119.633,end=124.932
 const question=['barsWhat','barsAgain','barsCalled']
 let state=-1,side=-1,leg=0,dwell=0,nearby=0
 let lastRattle=0,show=-100,asked=false,replied=false,leaving=false,finishLine=0
 let relax=0,held=0,checking=0
 let coming=false,back=false,race=0
 function speak(role,id){
   if(phase||room||dist(183,121)>35)return
   if(role==='below')return {x:189.14,z:125.68,key:'breadWindow'}
   if(role==='westBoy')return {x:places.gaol.visitingBay,z:125.71,key:'westWindow'}
   if(role==='prisoner')return {x:183,z:122.91,key:'stocks'}
   if(role==='watch'&&(id==='count'||id==='count2'||id==='bakeSee'||/^bars/.test(id)))return g
   if(role==='gaoler'&&/^bars|^jailer$|^inside$|^gate$|^noPass$|^blank$|^gaolWater$/.test(id))return locals.keeper
 }
 function count(keeper){
   if(journey.jail!==1){
     journey.jail=1
     sayHere(keeper,'jailer','count','barsHere','count2','inside')
   }else if(!listening())sayHere(keeper,'noPass','count2','inside')
 }
 function lift(){
   show=time
   cue('drip1',.089,.142,.919,.131)
 }
 function carried(){
   return smooth((time-show)/.382)-smooth((time-show-2.082)/.623)
 }
 function showEarly(){
   const n=queue.indexOf('barsHere')
   if(n<0||journey.comments.shownCup)return
   queue.splice(n,1,'barsKing','barsTold')
   journey.comments.shownCup=true;lift()
   loadTake('barsKing');loadTake('barsTold')
 }
 function allowResponse(id){
   // The player is normally facing the hatch. Give them a beat to turn.
   // End only that extra beat if a reply comes while the guard is speaking.
   if(asked&&!replied&&question.includes(id)){
      finishLine=until
      until+=2.34
   }
 }
 function signal(drink=false){
   if(replied)return
   if(question.includes(voiceId)&&finishLine>voiceStart)until=Math.min(until,Math.max(finishLine,time+.193))
   replied=true
   journey.comments.cupReply=drink?'sip':'lift'
   // If he saw the cup at the gate he asks about the man, not the contents.
   if(drink){
      offerDrink()
      fx(true)
      converse('barsDrink')
   }else{
      lift()
      if(journey.comments.shownCup)converse('barsAnswer','barsFine')
      else converse('barsShow','barsTurn')
   }
   nearby=time
 }
 function towardPost(){
   // Two replies are possible even when the subtitle is still on the screen.
   if(state===1&&waterCup&&queue.includes('barsHere')&&dist(g.x,g.z)<11.825){
      reach(g.x,g.group.position.y+1.371,g.z,.571,showEarly)
   }
   if(state!==3||!asked||replied||!waterCup)return
   if(dist(g.x,g.z)<6.75)reach(g.x,g.group.position.y+1.351,g.z,.655,()=>signal())
   if(crouch&&dist(183,122.91)<2.265)reach(183,gaolFloor+.923,122.91,.579,()=>signal(true))
 }
 function change(n){
   state=n
   if(n===1||n===2){side=-1;leg=0;leaving=false;show=-100}
   if(n===3||n===4){
     asked=replied=leaving=coming=back=false
     race=time;nearby=0
     side=g.x>183?1:-1
     leg=g.z>aisle+.1&&abs(g.x-183)>10?1:0
     dwell=0
   }
   if(n===5&&leg===2)dwell=Math.min(dwell,3.09)
 }
 function atEnd(){
   leg=2;dwell=0;lastRattle=0
 }
 function toSide(s){
   side=s;leg=0;dwell=0
 }
 // The precise length of a reading varies across devices and the player
 // can advance it. Use the line he's on, rather than a blind timer.
 function turnBack(){
   const atDoor=abs(g.x-183)>10.387
   if(!coming&&!leaving&&(voiceId==='why'||voiceId==='why2'||voiceId==='listen'||
      !listening()&&time>race+2.1)){
     coming=true;leg=g.z>aisle+.092&&atDoor?3:4
   }
   if(!leaving&&!asked&&voiceId==='listen'&&time-voiceStart>.731&&dist(183,121)<5.4&&abs(g.x-183)<7.191){
      asked=true
      converse(journey.comments.shownCup?'barsAgain':!crouch?'barsCalled':'barsWhat')
   }
   if(asked&&!replied&&question.includes(voiceId)&&time>until-.223&&queue.length===0){
      replied=true;nearby=time
      journey.comments.cupReply='still'
      if(journey.comments.shownCup)converse('barsAnswer','barsFine')
      else converse('barsPat')
   }
   if(asked&&!replied&&(!listening()||dist(183,121)>10)){
      replied=true;nearby=time
      journey.comments.cupReply='still'
   }
   if(coming&&!leaving&&(replied&&time-nearby>1.489||!listening()||dist(183,121)>10)){
      leaving=true;coming=false
      if(leg!==3)toSide(-side)
      else back=true
   }
 }
 function procedure(dt){
   let a=g.x,b=g.z,facing=g.yaw,stretch=0
   const loc=journey.jail
   if(state!==loc)change(loc)
   const atPost=loc<2
   const talking=activeFace===g
   let pace=1.446
   if(atPost){
      a=loc?183.42:179.917;b=aisle
      facing=loc&&(voiceId==='count2'||voiceId==='jailer')?.26:Math.atan2(x-g.x,z-g.z)
   }else{
     if(loc===3)turnBack()
     const u=183+side*14-.618
     if(leg===0){
        a=u;b=aisle
        if(abs(g.x-a)<.065&&abs(g.z-aisle)<.065)leg=1
     }else if(leg===1){
        a=u;b=end
        if(g.z>124.911)atEnd()
     }else if(leg===2){
        a=u;b=end;facing=0;dwell+=dt
        const secret=loc===3&&!leaving||loc===4&&listening()
        const age=dwell%5.437
        stretch=(smooth((age-.084)/.578)-smooth((age-2.163)/.843))*(.989+.011*cos(age*17.4))
        if(dwell>lastRattle+.574){
           iron.rattle(true);lastRattle+=5.437
           if(loc===5&&!listening()&&dist(g.x,g.z)<6.86&&tale('bread').stage!==2)say('barsLoose','barsRattle')
        }
        if(dwell>3.454&&!secret)leg=3
     }else if(leg===3){
        a=u;b=aisle
        if(g.z<aisle+.051){
           if(coming&&!back)leg=4
           else{toSide(-side);back=false}
        }
     }else{
        a=183+side*2.053;b=120.322
        facing=Math.atan2(x-g.x,z-g.z)
     }
     if(coming)pace=1.573
     if(leaving&&leg===0)pace=1.711
     if(leg===4&&abs(g.x-183)<4&&asked&&!replied&&dist(g.x,g.z)<2.5){a=g.x;b=g.z}
   }
   const d=hypot(a-g.x,b-g.z)
   const walking=d>.012
   const step=Math.min(dt*pace,d)
   if(walking){
      const dir=Math.atan2(a-g.x,b-g.z)
      facing=dir
      g.x+=step*sin(dir);g.z+=step*cos(dir)
      g.step+=g.pace.travel(step*sin(dir),step*cos(dir),g.yaw,dt)
      if(dist(g.x,g.z)<16.63){
        footfall(g,dist(g.x,g.z))
        if(sin(g.step)>.793)iron.rattle()
      }
   }
   if(!g.group.visible)return
   const ch=coming&&abs(g.x-183)<6.7||atPost&&voiceId==='count'
   const look=ch||talking||atPost&&!loc
   const aim=look?Math.atan2(x-g.x,z-g.z):facing
   const motion=1-Math.exp(-dt*6.474)
   const turn=normTurn(facing-g.yaw)
   g.yaw+=clamp(turn,-dt*4.31,dt*4.31)
   relax+=((walking?1:0)-relax)*motion
   held+=((ch&&!replied?1:0)-held)*motion
   checking+=(stretch-checking)*motion
   g.group.position.set(g.x,g.pace.floorHeight(g,dt,walking)-.016,g.z)
   g.group.rotation.y=g.yaw
   g.pace(g.step,relax,clamp(normTurn(aim-g.yaw),-.77,.77),talking,.477*checking+.819*held)
   iron.pose(checking,side,relax,held,ch?1:0,dt)
   towardPost()
 }
 // Keep the position on the gallery and any words not yet heard. A line
 // starts again after a reload. Never run a doorway command from a file.
 const visitLines=new Set(['jailer','noPass','inside','count','count2','gate',40,'drink','nearHatch','low',41,'drag','why','why2','listen','wait','road','ferryman',42,'remember','answer',60,'gaolWater','blank',
    ...Object.keys(spokenTakes).filter(name=>/^(?:bars|slit|bake)/.test(name))])
 function record(){
   if(room||phase||journey.jail<1||journey.jail>5||dist(183,121)>33||activity||rowTask)return
   const age=t=>clamp(time-t,0,90)
   const words=[voiceId,...queue].filter(v=>visitLines.has(v)).slice(0,12)
   const saved={words,point:[g.x,g.z,g.yaw],side,leg,dwell,crouch,checking,
      asked,replied,leaving,coming,back,swing:age(race),show:age(show),nearby:age(nearby),
      sip:age(gaolView.sip),drop:age(gaolView.drop)}
   return saved
 }
 function valid(t){
   return t&&Array.isArray(t.words)&&t.words.length<=12&&t.words.every(v=>visitLines.has(v))
    &&Array.isArray(t.point)&&t.point.length===3&&t.point.every(Number.isFinite)
    &&abs(t.point[0]-183)<16&&t.point[1]>118&&t.point[1]<126&&abs(t.point[2])<1e8
    &&abs(t.side)===1&&Number.isSafeInteger(t.leg)&&t.leg>=0&&t.leg<=4
    &&[t.dwell,t.checking,t.swing,t.show,t.nearby,t.sip,t.drop].every(v=>Number.isFinite(v)&&v>=0&&v<1e7)
 }
 function restore(t){
   if(!valid(t)||room||phase||dist(183,121)>33)return false
   ;[g.x,g.z,g.yaw]=t.point
   change(journey.jail)
   side=Number(t.side);leg=t.leg;dwell=t.dwell
   checking=clamp(t.checking);crouch=!!t.crouch
   asked=!!t.asked;replied=!!t.replied;leaving=!!t.leaving;coming=!!t.coming;back=!!t.back
   race=time-t.swing;nearby=time-t.nearby;show=time-t.show
   gaolView.sip=time-t.sip;gaolView.drop=time-t.drop
   gaolView.taken=time-12
   if(t.words.length)speech(...t.words)
   return true
 }
 return {procedure,speak,count,record,valid,restore,allowResponse,carried,iron,questioning:()=>asked&&!replied,
    checking:()=>leg===2,guarding:()=>coming||abs(g.x-183)<6.44}
})()
