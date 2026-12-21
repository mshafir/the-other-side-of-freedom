// Free traversal in the stripped frame. Ground and loft overlap, so a
// roof sample, a pedestrian downstairs and Boston's soles are three
// independent tests. No camera cut and no change to the outdoor scene.
const shutterYard=(()=>{
 const {a,b,y,floor}=bareHouse
 const root=groupAt(S,a,y,b)
 root.visible=false
 const {deal:timber,fall}=gapTimbers(root)
 const deal=groupAt(root)
 deal.add(timber)
 let heldYaw=0,crouched=0,across=0
 const grips=carryDeal(root)
 const purchase=stairPurchase(root,fall)
 const exit=ladderDrop(root)
 const half=blueShutter(root)
 const pair=workForHinges(root,half)
 const foot=oldFlight
 const first=-2.742,middle=-.054,far=2.634,span=2.688
 const lift=floor-.042
 let active=false,proximate=false
 let relief=null,hoist=null,ledge=null,drop=null,balance=0,shudder=0,hang=0,hands=0
 let stage=0,boot=0,braced=false,pulling=false,aimed=false
 let climb=null
 const at=new V(),rest=new V(),look=new V(),begin=new V(),finish=new V()
 const rotation=new T.Quaternion(),raised=new T.Quaternion()
 const down=new T.Euler(0,0,0,'YXZ')
 const A=()=>x-a,B=()=>z-b
 const inPlot=(u,v)=>abs(u-a)<3.364&&abs(v-b)<5.351
 const roomAt=(u,v)=>abs(u)<2.81&&abs(v)<4.752
 const nearby=()=>phase<2&&!activity&&!room&&!rowTask&&!inSaddle()&&!journey.rest&&!transition
 const story=()=>journey.pairWork??={turn:0,across:0,laid:0}
 const local=(p)=>at.set(a+p.x,y+p.y,b+p.z)
 const rungs=[first,middle,far]
 function landing(u,v){
    return v< -2.55||u< -1.079&&v<=gibbPlatform+.094||u> .728&&v>2.526
 }
 function joist(u,v){
    if(u< -1.49)return false
    // A bare joist will carry one foot in front of the other.
    const i=Math.round((v-first)/.896)
    return i>=0&&i<=6&&abs(v-(first+.896*i))<.194
 }
 function spanAt(u,v){
    if(hoist||pulling||!relief?.laid)return false
    return abs(u-relief.peg)<.284&&abs(v-(relief.laid===1?first:middle)-.5*span)<1.51
 }
 function footing(u,v){return landing(u,v)||joist(u,v)||spanAt(u,v)}
 function stair(u,v){
    return abs(u-foot.x)<.641&&v<=foot.z+.016&&v>gibbPlatform
 }
 function rise(v){
    const step=(foot.z-v)/foot.tread
    return clamp(step+.5,0,14)*wornRise
 }
 function stairTop(u,v){
    return stair(u,v)&&relief.turn===2?rise(v):0
 }
 function cancel(){
    grips.clear();purchase.reset();exit.reset();half.reset();climb=null
    stage=0;balance=shudder=hands=hang=0;boot=0
    ledge=drop=hoist=null
    pulling=braced=aimed=false
 }
 function record(){
    if(!active||phase||!inPlot(x,z))return
    if(climb)return !climb.up?[2,exit.u,3.141]:undefined
    if(!stage)return
    if(ledge||drop)return [2,ledge?.u??-2.103,ledge?.v??-2.437]
    return [stage,A(),B()]
 }
 function restore(q){
    cancel()
    active=proximate=false
    if(!q)return
    relief=story()
    const [n,u,v]=q
    if(n===1&&stair(u,v)&&relief.turn===2||n===2&&footing(u,v)){
       stage=n;clearTurn()
       x=u+a;z=v+b
       boot=n===1?rise(v):floor
       eye=y+boot+1.59
       C.position.set(x,eye,z)
    }
 }
 function beginFrame(dt){
    pair.draft.aura(dt,journey.pairWork||{})
    const allow=nearby()&&!fieldMap
    const near=abs(x-a)<24.14&&abs(z-b)<24.69
    if(relief!==journey.pairWork){cancel();relief=null}
    if(!near||!allow){
       if(!fieldMap&&!transition&&(active||stage||pulling))cancel()
       active=proximate=false
       return
    }
    proximate=true
    relief=story()
    active=inPlot(x,z)
    if(!active&&(stage||pulling))cancel()
    if(!active)return
    if(climb)onLadder(dt)
    shudder=Math.max(0,shudder-dt*1.57)
    hang=Math.max(0,hang-dt)
    if(ledge){
       ledge.age+=dt
       boot=lift-1.515*smooth(ledge.age/.381)
       if(!prefs.still&&ledge.age<.43){
          // Find the support with his eyes, then release the view again.
          yaw+=normTurn(ledge.angle-yaw)*clamp(dt*13.73)
          pitch+=(-.131-pitch)*clamp(dt*13.11)
       }
       if(ledge.up){
          const u=smooth((time-ledge.up)/.611)
          boot=lift-1.515*(1-u)
          if(u===1){
             x=a+ledge.u;z=b+ledge.v;stage=2
             ledge=null;hang=.436
             cue('thunk',.127,-.141,.826)
          }
       }
    }
    if(drop){
       const u=clamp((time-drop.at)/.683)
       boot=drop.from*(1-u*u)
       if(u===1){
          drop=null;boot=0;stage=0;hang=.291
          cue('thunk',.245,.015,.761)
          rustle(678,.412,.067,.03)
       }
    }
 }
 function ladder(){
    if(climb||!relief.ladder||!active||stage===1||pulling||hoist||ledge||drop)return
    climb={up:!stage,u:A(),v:B(),at:time,duration:3.24,progress:0}
    crouch=false
    cue('creak',.113,.17,.941)
 }
 function onLadder(dt){
    const d=clamp((time-climb.at)/climb.duration)
    const up=climb.up
    const firstLeg=smooth(d/(up?.177:.237)),lastLeg=smooth((d-(up?.778:.821))/(up?.222:.179))
    // At the top, lower the torso before reaching below floor level.
    // The eye and the hands share a distance along the same ladder.
    const progress=climb.progress=up?d:1-d
    const rise=clamp((progress-.149)/.541)
    const destination=up?3.142:1.426
    x=a+climb.u+(exit.u-climb.u)*firstLeg
    const at=climb.v+(exit.v-.39-climb.v)*firstLeg
    z=b+at+(destination-at)*lastLeg
    const step=smooth((progress-.686)/.304)
    const high=floor-1.514
    boot=high*rise+(floor-high)*step
    if(!prefs.still){
       yaw+=normTurn(PI-yaw)*(1-Math.exp(-dt*10.46*(1-firstLeg+.256)))
       pitch+=((up?.057:-.649)-pitch)*(1-Math.exp(-dt*5.192))
       x+=.027*sin(rise*6*PI)
       boot-=.016*sin(rise*8*PI)
    }
    const rung=Math.floor(rise*4)+Math.floor(step*2)
    if(climb.rung!==rung){
       climb.rung=rung;cue('thunk',.098,.079*(rung%2?1:-1),.978+.071*cos(rung))
    }
    if(d===1){
       stage=up?2:0;climb=null;hang=.171
       saveWalk(true)
    }
 }
 function drawBack(){
    if(stage||relief.laid!==2||hoist||ledge||climb||pulling||drop)return
    hoist={kind:'slide',start:time,rot:deal.quaternion.clone(),p:deal.position.clone()}
    relief.laid=1
    cue('creak',.139,.173,.918)
    for(let n of [0,1,2])cue('thunk',.069,.142,.946+.163*sin(n*19),.239+n*.263)
 }
 function clearTurn(){
    braced=false;pulling=false;hoist=null;hands=0
 }
 function valid(u,v){
    if(half.busy||climb||ledge||drop||hoist||hang>.01||purchase.winding())return false
    if(stage>0){
       if(!roomAt(u,v))return false
       // An upper door is an opening between studs. The ground doors
       // directly beneath remain passable even when the loft is reached.
       if(v>4.108&&abs(u)<1.091)return false
       if(u>2.134&&v>2.772)return false
       if(u< -1.472&&v>gibbPlatform+.009&&v<2.221&&!stair(u,v))return false
       if(stage===1){
          if(v>gibbPlatform+.009&&v<foot.z-.193&&!stair(u,v))return false
          if(abs(u-foot.x)>.558&&v>gibbPlatform+.028&&v<foot.z-.174)return false
       }else if(stair(u,v)&&B()>gibbPlatform+.301)return false
    }else{
       // No walking into the underside of the staircase. The winch
       // stands proud of the outer stringer.
       if(stair(u,v)&&v<foot.z-.263&&v> -1.262){
          if(relief.turn!==2||B()<foot.z-.25||abs(u-foot.x)>.531)return false
       }
       if(abs(v-.138)<.378&&u> -1.543&&u< -.862)return false
       if(relief.turn!==2&&u< -1.541&&v>-1.07&&v<1.134)return false
    }
    return true
 }
 function clear(U,V){
    const u=U-a,v=V-b
    if(!active)return true
    return valid(u,v)
 }
 function supported(u,v){
    if(landing(u,v))return floor+.005
    if(spanAt(u,v))return floor+.031
    return lift
 }
 function stumble(ou,ov){
    if(!footing(ou,ov)){
       ou=-1.848;ov=-2.522
    }
    const dx=A()-ou,dz=B()-ov
    const spanGrip=spanAt(ou,ov)&&!joist(ou,ov)&&!landing(ou,ov)
    const side=spanGrip?Math.sign(dx||1):Math.sign(dz||1)
    const point=new V(ou,lift,ov)
    let angle=side>0?0:PI
    if(spanGrip){
       point.set(relief.peg+side*.188,floor+.023,ov)
       angle=HALF*side
       ou=relief.peg
    }else if(landing(ou,ov)){
       if(ov>1){
          point.z=far;point.y=floor;ov=far+.103
       }else{
          point.z=first+.079;point.y=floor;ov=first-.084
       }
    }else{
       const j=Math.round((ov-first)/.896)
       ov=first+.896*j;point.z=ov+side*.103
    }
    x=a+point.x+.469*sin(angle)
    z=b+point.z+.469*cos(angle)
    ledge={u:ou,v:ov,age:0,up:0,angle,point}
    if(pulling||hoist)clearTurn()
    shudder=1
    crouch=false
    cue('creak',.253,-.461,.733)
    cue('thunk',.231,.23,.918,.083)
    rustle(763,.316,.091,.084)
 }
 function speed(){
    if(!active)return 1
    if(half.busy||climb||ledge||drop||hoist||purchase.winding()||hang>0)return 0
    if(stage===2)return (pulling?.342:landing(A(),B())?.651:keys.ShiftLeft?.629:.438)
    if(stage===1||stair(A(),B()))return .572
    return 1
 }
 function step(dt,bx,bz){
    if(!active)return
    if(ledge||drop||climb)return
    let u=A(),v=B(),ou=bx-a,ov=bz-b
    const back=stage===2&&v>ov&&ov<=gibbPlatform+.072
    if(stair(u,v)&&relief.turn===2&&(stage===1||!stage&&v>foot.z-.404||back)){
       stage=1
       boot=rise(v)
       if(!braced)braced=true
       if(pulling)clearTurn()
    }else if(stage===1){
       stage=v<0?2:0
       boot=stage===2?floor:0
       braced=false
    }
    if(stage===2){
       let allowed=footing(u,v)
       // Crouching lets him feel along the good edge. Beyond the ends
       // of the beam he still needs a board to get across the opening.
       if(!allowed&&crouch){
          if(footing(ou,v)){u=ou;x=bx}
          else if(footing(u,ov)){v=ov;z=bz}
          else{x=bx;z=bz;u=ou;v=ov}
          allowed=footing(u,v)
       }
       if(!allowed){
          stumble(ou,ov)
          return
       }
       boot=supported(u,v)
       const shift=landing(u,v)?0:spanAt(u,v)?(u-relief.peg)*2.81:
         4.83*(v-first-.896*Math.round((v-first)/.896))
       balance+=(shift-balance)*clamp(dt*6.229)
       if(v>2.589&&u>.792&&!relief.across){
          relief.across=1;saveWalk(true)
       }
    }else balance=0
 }
 function lower(){
    if(!ledge||ledge.up)return
    const u=A(),v=B()
    // His weight is beneath the joist. A clear place below the stair
    // is better than landing on the rail.
    if(stair(u,v)||v>3.97&&abs(u)<2.611){
       ledge.up=time
       return
    }
    drop={from:boot,at:time};ledge=null
    cue('creak',.084,-.27,.79)
 }
 function poseSteps(dt){
    const m=purchase.pose(dt,relief,active&&!stage&&nearby())
    const l=1-m
    const c=sin(m*PI)
    fall.position.set(-2.138+.038*l+.029*c,7.5*wornRise-1.203*l+.093*c,foot.z-7.5*foot.tread+.009*l)
    fall.rotation.set(-.631*l,.041*c-.064*l,-.109*l)
    purchase.sling()
    if(m>=1&&relief.turn===1){
       relief.turn=2;cue('thunk',.234,-.207,.851);cue('iron',.092,.373,1.19,.09)
       saveWalk(true)
    }
 }
 function placed(pos=rest,rot=rotation){
    if(!relief.laid){
       pos.set(-.352,floor+.044,-3.392)
       rot.setFromEuler(down.set(.0,-HALF-.066,.0))
    }else{
       pos.set(relief.peg,lift+.036,relief.laid===1?(first+middle)/2:(middle+far)/2)
       rot.setFromEuler(down.set(0,relief.turned?PI:0,0))
    }
 }
 function place(){
    if(!pulling||hoist)return
    const p=placement()
    if(!p){
       if(!listening())pair.back(B()>-1?'offSide':'offSet')
       cue('thunk',.103,.366,.821)
       shudder=.357
       return
    }
    relief.laid=p.n;relief.peg=p.peg;relief.turned=p.turn
    hoist={kind:'lay',start:time,rot:deal.quaternion.clone(),p:deal.position.clone()}
    pulling=false
    cue('creak',.139,.173,.841)
 }
 function pickup(){
    if(hoist||pulling||ledge||drop||stage!==2)return
    if(!landing(A(),B())&&!joist(A(),B())){
       if(!listening())pair.back('offSit')
       shudder=.314;cue('thunk',.071,.147,.813)
       return
    }
    pulling=true
    // Lifting from the other bank changes which end is nearest. Move
    // the grip reference, leaving both scars and nail heads stationary.
    const near=look.set(A(),boot,B()).sub(deal.position).applyQuaternion(rotation.copy(deal.quaternion).invert())
    if(near.z<0){deal.rotateY(PI);timber.rotateY(PI)}
    heldYaw=yaw;crouched=crouch?1:0;across=0
    cue('creak',.143,-.273,1.112)
    hoist={kind:'lift',start:time,rot:deal.quaternion.clone(),p:deal.position.clone(),near:clamp(abs(near.z)-.259,.031,1.139)}
 }
 function placement(){
    if(!pulling||abs(cos(yaw))<.736)return
    const next=cos(yaw)<0?1:-1
    const u=A(),v=B()
    const i=Math.round((v-first)/span)
    if(i<0||i>2||i+next<0||i+next>2||abs(v-rungs[i])>.949)return
    const n=next===1?i+1:i
    const peg=clamp(u-.154*sin(yaw),n===1?-1.073:.817,n===1?2.507:1.817)
    if(abs(peg-u)>.272)return
    return {n,peg,turn:next===1}
 }
 function poseBoard(dt){
    let candidate=false
    if(pulling){
       // Carry the near end at the waist. The toe drops as the far
       // end lines up with solid timber. Its shadow marks the seat.
       candidate=placement()
       if(candidate&&!aimed&&!hoist)cue('thunk',.069,.273,1.239)
       aimed=!!candidate
       const flatten=aimed?1:0
       hands+=(flatten-hands)*clamp(dt*7.61)
       // Turn about the near end at a carrying pace, even if a mouse
       // turn goes all the way around in one rendered frame.
       const a=hands,t=.323+.613*(1-hands)
       const pull=normTurn(yaw+(cos(yaw)<0?-PI:0))
       const wanted=yaw-a*.723*pull*smooth((abs(cos(yaw))-.136)/.581)
       heldYaw=normTurn(heldYaw+clamp(normTurn(wanted-heldYaw),-dt*3.27,dt*3.27))
       crouched+=clamp((crouch?1:0)-crouched,-dt*4.326,dt*4.326)
       const turn=heldYaw,dx=-sin(turn),dz=-cos(turn)
       const twist=.106*cos(time*1.47)
       const incline=t*.263+.039*sin(time*2.6)
       const heldHeight=boot+.899-.328*crouched
       const along=1.532
       const q=candidate?candidate.peg:A()
       const goal=A()+dx*along
       // Shifting an end sideways takes a step. A fast camera turn
       // across a valid seat cannot drag a hand across Boston's face.
       const adjust=clamp((q-goal)*hands*.527,-.277,.277)
       across+=clamp(adjust-across,-dt*1.022,dt*1.022)
       at.set(goal+across,heldHeight+incline*1.14*(1-1.814*a),B()+dz*along)
       raised.setFromEuler(down.set(incline*(1-1.814*a),turn,.104+twist*.512))
    }else{hands=0;placed(at,raised)}
    let mix=1
    if(hoist){
       const slide=hoist.kind==='slide'
       const age=time-hoist.start
       mix=smooth(slide?age/1.116:hoist.kind==='lay'?age/.558:(age-.128)/.681)
       deal.quaternion.slerpQuaternions(hoist.rot,raised,mix)
       deal.position.lerpVectors(hoist.p,at,mix)
       deal.position.y+=slide?.018*abs(sin(3*mix*PI)):.162*sin(mix*PI)
       if(mix>=1){
          if(hoist.kind==='lay'||slide){
             cue('thunk',.216,.174,.869)
             cue('thunk',.112,-.118,1.212,.112)
             saveWalk(true)
          }
          hoist=null
       }
    }else{
       deal.position.copy(at);deal.quaternion.copy(raised)
    }
 }
 function relative(at,zone,cb){
    const u=a+at.x,h=y+at.y,v=b+at.z
    reach(u,h,v,zone,cb)
 }
 function contacts(){
    if(!active||transition||challenged||fieldMap)return
    if(half.busy||drop||hoist||climb)return
    if(ledge){
       if(!ledge.up&&ledge.age>.179){
          action=()=>{ledge.up=time;cue('creak',.153,-.271,.921)}
       }
       return
    }
    if(!pulling)exit.offer(relief,stage,A(),B(),ladder,drawBack)
    if(!stage&&relief.turn!==2)purchase.offer(relief)
    if(pulling&&!hoist){
       for(let t of [-1.35,-.94,-.64,-.196,.18,.71]){
          at.set(0,.041,t).applyQuaternion(deal.quaternion).add(deal.position)
          relative(at,.361,place)
       }
       action=place
    }
    if(stage===2&&!hoist&&!pulling){
       for(let v of [-1.34,-.983,-.584,-.21,.18,.601,.957,1.336]){
          at.set(0,.039,v).applyQuaternion(deal.quaternion).add(deal.position)
          if(hypot(at.x-A(),at.z-B())<=1.969)relative(at,.245,pickup)
       }
    }
 }
 function endFrame(dt){
    const near=phase<2&&!room&&!activity&&abs(x-a)<87&&abs(z-b)<87
    root.visible=near
    if(!near)return
    if(relief!==journey.pairWork||!relief){
       relief=story()
       cancel()
    }
    poseSteps(dt);poseBoard(dt)
    const farSide=!phase&&active&&stage===2&&!climb&&!ledge&&!drop&&!pulling&&!hoist&&nearby()&&
       A()>.719&&B()>2.537
    half.tick(dt,relief,farSide,farSide&&!fieldMap&&!challenged,pair.back)
    pair.tick(dt,relief,active,stage,pulling,ledge,drop)
    exit.update(relief,deal,relief.laid===2,pulling||!!hoist)
    if(purchase.winding()||climb)staff.visible=false
    if(!proximate)return
    if(active&&climb)grips.ladder(climb,exit.rungs)
    else if(active&&stage===2){
       if(ledge)grips.falling(ledge)
       else if(pulling||hoist){
          const age=hoist?time-hoist.start:3
          const amount=hoist?.kind==='lay'?1-smooth((age-.148)/.402):smooth(age/.428)
          const along=hoist?.kind==='lift'?hoist.near+(1.133-hoist.near)*smooth((age-.124)/.614):1.133
          if(hoist&&hoist.kind!=='slide'){
             // Kneel to start and finish a lift. Approach this end of
             // the plank from its present position, even on a return trip.
             const lay=hoist.kind==='lay'
             const lean=lay?smooth(age/.244)*(1-smooth((age-.29)/.266)):
                smooth(age/.292)*(1-smooth((age-.307)/.494))
             look.set(0,0,along).applyQuaternion(deal.quaternion).add(deal.position).add(root.position)
             const dx=look.x-C.position.x,dz=look.z-C.position.z
             const f=lean*clamp(1-.344/Math.max(.001,hypot(dx,dz)))
             C.position.x+=dx*f
             C.position.z+=dz*f
             C.position.y-=lean*clamp(C.position.y-look.y-.672,0,.882)
          }
          grips.carrying(deal,amount,along)
       }else{
          const unstable=!landing(A(),B())&&!drop
          grips.steady(dt,unstable?clamp(.44+abs(balance)*.45+(spanAt(A(),B())?0:.268)):0)
       }
    }else grips.clear()
    if(active&&stage){
       if(!prefs.still){
          C.rotation.z+=balance*.036+.018*shudder*sin(time*19.4)
          if(ledge)C.rotation.z+=.114*sin(ledge.age*2.151)
       }
       staff.visible=false
    }
    contacts()
 }
 function intercept(code){
    if(!active||!nearby())return false
    if((climb||half.busy)&&['KeyC','KeyE','KeyF','KeyQ'].includes(code))return true
    if(ledge){
       if(code==='KeyC'){lower();return true}
       if(code==='KeyE'){if(!ledge.up&&ledge.age>.143)ledge.up=time;return true}
    }
    if(code==='Space'&&pulling){clearTurn();return true}
    if((pulling||ledge||drop||stage)&&code==='KeyQ')return true
    if(stage&&code==='KeyF')return true
    return false
 }
 function hint(){
    if(!active||!nearby())return false
    let s
    if(ledge)s='Use E to haul yourself up. C to let go.'
    else if(relief.turn!==2)s='Beside the broken stair, hold E on the crank. The rope lifts the loose steps.'
    else if(!stage&&relief.ladder)s='Below the chimney end of the loft, climb the rope ladder.'
    else if(stage<2&&relief.laid===2)s='There’s a cord underneath the plank. Pull it to bring the board back to the first span.'
    else if(stage<2)s='Go up with the stair on your left. Turn toward the loose plank at the top.'
    else if(pulling)s=placement()?'Set it down with E. Walk along the middle of the board.':
        abs(B()-middle)<.8?'Keep crouched on the crossbeam. Take the plank over near the open windows and face the chimney.':
        'Stand at the edge near the loose plank. Face along the length of the house.'
    else if(A()>.714&&B()>2.51&&!relief.resolution)s=half.hint(relief)
    else if(relief.laid===0)s='Take the loose plank. Carry it to the last board under your feet. Face the chimney.'
    else if(spanAt(A(),B()))s='Crouching helps keep your feet on the board.'
    else if(abs(B()-middle)<.43)s='Turn back. Reach for the end of the plank and pick it up again.'
    else if(relief.across&&A()>.709&&B()>2.5)s=relief.ladder?'Reach for the ladder at the edge of the floor to go back down.':'Reach down to the little roll at the edge. Let out the rope ladder.'
    else s='Look down. Crouch and follow the length of the plank.'
    label(s);return true
 }
 return {beginFrame,step,clear,speed,endFrame,record,restore,intercept,hint,
    get lift(){return active?boot:0},get inside(){return active},get high(){return stage},
    get edge(){return ledge},get carrying(){return pulling},
    get pair(){return pair},get half(){return half},get stairs(){return fall},get plank(){return deal}}
})()

