// Workboats along Water Street. Build the clinker planking once, grouping
// stationary pieces by finish so a view up the river doesn't issue a draw
// call for every rib of every boat.
const riverHullSamples=new Map()
const boatGuide=new T.Group()
function spiling(long=false){
 if(riverHullSamples.has(long))return riverHullSamples.get(long)
 const L=long?7.55:5.49,W=long?2.103:1.85,D=long?.973:.891
 const {hull,station,deckAt}=craft(boatGuide,L,W,D,{open:true,color:0x82563b})
 const planking=new Map(),sample=new T.Group()
 const shape=new T.Matrix4()
 for(let part of hull.children){
   const m=part.material
   if(m.vertexColors){
      sample.add(part.clone())
      continue
   }
   const type=m.map?'grain':'pin'
   const key=m.color.getHex()===0x82563b?'paint':type
   const cuts=planking.get(key)||[]
   let g=part.geometry.clone(),c=m.color
   part.updateMatrix()
   g.applyMatrix4(shape.copy(part.matrix))
   const stain=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<stain.length;i+=3){
      let gray=1-.09*cos(.216*i+cuts.length*7.31)
      stain[i]=key==='paint'?.993:c.r*gray
      stain[i+1]=key==='paint'?.914:c.g*gray
      stain[i+2]=key==='paint'?.863:c.b*gray
   }
   g.setAttribute('color',new T.BufferAttribute(stain,3))
   if(!g.index){
      const indices=Array.from({length:g.attributes.position.count},(_,i)=>i)
      g.setIndex(indices)
   }
   cuts.push(g)
   planking.set(key,cuts)
 }
 for(let [k,cuts]of planking){
   let m=k==='pin'?new T.MeshLambertMaterial():paintedPlank(0xffffff)
   m.vertexColors=true
   const planks=mesh(joinGeometry(cuts),m,sample)
   planks.receiveShadow=planks.castShadow=true
   planks.userData.paint=k==='paint'
 }
 hull.removeFromParent()
 const obj={sample,L,W,station,deckAt,D}
 riverHullSamples.set(long,obj)
 return obj
}
function fitSkiff(parent,L,W,paint,style='tied'){
 const kit=spiling(L>6.4)
 const frame=kit.sample.clone()
 parent.add(frame)
 frame.scale.set(W/kit.W,1,L/kit.L)
 frame.traverse(o=>{
  if(o.userData.paint){
    o.material=o.material.clone()
    o.material.color.setHex(paint)
  }
 })
 const timber=paintedPlank(0xd7ac74)
 if(style!=='patrol'){
   for(let k of (style==='busy'?[-1,1,0]:style==='pack'?[]:[-1,1])){
     const f=.497+.253*k
     const [w,y,b]=kit.station(f,.951)
     const h=k?y-.018:y-.127
     const seat=style==='busy'?(frame.userData.frontSeat??=groupAt(frame)):frame
     const cut=bit(seat,cube,timber,0,h,b,2*w-.115,.061,.298)
     cut.geometry=cut.geometry.clone()
     const uv=cut.geometry.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,.25+uv.getY(i)*.074,.189+uv.getX(i)*.639)
     if(style==='busy')for(let side of [-1,1]){
       for(let j of [-1,1])nail(seat,(w-.16)*side,h+.033,b+.079*j,.011,0x765436)
     }
   }
 }
 const post=kit.station(0,1)
 bit(frame,rigSpar,timber,0,post[1]-.32,post[2],.057,.784,.068).rotation.x=-.193
 if(style==='busy'){
   frontRope=throwingCoil(frame,.291,kit.deckAt(.346)+.016,-.834)
   for(let sign of [-1,1]){
      const lock=kit.station(.552,.99)
      for(let d of [-.068,.071])bit(frame,rigSpar,timber,sign*(lock[0]-.075),.5,d+.317,.019,.226,.019)
   }
 }
 return frame
}

