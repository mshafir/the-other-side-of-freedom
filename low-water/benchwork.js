// Sash work is optional. A quick player can take the mug straight to the jail.
// Save the condition of the work after every move, never an interpolated pose.
function windowState(){
 return journey.sashWork??={step:fitted?'done':'jam',pulled:[],strikes:[0,0,0],passes:[0,0],lost:-1}
}
function atVice(s){
 return ['plane','shave','restore'].includes(s.step)
}
function positionLeaf(o,lift,lean=0){
 o.lift=lift
 o.leaf.position.set(4.641,sillLevel+lift,0)
 o.leaf.rotation.set(lean,0,0)
}
function restProp(o,under=false){
 o.prop.position.set(under?4.639:4.449,sillLevel,under?.429:.706)
 o.prop.rotation.z=under?0:-.135
}
function homeWindow(){
 const o=indoor.scene.userData.sash
 positionLeaf(o,0);restProp(o)
 o.hand.visible=false
}
function resetPincers(o){
 o.tongs.position.set(4.469,sillLevel+.018,.071)
 o.tongs.rotation.set(-HALF,1.448,0,'YXZ')
 o.tongs.userData.limbs.forEach((l,i)=>l.rotation.z=(i?1:-1)*.173)
 o.mark.visible=true
}
function headInDish(t,i){
 t.position.set(4.422+.012*i,1.166,-.211+.015*i)
 t.rotation.set(.027,-.254+.181*i,-.07,'YZX')
}
function stripAtRest(strip,removed){
 strip.position.set(removed?4.433:stopFace,sillLevel,removed?-.75:stopLine)
 strip.rotation.set(removed?-.036:0,0,removed?-.052:0)
}
function layTools(o,s){
 o.grip.visible=o.hand.visible=false
 const separate=atVice(s),out=separate||s.step==='lift'||s.step==='attach'
 o.hammer.visible=['attach','hammer'].includes(s.step)
 if(o.hammer.visible){
   o.hammer.rotation.set(-HALF,.076,0,'YXZ')
   o.hammer.position.set(4.502,sillLevel+.024,.107)
 }
 o.tongs.visible=!o.hammer.visible
 resetPincers(o);restProp(o,fitted)
 stripAtRest(o.strip,out)
 if(separate){
    o.lift=1.06
    o.leaf.position.set(viceX-.4835,viceY-.543,viceZ)
    o.leaf.quaternion.copy(onEdge)
 }else positionLeaf(o,fitted?.54:s.step==='prop'?.577:0)
 updateEdge(o,s,separate)
 for(let [i,t]of o.pins.entries()){
    const out=s.pulled.includes(i)
    if(s.step==='dropped'&&s.lost===i){
       t.position.set(4.528,sillLevel+.013,-.077)
       t.rotation.set(.163,-1.278,-.068,'YZX')
    }else if(s.step==='hammer'||s.strikes[i]===2||!out){
       const drive=out?.039*(1-s.strikes[i]*.5):0
       t.position.set(stopFace-drive,studY[i],stopLine)
       t.rotation.set(.515+i*1.1,0,0)
    }else headInDish(t,i)
 }
 R.shadowMap.needsUpdate=true
}
function shopMan(o,dt){
 const p=o.man.position
 let face=Math.atan2(C.position.x-p.x,C.position.z-p.z)
 if(voiceId===37||voiceId==='saTool')face=1.237
 if(voiceId==='saHere')face=-1.329
 o.man.rotation.y+=normTurn(face-o.man.rotation.y)*(1-Math.exp(-dt*3.191))
 o.work(0,0,normTurn(face-o.man.rotation.y),listening()&&roleOf(voiceId)==='foreman',
   voiceId===37?.408:.075)
}
function visitJoiner(){
 const o=indoor.scene.userData.sash,s=windowState()
 layTools(o,s)
 if(atVice(s))yaw=.497
 if(!journey.opening){journey.opening=1;if(!fitted)converse(37)}
 else if(atVice(s))converse('saPlain')
 else if(fitted&&journey.jail===5)say('saJar','saJar2')
}
function newsFromJail(){
 if(journey.day||journey.jail||spoken.has('outside'))return
 spoken.add('outside')
 converse('lead','saLead','saLead2','saLead3','street')
}
function workshopTick(dt){
 const o=indoor.scene.userData.sash,s=windowState()
 shopMan(o,dt)
 const p=o.man.position
 if(dist(p.x,p.z)<3.58)reachPerson(p.x,1.45,p.z,.642,()=>{
    if(listening())return
    if(!journey.day&&!journey.jail&&!spoken.has('outside'))newsFromJail()
    else if(helped&&!spoken.has('saJar'))say('saJar','saJar2')
    else if(!journey.day&&!journey.jail)converse('saAsked','saAsked2',39)
    else if(fitted)converse('saLater')
    else if(atVice(s))converse('saPlain','saRoom')
    else converse('saBroke')
 })
 if(dist(4.45,0)<2.035){
    const start=()=>{
       if(fitted){say('saNights');return}
       if(atVice(s)){converse('saPlain');return}
       workWindow()
    }
    reach(4.56,1.335,0,.729,start)
    reach(4.58,1.913,0,.661,start)
    reach(4.446,1.152,.181,.292,start)
    reach(4.557,1.252,-.53,.264,start)
 }
 if(!fitted&&dist(viceX,-.29)<2.48){
    const start=()=>atVice(s)?workWindow():converse('saBroke')
    reach(viceX,.984,.121,.782,start)
    reach(viceX+.28,1.057,-.11,.28,start)
 }
 indoor.cup.visible=!waterCup&&!helped
 if(fitted&&indoor.cup.visible&&dist(2.59,.27)<2.47&&!listening())say(81)
 if(indoor.cup.visible&&dist(2.54,.44)<2.276)reach(2.54,.958,.52,.336,liftCup)
}
function workshopHint(){
 let s=windowState()
 if(fitted)return !waterCup&&!helped?'Take the cup beside the water bucket if you like. The door is behind you.':'The door is in the middle of the wall opposite the hearth.'
 if(!activity)return atVice(s)?'Go back to the window frame in the vise on the bench.':'Stand to the right of the water table. Work on the middle window, or leave by the door opposite the fire.'
 return ({
   jam:'Try to lift the bottom rail. E or a click works where your hand rests. Space steps away.',
   tool:'Pick up the iron pincers on the right side of the sill.',
   pins:'Point the pincers at a nail in the narrow strip on the left. Hold E or the mouse button to pull.',
   dropped:'Look just behind the bowl. Pick up the loose nail on the sill.',
   strip:'Pull the narrow strip away from the left side of the window.',
   lift:'Take hold of the lower frame. It needs to go up on the bench.',
   plane:'Pick up the little wooden plane behind the frame.',
   shave:'Start near either end. Drag the plane over a dark paint mark toward the knot. Or press E at the end, move with A or D and press E by the knot. Two passes per mark.',
   restore:'Take hold of the frame to put it back.',
   attach:'Fit the strip standing loose against the far left of the sill.',
   hammer:'Drive the three nails home. Two light taps on each.',
   test:'Hold E or the mouse button on the lower rail and raise it all the way.',
   prop:'Slide the stick on the right under the frame.'
 })[s.step]
}
function fingerOn(a,p){
 const pin=p.clone().project(C)
 a.hand.set(clamp(pin.x,-.916,.916),clamp(pin.y,-.916,.916))
}
function openingHand(o,u,h,v,angle=0){
 o.hand.visible=true
 o.hand.position.set(u,h,v)
 o.hand.rotation.set(.229,-1.257,angle+.566,'YXZ')
 putSleeve(o.hand,o.cuff,new V(3.362,1.027,.422))
}
function nocturnalLift(o,dt,a){
 roomLight(true)
 const t=a.t
 C.position.set(3.761,1.402+.119*smooth(t),.067)
 C.rotation.set(-.21+.237*smooth(t),-HALF,0);C.updateMatrixWorld(true)
 const amount=smooth((t-.222)/.782)
 positionLeaf(o,.641*amount)
 openingHand(o,4.528-.122*(1-smooth(t/.289)),1.154+.641*amount,.106,-.205)
 o.hand.visible=t>.074
 if(t>1.073){
   o.hand.visible=false
   if(!prefs.still){
     const u=smooth((t-1.073)/.574)
     C.position.x+=.913*u;C.position.y+=.096*sin(u*PI)
   }
 }
 if(t>1.65)endActivity(true)
}
function nightSash(){
 const o=indoor.scene.userData.sash
 const low=crouch
 startActivity({kind:'silentSash',view:true,
   hint:'Wait for the frame to clear the sill.',
   tick(dt){nocturnalLift(o,dt,this)},
   onEnd(done){
     o.hand.visible=false
     if(done){escapeHome(true);crouch=low}
     else {homeWindow();crouch=low}
   }})
 rustle(684,.63,.043,.276,.211)
}

