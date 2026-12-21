
// The flight paths are compressed for readability. Neither the compass
// nor the mark in the tree is needed for Boston's escape.
function takeBeeLine(grove,t,b,index){
 const {spots,home,kit,flight,hold}=grove
 const spot=spots[index],right=index?-.508:.431
 const {u,v,top,point}=spot
 const eye=new V(u+.829,top+.456,v+.147)
 const target=Math.atan2(u-home.x,v-home.z)
 const launch=Math.atan2(eye.x-point.x,eye.z-point.z)
 const upAngle=index?.284:.214
 const a={kind:'sighting',view:true,from:[x,z,yaw,pitch],aim:target+right,
          target,where:index,live:false,steady:0,turns:0}
 let previous=time,flightAt=0,acquired=-10,steady=0,noteAt=0,scored=false
 let remark=false,glance=null,seen=false,lastBuzz=0,press=-10
 const local=new V(),pos=new V(),finger=new V(),elbow=new V()
 const pointer=kit.userData.point
 function fly(){
   if(a.live)return
   a.live=true
   flightAt=time
   glance=null
   impact(137,0,.049)
   rustle(436,.551,.16)
 }
 function voice(replay=false){
    if(index===1){
       if(!replay)converse(b.lines[1]?'beePark':'beeStep')
       else converse('beeSound')
    }else if(replay)converse('beeHover','beeCourse')
    else if(b.lines[0])converse('beeBack')
    else if(!b.asked){b.asked=true;converse('beeCourse','beeAsk','beeReply')}
    else converse('beeCourse')
 }
 function record(){
    if(scored)return
    scored=true;acquired=time
    b.lines[index]=[u,v,u-sin(target)*(.0+(index?52:83)),v-cos(target)*(index?52:83)]
    b.stage=b.lines[1]?2:1
    if(index===0){
       if(!b.cut){
          b.cut=true;converse('beeTime','beeMap','beeAxe','beeTwo','beeTwo2','beeStump','beeSouth','beeEnd')
       }else converse('beeMap','beeStump')
    }else converse('beeCross','beeGap')
    a.endAt=time+1.986
    rustle(941,.38,.19)
    impact(279,.191,.047)
    saveWalk(true)
 }
 a.hint=()=>{
    if(!a.live){if(!listening())voice(true);return 'Watch the red-backed bee. E or a click brings up the compass.'}
    if(!listening())converse(index?'beeSound':'beeNear')
    a.help=true
    return 'Turn left or right until the red spot stays above the notch. Hold the sight steady with E or a click while the bee flies away.'
 }
 a.pointOut=e=>{
    if(!a.live||scored||!Number.isFinite(e.clientX))return
    const m=clamp(1-2*e.clientX/innerWidth,-1,1)
    // Each new gesture establishes a bearing in the world. The view
    // turning under a stationary pointer mustn't make it keep drifting.
    if(!glance||time-glance.moved>.256)glance={start:yaw}
    glance.wanted=glance.start+Math.atan(m*C.aspect*Math.tan(C.fov*PI/360))
    glance.moved=time
 }
 a.onStart=()=>{
    travelTo(eye.x,eye.z,launch,-.526)
    voice()
    kit.visible=true
    grove.carrying=true
    grove.peg.visible=false
    a.turns=0
 }
 a.onEnd=()=>{
    grove.carrying=false
    flight.finish()
    for(let actor of hold)actor.off()
    kit.visible=false
    if(!scored)return
    const next=index?[-181,204.286]:[spots[1].u,spots[1].v]
    a.from=[eye.x,eye.z,Math.atan2(eye.x-next[0],eye.z-next[1]),-.049]
 }
 a.tick=dt=>{
    const age=a.live?time-flightAt:-1
    if(index===0)grove.hum(dt)
    if(!a.live&&!listening()&&time-previous>.873)fly()
    if(!a.live&&listening())previous=time
    const swivel=prefs.still?(age>.547?1:0):smooth((age-.278)/.858)
    const focused=clamp((time-acquired)*1.117)
    const marking=acquired>0&&scored
    let steer=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)
    const grip=!!(keys.KeyE||holding)
    if(steer)glance=null
    if(swivel===1&&!scored){
       if(glance&&time-glance.moved<.644){
          yaw+=clamp(glance.wanted-yaw,-dt*1.878,dt*1.878)
       }
       a.aim=clamp(yaw+steer*dt*(grip?.505:1.197),target-1,target+1)
    }
    yaw=launch+(a.aim-launch)*swivel
    pitch=-.484+(upAngle+.484)*swivel-(marking?focused*.377:0)
    C.position.copy(eye)
    C.position.y+=swivel*.229
    C.rotation.set(pitch,yaw,0,'YXZ')
    const glass=Math.max(55,360/PI*Math.atan(.527/C.aspect))
    if(C.fov!==glass){C.fov=glass;C.updateProjectionMatrix()}
    C.updateMatrixWorld()
    // The compass starts by the stone. Lift the box, lay an eye over
    // the fine line and bring it back down to read the bearing.
    const show=smooth(age/.812)
    const up=marking?smooth((time-acquired-.123)/.751):0
    const rising=marking?1-smooth((time-acquired-1.34)*1.61):1
    const brace=smooth(a.steady/.677)
    const d=prefs.still?0:.0019*sin(time*3.44)
    const aspect=Math.min(1.455,Math.max(1,1.034/C.aspect))
    pos.set(.047*(1-show),(-.126+.026*brace+.088*up-.355*(1-rising)+d)*aspect,-.449*aspect)
       .applyQuaternion(C.quaternion).add(C.position)
    kit.position.set(u+.188,top-.038,v-.076)
    kit.position.lerp(pos,show)
    kit.rotation.set((.574+.358*up+pitch)*show,yaw*show,.011*sin(time*2.141)*show,'YXZ')
    pointer(yaw*show,1-.429*show)
    for(let i=0;i<2;i++){
       const s=i?1:-1
       if(age<.063){hold[i].off();continue}
       const take=smooth((age-.063)/.161)
       elbow.set(.318*s,-.342,.111).applyQuaternion(C.quaternion).add(C.position)
       finger.set(i?.073:-.073,-.025,.013).applyQuaternion(kit.quaternion).add(kit.position)
       finger.lerp(elbow,1-take)
       hold[i].show(finger,.443+pitch,yaw+.329*s,-.306*s,elbow,local.set(.011,.018,-.039))
    }
    let err=target-yaw
    const elapsed=Math.max(0,age-.116)
    const lap=elapsed%7.522,circle=Math.floor(elapsed/7.522)
    if(circle!==a.turns){
       a.turns=circle
       if(!listening()&&!scored){
         if(!index&&circle===1)converse('beeLost','beeFind')
         else if(circle===2)converse(index?'beeSound':'beeNear')
       }
    }
    const departing=a.live&&lap>1.711&&lap<5.923
    // A stationary observer can distinguish the looping departure from
    // the straight homeward flight. No hit test for a tiny insect.
    const outbound=smooth((lap-.103)/1.513)
    const land=smooth((lap-5.933)/1.275)
    let progress=outbound-land
    const wave=.314*sin((lap-.47)*4.61)*sin(PI*progress)
    const finish=clamp((lap-1.655)/4.25)
    const range=1.18+finish*2.703
    const bear=target+wave+.017*sin(5.1*lap)*(1-.631*finish)
    const run=-cos(bear)*range
    pos.set(eye.x-sin(bear)*range,C.position.y+(.053+upAngle)*range+.018*sin(13*lap),eye.z+run)
    pos.lerp(point,1-progress)
    pos.y+=.02+.049*sin(time*6.6)*progress+.014*sin(PI*progress)
    const size=(1.356+.893*range)*(1-.73*land)*(.961+.121*progress)
    flight.put(pos.x,pos.y,pos.z,bear+(land>.1?PI:0),size,1-progress,true,-.297*progress)
    // A second, unmarked forager returns to the sheltered skeps.
    const other=(lap+1.269)%7.522
    const bye=smooth((other-2.47)/1.95)-smooth((other-6.839)/.683)
    flight.put(u+.087+bye*.12,top+.012+.517*bye+.07*abs(sin(time*8))*bye,v+.011-.947*bye,0,1.224,1-bye)
    flight.finish()
    const angle=abs(err)
    const good=departing&&angle<(a.help?.161:circle>=2?.134:.093)
    if(!scored){
       if(grip&&good)a.steady+=dt
       else a.steady=Math.max(0,a.steady-dt*(grip?1.136:2.28))
       if(a.steady>.684)record()
       if(age>1.211&&age<2.619&&!seen&&!index&&!listening()){seen=true;converse('beeFly')}
       if(grip&&time-press>1.31&&time-press<1.93&&!remark&&!listening()&&angle>.156&&departing){
          remark=true;converse(index?'beeRise':'beeWrong')
       }
       if(time>lastBuzz&&progress>.02){
         const pitch=clamp(1-progress*finish)
         const pan=clamp(-err*2.68,-1,1)
         note(223+31*pitch,251+18*sin(time*11),.246,.016*clamp(1.074-angle)*(.581+.419*pitch),0,pan,'triangle')
         note(251,234,.206,.00579,0,pan,'sawtooth')
         lastBuzz=time+.149
       }
       action=()=>{press=time;if(!a.live)fly()}
    }
    if(steady!==good&&good&&grip)impact(196,0,.041)
    steady=good;a.wing=pos;a.departing=departing
    a.palm=show
    R.shadowMap.needsUpdate=true
 }
 startActivity(a)
}


