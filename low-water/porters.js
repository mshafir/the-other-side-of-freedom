// The axle follows a rut. At each stop the carrier stands the load
// down on its legs, then walks round the axle to start back empty.
// Keep these routes on the *verges* of the two horse roads.
const porters=(()=>{
 const saved=seed;seed=178104
 const turns=[
   ['sol','sol','Sol','walker',1.746,'box','two',0xb25c40,150,27,150,-.35,.457,1.036],
   ['gardenerX','buyer','Market gardener','judith',1.637,'basket','roots',0x4e6a4f,39,63,39,6,.182,1.218],
   ['kindling','yeoman','Wood seller','micah',1.717,'box','wood',0x90927b,-45,29,-48,6,.672,1.117],
   ['bolter','teamster','Miller’s hand','will',1.795,'box','miller',0x577688,-241,53,-186,45.42,.197,.991],
   ['sheets','needle','Seamstress','judith',1.683,'box','shirts',0xb68f66,208.9,99,208.2,46,.525,1.074],
   ['hawser','cart','Ropemaker','gideon',1.728,'box','twine',0x5c887c,149,100,149,44,.439,1.213]
 ]
 const all=turns.map(([key,role,tag,model,h,design,load,colour,u,v,U,W,p,speed],i)=>{
    const theta=Math.atan2(U-u,W-v),len=hypot(U-u,W-v)
    const g=actorAt(key,role,model,u,v,theta,h,'push',{gear:movementRig(model,h,true)})
    g.tag=tag
    if(!i)g.roadRole='groom'
    const b={g,i,load,len,theta,speed,start:[u,v],end:[U,W],
       ...aBarrow(g,design,load,colour),u,v,rate:0,traveled:0,blocked:0,
       swing:0,rest:0,last:-144,wait:0,nod:-1000,push:1,progress:p*len,turn:0}
    align(b)
    return b
 })
 seed=saved
 function align(b){
    const t=b.progress/b.len
    b.u=b.start[0]*(1-t)+b.end[0]*t
    b.v=b.start[1]*(1-t)+b.end[1]*t
    const g=b.g,angle=b.theta+(b.push===1?b.turn:PI-b.turn)
    g.yaw=g.angle=angle
    g.x=b.u-1.54*sin(angle)
    g.z=b.v-1.54*cos(angle)
 }
 // Distance from a point to the barrow's spine. Check both positions
 // so a player pressed up against a side can always step away.
 function gap(b,u,v){
    const g=b.g,q=u-g.x,r=v-g.z,c=cos(g.yaw),s=sin(g.yaw)
    const d=q*s+r*c
    return hypot(q*c-r*s,Math.max(.361-d,0,d-1.42))
 }
 function under(u,v){
    for(let b of all)if(b.g.group.visible&&dist(b.u,b.v)<3.86){
       const a=gap(b,u,v)
       if(a<.622&&a<gap(b,x,z))return true
    }
    return false
 }
 const news=(b,lit)=>{
    const h=journey.dryGoods||{},i=h[journey.day]||h[0],rain=squall.value.y>.12
    const f=journey.brigade,log=journey.comments
    switch(b.i){
       case 0:
          if(i){
             if(!log.bblPaid)return ['bblPaid','bblThanks']
             if(i.impact==='cloud'&&!log.bblHard)return ['bblHard']
             if(i.impact==='hoop'&&!log.bblHit)return ['bblHit']
             if(i.impact==='even'&&!log.bblBoast)return ['bblBoast','bblJob']
          }else{
             if(!h.solAsked)return ['bblHip','bblCrow']
             if(!log.bblBreak)return ['bblBreak','bblGone','bblShow']
          }
          return ['bblMine','bblLaugh']
       case 1:
          if(f&&!log.trayBrown)return ['trayBrown']
          if(threads.scales?.complete&&!log.trayWeighing)return ['trayWeighing']
          if(stickOwned&&!log.trayCarrot)return ['trayCarrot']
          if(lit&&b.burden.visible&&!log.trayBasket)return ['trayBasket']
          return ['trayGreens','trayGreens2']
       case 2:
          if(f&&!log.trayHarm)return ['trayHarm']
          if(journey.seen.fetch&&!log.trayGame)return ['trayGame']
          if(rain&&!log.trayDry)return ['trayDry']
          if(!log.trayCurls)return ['trayCurls','trayCurls2']
          return ['trayLight']
       case 3:
          if(threads.grist?.complete&&!log.trayGrist)return ['trayGrist']
          if(b.burden.visible&&!log.trayFine)return ['trayFine','trayFine2']
          return ['trayBread']
       case 4:
          if(threads.wash?.complete&&!log.trayRinse)return ['trayRinse']
          if(b.burden.visible&&rain&&!log.trayLid)return ['trayLid']
          if(!log.trayMend)return ['trayMend','trayMend2']
          if(b.burden.visible)return ['trayGrin']
          return []
       case 5:
          if(threads.sail?.complete&&!log.trayRig)return ['trayRig']
          if((i||h.solAsked)&&!log.trayName)return ['trayName']
          if(b.burden.visible&&!log.trayFlax)return ['trayFlax']
          return ['trayRope','trayRope2']
    }
 }
 function speak(b,load=false){
    const g=b.g
    if(g.led||listening()&&currentTalker===g)return
    const words=news(b,load)
    if(!words.length||journey.comments[words[0]]&&words[0]!=='bblHip'){
       b.nod=time;g.gaze=time+1.57;return
    }
    sayHere(g,...words)
    journey.comments[words[0]]=true
    ambientDue=time+13
 }
 const warning=['bblClear','trayAway','trayOak','trayCrack','trayNew','trayRam']
 const second=['bblWheel','traySide','trayDust','traySack','traySlow',null]
 function roomPlease(b){
    if(b.blocked<.57||time<b.last+16||listening()||time<ambientDue||journey.session<16||
       watching||inYard||escortActive()||tailWatch||activity||phase||room||journey.rest)return
    const log=journey.comments
    let cue=warning[b.i]
    if(!b.i&&keys.ShiftLeft&&!log.bblRunning)cue='bblRunning'
    else if(b.i===5&&inSaddle())cue='trayHail'
    else if(log[cue]){
       cue=second[b.i]
       if(!b.i&&log[cue])cue='bblBlock'
    }
    if(cue&&!log[cue]&&murmur(cue)){
       log[cue]=true
       b.g.gaze=time+1.274
       b.last=time
       b.reply=cue==='traySack'?'trayHelp':!b.i?'bblMake':null
       currentTalker=b.g
    }
 }
 function spoke(b,dt){
    const {g}=b
    const w=g.led
    b.point=null
    if(!w)return
    wayfarer.passage(g,dt)
    if(w.phase!=='point')return
    if(time>w.until&&activeFace!==g)return wayfarer.end()
    if(w.arm==null)return
    // Set down the load before giving directions. Feed the gesture
    // into the one grip solve instead of overwriting it a second time.
    const turn=normTurn(w.direction-g.yaw),age=time-w.pointAt
    const amount=smooth((age-.566)*2.04)*smooth((w.until-time-.067)*1.564)
    b.point={index:w.arm,amount,turn,side:w.side}
 }
 function inPath(b,u,v,margin){
    const {g}=b
    if(b.turn||b.rest>0){
       // The handles swing round the axle, never round the player.
       const a=g.yaw+b.push*.363
       const U=b.u-1.54*sin(a),W=b.v-1.54*cos(a)
       const close=hypot(U-u,W-v)
       if(close<.713+margin&&close<hypot(g.x-u,g.z-v))return true
       const gap=hypot(b.u-.794*sin(a)-u,b.v-.794*cos(a)-v)
       return gap<.819+margin&&gap<hypot(b.u-.794*sin(g.yaw)-u,b.v-.794*cos(g.yaw)-v)
    }
    const dx=u-b.u,dz=v-b.v,d=dx*sin(g.yaw)+dz*cos(g.yaw)
    return d>-.326&&d<1.224+margin+.36*b.rate&&abs(dx*cos(g.yaw)-dz*sin(g.yaw))<.717+margin
 }
 function yieldRoad(b){
    for(let cart of muster.carts){
       if(!cart.root.visible||hypot(b.u-cart.u,b.v-cart.v)>16)continue
       const {across,forward}=aheadOfCart(cart,b.u,b.v)
       if(abs(across)<2.46&&forward>-2.55&&forward<5.6+2.22*cart.speed){
          // If already crossing the cart track, clear the intersection.
          const side=sin(b.g.yaw-cart.yaw)*across
          if(side<-.066&&abs(across)>1.316)return true
       }
    }
    if(!inSaddle()&&ridingHorse.visible&&inPath(b,mount.u,mount.v,.536))return true
    return false
 }
 function travel(b,dt,d,focused){
    const {g}=b
    const stopped=d<6&&inPath(b,x,z,inSaddle()?.716:0)
    b.blocked=stopped?b.blocked+dt:0
    if(!focused&&stopped)roomPlease(b)
    if(!stopped&&b.reply){
       if(time>b.last+6||d>6||journey.comments[b.reply]||activity||escortActive())b.reply=null
       else if(time>b.last+1.31&&!listening()&&time>talkUntil&&!transition){
          converse(b.reply);currentTalker=g;journey.comments[b.reply]=true;b.reply=null
       }
    }
    const busy=activeFace===g||g.gaze>time||g.led||stopped||yieldRoad(b)
    if(busy){
       b.rate=0;b.swing=0
       return
    }
    if(b.rest>0){
       b.rest=Math.max(0,b.rest-dt)
       if(b.rest===0){
          // A basket has to be lifted off or lashed on. Never swap it in
          // front of the player, even when the camera is turned from Boston.
          if(d<5.26||d<51&&(inView(b.u,b.v,.215)||activity||inView(g.x,g.z,.215))){
             b.rest=.644;return
          }
          b.burden.visible=b.push<0
          b.turn=.0001
       }
       return
    }
    if(g.group.visible&&b.planted){b.rate=0;return}
    if(b.turn){
       const turn=Math.min(PI-b.turn,dt*(g.model==='judith'?.551:.583))
       b.turn+=turn;b.swing=b.push;b.rate=1.54*turn/dt
       const d=-1.54*turn*b.push
       g.step+=g.pace.direct(d*cos(g.yaw),-d*sin(g.yaw),g.yaw,dt)
       if(b.turn>=PI-.00001){b.turn=0;b.push*=-1;b.rate=b.swing=0}
    }else{
       const rem=b.push===1?b.len-b.progress:b.progress
       const pace=b.speed*(b.push===1?1:1.258)
       b.rate=Math.min(pace,b.rate+dt*1.77,Math.sqrt(2.53*rem))
       const run=Math.min(rem,b.rate*dt)
       b.progress+=b.push*run
       b.traveled+=run;g.step+=run*g.pace.metres(b.rate)
       if(rem-run<.00013){
          b.progress=b.push===1?b.len:0
          b.rate=0;b.rest=5.53+1.51*sin(b.i+time*.24)
       }
    }
    align(b)
 }
 function tick(dt,moving,nearWork){
    const open=!phase&&!inPrologue&&journey.day!==2&&!room
    for(let b of all){
       const {g}=b
       const d=dist(g.x,g.z)
       g.group.visible=open&&d<(quality?68:51)
       if(!open||g.hidden){g.group.visible=false;continue}
       if(dt>0)travel(b,dt,d,nearWork)
       if(!g.group.visible)continue
       g.group.position.set(g.x,g.pace.floorHeight(g,dt,b.rate>.011)-.016,g.z)
       g.group.rotation.y=g.yaw
       spoke(b,dt)
       b.place(b,dt,d)
       const attention=activeFace===g||g.gaze>time||d<3.1
       const dir=g.led?.phase==='point'?g.led.direction:Math.atan2(x-g.x,z-g.z)
       const look=attention?clamp(normTurn(dir-g.yaw),-.697,.697):.069*sin(1.839*time+b.i)
       const pace=clamp(b.rate)
       const nod=b.nod+.733>time?.144*sin(PI*(time-b.nod)/.733):0
       const hunch=.056+pace*.085+.154*squall.value.y+nod-.697*g.gear.fold.value
       g.pace(g.step,pace,look,g===activeFace,0,null,voiceShape,hunch)
       if(pace&&d<13){
          tread.steps(g,g.x,g.z)
          hearShoes(g,d)
       }
       if(d>4.51||nearWork||activity||inSaddle()||tailWatch||escortActive()||blocked(x,z,g.x,g.z))continue
       if(d<3.39)reachPerson(g.x,g.group.position.y+.773*g.h,g.z,.531,()=>speak(b))
       const a=(g.x+b.u)/2,w=(g.z+b.v)/2
       if(dist(a,w)<2.472)reach(a,underfoot(a,w)+(b.burden.visible?.96:.618),w,.371,()=>speak(b,true))
    }
 }
 // Other carriers can turn a little earlier. Clear the wheel and the
 // wide end of a load before resuming the walk to the next corner.
 function pass(g,dt){
    for(let b of all)if(b.g.group.visible&&hypot(b.u-g.x,b.v-g.z)<3.6){
       if(!inPath(b,g.x,g.z,.244))continue
       const a=b.g.yaw
       const side=(g.x-b.u)*cos(a)-(g.z-b.v)*sin(a)>0?1:-1
       const u=g.x+.473*side*cos(a),v=g.z-.473*side*sin(a)
       if(free(u,v)&&dist(u,v)>.67){
          g.trail=[];g.angle=g.yaw
          return movePerson(g,u,v,1.814,dt)
       }
    }
    return null
 }
 return {tick,under,all,speak,pass,gap}
})()