function saLens(pos,pit,turn,fov){
 C.position.copy(pos)
 C.rotation.set(pit,turn,0)
 const f=fov*T.MathUtils.DEG2RAD*.5
 const opening=2*Math.atan(Math.tan(f)*Math.max(1,1.529/C.aspect))*T.MathUtils.RAD2DEG
 if(C.fov!==opening){C.fov=opening;C.updateProjectionMatrix()}
 C.updateMatrixWorld(true)
}
function saView(a){
 const s=a.s
 if(atVice(s))return saLens(new V(viceX,1.776,.636),-.879,0,56)
 if(s.step==='pins'||s.step==='hammer')return saLens(new V(3.883,1.57,-.207),-.025,-HALF,68)
 if(s.step==='dropped')return saLens(new V(4.085,1.563,-.13),-.811,-HALF,49)
 saLens(new V(3.571,1.539,.015),-.066,-HALF,62)
}
function sashFocus(a){
 // After a camera change, put the virtual hand near the work. Once in
 // the new view the player has free control. No labels on the parts.
 const o=a.o,s=a.s
 saView(a)
 const spot=({
    tool:new V(4.446,1.155,.218),
    strip:new V(4.57,1.533,-.533),
    plane:o.blade.position.clone().add(new V(0,.071,0)),
    restore:new V(viceX,viceY,viceZ),
    test:new V(4.55,1.187,0)
 })[s.step]
 if(spot)fingerOn(a,spot)
 else a.hand.set(0,0)
}
function pinHand(o,n,q,taking,back=0){
 const p=o.pins[n].position
 o.mark.visible=false
 o.grip.visible=true
 const g=taking?o.tongs:o.hammer
 g.position.copy(p)
 g.position.x-=taking?.009+.031*back:.158*(1-smooth(q/.54))
 const r=taking?.264*sin(q*PI):-.47*(1-smooth(q/.541))
 g.rotation.set(0,1.144+.067*sin(q*PI),r,'YZX')
 if(taking)g.userData.limbs.forEach((l,i)=>l.rotation.z=(i?1:-1)*(.049*back-.083))
 o.grip.position.copy(new V(taking?-.169:-.056,taking?0:-.193,0).applyQuaternion(g.quaternion)).add(g.position)
 o.grip.rotation.set(.054,-HALF+1.057,taking?-HALF+r:r,'YXZ')
 putSleeve(o.grip,o.glove,new V(3.873,1.061,.247))
}
function saRest(a){
 const {s,o}=a
 layTools(o,s)
 a.anim=null;a.touched=time
 $('finger').hidden=false
 if(activity===a)saveWalk(true)
}
function saFinish(a,step){
 a.s.step=step;saRest(a)
 if(step==='done'){
   queue=queue.filter(id=>!['saBack','saBump','saProp','saEven'].includes(id))
   fitted=true
   layTools(a.o,a.s)
   yaw=-HALF;pitch=-.044
   converse('saEasy','saEasy2')
   newsFromJail()
   endActivity(true)
   return
 }
 if(['plane','dropped','strip','restore','attach','test'].includes(step))sashFocus(a)
}
function saPose(a,n,d,i=-1){
 if(n==='move'&&a.s.step==='restore')queue=queue.filter(id=>!['saHere','saPlane','saChip','saOther','saGone','saSmudge','saLast'].includes(id))
 a.anim={n,d,i,start:time}
 a.touched=time
 $('finger').hidden=true;action=null
 if(n==='jiggle'&&!listening())converse('saUp','saUp2')
 if(n==='pick')cue('iron',.187,.206,1.55)
 if(n==='take')cue('creak',.171,-.2,1.243)
 if(n==='strike'){
    cue('mallet',.47,-.278,1.179+sawBias(i),d*.461)
    impact(427,d*.452,.112,.071)
 }
 if(n==='remove'||n==='attach')cue('chop',.228,-.223,.718,d*.604)
 if(n==='collect'){cue('iron',.16,-.11,1.26,d*.533);converse('saThree','saThree2')}
 if(n==='cross'){
    shaveNoise(true)
    if(!listening())converse('saCross','saTurn')
 }
 if(n==='move'){
    cue('thunk',.234,-.18,1.325,.319)
    if(!listening()){
       if(a.s.step==='lift')converse('saStore','saStore2','saBrace')
       else converse('saBack')
    }
    for(let i=0;i<4;i++)cue('floor'+i,.25,i%2?.16:-.17,.967,.684+i*.435)
    cue('thunk',.301,0,.816,d-.209)
 }
 if(n==='prop')cue('thunk',.268,.297,1.134,d*.717)
}
function sawBias(i){return .08*sin(2.41*i+time)}
function saPin(a,i){
 const {o,s}=a
 saPose(a,'take',.813,i)
 a.anim.pressing=1
 a.anim.grab=a.hand.y
 a.anim.p=0
}
function priseAt(a,m,dt){
 const {o,s}=a,i=m.i,p=o.pins[i]
 // Pull with the button down or work the head out in several short tugs.
 const pulling=holding||keys.KeyE||time-m.start<.211
 let y=clamp((m.grab-a.hand.y)*2.316)
 m.p=clamp(Math.max(m.p+(pulling?dt*1.569:0),y))
 if(!pulling&&m.p<1){
    if(time-m.start>1.1&&!listening())say('saNudge')
    action=()=>{m.start=time;m.grab=a.hand.y}
 }
 const u=smooth(m.p),last=s.pulled.length===2
 p.position.x=stopFace-.088*u
 p.rotation.z=.122*sin(PI*u)
 pinHand(o,i,u,true,1-smooth(m.p/.267))
 if(m.p<1)return
 if(!m.loosened){
   m.loosened=time
   m.from=p.position.clone()
   cue('latch',.246,-.204,1.679)
 }
 const t=time-m.loosened
 const r=smooth(t/.49)
 let goal=last?new V(4.475,1.142,-.182):new V(4.422+.012*i,1.166,-.211+.015*i)
 p.position.lerpVectors(m.from,goal,r)
 p.position.y+=sin(r*PI)*.159
 p.rotation.set(.077,last?-1.278*r:(-.254+i*.181)*r,-.059*r,'YZX')
 if(t<.28)pinHand(o,i,u,true,r)
 else{
   resetPincers(o);o.grip.visible=false
 }
 if(last&&r>.974){
    const roll=clamp((t-.441)/.456)
    p.position.x=4.475+.053*roll;p.position.z=-.182+.105*roll
    p.rotation.x+=roll*PI*2
    p.position.y=1.138+.068*abs(sin(roll*PI*2.65))*(1-roll)
 }
 if(!m.ring&&t>.441){
   m.ring=1
   impact(1134,0,.106,.211)
   impact(853,.067,.071,.178)
   if(last){impact(483,.24,.061,.151);impact(336,.364,.064,.208)}
 }
 if(t>(last?.913:.588)){
   s.pulled.push(i)
   if(last){
      s.lost=i
      converse('saDropped','saLeave','saLeave2')
      saFinish(a,'dropped')
   }else{
      if(s.pulled.length===1&&!listening())say('saOne','saTwo')
      saRest(a)
   }
 }
}
function saStrokeBegin(a){
 const {o,s}=a
 if(a.stroke){
    if(abs(a.u-a.stroke.u)>.018){a.stroke.aim=a.u;return}
    return stopStroke(a)
 }
 if(abs(a.u)>.476)return
 a.stroke={start:a.u,u:a.u,dir:a.u<0?1:-1,begin:time,held:true}
 a.touched=time
 rustle(962,.118,.083)
}
function stopStroke(a){
 if(!a.stroke)return
 const {o,s,stroke:b}=a,k=b.dir===1?0:1
 const delta=(b.u-b.start)*b.dir
 const done=delta>.094&&abs(b.start)>.302&&b.u*b.dir>-.146&&s.passes[k]<2
 if(done){
    s.passes[k]++
    if(!listening()){
       if(s.passes[k]===2&&s.passes[1-k]<2)converse('saGone','saOther')
       else if(s.passes[k]===1)say('saChip')
    }
    const m=s.passes.every(n=>n===2)
    const curl=o.whorls[s.passes[0]+s.passes[1]-1]
    a.airborne={born:time,at:curl.position.clone(),curl}
    if(m&&!listening())converse('saLast')
    saFinish(a,m?'restore':'shave')
    a.airborne.drop=curl.position.clone()
 }else if(delta<-.046||abs(b.start)<.19&&abs(b.u)>.268){
    a.reverse={u:b.u,dir:-b.dir}
    saPose(a,'cross',.645)
 }else if(!listening())converse(s.passes[k]>=2?'saOther':'saPlane')
 a.stroke=null
}
function planeTick(a,dt){
 const {s,stroke:b,o}=a
 if(!b){
    // Hover over the two possible starts without covering the scuff.
    o.hand.visible=false
    return
 }
 const held=holding||keys.KeyE
 const u=clamp(b.aim??a.u,-.456,.456),k=b.dir>0?0:1
 const stride=(u-b.start)*b.dir
 b.u+=clamp(u-b.u,-dt*.776,dt*.776)
 const cut=clamp(((b.u*b.dir)+.338)/.226)
 const dark=s.passes[k]<2&&b.start*b.dir<-.302
 let ribbon=null
 if(dark&&cut>.031){
    if(!b.sound){shaveNoise(false);b.sound=true}
    ribbon={fraction:cut,ribbon:o.whorls[s.passes[0]+s.passes[1]]}
 }
 holdPlane(o,b.u,b.dir,.0003,.012,ribbon)
 if(held&&abs(stride)>.037)b.drag=true
 if(!held&&b.drag&&stride>.062)b.released=true
 if(stride<-.07||dark&&b.u*b.dir>=-.14||b.u*b.dir>.146||
    ((b.released||b.aim!=null)&&abs(u-b.u)<.01&&time-b.begin>.283)){
    stopStroke(a)
 }
}


