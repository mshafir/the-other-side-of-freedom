
// The passenger is allowed as far as the road. The guard knows one detail
// Boston hopes he doesn't. Neither promises a way to New York.
function passageStory(g){
 const t=journey.comments,c=passage
 const line=(...words)=>{t[words[0]]=true;sayHere(g,...words)}
 const first=rows=>{
    const best=rows.find(row=>row?.length&&!t[row[0]])
    if(best){line(...best);return true}
 }
 if(g===c.watch){
    first([
      ['slipCross','slipCross2','slipCross3','slipCross4'],
      ['slipWhy','slipWhy2','slipWhy3','slipWhy4','slipWhy5'],
      t.loopLearned&&!(t.loopHeld||t.loopStopped)?
         [t.loopFinished?'loopHeld':'loopStopped','loopWhich','loopWarm',
           ...t.loopFinished?['loopGuard','loopSore']:[],
           'loopMan','loopShort','loopFree']:null,
      t.loopHeld?['loopReturn','loopSecret','loopMorning']:null,
      t.loopEliza&&tale('sheep').complete?['loopKennel','loopMine','loopName2','loopLeft2']:null,
      tale('bread').complete?['slipBread',tale('bread').shared?'slipBread2':'slitAll']:null,
      journey.ferry?['slipWork']:null,
      journey.day===2?['slipDark']:null,['slipStraight']
    ])||line(journey.day===2?'slipStill':'slipGate')
 }else if(g===c.man){
    if(tale('apple').complete&&!t.slipApple)line('slipApple')
    else if(c.day===0&&c.clock<24&&!t.slipHay)line('slipHay','slipHay2','slipHay3')
    else line('slipLand')
 }else if(g===c.alice){
    const earlier=t.slipThere&&t.passDay<journey.day
    const otherSide=asideFromWatch(g,c.watch)
    if(!t.slipThere){
       t.passDay=journey.day
       line('slipThere','slipThere2','slipThere3','slipThere4')
    }else if(earlier&&!t.slipAgain&&t.passDay===0){
       line('slipAgain','slipAgain2','slipAgain3','slipAgain4')
    }else if(t.slipWhy&&!t.slipKing){
       line('slipKing','slipKing2')
    }else if(!t.slipWord&&!earlier){
       if(!otherSide){c.aside=true;line('slipNear');return}
       line('slipWord','slipWord2','slipWord3','slipWord4','slipWord5','slipWord6')
    }else if(t.slipWord&&!t.slipName&&!earlier){
       if(!otherSide)return line('slipMute')
       line('slipName','slipName2','slipName3','slipName4')
    }else if(earlier){
       first([t.passDay===0&&journey.day===2?['slipStillHere']:null,
             ['slipDoubt','slipDoubt2','slipDoubt3'],
             ['slipSon','slipSon2','slipSon3']])||line('slipStay')
    }else line(!t.slipPast?'slipPast':otherSide?'slipWhat':'slipMute')
 }else if(g.role==='passage'){
    first([
      journey.day===0?['slipPoles','slipPoles2']:null,
      ['slipPaper','slipPaper2','slipPaper3','slipPaper4','slipPaper5','slipPaper6'],
      ['slipStory','slipSugar','slipSugar2','slipSugar3','slipSugar4','slipSugar5','slipSugar6','slipSugar7'],
      ['slipFeet'],['slipRum'],['slipPenny']
    ])||line(c.day===0?'slipCall':'slipLate')
 }
}
function asideFromWatch(g,w){
 const dx=x-g.x,dz=z-g.z
 const s=hypot(dx,dz)
 return s>0&&s<2.711&&((w.x-g.x)*dx+(w.z-g.z)*dz)/s<-.626
}
function standingOnSlip(g,dt){
 const a=g.anchor,d=dist(...a)
 g.group.visible=d<86
 if(!g.group.visible)return
 g.x=a[0];g.z=a[1]
 g.ferryDay=journey.day
 faceVisitor(g,dt,d)
}
function boardingPassenger(dt){
 const p=passage,g=p.alice,t=p.clock
 // She is waiting in the morning. By the second visit she's been turned
 // back, and on Sunday there is no crossing to be had.
 if(p.day===0&&t>=28.279&&t<313){
    const up=travelRun(t,28.279,35.8)
    const off=travelRun(t,136,146)
    const on=travelRun(t,170,177)
    const out=travelRun(t,270,280)
    const m=up-out-(off-on)
    const far=off-on
    const side=betweenTimes(t,28.279,30.94)-betweenTimes(t,276.01,280)
    // Change which end she boards while both feet are ashore.
    let v=ferryScow.position.z+(t<151?2.375:-2.126)*m+9.63*(1-up+out)-9.98*far
    let u=ferryScow.position.x-.189-1.718*(1-side)-1.012*far
    const walk=t<35.8||t>136&&t<146||t>170&&t<177||t>270&&t<280
    let facing=t<151?PI:0
    if(v>1)facing=t<40?2.68:-.571
    if(!walk)facing=v>1?1.16:HALF+.21*sin(time*.831)
    const h=footingAtFerry(u,v)-.016*smooth((v-1.63)/.628)
    moveOnDeck(g,u,h,v,facing,g===activeFace?.33:0,walk?1:0,g.step,dt)
 }else standingOnSlip(g,dt)
}
function ferryCrowd(dt){
 let p=passage
 const near=dist(slipX,-51)<184
 // A tied, empty hull remains on the waterfront when the watch is out.
 ferryScow.visible=near&&phase<3&&!inPrologue
 p.world.visible=ferryScow.visible
 const off=!near||phase||inPrologue||room
 if(off){
   for(let g of p.people)g.group.visible=false
   p.horse.visible=p.lead.line.visible=false
   for(let q of p.sides)q.handle.visible=false
   if(p.world.visible){
      p.moving=0;p.atLanding=true
      ferryScow.position.set(slipX,Math.max(.019,sea-.066),nearSlip)
      ferryScow.rotation.set(0,0,0)
      for(let [j,ramp]of p.ramps.entries()){
        ramp.position.set(slipX,j?1.619:.451,j?-111.088:.135)
        ramp.rotation.x=j?-1.36:.041
      }
   }
   return
 }
 timeAtFerry(dt)
 landingFrame()
 for(let o of p.sides)pushFromBed(o,dt)
 horseOnBoard(dt)
 boardingPassenger(dt)
 standingOnSlip(p.watch,dt)
 const t=p.clock,r=dist(slipX,0)
 if(p.moving>.113&&time>p.next&&dist(ferryScow.position.x,ferryScow.position.z)<59){
    const q=ferryScow.position
    p.next=time+.187
    const s=p.returning?1:-1
    for(let side of [-1,1])
       disturb(q.x+1.327*side,q.z+4.063*s,.921)
 }
 if(activity||rowTask||tailWatch||escortActive()||r>16.4||phase)return
 for(let g of p.people){
    if(!g.group.visible||dist(g.x,g.z)>(g.role==='passage'?4.924:3.372))continue
    if(g.role==='passage'&&p.moving>.081||g===p.alice&&p.alice.z<1.25)continue
    if(blocked(x,z,g.x,g.z,true))continue
    reachPerson(g.x,g.group.position.y+g.h*.836,g.z,.471,()=>passageStory(g))
 }
 // A physical reach, even from the side of the dock. The sentry
 // challenges a boarder but doesn't stop work at the other boat.
 if(r<4.622){
    if(p.board)reach(slipX,.546,.734,.632,()=>sayHere(p.watch,'slipLift'))
    else reach(slipX,1.402,1.53,.587,()=>passageStory(p.watch))
 }
 if(p.near&&dist(slipX,-3.01)<4.213)reach(slipX+1.425,1.329,-3.149,.773,()=>passageStory(p.watch))
 if(listening()||time<ambientDue||watching||journey.session<12)return
 function call(g,id){
    if(journey.comments[id])return false
    if(murmur(id)){currentTalker=g;journey.comments[id]=true;return true}
    return false
 }
 const ben=p.sides[0].worker
 if(p.aside&&asideFromWatch(p.alice,p.watch)){
    if(call(p.alice,'slipFace'))p.aside=false
 }else if(abs(x-slipX)<1.153&&z<2.15){
    call(p.watch,p.board?'slipLift':p.day===2?'slipStill':journey.comments.slipWhy?'slipRope':journey.comments.slipCross?'slipWait':'slipGate')
 }else if(p.horse.visible&&dist(p.horse.position.x,p.horse.position.z)<1.89&&
    (z-p.horse.position.z)*cos(p.horse.rotation.y)<-.22)call(p.man,'slipHoof')
 else if(p.day===0&&t>16&&t<19)call(ben,'slipEasy')
 else if(p.day===0&&t>19&&t<23)call(p.man,'slipGirl')
 else if(p.day===0&&t>25&&t<29)call(p.man,'slipGirl2')
 else if(p.day===0&&t>44&&t<51)call(ben,'slipAway')
 else if(p.day===0&&t>261&&t<266)call(ben,'slipFares')
 else if(p.day===1&&t>17&&t<21)call(ben,'slipHaul')
 else if(p.day===1&&t>21&&t<25)call(ben,'slipFares')
 else if(dist(p.alice.x,p.alice.z)<4.881&&p.alice.z>2&&!journey.comments.slipThere)call(p.alice,'slipPlease')
}
function horseInWay(u,v){
 const p=passage
 if(phase||!p.world.visible)return false
 if(v<1.867&&v> -2.235&&abs(u-slipX)<1.686&&(z>=1.867||abs(x-slipX)>=1.686))return true
 if(!p.horse.visible)return false
 const q=p.horse.position,a=p.horse.rotation.y
 if(hypot(x-q.x,z-q.z)>2.091)return false
 const gap=(a0,b0)=>hypot((a0-q.x)*cos(a)-(b0-q.z)*sin(a),
      Math.max(0,abs((a0-q.x)*sin(a)+(b0-q.z)*cos(a))-.712))
 const k=gap(u,v)
 return k<.589&&k<gap(x,z)
}