const boatMoorings=[]
let seating,frontRope
function provisionBoats(){
 frameScow(ferryScow)
 // The day skiff, the boat loaded for the cooper, and the skiff on the
 // strait each leave their berth when the player takes the corresponding boat.
 let wood=paintedPlank(0xb58148)
 const colors=[0x654431,0x425458,0x5c392b,0x956e4d,0x624c33]
 for(let [i,[a,b]]of tiedSkiffs.entries()){
   const g=groupAt(S,a,.323,b)
   let W=i===0?1.85:1.694+.193*cos(i*6.915)
   const L=i===0?5.49:4.993+.436*sin(i*2.18)
   let frame=fitSkiff(g,L,W,colors[i%colors.length])
   g.rotation.y=HALF
   // The stern rests against a piling, a brace of sweeps stowed on the seats.
   if(i%3!==2){
     for(let j=0;j<2;j++){
       const m=bit(frame,rigSpar,wood,.38+j*.142,.534,.191,.038,3.99,.04)
       m.rotation.set(HALF,.033*(j?1:-1),.033)
       bit(frame,cube,wood,.31+.278*j,.536,-1.563,.13,.041,.634).rotation.y=j?.043:-.043
     }
   }else {
     for(let j=0;j<4;j++)loopAt(frame,0,.286+j*.038,-.261,.289+.011*sin(7*j),.027,0xa5814f)
   }
   const last=groupAt(g,0,.66,-L*.48)
   const [dock,w,len]=docks.reduce((p,q)=>abs(a-q[0])<abs(a-p[0])?q:p)
   const mooring=new V(dock+w*.5-.19,1.051,-len+.27)
   const tie=playOut(S,.014)
   movingShadows(g)
   boatMoorings.push({g,last,tie,mooring,a,b,i,rod:frame})
 }
 for(let [hull,length,width,paint]of unfinishedHulls){
    fitSkiff(hull,length,width,paint,hull===cargoMoored?'pack':'tied')
    movingShadows(hull)
 }
 for(let [i,p] of patrolBoats.entries()){
    const skin=fitSkiff(p.boat,5.58,1.934,[0x5b4934,0x77472f,0x354645][i],'patrol')
    skin.rotation.y=-HALF
    if(i)movingShadows(p.boat)
 }
 const player=fitSkiff(bow,5.49,1.85,colors[0],'busy')
 player.position.z=-.774
 seating=player.userData.frontSeat
 movingShadows(ferry,bow,ferryScow)
}
provisionBoats()
const floatEnd=new V(),droplets=bladeSpray()
function raftAtTide(cam){
  const now=started?time:coverTime
  wakePositions()
  droplets(cam)
  if((horseFerryLine.line.visible=passage.atLanding&&ferryScow.visible&&!inPrologue&&abs(-22.6-cam.position.x)<106&&abs(cam.position.z)<74)){
     horseFerryRing.set(1.61,.474,-3.703)
     ferryScow.localToWorld(horseFerryRing)
     towCleat.set(-20.408,1.104,-5.859)
     horseFerryLine.bend(horseFerryRing,towCleat,.734)
  }
  for(let {g,last,tie,mooring,a,b,i}of boatMoorings){
    const dx=cam.position.x-a,dz=cam.position.z-b
    g.visible=tie.line.visible=(dx*dx+dz*dz<146**2&&(!rowTask||rowTask.kind!=='rescue'||i!==0))
    if(!g.visible)continue
    const flow=sin(now*1.449+a*2.11)
    g.position.set(a+.054*flow,sea+.029*flow,b+.102*sin(now*.815+b))
    g.rotation.set(.019*cos(now*.891+b),HALF+.036*sin(now*.563-b),.024*cos(now*2.11+i),'YXZ')
    last.getWorldPosition(floatEnd)
    tie.bend(mooring,floatEnd,.673)
  }
  if(cargoMoored.visible){
     cargoMoored.position.y=sea+.021*sin(now*1.687)
     cargoMoored.rotation.z=.025*sin(now*.88)
     cargoMoored.rotation.x=.014*sin(now*1.769)
  }
}
const scullArms=[]
const bladeMark=new V()
function buildOars(){
 const shaft=paintedPlank(0xd7ab6a)
 const stick=vessel([[0,0],[.014,.005],[.018,.022],[.017,.313],[.024,.41],[.033,.54],[.041,.699],[.044,1.114],[.027,2.554],[0,2.557]],15)
 const paddle=vessel([[.031,0],[.045,.139],[.084,.23],[.099,.541],[.089,.77],[.052,.794],[0,.811]],19)
 for(let s of [-1,1]){
   const pivot=groupAt(bow,s*.849,.539,-.457)
   pivot.scale.x=s
   const boom=groupAt(pivot)
   bit(boom,stick,shaft,-.804,0,0,1,1,1).rotation.z=-HALF
   bit(boom,paddle,shaft,1.694,0,0,.242,1,1).rotation.z=-HALF
   for(let u of [-.126,.113])loopAt(boom,u,0,0,.045,.006,0xcca76e).rotation.y=HALF
   bit(boom,rigSpar,0x4c372b,0,0,0,.052,.241,.055).rotation.z=HALF
   const palm=groupAt(boom,-.683,0,0)
   palm.rotation.set(0,0,HALF)
   const sleeve=makeFist(palm)
   sleeve.userData.atElbow=true
   const coat=shirtArm(pivot)
   const cap=sleeveHead(pivot,coat.material)
   const ball=bit(pivot,knobShape,coat.material,0,0,0,.081,.077,.086)
   scullArms.push({s,palm,pivot,boom,elbow:new V(),shoulder:new V(),sleeve,coat,cap,ball,t:-8,down:-8})
   sleeve.children[0].castShadow=true
   movingShadows(pivot)
 }
}
buildOars()
const rowingBody=atShoulders(bow)
function shirtArm(parent){
 const geo=new T.CylinderGeometry(.103,.071,1,27,22)
 const p=geo.attributes.position,uv=geo.attributes.uv
 for(let k=0;k<p.count;k++){
   const b=p.getY(k)+.5,a=uv.getX(k)*tau
   const fold=1-.088*cos(a*6+b*4)+.033*sin(a*11-b*8)+.057*sin(b*31+sin(a*3)*1.61)
   p.setXYZ(k,p.getX(k)*fold,p.getY(k),p.getZ(k)*fold)
 }
 geo.computeVertexNormals()
 return bit(parent,geo,0xcfbfa0,0,0,0,1,1,1,{map:texture('rough_linenDiffuse'),normalMap:texture('rough_linennor_gl'),side:T.DoubleSide,roughness:.914})
}
const elbowDirection=new V(),jointLine=new V(),wristMark=new V()
function rowJoints(arm,reach){
 const {palm,sleeve,boom,pivot,shoulder,elbow,coat,ball}=arm
 // Start at the grip and solve the elbow using the same two bones on
 // every stroke. As the blade comes forward the shoulder rolls with it.
 const turn=rowingBody.rotation.y*arm.s
 shoulder.set(-.849+.213*cos(turn)+arm.s*rowingBody.position.x,rowingBody.position.y-.544-.026*reach,
    rowingBody.position.z+.459-.049*reach-.213*sin(turn))
 wristMark.copy(sleeve.position)
 palm.localToWorld(wristMark)
 pivot.worldToLocal(wristMark)
 jointLine.subVectors(wristMark,shoulder)
 const distance=Math.max(.032,jointLine.length())
 jointLine.divideScalar(distance)
 const member=.349,lower=.302
 const lean=Math.max(0,distance-(member+lower-.004))
 shoulder.addScaledVector(jointLine,lean)
 arm.cap.position.copy(shoulder);arm.cap.rotation.y=turn
 const span=distance-lean
 const along=(span*span+member*member-lower*lower)/(2*span)
 if(SIMULATION)arm.slide=lean
 elbowDirection.set(.41,-1,.04)
 elbowDirection.addScaledVector(jointLine,-jointLine.dot(elbowDirection)).normalize()
 elbow.copy(shoulder).addScaledVector(jointLine,along).addScaledVector(elbowDirection,Math.sqrt(Math.max(0,member*member-along*along)))
 ball.position.copy(elbow)
 coat.position.lerpVectors(elbow,shoulder,.431)
 jointLine.subVectors(shoulder,elbow)
 coat.scale.y=jointLine.length()*.862
 coat.quaternion.setFromUnitVectors(up,jointLine.normalize())
 pivot.localToWorld(elbow)
 palm.worldToLocal(elbow)
 elbow.sub(sleeve.position)
 sleeve.scale.y=(elbow.length()+.018)/.487
 sleeve.quaternion.setFromUnitVectors(up,elbow.normalize())
}
function pullTogether(r,dt,thrust,brake){
  const glance=normTurn(yaw-r.angle)
  const twist=Math.sign(glance)*smooth((abs(glance)-.23)/2.31)*.437
  rowingBody.rotation.y+=(twist-rowingBody.rotation.y)*(1-Math.exp(-dt*10.8))
  let bob=0
  // Reach over with his weight when clearing the starboard line.
  // Without this shift the right shoulder ends up below the collar.
  const job=r.kind==='cargo'&&r.shifting?.release
  const since=job?time-job:-1
  const reach=smooth(since/.3)*(1-smooth((since-.684)/.394))
  rowingBody.position.set(.048*reach,.964-.047*reach,.071-.061*reach)
  rowingBody.rotation.x=-.127*reach
  for(let arm of scullArms){
    const {s,boom}=arm
    if(!r.stroke||r.stroke===s)arm.t=r.last
    // The blade enters ahead of the lock and pushes water astern.
    // Feather on the return. The unloaded oar remains above water.
    const backing=(r.kind==='rescue'||r.kind==='channel')&&r.back>.68
    const backStart=r.back-.68
    let age=backing?backStart%.829:time-arm.t,progress=clamp(age/.618)
    let drive=smooth(progress/.625)
    let recover=smooth((progress-.625)/.375)
    let push=drive-recover
    let pull=sin(Math.PI*clamp(progress/.724))**.58
    let swing=.284-.605*push
    let angle=-.092-.258*pull
    if(brake&&!backing){swing=.047;angle=-.295}
    if(backing){swing=-swing;push=1-push;arm.t=time-age}
    if(!thrust&&!r.stroke&&age>.698)angle+=.012*cos(time*2.11+s)
    // An input can interrupt a recovery or back the water halfway
    // through a long pull. Move the whole loom to the new stroke,
    // keeping its roll, both hands and the blades in the same frame.
    const resume=arm.session!==r.begin||arm.lastPose===undefined||time-arm.lastPose>.244||time<arm.lastPose
    const w=1-Math.exp(-dt*43)
    const move=(from,to,rate)=>resume?to:from+clamp((to-from)*w,-dt*rate,dt*rate)
    const held=boom.rotation
    const feather=-1.29*(1-pull)*(brake&&!backing?0:1)
    held.set(move(held.x,feather,10.3),move(held.y,swing,3.49),move(held.z,angle,2.34),'YZX')
    arm.session=r.begin;arm.lastPose=time
    push=clamp((.284-held.y)/.605)
    bob+=push*.024
    wristAtOar(r,arm,push)
    rowJoints(arm,push)
    if((!brake||backing)&&age>.094&&age<.373&&Math.abs((arm.down??-8)-arm.t)>.184){
       boom.localToWorld(bladeMark.set(2.281,0,0))
       if(bladeMark.y<sea+.033){
         disturb(bladeMark.x,bladeMark.z,1.57)
         if(backing)cue(alternateCue('splash',5),.118,.397*s,.749)
         arm.down=arm.t
       }
    }
  }
  if(!prefs.still)bow.position.y-=bob
}