function sashTransfer(a,t){
 const {o,s}=a
 const going=s.step==='lift'
 let r=going?t:1-t
 // Slide the frame inward, pass between table and door, then set the
 // sticking edge uppermost. Reversing the path returns it to its channel.
 if(!a.transfer){
   const curve=pts=>new T.CatmullRomCurve3(pts.map(p=>new V(...p)))
   a.transfer={
     eye:curve([[3.571,1.539,.015],[3.609,1.605,.591],[3.645,1.568,1.557],[2.714,1.58,1.725],[1.073,1.607,1.703],[-.47,1.57,1.466],[viceX,1.618,1.16],[viceX,1.776,.636]]),
     rail:curve([[4.641,1.125,0],[4.216,.962,.732],[3.923,.739,1.474],[2.624,.73,1.363],[1.081,.753,1.309],[-.471,.741,1.161],[viceX-.27,.65,.731],[viceX-.4835,viceY-.543,viceZ]])
   }
 }
 const eased=prefs.still?(r<.5?0:1):smooth(r)
 const {eye,rail}=a.transfer
 const pos=eye.getPoint(eased)
 const turn=smooth((eased-.141)/.346)
 saLens(pos,-.066-.333*turn-.48*smooth((eased-.824)/.176),HALF*(turn-1),62+8*sin(eased*PI)-6*eased)
 o.leaf.position.copy(rail.getPoint(eased))
 o.leaf.quaternion.set(0,0,0,1).slerp(onEdge,smooth((eased-.117)/.674))
 o.glass.visible=eased>.02
 o.lift=eased>.052?1.07:0
 o.stile.visible=eased>.998
 o.cheek.position.z=.026-.032*smooth((eased-.969)/.031)
 o.leaf.updateMatrixWorld(true)
 o.hand.position.set(-.043,.469,.493)
 o.leaf.localToWorld(o.hand.position)
 o.hand.rotation.set(.144,-HALF+turn*HALF,-.376,'YXZ')
 if(eased>.36){
   o.hand.position.set(-.077,.887,-.269)
   o.leaf.localToWorld(o.hand.position)
 }
 o.hand.visible=eased>.006&&eased<.975
 putSleeve(o.hand,o.cuff,pos.clone().add(new V(-.053,-.539,.283)))
 if(t>=1){
    if(going){converse('saSmudge','saHere');x=viceX;z=.993;yaw=0;pitch=-.564}
    else {x=3.654;z=.047;yaw=-HALF;pitch=-.103}
    saFinish(a,going?'plane':'attach')
 }
}
function saMount(a,dt){
 const {o,s,anim:m}=a
 const pull=holding||keys.KeyE
 if(pull||time-m.start<.201)m.p=clamp(m.p+dt*1.1)
 else{
    m.p=Math.max(0,m.p-dt*.449)
    action=()=>{m.start=time}
    if(!listening()&&time-m.start>1.268)say('saBump')
 }
 const h=.577*smooth(m.p)
 positionLeaf(o,h)
 openingHand(o,4.528,1.151+h,.106,-.221)
 if(m.p>=1){
    saFinish(a,'prop')
    if(!listening())say('saProp')
 }
}
function saAnimate(a,dt){
 const {o,s,anim:m}=a
 if(!m)return
 const t=clamp((time-m.start)/m.d),u=smooth(t)
 if(m.n==='take')return priseAt(a,m,dt)
 if(m.n==='raise')return saMount(a,dt)
 if(m.n==='move')return sashTransfer(a,t)
 if(m.n==='jiggle'){
    const up=smooth(t/.24)-smooth((t-.586)/.348)
    const h=.043*up+.004*up*sin(t*64)
    positionLeaf(o,h,-.037*up)
    openingHand(o,4.507-.201*(1-up),1.153+h,.1,-.262)
    if(!m.knock&&t>.232){
      cue('creak',.274,.1,.77);cue('thunk',.312,-.303,.899)
      m.knock=1
    }
    if(t>=1){
      converse('saTight','saTool')
      saFinish(a,'tool')
    }
 }else if(m.n==='pick'){
    o.mark.visible=false
    o.grip.visible=true
    o.tongs.position.set(4.469-.226*u,sillLevel+.024+.473*u,.071-.253*u)
    o.tongs.rotation.set(-HALF*(1-u),1.448-.973*u,.089*u,'YXZ')
    o.grip.position.set(-.156,0,0)
    o.tongs.localToWorld(o.grip.position)
    o.grip.rotation.set(-.92,-HALF,.463,'YXZ')
    putSleeve(o.grip,o.glove,new V(3.506,.967,.343))
    if(t>=1){
       saFinish(a,'pins')
       if(!listening())converse(76)
    }
 }else if(m.n==='collect'){
    const p=o.pins[s.lost],r=sin(t*PI)
    p.position.lerpVectors(new V(4.528,1.138,-.077),new V(4.452,1.166,-.181),u)
    p.position.y+=.056*r
    p.rotation.set(.091,-1.278+1.414*u,-.038)
    openingHand(o,p.position.x-.054,p.position.y+.064,p.position.z,-.32)
    if(t>=1){
       if(!journey.seen.southNails){journey.seen.southNails=1;say('saCarolina','saCharge','saTook','saDown')}
       saFinish(a,'strip')
    }
 }else if(m.n==='remove'||m.n==='attach'){
    const r=m.n==='remove'?u:1-u
    stripAtRest(o.strip,false)
    o.strip.position.x-=.135*r+.081*sin(PI*r)
    o.strip.position.z-=.22*r
    o.strip.position.y+=.057*sin(PI*r)
    o.strip.rotation.set(-.036*r,0,-.052*r)
    openingHand(o,o.strip.position.x-.084,1.542+.057*sin(PI*r),o.strip.position.z,-.314)
    if(t>=1)saFinish(a,m.n==='remove'?'lift':'hammer')
 }else if(m.n==='cross'){
    const b=a.reverse
    holdPlane(o,b.u-.034*b.dir*abs(sin(t*PI*6)),b.dir,.011+.032*abs(sin(t*PI*6)),.111*sin(t*PI*4))
    if(t===1)saRest(a)
 }else if(m.n==='strike'){
    const i=m.i
    o.pins[i].position.x=stopFace-.039*(1-.5*(s.strikes[i]+smooth((t-.478)/.086)))
    pinHand(o,i,t,false)
    o.mark.visible=false
    if(t>=1){
        s.strikes[i]++
        const done=s.strikes.every(n=>n===2)
        saFinish(a,done?'test':'hammer')
    }
 }else if(m.n==='prop'){
    const r=sin(PI*t)
    o.prop.position.set(4.449+.19*u-.14*r,sillLevel+.038*r,.706-.277*u)
    o.prop.rotation.set(.37*r,.235*r,-.135+.135*u+.206*r)
    openingHand(o,o.prop.position.x-.069,1.345+.108*r,o.prop.position.z-.058,-.224)
    positionLeaf(o,.577-.037*smooth((t-.704)/.296))
    if(t>=1)saFinish(a,'done')
 }
}

