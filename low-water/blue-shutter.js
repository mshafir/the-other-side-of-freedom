// A single moving leaf. Both its shadow and its contact points follow
// the live gust, the lift through the opening and the descent on a line.
function blueShutter(root){
 const {a,b,y,floor}=bareHouse
 const hardware=groupAt(root)
 const steel=weatheredIron()
 const leaf=paintedLeaf(hardware,steel)
 const {turn,board,tug,loop,tabs,heads,shine,soot}=leaf
 const tangent=new V()
 const far=new V(3.327,4.146,4.3535)
 const hinge=new V(0,.066,.302)
 const eye=new V(),mark=new V(),temp=new V()
 const bench=new V(2.539,3.534,3.781)
 const straight=new T.Quaternion().setFromAxisAngle(up,-HALF)
 const slant=new T.Euler(0,0,0,'YXZ')
 const claw=oldPincers(hardware,leaf)
 const nails=recoverBoth(hardware,leaf,claw)
 const line=holdfast(hardware,leaf)
 const landing=new V(3.918,underfoot(a+3.918,b+4.172)-y+.051,4.172)
 const waiting=new V(3.935,underfoot(a+4.291,b+3.874)-y+.819,3.874)
 const firstTurn=new T.Quaternion(),endTurn=new T.Quaternion(),middleTurn=new T.Quaternion()
 const grip=new V(),hand=new V(),arm=new V(),thrown=new V(),where=new V()
 const slide=new V(),offset=new V(),goal=new V(),swing=new V()
 let duty=null,lull=-1,bang=0,loaded=null,open=0,heart=0
 let peak=0,catchAt=-1,lookAt=null,pursue=0,commentary=null
 const ropeEnd=new V(2.64,3.598,3.053)
 const lower=groupAt(hardware,far.x,3.711,far.z)
 const higher=groupAt(hardware,far.x,4.59,far.z)
 for(let [i,g]of [lower,higher].entries()){
    bit(g,cube,steel,-.113,-.031,0,.241,.028,.034)
    bit(g,coinShape,steel,0,-.002,0,.0106,.078,.0106)
    bit(g,coinShape,shine,0,.037,0,.0071,.004,.0071)
    bit(g,cube,steel,-.167,-.05,0,.019,.174,.061)
    for(let h of [-.088,.014])bit(g,coinShape,soot,-.153,h,0,.011,.012,.011).rotation.z=HALF
    if(i)g.rotation.z=.619
    for(let m of [steel,soot])joinByMaterial(g,m)
 }
 function suspended(theta,lift=0){
    const pitch=.024+.029*sin(time*5.831)+.033*sin(theta)
    const lean=.031*(1-.46*Math.cos(theta))+.021*sin(theta-.623)
    turn.rotation.set(pitch,theta,HALF+lean,'YXZ')
    mark.copy(hinge);mark.x=-.439
    turn.position.copy(far).addScaledVector(up,lift-.439).sub(mark.applyQuaternion(turn.quaternion))
    loop.rotation.set(.126*sin(time*3.38),.038,.31+.169*sin(time*3.227))
 }
 function worktop(){
    turn.position.copy(bench)
    turn.quaternion.copy(straight)
    loop.rotation.set(-.663,0,.066)
 }
 function above(){
    const g=.5+.5*sin(time*1.439+a)+.126*sin(time*2.992+.223)+.196*sin(time*.744+b)
    return clamp(g)
 }
 function comment(...word){
    if(phase||!word[0]||recentlySaid(word[0],22))return
    if(commentary)commentary(...word)
    else if(!listening()||queue.length<1)converse(...word)
 }
 function language(id,words){
    if(!roleOf(id)||recentlySaid(id,40)||phase)return
    speech(id,...words)
 }
 function reset(){
    nails.reset()
    claw.reset()
    duty=null;loaded=null;lookAt=null;heart=0
    open=0;peak=0;bang=0;catchAt=-1
 }
 function task(type){
    if(duty||nails.working)return
    duty={type,at:time,age:0,turn:turn.quaternion.clone(),start:turn.position.clone(),heldUntil:time+.346}
 }
 function held(){return !!(holding||keys.KeyE||time<duty.heldUntil)}
 function knock(p){
    if(duty||p.resolution||p.onSill)return
    if(!p.pinTried){
       p.pinTried=true
       comment('hingeFall','hingeLoose')
       hookRattle(.177)
       bang=time
       return
    }
    task('pin')
 }
 function catchRing(){
    if(duty)return
    if(open>.839){
       task('reach')
       comment('hingeShy')
       return
    }
    task('catch')
    catchAt=time
    duty.strain=open
    cue('creak',.119,-.184,.976)
 }
 function ready(p){
    if(!p.tied)task('tie')
    else task('line')
 }
 function handDown(p){
    if(p.onSill||p.resolution)return
    const back=duty
    duty=null
    task('lift')
    cue('iron',.126,.233,.849)
 }
 function lash(p){
    p.tied=1
    saveWalk(true)
    duty=null
    const n=nails.number(p)
    if(!n)comment('hingeTied','hingeDear','hingeDear2')
    else if(n===1)comment('hingeDear','hingeDear2')
    else comment('hingeDear3')
 }
 function splash(p,wood){
    if(!wood){
       task('break')
       speech('hingeOut')
       hookRattle(.302)
       cue('thunk',.272,.322,.739,.918)
       rustle(1146,.313,.14,.946)
       cue('iron',.149,-.239,.993,1.039)
    }else{
       task('lower')
       shiftTurn(duty,true)
       comment('hingeGone')
       cue('creak',.133,.282,.97)
    }
 }
 function arrive(p,wood){
    p.wood=wood?1:0
    p.iron=wood?nails.number(p):2
    p.resolution=wood?1:2
    p.fitted=0
    p.tied=false;p.onSill=false
    p.landed=journey.session
    if(wood){
       cue('thunk',.159,-.185,1.223)
       if(!p.iron)comment('hingeGood','hingeOpen')
       else if(p.iron===1)comment('hingeGood','hingeHard','hingeWarm')
       else comment('hingeGood',p.cracks?'hingeGood2':'hingePaid','hingeWarm')
    }else{
       comment('hingeOut2','hingeOut3','hingeOut4','hingeOut5')
    }
    duty=null
    saveWalk(true)
 }
 function shiftTurn(w,down){
    w.outer=new T.Quaternion().setFromEuler(slant.set(-.106,-.047,HALF,'YXZ'))
    w.mid=new T.Quaternion().setFromEuler(slant.set(-.043,-.086,HALF+.071,'YXZ'))
    w.midPoint=new V(3.159,4.182,3.773)
    w.here=new V(2.671,3.875,3.862)
    w.out=new V(3.757,4.134,3.772)
    w.flat=new T.Quaternion().setFromAxisAngle(up,-HALF)
    if(!down)w.out.copy(w.start).add(new V(.042,.047,-.132))
 }
 function moveLeaf(w,t){
    if(!w.midPoint)shiftTurn(w,false)
    const lift=smooth(t/.149),center=smooth((t-.134)/.203)
    const into=smooth((t-.329)/.237),tilt=smooth((t-.516)/.311),down=smooth((t-.766)/.234)
    const reverse=w.type==='lower'
    turn.position.lerpVectors(reverse?w.out:w.start,w.out,lift).lerp(w.midPoint,center).lerp(w.here,into)
    turn.position.x+=.088*tilt
    turn.position.y-=.183*tilt
    turn.position.lerp(bench,down)
    turn.quaternion.slerpQuaternions(reverse?w.outer:w.turn,w.outer,lift)
    turn.quaternion.slerp(w.mid,center).slerp(w.flat,tilt)
    loop.rotation.x=-.183-.448*tilt
 }
 // Follow a specific point on the hemp loop as the shutter swings,
 // passes through the opening, and settles on the sill. Keep that
 // grip until it actually takes weight. Slide the support to the stile.
 const runningEnd=new V(3.536,3.711,3.844)
 function takeLoop(amount,support,f,transfer=0){
    grip.set(-.136,.127,.021).applyQuaternion(loop.quaternion).add(tug.position)
    grip.applyQuaternion(turn.quaternion).add(turn.position)
    tangent.set(.993,.251,.047).applyQuaternion(loop.quaternion).applyQuaternion(turn.quaternion)
    mark.copy(up).applyQuaternion(turn.quaternion)
    // As the line tightens, let the right hand slide directly from
    // the loop to the running end. Never let go between the two.
    if(transfer)grip.lerp(runningEnd,transfer)
    claw.take(amount,grip,true,0,tangent,mark,transfer)
    arm.set(-.277-.128*f,.058,-.248+.161*f).applyQuaternion(turn.quaternion).add(turn.position)
    claw.steady(support,arm)
 }
 function schlep(w,t){
    const reverse=w.type==='lower'
    const strength=smooth((1-t)/.184)
    const pass=reverse?1-smooth(t/.156):0
    const support=strength*(reverse?smooth(t/.164):1)
    const shift=smooth((t-.392)/.292)
    loop.rotation.set(.067-.77*shift,.031*(1-shift),.233-.169*shift)
    // Step toward the sill before the board clears it. The previous
    // head path moved backwards just as both hands went through the
    // frame. Follow the weight, not the camera's old starting point.
    // The shutter is still outside while the lower edge clears
    // the sill. Lean through with it until the rope can take the load.
    const over=1-smooth((t-.168)/.319)
    const push=1-smooth((t-.116)/.217)
    const onTable=smooth((t-.542)/.387)
    const roll=smooth((t-.159)/.328)*(1-smooth((t-.584)/.339))
    const focus=smooth((1-t)/(reverse?.244:.168))*(reverse?smooth(t/.168):1)
    const tx=a+2.274+over*.445+push*.332-onTable*.076
    const ty=y+4.159+.147*over-.106*onTable
    C.position.x+=(tx-C.position.x)*focus
    C.position.y+=(ty-C.position.y)*focus
    C.position.z+=(b+3.781-C.position.z)*focus
    if(!prefs.still){
       C.rotation.y+=normTurn(-HALF-C.rotation.y)*focus
       C.rotation.x+=(-.217-.608*roll-.466*onTable-C.rotation.x)*focus
    }
    takeLoop(strength,support,shift,pass)
 }
 function dropped(w,p){
    const t=clamp(w.age/.913),k=clamp((w.age-.896)/.716)
    turn.position.lerpVectors(w.start,landing,t*t)
    turn.position.x+=.234*sin(t*PI)
    const f=smooth(t)
    turn.quaternion.slerpQuaternions(w.turn,straight,f)
    if(k>0)broken(k)
    else if(w.age<.338){
       arm.copy(lower.position)
       claw.take(1-smooth(w.age/.338),arm,false)
    }
    if(k>=1)arrive(p,false)
 }
 function broken(t=1){
    const arc=sin(PI*t),f=smooth(t)
    for(let [i,m] of leaf.split.entries()){
       m.position.set(.053*(i-1)*f,.032*f+.373*arc*(1-.31*i),.179*(1-i)*f)
       m.rotation.set(.637*arc,-.46*(i-1)*f,.029*(i-1)*f)
    }
    for(let [i,m]of leaf.pads.entries()){
       m.position.y=.105+.132*arc
       m.rotation.y=(i?-.48:.13)*f
    }
    for(let [i,{group}]of tabs.entries()){
       group.position.y=.091+.35*arc
       group.rotation.y=(i?.78:-.24)*f
    }
 }
 function compose(){
    for(let side of leaf.split){side.rotation.set(0,0,0);side.position.set(0,0,0)}
    for(let pad of leaf.pads){pad.rotation.set(0,0,0);pad.position.y=.033}
 }
 function showing(p){
    // The frame settles against the wall. The residents control the
    // destination and its mounting once they've taken the weight.
    turn.position.copy(landing)
    turn.quaternion.copy(straight)
    loop.rotation.set(-.531,0,.061)
    if(!p.wood){
       broken()
       for(let n of heads)n.g.visible=false
    }
 }
 function change(p,w,dt){
    const old=w.age
    w.age+=dt
    const t=w.age
    switch(w.type){
       case 'reach':{
          const a=smooth(t/.292)*smooth((.619-t)/.274)
          hand.set(3.269,4.139,3.812)
          claw.take(a,hand,true)
          if(t>.624)duty=null
          break
       }
       case 'pin':{
          const strike=smooth(t/.264)
          const under=held()
          arm.copy(lower.position)
          arm.x-=.133+.091*(1-strike)
          claw.take(strike,arm,false,-.053)
          if(strike===1&&old<.265)cue('iron',.129,-.091,1.031)
          if(!under)duty=null
          else if(t>.868){duty=null;splash(p,false)}
          break
       }
       case 'catch':{
          const close=smooth(t/1.136)
          const gentle=.012*sin(time*18.31)
          const slip=!held()||open>.968&&close<.336
          const swing=(1-close)*(.84*w.strain+.29*open)-.023
          suspended(-swing+gentle,close*.049)
          takeLoop(smooth(t/.392),smooth((t-.359)/.337),0)
          if(slip){
             duty=null
             comment(open>.937?'hingeSnag':'hingeHold')
             cue('creak',.137,-.296,1.266)
          }else if(close>=1)handDown(p)
          else if(close>.43&&close<.52&&p.pinTried&&!listening())comment('hingeCatch')
          break
       }
       case 'lift':{
          let q=clamp(t/2.322)
          moveLeaf(w,q)
          schlep(w,q)
          if(t>.273&&old<=.273)cue('thunk',.089,-.165,.855)
          if(q>=1){
             p.onSill=true;duty=null
             cue('thunk',.167,-.14,.893)
             cue('iron',.056,.271,1.116,.056)
             comment('hingeIn','hingeIn2','hingeIn3','hingeIn4')
             saveWalk(true)
          }
          break
       }
       case 'tie':
          if(t>.976)lash(p)
          break
       case 'line':{
          const temp=smooth(t/.391)*(1-smooth((t-.513)/.257))
          claw.take(temp,line.base,true)
          if(!held()){
             comment('hingeDear3')
             duty=null
          }else if(t>.771){duty=null;splash(p,true)}
          break
       }
       case 'lower':{
          let initial=clamp(t/2.177)
          if(initial<1){
             moveLeaf(w,1-initial);schlep(w,1-initial)
          }else{
             const drop=clamp((t-2.177)/3.048)
             const sway=.143*sin(PI*3.71*drop)*sin(PI*drop)
             const fly=smooth((drop-.824)/.176)
             turn.quaternion.copy(w.outer)
             turn.position.copy(w.out).lerp(waiting,smooth(drop))
             turn.position.y+=.223*sin(drop*PI)
             turn.position.x+=sway
             turn.position.z+=.176*sin(drop*PI)
             turn.rotateX(sway*.824)
             const edge=1-smooth((drop-.888)/.112)
             const grip=drop*6.215
             arm.copy(runningEnd)
             arm.y+=.076*(1-cos(grip*tau))
             claw.take(edge,arm,true,.039)
             if(Math.floor(grip)!==w.last){
                w.last=Math.floor(grip)
                rustle(613,.315,.066,.024)
             }
             if(drop>=1)arrive(p,true)
          }
          break
       }
       case 'break':dropped(w,p);break
    }
 }
 function local(v,r,fn){reach(a+v.x,y+v.y,b+v.z,r,fn)}
 function touchLeaf(p){
    if(!p.onSill){
       // Grip the rope and swing the leaf in. Pushing on the bent pin
       // is the other, audible choice. The first touch warns both sides.
       const take=()=>catchRing()
       for(let h of [-.271,-.093,.084,.294]){
          temp.set(h,.039,-.177).applyQuaternion(turn.quaternion).add(turn.position)
          local(temp,.207,take)
       }
       temp.copy(lower.position);temp.x-=.128
       local(temp,.141,()=>knock(p))
       return
    }
    const tie=()=>ready(p)
    local(ropeEnd,.151,tie)
    if(p.tied||nails.number(p)===2){
       temp.set(-.062,.094,-.189).applyQuaternion(turn.quaternion).add(turn.position)
       local(temp,.143,tie)
    }
    nails.offer(p,local,comment)
 }
 function specialCamera(dt,p,w,live){
    const k=w?.type
    const down=k==='lower'||k==='break'
    const through=k==='lower'?smooth((w.age-1.838)/.826):k==='break'?smooth(w.age/.285):0
    const free=live&&!p.resolution
    const see=free&&!!(w||nails.working)
    const base=C.position
    const looks=clamp(.511+.489*cos(yaw+HALF))
    const watch=(Math.abs(x-a-1.691)<1.076&&Math.abs(z-b-3.741)<1.191&&looks>.966)
    const still=!!prefs.still
    const ease=see?1:free&&watch&&!crouch?.721:0
    const armReach=see?1:looks*ease
    heart+=(armReach-heart)*clamp(dt*(armReach>heart?6.913:4.663))
    if(heart>.006&&(!still||see)){
       let aim=p.onSill?1:0
       if(k==='lift')aim=smooth((w.age-.917)/1.231)
       if(k==='lower')aim=1-smooth((w.age-.213)/1.251)
       const tilt=smooth(heart)
       // Lean toward the work, clear the jamb, then look down at the
       // window once it's safely through. Release the view straight away.
       const into=through*(1-smooth(((w?.age||0)-(k==='break'?1.102:4.766))/.41))
       const limit=2.697-.593*aim
       const pull=k==='catch'?smooth((w.age-.249)/.821):0
       const lift=limit+(3.24-limit)*into+.354*pull
       const h=y+4.286-.257*aim-.019*into+.02*pull
       base.x+=(a+lift-base.x)*tilt
       base.y+=(h-base.y)*tilt
       const adjusted=nails.working
       base.z+=(b+3.766-base.z)*tilt*.873
       if(pull){
          base.z+=(b+3.781-base.z)*pull
          if(!still){
             C.rotation.y+=normTurn(-HALF-C.rotation.y)*pull
             C.rotation.x+=(-.217-C.rotation.x)*pull
          }
       }
       // Bend to the left to gather the line before using both
       // hands to turn the shutter. The rope stays on the bench.
       if(k==='tie'||k==='line'||k==='lower'){
          const gather=k==='lower'?1-smooth(w.age/.399):smooth(w.age/.482)*(k==='tie'?1-smooth((w.age-.463)/.51):1)
          base.z+=(b+3.292-base.z)*gather
          base.x+=(a+2.228-base.x)*gather
          base.y+=(y+4.032-base.y)*gather
       }
       if(adjusted){
          const sign=adjusted.k<4?-1:1
          const delta=clamp((time-adjusted.at)/.321)*
           (adjusted.done?1-smooth((time-adjusted.done)/.787):adjusted.failed?1-smooth((time-adjusted.failed)/.424):1)
          const t=smooth(delta)
          base.z+=sign*.124*t
          if(!still)C.rotation.x+=(-.714-pitch)*t
          if(!still)C.rotation.y+=normTurn(-HALF-sign*.387-yaw)*t
       }
       if(into>.004){
          C.rotation.y+=normTurn(-HALF-yaw)*into
          C.rotation.x+=(-1.212-pitch)*into
       }else if(k==='lift'||k==='lower'){
          const at=clamp((w.age-.671)/1.35)
          const f=k==='lift'?at:1-at
          C.rotation.x+=(-.083-.552*f-pitch)*smooth(heart)*clamp(sin(at*PI)*3)
          if(k==='lift'&&at>.899)pitch+=(-.641-pitch)*clamp(dt*14)
       }
    }
 }
 function tick(dt,p,live,focus,reply){
    if(loaded!==p){
       reset();loaded=p;compose()
    }
    const d=hypot(a+3.41-x,b+3.763-z)
    const heard=d<17.41&&!phase&&!room&&!activity&&journey.day<3
    commentary=reply
    claw.reset()
    if(!live&&(nails.working||duty)&&duty?.type!=='break'){
       duty=null;nails.reset()
    }
    const w=duty
    specialCamera(dt,p,w,live)
    hardware.visible=true
    turn.visible=true
    const more=d<20.63
    for(const m of heads)m.g.visible=more
    for(const q of [lower,higher,claw.kit])q.visible=more
    if(!p.resolution&&!p.onSill){
       const air=above()
       open=smooth(air)
       if(heard&&!w&&open<.036&&lull>.014&&time-bang>2.36){
          bang=time
          const loud=.57+clamp(1-d/16.91)*.43
          const pan=soundPlace(a+3.346,b+3.777)
          cue('thunk',.124*loud,pan,.879+.115*cos(time))
          cue('iron',.065*loud,pan+.011,.97,.072)
       }
       if(heard&&!w&&open>.73&&lull<=.73&&time-bang>.68){
          cue('creak',.081*clamp(1-d*.049),soundPlace(a+3.35,b+3.79),.766+.17*cos(time*.417))
       }
       lull=open
       suspended(-1.265*open)
       lower.rotation.x=p.pinTried?.269:.027
    }else if(p.onSill)worktop()
    if(more||p.resolution)nails.board(dt,p)
    if(p.resolution)showing(p)
    if(w)change(p,w,dt)
    const tie=w?.type==='tie'?smooth(w.age/.974):p.tied?1:0
    const lowered=w?.type==='lower'?clamp((w.age-1.711)/3.688):0
    if(lowered>0)for(const {group,s} of tabs){
       if(nails.removed(p,s>0?1:0))group.visible=false
    }
    line.align(turn,p,tie,lowered,claw)
    if(nails.working)nails.tick(dt,p,comment)
    if(!live||p.resolution||w||duty||nails.working||!focus)return
    if(!p.onSill&&x-a<1.238||p.onSill&&x-a<.886)return
    touchLeaf(p)
 }
 function hint(p){
    if(p.resolution)return
    if(!p.onSill)return p.pinTried?
        'Hold the loop when the shutter swings close. If you knock the bottom pin out the board will break.':
        'Wait for the blue shutter to swing within reach. Hold the rope loop until you have the weight.'
    if(nails.working)return 'Keep the jaws on the raised nail. Let go as soon as it pops up.'
    if(nails.number(p)===2)return p.tied?'Both hinges are clear. Hold the coil to pay out the line.':'Use the coil at the left edge of the sill to tie a line to the shutter.'
    return (p.tied?'Hold the coil to send it down as it is. ':'Tie the line at the left edge to lower it intact. ')+
       'Or hold the head of a raised nail and let go when it jumps.'
 }
 return {tick,reset,leaf,turn,worktop,suspended,hint,claw,line,nails,lower,
    get gust(){return open},get doing(){return duty?.type},get busy(){return !!(duty||nails.working)}}
}