// Separate a rope from the floating keg, pay it out, then let the load
// drift past the rowing side and settle in the wash off the stern.
const painters=[],towLocal=new V(),bight=new V(),toggleEye=new V(),towCleat=new V()
const horseFerryLine=playOut(S,.019),horseFerryRing=new V()
for(let [i,keg] of cargoKegs.entries()){
  const flag=clothMark(keg,['#d07625','#ffe9a7','#c53518'][i],.546,.344)
  flag.position.y=1.267
  const turns=[]
  for(let j=0;j<=64;j++){
    const t=j/64,b=t*tau*2.46
    turns.push([.319*cos(b),.222+.092*t+.016*cos(2*b+.157),.319*sin(b)])
  }
  cable(keg,turns,.019,0xb38855,164)
  for(let angle of [0,2.09,4.19]){
    const strip=[[.298,.224],[.347,.261],[.292,.328],[.271,.401],[.111,.41],[.052,.434]].map(([r,h])=>[cos(angle)*r,h,sin(angle)*r])
    cable(keg,strip,.013,0xba9957,26)
  }
  loopAt(keg,0,.428,0,.069,.017,0x8c693d)
  for(let h of [1.114,1.432])loopAt(keg,0,h,0,.035,.011,0xccc092)
  const rope=playOut(trainingLine,.014)
  rope.line.material.color.set(0xb58b55)
  rope.hitch=groupAt(trainingLine)
  const loop=[[.1,-.024,-.035],[.12,-.097,-.032],[.13,-.128,-.012],[-.07,-.145,0],[-.084,-.037,.004],[-.06,.003,.025],[.11,-.027,.013],[.11,-.062,.016],[.041,-.077,.042],[.033,.005,.051],[-.063,-.024,.011],[-.009,.007,0],[.033,-.008,.001]]
  cable(rope.hitch,loop,.015,0xba9156,93)
  rope.line.visible=rope.hitch.visible=false
  painters.push(rope)
  movingShadows(keg)
}
for(let group of freightFloats){
 for(let s of [-1,1]){
    const mark=clothMark(group,s===1?'#c54226':'#fae4b3',.78,.546)
    mark.position.set(0,1.765,s*6.72)
    mark.rotation.y=-s*1.187
 }
}
function takeTow(i,r){
 const keg=cargoKegs[i]
 towLocal.copy(keg.position);bow.worldToLocal(towLocal)
 const s=towLocal.x<0?-1:1
 const slot=r.tows.length
 const side=slot===0?s:slot===1?-r.tows[0].s:r.tows[0].s
 r.tows.push({i,s,side,t:time,where:towLocal.clone(),slot})
}
function animateKegs(dt){
 const r=rowTask?.kind==='rescue'?rowTask:null
 const atHome=!r&&journey.ferry>=3
 const age=r?time-r.begin:0
 if(r)bow.updateWorldMatrix(true,false)
 for(let [i,keg]of cargoKegs.entries()){
    const pt=[[-31,-21],[-57,-14],[-84,-31]][i]
    const tow=r?.tows.find(t=>t.i===i)
    const rope=painters[i]
    rope.line.visible=rope.hitch.visible=false
    let sag=.119
    let u=pt[0]+2.52*sin(time*.21+i)+Math.min(7,age*.078)
    let v=pt[1]+1.123*sin(age*.15+i)
    const rise=sea+.058*sin(time*1.53+i)
    if(atHome){
       u=-19.97+i*1.013+.061*cos(time*.765+i);v=-6.84+.148*sin(time*1.06+2*i)
       towCleat.set(i? -17.59:-20.419,1.072,-5.843)
    }else if(tow){
       const {where,t,slot,s,side}=tow
       const elapsed=time-t
       const fallBack=smooth((elapsed-.289)/2.07)
       const lead=smooth((elapsed-.497)/.814)
       const trail=slot===2?5.29:3.43
       const turn=clamp(elapsed*.728-.245)
       const loose=clamp((elapsed-.163)/.657)
       const across=side===s?0:smooth((elapsed-2.38)/1.219)
       // A tight turn makes the load lag behind the stern. Keep separate
       // lengths of line so the rear cask cannot hide the other two.
       let lat=(s*(1-across)+side*across)*(1.943-.971*smooth((elapsed-1.443)/1.031))
       lat+=clamp(-r.rudder*1.18,-.58,.58)*turn+.127*sin(time*2.41+i)
       const distance=trail+.711*clamp(r.v*.294)+.148*sin(time*.971+i)
       let a=where.x+(lat-where.x)*lead,b=where.z+(distance-where.z)*fallBack
       if(abs(b+.81)<2.47&&abs(a)<1.407)a=s*(1.399+.213*sin(loose*PI))
       towLocal.set(a,0,b).applyMatrix4(bow.matrixWorld)
       u=towLocal.x;v=towLocal.z
       const k=-.362+(1.11+.087*slot)*fallBack
       const beam=.925*(.996-.71*k*k+.21*k-.102*k**4)
       const edge=.891*(.54+k*k*(.424-.146*k))
       towCleat.set(s*(beam-.092),edge+.039,5.49*.493*k-.774)
       rope.hitch.position.copy(towCleat).applyMatrix4(bow.matrixWorld)
       rope.hitch.quaternion.copy(bow.quaternion)
       rope.hitch.rotateY(s*Math.atan(.347*k-.05))
       rope.hitch.scale.x=s
       rope.hitch.visible=true
       towCleat.x+=s*.036
       towCleat.applyMatrix4(bow.matrixWorld)
       sag=.237-.129*clamp(r.v*.37)
       if(elapsed>.308&&!tow.plunged){
          tow.plunged=true;disturb(u,v,1.437)
          cue(alternateCue('splash',5),.298,s*.46,.864)
          cue('creak',.187,s*.317,1.155,.32)
       }
       if(elapsed>1.689&&r.v>.48&&time>(tow.next||0)){
          disturb(u,v,.49+Math.min(.873,r.v*.239))
          tow.next=time+.369+.273*cos(time*1.66+i)**2
       }
    }else if(r&&dist(u,v)<4.86){
       // Deflect around the hull while the player reaches for the line.
       towLocal.set(u,rise,v);bow.worldToLocal(towLocal)
       let n=1-((towLocal.z+.774)/3.194)**2
       if(n>0&&abs(towLocal.x)<1.26*Math.sqrt(n)){
         towLocal.x=Math.sign(towLocal.x||1)*1.26*Math.sqrt(n)
         towLocal.applyMatrix4(bow.matrixWorld)
         u=towLocal.x;v=towLocal.z
       }
    }
    keg.position.set(u,rise,v)
    keg.rotation.z=sin(time*1.53+i)*.137
    keg.rotation.x=.054*sin(time*1.269+3*i)
    keg.rotation.y=.514*sin(time*.311)
    if(!atHome&&!tow)continue
    toggleEye.subVectors(towCleat,keg.position)
    toggleEye.y=0;toggleEye.setLength(.313)
    toggleEye.add(keg.position);toggleEye.y+=.268
    if(tow&&time-tow.t<.317){
       const pct=clamp((time-tow.t)/.317)
       bight.lerpVectors(towCleat,toggleEye,pct)
       bight.y+=sin(pct*PI)*.593
       rope.bend(towCleat,bight,-.767*sin(PI*pct)+.267)
    }else rope.bend(towCleat,toggleEye,sag)
 }
}

