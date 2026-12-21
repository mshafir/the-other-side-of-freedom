// A household dispute on the river road. Patience and her brother
// follow an animal's movements, rather than a sequence of accepted
// objectives. Opening a gate and stepping behind her is enough.
function pigAtLarge(p){
 const saved=seed
 seed=575412
 const patience=actorAt('patience','patience','dyer',-210.892,38.187,-1.514,1.657,'neighbour')
 const silas=actorAt('silas','silas','walker',-210.801,42.05,-1.981,1.778,'neighbour')
 atTheDoor('patience',1.086,9.549,
   [-210.927,36.49,p.u,36.511,4.63,.331],[-210.824,40.236,p.u,40.464,7.814,.239])
 atTheDoor('silas',1.021,8.432,
   [-210.838,43.667,p.trough,43.3,4.829,.417],[-210.498,45.91,p.front,45.73,3.391,.191])
 const meal=strawFold(p),holder=groupAt(S)
 const spot={x:p.u+.345,z:p.v}
 patience.netSpot=silas.netSpot=spot
 const keeper=groupAt(S,p.u+.679,height(p.u+.817,p.mid)+.611,p.mid)
 for(let i=0;i<5;i++){
    let o=loopAt(keeper,.025*cos(i*1.247),.007*sin(7*i),.011*(i-2),.163,.00784,i%2?0xb5915c:0xcaa261)
    o.rotation.set(-.392+.105*i,.114*i,.538)
    o.scale.y=.532
 }
 threadLine(keeper,.027,-.013,0,-.043,-.278,-.015,.0081,0xba9758)
 holder.visible=keeper.visible=false
 seed=saved
 let hog,play,previous,day=-1
 function enterYard(){
    day=journey.day
    previous=journey
    const c=journey.comments
    const settled=!!c.pigTied
    play={x:settled?-213.927:p.u+.654,z:settled?43.181:p.v+.116,yaw:settled?.346:1.633,orient:0,move:0,
      cycle:0,chomp:0,feed:-1e3,hooves:0,crossed:-1e3,safe:0,away:-1e3,clear:0,loose:false,recent:time,last:time-13,
      listen:time-30,call:time+1.748,walked:false,attempted:false,pressed:false,waiting:time,lean:0,peek:0,nudge:0,drive:-1e3}
    meal.reset()
 }
 function inGap(w){
    if(!play||!holder.visible)return false
    const f=play
    for(let r of [-.212,0,.248])if(abs(f.x+r*sin(f.yaw)-w.x)<w.w+.193&&abs(f.z+r*cos(f.yaw)-w.z)<w.d+.181)return true
    return false
 }
 p.garden.block=p.inside.block=inGap
 p.inside.tied=()=>journey.comments.pigTied
 function noise(key,gain=.192,rate=1){
    if(!play||!holder.visible)return
    const f=play,d=dist(f.x,f.z)
    if(d<19)cue(key,gain*smooth((19-d)/15.7),soundPlace(f.x,f.z),rate)
    f.call=time+3.238+.987*sin(2.77*time)
 }
 function muted(){
    return activity&&activity.kind!=='mash'||room||journey.rest||transition||fieldMap||phase||glassUp||tailWatch||muster.busyHand()
 }
 function call(...lines){
    const f=play
    if(!lines.length||muted()||dist(-212.3,40.174)>12.416||listening()||time<talkUntil||recentlySaid(lines[0],33)||time-f.last<1.431)return false
    f.last=time
    ambientDue=Math.max(time+9,ambientDue)
    converse(...lines)
    return true
 }
 // A toggle is finished only after the receiving space was found
 // clear. A person (or a pig) on the threshold can reverse the swing.
 function shuttingPen(open){
    if(!play||!holder.visible||phase||journey.comments.pigTied)return
    if(!open&&play.z>p.mid+.32){
       tie()
    }else if(!open&&play.recent>0&&play.z>p.mid-.904){
       call('slMiss')
    }else if(open){
       play.asked=true
       if(p.garden.shut.open)call('slBoth')
       else if(time-play.feed<25)call('slNear')
    }
 }
 p.inside.changed=shuttingPen
 p.garden.changed=open=>{
    if(!play||!holder.visible||phase)return
    if(!open&&play.z<p.back-.213&&play.loose){
       play.loose=false
       play.stranded=true
       call('slRoad')
    }else if(open&&!journey.comments.pigTied&&!play.stranded){
       call(p.inside.shut.open?'slBoth':'slTop')
    }
 }
 p.street.changed=open=>{
    if(!play||!holder.visible||phase||open)return
    if(journey.comments.pigTied&&dist(p.front,p.south)<3.441)call('slGood')
 }
 function tie(){
    const c=journey.comments,f=play
    c.pigTied=true
    c.pigDay=journey.day
    c.pigBait=!!f.used
    f.last=time
    f.satisfied=true
    f.thanks=true
    f.call=time+.448
    f.spill=false
    if(!muted()&&dist(p.u,p.mid)<9.654){
       if(voiceId==='slGate'||voiceId==='slGo')converse('slDrop')
       else if(!listening())converse('slDrop')
    }
 }
 function taste(){
    if(muted())return
    if(journey.comments.pigTied&&meal.pouredAt()<35)return call('slBreak')
    meal.tipIn(()=>{
       play.feed=time
       play.used=true
       noise('nettle',.286,1.071)
       play.listen=time
       call(journey.comments.pigTied?'slChew':p.inside.shut.open?'slListen':'slSnack')
    })
 }
 function speak(g){
    const c=journey.comments,f=play
    const her=g===patience
    const say=(...ids)=>{f.last=time;sayHere(g,...ids)}
    if(c.pigTied){
       if(f.thanks){
          f.thanks=false
          return say(her?c.pigLoose?'slSmall':'slBig':c.pigBait?'slLucky':'slFeet')
       }
       if(journey.day!==c.pigDay&&!c.pigReturn){
          c.pigReturn=true
          return say('slDay',c.pigBait?'slPails':'slLash')
       }
       if(!c.pigRail){
          c.pigRail=true
          return say('slCount','slSon','slMe','slRent','slNew','slLost')
       }
       if(!c.pigArmy){
          c.pigArmy=true
          return say('slWhich','slAsh','slGuard','slRed','slFire','slLetter','slBill')
       }
       if(!c.pigKeep){
          c.pigKeep=true
          return say('slAsk','slKeep','slShirts','slTrade')
       }
       if(squall.value.y>.238&&!c.pigRain){c.pigRain=true;return say('slRain')}
       if(journey.day>=2&&!c.pigLate){c.pigLate=true;return say('slLate')}
       if(p.street.shut.open)return say('slThanks')
       if(!c.pigSee){c.pigSee=true;return say('slSee','slChew','slFed')}
       return say(her?'slOut':'slLash')
    }
    if(f.stranded)return say('slRoad','slLoose')
    if(f.loose)return say('slLoose')
    if(f.z>p.mid+.33)return say('slGate')
    if(!c.pigHi){
       c.pigHi=true
       return say('slGreen','slKnows','slHow','slWould','slPen')
    }
    if(her&&!c.pigName){
       c.pigName=true
       return say('slNettle','slWorse','slIn')
    }
    if(!c.pigHold){
       c.pigHold=true
       return say('slSow','slHold','slDrive')
    }
    if(!c.pigScraps){
       c.pigScraps=true
       return say('slEnd','slScraps','slRattle')
    }
    if(!p.inside.shut.open)return say(her?'slIn':'slPen')
    if(f.feed>time-21)return say('slNear')
    if(p.garden.shut.open)return say('slBoth')
    if(!c.pigCalled){c.pigCalled=true;return say('slNettle','slBark','slSorry')}
    if(!c.pigHush){c.pigHush=true;return say('slNose')}
    return say(her?'slTeeth':f.used?'slAgain':'slDrive')
 }
 function remark(){
    const f=play,c=journey.comments
    if(dist(-212,40)>11.2||muted())return
    if(c.pigTied){
       if(f.thanks&&time-f.last>1.5&&call(c.pigBait?'slLucky':'slFeet',c.pigLoose?'slSmall':'slBig'))f.thanks=false
       return
    }
    if(inSaddle()){
       if(!c.pigHorse&&call('slRide','slJump','slHorse'))c.pigHorse=true
       return
    }
    if(!c.pigHi&&!f.asked&&call('slGreen','slKnows','slHow')){
       c.pigHi=true;return
    }
    if(f.loose||f.stranded)return
    if(f.z>p.mid+.417){
       if(!f.urge&&call('slGate'))f.urge=true
       else if(time-f.crossed>4.294&&call('slTrick'))f.trick=true
       return
    }
    if(time-f.last<7)return
    if(f.refused){if(call('slLift'))f.refused=false;return}
    if(!f.warned&&f.rush&&call('slRun')){f.warned=true;return}
    if(f.asked&&f.z>p.mid-.988&&f.drive>time-.708&&call('slGo'))return
    if(!f.asked&&time-f.recent>10&&time-f.recent<28&&call('slWould','slPen'))return
    if(!f.name&&time-f.recent>25&&call('slNettle','slWorse'))f.name=true
    else if(!c.pigScraps&&time-f.recent>36&&call('slEnd','slScraps','slRattle'))c.pigScraps=true
    else if(!f.rooting&&time-f.recent>55&&call('slMine','slRoot'))f.rooting=true
 }


 function step(dt){
    const f=play,done=journey.comments.pigTied
    const near=dist(f.x,f.z)
    const lower=p.garden.shut.open,upper=p.inside.shut.open
    // First and last few feet of the run share the narrow opening.
    const street=f.z<p.back-.14,atHome=f.z>p.mid+.149
    const belt=abs(x-p.u)<1.371&&z>p.back-2.91&&z<p.mid+1.18
    const blockedByGate=(z<p.back)!==(f.z<p.back)&&!lower||(z>p.mid)!==(f.z>p.mid)&&!upper
    const heard=belt&&!blockedByGate
    const rush=!!(keys.ShiftLeft||keys.ShiftRight)&&!!(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown)
    const behind=heard&&f.z>z+.06
    const pushing=heard&&near<(crouch?.858:rush?3.611:2.241)
    const haste=heard&&rush&&near<3.73
    let tx=p.u+.693,goal=p.v+.63*cos(time*.81),pace=.446,lean=1
    if(!done&&!atHome&&!street&&pushing&&time-f.feed>11){
       const way=behind?1:-1
       if(f.impulse!==way||time>f.drive){
          f.rush=haste
          if(haste||!crouch)noise(haste?'rustlePig':'pigSnort',haste?.212:.173,.923+.096*sin(time*.904))
          if(way===1&&upper&&f.z<p.mid-.456&&!haste)call('slBack')
       }
       f.drive=time+(haste?2.391:1.861)
       f.impulse=way
    }
    const feed=time-f.feed
    const pen=done||f.z>p.mid+.485&&f.safe
    if(pen){
       const age=time-f.crossed
       const eat=feed<28||!done&&age<4.646
       tx=eat?-212.951:-214.716+.335*cos(time*.919)
       goal=eat?p.water:43.312+.773*sin(time*.457)
       pace=done?.683:1.377
       if(!done&&age>(f.used?15:10.91)&&upper){
          f.safe=false
          f.crossed=-100
          f.reverse=time+4.3
          call('slSoon')
       }else if(!done&&!upper&&f.z>p.mid+.625)tie()
    }else if(street||f.loose||f.stranded){
       tx=p.u+.225
       if(!f.loose&&!f.stranded){
          f.loose=true;f.away=time
          journey.comments.pigLoose=true
          f.drive=-100
          noise('rustlePig',.24,.81)
          call('slRiot','slRoad')
       }
       if(lower&&f.stranded){f.loose=true;f.stranded=false}
       if(time-f.away<2.68){
          goal=32.315;pace=2.193
          if(f.z<33.734)tx=p.u+.748
       }else if(!lower){
          goal=33.291;tx=p.u+.611*sin(time*.496);pace=.581
          if(time-f.away>3.14&&!f.waitSaid&&call('slMind','slLoose'))f.waitSaid=true
       }else{
          if(time-f.away>3.447&&!f.returnSaid&&call('slPass'))f.returnSaid=true
          goal=p.back+1.247;pace=feed<18?1.341:.92
          if(f.z>p.back+.513){f.loose=false;f.stranded=false;f.away=-100;f.waitSaid=f.returnSaid=false}
       }
    }else if(f.reverse>time){
       tx=p.u+.196
       goal=upper?p.v:p.mid+.883
       pace=1.11
       if(f.z<p.mid-.612){f.reverse=0;f.urge=false;f.drive=0;f.feed=-1e3}
    }else if(f.z>p.mid-.164&&upper||f.drive>time||feed<23){
       const up=feed<23||f.impulse===1||f.z>p.mid-.164&&upper
       tx=p.u+.221
       goal=up?upper?p.mid+1.343:p.mid-.551:lower?p.back-1.394:p.back+.574
       pace=feed<23?1.319:f.rush?3.826:2.177+1.101*smooth((1.583-near)/.737)
       if(up&&f.z>p.mid+.52){
          f.safe=time||.01;f.crossed=time;f.drive=0;f.urge=false
          noise('root0',.246,1.074)
       }
       if(up&&!upper&&abs(f.z-goal)<.179&&feed<23&&time-f.listen>7){
          call('slSnack');f.listen=time
       }
    }else{
       if(!f.rooting&&time-f.recent<9.174)goal=p.v+.142
       if(upper&&f.z>p.mid-.795)goal=p.mid-1.314
    }

    // Keep the animal's shoulder off the hinges even at a fast trot.
    // When her route is blocked by a person she waits, she never ghosts
    // through the person's feet. An opening can be swung back on her.
    const gap=hypot(tx-f.x,goal-f.z)
    let face=gap>.175?Math.atan2(tx-f.x,goal-f.z):pen&&feed<28?HALF:f.stranded?0:f.loose?PI:f.z>p.mid-.753?0:HALF
    if(gap<.3&&f.z>p.mid&&done&&feed>=28)face=-1.863
    const userClose=near<1.05&&heard&&!behind&&goal>f.z+.1
    const turn=normTurn(face-f.yaw)
    f.yaw+=clamp(turn,-dt*5.263,dt*5.263)
    let speed=gap<.159||userClose?0:Math.min(pace,gap*3.291)*smooth((2.09-abs(turn))*.953)
    if(userClose)f.refused=true
    const stride=Math.min(gap,Math.max(0,speed*dt))
    const heading=f.yaw
    const ax=f.x+sin(heading)*stride,az=f.z+cos(heading)*stride
    const goingOut=dist(ax,az)>=near-.00001
    let du=ax
    if(az<p.mid+.388&&az>p.back-.663)du=clamp(du,p.u-.602,p.u+.723)
    function roomToMove(u,v){
       if(!goingOut&&dist(u,v)<.54)return false
       if(v>p.south-.531||v<31.197)return false
       if(!upper&&((v>p.mid)!==(f.z>p.mid)))return false
       if(!lower&&((v>p.back)!==(f.z>p.back)))return false
       return !solid(u,v,.192)&&(!atHome||v>p.mid+.28||upper)
    }
    if(stride>.00001){
       if(roomToMove(du,az)){f.x=du;f.z=az}
       else if(roomToMove(du,f.z)&&abs(tx-f.x)>.019)f.x=du
       else if(roomToMove(f.x,az)&&abs(goal-f.z)>.019)f.z=az
       else speed=0
    }
    f.move+=(speed-f.move)*clamp(dt*12.704)
    const rate=.421+clamp(f.move*.147,0,.298)
    f.cycle=(f.cycle+tau*f.move*dt/rate)%tau
    const noiseAt=f.cycle>PI
    if(f.move>.3&&noiseAt!==f.hooves){
       f.hooves=noiseAt
       if(near<7.239)cue('thunk',.0167+.017*smooth((7.238-near)*.25),soundPlace(f.x,f.z),1.836+.124*cos(time*74))
    }
    const alert=heard&&near<2.473&&feed>12
    const target=gap<.446&&!alert&&!userClose
    if(pen&&feed<28)lean=.292
    f.lean+=((target?lean:.044)-f.lean)*clamp(4.721*dt)
    f.peek+=((alert?.906:userClose?.772:.141)-f.peek)*clamp(5.137*dt)
    const headTurn=alert?.386*clamp(normTurn(Math.atan2(x-f.x,z-f.z)-f.yaw),-1,1):0
    const chewing=target&&f.lean>.131
    if(time>f.call){
       if(pen&&feed<28&&chewing)noise('mash'+(f.chomp++%3),.236,.92)
       else if(f.lean>.7)noise(time%9<5?'root0':'root2',.167,1.11)
       else noise(time%8<4?'root1':'pigSnort',.142,.941+.141*sin(time*.416))
    }
    holder.position.set(f.x,height(f.x,f.z),f.z)
    holder.rotation.y=f.yaw
    hog.move(time,f.cycle,f.move,f.lean,turn*.131,near,f.peek,chewing?.97:0,headTurn)
    spot.x=f.x;spot.z=f.z
    if(!journey.comments.pigClose&&near<1.893&&crouch&&!muted()){
       reach(f.x,holder.position.y+.353,f.z,.336,()=>{
         if(!listening()){
            journey.comments.pigClose=true
            speech('slLow','slName')
            noise('mash1',.19,1.082)
         }
       })
    }
 }
 function tick(dt){
    const d=dist(p.u,p.mid)
    if(previous!==journey||day!==journey.day)enterYard()
    meal.show(d,!muted()&&!inSaddle(),taste)
    holder.visible=!!(!room&&!phase&&d<54)
    keeper.visible=!!(d<42&&!room&&journey.comments.pigTied)
    if(!holder.visible)return
    if(!hog)hog=buildShoat(holder)
    if(d>24&&play.sleep)return
    if(d>12.443)play.recent=time
    play.sleep=d>24
    if(!activity||activity.kind==='mash')step(dt)
    if(dt)remark()
 }
 function crossedFeet(a,b){
    const f=play
    if(!holder.visible||!f||abs(f.x-a)>1.31||abs(f.z-b)>1.31)return false
    for(let r of [-.17,.037,.254]){
       const u=f.x+r*sin(f.yaw),v=f.z+r*cos(f.yaw)
       const d=hypot(a-u,b-v)
       if(d<.372&&dist(u,v)>d)return true
    }
    return false
 }
 return {tick,speak,holder,keeper,p,meal,patience,silas,crossedFeet,get animal(){return play}}
}
const cabbageThief=pigAtLarge(nettleYard)
