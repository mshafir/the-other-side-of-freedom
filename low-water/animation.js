// The exports share metre-normalized body space, +X forward, +Y up.
// Drive the head independently from the chest and vary the gait by clothing.
// Give the rigid part of the skull a single frame in scan coordinates.
// Both the vertex shader and the actual felt/straw geometry use this frame.
// Torso roll, shift of weight, breath, head turn and the dip between strides
// used to be approximated a second time on each hat, with opposite signs.
// A gesture can resume after one skipped update (opening a shop,
// putting a tool away), as well as after a longer absence. Give a neck
// or a shoulder at most one frame to turn. Individual fittings can
// also be advanced outside the ordinary world clock.
let poseAt=-1,poseInterval=0
function actorFrame(dt){poseAt=time;poseInterval=dt}
const axisHat=new V(1,0,0)
function collarPose(opts,feet){
 const pivot=opts.resting?.62:.802, height=opts.h||1.72
 const turn=new T.Euler(0,0,0,'YZX'),p=new V()
 const rigid={value:new T.Matrix4()},head=rigid.value
 const hat=opts.hat
 const block=hat?.userData.block||{h:.944,front:.02,side:.013,pitch:.077,roll:-.019}
 function update(stride,gesture,stance){
   const walk=feet?.walk, power=walk?Math.min(1,walk.x):0
   const x=power*.009+stride.w*(pivot-.36)+.01*gesture.w
   const y=.002*stride.z+(walk?power*walk.y:.011*abs(stride.x))
   const z=stance.w+(walk?power*walk.z:.008*stride.y)
   const yaw=gesture.x, nod=gesture.y+Math.atan(stride.w)
   head.makeRotationFromEuler(turn.set(0,yaw,-nod))
   p.set(0,-pivot,0).applyMatrix4(head)
   head.setPosition(p.x+x,p.y+pivot+y,p.z+z)
   if(!hat)return
   const {h,front,side,pitch,roll}=block
   p.set(front,h,side).applyMatrix4(head)
   hat.rotation.set(pitch+nod,yaw,roll,'YXZ')
   const stoop=opts.gear?.fold?.value
   if(stoop>.001){
      // The same three hinges as the body below the collar. They act
      // on the whole figure after the local motion of head and arms.
      const k=1.255*stoop,high=p.y-.465,u=p.x
      const ankle=.696*stoop,knee=1.247*stoop
      p.x=.202*sin(ankle)-.224*sin(knee)+u*cos(k)+high*sin(k)
      p.y=.039+.202*cos(ankle)+.224*cos(knee)-u*sin(k)+high*cos(k)
      hat.rotateOnWorldAxis(axisHat,k)
   }
   hat.position.set(-p.z,p.y,p.x).multiplyScalar(height)
 }
 return {rigid,update}
}
// Let a free arm trail the turn of the ribcage. A walking hand used
// to travel by almost a handspan without the elbow changing angle.
// Swing the shoulder and then fold the elbow by a little more as the
// wrist comes forward. A load, when present, overrides its own arm.
const freeShoulders=`
    if(sleeve>.0001){
       float reachArm=1.-smoothstep(.544,.658,position.y);
       float drive=-side*(stepF*.987-carry*.163);
       float travelArm=stanceF.z*min(1.,swayF.x);
       float a=(.302*drive-.068)*travelArm+.236*lift;
       float b=(.095+.141*drive)*travelArm+.872*lift;
       // The swing at the elbow follows the upper arm. Both rigid
       // arcs are measured on the unposed shirt, before mixing at
       // the seams of the shoulder and around the crook of the arm.
       vec2 shoulder=vec2(-.011,.764);
       vec2 elbow=vec2(-.008,.602);
       vec2 raised=position.xy-elbow;
       raised+=reachArm*(mat2(cos(b),sin(b),-sin(b),cos(b))*raised-raised);
       vec2 upperArm=raised+elbow-shoulder;
       upperArm=mat2(cos(a),sin(a),-sin(a),cos(a))*upperArm;
       transformed.xy+=sleeve*(upperArm+shoulder-position.xy);
       transformed.z+=sleeve*side*(.008*travelArm*drive*drive-.029*reachArm*lift);
       #if defined(STANDARD) && !defined(FLAT_SHADED)
          float rollArm=sleeve*(a+b*reachArm);
          vec3 cuffNormal=transpose(mat3(modelViewMatrix))*vNormal;
          cuffNormal.xy=mat2(cos(rollArm),sin(rollArm),-sin(rollArm),cos(rollArm))*cuffNormal.xy;
          vNormal=normalize(normalMatrix*cuffNormal);
       #endif
    }
`
const testFigures=SIMULATION?[]:null

