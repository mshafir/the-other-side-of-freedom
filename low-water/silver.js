
// The silver case is a house a player can stumble into, leave and revisit.
// Each physical change is independent of which conversation led to it.
// In particular, a player can free the glass or hear a hollow tile first.
function silverStory(){
 return journey.comments.silver??={
    glass:0,boards:0,stack:[],opened:false,door:true,pried:0,
    angle:2.994,tilt:.016,where:'wall',done:false
 }
}
// A player may get ahead of the conversation. Keep a thought and its
// answer intact, retiring directions to objects that have moved already.
function caseSpeech(...ids){
 const s=silverStory()
 if(listening()&&/^(stile|sil[A-Z]|leaf[A-Z]|garret|sash[A-Z])/.test(String(time<until?voiceId:queue[0]))){
    queue=queue.filter(id=>{
       if(room==='lease'&&['stileTurn','stileTell','stileLift','stileBoots'].includes(id))return false
       if((s.empty&&!s.glass||s.tested)&&['stileThrough','stileHinge','stileGap'].includes(id))return false
       if((s.glass||s.cameToChest)&&['stileKitchen','stileGreen','stileBack','stileStair'].includes(id))return false
       if(s.glass===2&&['stileTable','stileWelcome','stileHad'].includes(id))return false
       if(s.heardTurn&&id==='silBend')return false
       if(s.tested&&['silLeftBit','silRight','silUp','silDown','silMove','silClear','silClose','silGlaze','silRoof','silNothing'].includes(id))return false
       if(s.pried>0&&['silTap','silTest','silBack','silDoor','silTwo','silBoth','silFace','silTurn'].includes(id))return false
       if(s.pried>1&&['silLever','silEdge','silChip','silWorry'].includes(id))return false
       if(s.catch&&id==='silPress')return false
       if(s.where!=='wall'&&s.where!=='case'&&s.where!=='pocket'&&id==='silChooses')return false
       return !(s.done&&id==='silCross')
    })
    converse(...ids)
 }else speech(...ids)
}
function houseOnce(...ids){
 if(!listening()&&!recentlySaid(ids[0],49))caseSpeech(...ids)
}
// A common hand in room space. Back out at any time. Nothing is mounted
// to the camera except the cursor. Keep free pointer, pointer lock,
// analogue sticks, touch and arrow keys on the same ray.
function caseAction(kind,options){
 if(activity)return
 const before=[x,z,yaw,pitch,crouch]
 const a={
    kind,table:true,view:true,
    hand:new T.Vector2(),finger:true,selected:null,
    ray:new T.Raycaster(),
    look(eye,target,fov=56,aspect=1.49){
       C.position.copy(eye)
       const size=2*Math.atan(Math.tan(fov*PI/360)*Math.max(1,aspect/C.aspect))*180/PI
       if(abs(C.fov-size)>.0001){C.fov=size;C.updateProjectionMatrix()}
       C.lookAt(target);C.updateMatrixWorld(true)
    },
    see(){
       if(activity!==this)return
       this.ray.setFromCamera(this.hand,C)
       this.selected=null
       action=null
       if(!this.endAt)this.test?.()
       const dot=$('finger')
       dot.hidden=!this.finger
       if(this.finger){
          dot.style.left=50+50*this.hand.x+'%'
          dot.style.top=50-50*this.hand.y+'%'
          dot.className=(this.selected?'contact ':'')+(this.grasp?'grip':'')
       }
    },
    hit(key,fn){
       this.selected=key
       action=()=>{
          if(this!==activity||this.endAt)return
          this.last=time
          fn()
          R.shadowMap.needsUpdate=true
       }
    },
    onAim(){
       this.pointerMoved?.()
       this.see()
    },
    tick(dt){
       const dx=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
       const dy=+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)
       if(dx||dy){
          const k=dt*(keys.ShiftLeft?.572:1)*(this.speed??1.223)
          this.hand.x=clamp(this.hand.x+dx*k/C.aspect,-.99,.99)
          this.hand.y=clamp(this.hand.y+dy*k,-.992,.992)
          this.pointerMoved?.()
       }
       this.move(dt)
       if(this!==activity)return
       if(room==='lease'){roomLight();caseLife(dt,this)}
       this.see()
       this.pose?.(dt)
    },
    later(delay){
       this.endAt??=time+delay;this.finger=false
    },
    onStart(){
       document.body.classList.add('atbench')
       this.init?.()
    },
    onEnd(done){
       this.closing?.(done)
       ;[x,z,yaw,pitch,crouch]=before
       C.position.set(x,room==='lease'?indoor.place.eye+(crouch?1.047:1.579):eye,z)
       C.rotation.set(pitch,yaw,0)
       C.updateMatrixWorld(true)
       this.after?.(done)
    },
    ...options
 }
 startActivity(a)
 a.tick(.0001)
 return a
}
function stoneUse(){
 return !!(keys.KeyE||holding)
}
function caseLife(dt,a){
 const {place:h,lighting:{fire}}=indoor
 const s=silverStory()
 underRoof.position.y=stairHeight(h)
 if(a?.body)a.body(underRoof)
 fire.intensity=(a?.candle??2.781)*smooth(-h.eye*.717)*(.99+.019*sin(time*31)+.024*sin(time*15))
 if(fire.intensity>0&&R.shadowMap.needsUpdate)fire.shadow.needsUpdate=true
 if(a?.lamp)fire.position.copy(a.lamp)
 else fire.position.copy(C.position).add(new V(.221,-.217,-.34).applyQuaternion(C.quaternion))
 if(h.flight==null)indoor.lock.tick(dt,h.level===2)
 indoor.chamberstick.tick(s,h,fire,a)
 indoor.phoebe.tick(s,dt,h,a)
 if(!a){indoor.hostess.outside(h,dt);spokenInHouse(h)}
}


