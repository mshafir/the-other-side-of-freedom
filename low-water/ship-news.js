
// The upper left of the New-Jersey Gazette, 26 September 1781, p. 2.
// This separate clipping has nothing to do with Ned's two October notices.
// Its only durable effect is what Boston can tell the people he asks for help.
const septemberColumn=texture('gazetteSeptember26')
function cooperReport(a,base,freeTable){
 const group=groupAt(base),pin=groupAt(group),iron=groupAt(group)
 const wood=surface('weathered_planks',0x985832),w=1.552,d=.794
 const brass=new T.MeshStandardMaterial({color:0xb68948,roughness:.42,metalness:.35})
 const steel=new T.MeshStandardMaterial({color:0x686057,roughness:.45,metalness:.4})
 const turned=vessel([[.001,-.517],[.039,-.517],[.056,-.5],[.054,-.472],[.038,-.467],
      [.033,-.442],[.041,-.433],[.041,.433],[.033,.442],[.038,.467],
      [.054,.472],[.056,.5],[.039,.517],[.001,.517]],29)
 bit(pin,turned,wood,0,0,0,1,1,1).rotation.x=HALF
 for(const sign of [-1,1]){
   bit(pin,coinShape,brass,0,0,sign*.43,.044,.022,.044).rotation.x=HALF
   bit(pin,coinShape,0x482813,0,0,sign*.518,.014,.003,.014).rotation.x=HALF
 }
 // Ferrules and a short ash handle, like the driver he uses outside.
 const handle=vessel([[.03,-.235],[.061,-.234],[.069,-.22],[.061,-.123],
    [.047,-.095],[.041,.144],[.057,.157],[.053,.218],[.043,.223],[0,.223]],12)
 bit(iron,handle,wood,0,0,0,1,1,1).rotation.x=HALF
 for(const at of [-.19,.19]){
    bit(iron,coinShape,steel,0,0,at,at<0?.071:.064,.057,at<0?.071:.064).rotation.x=HALF
    bit(iron,coinShape,brass,0,0,at*.79,.066,.011,.066).rotation.x=HALF
 }
 bit(iron,cube,steel,0,0,-.237,.113,.095,.076)
 bit(iron,cube,0x403b37,0,0,-.268,.121,.091,.036)
 const shadow=softSpot(group,0,0,1.97,.986,-.005,.653)
 const shade=softSpot(group,0,0,.227,.987,.006,.868)
 const knock=softSpot(group,0,0,.253,.662,.009,.788)
 const sailor=groupAt(group),cooper=groupAt(group)
 // Each grasp follows its own tool. The ferrule turns in Boston's grip.
 cooper.userData.skinTone=new T.Color(2.864,3.567,3.96)
 const shirt=makeFist(sailor),blue=makeFist(cooper)
 blue.children[0].material.color.set(0xadc9d9)
 blue.userData.across=true
 sailor.scale.setScalar(1.928)
 sailor.rotation.set(-HALF,1.244,0,'XYZ')
 cooper.scale.setScalar(2.052)
 const forearm=new V()
 const his=softSpot(group,0,-.43,.411,.641,.011,.5)
 const mine=softSpot(group,0,.489,.421,.591,.011,.52)
 let reach=0
 const image=painted((g,b,h)=>{
    g.fillStyle='#dfc398';g.fillRect(0,0,b,h)
    if(septemberColumn.image?.complete)g.drawImage(septemberColumn.image,103,773,770,394,6,3,b-12,h-6)
 },776,397)
 image.anisotropy=6
 const N=108
 const sheet=new T.PlaneGeometry(1,1,N,1)
 const stock=new T.MeshStandardMaterial({map:image,roughness:.91,side:T.DoubleSide,emissive:0x100a04})
 const piece=bit(group,sheet,stock,0,0,0,1,1,1)
 piece.frustumCulled=false
 let handed=false,pulling=false,latched=false,extension=0,front=0,onIron=0,tip=0
 let offered=0,entry=0,idle=0,pickup=0,pre=0,initial=-1
 function busy(){return handed||front>.014}
 function bend(f){
    if(f===initial)return
    initial=f
    const radius=.061-.014*f
    const flat=w*(.241+.759*f)
    const roll=Math.min(w-flat,radius*5.79)
    const end=flat-w*.5
    const {position,normal,uv}=sheet.attributes
    // Represent a straight run of paper and the outer turn of the roll.
    // Its printed lines retain their length as it unwinds.
    for(let i=0;i<=N;i++){
       const span=i<=71?flat*i/71:flat+roll*(i-71)/(N-71)
       const angle=Math.max(0,span-flat)/radius
       const u=span<flat?span-.5*w:end+sin(angle)*radius
       const y=(1-cos(angle))*radius
       for(let j=0;j<=1;j++){
          const k=i+j*(N+1)
          position.setXYZ(k,u,y,(j-.5)*d)
          normal.setXYZ(k,-sin(angle),cos(angle),0)
          uv.setXY(k,span/w,1-j)
       }
    }
    position.needsUpdate=normal.needsUpdate=uv.needsUpdate=true
    tip=end
    pin.rotation.z=flat/radius
    pin.position.y=radius+.002
    shadow.position.x=(end-w*.5)*.5
    shadow.scale.x=flat+.322
    R.shadowMap.needsUpdate=true
 }
 function layout(){
    const s=smooth(front),v=smooth(onIron),f=smooth(extension)
    group.scale.setScalar(.372+.628*s)
    group.position.set(.612*(1-s),.069+.053*s+.09*sin(s*PI),.424*(1-s))
    group.rotation.y=.083*(1-s)
    bend(f)
    const pivot=smooth(clamp((f-.919)/.081))
    pin.position.x=tip+pivot*.158
    pin.position.y=.063-.014*f+sin(pivot*PI)*.065
    shade.position.x=pin.position.x
    const move=smooth(clamp((extension-.365)/.635))
    const lift=Math.max(sin(PI*move),move*(1-v))
    // The iron belongs to the cooper on the other side. Closing the
    // article once he has let go must not play his reach in reverse.
    const grasp=handed?smooth((extension-.063)/.289)*(1-smooth((onIron-.32)/.68)):0
    iron.position.set(-.881*(1-move)+.796*move,.072+.128*lift,-.109*move-.324*sin(move*PI))
    iron.rotation.y=.127*(1-move)-.036*move
    iron.rotation.z=.148*lift
    knock.position.set(iron.position.x,.005,iron.position.z)
    knock.rotation.z=-iron.rotation.y
    knock.scale.x=.243+.244*lift
    const pull=smooth(reach)*s
    sailor.visible=mine.visible=pull>.014
    if(sailor.visible){
       sailor.position.set(pin.position.x+.262*(1-pull),pin.position.y+.036+.088*(1-pull),.411+.496*(1-pull))
       propHand(sailor,shirt,forearm.set(.636+sailor.position.x*.621,.342,1.263))
       mine.position.set(sailor.position.x+.057,.012,sailor.position.z+.094)
    }
    cooper.visible=his.visible=grasp>.013
    if(cooper.visible){
       cooper.position.copy(iron.position)
       cooper.position.y+=.021+.048*(1-grasp)
       // The eye backs up for a narrow screen. Let the cooper come
       // from beyond the far edge even in the wider field of view.
       cooper.position.z-=.024+.819*(1-grasp)
       cooper.rotation.set(-HALF,1.136,0,'XYZ')
       cooper.rotateOnWorldAxis(up,PI+iron.rotation.y)
       propHand(cooper,blue,forearm.set(.317*cooper.position.x-.533,.297,-1.489))
       his.position.set(cooper.position.x-.084,.011,cooper.position.z-.164)
    }
 }
 function reset(){
    handed=pulling=latched=a.grip=false
    front=extension=onIron=idle=reach=0
    offered=0;layout()
 }
 function leave(){
    if(!handed)return
    handed=pulling=latched=a.grip=false
    rustle(1532,.43,.135)
    cue('thunk',.084,.11,1.29)
 }
 function grip(){
    if(latched)return
    pickup=a.pointer.x;pre=extension
    pulling=a.grip=true
    rustle(1263,.265,.177)
 }
 // A complete sweep is a decision to put the iron down. Keep the
 // arms moving at their own speed after the player lets go, even when
 // the last pointer move and the release arrive between two frames.
 // Measure the pull across the table, independently of window width.
 const distance=()=>pre+(a.pointer.x-pickup)/(w*.675)
 function finishPull(){
    latched=true;pulling=a.grip=false
    tale('news').openedReport=true
    saveWalk(true)
 }
 a.onPull=()=>{
    if(pulling&&loose()&&distance()>=1)finishPull()
 }
 function open(){
    handed=true
    entry=time;idle=0
    offered=0
    // A previously flattened report comes back with the pin in
    // place. The cooper does not make the same reach a second time.
    if(tale('news').openedReport){latched=true;extension=onIron=1}
    else grip()
    if(!latched&&!recentlySaid('rollPin',45))converse('rollPin')
 }
 function point(bit){
    const t=tale('news'),seen=(t.shipReport||0)&bit
    if(a.until>time)return
    a.until=time+.427
    if(bit===1){
       if(seen)converse('rollName','rollTwo')
       else converse('rollRead','rollName','rollTown','rollTwo',t.stage>=3&&!t.complete?'rollRisk':null)
    }else{
       if(seen)converse('rollCount')
       else converse('rollCount','rollWho','rollNone','rollBelow','rollLetters')
    }
    impact(201)
    t.shipReport=(t.shipReport||0)|bit
    saveWalk(true)
 }
 const loose=()=>handed&&!latched&&front>.77
 const pressed=()=>handed&&latched&&onIron>=1&&front>.93
 a.area('shipRoll',.414,.102,.427,.244,.193,open,()=>!busy()&&freeTable())
 a.part('unroll',pin,.23,grip,loose)
 a.area('edge',-.553,.158,0,.261,.392,grip,loose)
 a.area('captain',-.008,.13,-.214,.728,.173,()=>point(1),pressed)
 a.area('casualties',-.008,.13,.179,.728,.209,()=>point(2),pressed)
 a.part('driver',iron,.17,leave,pressed).rect=.302
 a.part('putPin',pin,.143,leave,pressed).rect=.492
 // Touching the boards next to the paper also puts the clipping back.
 const back=a.area('tableTop',0,.093,0,1.26,.728,leave,()=>handed&&front>.8)
 back.hit=(u,v)=>abs(u)>.817||abs(v)>.415?1.151:Infinity
 function hint(){
    return latched?'Point to the ship at the top or the figures near the foot. Touch the iron or press C to put it back.':'Hold the edge of the paper while the cooper lays the iron on it.'
 }
 a.camera=()=>{
    const pos=a.board.position,s=smooth(front)
    const scale=tableScale(a,1.44)
    C.position.set(pos.x,pos.y+(1.328-.235*s)*scale+.033*s,pos.z+(.517-.218*s)*scale+.025)
    C.rotation.set(-1.206-.063*s,0,0)
    C.updateMatrixWorld(true)
 }
 function tick(dt){
    if(!busy())return
    const still=!!prefs.still
    front=clamp(front+(handed?1:-1)*(still?8:2.66)*dt)
    // Opening the report brings the work into view. Leave Boston's
    // hand below the frame until the player actually pulls on the roll.
    // A short click can end before the report has reached the table.
    const onRoll=front>.728&&(pulling&&(keys.KeyE||holding)||extension>.002||latched)&&onIron<.275
    reach=clamp(reach+dt*(handed&&onRoll?3.447:-3.026))
    if(!handed){
       onIron=clamp(onIron-dt*7.173)
       extension=clamp(extension-dt*4.782)
       if(front<=.014){reset();return}
    }else if(latched){
       extension=clamp(extension+dt*1.163)
       if(extension===1&&onIron<1){
          onIron=clamp(onIron+dt*3.127)
          if(onIron===1)cue('thunk',.249,.39,.886)
       }
    }else if(front>.8){
       if(pulling&&(keys.KeyE||holding)){
          const pull=distance()
          extension=clamp(Math.max(extension+dt*.675,Math.min(pull,extension+dt*1.024)))
          if(time-idle>.318){idle=time;rustle(1582,.132,.206)}
          if(pull>=1||extension===1)finishPull()
       }else{
          if(pulling&&extension>.109)rustle(1875,.27,.188)
          pulling=a.grip=false
          extension=clamp(extension-dt*1.062)
          if(!offered&&time-entry>1.08&&!listening()){
             offered=time
             if(!recentlySaid('rollSlip',24))converse('rollSlip')
          }
       }
    }
    layout()
 }
 reset()
 return {reset,leave,busy,tick,hint,level:()=>smooth(front)}
}