function animateFigure(group,name,opts={}){
 const animal=['mare','sheep','dog'].includes(name)
 const apron=['agnes','mercy','chandler','judith','inn','market','laundry','baker','seam','shepherd','welcome','dyer','kitty','maggie'].includes(name)
 const canine=name==='dog'?{value:new T.Vector4(0,0,0,0)}:null
 const canineLids=canine?{value:new T.Vector2()}:null
 const dipNose=canine?{value:0}:null
 const phase0=rand()*6.28
 const stride={value:new T.Vector4(0,0,0,0)},gesture={value:new T.Vector4(0,0,0,0)}
 const pose={value:new T.Vector4(0,0,0,0)},look={value:new T.Vector2()}
 // Vector4 defaults to w=1. A first frame before this person's first
 // simulation tick must not offset the chest by a whole body height.
 const passing={value:new T.Vector4(0,0,0,0)}
 const useFeet=!['guest','captive','registrar','agnes'].includes(name)&&!animal&&!opts.rower&&!opts.resting&&!opts.seat&&(!opts.sleeve||name==='watch'||name==='officer'||name==='sailor')&&!!faceMeasures[name]
 const feet=useFeet?fitStep(name,opts.h||1.72,apron,opts.cadence||5.063):null
 const turning=feet&&!opts.pivot&&!opts.shadowOnly&&!opts.seat?standingTurn(group,feet,opts):null
 if(turning)opts.pivot=turning
 const held=opts.marchCoat==='buff-coat'||opts.marchCoat==='gaol-coat'||!!opts.gear||!!opts.sleeve
 const freeArm=armsInUse[name]||0
 const cutArms=freeArm||opts.gear?.wash
 const strideArms=feet&&freeArm&&!opts.boost&&!opts.gear?.wash
 const leftHand=sin(phase0*1.81)>0
 let address=0,last=-Infinity,heading=group.rotation.y
 const suit={value:new T.Color(opts.attire?0xffffff:opts.tint||0xffffff)}
 if(opts.attire&&!opts.hat)opts.hat=fitHat(group,name,opts)
 const crew=opts.rower?crewBones(name,opts.oar):null
 const skull=!animal&&!opts.rower?collarPose(opts,feet):null
 let body=cast(group,name,0,0,opts.rower?0:-HALF,opts.h||1.72)
 function tailor(){
  body.traverse(o=>{
   if(!o.isMesh)return
   o.castShadow=!!opts.room
   if(opts.resting){o.geometry=restingDress(o.geometry);o.userData.fitted=true}
   if(opts.sleeve?.trim){o.geometry=opts.sleeve.trim(o.geometry);o.userData.fitted=true}
   if(opts.gear?.wash){
     if(opts.attire)clothWeights(o.geometry,name)
     o.geometry=cutForWash(o.geometry);o.userData.fitted=true
   }
   if(opts.attire)clothWeights(o.geometry,name)
   if(opts.seat)seatForm(o.geometry,name,opts.stoopDress)
   if(feet&&!apron)shoePieces(o.geometry)
   o.material=o.material.clone()
   if(opts.resting||opts.sleeve?.trim||opts.gear?.wash)o.material.side=T.DoubleSide
   if(crew){o.material.roughness=.912;o.material.metalness=0;o.material.side=T.DoubleSide}
   if(opts.reflecting)o.material.color.multiplyScalar(1.48)
   const shape=opts.marchCoat|| (opts.boost?'rear-seat':opts.gear?'carrying'+(apron?'-skirt':'')+(opts.seat?'-seated':''):opts.resting?'agnes':opts.sleeve?.key||(opts.seat?'seated-traveller':opts.rower?'seated-'+name:opts.bridle?'bridled':canine?'hound':animal?'hoof':apron?'apron':'walk'))
   o.material.customProgramCacheKey=()=>shape+(feet?'-gait-'+(longCoats.has(name)?'coat':apron?'dress':'leg')+(held?'-held':''):'')+(opts.gear?.fold?'-stoop':'')+(opts.gear?.wash?'-bending-washer':freeArm?'-arms':'')+(faceMeasures[name]?'-face':'')+(opts.attire?'-dyed':'')+(opts.gear?.ends?'-separate-hand':'')+(opts.gear?.indicate?'-open-hand':'')+(opts.pivot?.ball?'-dance':opts.pivot?'-turn':'')+(opts.stoopDress?'-parlour':'')+(strideArms?'-jointed':'')
   o.material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{strideF:stride,gestureF:gesture,clothTint:suit,stanceF:passing})
    if(skull)s.uniforms.skullF=skull.rigid
    if(opts.boost)s.uniforms.boostF=opts.boost
    if(opts.bridle)s.uniforms.reinF=opts.bridle
    if(canine){s.uniforms.dogF=canine;s.uniforms.dipNose=dipNose}
    s.vertexShader=(opts.seat?'attribute vec3 lapF,lapN;':'')+(skull?'uniform mat4 skullF;':'')+(opts.boost?'uniform vec3 boostF;':'')+(canine?'uniform vec4 dogF;uniform float dipNose;':'')+(cutArms?'attribute float cuffWeight;':'')+(opts.bridle?'uniform vec2 reinF;':'')+'varying float linen;uniform vec4 strideF,gestureF,stanceF;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float stepF=strideF.x, carry=strideF.y, breath=strideF.z, lean=strideF.w;
     float side=smoothstep(-.022,.022,position.z)*2.-1.;
     float head=smoothstep(.766,.867,position.y${opts.resting?'+.182':''});
     linen=smoothstep(.23,.36,position.y)*(1.-smoothstep(.685,.84,position.y));
     ${opts.rower?rowingMotion:animal?`
      float foot=1.-smoothstep(.0,.368,position.y);
      float gait=stepF*side*(1.-2.*step(.0,position.x));
      transformed.x+=gait*foot*.088;
      transformed.y+=abs(gait)*foot*.022+breath*position.y*.005;
      ${opts.bridle?`
       float neckMask=smoothstep(.078,.251,position.x)*smoothstep(.279,.517,position.y);
       vec2 anchor=vec2(.1334,.489);
       vec3 neck=position-vec3(anchor,.0);
       float b=reinF.x*neckMask,h=reinF.y*neckMask;
       neck.xz=mat2(cos(h),-sin(h),sin(h),cos(h))*neck.xz;
       neck.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*neck.xy;
       transformed+=neck+vec3(anchor,.0)-position;
       transformed.y-=breath*position.y*.005*neckMask;
       transformed.y+=max(0.,carry*side*(1.-2.*step(.0,position.x)))*foot*.054;
      `:canine?`
       // The cur trots on diagonal pairs. Keep each pad on the earth on
       // the return stroke and fold the wrist as the paw swings forward.
       float paw=foot*smoothstep(-.381,-.311,position.x);
       float liftPaw=max(0.,carry*side*(1.-2.*step(0.,position.x)));
       float pad=1.-smoothstep(.004,.112,position.y);
       float elbow=smoothstep(.038,.144,position.y)*(1.-smoothstep(.14,.281,position.y));
       transformed.x+=gait*(paw*.127-foot*.088);
       transformed.x-=elbow*liftPaw*(position.x<0.?.046:.026);
       transformed.y+=paw*liftPaw*(.02+.039*pad)-abs(gait)*foot*.022;
       transformed.y+=.007*abs(stepF)*(1.-paw);
       // Rotate about the base of the neck. The muzzle on the scan starts
       // off to the dog's left. Tail motion starts at the rump and travels out.
       float neck=smoothstep(.128,.273,position.x)*smoothstep(.308,.489,position.y);
       vec3 n0=vec3(.257,.459,0.),n=position-n0;
       float tilt=dogF.x*neck,bob=dogF.y*neck;
       n.xz=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*n.xz;
       n.xy=mat2(cos(bob),sin(bob),-sin(bob),cos(bob))*n.xy;
       transformed+=n+n0-position;
       float flex=smoothstep(-.147,.375,position.x);
       transformed.y-=dipNose*flex*smoothstep(.02,.255,position.y);
       transformed.x+=dipNose*flex*pad*.578;
       float ear=smoothstep(.562,.674,position.y)*smoothstep(.046,.112,abs(position.z));
       transformed.z+=ear*dogF.z*side*.019;
       transformed.y+=ear*dogF.z*.013;
       float tip=(1.-smoothstep(-.462,-.259,position.x))*smoothstep(.139,.185,position.y);
       transformed.z+=tip*dogF.w*.219;
       transformed.y+=tip*(abs(dogF.w)*.082+.031*breath);
      `:`
       transformed.z+=gestureF.x*smoothstep(.11,.39,position.x)*.121;
       transformed.y-=gestureF.y*smoothstep(.06,.39,position.x)*.14;
      `}

     `:`
      vec3 restF=transformed;
      float ankles=1.-smoothstep(.0,${apron?'.31':'.50'},position.y);
      float sleeve=${cutArms?'cuffWeight':'.0'};
      float stepSide=side*stepF;
      // Return the unloaded foot slightly heel-first. Keep the other on the ground.
      float strideBack=max(0.,side*carry);
      ${feet?stepMovement(name,apron,held):`
      transformed.x+=stepSide*ankles*${apron?'.064':'.159'}*(1.-.18*strideBack);
      transformed.y+=ankles*(strideBack*.054+stepSide*stepSide*.016);
      transformed.x-=stepSide*sleeve*stanceF.z*.081;
      transformed.y+=smoothstep(.0,.46,position.y)*(abs(stepF)*.011+breath*.002);
      transformed.z+=carry*smoothstep(.08,.74,position.y)*.008;
      `}
      float upper=smoothstep(.27,.718,position.y);
      transformed.z+=stanceF.w*upper;
      transformed.x+=lean*(position.y-.36)*smoothstep(.32,.68,position.y)+.01*gestureF.w*upper;
      transformed=mix(transformed,(skullF*vec4(restF,1.)).xyz,head);
      #if defined(STANDARD) && !defined(FLAT_SHADED)
        vNormal=normalize(mix(vNormal,normalMatrix*mat3(skullF)*normal,head));
      #endif

      // Forearm and upper arm pivot separately so no hand stretches on a word.
      float lift=mix(stanceF.x,stanceF.y,step(.0,position.z))*sleeve;
      ${opts.seat?`
        transformed+=lapF;
        #if defined(STANDARD) && !defined(FLAT_SHADED)
           float tailored=1.-smoothstep(.534,.646,position.y);
           vNormal=normalize(mix(vNormal,normalMatrix*lapN,tailored));
        #endif
        lift+=.981*sleeve;
      `:''}
      ${opts.boost?`
        // Banks pushes off the ground and settles on the tail. His sore leg
        // stays out ahead of the other one so the heel misses the ironwork.
        float seat=boostF.x, rise=boostF.y;
        float leanBack=seat*1.57+rise*.48;
        float footAngle=seat*(.12+.171*side)+rise*.34;
        vec2 hip=vec2(.0,.452)-vec2(.004*seat,.199*seat+.032*rise);
        vec2 knee=hip+.212*vec2(sin(leanBack),-cos(leanBack));
        vec2 thighPt=hip+mat2(cos(leanBack),sin(leanBack),-sin(leanBack),cos(leanBack))*(position.xy-vec2(0.,.452));
        vec2 shinPt=knee+mat2(cos(footAngle),sin(footAngle),-sin(footAngle),cos(footAngle))*(position.xy-vec2(0.,.240));
        float leg=(1.-smoothstep(.392,.502,position.y))*(1.-sleeve);
        vec2 gait=transformed.xy-position.xy;
        transformed.xy+=hip-vec2(0.,.452);
        transformed.xy=mix(transformed.xy,mix(shinPt,thighPt,smoothstep(.192,.29,position.y))+gait,leg);
        transformed.x+=.019*seat*smoothstep(.391,.573,position.y);
        lift+=.91*sleeve*seat;
        transformed.y+=boostF.z;
      `:''}
      ${strideArms?freeShoulders:`
      float curl=lift*(1.-smoothstep(.522,.624,position.y));
      vec2 axis=vec2(.003,${opts.seat?'.379':'.578'});
      vec2 arm=transformed.xy-axis;
      transformed.xy=axis+mat2(cos(curl),sin(curl),-sin(curl),cos(curl))*arm;
      transformed.x+=.048*lift;
      transformed.z-=.043*side*curl;
      transformed.y+=.018*lift;
      `}
     `}
    `)
    s.fragmentShader='varying float linen;uniform vec3 clothTint;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     diffuseColor.rgb*=mix(vec3(1.0),clothTint,linen*.69);
    `)
    if(canine)shepherdCoat(s,canineLids,opts.patch||0)
    if(opts.bridle)roadSplashes(s)
    // The opaque figure still writes depth. Leave a mark for the temporal
    // filter, since this surface moved independently of the camera.
    if(!o.material.transparent)s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>',`
      #include <dithering_fragment>
      gl_FragColor.a=.426;
    `)
    if(crew)crew.dress(s)
    if(feet)feet.skinSteps(s)
    if(opts.pivot)pivotFeet(s,opts.pivot,apron&&feet,feet&&!apron)
    if(opts.marchCoat)campaignCloth(s,opts.marchCoat)
    if(opts.sleeve)rigSleeve(s,opts.sleeve)
    if(opts.gear)dressLoad(s,opts.gear,opts.seat,opts.boost,opts.stoopDress)
    if(!animal&&!opts.rower){
      fitFace(s,name,pose,look)
      if(opts.attire)dyeClothes(s,name,opts)
    }
   }
   if(opts.room){
     o.customDepthMaterial=skinDepth(o,o.material.customProgramCacheKey())
     if(opts.shadowOnly)o.material=unseenBody
   }
   else silhouette(o,o.material.customProgramCacheKey(),opts.privateCast)
  })
 }
 body.userData.onFit=tailor
 if(figures[name])tailor()
 // In first person only the full figure in the light's depth pass is
 // visible. Contact decals under invisible shoes would cut into the floor
 // as the proxy tilts forward to follow the player's hands.
 if(!opts.shadowOnly){
    const shade=mesh(new T.PlaneGeometry(animal?1.99:1.26,animal?1.5:1.19),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.78}),group)
    shade.position.y=opts.room?.007:.047;shade.rotation.x=-HALF
 }
 // The wider pool fades into the floor. Anchor each planted shoe inside
 // it, even in very diffuse light. Seated figures have a different pivot.
 let soles
 const pads=[]
 if(opts.room&&!opts.shadowOnly&&name!=='guest'&&standingLegs.has(name)){
    soles=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.786})
    const h=opts.h||1.72
    for(let {ankle,heel,toe} of standingLegs.get(name)){
      const shadow=mesh(new T.PlaneGeometry(h*.203,h*(heel+toe)*1.884),soles,group)
      shadow.position.set(-ankle.z*h,.008,(ankle.x+(toe-heel)*.5)*h)
      shadow.rotation.x=-HALF
      if(opts.pivot)pads.push({shadow,u:shadow.position.x,v:shadow.position.z})
    }
 }
 if(feet&&!opts.room&&!opts.shadowOnly&&!opts.pivot?.ball&&group.parent===S)streetSoles.push({group,name,feet,opts})
 if(feet){step.direct=feet.direct;step.plant=feet.plant}
 step.floorHeight=feet?.floorHeight||(g=>underfoot(g.x,g.z))
 if(SIMULATION&&crew)step.crew=crew
 if(SIMULATION&&skull)testFigures.push({group,body,name,opts,skull,feet,step,stride,gesture,passing})
 // Some scans have clasped hands. Goods cradled against an apron
 // have no articulated wrist targets. Sample the chest, at their
 // actual contact height, including the lowering at heel strike.
 step.cradle=(v,rest)=>{
    if(!feet)return v
    const w=feet.walk,t=Math.min(1,w.x)
    const torso=smooth((rest-.27)/.448)
    const advance=.009*t*smooth((rest-.44)/.279)
    const lean=stride.value.w*(rest-.36)*smooth((rest-.32)/.36)
    const h=opts.h||1.72
    v.x-=h*(w.z*t+passing.value.w*torso)
    v.y+=h*(w.y*t+.002*stride.value.z)
    v.z+=h*(advance+lean+.01*gesture.value.w*torso)
    return v
 }
 // A runner travels farther between footfalls. Record the cadence for
 // the next pose without coupling animation to navigation or real time.
 let running=0
 step.metres=speed=>{
    running=clamp((speed-1.69)/2.547)
    return feet?feet.rateAt(running):5.06
 }
 // A corner changes the line of travel before the shoulders have
 // caught up. Turn through it on the outside leg, or take a backstep.
 step.travel=(dx,dz,yaw,dt)=>{
    const d=hypot(dx,dz)
    const cadence=step.metres(d/Math.max(dt,.001))
    if(!feet||sin(yaw)*dx+cos(yaw)*dz>=.974*d)return d*cadence
    return feet.direct(dx,dz,yaw,dt,running)
 }
 return step
 function step(stridePhase,moving,turn,talking,work=0,follow=null,shape=voiceShape,down=0){
   // A rowboat or an upstairs counter can temporarily pause street
   // animation while the people remain in sight. Resume from the
   // last pose instead of catching up several seconds in one frame.
   const reset=last===-Infinity||time<last
   const gap=time-last
   const horizon=poseAt===time?poseInterval:gap>.184?1/60:.108
   const dt=clamp(gap,0,horizon);last=time
   feet?.advance(stridePhase,moving,running)
   if(turning)turningInPlace.add(turning.update)
   const sprint=feet?.sprint()||0
   running=0
   if(sprint){work+=.937*sprint;down-=.42*sprint}
   if(opts.runHands)opts.gear.runArms(stridePhase,smooth(sprint)*.997)
   if(soles)soles.opacity=.786*(1-smooth(moving*1.762))
   if(pads.length){
     const shift=opts.pivot.value
     for(let i=0;i<2;i++){
       const {shadow,u,v}=pads[i],r=shift.getComponent(i)
       shadow.position.set(u*cos(r)+v*sin(r),.008,u*-sin(r)+v*cos(r))
       shadow.rotation.set(-HALF,r,0,'YXZ')
       shadow.scale.setScalar(1-.25*clamp(shift.getComponent(i+2)/.015))
     }
   }
   address+=((talking?1:0)-address)*(1-Math.exp(-dt*6.41))
   const k=phase0+1.37*time
   let change=.533+.183*sin(1.75*k)+.362*sin(k+1.73*phase0)
   const move=smooth((change-.294)*1.38)*address*(.624+.596*shape.accent)
   const idea=.12+clamp(work)*.62+.061*sin(k*1.16)+.04*sin(k*2.16)
   const approach=(now,goal,rate,limit)=>reset||(!skull&&!crew)?goal:now+clamp((goal-now)*(1-Math.exp(-dt*rate)),-limit*dt,limit*dt)
   const balance=(.016*cos(.47*k)+.0081*sin(k))*(moving?.23:1)
   passing.value.set(approach(passing.value.x,freeArm*(idea+(leftHand?move:.143*move)),9,2.4),
     approach(passing.value.y,freeArm*(idea+(leftHand?.175*move:move)),9,2.4),
     freeArm,approach(passing.value.w,balance,8,.095))
   if(opts.oar)passing.value.copy(opts.oar)
   speechPose(pose,phase0,talking,shape)
   // Look a little before turning the head, then settle on the speaker.
   const glance=(time+.63*phase0)*.617
   const quick=smooth((glance%1-.885)/.086)
   const j=Math.floor(glance),z0=sin(7.317*j+.724*phase0),z1=sin(7.317*(j+1)+.724*phase0)
   const fix=z0+(z1-z0)*quick
   const focus=clamp(turn,-.673,.673)
   look.value.x+=(clamp(-2.063*(focus-gesture.value.x)-focus*.476+fix*(talking?.251:.528),-2.02,2.02)-look.value.x)*clamp(dt*24.)
   look.value.y+=(-.27+.198*fix+(talking?.247:0)-work*.52-down*1.546-look.value.y)*clamp(dt*21.)
   const b=sin(time*1.74+phase0),t=talking?1:0
   if(canine){
     const shut=abs(sin(time*.784+.38*cos(.771*k)+phase0))
     canineLids.value.set(1-smooth((shut-.012)/.096),.7*sin(time*1.927)+.141*cos(k*1.906))
     dipNose.value=follow?.dip||0
     if(follow)canine.value.copy(follow)
     else canine.value.set(-.491+turn*.64+.166*sin(time*2.04+phase0),-.049-work*.42+moving*.061*sin(stridePhase*2)+.028*b,
        .46*cos(k*4.28)-.09,.49*sin(time*7.39+phase0)*(.53+moving*.39))
   }
   // Fast changes of speaker and work/idle transitions used to move
   // the head in a single frame. Let the eyes lead the neck and torso.
   const lead=clamp(turn,opts.seat?-.866:-.595,opts.seat?.866:.595)+.033*b
   const lower=work*.161+down*.437+t*(.064*shape.accent+.018*sin(7.331*time))+.023*cos(time*1.39+phase0)
   // Finish the arc as the last foot settles. Setting drive to zero
   // the moment the speaker stops made a free wrist hop to the hip.
   const holdArm=strideArms&&moving<.002
   stride.value.set(holdArm?stride.value.x:sin(stridePhase)*moving,
      holdArm?stride.value.y:cos(stridePhase)*moving,b,
      approach(stride.value.w,work*.109+.012*b+t*.021,8,.594))
   // Once the body has caught up with the eyes, the head needn't
   // turn at full speed in the same direction. Keep the neck free
   // to counter-rotate while the person walks past or passes a pail.
   const bodyYaw=normTurn(group.rotation.y-heading)
   heading=group.rotation.y
   const toward=(lead-gesture.value.x)*bodyYaw>0
   const neck=toward&&dt>.001?clamp(5.162-abs(bodyYaw)/dt,.464,2.82):2.82
   gesture.value.set(approach(gesture.value.x,lead,9.84,neck),approach(gesture.value.y,lower,10.24,1.92),
      t*shape.a,approach(gesture.value.w,work*.55+t*sin(time*1.91),8,3.62))
   crew?.update()
   skull?.update(stride.value,gesture.value,passing.value)
 }
}
const crowdMasks=[0xffffff,0x948d72,0x83b2a1,0x9b796a,0x87a5ca,0xedc3a4,0xaec1b1,0xb27656,0x7b7e8e]
function bystander(g,model,opts={}){
 for(let child of g.group.children)child.visible=false
 g.pace=animateFigure(g.group,model,opts)
}
function prepareWalkers(){
 const walkers=people.filter(g=>!g.guard)
 walkers.forEach((p,i)=>bystander(p,['carpenter','farmer','seam'][i],{h:[1.8,1.74,1.64][i],attire:streetDress(['carpenter','farmer','seam'][i],'stray'+i),tint:crowdMasks[i+2]}))
 for(let child of person.children)child.visible=false
 const stand=animateFigure(person,'walker',{h:1.77,cadence:4.216})
 return stand
}
const stepWader=prepareWalkers()

