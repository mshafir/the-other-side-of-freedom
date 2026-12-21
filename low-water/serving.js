
// Counter service. Publicans can be called before a justice. These characters
// and incidents are invented, including Crane's visit and Barlow's offer.
episode('barlow','The sticking door','barlow',{
 where:()=>[-14,60.42,'The Crooked Crown'],
 note:t=>!t.stage?'The keeper knows who has the watch. Barlow, at the left table, seems to know everybody else.'
   :t.won?'The blue coat is mine to borrow. Look for a patch by the cuff, on the pegs left of the hearth.'
   :t.visited?'Barlow is keeping our score at the Crooked Crown. We need fifteen. A one loses only the loose points.'
   :'I want to see why Barlow worries about a walking stick. Sit by his die. Tap the cup to put points away.'
})
function crownHint(){
 const t=tale('barlow')
 if(journey.day===2&&stickOwned&&!journey.watch)return 'Ask the woman behind the counter about the watch.'
 if(journey.askedWater&&!helped&&!waterCup)return 'Look for a stone jug at the bar.'
 return t.complete?'Speak to the keeper. Ring twice outside after dark to call her men.':optionalCopy('barlow')
}
function innGuest(t){
 if(t.complete)return speech('ivNice','ivWarm')
 if(t.won)return speech('ivPeg')
 if(!t.stage)nextBeat('barlow',1,['ivName'])
 else speech(t.played?'ivReturn':'ivSit')
}
function greetCrown(){
 const t=tale('barlow')
 // On a fast horse Boston can still be speaking when the door opens.
 // Keep his current sentence intact. Once inside he no longer needs
 // the reminder to look for the keeper.
 const ahead=voiceId==='nightListen'||voiceId==='crown'||voiceId==='fordNo'||queue.includes('fordNo')
 const invite=ahead?converse:speech
 if(ahead)queue=queue.filter(i=>i!=='nightListen'&&i!=='crown')
 if(journey.kits.post&&!journey.vouched){
   journey.vouched=true
   invite('postSay','postAsk2',journey.day===2&&stickOwned&&!journey.watch?'track':43)
 }else if(journey.day===2&&stickOwned&&!journey.watch)invite('track')
 else if(t.complete)speech('ivWet')
 else if(t.won)speech('ivBlue')
 else if(t.arrivals===1)speech('ivMuddy','ivMuddy2','ivMuddy3')
 else if(t.arrivals>1)speech(t.visited?'ivRuns':'ivStay')
 else speech(43)
 t.arrivals=(t.arrivals||0)+1
}
function askKeeper(t){
 const first=!invited
 barrelPlan=invited=true
 if(journey.day===2&&stickOwned&&!journey.watch){
    journey.watch=1
    // She starts watching the door as we enter. Give the player the
    // rest of her thought, even if they reach her during the greeting.
    converse('track2',47)
    stateNote('The watch house  ·  Across Queen Street from the ferry road')
 }else if(first)converse(47)
 else if(t.visited&&!t.heard){
   t.heard=true;speech('ivTold','ivTold2','ivTold3')
 }else if(t.complete&&!t.lost){t.lost=true;speech('ivNone')}
 else if(!t.orchard&&nails<2){t.orchard=true;speech(32)}
 else if(!t.asked){t.asked=true;speech('ivBend')}
 else speech(47)
}
function inCompany(o,dt,guest=null){
 const {stranger,pace,serve,keep,move,stick,gear}=o
 const speaking=listening()&&roleOf(voiceId),keeper=speaking==='keeper',crane=speaking==='crane',bar=speaking==='barlow'||speaking==='inn'
 const face=C.position
 const body=stranger.visible&&guest
 const their=body?stranger.position:face
 const turn=speaking==='crane'?.913:bar?.103:.197
 const ease=1-Math.exp(-3.4*dt)
 const follow=(body&&guest.visit>2.49&&guest.visit<7.85)&&(bar||crane||guest.anim!=='speak')
 // Turn towards the far corner before reaching across the tray.
 const taking=guest?.anim==='other'||guest?.anim==='toss'&&guest.other
 const reach=taking?(guest.anim==='other'?o.die.position:guest.last):null
 const turnIn=reach ? .357*smooth(reach.x/.216) : 0
 const aim=follow?.732:clamp(Math.atan2(face.x+1.63,face.z+.93)*.636,-.564,.715)+turnIn
 o.guest.rotation.y+=(aim-o.guest.rotation.y)*ease
 barlowHand(guest,o,dt)
 const cant=Math.atan2(follow?their.x+1.63:face.x+1.63,follow?their.z+.93:face.z+.93)
 pace(0,0,cant-o.guest.rotation.y,bar,body&&guest.covered?.54:turn*.22)
 const mark=keeper||crane&&body?their:face
 const watch=Math.atan2(mark.x-2.64,mark.z+1.63)
 keep.rotation.y+=(clamp(watch,-1.296,1.244)*.646-keep.rotation.y)*ease
 keep.position.x=2.64+.116*sin(time*.736)
 serve(0,0,clamp(watch-keep.rotation.y,-.438,.45),keeper,.174)
 if(!body)return
 const u=guest.visit
 const progress=smooth((u-2.67)/2.981)
 const leaving=smooth((u-5.69)/.61)
 const returning=smooth((u-6.15)/2.717)
 // The cane plants on alternate steps. Advance the body past it, then
 // bring the tip forward in an arc before the next heel strike.
 const fraction=progress-returning
 const moved=progress+returning
 const stride=6.444*PI*moved
 let motion=sin(PI*clamp(fraction))**.435
 const turning=smooth((u-4.691)/.861)
 stranger.rotation.y=-PI+(PI-1.116)*turning+1.116*leaving
 stranger.position.set(.293-.194*fraction+.029*sin(stride),0,3.341-3.399*fraction)
 const head=leaving?.124:bar?-.52:crane?.18:.243
 move(stride,motion,head,crane,.026)
 const arc=cos(stride)
 const heel=sin(stride)
 const p=stick.position
 let h=.929-.075*motion*arc*arc+.058*Math.max(0,heel)*motion
 p.set(.302-.013*arc*motion,h,.169+motion*.123*arc)
 stick.rotation.x=motion*.284*arc-.074
 stick.rotation.z=.095
 gear.grip(0,p,1,-.117,-.926,.337)
 let count=Math.floor(6.444*moved)
 if(count!==guest.step){
   guest.step=count
   soundStep('floor',.576,.843)
   if(count%2===0)tapStick(.664)
 }
}
function resetInn(o,t){
 restDie(o.die,t.face||5)
 o.die.visible=true
 o.cup.rotation.set(0,-.232,0)
 o.cup.position.set(.433,0,.121)
 o.stranger.visible=false
 o.hinge.rotation.y=0;o.doorLamp.intensity=0
 o.coat.visible=!coatWon
 o.wrist.visible=o.grasp.visible=false
 o.pour.visible=o.liquid.visible=false
 o.jug.rotation.set(0,-.241,0)
 o.jug.position.set(2.916,1.063,-.51)
 o.jugShade.material.opacity=.81
 o.hand.visible=false
 o.emptyMark.visible=o.water.visible=!waterCup||helped
 o.water.rotation.set(0,-.217,0)
 o.water.position.set(2.548,1.063,-.318)
 innMarks(o,t)
}
function arriveCrown(){
 const t=tale('barlow')
 if(!t.scores)Object.assign(t,{scores:[0,0],pot:0,rolls:0,opp:0,face:5})
 resetInn(indoor.scene.userData.ordinary,t)
 greetCrown()
}
function commonRoom(dt){
 const o=indoor.scene.userData.ordinary
 const t=tale('barlow')
 inCompany(o,dt)
 if(dist(-1.63,-.634)<3.392)reachPerson(-1.63,1.173,-.634,.472,()=>innGuest(t))
 if(dist(ivBoardX,ivBoardZ)<2.785){
    const go=()=>t.won&&!t.complete?innGuest(t):startBarlow()
    reach(ivBoardX,ivHeight+.079,ivBoardZ,.507,go)
    reach(ivBoardX+.433,.94,ivBoardZ+.113,.212,go)
    if(!t.won||t.complete)reach(-1.59,.47,1.14,.429,go)
 }
 if(!coatWon&&dist(pegX,-3.449)<2.363){
    reach(pegX,1.544,-3.383,.393,()=>{
      if(!t.won)return speech('ivCoat')
      coatWon=bribe=true
      o.coat.visible=false
      rustle(847,.434,.121,.008,-.017)
      resolve('barlow','I told Crane no. Barlow lent me his patched coat. If the watch stops me, I can say who sent me.','coat','ivWarm')
    })
 }
 if(dist(2.64,-.78)<3.56){
   reachPerson(2.64,1.46,-1.63,.581,()=>askKeeper(t))
   reach(2.916,1.248,-.51,.206,serveWater)
   if(o.water.visible)reach(2.548,1.14,-.318,.173,serveWater)
   for(let i=0;i<3;i++)reach(3.416+.376*i,1.207,-.636,.232,()=>{
      if(!t.limits)serveWater(true)
      else speech(t.filled?'ivNo':'ivGlass')
   })
 }
}


