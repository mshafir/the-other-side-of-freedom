// Each wall is a set of three windows on one plane. Draw the exterior once
// through a single off-axis frustum per side, from the real address of the shop.
// The depth of that view lets the window reproject as the player takes a step.
// Reuse both buffers across every building, including the supper scene.
const outsideViews=[-1,1].map(side=>{
 const target=new T.WebGLRenderTarget(4,4,{
   type:R.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType,
   depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)
 })
 const lens=new T.PerspectiveCamera()
 const uniforms={yard:{value:target.texture},yardsZ:{value:target.depthTexture},
   frameSide:{value:side},captured:{value:new V(0,1.6,4.72)},late:{value:0},lantern:{value:0},
   leaseView:{value:0},viewReady:{value:0},lower:{value:-1},trim:{value:new T.Vector2()},span:{value:new T.Vector2(9.56,3.23)}}
 const glass=new T.ShaderMaterial({
   uniforms,
   vertexShader:`
    varying vec3 where;
    void main(){
     where=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(where,1.);
    }`,
   fragmentShader:`
    varying vec3 where;
    uniform sampler2D yard, yardsZ;
    uniform float frameSide, late, viewReady, lantern, lower, leaseView;
    uniform vec3 captured;
    uniform vec2 span,trim;
    vec2 box(vec2 st){return vec2(.5)+(st-vec2(0.,1.9+1.16*leaseView)-trim)/span;}
    vec2 reproject(vec2 pixel, vec2 onPlane,vec2 farPlane){
       float depth=texture2D(yardsZ,pixel).x;
       float weight=depth*(1.-captured.z/420.);
       return mix(onPlane,farPlane,weight);
    }
    float grit(vec2 p){
      vec3 k=fract(vec3(p.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);
    }
    void main(){
      vec2 st=vec2(frameSide*where.z,where.y);
      vec2 eyes=vec2(frameSide*cameraPosition.z,cameraPosition.y);
      float distanceFromGlass=4.72-frameSide*cameraPosition.x;
      if(leaseView>.5){
         st=vec2(-frameSide*where.x,where.y);
         eyes=vec2(-frameSide*cameraPosition.x,cameraPosition.y);
         distanceFromGlass=3.531-frameSide*cameraPosition.z;
      }
      vec2 dir=(st-eyes)/max(.189,distanceFromGlass);
      vec2 remote=captured.xy+captured.z*dir;
      vec2 p=box(remote);
      vec2 pixel=reproject(p,st,remote);
      pixel=reproject(box(pixel),st,remote);
      // Slight distortions differ pane by pane, especially at the putty edge.
      vec2 q=where.zy-vec2(2.8*floor(where.z/2.8+.5),1.9);
      vec2 t=q/vec2(.37,.40);
      bool joiner=lower>=0. && abs(where.z)<.756;
      bool opening=joiner && where.y<min(1.125+lower,2.05);
      if(joiner) t=vec2(q.x/.312+.5,(where.y-(where.y>2.05+lower?2.085:1.16+lower))/.304);
      if(leaseView>.5)t=st/vec2(.303,.339);
      vec2 little=fract(t)-.5;
      float n=grit(floor(t));
      float lead=max(abs(little.x),abs(little.y));
      float dust=grit(floor(st*831.));
      float stain=smoothstep(.24,.54,lead)*(.238+.45*dust);
      vec2 uv=box(pixel+(n-.5)*.009+
        vec2(cos(5.4*t.y+3.1*t.x),sin(t.y*4.65-t.x*1.54))*.0021*(.52+lead*3.)+little*stain*.022);
      vec3 sky=texture2D(yard,uv).rgb;
      vec3 yday=mix(vec3(1.,.876,.61),vec3(.064,.107,.185),late);
      float grazing=1.-1./sqrt(1.+dot(dir,dir));
      float gleam=pow(clamp(.981-abs(dir.y-.076),.0,1.),5.);
      vec3 evening=vec3(.117,.061,.018)*max(0.,sin(lantern*.024+2.*st.x)-.66);
      float w=.026+frameSide*-.016;
      vec3 tint=mix(vec3(1.,.939,.828),vec3(.927,.985,1.),n);
      vec3 silver=vec3(.218,.311,.425)*(1.-late)*max(.1,gleam);
      vec3 light=sky*(1.55+.237*n)*tint+
        yday*(.052+stain*.317+grazing*.124+w+.043*dust)+silver*.14;
      light=mix(light,vec3(.169,.128,.095)+evening,.06+grazing*.137);
      light+=evening*late;
      if(leaseView>.5){
         light=mix(light,.961*sky*tint+yday*(.022+.226*stain+.126*grazing+.017*dust)+silver*.049,.923);
      }
      if(opening) light=texture2D(yard,box(pixel)).rgb*2.08;
      light*=mix(vec3(1.),vec3(.4,.466,.645),late);
      gl_FragColor=vec4(mix(yday,light,viewReady),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
 return {side,target,lens,uniforms,glass,last:new V(Infinity,Infinity,Infinity),room:'',frame:-5}
})
function paneMaterial(side){return outsideViews[side===1?1:0].glass}
const roomFrustum=new T.Frustum(),roomMatrix=new T.Matrix4()
const sightBox=new T.Box3(),myWindow=new V()
function refreshWindows(){
 const address=places[room==='home'?'workshop':room]
 const lease=room==='lease'
 const nightMeal=room==='home'||room==='landing'||room==='circle'||room==='office'
 roomMatrix.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse)
 roomFrustum.setFromProjectionMatrix(roomMatrix)
 for(let view of outsideViews){
    const {side:k,target:t,uniforms:w,lens:cam}=view
    w.late.value=nightMeal?1:night
    w.leaseView.value=lease?1:0
    w.lantern.value=time
    w.lower.value=k>0?(indoor.scene.userData.sash?.lift??-1):-1
    // New York and the officer's room occupy a separate location.
    if(!address){w.viewReady.value=0;continue}
    sightBox.min.set(k*4.75-.04,1.081,-3.55)
    sightBox.max.set(k*4.75+.04,2.721,3.55)
    if(lease){
       sightBox.min.set(-5.849,.81,k*3.529-.11)
       sightBox.max.set(5.849,5.311,k*3.529+.11)
    }
    if(!roomFrustum.intersectsBox(sightBox))continue
    // When leaning right over a sill devote the texture to one
    // opening. A narrow crop of all three windows would show pixels
    // through the lifted sash. Keep the same coverage at oblique angles.
    const close=w.lower.value>=0 && C.position.x>3.19 && abs(C.position.z)<.41 &&
      abs(C.rotation.y+HALF)<.19 && C.aspect<2.21
    const size=lease?[752,974,1434,1992][quality]:close?[526,728,972,1216][quality]:[524,768,1168,1552][quality]
    let w0=lease?13.62:close?2.06:9.56,h0=lease?6.164:close?2.06:3.23
    const peering=lease&&k===-1&&activity?.kind==='bedroom'&&C.position.z< -2.063&&abs(C.position.x-indoor.overlook.center)<.326&&abs(C.rotation.y)<.217
    const crop=peering?indoor.overlook.center:0
    const focused=w.trim.value.x!==crop
    if(peering){w0=2.563;h0=2.063}
    w.trim.value.set(crop,peering?1.069:0)
    w.span.value.set(w0,h0)
    const change=view.last.distanceTo(C.position)
    const elapsed=time-view.frame
    if(!focused&&view.room===room&&view.day===journey.day&&size===t.width){
       w.viewReady.value=1
       // Full exterior refresh only for a significant change in view.
       const near=lease?3.531-k*C.position.z:4.72-k*C.position.x
       if(change<Math.max(.116,near*.109)&&elapsed<2.23)continue
       if(change<Math.max(.27,near*.387)&&elapsed<(quality===0?.58:.171))continue
    }
    const height=Math.round(size*h0/w0)
    if(t.width!==size)t.setSize(size,height)
    let rot=address.front
    let side=k*rot,local=C.position
    let near=Math.max(.205,4.72-k*local.x)
    cam.position.set(address.u+side*(address.w*.5+.393-near),address.y+local.y,address.v+rot*local.z)
    cam.rotation.set(0,-side*HALF,0)
    let offset=k*local.z,middle=1.9
    if(lease){
       // The Water Street house has windows facing the road and the
       // river. The same view spans both stories and appears in a mirror.
       near=Math.max(.168,3.531-k*local.z)
       offset=-k*local.x
       middle=3.06
       cam.position.set(address.u+local.x,address.y+.211+local.y,address.v+k*(address.d*.5+.356-near))
       cam.rotation.set(0,k===1?PI:0,0)
    }
    cam.updateMatrixWorld(true)
    const screenX=offset
    offset-=crop;middle+=w.trim.value.y
    cam.projectionMatrix.makePerspective(-w0*.5-offset,w0*.5-offset,middle+h0*.5-local.y,middle-h0*.5-local.y,near,420)
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    w.captured.value.set(screenX,local.y,near)
    // Capture only the world beyond that wall. Keep the room light and its
    // shadow map separate from the sun. The return shot restores the map.
    const sunRefresh=R.shadowMap.needsUpdate
    const was=night
    if(nightMeal&&was<.99){night=1;light()}
    skyColour.value.copy(S.fog.color)
    weatherClock.value=time
    sky.position.copy(cam.position);lightDistrict(cam)
    streetShadows(cam)
    const before=water.visible
    water.visible=address.v<72
    water.position.set(cam.position.x,sea,cam.position.z)
    mirrorReady.value=0
    water.material.uniforms.t.value=time
    const finalTarget=R.getRenderTarget()
    R.setRenderTarget(t);R.render(S,cam);R.setRenderTarget(finalTarget)
    R.shadowMap.needsUpdate=sunRefresh
    if(night!==was){night=was;light()}
    water.visible=before
    view.room=room;view.frame=time;view.last.copy(C.position);view.day=journey.day;w.viewReady.value=1
 }
}


// A second direction through the windows. Look INTO this house from
// Water Street, across its real stair hall and past the tea table.
// Project the room onto the plane of the facade, with the near plane
// just on the inside of the front wall. One buffer covers both parlours
// and the door. The far windows face the sun and do not render recursively.
const behindGreenDoor=(()=>{
 const RT=new T.WebGLRenderTarget(984,396,{type:R.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 const m=new T.MeshBasicMaterial({map:RT.texture,color:0x493822})
 const front=new T.Mesh(new T.PlaneGeometry(6.566,2.669),m)
 const cam=new T.PerspectiveCamera()
 const seen=new T.Frustum(),matrix=new T.Matrix4(),box=new T.Box3()
 const last=new V(-999,0,0)
 S.add(front);front.visible=false
 let then=-1,q0,host=false,amber=0
 if(SIMULATION)window.firstWindow=inspectGreenDoor(RT,last)
 // During the fade to Brunswick, draw once from the road to compile
 // the materials and fill the shadow maps. Leave the cached viewpoint
 // unset so the first visible frame uses the player's exact position.
 return function(prime=false){
    if(prime?rooms.lease:room)return
    const b=places.lease,D=b.v+b.d*.5-.039
    // From close to the jamb both sides of the room enter the frustum.
    const age=time-then,dx=prime?0:C.position.x-b.u,dz=prime?2.41:C.position.z-D
    if(!front.visible){
       front.position.set(b.u,b.y+1.329,D)
       front.visible=true
    }
    m.color.setRGB(.988-.823*night,.988-.853*night,.989-.865*night)
    if(!figures.maggie||!figures.ned)return
    C.updateMatrixWorld()
    if(dz<.022||dz>28||abs(dx)>21||abs(dx)>5.689+dz*2.011)return
    box.min.set(b.u-3.165,b.y,D-.169);box.max.set(b.u+3.165,b.y+2.403,D+.174)
    if(!prime&&!seen.setFromProjectionMatrix(matrix.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse)).intersectsBox(box))return
    const q=journey.comments.silver
    const awake=!prime&&!phase&&q?.done
    const thumb=!prime&&activity?.kind==='thumb'&&activity.place==='lease'
    const change=last.distanceTo(C.position)
    const still=q0===q&&!!awake===host&&age>0&&abs(amber-night)<.045
    if(!thumb&&front.scale.x===1&&still&&((change<.042+.015*dz&&age<1.319)||(age<(quality===0?.26:.079)&&change<.163+.043*dz)))return
    const s=rooms.lease??=theInnerRoom()
    const light=s.lighting.windows
    const close=thumb&&dz<1.271
    const desired=close?[824,1078,1548,2024][quality]:prime||dz>9?562:quality===0?641:1036
    if(RT.width!==desired)RT.setSize(desired,Math.round(desired*(close?.679:.4065)))
    if(awake&&s.phoebe.a.y>0){
       s.phoebe.reset(q);s.hostess.reset(q)
    }
    const h=prime?1.4:C.position.y-b.y-.211
    // While the door swings, spend the pixels on the narrowing angle of
    // the opening. Advance the virtual eye the last half pace past the
    // back of the jamb, ending at the first playable position in the hall.
    let x0=-3.283,x1=3.283,y0=-.2165,y1=2.4525
    let pace=0
    if(close){
       const fovy=1/C.projectionMatrix.elements[5]
       const hf=dz*fovy*C.aspect*1.784
       x0=Math.max(x0,dx-hf-.046);x1=Math.min(x1,dx+hf+.046)
       y0=Math.max(y0,h-dz*(fovy+.445)*1.765)
       y1=Math.min(y1,h+dz*(fovy+.206)*1.453)
       pace=smooth((.414-dz)/.239)
    }
    front.scale.set((x1-x0)/6.566,(y1-y0)/2.669,1)
    front.position.set(b.u+(x0+x1)*.5,b.y+.211+(y0+y1)*.5,D)
    cam.position.set(dx-pace*.306,h+pace*.032,dz+3.008-pace*.556)
    cam.updateMatrixWorld(true)
    cam.projectionMatrix.makePerspective(x0-dx,x1-dx,y1-h,y0-h,dz,dz+18)
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    const before=R.getRenderTarget(),refresh=R.shadowMap.needsUpdate
    const visible=s.phoebe.group.visible,fire=s.lighting.fire
    const intensity=fire.intensity
    fire.intensity=0
    s.phoebe.group.visible=!!awake&&s.phoebe.a.y===0
    const ready=[]
    for(let view of outsideViews){
       ready.push(view.uniforms.viewReady.value)
       view.uniforms.viewReady.value=0
    }
    try{
       R.shadowMap.needsUpdate=!light.shadow.map
       R.setRenderTarget(RT)
       R.render(s.scene,cam)
    }finally{
       R.setRenderTarget(before)
       R.shadowMap.needsUpdate=refresh
       for(let i=0;i<2;i++)outsideViews[i].uniforms.viewReady.value=ready[i]
       fire.intensity=intensity;s.phoebe.group.visible=visible
    }
    if(!prime){last.copy(C.position);then=time;q0=q;host=!!awake;amber=night}
 }
})()

