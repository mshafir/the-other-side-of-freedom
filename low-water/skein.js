// A skein is tied in one continuous hank. The inner turns stay on the
// hands. One loose end travels over one thumb at a time. Broad bands of
// yarn on the growing ball gradually cover the core as it turns.
function worstedBall(root,tone=0x46708b){
 const o=benchwork()
 const cream=new T.Color(tone)
 o.fit(knobShape,cream.clone().multiplyScalar(.471),0,0,0,1,.969,.983)
 const strand=new T.TorusGeometry(1,.036,6,43)
 for(let i=0;i<9;i++){
    const r=.934+.0091*i
    const c=cream.clone().multiplyScalar(.811+.24*cos(i))
    for(let j=-3;j<=3;j++){
       o.fit(strand,c,0,0,0,r,r*.983,r,.78*i+.056*j,i*1.731+.039*j,1.117*i+.027*j)
    }
 }
 const m=surface('rough_linen',0xfcf9ec)
 m.vertexColors=true
 const ball=mesh(o.finish(),m,root)
 ball.scale.setScalar(.052)
 ball.castShadow=ball.receiveShadow=true
 return ball
}

// All of the turns share one draw call. Centres are set in the plane
// through both wrists. The line between them sags when the hands come in.
function cloudOfWool(parent){
 const total=23,n=56,sides=5
 const geo=new T.BufferGeometry(),ids=[],dye=[]
 const count=total*n*sides
 const attr=(name,size)=>{
    const b=new T.BufferAttribute(new Float32Array(count*size),size)
    geo.setAttribute(name,b)
    return b
 }
 const point=attr('position',3),norm=attr('normal',3),tint=attr('color',3),uv=attr('uv',2)
 const shade=[0x6695a7,0x437e9c,0x769caf,0x4c8598,0x6796b2,0x456a91,0x508aa9,0x5988ab,0x6c9fbf]
 for(let i=0;i<total;i++){
    const slot=(i+1)*2.3987,r=Math.sqrt((i+.4)/total)
    dye.push([sin(slot)*r,cos(slot)*r])
    const col=new T.Color(shade[(i*13)%shade.length])
    const idx=(k,j)=>(i*n+k%n)*sides+j%sides
    for(let k=0;k<n;k++){
       for(let j=0;j<sides;j++){
          const a=idx(k,j),b=idx(k+1,j),c=idx(k,j+1),d=idx(k+1,j+1)
          ids.push(a,c,b,c,d,b)
          tint.setXYZ(a,col.r,col.g,col.b)
          uv.setXY(a,k*.025,j*.036)
       }
    }
 }
 geo.setIndex(ids)
 const mat=surface('rough_linen',0xffffff)
 mat.vertexColors=true;mat.side=T.DoubleSide
 const o=mesh(geo,mat,parent)
 o.frustumCulled=false;o.receiveShadow=true
 const waveList=[]
 // Two long runs joined by a semicircle at each end. Extra points near
 // the thumb make the yarn round the hand instead of passing through it.
 for(let s of [1,-1]){
   for(let i=0;i<14;i++){
      const t=i/7-1
      waveList.push([s*t,0,s,1-t*t])
   }
   for(let i=0;i<14;i++){
      const a=i*PI/14
      waveList.push([s,s*sin(a),s*cos(a),0])
   }
 }
 const pts=Array.from({length:n},()=>new V())
 const f=new V(),bin=new V(),upward=new V(),vertical=new V(0,1,0)
 function draw(half,lean,slack,emptied){
    o.visible=emptied<total
    if(!o.visible)return
    const bound=total-emptied
    geo.setDrawRange(0,Math.floor(bound+.99)*n*sides*6)
    for(let i=0;i<bound;i++){
       const [a,b]=dye[i],thin=clamp(bound-i)
       for(let k=0;k<n;k++){
          const [s,xx,zz,low]=waveList[k]
          const swell=.0057*sin(k*.224399+.873*i)+.006*sin(k*.4488+i*.753)
          const shift=(1+.16*swell)*(.01622*b+.0037*sin(k*1.346396+i))
          const off=.0162*a+.0013*cos(i+k*.6732)
          const y=s*lean+off+swell*.68-low*(.027+slack*(.144+.013*b))
          const r=.0575+shift+.0015*cos(k*1.122+i)
          pts[k].set(half*s+xx*r,y,zz*(r*.924)+.0049*sin(k*.785398+i))
       }
       for(let k=0;k<n;k++){
          f.copy(pts[(k+1)%n]).sub(pts[(k+n-1)%n]).normalize()
          bin.crossVectors(vertical,f).normalize();upward.crossVectors(f,bin)
          const p=pts[k]
          for(let j=0;j<sides;j++){
             const t=j*tau/sides+k*.115
             const a=cos(t),b=sin(t)
             const id=(i*n+k)*sides+j
             const nx=a*bin.x+b*upward.x,ny=b*upward.y,nz=a*bin.z+b*upward.z
             norm.setXYZ(id,nx,ny,nz)
             const r=.00373*thin
             point.setXYZ(id,p.x+nx*r,p.y+ny*r,p.z+nz*r)
          }
       }
    }
    norm.needsUpdate=point.needsUpdate=true
 }
 return {draw}
}