// The story records which room owns the glass immediately. The hands
// finish the lift or set it down over the next second. Nothing midway
// between the hall and Boston's arms needs to go into the save file.
function moveGlass(to){
 const s=silverStory(),g=indoor.glass
 if(g.exchange)return
 s.glass=to
 g.exchange={up:to===1,at:time,contact:false,rest:new V(),turn:new T.Quaternion(),eye:new V(),
    start:g.base.position.clone(),face:g.base.quaternion.clone(),tilt:g.pivot.rotation.x}
}
function glassInTransit(g){
 const q=g.exchange,base=g.base,pivot=g.pivot
 const elapsed=time-q.at
 const lift=smooth((elapsed-(q.up?.467:.087))/.786)
 const weight=q.up?lift:1-lift
 const pressure=q.up?smooth((elapsed-.055)/.412):1-smooth((elapsed-.873)/.408)
 const bend=smooth(elapsed/(q.up?.462:.773))*(1-smooth((elapsed-(q.up?.562:1.016))/(q.up?.754:.448)))
 // Both hands follow the same uprights. Bend over the four marks
 // before the weight transfers. Looking away never rotates the table.
 q.rest.copy(base.position);q.turn.copy(base.quaternion)
 const tilt=pivot.rotation.x
 q.eye.copy(C.position).sub(q.rest)
 q.eye.y=0
 q.eye.clampLength(.493,.562).add(q.rest)
 q.eye.y+=.648
 C.position.lerp(q.eye,bend)
 C.updateMatrixWorld(true)
 if(q.up)holdGlass(base,pivot)
 else{
    // Take it from the last carried pose. A quick look to the side must
    // not sweep both arms through the windows while putting it down.
    base.position.copy(q.start);base.quaternion.copy(q.face)
    pivot.rotation.x=q.tilt
 }
 base.position.lerp(q.rest,1-weight)
 const liftOver=q.up?.135:.177+Math.max(0,q.rest.y-q.start.y)*.452
 base.position.y+=liftOver*sin(weight*PI)
 base.quaternion.slerp(q.turn,1-weight)
 pivot.rotation.x+=(tilt-pivot.rotation.x)*(1-weight)
 if(!q.contact&&elapsed>=(q.up?.467:.873)){
    cue(q.up?'creak':'mallet',.118,0,q.up?1.202:.923)
    q.contact=true
 }
 if(elapsed>=1.472)g.exchange=null
 return pressure
}
function holdGlass(base,pivot){
 const sway=prefs.still?0:.009*sin(time*2.4)+.014*cos(moveTime)
 base.position.set(.183,-.55+sway,-.586).applyQuaternion(C.quaternion).add(C.position)
 base.quaternion.copy(C.quaternion)
 base.rotateY(-.357);base.rotateX(-.253+.617*sway)
 pivot.rotation.x=.319
}
function placeDressingGlass(){
 const s=silverStory()
 const {glass:{base,pivot,byWindow}}=indoor
 base.visible=true
 const passing=indoor.glass.exchange
 let held=+(s.glass===1)
 if(s.glass===-1||passing?.up){
    base.position.set(-.927,.003,1.361)
    base.rotation.set(0,1.295,0);pivot.rotation.x=-.08
 }else if(s.glass===2){
    byWindow(s.angle,s.tilt)
 }else if(!s.glass){
    base.position.copy(chestAt);base.position.y-=.212;base.position.z+=.365
    base.rotation.set(-HALF,0,0);pivot.rotation.x=0
 }else holdGlass(base,pivot)
 if(passing)held=glassInTransit(indoor.glass)
 base.updateMatrixWorld(true)
 indoor.glass.grasp(held)
}
function caseOffers(h){
 if(h.flight!=null||indoor.glass.exchange)return
 const s=silverStory()
 if(h.level===0&&!s.glass&&dist(chestAt.x,chestAt.z)<2.379){
    const {x:X,y:Y,z:Z}=chestAt
    reach(X,Y+(s.opened?-.092:.12),Z,.712,freeGlass)
 }
 if(h.level===1&&s.glass===-1&&dist(-.927,1.361)<1.989){
    reach(-.927,.438,1.361,.361,()=>{
       moveGlass(1)
    })
 }
 if(h.level===2){
    const lookout=indoor.overlook
    if(s.glass!==1&&dist(lookout.center,-2.783)<2.327&&x< -1.172&&z<-.351){
       reach(lookout.center,caseExtent.up+1.019,-3.277,.562,windowSeat)
       reach(lookout.center-.165,caseExtent.up+.427,-2.757,.366,windowSeat)
    }
    const t=caseSight.table
    if(!s.done&&!s.glass&&dist(t.x,t.z)<2.067&&z>1.054){
       const p=indoor.crank.reachAt
       reach(p.x,p.y,p.z,.169,()=>emptyTable(true))
       reach(t.x,t.y,t.z,.455,()=>emptyTable())
    }
    if(s.glass===1&&dist(t.x,t.z)<1.985){
       reach(t.x,t.y,t.z,.533,()=>{
          moveGlass(2)
          caseSpeech('silSit','silBend')
       })
    }
    if(s.glass!==1&&z>.11&&x>3.571&&(s.where==='wall'||s.where==='case')){
       for(let {world:w,hand}of indoor.tiles){
          if(s.pried&&hand<0)continue
          reach(w.x,w.y,w.z,s.pried?.368:.464,()=>tileWork(hand))
       }
    }
    const lock=indoor.lock
    if(s.glass!==1&&s.glass!==-1&&(!s.pried||s.done&&s.glass===2&&(!s.tested||s.follow))&&!lock.open&&lock.pos<.011&&z<caseExtent.partition&&dist(lock.eye.x,lock.eye.z)<1.967){
       reach(...lock.eye.toArray(),.198,leanAtLock)
    }
    if(dist(lock.handle.x,lock.handle.z)<1.876){
       reach(...lock.handle.toArray(),.225,()=>{
          if(s.glass===1&&!lock.open&&z>caseExtent.partition&&!s.done)houseOnce('silStayIn')
          lock.open=s.door=!lock.open
          cue('latch',.167,-.026,1.22)
          cue('creak',.121,.138,.947,.11)
       })
    }
 }
}