function saAim(a){
 if(activity!==a||a.anim)return
 const {s,o,hand}=a
 const dir=new V(hand.x,hand.y,.41).unproject(C).sub(C.position).normalize()
 const dot=$('finger')
 dot.hidden=false;action=null
 let best=1.096
 const hit=(u,h,v,r,fn,w=r,slot=-1)=>{
    const p=new V(u,h,v),d=p.clone().sub(C.position).dot(dir)
    const miss=dir.clone().multiplyScalar(d).add(C.position).sub(p)
    let error=hypot(miss.x/r,miss.z/r,miss.y/w)
    if(error>=best)return
    best=error;action=fn;a.slot=slot
 }
 a.slot=-1
 const step=s.step
 if(step==='jam'||step==='test'){
    const lift=()=>{
       if(step==='jam')saPose(a,'jiggle',1.236)
       else{saPose(a,'raise',1);a.anim.p=0;rustle(667,.647,.098)}
    }
    hit(4.58,1.202,0,.602,lift,.204)
    hit(4.62,1.585,0,.551,lift,.514)
    hit(4.449,1.426,.674,.095,()=>say('saStick'),.301)
 }else if(step==='tool'){
    hit(4.464,1.151,.189,.22,()=>saPose(a,'pick',.496))
    hit(4.55,1.535,-.526,.112,()=>say('saRub',76),.603)
    hit(4.62,1.198,0,.366,()=>say('saCrack','saLean','saLean2'))
 }else if(step==='pins'||step==='hammer'){
    const pull=step==='pins'
    for(let [i,n]of o.pins.entries()){
       if(pull?s.pulled.includes(i):s.strikes[i]>=2)continue
       hit(...n.position.toArray(),.126,()=>pull?saPin(a,i):saPose(a,'strike',.473,i),.14,i)
    }
    if(pull)o.tongs.visible=false
    else o.hammer.visible=false
    o.mark.visible=false
    if(a.slot>=0){
       const tool=pull?o.tongs:o.hammer
       tool.visible=true
       pinHand(o,a.slot,pull?0:.256,pull,1)
    }else{
       const t=o.grip
       t.visible=true
       let p=C.position.clone().addScaledVector(dir,(4.567-C.position.x)/dir.x)
       const tool=pull?o.tongs:o.hammer
       tool.visible=true
       tool.position.set(4.458,p.y,p.z+.069)
       tool.rotation.set(0,1.144,-.316,'YZX')
       t.position.set(pull?-.157:-.055,pull?0:-.173,0)
       tool.localToWorld(t.position)
       t.rotation.set(.054,-HALF+1.057,pull?-1.824:-.263,'YXZ')
       putSleeve(t,o.glove,new V(3.873,1.061,.247))
    }
 }else if(step==='dropped'){
    hit(4.531,1.139,-.047,.088,()=>saPose(a,'collect',.647))
    hit(4.427,1.168,-.18,.121,()=>say('saLook'))
 }else if(step==='strip'||step==='attach'){
    hit(...(step==='strip'?[4.557,1.614,-.53]:[4.462,1.596,-.773]),.123,
       ()=>saPose(a,step==='strip'?'remove':'attach',.844),.617)
    if(step==='strip')hit(4.613,1.443,0,.461,()=>say('saPull'))
 }else if(step==='lift'||step==='restore'){
    if(step==='lift')hit(4.623,1.611,0,.69,()=>saPose(a,'move',2.918),.73)
    else hit(viceX,1.106,.173,.691,()=>saPose(a,'move',2.918),.45)
 }else if(step==='plane'){
    hit(viceX+.273,1.028,-.112,.222,()=>{
       saFinish(a,'shave')
       cue('thunk',.189,.21,1.179)
       if(!listening())converse('saShort','saShort2')
    })
 }else if(step==='shave'){
    a.u=clamp(dir.x*(viceY-C.position.y)/dir.y,-.482,.482)
    const z0=C.position.z+dir.z*(viceY-C.position.y)/dir.y
    if(abs(viceZ-z0)<.165||a.stroke)action=()=>saStrokeBegin(a)
 }else if(step==='prop'){
    hit(4.482,1.368,.686,.158,()=>saPose(a,'prop',.931),.367)
 }
 dot.style.left=50+hand.x*50+'%';dot.style.top=50-hand.y*50+'%'
 dot.className=(action?'contact ':'')+(a.stroke||a.slot>=0?'grip':'')
}
function saRemind(a){
 // Wait for a real lull. The Carolina story can outlast the old timer.
 if(listening())a.touched=time
 if(time-a.touched<7)return
 const s=a.s,step=s.step
 const id=({jam:'saLean',tool:'saRub',pins:76,dropped:'saLook',strip:'saPull',
  lift:'saBrace',plane:'saHere',restore:'saLeft',hammer:'saEven',prop:'saProp',test:'saBump'})[step]
 if(step==='shave'){
   if(!s.passes.some(n=>n===2))say('saPlane')
   else say('saOther')
 }else if(step==='jam')say('saLean','saLean2')
 else if(id)say(id)
 a.touched=time
}
function aPlan(o,s){
 const a={kind:'joinery',table:true,view:true,hand:new T.Vector2(),o,s,hint:workshopHint,
    onStart(){
       document.body.classList.add('atbench','atSill')
       a.touched=time
       sashFocus(a)
       saAim(a)
    },
    tick(dt){
       roomLight()
       shopMan(o,dt)
       saView(a)
       if(a.airborne){
          const {born,at,drop,curl}=a.airborne
          const r=clamp((time-born)/.426)
          curl.position.lerpVectors(at,drop,r)
          curl.position.y+=.146*sin(r*PI)
          curl.rotation.x=.124+r*tau
          if(r>=1)a.airborne=null
       }
       if(a.anim){saAnimate(a,dt);R.shadowMap.needsUpdate=true;return}
       const dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)
       const dy=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)
       a.hand.x=clamp(a.hand.x+dx*dt*1.63/C.aspect,-.985,.985)
       a.hand.y=clamp(a.hand.y+dy*dt*1.41,-.979,.979)
       saAim(a)
       if(s.step==='shave')planeTick(a,dt)
       saRemind(a)
    },
    onAim:()=>saAim(a),
    onEnd(){
       document.body.classList.remove('atSill')
       layTools(o,s)
    }
 }
 return a
}
function workWindow(){
 if(activity||fitted)return
 const o=indoor.scene.userData.sash,s=windowState()
 startActivity(aPlan(o,s))
}