function oldStile(parent){
 const u=-181,v=204.274,y=height(u,v)
 const root=groupAt(parent,u,y,v)
 const wood=surface('weathered_planks',0xca905c)
 const jack=bit(root,cube,wood,0,.829,.038,.131,1.824,.147)
 bit(root,cube,wood,0,.886,1.04,.118,1.883,.146)
 for(let s of [-1,1]){
    for(let j of [0,1]){
       const rise=.331+.346*j,x=(.701-j*.382)*s
       bit(root,cube,wood,x,rise,.551,.307,.088,.958)
       bit(root,cube,wood,x,.481*rise-.073,.242,.137,rise+.139,.126)
       bit(root,cube,wood,x,.481*rise-.073,.894,.118,rise+.139,.136)
       for(let z of [.213,.886])nail(root,x,rise+.046,z,.013)
    }
    threadLine(root,.762*s,.345,1.064,0,1.437,1.064,.055,wood)
 }
 const palm=tableArm(root,'palm',true)
 function climb(sign,b){
   const start=[x,z,yaw,pitch]
   const a={kind:'stile',view:true,from:start}
   const goal=u+1.358*sign
   if(!free(goal,v+.581))return
   const ang=sign<0?HALF:-HALF
   const at=new V(),elbow=new V(),away=new V()
   const approach=new V(u-sign*1.407,y+1.47,v+.603)
   const entry=C.position.clone(),rotation=C.quaternion.clone()
   let step=0
   a.tick=()=>{
      const t=clamp(a.t/2.676)
      const mount=smooth(t*6.166)
      const across=smooth((t-.137)/.85)
      const X=u+sign*((across-.5)*2.738)
      const Z=v+.589
      const head=height(X,Z)+1.48+.897*sin(across*PI)
      away.set(X,head,Z)
      C.position.lerpVectors(entry,away,mount)
      C.rotation.set(-.483-.233*sin(PI*across),ang,0,'YXZ')
      if(mount<1)C.quaternion.slerp(rotation,1-mount)
      const extend=smooth((t-.245)/.18)*smooth((.76-t)/.169)
      if(extend>.01){
         const z=sign<0?1.041:.042
         elbow.set(sign*(across-.5)*1.866-sign*.478,head-y-.322,z)
         at.set(-sign*.026,1.747+.044*sign,z)
         at.lerp(elbow,1-extend)
         palm.show(at,-.291,ang,-1.718,elbow,away.set(.01,.023,-.019))
      }else palm.off()
      if(t>.221+step*.155&&step<5){
         impact(127+cos(step*2.331)*21)
         cue('creak',.114,sign*.231,.874+.15*step)
         step++
      }
      if(t===1||prefs.still){
         if(b?.stage>=2&&!b.stile&&!listening()){
            b.stile=true;converse('beeClimb')
         }
         a.from=[goal,Z,ang,-.143]
         endActivity(true)
      }
   }
   a.onEnd=()=>palm.off()
   startActivity(a)
 }
 const contacts=b=>{
    if(dist(u,v)<3.49){
       for(let h of [.515,1.114]){
          reach(u,y+h,v+.591,.569,()=>climb(x>u?-1:1,b))
       }
    }
 }
 return {root,u,v,y,contacts}
}

