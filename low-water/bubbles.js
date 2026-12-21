// Two different uses for one piece of wood. Handling the three ends is
// also how Davy teaches the game with his cap. No inventory or price list.
const atTheRack=new WeakMap()
function tryStaves({u,y,v,g,davy,task,root,c,display,say,work,wind,a:b,soap,cap,order,place,offcut,returned,finish}){
 if(!atTheRack.has(root))atTheRack.set(root,{
   pinch:handOnTable(root,{reach:.436,behind:.821,fromBelow:true}),
   finger:handOnTable(root,{point:true,reach:.5,behind:.89,fromBelow:true}),
   left:tableArm(root,'palm',true),right:tableArm(root,'palm')
 })
 const {pinch,finger,left,right}=atTheRack.get(root)
 const {wood,short,button,trough}=b
 const a={...task,kind:'oak',table:true,parts:[],hand:new T.Vector2(),pointer:new V(),low:crouch,
   from:[x,z,yaw,pitch],streetAt:g,onStart,tick:frame,onAim:aim,useKey,key,undo,hint,report,onEnd,
   catching:0,caught:new V(),testHit}
 const eye=new V().copy(C.position).sub(root.position),look=C.quaternion.clone()
 const pos=new V(),q=new T.Quaternion(),angles=new T.Euler(0,0,0,'YXZ')
 const point=new V(),elbow=new V(),grip=new V(),p=new V(),start=new V(),end=new V(),line=new V()
 const mouth=new V(),tip=new V(),rotation=new T.Quaternion(),bearing=new T.Quaternion()
 const heart=new V(-.106,.237,.264),palm=new V(.145,.239,.272)
 const playAgain=!!c.kegDone
 let mode='rack',began=0,shifted=-2,slot=0,i=0,hand=0,quill=null
 let bearingY=0,up=0,desired=0,lift=0,blown=0,twice=0,failed=0
 let hit=false,touch=false,winners=0,tease=false,awkward=0,nextAir=0
 let ran=false,hop=0,paid=false,firstTime=!c.kegTrials
 let deck=-1,timed=false
 const indicating=new V()
 const t=()=>a.t-began
 const pressed=()=>holding||keys.KeyE
 const active=()=>a===activity&&!a.endAt
 const free=()=>mode==='rack'||mode==='judge'||mode==='choice'
 const flight=()=>mode==='ready'||mode==='blow'||mode==='away'
 const trial=()=>c.kegTrials||0
 const tried=n=>!!(trial()&(1<<n))
 let offerAt=-1
 const card=m=>{mode=m;began=a.t;shifted=a.t;action=null;a.hover=null;a.until=0;timed=false}
 const save=()=>saveWalk(true)
 function resetHands(){pinch.off();finger.off();left.off();right.off()}
 function onStart(){
   document.body.classList.add('atbench')
   display()
   if(playAgain){
      if(!c.kegWager){
         c.kegWager=true
         say('oaDavy','oaOld','oaOld2','oaThere')
      }else say(c.kegFly?'oaStay':'oaThere')
      take(order.indexOf(0),true)
   }else if(c.kegPick)present(true)
   else if(trial()===7)ask(true)
   else{
      if(!c.kegSaid){
         c.kegSaid=true;say('oaCut','oaAir')
      }else say(trial()?'oaStill':'oaLift')
      select(order.findIndex(n=>!tried(n)))
   }
   frame(.001)
 }
 function onEnd(){
   if(!c.kegDone&&trial()&&!listening()&&!transition&&!c.kegLeave){c.kegLeave=true;say('oaLeave')}
   resetHands();soap.clear();finish()
 }
 function hint(){
   switch(mode){
    case 'rack':return 'Choose an offcut above a long stave. Click it, or use A and D then E. Try all three.'
    case 'hold':return 'Look at the grain in the end. Click or use E to wet the other end in the bowl.'
    case 'ready':
    case 'blow':return (playAgain?'Turn left toward the red cap. ':'')+'Aim with the mouse or WASD. Hold E or a click to blow. Release before the bubble breaks.'
    case 'away':return 'Click the bubble to pop it, or see how far it goes.'
    case 'judge':return 'Pick up the long stave you would trust with vinegar. A and D move your hand. E lifts it.'
    case 'study':return i===2?'Click or press E to pass the stave to Adrian.':'Click or press E to set it back down.'
    case 'choice':return 'Offer the button in your left hand, or put the wood in your right hand back. Click the hand you want, or use A or D then E.'
    case 'reply':return 'Listen to Adrian. Step back with Space when you are ready.'
    default:return 'Press Space if you want to step away.'
   }
 }
 function report(){return {mode,age:t(),slot,i,bit:trial(),angle:bearingY,up,desired,lift,blown,hit,touch,wind:wind(),
   fly:c.kegFly,done:c.kegDone,hover:a.hover?.name,choice:hand,tip:tip.toArray(),cap:cap.toArray(),
   shots:soap.bubbles.filter(k=>k.mesh.visible).map(k=>[...k.p.toArray(),k.r,k.t])}}
 function select(n){
   slot=(n+3)%3
   if(mode==='choice')point.copy(slot?palm:heart)
   else point.set(place(slot),mode==='rack'?.086:.065,mode==='rack'?.312:.053)
   point.add(root.position).project(C)
   if(isFinite(point.x)&&isFinite(point.y))a.hand.set(clamp(point.x,-.96,.96),clamp(point.y,-.96,.96))
   deck=slot
   if(mode==='choice')hand=slot
 }
 for(let n=0;n<3;n++){
    a.area('try'+n,place(n),.082,.104,.095,.425,()=>take(n),()=>mode==='rack').n=n
    a.area('long'+n,place(n),.059,.05,.095,.454,()=>choose(n),()=>mode==='judge').n=n
 }
 a.area('brass',heart.x,heart.y,heart.z,.154,.184,()=>decide(true),()=>mode==='choice').n=0
 a.area('plain',palm.x,palm.y,palm.z,.156,.184,()=>decide(false),()=>mode==='choice').n=1
 function aim(){
   if(!active())return
   if(!free()){
      $('finger').hidden=true;action=press
      if(mode==='ready'||mode==='blow'){
         desired=-1.33*a.hand.x+.136
         lift=a.hand.y*.429
      }
      return
   }
   deck=-1
   a.workY=mode==='choice'?.277:.078
   benchHit(a)
   if(a.hover){
      slot=a.hover.n
      if(mode==='choice')hand=slot
   }
 }
 function key(code){
   if(!free())return
   if(['KeyD','KeyA','ArrowRight','ArrowLeft'].includes(code)){
      const dir=code==='KeyD'||code==='ArrowRight'?1:-1
      select(mode==='choice'?(dir>0?1:0):slot+dir)
      rustle(913,.083,.017)
   }
 }
 function useKey(){
   if(!active())return
   if(mode==='rack')take(slot)
   else if(mode==='judge')choose(slot)
   else if(mode==='choice')decide(hand===0)
   else press()
 }
 function undo(){
   if(mode==='hold'&&!playAgain)down()
   else if(mode==='study'&&i!==2)restore()
 }
 function press(){
   if(!active())return
   if(mode==='hold')dip()
   else if(mode==='ready'){
      card('blow');blown=0;nextAir=0
   }else if(mode==='away'){
      const f=soap.find(a.hand)
      if(f&&f.from){
         soap.pop(f);touch=true
         if(!hit&&!tease){tease=true;say('oaTouch')}
      }
   }else if(mode==='study')restore()
 }
 function clack(high=false){
   const n=high?488:261
   note(n,n*.62,.091,.031);rustle(932,.149,.031)
 }
 function take(n,ready=false){
    if(!ready&&(mode!=='rack'||a.t<.285))return
    i=order[n];slot=n
    offcut(i,start)
    card(ready?'dip':'lift')
    rustle(1014,.237,.038)
    hit=touch=false
    if(!ready){
      if(!c.kegWet){c.kegWet=true;say('oaDab')}
      else if(!c.kegJoke){c.kegJoke=true;say('oaKeep','oaHard')}
      else if(tried(i))say('oaFresh')
    }
 }
 function dip(){
    start.copy(short[i].position)
    rotation.copy(short[i].quaternion)
    card('dip')
    clack(true)
 }
 function ready(){
    card('ready')
    if(!ran){
       if(playAgain){desired=.394;lift=.093}
       else{desired=.039;lift=.038}
       ran=true
    }
    a.hand.set((.136-desired)/1.33,lift/.429)
    if(!c.kegBreath){c.kegBreath=true;say('oaSlow','oaCap')}
 }
 function down(){
    card('down')
    start.copy(short[i].position)
    rotation.copy(short[i].quaternion)
    end.copy(offcut(i,p))
 }
 function judgeNext(){
    if(trial()===7){ask();return}
    if(trial()&&!c.kegTry){c.kegTry=true;say('oaTry')}
    else if(trial()&&(trial()&(trial()-1)))say('oaPass')
    let n=slot
    do n=(n+1)%3;while(tried(order[n]))
    card('rack');select(n)
 }
 function ask(again=false){
   card('judge')
   if(again)say('oaJob','oaJob3','oaClose')
   else say('oaBits','oaJob','oaJob2','oaJob3','oaJob4')
   select(0)
 }
 function choose(n){
   if(mode!=='judge'||t()<.22)return
   i=order[n];slot=n
   card('raise');returned(i,start)
   clack()
   if(i===2){
      say('oaChosen','oaInside','oaInside2','oaInside3','oaMaking')
   }else if((c.kegWrong||0)&(1<<i))say('oaBetter')
   else{
      c.kegWrong=(c.kegWrong||0)|(1<<i)
      if(i===1)say('oaSap','oaSap2','oaSap3')
      else say('oaBroke','oaBad','oaBad2','oaBad3')
   }
 }
 function restore(){
   if(mode!=='study')return
   card('return')
   start.copy(wood[i].position);rotation.copy(wood[i].quaternion)
   returned(i,end)
   if(i===2){c.kegPick=true;save()}
 }
 function present(again=false){
   i=0;card('bring');offcut(i,start)
   if(again)say('oaJar','oaJar2')
   else say('oaRight','oaJar','oaJar2')
 }
 function decide(offer){
   if(mode!=='choice'||t()<.218)return
   card('reply');paid=offer
   c.kegPaid=offer;c.kegDone=true;c.kegVisit=journey.day
   save()
   start.copy(button.position);end.copy(short[0].position)
   if(offer)say('oaPay','oaPay2','oaPay3','oaPay4','oaPay5','oaPay6','oaPay7','oaLoad','oaLoad2','oaLoad3','oaHalf','oaHalf2','oaHalf3','oaBack')
   else say('oaQuiet','oaQuiet2','oaQuiet3')
 }

 // Wetting the *end* of a piece puts a film over the open vessels.
 // Red oak makes the biggest bubble, damp sapwood often makes two little
 // ones and a plugged piece of heartwood resists even a hard breath.
 function remember(){
    c.kegTrials=trial()|1<<i
    save()
 }
 function blow(){
    if(!pressed()&&t()<.213){
       if(!c.kegSmall){say('oaEarly');c.kegSmall=true}
       if(quill)soap.pop(quill,false)
       quill=null;ready()
       return
    }
    if(t()>nextAir){
       nextAir=t()+.143
       rustle(i===2?475:983,.259,.018+.021*clamp(t()))
    }
    if(i===2){
       if(!pressed()||t()>.938){
          if(tried(i)&&!c.kegTaste){c.kegTaste=true;say('oaLong','oaLong2')}
          else if(tried(i))say('oaBreath')
          else if((trial()&3)===3)say('oaSound','oaSound2','oaJudge')
          else say('oaLimp','oaLimp2','oaLimp3','oaJudge')
          soap.droplet(tip,.011,4,.233)
          remember();card('empty')
       }
       return
    }
    const limit=i===1?1.396:1.751
    blown=clamp(t()/limit)
    const r=.005+(.084-.043*i)*Math.sqrt(blown)
    if(!quill){
       quill=soap.shoot(tip,p.set(0,0,0),r,3.134)
       quill.kept=true
    }
    quill.p.copy(tip).addScaledVector(line,r*.94)
    quill.mesh.scale.setScalar(quill.r=r)
    if(t()>limit){
       soap.pop(quill);quill=null;card('burst')
       if(!c.kegPopped){
          c.kegPopped=true;say('oaBurst','oaBurst2','oaBurst3')
       }else if(++failed%2===0)say('oaCap')
       else if(failed===1)say('oaRight2')
       return
    }
    if(pressed())return
    const speed=(1.199+blown*.728)*(i===1?.827:1)
    const direction=quill.v.set(-sin(bearingY)*cos(up),sin(up)-.083,-cos(bearingY)*cos(up))
    direction.multiplyScalar(speed)
    quill.kept=false;quill.from='stick'
    if(i===1){
       const second=soap.shoot(tip,p.copy(direction).multiplyScalar(.76),.024,2.833,'small')
       second.v.y-=.098;second.v.x-=.227
       if(!tried(i))say('oaJump')
    }else if(!tried(i)){
       if(firstTime)say('oaLoose','oaRound')
       else say('oaSpit')
    }
    hit=touch=false
    quill=null
    remember()
    card('away')
 }
 function testHit(f){
    if(f.kept||f.t<.161)return
    const b=f.p
    if(b.y<.048&&abs(b.z)<.51){soap.pop(f,true);touch=true;return}
    const dx=b.x+.791,dz=b.z+.856
    const r=hypot(dx,dz)
    if(r<.64&&b.y<.566&&b.y>.117){
       const reach=clamp((.641-r)*3.278)
       if(a.catching<reach){
          a.catching=reach
          a.caught.set(-.799+clamp(dx,-.395,.413),b.y,-.827+clamp(dz,.139,.46))
          hop=.335
       }
       if(r<.328&&!hit&&!touch){
          soap.pop(f);touch=true
          if(!c.kegCaught){c.kegCaught=true;say('oaCatch')}
          else if(twice++%2===0)say('oaGig')
          return
       }
    }
    const h=b.y-cap.y,d=hypot(b.x-cap.x,b.z-cap.z)
    if(d<.119+f.r&&h<-.031){soap.pop(f);touch=true;return}
    if(d<.263+f.r&&h>-.039&&h<.459&&!hit){
       hit=true;c.kegFly=true;save()
       if(++winners===1)say('oaHigh',playAgain?'oaHigh2':'oaWool')
       else say(winners===2?'oaOver':'oaLaugh')
       f.from=''
    }
 }
 // Panel, sample and bowl share the same space, even while the player
 // leans over to look into the pores. Interpolate the eye, not the world.
 function view(dt){
   const f=t()
   let d,rate=6.616
   let fov=69.5,aspect=1.534,scale=1.012,xx=-.204,yy=.061,zz=.127,tilt=-.847,distance=.718,heading=0
   if(mode==='hold'||mode==='lift'){
      fov=32;xx=-.158;yy=.241;zz=.365;tilt=-.263;distance=.293;rate=6.412
      if(mode==='lift'){
         const begin=1-smooth((f-.187)/.491)
         distance+=.358*begin
         xx+=begin*(.073+place(slot)*.462)
         zz-=begin*.244;yy-=begin*.178
         fov+=begin*26;tilt-=begin*.416
      }
   }else if(mode==='dip'){
      xx=.202;yy=.149;zz=.121;distance=.489;tilt=-.642;fov=48
   }else if(flight()||mode==='burst'||mode==='empty'||mode==='lips'){
      fov=63;aspect=1.247;scale=1
      xx=.021;yy=.632;zz=.588;distance=0
      heading=bearingY;tilt=up-.033;rate=10.417
      if(mode==='empty')tilt-=.157*sin(f*5.52)
   }else if(mode==='raise'||mode==='study'){
      fov=43;xx=-.129;yy=.256;zz=.338;tilt=-.258;distance=.247
      if(mode==='raise')distance+=.31*(1-smooth(f*2.31))
   }else if(mode==='bring'||mode==='choice'||mode==='reply'&&!paid){
      fov=52;xx=0;yy=.241;zz=.244;tilt=-1.047;distance=.357
      if(mode==='reply'){yy-=.146*smooth(f);zz-=.192*smooth(f);distance+=.526*smooth(f)}
   }else if(mode==='reply'){
      fov=55;aspect=1.092;scale=1
      xx=.116;yy=.652;zz=.568;distance=0;tilt=-.083;heading=-1.446
      const davy=voiceId==='oaHalf'||voiceId==='oaHalf2'
      if(davy){heading=.491;tilt=-.202;rate=2.32}
      else if(voiceId==='oaHalf3'||voiceId==='oaBack')rate=2.81
   }
   if(prefs.still)rate=23
   const k=1-Math.exp(-rate*dt)
   const prev=C.fov
   d=tableScale(a,aspect,fov,scale)
   C.fov=prev+(C.fov-prev)*k
   C.updateProjectionMatrix()
   q.setFromEuler(angles.set(tilt,heading,0))
   eye.lerp(pos.set(0,0,distance*d).applyQuaternion(q).add(p.set(xx,yy,zz)),k)
   look.slerp(q,k)
   C.position.copy(root.position).add(eye)
   C.quaternion.copy(look)
   C.updateMatrixWorld(true)
 }
 function stick(m,xx,yy,zz,tilt,bearing,roll){
    const s=short[i]
    s.position.lerpVectors(start,p.set(xx,yy,zz),m)
    s.quaternion.copy(rotation).slerp(q.setFromEuler(angles.set(tilt,bearing,roll)),m)
 }
 function holdStick(weight=1,yaw=0,tilt=.16,roll=0,dist=.075){
    const s=short[i]
    point.set(.006,-.004,-dist).applyQuaternion(s.quaternion).add(s.position)
    pinch.show(point,weight,.771,roll,.072,yaw,tilt)
 }
 function frame(dt){
    resetHands()
    const s=short[i],f=t()
    const sx=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)
    const sy=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)
    if((sx||sy)&&(mode==='ready'||mode==='blow')){
       desired=clamp(desired+sx*dt*.937,-1.093,1.467)
       lift=clamp(lift+sy*dt*.428,-.424,.424)
       a.hand.set((.136-desired)/1.33,lift/.429)
    }
    const rate=1-Math.exp(-10.492*dt)
    bearingY+=(desired-bearingY)*rate
    up+=(lift-up)*rate
    view(dt)
    if(free()){
       if(deck>=0)select(slot)
       a.workY=mode==='choice'?.26:.076
       benchHit(a)
       if(a.hover&&deck<0){slot=a.hover.n;if(mode==='choice')hand=slot}
       if(mode!=='choice'){
          const side=place(slot)
          const height=.096+.008*sin(time*2.93)
          const diff=mode==='rack'?.339:.103
          const depth=clamp(a.pointer.z,diff-.161,diff+.11)
          // Wait for the eye to settle before tracing the grain.
          // Draw back before switching from a fingertip to a grip.
          const here=(deck>=0||a.hover)&&a.t>.456&&f>.156
          if(here)indicating.set(side+.022,height,depth)
          finger.indicate(here?indicating:null,.07,.075,.315,.088)
          if(f>10.3&&!timed&&!listening()){
             if(mode==='judge')say('oaClose')
             else if(!trial())say('oaLift')
             else if(trial()!==7&&!c.kegMore){c.kegMore=true;say('oaMore')}
             timed=true
          }
       }
    }else{
       $('finger').hidden=true
       action=press
    }
    if(mode==='lift'||mode==='hold'){
       if(mode==='lift'&&f<.091)rotation.copy(s.quaternion)
       if(mode==='lift'&&f<.275)finger.indicate(null,.07,.075,.315,.088)
       const k=mode==='hold'?1:smooth((f-.429)/.352)
       stick(k,-.176,.233,.368,-.26-.105*a.hand.y,-.166*a.hand.x,.131*sin(.794*time))
       s.position.y+=.045*sin(PI*k)
       if(mode==='hold'||f>=.275)holdStick(mode==='hold'?1:clamp((f-.263)/.197),.144,.38,.287)
       if(mode==='lift'&&f>.788)card('hold')
       if(mode==='hold'&&!timed&&f>6.6&&!listening()){timed=true;say('oaDab')}
    }else if(mode==='dip'){
       const k=smooth(f*1.846)
       const y=.296-.097*smooth((f-.408)*4.584)
       stick(k,.232,y,.106,-1.523,.04,0)
       holdStick(.996*smooth((a.t-.232)/.277),.159,.21,-.177,.046)
       if(f>.582&&!timed){timed=true;trough.ripple()}
       if(f>.711){
          soap.droplet(p.set(.232,.091,.106),.022,7,.468)
          if(!c.kegTip){c.kegTip=true;say('oaDab2')}
          start.copy(s.position);rotation.copy(s.quaternion);card('lips')
       }
    }else if(mode==='lips'||flight()||mode==='empty'||mode==='burst'){
       const k=mode==='lips'?smooth((f-.023)*2.315):1
       const tilt=mode==='away'?smooth(f*2.426):mode==='burst'?smooth(f*4.482)*.62:0
       mouth.set(.028,-.082-.245*tilt,-.027-.067*tilt).applyQuaternion(look).add(eye)
       bearing.setFromEuler(angles.set(.374-.539*tilt,.218,0)).premultiply(look)
       s.position.lerpVectors(start,mouth,k)
       s.quaternion.copy(rotation).slerp(bearing,k)
       line.set(0,0,-1).applyQuaternion(s.quaternion)
       tip.copy(s.position).addScaledVector(line,.128)
       if(mode==='lips'&&k<.784)holdStick(1-smooth((k-.18)*1.76),bearingY*.64-.318,.657,.35,.069)
       if(mode==='lips'&&f>.516)ready()
       else if(mode==='ready'&&!timed&&!listening()&&f>9){timed=true;say(playAgain?'oaThere':'oaSlow')}
       else if(mode==='blow')blow()
       else if(mode==='empty'&&f>1.033)down()
       else if(mode==='burst'&&f>.77)ready()
       else if(mode==='away'&&f>(touch?1.051:2.738)){
          if(playAgain){
             if(!hit){
                if(!awkward++)say('oaFail')
                else if(!touch&&awkward===2)say('oaReach')
                else if(!touch&&awkward===3)say('oaThere')
                winners=0
             }
             dip()
          }else down()
       }
    }else if(mode==='down'){
       const k=smooth(f*1.446)
       s.position.lerpVectors(start,end,k)
       s.quaternion.copy(rotation).slerp(q.setFromEuler(angles.set(-.026,.034*cos(i+.248),0)),k)
       holdStick(1-smooth((f-.676)/.294),.13,.17)
       if(f>.695&&!timed){timed=true;clack(true)}
       if(f>.999){display();judgeNext()}
    }else if(mode==='raise'||mode==='study'||mode==='return'){
       const w=wood[i]
       if(mode==='raise'&&f<.294)finger.indicate(null,.07,.075,.315,.088)
       if(mode==='return'){
          const m=smooth(f*1.561)
          w.position.lerpVectors(start,end,m)
          w.quaternion.copy(rotation).slerp(q.identity(),m)
       }else{
          const m=mode==='study'?1:smooth((f-.48)/.397)
          w.position.lerpVectors(start,p.set(-.128,.256,.339),m)
          w.position.y+=.051*sin(m*PI)
          w.rotation.set(m*(-.247-.145*a.hand.y),m*(-.239*a.hand.x+.137),.058*m*sin(.967*time),'YXZ')
       }
       const k=mode==='raise'?smooth((f-.296)/.209):mode==='return'?1-smooth((f-.603)/.263):1
       for(let j=0;j<2;j++){
          const sign=j?1:-1,hand=j?right:left
          point.set(sign*.046,-.013,-.082-j*.021).applyQuaternion(w.quaternion).add(w.position)
          if(k<=0)continue
          if(k<1)point.lerp(belowFrame(root,elbow,sign,.238),1-k)
          hand.show(point,.021,.365*sign,-sign*1.674,elbow.set(.442*sign,.149,.687),grip.set(-.013,.003,-.019))
       }
       if(mode==='raise'&&f>.882)card('study')
       else if(mode==='study'&&f>3.26&&!listening())restore()
       else if(mode==='return'&&f>.671){
          if(!timed){timed=true;clack()}
          if(f>.875){
             display()
             if(i===2)present()
             else{card('judge');select((slot+1)%3)}
          }
       }
    }else if(mode==='bring'||mode==='choice'||mode==='reply'){
       give(f)
    }
    hop-=dt
    if(hop<0)a.catching=Math.max(0,a.catching-dt*2.44)
    work(dt,1)
    if(!prefs.still||mode!=='hold')R.shadowMap.needsUpdate=true
 }
 function give(f){
    const k=mode==='bring'?smooth((f-.316)/.581):1
    const leftUp=mode==='choice'&&hand===0,rightUp=mode==='choice'&&hand===1
    if(mode==='reply'&&offerAt<0&&(!paid||voiceId==='oaPay'||voiceId==='oaPay2'||
        !queue.includes('oaPay')&&f>.24))offerAt=f
    const elapsed=offerAt<0?0:f-offerAt
    const raised=mode==='reply'&&paid?smooth(elapsed*1.3):0
    const quit=mode==='reply'?(paid?smooth((elapsed-2.655)*1.143):smooth((f-.155)*1.61)):0
    const lower=mode==='reply'?smooth((f-.067)*1.122):0
    const hiding=mode==='reply'&&quit>=1
    if(hiding)a.refuse=0
    const splinter=short[0]
    button.visible=!hiding
    if(!hiding){
       button.position.copy(heart)
       button.position.y+=.006*sin(time*2.139)+(leftUp?.017:0)
       button.rotation.set(.241,-.486-.837*raised,.133)
       if(mode==='bring')button.position.lerp(p.set(-.38,.125,.686),1-k)
       if(mode==='reply'){
          button.position.lerp(p.set(.706,.458,.573),raised)
          button.position.lerp(p.set(.148,.136,.581),quit)
       }
       const turn=raised*.737*(1-quit)
       a.refuse=raised*(1-quit)
       point.set(0,-.006,0).applyQuaternion(button.quaternion).add(button.position)
       left.show(point,.241,-.486-.837*turn,1.702,elbow.set(-.347+turn*.932,.167,.721),grip.set(-.009,-.016,.0215))
    }
    if(mode!=='reply'){
       splinter.position.lerpVectors(start,palm,k)
       splinter.position.y+=.145*sin(PI*k)+.007*sin(.921*time)+(rightUp?.018:0)
       splinter.rotation.set(k*.267,.943*k,.223*k,'YXZ')
    }else{
       splinter.position.lerpVectors(end,offcut(0,p),lower)
       splinter.rotation.set(.267*(1-lower),.943*(1-lower),.223*(1-lower),'YXZ')
       if(lower>=1&&!timed){clack(true);timed=true}
    }
    if(lower<1)holdStick(mode==='bring'?clamp(f/.312):1-lower,.322,.317,.118,.036)
    if(mode==='bring'&&f>.934){card('choice');select(1)}
    if(mode==='choice'&&f>12&&!timed&&!listening()){timed=true;say('oaSet')}
    if(mode==='reply'&&(!listening()&&f>2.07||f>60)&&!a.endAt)a.endAt=time+.527
 }
 return a
}