function standAtCounter(a,at,tilt,fov,span=.646){
 const ease=smooth(a.t/span)
 C.position.copy(at).lerp(a.origin,1-ease)
 C.rotation.set(-tilt,0,0)
 C.quaternion.slerp(a.rotation,1-ease)
 const f=68+(fov-68)*ease
 if(C.fov!==f){C.fov=f;C.updateProjectionMatrix()}
 C.updateMatrixWorld(true)
}
function serveWater(bottles=false){
 const t=tale('barlow')
 if(waterCup&&!helped)return speech('ivWater')
 const o=indoor.scene.userData.ordinary
 if(!t.limits){
   t.limits=1
   speech('ivSent','ivSent2','ivSent3','ivSent4','ivSent5','ivSent6',bottles?'ivGlass':'ivSent7')
   if(bottles)return
 }
 if(bottles)return speech('ivGlass')
 const a={kind:'waterJug',view:true,
    origin:C.position.clone(),rotation:C.quaternion.clone(),
    hint:'Reach for the jug to start pouring or wait for her answer. Take the cup when full. Space to step back.',
    onEnd(done){
      resetInn(o,t)
      if(!done)return
      if(!waterCup&&!helped)liftCup()
      o.water.visible=o.emptyMark.visible=!waterCup||helped
      if(!t.filled)converse('ivFilled','ivFilled2','ivFilled3','ivFilled4')
      else converse('ivRuns')
      t.filled=true
    },
    tick(dt){
       const {jug,water,hand,sleeveW,pour,liquid,jugShade}=o
       roomLight();inCompany(o,dt)
       const at=t.filled?.14:.27
       const wait=!t.filled&&listening()&&['ivSent','ivSent2','ivSent3','ivSent4','ivSent5','ivSent6'].includes(voiceId)
       if(a.draw==null&&a.t>at&&(!wait||a.t>9.7))a.draw=time
       const tm=a.draw==null?0:time-a.draw
       const pull=smooth((tm-.07)/.638),tip=smooth((tm-.375)/.649),finished=smooth((tm-1.952)/.61)
       const leave=smooth((tm-2.298)/.706)
       const reach=pull-leave
       const turn=tip-finished
       const offer=a.draw==null?0:smooth((tm+.032)/.26)-smooth((tm-3.049)/.381)
       const look=smooth(tm/.8)
       const tilt=.098+.286*look-.104*smooth((tm-2.851)/.662)
       standAtCounter(a,new V(2.697+.032*look,1.649,.632-look*.239),tilt+.097*look,58+look*3)
       const amount=clamp((tm-.895)/1.224)
       const pouring=tm>.886&&tm<2.116
       jug.rotation.set(0,-.241+.237*reach,1.731*turn,'ZXY')
       jug.position.set(2.916+reach*.044-turn*.061,1.063+.287*reach+.171*turn,-.51+.194*reach)
       jugShade.material.opacity=.826-.676*reach
       let p=new V(-.043,.328,0).applyQuaternion(jug.quaternion).add(jug.position)
       let fill=new V(2.548,1.086+amount*.109,-.318)
       if(pouring){
          if(!a.sounded){
            a.sounded=true
            for(let i=0;i<7;i++)cue('drip'+i%5,.069+grainAt(i,9)*.072,.012,.905+.28*grainAt(i,8),.176*i)
            rustle(1824,1.26,.083,.052)
          }
          pour.position.lerpVectors(p,fill,.5)
          pour.scale.set(.008+.002*cos(time*62),p.distanceTo(fill),.009+.003*sin(time*71))
          pour.quaternion.setFromUnitVectors(up,p.sub(fill).normalize())
       }
       pour.visible=pouring
       if(!a.finish&&tm>2.923){a.finish=true;impact(477,.038,.068,.164)}
       const grab=a.taken?smooth((time-a.taken)/.518):0
       water.position.set(2.548+.049*grab,1.063+.193*grab,-.318+.467*grab)
       liquid.position.y=.023+.109*amount
       liquid.scale.x=liquid.scale.z=.045+.014*amount
       liquid.visible=amount>0
       hand.visible=offer>.05||!!a.taken
       if(hand.visible){
         const target=a.taken?water:jug
         const weight=a.taken?smooth((time-a.taken)/.213):offer
         hand.position.set(a.taken?.097:.13,a.taken?.087:.238,.015)
         hand.position.applyQuaternion(target.quaternion).add(target.position)
         hand.position.lerp(new V(3.166,1.058,.458),1-weight)
         hand.rotation.set(-.04,-.11,.691*turn-.446)
         putSleeve(hand,sleeveW,new V(3.457,1.263,.479))
       }
       if(a.draw==null&&a.t>.732||tm>3.18&&!a.taken){
          const ready=a.draw!=null
          const p=(ready?water:jug).position.clone()
          p.y+=ready?.079:.197
          p.project(C)
          const key=$('contact')
          key.classList.remove('human');key.hidden=false
          key.style.left=50+50*p.x+'%';key.style.top=50-50*p.y+'%'
          action=()=>{
             if(!ready){
                a.draw=time
                if(['ivSent','ivSent2','ivSent3'].includes(voiceId))speech('ivSent4','ivSent7')
             }else if(!a.taken)a.taken=time
          }
          if(tm>4.52)a.taken=time
       }
       if(a.taken&&time-a.taken>.531)endActivity(true)
    }
 }
 startActivity(a)
}