function holdTheWool(r){
 const {b,g,s,root,sill}=r
 const bundle=groupAt(root),ball=worstedBall(root)
 const turns=groupAt(bundle),hank=cloudOfWool(turns)
 const flying=groupAt(root)
 const wind=pullThread(flying,surface('rough_linen',0x85bfd4),37,.00338)
 const sides=[-1,1].map(sign=>{
    const hand=groupAt(bundle)
    hand.scale.x=sign
    const wrist=makeFist(hand,'palm')
    return {hand,wrist,sign}
 })
 const swatch=groupAt(root,.331,sill+.164,.066)
 const wool=surface('rough_linen',0x507699)
 const cotton=surface('rough_linen',0xd3c2a5)
 for(let i=0;i<3;i++){
   let roll=bit(swatch,coinShape,i===1?cotton:wool,0,-.068+i*.021,0,.074,.023,.066)
   roll.scale.x=.088
 }
 swatch.visible=false
 const left=new V(),right=new V()
 let work=null
 const total=20,stopBeforeLast=18
 function greet(call){
    const q=journey.comments
    r.depart=time+31
    if(q.loopFinished){
       if(q.loopReturn&&!q.loopTell){
          q.loopTell=true
          sayHere(g,'loopTell','loopTell2','loopTell3','loopTell4')
       }else if(!q.loopThink){
          q.loopThink=true
          sayHere(g,'loopThink','loopFoot','loopHospital','loopRelief','loopHave','loopMe')
       }else if(!q.loopLater&&q.loopViolet){
          q.loopLater=true
          sayHere(g,'loopLater','loopLost')
       }else if(journey.day>(q.loopDay||0)&&!q.loopEyes){
          q.loopEyes=true
          sayHere(g,'loopFirst','loopEyes','loopEyes2','loopEyes3')
       }else sayHere(g,'loopCallout','loopRain')
    }else if(q.loopDeclined){
       q.loopDeclined=false
       sayHere(g,'loopCame','loopCame2','loopAgain')
    }else if(q.loopInvite){
       if(!listening())sayHere(g,'loopAgain')
    }else{
       q.loopInvite=true
       sayHere(g,...call?['loopStreet','loopCall']:['loopBusy','loopKnock'],'loopOffer')
    }
    saveWalk(true)
 }
 function contact(){
   if(!journey.comments.loopFinished)reach(b.x,b.y+sill+.084,b.z+.164,.27,begin)
 }
 function begin(){
    if(activity||journey.comments.loopFinished)return
    const q=journey.comments
    q.loopDeclined=false
    const progress=clamp(q.loopTurns||0,0,total-1)
    let question=false,tryingAgain=false
    const first=C.position.clone(),look=C.quaternion.clone()
    const from=[x,z,yaw,pitch]
    const a=work={kind:'skein',table:true,streetAt:g,hand:new T.Vector2(),from,low:crouch,
       onAim(){a.arrows=false},
       turns:progress,tilt:0,slack:0,reach:0,progress:0,beat:0,stage:'wind',pause:0,next:0,
       nudge:time+7.6,tip:progress%2?1:-1,spool:0,decision:0,
       hint(){
          if(a.stage==='decide')return 'Keep winding with E. Space puts it down.'
          if(a.stage==='knot')return 'A loose loop is caught on your thumb. Hold E to bring your hands together.'
          if(a.stage==='talk')return 'Lydia has stopped winding. You can put it down with Space.'
          return 'Lift the hand nearest the loose strand. Move the mouse or use A and D. Let the yarn come clear before you tip it back.'
       },
       onStart(){
          if(!progress){
             if(queue.includes('loopCall'))queue=queue.filter(id=>id!=='loopCall')
             if(!listening())converse('loopAnswer')
             converse('loopLean')
          }
          else if(q.loopLearned&&!q.loopAccepted){
             tryingAgain=true;choicePoint()
          }else if(progress>=6&&!q.loopAccepted)family()
          else if(q.loopAccepted&&progress>=stopBeforeLast)a.nudge=time+4.11
          else if(!listening())converse('loopLean')
       },
       onEnd(done){
          for(const f of sides)f.hand.visible=false
          work=null
          if(!done){
             const decline=!q.loopAccepted&&(a.stage==='decide'||q.loopLearned)
             if(decline)q.loopDeclined=true
             q.loopTurns=Math.min(total-1,a.turns)
             if(!q.loopLearned)q.loopTurns=Math.min(6,q.loopTurns)
             if(voiceId?.startsWith?.('loop')||queue.some(k=>String(k).startsWith('loop')))hush()
             if(decline)converse(q.loopChair?'loopLet':null,'loopAway')
             else converse('loopPause')
          }
          animate(0,-.029,-.277,1)
       },
       tick:advanceWool
    }
    function family(){
       if(question||q.loopAccepted)return
       question=true
       const sheep=!!tale('sheep').stage
       q.loopKin=sheep
       // A quick player can still be laughing about the chair. Save the
       // exchange about the dog for later if she already heard it from Eliza.
       const dog=sheep&&!q.loopEliza
       const met=q.slipWhy
       if(dog)q.loopDogPending=true
       converse('loopBoots',dog?'loopHounds':null,'loopReveal',
          ...met?['loopOh','loopWhat','loopNo']:['loopTaken'],'loopWait')
    }
    function choicePoint(){
       if(a.stage==='decide')return
       a.stage='decide'
       a.decision=time+.171
       q.loopLearned=q.loopWait=true
    }
    function liftThumb(){
       if(a.stage==='decide'&&time>=a.decision){
          q.loopAccepted=true
          a.stage='wind';a.nudge=time+6;a.next=time+.235
          converse('loopKeep','loopHow','loopNew')
          if(q.loopDogPending&&!tryingAgain)converse('loopBack','loopName')
          q.loopDogPending=false
       }
    }
    function next(){
       a.turns++
       q.loopTurns=a.turns
       a.tip*=-1
       a.progress=a.beat=0
       a.next=time+.214;a.nudge=time+5.474
       rustle(741,.209,.204)
       if(a.turns>=total){
          a.stage='done';a.finish=time
          q.loopFinished=true;q.loopDay=journey.day
          converse('loopEnd','loopPink','loopHands','loopEnd2','loopViolet','loopTide')
       }else if(a.turns===stopBeforeLast&&!q.loopAccepted){
          a.stage='talk'
       }else if(a.turns===4||a.turns===15){
          a.stage='knot';a.nudge=time+4.714
          if(a.turns===4)converse('loopOuch','loopTurn')
          else if(!listening())converse('loopTurn')
       }else if(a.turns===2&&!listening()){
          converse('loopStill','loopChair')
       }else if(a.turns>=6&&!question&&!q.loopAccepted)family()
    }
    function advanceWool(dt){
       const grab=keys.KeyE||holding
       if(question&&!q.loopAccepted){
          if(voiceId==='loopReveal'||voiceId==='loopTaken')q.loopLearned=true
          if(voiceId==='loopWait'||!listening())choicePoint()
       }
       const p=clamp((a.t-.021)/(prefs.still?.131:.619))
       a.reach=smooth(p)
       if(a.stage==='done'){
          a.reach*=1-smooth((time-a.finish-.463)*1.326)
          if(!a.reach){endActivity(true);return}
       }
       // Hands follow the mouse horizontally. On the keyboard the
       // release of a key naturally brings that wrist back to level.
       const side=Number(!!(keys.KeyD||keys.KeyL||keys.ArrowRight))-Number(!!(keys.KeyA||keys.KeyJ||keys.ArrowLeft))
       if(side)a.arrows=true
       let target=a.arrows?side:clamp(a.hand.x*2.216,-1,1)
       if(a.stage!=='wind')target=0
       a.tilt+=(target-a.tilt)*(1-Math.exp(-dt*7.353))
       const slack=a.stage==='knot'&&grab
       a.slack+=((slack?1:0)-a.slack)*clamp(dt*5.3)
       if(a.stage==='wind'&&p>.993){
           const ready=a.tilt*a.tip>.473
           const word=a.turns===0?'loopLeft':a.turns===1?'loopRight':null
           if(word&&!q[word]&&!listening()&&a.progress<.25){
              q[word]=true;converse(word);a.nudge=time+5.473
           }
           if(time>a.nudge&&!listening()&&!ready){
              if(!q.loopWrist){q.loopWrist=true;converse('loopWrist')}
              else converse(a.tip<0?'loopHigher':'loopOver')
              a.nudge=time+8.67
           }
           // Once a strand goes over a thumb it comes free. Recover a
           // failed lift in place. The turns already on the ball stay on.
           if(time>=a.next){
              a.beat=ready?Math.min(a.beat+dt,1):0
              const feed=ready||a.progress>.549?1:-.6
              const speed=1.028+.195*cos(4.13*a.turns)
              a.progress=clamp(a.progress+dt*feed*speed)
              if(a.progress>=1)next()
           }
       }else if(a.stage==='knot'){
          if(a.slack>.866){
             a.stage='wind';a.next=time+.532;a.nudge=time+5
             if(a.turns===4){
                if(queue.includes('loopTurn'))queue=queue.filter(k=>k!=='loopTurn')
                else if(!queue.length)converse('loopThere')
             }
             else if(!listening())converse('loopEasy')
          }else if(time>a.nudge&&!listening()){
             converse('loopSlack');a.nudge=time+7.89
          }
       }
       action=liftThumb
       a.useKey=liftThumb
       const workView=a.stage==='talk'||a.stage==='decide'?1:0
       a.pause+=(workView-a.pause)*clamp(dt*3.64)
       // Frame both hands in portrait. Keep Lydia in view above the
       // sill. Her hands are still actually turning the visible ball.
       const space=Math.max(1.154,.628+.53/C.aspect)
       const eye=new V(b.x,b.y+1.594,root.position.z+space)
       C.position.copy(first).lerp(eye,smooth(p))
       C.rotation.set(-.388+.194*a.pause,0,0)
       C.quaternion.slerp(look,1-smooth(p))
       if(a.stage==='knot'||a.stage==='decide'){
          const knot=a.stage==='knot'
          const here=knot?new V(.24*a.tip,1.24,.533):ball.position.clone()
          here.add(root.position).project(C)
          const key=$('contact')
          key.hidden=knot?time<a.nudge-3.81:time<a.decision+.33
          key.style.left=(50+50*here.x)+'%'
          key.style.top=(50-50*here.y)+'%'
          $('stance').textContent=''
       }
       else if(!a.turns&&q.loopLeft&&time>a.nudge-2.288)$('stance').textContent='A  /  D   ·   Tip your hands'
       else $('stance').textContent=''
    }
    startActivity(a)
 }


 function animate(dt,c,d,came){
    const q=journey.comments
    const a=work
    const reach=a?.reach||0,extra=a?.slack||0
    const lean=(a?.tilt||0)*.098
    const half=.208+.042*reach-.095*extra-.25*lean*lean
    const done=a?.turns??(q.loopTurns||0)
    const pct=a?.progress||0,loose=(a?.tip||-1)
    const advanced=done+pct
    const rotate=smooth(pct)
    const knot=a?.stage==='knot'
    const look=a?.pause||0
    const talk=activeFace===g?1:0
    const t=time*1.512+b.x
    const near=came>.016
    const open=came
    const finished=!!q.loopFinished
    swatch.visible=near&&finished&&journey.day>q.loopDay
    const ending=finished&&(!a||a.reach<.84)
    bundle.visible=near&&!ending
    ball.visible=near
    flying.visible=near&&!ending&&a?.stage!=='done'
    if(!near)return
    const idle=.014*sin(t)
    const beforeX=c*.8
    const beforeY=sill+.128+.015*sin(1.184*t)-.037*(1-open)
    const beforeZ=d+.351
    bundle.position.set(beforeX*(1-reach),beforeY+reach*(.108+idle-.08*look),
       beforeZ+reach*(.558-beforeZ))
    const scaleX=.821+.179*reach
    // Draw the slack in the yarn, keeping both palms rigid.
    turns.scale.x=scaleX
    if(bundle.visible)hank.draw(half,lean,extra+.327*(1-reach),advanced*23/total)
    for(let {hand,wrist,sign}of sides){
       hand.visible=!!a&&reach>.027
       if(!hand.visible)continue
       const rise=smooth(reach*1.32)
       const handoff=smooth((reach-.17)/.52)
       hand.position.set(scaleX*sign*(half-.026-.096*(1-handoff)),sign*lean-.254*(1-rise)+.019,.003+.31*(1-rise))
       hand.rotation.set(1.166-.253*extra+.276*lean*sign,sign*.166,sign*.172-lean*.623,'YXZ')
       const end=new V(.369*sign,-.32,.676)
       end.sub(hand.position).applyQuaternion(hand.quaternion.clone().invert())
       end.x*=sign
       end.sub(wrist.position)
       wrist.quaternion.setFromUnitVectors(up,end.clone().normalize())
       wrist.scale.y=clamp((end.length()+.037)/.48,.7,1.93)
    }
    // Her left hand winds the ball. Her right finger follows the thread
    // and snubs it for a moment before the turn comes free.
    const w=advanced*9.249
    const live=clamp(reach*1.736)
    const radius=.027+.046*Math.cbrt(advanced/total)
    ball.scale.setScalar(radius)
    ball.rotation.set(-w,-.25*w+idle,w*.47)
    const side=loose*(1-2*rotate)
    const lift=Math.min(1,live+.998*Number(finished))
    const drop=finished?.074:0
    const turn=pct*PI
    const y=sill+.092+open*.129
    const px=-.199+.036*Math.sin(w*.527)
    const leftX=-.232+lift*(px+.232)
    left.set(leftX,y+.016*sin(w)*live+idle-.11*look-drop,d+.392+.015*live)
    right.set(.23+live*(.084*side-.093),y+idle+.067*live-.076*look+.062*sin(turn),d+.415+.012*sin(w+.4))
    if(ending){
       left.y+=.053*talk*sin(t*2.67)
       right.set(.271-.042*sin(t),sill+.092+.075*talk*smooth(sin(t*.42)),d+.449)
    }else{
       left.y=left.y*lift+beforeY*(1-lift)
       right.y=right.y*lift+beforeY*(1-lift)
    }
    const p1=left.clone().add(new V(.056,.022,.059))
    const p2=right.clone().add(new V(-.046,-.008,.056))
    if(open>.24){
       const power=smooth((open-.24)*1.67)
       g.gear.grip(1,new V(left.x-c,left.y-.024,left.z-d),power,.761,-.094,.527)
       g.gear.grip(0,new V(right.x-c,right.y-.024,right.z-d),power,.674,-.327,.684)
    }
    ball.position.copy(p1)
    if(!flying.visible)return
    const from=bundle.position
    const loc=-.017+lift*.061
    const mid=half*side+loose*(1-Math.sin(turn))*.027
    const snag=knot?.039*(1-extra):0
    const x=from.x+mid*scaleX
    const h=from.y+side*lean+.006+.064*sin(turn)
    const z=from.z-.049+loc-.042*cos(turn)
    const e=loose*.037*(1-sin(turn))
    const swing=pct>.421&&pct<.787?.014:0
    wind([
       [from.x,from.y-.031,from.z-.047],
       [from.x+mid*.68,from.y-.014+lean*side*.605,from.z-.047],
       [x,h,z],[x+e,h+.039+snag,z-.014],
       [x+.032*side-swing,h+.05+snag+.017*extra,z-.087-.06*extra],
       [(x+p2.x)*.5,(h+p2.y)*.5-.032*extra+.014,(z+p2.z)*.5],
       p2.toArray(),[p2.x-.053,p2.y+.01,p2.z-.044],
       [p1.x+.017,p1.y+radius*.731,p1.z+.003]
    ])
 }
 return {greet,contact,begin,animate,busy:()=>!!work,get work(){return work}}
}

