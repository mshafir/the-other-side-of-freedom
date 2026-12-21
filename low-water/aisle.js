for(let q of dutch.posts)windowArch(q)
reformedRoof()
centreAisle()
churchPews()
highPulpit()
templeGates()
for(let f of [nave,parishWork,parishNear])pressPanels(f)

// Two Sundays. All numbers below are local to the building. A bench is
// rigid, but the men at its ends can step separately. The extra distance
// each must leave for his own feet depends on the height of the obstacle.
const pewYaw=2.951,benchOrigin=[.741,-13.217,pewYaw]
const easySeat=[4.686,-5.476],frontSeat=[-.124,4.235]
const benchRoot=groupAt(S),benchSeat=groupAt(benchRoot)
const underBench=softSpot(S,0,0,1.279,4.026,.001,.778)
underBench.rotation.order='YXZ'
let benchRest=-7,benchChange=0,doorSpring=-9
const seatHand=new V()
let benchLift=0,benchHeld=0,benchFacing=0
const beforeServices=seed
const caleb=actorAt('caleb','caleb','caleb',dutch.u+.401,dutch.v-11.43,PI,1.817,'special',{gear:movementRig('caleb',1.817,true)})
const mercy=actorAt('mercy','mercy','mercy',dutch.u-1.857,dutch.v-10.373,2.321,1.647,'special')
seed=beforeServices
const benchGrip=groupAt(benchRoot)
benchGrip.visible=false
function stoolBench(){
 const {deep,oak,old,pedestal,pine,dark,brass,iron,linen}=parish
 const under=benchSeat
 bit(under,cube,old,0,.449,0,.433,.043,2.947)
 bit(under,cube,oak,0,.481,0,.459,.032,2.992)
 for(let k of [-1,1]){
   const foot=groupAt(under,0,0,k*1.146)
   for(let s of [-1,1]){
     const leg=bit(foot,cube,pedestal,s*.154,.239,0,.069,.461,.09)
     leg.rotation.z=.142*s
     leg.rotation.x=-k*.066
     bit(foot,cube,dark,s*.185,.021,k*.013,.075,.041,.095).rotation.z=.089*s
     bit(foot,cube,old,s*.219,.464,0,.041,.056,.103)
     copperPin(foot,brass,s*.151,.499,.017,.011).rotation.x=HALF
     bit(under,cube,dark,s*.161,.389,0,.049,.079,2.389)
     bit(foot,cube,oak,0,.141,0,.275,.065,.052)
     bit(under,coinShape,pedestal,s*.149,.394,1.458*k,.023,.161,.023)
     bit(under,coinShape,dark,s*.149,.317,1.458*k,.029,.021,.029)
   }
   for(let y of [.278,.35,.42])copperPin(foot,iron,0,y,k*.049,.012)
   bit(foot,cube,pedestal,0,.365,0,.311,.182,.089)
   parishBeam(foot,pedestal,[0,.162,0],[0,.395,-k*.347],.05,.08)
   bit(foot,cube,old,0,.371,.184*k,.353,.082,.087)
   bit(foot,cube,pedestal,0,.377,.31*k,.34,.109,.055)
 }
 bit(under,cube,dark,0,.15,0,.047,.081,2.364)
 // A rag at one end identifies the direction after walking away and returning.
 function knot(){
   const indigo=surface('rough_linen',0x346287)
   indigo.side=linen.side=T.DoubleSide
   const edge=(u,v,r)=>[u*.478-.239,.512+r+.008*sin(u*17+v*.74)+.004*sin(u*9.1+v*1.8),1.372-v*.187+.014*cos(u*7.66)]
   skin(under,(u,v)=>edge(u,v,0),24,7,linen)
   for(let k of [.121,.198,.855])skin(under,(u,v)=>edge(u,k+v*.033,.001),24,1,indigo)
   for(let k of [-1,1]){
     const tail=(u,v,r)=>{
        const d=k<0?.145:.337
        return [k*(.239+.018*sin(u*12+v*1.1)+r+.043*v),.504-d*v+.015*sin(9.1*u+v)*v,1.383-.178*u+.011*sin(v*12)]
     }
     skin(under,(u,v)=>tail(u,v,0),10,17,linen)
     for(let x of [.121,.198,.855])skin(under,(u,v)=>tail(x+u*.033,v,.0016),1,12,indigo)
   }
   joinByMaterial(under,indigo)
 }
 knot()
 pressPanels(under)
 for(let s of [-1,1]){
   const h=groupAt(benchGrip,s*.15,.376,1.462)
   makeFist(h)
   h.scale.set(s*1.193,1.193,1.193)
   h.rotation.set(.191,s*.077,s*-.178)
 }
 benchGrip.traverse(o=>o.castShadow=false)
 const sky=surface('rough_linen',0x4384b8)
 sky.side=T.DoubleSide
 // The cloth hangs behind the intended seat, so it remains visible
 // even when the men are standing on the two worn patches of floor.
 const marker=groupAt(parishNear,frontSeat[0],0,5.816)
 const spread=(u,v,r=0)=>[(u-.5)*1.446,.027+.167*smooth(v*2.5)+.009*sin(u*22.311+v*11)+.062*smooth(v*1.76-.551)+r,.947*v-.273-.014*cos(u*21+2*v)]
 skin(marker,(u,v)=>spread(u,v),26,10,sky)
 for(let k of [.046,.075,.896,.937])skin(marker,(u,v)=>spread(k+.008*u,v,.003),2,10,linen)
 const scuff=surface('weathered_planks',0xd0b687)
 for(let [i,[a,b]]of [easySeat,frontSeat].entries()){
    for(let s of [-1,1]){
      const ledge=bit(parishNear,cube,scuff,a+s*1.106,.002,b,.716,.003,.571)
      ledge.rotation.y=HALF
    }
 }
 joinByMaterial(parishNear,scuff)
}
stoolBench()


