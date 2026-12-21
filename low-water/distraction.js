
// A stone is for making noise. The trajectory tests solid scenery and
// terrain, never people. The same impact drives the sound, the guards,
// the linen buyer, the quay sentries and the men out on the road.
const handCast=groupAt(S)
// The cast hand has a slightly cupped shape while holding the stone.
// Its fingers relax as the throw passes the eye.
handCast.userData.resting=true
const releasePose=new T.Object3D(),rockInHand=new V(-.016,-.004,-.035)
const loadCast=.234,castRelease=.154
const tossCuff=makeFist(handCast,'palm')
const flint=new T.DodecahedronGeometry(.031,1)
{
 const p=flint.attributes.position
 for(let i=0;i<p.count;i++){
    const a=p.getX(i),h=p.getY(i),v=p.getZ(i)
    const r=.968+.095*sin(94*a+139*v-73*h)+.071*cos(148*v+41*h)
    p.setXYZ(i,r*a*.787,r*h*1.126,r*v)
 }
 flint.computeVertexNormals()
}
const stone=mesh(flint,new T.MeshStandardMaterial({color:0xa7aaa4,map:texture('rock_face_03Diffuse'),normalMap:texture('rock_face_03nor_gl'),roughness:.717}))
stone.receiveShadow=true
const throwElbow=new V(),spinRock=new T.Euler()
let windStone=null
function stoneThrown(){return !!(pebble||windStone||stone.visible||handCast.visible)}
function restPebble(){
 stone.visible=handCast.visible=false
 windStone=pebble=null
}
restPebble()
function canThrow(){
 if(!started||activity||room||rowTask||transition||fieldMap||journey.rest||paused||glassUp||dive||inPrologue||boatTrip||wickerLift.active)return false
 if(phase===2||phase===3)return !journey.ashore&&time-lastCast>=3.6
 return time-tossTime>=2.5&&z>=0&&(phase===1||!phase&&(inYard||escortActive()))
}
function liftPebble(touch=false){
 if(windStone||!canThrow())return
 windStone={from:time,touch}
 cue(alternateCue('earth',5),.136,.359,1.373)
}
function letFly(){
 if(!windStone)return
 const held=time-windStone.from
 windStone=null
 toss(clamp((held-.164)/.657),held)
}
function castPose(pose,age,power,raised){
 const swing=smooth(age/.196)
 const side=Math.min(.273,C.aspect*.176)
 const wave=.011*sin(time*1.87)+.021*sin(moveTime)
 pose.position.set(side-.176*swing,-.224+wave-.344*(1-raised)+.101*swing+.091*power,-.418+.083*power-.217*swing)
 pose.position.applyQuaternion(C.quaternion).add(C.position)
 pose.rotation.set(-.206+power*.463-.212*swing,-.316+.308*swing,-HALF-.281+.337*swing,'YXZ')
 pose.quaternion.premultiply(C.quaternion)
}
function handThrow(age,power,aiming=false,held=loadCast){
 const swing=aiming?0:age
 const lift=smooth((age+(aiming?0:held))/loadCast)
 const p=lift*(1-smooth((swing-.194)/.355))
 handCast.visible=p>.008
 if(!handCast.visible)return
 staff.visible=false
 castPose(handCast,swing,power,p)
 handCast.userData.release(.916*(1-smooth((swing-.086)/.092)))
 throwElbow.set(.39,-.487,.074).applyQuaternion(C.quaternion).add(C.position)
 throwElbow.sub(handCast.position).applyQuaternion(handCast.quaternion.clone().invert()).sub(tossCuff.position)
 tossCuff.scale.y=clamp(throwElbow.length()/.47,.78,1.672)
 tossCuff.quaternion.setFromUnitVectors(up,throwElbow.normalize())
 if(swing<=castRelease){
    stone.position.copy(rockInHand).applyQuaternion(handCast.quaternion).add(handCast.position)
    stone.quaternion.copy(handCast.quaternion)
    stone.visible=true
 }
}
function throwObstacle(u,y,v){
 const ground=underfoot(u,v)
 if(y<Math.max(sea,ground)+.035)return ground<sea-.03?'water':deck(u,v)?'plank':
    roadAt(u,v)[0]<.144?'gravel':'grass'
 for(let w of nearLot(lots,u,v)){
   if(w.open||abs(u-w.x)>w.w+.021||abs(v-w.z)>w.d+.021)continue
   const h=y-ground
   if(w.hay&&h<=w.h)return 'hay'
   if(w.poleRack&&h<1.52)continue
   if(h>w.h+.037||w.gap&&h<1.164)continue
   if(w.gap&&w!==shutterWall&&h>1.526&&h<1.932)continue
   return w===shutterWall||w.w<.25&&Math.abs(w.z-56)<.51&&w.x>=4&&w.x<=8?'shed':
        w.z===56?'fence':w.h>1.87&&!w.cargo?'plank':'cargo'
 }
 for(let [a,b,r]of nearLot(trunks,u,v)){
    if(hypot(a-u,b-v)<Math.max(.085,r-.198))return 'wood'
 }
 return ''
}
function flightPath(origin,distance,power,angle){
 const u=origin.x-sin(angle)*distance,v=origin.z-cos(angle)*distance
 const span=.509+.0192*distance+power*.473
 const y=Math.max(underfoot(u,v),sea)
 const velocity=new V((u-origin.x)/span,(y-origin.y)/span+4.905*span,(v-origin.z)/span)
 const finish=origin.clone()
 const steps=Math.ceil(distance/.061)
 let contact='',duration=span
 for(let j=1;j<=steps;j++){
    const t=span*j/steps
    finish.copy(origin).addScaledVector(velocity,t)
    finish.y-=4.905*t*t
    contact=throwObstacle(finish.x,finish.y,finish.z)
    if(contact){duration=t;break}
 }
 if(!contact)contact='grass'
 return {origin,velocity,finish,contact,duration}
}
function castStart(charge){
 castPose(releasePose,castRelease,charge,1)
 const from=rockInHand.clone().applyQuaternion(releasePose.quaternion).add(releasePose.position)
 if(throwObstacle(from.x,from.y,from.z)){
    if(listenRound.length>.11)from.copy(C.position)
    else from.set(x,eye-.128,z)
 }
 return from
}
function toss(charge=0,held=0){
 if(!canThrow())return
 const trail=phase>=2
 if(trail)lastCast=time
 tossTime=time
 const length=trail?clamp(13+pitch*9,5,17):
    escortActive()?clamp(19+pitch*18,5,29):clamp(10+pitch*8,3.27,13.4)
 const far=length+charge*(trail?3:2)
 const angle=yaw
 // Hand starts slightly off axis. Let the stone pass just inside the dot.
 // Predict the release without posing the visible hand. A short tap
 // continues the existing lift first, a held throw goes straight ahead.
 const windup=Math.max(0,loadCast-held-.089)
 const path=flightPath(castStart(charge),far,charge,angle)
 pebble={...path,angle,far,charge,trail,held:held+windup,start:time+windup+castRelease,hit:false}
 cue(alternateCue('earth',5),.113,.47,1.379)
 rustle(861,.167,.089,.081,.293)
}
function watchWords(g,id,delay=2.63){
 if(!g||listening()||time<talkUntil||dist(g.x,g.z)>23||!g.group.visible)return false
 talkUntil=time+delay
 currentTalker=g
 converse(id)
 return true
}
// A second patrolman can answer the first. Only give the answer if
// another man is still within earshot when the search finishes.
function otherLantern(g){
 return guards.some(t=>t!==g&&t.group.visible&&hypot(g.x-t.x,g.z-t.z)<11.7)
}
function watchCalls(g,id){
 if(g.rolling)changingWatch.cutShort()
 if(g===guards[3]){
   const one=id===19?['listQuiet','listSound']:id===22?['listLose','listNo']:['listShow','listHere']
   const line=one.find(i=>!recentlySaid(i,18))||one[0]
   return watchWords(g,line,2.274)
 }
 // A loud challenge takes priority over the last muttered remark.
 if(id===20&&g.alert>.52)return bark(id,g)
 let guess=g.index+Math.floor(time*.118)
 const opts=id===20?['yardDark','yardSteps',null,'yardBrush']:
     id===19?['yardHear','yardLoud',null]:
     g.foolAt?['yardGuess','yardWorm',null,'yardWalk']:['yardLimb','yardWalk',null]
 let line=opts[guess%opts.length]
 if(otherLantern(g)){
   if(id===20&&g.alert===0&&!spoken.has('yardWake'))line='yardWake'
   if(id===22&&g.foolAt!=null&&time-g.foolAt<9&&!spoken.has('yardWind'))line='yardWind'
   if(id===19&&z>48&&z<70&&!spoken.has('yardGate'))line='yardGate'
 }
 if(line&&!spoken.has(line)&&watchWords(g,line)){spoken.add(line);return}
 if(!listening())bark(id,g)
}
function followClatter(u,v,contact){
 const radius=contact==='water'?16:contact==='grass'?10.324:14.7
 const watch=guards.filter(g=>g.group.visible&&g.mode!=='chase'&&hypot(g.x-u,g.z-v)<radius)
 const noise={grass:'yardGrass',gravel:'yardGravel',cargo:'yardWood',shed:'yardSplinter',water:'yardWet',plank:'yardBoard',fence:'yardSlat',wood:'yardBoard'}
 let reacted=false
 for(let g of watch.sort((a,b)=>hypot(a.x-u,a.z-v)-hypot(b.x-u,b.z-v))){
    const lad=g===guards[3]
    if(g.rolling)changingWatch.cutShort()
    const suspicious=g.foolAt!=null&&time-g.foolAt<18.741&&hypot(g.foolX-u,g.foolZ-v)<2.941
    g.foolAt=time;g.foolX=u;g.foolZ=v
    if(suspicious){
       // Stay put, look back up the line of the throw. He doesn't
       // know Boston's position and still needs to see or hear him.
       g.yaw=Math.atan2(g.x-u,g.z-v)+.38*sin(g.index*9.44+time*.911)
       g.wait=2.217
       if(g.mode==='search')g.timer=Math.max(g.timer,2.32)
       if(watchWords(g,lad?'listTrick':watch.length>1?'yardOther':'yardTrick',3.8)){
         say('yardAway');reacted=true
       }
       continue
    }
    const end=approachClatter(g,u,v)
    investigate(g,end[0],end[1],6.558)
    if(!reacted){
       const id=lad?({water:'listRiver',grass:'listGrass',cargo:'listBox'}[contact]||'listQuiet'):
           contact==='shed'&&spoken.has('yardSplinter')?'yardWall':noise[contact]
       if(!spoken.has(id)&&watchWords(g,id)){spoken.add(id);reacted=true}
       else if(lad){watchCalls(g,19);reacted=true}
       else if(!listening()&&time>=talkUntil){
          if(hypot(u-x,v-z)>5.781&&!g.alert&&crouch){
            const id=['cargo','wood','plank','shed','fence'].includes(contact)&&!spoken.has('yardStone')?'yardStone':'yardKnee'
            if(!spoken.has(id)){say(id);reacted=true}
          }
          if(!reacted){bark(19,g);reacted=true}
       }
    }
 }
 if(!watch.length&&hypot(x-u,z-v)<3.195&&!listening())say(contact==='grass'||contact==='gravel'?'yardClose':'yardOver')
}
function approachClatter(g,u,v){
 if(free(u,v)&&v>1.38)return [u,v]
 let best=Infinity,where=[g.x,g.z]
 const center=Math.max(1.141,v)
 for(let k=0;k<20;k++){
   const r=.493+.122*k
   const a=u+r*sin(k*2.4),b=center+r*cos(k*2.4)
   if(!free(a,b)||b<.985)continue
   const cost=r+.486*hypot(g.x-a,g.z-b)+(blocked(g.x,g.z,a,b)?3.113:0)
   if(cost<best){best=cost;where=[a,b]}
 }
 return where
}
function hearImpact(t){
 const {x:u,y:h,z:v}=t.finish,side=soundPlace(u,v)
 const damp=clamp(1.181-dist(u,v)*.038,.31,1)
 const level=.384*damp
 let contact=t.contact
 if(contact==='water'){
    disturb(u,v,.742)
    cue(alternateCue('splash',5),level,side,1.37)
 }else if(contact==='gravel'){
    rustle(1328,.329,.247*damp,0,side)
    cue('thunk',level*.56,side,1.44)
    cue(alternateCue('earth',5),level,side,1.29,.139)
 }else if(contact==='grass'||contact==='hay'){
    cue(alternateCue('earth',5),level,side,1.23)
    rustle(677,.26,.16*damp,.026,side)
 }else{
    cue('mallet',level,side,1.238)
    cue('thunk',level*.71,side,.947,.067)
    if(contact==='cargo'||contact==='shed')cue('iron',level*.19,side,1.414,.089)
 }
 if(t.trail){
    distraction={u,v,born:time}
    if(phase===3)flushNearStone(u,v)
 }
 else if(!phase){suspectNoise(u,v);quayDiversion(u,v)}
 else followClatter(u,v,contact)
}
// Let an observant, quiet player hear Boston think. Never stack these
// as instructions or talk through an order, a pursuit or another line.
let atCover=0,watchThought=-30
function risksAtNight(dt,moving){
 if(phase!==1||room||safe||!crouch||moving||time-watchThought<14||listening()||time<talkUntil||transition){
   atCover=0;return
 }
 atCover+=dt
 if(atCover<2.351)return
 atCover=1.681
 if(z<31&&changingWatch.stage&&changingWatch.stage!=='gone'){
    const [old,lad]=changingWatch.pair,d=dist(1,10)
    const path=old.reliefWalk?.route||[]
    let sentence
    if(changingWatch.stage==='meeting'){
       if(path.some(([u,v])=>dist(u,v)<2.187))sentence='listFront'
       else if(d>17&&d<24)sentence='listHide'
    }else if(changingWatch.stage==='away'){
       if(old.mode==='search'&&dist(old.x,old.z)<7)sentence='listStill'
       else if(lad.mode==='search'&&dist(lad.x,lad.z)<7)sentence='listNear'
    }else if(changingWatch.stage==='leaving'&&d<9.217&&z<old.z&&z<lad.z)sentence='listStraight'
    if(sentence&&!spoken.has(sentence)){say(sentence);watchThought=time}
    return
 }
 for(let g of guards){
   if(!g.group.visible||g.alert>.16||dist(g.x,g.z)>18)continue
   const inShed=x>4&&x<8&&z>51.48&&z<60.5
   if(inShed&&g.mode!=='walk'&&dist(g.x,g.z)<9&&!spoken.has('yardMine')){
      say('yardMine');watchThought=time;return
   }
   if(g.mode!=='walk'||!inView(g.x,g.z,.82)||blocked(g.x,g.z,x,z,false))continue
   const id=z>59&&z<86&&x<1?'yardRisk':z>30&&z<49&&x>9?'yardBlank':z>12&&z<28?'yardNorth':null
   if(id&&!spoken.has(id)){say(id);watchThought=time;return}
 }
}
function acrossYard(){
 if(windStone){
    if(!canThrow()||!windStone.touch&&!keys.KeyQ)return restPebble()
    const age=time-windStone.from
    handThrow(age,clamp((age-.164)/.657),true)
    if(age>1.034&&age<1.214&&!listening()&&time>talkUntil&&time-watchThought>12){
       const id=escortActive()?'yardNet':phase===1&&z<8.73&&cos(yaw)>.45?'yardFerry':phase<2?'yardTuck':null
       if(id&&!spoken.has(id)){say(id);watchThought=time}
    }
    return
 }
 if(!pebble)return
 const p=pebble,t=time-p.start
 handThrow(t+castRelease,p.charge,false,p.held)
 if(t<=0)return
 stone.visible=true
 if(!p.thrown){
    // A player can lean, turn or run between letting go of Q and
    // releasing the stone. Keep the chosen aim but leave the palm
    // where it is now, testing the adjusted arc against cover.
    const from=castStart(p.charge)
    const dx=from.x-p.origin.x+sin(p.angle)*p.far
    const dz=from.z-p.origin.z+cos(p.angle)*p.far
    p.angle=Math.atan2(dx,dz)
    Object.assign(p,flightPath(from,hypot(dx,dz),p.charge,p.angle))
    p.thrown=releasePose.quaternion.clone()
 }
 stone.quaternion.setFromEuler(spinRock.set(7*t,11*t,5.2*t)).multiply(p.thrown)
 if(t<p.duration){
    stone.position.copy(p.origin).addScaledVector(p.velocity,t)
    stone.position.y-=4.905*t*t
    return
 }
 if(!p.hit){
    hearImpact(p)
    p.hit=true
 }
 const age=t-p.duration
 if(p.contact==='water'||age>.573){restPebble();return}
 const ground=underfoot(p.finish.x,p.finish.z)+.032
 const travel=p.finish.y>ground+.106?-1:1
 const r=travel*(.267+age*.608)
 stone.position.copy(p.finish)
 stone.position.y=Math.max(ground,p.finish.y+age*(1.391-6.63*age))
 stone.position.x-=r*sin(p.angle)*age
 stone.position.z-=r*cos(p.angle)*age
}
