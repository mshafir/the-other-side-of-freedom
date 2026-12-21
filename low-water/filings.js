// The player sees the same nail or shaving on the bench, in the hand,
// and back where it was. No inventory slot. Nothing here changes access
// to the ferryman, the smith, the saw or the brothers' wager.
function shavingCurl(parent){
 const model=groupAt(parent)
 const ribbon=new T.PlaneGeometry(1,1,64,4)
 const p=ribbon.attributes.position
 const finish=new T.MeshStandardMaterial({color:0xf8e1bb,emissive:0xffc565,emissiveIntensity:.134,roughness:.858,
   map:painted((g,w,h)=>{
     g.fillStyle='#e7bc7c';g.fillRect(0,0,w,h)
     for(let i=0;i<155;i++){
        g.strokeStyle=i%2?'#a773467a':'#fff8d179'
        g.lineWidth=.537+.306*sin(i*7)
        g.beginPath()
        for(let k=0;k<w+3;k+=3)g.lineTo(k,i+5*sin(k*.0092-i*.039)+1.52*sin(.026*k+i*.083)+.47*cos(k*.177+i))
        g.stroke()
     }
     for(let i of [0,h-4]){g.fillStyle='#fff1bc';g.fillRect(0,i,w,4)}
   },624,146)})
 finish.side=T.DoubleSide
 finish.transparent=true
 finish.opacity=.869
 finish.depthWrite=false
 const strip=mesh(ribbon,finish,model)
 strip.frustumCulled=false
 strip.receiveShadow=true
 let form=-1
 function unroll(f){
   if(abs(f-form)<.003)return
   form=f
   finish.opacity=.947-f*.313
   for(let i=0;i<p.count;i++){
     const s=i%65/64,t=(i/65|0)/4
     const n=9.08*(1-f*.941)
     const r=.192/n
     const rip=.00145*s*sin(33*s+t*3.81)
     p.setXYZ(i,r*sin(n*s),.003+r*(1-cos(n*s))+rip,.041*(t-.5)+.012*s+.0015*sin(12*t+31*s))
   }
   p.needsUpdate=true
   ribbon.computeVertexNormals()
 }
 unroll(0)
 model.userData.unroll=unroll
 return model
}

