// Boston picks a shell off the actual cart, and can see it tumbling out
// of his hand, ringing the wicker or rolling on the road. The other end
// of the bet is the live, moving mouth of Luke's basket.
function throwShell(k){
 const {set,nan,luke,opening,creel,hand,near,cuff,shell,tossed,eat,tossAside,aside,tellNews,newsKey}=k
 const {u,v,lunch,pick}=set,remember=journey.comments
 const start=C.position.clone(),az=yaw,el=pitch
 const ax=u+1.249,az0=v+.317,head=new V(ax,underfoot(ax,az0)+1.59,az0)
 const toward=()=>Math.atan2(ax-opening.x,az0-opening.z)
 const elevation=()=>Math.atan2(opening.y-head.y,hypot(opening.x-ax,opening.z-az0))
 const point=new V(),rotation=new T.Quaternion(),turn=new T.Euler(0,0,0,'YXZ')
 const nearTurn=new T.Quaternion(),nearPlace=new V(),off=new V(),daze=new V()
 const a={kind:'shells',interact:true,view:true,streetAt:nan,from:[ax,az0,az,el],ready:false,
    hits:0,dropped:0,since:0,mode:'take',across:time,again:!!remember.bayRound,first:true,
    hint(){
      const distance=['A short tap reaches the near basket.','Hold until your arm draws back, then release.','Lead him. Throw where he’ll be in a second.'][a.hits]
      return distance?'Point at the open basket. Click or use E or Q. '+distance+' Space to leave.':'Hear them out.'
    },
    useKey:windUp,key(code){if(code==='KeyQ')windUp()},
    onStart(){near.visible=true;retrieve(eat)},
    onEnd(done){
      if(!done&&a.hits<3)queue=queue.filter(i=>!/^bay/.test(i))
      a.from[2]=yaw;a.from[3]=pitch
      near.visible=false;pick.g.visible=true
      tossed.soft.scale.set(1,1,1)
      aside()
    },tick}
 let intro=0,slot,board,heft=0,reachEnd,lookTo,tip=false
 let flight=null,doneTurning=false
 const period=()=>time-a.since
 const advanceTo=mode=>{a.mode=mode;a.since=time}
 const bell=(cueId,volume=.276,variation=.041)=>cue(cueId,volume,soundPlace(luke.x,luke.z),1+(Math.random()-.5)*variation)
 function words(...ids){
    // If Boston keeps trying don't play stale advice after the next
    // attempt. Let the current line finish and keep the first exchange.
    const reply=ids.filter(i=>!recentlySaid(i,12))
    if(!reply.length)return
    queue=queue.filter(n=>!['bayWide','bayAft','bayLong','bayFast','bayBad','bayFar','bayHere','bayStop'].includes(n))
    converse(...reply)
 }
 function retrieve(taste){
    advanceTo('take')
    slot=taste?lunch:pick
    slot.g.getWorldPosition(nearPlace)
    slot.g.getWorldQuaternion(nearTurn)
    slot.g.visible=false
    shell.visible=true;heft=0;board=false
    hand.visible=true
    tossed.soft.visible=tossed.fluid.visible=taste
    tossed.soft.scale.set(1,1,1)
    const distance=hypot(ax-nearPlace.x,az0-nearPlace.z)
    reachEnd=a.first?.734:.345
    lookTo=Math.atan2(ax-nearPlace.x,az0-nearPlace.z)
    intro=Math.atan2(nearPlace.y-head.y,distance)
    if(a.first){
       const atCart=id=>['oyster','lime'].includes(roleOf(id))||id==='bayMe'
       if(listening()&&!atCart(voiceId)&&!queue.some(atCart))hush()
       if(taste){
         if(!recentlySaid('bayTry',16)&&!recentlySaid('baySip',14))converse('baySip')
       }else if(!remember.bayRound&&!recentlySaid('bayMan',20))converse('bayMan')
       else if(remember.bayRound&&!recentlySaid('bayBench',20))converse('bayBench')
    }
 }
 function camera(){
    const t=period(),startTurn=reachEnd+(slot===lunch?1.581:.399)
    if(a.first&&!doneTurning){
       const step=smooth(t/(reachEnd*.913)),lift=smooth((t-reachEnd)/.423)
       const find=smooth((t-startTurn)/.686)
       C.position.copy(start).lerp(head,step)
       C.position.lerp(nearPlace,.316*step*(1-lift))
       C.position.y-=.064*step*(1-lift)
       yaw=az+normTurn(lookTo-az)*step+normTurn(toward()-lookTo)*find
       pitch=el+(intro-el)*step+(-.287-intro)*lift+(elevation()+.287)*find
       if(find>=1)doneTurning=true
    }else{
       const heading=toward()
       // Don't yank the camera back to the cart between shots.
       yaw=heading+clamp(normTurn(yaw-heading),-.771,.771)
       pitch=clamp(pitch,-.614,.279)
       C.position.copy(head)
       C.position.y-=.061*(a.mode==='take'?sin(PI*smooth(t/.69)):0)
    }
    x=C.position.x;z=C.position.z;eye=C.position.y
    C.rotation.set(pitch,yaw,0)
 }
 function pose(x,y,z,tip=0,tuck=0){
    point.copy(fromEyes(x,y,z))
    rotation.setFromEuler(turn.set(.074+tip,yaw-.469+.252*tip,.147-tuck*.493))
 }
 function grasp(attach=1,opening=0){
    hand.quaternion.copy(rotation)
    hand.rotateY(-.063)
    hand.rotateX(.056-.25*opening)
    hand.rotateZ(-.217+.271*opening)
    hand.position.set(.032,-.037,.067).applyQuaternion(rotation).add(point)
    if(attach<1)hand.position.lerp(fromEyes(.341,-.51,.048),1-attach)
    hand.userData.tuck.value=.654-.516*opening
    sleeveToElbow(hand,cuff,fromEyes(.32,-.391,.107),.503,2.18)
 }
 function inHand(){
    shell.position.copy(point);shell.quaternion.copy(rotation)
 }
 function offer(){
    if(a.first){
       if(!remember.bayRound||eat)converse('bayNow')
    }
    a.first=false
    advanceTo('wait')
 }
 function take(){
    const t=period(),bite=slot===lunch,d=t-reachEnd
    const raise=smooth(d/(bite?.664:.428))
    const show=bite?raise*(1-smooth((d-1.358)/.511)):0
    const drink=bite?smooth((d-.768)/.438)*(1-smooth((d-1.241)/.377)):0
    pose(.203-.201*show,-.149+.125*show-.054*drink,-.448+.181*show+.166*drink,.652*drink)
    point.lerp(nearPlace,1-raise)
    point.y+=.051*sin(PI*raise)
    rotation.slerp(nearTurn,1-raise)
    inHand()
    grasp(smooth((t-.038)/(reachEnd-.058)),.39*(1-smooth(t/reachEnd)))
    if(t>=reachEnd&&!board){
       board=true
       cue(bite?'shellTip':alternateCue('rattle',3),.153,.242,1.157)
    }
    if(bite&&d>.923){
       const down=smooth((d-.923)/.243)
       tossed.soft.scale.set(1-.916*down,1-.874*down,1-.96*down)
       tossed.fluid.visible=down<.452
       tossed.soft.visible=down<.968
       if(!tip){
          tip=true
          converse('bayGone')
          cue('drip2',.317,.011,.82);rustle(501,.195,.082,.147,.049)
       }
    }
    if(slot===pick&&raise>.767)pick.g.visible=true
    if(!a.first&&raise>=1||a.first&&doneTurning)offer()
 }
 function windUp(){
    if(a.mode!=='wait')return
    if(!a.ready){if(!listening())words('bayFast');return}
    queue=queue.filter(n=>n!=='bayNow'&&n!=='bayBack'&&n!=='bayWalk'&&n!=='bayNo'&&n!=='baySneak')
    advanceTo('pull')
 }
 function poised(){
    const t=period()
    if(a.mode==='pull'){
       heft=clamp((t-.151)/.653)
       if(!holding&&!keys.KeyE&&!keys.KeyQ)advanceTo('release')
    }
    const slack=.003*sin(time*4.175)
    const tension=smooth(heft)
    const flick=a.mode==='release'?smooth(period()/.151):0
    pose(.203+.061*tension-(.112+.061*tension)*flick,
      -.149+.026*tension+slack+(.19-.026*tension)*flick,
      -.448+.107*tension-(.146+.107*tension)*flick,.106*tension-.224*flick,tension-flick)
    inHand();grasp(1,flick*.719)
    if(flick>=1)send()
 }
 function send(){
    const far=clamp(4.585+pitch*3.627+heft*2.554,2.367,8.428)
    const span=.497+far*.0192+heft*.371+Math.max(0,pitch)*.47
    const end=new V(ax-sin(yaw)*far,opening.y,az0-cos(yaw)*far)
    const velocity=end.clone().sub(point).divideScalar(span)
    velocity.y+=4.905*span
    flight={p:point.clone(),q:rotation.clone(),velocity,dt:0,touched:false,
       far,span,goal:end,rim:false,twist:.46+.376*heft}
    advanceTo('fly')
    rustle(778,.198,.076,.098,.245)
    cue('shellTip',.079,.23,1.417)
 }

 function miss(p){
    const lost=tossAside()
    lost.visible=true;lost.position.copy(p)
    lost.position.y=underfoot(p.x,p.z)+.031
    lost.rotation.set(.075,flight.far*2.83,.097)
    lost.scale.setScalar(1.187)
    bell(alternateCue('rattle',3),.152,.483)
    cue('thunk',.112,soundPlace(p.x,p.z),1.375)
    a.dropped++
    shell.visible=false
    const short=hypot(ax-opening.x,az0-opening.z)-flight.far
    const steer=normTurn(toward()-yaw)
    const hints=flight.rim?['bayLip']:a.dropped%6===0?['bayStop']:
       abs(steer)*flight.far>.569?a.hits===2?['bayHere','bayWide']:['bayWide']:
       short>.51?(heft<.05?['bayBad','bayAft']:['bayAft']):short<-.883?['bayLong','bayFar']:['bayFar']
    if(queue.length===0)words(hints.find(id=>!recentlySaid(id,18))||hints[0])
    a.last=flight.rim?'rim':short>.51?'short':short<-.883?'long':'wide'
    advanceTo('empty')
 }
 function intoBasket(r){
    a.last='in';a.hits++;a.ready=false;a.caught=time
    flight.pocket=creel.worldToLocal(shell.position.clone())
    bell(r<.7?'shellBed':'shellRain',.331,.17)
    if(a.hits===1)words(r<.331&&remember.bayRound?'bayBest':r>.825?'bayRattle':'bayYes','bayBack')
    else if(a.hits===2){
       a.across=time
       if(remember.bayRound)words('bayWalk')
       else words('bayWalk','bayNo','baySneak')
    }else{
       const repeat=!!remember.bayRound&&remember.bayLast===newsKey()
       remember.bayRound=(remember.bayRound||0)+1;remember.bayLast=newsKey()
       if(repeat)words('bayGood','bayWork','bayWork2')
       else converse('bayFair',...tellNews())
       a.endAt=time+.936
    }
    advanceTo('caught')
 }
 function fly(dt){
    const t=period()
    const f=flight,p=f.p,w=f.velocity
    const wave=smooth(t/.304)
    pose(.091-.082*wave,.041+.053*sin(wave*PI),-.594+.276*wave,-.224-.131*wave,-1)
    grasp(1-wave,1)
    hand.visible=wave<.978
    // Test every descent through the actual rim height, even when a slow
    // machine jumps through it in one frame. Predict no future catches.
    let remain=t-f.dt
    while(remain>1e-7){
       const slice=Math.min(.012,remain),old=p.y
       remain-=slice;f.dt+=slice
       p.addScaledVector(w,slice)
       p.y-=4.905*slice*slice
       w.y-=9.81*slice
       if(!f.touched&&w.y<0&&old>=opening.y&&p.y<=opening.y){
          f.touched=true
          const slip=(opening.y-p.y)/(old-p.y)
          off.copy(p).addScaledVector(w,-slice*slip)
          off.y=opening.y
          creel.worldToLocal(daze.copy(off))
          const r=hypot(daze.x/.421,daze.z/.343)
          if(r<=1){
             shell.position.copy(off)
             return intoBasket(r)
          }
          if(r<1.264){
             f.rim=true
             bell('shellTip',.39)
             bell(alternateCue('rattle',3),.184)
             w.set(daze.x*5.2,1.16,.942+Math.max(.04,daze.z)*5.2)
             w.applyQuaternion(creel.quaternion)
             f.twist*=1.716
          }
       }
       if(p.y<1.38+luke.group.position.y&&hypot(p.x-luke.x,p.z-luke.z)<.278){
          w.x=1.667*(p.x>luke.x?1:-1);w.z=1.092
       }
       if(p.y<underfoot(p.x,p.z)+.043||f.dt>2.12)return miss(p)
    }
    shell.position.copy(p);shell.quaternion.copy(f.q)
    shell.rotateY(t*13.41);shell.rotateX(t*11.177*f.twist)
 }
 function tick(dt){
    camera()
    if(a.mode==='take')take()
    else if(a.mode==='fly')fly(dt)
    else if(a.mode==='empty'){
       if(period()>.259)retrieve(false)
    }else if(a.mode==='caught'){
       const p=smooth(period()/.206),f=flight.pocket
       point.copy(f).multiplyScalar(1-.612*p)
       point.y=f.y+(.203-f.y)*p
       shell.position.copy(creel.localToWorld(point))
       hand.visible=false
       if(p>=1)shell.visible=false
       if(!a.endAt&&period()>.562)retrieve(false)
    }else poised()
    const can=a.mode==='wait'&&a.ready
    if(can&&!listening()&&period()>4&&!remember.bayMan){
       remember.bayMan=true
       converse('bayWhose','bayBurn')
    }
    $('aim').hidden=!(can||a.mode==='pull')
    if(can)action=windUp
    $('stance').textContent=!a.endAt&&(can&&period()>4||a.mode==='pull'&&a.hits===1&&heft<1)?
        a.hits?'Hold E or Q   ·   Release':'Tap E or Q':''
 }
 startActivity(a)
}
