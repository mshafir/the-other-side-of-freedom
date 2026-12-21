// A test of what a witness can actually see. The handkerchief is held in
// the hand the player is asked about, including the moment it changes hands.
// Rehearse or revisit freely after Bess has told her part of the story.
const farmRise=farmH+plankTop
const farmFoot=[farmX+ladderAt,farmZ+7.884,0,.195]
const farmEnd=[-30.21,194.53]
const farmDoor=[-27.97,208.65]
const gableLane=[farmDoor,[-34.244,208.23],[-34.32,191.614],[-40.81,190.53]]
const hayEnd=[-45.96,204.954]
const plankWays=[-1.529,1.447,-.852]
const plankWidths=[.544,.51,.419]

function yardTraces(){
 const old=seed;seed=136638
 const barn=groupAt(S,farmX,farmRise,farmZ)
 const gear=movementRig('maggie',1.624)
 const g=actorAt('bess','bess','maggie',...farmDoor,1.026,1.624,'special',{gear,tint:0xa5bbcf})
 const cloth=groupAt(g.group)
 const linen=surface('rough_linen',0xdc3521)
 linen.side=T.DoubleSide
 const f=skin(cloth,(u,v)=>{
    const age=1-v,d=.071+age*.293
    return [(u-.482)*d,.032-age*.495+age*.039*sin(u*6.26),.055*sin(u*12.89)*d+.019*cos(v*4.7+u*9)]
 },32,24,linen,.44,.58)
 // Two lines woven into the border and a speckled field.
 const color=[],uv=f.geometry.attributes.uv
 for(let i=0;i<uv.count;i++){
    const u=uv.getX(i)/.44,v=uv.getY(i)/.58,d=Math.min(u,1-u,v)
    if(abs(d-.061)<.012||abs(d-.157)<.014)color.push(1.232,3.56,4.368)
    else color.push(1.087,.643,.451)
 }
 f.geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
 linen.vertexColors=true
 const board=groupAt(barn,plankWays[1],0,1.47)
 const mat=paintedPlank(0xefba80),oak=paintedPlank(0x915735)
 const top=bit(board,cutTimber,mat,0,-.038,-1.469,plankWidths[1],.076,2.933)
 // Turn the face grain to run the length of the walkboard.
 top.rotation.y=HALF
 top.scale.set(2.933,.076,plankWidths[1])
 bit(barn,cutTimber,oak,1.447,-.127,1.513,.612,.13,.246)
 bit(barn,cutTimber,oak,1.447,-.127,-1.513,.618,.13,.252)
 for(let i of [-1,1]){
   nail(board,.145*i,.002,-.062,.017)
   nail(board,.145*i,.002,-2.874,.017)
 }
 // A pair of slings under the plank. The near tail is wound round a
 // wooden pin on the second bent. Its end is daubed with red paint.
 const iron=0x594430
 bit(barn,cutTimber,oak,2.49,.441,1.633,.114,1.371,.124)
 bit(barn,cutTimber,oak,2.893,.865,1.714,.849,.115,.135).rotation.x=.036
 threadLine(barn,2.258,1.123,1.667,2.657,1.123,1.667,.046,0x927350)
 for(let i=0;i<5;i++){
    let u=2.303+.025*i
    cable(barn,Array.from({length:9},(_,j)=>[u,.064*cos(j*tau/9)+1.123,1.667+.061*sin(j*tau/9)]),.014,0xb44028,22,true)
 }
 nail(barn,2.487,1.131,1.661,.022,iron)
 // The timber at z=-1.92 carries the line over a wooden block.
 const block=new V(1.45,3.38,-1.923)
 const hoop=groupAt(barn,...block.toArray())
 bit(hoop,knobShape,oak,0,.095,0,.117,.228,.134)
 threadLine(hoop,-.127,.021,.008,.128,.021,.008,.018,iron)
 const chafing=0xa58352
 for(let i of [-1,1])cable(board,[[.018*i,.363,-2.785],[.27*i,.018,-2.746],[.264*i,-.085,-2.739],[.0,-.087,-2.758]],.016,chafing,24)
 const line=bit(barn,coinShape,chafing,0,0,0,.014,1,.014)
 const painter=bit(barn,coinShape,0xb94d33,0,0,0,.014,1,.014)
 cable(barn,[[1.432,3.373,-1.918],[1.493,3.442,-1.826],[1.61,3.241,-1.502],[2.345,1.177,1.673]],.014,chafing,89)
 function cord(stick,a,b){
    stick.position.addVectors(a,b).multiplyScalar(.5)
    stick.scale.y=a.distanceTo(b)
    stick.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
 }
 function position(r){
    board.rotation.x=(1-r)*.586
    const upper=new V(0,.353,-2.773).applyQuaternion(board.quaternion).add(board.position)
    cord(line,upper,block)
    cord(painter,new V(2.31,1.098,1.713),new V(2.31,.39+r*.62,1.769))
 }
 position(0)
 const hands=[-1,1,0].map(s=>{
    const hand=groupAt(S)
    const wrist=makeFist(hand,s===0?'palm':'unclasp')
    hand.scale.x=s||1
    // Arms on the rungs belong to the shoulders facing the ladder.
    // Looking over the rail should only move the head.
    if(s)wrist.userData.body=new T.Quaternion()
    hand.visible=false
    return {hand,wrist}
 })
 movingShadows(barn,cloth)
 barn.visible=false
 seed=old
 return {barn,g,gear,cloth,hands,position,queue:[],stage:null,place:'base',signal:new V(),lift:0}
}
const timberWork=yardTraces()
function barnLine(dest,path=[]){
 const w=timberWork
 w.queue=path.slice()
 w.place=dest
}
// At the foot of the ladder the way to the lane stays physically open.
// If Boston leaves for another part of town, do not strand a moving witness.
function lanePlace(t){
 const w=timberWork,g=w.g
 const onRoad=t.stage===1&&!t.complete
 const [a,b]=onRoad?gableLane.at(-1):farmDoor
 w.stage=t.stage
 barnLine(onRoad?'lane':'base')
 g.x=a;g.z=b
 g.angle=g.yaw=onRoad?Math.atan2(farmEnd[0]-a,farmEnd[1]-b):1.01
 w.lift=onRoad?1:0
 w.side=-1
 w.position(+(!!t.settled))
}
function clothInView(a,p){
 // Conservative ray through the body of the stack. At the switch
 // this line passes well below the crown even from the highest stance.
 const r=screenRick,dx=p.x-a.x,dz=p.z-a.z
 const k=clamp(((r.x-a.x)*dx+(r.z-a.z)*dz)/(dx*dx+dz*dz+.00001))
 const near=hypot((a.x+k*dx-r.x)/r.w,(a.z+k*dz-r.z)/r.d)
 const h=a.y+(p.y-a.y)*k
 return near>.812||h>height(r.x,r.z)+r.h-.846
}
function alongTheLane(t,dt){
 const w=timberWork,g=w.g
 let d=dist(g.x,g.z)
 if(w.stage!==t.stage||d>82){lanePlace(t);d=dist(g.x,g.z)}
 if(!g.group.visible)return
 let walk=false
 if(w.queue.length){
    let [a,b]=w.queue[0]
    if(hypot(a-g.x,b-g.z)<.061)w.queue.shift()
    else walk=movePerson(g,a,b,w.place==='crossing'?1.387:1.934,dt)
 }
 const visible=w.place==='lane'||w.place==='crossing'
 if(visible&&!walk)g.angle=Math.atan2(farmEnd[0]-g.x,farmEnd[1]-g.z)
 else if(!walk)g.angle=1.083
 const called=voiceId==='beamBefore'||voiceId==='beamHighCall'
 if(visible&&!walk&&activity?.kind==='barn')g.gaze=time+.35
 faceVisitor(g,dt,d,walk)
 // Change hands in motion, entirely behind the stack, on either side
 // of the line from the staging through the centre of the hay.
 if(w.place==='crossing'){
   const ray=((screenRick.z-farmEnd[1])/(screenRick.x-farmEnd[0]))
   const off=g.z-farmEnd[1]-ray*(g.x-farmEnd[0])
   w.side=2*smooth((off+.513)/1.026)-1
 }else if(w.place==='lane')w.side=-1
 const shift=1-Math.abs(w.side)
 const show=called||visible&&!w.queue.length
 w.lift=clamp(w.lift+dt*(show?1.673:-1.907))
 const q=smooth(w.lift)
 const arc=cos(time*4.934)
 const a=.369+.2*q+.096*q*arc
 const b=.956+.534*q+.083*sin(time*3.93)*q
 const p=new V(w.side*a,b+.207*shift,.241+.154*shift)
 const tilt=sin(time*2.56)
 w.cloth.position.copy(p)
 w.cloth.rotation.set(-.236+.293*tilt,-.634*w.side+tilt*.213,.271*w.side+q*.179*arc-.295*+walk)
 for(let i=0;i<2;i++){
    const power=smooth((w.side*(i?-1:1)+.446)/.411)
    w.gear.grip(i,p,power,.643,-.311+q*.682,-.63)
 }
 g.group.localToWorld(w.signal.copy(p))
 w.signal.y-=.141
}


