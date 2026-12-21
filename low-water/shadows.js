// A second depth map is refreshed for moving figures. Rendering just these
// silhouettes costs far less than rebuilding the entire town shadow each frame.
const walkingDepth=new T.DepthTexture(1536,1536,T.UnsignedIntType)
walkingDepth.compareFunction=T.LessEqualCompare
walkingDepth.minFilter=walkingDepth.magFilter=T.LinearFilter
const cutouts=new T.WebGLRenderTarget(1536,1536,{depthTexture:walkingDepth})
// Resume can put us indoors before the first street render. The
// secondary lighting pass still requires a bound comparison texture.
R.initRenderTarget(cutouts)
const walkersLight=new T.OrthographicCamera(-23,23,23,-23,.3,127)
const peopleShadows=new T.Scene(),movingSun=new T.Matrix4()
const shadePairs=[],strideVector=new V(-.52,.56,-1.).normalize().multiplyScalar(62)
const shadeSpot=new V(),shadeOrigin=new V(1e8,0,0)
walkingDepth.clone=()=>walkingDepth
movingSun.clone=()=>movingSun
for(const id of ['lambert','phong','standard','physical','toon']){
 Object.assign(T.ShaderLib[id].uniforms,{walkerDepth:{value:walkingDepth},walkerToMap:{value:movingSun},cloudShadow})
}
T.ShaderChunk.lights_pars_begin+=`
#if NUM_DIR_LIGHT_SHADOWS > 0
 uniform highp sampler2DShadow walkerDepth;
 uniform mat4 walkerToMap;
 uniform vec4 cloudShadow;
 float movingShadow(vec3 pos,vec3 normal){
   vec3 world=((vec4(pos,1.)-viewMatrix[3])*viewMatrix).xyz;
   vec3 n=(vec4(normal,0.)*viewMatrix).xyz;
   float clear=1.;
   if(cloudShadow.y>.001){
      vec2 u=(world.xz-world.y*cloudShadow.zw)*.044;
      float k=cloudShadow.x;
      float shade=sin(u.x+.32*u.y+k)*.57+.32*cos(1.442*u.y-.736*u.x+.77*k);
      shade+=.178*sin(u.x*3.149-.837*u.y+1.843*k);
      clear-=cloudShadow.y*smoothstep(.018,.846,shade);
   }
   vec3 uvw=(walkerToMap*vec4(world+n*.021,1.)).xyz*.5+.5;
   vec2 edge=abs(uvw.xy-.5);
   float d=max(edge.x,edge.y);
   if(d>.498||abs(uvw.z-.5)>.496)return clear;
   float s=1./1536.;
   vec3 c=vec3(uvw.xy,uvw.z-.000227);
   float f=texture(walkerDepth,c+vec3(s*.55,-s*.8,0.));
   f+=texture(walkerDepth,c+vec3(-s*.55,s*.8,0.));
   f+=texture(walkerDepth,c+vec3(-s*.8,-s*.55,0.));
   f+=texture(walkerDepth,c+vec3(s*.8,s*.55,0.));
   return clear*mix(1.,.25*f,.962*(1.-smoothstep(.397,.49,d)));
 }
#endif
`
T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace('directionalLightShadow = directionalLightShadows[ i ];',`
  directionalLightShadow = directionalLightShadows[ i ];
  // The interior sun goes through real openings. The outside depth map
  // and clouds are in street coordinates, not in the room.
  #if NUM_SPOT_LIGHT_SHADOWS == 0
    if(receiveShadow)directLight.color *= movingShadow(geometryPosition,geometryNormal);
  #endif
`)

