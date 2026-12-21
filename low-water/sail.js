// A controlled trial under a sailmaker's eye. The player can steer, trim and
// bail. Sail trim is continuous. At rest there is enough sweep to turn around.
// Strongly simplified forces (no claim of a sailing simulation).
const daysail=craft(S,6.01,2.13,.913,{color:0x625245,top:5.554,signal:1.098,dye:'#b3734f'})
const sailBoard=groupAt(S)
const riverCourse=[[118,-44],[-247,-60],[-168,-20]]
const riverPennons=riverCourse.map(([a,b],i)=>{
 const g=groupAt(sailBoard,a,0,b)
 const y=bit(g,coinShape,0x593e2a,0,1.716,0,.054,5.19,.054)
 const mat=i===0?0xb4271f:i===1?0x155797:0xffefd5
 for(let y of [.411,.654,.946])bit(g,coinShape,0xf4d9a4,0,y,0,.266,.169,.266)
 bit(g,knobShape,mat,0,.235,0,.48,.369,.48)
 let geo=new T.PlaneGeometry(2.111,1.08,16,6)
 geo.translate(1.067,3.681,0)
 const f=mesh(geo,new T.MeshLambertMaterial({color:mat,side:T.DoubleSide,emissive:mat,emissiveIntensity:.16}),g)
 return g
})
const sailWake=groupAt(S)
const sprayMat=new T.MeshBasicMaterial({color:0xc9d7d5,opacity:.5,transparent:true,depthWrite:false})
const froth=new T.InstancedMesh(rock,sprayMat,182)
sailWake.add(froth);froth.frustumCulled=false
const masterSailor=groupAt(daysail.hull,.415,.24,-.044)
const crewAtSea=sailCoach()
const workAtSea=bailAndSteer()
const puddle=bilgeWater()
const sailDress=groupAt(daysail.hull)
sailDress.visible=daysail.hull.visible=sailBoard.visible=masterSailor.visible=sailWake.visible=puddle.visible=false
function spindrift(g,clock,pace,y){
 g.updateWorldMatrix(true,false)
 for(let i=0;i<froth.count;i++){
    let f=(clock*.497+.691*i)%1,u=(i%2?1:-1)*(.816+.047*sin(i*353)+.549*f)
    const r=.043+.021*sin(i*14)
    dummy.position.set(u,-.047+.062*sin(8*f+3*i),f*6.613-2)
    dummy.position.applyMatrix4(g.matrixWorld)
    dummy.position.y=y+.021+sin(7*f+3*i)*.029
    dummy.rotation.set(0,i,0)
    dummy.scale.set(r*2,r*.33,r*2).multiplyScalar(sin(f*PI)*clamp(pace/2.31))
    dummy.updateMatrix()
    froth.setMatrixAt(i,dummy.matrix)
 }
 froth.instanceMatrix.needsUpdate=true
}
function windAt(leg,u,v,t){
 return (leg===1?1.593:1.342)+.124*sin(u*.017+v*.011)+.094*cos(t*.081)+.052*sin(t*.233)
}
function pullAngle(angle){
 return clamp(.514*angle-.203,.063,1.366)
}
function moorTrial(t){
 const show=t.stage===2&&dist(-168,-13)<71&&!phase
 const hull=daysail.hull
 hull.visible=show
 if(!show)return
 hull.position.set(-171.941,sea-.04+.044*sin(time),-11.316)
 hull.rotation.set(.014*cos(time*.6),-.038,.029*cos(time*1.34),"YXZ")
 daysail.trimRig(.41,-1,.738,1.16,time)
 if(dist(-170.61,-11.2)<3.99&&deck(x,z)){
   reach(-171.154,1.306,-11.306,1.68,()=>trySail(t))
 }
}
function trySail(t){
 let a={kind:"trial",sailing:true,from:[-168,-10.51,PI,-.185],angle:-.95,leg:t.leg||0,bearing:-.8,v:0,hand:0,boom:1.1,lean:0,shoalAt:0,
   wind:1.42,ideal:1,trim:0,loss:0,hit:0,hail:-1,spill:0,bail:0,swung:0,drip:-5,nextAdvice:0,glide:0,side:1,
   hailAt:0,flutter:0,onset:0,nextFx:0,once:{}}
 let boat=daysail.hull
 const cue=(key,...more)=>{
    if(a.once[key]||listening())return false
    speech(key,...more);a.once[key]=true;return true
 }
 // Coach a new sailor through a headwind without calling the same
 // correction on every tack. Wait for the boat to lose way. A short
 // pass through the wind while coming about needs no intervention.
 function coach(theta,rel,error,turn,dt,d){
    const was=a.loss
    a.loss=theta<.746?was+dt:Math.max(0,was-4.62*dt)
    const call=(options,delay=12)=>{
       const line=options.find(id=>id&&!a.once[id])
       if(!line||!murmur(line))return false
       a.once[line]=true;a.nextAdvice=time+delay;return true
    }
    if(a.tip&&time-a.tip.at<10.23&&theta>.971&&a.v>1.12){
       if(time-a.tip.at>2.458&&!listening()&&abs(error)<.389){
          const direction=normTurn(a.angle-a.tip.start)
          const stop=abs(direction)>.326&&abs(turn)>.52&&a.v>1.83
          if(call([stop&&(direction>0?'sDoneLeft':'sDoneRight'),'sGetWay','sListen'],9))a.tip=null
       }
       return
    }
    if(time<a.nextAdvice||listening())return
    if((z> -22&&cos(a.angle)<-.3||z< -89&&cos(a.angle)>.31)&&d>14){
       if(!call(['sClose','sTurnBank'],13)&&time>a.nextAdvice+19&&murmur('sClose'))a.nextAdvice=time+19
       return
    }
    if(theta<.746){
       if(a.loss<2.516||a.v>1.28||abs(a.hand)>.6)return
       // +yaw is left. When pointing upstream it sends the bow toward
       // town. Leave room to tack if the player is near the other bank.
       const left=z< -71||z< -38&&rel<0
       if(call(['sTack','sSlow',left?'sBowLeft':'sBowRight','sLuff',left?'sMoreLeft':'sMoreRight','sDrift'])){
          a.tip={start:a.angle,at:time}
          a.loss=0
       }
    }else if(abs(error)>.37&&time>a.onset+8){
       call(error>0?['sIn','sTooOpen']:['sEase','sLose'],16)
    }else if(a.v>4.2)cue('sFill')
 }
 function resetBoat(){
   let [u,v,bearing]=[[-168,-21.2,-1.241],[117,-44,2.556],[-244,-59,-2.21]][a.leg]
   travelTo(u,v,bearing,-.179)
   a.angle=bearing;a.v=1;a.hand=a.loss=a.glide=a.hit=a.lean=a.spill=a.bail=0
   a.boom=1.025;a.onset=time
   a.trim=0;workAtSea.reset(a)
   a.side=a.leg===1?-1:1
   puddle.visible=false
   riverPennons.forEach((o,i)=>o.visible=a.leg===i)
 }
 function bump(){
   if(time<a.shoalAt)return
   a.shoalAt=time+5;t.attempts++
   a.v=0;a.hit++
   let [du,dv]=riverCourse[a.leg]
   const moveTo=Math.atan2(x-du,z-dv)
   a.angle=yaw=moveTo
   pitch=-.173
   if(!listening())speech('sRocks')
   fx(true)
   if(a.hit>3)resetBoat()
 }
 a.onStart=()=>{
    boat.visible=masterSailor.visible=sailBoard.visible=sailWake.visible=true
    resetBoat()
    if(!a.leg)speech('sBoard','sTrim')
    label('A / D   Steer     W   Pull in     S   Let out     E   Release the line')
 }
 a.onEnd=()=>{
    boat.visible=masterSailor.visible=puddle.visible=sailBoard.visible=sailWake.visible=false
    workAtSea.reset(a)
 }
 a.undo=resetBoat
 a.hint=()=>a.spill===1?'Look to the left of your feet and use E on the bucket. Lift it three times.':a.leg===1?
  'Sail across the headwind. When you near shore, steer across the wind toward the other bank. W pulls in, S lets out. Hold E to slow.':
  'Follow the pennant on the water. Turn with A or D. Hold W to pull in and S to let out. Hold E to let the sail go slack. C resets this leg.'
 a.tick=dt=>{
   ferryCrowd(dt)
   let k=a.leg,[u,v]=riverCourse[k],d=dist(u,v)
   let turn=Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight))
   let haul=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))
   let release=keys.KeyE||holding
   const leak=a.spill===1
   a.hand+=((leak?0:turn)-a.hand)*clamp(dt*7)
   let steer=(leak?.043:dt)*a.hand*(.992-clamp(a.v*.044))
   if(leak)steer=0
   a.angle+=steer
   const wind=windAt(k,x,z,time)
   const rel=normTurn(wind-a.angle),theta=abs(rel)
   a.wind=wind
   if(theta>.071&&theta<3.021)a.side=Math.sign(rel)
   let reach=clamp((theta-.65)/.312)
   let ideal=pullAngle(theta);a.ideal=ideal
   a.boom=clamp(a.boom-haul*dt*.936,.053,1.406)
   const error=a.boom-ideal
   let fill=reach*(.14+.86*Math.exp(-5.9*error*error))
   const slack=release||leak
   if(slack)fill=0
   a.trim+=clamp(((slack?Math.min(1.468,theta):a.boom)*a.side-a.trim),-dt*3.1,dt*3.1)
   let power=(3.423+1.614*sin(theta)+.47*sin(.349*time)+.126*cos(z*.19))*fill
   const velocity=power-a.v
   a.v+=velocity*dt*(slack?1.966:velocity>0?.673:.792)
   let drift=.372+.14*sin(z*.18+time*.273)+.081*sin(x*.064)
   let leeway=sin(rel)*fill*.17
   x+=dt*(-sin(a.angle)*a.v+(drift+leeway*cos(a.angle))*(leak?.05:1))
   z+=dt*(-cos(a.angle)*a.v-sin(a.angle)*leeway)
   a.bearing=normTurn(Math.atan2(x-u,z-v)-a.angle)
   a.lean+=(-a.lean+fill*.144*sin(rel))*dt*2.431
   if(z> -12.58||z< -101.2||x< -297||x>157){
     x=clamp(x,-293,154);z=clamp(z,-98,-16.1)
     bump()
   }
   for(let [i,[m,n]]of [...offshore,...docks.map(([m,w,b])=>[m,-b])].entries()){
     const b=hypot(m-x,n-z)
     if(b<(i<offshore.length?6.6:3.62)){
       const dx=(x-m)/Math.max(.01,b),dz=(z-n)/Math.max(.01,b)
       x=m+dx*(i<offshore.length?7.31:4.45);z=n+dz*(i<offshore.length?7.31:4.45)
       bump();break
     }
   }
   ferryHasWay(a)
   if(!slack)coach(theta,rel,error,turn,dt,d)
   if(k===0&&x> -46&&x<93)cue("sKing","sKing2")
   if(k===1&&x<71&&x>-50)cue("sSailor","sAnswer","sAnswer2")
   if(k===1&&x< -84&&x> -192)cue("sWind")
   if(k===2&&!t.pumped&&!a.spill&&x> -222&&d>15){
     a.spill=1;speech('sSplash','sHelp');a.bail=0;puddle.visible=true
     a.alarm=time
   }
   if(k===2&&d<33&&!leak)cue("sStop")
   if(!leak&&d<(k===2?7.99:11.34)){
     if(k<2){
       a.leg++;t.leg=a.leg
       a.onset=time;a.hit=0;saveWalk(true)
       converse(k===0?'sFar':'sBack',...(k===0&&!a.once.sTack?['sTack']:[]));a.once.sTack=true
       riverPennons[k].visible=false;riverPennons[a.leg].visible=true
     }else if(a.v<1.55){
       t.leg=0;endActivity(true)
       nextBeat("sail",3,["sEnd","sLast"],"Back to the sail loft")
       return
     }else cue("sToo")
   }
   boat.position.set(x,sea-.072+.037*sin(time*2.421),z)
   boat.rotation.set(.021*cos(time*1.667),a.angle,a.lean+.037*cos(time*1.55),'YXZ')
   crewAtSea(a,dt,fill,leak)
   daysail.trimRig(abs(a.trim),Math.sign(a.trim)||1,fill,rel,time)
   if(a.nextFx<time){
     rustle(fill<.3?738:281,.423,fill<.3?.087:.059,0,.27*a.side)
     a.nextFx=time+.39+.293*fill
     if(a.v>2)rustle(1493,.316,.077,0,sin(time))
   }
   let flag=riverPennons[a.leg]
   flag.position.y=sea+.123*sin(3.28*time);flag.rotation.y=wind-HALF
   let flagPoint=flag.children.at(-1).geometry.attributes.position
   for(let i=0;i<flagPoint.count;i++)flagPoint.setZ(i,.209*flagPoint.getX(i)*sin(time*4.83+flagPoint.getX(i)*3.1))
   flagPoint.needsUpdate=true
   yaw=a.angle+clamp(normTurn(yaw-a.angle+steer),-1.159,1.159)*(1-clamp(dt*(leak?.278:.935)))
   pitch=clamp(pitch,-1.284,.816)
   if(leak&&time-a.alarm<.75)pitch+=(-.669-pitch)*clamp(dt*5.2)
   if(time-a.recovery<.916)pitch+=(-.19-pitch)*clamp(dt*4.1)
   if(workAtSea.tick(a,dt,leak,haul)){
     t.pumped=true;converse("sReef");saveWalk(true)
   }
   water.material.uniforms.t.value=time
   water.position.y=sea;spindrift(boat,time,a.v,sea)
   let relTarget=a.bearing
   let bearing=abs(relTarget)<.134?'ahead':(abs(relTarget)>2.19?'behind, ':'')+(relTarget<0?'right':'left')
   $('stance').textContent=leak?'Lift bucket   ·   '+a.bail+' / 3':(k===0?'Red':k===1?'Blue':'Pier')+'  '+bearing+'   ·   '+(k===2&&d<20?'Hold E to slow':theta<.736?'Turn across the wind':error>.174?'W   Pull in':error<-.191?'S   Let out':slack?'Slack':'Full sail')
 }
 startActivity(a)
}
episode("sail","A piece of flour sack","kitty",{
 where:t=>[null,'sailmaker',[-168,-11,'Boat with the brown sail'],'kitty'][t.stage],
 note:t=>[
  'The sailmaker works to the west of the long wharf. I wonder if she saw my boat come in.',
  'Up in the loft. Turn little red and brass handles so that all three beads sit above the red lines.',
  'Walk up the wide pier. Take the tiller of the little brown-sailed boat on the left. Kitty has leave to take me out.',
  'Report to Kitty, up by the loft. At least the sail held.'
 ][t.stage],
 say(t){
  if(!t.stage)return nextBeat("sail",1,['sAsk','sOther','sNo','sPatch',
     ...(journey.witness==='seaman'?['upRigLater','upRigLater2','upRigLater3']:[]),'sAboard','sRoom'])
  if(t.stage===3)return resolve("sail","Kitty showed me which end of the rope to pull. I can try it on the coil in her hand.","knot","sPay","sFinish")
  speech(t.stage===2?'sBoat':'sTest')
 },
 tick:moorTrial,again:['sAgain']
})

