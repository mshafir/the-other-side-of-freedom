// A hand-laced eye uses a small ring of line and eighteen turns of thread.
// See David Steel, The Elements and Practice of Rigging and Seamanship,
// 1794, pp. 93-94. The improvised flour patch is a story device.
function ropeEye(parent){
 const group=groupAt(parent)
 const parts=[]
 const ring=new T.TorusGeometry(.079,.0134,12,56)
 parts.push(bunch(ring,0x875839,0,0,0,1,1,1,0,HALF))
 const whipping=new T.TorusGeometry(.0187,.0049,6,14)
 for(let i=0;i<18;i++){
   let a=tau*i/18,r=.079+.001*sin(i*3)
   const stitch=bunch(whipping,i%3===1?0xd4a76f:0xb78852,0,0,0,1.13,1.09,1,0,0,.23)
   stitch.translate(0,r,0)
   stitch.rotateX(a)
   parts.push(stitch)
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.85})
 const loops=mesh(joinGeometry(parts),mat,group)
 loops.receiveShadow=loops.castShadow=true
 const hole=bit(group,coinShape,0x302116,0,0,0,.069,.008,.069)
 hole.rotation.z=-HALF
 return {group,mat}
}
function patching(sail){
 const root=groupAt(sail.boom)
 cable(sail.boom,[[0,.031,-.05],[0,.013,.519],[0,.018,1.92],[0,.023,3.14],[0,.051,5.59]],.036,0x977146,144)
 const patches=[]
 for(let i=0;i<3;i++){
    const knot=.643+1.301*i
    const eye=groupAt(root,0,.279,knot)
    const tie=groupAt(eye)
    const {group,mat}=ropeEye(eye)
    // The same sewn eye is visible from either side of the lowered sail.
    const reverse=group.clone()
    eye.add(reverse)
    group.position.x=.041;reverse.position.x=-.041
    const loose=groupAt(eye)
    cable(loose,[[.052,.023,.018],[.074,-.058,.043],[.091,-.148,.078],[.082,-.274,.029],[.12,-.381,-.055]],.0131,0xe6c08c,34)
    cable(loose,[[-.051,.023,.018],[-.097,-.068,.024],[-.116,-.159,.011],[-.065,-.254,-.057]],.0131,0xe6c08c,31)
    // A reef knot at the bottom of the bolt rope.
    let cord=[]
    for(let j=0;j<=29;j++){
      const t=tau*j/29
      cord.push([.073*sin(t),-.134+.156*cos(t),.054*cos(t+1.814)])
    }
    for(let sign of [1,-1]){
       cable(tie,cord.map(p=>[p[0]*sign,p[1],p[2]+.032*sign]),.0143,0xe1bc7e,56,true)
       cable(tie,[[sign*.066,-.108,.069],[sign*.112,-.144,.031],[sign*.093,-.132,-.039],[sign*.077,-.103,-.018],
         [sign*.109,-.091,.04],[sign*.126,-.129,.054],[sign*.124,-.188,.017],[sign*.133,-.234,-.058]],.0124,0xc8a066,64)
    }
    const cloth=groupAt(root,0,.097,knot)
    const patch=skin(cloth,(u,v)=>[0,v*.423,(u-.5)*.705],27,16,patchSkin(i))
    patches.push({eye,tie,mat,loose,patch,cloth,knot})
 }
 return workingSail(sail,root,patches)
}
function patchSkin(piece,reverse=false){
 const m=painted((g,w,h)=>{
    g.fillStyle='#dbc8a3';g.fillRect(0,0,w,h)
    fleck(g,w,h,4251)
    for(let i of [11,19,w-14,w-26]){
      g.fillStyle='#835639';g.fillRect(i,0,3,h)
    }
    g.strokeStyle='#6a4733b2';g.lineWidth=2;g.setLineDash([9,3])
    g.strokeRect(6,6,w-12,h-12)
    g.translate(.5*w,(.57-piece*.438)*h);g.scale(-1,1);g.rotate(.031-.03*piece)
    g.globalAlpha=reverse?.142:.621
    inscription(g,'N · Y',0,0,165,'#604328','bold')
    inscription(g,'FLOUR',0,h*.53,125,'#493220','bold')
    g.strokeStyle='#433025';g.setLineDash([]);g.lineWidth=8
    g.beginPath();g.arc(0,h*.23,243,0,tau);g.stroke()
 },648,411)
 return new T.MeshStandardMaterial({map:m,side:T.DoubleSide,roughness:.891,normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.382,.376)})
}