function timberInvited(t){
  const w=timberWork
  w.stage=t.stage=1
  w.setOut=time
  remember('gable')
  sayHere(w.g,'beamHigh','beamLadder','beamInvite','beamWhy','beamShare','beamBefore','beamTry')
  saveWalk(true)
}
function timberStart(t){
 const w=timberWork
 if(w.place==='base'&&t.stage===1&&(!listening()||voiceId==='beamTry'||time-w.setOut>24)){
    barnLine('lane',gableLane.slice(1))
    w.side=-1
 }
}
function askBess(t){
 const w=timberWork,g=w.g
 if(!t.stage)return timberInvited(t)
 if(t.stage===1)return sayHere(g,w.place==='base'?'beamFoot':w.place==='lane'?'beamEarly':'beamTry')
 if(t.stage===2){
    w.stage=t.stage=3
    resolve('gable','She knew what happened to the horses. She couldn’t say whether Joseph chose to go with the soldiers.',null,
       'beamWhen','beamBales','beamSaw','beamNot','beamRight','beamAsk',
       'beamName','beamGone','beamWhere','beamNext','beamJoined','beamMissing',
       'beamList','beamOwn','beamYes','beamSwear','beamWill','beamEnd','beamEnd2')
    g.gaze=time+63
    barnLine('base')
    return
 }
 if(!t.extra){t.extra=true;sayHere(g,'beamAgain','beamAgain2','beamAgain3')}
 else sayHere(g,'beamGoodBye')
}
episode('gable','What she saw','bess',{
  where(t){
    if(t.stage===1)return [farmFoot[0],farmFoot[1],'Ladder by the barn']
    return 'bess'
  },
  note:t=>[
   'A woman in the open barn above the pasture wants a second pair of eyes.',
   'The ladder leans against the first beam. Go up to the staging on the far gable. Watch the woman on the road.',
   'Bess is on her way back to the barn. I want to ask her why she made me go up there.'
  ][t.stage],
  say:askBess,
  return:askBess,
  tick(t,dt){
    const w=timberWork,g=w.g
    w.barn.visible=dist(farmX,farmZ)<69
    if(!w.barn.visible)return
    alongTheLane(t,dt)
    timberStart(t)
    const d=dist(g.x,g.z)
    if(inSaddle()||escortActive())return
    if(d<3.432&&!blocked(g.x,g.z,x,z)){
       if(t.stage===2&&!w.queue.length&&!t.called&&!listening())t.called=murmur('beamReturn')
       if(t.stage===0&&!t.near&&!listening())t.near=murmur('beamApproach')
       reachPerson(g.x,g.group.position.y+1.292,g.z,.558,()=>talkTo(g))
    }else if(!t.stage&&d<8.94&&inView(g.x,g.z,-.195)&&!t.near&&!listening()&&!blocked(g.x,g.z,x,z)){
       t.near=murmur('beamApproach')
    }
    if(dist(farmFoot[0],farmFoot[1])<2.784&&z>farmZ+6.56){
       // The player can find or use the ladder before speaking.
       for(let i=1;i<=10;i++){
          const h=i*.304
          reach(farmX+ladderAt,farmH+h,farmZ+atRail(h),.351,()=>upTheBarn(t))
       }
    }
  }
})

