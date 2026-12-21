// Boston's hands have very different frames of reference. A grip can be
// relative to an oar, a rolling deck, a small piece of type or the camera.
// Convert to hand space once. The old sleeve scale describes a target behind
// the wrist. Never scale the button, binding, skin or cuff to reach it.
const sleeveRigs=[]
const naturalWrist=new V(.34,-.137,.941).normalize()
const toWrist=new T.Quaternion().setFromUnitVectors(new V(0,1,0),naturalWrist)
const straightSleeve=new V(1,1,1),verticalW=new V(0,1,0)
function sleeveCloth(shader,fold,along){
  shader.uniforms.clothJoint=fold
  shader.uniforms.clothLength=along
  shader.vertexShader='uniform vec4 clothJoint;uniform vec3 clothLength;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    // Hold the button band rigid. Change only the pleats higher up.
    float k=max(0.,position.y-.058)/.198;
    float d=min(position.y,.058)+min(k,1.)*(clothLength.x-.058)+max(0.,position.y-.256)*clothLength.y-clothLength.x;
    float seam=smoothstep(.329,.487,position.y);
    d+=seam*clothLength.z;
    vec3 turnW=clothJoint.xyz;
    vec3 alongW=vec3(0.,1.,0.);
    vec3 upperW=alongW+2.*cross(turnW,cross(turnW,alongW)+clothJoint.w*alongW);
    // The centre line rolls around the bend. Rotate each cross-section
    // intact. Blending two transformed cylinders directly pinches the
    // back of the sleeve into a point at an acute angle.
    float roundW=.066+.038*dot(turnW,turnW);
    float F=clamp(.5+.5*d/roundW,0.,1.);
    float slide=roundW*F*F+max(0.,d-roundW);
    vec3 centreW=alongW*(clothLength.x+d-slide)+upperW*slide;
    vec4 bendW=normalize(mix(vec4(0.,0.,0.,1.),clothJoint,F));
    vec3 radialW=vec3(position.x,0.,position.z);
    float innerW=max(0.,dot(upperW,normalize(radialW)));
    float gather=4.*F*(1.-F);
    float fold=sin(127.*d+position.x*42.-position.z*35.);
    radialW*=1.+.074*seam+gather*(.047+innerW*(.049*fold-.031));
    transformed=centreW+radialW+2.*cross(bendW.xyz,cross(bendW.xyz,radialW)+bendW.w*radialW);
    #if defined(STANDARD) && !defined(FLAT_SHADED)
       vec3 nW=transpose(mat3(modelViewMatrix))*vNormal;
       nW+=2.*cross(bendW.xyz,cross(bendW.xyz,nW)+bendW.w*nW);
       vNormal=normalize(normalMatrix*nW);
    #endif
  `)
}
function fittedShirt(hand,mount,cuff,linen,model){
 const fold={value:new T.Vector4(0,0,0,1)},along={value:new V(.256,1,0)}
 const fix=shader=>sleeveCloth(shader,fold,along)
 linen.material.customProgramCacheKey=()=>'folded-linen'
 linen.material.onBeforeCompile=fix
 linen.customDepthMaterial=skinDepth(linen,'folded-linen')
 linen.frustumCulled=false
 // The scene still describes the intended contact. This inner frame
 // can turn about a round shaft, or the pad of a pointing finger,
 // without rotating the object, the ray target, or any neighbouring prop.
 const contact=model==='point'?new V(.011,.033,-.082):model==='pinch'?new V(-.002,.024,-.057):new V()
 cuff.updateMatrix()
 cuff.matrixAutoUpdate=false
 const motion={hand,mount,cuff,linen,model,contact,fold,along,twist:0,t:-100,actual:new V(),angle:0,
    end:new V(),shoulder:new V(),wrist:new V(),fore:new V(),seal:0}
 // Activities which dismantle their work surface on departure should
 // release all of its meshes, even after very long visits to the town.
 sleeveRigs.push(new WeakRef(motion))
 cuff.pleating=motion
 if(SIMULATION)testHands.push(motion)
}
const dressFingers=(()=>{
 const request=new V(),heading=new V(),goal=new V(),toward=new V(),joint=new V(),v=new V(),seat=new V(),P=new V()
 const q=new T.Quaternion(),swing=new T.Quaternion(),skew=new T.Quaternion(),reverse=new T.Quaternion()
 const pos=new V(),unit=new V(),base=new T.Quaternion()
 const view=new T.Matrix4(),relative=new T.Matrix4()
 const axis=new V(),nearby=new V(),normal=new V(),reverseFrame=new T.Matrix4()
 const margins=[new V(),new V(),new V(),new V()]
 // Find the portion of the shoulder actually seen from this eye point.
 // The camera pulls back in puzzle scenes to keep the work area visible.
 // Sink the shoulder under the frame, keeping the elbow and cuff fixed.
 // Blend adjacent frame normals at a corner, so panning past it never
 // suddenly switches the arm from a bottom exit to one on the side.
 // Constrain the whole upper sleeve, including when the wearer has
 // put a hand below the picture. Extending an arm pointing inward
 // sends a long strip of linen back up in front of the camera.
 const foreAxis=new V(),alongEdge=new V(),uEdge=new V(),wEdge=new V(),seam=new V()
 const foldLimit=Math.cos(2.305)
 function shoulderExit(top,arm,here){
    P.copy(here).addScaledVector(axis,arm)
    for(const n of margins)if(P.dot(n)>.097)return 0
    let best=Infinity,spare=0
    foreAxis.copy(toward).transformDirection(relative)
    // Intersect a sphere of the real arm length with each border
    // plane. On that circle choose the closest shoulder to the fitted
    // one, limited to the arc the elbow can actually bend through.
    for(const n of margins){
       const dist=.097-here.dot(n)
       const c=foreAxis.dot(n),s=Math.sqrt(Math.max(0,1-c*c))
       const limit=c>=foldLimit?1:c*foldLimit+s*Math.sqrt(1-foldLimit*foldLimit)
       const u=Math.min(limit,dist/arm)
       if(u<=-1||u<.001&&dist>0)continue
       const rad=Math.sqrt(Math.max(0,1-u*u))
       uEdge.copy(foreAxis).addScaledVector(n,-c)
       if(uEdge.lengthSq()<1e-9){
          uEdge.copy(axis).addScaledVector(n,-axis.dot(n))
          if(uEdge.lengthSq()<1e-9)uEdge.crossVectors(n,n.x?up:frontG)
       }
       uEdge.normalize()
       wEdge.crossVectors(n,uEdge)
       const allow=Math.acos(clamp((foldLimit-c*u)/Math.max(rad*s,.00001),-1,1))
       const angle=clamp(Math.atan2(axis.dot(wEdge),axis.dot(uEdge)),-allow,allow)
       alongEdge.copy(n).multiplyScalar(u).addScaledVector(uEdge,rad*cos(angle)).addScaledVector(wEdge,rad*sin(angle))
       const cloth=u>.001?Math.max(0,dist/u-arm):0
       const cost=1-axis.dot(alongEdge)+cloth*3.41
       if(cost<best){best=cost;spare=cloth;seam.copy(alongEdge)}
    }
    if(best<Infinity){
       top.copy(seam).transformDirection(reverseFrame.copy(relative).invert())
       return spare
    }
    return 0
 }
 function outside(r,top,arm,scale){
    const here=nearby.copy(joint).add(r.cuff.position).applyMatrix4(relative).divideScalar(scale)
    axis.copy(top).transformDirection(relative)
    P.copy(here).addScaledVector(axis,arm)
    let best=-Infinity
    for(const n of margins)best=Math.max(best,P.dot(n))
    if(best>=.111)return 0
    normal.set(0,0,0)
    // Prefer the frame edge in the direction the arm is already
    // travelling. Never push the wearer's shoulder up above a table.
    for(const n of margins){
       const bias=r.across?0:n.y<0?.21:n.y>0?-.59:n.x*unit.x>=0?0:-.648
       normal.addScaledVector(n,Math.exp(12*(P.dot(n)-best+.317*n.dot(axis)+bias)))
    }
    normal.normalize()
    let turn=axis.angleTo(normal)
    const seek=Math.acos(clamp((.111-here.dot(normal))/arm,-1,1))
    const rate=.337*smooth((.111-best)/.236)
    let pull=Math.min(rate,Math.max(0,turn-seek))
    if(r.cuff.userData.body){
       // When Boston turns his head right around, a sleeve that is
       // already behind the lens can point back into view. Keep its
       // actual length. Use the smallest shoulder turn that leaves
       // room for the width of his upper arm outside the picture.
       let cost=Infinity
       for(const n of margins){
          const available=(.098-here.dot(n))/arm
          const a=axis.angleTo(n),b=Math.max(0,a-Math.acos(clamp(available,-1,1)))
          const effort=b+Math.max(0,available-1)
          if(effort<cost){
             cost=effort;turn=a;pull=b;normal.copy(n)
          }
       }
       if(!pull)return 0
    }
    if(pull>.0001){
       skew.identity().slerp(align(axis,normal),pull/turn)
       axis.applyQuaternion(skew)
       v.copy(axis).transformDirection(reverseFrame.copy(relative).invert())
       const flex=toward.angleTo(v)
       if(flex>2.298){
          skew.identity().slerp(align(toward,v),2.298/flex)
          v.copy(toward).applyQuaternion(skew)
          axis.copy(v).transformDirection(relative)
       }
       top.copy(v)
    }
    return shoulderExit(top,arm,here)
 }
 const align=(a,b)=>q.setFromUnitVectors(a,b)
 function wear(r){
    const {hand,mount,cuff,model,contact,linen}=r
    const dt=time-r.t
    const jump=dt<0||dt>.138
    r.t=time
    hand.updateWorldMatrix(true,false)
    hand.matrixWorld.decompose(pos,base,unit)
    const scale=Math.max(.01,Math.abs(unit.y))
    const input=cuff.quaternion
    request.copy(verticalW).applyQuaternion(input)
    const length=Math.max(.122,cuff.scale.y*.487)
    goal.copy(cuff.position).addScaledVector(request,length)
    // A tool supplies an approach vector, not a second armature. A
    // nearby target can pass the authored elbow as a hammer rises or
    // the player ducks. Fall back progressively to the wearer's real
    // side of the lens. Other characters sit across from the player,
    // and the oars have a separate upper sleeve on a physical pivot.
    const pinned=cuff.userData.atElbow
    const framed=cuff.userData.inWall
    r.across=!!(hand.userData.skinTone||cuff.userData.across)
    if(!pinned&&!framed&&!r.across){
       relative.multiplyMatrices(view,hand.matrixWorld)
       if(cuff.userData.support)seat.copy(cuff.userData.support)
       else seat.set(unit.x<0?-.346:.346,-.461,-.201)
       seat.multiplyScalar(scale)
       if(cuff.userData.body)seat.applyQuaternion(cuff.userData.body).applyMatrix4(
          reverseFrame.copy(view).setPosition(0,0,0))
       P.copy(goal).applyMatrix4(relative)
       const error=seat.distanceTo(P)/scale
       const weight=.108+.892*Math.max(smooth((error-.218)/.584),1-smooth((length-.16)/.296))
       seat.applyMatrix4(reverseFrame.copy(relative).invert())
       goal.lerp(seat,weight)
       request.subVectors(goal,cuff.position).normalize()
    }
    // A round handle admits a turn around its long axis. Suppress the
    // yaw ambiguity when the arm is almost parallel to the handle.
    const delta=normTurn(Math.atan2(request.x,request.z)-Math.atan2(naturalWrist.x,naturalWrist.z))
    const aim=naturalWrist.angleTo(request)
    const cone=smooth((aim-.592)/.68)
    const spin=smooth((hypot(request.x,request.z)-.116)/.402)
    const max=model==='grip'||model==='unclasp'?2.774:model==='palm'?.598:.791
    // The oar already turns within the grip. Its fixed wrist point
    // is the end of the forearm solved from the shoulder on the boat.
    // A palm pressed flat against a surface cannot roll around a
    // tool axis. Fade the freedom out as the fingers leave the shaft.
    const twist=pinned?0:clamp(delta,-max,max)*spin*cone*(1-(cuff.userData.braced||0))
    if(jump)r.twist=twist
    else if(dt>0)r.twist=normTurn(r.twist+clamp(normTurn(twist-r.twist),-6.341*dt,6.341*dt))
    mount.quaternion.setFromAxisAngle(verticalW,r.twist)
    mount.position.copy(contact).applyQuaternion(mount.quaternion).negate().add(contact)
    // Transform the old elbow/shoulder target back through the grip.
    reverse.copy(mount.quaternion).invert()
    goal.sub(mount.position).applyQuaternion(reverse).sub(cuff.position)
    heading.copy(goal).normalize()
    const desired=naturalWrist.angleTo(heading)
    const range=clamp(desired,.0002,1.041)
    // Set the wrist axis before swinging the upper sleeve. Avoid the
    // half-turn at a vertical arm that can cause a button to jump sides.
    swing.identity().slerp(align(naturalWrist,heading),Math.min(1,range/Math.max(.0001,desired)))
    toward.copy(naturalWrist).applyQuaternion(swing)
    r.angle=toward.angleTo(naturalWrist)
    r.actual.copy(toward)
    swing.multiply(toWrist)
    cuff.matrix.compose(cuff.position,swing,straightSleeve)
    cuff.matrixWorldNeedsUpdate=true
    // A separate upper arm is already fitted to the thole pins.
    const sleeve=goal.length()
    const fore=pinned?Math.max(.113,sleeve-.034):Math.min(.267,Math.max(.236,.636*sleeve))
    joint.copy(toward).multiplyScalar(fore)
    const top=r.shoulder.copy(goal).sub(joint)
    if(!pinned&&!r.across&&sleeve<fore+.209){
       // If the cuff has come under the chin it is already next to
       // the chest. Do not fold the upper arm back through the viewer.
       top.lerp(v.copy(toward).multiplyScalar(.308),1-smooth((sleeve-fore-.041)/.168))
    }
    const lever=top.length()
    const arm=pinned?.043:clamp(lever,.304,.359)
    if(lever<.0001)top.copy(toward)
    top.normalize()
    const bend=toward.angleTo(top)
    if(bend>2.323){
       skew.identity().slerp(align(toward,top),2.323/bend)
       top.copy(toward).applyQuaternion(skew)
    }
    // Upper arm and forearm are independent lengths. The collar ends
    // at the shoulder, normally outside the player's field of view.
    r.fore.copy(joint)
    mount.updateMatrix()
    relative.multiplyMatrices(view,hand.matrixWorld).multiply(mount.matrix)
    const spare=pinned||framed?0:outside(r,top,arm,scale)
    r.seal=(fore+arm)*scale
    r.viewAngle=desired
    r.span=sleeve
    r.drape=spare
    r.wrist.copy(cuff.position).applyQuaternion(mount.quaternion).add(mount.position).applyMatrix4(hand.matrixWorld)
    r.end.copy(joint).addScaledVector(top,arm+spare).add(cuff.position).applyMatrix4(relative)
    r.inFrame=r.end.z<-.045&&Math.abs(r.end.x)<-r.end.z/C.projectionMatrix.elements[0]+.059*scale&&Math.abs(r.end.y)<-r.end.z/C.projectionMatrix.elements[5]+.059*scale
    top.applyQuaternion(reverse.copy(swing).invert())
    skew.setFromUnitVectors(verticalW,top)
    r.fold.value.set(skew.x,skew.y,skew.z,skew.w)
    r.along.value.set(fore,arm/.231,spare)
    r.shownArm=arm
    linen.scale.y=1
 }
 return function(scene){
    C.updateWorldMatrix(true,false)
    view.copy(C.matrixWorldInverse)
    const lens=C.projectionMatrix.elements
    margins[0].set(lens[0],0,1).normalize()
    margins[1].set(-lens[0],0,1).normalize()
    margins[2].set(0,lens[5],1).normalize()
    margins[3].set(0,-lens[5],1).normalize()
    for(let i=sleeveRigs.length-1;i>=0;i--){
       const r=sleeveRigs[i].deref()
       if(!r){sleeveRigs.splice(i,1);continue}
       let parent=r.cuff
       while(parent&&parent!==scene&&parent.visible)parent=parent.parent
       if(parent===scene)wear(r)
    }
 }
})()

