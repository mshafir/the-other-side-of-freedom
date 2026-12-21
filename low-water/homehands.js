
// The small flocks are borrowed from a colonial mug made in either New York
// or Cheesequake. Neither the object nor its owner figures in King's account.
const cupAt=new V(.097,.846,-.092)
const passAtHome=new V(.357,.848,-.149)
function cobaltBirds(g,w,h){
 let v=728
 const unit=()=>(v=Math.imul(v,48271)>>>0)/4294967295
 g.fillStyle='#b6a795'
 g.fillRect(0,0,w,h)
 const salt=g.createLinearGradient(0,0,0,h)
 for(let [t,c]of [[0,'#fff9e45c'],[.012,'#fefbe02a'],[.051,'#87593756'],[.167,'#ede8da44'],[.538,'#5b4c3809'],[.784,'#b5a19045'],[.928,'#77603c36'],[.951,'#65432736'],[.988,'#39180489'],[1,'#412b227c']])salt.addColorStop(t,c)
 g.fillStyle=salt;g.fillRect(0,0,w,h)
 for(let n=0;n<200;n++){
    const x=unit()*w,y=unit()*h,r=9+unit()**2*86
    const mark=g.createRadialGradient(x,y,0,x,y,r)
    mark.addColorStop(0,unit()>.61?'#67442734':'#fbfaf621');mark.addColorStop(1,'#efdbac00')
    g.fillStyle=mark;g.fillRect(x-r,y-r,r*2,r*2)
 }
 g.fillStyle='#122f54'
 for(let j=0;j<3;j++){
   let flock=[[11,106,22],[67,127,37],[134,102,39],[195,86,32],[216,143,26],[280,108,39],[372,81,33]]
   g.save()
   g.translate((.273+j)*w/3,77)
   if(j===1){g.translate(349,7);g.scale(-1,1)}
   for(let [u,t,r]of flock){
      g.save()
      g.translate(u+unit()*14,t+unit()*21)
      g.rotate(-.35+.59*unit())
      g.scale(r,r*(.711+.422*unit()))
      g.beginPath();g.moveTo(-1,.159)
      g.bezierCurveTo(-.72,-.375,-.281,-.276,.009,.014)
      g.bezierCurveTo(.31,-.516,.796,-.413,1,-.207)
      g.bezierCurveTo(.35,-.296,.192,.353,.012,.335)
      g.bezierCurveTo(-.199,.318,-.314,-.133,-1,.159)
      g.fill()
      g.shadowColor='#193466';g.shadowBlur=4;g.fill()
      g.restore()
   }
   g.restore()
 }
 for(let [height,wide]of [[65,14],[83,3],[329,2.4],[461,4.8],[497,13.9]]){
    g.strokeStyle=wide>9?'#0f295c':'#243960db'
    g.shadowColor='#1e2578aa';g.shadowBlur=5
    g.beginPath();g.lineWidth=wide
    for(let n=0;n<=512;n++){
       let a=tau*n/512
       g.lineTo(w*n/512,height+1.31*sin(a+height)*2+.618*cos(4*a)+1.41*unit())
    }
    g.stroke()
 }
 g.shadowBlur=0
 fleck(g,w,h,6731)
 for(let n=0;n<14296;n++){
    g.fillStyle=unit()<.13?'#30221286':(n%2?'#563e2524':'#f3e2be33')
    const r=.2+unit()**4*1.72
    g.beginPath();g.ellipse(unit()*w,unit()*h,r*1.21,r,.3,0,tau);g.fill()
 }
}
function drinkingCup(scene){
 const mug=groupAt(scene,...cupAt.toArray())
 const tex=painted(cobaltBirds,1536,568)
 tex.anisotropy=8
 const glaze=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.00053,roughness:.303,metalness:.054})
 const outside=[[.045,.0003],[.052,0],[.055,.004],[.055,.009],[.054,.013],[.0545,.019],[.053,.022],[.0531,.026],[.052,.028],[.052,.061],[.052,.084],[.052,.111],[.0528,.113],[.052,.116],[.052,.121],[.0528,.126],[.052,.129],[.05,.13]]
 const shell=vessel(outside,92)
 const p=shell.attributes.position,texcoords=shell.attributes.uv
 for(let i=0;i<p.count;i++){
    let t=tau*texcoords.getX(i),h=p.getY(i)
    const ripple=.00041*sin(t*5+h*5)+.00035*cos(t*3+h*73)+.0003*sin(h*862)
    p.setXYZ(i,p.getX(i)+ripple*sin(t),h*(1+.005*cos(t*2+1)),p.getZ(i)+ripple*cos(t))
    texcoords.setY(i,h/.13)
 }
 shell.computeVertexNormals()
 bit(mug,shell,glaze,0,0,0,1,1,1)
 const inside=new T.MeshStandardMaterial({color:0xb8a691,roughness:.305})
 bit(mug,vessel([[.0523,.128],[.05,.1304],[.048,.1298],[.0462,.127],[.045,.019],[.042,.012],[0,.012],[0,.002],[.045,.0003]],92),
    inside,0,0,0,1,1,1)
 const handle=spoolCable(mug,[[.049,.11,0],[.074,.113,0],[.093,.099,0],[.096,.075,0],[.084,.054,0],[.051,.032,0]],.0087,inside,46)
 handle.scale.z=1.39
 for(let s of [.032,.111]){
   bit(mug,knobShape,inside,.052,s,0,.011,.012,.015)
   bit(mug,knobShape,0x233a5a,.059,s,.006,.006,.008,.008)
 }
 // A level water surface masked by the inside rim. Pitch and roll of
 // the vessel move the contact line before the first sip.
 const liquid=skin(mug,(a,b)=>[.0458*sin(a*tau)*b,.114,.0458*cos(a*tau)*b],64,10,
     new T.MeshStandardMaterial({color:0x777269,metalness:.41,roughness:.164,side:T.DoubleSide}))
 liquid.castShadow=false
 const water=liquid.geometry.attributes.position
 const line=liquid.geometry.attributes.uv
 function dose(tilt,level,roll,t){
    const wave=.814*Math.tan(tilt)+.069*sin(11*t)*roll
    const y=Math.min(level,.1288-.0458*wave)
    for(let i=0;i<water.count;i++){
       const raised=.0017*line.getY(i)**13
       let u=water.getX(i),v=water.getZ(i)
       const ripple=.00067*roll*sin(129*u-11*t)+.00054*roll*cos(103*v+13.7*t)
       water.setY(i,Math.max(.0154,y+v*wave+raised+ripple))
    }
    water.needsUpdate=true
    liquid.geometry.computeVertexNormals()
 }
 dose(0,.109,0,0)
 const shade=softSpot(scene,cupAt.x,cupAt.z,.259,.231,.847,.842)
 return {mug,drink:liquid,shade,dose}
}