function clearStageHands(){
 for(const {hand} of timberWork.hands)hand.visible=false
}
function stageHands(index,location,rotation,elbow){
 const {hand,wrist}=timberWork.hands[index]
 hand.visible=true
 hand.position.copy(location)
 hand.quaternion.copy(rotation)
 const near=elbow.clone().sub(location).applyQuaternion(rotation.clone().invert())
 near.x*=hand.scale.x
 near.sub(wrist.position)
 wrist.scale.y=clamp((near.length()+.04)/.408,.773,2.425)
 wrist.quaternion.setFromUnitVectors(up,near.normalize())
}
function rungAction(a,dt){
 const to=clamp(+!!(keys.KeyW||keys.ArrowUp)-!!(keys.KeyS||keys.ArrowDown),-1,1)
 const t=smooth(a.t/.625)
 // Take the ladder in both hands before setting a foot on it.
 if(a.t>.706&&to)a.rise=clamp(a.rise+to*dt*1.057,0,plankTop+.523)
 if(to<0&&a.rise<.003&&a.t>.76){endActivity();return}
 const level=Math.min(a.rise,plankTop),stepOff=smooth((a.rise-plankTop+.311)/.834)
 // Enter the ladder from the foot. The hand which is *not* advancing
 // stays wrapped around its last rung as the viewpoint goes up.
 const rung=level/.304
 const ready=smooth((a.t-.221)/.459)
 const xrock=(prefs.still?0:.046)*sin(rung*PI)*(1-stepOff)
 x=(1-t)*a.start.x+t*(farmX+ladderAt+xrock)
 // The rail leans away from the foot. Place the eye in relation
 // to the sloping rail at chest height. Measuring at the shoes put
 // it a further 35 cm away and pulled the sleeves out straight.
 const stance=atRail(level+1.337)+.493
 z=(1-t)*a.start.z+t*(farmZ+stance+(5.762-stance)*stepOff)
 eye=(1-t)*a.start.y+t*(farmH+level+1.464+.123*stepOff)
 if(t<1){
   yaw=normTurn(a.turn)*(1-t)
   pitch=a.look+(-.031-a.look)*t
 }else{
   const len=stepOff-(a.lastOff||0)
   if(len>0)pitch=clamp(pitch-.679*len,-1.16,.931)
   yaw=clamp(normTurn(yaw),-.967,.967)
 }
 a.lastOff=stepOff
 C.position.set(x,eye,z);C.rotation.set(pitch,yaw,0)
 for(let i of [0,1]){
    const side=2*i-1,cycle=(rung+i)*.5
    // Less than half a cycle in the air leaves one grip planted,
    // even while stopping or reversing. Slide the hands out of
    // sight separately once both feet are nearing the upper floor.
    const start=2*Math.floor(cycle)-i+5
    const f=start>=12?0:clamp((cycle-Math.floor(cycle)-.5)/.469)
    const span=ready*(1-smooth((level-2.586-.211*i)/.419))
    if(span<.004)continue
    const h=.304*Math.min(12,start+smooth((f-.039)/.922)*2)
    const withdraw=1-span
    const curl=smooth(f/.241)*(1-smooth((f-.759)/.241))
    const arc=sin(PI*f)
    const target=new V(farmX+ladderAt+side*(.179+.018*arc),farmH+h,farmZ+atRail(h)+.004+.102*arc)
    target.lerp(new V(x+side*.247,eye-.546,z-.175),withdraw)
    timberWork.hands[i].hand.userData.release(clamp(curl+1.25*withdraw))
    const wrist=new T.Quaternion().setFromEuler(new T.Euler(-.523-.158*arc,0,side*HALF,'YXZ'))
    stageHands(i,target,wrist,new V(x+side*.326,eye-.584,z-.051))
 }
 if(Math.floor(rung+.295)!==a.beat){
    a.beat=Math.floor(rung+.295)
    cue(a.beat%4?'floor'+((a.beat%4)+1):'creak',.117,.167*(a.beat%2?1:-1),.882)
    rustle(867,.156,.04)
 }
 if(a.rise>=plankTop+.522){
    a.walk=true
    a.bay=0;a.fx=ladderAt;a.fz=5.762
    x=farmX+a.fx;z=farmZ+a.fz
    clearStageHands()
    if(!listening()&&!a.tale.settled&&!a.tale.complete)converse('beamEager')
 }
}
function stagingWidth(z){
 for(let i=0;i<4;i++)if(abs(z-bentRows[i])<.46)return i
 return -1
}
function easiestMark(a){
 if(a.bay===3)return 'Go round the last post, onto the outside boards at the left corner.'
 if(a.bay===1&&!a.tale.settled)return 'Look at the short end of the red rope beside the raised board. Hold it to ease the board down.'
 if(a.bay===2&&!a.low)return 'C to duck under the brace. Stay low and move straight down the narrow plank.'
 return 'Look down at the boards. W A S D to walk. C to crouch and steady yourself. Space to get back down.'
}
function workWarning(a,id){
 if(a.said[id]||a.tale.complete||listening())return
 converse(id);a.said[id]=true
}
function resetFooting(a){
 if(a.slip)return
 a.slip={x,z,h:eye,start:time,tip:pitch}
 a.tale.attempts++
 keys={}
 cue('creak',.261,.16,.777);impact(188,0,.13)
 rustle(831,.24,.123)
 if(!listening()&&!a.tale.complete){
   if(a.tale.attempts===1)converse('beamFall','beamNo')
   else if(!a.low)converse('beamMore')
 }
}
function catchOnBeam(a){
 const p=a.slip,age=time-p.start
 let d=smooth(age/.264)*(1-smooth((age-.384)/.649))
 const q=smooth((age-.116)/.818)
 const grabX=p.x+q*(farmX+a.fx-p.x),grabZ=p.z+q*(farmZ+a.fz-p.z)
 eye=p.h-.871*d
 x=grabX;z=grabZ
 pitch=clamp(p.tip-.376*d,-1.37,1.163)
 C.position.set(x,eye,z)
 C.rotation.set(pitch,yaw,prefs.still?0:.078*d)
 const target=fromEyes(.216,-.665+.483*d,-.517)
 const turn=C.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-.538,.315,-.3)))
 stageHands(2,target,turn,fromEyes(.316,-.472,.094))
 if(age>1.036){
   a.slip=null;a.low=true
   x=farmX+a.fx;z=farmZ+a.fz
   a.duck=.834
 }
}
function lowerBoard(a){
 if(a.easing||a.tale.settled)return
 a.easing=time
 cue('creak',.181,.423,1.17)
}
function easePlank(a,dt){
 const held=holding||keys.KeyE
 if(a.easing){
    if(!held&&time-a.easing>.318)a.easing=0
    else{
       if(a.pull>.866)a.fed=Math.min(1,a.fed+.582*dt)
       const fall=smooth(a.fed)
       if(a.fed>=1){
          a.tale.settled=true
          a.easing=0
          cue('chop',.254,-.11,.63);impact(81,0,.211)
          saveWalk(true)
       }
       timberWork.position(fall)
       if(a.pull>.866&&time>a.ropeNext){
         rustle(793,.228,.061)
         if(a.fed<.865)cue('creak',.126,.388,.797+fall*.393)
         a.ropeNext=time+.51
       }
    }
 }
 a.pull=clamp(a.pull+dt*(a.easing?3.19:-2.886))
 if(a.pull>.014){
    // Walk the short distance up the beam, then lean over the fall.
    // Keep hold of the actual red line between its knot and free end.
    const draw=smooth(a.pull),fed=smooth(a.fed)
    const bottom=.39+.62*fed
    const h=Math.min(1.052,Math.max(.576+.391*fed+.024*sin(time*8.89),bottom+.041))
    const tx=farmX+2.31,tz=farmZ+1.713+.056*(1.098-h)/(1.098-bottom)
    const p=new V(tx,farmRise+h,tz)
    const approach=Math.max(0,1-.514/Math.max(.01,hypot(tx-x,tz-z)))
    C.position.x+=(tx-x)*approach*draw
    C.position.z+=(tz-z)*approach*draw
    C.position.y-=draw*Math.max(0,eye-p.y-.516)
    const near=fromEyes(.221,-.383,-.153)
    const handAngle=new T.Quaternion().setFromEuler(new T.Euler(-Math.atan2(.056,1.098-bottom),yaw+.32,.0,'XYZ'))
    stageHands(1,near.lerp(p,draw),handAngle,fromEyes(.274,-.445,.03))
 }
}