function inMeeting(a,b){
 return abs(a-dutch.u)<8.31&&abs(b-dutch.v)<8.29
}
function churchDoor(t){
 const progress=t.bolt?time-doorSpring:-1
 const swing=smooth((progress-.208)*1.06)
 const raised=.144*smooth(progress*4.37)
 if(dutch.gate.rotation.y!==-3.127*swing)R.shadowMap.needsUpdate=true
 for(let k of dutch.bolts)k.position.y=raised
 dutch.gate.rotation.y=-3.127*swing
 dutch.lock.open=swing>.694
}
function undoBolt(t){
 if(t.bolt)return
 if(!crouch){
   speech(recentlySaid('aisleLatch',90)?'aisleKnee':'aisleLatch')
   labelOnce('boltHand','C   Crouch to reach the bottom bolt')
   return
 }
 doorSpring=time;t.bolt=true
 cue('latch',.329,.28,.778);cue('creak',.276,-.18,.752,.316)
 cue('thunk',.346,-.51,.874,1.057)
 if(t.stage)converse('aisleWind')
 saveWalk(true)
}
// Use the same rectangles as walking, with a pad for the corners of the
// seat. A low step is passable with the seat up and both men high-stepping.
function benchBlow(u,v,q,high){
 const X=dutch.u+u,Z=dutch.v+v,s=sin(q),c=cos(q)
 for(let i=-13;i<=13;i++){
   const d=i*.14,a=X+d*s,b=Z+d*c
   if(!dutch.lock.open&&abs(b-dutch.v+8.246)<.577&&abs(a-dutch.u)<1.016)return ['bolt',d]
   if(a<dutch.u-6.559||a>dutch.u+9.823||b<dutch.v-17.631)return ['road',d]
   const pad=abs(i)>=12?.232:.216
   for(let r of nearLot(lots,a,b)){
     if(r.open||abs(a-r.x)>=r.w+pad||abs(b-r.z)>=r.d+pad)continue
     if(high&&r.kind==='stool')continue
     // Feet can reach onto the first low step. The bench itself must clear it.
     if(r.kind==='pulpit'&&abs(d)>1.47&&b<dutch.v+5.994)continue
     return [r.kind||'wall',d]
   }
   for(let [m,n,r] of nearLot(trunks,a,b))if((a-m)**2+(b-n)**2<r*r)return ['wall',d]
 }
 return null
}
function endOfBench(p,k,d=1.823){
 return [dutch.u+p[0]+k*d*sin(p[2]),dutch.v+p[1]+k*d*cos(p[2])]
}
function clearSeat(p){
 const [u,v,q]=p
 for(let [id,[a,b]]of [['front',frontSeat],['side',easySeat]]){
   if(abs(u-a)<(id==='front'?1.038:1.768)&&abs(v-b)<(id==='front'?1.021:1.254)&&abs(cos(q))<.467)return id
 }
 return ''
}
function benchGap(u,v){
 if(abs(u-dutch.u)>11.52||abs(v-dutch.v)>18.28)return 100
 const [a,b,q]=tale('aisle').place||benchOrigin
 u-=a+dutch.u;v-=b+dutch.v
 return hypot(u*cos(q)-v*sin(q),Math.max(0,abs(u*sin(q)+v*cos(q))-1.431))
}
function inWayOfBench(u,v){
 const gap=benchGap(u,v)
 return gap<.424&&gap<benchGap(x,z)
}
// The town route uses yard-sized steps. Inside, the stools and the two
// pillars form bends that need a finer search. Try both real doorways.
function plottedWalk(a,b,u,v,max=46000){
 const fine=(m,n)=>abs(m/4-dutch.u)<12.26&&abs(n/4-dutch.v)<12.801&&free(m/4,n/4)&&benchGap(m/4,n/4)>.449
 const local=(a,b,u,v)=>footPath(4*a,4*b,4*u,4*v,30468,fine,1,true).map(([m,n])=>[m/4,n/4])
 const inside=inMeeting(a,b),dest=inMeeting(u,v)
 if(inside&&dest)return local(a,b,u,v)
 if(dest)return plottedWalk(u,v,a,b,max).reverse()
 if(inside){
    const doors=[[193,42],[203,47]].sort(([m,n],[i,j])=>hypot(m-u,n-v)-hypot(i-u,j-v))
    for(let [m,n]of doors){
       const branch=local(a,b,m,n)
       if(!branch.length)continue
       const road=plottedWalk(m,n,u,v,max)
       if(road.length)return branch.concat(road.slice(1))
    }
    return []
 }
 const start=b<1||v<1?-20:1
 return footPath(a,b,u,v,max,(m,n)=>free(m,n)&&(n>=0||deck(m,n))&&benchGap(m,n)>.438&&
    (abs(m-slipX)>3||n>12||!horseInWay(m,n))&&
    (!befriended||!ridingHorse.visible||inSaddle()||mareGap(m,n)>.827),start)
}
const mercyWalk=[[-1.857,-10.373],[-.493,-9.328],[-.443,-7.266],[-.76,-5.446],[-.819,-2.144],[-.835,.762],[-.814,2.855],[-2.74,4.602]]
function keepCompany(t,dt){
 let i=t.mercy||0
 const here=mercyWalk[i]
 const g=mercy
 if(!g.placed||g.slot>i){
   g.placed=true;g.slot=i
   g.x=dutch.u+here[0];g.z=dutch.v+here[1]
 }
 let walking=false
 if(t.fetched&&i<mercyWalk.length-1){
   const [a,b]=mercyWalk[i+1],u=a+dutch.u-g.x,v=b+dutch.v-g.z,d=hypot(u,v)
   const step=Math.min(dt*1.827,d)
   if(d>.003){
     g.x+=u*step/d;g.z+=v*step/d;g.step+=step*g.pace.metres(step/Math.max(.001,dt))
     g.yaw+=clamp(normTurn(Math.atan2(u,v)-g.yaw),-dt*4.462,dt*4.462)
     walking=true
   }
   if(d<.054){t.mercy=i+1;g.slot=i+1}
 }
 g.angle=i>4?2.27:2.021
 faceVisitor(g,dt,dist(g.x,g.z),walking)
 if(walking&&abs(g.z-dutch.v+2.929)<.48)g.group.position.y+=.208*smooth(1-abs(g.z-dutch.v+2.929)*2.09)
}
function placeBench(t,p,dt,a){
 const [u,v,q]=p
 const [X,Z]=endOfBench(p,1)
 const [A,B]=endOfBench(p,-1)
 const g=caleb
 const low=underfoot(A,B),near=underfoot(X,Z),y=(low+near)*.5
 const bob=a&&!prefs.still?.013*sin(g.step*2)*a.walk:0
 const since=time-benchRest
 const lifted=a?smooth((a.t-.464)/.613):benchLift*(1-smooth(since/.507))
 const held=a?smooth((a.t-.056)/.402):benchHeld*(1-smooth((since-.443)/.367))
 const bow=a?smooth(a.t/.362):benchHeld*(1-smooth((since-.598)/.498))
 const heightY=lifted*(.411+.327*(a?a.raise:benchChange))+bob
 const flipped=!!t.flipped
 benchRoot.position.set(dutch.u+u,y+heightY,dutch.v+v)
 benchRoot.rotation.order='YXZ'
 benchRoot.rotation.set((low-near)/3.646,q,0)
 benchSeat.rotation.y=flipped?PI:0
 underBench.position.set(dutch.u+u,y+.016,dutch.v+v)
 underBench.rotation.set(-HALF+(low-near)/3.646,q,0)
 underBench.material.opacity=(1-lifted*.647)*.631
 benchGrip.visible=!!a
 // At each end is a wooden grip just below the seat. Keep both
 // hands with it while the knees straighten, and until it is down.
 // The last half-step away from the bench comes after the release.
 const part=t.complete&&!a?smooth((since-.811)/.708):0
 const aimX=t.front?-sin(q)*2.089:easySeat[0]-sin(q)*2.304
 const aimZ=t.front?4.331:-5.458
 const offX=A+part*(dutch.u+aimX-A),offZ=B+part*(dutch.v+aimZ-B)
 const shuffle=part>0&&part<1?hypot(offX-g.x,offZ-g.z):0
 g.x=offX;g.z=offZ;g.angle=t.complete?-1.855:q
 const work=g.gear
 const down=clamp(.791-.979*heightY,.04,.808)*bow
 work.fold.value=down
 const graspY=.38+heightY+(y-low)*.2
 for(let j=0;j<2;j++){
    seatHand.set(j?-.149:.149,graspY,.365)
    work.grip(j,seatHand,held,.603,-.376,.132)
 }
 if(!a&&held<.001){
    if(shuffle)g.step-=shuffle*4.98
    faceVisitor(g,dt,dist(g.x,g.z),shuffle>.002)
 }else {
    // Take the load only after turning toward it.
    g.yaw=a?benchFacing+normTurn(q-benchFacing)*smooth(a.t/.362):q
    g.group.rotation.y=g.yaw
    g.pace(g.step,a?.walk||0,normTurn(q-g.yaw),activeFace===g,.019,null,voiceShape,.282-down*.963)
    g.group.position.set(A,low-.006,B)
 }
 if(a){
    benchLift=lifted;benchHeld=held
    x=X;z=Z
    eye=near+1.581-.422*(1-lifted)
    C.position.set(x,eye+bob,z);C.rotation.set(pitch,yaw,bob*.21)
 }
 keepCompany(t,dt)
}
function chooseBenchSpot(t,a){
 const choice=clearSeat(a.p)
 if(!choice)return
 const far=choice==='front'
 const seat=far?frontSeat:easySeat
 const to=[...seat,sin(a.p[2])<0?-HALF:HALF]
 if(!a.aligning){
    const travel=hypot(seat[0]-a.p[0],seat[1]-a.p[1])+1.823*abs(normTurn(to[2]-a.p[2]))
    a.aligning={from:a.p.slice(),to,at:time,duration:clamp(travel/1.014,.321,2.941)}
    action=null;return
 }
 t.front=far;t.completeDay=journey.day
 a.p=to
 a.last=a.p.slice()
 t.place=a.p.slice();t.fetched=true
 ;[x,z]=endOfBench(a.p,1)
 yaw=a.p[2]
 endActivity(true)
 resolve('aisle',far?
   'Mercy’s mother can watch the minister’s mouth. Her new seat is right up front.':
   'Mercy will sit with her mother by the side door and tell her when to stand.',
   null,...(far?['aisleFarDone','aisleMother','aisleJoke']:['aisleNearDone','aisleSoon','aisleNear']))
 converse('aisleFather','aisleCount','aisleRead')
}
function benchHint(t){
 if(!t.bolt)return 'Space   Rest the bench. Crouch beside the narrow door and slide its bottom bolt.'
 if(!t.asked)return 'Walk Caleb backwards through the doorway. Turn with the mouse or J and L.'
 if(t.lastStool)return 'C   Lift high to step over the stool. C again to lower your end.'
 return 'Walk straight on either side of the pillars. Turn past the last pew. E   Set down across either pair of worn boards.'
}
function scrapeBench(t,a,block){
 if(!block)return
 const [why,d]=block
 if(time<a.nextTick&&why===a.obstacle)return
 a.nextTick=time+1.408
 a.obstacle=why
 cue('thunk',.181,.117,.656)
 t.lastStool=why==='stool'
 if(t.lastStool)labelOnce('benchStool','C   Lift the bench to clear the stool')
 if(why==='bolt'){
    labelOnce('benchBolt','Space   Rest the bench. Look for the bolt.')
    if(!a.door){a.door=true;speech('aisleOpen')}
    return
 }
 if(why==='road'){
    if(!listening())converse('aisleLeft')
    return
 }
 if(listening()&&(!t.lastStool||queue.length>0))return
 const line=why==='stool'?'aisleLift':why==='pillar'?'aisleBump':d>.811?'aisleStuck':
      why==='pew'?d<-.851?'aisleSeat':'aislePew':why==='frame'?'aisleCatch':why==='pulpit'?'aisleHeel':'aisleMutter'
 if(time>(a.recent[line]||0)){
    a.recent[line]=time+8.13
    converse(line==='aisleLift'&&recentlySaid(line,60)&&!recentlySaid('aisleUp',18)?'aisleUp':line)
 }
}
function guideBench(t,a){
 const [u,v,q]=a.p
 if(!t.asked&&v> -8.85){
   t.asked=true;t.stage=2;t.fetched=true
   converse('aisleBack','aisleAsk','aislePaid','aisleCost','aisleHigh','aisleMa','aisleMend','aisleTry')
 }
 if(v> -4.74&&v< -2.96&&!a.minding&&!listening()){
   a.minding=true;converse('aisleNarrow')
 }
 if(v> -3.39&&v<.64&&!a.stepLine&&!listening()){
   a.stepLine=true;converse('aisleSlide')
 }
 if(v>1.746&&!a.inFront&&!listening()){
   a.inFront=true;converse('aisleFront')
 }
 if(v>3.822&&abs(cos(q))>.831&&!a.wantTurn&&!listening()){
   a.wantTurn=true;converse(u<0?'aisleLeft':'aisleRight')
 }
 const ready=clearSeat(a.p)
 if(ready){
   if(a.atGoal!==ready){
      a.atGoal=ready
      if(!listening())converse('aisleDown')
   }
   labelOnce('setHerDown','E   Set the bench down')
 }else if(v>2.921||u>3.11&&v> -7.141&&v< -4.021){
   if(abs(cos(q))>.446)labelOnce('turnAcross','Turn across the two worn boards')
 }
 if(a.raise>.667&&t.lastStool&&!benchBlow(...a.p,false)){
   t.lastStool=false
   if(!listening())converse('aisleDownNow')
 }
}