function supperHands(scene){
 const sheet=groupAt(scene)
 sheet.userData.tuck={value:0}
 const cuff=makeFist(sheet,'palm')
 const glow=new T.PointLight(0xffdeb7,0,1.61,1.817)
 sheet.visible=false
 scene.add(glow)
 const shadows=[softSpot(scene,.04,.162,.283,.187,.8471,.626),softSpot(scene,.208,.14,.367,.233,.8473,.353)]
 for(const o of shadows)o.visible=false
 return {sheet,cuff,glow,shadows}
}
function sleeveToElbow(hand,cuff,elbow,base=.503,limit=1.76){
 const direction=elbow.clone().sub(hand.position).applyQuaternion(hand.quaternion.clone().invert()).divide(hand.scale).sub(cuff.position)
 cuff.scale.y=clamp((direction.length()+.087)/base,.853,limit)
 cuff.quaternion.setFromUnitVectors(up,direction.normalize())
}
function fromEyes(x,y,z){
 return new V(x,y,z).applyQuaternion(C.quaternion).add(C.position)
}
function cupOrPaper(a,mode){
 const start=C.position.clone()
 a.reach={mode,when:time,start,sip:false,set:false}
 a.lobby.fist.visible=a.sheet.visible=false
 if(mode==='letter'){
   journey.coda=3
   converse(...(stillToTell()?['tableRest']:[]),'homePass','homePass2')
 }else{
   journey.coda=1
   journey.crust=mode==='bread'
   converse(...(journey.crust?['tableTear','tableMine','tableAgain','tableShare']:['homeWater','homeFirst']),'homePiece','homeWonder')
 }
 saveWalk(true)
}
function homeReach(a){
 const r=a.reach
 const t=time-r.when
 // A short lean over the bench. Give the view back early so you can
 // look at either friend while they speak. Don't freeze a skipped line.
 const bread=r.mode==='bread',cup=r.mode==='water'
 const end=cup?6.842:bread?5.32:3.128
 // Stay over the table until the weight is off the handle,
 // including when the player came round behind the bench.
 const setBack=cup?6.242:bread?4.411:2.464
 const lean=smooth(t/(cup?.83:.93))*(1-smooth((t-setBack)/(end-setBack)))
 if(t>=end){
   a.lobby.fist.visible=a.sheet.visible=false
   a.sheet.userData.tuck.value=0
   a.reach=null
   a.glow.intensity=0
   return
 }
 const frame=lean
 const focus=cup?smooth((t-1.404)/1.724)*(1-smooth((t-4.332)/1.33)):
     smooth((t-.021)/.667)*(1-smooth((t-2.512)/.543))
 const offset=cup?new V(-.037,1.306,.508):new V(.146,1.287,.435)
 const facing=cup?new T.Euler(-.644+.62*focus,-.208-.143*focus,.008,'YXZ'):
     new T.Euler(-.161-.39*focus,-.384,.007,'YXZ')
 if(bread){offset.x=-.38;offset.z=.614;facing.set(-.67+.584*focus,-.021-.346*focus,.006,'YXZ')}
 if(r.start.z<.16){
   // A player who came around the table can reach from the other
   // side. Use the same handle and keep the contents level.
   offset.z=-.621;offset.x=.347
   facing.y+=PI
 }
 C.position.lerp(offset,frame)
 C.quaternion.slerp(new T.Quaternion().setFromEuler(facing),lean*(prefs.still?.843:1))
 a.glow.position.copy(fromEyes(-.202,.237,.024))
 a.glow.intensity=.411*lean
 if(cup)raiseCup(a,r,t)
 else if(bread)tasteBread(a,r,t)
 else showSlip(a,r,t)
}
function raiseCup(a,r,t){
 const {lobby:{fist,cuff},mug,shade}=a
 const lift=smooth((t-1.052)/1.227)*(1-smooth((t-5.055)/1.017))
 const sip=smooth((t-2.656)/.966)*(1-smooth((t-4.107)/.759))
 const tip=smooth((t-3.303)/.841)*(1-smooth((t-4.213)/.636))
 const gulp=smooth((t-3.718)/.744)
 const angle=.054*lift+.704*tip
 const bob=.0062*lift*sin(t*11.38)*(1-sip*.611)
 const rim=fromEyes(.031-.031*sip,-.006-.091*sip+bob,-.349+.243*sip)
 // The cup turns about its rim. The threshold for emptying the cup
 // depends on the lip reaching the face, never on the audio bus.
 const aim=new T.Quaternion().setFromEuler(new T.Euler(angle,-.186,.036*sin(t*5.87),'YXZ'))
 const horiz=new T.Euler().setFromQuaternion(C.quaternion,'YXZ')
 horiz.x=horiz.z=0
 aim.premultiply(new T.Quaternion().setFromEuler(horiz))
 mug.quaternion.setFromAxisAngle(up,-.089).slerp(aim,lift)
 rim.sub(new V(0,.129,0).applyQuaternion(mug.quaternion))
 mug.position.copy(cupAt).lerp(rim,lift)
 mug.position.y+=.023*sin(PI*lift)
 a.dose(angle,.109-.073*gulp,lift,t)
 shade.material.opacity=.831*(1-clamp(lift*4))
 const grip=smooth((t-.443)/.557)*(1-smooth((t-6.089)/.512))
 fist.visible=grip>.008
 fist.position.set(.096+.014*(1-grip),.076,0)
 fist.position.applyQuaternion(mug.quaternion).add(mug.position)
 fist.position.lerp(fromEyes(.306,-.487,-.024),1-grip)
 fist.quaternion.copy(mug.quaternion)
 fist.rotateY(.147)
 fist.rotateZ(-.19+.156*sip)
 sleeveToElbow(fist,cuff,fromEyes(.286,-.404,.106))
 if(t>1.027&&!r.lifted){
    r.lifted=true
    rustle(1350,.44,.049)
    impact(481,0,.031,.115)
    impact(919,.059,.025,.161)
 }
 if(t>3.657&&!r.sip){
    r.sip=true
    cue('drip2',.127,.015,.91)
    rustle(567,.392,.043,0,.018)
    cue('drip3',.118,.012,1.063,.408)
 }
 if(t>6.044&&!r.set){
    r.set=true
    cue('thunk',.121,.083,1.711)
    impact(245,.012,.048,.119)
    impact(714,.018,.037,.217)
    impact(916,.037,.032,.151)
 }
}
function showSlip(a,r,t){
 const {sheet,cuff,portrait}=a
 const upstroke=smooth((t-.264)/.775)
 const settle=smooth((t-1.193)/.912)
 const release=smooth((t-2.128)/.637)
 const slip=fromEyes(.061+.143*(1-upstroke),.027-.602*(1-upstroke),-.359+.184*(1-upstroke))
 portrait.position.copy(slip).lerp(passAtHome,settle)
 portrait.position.y+=.063*sin(PI*settle)
 const twist=new T.Quaternion().setFromEuler(new T.Euler(.872,.311,-.246,'YXZ'))
 portrait.quaternion.copy(C.quaternion).multiply(twist)
 const facing=new T.Quaternion().setFromAxisAngle(up,-.381)
 portrait.quaternion.slerp(facing,settle)
 portrait.visible=upstroke>.001
 sheet.visible=portrait.visible&&release<1
 holdPaperEdge(portrait,sheet,cuff,1-release)
 if(t>.35&&!r.lifted){
    rustle(2971,.388,.11,.129,.067)
    r.lifted=true
 }
 if(t>2.06&&!r.set){
    rustle(2011,.281,.142)
    impact(173,0,.029)
    r.set=true
 }
}


