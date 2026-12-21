// Measurements are taken after each simulated frame, including changes to
// the work surface or camera made by the activity. Separate town coordinates
// from the local frame of a craft. A scene change is not an acceleration.
{
 const a=new V(),b=new V(),c=new V(),d=new V(),p=new V(),q=new V(),v=new V()
 const source=new V(),camera=new V(),dir=new V(),at=new V(),size=new V()
 const turn=new T.Quaternion(),view=new T.Matrix4(),localTurn=new T.Quaternion(),eyeTurn=new T.Quaternion()
 let samples=0,current,town,kind,local
 const people=new Set(),fists=new Set(),checks={}
 let finite=true
 // For isolating discontinuities on a replay. Filter by actor, room
 // and body part. Output is in model space unless specified otherwise.
 let inspect,events=[]
 const v3=u=>u.toArray().map(n=>Math.round(n*1000))
 window.filterPoses=k=>{inspect=new RegExp(k)}
 function visible(node){
    while(node&&node.visible){
       if(node===current)return true
       node=node.parent
    }
    return false
 }
 function bucket(key){
    let row=checks[key]
    if(!row)row=checks[key]={frames:0}
    row.frames++
    return row
 }
 function peak(r,field,m,threshold=Infinity){
    if(!Number.isFinite(m)){finite=false;r.invalid=field;return}
    if(m>threshold){
       const k='bad'+field
       r[k]=(r[k]||0)+1
    }
    if(r[field]!=null&&m<r[field]+.001)return
    r[field]=Math.round(m*1e3)*.001
    r[field+'At']=[+time.toFixed(2),activity?.step,voiceId,town]
 }
 const bodyBasis=new T.Quaternion().setFromAxisAngle(up,-HALF)
 // Compare distance travelled to the direction of the hips and the
 // point on the sole that is bearing weight. Inspect turns separately
 // from a straight path and ignore cuts, flights and the first half step.
 function footsteps(f,match,dt){
    const {group,feet,name,opts}=f
    if(!feet||!feet.links||!standingLegs.has(name))return
    const record=f.trackFeet??={pos:new V(),dir:new V(),feet:Array.from({length:6},()=>new V()),last:0}
    at.setFromMatrixPosition(group.matrixWorld)
    dir.set(0,0,1).transformDirection(group.matrixWorld)
    const speed=match?hypot(at.x-record.pos.x,at.z-record.pos.z)/dt:0
    const forward=match&&speed>.02?((at.x-record.pos.x)*dir.x+(at.z-record.pos.z)*dir.z)/(dt*speed):0
    const run=match&&speed>.371&&speed<5.7
    const gait=Math.min(1,feet.walk.x),old=record.last
    const straight=forward>.972&&record.dir.dot(dir)>.998
    const legs=standingLegs.get(name)
    let field,soleY=1,slide=0
    if(run){
       field=bucket('shoe/'+f.rigKey)
       field.m=(field.m||0)+speed*dt
       peak(field,'skew',Math.acos(clamp(forward,-1,1))*180/PI,46)
       peak(field,'idle',1-gait,.67)
       if(forward<.75&&abs(feet.lane.x)+abs(feet.lane.z)<.016)field.sideways=(field.sideways||0)+dt*speed
       if(gait<.5)field.glide=(field.glide||0)+dt*speed
    }
    if(gait>.01||old>.01){
       for(let i=0;i<2;i++){
          const foot=feet.links[3*i+2],leg=legs[i]
          for(let n=0;n<3;n++){
             const u=leg.ankle.x+(n===0?-leg.heel:n===2?leg.toe:0)
             const y1=gait*(foot.y*u+foot.w+feet.lane.getComponent(i*2+1))
             const x1=u+(u*(foot.x-1)+foot.z)*gait
             const z1=leg.ankle.z+(feet.width.getComponent(i)+feet.lane.getComponent(2*i)+feet.walk.z*.057)*gait
             b.set(-z1,y1,x1).multiplyScalar(opts.h||1.72).applyMatrix4(group.matrixWorld)
             const was=record.feet[3*i+n]
             if(y1<soleY-.00001){
                soleY=y1
                slide=hypot(b.x-was.x,b.z-was.z)/dt
             }
             was.copy(b)
          }
       }
       if(run&&straight&&gait>.91&&old>.91&&soleY<.005){
          field.straight=(field.straight||0)+dt*speed
          peak(field,'slip',slide,1.1)
          if(slide>.48)field.slipping=(field.slipping||0)+dt*speed
          field.drift=(field.drift||0)+slide*dt
       }
    }
    record.pos.copy(at);record.dir.copy(dir);record.last=gait
 }
 function figure(f,i){
    const {group,skull,opts}=f
    if(!visible(group)||opts.shadowOnly)return
    group.updateWorldMatrix(true,false)
    p.set(0,1.15,0).applyMatrix4(group.matrixWorld)
    if(C.position.distanceToSquared(p)>18*18)return
    if(!people.has(i)){
       people.add(i)
       f.alias=townsfolk.find(t=>t.group===group)?.key||opts.sleeve?.key||'-'
       f.rigKey=i+' '+f.name+' '+f.alias
       f.before=0
       f.oldTurn=new T.Quaternion()
       f.anchor=new V()
    }
    if(window.skinFigure&&samples%5===0)window.skinFigure(f,town)
    const dt=time-f.before
    const match=samples-1===f.counter&&dt>.001&&dt<.22
    f.before=time;f.counter=samples
    group.getWorldQuaternion(turn)
    turn.multiply(bodyBasis).multiply(new T.Quaternion().setFromRotationMatrix(skull.rigid.value))
    footsteps(f,match,dt)
    const head=bucket('face/'+f.rigKey)
    if(match){
       peak(head,'speed',f.oldTurn.angleTo(turn)/dt,6)
       peak(head,'snap',f.oldTurn.angleTo(turn)*180/PI,14)
       peak(head,'travel',f.anchor.distanceTo(p)/dt,5.2)
       peak(head,'rise',abs(f.anchor.y-p.y)/dt,1.63)
       peak(head,'slide',hypot(f.anchor.x-p.x,f.anchor.z-p.z)/dt,5.2)
    }
    if(match&&inspect?.test('face/'+f.rigKey)&&(f.oldTurn.angleTo(turn)>5.9*dt||f.anchor.distanceTo(p)>dt*4)){
       events.push({t:+time.toFixed(3),k:f.rigKey,voiceId,room,kind,s:activity?.step,
          turn:+(f.oldTurn.angleTo(turn)*180/PI).toFixed(3),from:v3(f.anchor),to:v3(p),body:v3(group.rotation).slice(0,3),
          yaw:[+normTurn(group.rotation.y-f.prevChest).toFixed(5),+(f.gesture.value.x-f.prevNeck).toFixed(5)],dt:+dt.toFixed(5),
          eye:v3(C.position),ndc:v3(v.copy(p).project(C))})
    }
    f.prevChest=group.rotation.y;f.prevNeck=f.gesture.value.x
    f.oldTurn.copy(turn);f.anchor.copy(p)
    if(!opts.sleeve&&!opts.gear)return
    for(let j=0;j<2;j++){
       const arm=opts.gear?opts.gear.hands[j]:j?opts.sleeve.other:opts.sleeve
       if(!arm?.original)continue
       const power=opts.gear?opts.gear.power.value.getComponent(j):1
       if(power<.03)continue
       const [s,e,w,h]=arm.original, [m,n,o]=arm.matrices.value
       if(m.elements[13]===0&&m.elements[0]===1)continue
       const key='arm/'+f.rigKey+'/'+j+'/'+(local?kind:opts.gear&&f.alias!=='-'?'road':kind)
       const r=bucket(key)
       if(inspect?.test(key))events.push({t:+time.toFixed(3),k:key,voiceId,kind,s:activity?.step,power:+power.toFixed(3),
           pos:v3(p),rot:+group.rotation.y.toFixed(3),goal:v3(arm.goal),dest:v3(arm.dest),
           contact:v3(arm.contact),shoulder:v3(arm.shoulder),elbow:v3(arm.elbow),wrist:v3(arm.toHand)})
       a.copy(s).applyMatrix4(m)
       b.copy(e).applyMatrix4(m)
       c.copy(w).applyMatrix4(n)
       d.copy(h).applyMatrix4(o)
       const scale=(opts.h||1.72)*power
       // Rebuild the forearm endpoint in world space. Independently
       // sample the wrist of the separate hand attached to the tool.
       const end=opts.gear?.checkEnds?.[j]||arm.checkEnd
       if(end&&end.hand.visible&&visible(end.hand)&&power>.92){
          const t=opts.gear?.fold?.value||0
          source.copy(c)
          if(t){
             source.y-=.465
             source.applyAxisAngle(frontG,-1.255*t)
             source.x+=.202*sin(.696*t)-.224*sin(1.247*t)
             source.y+=.039+.202*cos(.696*t)+.224*cos(1.247*t)
          }
          group.localToWorld(source.set(-source.z,source.y,source.x).multiplyScalar(opts.h))
          end.hand.localToWorld(v.copy(end.point))
          const seam=1000*source.distanceTo(v)
          peak(r,'seam',seam,9)
       }
       peak(r,'miss',arm.dest.distanceTo(arm.goal)*scale*1000,35)
       if(power>.751&&arm.contact){
          const m=arm.dest.distanceTo(arm.contact)*scale*1000
          if(m>(r.raw||0))r.site=[arm.contact,arm.dest,arm.shoulder,arm.pole].map(v=>v.toArray().map(x=>Math.round(1000*x)))
          peak(r,'raw',m,43)
       }
       peak(r,'upper',1+(a.distanceTo(b)/arm.upper-1)*power,1.06)
       peak(r,'lower',1+(b.distanceTo(c)/arm.lower-1)*power,1.06)
       peak(r,'join',1000*scale*Math.max(v.copy(e).applyMatrix4(n).distanceTo(b),v.copy(w).applyMatrix4(o).distanceTo(c)),2)
       peak(r,'flex',v.subVectors(c,b).angleTo(q.subVectors(b,a))*180/PI*power,149)
       if(h.distanceToSquared(w)>.000001)peak(r,'wrist',v.angleTo(q.subVectors(d,c))*180/PI*power,61)
       if(!arm.savedTip){
          arm.savedTip=new V()
          arm.savedElbow=new V()
       }
       if(samples-1===arm.sample&&match){
          peak(r,'speed',scale*d.distanceTo(arm.savedTip)/dt,4)
          peak(r,'jerk',scale*b.distanceTo(arm.savedElbow)/dt,3.2)
       }
       arm.sample=samples
       arm.savedTip.copy(d);arm.savedElbow.copy(b)
    }
 }
 // Hard cuts in a hand movement can happen without any stretched
 // triangles. Look for a palm entering or leaving the middle of the
 // picture in a single frame while the camera stays on the work.
 const lastEye=new V(),lastRotation=new T.Quaternion()
 let eyeAt=-1,eyeTime=-1,eyeKind,stable=false,previousHands=[],presentHands=[]
 const inView=new V()
 function cameraSample(){
    const dt=time-eyeTime
    const step=C.position.distanceTo(lastEye),turn=C.quaternion.angleTo(lastRotation)
    const match=eyeAt===samples-1&&eyeKind===kind&&dt>0&&dt<.219
    stable=match&&step<.087&&turn<.217
    if(inspect&&match&&(step>Math.max(.068,4.1*dt)||turn>Math.max(.159,6.482*dt))&&inspect.test('lens/'+kind)){
       events.push({t:+time.toFixed(3),k:'lens',town,kind,step:+step.toFixed(3),deg:+(turn*180/PI).toFixed(1),
          motion:shutterYard?.half?.doing||activity?.step,voiceId,yaw:+yaw.toFixed(3),pitch:+pitch.toFixed(3),eye:v3(C.position)})
    }
    lastEye.copy(C.position);lastRotation.copy(C.quaternion)
    eyeAt=samples;eyeKind=kind;eyeTime=time
    const swap=previousHands
    previousHands=presentHands;presentHands=swap
    presentHands.length=0
 }
 function handEdge(h,on){
    if(!stable||Math.max(Math.abs(h.u),Math.abs(h.v))>1.21)return
    events.push({...h,t:+time.toFixed(3),on,voiceId})
 }
 function player(f,i){
    const {hand,cuff,model}=f
    if(!visible(cuff))return
    // A wrist can already be under or behind the lens while the long
    // edge of a raised sleeve is still visible. Include those samples.
    if(!cuff.userData.atElbow&&!cuff.userData.inWall){
       const h=bucket('sleeve/'+i+' '+model+'/'+kind)
       if(f.inFrame)peak(h,'rim',-f.end.z,0)
       peak(h,'extra',f.drape,.09)
       const ds=time-f.hemTime,part=f.fold.value
       const prev=f.hemPrev??=new T.Quaternion()
       const end=f.hemAt??=new V()
       localTurn.set(part.x,part.y,part.z,part.w)
       if(stable&&f.hemSample===samples-1&&ds>.001&&ds<.17){
          peak(h,'turn',prev.angleTo(localTurn)*180/PI,30)
          peak(h,'edge',f.hemAt.distanceTo(f.end)/ds,4)
       }
       f.hemSample=samples;f.hemTime=time
       prev.copy(localTurn);end.copy(f.end)
    }
    hand.updateWorldMatrix(true,false)
    hand.matrixWorld.decompose(at,turn,size)
    turn.multiply(f.mount.quaternion)
    localTurn.multiplyQuaternions(eyeTurn,turn)
    camera.copy(at).applyMatrix4(view)
    const dep=-camera.z
    const visibleDepth=Math.max(0,dep)
    if(dep<-.13||dep>6||Math.abs(camera.x)>.16+visibleDepth/C.projectionMatrix.elements[0]||
       Math.abs(camera.y)>.16+visibleDepth/C.projectionMatrix.elements[5])return
    if(!fists.has(i)){
      fists.add(i)
      f.start=0
      f.prior=new V();f.lastTurn=new T.Quaternion()
      f.yoke=new V();f.initial=new T.Quaternion()
    }
    const r=bucket('hand/'+i+' '+model+'/'+kind)
    if(window.skinArm&&samples%3===0)window.skinArm(f,i,town)
    const dt=time-f.start
    const match=f.sample===samples-1&&dt>.001&&dt<.22
    f.sample=samples;f.start=time
    if(inspect?.test('edge/'+i+' '+model+'/'+kind)&&dep>0){
       inView.copy(at).project(C)
       const item={k:'edge',id:i,model,kind,town,u:+inView.x.toFixed(3),v:+inView.y.toFixed(3),z:+dep.toFixed(3),step:activity?.step}
       if(!match)handEdge(item,true)
       presentHands.push(item)
    }
    const m=Math.max(.001,Math.min(abs(size.x),abs(size.y),abs(size.z)))
    const M=Math.max(abs(size.x),abs(size.y),abs(size.z))
    peak(r,'distort',M/m,1.03)
    peak(r,'huge',M,1.25)
    peak(r,'tiny',1/m,1.375)
    peak(r,'near',1/Math.max(.001,at.distanceTo(C.position)),5)
    peak(r,'behind',-dep,-.11)
    peak(r,'length',f.seal/m,.68)
    if(f.drape>(r.drape||0))r.positions=[camera,f.end,dir.copy(f.fore).transformDirection(hand.matrixWorld).transformDirection(view)].map(v=>v.toArray().map(n=>Math.round(n*100)))
    peak(r,'drape',f.drape,.197)
    peak(r,'turn',f.viewAngle*180/PI,83)
    peak(r,'span',f.span,1.122)
    peak(r,'far',at.distanceTo(C.position)/m,1.32)
    // An eye position is only an estimate of the shoulder, especially
    // when the camera has pulled out to show all of a work surface.
    // Use the furthest sample to pick frames for inspection. Separate
    // other people's hands and special frames with physical elbow pins.
    r.across=!!f.across
    r.fixed=!!(cuff.userData.atElbow||cuff.userData.inWall)
    if(!r.across&&!r.fixed){
       const aim=C.matrixWorld.elements
       const side=size.x<0?-1:1
       const width=hypot(aim[0],aim[2])
       if(width>.001){
          const x0=aim[0]/width,z0=aim[2]/width
          const centre=v.set(.192*side*x0-.064*z0,-.216,.192*side*z0+.064*x0)
          const distance=q.copy(f.wrist).sub(C.position).divideScalar(m).distanceTo(centre)
          peak(r,'reach',distance,.71)
          // A fingertip near the edge of a wide tabletop often belongs
          // outside the crop. Preserve the worst *visible* pose as well,
          // and allow an opt-in, single-pass set of photographs.
          if(dep>.17){
             const px=Math.abs(camera.x)*C.projectionMatrix.elements[0]/dep
             const py=Math.abs(camera.y)*C.projectionMatrix.elements[5]/dep
             const weight=1-smooth((Math.max(px,py)-.786)/.261)
             const span=weight*distance
             peak(r,'shown',span,.749)
             peak(r,'cloth',weight*f.drape,.092)
             if(survey&&weight>.67){
                const rank=weight*(.6*distance+1.38*f.drape)
                if((span>=survey||f.drape>.096)&&rank>(r.photo||0)*1.116){
                  r.photo=rank;r.photoAt=+time.toFixed(3)
                  r.viewDistance=+distance.toFixed(4);r.viewCloth=+f.drape.toFixed(4)
                  targets.push(i+'-'+model+'-'+kind)
                }
             }
          }
       }
    }
    if(f.inFrame&&!cuff.userData.atElbow&&!cuff.userData.inWall)peak(r,'rim',-f.end.z,0)
    // The scanned forearm stops at the shirt. Compare its direction
    // to that of the shirt starting at the pivot of the wrist.
    source.set(.34,-.137,.941).normalize()
    dir.set(0,1,0).applyQuaternion(cuff.quaternion)
    peak(r,'wrist',f.angle*180/PI,64)
    if(match){
       // A deliberate mouse turn moves the whole view, including a
       // bucket or a pole slung under the arm. Keep the lesser change
       // of the world and eye frames to isolate the animation itself.
       const travel=Math.min(f.prior.distanceTo(at),f.yoke.distanceTo(camera))
       const angle=Math.min(turn.angleTo(f.lastTurn),localTurn.angleTo(f.initial))
       if(inspect?.test('hand/'+i+' '+model+'/'+kind))events.push({t:+time.toFixed(3),k:i+' '+model,voiceId,room,kind,s:activity?.step,
         at:v3(at),camera:v3(camera),ndc:v3(v.copy(at).project(C)),eye:v3(C.position),wrist:v3(f.wrist),drape:+f.drape.toFixed(3),
         ray:v3(dir.set(0,0,-1).applyQuaternion(C.quaternion)),scale:+m.toFixed(3),speed:+(travel/dt).toFixed(3),turn:+(angle*180/PI).toFixed(2)})
       peak(r,'speed',travel/dt,4)
       peak(r,'spin',angle/dt,12)
       peak(r,'jump',travel,.14)
       peak(r,'snap',angle*180/PI,34)
    }
    f.prior.copy(at);f.lastTurn.copy(turn)
    f.yoke.copy(camera);f.initial.copy(localTurn)
 }
 let next=0,photos=[],canvas,survey=0,targets=[]
 window.poseCut=()=>{samples++}
 window.poseStills={}
 window.poseMarks=picks=>{
    next=0
    survey=picks.survey||0
    photos=Object.entries(picks).filter(([k])=>k!=='survey').sort((a,b)=>a[1]-b[1])
    canvas=document.createElement('canvas')
    canvas.width=1092;canvas.height=Math.round(canvas.width/C.aspect)
 }
 window.capturePoses=section=>{
    samples++
    if(transition||caught||finished)return
    local=room||activity?.kind||''
    town=section
    kind=activity?.kind||room||(phase?'crossing':'outside')
    current=room?indoor.scene:S
    dressFingers(current)
    C.updateWorldMatrix(true,false)
    view.copy(C.matrixWorldInverse)
    eyeTurn.setFromRotationMatrix(view)
    cameraSample()
    for(let i=0;i<testFigures.length;i++)figure(testFigures[i],i)
    for(let i=0;i<testHands.length;i++)player(testHands[i],i)
    for(const h of previousHands)if(testHands[h.id].sample!==samples)handEdge(h,false)
    while(next<photos.length&&time+.014>=photos[next][1])targets.push(photos[next++][0])
    if(targets.length){
       render()
       const ctx=canvas.getContext('2d')
       ctx.drawImage(R.domElement,0,0,canvas.width,canvas.height)
       const shot=canvas.toDataURL('image/jpeg',.939)
       for(const name of targets)window.poseStills[name]=shot
       targets.length=0
    }
 }
 window.closePoseStudy=()=>({finite,samples,checks,events,gpu:window.gpuPoseReadings?.(),people:[...people],fists:[...fists]})
}