// A short live line from a moving eye on the cloth to the player's hand.
// The near end must stay registered to the grip as the boat rolls beneath it.
function playOut(parent,r=.012){
 const geometry=new T.CylinderGeometry(r,r,1,9,17,true)
 const material=new T.MeshStandardMaterial({map:texture('rough_linenDiffuse'),color:0xe9bc7b,roughness:.816})
 const line=mesh(geometry,material,parent),p=geometry.attributes.position,uv=geometry.attributes.uv
 const v=new V(),t=new V(),w=new V(),u=new V()
 line.frustumCulled=false
 const offset=new V(-.122,-.253,.188)
 function bend(A,B,sag=1){
   line.visible=true
   t.subVectors(B,A)
   const len=t.length()
   for(let j=0;j<=17;j++){
      let a=j/17
      v.copy(A).lerp(B,a).addScaledVector(offset,4*a*(1-a)*sag)
      t.subVectors(B,A).addScaledVector(offset,4*(1-2*a)*sag).normalize()
      u.crossVectors(up,t)
      if(u.lengthSq()<.0001)u.set(1,0,0)
      u.normalize()
      w.crossVectors(u,t).normalize()
      for(let k=0;k<=9;k++){
        let i=j*10+k
        const q=k/9*tau,c=r*sin(q),s=r*cos(q)
        p.setXYZ(i,v.x+c*u.x+s*w.x,v.y+c*u.y+s*w.y,v.z+c*u.z+s*w.z)
        uv.setXY(i,k/9-.54*a*len,a*len*8)
      }
   }
   p.needsUpdate=uv.needsUpdate=true
   geometry.computeVertexNormals()
 }
 material.side=T.DoubleSide
 return {line,bend}
}
// The sail, the glass and the coil share one right arm. Keep the
// return stroke alive if E comes up, the lull ends or the last eye ties.
function seamanHands(spy){
 const set=groupAt(C),hand=groupAt(set),fingers=makeFist(hand,'unclasp')
 const bridle=playOut(set,.013)
 fingers.userData.braced=.23
 const loose=groupAt(hand)
 cable(loose,[[0,.067,0],[.003,0,.006],[-.006,-.101,-.016],[.018,-.178,-.041],[.01,-.293,-.08]],.0137,0xddb983,45)
 const lens=spy.clone()
 lens.rotation.set(0,0,-HALF)
 // The finger-width section by the eyepiece is the one to hold.
 const grip=new V(.224,.068,0)
 lens.position.copy(grip).applyQuaternion(lens.quaternion).negate()
 hand.add(lens)
 // Look *through* the eyepiece during a raise. The metal rings and
 // end plugs in the distant prop are solid. Cut the same view ray
 // through all of them as the eye lines up, before the iris closes.
 const hole={value:new T.Vector4()}
 let cut=false
 function clearView(){
   cut=true
   const brass=new Map()
   // The hand wraps around the optical path. Clip it as well as the
   // tube, or the distant fingers show up inside the magnified image.
   hand.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshStandardMaterial)return
    if(!brass.has(o.material)){
       const m=o.material.clone()
       const key=o.material.customProgramCacheKey(),tailor=o.material.onBeforeCompile
       m.customProgramCacheKey=()=>'clear-eyepiece:'+key
       m.onBeforeCompile=(s,r)=>{
          tailor.call(m,s,r)
          s.uniforms.aperture=hole
          s.fragmentShader='uniform vec4 aperture;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
             #include <clipping_planes_fragment>
             vec2 lensAt=vViewPosition.xy*(aperture.z/vViewPosition.z);
             if(aperture.w>0.0&&distance(lensAt,aperture.xy)<aperture.w)discard;
          `)
       }
       brass.set(o.material,m)
    }
    o.material=brass.get(o.material)
   })
 }
 set.traverse(o=>{if(o.isMesh)o.castShadow=false})
 set.visible=false
 const end=new V(),fist=new V(),pos=new V(),near=new V(),at=new V()
 const stool=new V(.299,-.624,-.161),q=new T.Quaternion(),roll=new T.Quaternion(),face=new T.Quaternion()
 const turn=new T.Euler(0,0,0,'YXZ')
 function reef(a,dt){
    const pulling=a.step===3&&a.pulling&&a.hand<3
    const f=a.reef??={index:-1,reach:0,amount:0}
    if(pulling&&f.index!==a.hand){
       f.index=a.hand
       f.side=a.u<0?-1:1
    }
    if(!pulling&&!f.reach)return false
    const speed=pulling?1/.358:-1/.461
    f.reach=clamp(f.reach+speed*dt)
    const tie=a.hand>f.index
    f.amount+=clamp((tie?1:a.hold)-f.amount,-dt*1.54,dt*1.54)
    const p=a.art.stitches[f.index]
    const hold=smooth(f.reach)
    const draw=smooth((f.amount-.23)/.683)
    const grab=smooth((f.reach-.626)/.36)
    const open=tie?smooth((1-f.reach)/.314):1-grab
    const swing=sin(hold*PI)
    // Close on the hanging end, then draw it back and down. The
    // camera can turn freely after a knot has taken the strain.
    near.set(.094+.135*draw,-.114-.091*draw,-.539+.156*draw)
    hand.position.lerpVectors(stool,near,hold)
    hand.position.y+=.079*swing
    hand.rotation.set(-.691+.809*hold,.189,-.109-.105*hold+.16*draw,'YXZ')
    hand.userData.release(open)
    if(!tie&&f.reach>.57){
       end.set(f.side*.051,0,0)
       C.worldToLocal(p.eye.localToWorld(end))
       fist.set(.001,.055,0).applyQuaternion(hand.quaternion).add(hand.position)
       at.copy(end).add(pos.set(f.side*.046,-.147,0)).lerp(fist,smooth((f.reach-.57)/.364))
       bridle.bend(end,at,.162-.128*draw)
       p.loose.visible=false
       loose.visible=f.reach>.79
    }
    return f.reach>0
 }
 function looking(a,dt){
    if(!cut)clearView()
    const watch=a.step===4&&a.watchReady||a.step===5||a.step===6&&a.stay<.921
    const raise=a.zoom&&watch
    // Keep both lenses in the hand from their cradle to the eye.
    // A partial raise can reverse if the player quickly taps C twice.
    const t=a.step===4?a.stay-a.watchAt:4
    const target=raise?1:0
    if(a.scope==null)a.scope=0
    if(!watch)return false
    const reach=smooth((t-.036)/.492)
    const take=smooth((t-.439)/.172)
    const lift=smooth((t-.594)/.662)
    if(lift>.87)a.scope=clamp(a.scope+dt*(target?3.416:-2.893))
    const eye=smooth(a.scope)
    if(a.scope>=1)return false
    const bob=(prefs.still?0:.007)*sin(time*2.35)
    const u=Math.min(.264,C.aspect*.229)
    pos.set(u*(1-eye),(-.219+bob)*(1-eye),-.413+.224*eye)
    // Match the orientation of the cradle exactly until the fingers
    // close. The tube turns about its axis within the grasp.
    q.copy(C.quaternion).invert().multiply(spy.getWorldQuaternion(roll)).multiply(roll.setFromAxisAngle(frontG,HALF))
    near.copy(grip)
    C.worldToLocal(spy.localToWorld(near))
    hand.position.lerpVectors(stool,near,reach).lerp(pos,lift)
    hand.position.y+=.066*sin(PI*reach)+.036*sin(PI*lift)
    if(a.step===6)hand.position.lerp(stool,smooth((a.stay-.313)/.548))
    face.setFromEuler(turn.set(.63-.63*eye,-.576+(-HALF+.576)*eye,HALF))
    hand.quaternion.copy(q).slerp(face,lift)
    hand.userData.release(1-take)
    at.set(0,-.139,0).applyQuaternion(hand.quaternion).add(hand.position)
    hole.value.set(at.x,at.y,at.z,.0307*smooth((eye-.559)/.302))
    spy.visible=a.step===4&&t<.594
    lens.visible=!spy.visible
    return t>.017
 }
 function use(a,dt){
    hole.value.w=0
    bridle.line.visible=loose.visible=lens.visible=set.visible=false
    if(a.step>=7)return
    if(a.step===4&&a.watchReady||a.step===5||a.step===6&&a.scope!=null)set.visible=looking(a,dt)
    else if(a.reef||a.step===3)set.visible=reef(a,dt)
 }
 return {set,use}
}