// For a real reflection, project both subjects back onto the plane of the
// glass by reflecting the eye. Use the apparent distance on the glass,
// not a particular pair of knob angles, to detect what Boston can see.
function mirroredPoint(eye,surface,subject){
 const E=surface.worldToLocal(eye.clone())
 const T=surface.worldToLocal(subject.clone())
 E.z=-E.z
 const t=E.lerp(T,E.z/(E.z-T.z))
 return new V(t.x*caseSight.wide,t.y*caseSight.tall,0)
}
function leanAtLock(){
 const s=silverStory()
 const {glass,lock,tiles}=indoor
 const eye=lockEye()
 const start=C.position.clone()
 const turn=C.quaternion.clone()
 const mark=caseSight.table.clone()
 mark.y+=caseSight.mid
 const midway=eye.clone().lerp(mark,.25)
 const d=s.glass===2
 let lid=0,fix=0
 if(!d){
    if(s.glass===1||s.glass===-1){houseOnce(s.glass===-1?'stileStair':'stileTable');return}
    if(!s.empty){
       s.empty=true
       caseSpeech('stileEmpty','stileBeside','stileWhere','stileMirror','stileSaved','stileKitchen')
    }else houseOnce('stileKitchen')
 }else if(!s.heardTurn){
    caseSpeech('silMove','stileHorse','stileBlue','silClear')
    s.heardTurn=true
 }else if(!s.tested)houseOnce('silRound','silLeft')
 function move(a,dx,dy){
    if(!d||a.returning||a.found)return
    if(abs(dx)+abs(dy)>.00001){
       a.gesture.x+=dx;a.gesture.y+=dy
       if(a.t>1.124&&a.gesture.length()>.252&&time>(a.called||0)&&!listening()&&!s.tested){
          let {x,y}=a.gesture
          houseOnce(abs(x)>abs(y)?x>0?'silRight':'silLeftBit':y>0?'silUp':'silDown')
          a.gesture.set(0,0);a.called=time+5.3
       }
       a.angle=clamp(a.angle+.326*dx,2.496,3.108)
       a.tilt=clamp(a.tilt-.264*dy,-.151,.403)
       a.gone+=hypot(dx,dy)
       a.linger=0
    }
 }
 function read(a){
    if(a.found||a.returning||a.t<.405)return
    if(!d){a.returning=time;return}
    const k=a.nearest
    if(k&&k.distance<.108){
       let right=k.tile.hand>0
       if(right){
          a.found=k.tile.hand
          a.when=time
          const first=!s.tested
          s.tested=true
          if(first&&!s.done)caseSpeech('silKnock','silHorse','silSound','silReal','silFace')
          else houseOnce('silHorse')
          cue('creak',.057,.425,1.219)
       }else{
          if(!s.wrongView)caseSpeech('silCheck','silWrong','silLeft')
          else houseOnce('silWrong')
          s.wrongView=true
          a.holdOff=time+1.9
       }
       ;[a.angle,a.tilt]=glass.angleFor(k.tile.hand)
    }else{
       const details=tiles.frames.find(t=>mirroredPoint(eye,glass.plate,t.world).length()<.032)
       if(details)houseOnce(details.letter)
       else if(a.tilt>.324)houseOnce('silGlaze')
       else if(a.tilt<.051)houseOnce('silRoof')
       else if(k&&k.distance<.227)houseOnce('silNothing')
       else houseOnce('silClose')
    }
 }
 const target=new V()
 const actor=caseAction('glass',{
   angle:s.angle,tilt:s.tilt,hand0:new T.Vector2(),gesture:new T.Vector2(),gone:0,linger:0,
   speed:1.219,finger:false,
   test(){
      if(!this.returning&&!this.found)this.hit('look',()=>{
         this.press={gone:this.gone,t:time}
         if(!stoneUse()){
            this.press=null
            read(this)
         }
      })
   },
   pointerMoved(){
      const k=this.hand,b=this.hand0
      const relative=document.pointerLockElement===canvas||handsOnPad.using||
          keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown
      if(relative){
         move(this,k.x,k.y)
         k.set(0,0)
      }else if(this.press&&holding)move(this,k.x-b.x,k.y-b.y)
      b.copy(k)
   },
   useKey(){read(this)},
   body(g){g.visible=false},
   move(dt){
      const a=this
      if(a.press&&!holding){
         if(a.gone-a.press.gone<.037)read(a)
         a.press=null
      }
      if(a.found&&time-a.when>2.143)a.returning??=time
      if(!d&&a.t>3.873)a.returning??=time
      let t=smooth((a.returning?1-(time-a.returning)/.529:a.t/.631)*(prefs.still&& !a.returning?3:1))
      const k=clamp(1-Math.exp(-dt*16.91))
      a.turning=hypot(s.angle-a.angle,s.tilt-a.tilt)
      s.angle+=k*(a.angle-s.angle);s.tilt+=k*(a.tilt-s.tilt)
      if(d){
         glass.byWindow(s.angle,s.tilt)
         let nearest=null
         for(let tile of tiles){
            let distance=mirroredPoint(eye,glass.plate,tile.world).length()
            if(!nearest||distance<nearest.distance)nearest={tile,distance}
         }
         a.nearest=nearest
         lid+=dt
         if(a.turning>.0062&&lid>.247){
            cue('creak',.034,.414,1.474+sin(92*s.angle)*.132)
            lid=0
         }
         const centered=nearest.distance<.113
         if(centered){
            if(!a.close)cue('latch',.044,.414,1.745)
            a.linger+=dt
         }else a.linger=0
         a.close=centered
         const zoom=(a.found?1:smooth((.15-nearest.distance)*9.007))*(prefs.still?.338:1)
         fix+=(zoom-fix)*clamp(dt*4.42)
         if(!a.found&&!a.returning&&a.linger>2.497&&time>(a.holdOff??0)&&
            !a.press&&!recentlySaid('silCheck',37))houseOnce('silCheck')
      }
      // Move into position before the last degrees of magnification.
      // A narrow ring of darkness is the edge of the hole against the eye.
      const travel=smooth(t*1.56)
      let field=68-((d?56.638:44.295)+fix*4.118)*smooth(t)
      target.copy(mark)
      if(!d)target.y-=.17
      a.look(midway.copy(start).lerp(eye,travel),target,field,d?.912:.874)
      C.quaternion.slerp(turn,1-travel)
      C.updateMatrixWorld(true)
      $('shade').style.boxShadow='inset 0 0 '+(5+13*t)+'vmin '+(3*t)+'vmin rgba(12,8,4,'+(.882*t)+')'
      if(t===0&&a.returning)a.later(.001)
   },
   hint(){
      return d?'Drag the glass or use WASD. Keep the rider in the middle. Tap or press E when he faces the way Phoebe remembers.':'Look at the table between the windows. Space steps away.'
   },
   closing(){
      if(this.found){
          if(!s.done&&!s.returnCall){s.returnCall=true;houseOnce('silTurn')}
          s.angle=this.angle;s.tilt=this.tilt
          glass.byWindow(s.angle,s.tilt)
      }
   }
 })
 return actor
}


