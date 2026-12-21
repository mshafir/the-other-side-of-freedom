// We can pass the end of the wharf on either side of the story. No
// errand, new item or journal entry. A trip down here on the next day
// can be awkward if Boston took the liberty of asking about the trip out.
const dryFreight=(()=>{
 const oldSeed=seed;seed=615011
 const o={root:groupAt(S),warps:[],point:new V(),end:new V(),socket:new V(),day:-1,drop:null,work:null}
 makeRack(o);atTheScow(o)
 o.root.visible=false
 const kit=groupAt(o.root)
 const cords=[aFall(kit,-1),aFall(kit,1)]
 const scatter=wharfSoot({base:o.root},.124)
 const shove=shoveTheLoad(o)
 const rise=new V(),end=new T.Quaternion(),direct=new T.Euler(0,0,0,'YXZ')
 const start=new V(),from=new T.Quaternion(),track=new V()
 const seat=new V(),line=new V(),norm=new V()
 const camera=new T.Quaternion(),axis=new T.Quaternion()
 const {x:u,z:v,y:top,hinge}=scaleLanding
 const shift=new V()
 const who=o.kipp
 const short=()=>journey.day===1
 const wants=()=>short()?3:2
 kit.visible=false
 function history(){
   journey.dryGoods??={}
   return journey.dryGoods
 }
 function setup(){
    const entry=journey.dryGoods?.[journey.day]
    o.log=entry
    o.day=journey.day
    o.ranks=short()?[3,2,1]:[1,3,2]
    o.drop=null;o.call=null;o.tried=null;o.nudge=null;o.last=-151
    o.lastShow=-151;o.ignored=false
    layFreight(o)
 }
 function say(...ids){
    sayHere(who,...ids)
    ambientDue=time+10
    o.last=time
 }
 function heard(id){
    if(id==='bblOrder'||id==='bblOther')history()['asked'+journey.day]=true
    if(id==='bblCrow')history().solAsked=true
    if(id==='bblPassage')history().risked=true
    if(id==='bblPlease')history().refused=true
    if(id==='bblCover2')history().covered=true
    if(id==='bblSeen')history().told=true
    if(id==='bblGood')history().thank=true
    if(id==='bblRain'||id==='bblDry')history()['sail'+journey.day]=true
 }
 function speak(){
    if(activity||room||!o.open||currentTalker===who&&listening())return
    const h=history()
    if(o.log){
       if(!h.risked)say('bblPassage','bblTurn','bblSomeday','bblPlease')
       else if(!h.refused)say('bblTurn','bblSomeday','bblPlease')
       else if(!h.covered)say('bblReturn','bblCover','bblCover2')
       else if(!h.thank)say('bblGood')
       else if(!h['sail'+journey.day])say(squall.value.y>.094?'bblRain':'bblDry')
       else o.call=time
       return
    }
    o.call=time
    const app=h.solAsked&&!h.told?['bblSeen']:[]
    if(short())say(...app,h.asked1?'bblSmall':'bblOther')
    else if(h.asked0)say(...app,'bblMiddle')
    else say(...app,'bblCase','bblOrder')
 }
 function signal(a){
    const index=a.hang
    if(index!==null){
       if(a.warning!==a.lastBump&&time-a.lastBump>.238){
          a.warning=a.lastBump
          say(index===0?'bblLeft':'bblRight')
       }else if(time-a.lastBump>4.53&&time-a.tip>6.87&&!listening()){
          a.tip=time
          say(index===0?'bblHardRight':'bblHardLeft')
       }
       return
    }
    if(!a.free||listening())return
    if(a.grab[0]+a.grab[1]>1.3&&a.v[0]+a.v[1]<.053){
       a.idle??=time
       if(time-a.idle>3.73&&time-a.tip>5.46){a.tip=time;say('bblSlack')}
    }else a.idle=null
    const p=.5*(a.s[0]+a.s[1])/o.run
    if(p>.691&&!a.foot){
       a.foot=true
       say(a.v[0]+a.v[1]>1.071?'bblEasy':'bblAtFoot')
    }
 }
 function record(a){
    if(o.log)return
    let impact=a.qEnd>.478?'cloud':a.qEnd>.308?'hoop':'even'
    const angle=-o.run/flourSizes[a.item.i].roll
    o.log=history()[journey.day]={which:a.item.i,impact,angle,snags:a.snags}
    say(impact==='cloud'?'bblCloud':impact==='hoop'?'bblRim':a.snags?'bblSet2':'bblSet')
    // Record on impact, even if the player leaves before the last word.
    if(a.qEnd>.4)rustle(1702,.931,.223,.031)
 }
 function pose(a){
    const {item,t,ready}=a,{body,i}=item
    const {roll}=flourSizes[i]
    const p=smooth((t-.402)/.897)
    const turn=smooth((t-1.126)/.708)
    const travel=.5*(a.s[0]+a.s[1])
    const gamma=Math.asin(clamp((a.s[1]-a.s[0])/.366,-.51,.51))
    const raised=smooth((t-1.314)*1.918)
    const slip=smooth((time-a.free)*3.266)*Number(!!a.free)
    const pitch=o.th*raised
    const shown=smooth((t-1.606)/.496)
    o.bar.rotation.z=-1.631*slip
    norm.set(sin(pitch),cos(pitch),0)
    track.set(cos(pitch),-sin(pitch),0)
    seat.set(u+(hinge-u)*p,top-.008+.046*sin(PI*p),item.v+(v-item.v)*turn)
    seat.addScaledVector(norm,roll).addScaledVector(track,travel)
    const kicked=a.caught?time-a.caught:0
    const wobble=sin(17*kicked)*Math.exp(-4.723*kicked)*a.qEnd*.079
    body.position.copy(seat);body.position.y+=wobble
    body.quaternion.setFromAxisAngle(line.set(0,0,1),-pitch)
    body.quaternion.multiply(axis.setFromAxisAngle(up,gamma-HALF*(1-turn)))
    body.quaternion.multiply(axis.setFromAxisAngle(line.set(0,0,1),-travel/roll))
    item.foot.visible=p<.996;item.foot.position.x=p*.847
    o.buoy.position.copy(body.position).addScaledVector(norm,-roll+.019)
    o.buoy.rotation.z=-pitch
    o.buoy.visible=p>.52
    kit.visible=shown>.006&&kicked<1.711
    if(kit.visible)for(let j=0;j<2;j++)cords[j].move(a,norm,gamma,body,pitch,shown*(1-smooth((kicked-.92)/.686)))
    scatter(o.log?.impact==='cloud'?kicked:-2,{load:body})
    // Step to the edge and then follow the cask with the eyes. The
    // view remains in the world so a worker can still pass on the quay.
    const go=smooth(t/.438)
    const out=smooth((kicked-1.151)/.909)
    const f=clamp(travel/o.run)
    const lurch=prefs.still?0:.025*sin(t*1.84)+.02*gamma-.046*clamp(1-(time-a.lastBump)*4)
    const angle=-(.476+.106*shown-.111*turn-.067*f+.134*(1-shown))
    const angleTo=angle- .126*f+.079*gamma
    const side=clamp(-gamma*.097,-.07,.07)
    const upright=clamp(1.235-C.aspect,0,.679)
    shift.set(152.15-.421*upright,2.731+lurch-.096*f,v+side)
    const lean=smooth((t-1.063)/.913)
    rise.set(u-.923+.999*p,2.449+.079*sin(PI*p),item.v+.027)
    shift.lerpVectors(rise,shift,lean)
    C.position.lerpVectors(start,shift,go)
    camera.setFromEuler(direct.set((-.795-.051*p)*(1-lean)+angleTo*lean,-HALF+.057*(1-lean),0))
    C.quaternion.copy(from).slerp(camera,go)
    shove(item,t,turn)
    if(out>0){
       // Look back to the woman speaking, rather than at an empty rack.
       a.from[2]=Math.atan2(x-who.x,z-who.z)
       a.from[3]=Math.atan2(who.group.position.y+who.h*.78-start.y,dist(who.x,who.z))
       end.setFromEuler(direct.set(a.from[3],a.from[2],0))
       C.position.lerp(start,out)
       C.quaternion.slerp(end,out)
    }
    if(kicked>2.12)endActivity(true)
 }
 function controls(a,dt){
    const hand=holding?(a.hand.x<-.143?-1:a.hand.x>.143?1:0):null
    const all=!!keys.KeyE||hand===0
    const left=all||hand===-1||keys.KeyA||keys.ArrowLeft
    const right=all||hand===1||keys.KeyD||keys.ArrowRight
    if(a.t>a.ready&&!a.free&&(left||right||!listening()||a.t>10.13)){
       a.free=time
       impact(292,.014,.112,.092);cue('thunk',.262,0,1.212)
    }
    for(let t=0;t<dt;t+=1/160)fallStep(a,Math.min(1/160,dt-t),left,right)
    if(a.caught){
       record(a)
       if(!a.hold&&time-a.caught>.994&&left&&right){
          a.hold=true
          converse('bblMore')
       }
       pose(a)
       return
    }
    if(a.free){
       signal(a)
       if(time-a.chafe>.208&&a.v[0]+a.v[1]>.153){
          const n=clamp((a.v[0]+a.v[1])*.75)
          a.chafe=time
          const side=clamp((a.s[1]-a.s[0])*3.73,-1,1)
          rustle(783,.382,.048+.096*n,.014,side)
          if(time-a.creak>.813){a.creak=time;cue('creak',.129*n,side,.657+.371*n)}
       }
    }
    pose(a)
 }
 function take(item){
    if(o.work||activity||o.log||!o.open||inSaddle()||room)return
    const i=item.i
    if(i!==wants()){
       o.nudge={item,at:time}
       cue('thunk',.218,.094,1.436)
       if(short())say('bblMany','bblSmall')
       else say(i===1?'bblOne':'bblThree','bblMiddle')
       o.tried=true
       return
    }
    o.nudge=null
    const was=history().handles
    history().handles=true
    start.copy(C.position);from.copy(C.quaternion)
    const a=o.work={
       kind:'falls',table:true,steer:true,streetAt:who,hand:new T.Vector2(),
       from:[x,z,yaw,pitch],low:crouch,view:false,item,o,
       ready:2.149,idle:null,free:0,tip:-200,caught:0,
       s:[0,0],v:[0,0],grab:[0,0],landed:[null,null],
       slow:+short(),hang:null,snags:0,lastFree:-99,lastBump:-93,chafe:-21,creak:-26,qEnd:0,
       hint:()=>a.hang!=null?(a.hang?'Hold D to pull back on the right rope. Release as soon as the cask straightens.':'Hold A to control the left rope. Let go as soon as the cask runs straight.'):'Hold A for the left rope and D for the right, or click and hold over one hand. Hold E for both. Slow the last roll to spare the flour.',
       onAim(){},useKey(){},
       onStart(){
          cue('thunk',.219,0,.824,.407)
          cue('creak',.268,.04,.64,.553)
          say('bblRope',...(was?[]:['bblRope2']))
       },
       onEnd(){
          kit.visible=o.buoy.visible=false
          o.work=null
          scatter(-3);shove(null,-2)
          if(!a.caught){o.drop=null;say('bblQuit')}
          layFreight(o)
          o.last=time
       },
       tick(dt){controls(a,dt)}
    }
    startActivity(a)
 }
 function update(dt){
    o.delta=dt
    const near=!inPrologue&&phase<2&&dist(u,v)<(quality?103:71)
    o.root.visible=near
    who.group.visible=false
    if(!near)return
    o.open=!phase&&journey.day!==2
    if(!o.work&&(o.day!==journey.day||o.log!==journey.dryGoods?.[journey.day]))setup()
    landingRig(o)
    if(o.work)return
    kit.visible=o.buoy.visible=false
    layFreight(o)
    if(!o.open)return
    if(o.nudge){
       const a=time-o.nudge.at
       if(a<.81&&a>=0){
          o.nudge.item.body.position.x+=.038*sin(PI*a/.81)
          o.nudge.item.body.rotateZ(.19*sin(PI*a/.81))
       }else o.nudge=null
    }
    if(room||activity||tailWatch||rowTask||transition||inSaddle()||journey.rest)return
    if((roleOf(voiceId)==='kipp'||String(voiceId).startsWith('bbl')&&currentTalker===who)&&dist(u,v)>15){
       leaveCaller('kipp',dist(u,v));o.call=null
    }
    if(dist(u,v)<8.311){
       const spoken=history()['asked'+journey.day]
       if(!listening()&&!o.log&&time-o.last>8&&time>ambientDue&&journey.session>8&&!escortActive()&&!watching){
          if(!o.call&&!spoken){
             o.call=time
             say('bblHere','bblWait',...(short()?['bblOther']:['bblCase','bblOrder']))
          }else if(o.tried&&!o.ignored&&dist(u,v)<3.19){
             o.ignored=true;say(short()?'bblSmall':'bblMiddle')
          }
       }
       if(dist(who.x,who.z)<7.833&&!(listening()&&currentTalker===who))
          reachPerson(who.x,who.group.position.y+1.369,who.z,.596,speak)
    }
    if(dist(u,v)>2.67||o.log)return
    for(let item of o.casks){
       if(dist(u,item.v)>2.568)continue
       reach(u-.329,item.body.position.y,item.v,.246,()=>take(item))
       contacts[contacts.length-1].bearing=true
       reach(u+.034,item.body.position.y+.175,item.v,.212,()=>take(item))
    }
 }
 seed=oldSeed
 return {update,heard,speak,info:o,request:wants}
})()