function balanceOnBoards(a,dt){
 if(a.slip)return catchOnBeam(a)
 const story=a.tale,w=timberWork
 const lateral=+!!keys.KeyD-!!keys.KeyA
 const forward=+!!(keys.KeyW||keys.ArrowUp)-!!(keys.KeyS||keys.ArrowDown)
 const rushing=keys.ShiftLeft&&!a.low
 const length=hypot(lateral,forward)
 const dx=(lateral*cos(yaw)-forward*sin(yaw))/Math.max(1,length)
 const dz=-(forward*cos(yaw)+lateral*sin(yaw))/Math.max(1,length)
 let speed=(rushing?3.792:a.low?1.192:2.257)*dt
 const ax=x-farmX,az=z-farmZ
 let u=ax+dx*speed,v=az+dz*speed
 const oldBay=stagingWidth(az)
 const upOnDeck=az<-6.193&&ax<-.163
 let danger=0
 if(a.easing||a.waving!=null){
    u=ax;v=az
 }else if(length){
    if(oldBay<0&&!upOnDeck){
       const span=clamp(Math.floor((5.76-az)/3.84),0,2)
       if(a.low){
          // Looking roughly along a plank is enough when feeling each
          // step with your feet. Stop before stepping off sideways.
          const centre=plankWays[span]
          if(abs(dz)>.821)u+=clamp(centre-u,-dt*1.396,dt*1.396)
          u=clamp(u,centre-.43*plankWidths[span],centre+.43*plankWidths[span])
       }else{
          const tilt=.159*sin(a.stride*1.743)+.118*cos(time*1.915)+(rushing?.33:.082)*(span===1?-1:1)
          u+=dt*tilt
       }
    }
    // Duck under the surviving diagonal. Do not let a standing player
    // walk their face into it or raise their head inside it.
    if(abs(v+3.84)<.332&&(!a.low||a.duck<.704)){
       v=az>-3.84?-3.508:-4.172
       workWarning(a,'beamCrouch')
    }
    const isLast=v<-6.193&&(ax<-.171||az<-6.193)
    if(isLast){
       u=clamp(u,-4.684,-.361)
       if(u<-2.798)v=Math.min(v,-6.395)
       v=clamp(v,-6.977,-6.193)
    }else{
       v=clamp(v,-6.196,6.08)
       if(az<-6.193&&ax<-2.817){u=clamp(u,-4.68,-2.811);v=-6.395}
       const row=stagingWidth(v)
       if(row>=0){
          u=clamp(u,row?-2.687:-2.379,row?2.689:2.379)
          if(row===1&&u>2.223&&v<1.974)v=1.974
       }else{
          const span=clamp(Math.floor((5.76-v)/3.84),0,2)
          const middle=plankWays[span],delta=abs(u-middle)
          const atStart=oldBay>=0
          if(atStart&&delta<(a.low?.576:.367)&&abs(dz)>.701)u=middle
          const cannot=span===1&&!story.settled
          if(cannot||abs(u-middle)>.517*plankWidths[span]){
            if(cannot)workWarning(a,'beamRun')
            if(!atStart||!a.low&&!cannot&&rushing&&abs(dz)>.372){
               resetFooting(a)
               return catchOnBeam(a)
            }
            // Lean against an edge without the frustration of falling
            // off merely for walking along a beam at a slight angle.
            v=az
          }else{
             danger=(u-middle)/(.52*plankWidths[span])
          }
       }
    }
 }
 if(a.tale.stage===1&&w.place==='crossing'){
    // The player can still turn away. Keep their feet where they stood
    // until the demonstration finishes, or leave with Space.
    u=ax;v=az
 }
 if(a.easing&&a.bay===1&&u<1.449)u=Math.min(1.449,u+dt*2.341)
 const taken=hypot(u-ax,v-az)
 a.stride+=taken*(a.low?6.137:4.769)
 if(taken>.0002&&time>a.next){
    cue(a.step%4===3?'creak':alternateCue('floor',4),a.low?.096:.159,a.step%2?.156:-.116,.823+.144*cos(a.step))
    a.step++;a.next=time+(a.low?.385:.294)
 }
 const bay=stagingWidth(v)
 if(bay>=0){
    a.bay=bay
    a.fx=u;a.fz=bentRows[bay]
 }
 if(v<-6.198)a.bay=3
 x=farmX+u;z=farmZ+v
 a.duck=clamp(a.duck+(a.low?1:-1)*dt*3.825)
 const sway=prefs.still?0:.021*cos(a.stride*2.006)+.031*danger
 eye=farmRise+1.594-.619*smooth(a.duck)+sway
 C.position.set(x,eye,z)
 C.rotation.set(pitch,yaw,prefs.still?0:-danger*.059)
 if(a.bay===1&&!story.settled&&hypot(u-2.31,v-1.74)<1.774){
    for(let h of [.41,.778,1.06])reach(farmX+2.314,farmRise+h,farmZ+1.738,.243,()=>lowerBoard(a))
    if(time-a.started>22&&!a.easing)workWarning(a,'beamRun')
 }
 easePlank(a,dt)
}
function waveToBess(a){
 if(a.waving!=null||a.tale.stage!==1)return
 const w=timberWork
 if(w.queue.length||a.low||a.duck>.05||a.slip||w.lift<.804||!clothInView(C.position,w.signal))return
 a.waving=time
 rustle(1642,.429,.104)
 if(w.place==='lane'){
    a.wait=true
    converse('beamWhich','beamFirst','beamLook')
 }else if(w.place==='crossing'){
    a.tale.stage=w.stage=2
    a.thanks=time
    converse('beamSee','beamGood')
    saveWalk(true)
 }
}
function eyesOnLane(a){
 const w=timberWork,g=w.g
 if(a.waving!=null){
    const e=time-a.waving,beat=smooth(e/.368)*(1-smooth((e-1.273)/.491))
    const greet=sin(e*9.83)
    const open=fromEyes(.24-.072*beat+.075*greet,-.688+.79*beat,-.477)
    const turn=C.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(1.217-.327*(1-beat),-.216,-.299*greet,'ZXY')))
    stageHands(2,open,turn,fromEyes(.303,-.353,.106))
    if(e>1.77)a.waving=null
 }
 if(a.thanks&&!listening()&&w.place==='crossing'){
    barnLine('base',[[-38.15,206.946],[-34.642,208.482],farmDoor])
 }
 if(a.tale.stage!==1)return
 if(a.wait){
    if(!listening()&&a.waving==null){
       barnLine('crossing',[hayEnd]);a.wait=false
       a.said.beamHere=false
    }
    return
 }
 if(a.bay!==3||a.slip||w.queue.length)return
 const atCorner=x<farmX-3.671&&z<farmZ-6.262
 if(!atCorner){
    workWarning(a,'beamFar')
    return
 }
 if(a.low){
    workWarning(a,'beamTall')
    return
 }
 if(!w.lift||w.place==='base'||a.duck>.1)return
 if(!inView(g.x,g.z,.673))workWarning(a,w.place==='lane'?'beamHighCall':'beamHere')
 if(w.lift>.804&&clothInView(C.position,w.signal)){
    reach(w.signal.x,w.signal.y,w.signal.z,.685,()=>waveToBess(a))
 }
}
function upTheBarn(t){
 if(activity||inSaddle()||phase||room||tailWatch)return
 const w=timberWork
 if(!t.stage)timberInvited(t)
 const a={kind:'barn',tale:t,interact:true,walk:false,from:farmFoot,look:pitch,start:C.position.clone(),turn:yaw,
    beat:0,rise:0,duck:0,low:false,stride:0,step:0,next:0,ropeNext:0,pull:0,easing:0,fed:t.settled?1:0,said:{}}
 a.hint=()=>{
    if(!a.walk)return 'W to climb. S to climb back down. Turn and look with the mouse or I J K L.'
    if(t.stage===2)return 'Space to come down. Meet Bess by the ladder.'
    if(t.stage===1&&a.bay===3&&x<farmX-3.67){
       if(a.low)return 'Stand up at the outside corner with C.'
       return 'Face the road. Look for red beyond the hay, then wave with E. Follow Bess with your eyes.'
    }
    return easiestMark(a)
 }
 a.undo=()=>{
    if(!a.walk||a.slip||a.waving!=null||a.tale.stage===1&&w.place==='crossing')return
    if(a.low&&abs(z-farmZ+3.84)<.366)return
    a.low=!a.low
    rustle(786,.296,.096)
 }
 a.putBack=()=>{
    if(!a.walk||a.out!=null)return endActivity()
    a.out=time
    $('black').style.transition='none'
    $('black').textContent=''
    cue('creak',.13,-.16,1.11)
 }
 a.onEnd=()=>{
    clearStageHands()
    w.position(t.settled?1:0)
    if(t.stage===1&&w.place==='crossing')barnLine('lane',[gableLane.at(-1)])
    if(t.stage===2){
       if(w.place==='crossing')barnLine('base',[[-38.15,206.946],[-34.642,208.482],farmDoor])
       a.from=[farmFoot[0],farmFoot[1],1.446,-.074]
    }
    $('black').style.opacity=0
    $('black').style.transition=''
 }
 a.tick=dt=>{
    updatesInTown(dt,false);contacts.length=0
    if(activity!==a)return
    alongTheLane(t,dt)
    timberStart(t)
    clearStageHands()
    if(a.out!=null){
       const f=time-a.out
       const shade=smooth(f/.541)*(1-smooth((f-1.727)/.613))
       $('black').style.opacity=shade
       if(f>.797&&!a.down){
          cue('floor2',.18,.05,.821)
          cue('floor1',.187,-.05,.833,.347)
          cue('floor4',.152,0,.72,.715)
          a.down=true
          travelTo(farmFoot[0],farmFoot[1],t.stage===2?1.446:0,t.stage===2?-.074:.195)
       }
       if(f>2.431)endActivity(true)
       return
    }
    yaw+=dt*1.968*(+!!keys.ArrowLeft-!!keys.ArrowRight)
    if(!a.walk)rungAction(a,dt)
    else{
       balanceOnBoards(a,dt)
       eyesOnLane(a)
    }
 }
 startActivity(a)
}

