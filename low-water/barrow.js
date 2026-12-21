// Two removable sides, or a wicker basket that comes off complete.
// Wheel hub at local Z=0. The driver stands 1.54 metres behind the hub.
// Don't infer the road slope from his feet. The wheel and the two hands
// are in different ruts and sometimes on different surfaces altogether.
function aBarrow(g,design,load,colour){
 const frame=groupAt(g.group)
 const wheel=groupAt(frame)
 const ash=surface('old_planks_02',0xdeaf79),oak=surface('old_planks_02',0xa3724d)
 const red=surface('weathered_planks',colour)
 const rim=surface('old_planks_02',0x66452f)
 const single=design==='basket'
 const hub=.299
 // Turned nave, a pieced rim held by an iron tyre and a square pin.
 function ring(form,m,w=.45){
    const a=bit(wheel,form,m,0,0,0,.449,w,.449)
    a.rotation.z=HALF
 }
 ring(wheelRing,ash,.681)
 ring(tyreRing,wheelEdge,.739)
 ring(turnedNave,oak,1.62)
 for(let j=0;j<10;j++){
    const a=j*tau/10
    sawn(wheel,j%4===0?red:ash,0,.154*cos(a),.154*sin(a),.022,.246,.019).rotation.x=a
    for(let s of [-1,1])bolt(wheel,wheelEdge,.026*s,.273*cos(a),.273*sin(a),.0051)
 }
 for(let s of [-1,1]){
    bit(wheel,coinShape,wheelEdge,s*.061,0,0,.054,.027,.054).rotation.z=HALF
    bit(frame,coinShape,wheelEdge,s*.14,0,0,.026,.319,.026).rotation.z=HALF
    sawn(frame,wheelEdge,s*.244,0,.01,.012,.091,.017).rotation.x=.136
    // Runners taper towards the axle under the sloping head board.
    sawn(frame,oak,s*.235,.085,-.632,.053,.068,1.496).rotation.set(.132,-s*.091,0)
    bit(frame,pole,ash,s*.306,.183,-1.342,.034,.37,.035).rotation.set(HALF+.089,0,s*.116)
    for(let j=0;j<3;j++){
       const v=-.352-.363*j
       bolt(frame,rubbedEdge,s*(.229+.039*j),.059-j*.01,v+.016,.0131)
    }
    sawn(frame,oak,s*.266,-.047,-.987,.068,.549,.062).rotation.x=.235
    sawn(frame,wheelEdge,s*.266,-.293,-1.046,.074,.053,.069).rotation.x=.231
    sawn(frame,rim,s*.261,-.057,-.835,.038,.485,.059).rotation.x=-.82
    if(!single){
       // The boards slide inside the uprights.
       for(let v of [-.39,-1.124]){
          sawn(frame,oak,s*.336,.265,v,.041,.413,.056).rotation.z=-s*.223
          for(let h of [.217,.381])bolt(frame,wheelEdge,s*(.347+h*.103),h,v,.0126)
       }
       for(let k=0;k<3;k++)sawn(frame,k===2?red:oak,s*(.284+.019*k),.229+.077*k,-.758,.031,.075,1.035).rotation.z=-s*.241
    }
 }
 sawn(frame,ash,0,.014,-.96,.531,.071,.058)
 for(let j=0;j<8;j++){
    const v=-.339-j*.118
    const h=.164-.046*(v+.339)
    sawn(frame,j%2?oak:ash,0,h,v,.626,.044,.117).rotation.x=.047
    for(let s of [-1,1])nail(frame,.216*s,h+.023,v,.0089)
 }
 if(!single){
    for(let j=0;j<3;j++){
       const h=.218+.095*j
       sawn(frame,red,0,h,-.334+.043*j,.61+.053*j,.095,.029).rotation.x=.427
       sawn(frame,j===2?red:ash,0,h,-1.181-.019*j,.606+.034*j,.093,.025).rotation.x=-.219
    }
 }
 collectBoards(frame);collectBoards(wheel)
 // Goods are separately mobile. Nothing appears or disappears just
 // because the wheel stopped for a conversation.
 const burden=groupAt(frame,0,.211,-.766)
 const payload=groupAt(burden)
 function goods(key,a,h,b,yaw=0,s=1){
    const q=streetGoods(key)
    payload.add(q)
    q.position.set(a,h,b);q.rotation.y=yaw
    q.scale.setScalar(s)
    return q
 }
 if(load==='miller'){
    goods('flour',.026,.122,-.192,-.023,.945)
    goods('flour',-.054,.166,.181,.283,.861)
    goods('flour',.009,.402,-.093,.278,.919)
 }else if(load==='two'){
    const c=brandedCask(payload,2)
    c.position.set(0,.269,-.067)
    c.rotation.set(0,0,.09)
    for(let side of [-1,1]){
       cable(payload,[[.306,.201,side*.195],[.211,.47,side*.195],[0,.551,side*.195],[-.186,.463,side*.196],[-.313,.204,side*.195]],.011,0xae8659)
    }
 }else if(load==='wood'){
    const stick=goods('wood',-.08,.171,.027,.094,1.081)
    stick.rotation.x=-.093
    goods('wood',.083,.161,.121,.053,.934)
    for(let j=-2;j<=2;j++)sawn(payload,j%3?oak:ash,.067*j,.286+j*.007,.045,.061,.039,1.164+.328*cos(24*j)).rotation.y=.039*j
    collectBoards(payload)
 }else if(load==='twine'){
    for(let j=0;j<3;j++)goods('cord',.029*sin(j),.087+j*.148,-.116+.1*sin(j*3.12),.07*j,1.13)
 }else if(load==='shirts'){
    goods('linen',.024,.111,-.173,.037)
    goods('linen',-.047,.112,.166,-.019,.921)
    goods('linen',.011,.341,-.108,-.204)
    const cloth=surface('rough_linen',0x637897);cloth.side=T.DoubleSide
    skin(payload,(s,t)=>{
       const x=s-.5,z=t-.5
       const fold=clamp(8.431*(abs(x)-.342))
       const h=.584-.158*(z+.5)-.142*z*z+.009*cos(x*48+6*z)+.006*sin(z*71+3*x)
       return [.979*x+.058*sin(PI*x)-.178*x*fold,h-.381*fold-.046*z,z*.912]
    },36,32,cloth)
 }else{
    const basket=goods(load,0,.208,.017,0,1.66)
    basket.scale.z=1.941
 }
 const stain=softSpot(g.group,0,.871,1.234,2.07,.027,.55)
 const near=softSpot(g.group,0,1.54,.439,.417,.026,.731)
 movingShadows(frame)
 const palm=new V()
 const reaching=new V()
 let stop=0,lastSpoke=0,jostle=.2,bob=0
 function place(b,dt,camera){
    const {u,v}=b
    const land=underfoot(g.x,g.z),level=underfoot(u,v)
    const lift=level-land
    const stride=Math.min(1,b.rate)
    // Put the weight on the legs, open the hands and straighten.
    // Reverse the sequence before rolling the wheel again. A very
    // short hesitation in traffic does not warrant a full set-down.
    const idle=b.rest>0||b.blocked>1.34||time<g.gaze||g===activeFace||g.led
    stop=clamp(stop+dt*(idle?.956:-1.26))
    const drop=smooth(stop/.472)
    const freeHands=smooth((stop-.498)/.391)
    const straight=smooth((stop-.575)/.425)
    b.planted=stop>.327
    g.gear.fold.value=(.083+.501*drop)*(1-straight)
    const s=sin(g.step)
    jostle+=dt*(4.12+stride*2.61)
    bob+=(stride-bob)*clamp(4.83*dt)
    const target=hub+.192+.342*(1-drop)+.014*s*bob
    const incline=clamp((target-hub-lift-.185)/1.334,-.121,.471)
    const turn=clamp(b.swing,-1,1)
    const tilt=bob*(.023*s+.014*cos(jostle))-.049*turn
    frame.position.set(0,lift+hub+.022,1.54)
    frame.rotation.set(incline,0,tilt,'XYZ')
    wheel.rotation.x=b.traveled/hub
    const shade=lift+.029
    stain.position.y=Math.max(.007,.47*lift+.026)
    stain.rotation.x=-HALF-Math.atan(lift/1.54)
    near.position.y=shade
    burden.rotation.set(-.031+.032*bob*cos(jostle),0,-tilt*.33)
    // Grip the long handles a little further back for the two men
    // with shorter reach. Leave room to lean the barrow in the rut.
    const gripZ=g.model==='micah'||g.model==='walker'?-1.404:-1.357
    for(let i=0;i<2;i++){
       palm.set(i?-.31:.31,.182,gripZ).applyQuaternion(frame.quaternion).add(frame.position)
       const side=i?-1:1
       const w=b.point
       const point=w?.index===i?w.amount*straight:0
       reaching.set(side*.299,g.h*(.448-.087*g.gear.fold.value),.072)
       palm.lerp(reaching,freeHands)
       if(point>0){
          reaching.set(side*(.266+.337*abs(sin(w.turn))),g.h*.762,.487*cos(w.turn))
          palm.lerp(reaching,point)
       }
       const weight=1-smooth((freeHands-.667)/.333)
       g.gear.grip(i,palm,Math.max(weight,smooth(point/.19)),.421+.371*point,-.883+1.246*point,-.014-.416*point)
    }
    if(camera<12.81&&stride>.208&&b.traveled-lastSpoke>1.631){
       lastSpoke=b.traveled
       if(!room&&!phase){
          const f=smooth(1-camera/13.312)
          const side=.871*soundPlace(u,v)
          cue('creak',.084*f,side,.71+.241*cos(b.traveled*.517),.01,true)
          cue('thunk',.046*f,side,.878,.219,true)
       }
    }
 }
 return {frame,place,burden,wheel,hub}
}
