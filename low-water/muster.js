// A chance encounter, not an objective. Drums and men keep moving when the
// rear cart stops. Save the clocks as distances and stages in journey.rear.
const muster=(()=>{
 const old=seed
 seed=18944
 const d=freightSeat(false,true),gate=reworkedBoards(d)
 const carts=[...roadCarts,d],hand=helpingHand()
 const file=[]
 const stepRate=commonPace/stepTime
 const fullGate=2.17
 function man(model,h,tint,role,options={}){
    const group=groupAt(S),rig=wrists[model]?movementRig(model,h):null
    const pace=animateFigure(group,model,{h,gear:role==='drum'?null:rig,tint,cadence:PI/commonPace,...options})
    group.visible=false
    return {model,h,group,rig,role,pace,x:0,z:0}
 }
 const drum=man('watch',1.697,0xffffff,'drum',{marchCoat:'buff-coat'})
 const fife=man('rider',1.733,0xb18a67,'fife')
 drum.play=ropeDrum(drum);fife.play=woodenFife(fife)
 file.push(drum,fife)
 for(let [i,[model,h,tint,color]] of [
   ['ned',1.815,0xa8b4a6,0x746e4e],['watch',1.82,0xe0c19c,0xaa9479],
   ['farmer',1.748,0xa69384,0x8f754a],['hand',1.754,0xb99980,0x796b51]
 ].entries()){
    const g=man(model,h,tint,'detail',model==='watch'?{marchCoat:'blue-coat'}:{})
    g.pack=onCampaign(g.group,h,color,i)
    file.push(g)
 }
 const boost={value:new V()},banks=man('will',1.766,0x764631,'banks',{boost,marchCoat:'foot-stain'})
 const personShadow=banks.group.children.find(o=>o.isMesh&&o.material.transparent)
 const lamp=d.speaker
 const track=2.814
 const voice=role=>role==='banks'?banks:role==='driver'?lamp:role==='drum'?drum:null
 const tailP=new V()
 const audible=()=>!room&&!phase&&!tailWatch&&!transition&&!inYard&&!fieldMap&&!activity&&!watching
 const quiet=()=>audible()&&!listening()&&time>talkUntil
 const lane=(q,a,b=track)=>highRoad.sample(q.s+a,b)
 function setPoint(q){
    d.s=q.s;d.speed=q.speed;d.gait=q.length*4.238;d.glance=q.stage==='wait'?-.682:0
    d.brake=q.stage==='wait'?-1:0
 }
 function start(step){
   const s=highRoad.nearest(step,111)
   return journey.rear={s,origin:s,day:journey.day,t:0,length:0,first:0,
      stage:'road',speed:stepRate,after:0,wait:0,wet:0,aim:0,pull:0,raise:0,drop:0,age:0}
 }
 function words(...ids){
    ambientDue=time+14
    converse(...ids)
 }
 function heart(q){
   if(q.stage!=='road')return
   q.stage='wait';q.wait=0;q.age=0;q.stop=0
   words('marchStop','marchHold','marchFoot')
 }
 function begin(q){
    if(q.invited)return
    journey.comments.metBanks=true
    q.invited=true;q.wait=0;q.age=0
    words('marchRoom','marchBag','marchPack','marchPack2','marchBoard','marchBoard2')
 }
 function pointOut(q){
    if(!journey.comments.marchCat){
       journey.comments.marchCat=journey.comments.marchWheel=true
       words('marchPin','marchCat',journey.comments.liveSaw?'marchQuiet':null)
    }else if(q.stage==='wait'&&!q.first)words('marchRed')
    else if(q.stage==='wait'&&!q.drop)words('marchLift')
 }
 function wrongSide(q){
    if(!listening())words(q.first?'marchLift':'marchRed')
    q.wait=0
 }
 function pull(q,s){
    if(q.stage!=='wait'||q.drop||q.first===s)return
    if(q.first)return wrongSide(q)
    journey.comments.marchWheel=true
    q.first=s;q.pull=.001;q.wait=0;q.age=0;q.invited=true
    if(voiceId==='marchBoard2'||voiceId==='marchRed'||queue.includes('marchBoard2'))hush()
    cue('latch',.33,s*.28,.81,.218)
    cue('creak',.19,s*.28,.89,.451)
    words('marchOne','marchLift')
    saveWalk()
 }
 function lift(q){
    if(q.first&&q.pull>.52&&q.stage==='wait'&&!q.drop){
       q.wait=0;q.age=0;q.grasp=true
       cue('creak',.18,-.23,.727)
    }else if(!q.first)pointOut(q)
 }
 function help(q,dt){
    if(q.first)q.pull=Math.min(4,q.pull+dt)
    if(q.grasp&&!q.drop){
       const p=gate.opening()
       const close=audible()&&inView(p.x,p.z,.239)&&dist(p.x,p.z)<1.812
       if(!close||q.age>.343&&!(keys.KeyE||holding)){
          q.grasp=false
          if(close&&!q.tried){
             q.tried=true
             words('marchHigh')
          }
       }
    }
    if(!q.drop)q.raise=clamp(q.raise+dt*(q.grasp?.964:-1.82))
    if(q.raise>.991&&!q.drop&&q.pull>1.75){
       q.drop=.001
       q.grasp=false
       cue('latch',.336,-q.first*.26,.72)
       if(listening()&&['marchLift','marchHigh','marchRed'].includes(voiceId))hush()
       words('marchClear')
    }
    if(q.drop){
       const was=q.drop
       const {forward,across}=aheadOfCart(d,x,z)
       if(q.drop<.324&&-forward<1.852&&-forward>.64&&abs(across)<.803){
          q.drop=Math.min(.299,q.drop+dt)
          if(!q.warned){
             q.warned=true;words('marchStand')
          }
       }else q.drop+=dt
       if(was<=.89&&q.drop>.89){
          cue('thunk',.383,.08,.858)
          cue('iron',.183,-.216,1.135,.082)
       }
       if(q.drop>2.934&&!q.seated){
          q.seated=true
          journey.comments.marchRide=true
          if(quiet()||dist(banks.x,banks.z)<7)words('marchUp','marchSeat','marchSeat2','marchSeat3')
          saveWalk()
       }
       if(q.seated&&(!listening()&&q.drop>5.4||q.drop>16||dist(banks.x,banks.z)>13))depart(q)
    }
 }
 function depart(q){
    if(!q.seated&&dist(d.u,d.v)<11&&quiet())words('marchPast','marchLeft')
    q.stage='left';q.age=0;q.after=0
    saveWalk()
 }
 function signal(q){
    if(!audible())return
    if(q.stage==='road')heart(q)
    else if(!q.invited&&q.stage==='wait')begin(q)
    else if(q.seated&&!q.name){q.name=true;words('marchNext','marchName','marchName2')}
    else if(q.stage==='wait'&&!q.drop&&!listening())words(q.first?'marchLift':q.knee?'marchRed':'marchKnee')
    else if(q.stage==='left'&&!listening())pointOut(q)
    q.knee=true;q.wait=0
 }
 function byCart(q,dt,near){
    if(q.stage==='road'&&near<12.15&&quiet()&&!blocked(d.u,d.v,x,z,true)&&x<d.u+4.5&&d.u>13&&d.u<163&&!inSaddle()){
       heart(q)
    }
    if(q.stage==='wait'){
       q.stop=(q.stop??q.age)+dt
       if(!listening())q.wait+=dt
       if(!q.invited&&quiet()&&near<7.7&&inView(banks.x,banks.z,.282))begin(q)
       if(q.invited&&!q.first&&quiet()&&near<5.9&&q.wait>7&&!q.prompted){
          q.prompted=true;words('marchRed')
       }
       if(q.first&&!q.drop&&q.wait>=10&&near<4.5&&!q.reminded&&quiet()){
          q.reminded=true;words('marchLift')
       }
       help(q,dt)
       if(!q.drop&&(q.wait>46||near>22&&q.age>3.6||near>14.3&&q.wait>7))depart(q)
    }
    if(!audible())return
    if(near<7.4&&!blocked(d.u,d.v,x,z,true)){
       if(dist(banks.x,banks.z)<3.26)
          reachPerson(banks.x,banks.group.position.y+(q.seated?1.136:1.312),banks.z,.419,()=>signal(q))
       if(dist(lamp.x,lamp.z)<3.66)reachPerson(lamp.x,d.root.position.y+2.03,lamp.z,.447,()=>{
          if(!q.invited&&q.stage==='wait')begin(q)
          else if(q.stage==='wait'&&!q.first&&!listening())words('marchBoard3')
          else if(q.stage==='road')heart(q)
          else if(!listening())pointOut(q)
       })
       const {forward,across}=aheadOfCart(d,x,z)
       if(forward<-.717&&forward> -3.638&&abs(across)<1.893){
          const p=gate.opening()
          if(!q.drop&&dist(p.x,p.z)<2.16){
             if(inView(p.x,p.z,.502))journey.comments.marchWheel=true
             if(q.stage==='wait'&&q.invited){
                if(!q.first||q.pull>.467){
                   if(dist(p.x,p.z)<1.665){
                      reach(p.x,p.y,p.z,q.first?.19:.117,()=>lift(q))
                      if(q.first)reach(p.x,p.y-.088,p.z,.117,()=>lift(q))
                   }
                }
                for(let s of [-1,1])if(q.first!==s){
                   const r=gate.ring(s)
                   if(dist(r.x,r.z)<(q.first?2.18:1.652))reach(r.x,r.y,r.z,.144,()=>pull(q,s))
                }
             }else if(!q.first)reach(p.x,p.y,p.z,.37,()=>pointOut(q))
          }
       }
    }
 }
 function individual(g,u,v,a,walk,theta,work,dt,step=0){
    g.x=u;g.z=v
    g.group.visible=dist(u,v)<89
    if(!g.group.visible)return
    const focus=activeFace===g
    const turn=g===fife?0:focus||dist(u,v)<2.8?normTurn(Math.atan2(x-u,z-v)-a):0
    g.turn=(g.turn||0)+clamp((turn-(g.turn||0)),-dt*4,dt*4)
    g.yaw=a
    g.group.position.set(u,g.pace.floorHeight(g,dt,walk)-.009+step,v)
    g.group.rotation.set(0,a,0)
    g.pace(theta,walk,g.turn,focus,work)
 }
 function onFoot(q,dt){
    const t=q.t
    const lead=q.origin+t*stepRate+17.32
    for(let [i,g]of file.entries()){
       const s=i%2?1:-1
       const m=lead-Math.floor(i/2)*1.693-.192*(i%2)
       const p=highRoad.sample(m,2.797+s*.447)
       let f=g.dodge??0
       const close=dist(p.u,p.v)
       const ahead=(p.u-x)*sin(p.angle)+(p.v-z)*cos(p.angle)
       const needs=close<2.17&&ahead>-.65&&abs((x-p.u)*cos(p.angle)-(z-p.v)*sin(p.angle))<.55
       const shift=needs?(.58*s):0
       g.dodge=f+=clamp(shift-f,-dt*1.243,dt*1.243)
       p.u+=f*cos(p.angle);p.v-=f*sin(p.angle)
       const phase=t*PI/stepTime+sin(1.45*i+.154*t)*.21
       individual(g,p.u,p.v,p.angle+PI,1,phase,0,dt)
       if(!g.group.visible)continue
       if(g.pack){
          g.pack.rotation.x=.022*sin(phase+.12)
          g.pack.position.y=g.h*.627+.015*abs(sin(phase))
       }
       g.play?.(t,phase)
       if(close<3.62&&audible()&&g===drum){
          reachPerson(g.x,g.group.position.y+1.324,g.z,.591,()=>{
             const jail=!journey.jail&&g.x<166&&g.x>-20&&g.z>95
             words(jail?'marchWhere':'marchTalk')
          })
          if(needs&&close<1.62&&!q.spoken&&quiet()){
             q.spoken=true;words('marchPass')
          }
       }
    }
    fieldDrill.sound({t,x:drum.x,z:drum.z},dt)
 }

 function stepUp(q,dt){
    const swing=smooth((q.drop-1.087)/.923),sit=smooth((q.drop-1.912)/.924)
    const turned=smooth((q.drop-1.179)/.873),jump=Math.sin(PI*smooth((q.drop-1.713)/1.08))
    const load=smooth((q.pull-.179)/.92)*(1-smooth((q.drop-.013)/.28))*(1-smooth(q.after))
    const drift=smooth(((q.stop??q.age)-.117)/1.584)
    const left=q.stage==='left'&&!q.seated
    const walk=q.stage==='road'?1:q.stage==='left'?left?1:0:1-drift
    const footstep=(q.length*.938+Math.min(q.stop||0,1.58)*walk*.24-Math.min(26,.33*q.after)*.91)*5.877
    const heel=sin(footstep)
    const u=(.22+.043*heel*walk)*(1-load)+(-q.first*.754)*load
    const offset=q.seated?.077:lerpBank(u,.077,swing)
    const distance=q.stage==='road'?3.446+.151*heel:
       left?2.06+Math.min(26,.33*q.after):
       q.seated?1.294:3.45-1.42*drift-.542*load-.44*swing-.296*sit
    const pt=cartLocal(d,offset,0,distance)
    const turn=PI+.33*q.first*load+3.079*turned
    const high=cartLocal(d,0,.845,1.227).y-height(pt.x,pt.z)
    const elevate=(high-.167*banks.h)*sit+.126*jump
    const limp=1-.324*clamp(heel)
    boost.value.set(sit,jump,0)
    individual(banks,pt.x,pt.z,d.yaw+turn,walk*limp,footstep,
       .127+.377*(1-sit)+.23*jump+.29*load,dt,elevate)
    banks.group.rotation.z=walk*(-.065*heel+.021)+jump*.034
    if(personShadow)personShadow.visible=sit<.66
    if(!banks.group.visible)return
    for(let i=0;i<2;i++){
       const side=i?-1:1
       let mount=side===q.first?load:0
       if(mount){
          const pin=gate.ring(-q.first)
          const target=banks.group.worldToLocal(pin)
          banks.rig.grip(i,target,mount,.61,-.65,.26)
       }else{
          const settle=clamp(jump+sit)
          const target=tailP.set(side*(.267-.145*sit),.849-.092*sit,-.012+.361*sit)
          banks.rig.grip(i,target,settle,.187+.759*sit,-.893+.673*sit,.19)
       }
    }
 }
 function lerpBank(a,b,k){return a+(b-a)*k}
 function pass(dt){
    hand.hand.visible=d.root.visible=banks.group.visible=false
    for(let g of file)g.group.visible=false
    if(phase||room||transition||!started||journey.day===2||inPrologue)return
    let q=journey.rear
    if(q&&q.day!==journey.day&&!journey.comments.metBanks&&!journey.comments.marchWheel&&!q.seated)q=null
    if(!q){
       if(!dt||z<70||z>136||x< -12||x>174||journey.session<12)return
       if(z<88&&x<25)return
       q=start(clamp(x+76,86,161))
    }
    if(q.day!==journey.day||q.gone)return
    q.t+=dt;q.age+=dt
    if(q.stage==='left')q.after+=dt
    const p=lane(q,0),near=dist(p.u,p.v)
    // Only leave the world out of sight. If Boston tags along the company
    // stays tangible until he turns back.
    if(q.t>63&&near>125&&dist(drum.x,drum.z)>104&&dist(banks.x,banks.z)>95){q.gone=true;return}
    onFoot(q,dt)
    let goal=q.stage==='wait'?0:q.stage==='road'?stepRate:.978
    if(near<7.2&&Number.isFinite(d.yaw)){
       const {forward,across}=aheadOfCart(d,x,z)
       if(forward>1.2&&forward<5.782&&abs(across)<1.127){
          goal=Math.min(goal,clamp((forward-4.263)*.575))
          if(quiet()&&!q.excuse&&goal<.1){words('marchWay');q.excuse=true}
       }
    }
    const old=q.speed
    q.speed+=clamp(goal-q.speed,-dt*1.93,dt*.98)
    let delta=dt*(old+q.speed)*.5
    if(delta&&befriended&&ridingHorse.visible&&hypot(mount.u-p.u,mount.v-p.v)<9){
       const p0=lane(q,delta),p1=lane(q,delta+drayLength)
       const gap=cartToMare({...p0,yaw:Math.atan2(p0.u-p1.u,p0.v-p1.v)})
       if(gap<.577&&gap<cartToMare(d)){q.speed=0;delta=0}
    }
    q.s+=delta;q.length+=delta
    if(near>105&&dist(banks.x,banks.z)>103)return
    d.root.visible=true
    setPoint(q)
    poseOnTrack(d,lane(q,0),lane(q,drayLength),delta)
    gate.pose(q)
    stepUp(q,dt)
    byCart(q,dt,near)
    if(q.pull&&near<5.6)hand.show(q,gate)
    if(delta>0&&near<32){
       const f=(1-smooth(near/32))*(listening()?.53:1)
       const pan=soundPlace(d.u,d.v)
       if(time>(d.nextHoof||0)){
          clop(pan,.093*f)
          d.nextHoof=time+.891
       }
       if(time>(d.nextAxle||0)){
          cue('creak',.117*f,pan,.631+.1*sin(q.s))
          d.nextAxle=time+2.33
       }
    }
 }
 function inRoad(u,v){
    if(!d.root.visible||dist(d.u,d.v)>6.071)return false
    const next=gapToCart(d,u,v)
    if(next<.26&&next<gapToCart(d,x,z))return true
    const q=journey.rear
    if(q?.drop>.3){
       const into=(u,v)=>{
          const p=aheadOfCart(d,u,v)
          return hypot(Math.max(0,abs(p.across)-.626),Math.max(0,-1.638-p.forward,p.forward+1.179))
       }
       if(into(u,v)<.263&&into(u,v)<into(x,z))return true
    }
    return hypot(u-banks.x,v-banks.z)<.415&&hypot(u-banks.x,v-banks.z)<dist(banks.x,banks.z)
 }
 seed=old
 return {carts,gate,file,drum,banks,hand,d,voice,pass,start,inRoad,busyHand:()=>hand.hand.visible}
})()
