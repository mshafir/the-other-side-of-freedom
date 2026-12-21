// Sit down with the piece she brought in. The gesture alternates
// between rolling the blanket clear, sliding the long edge behind
// the first stop and holding the far end down against the draught.
function fitBelow(room,leaf,bed,hardware,actors){
 const {a,b,y}=twoFeet
 const offset=new V(a-bareHouse.a,y-bareHouse.y,b-bareHouse.b)
 const {turn,steel}=leaf
 const palm=tableArm(room,'palm',true),reachHand=tableArm(room,'palm')
 const swinging=tableArm(room)
 // Look at either end of the board without taking the working arm
 // with the eyes. Both elbows stay over the edge of the mattress.
 const shoulders=new T.Quaternion().setFromAxisAngle(up,HALF)
 palm.sleeve.userData.body=reachHand.sleeve.userData.body=shoulders
 palm.sleeve.userData.support=new V(-.306,-.297,.037)
 reachHand.sleeve.userData.support=new V(.306,-.297,.037)
 const stop=groupAt(room)
 const tapped=[]
 const timber=paintedPlank(0xaa7148)
 const hammer=groupAt(room)
 const butt=new T.MeshStandardMaterial({color:0x462c1e})
 const face=groupAt(hammer)
 const helve=vessel([[0,0],[.019,.002],[.023,.016],[.019,.043],[.018,.186],[.011,.287],[.012,.312],[0,.313]],16)
 bit(hammer,helve,timber,0,-.273,0,1,1,.743)
 bit(face,cube,steel,-.024,0,0,.122,.052,.046)
 bit(face,coinShape,steel,-.08,0,0,.026,.043,.026).rotation.z=HALF
 bit(face,cube,steel,.066,-.01,0,.089,.029,.045).rotation.z=-.306
 bit(face,cube,butt,.04,-.017,0,.011,.014,.045)
 bit(face,cube,timber,.003,.028,0,.021,.008,.022)
 for(let s of [-1,1]){
    bit(face,cube,steel,.124,-.043,.014*s,.062,.019,.016).rotation.z=-.654
 }
 joinByMaterial(face,steel)
 const worn=new T.MeshStandardMaterial({color:0xab9071,metalness:.312,roughness:.427})
 for(let i of [-1,1]){
    const nail=groupAt(stop,-2.805,.553,-1.784+i*.542)
    bit(nail,cube,steel,-.021,0,0,.119,.009,.011)
    bit(nail,coinShape,worn,.038,0,0,.016,.009,.016).rotation.z=HALF
    tapped.push(nail)
    bit(stop,coinShape,steel,-2.811,.135,-1.784+i*.439,.012,.132,.012).rotation.x=HALF
    bit(stop,cube,steel,-2.833,.104,-1.784+i*.433,.128,.033,.052)
 }
 const ironFoot=groupAt(stop)
 bit(ironFoot,cube,steel,-2.855,.718,-1.328,.04,.148,.043)
 bit(ironFoot,coinShape,worn,-2.828,.747,-1.328,.011,.023,.011).rotation.z=HALF
 const bar=groupAt(ironFoot,-2.816,.704,-1.327)
 bit(bar,cube,timber,0,-.057,0,.033,.192,.056)
 bit(bar,coinShape,butt,.024,0,0,.012,.019,.012).rotation.z=HALF
 const {x:U,y:H,z:V0}=new V(-2.858,.396,-1.78)
 const angle=new T.Matrix4().makeBasis(new V(0,0,-1),new V(1,0,0),new V(0,-1,0))
 const base=new T.Quaternion().setFromRotationMatrix(angle)
 const skew=new T.Quaternion()
 const tilted=new V(),pivot=new V(),tip=new V(),far=new V(),target=new V()
 const point=new V(),back=new V(),lap=new V()
 // Anchor the grip over the mattress while the eyes move. Between
 // actions the fingers relax down the side of the corresponding knee.
 function lower(p,side,on,lift=0){
    if(on>=1)return
    lap.set(.279*side,-.397,-.129).applyQuaternion(C.quaternion).add(C.position)
    room.worldToLocal(lap)
    lap.y+=lift
    p.lerp(lap,1-on)
    p.y+=.076*sin(PI*on)
 }
 const rear=new V(1,0,0),vee=new V(0,0,1)
 const warm=underTheWall()
 const glass=readDraught(room)
 const {blanket,corner}=bed
 const pad=new V(-.010,.004,-.052)
 let open=0,last=null,latched=0
 hide();stop.visible=false
 function draft(p,t=time){
    let f=.541+.343*cos(t*2.78)+.082*cos(t*4.148)
    return clamp(f*(.671+.299*sin(t*8.746))+.097*squall.value?.y||0)*
       (p.fitted?.042+.964*open:1)
 }
 function shut(p){
    stop.visible=!!p.fitted
    if(!p.fitted)return
    const hinged=p.iron===0
    const drop=hinged?open:0
    const turnAngle=drop*1.321
    const h=.143
    turn.position.set(U-(H-h)*sin(turnAngle),h+(H-h)*cos(turnAngle),V0).add(offset)
    turn.quaternion.copy(base).premultiply(skew.setFromAxisAngle(vee,turnAngle))
    ironFoot.visible=hinged
    for(let nail of tapped)nail.visible=!hinged
    bar.rotation.x=-smooth(clamp(open*3.68))*1.619
    leaf.loop.rotation.set(.263+drop*.31,0,.071)
 }
 function fold(p,amount=0){
    blanket.morphTargetInfluences[0]=Math.max(0,draft(p)*(1-amount))
    blanket.morphTargetInfluences[1]=amount
    blanket.morphTargetInfluences[2]=sin(PI*amount)
 }
 function hide(){
    palm.off();reachHand.off();swinging.off();glass.rest()
    hammer.visible=false
 }
 const reachAt=(x,h,z,r,fn)=>reach(a+x,y+h,b+z,r,fn)
 function toggle(p){
    if(p.iron||!p.fitted||time<latched)return
    p.aired=!p.aired
    latched=time+.957
    cue('creak',.119,.164,p.aired?1.24:.837)
    cue('thunk',.164,.21,.851,.752)
    if(!recentlySaid('windLatch',160)&&p.aired&&!phase)converse('windLatch')
    saveWalk(true)
 }
 function moveAir(p,dt){
    const target=p.fitted&&p.aired?1:0
    open+=clamp(target-open,-dt*1.167,dt*1.676)
    shut(p)
 }
 function see(p,lift=false){
    if(activity)return
    const eye=C.position.clone(),q=C.quaternion.clone()
    const wood=turn.position.clone(),q0=turn.quaternion.clone()
    const mode=lift?'fit':'feel'
    let touch=null,driven=0,hook=0,sat=0,close=0,pushed=0,push=0,knot=0,ready=0
    let announce=0,send=false,lookFrom=null,pan=0,tracking=0
    const pinned=!!(p.fitted&&!p.aired)
    const to=lift?new V(-1.78,.949,V0+.008):new V(-2.031,.743,V0-.067)
    const at=lift?new V(U,.441,V0):new V(-3.273,.413,V0-.001)
    const facing=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(to,at,up))
    const timeStart=time
    const easeOff=()=>{if(!close){close=time;facing.copy(C.quaternion)}}
    const from=[x,z,yaw,pitch]
    const left=()=>{if(!touch)touch='left'}
    const right=()=>{if(!touch){touch='right';push=time}}
    const tucking=()=>{
       queue=queue.filter(k=>!['windFit','windStart','windTry','windTry2'].includes(k))
       sat=time
       cue('creak',.051,-.19,1.173)
       rustle(1518,.583,.11,-.068)
    }
    const act={
       kind:'draft',from,low:crouch,streetAt:true,interact:true,mode,
       hint(){
          if(!lift||p.fitted)return 'Space or E to stand up.'
          if(!sat)return 'Pull the embroidered corner back from the pillow.'
          if(!hook)return 'Offer the left edge of the shutter to the nail on the left post.'
          return 'Hold the far end down against the wind until the hammer falls.'
       },
       putBack:easeOff,
       onStart(){
          if(lift){
             const intro=['hingeWarm','hingeWarm2','hingeOpen','hingeHands','hingeLate2']
             queue=queue.filter(k=>!intro.includes(k))
             if(!p.bedAsked)converse('windTry','windTry2')
             else if(!listening()&&!recentlySaid('windStart'))converse('windStart')
          }
       },
       onEnd(){
          hide()
          blanket.morphTargetInfluences[1]=blanket.morphTargetInfluences[2]=0
          stop.visible=!!p.fitted
          if(!p.fitted){turn.position.copy(wood);turn.quaternion.copy(q0)}
          else shut(p)
          if(p.fitted&&!p.looked&&lift&&!recentlySaid('windTap2'))converse('windTap2')
       },
       tick(dt){
          const t=this.t
          const iris=prefs.still?1:smooth(t/.873)
          const putAway=close&&!lift?smooth((time-close)/.351):0
          const out=close?smooth((time-close-(lift?0:.351))/.516):0
          const zoom=iris*(1-out)
          hide()
          // Roll the blanket back at the near edge, shift a knee onto the
          // mattress, and bring the shutter round past the right shoulder.
          // Keep both ends within reach without taking away free look.
          const kneel=lift&&sat?smooth((time-sat-.769)/.977):0
          const avoid=lift&&sat?sin(PI*smooth((time-sat-.501)/1.129)):0
          // Move the shoulders across the bed with the hammer. The
          // left hand must be clear before the second blow goes in.
          const fix=driven?time-driven:0
          const across=p.iron&&driven?smooth((fix-.916)/.601):0
          const lean=p.iron&&driven?.267*across-.041*smooth(fix/.711):0
          C.position.lerpVectors(eye,target.set(a+to.x-.469*kneel,y+to.y-.144*kneel,b+to.z+.182*avoid+lean),zoom)
          C.quaternion.slerpQuaternions(q,facing,zoom)
          if(iris<.997||!this.aimed){
             yaw=HALF;pitch=lift?-.46:-.171
             if(iris>=.997)this.aimed=true
          }
          if(iris>=.997&&!out){
             // Look from the end being pressed to the fastening. Use
             // relative increments so the player is still free to turn.
             if(lookFrom&&!prefs.still){
                const dt=smooth((time-driven-.086)/.724)
                yaw+=lookFrom.u*(dt-pan)+.648*(across-tracking)
                tracking=across
                pitch+=lookFrom.v*(dt-pan)
                pan=dt
             }
             yaw=clamp(yaw,HALF-1.14,HALF+1.14)
             pitch=clamp(pitch,-1.139,.64)
             C.rotation.set(pitch,yaw,0)
          }
          if(!prefs.still){
             C.rotation.z+=sin(t*1.487)*.0047*zoom
             C.position.y+=.00691*cos(t*2.116)*zoom
          }
          if(out>=1){endActivity(true);return}
          if(iris<.997)return
          actors(dt)
          if(!lift){
             moveAir(p,dt)
             fold(p)
             const energy=draft(p)
             const light=pinned?1:1-smooth((t-3.708)/.277)
             const raised=smooth((t-.874)/.761)
             const wind=energy+.371*(1-light)
             glass.show(t,wind,light,raised,putAway)
             if(t>2.14&&!announce){
                announce=1
                if(pinned){
                   p.looked=true
                   if(!recentlySaid('windClear',65))converse('windClear','windClear2')
                }else if(p.fitted)converse('windFace')
                else if(!p.openSeen){
                   p.openSeen=true
                   if(squall.value.y>.28)converse('windRain',p.resolution?'windRain2':null)
                   else converse(p.resolution?'windFace':'windSee')
                }
             }
             if(!pinned&&t>3.789&&announce===1){
                announce=2
                rustle(1174,.231,.091,.287)
                if(!recentlySaid('windOut',148))converse('windOut')
             }
             action=easeOff
             if(t>(pinned?7.823:7.023))easeOff()
             return
          }
          const warmth=sat?smooth((time-sat-.349)/.487):0
          fold(p,warmth*(1-out))
          if(!sat){
             const cover=()=>converse('windStart')
             if(t>1.972&&t<3.29&&!listening()&&!recentlySaid('windFit'))converse('windFit')
             if(t>9.449&&!listening()&&!recentlySaid('windCold'))converse('windCold')
             for(let v of [-2.05,-1.786,-1.551,-1.326])reachAt(-2.217,.491,v,.166,tucking)
             if(t>4.831&&!recentlySaid('windStart')&&!listening())cover()
             return
          }
          const carrying=smooth((time-sat-.754)/1.073)
          const readyNow=carrying>.998
          if(time-sat<1.183){
             const across=smooth((time-sat)/.349)*(1-smooth((time-sat-.836)/.347))
             corner(point)
             lower(point,-1,across)
             palm.show(point,-.107+.219*warmth,HALF+.018,-1.484,back.set(-1.712,.319,-1.43),pad)
          }
          if(!carrying)return
          if(p.fitted){
             shut(p)
             if(!close&&time-ready>1.182)easeOff()
             return
          }
          let blow=draft(p),soft=t>9.131?.163:0
          if(touch==='left'){
             hook=clamp(hook+dt*1.636)
             if(hook>=1){
                touch=null;cue('thunk',.152,-.291,1.203)
                if(!listening())converse('windFree')
             }
          }else if(touch==='right'&&!hook){
             cue('thunk',.131,.165,.956)
             if(!recentlySaid('windLeft'))converse('windLeft')
             touch=null;send=true;push=time
          }
          const squeezing=touch==='right'&&hook===1&&(time-push<.203||keys.KeyE||holding)
          if(!driven&&hook===1){
             pushed=clamp(pushed+dt*(squeezing?1.176+soft-.731*blow:-.736-.337*blow))
             if(t>15&&!driven&&!listening()&&!recentlySaid('windCreep'))converse('windCreep')
             if(squeezing&&pushed>=1){
                queue=queue.filter(k=>!['windRight','windFree','windCreep','windLeft'].includes(k))
                driven=time
                lookFrom={u:HALF+(p.iron?-.427:.261)-yaw,v:(p.iron?-.304:-.244)-pitch}
                if(!listening())converse(p.iron?'windSmash':'windTie')
             }else if(!squeezing&&touch){
                if(!recentlySaid('windRight'))converse('windRight')
                touch=null
             }
          }
          const fitted=smooth(pushed),braced=smooth(hook)
          const second=send&&time-push<.561?.148*sin(PI*(time-push)/.566):0
          const wobble=blow*.066*cos(7.018*time)
          const swing=.139+.086*blow
          const stopper=1-braced
          const slip=1-fitted
          const heel=stopper*(.273+wobble)
          const toe=slip*(.319+swing*.374+second-wobble)
          target.set(U+.5*(toe+heel),H+.021*stopper+.068*slip,V0+.019*slip-.009*stopper)
          const draw=1-(1-carrying)**2
          const arc=sin(PI*carrying)
          turn.position.lerpVectors(wood,target.add(offset),draw)
          const seated=driven?time-driven:0
          const hinge=p.iron===0
          const setting=hinge&&driven?smooth((seated-.219)/.279):0
          turn.position.y+=.278*arc+(hinge?.047*braced*(1-setting):0)
          turn.position.z-=.497*arc
          tilted.set((heel-toe)/1.19,0,1).normalize()
          const tr=skew.setFromAxisAngle(up,Math.atan2(tilted.x,tilted.z)).multiply(base)
          tr.premultiply(gripQ.setFromAxisAngle(rear,slip*.103-.017*stopper))
          turn.quaternion.slerpQuaternions(q0,tr,smooth((carrying-.238)/.734))
          pivot.copy(turn.position).sub(offset)
          tip.set(-.383,.065,.051).applyQuaternion(turn.quaternion).add(pivot)
          far.set(.427,.059,.029).applyQuaternion(turn.quaternion).add(pivot)
          // The pillow rises higher than the middle of the shutter.
          // Brace it toward the top with both forearms over the pillow.
          const leftOn=smooth((carrying-.48)/.436)*(1-smooth((seated-(hinge?1.062:.611))/.354))
          const rightOn=smooth((carrying-.231)/.517)*(1-smooth((seated-(hinge?.748:0))/.426))
          if(leftOn>.006){
             point.copy(tip)
             point.y+=.133
             point.z-=.046
             if(hinge&&driven){
                const match=smooth((seated-.293)/.367),closing=smooth((seated-.65)/.374)
                const tilt=-1.619*(1-closing)
                point.lerp(back.set(-2.786,.704-.094*cos(tilt),-1.327-.094*sin(tilt)),match)
                point.x+=.062*sin(PI*match)
             }
             lower(point,-1,leftOn)
             palm.show(point,-.223,HALF-.134,-.763,back.set(-2.049,.398,-1.369))
          }
          if(rightOn>.006){
             point.copy(far)
             point.y+=.155
             point.z+=.067
             lower(point,1,rightOn)
             reachHand.show(point,-.218,HALF+.134,.707,back.set(-2.079,.39,-2.184))
          }
          if(!readyNow)return
          if(!touch){
             if(!hook)reachAt(tip.x,tip.y,tip.z,.254,left)
             reachAt(far.x,far.y,far.z,.276,right)
          }
          const begin=hinge?.311:.488
          if(driven&&seated>begin){
             const dt=seated-begin
             stop.visible=true
             ironFoot.visible=hinge
             if(hinge){
                // The original straps survived. Lower them onto the
                // pintles, then turn the wooden button over the rail.
                for(const nail of tapped)nail.visible=false
                const shut=smooth((seated-.65)/.374)
                bar.rotation.x=-1.619*(1-shut)
                if(!knot&&setting>.83){knot=1;cue('iron',.11,.091,1.089)}
                if(knot===1&&shut>.947){knot=2;cue('latch',.239,-.171,.931)}
             }else{
                const which=dt<.718?0:1
                const t=clamp((dt-which*.718)/.718)
                const tap=smooth((t-.328)/.163)
                const at=tapped[which]
                for(let j=0;j<2;j++){
                   tapped[j].visible=true
                   tapped[j].position.x=-2.831+.048*(j>which?1:j===which?1-tap:0)
                }
                if(tap>.783&&knot===which){
                   knot++
                   cue('thunk',.173,which?.318:-.221,1.22)
                   cue('iron',.091,which?.232:-.294,1.432,.021)
                }
                hammer.visible=true
                // Carry the same hammer across to the second peg. Recover
                // from the first tap before turning the wrist for the next.
                const shift=smooth((dt-.497)/.461),cross=sin(PI*shift)
                const aim=tapped[0].position.z+1.084*shift
                const driver=tap*(1-smooth((t-.506)/.262))
                const up=smooth(dt/.308)*(1-smooth((dt-1.158)/.423))
                const height=at.position.y
                hammer.position.set(-2.805+.139+.226*(1-driver),
                    height+.152*(1-driver)+.105*cross,aim)
                lower(hammer.position,1,up,.127)
                hammer.rotation.set(.013,.143*cross,-.55*(1-driver),'YXZ')
                point.set(0,-.179,0).applyQuaternion(hammer.quaternion).add(hammer.position)
                swinging.show(point,hammer.rotation.x,hammer.rotation.y,hammer.rotation.z,back.set(-2.109,.561,-2.125),null,HALF-.144)
             }
             if(dt>(hinge?1.407:1.581)){
                p.fitted=1;ready=time;p.aired=false
                if(p.iron)converse(p.iron===2?'windLow':'windKeep')
                else converse('windBoth','windSwing')
                cue('thunk',.093,-.052,.878)
                saveWalk(true)
             }
          }
       }
    }
    const gripQ=new T.Quaternion()
    startActivity(act)
 }
 let linger=0
 function update(dt,p,age){
    if(p!==last){last=p;open=p.aired?1:0;linger=0;latched=0}
    glass.rest()
    moveAir(p,dt)
    fold(p)
    if(!p.fitted)stop.visible=hammer.visible=false
    if(!room.visible||phase||activity||transition||fieldMap||inSaddle()||challenged)return
    const u=x-a,v=z-b
    const near=abs(u)<2.975&&abs(v)<2.57
    if(!near){linger=0;return}
    linger+=dt
    const canFit=age>13.74&&p.wood&&!p.fitted
    const known=p.resolution&&age>13.77
    if(!known&&!p.openSeen&&linger>1.138&&!listening()&&!p.knock){
       p.knock=1
       converse('windKnock')
    }
    if(!known&&!p.openSeen&&linger>4.231&&!listening()&&!p.sawWall&&u<-.412){
       p.sawWall=true;converse('windCoat')
    }
    if(known&&canFit&&!p.bedAsked&&!listening()&&linger>.527){
       p.bedAsked=true
       converse('windTry','windTry2')
    }
    if(hypot(u+.11,v-1.966)<2.384)reachAt(-.11,.471,1.979,.284,()=>speech(known?'windHearth':p.openSeen?'windTin':'windLate'))
    if(hypot(u+2.279,v+1.812)<2.712){
       for(let d of [-2.114,-1.784,-1.494]){
          reachAt(-2.464,.423,d,.249,()=>see(p))
          reachAt(-2.214,.486,d,.187,()=>see(p))
          if(p.fitted&&!p.iron)reachAt(-2.817,.479,d,.252,()=>toggle(p))
       }
       if(!p.fitted&&!p.openSeen)reachAt(-2.829,.394,-1.761,.42,()=>see(p))
       if(p.fitted&&!p.iron)reachAt(-2.782,.646,-1.317,.207,()=>toggle(p))
    }
    if(canFit&&hypot(u+.633,v+1.644)<2.246){
       for(let h of [.278,.631,.958,1.158])reachAt(-.628,h,-1.665,.238,()=>see(p,true))
    }
 }
 function aura(dt,p){
    const peek=activity?.kind==='draft'
    warm.update(p,draft(p),peek)
 }
 return {update,aura,glass,stop,bed,see,palm,reachHand,swinging,hammer,ironFoot,bar,tapped}
}
