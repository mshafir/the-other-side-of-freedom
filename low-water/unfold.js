// When we meet Toby, work the steel clasp free. On the way back offer him the bit
// of old news. The flap, the newsprint and the crease each take a press,
// even if the action is completed before the speaker gets there.
function atTheClasp(b){
 const {book,clipping,toby}=b,cover=book.root,sheet=clipping.root
 const page=clipping
 const L=leavesHand(-1),R=leavesHand(1)
 const finger=groupAt(S),sleeve=makeFist(finger,'point')
 finger.visible=false
 const start=new V(),base=new T.Quaternion()
 const target=new V(),shoulder=new V(),goal=new V()
 const read=new T.Quaternion(),turn=new T.Euler(0,0,0,'YXZ')
 
 function where(root,x,y,z){
    return new V(x,y,z).applyQuaternion(root.quaternion).add(root.position)
 }
 function letGo(){
    L.hide();R.hide();sheet.visible=finger.visible=false
    $('finger').hidden=true
 }
 function updateModel(a,dt){
    const n=a.t,h=b.log()
    const front=smooth(n/.587)
    const out=a.leave!=null?smooth((n-a.leave)/.548):0
    const show=front*(1-out)
    const opening=a.at==null?0:n-a.at
    const key=smooth(opening*3.18)
    const flap=smooth((opening-.277)*2)
    const hook=key*(1-smooth((out-.49)*2.03))
    const angle=flap*(1-smooth(out*1.668))
    const lift=smooth((a.paper==null?0:n-a.paper)*1.344)
    const paper=lift*(1-smooth(out*2.148))
    const reveal=smooth(a.unfold)*paper
    const breathe=prefs.still?0:.0024*sin(2.011*time)
    const canFold=paper>.971
    cover.visible=paper<.993
    book.pose(hook,angle,paper,a.starting?7:h.taken)
    // The book travels between Toby's hands and the player's open palm.
    const d=Math.max(.234,.206/C.aspect)
    target.set(-.011-.201*paper,-.032-.034*angle-.282*paper+breathe,-d-.104*paper)
    target.applyQuaternion(C.quaternion).add(C.position)
    read.setFromEuler(turn.set(1.279+.132*angle-.612*paper,-.127-.368*paper,.036+.121*paper,'YXZ'))
    read.premultiply(C.quaternion)
    cover.position.lerpVectors(start,target,show)
    cover.quaternion.copy(base).slerp(read,show)
    let left=where(cover,-.086,.013,.023),right=where(cover,.086,.013,.02)
    sheet.visible=paper>.011
    if(sheet.visible){
       page.wave(reveal,1-paper,h.mark||0)
       const d=Math.max(.197+.022*reveal,.176/C.aspect)
       const x=.001+sin(n*1.25)*breathe
       const top=.022+breathe+.008*reveal
       const pos=fromEyes(x,top+.021-.5*page.size(reveal)*.37,-d)
       const point=where(cover,.012,.045,-.046)
       sheet.position.lerpVectors(point,pos,paper)
       const pitch=1.51-.077*(1-reveal)
       const note=new T.Quaternion().setFromEuler(turn.set(pitch,.011+.034*reveal,-.042+.036*reveal,'YXZ')).premultiply(C.quaternion)
       sheet.quaternion.copy(cover.quaternion).slerp(note,paper)
       left.lerp(page.onFace(.015,.271),smooth(paper*1.765))
       right.lerp(page.onFace(.987,.819),smooth(paper*1.47))
    }
    const now=sheet.visible?sheet.quaternion:cover.quaternion
    L.hold(left,now,show,-.026-.197*sin(PI*reveal))
    const pressing=smooth((n-.248)*4.391)*(1-smooth((opening-.293)*4.14))
    finger.visible=pressing>.015&&show>.46&&opening<.552
    if(finger.visible){
       const point=where(cover,.01-.0184*key,.038+.018*smooth(opening*3.28),.0315)
       finger.rotation.set(.42,-.603,HALF,'YXZ')
       finger.quaternion.premultiply(cover.quaternion)
       goal.set(.014,.03,-.079).applyQuaternion(finger.quaternion)
       finger.position.copy(fromEyes(.243,-.257,.013)).lerp(point,pressing).sub(goal)
       shoulder.copy(fromEyes(.249,-.238,.16))
       sleeveToElbow(finger,sleeve,shoulder,.46,2.33)
    }
    R.hold(right,now,show*smooth((opening-.482)/.233),-.084+.091*reveal)
    // Scene-relative target; the press is forgiving. No text selector.
    if(a.stage===0)goal.copy(where(cover,.001,.034,.033))
    if(a.stage===1)goal.copy(where(cover,.005,.01,-.028))
    if(a.stage>=2)goal.copy(page.onFace(.5,.873))
    const mark=goal.project(C)
    a.grip.set(mark.x,mark.y)
    const inPosition=a.stage===0?show>.74:a.stage===1?flap>.89:canFold
    a.ready=!!(inPosition&&a.leave==null)
    if(!a.pointerUsed)a.hand.copy(a.grip)
    scan(a)
    if(a.starting&&opening>.468&&a.leave==null){a.leave=n;b.loose()}
    if(out>=1)endActivity(true)
 }
 function scan(a){
    const mouse=a.hand
    const dx=(mouse.x-a.grip.x)*C.aspect,dy=mouse.y-a.grip.y
    const hover=a.stage===0?hypot(dx,dy)<.31:a.stage===1?
       abs(dx)<.601&&abs(dy)<.326:abs(dx)<.713&&dy>-.408&&dy<.448
    const bar=$('finger')
    if(a.pointerUsed){
       bar.style.left=50+mouse.x*50+'%'
       bar.style.top=50-mouse.y*50+'%'
       bar.className=(hover?'contact ':'')+(a.tug?'grip':'')
    }
    bar.hidden=!a.pointerUsed||!a.ready
    action=a.ready&&hover?()=>touch(a,true):null
 }
 function touch(a,moving){
    if(!a.ready||a.leave!=null)return
    if(a.stage===0){
       a.at=a.t
       cue('thunk',.126,.012,1.62)
       impact(1081,.018,.047,.021,.064)
       rustle(1190,.39,.152,.261)
       a.stage=1
       if(!a.starting&&!listening()&&!b.log().read)b.tell('lpUnder')
    }else if(a.stage===1){
       a.paper=a.t;a.stage=2
       rustle(1347,.461,.162,.061)
       rustle(1632,.16,.131,.124)
       if(!b.log().read){
          b.tell('lpEight','lpTall','lpBook','lpMistake')
          a.story=time
       }else b.tell('lpAgain')
    }else if(a.stage===2){
       a.tug={y:a.hand.y,move:moving,started:a.t}
       a.stage=3
       rustle(1257,.366,.141,.034)
    }else if(a.unfold>=.998){
       a.leave=a.t;rustle(1406,.27,.142,.163)
    }
    a.ready=false
 }
 function feedback(a){
    const q=b.log()
    if(q.read)return
    const quick=!q.foldHeard
    q.read=1
    const words=quick?['lpQuick','lpQuick2','lpCotton','lpCotton2']:['lpCount','lpCotton','lpCotton2']
    if(quick&&voiceId==='lpBook')words.shift()
    if(listening()&&currentTalker===toby){
       queue=[];converse(...words)
    }else b.tell(...words)
 }
 function step(a,dt){
    const n=a.t
    if(a.ready&&a.stage<3){
       const directing=a.stage===0?keys.KeyA||keys.ArrowLeft:a.stage===1?keys.KeyW||keys.ArrowUp:keys.KeyS||keys.ArrowDown
       if(directing)touch(a,false)
    }
    if(a.tug){
       const s=n-a.tug.started
       const pulling=a.tug.move&&holding
       const drag=pulling?clamp((a.tug.y-a.hand.y)*1.965):0
       const speed=keys.KeyS||keys.KeyE||keys.ArrowDown?1.261:1.137
       const wanted=pulling&&s<.755?Math.max(.053*s,drag):1
       a.unfold+=clamp(wanted-a.unfold,0,dt*(drag>.06?3.854:speed))
       if(a.unfold>.414&&!a.second){
          a.second=true;rustle(1290,.337,.097,.051)
       }
       if(a.unfold>=.992){
          a.tug=null;a.unfold=1;a.revealed=n;feedback(a)
       }
    }
    if(!listening()){
       if(a.stage===0&&n>3.984&&!a.warned){
          a.warned=true;b.tell(a.starting?'lpIn':'lpHold')
       }
       if(a.stage===1&&!a.starting&&n-a.at>4.73&&!a.hold){
          a.hold=true;b.tell('lpUnder')
       }
       if(a.stage===2&&n-a.paper>16.421&&!a.again){
          a.again=1;b.tell('lpFinger')
       }
       if(a.revealed&&n-a.revealed>11.59&&!a.finish){
          a.finish=true;b.tell('lpOffer')
       }
    }
    updateModel(a,dt)
 }
 function begin(starting){
    if(activity||inSaddle()||room||phase)return
    start.copy(cover.position);base.copy(cover.quaternion)
    const a={
       kind:'leather',table:true,steer:true,hand:new T.Vector2(),grip:new T.Vector2(),
       starting,stage:0,unfold:0,streetAt:toby,from:[x,z,yaw,pitch],low:crouch,
       onAim(){a.pointerUsed=true;scan(a)},
       useKey(){touch(a,false)},
       onStart(){
          document.body.classList.add('atbench')
          if(starting){if(!b.log().hook)b.tell('lpBit')}
          else{
             const q=b.log()
             if(!q.back){
                q.back=true
                b.tell('lpGreat','lpBag')
             }else b.tell('lpAgain')
          }
       },
       hint(){
          return ['Push the little hook to the left with A or press E.','Lift the corner of the newspaper with W or press E.','Pull down from the lower edge with S, or press E.','E folds the clipping. Speak to Toby again.'][a.stage]
       },
       tick(dt){step(a,dt)},
       onEnd(){
          letGo()
          if(!starting&&b.log().read)b.released()
       }
    }
    // Let a controller's left stick work the hook. A separate pointer
    // flag keeps the hand hidden on the first frame of a keyboard press.
    a.pointerUsed=false
    startActivity(a)
 }
 return {begin,clear:letGo}
}