function heaveBench(t,reverse=false){
 if(activity||t.complete)return
 let p=(t.place||benchOrigin).slice()
 if(reverse){p[2]+=PI;t.flipped=!t.flipped}
 if(!t.stage){t.stage=1;t.met=true;remember('aisle')}
 t.attempts++;t.fetched=true
 t.place=p.slice()
 const act={
   kind:'bench',view:true,p,walk:0,last:p.slice(),bump:0,recent:{},raise:0,
   nextTick:0,lastStep:0,onStart(){
     benchFacing=caleb.yaw
     yaw=p[2];pitch=-.341
     if(reverse)speech('aisleTrade')
     else if(t.attempts===1)converse('aisleHold')
     else if(!listening())converse('aisleBusy')
     cue('creak',.222,-.133,.718)
     labelOnce('benchHelp','Mouse or J L   Turn     ·     Space   Rest')
   },
   hint:()=>benchHint(t),
   undo(){
      if(this.up&&benchBlow(...this.p,false)){
        label('One more step before you lower it.');return
      }
      this.up=!this.up
      cue('creak',.227,.178,this.up?1.233:.851)
   },
   key(code){
      if(code==='KeyR'){
         t.place=benchOrigin.slice()
         t.flipped=false
         this.last=this.p=t.place.slice()
         yaw=this.p[2];pitch=-.377
         speech('aisleReset')
      }
   },
   tick(dt){
     if(this.aligning){
        const {from,to,at,duration}=this.aligning
        const part=smooth((time-at)/duration)
        const [u,v]=endOfBench(this.p,-1)
        this.p=[from[0]+part*(to[0]-from[0]),from[1]+part*(to[1]-from[1]),from[2]+part*normTurn(to[2]-from[2])]
        const [i,j]=endOfBench(this.p,-1),step=hypot(i-u,j-v)
        caleb.step+=caleb.pace.direct(i-u,j-v,this.p[2],dt)
        this.walk=clamp(step/Math.max(.001,dt))
        yaw+=normTurn(this.p[2]-yaw)*Math.min(1,dt*8.63)
        placeBench(t,this.p,dt,this)
        if(part===1)chooseBenchSpot(t,this)
        return
     }
     const [u,v,q]=this.p
     this.raise+=clamp((this.up?1:0)-this.raise,-dt*2.37,dt*2.69)
     yaw+=dt*1.209*(+!!keys.ArrowLeft-!!keys.ArrowRight)
     const F=+!!(keys.KeyW||keys.ArrowUp)-!!(keys.KeyS||keys.ArrowDown)
     const D=+!!keys.KeyD-!!keys.KeyA
     const r=normTurn(yaw-q)
     const speed=dt*(keys.ShiftLeft?.449:1)*(1-.399*this.raise)*smooth((this.t-.625)*2.46)
     const move=speed*1.087/Math.max(1,hypot(F,D))
     const turn=clamp(r,-1.218*speed,1.218*speed)
     const du=(D*cos(q)-F*sin(q))*move,dv=-(F*cos(q)+D*sin(q))*move
     let desired=[u+du,v+dv,q+turn]
     const high=this.raise>.683
     let block=benchBlow(...desired,high)
     if(block){
        // Test forward and lateral movements separately so pushing on
        // a frame doesn't trap a player trying to slide out of a corner.
        let used=false
        for(let nx of [[u+du,v+dv,q],[u,v,q+turn],[u,v+dv,q],[u+du,v,q]]){
          if(hypot(nx[0]-u,nx[1]-v,nx[2]-q)<.0002||benchBlow(...nx,high))continue
          used=abs(nx[0]-u)+abs(nx[1]-v)>move*.45||(!F&&!D)
          desired=nx
          break
        }
        if(!used&&(F||D||abs(r)>.025))scrapeBench(t,this,block)
        if(benchBlow(...desired,high))desired=this.p.slice()
     }
     const old=endOfBench(this.p,-1)
     this.p=desired
     yaw=this.p[2]+clamp(normTurn(yaw-this.p[2]),-.416,.416)
     if(abs(this.p[2]-q)<.0001&&abs(r)>.032)yaw=this.p[2]+clamp(r,-.074,.074)
     pitch=clamp(pitch,-1.31,.867)
     const [A,B]=endOfBench(this.p,-1)
     const length=hypot(A-old[0],B-old[1])
     caleb.step+=caleb.pace.direct(A-old[0],B-old[1],this.p[2],dt)
     this.walk+=clamp(dt*11.692)*(clamp(length*.885/Math.max(.001,dt))-this.walk)
     if(length>.00021&&time>this.lastStep){
       this.lastStep=time+(this.up?.581:.448)
       soundStep(inMeeting(A,B)?'floor':'road',-.097,.789)
       cue('creak',.046,.189,1.08+.086*sin(time*2.171),.093)
       soundStep(inMeeting(x,z)?'floor':'road',.176,.687)
     }
     if(!benchBlow(...this.p,false)){
       this.last=this.p.slice();t.place=this.p.slice()
     }
     guideBench(t,this)
     placeBench(t,this.p,dt,this)
     const ready=clearSeat(this.p)
     action=()=>ready?chooseBenchSpot(t,this):endActivity()
     if(ready){
        const point=new V(dutch.u+this.p[0],benchRoot.position.y+.543,dutch.v+this.p[1])
        C.updateMatrixWorld(true);point.project(C)
        const key=$('contact')
        if(point.z<1&&abs(point.y)<.96){
          key.style.left=(1+point.x)*50+'%';key.style.top=(1-point.y)*50+'%'
          key.hidden=false;key.classList.remove('human')
        }
     }
   },
   onEnd(done){
     benchRest=time;benchChange=this.raise
     t.place=this.last.slice()
     benchGrip.visible=false
     ;[x,z]=endOfBench(this.last,1)
     if(!done&&!listening())converse('aisleRest')
     if(!done&&this.door&&!t.bolt&&!recentlySaid('aisleLatch',32))converse('aisleLatch')
     cue('thunk',.29,-.388,.608,.133)
     cue('thunk',.174,.139,.861,.212)
     placeBench(t,this.last,.01,null)
   }
 }
 startActivity(act)
}
function askSeat(t,key){
 if(!t.met){
    t.met=true;t.stage=1
    remember('aisle')
    const words=key==='mercy'?['aisleOther']:[]
    if(!spoken.has('aisleCall'))words.push('aisleCall')
    else if(voiceId!=='aisleCall')words.push('aisleCall')
    spoken.add('aisleCall')
    converse(...words,'aisleWho','aisleFar','aisleSad','aisleWord','aisleEnd')
    saveWalk(true)
    return
 }
 if(key==='mercy'){
    if(t.asked&&!t.complete&&!t.expanded){
       t.expanded=true
       return speech('aisleMa','aisleFront','aisleDoor')
    }
    if(!t.history){
       t.history=true
       return speech('aisleChange','aisleTwo','aisleWhen','aisleWall','aisleTalk')
    }
    if(t.complete&&journey.day>t.completeDay&&!t.later){
       t.later=true
       return speech(t.front?'aisleNews':'aisleFeet2')
    }
    if(!t.looked){t.looked=true;return speech('aisleWife','aisleWife2','aisleWife3')}
    speech(t.complete?t.front?'aisleNews':'aisleFeet2':t.asked?'aisleFront':!t.bolt?'aisleLatch':'aisleOther')
 }else{
    if(!t.complete&&!t.bolt&&t.attempts)return speech('aisleOpen')
    if(t.complete&&!t.bell){
       t.bell=true
       return speech('aisleMusic','aisleLook','aisleMelt')
    }
    if(t.complete&&!t.paid){t.paid=true;return speech('aisleOwed')}
    if(t.complete)return speech('aisleReturn')
    speech(t.attempts?(!t.flipped?'aisleAgain':'aisleTrade'):'aisleEnd')
 }
}
episode('aisle','Two Sundays','caleb',{
 others:['mercy'],accept:()=>true,
 where(t){
   if(t.attempts&&!t.bolt)return [dutch.u+.213,dutch.v-9.401,'The bolt at the foot of the door']
   const [X,Z]=endOfBench(t.place||benchOrigin,1)
   return [X,Z,'A seat at the Dutch church']
 },
 note(t){
   if(!t.stage)return 'Caleb could use a second pair of hands outside the Dutch church on Queen Street. Look for green doors, round-topped windows and a bench.'
   if(t.attempts&&!t.bolt)return 'Crouch at the narrow green door. Slide the bolt near the ground. Then go back to the bench.'
   if(t.attempts)return 'Take either end. The worn spots by the side door will do. To reach the blue cloth, carry it straight past the last pew. Turn the bench across the aisle.'
   return 'Take the end wrapped in cloth. Caleb will walk backwards. An open door may still be too narrow.'
 },
 say:askSeat,return:askSeat,
 tick(t,dt,moving){
   const here=dist(dutch.u,dutch.v)
   benchRoot.visible=underBench.visible=here<69
   if(here>73){if(t.complete)atBenchLater(t);return}
   const p=t.place||benchOrigin
   churchDoor(t)
   placeBench(t,p,dt,null)
   churchReturn(t,dt,moving)
   if(here>24||inSaddle()||rowTask)return
   for(let g of [caleb,mercy]){
     const d=dist(g.x,g.z)
     if(d<3.17&&!blocked(x,z,g.x,g.z)){
        reachPerson(g.x,g.group.position.y+g.h*.756,g.z,.548,()=>optionalTalk(g))
        if(moving&&g===caleb&&!t.met&&!listening())say('aisleCall')
     }
   }
   if(!t.bolt&&dist(dutch.u+.247,dutch.v-8.629)<2.471){
      reach(dutch.u+.247,dutch.y+.292,dutch.v-8.697,.339,()=>undoBolt(t))
   }
   if(!t.complete){
     for(let k of [1,-1]){
       const [a,b]=endOfBench(p,k,1.327)
       if(dist(a,b)<2.302&&!blocked(a,b,x,z)){
         reach(a,underfoot(a,b)+.476,b,.469,()=>{
           if(!t.met)return askSeat(t,'caleb')
           if(k<0&&!t.attempts)return speech('aisleEnd')
           if(!t.attempts&&!t.bolt&&time-benchRest<.691)return
           heaveBench(t,k<0)
         })
       }
     }
   }
   if(dist(dutch.u,dutch.v+5.711)<3.111){
     reach(dutch.u,dutch.y+2.371,dutch.v+5.961,.994,()=>{
        if(t.occupied&&t.hello===1)callToBench(t)
        else speech('aislePulpit','aisleVoice','aisleHark','aisleHark2')
     })
   }
   if(dist(dutch.u,dutch.v-1.537)<2.217){
     reach(dutch.u,dutch.y+1.447,dutch.v-1.761,.395,()=>{
        if(!t.tied){
          t.tied=true;cue('creak',.088,.172,.812)
          speech('aisleRope','aisleTuck')
        }else {t.bell=true;speech('aisleMusic','aisleLook','aisleMelt')}
     })
   }
 }
})

