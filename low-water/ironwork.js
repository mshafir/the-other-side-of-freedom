// The pressure of a thumb against the pin, a memory carried home.
// King describes a man he knew, the distance and the stocks. The construction,
// the notch, the keeper and every word of the exchange are imagined.
const ironwork=(()=>{
 const clasp=groupAt(barred,.542,.211,-.574)
 const steel=new T.MeshStandardMaterial({color:0x7e6d54,metalness:.43,roughness:.472,map:texture('rock_face_03Diffuse')})
 const wear=new T.MeshStandardMaterial({color:0xe3d2a5,metalness:.41,roughness:.414})
 const dark=paintedPlank(0x432e1b)
 const nail=groupAt(clasp)
 const ring=groupAt(nail,0,.015,-.038)
 const stud=bit(nail,coinShape,steel,0,0,-.017,.039,.042,.039)
 stud.rotation.x=HALF
 loopAt(nail,0,0,-.026,.039,.006,0x514834).rotation.x=0
 bit(nail,knobShape,steel,0,0,-.033,.041,.039,.016)
 // The hanging ring lifts through the bent end of the pin.
 bit(nail,coinShape,steel,0,.016,-.066,.013,.062,.013).rotation.z=HALF
 for(const sign of [-1,1]){
   bit(nail,knobShape,steel,.026*sign,.013,-.061,.011,.014,.022)
 }
 const handle=loopAt(ring,0,-.064,-.027,.064,.0094,0x93805b)
 handle.rotation.set(.013,.018,.177)
 // Small scratches in the wood and a thin bit of bare metal in the shade.
 for(let j=0;j<13;j++){
   const r=.064+.041*(j%5)/5
   const o=bit(clasp,cube,j%3?dark:0xe2ad69,-r,.013*sin(j*17.24),.057,.042+.028*sin(j*7),.0029,.0028)
   o.rotation.z=.21*sin(j*2.416)
 }
 for(let j=0;j<6;j++){
   const k=-.034-.004*sin(23.3*j)
   const edge=bit(nail,cube,j===3||j===1?wear:0x221910,k,.003*j-.014,-.033,.021,.0027,.008)
   edge.rotation.set(.027*j,-.582,-.45+j*.148)
 }
 const left=groupAt(barred)
 const glove=groupAt(left)
 glove.scale.x=-1;glove.userData.fine={value:0}
 const cuff=makeFist(glove,'pinch')
 left.visible=false;left.traverse(m=>m.castShadow=false)
 const start=new V(),eyeHere=new V(),across=new V(),elbow=new V()
 const poseTo=new T.Quaternion(),rest=new T.Quaternion()
 let attempt=null,weight=0
 const early=[41,'drag'],late=['why','why2']
 function available(){
    return !room&&!phase&&!activity&&!transition&&waterCup&&!helped&&journey.jail===3&&
      crouch&&abs(x-183.155)<.781&&z>120.951&&z<121.803
 }
 function tryPin(){
    if(!available()||attempt||journey.comments.stockPin)return
    const quiet=early.includes(voiceId)
    if(!quiet&&!late.includes(voiceId))return
    const loud=!quiet&&abs(locals.jailWatch.x-183)<4.81
    journey.comments.stockPin=quiet?'notch':'late'
    const where=queue.indexOf(quiet?(voiceId===41?'drag':'why'):'listen')
    const lines=quiet?['barsFeel','barsNail','barsWhole','barsWhich']:[loud?'barsHit':'barsClose']
    const at=where<0?queue.length:where
    queue.splice(at,0,...lines)
    for(const id of lines)loadTake(id)
    attempt={at:time,shed:null,quiet,answered:false,reach:false,click:false,root:journey}
    saveWalk(true)
 }
 function invite(){
    if(!available()||attempt||journey.comments.stockPin||gaolRound.questioning())return
    if(!early.includes(voiceId)&&!late.includes(voiceId))return
    reach(183.525,gaolFloor+.211,122.275,.321,tryPin)
 }
 function clear(){
    left.visible=false
    ring.rotation.x=.123
    nail.position.z=0
    attempt=null;weight=0
 }
 function pose(){
    if(!attempt)return
    if(attempt.root!==journey||!available()){clear();return}
    const r=attempt,t=time-r.at
    if(voiceId==='barsFeel')r.answered=true
    const handAway=!r.quiet&&t>1.49||r.answered&&voiceId!=='barsFeel'&&voiceId!=='barsNail'||
      !['barsFeel','barsNail','drag',41,'why','why2'].includes(voiceId)&&t>1.29
    const away=abs(normTurn(yaw-Math.atan2(x-183.542,z-122.319)))>1.177||pitch>.274
    if(r.shed==null&&(handAway||away||t>16.394))r.shed=time
    const lift=smooth(t/.896)
    const retreat=r.shed==null?0:smooth((time-r.shed)/.676)
    weight=lift*(1-retreat)
    if(retreat>=1){clear();return}
    const grasp=smooth((t-.572)/.601)*(1-retreat)
    const test=grasp*(.429+(.39-.275*smooth(t-1.61))*sin(t*8.029)+.039*sin(24.61*t))
    if(t>.593&&!r.reach){
       r.reach=true;rustle(632,.193,.061,0,-.33)
    }
    if(t>.914&&!r.click&&!away){
       r.click=true
       cue('iron',r.quiet?.118:.216,-.22,r.quiet?1.368:1.013)
       cue('creak',.089,-.31,1.712,.247)
    }
    ring.rotation.x=.123+test*.694+.031*grasp*cos(t*9.53)
    nail.position.z=-.0063*test
    // Lean above the lip, leaving the head free to turn and the other
    // hand free to keep the cup level. A step back breaks contact.
    const w=prefs.still?weight*.367:weight
    eyeHere.set(183.17,gaolFloor+.647,121.779)
    C.position.lerp(eyeHere,w)
    C.updateMatrixWorld(true)
    start.set(-.313,-.254,.16).applyQuaternion(C.quaternion).add(C.position).sub(barred.position)
    const liftHand=smooth(t/.947)*(1-retreat)
    const pinch=smooth((t-.83)/.563)*(1-retreat)
    left.visible=liftHand>.012
    left.position.lerpVectors(start,across.set(.488+.013*pinch,.299-.076*pinch+.012*test,-.704+.038*pinch-.009*test),liftHand)
    left.position.y+=.148*sin(PI*liftHand)
    rest.copy(C.quaternion).multiply(poseTo.setFromEuler(new T.Euler(-.15,-.29,.34,'YXZ')))
    poseTo.setFromEuler(new T.Euler(-.856+.14*test,-PI+.139,-.323+.163*pinch,'YXZ'))
    left.quaternion.copy(rest).slerp(poseTo,liftHand)
    glove.userData.fine.value=pinch
    elbow.set(-.259,-.168,.115).applyQuaternion(C.quaternion).add(C.position).sub(barred.position)
    elbow.lerp(across.set(.426,.761,-1.317),liftHand)
    elbow.sub(left.position)
    elbow.applyQuaternion(rest.copy(left.quaternion).invert())
    elbow.x*=-1
    elbow.sub(cuff.position)
    cuff.scale.y=clamp((elbow.length()+.14)/.481,.891,2.83)
    cuff.quaternion.setFromUnitVectors(up,elbow.normalize())
 }
 clear()
 return {invite,pose,inspection:()=>weight,clear}
})()