function skinDepth(actor,key){
 const mat=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false})
 mat.customProgramCacheKey=()=>'projection'+key
 // Use the exact gait and articulation shader, down to the finger weights.
 const skin=actor.material
 mat.onBeforeCompile=shader=>{
   const variant={vertexShader:shader.vertexShader,fragmentShader:'',uniforms:shader.uniforms}
   skin.onBeforeCompile(variant)
   shader.vertexShader=variant.vertexShader
 }
 return mat
}
function silhouette(actor,key,privateCast=false){
 const mat=skinDepth(actor,key)
 const o=mesh(actor.geometry,mat,peopleShadows)
 o.matrixAutoUpdate=false
 o.frustumCulled=false
 shadePairs.push({actor,o,privateCast})
}
// Visible from the moving boat and the landing. Moving hulls must stay out
// of the sun map otherwise a second set of oars hangs still on the water.
const movingParts=new WeakSet()
function movingShadows(...models){
  for(const holder of models)holder.traverse(actor=>{
    if(!actor.isMesh||!actor.castShadow||movingParts.has(actor)||!actor.material?.onBeforeCompile)return
    movingParts.add(actor)
    actor.castShadow=false
    silhouette(actor,'hull')
  })
}
const edgeOfSun=new V()
let lastShadowPass=-1
function streetShadows(cam){
 let c=cam.position
 let timer=started?time:coverTime
 const far=shadeOrigin.distanceToSquared(c)>3.75
 if(!SIMULATION&&!far&&timer>=lastShadowPass&&timer-lastShadowPass<(quality<2?.054:.0162))return
 lastShadowPass=timer
 shadeOrigin.copy(c)
 shadeSpot.set(Math.round(c.x*8)/8,Math.round(c.y*8)/8,Math.round(c.z*8)/8)
 walkersLight.position.copy(shadeSpot).add(strideVector)
 walkersLight.lookAt(shadeSpot)
 walkersLight.updateMatrixWorld()
 movingSun.multiplyMatrices(walkersLight.projectionMatrix,walkersLight.matrixWorldInverse)
 updateOwnShadow()
 for(let {actor,o,privateCast} of shadePairs){
   o.visible=false
   let group=actor
   if(!privateCast){
      while(group&&group!==S&&group.visible)group=group.parent
      if(group!==S)continue
   }else if(!ownReflection.visible)continue
   actor.getWorldPosition(edgeOfSun)
   if(edgeOfSun.distanceToSquared(c)>1350)continue
   o.visible=true
   o.geometry=actor.geometry
   o.matrix.copy(actor.matrixWorld)
   o.matrixWorldNeedsUpdate=true
 }
 const dest=R.getRenderTarget()
 R.setRenderTarget(cutouts)
 R.render(peopleShadows,walkersLight)
 R.setRenderTarget(dest)
}
// A first-person silhouette. Kept outside the view and its river reflection,
// so the camera never enters an avatar mesh.
// First person indoors. Clip the whole proxy in its vertex stage. The
// ordinary depth pass still sees the full posed figure at both windows.
const unseenBody=new T.ShaderMaterial({
 vertexShader:'void main(){gl_Position=vec4(2.,2.,2.,1.);}',
 fragmentShader:'void main(){gl_FragColor=vec4(0.);}',
 colorWrite:false,depthWrite:false
})
const ownReflection=new T.Group(),underRoof=new T.Group()
let underRoofWalk
function shadowInRoom(){
  if(!underRoofWalk){
    const old=seed
    underRoofWalk=animateFigure(underRoof,'ned',{room:true,h:1.745,shadowOnly:true})
    seed=old
  }
  if(underRoof.parent!==indoor.scene)indoor.scene.add(underRoof)
  underRoof.visible=!(room==='circle'&&journey.coda>=4)
  if(!underRoof.visible)return
  const walk=!!(!activity&&(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||keys.ArrowUp||keys.ArrowDown))
  const low=Number(crouch&&!activity),lean=!!(activity?.table&&activity.board?.position)
  const yawBody=lean?Math.atan2(x-activity.board.position.x,z-activity.board.position.z):yaw
  underRoof.position.set(x+.104*sin(yawBody),0,z+.104*cos(yawBody))
  underRoof.rotation.set(low*.24+(lean?.167:0),yawBody+Math.PI,0,'YXZ')
  underRoof.scale.set(1,1-low*.349-(lean?.056:0),1)
  underRoofWalk(moveTime,walk?1:0,0,0,lean?.85:.022+low*.43)
}
let ownWalk
function firstPersonShadow(){
 const old=seed
 ownWalk=animateFigure(ownReflection,'ned',{h:1.745,privateCast:true})
 seed=old
}
function updateOwnShadow(){
 const aloft=activity?.kind==='barn'&&activity.walk&&!activity.out
 const h=aloft?farmRise:height(x,z)
 ownReflection.visible=started&&(!activity||aloft)&&!room&&!rowTask&&bank(z)>-.58&&!journey.rest&&!dive
 if(!ownReflection.visible)return
 const walk=!!(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||keys.ArrowUp||keys.ArrowDown)
 ownReflection.position.set(x+.091*sin(yaw),Math.max(h,underfoot(x,z))-.031,z+.091*cos(yaw))
 const low=aloft?activity.duck:+crouch
 ownReflection.rotation.set(low*.247,yaw+Math.PI,0,'YXZ')
 ownReflection.scale.set(1,1-low*.359,1)
 ownWalk(aloft?activity.stride:moveTime,walk?1:0,0,0,.021+low*.497)
}