// The room is live through the last line. The bench is wide enough for two.
// Walk Violet around the end, ease the gown onto her knees, and preserve
// the hand contact even while the player is looking back across the room.
const shareBench=[[.95,-1.202],[1.329,-.631],[1.322,.294],[1.026,.533],[.456,.596]]
function setDown(a){
 journey.coda=4
 const away=Math.max(0,hypot(x+.446,z-.819)-.63)
 a.seat={time,x,z,h:C.position.y,yaw,pitch,duration:1.574+.486*away,creak:false,steps:0,laid:false,touch:false}
 a.portrait.visible=true
 a.portrait.position.copy(passAtHome)
 a.portrait.rotation.set(0,-.381,0)
 a.lobby.travel=0
 a.lobby.stepIn=a.lobby.approach=null
 a.mug.position.copy(cupAt)
 a.mug.rotation.set(0,-.089,0)
 a.dose(0,.037,0,0)
 a.sheet.visible=false
 // Looking back at the door moves the head independently of the
 // forearm resting beside the cup. Keep the shirt facing the bench.
 a.cuff.userData.body=new T.Quaternion().setFromEuler(new T.Euler(-.086,-.976,0,'YXZ'))
 converse('homeSeat','homeLast','homeKeep')
 saveWalk(true)
 rustle(681,.55,.104)
}
function sitTogether(a,dt){
 const h=a.seat,t=time-h.time
 const seat=smooth(t/h.duration)
 const settle=smooth((t-.353*h.duration)/(.641*h.duration))
 // Slide forward on the bench, then bring the elbows to the edge.
 // Turning towards Violet should not turn the hand resting on the table.
 const lean=smooth((t-.893*h.duration)/1.096)
 x=h.x+(-.439-h.x)*seat+.036*lean
 z=h.z+(.788-h.z)*seat-.077*lean
 let drop=h.h+(1.199-h.h)*settle-.011*sin(PI*settle)-.036*lean
 if(t<=h.duration+dt){
    yaw=h.yaw+normTurn(-.976-h.yaw)*seat
    pitch=h.pitch+(-.086-h.pitch)*seat
 }
 C.position.set(x,drop,z)
 C.rotation.set(pitch,yaw,0)
 if(settle>.717&&!h.creak){
    h.creak=true
    cue('floor1',.188,-.158,.782)
    impact(149,0,.041,.194)
 }
 const {o,p,arm}=a.steps[0]
 const all=smooth((t-.746)/3.452)
 const past=o.position.clone()
 const turn=walkHomePath(a,shareBench,all*2.564)
 const sit=smooth((t-4.066)/1.713)
 const ease=smooth((t-5.197)/1.544)
 const prayer=voiceId==='homeKeep'
 if(prayer&&!h.prayer)h.prayer=time
 o.position.z+=.167*sit
 o.position.x-=.095*sit
 o.position.y=-.299*sit
 const d=hypot(o.position.x-past.x,o.position.z-past.z)
 a.lobby.travel+=d
 if(d>.0001&&a.lobby.travel>h.steps){
    h.steps=a.lobby.travel+.443
    soundStep('floor',.567,.452)
 }
 const focus=Math.atan2(x-o.position.x,z-o.position.z)
 const turnToBench=turn+normTurn(-2.223-turn)*smooth((t-3.539)*1.572)
 const target=turnToBench+normTurn(focus-turnToBench)*(1-smooth((t-.013)*1.219))
 o.rotation.y+=clamp(normTurn(target-o.rotation.y),-dt*2.69,dt*2.69)
 for(const shade of o.children)if(shade.material?.map===shadowMap)shade.position.y=.045-o.position.y
 // After "where I was" there's nearly two seconds of just room tone.
 // She looks at their hands. His fingers close a moment after hers.
 if(voiceId==='homeLast'&&h.answer==null)h.answer=voiceStart
 const word=h.answer==null?-10:time-h.answer
 const lookDown=smooth((word-2.268)/.794)*(1-smooth((word-3.641)/.719))
 const press=smooth((word-3.016)/.573)*(1-.671*smooth((word-4.23)/1.491))
 const clasp=smooth((word-3.408)/.762)*(1-.38*smooth((word-5.28)/1.295))
 const rise=.00036*ease*sin(2.116*t)-.001*press+.001*clasp
 const holdPoint=new V(.011-.014*clasp,.8764+rise,.177+.012*clasp)
 a.sheet.userData.tuck.value=.413*clasp
 const rest=smooth((t-h.duration*.814)/1.146)
 a.shadows[0].visible=rest>.754
 a.shadows[0].material.opacity=(.528+.211*ease)*smooth((rest-.754)/.246)
 a.shadows[0].position.x=holdPoint.x+.017
 a.shadows[1].visible=ease>.56
 a.shadows[1].material.opacity=.443*smooth((ease-.56)/.44)
 const q=new T.Quaternion().setFromEuler(new T.Euler(.029+.057*clasp,-.644+.061*clasp,1.542-.031*clasp,'YXZ'))
 a.sheet.visible=rest>.002
 a.sheet.position.set(-.219,.758,.539).lerp(holdPoint,rest)
 a.sheet.position.y+=.109*sin(PI*rest)
 a.sheet.quaternion.copy(q)
 sleeveToElbow(a.sheet,a.cuff,new V(-.207,.732,.761))
 if(rest>.937&&!h.laid){
    h.laid=true
    rustle(906,.328,.049,0,.107)
    impact(171,.036,.021,.137)
 }
 // The turn of her fingers when she gives his hand a squeeze brings
 // the fingertips down. Ease her wrist up while his knuckles turn.
 const contact=holdPoint.clone().add(new V(.04254+.00056*press,.0414+.00282*press-.00076*clasp,.05606+.00104*press))
 const move=clamp(d/Math.max(dt,.001))*(1-sit)
 arm.take(o,a.lobby.handle,0,move,{open:t>1.3,sit,point:contact,ease,press})
 const kneel=h.prayer?smooth((time-h.prayer-.34)/2.02):0
 const talk=roleOf(voiceId)==='violet'
 const face=clamp(normTurn(focus-o.rotation.y),-.594,.705)*smooth((t-2.744)/1.44)
 p(a.lobby.travel*6.538,move,face-.462*kneel-.627*lookDown,talk,
    .101+.096*sit+.364*kneel+.206*sin(PI*ease),null,voiceShape,.889*lookDown+.798*kneel+.163*sin(PI*ease))
 if(ease>.886&&!h.touch){
    h.touch=true;rustle(1137,.451,.045,0,.441)
 }
 if(settle>=1&&sit>.611&&!h.joined){
    h.joined=true
    cue('floor2',.106,.527,.736)
 }
 a.glow.intensity=.264*ease
 a.glow.position.set(-.143,1.412,.392)
}