// A chamberstick for the cellar passage. The flame stays upright even when
// Boston is looking down the stairs. He sets it down to use both hands.
function candleInHand(scene){
 const root=groupAt(scene)
 const lamp=groupAt(root)
 dressCandle(lamp,true)
 lamp.scale.set(.794,.757,.794)
 const head=lamp.userData.head
 root.traverse(o=>{
    if(o.material?.map===shadowMap)o.visible=false
    if(o.isSprite){
        o.material.opacity=.262
        o.scale.multiplyScalar(.864)
    }else if(o.material?.isMeshStandardMaterial&&o.material!==fireBrass){
       // Translucent wax carries the light even on the sheltered side.
       o.material.emissive.setHex(0xdb9649)
       o.material.emissiveIntensity=.617
    }
    o.castShadow=false
 })
 const arm=tableArm(root,'grip')
 const at=new V(.047,.067,-.008),elbow=new V(.234,-.215,.494),grip=new V(.014,.026,-.041)
 const ex=new T.Euler(0,0,0,'YXZ')
 const shift=new V()
 function tick(s,h,fire,a){
    const free=s.glass!==1&&!a
    root.visible=free&&h.eye<-.216
    if(!root.visible){arm.off();return}
    const k=smooth((-h.eye-.216)*1.706)
    const shake=prefs.still?0:.01*cos(2.398*time)+.009*sin(moveTime)
    ex.set(Math.max(-.609,pitch),yaw,0)
    shift.set(.255,-.291+shake-.38*(1-k),-.59)
    shift.applyEuler(ex)
    root.position.copy(C.position).add(shift)
    root.rotation.y=yaw
    lamp.rotation.z=shake
    head.rotation.z=shake+.044*sin(17*time)+.043*cos(2.856*time)
    head.scale.y=.891+.13*cos(27.13*time)
    arm.show(at,.024,1.031,.972,elbow,grip)
    root.updateMatrixWorld(true)
    head.localToWorld(fire.position.set(-.038,.123,-.068))
    fire.intensity*=.837
 }
 return {root,tick}
}
function carryFrame(base){
 const hands=[tableArm(base,'grip',true),tableArm(base,'grip')]
 const at=new V(),joint=new V(),low=new V(),off=new V(.011,.027,-.041)
 return held=>{
    for(let i=0;i<2;i++){
       const d=i?1:-1
       const grasp=smooth((held-(i?0:.087))/.913)
       if(!grasp){hands[i].off();continue}
       at.set(.239*d,i?.227:.211,.051)
       if(grasp<1){
          at.lerp(belowFrame(base,low,d,.227),1-grasp)
          at.x+=d*.073*sin(PI*grasp)
       }
       joint.set(i?.242:-.619,-.038,.631)
       hands[i].show(at,.558,d*.761,1.337,joint,off)
    }
 }
}