const looseEnds=groupAt(S)
const leftPull=groupAt(looseEnds),rightPull=groupAt(looseEnds)
leftPull.scale.x=-1
for(let hand of [leftPull,rightPull])hand.userData.fine={value:0}
const leftCloth=makeFist(leftPull,'pinch'),rightCloth=makeFist(rightPull,'pinch')
looseEnds.visible=false
function pinchAt(hand,sleeve,spot,q,weight,flip=false){
   hand.visible=weight>.002
   if(!hand.visible)return
   const sign=flip?-1:1
   hand.quaternion.copy(q)
   const back=fromEyes(.352*sign,-.456,-.054)
   const press=hand.userData.fine.value=smooth((weight-.28)*1.45)
   hand.userData.thumbnail.position.set(-.0032,.06033-.0187*press,-.0481-.013*press)
   const joint=new V(-.002*sign,.022,-.06).applyQuaternion(q)
   hand.position.lerpVectors(back,spot,weight).sub(joint)
   hand.position.y+=.084*sin(weight*PI)
   const elbow=fromEyes(.349*sign,-.322,.117)
   const axis=elbow.sub(hand.position).applyQuaternion(q.clone().invert())
   axis.x*=sign
   axis.sub(sleeve.position)
   sleeve.scale.y=clamp((axis.length()+.057)/.49,.832,5.432)
   sleeve.quaternion.setFromUnitVectors(up,axis.normalize())
}
function touchFilings(j,item,nail){
 if(activity||tailWatch||inSaddle())return
 const g=j.g,record=nail?'rose':'curl'
 const visit=(journey.seen[record]||0)+1
 const {position,quaternion}=item
 const home=position.clone(),rest=quaternion.clone(),yard=item.parent
 const origin=new V(),turn=new T.Quaternion(),q=new T.Quaternion()
 const hand=new V()
 const T0=new T.Euler(0,0,0,'YXZ')
 const stamp=(j.shown||0)>=4
 function remark(){
    const fresh=visit===1
    if(!nail){
       if(fresh)converse('curlYou','curlGood','curlWhere','curlHere')
       else if(visit===2)converse('curlRag','curlNo')
       return
    }
    if(fresh||stamp&&!journey.seen.roseLook){
       if(stamp){
          converse('roseFour','roseHear','roseSay')
          journey.seen.roseLook=1
       }else converse('rosePoint')
    }else if(visit===2&&fitted)converse('roseHome','roseSoft')
 }
 const a={kind:record,twist:0,held:0,zoom:true,
   hint:nail?'Press E to turn it over. Space puts it back on Isaac’s box.':'Hold E or the mouse to draw it out. Space puts it back.',
   onStart(){
     looseEnds.visible=true;leftPull.visible=rightPull.visible=false
     S.attach(item)
     origin.copy(item.position);turn.copy(item.quaternion)
     if(nail)sayHere(g,visit===1?'roseGive':visit===2?'roseBack':'roseSome')
     else sayHere(g,visit===1?'curlThere':visit===2?'curlAgain':'curlWind')
   },
   putBack(){
     if(this.leaveAt==null)this.leaveAt=time
   },
   undo(){this.putBack()},
   onEnd(done){
      looseEnds.visible=false
      yard.add(item);position.copy(home);quaternion.copy(rest)
      item.userData.unroll?.(0)
      if(done&&this.startedHolding){
         journey.seen[record]=visit
         if(nail&&visit===1){
            converse('roseSay2','roseQuiet')
            if(!journey.seen.southNails){
               journey.seen.southNails=1
               converse('saCarolina','saCharge','saTook','saDown')
            }
         }
      }
   },
   tick(dt){
      const t=this.t,off=this.leaveAt==null?0:time-this.leaveAt
      if(off>=.82){endActivity(true);return}
      const lift=smooth((t-.326)*1.86)*(1-smooth(off*2.112))
      const grab=smooth(t*3.273)*(1-smooth((off-.456)*3.05))
      C.rotation.set(pitch,yaw,0)
      C.updateMatrixWorld(true)
      const pick=()=>{
         if(t<.386||this.leaveAt!=null)return
         if(!this.looked){
            remark();this.looked=true
         }
         if(nail){
           this.twist++
           rustle(1772,.17,.074)
         }else this.extend=time+.427
      }
      action=pick
      if(t>.323&&!this.sounded){
          this.sounded=true
          if(nail)cue('iron',.041,-.114,1.432)
          else rustle(2483,.36,.164)
      }
      if(this.leaveAt==null&&t>.548)this.startedHolding=true
      if(off>.46&&!this.rested){
          this.rested=true
          if(nail)cue('thunk',.136,-.166,1.562)
          else rustle(3149,.267,.128)
      }
      const bend=nail?this.twist%2:+!!(holding||keys.KeyE||this.extend>time)
      if(this.leaveAt==null&&!nail&&bend&&t>.532&&!this.looked)pick()
      this.held+=clamp(bend-this.held,-3.84*dt,2.621*dt)
      const once=smooth(this.held)*lift
      const down=.009*sin(time*2.31),half=.037*sin(time*1.56)
      const at=fromEyes(nail?-.011:.069+once*.027,down+(nail?.043:-.021+.103*once),nail?-.364:-.419)
      q.copy(C.quaternion).multiply(new T.Quaternion().setFromEuler(nail?
         T0.set(-.201+1.134*once,-.156-.133*once,.674+half-.513*once):
         T0.set(-.593-.376*once+half,.112,PI-.263+half,'YXZ')))
      quaternion.copy(turn).slerp(q,lift)
      position.lerpVectors(origin,at,lift)
      position.y+=.079*sin(lift*PI)
      if(!nail)item.userData.unroll(once)
      const right=hand.set(0,nail?-.061:0,0).applyQuaternion(quaternion).add(position)
      q.copy(C.quaternion).multiply(new T.Quaternion().setFromEuler(
          T0.set(-.087+.382*lift+.121*once,.358+.48*lift,.783-.674*lift+.286*once,'YXZ')))
      pinchAt(rightPull,rightCloth,right,q,grab)
      if(!nail){
         const n=9.08*(1-.941*once),r=.192/n
         const left=hand.set(r*sin(n),.003+r*(1-cos(n)),.013).applyQuaternion(quaternion).add(position)
         q.copy(C.quaternion).multiply(new T.Quaternion().setFromEuler(T0.set(.331,-.913,-.169,'YXZ')))
         pinchAt(leftPull,leftCloth,left,q,smooth(once*4.327),true)
      }
      if(this.leaveAt==null&&t>1.146&&!this.shown){
         this.shown=true
         labelOnce('hold_'+record,nail?'E   Turn it     ·     Space   Put it back':'Hold E   Unroll     ·     Space   Put it back')
      }
      updatesInTown(dt,false)
   }
 }
 startActivity(a)
}

