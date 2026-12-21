// The paper and the pocket rule have sources. Ralph's spoiled timber,
// finding the rule inside a roll of canvas, and the conversation with
// Boston about how its owner might claim it are imagined.
const shortMeasure=(()=>{
 const spareSeed=seed;seed=17792003
 const u=52.148,v=3.806,y=height(u,v+.492)+.789
 const g=actorAt('ralph','ralph','cooper',u+1.372,v-.065,-1.32,1.786,'join',{gear:movementRig('cooper',1.786,true)})
 const {work:root,task}=workSurface(S,u,v)
 root.position.y=y;root.visible=false
 g.atWindow=true;g.tag='Ralph'
 const b=joinersChest(root)
 const {frame:saw,rod}=narrowSaw(root);saw.visible=false
 // An oilstone at the far end of the bench. Rest the chisel on the
 // board before turning to speak. The cutting edge describes a short
 // oval on the stone, with the handle tilted to the bevel.
 const brassBand=workMetal(0xe6c075,.623)
 const joinIron=workMetal(0xb9b0a7,.619)
 const honeWood=paintedPlank(0xa77848)
 const hone=groupAt(root,.858,.001,-.028)
 bit(hone,sawpit,honeWood,0,.013,0,.331,.026,.193)
 bit(hone,sawpit,0x564d43,0,.039,-.028,.293,.029,.116)
 for(const sign of [-1,1]){
    bit(hone,sawpit,honeWood,.152*sign,.032,-.028,.021,.023,.151)
    bit(hone,coinShape,brassBand,sign*.12,.029,.067,.006,.006,.006)
 }
 bit(hone,sawpit,honeWood,0,.036,.076,.335,.043,.042)
 const chisel=groupAt(hone)
 bit(chisel,sawpit,joinIron,.051,0,0,.102,.006,.032)
 bit(chisel,sawpit,0x677177,.012,-.001,0,.024,.003,.032).rotation.z=-.017
 bit(chisel,coinShape,joinIron,.108,.001,0,.008,.05,.008).rotation.z=HALF
 bit(chisel,coinShape,brassBand,.134,0,0,.015,.024,.015).rotation.z=HALF
 bit(chisel,coinShape,honeWood,.198,0,0,.019,.119,.019).rotation.z=HALF
 bit(chisel,coinShape,brassBand,.253,0,0,.023,.012,.023).rotation.z=HALF
 bit(chisel,knobShape,honeWood,.262,0,0,.022,.016,.022)
 let workStance=1,workTime=1.127
 const bevelTip=new V()
 const {small,spare,blank,waste,guide,scratch,knife,pencil,bevel,mark,paper,pitch:bevelAngle,lip,back,lean,x:half,span}=b
 const {body,eye,arc,arm}=bevel
 const pinZ=.135,copyX=half-.009,copyZ=lip-.008
 const baseY=.0334,copyY=.0536,benchZ=.19,blankY=.0137
 const elbow=new V(),grip=new V()
 const point=new V()
 const boardGrip=new V(),ink=new V()
 const left=tableArm(root,'palm',true),right=tableArm(root,'palm')
 const finger=handOnTable(root,{point:true})
 const closing=tableArm(root)
 const paperGrip=handOnTable(root,{reach:.741,behind:.406})
 const bill=groupAt(root)
 const walkGrip=tableArm(bill,'pinch',true)
 const qSlip=new T.Quaternion(),billEdge=new V(1,0,0)
 const way=groupAt(root,50.839-u,-.795,4.24-v)
 const stake=bit(way,quayPlank,paintedPlank(0x8b5d3a),0,.853,0,2.35,.168,.169)
 stake.rotation.z=HALF
 bit(way,sawpit,new T.MeshBasicMaterial({map:surface('raw_plank_wall').map,color:0xf8eac8}),0,1.53,.104,.303,.348,.042)
 bit(way,sawpit,paintedPlank(0x93704e),0,1.734,.059,.415,.041,.207).rotation.x=.184
 const bolt=bit(way,coinShape,workMetal(0x65462f),0,1.587,.127,.006,.018,.006)
 bolt.rotation.x=HALF
 const post=new V(50.839,y+.739,4.389)
 const mallet=groupAt(root)
 bit(mallet,quayPlank,paintedPlank(0x966437),.066,0,0,.138,.068,.077)
 bit(mallet,dryPeg,paintedPlank(0xc49c6a),.061,.014,.156,.015,.432,.014).rotation.x=HALF
 mallet.position.set(.517,.073,-.284)
 const fingertips=handOnTable(root,{point:true,far:true,pale:true,coat:0x654733})
 let active=null,prior=null,onPost=false,stamped=false,delay=-830
 const state=()=>journey.comments
 const progress=()=>state().ruleAt||0
 const getPlaced=()=>!!state().ruleUp
 const tagged=()=>!!state().ruleInitials
 const seenPeggy=()=>!!(state().seedTalk||state().seedRounds||state().seedTried||state().seedCall)
 function offHands(){
    for(let h of [left,right,finger,fingertips,closing,paperGrip,walkGrip])h.off()
 }
 function story(...ids){
    if(!ids.length)return
    if(currentTalker===g&&listening())converse(...ids)
    else sayHere(g,...ids)
    ambientDue=time+14.6
 }
 // If the next physical step has already happened, cut queued instructions.
 // Preserve a spoken question and its answer. Never talk through work
 // the player finished a minute ago.
 const pairs={
    ruleVoice:['ruleLook'],ruleLook:['ruleCount'],ruleTry:['ruleLook2','ruleWrapped'],ruleLook2:['ruleWrapped'],
    ruleStrip:['ruleSeed'],rulePeg:['rulePeg2','rulePeg3'],ruleHorse:['ruleHorse2'],
    ruleSell:['ruleBuy','ruleDream','ruleLord'],ruleBuy:['ruleDream','ruleLord'],ruleDream:['ruleLord'],
    ruleWord:['ruleDress','ruleShirt','ruleSail'],ruleDress:['ruleShirt','ruleSail'],ruleShirt:['ruleSail'],
    rulePocket:['ruleCourt'],ruleMend:['ruleMeasure'],ruleMark:['ruleSource','ruleStory'],
    ruleSource:['ruleStory'],ruleBoat:['ruleCloth'],ruleDay:['ruleScrap'],
    ruleWaste:['ruleBad','ruleGood'],ruleBad:['ruleGood'],ruleOld:['ruleShort'],
    ruleWho:['ruleHave'],ruleHave:['ruleKnow'],ruleGuard:['ruleOar','ruleFriend','ruleCapture'],
    rulePress:['ruleSmut'],ruleShow:['ruleDone','ruleOdd']
 }
 function moveOn(){
    if(currentTalker!==g||!listening())return
    const required=pairs[voiceId]
    queue=queue.filter(id=>required?.includes(id))
 }
 function speak(){
    const c=state()
    if(activity||phase||room||currentTalker===g&&listening()&&!(getPlaced()&&journey.day>c.ruleDay&&!c.ruleNews))return
    if(currentTalker===g&&listening())hush()
    if(getPlaced()){
       if(c.ruleDay<journey.day&&!c.ruleNews){
          c.ruleNews=true
          story('ruleHappened','ruleName',...(tagged()?
             ['ruleLater','ruleAsk','ruleAsk2','ruleAgain']:
             ['ruleSecret','ruleTrick','ruleProof','ruleCare','ruleNo']))
       }else if(c.ruleNews&&!c.ruleFound){
          c.ruleFound=true;story('ruleWhere2','ruleGone')
       }else if(!c.ruleCoat&&c.ruleFolds){
          c.ruleCoat=true;story('ruleSide','ruleFold2','ruleSmall')
       }else if(!seenPeggy()&&!c.ruleSent){
          c.ruleSent=true;story('rulePeggy')
       }else if(c.ruleDay===journey.day&&c.ruleAskDay)story('ruleOne')
       else{c.ruleAskDay=true;story(c.ruleDay===journey.day?'ruleMaybe':'ruleGrin')}
       return
    }
    if(progress()===11){story('ruleGrey');return}
    if(progress()||c.ruleTalk){story('ruleReopen');return}
    c.ruleTalk=true
    story(...(c.ruleCall?[]:['ruleVoice']),'ruleLook','ruleCount','ruleTry','ruleLook2','ruleWrapped')
 }
 function display(retain=false){
    const p=progress()
    if(!retain)offHands()
    saw.visible=false
    b.lid.rotation.x=1.034
    paper.root.visible=p===0||p===12
    paper.open(0)
    paper.root.rotation.set(0,0,0)
    if(p===12)paper.root.position.set(-.384,.041,.009)
    small.visible=true
    if(p<5||p===5&&!state().ruleOut)small.position.set(0,0,0)
    else small.position.set(.442,.026,.115)
    spare.rotation.set(-HALF,0,0);waste.rotation.set(-HALF,0,0)
    spare.visible=p>=8
    blank.visible=p===6||p===7
    if(p>=6&&p<9)spare.position.set(p===6?.0275:0,blankY,benchZ)
    else spare.position.set(0,.0001,0)
    waste.visible=false
    blank.position.copy(spare.position)
    waste.position.copy(spare.position)
    guide.visible=false;guide.position.y=.0391+blankY;guide.scale.setScalar(1)
    scratch.scale.z=hypot(lean,span)
    knife.position.set(.281,.013,.041);knife.rotation.set(1.446,0,.47)
    pencil.position.set(.262,.008,.183);pencil.rotation.set(0,0,1.621)
    body.rotation.set(0,0,0)
    body.position.set(-.083,.0313,0)
    arc(PI)
    if(p===2||p===3||p===4){
       body.position.set(p===2?-.14:-half,baseY,pinZ);arc(0)
    }else if(p===5||p===6||p===7){
       body.position.set(copyX-eye,copyY,copyZ+(p===5?0:benchZ));arc(p===5?2.431:bevelAngle)
    }
    if(p===10)pencil.position.set(.184,.035,.038)
    if(p===8||p===9)body.position.set(.216,.034,.006)
    mark.root.visible=p>=10
    mark.crease.visible=p===10
    mark.initials.material.opacity=tagged()?1:0
    onPost=getPlaced()
    mark.root.rotation.set(0,0,0,'XYZ')
    mark.root.position.set(0,.0579,.003)
    if(onPost){
       mark.root.position.set(50.839-u,.736,4.373-v)
       mark.root.rotation.x=HALF
       mark.root.rotation.y=-.013
       mark.root.scale.setScalar(1.24)
    }else mark.root.scale.setScalar(1)
    if(p===11){
       mark.root.visible=false
       mark.root.position.set(-.013,.058,.061)
       mark.root.rotation.y=-.243
    }
    if(p===9)spare.position.y=.029
    body.visible=p!==5||!!state().ruleOut
    if(p===0)body.position.set(-.087,.033,-.011)
    if(p>=10&&p<=11){
       body.position.set(-.013,.0561,.027)
       body.rotation.x=PI
    }
    bolt.visible=onPost
    mallet.position.set(.517,.073,-.284);mallet.rotation.set(0,0,0)
 }
 // Carry the handbill on the walk to the post. The grip stays
 // relative to the paper right through the step up to the timber.
 function inLeftHand(raised=0,away=0,dx=0,dz=0){
    const f=prefs.still?0:.007*sin(time*2.246),lip=clamp(-pitch-.536)
    bill.position.copy(C.position).sub(root.position)
    bill.quaternion.copy(C.quaternion)
    const sheet=mark.root
    const at=sheet.position
    at.set(-Math.min(.219,.104*C.aspect),-.179+f-.082*lip,-.425)
    at.applyQuaternion(bill.quaternion).add(bill.position)
    sheet.rotation.set(1.146,.17,.188+f,'YXZ')
    sheet.quaternion.premultiply(bill.quaternion)
    if(raised){
       at.lerp(point.set(dx,.736,dz),raised)
       sheet.quaternion.slerp(qSlip.setFromAxisAngle(billEdge,HALF),raised)
       sheet.scale.setScalar(1+.24*raised)
    }
    point.set(-.073,0,.059).multiplyScalar(sheet.scale.x).applyQuaternion(sheet.quaternion).add(at)
    point.sub(bill.position).applyQuaternion(qSlip.copy(bill.quaternion).invert())
    point.x-=.218*away;point.y-=.29*away;point.z+=.134*away
    if(away>=1)walkGrip.off()
    else walkGrip.show(point,.127+.167*raised,-.481+.158*raised,-.528,elbow.set(-.358,-.352,.097),grip.set(.011,.025,-.061))
 }
 function carryNotice(on,d){
    walkGrip.off()
    if(progress()!==11||active)return
    // Put the paper away if Boston leaves the yard to try something else.
    mark.root.visible=on&&d<4.61&&!activity&&!inSaddle()&&!rowTask&&!tailWatch&&!journey.rest&&!phase&&!transition&&!glassUp
    if(mark.root.visible)inLeftHand()
 }
 function expose(on,d){
    root.visible=d<51&&!room
    if(!root.visible||active)return
    if(prior!==state()||getPlaced()!==onPost){
       prior=state();display()
    }
    carryNotice(on,d)
 }
 function work(dt,d){
    const wait=!!active||activeFace===g||time<g.gaze||d<3.06
    const aimAt=wait?Math.atan2(x-g.x,z-g.z):-1.477
    const delta=normTurn(aimAt-g.yaw)
    const clear=wait?smooth((.471-workStance)/.53):1
    g.yaw+=clamp(delta,-dt*2.44*clear,dt*2.44*clear)
    g.group.rotation.y=g.yaw
    const working=!wait&&abs(delta)<.27
    workStance=clamp(workStance+dt*(working?1.667:-2.18))
    const lifted=smooth(workStance/.479)
    const moving=smooth((workStance-.394)/.606)
    workTime+=dt*moving
    const stroke=sin(4.326*workTime)
    g.gear.fold.value=lifted*(.452-.04*stroke*moving)
    g.pace(0,0,clamp(delta,-.551,.551),activeFace===g,0,null,voiceShape,(wait?.115:.231)-.551*g.gear.fold.value)
    if(d<19){
       const angle=-.062+.431*moving
       chisel.position.set(-.086+.058*stroke*moving,.0589,-.03+.021*cos(workTime*4.326)*moving)
       chisel.rotation.set(0,.039+.094*sin(1.26*workTime)*moving,angle,'YXZ')
       // Keep the left hand on the wooden lip, clear of the blade.
       hone.localToWorld(point.set(.073,.063,.081))
       chisel.localToWorld(bevelTip.set(.199,.008,0))
       g.gear.grip(0,g.group.worldToLocal(point),lifted,.322,-.831,.026)
       g.gear.grip(1,g.group.worldToLocal(bevelTip),lifted,.325,-.744,.368)
    }
    if(active||journey.rest||journey.day>=2||activity||room||phase||g.hidden||d>4.81||transition||inSaddle()||tailWatch||listening()||ambientDue>time||blocked(g.x,g.z,x,z))return
    const c=state()
    if(!c.ruleCall&&!c.ruleTalk&&!progress()){c.ruleCall=true;story('ruleVoice')}
 }
 function touch(){
    if(phase||room||activity||inSaddle()||journey.rest||transition||tailWatch)return
    if(dist(g.x,g.z)<3.25)reachPerson(g.x,g.group.position.y+1.394,g.z,.513,speak)
    if(dist(post.x,post.z)<2.743&&(onPost||progress()===11))reach(post.x,post.y,post.z,.211,hanging)
    if(dist(u,v)<3.091&&!blocked(x,z,u,v))reach(u,y+.063,v+.067,.494,enter)
 }

 // Once the paper has left the bench the second reach is out in the
 // street. The notices on the stake and under the charcoal are one mesh.
 function hanging(){
    if(activity||active||phase||room||progress()<11)return
    const c=state(),from=C.position.clone(),look=C.quaternion.clone()
    let start=-1,hammer=-1,second=false
    const handle=new T.Quaternion(),shaft=new T.Quaternion().setFromAxisAngle(new V(1,0,0),-HALF)
    walkGrip.off();mark.root.visible=true
    const pinned=getPlaced(),dx=50.839-u,dz=4.373-v
    function raise(){
       if(a.t<.381||start>=0)return
       if(pinned){endActivity();return}
       if(hammer<0){
          start=time;story('ruleShow')
          rustle(466,.441,.069)
       }
    }
    function frame(dt){
       work(dt,1)
       const s=tableScale(a,1.094,42,1.737)
       const entry=smooth(a.t/.546)
       C.position.set(post.x,post.y+.064*s-(pinned?0:.062*(start<0?1:1-smooth((time-start)/.611))),post.z+.566*s)
       C.rotation.set(-.134,0,0,'YXZ')
       C.position.lerp(from,1-entry);C.quaternion.slerp(look,1-entry)
       C.updateMatrixWorld(true)
       action=raise
       if(pinned)return
       const i=start<0?0:smooth((time-start)/.611),w=time-start-.619
       const away=hammer<0?0:smooth((time-hammer)*2.04)
       inLeftHand(i,away,dx,dz)
       if(start<0||w<0)return
       bolt.visible=true
       if(w<1.54){
          // Raise the mallet from below the notice rather than along
          // the viewing axis. Land the face square on the tack before
          // the other hand lets go. The shaft turns in the fist.
          const stow=1-smooth(w/.397)+smooth((w-1.062)/.433)
          const stroke=smooth((w-.276)/.34)-smooth((w-.648)/.155)
          const pullback=smooth((w-.821)/.238)
          const lift=.079*(1-smooth((w-.641)/.159))+.096*stroke+.067*pullback
          mallet.visible=stow<.99
          mallet.rotation.set(HALF-.433*stroke-.284*stow-.178*pullback,.108*stroke,-.218*stow,'YXZ')
          point.set(.066,0,0).applyQuaternion(mallet.quaternion)
          mallet.position.set(dx+.251*stow,.792+.053*stroke-.404*stow,dz+.037+lift).sub(point)
          point.set(.061,.014,.238).applyQuaternion(mallet.quaternion).add(mallet.position)
          handle.copy(mallet.quaternion).multiply(shaft)
          closing.show(point,handle,0,0,elbow.set(dx+.378,.362,dz+.369))
          if(!mallet.visible)closing.off()
          if(w>=.796&&hammer<0){
             hammer=time;impact(199,0,.089,.176);impact(986,.006,.067,.119)
             c.ruleAt=12;c.ruleDay=journey.day;c.ruleUp=onPost=true;saveWalk(true)
             story('ruleDone','ruleOdd')
          }
       }else if(!second){
          second=true;mallet.visible=false;closing.off();walkGrip.off()
          a.endAt=time+.708
       }
    }
    const a=active={kind:'handbill',table:true,hand:new T.Vector2(),low:crouch,from:[x,z,yaw,pitch],streetAt:g,
      tick:frame,useKey:raise,onAim(){},onEnd(){
         active=null;mallet.visible=true;offHands();display()
      },hint:()=>pinned?'Space to step back.':'Click the post or press E to hold the paper up for Ralph.',
      report:()=>({pinned,letters:tagged(),raised:start>0})}
    startActivity(a)
 }

 function enter(){
    if(active||activity||phase||room||journey.rest||transition)return
    if(progress()===11){
       if(!listening())story('ruleCover')
       return
    }
    display()
    const c=state(),from=C.position.clone(),look=C.quaternion.clone()
    let p=progress(),age=0,readOnly=p===12
    if(readOnly){
       p=0;paper.open(0)
       body.position.set(-.087,.033,-.011)
    }
    const target=new V(),focus=new V()
    let width=.459,zoom=.459,slant=.343,tilt=.343,first=true
    let paperStep=0,unfold=0,swing=PI
    let progressInches=.003,spoken=0,next=0,moved=false
    let rotating=0,fingerAt=0,angle=2.431
    let gotOld=!!c.ruleOut,lastTry=-3
    let slice=0,fitted=0,pressed=[0,0],patted=[0,0]
    let dark=tagged()?1:0,inkAt=0,inkUsed=false,rubbedAt=0,curl=0
    let shift=p===6?.0275:0,scaleX=p===2?-.14:-half
    let drag='',dragX=0,dragZ=0,startX=0,ever=false
    let turning=null,sawBeat=-1,footAt=-5,guided=0
    const activeAt=new Set()
    function once(key,...ids){
       if(!activeAt.has(key)){
          activeAt.add(key)
          story(key,...ids)
       }
    }
    function idle(){
       return !turning&&age>(p===1?.111:.321)&&!a.ending
    }
    function after(span,render,done){
       drag='';turning={at:time,span,render,done}
       a.hover=null
    }
    function change(to){
       if([1,2,3,6].includes(to))moveOn()
       p=to;age=0;drag='';ever=false;guided=0;curl=0
       if(!readOnly){c.ruleAt=to;saveWalk(true)}
       display(true)
       if(to===2)scaleX=-.14
       if(to===6)shift=.0275
       if(to===11){a.ending=true;a.endAt=time+.379}
       if(readOnly&&to===5){a.ending=true;a.endAt=time+.126}
       R.shadowMap.needsUpdate=true
    }
    function views(){
       // X and Z are measured from the centre of the trestle. Eye distance
       // derives from the required width, so both pins stay in the frame.
       const v=(a,h,b,w,k=.338)=>{target.set(a,h,b);width=w;slant=k}
       if(p===0){
          if(paperStep===0)v(.004,.054,-.013,.516,.422)
          else if(paperStep===1){
             const r=smooth(3.491*unfold)
             v(0,.073,-.008,.187+.254*r,.214)
          }else v(.1187*Math.max(-1,3-paperStep),.071,-.008,.195,.176)
       }else if(p===1)v(.027,.039,-.046,.421,.43)
       else if(p===2)v(0,.04,.129,.447,.394)
       else if(p===3){
          const f=clamp((progressInches-.25)*2.996)*(1-clamp((progressInches-.719)*2.97))
          v((progressInches-.5)*.184,.038,.144,.261-.029*f,.157)
       }
       else if(p===4)v(-.118*rotating,.048,.139,.415-.264*rotating,.247)
       else if(p===5){
          v(gotOld?.083:0,.046,-.112,gotOld?.341:.443,.423)
       }
       else if(p===6)v(.019,.051,.098,.491,.275)
       else if(p===7)v(.094,.059,.067,.371,.459)
       else if(p===8)v(.011,.046,-.023,.532,.551)
       else if(p===9)v(0,.049,-.116,.492,.593)
       else v(.039,.06,.025,.374,.413)
    }
    function watch(dt){
       views()
       const update=first||prefs.still?1:1-Math.exp(-dt*6.53)
       first=false
       focus.lerp(target,update)
       zoom+=(width-zoom)*update;tilt+=(slant-tilt)*update
       const s=tableScale(a,1.491,39,2.212)
       const far=s*zoom/(2*1.491*Math.tan(19.5*PI/180))
       const entry=smooth(a.t/.691)
       C.position.copy(focus).add(root.position)
       C.position.y+=far*cos(tilt);C.position.z+=far*sin(tilt)
       C.rotation.set(tilt-HALF,0,0,'YXZ')
       C.position.lerp(from,1-entry);C.quaternion.slerp(look,1-entry)
       C.updateMatrixWorld(true)
    }
    function setPage(i){
       paperStep=i
       age=0
       moveOn()
       if(i===1){
          rustle(942,.334,.063)
          story('ruleStrip','ruleSeed',...(seenPeggy()?['rulePeg','rulePeg2','rulePeg3']:[]))
       }else if(i===2){
          story('ruleBack')
       }else if(i===3){
          rustle(681,.31,.051)
          story('ruleHorse','ruleHorse2')
       }else if(i===4){
          rustle(763,.26,.062)
          story('ruleSell','ruleBuy','ruleDream','ruleLord','ruleChange')
       }else if(i===5){
          c.ruleFolds=true
          story('ruleWord','ruleDress','ruleShirt','ruleSail','rulePocket','ruleCourt')
       }
    }
    function flipPage(){
       if(paperStep===0){setPage(1);return}
       if(paperStep===1&&unfold<1){
          const k=unfold
          rustle(616,.457,.042)
          after((1-k)*.973+.037,t=>{unfold=k+(1-k)*smooth(t);paper.open(unfold)},
             ()=>setPage(2))
          return
       }
       if(paperStep<5){setPage(paperStep+1);return}
       removePaper()
    }
    function removePaper(){
       const at=paper.root.position.clone()
       rustle(756,.412,.067)
       after(.819,t=>{
          const take=smooth(t/.287),lift=smooth((t-.287)/.713)
          paper.root.position.copy(at)
          paper.root.position.x-=.698*lift
          paper.root.position.y+=.026*sin(PI*lift)
          paper.root.rotation.y=.344*lift
          point.copy(paper.root.position)
          point.x-=.026;point.z+=.018
          fromApron(point,-1,take)
          left.show(point,-.406,-.508,-.742,elbow.set(-.418,.216,.673),grip.set(.011,.023,-.084))
       },()=>{
          change(1)
          story('ruleSaw')
       })
    }
    function touchPaper(){
       if(!idle())return
       if(paperStep===1){
          dragging('paper',unfold)
          return
       }
       flipPage()
    }
    // The board is a foot across. A player can see a hand change
    // tools even in the widest shot, so exchange grips off the edge
    // of the bench. Leave the other hand on whatever can still slip.
    const apron=new V()
    function fromApron(at,side,on){
       if(on>=1)return
       at.lerp(apron.set(.236*side,.099,.441),1-on)
       at.y+=.043*sin(PI*on)
    }
    function bladeAt(angle,reach,weight,rest=0){
       const a=body.position
       point.set(a.x+eye+(arm-.004)*cos(angle),a.y+.012,a.z-(arm-.004)*sin(angle))
       point.y+=.032*rest
       point.z+=.037*rest
       paperGrip.show(point,reach,.663+.057*weight-.432*rest,.144-.11*weight,.03+.017*weight,.17+.846*weight,.18*weight)
    }
    function byHand(tool,y,elbowX,pressure=0,on=1){
       if(on<.002)return
       const hand=tool<0?left:right
       point.set(tool,y+.014+pressure,.003+fingerAt)
       fromApron(point,tool<0?-1:1,on)
       hand.show(point,
          -.53,tool<0?-.286:.381,tool<0?-.337:.355,
          elbow.set(elbowX,.218,.712),grip.set(.013,.019,-.082))
    }
    function bareRule(){
       const a=body.position
       if(p===1){
          const hold=smooth((age-.116)*2.84)
          arc(swing)
          if(hold>0){
             fingerAt=a.z
             byHand(-.068,a.y+.012,-.627,0,hold)
          }
          bladeAt(swing,smooth((age-.087)/.334),0,1-smooth(curl))
       }else if(p===2){
          body.position.x=scaleX
          const w=smooth((age-.182)/.325)
          point.set(scaleX+.042,.0464,pinZ-.005)
          finger.show(point,w,.081,.064,.033,.369,.17)
       }else if(p===3){
          point.set(-half+foot*progressInches,.0417,pinZ+.034)
          const front=smooth(age/.269)
          point.lerp(boardGrip.set(-half+.042,.0464,pinZ-.005),1-front)
          finger.show(point,1,.081+.233*front,.064+.106*front,.032,.369-.036*front,.17-.056*front)
          if(spoken>0&&time-footAt<2.331){
             const w=clamp((time-footAt)*3.26)*clamp((2.331+footAt-time)*1.974)
             point.set(-half+shortFoot*progressInches,.047,pinZ-.011)
             fingertips.show(point,w,0,-.01,.032,-.37)
          }
       }
    }
    function fullLength(){
       if(!idle())return
       if(swing>.057){
          once('ruleBig');return
       }
       impact(879,0,.027,.114)
       const old=body.position.clone()
       after(.903,t=>{
          const f=smooth(t)
          body.position.lerpVectors(old,point.set(-.14,baseY,pinZ),f)
          body.position.y+=.058*sin(PI*t)
          const angle=swing*(1-t),hold=1-smooth((t-.646)/.354)
          arc(angle)
          fingerAt=body.position.z
          byHand(body.position.x+.015,body.position.y+.012,-.627,0,hold)
          bladeAt(angle,hold,0)
       },()=>{
          impact(463,0,.021,.091)
          change(2);story('ruleMend','ruleMeasure','rulePoint')
       })
    }
    function aligned(){
       if(!idle())return
       if(scaleX+half>.00106){once('ruleOther');return}
       impact(916,0,.023,.113)
       change(3)
       story('ruleNeed','rulePin','ruleSquare')
    }
    function readTicks(){
       if(progressInches>.073&&spoken===0){
          spoken++;footAt=time
          moveOn()
          if(queue.length<6)story('ruleCheck','ruleCheck2')
          impact(522,0,.023,.104)
       }
       if(progressInches>.464&&spoken===1){
          spoken++;footAt=time
          if(queue.length<5)story('ruleSix')
          impact(522,0,.029,.131)
       }
       if(progressInches>.966&&spoken===2){
          spoken++;footAt=time
          progressInches=1
          moveOn()
          story('ruleFoot','ruleCross','ruleStrange')
          after(.796,t=>{
             point.set(-half+foot,.0417,pinZ+.034)
             finger.show(point,1-smooth(t/.649),.314,.17,.032,.333,.114)
             point.set(-half+shortFoot,.047,pinZ-.011)
             fingertips.show(point,sin(PI*t),0,-.01,.032,-.37)
          },()=>{
             change(4)
             if(queue.length<5)story('ruleDrop','ruleWait')
          })
       }
    }
    function checkMark(){
       if(!idle())return
       if(rotating>=1){outOfTray();return}
       const old=body.position.clone()
       rustle(223,.266,.033)
       after(.872,t=>{
          const f=smooth(t)
          rotating=f
          body.rotation.x=PI*f
          body.position.copy(old)
          body.position.y+=.0127*f+.034*sin(PI*t)
          point.copy(body.position);point.x+=.07;point.y+=.012*(1-f)+.003
          paperGrip.show(point,sin(PI*t),.872,-3.05*f,.032,.016)
       },()=>{
          impact(362,0,.027,.106)
          moveOn()
          story('ruleMark','ruleSource','ruleStory')
          age=0
       })
    }
    function outOfTray(){
       if(!idle())return
       if(readOnly){endActivity();return}
       moveOn()
       if(!listening())story('ruleBoat','ruleCloth')
       story('ruleSkilled','ruleWaste','ruleBad','ruleGood','ruleTool','ruleBlock')
       change(5);body.visible=false
    }
    function raiseOld(){
       if(!idle()||gotOld)return
       body.visible=false
       rustle(672,.164,.055);impact(302,.147,.046,.164)
       after(.845,t=>{
          const f=smooth((t-.216)*1.449)
          small.position.set(.442*f,.026*f+.069*sin(PI*t),.115*f)
          boardGrip.copy(small.position);boardGrip.x+=.053;boardGrip.z-=.094;boardGrip.y+=.044
          paperGrip.show(boardGrip,smooth(t*6.994),.833,.216,.047,.375)
       },()=>{
          impact(279,0,.044,.164)
          gotOld=c.ruleOut=true;age=0
          body.visible=true;paperGrip.off();saveWalk(true)
          story('ruleLift')
       })
    }
    function copyBevel(){
       if(!idle()||!gotOld)return
       if(abs(angle-bevelAngle)>.032){
          if(abs(angle-bevelAngle)>.229&&time-lastTry>6){
             lastTry=time
             if(angle>bevelAngle)story('ruleGap')
             else story('ruleLock2')
          }
          return
       }
       moveOn()
       angle=bevelAngle;arc(angle)
       impact(627,0,.047,.151)
       story('ruleAgainst','ruleLock')
       const old=body.position.clone()
       blank.visible=true
       after(1.346,t=>{
          const f=smooth(t),down=smooth(t*1.695)
          spare.position.set(.0275-.576*(1-down),blankY+.024*sin(PI*down),benchZ)
          blank.position.copy(spare.position)
          body.position.copy(old)
          body.position.z+=benchZ*f
          body.position.y+=.05*sin(PI*t)
          // Slide the blade across onto the fresh piece while the
          // free hand moves from the foot of the rule to the timber.
          fingerAt=copyZ+.01+f*(benchZ-.141-copyZ-.01)
          byHand(-.017-.0635*f,.0656-.0122*f,-.451,.033*sin(PI*t))
          bladeAt(angle,1-smooth((t-.656)/.344),1)
       },()=>{
          change(6);impact(316,0,.043,.146)
          story('ruleHere','ruleClose','ruleCloser')
       })
    }
    function onPins(){
       if(!idle())return
       if(abs(shift)>.00215){
          const r=shift>0?'ruleOther':'ruleOver'
          if(!recentlySaid(r,6))story(r)
          impact(337,0,.035,.09)
          return
       }
       moveOn()
       shift=0;spare.position.x=blank.position.x=waste.position.x=0
       impact(298,0,.051,.099)
       if(queue.length<4)story('ruleOld','ruleShort')
       story('ruleLine','ruleForward')
       // Set the point of the awl at the back edge of the fresh piece.
       const last=knife.position.clone()
       after(.887,t=>{
          const f=smooth((t-.443)/.557),held=smooth((t-.273)/.315)
          fingerAt=benchZ-.141+(copyZ+.141)*held
          byHand(-.108+.091*held,.0534+.0146*held,-.374-.057*held,.015*sin(PI*held))
          point.set(copyX-.023,copyY+.018,copyZ+benchZ)
          finger.show(point,1-smooth(t/.272),.227,.164,.047,.306)
          penAt(0)
          knife.position.lerp(last,1-f)
          knife.position.y+=.063*sin(PI*f)
          knife.rotation.x=1.446*(1-f)-.308*f
          knife.rotation.z=.47*(1-f)-.661*f
          if(t>.273)knifeHand(smooth((t-.273)/.17))
       },()=>{change(7);penAt(0)})
    }
    function penAt(f){
       knife.position.set(half-lean*(1-f),.0392+blankY,back+benchZ+span*f)
       knife.rotation.set(-.308+.137*f,0,-.661-.111*f,'YXZ')
    }
    function knifeHand(held=1){
       point.set(0,.089,0).applyQuaternion(knife.quaternion).add(knife.position)
       if(held<1)point.lerp(apron.set(.412,.101,.273),1-held)
       closing.show(point,-.393,.648,.846,elbow.set(.472,.346,.713),grip.set(.014,.032,-.051))
    }
    function trace(){
       if(!idle())return
       guide.visible=true
       penAt(slice)
       scratch.scale.z=hypot(lean,span)*slice
       scratch.position.set(half-lean+lean*.5*slice,0,back+benchZ+span*slice*.5)
       if(slice<1)return
       impact(474,0,.029,.127)
       moveOn();story('ruleRun')
       const old=body.position.clone(),start=knife.position.clone()
       after(1.024,t=>{
          const k=smooth(t)
          body.position.copy(old);body.position.y+=.074*sin(PI*t)
          body.position.z-=k*.14;body.position.x-=k*.453
          knife.position.copy(start)
          knife.position.x+=k*.322;knife.position.z+=k*.128;knife.position.y+=sin(PI*t)*.071
          fingerAt=copyZ+benchZ-.14*k
          byHand(-.017-.453*k,body.position.y+.0144,-.431)
          knifeHand()
       },sawAtLine)
    }
    function sawAtLine(){
       closing.off();offHands()
       saw.visible=true;saw.scale.setScalar(.428)
       const tilt=Math.atan(lean/span)
       saw.rotation.set(HALF,tilt,0,'YXZ');rod.rotation.y=HALF
       const centerX=half-lean*.5,centerZ=back+benchZ+span*.5
       const grainX=sin(tilt),grainZ=cos(tilt)
       // Work parallel to the mark. The frame bows away from the line,
       // with teeth on the lower face, the end of the stroke at the lip.
       after(3.283,t=>{
          const entry=smooth(t*4.734),exit=smooth((t-.834)/.166)
          const pass=clamp((t-.172)*1.538)*5.288
          const stroke=sin(tau*pass)*.051
          const f=smooth((t-.815)/.185)
          saw.position.set(centerX+stroke*grainX+.251*exit+.214*(1-entry),
            .0552-.0148*t+.153*(1-entry)+.127*exit,centerZ+stroke*grainZ)
          if(Math.floor(pass*2)!==sawBeat){
             sawBeat=Math.floor(pass*2)
             rustle(838+146*(sawBeat%2),.174,.062)
             rustle(2116,.195,.029)
          }
          if(f>.001){spare.visible=waste.visible=true;blank.visible=false}
          waste.position.set(.064*f,blankY+.018*sin(f*PI),benchZ+.061*f)
          waste.rotation.y=.193*f
          point.set(0,.21,0).applyQuaternion(saw.quaternion).add(saw.position)
          closing.show(point,-.666,.312,-.083,elbow.set(.463,.323,.691),grip.set(.006,.013,-.039))
          fingerAt=.067+.026*exit
          byHand(-.097+.004*exit,.052+.0007*exit,-.451,0,smooth(t/.102))
       },()=>{
          waste.rotation.y=0;impact(277,0,.056,.166)
          change(8);story('ruleIn')
       })
    }
    function layIn(){
       const lift=sin(PI*fitted)
       spare.position.set(0,.029*(fitted)+blankY*(1-fitted)+.046*lift,benchZ*(1-fitted))
       if(fitted<1)return
       change(9);spare.position.y=.029
       moveOn();story('ruleLast','rulePalm')
    }
    function seatEnd(i){
       if(!idle())return
       if(pressed[i]===1){
          if(!recentlySaid('rulePalm',4))story('rulePalm')
          return
       }
       const start=pressed[i]
       patted[i]=time
       const next=pressed[i]+.5
       impact(203+i*38,.149,.069,.174);impact(419,.16,.031,.134)
       after(.328,t=>{
          pressed[i]=start+(next-start)*smooth((t-.272)*5.82)
          tapped()
       },()=>{
          pressed[i]=next;tapped()
          if(pressed[0]+pressed[1]<2){
             if(!recentlySaid('ruleKnock',5.61)&&!listening())story('ruleKnock')
             return
          }
          moveOn()
          story('ruleWell','ruleWhat','ruleWho','ruleHave','ruleKnow','ruleWhere','ruleGuard',
             journey.witness==='cox'?'ruleOar':journey.witness==='seaman'?'ruleFriend':'ruleCapture',
             'ruleIdea','ruleInitial','ruleChoice','ruleRub')
          after(1.137,t=>{
             if(t<.293)tapped(1-smooth(t/.293))
             const f=smooth((t-.294)/.706)
             const h=sin(PI*f)
             body.position.set(.216-.229*f,.034+.0221*f+h*.071,.006+.021*f)
             body.rotation.x=f*PI
             mark.root.visible=true
             mark.root.position.set(-.548*(1-f),.0579+.086*h,.003)
             point.copy(mark.root.position);point.x-=.052;point.y+=.004
             paperGrip.show(point,smooth((t-.301)*4.978)*smooth((1-t)*4.82),.423,.181,.062,-.417)
          },()=>change(10))
       })
    }
    function tapped(held=1){
       const yLeft=.029*(1-pressed[0]),yRight=.029*(1-pressed[1])
       const roll=(yRight-yLeft)/.281
       spare.position.set(roll*.032,(yLeft+yRight)*.5,0)
       spare.rotation.set(-HALF,0,roll,'ZXY')
       for(let i of [0,1]){
          const w=time-patted[i]
          const hit=w<.328?sin(PI*w/.328):0
          const y=(i?yRight:yLeft)+.038+.022*(1-hit)
          fingerAt=-.115
          byHand(i?.101:-.095,y,i?.374:-.462,0,held)
       }
    }
    function holdBoard(){
       for(let i of [-1,1]){
          fingerAt=spare.position.z-.097
          byHand(i*.093+spare.position.x,.039+spare.position.y,i*.514,0,i<0?1:smooth(age/.376))
       }
    }
    function rub(start=false){
       if(!inkUsed){
          inkUsed=true
          rubbedAt=time
          story('rulePress','ruleSmut')
       }
       if(start)rustle(1016,.167,.046)
       const d=time-rubbedAt
       const take=smooth(d/.255),work=smooth((d-.255)/.309)
       pencil.rotation.set(-.383*work,0,1.621-2.173*work)
       pencil.position.set(.184*(1-work)+.023*sin(inkAt)*work,.035+.0265*work+.055*sin(PI*work),.038+work*(-.011+.004*cos(.583*inkAt)))
       ink.set(0,.039,0).applyQuaternion(pencil.quaternion).add(pencil.position)
       paperGrip.show(ink,take,.917,.349,.056,.663,.028)
       fingerAt=.004;byHand(-.068,.058,-.515,0,smooth(d/.318))
       mark.initials.material.opacity=dark*work
       if(dark>=1&&!stamped){
          c.ruleInitials=stamped=true;saveWalk(true)
          impact(527,0,.028,.106)
          story('ruleTell')
          const start=pencil.position.clone()
          after(.646,t=>{
             const f=smooth(t/.623)
             pencil.position.lerpVectors(start,point.set(.166,.0275,.041),f)
             pencil.position.y+=.066*sin(PI*f)
             pencil.rotation.z=-.552-.899*f
             ink.set(0,.039,0).applyQuaternion(pencil.quaternion).add(pencil.position)
             paperGrip.show(ink,1-smooth((t-.623)/.377),.917-.146*f,.349-.206*f,.051,.663-.121*f,.028)
             fingerAt=.004;byHand(-.068,.058,-.515,0,1-smooth(t/.611))
          },()=>{offHands();age=0})
       }
    }
    function takeNotice(){
       if(!idle())return
       if(inkUsed&&dark<1){once('ruleRub2');return}
       moveOn()
       if(!dark)story('ruleFold')
       story('ruleCover')
       rustle(886,.277,.053)
       after(.727,t=>{
          const f=smooth((t-.362)/.638)
          mark.root.position.set(.061*f,.058+.018*sin(PI*f),.003+.451*f)
          mark.root.rotation.y=-.243*f
          point.copy(mark.root.position);point.x+=.044;point.y+=.004
          paperGrip.show(point,smooth(t/.362),.887,.175,.057,.477)
       },()=>change(11))
    }
    function cue(){
       switch(p){
          case 0:return paperStep===0?'Click the strip of newsprint or press E to bring it closer.':
             paperStep===1?'Pull the top fold out to the right or press E.':
             'Click the paper or press E to read on. Press C to lay it aside.'
          case 1:return 'Draw the brass tip out and around to the right. D opens it and A folds it. Release or press E when it lies straight.'
          case 2:return 'Slide the whole rule left against the pin. Drag it or use A and D, then E.'
          case 3:return 'Trace the inches with your finger from left to right. Drag across the numbers or hold D.'
          case 4:return rotating===1?'Click the initials or press E to try the rule on the chest.':'Click the end of the rule or press E to turn it over.'
          case 5:return gotOld?'Swing the brass blade against the sloping edge on the right. Drag the tip or use A and D. Release or press E to hold the angle.':
             'Lift out the short board. Click it or press E.'
          case 6:return 'Slide the whole blank left or right. Set the left end exactly at the left pin. Drag or use A and D, then press E.'
          case 7:return 'Draw the point down the brass edge towards you. Drag the handle or hold E.'
          case 8:return 'Push the new board up into the tray. Drag it away from you or hold W.'
          case 9:return 'Tap both ends right down. Click the wood twice at each end or alternate A and D.'
          case 10:return inkUsed&&dark<1?'Keep rubbing across the paper or hold D.':
             dark?'Click the notice or press E. Then look for the white board to the left of the bench.':
             'Rub charcoal back and forth over the letters or hold D to reveal them. Click the paper or press E to take it as it is.'
          default:return 'Look left for the white board on the post.'
       }
    }
    function keyUse(){
       if(!idle())return
       if(p===0)flipPage()
       else if(p===1)fullLength()
       else if(p===2)aligned()
       else if(p===3)once('ruleSquare')
       else if(p===4)checkMark()
       else if(p===5)gotOld?copyBevel():raiseOld()
       else if(p===6)onPins()
       else if(p===7)once('ruleForward')
       else if(p===8)once('ruleLast')
       else if(p===9)seatEnd(pressed[0]>pressed[1]?1:0)
       else if(p===10)takeNotice()
    }
    function dragging(what,prior=0){
       if(!idle())return
       drag=what;dragX=a.pointer.x;dragZ=a.pointer.z
       startX=prior;moved=false
       if(what==='charcoal')rub(true)
    }
    function release(){
       const hand=drag;drag=''
       if(!idle())return
       if(hand==='paper')flipPage()
       if(hand==='open')fullLength()
       if(hand==='pins')aligned()
       if(hand==='bevel')copyBevel()
       if(hand==='blank')onPins()
       if(hand==='charcoal'&&!stamped)rub()
    }
    function controls(dt){
       const side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)
       const back=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)
       if(drag&&!holding){
          release()
          if(turning)return
       }
       if(!idle())return
       const pointer=a.pointer
       const horizontal=pointer.x-dragX,vertical=pointer.z-dragZ
       if(drag&&hypot(horizontal,vertical)>.0036)moved=true
       if(p===0&&paperStep===1&&(drag||side)){
          unfold=drag?clamp(startX+abs(horizontal)*9.928):clamp(unfold+dt*side*1.216)
          if(unfold>.992){drag='';unfold=1;setPage(2)}
       }
       if(p===1||p===5&&gotOld){
          const initial=p===1
          let before=initial?swing:angle
          const x=body.position.x+eye,z=body.position.z
          let target=before
          if(drag&&moved){
             const xDiff=pointer.x-x
             const zDiff=Math.max(.000001,z-pointer.z)
             const loss=hypot(xDiff,zDiff)
             if(loss>.0164)target=Math.atan2(zDiff,xDiff)
          }else if(side){
             const slow=!initial&&abs(angle-bevelAngle)<.093
             target-=side*dt*(initial?1.993:slow?.271:.743)
          }
          const value=clamp(target,initial?0:1.347,initial?PI:2.713)
          if(abs(value-before)>1e-7)ever=true
          curl=clamp(curl+(ever||drag?1:-1)*dt*6.513)
          if(initial)swing=value
          else{
             angle=value
             if(abs(angle-bevelAngle)<.023&&abs(before-bevelAngle)>=.023){
                impact(529,0,.029,.071)
             }
          }
       }
       if(p===2){
          if(side||drag)scaleX=clamp(drag?startX+horizontal:-half+((scaleX+half)+side*dt*.0219),-half,half-bevel.total)
       }
       if(p===3){
          if(side||drag){
             progressInches=clamp(drag?Math.max(0,(pointer.x+half)/foot):progressInches+side*dt*.258)
             readTicks()
          }
       }
       if(p===6){
          const was=shift
          if(side||drag)shift=clamp(drag?startX+horizontal:shift+side*dt*(abs(shift)<.008?.01394:.0357),-.031,.033)
          if(was*shift<=0&&shift!==was)impact(339,0,.036,.104)
          spare.position.x=blank.position.x=waste.position.x=shift
       }
       if(p===7){
          const old=slice
          if(drag)slice=clamp(startX+vertical/span)
          else if(keys.KeyE||back>0)slice=clamp(slice+dt*.573)
          if(slice>old&&time>=next){next=time+.105;rustle(2015,.128,.032)}
          trace()
       }
       if(p===8){
          if(drag)fitted=clamp(startX-vertical/benchZ)
          else fitted=clamp(fitted-dt*back*.854)
          layIn()
       }
       if(p===10&&dark<1&&(side||drag==='charcoal')){
          const d=drag?clamp(pointer.x-dragX,-.026,.026):0
          if(drag){dragX=pointer.x;inkAt+=d*51}
          else inkAt+=dt*side*8.943
          dark=clamp(dark+(drag?abs(d)*5.831:dt*.628))
          rub((!drag||abs(d)>.0017)&&time>=next)
          if(time>=next)next=time+.163
       }
    }
    function frame(dt){
       age+=dt
       work(dt,1)
       watch(dt)
       if(a.ending)return
       a.workY=p===0?.071:p===10?.059:p===7?.066:p===5?.054:p===8?.067:.042
       a.grip=!!drag
       benchHit(a)
       offHands()
       if(turning){
          const frame=turning,f=clamp((time-frame.at)/frame.span)
          frame.render(f)
          if(f>=1){turning=null;frame.done()}
          return
       }
       controls(dt)
       if(turning)turning.render(0)
       if(turning||a.ending)return
       if(p===0){
          paper.open(unfold,.009*smooth(paperStep))
          if(drag){
             point.copy(paper.at(2,.759,.013))
             paperGrip.show(point,1,.881,.083,.052,.473)
             point.copy(paper.at(0,.123,.017))
             left.show(point,-.526,-.484,-.468,elbow.set(-.483,.299,.643),grip.set(.01,.023,-.079))
          }
       }else if(p<=3)bareRule()
       else if(p===5){
          body.visible=gotOld
          if(gotOld){
             arc(angle)
             fingerAt=copyZ+.01
             byHand(-.017,copyY+.012,-.451,0,smooth(age/.324))
             bladeAt(angle,smooth((age-.069)/.336),1,1-smooth(curl))
          }
       }else if(p===6){
          fingerAt=benchZ-.141
          byHand(spare.position.x-.108,.0534,-.374)
          point.set(copyX-.023,copyY+.018,copyZ+benchZ)
          finger.show(point,smooth(age/.347),.227,.164,.047,.306)
       }else if(p===7){
          penAt(slice);knifeHand()
          fingerAt=benchZ+copyZ;byHand(-.017,.068,-.431)
       }else if(p===8)holdBoard()
       else if(p===9)tapped()
       else if(p===10&&inkUsed&&dark<1)rub()
       if(age<6||guided||listening()||drag)return
       const nudge=p===0?paperStep===1?'rulePaper':null:p===1?'ruleOpen':p===2?'rulePins2':
          p===3?'ruleGlass':p===4?rotating?'ruleDay':'rulePoint2':p===5?gotOld?'ruleLift':'ruleBlock':
          p===6?'ruleCloser':p===7?'ruleStraight':p===9?'ruleKnock':p===10?'ruleRead':null
       if(nudge&&!recentlySaid(nudge,8)){
          if(p===4&&rotating)story('ruleDay','ruleScrap')
          else if(p===4)story('rulePoint2','rulePaper2')
          else story(nudge)
          guided=1
       }
    }
    const a=active={...task,parts:[],kind:'bevel',streetAt:g,
       from:[x,z,yaw,pitch],low:crouch,tick:frame,useKey:keyUse,onAim(){benchHit(a)},
       key(key){if(p===9&&idle()&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(key))
            seatEnd(key==='KeyA'||key==='ArrowLeft'?0:1)},
       undo(){if(p===0&&idle())removePaper()},
       hint:cue,
       report:()=>({p,age,paperStep,unfold,readOnly,swing,scaleX,progressInches,rotating,angle,
          error:angle-bevelAngle,gotOld,shift,slice,fitted,pressed,dark,hand:drag,turning:!!turning,hover:a.hover?.name}),
       onStart(){
          stamped=!!c.ruleInitials
          if(!p&&!c.ruleTalk){
             c.ruleTalk=true
             story(...(c.ruleCall?[]:['ruleVoice']),'ruleLook','ruleCount','ruleTry','ruleLook2','ruleWrapped')
          }else if(p===0&&readOnly)story('ruleOldPaper')
          else if(p===1)story('ruleSaw')
          else if(p===2)story('rulePoint')
          else if(p===3)story('ruleSquare')
          else if(p===4)story('rulePoint2','rulePaper2')
          else if(p===5)story(gotOld?'ruleLift':'ruleBlock')
          else if(p===6)story('ruleCloser')
          else if(p===7)story('ruleLine','ruleForward')
          else if(p===8)story('ruleIn')
          else if(p===9)story('rulePalm')
          else if(p===10&&!dark)story('ruleInitial','ruleChoice','ruleRub')
       },
       onEnd(){
          active=null
          display()
       }}
    function area(pick,name,x,y,z,w,d,fn){
       a.area(name,x,y,z,w,d,fn,()=>p===pick&&idle())
    }
    area(0,'newsprint',0,.073,-.008,.206,.061,touchPaper)
    area(1,'blade',.04,.04,-.049,.19,.121,()=>dragging('open',swing))
    area(2,'pin',0,.044,.14,.21,.052,()=>dragging('pins',scaleX))
    area(3,'inches',0,.043,.144,.22,.058,()=>dragging('ticks',progressInches))
    area(4,'stamp',0,.042,.132,.217,.062,checkMark)
    area(5,'chest',.024,.056,-.131,.212,.106,()=>gotOld?dragging('bevel',angle):raiseOld())
    area(6,'blank',0,.056,.093,.246,.086,()=>dragging('blank',shift))
    area(7,'awl',.126,.067,.075,.106,.099,()=>dragging('awl',slice))
    area(8,'board',0,.071,-.01,.201,.171,()=>dragging('board',fitted))
    area(9,'tapLeft',-.082,.068,-.112,.091,.087,()=>seatEnd(0))
    area(9,'tapRight',.082,.068,-.112,.091,.087,()=>seatEnd(1))
    area(10,'notice',-.007,.058,0,.094,.068,takeNotice)
    area(10,'charcoal',.149,.034,.049,.064,.071,()=>dark<1?dragging('charcoal'):takeNotice())
    startActivity(a)
 }
 const job={g,expose,speak,work,touch}
 outsideWork.set(g,job)
 display();seed=spareSeed
 return {u,v,y,g,root,b,post,enter,hanging,display,progress,job,get active(){return active}}
})()