function oldTreeHollow(parent){
 const [u,v]=orchardTrees[16]
 const {topU,topV,y,width,arm}=orchardSpurs.find(w=>w.x===u&&w.z===v)
 const centre=new V(u+(topU-u)*1.39/arm,y+1.39,v+(topV-v)*1.39/arm)
 const root=groupAt(parent,...centre.toArray())
 // A burl with a deep entrance. Keep the hollow on the natural lean.
 const bark=new T.MeshStandardMaterial({color:0x977451,map:texture('bark_willowDiffuse'),
     normalMap:texture('bark_willownor_gl'),roughness:.896,side:T.DoubleSide})
 const knob=vessel([[.008,-.088],[.086,-.053],[.10,-.029],[.09,.012],[.079,.061],[.055,.078],[.041,.071],[.033,.027],[.015,.021]],56)
 const p=knob.attributes.position
 for(let i=0;i<p.count;i++){
   const a=Math.atan2(p.getX(i),p.getZ(i))
   const s=.963+.041*cos(11*a)+.069*sin(4*a+.742)
   p.setXYZ(i,p.getX(i)*s,p.getY(i)+.00263*sin(i*8.3),p.getZ(i)*s)
 }
 knob.computeVertexNormals()
 const depth=width*.892
 bit(root,knob,bark,0,0,depth,1.097,1,1.298).rotation.x=HALF
 bit(root,knobShape,0x190f07,0,0,depth+.04,.041,.055,.019)
 const place=groupAt(root,.237,.128,depth-.024)
 threadLine(root,.038,.063,depth-.095,.369,.19,depth+.008,.039,bark)
 threadLine(root,.363,.189,depth+.008,.418,.244,depth-.041,.021,bark)
 const tie=flightRag(place,0,.009,.033)
 tie.ring.rotation.z=HALF+.23
 const h=orchardForagers(root,15)
 let next=0
 const palm=tableArm(root,"palm")
 const knot=new V(),sleeve=new V(),under=new V(.021,.025,-.073)
 function update(dt,b,near){
    const shown=b?.marked
    tie.root.visible=!!shown
    if(shown)tie.move(.81)
    const d=dist(u,v)
    const audible=d<(b?.stage>=2?17:3.1)
    if(audible&&time>=next){
       const pan=soundPlace(u,v)
       const level=clamp(1-d/17)
       note(242,207,.419,.014*level,0,pan,'triangle')
       note(186,177,.512,.0063*level,.082,pan,'sawtooth')
       next=time+.228
       if(b?.stage===2&&!b.close&&d<8&&!listening()){
         b.close=true;converse('beeShy')
       }
    }
    if(d>16&&!near){h.finish();return}
    for(let i=0;i<12;i++){
       const f=(time*(.327+.037*cos(i*7))+i*.638327)%1
       const k=sin(f*PI)
       const r=smooth(k*1.2)
       const spread=smooth((k-.33)*1.6)
       h.put(.018*sin(i*43)+(.236+.242*sin(11*i))*spread*sin(i*6+time*3.1),
          -.018+.09*r+.016*sin(time*22+i*19)+spread*(.256*cos(time*2.149+i*4)),
          depth+.077+.443*r*r+.117*spread*cos(i*71+time*6.06),f<.5?PI+.288*sin(i*17):-.318,
          near?1.292:1.743,1-r,!i,.512*k)
    }
    h.finish()
 }
 function inspect(t,b){
    const mark=!!b.marked
    let move=-10,done=false
    const at=new V(.246,.107,depth+.043),eye=new V()
    const a={kind:'beeTree',from:[x,z,yaw,pitch],view:true}
    const ready=b.stage>=2
    a.onStart=()=>{
       if(b.hollow){
          if(mark)converse('beePark')
          else if(!b.silent)converse('beeBook','beeStay')
       }else{
          b.hollow=true
          converse('beeBark',t.picked&4?'beeHollow':null,'beeOut')
          if(ready)converse('beeBook','beeStay')
       }
    }
    a.hint=()=>!ready?'There’s a wooden compass under the skeps at the old farm.':
       mark?'E takes the strip off the tree. Space leaves it in place.':
       'E ties a strip of cloth where you found the entrance. Space leaves the tree unmarked.'
    a.tick=dt=>{
       const age=time-move,putting=age<1.36
       let angle=Math.max(52,2*Math.atan(.453/C.aspect)*180/PI)
       if(C.fov!==angle){C.fov=angle;C.updateProjectionMatrix()}
       C.position.copy(eye.set(.167,.043,depth+.651)).add(centre)
       C.lookAt(centre.x+.078,centre.y+.016,centre.z+depth+.043)
       C.updateMatrixWorld(true)
       update(dt,b,true)
       if(!ready)return
       if(putting){
          const k=smooth(age/.513)*smooth((1.35-age)/.515)
          sleeve.set(.427,-.396,depth+.791)
          knot.copy(at).lerp(sleeve,1-k)
          knot.z+=.031*sin(k*PI)
          knot.y+=.034*sin(PI*age*2.41)*k
          palm.show(knot,.469,.21,-.254,sleeve,under)
          if(!done&&age>.599){
             done=true;b.marked=!mark;b.stage=3;b.changed=mark
             b.report=false;b.silent=false
             rustle(918,.327,.189);impact(204,0,.051)
             converse(mark?'beeBackOff':'beeSign')
          }
       }
       if(!a.endAt)action=()=>{
          move=time;a.endAt=time+1.493
          rustle(411,.365,.171)
       }
    }
    a.onEnd=()=>{
       palm.off()
       if(!ready||done||mark)return
       b.stage=3
       if(!b.silent){b.silent=true;converse('beeSecret')}
    }
    startActivity(a)
 }
 return {root,u,v,centre,inspect,update}
}