// Transform three fixed points of each crown back through the actual
// skull matrix sent to the visible and depth shaders. Exercise starts,
// stops, nods, different phases, and picking up a load from the ground.
window.checkHats=()=>{
 const before=time,counts={},bottom=[],perActor={}
 let max=0,steps=0,people=0
 for(let [i,f]of testFigures.entries()){
    const {hat,gear}=f.opts
    if(!hat)continue
    let body
    f.body.traverse(o=>{if(o.isMesh)body=o})
    const s={vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'',uniforms:{}}
    body.material.onBeforeCompile(s)
    if(!s.vertexShader.includes('skullF*vec4(restF')||!s.uniforms.skullF)throw Error('Missing skull frame on '+f.name)
    const height=f.opts.h
    const initial=new T.Matrix4(),at=new T.Matrix4(),unfold=new T.Matrix4()
    const basis=new T.Matrix4().makeRotationY(HALF)
    const p=new V(),t=new V()
    const start=gear?.fold?.value
    const points=[new V(),new V(.106,.011,.042),new V(-.092,.02,.107)]
    let drift=0
    for(let j=0;j<121;j++){
       time+=1/46
       const beat=j*PI/16
       const use=gear?.fold&&j>=86
       if(gear?.fold)gear.fold.value=use?sin((j-86)*PI/34):0
       f.step(beat,j<1||j>78?0:1,.563*sin(beat*.461),j>58,.581+.375*cos(beat*.358),null,voiceShape,.589*sin(.291*beat))
       hat.updateMatrix()
       at.copy(hat.matrix).premultiply(basis).premultiply(new T.Matrix4().makeScale(1/height,1/height,1/height))
       if(use){
         const k=gear.fold.value
         const dy=.039+.202*cos(.696*k)+.224*cos(1.247*k),dx=.202*sin(.696*k)-.224*sin(1.247*k)
         unfold.makeTranslation(0,.465,0)
         unfold.multiply(new T.Matrix4().makeRotationZ(1.255*k))
         unfold.multiply(new T.Matrix4().makeTranslation(-dx,-dy,0))
         at.premultiply(unfold)
       }
       at.premultiply(s.uniforms.skullF.value.clone().invert())
       if(!j){
         initial.copy(at)
         let hi=-999
         const mesh=body.geometry.attributes.position
         const local=at.clone().invert()
         for(let k=0;k<mesh.count;k++)if(mesh.getY(k)>.881){
           p.fromBufferAttribute(mesh,k).applyMatrix4(local)
           if(hypot(p.x,p.z)<.069)hi=Math.max(hi,p.y)
         }
         bottom.push([i,f.name,hat.userData.block?'hat':'cockade',Math.round(hi*1000)])
       }else for(const v of points){
          drift=Math.max(drift,1000*height*p.copy(v).applyMatrix4(at).distanceTo(t.copy(v).applyMatrix4(initial)))
       }
       steps++
    }
    if(gear?.fold)gear.fold.value=start
    perActor[i]=drift
    max=Math.max(max,drift)
    people++;counts[f.name]=(counts[f.name]||0)+1
 }
 time=before
 return {max,counts,bottom,perActor,steps,people}
}

// Run a scripted encounter from the regular test suite. Keep this hook
// out of production and out of free-walking tests that sample themselves.
window.traceEncounter=ids=>{
 const once=update
 let scene
 update=dt=>{
   once(dt)
   if(dt>=.009)window.capturePoses(scene)
 }
 try{
   for(scene of ids)window.simulate(scene)
   return window.closePoseStudy()
 }finally{update=once}
}