// Before the war his brother came home from sea with this knock.
// Listen to or watch the mallet. Match the grouping at your own tempo.
// No metronome and no penalty for coming back for another try.
const streetFist=groupAt(S)
const rueCuff=makeFist(streetFist)
streetFist.visible=false
const atRim=[[.712,1.079,1.953],[.684,1.473,1.811,2.138,2.979]]
function barrelTone(pan,scale=1){
 note(186*scale,128*scale,.173,.113,0,pan)
 note(467*scale,314*scale,.108,.058,0,pan)
 note(816*scale,748*scale,.072,.032,0,pan)
 rustle(1263*scale,.108,.204,.005,pan)
}
function calledRight(hits){
 const gaps=hits.slice(1).map((at,i)=>at-hits[i])
 if(gaps.some(h=>h<.111||h>1.942))return false
 // A slowing player gets a larger absolute tolerance. Only the grouping
 // matters. An even string of five taps is not one, three and one.
 if(gaps.length===2)return gaps[0]*1.24<gaps[1]
 const [l,s,t,r]=gaps
 return gaps.length===4&&Math.min(l,r)*.84>Math.max(s,t)&&Math.max(s,t)<Math.min(s,t)*2.24
}
function knockByHand(at,t,show=1){
 const fist=streetFist
 if(show<=.002){fist.visible=false;return}
 fist.visible=true
 const hit=t<0?0:smooth(1-Math.max(0,t-.028)*4.94)
 const angle=C.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(.267+.169*hit,1.218-.629*hit,-1.173-.494*hit,'YXZ')))
 const home=fromEyes(.335,-.491,-.088)
 const pulled=fromEyes(.136,-.163,-.462)
 const point=at.clone().add(new V(.034,.004,.046).applyQuaternion(angle))
 fist.position.lerpVectors(pulled,point,hit).lerp(home,1-show)
 fist.quaternion.copy(angle)
 sleeveToElbow(fist,rueCuff,fromEyes(.331,-.356,.114),.49,2.016)
}
function echoDesk(at,where,kind){
 const position=C.position.clone(),turn=C.quaternion.clone()
 const gaze=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(where,at,up))
 return {
    kind,from:[x,z,yaw,pitch],low:crouch,hit:-4,strokes:[],repeat:0,
    focus(dt,here){
       const lock=prefs.still?1:smooth(this.t/.47)
       C.position.lerpVectors(position,where,lock)
       C.quaternion.copy(turn).slerp(gaze,lock)
       C.updateMatrixWorld(true)
       updatesInTown(dt,false)
       knockByHand(here,time-this.hit,lock)
       action=()=>this.tap()
    },
    rap(){
       if(time-this.hit<.105||this.endAt||this.t<.299)return
       this.hit=time
       barrelTone(kind==='hoop'?.28:-.09,kind==='hoop'?.89:.742)
       cue('thunk',.241,0,1.319)
       return true
    },
    onEnd(){streetFist.visible=false}
 }
}
function playTheHoop(j){
 if(activity||escortActive()||tailWatch||inSaddle())return
 const g=j.g
 const [u,v]=g.anchor,h=underfoot(u,v)
 const a=echoDesk(new V(u,h+1.065,v+.378),new V(u+.531,h+1.377,v+1.827),'hoop')
 const here=new V(u+.109,h+.858,v+.844)
 const done=journey.seen.hoop
 a.round=done||journey.seen.three?1:0
 a.hint=()=>{
    const tips=a.round?'One, three close together, one.':'Two close, a gap, one last knock.'
    return tips+' Watch him finish, then tap E or click for each beat. Space to leave.'
 }
 function demonstrate(...ids){
   j.duet=null
   a.ready=false;a.strokes=[]
   if(ids.length)sayHere(g,...ids)
   else if(!listening())g.gaze=0
 }
 function again(early=false){
   a.repeat++
   const help=a.round?'beatCarry':'beatRest'
   const id=early?'beatOnce':a.repeat===1?'beatMiss':a.repeat===2?help:a.repeat===3?'beatHold':null
   demonstrate(...(id?[id]:[]))
   if(a.repeat===1)labelOnce('copyKnocks','When he stops, knock back with E or a click')
 }
 a.onStart=()=>{if(done)demonstrate('beatTry');else if(a.round)demonstrate('beatCarry');else demonstrate('beatFirst','beatJoin')}
 a.onEnd=(succeeded)=>{
    streetFist.visible=false
    j.duet=null
    if(!succeeded&&a.repeat>0&&!done&&!listening()&&!journey.comments.beatLeave)passRemark(g,['beatLeave'])
 }
 a.tap=()=>{
    if(!a.rap())return
    if(!a.ready){
       if(j.duet&&j.duet.age>.653&&!j.duet.early)j.duet.early=true
       return
    }
    a.strokes.push(time)
    if(a.strokes.length!==atRim[a.round].length)return
    if(!calledRight(a.strokes))return again()
    if(!a.round){
       a.round=1;a.repeat=0
       journey.seen.three=1
       demonstrate('beatCopies')
       return
    }
    j.duet=null
    a.ready=false
    a.endAt=time+.522
    journey.seen.hoop=1
    if(done)return sayHere(g,journey.seen.five?'beatDone':'beatFence')
    let answer=['beatProper','beatLate']
    if(spokenDay('porter'))answer.push('beatKnow','beatYes')
    answer.push('beatFence')
    sayHere(g,...answer)
 }
 a.tick=dt=>{
    if(!a.endAt&&!listening()){
       g.gaze=0;j.until=0
       j.duet??={at:atRim[a.round],last:0,age:0}
       const k=j.duet
       k.age+=dt
       const e=k.age-k.at.at(-1)
       if(e>.092&&!a.ready){
          k.waiting=true
          if(k.early)again(true)
          else a.ready=true
       }
       if(a.ready&&a.strokes.length>0&&time-a.hit>1.982)again()
       if(a.ready&&!a.strokes.length&&e>5.569)demonstrate()
    }
    a.focus(dt,here)
 }
 startActivity(a)
}
function answerByTheCart(){
 if(activity||!journey.seen.hoop||escortActive()||tailWatch||inSaddle())return
 const at=driverBox.clone()
 const g=locals.porter
 const where=at.clone().add(new V(-.747,.319,.181))
 const target=at.clone()
 const a=echoDesk(at,where,'tally')
 a.hint='Five nail heads. One knock, three quick ones and a final knock. Tap E or click for each one.'
 a.tap=()=>{
   if(!a.rap())return
   a.strokes.push(time)
   target.z=at.z+[-.291,-.106,-.034,.038,.269][a.strokes.length-1]
   if(a.strokes.length<5)return
   if(!calledRight(a.strokes)){
      a.repeat++
      a.strokes=[]
      sayHere(g,a.repeat%2?'beatOther':'beatOnceMore')
      return
   }
   a.endAt=time+.572
   if(journey.seen.five){sayHere(g,'beatGood');return}
   journey.seen.five=1
   sayHere(g,spokenDay('porter')?'beatCart':'beatEarly','beatCart2','beatCart3','beatPaid','beatLaugh')
 }
 a.tick=dt=>{
   if(!a.endAt&&a.strokes.length&&time-a.hit>1.983){
      a.strokes=[]
      if(a.repeat++<2)sayHere(g,'beatOnceMore')
   }
   a.focus(dt,target)
 }
 startActivity(a)
}