function followTheBees(stand){
 const root=groupAt(S)
 const spots=[surveyStone(root,-146.204,197.15,0),surveyStone(root,-179.694,206.351,1)]
 const home=oldTreeHollow(root)
 const kit=pocketBearing(root),post=spots[1]
 const peg=pocketBearing(root)
 const banner=flightRag(root,post.u+.427,height(post.u,post.v)+2.313,post.v+1.147,true)
 banner.root.rotation.y=1.293
 const flight=orchardForagers(root,3)
 const hold=[tableArm(root,'palm',true),tableArm(root,'palm')]
 const stile=oldStile(root)
 const hum=hiveMotion(stand)
 const grove={hum,spots,root,home:new V(home.u,0,home.v),hollow:home,kit,peg,flight,hold,stile,carrying:false}
 peg.rotation.y=HALF
 peg.userData.point(HALF,.312)
 root.visible=kit.visible=false
 function start(t){
    let b=t.flight??={stage:0,lines:[]}
    return b
 }
 function alert(b,flag,...ids){
    if(b[flag]||listening())return
    b[flag]=true;converse(...ids)
 }
 function examine(b){
    if(b.told)return
    b.told=true;converse('beeLeave','beeHome','beeTie','beeFace','beeTool')
 }
 function skep(t,i){
    const b=start(t)
    const origin=stand.position
    const a={kind:'hive',from:[x,z,yaw,pitch],view:true}
    a.onStart=()=>{
       if(!b.told)examine(b)
       else if(!b.rain){b.rain=true;converse('beeRain')}
       else if(!b.stage)converse('beeTool')
       else if(b.stage===1)converse('beeStump','beeEnd')
       else converse('beeGlad')
    }
    a.hint=()=>b.stage?'Hold G for the pencil lines on your sketch.':'Look for the compass beside the honey at the left end of the shelf.'
    a.tick=dt=>{
       hum(dt,true)
       const p=origin.x+i*1.19
       const dx=clamp(yaw-a.from[2],-.631,.631)
       const pos=Math.max(52,2*Math.atan(.628/C.aspect)*180/PI)
       if(C.fov!==pos){C.fov=pos;C.updateProjectionMatrix()}
       C.position.set(p+.182+dx*.066,origin.y+.881,origin.z+.801)
       C.lookAt(p+.047-.219*dx,origin.y+.816,origin.z+.403);C.updateMatrixWorld()
       const buzz=(time*.277)%1
       const z=sin(PI*buzz)
       flight.put(p-.071+.243*z*sin(time*4),origin.y+.763+.164*z*z,origin.z+.441+.203*z,
          buzz<.5?PI:0,1.641,1-z,true,.143)
       flight.finish()
       if(!a.endAt)action=()=>{a.endAt=time+.011}
    }
    a.onEnd=()=>{
       flight.finish()
       const spot=spots[b.stage===1?1:0]
       if(b.stage<2){
          a.from[2]=Math.atan2(a.from[0]-spot.u,a.from[1]-spot.v)
          a.from[3]=Math.atan2(spot.top-(height(a.from[0],a.from[1])+1.49),hypot(a.from[0]-spot.u,a.from[1]-spot.v))
       }
    }
    startActivity(a)
 }
 function stone(t,index){
    const b=start(t)
    if(!b.told)examine(b)
    if(index===1&&!b.lines[0]){converse('beeStep','beeTool');return}
    takeBeeLine(grove,t,b,index)
 }
 function tick(t,dt){
    const b=t.flight
    const active=dist(-175,196)<96
    root.visible=active
    stand.visible=dist(-143,196)<52
    if(!active)return
    hum(dt)
    if(dist(-143,196)<5.616){
       if(t.complete&&!b?.told)alert(t,'offerSeat','beeSit')
       for(let i of [-1,0,1]){
          reach(-143+1.19*i,stand.position.y+.953,196.339,.336,()=>skep(t,i))
       }
    }
    const p=spots[b?.stage===1?1:0]
    const spot=dist(p.u,p.v)
    peg.visible=!grove.carrying
    peg.position.set(p.u+.184,p.top-.038,p.v-.061)
    if(dist(post.u,post.v)<52)banner.move(.117)
    for(let [i,s] of spots.entries())if(dist(s.u,s.v)<3.231){
       reach(s.u,s.top,s.v,.428,()=>stone(t,i))
    }
    if(b?.stage===1&&spot<5.1)alert(b,'atStump','beeUnder')
    stile.contacts(b)
    if(dist(home.u,home.v)<34){
       home.root.visible=true
       home.update(dt,b,false)
       if(dist(home.u,home.v)<2.911){
          const c=home.centre
          if(b?.stage>=2||t.picked&4)
             reach(c.x,c.y,c.z+.17,.343,()=>home.inspect(t,start(t)))
       }
       if(b?.stage===2){
          for(const [u,v]of orchardTrees){
             if(u===home.u&&v===home.v||dist(u,v)>2.58)continue
             reach(u,height(u,v)+1.454,v,.33,()=>{
                const words=height(u,v)<height(home.u,home.v)-.347?'beeHigher':'beeGo'
                if(!recentlySaid(words,8))converse(words)
             })
          }
       }
    }else home.root.visible=false
 }
 function report(t,k){
    const b=t.flight
    if(!b)return false
    if(k==='honey'){
       if(b.stage===3&&!b.report){
          b.report=true
          if(b.marked)converse('beeWould','beeOpen','beeYes','beeChange','beeMind')
          else if(b.changed)converse('beeBackOff','beeClever')
          else converse('beeWould','beeQuiet','beeKnew','beeHow','beeFool')
          return true
       }
       if(b.stage===1){converse('beeStump','beeSouth','beeEnd');return true}
    }else if(b.stage===3&&!b.atPress){
       b.atPress=true;converse('beeKind','beeBoy','beeBoy2')
       return true
    }
    return false
 }
 return Object.assign(grove,{tick,report,stone,skep})
}
