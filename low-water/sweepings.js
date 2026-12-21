// The bargain is only clear when the seed is in the sack. An early
// visit and coming back for a second turn have different consequences.
// Everything here, including the terms, is an invented encounter.
const sweepings=(()=>{
 const saved=seed;seed=541671
 const u=-158.643,v=5.552,y=height(u,v+.716)+.792
 const root=groupAt(S,u,y,v)
 const g=actorAt('peggy','peggy','maggie',u+1.463,v+.031,-1.215,1.687,'fan',{gear:movementRig('maggie',1.687,true)})
 g.atWindow=true
 g.tag='Peggy'
 const bench=winnowBench(root),basket=cornFan(root),fold=gatheringCloth(root)
 const grain=fanGrain(root),spot=softSpot(root,0,0,.802,.704,.03,.662)
 const peg=new V(),elbow=new V(),restY=.024
 const hands=[tableArm(basket,'grip',true),tableArm(basket)]
 const face=new V(),grip=new V()
 const seat=[0,restY,.046]
 const keyOf=()=>journey.comments
 const pending=()=>keyOf().seedDay===journey.day&&keyOf().seedPending>0&&journey.day<2
 const bag=new V(),pegPath=new V()
 let entering=0,known=null
 const covered=()=>squall.value.y>.087
 const windAt=t=>1.694*sin(t*.871)+.219*cos(t*1.693)+.114*sin(3.181*t-.426)
 let a=null,shade=false,previous=-1,ready=false,showing=false
 const job={g,expose,speak,work,touch}
 outsideWork.set(g,job)
 function conversation(...words){
    if(!words.length)return
    if(currentTalker===g&&listening())converse(...words)
    else sayHere(g,...words)
    ambientDue=time+14
 }
 function fresh(){
    fold.off()
    for(let arm of hands)arm.off()
    basket.position.set(...seat);basket.rotation.set(0,0,0)
    basket.visible=spot.visible=true
    spot.position.set(0,.034,.041);spot.scale.set(.812,.742,1);spot.material.opacity=.629
    bench.big.fill.position.y=.146
    if(pending()){
       basket.position.set(.792,restY,.309);spot.position.set(.788,.032,.309)
       bench.big.fill.position.y=.241
       grain.remember(keyOf().seedPending)
       grain.pourSheet(fold,0,bag)
    }else{
       grain.reset();grain.scatter(...seat);grain.paint()
    }
    grain.seed.visible=grain.straw.visible=true
 }
 function expose(on,d){
    const near=d<40&&!phase&&!room
    root.visible=near
    if(!near)return
    if(!showing||previous!==journey.day||known!==keyOf()){
       known=keyOf();entering=0;fresh();showing=true;previous=journey.day
    }
    if(!a)coverUp(covered()||journey.day>=2)
 }
 function coverUp(value){
    const weather=bench.weather
    if(value!==shade||!ready){
       shade=value;ready=true
       basket.visible=spot.visible=grain.seed.visible=grain.straw.visible=!value
       weather.visible=value
    }
    const waiting=covered()&&!keyOf()['flaxCover'+journey.day]&&journey.day<2
    if(value){
       const fold=waiting?.589:0
       weather.position.x+=clamp(-fold-weather.position.x,-.036,.036)
       weather.rotation.y=.042*fold+.018*sin(time*3.119)*fold
       weather.position.y=fold*.086*(1+sin(time*5.51))
    }
 }
 function speak(){
    if(a||activity||phase||room)return
    if(currentTalker===g&&listening()&&(!keyOf().seedCall||keyOf().seedTalk||shade))return
    const c=keyOf(),later=c.seedDay<journey.day
    if(shade&&covered()){
       if(c['flaxCover'+journey.day])conversation('flaxBack')
       else conversation('flaxWeather','flaxUnder')
    }else if(pending())conversation('sweepAfter')
    else if(c.seedRounds&&later&&!c.seedOunce){
       c.seedOunce=true;conversation('flaxReturn','flaxLast','flaxJoke')
    }else if(c.seedRounds&&!c.seedOil){
       c.seedOil=true;conversation('flaxWork','flaxOil','flaxOil2','flaxSell','flaxSell2','flaxSee')
    }else if(shade)conversation('flaxWind')
    else if(c.seedRounds)conversation(later?'flaxShow':'flaxTurn')
    else if(!c.seedTalk){
       c.seedTalk=true;conversation(...(c.seedCall?[]:['flaxCall','flaxWhat','flaxString']),'flaxPlace','flaxFan','flaxBowl','flaxSight')
    }else if(!c.seedMine){
       c.seedMine=true;conversation('flaxAsk','flaxMine')
    }else conversation(c.seedTried?'flaxAgain':'flaxWind')
 }
 function talkToBag(){
    const c=keyOf()
    if(currentTalker===g&&listening())return
    if(c.seedRounds){
       if(!c.seedOil){c.seedOil=true;conversation('flaxWork','flaxOil','flaxOil2','flaxSell','flaxSell2','flaxSee')}
       else conversation('flaxWork')
    }else if(!c.seedMine){c.seedMine=true;conversation('flaxAsk','flaxMine')}
    else conversation('flaxSight')
 }
 function closeLinen(){
    if(!shade||activity)return
    keyOf()['flaxCover'+journey.day]=true
    rustle(342,.723,.23);conversation('flaxOut2')
    saveWalk(true)
 }
 function touch(){
    if(activity||room||phase||transition||journey.rest||tailWatch)return
    if(dist(g.x,g.z)<3.25)reachPerson(g.x,g.group.position.y+1.296,g.z,.562,speak)
    if(dist(u,v)>3.29||blocked(x,z,u,v))return
    if(shade){
       if(journey.day<2&&covered()&&!keyOf()['flaxCover'+journey.day])
          reach(u+.669,y+.122,v+.309,.401,closeLinen)
    }else if(pending()){
       reach(u,y+.053,v+.123,.623,gather)
       for(let i of [-1,1])reach(u+.461*i,y+.053,v+.448,.268,()=>gather(i))
    }else{
       reach(u,y+.111,v+.052,.384,pickup)
       reach(u+.849,y+.152,v+.021,.211,talkToBag)
    }
 }
 function moveRound(dt){
    const other=(pending()||a?.kind==='corners')&&!shade?1:0
    entering=clamp(entering+Math.sign(other-entering)*dt*.578)
    // She steps round the end of the table, rotating the bag with
    // her shoulders. Both hands stay on their own side of the rim.
    const t=smooth((entering-.096)/.491),b=smooth((entering-.42)/.578)
    const k=smooth((entering-.092)/.701)
    const z1=.031-.973*t
    const x1=1.463-.248*t-1.186*b
    const travel=hypot(g.x-u-x1,g.z-v-z1)
    g.x=u+x1;g.z=v+z1
    const top=underfoot(g.x,g.z)
    g.group.position.set(g.x,top,g.z)
    const facing=-1.601+1.545*k
    const reach=.607-.126*t+.033*b
    bag.set(x1+reach*sin(facing),.018+.118*smooth(entering/.311)-.104*smooth((entering-.692)/.308),z1+reach*cos(facing))
    bench.purse.o.position.copy(bag)
    bench.purse.o.rotation.y=facing+HALF
    bag.y+=.119
    if(entering<=0)return false
    const step=clamp(travel/(dt*1.483+.001))
    g.step+=travel*g.pace.metres(travel/Math.max(.001,dt))
    g.yaw+=clamp(normTurn(facing-g.yaw),-dt*3.571,dt*3.571)
    g.group.rotation.y=g.yaw
    const face=clamp(normTurn(Math.atan2(x-g.x,z-g.z)-g.yaw),-.647,.647)
    g.gear.fold.value=.329-.143*sin(PI*entering)
    g.pace(g.step,step,face,activeFace===g,0,null,voiceShape,a?.kind==='corners'?.091:-.081)
    const weight=smooth((.646-abs(facing-g.yaw))/.39)
    for(let i=0;i<2;i++){
       pegPath.set(i?-.115:.115,0,-.012).applyAxisAngle(up,facing)
       pegPath.x+=u+bag.x;pegPath.y+=y+bag.y+.068;pegPath.z+=v+bag.z
       g.group.worldToLocal(pegPath)
       g.gear.grip(i,pegPath,weight,.442,-.318,.084)
    }
    return true
 }
 function work(dt,d){
    const active=d<19
    const w=windAt(time)
    const opposite=moveRound(dt)
    if(opposite){if(active)bench.showWind(w);return}
    const attention=a||activeFace===g||g.gaze>time||d<3.1
    const inspecting=a&&!a.ending||!attention
    const heading=inspecting?-1.616:clamp(normTurn(Math.atan2(x-g.x,z-g.z)+1.31),-.728,1.177)-1.31
    g.yaw+=clamp(normTurn(heading-g.yaw),-dt*2.69,dt*2.69)
    g.group.rotation.y=g.yaw
    const turn=normTurn(Math.atan2(x-g.x,z-g.z)-g.yaw)
    const reach=smooth((.645-abs(normTurn(g.yaw+1.586)))/.562)
    g.gear.fold.value=reach*.336
    g.pace(0,0,inspecting?-.011:clamp(turn,-.685,.685),activeFace===g,0,null,voiceShape,inspecting?.043:.099)
    if(active){
       bench.showWind(w)
       const tied=shade?0:.5+.5*sin(1.324*time+.33*sin(2.14*time))
       for(let i=0;i<2;i++){
          // Work the cord between finger and thumb before lifting.
          face.set(u+.88+.029*sin(time*2.067+i),y+.191+.022*tied+.028*sin(time*2.13+i),
              v+.013+(i?-1:1)*(.119+.016*cos(time*2.81+.211)))
          g.group.worldToLocal(grip.copy(face))
          g.gear.grip(i,grip,reach,.367,-.606,.146)
       }
    }
    if(a||shade&&journey.day>=2||activity||room||d>5.67||transition||journey.rest||inSaddle()||tailWatch||listening()||ambientDue>time||blocked(g.x,g.z,x,z))return
    const c=keyOf()
    if(shade&&!c['flaxCover'+journey.day]&&!c.seedRain){c.seedRain=true;conversation('flaxLoose')}
    else if(!shade&&c.seedRounds&&journey.day>c.seedDay&&!c.seedShown){c.seedShown=true;conversation('flaxShow')}
    else if(!shade&&!c.seedTalk&&!c.seedCall){c.seedCall=true;conversation('flaxCall','flaxWhat','flaxString')}
 }

 function gather(first=0){
    if(a||activity||!pending()||shade||phase||room)return
    const c=keyOf(),amount=c.seedPending
    const from=C.position.clone(),angle=C.quaternion.clone()
    let edges=[0,0],grasp=[0,0],left=0,right=0,lift=0,slide=0
    let chase=0,tip=0,called=false,step=-1
    function take(side=0){
       if(!a||a.ending||a.t<.329||step>0||entering<.783)return
       if(edges[0]&&edges[1]){
          if(Math.min(left,right)<.676)return
          step=1
          return
       }
       const at=side?side>0?1:0:a.mouse?a.hand.x>0?1:0:edges[0]?1:0
       const piece=edges[at]?1-at:at
       rustle(533,.236,.09)
       edges[piece]=1
    }
    function layFlat(){
       a.ending=true
       a.lower={at:time,left,right,tip}
       a.endAt=time+1.107
    }
    function putBack(){
       // After the seed starts falling it runs down the fold on its own.
       if(a.ending||step===2)return
       if(!grasp[0]&&!grasp[1])return endActivity()
       layFlat()
    }
    function frame(dt){
       work(dt,1)
       const lower=a.lower
       if(lower){
          const age=time-lower.at
          const slope=1-smooth((age-.075)/.562)
          const loose=1-smooth((age-.16)/.584)
          left=lower.left*loose;right=lower.right*loose
          tip=lower.tip*slope
       }
       const entry=smooth(a.t/.613)
       const rise=prefs.still?.477:smooth((tip+.791*Math.min(left,right))*.558)
       const extra=tableScale(a,1.59,68+12*entry,1.095)-1
       C.position.set(u-.089*rise,y+.744+extra*.617+.441*rise,v+.923+extra*.517-.181*rise)
       C.position.lerp(from,1-entry)
       C.rotation.set(-.543-.043*extra-.256*rise,-.093*rise/(1+extra*.714),0,'YXZ');C.quaternion.slerp(angle,1-entry)
       C.updateMatrixWorld(true)
       if(a.t>.611&&first){take(first);if(edges[0]||edges[1])first=0}
       if(lower){
          fold.move(left,right,tip)
          if(pending())grain.pourSheet(fold,0,bag)
          const reach=1-smooth((time-lower.at-.667)/.398)
          for(let i=0;i<2;i++)fold.hold(i,smooth(grasp[i]*1.971)*reach,tip)
          return
       }
       for(let i=0;i<2;i++){
          if(i===0?keys.KeyA||keys.ArrowLeft:keys.KeyD||keys.ArrowRight){
             if(!edges[i])take(i?1:-1)
          }
          grasp[i]=clamp(grasp[i]+(edges[i]?1:0)*dt*1.849)
       }
       left=smooth((grasp[0]-.46)*1.90)
       right=smooth((grasp[1]-.46)*1.90)
       if(step<0&&left===1&&right===1){
          step=0;conversation('sweepLift')
       }else if(step<0&&a.t>9.658&&!called&&!listening()){
          called=true;conversation('sweepKeep')
       }
       if(step>0){
          const pressing=keys.KeyE||holding
          lift=clamp(lift+dt*(pressing?.937:-.198))
          if(lift<.624&&!pressing){
             step=0
             if(!listening()&&a.t-chase>2.43){chase=a.t;conversation('sweepDrop')}
          }else if(lift>.624&&step===1){
             step=2;rustle(1702,.556,.138);rustle(1112,.716,.167,.441)
          }
          if(step===2){
             slide=clamp(slide+dt*1.136)
             lift=Math.max(lift,.624+.376*slide)
          }
       }
       tip=smooth(lift)
       fold.move(left,right,tip)
       for(let i=0;i<2;i++)fold.hold(i,smooth(grasp[i]*1.971),tip)
       grain.pourSheet(fold,slide,bag)
       bench.purse.fill.position.y=.145+slide*clamp(amount/360,.1)*.091
       if(slide===1){
          layFlat()
          c.seedCollected=(c.seedCollected||0)+amount
          c.seedPending=0
          conversation('sweepSet','sweepLittle',amount>290?'sweepMuch':amount<65?'sweepFew':'sweepMore')
          saveWalk(true)
       }else action=()=>take()
    }
    a={kind:'corners',putBack,low:crouch,table:true,hand:new T.Vector2(),streetAt:g,
       from:[x,z,yaw,pitch],tick:frame,onStart(){conversation('sweepTwo')},
       onAim(){a.mouse=true},useKey:()=>take(),
       hint:()=>step<0?'Click the two corners nearest you or use A and D to take one in each hand.':
         'Hold E or the mouse to lift both corners together.',
       report:()=>({grasp:[left,right],lift,slide,step,entering,amount}),
       onEnd(){
          a=null
          fresh()
       }}
    startActivity(a)
 }

 function pickup(){
    if(a||shade||activity||phase||room||pending())return
    const c=keyOf()
    const from=C.position.clone(),attitude=C.quaternion.clone()
    fresh()
    let when=time,asked=false,held,charge=0
    let slipX=0,lastX=0,target=0,moved=false,keyOnly=false
    let turn=0,readyAt=0,lastToss=null,finished=false
    let height=.146,side=0,z0=.063,angle=0
    const axisX=new V(1,0,0)
    const say=(...queue)=>conversation(...queue)
    function change(next){
       when=time;a.state=next
    }
    function hold(){
       if(a.t<.629||a.ending||a.state!=='rest'&&a.state!=='clean')return
       if(a.state==='clean'){
          slipX=side;change('tip')
          impact(172,.054,.093)
          rustle(2617,.317,.091,.322)
          rustle(1212,.521,.119,.492)
          return
       }
       charge=0;asked=false;moved=false
       held=side;keyOnly=false
       change('drawing')
       rustle(440,.214,.048)
    }
    function release(){
       turn++
       a.power=charge
       change('lift')
       rustle(596,.141,.081)
       rustle(1464,.368,.093,.078)
    }
    function lift(){
       target=0;lastX=side=0
       a.hand.set(0,0);a.manual=false
       a.wind=windAt(time)
       change('fall')
       a.chime=false
       grain.scatter(0,height,z0)
       grain.toss(charge)
       c.seedTried=true
    }
    function settle(){
       const t=lastToss=grain.tally()
       a.last=t
       if(!t.seed){
          fresh()
          c.seedMiss=true
          say('flaxDust','flaxFace','flaxNext')
          change('rest');turn=0
          return
       }
       const lost=t.lost,noise=clamp(t.seed/672)
       impact(133,.119,.026+noise*.036)
       const clean=!t.husk
       change(clean?'clean':'rest')
       if(clean){
          readyAt=time
          say('flaxDone','flaxPass')
       }else if(!listening()){
          if(charge<.284)say(!c.seedSmall?'flaxHop':'flaxLow')
          else if(lost>91&&(!moved||lost>456))say(t.side>0?'flaxCarry':'flaxLeft')
          else if(lost&&!c.seedShot){
             c.seedShot=true;say('flaxShot','flaxBed','flaxLater')
          }else if(abs(a.wind)<.36)say('flaxMean')
          else if(t.husk<=24)say('flaxFew')
          else if(!c.seedHome){
             c.seedHome=true;say('flaxHome','flaxThere','flaxWide')
          }else if(t.turn===1)say('flaxGood')
          else if(t.turn<4)say('flaxNear')
          else if(t.turn===5)say('flaxWait')
       }
       if(charge<.284)c.seedSmall=true
    }
    function finish(){
       const stats=grain.tally()
       c.seedDay=journey.day;c.seedRounds=(c.seedRounds||0)+1
       c.seedSpill=stats.spill;c.seedPending=stats.spill
       c.seedTotal=(c.seedTotal||0)+stats.spill
       c.seedTalk=true
       const home=c.seedHome?[]:['flaxHome','flaxThere','flaxWide']
       const bonus=stats.spill===0
       if(c.seedRounds===1){
          if(bonus)say('flaxAll','flaxCourse','flaxPay','flaxFair','flaxRace',...home)
          else say('flaxFine','flaxSave','flaxRight','flaxPrice','flaxPiece','flaxSheet','flaxNot',...home)
       }else if(bonus)say('flaxAll','flaxTook','flaxElse')
       else if(stats.spill>=232)say('flaxFine','flaxWhite')
       else say('flaxSound','flaxRain')
       c.seedHome=true
       if(!bonus&&c.seedRounds===1)converse('flaxWhite')
       finished=true;a.ending=true
       a.endAt=time+.897;change('resting')
       saveWalk(true)
    }
    function onEnd(){
       a=null;fresh()
       if(!finished&&!listening()&&!shade)conversation(covered()?'flaxHide':'flaxEarly')
    }
    function view(entry){
       const keep=prefs.still
       const distant=tableScale(a,1.5,68+11.25*entry,1.024)-1
       const coming=a.state==='tip' ? smooth((time-when)/.394):a.state==='resting'?1:0
       const steer=side*((keep?.237:.327)*(1-coming)+.884*coming)
       const aimX=u+steer
       const follow=smooth((-side-.381)*2.163)
       // Bend over the handles before lifting the full fan. Then rise
       // with it, so the handles stay within reach throughout.
       const bend=1-smooth((a.t-.621)/.309)
       const offZ=.731+distant*.907-.055*follow-.047*coming-.105*bend
       const high=y+.729+distant*.715+.059*follow-.094*bend
       const down=.439+.055*distant-.037*follow
       C.position.set(aimX,high,v+offZ)
       C.position.lerp(from,1-entry)
       C.rotation.set(-down,0,0,'YXZ');C.quaternion.slerp(attitude,1-entry)
       C.updateMatrixWorld(true)
    }
    function drift(dt){
       const m=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)
       if(m){
          target=clamp(target+dt*m*.814,-.368,.368);keyOnly=true
          a.hand.x=target/.552;moved=true
       }
       else if(!keyOnly&&a.manual){
          target=clamp(a.hand.x*.552,-.368,.368)
          if(abs(target-side)>.044)moved=true
       }
       side+=clamp(target-side,-dt*1.83,dt*1.83)
    }

    function frame(dt){
       const age=time-when,breeze=windAt(time)
       const entry=smooth(a.t/.54)
       const lifting=smooth((a.t-.621)/.309)
       const low=restY+lifting*.149
       const state=a.state
       const push=holding||keys.KeyE
       lastX=side
       if(state==='drawing'){
          charge=smooth((age-.062)/.398)
          height=low-.113*charge
          side=held*(1-smooth(age*6.11))
          z0=.046+.081*charge
          if(!push)release()
       }else if(state==='lift'){
          const k=clamp(age/.128)
          height=low-.113*charge+(.026+.209*charge)*k*k
          side=held*(1-smooth((age+.045)*6.11))
          z0=.046+.081*charge*(1-k)
          if(k>=1)lift()
       }else if(state==='fall'){
          const k=clamp(age/.356)
          const peak=.026+.096*charge
          height=low+peak*(1-smooth(k))+.024*charge*sin(k*PI)
          drift(dt)
          const n=Math.max(1,Math.ceil(dt*211))
          let flying=0
          for(let i=0;i<n;i++)flying=grain.move(dt/n,breeze,lastX+(side-lastX)*(i+1)/n,
             height,z0)
          if(!a.chime&&age>.131+.341*charge){
             a.chime=true
             rustle(1852,.174,.128);rustle(3256,.226,.139,.061)
             for(let j=0;j<5;j++)impact(438+91*j,.029*j,.017)
          }
          if(!flying||age>1.65)settle()
       }else if(state==='tip'){
          const move=smooth(age/.427),pour=smooth((age-.317)*2.43)
          side=slipX+(-.831-slipX)*move
          z0=.046+.065*move
          height=low+.517*move
          angle=-1.408*pour
          grain.empty(age-.245,side,height,z0,angle)
          bench.big.fill.position.y=.147+.096*smooth((age-.673)*2.51)
          if(age>1.132)finish()
       }else if(state==='resting'){
          const m=smooth(age/.774)
          side=-.831*(1-m)+(pending()?.792:0)*m;angle=-1.408*(1-m)
          z0=.046+.065*(1-m)+(pending()?.263:0)*m
          height=restY+(.517+.149)*(1-m)
       }else{
          height=low+lifting*(.003*sin(time*2.783)-.031*sin(PI*clamp(age*4.114)))
          angle=0
          z0=.046
          if(state==='rest'&&turn&&!asked&&!listening()&&age>6.047){
             asked=true;say(!lastToss?.rating?'flaxDrop':'flaxWait')
          }
          if(state==='clean'&&!listening()&&time-readyAt>9.123){
             say('flaxPass');readyAt=time+30
          }
          if(state==='rest'&&!turn&&!asked&&!listening()&&age>9.674){
             asked=true;say('flaxDrop')
          }
       }
       if(state!=='tip'&&state!=='resting')grain.scatter(side,height,z0,angle)
       basket.position.set(side,height,z0);basket.rotation.x=angle
       spot.position.x=side;spot.position.z=z0
       spot.material.opacity=.67-.66*smooth(height/.516)
       const wide=.789+height*.63
       spot.scale.set(wide,wide*.816,1)
       grain.paint()
       view(entry)
       for(let i=0;i<2;i++){
          const s=i?1:-1,arm=hands[i]
          if(a.t<.293){arm.off();continue}
          peg.set(s*.297,.154,.092)
          // Lift the hands from below the moving field of view. The
          // camera is still on its way to the table at this point.
          const taking=smooth((a.t-.294)/.327)
          if(taking<1)peg.lerp(belowFrame(basket,elbow,s,.282),1-taking)
          const narrow=clamp(1.221/C.aspect-1.062)
          elbow.set(C.position.x-u-side+(.476+.443*narrow)*s,.094-height+.248*narrow,
              .871+.441*narrow-z0+.132*smooth((-side-.381)*2.163)).applyAxisAngle(axisX,-angle)
          arm.show(peg,-.397,.05*s,-.55*s,elbow,null,s*.17)
       }
       if(covered()&&!a.ending&&state==='rest'){
          conversation('flaxHide');endActivity()
          return
       }
       action=hold
       work(dt,1)
    }
    a={kind:'flax',state:'rest',streetAt:g,from:[x,z,yaw,pitch],table:true,
       low:crouch,hand:new T.Vector2(),tick:frame,useKey:hold,onEnd,onAim(){keyOnly=false;a.manual=true},
       onStart(){
          if(!c.seedTried)conversation('flaxOut','flaxDark')
          else if(c.seedRounds)conversation('flaxNext')
       },
       hint:()=>a.state==='clean'?'Use E or click to tip the clean seed into the open sack.':
          'Hold E or the mouse to dip, release to toss. A and D or the mouse slide the basket. Catch the brown seed. Let the wind carry off the straw.',
       report:()=>({state:a.state,breeze:windAt(time),height,offset:side,charge,...grain.tally()})}
    startActivity(a)
 }
 fresh()
 root.visible=false
 seed=saved
 return {g,u,v,y,root,basket,bench,grain,job,windAt,get turn(){return a}}
})()

