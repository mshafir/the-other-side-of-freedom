
// The rim and the water have different motion. Turn the bucket forward
// and stop the arm, the water keeps moving. Position each drop on a
// ballistic arc from the rim to a patch of matting or the earth.
const alarmHands=[-1,1].map(s=>{
 const hand=groupAt(S)
 hand.visible=false;hand.scale.x=s
 const cuff=makeFist(hand,s<0?'palm':'unclasp')
 hand.traverse(o=>o.castShadow=false)
 return {hand,cuff,s}
})
function handOnPail(i,point,turn){
 const {hand,cuff,s}=alarmHands[i]
 hand.visible=true;hand.position.copy(point)
 hand.quaternion.copy(turn)
 const back=new V((s<0?.353:.454)*s,-.445,.149).applyQuaternion(C.quaternion).add(C.position)
 back.sub(point).applyQuaternion(hand.quaternion.clone().invert())
 back.x*=s;back.sub(cuff.position)
 cuff.quaternion.setFromUnitVectors(up,back.clone().normalize())
 cuff.scale.y=Math.max(.861,(back.length()+.131)/.457)
}
const wetCurtain=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({
  color:0xb2c9d1,roughness:.084,metalness:.09,transparent:true,opacity:.468,depthWrite:false
}),200)
S.add(wetCurtain);wetCurtain.visible=false;wetCurtain.frustumCulled=false

// A short curling sheet stretches between the lip and its faster edge.
// Its surface and the separate droplets below share a release point, time,
// velocity, and gravity. Break the sheet into rivulets as the arc opens.
const wetRush=(()=>{
 const mat=new T.ShaderMaterial({
    uniforms:{lip:{value:new V()},tail:{value:new V()},speed:{value:new V()},across:{value:new V()},stage:{value:new T.Vector3()}},
    side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 along,normalFlow,viewFlow;
      uniform vec3 lip,tail,speed,across,stage;
      void main(){
        float clock=stage.x,life=stage.y,duration=stage.z;
        float side=uv.x*2.-1.;
        float lead=sin(side*17.513)*.0047+.009*sin(side*6.51);
        float a=max(.0,clock-duration);
        float b=max(a,min(life,clock+lead-.022*side*side));
        float t=mix(a,b,uv.y),k=t/life,f=(clock-t)/duration;
        vec3 arrow=speed-vec3(0.,9.81*t,0.);
        vec3 vertical=normalize(cross(arrow,across));
        float flap=sin(t*62.+side*3.+f*4.);
        float w=(.119+.236*k+sin(side*2.+k*6.3)*.014)*(.71+.42*sin(3.14*clamp(f,.0,1.)));
        float ripple=sin(side*23.+f*5.+flap)*.018+cos(k*14.+side*8.-f*6.)*.027;
        float offset=w*.426*(side*side-.326)+(.019+.015*sin(11.*side))*flap+ripple*(.161+k*.68);
        vec3 p=lip+tail*(1.-smoothstep(.0,.23,t))+t*speed-vec3(0.,4.905*t*t,0.)+side*w*across+vertical*offset;
        normalFlow=normalize(vertical+across*(-side*.63-ripple*4.5-.14*flap)+normalize(arrow)*(.13*sin(f*24.+side*3.)-.13));
        viewFlow=cameraPosition-p;
        along=vec3(side,k,f);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:heatWave+`
      varying vec3 along,normalFlow,viewFlow;
      void main(){
        float side=along.x,age=along.y,f=along.z;
        float a=boil(vec3(side*9.,f*3.,age*10.));
        float c=boil(vec3(side*33.,f*8.+a,age*17.));
        float r=abs(side);
        float band=1.-smoothstep(.69,1.,r+.16*(.45-a));
        float front=1.-smoothstep(.22,.68,abs(f-.457)+c*.121);
        float dark=(.74*a+.26*c)*.95;
        float tear=front*band-(age*.704+.311)*dark;
        float alpha=smoothstep(-.116,.175,tear)*(1.-.24*age);
        if(alpha<.016)discard;
        vec3 v=normalize(viewFlow);
        vec3 n=normalize(normalFlow+vec3(.25*c,.22*a,.16*c-.09));
        float glancing=pow(1.-abs(dot(v,n)),3.);
        vec3 sky=reflect(-v,n);
        float sun=pow(max(0.,dot(sky,normalize(vec3(.3,.8,.5)))),47.);
        vec3 rgb=mix(vec3(.124,.207,.236),vec3(.631,.696,.723),smoothstep(-.11,.89,sky.y));
        float froth=smoothstep(.51,.86,dark+age*.214+.11*r)*(.42+.58*c);
        rgb=mix(rgb,vec3(.918,.871,.714)*1.19,froth);
        rgb+=glancing*.413+sun*3.17+max(.0,c-.656)*.919;
        gl_FragColor=vec4(rgb,alpha*(.38+.369*glancing+.43*froth));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
 })
 const o=mesh(new T.PlaneGeometry(1,1,31,29),mat)
 o.castShadow=o.receiveShadow=o.frustumCulled=o.visible=false
 o.renderOrder=4
 return o
})()
const splashSpan=.173
function startWater(shot,pail){
 const from=new V(0,-.189,-.119).applyQuaternion(pail.quaternion).add(pail.position)
 const life=.154+.065*from.distanceTo(shot.goal)
 const vel=shot.goal.clone().sub(from).multiplyScalar(1/life)
 vel.y+=life*4.905
 const right=new V(-vel.z,0,vel.x).normalize()
 Object.assign(shot,{from,vel,life,right})
 const {lip,across,speed}=wetRush.material.uniforms
 lip.value.copy(from);speed.value.copy(vel);across.value.copy(right)
 wetRush.material.uniforms.tail.value.set(0,0,0)
}
const puddleBase=painted((g,w,h)=>{
 g.clearRect(0,0,w,h)
 for(let i=0;i<381;i++){
    const a=2.149*i,r=(i/381)**.746*.379
    g.fillStyle=i%3?'#aba486b7':'#85817ac0'
    g.beginPath();g.arc((.5+r*cos(a))*w,(.5+r*sin(a))*h,1.2+(.11-r*.25)*(sin(i*4.71)*.41+.573)*w,0,tau);g.fill()
 }
 fleck(g,w,h,1426)
})
const wetPatches=Array.from({length:8},()=>{
 const shape=new T.PlaneGeometry(1,1,11,11)
 const o=mesh(shape,new T.MeshStandardMaterial({color:0x524431,map:puddleBase,transparent:true,roughness:.241,metalness:.108,depthWrite:false}))
 o.receiveShadow=true;o.visible=false
 return o
})
function splashDown(b,q){
 const m=wetPatches[b.sent%wetPatches.length]
 const p=m.geometry.attributes.position,uv=m.geometry.attributes.uv
 const span=.962+.536*(.5+.49*sin(b.sent*9.26))
 for(let i=0;i<p.count;i++){
    const u=q.x+(uv.getX(i)-.5)*span,v=q.z+(.5-uv.getY(i))*span
    p.setXYZ(i,u,height(u,v)+.032+.0003*(b.sent%8),v)
 }
 p.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere()
 m.visible=true;m.born=time
}
// The leading edge is already in flight. Feed the last of the
// water from the moving lip even when Boston turns mid-throw.
function waterTail(shot,parcel,now){
 const t=wetRush.material.uniforms.tail.value
 if(parcel&&now<splashSpan)t.set(0,-.189,-.119).applyQuaternion(parcel.quaternion).add(parcel.position).sub(shot.from)
 return t
}
function throwingDrops(b,dt){
 const shot=b.shot
 wetRush.visible=wetCurtain.visible=!!shot&&time>=shot.start
 if(!wetCurtain.visible)return
 if(!shot.from)startWater(shot,b.held)
 const {from,vel,goal,life,start,right}=shot
 const now=time-start
 const trail=waterTail(shot,b.held,now)
 wetRush.visible=now>0&&now<life+splashSpan
 if(wetRush.visible)wetRush.material.uniforms.stage.value.set(now,life,splashSpan)
 let count=0
 for(let i=0;i<200;i++){
    const f=sin(i*7.73),g=cos(i*41.13),m=.5+.49*sin(i*72.89)
    const r=.0028+m*.0068,t=now-splashSpan*(i/200)
    if(t<0)continue
    let a=Math.min(life,t)
    const h=vel.y-9.81*a,k=a/life,z=.019+.211*k
    const side=z*f,sweep=z*g
    const pos=dummy.position.copy(from).addScaledVector(vel,a)
    if(t<life){
       pos.addScaledVector(trail,1-smooth(a/.23))
       pos.addScaledVector(right,(.126+.312*k)*f)
       pos.y+=.046*f*f+g*(.017+k*.093)-4.905*a*a
       dummy.scale.set(r,r*(3.99-2.48*k),r)
       dummy.quaternion.setFromUnitVectors(up,new V(vel.x,h,vel.z).normalize())
    }else{
       let d=t-life
       pos.copy(goal)
       pos.x+=side+1.61*d*f;pos.z+=sweep+1.87*d*g
       pos.y+=d*(.513+2.11*m)-4.905*d*d
       dummy.scale.set(r*.86,r*2.79,r*.79)
       dummy.quaternion.setFromUnitVectors(up,new V(f,.7+m-d*5,g).normalize())
       if(d>.391||pos.y<height(pos.x,pos.z))continue
    }
    dummy.updateMatrix()
    wetCurtain.setMatrixAt(count++,dummy.matrix)
    const l=g*.31+.91
    wetCurtain.setColorAt(count-1,new T.Color(l*.911,l,l*1.026))
 }
 wetCurtain.count=count
 wetCurtain.instanceMatrix.needsUpdate=true
 if(count)wetCurtain.instanceColor.needsUpdate=true
 if(now>=life&& !shot.landed){
    shot.landed=true
    splashDown(b,goal)
    onTheFire(b,shot)
 }
 if(now>life+.71)b.shot=null
}
function targetOfThrow(b){
 const sight=new V(0,0,-1).applyQuaternion(C.quaternion)
 let winner=null,best=Infinity,above=false
 const reach=2.986+1.57*b.pull
 for(let [i,fire]of hotSpots.entries()){
    if(b.left[i]<=0||b.heat[i]<.15)continue
    const aim=fire.at.clone().sub(C.position)
    const d=aim.dot(sight)
    if(d<.17)continue
    const miss=aim.addScaledVector(sight,-d)
    const error=hypot(miss.x,miss.z,miss.y*(i===3?1.23:.804))
    if(d>reach){if(error<.521)above=true;continue}
    if(error<best&&error<(i===3?.281:.346)+d*.051){
       best=error;winner=i
    }
 }
 const hidden=winner===3&&!crouch
 if(hidden)winner=null
 const spot=winner!=null?hotSpots[winner].at.clone():C.position.clone().addScaledVector(sight,reach)
 if(winner==null){
    const d=dist(spot.x,spot.z)
    if(sight.y<-.45)spot.copy(C.position).addScaledVector(sight,Math.min(reach,(crouch?.888:1.564)/-sight.y))
    spot.y=height(spot.x,spot.z)+.02
    if(hidden)spot.set(barrowX-.562,barrowY+.537,barrowZ-.232)
 }
 return {spot,winner,hidden,above}
}
function beginPour(b){
 const {spot,winner,hidden,above}=targetOfThrow(b)
 b.shot={start:time+.337,goal:spot,winner,hidden,above,landed:false}
 b.fling=time;b.charging=false;b.sent++
 cue(alternateCue('splash',5),.362,.083,1.189,.285)
}
function raiseWater(b){
 const parcel=b.held
 const point=parcel.position
 const elapsedArm=clamp(time-b.lastArm,0,.136)
 b.lastArm=time
 const nearTrade=p=>{
    const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
    // A person can change their mind before the grip locks. Do not
    // let the other party follow a retreating player out of the line.
    if((x-b.nearX)*dx+(z-b.nearZ)*dz>d*.129)return false
    return d<.204||d<.683&&(sin(yaw)*dx+cos(yaw)*dz)>.114*d
 }
 // Both sides close the distance. Until the fingers close Perry still
 // carries the pail and can bring it over without pulling Boston's wrist.
 const across=new V(1,0,0).applyAxisAngle(up,yaw)
 const reverse=new T.Quaternion().setFromAxisAngle(up,PI)
 if(b.taking){
    // A bail is a line, not an arrow. Either end can come to the
    // thumb. Choose it just once. Switching it as the pail rotates
    // through 90 degrees would spin the wrist half a turn in a frame.
    if(b.end==null)b.end=new V(1,0,0).applyQuaternion(parcel.quaternion).dot(across)<0?-1:1
    const close=nearTrade(point)
    if(!close&&(b.close>.034||time-b.reached>1.12))b.stopTaking=true
    b.close=clamp(b.close+(b.stopTaking?-1:close?1:0)*elapsedArm/.319)
    if(b.stopTaking&&b.close<=0){
       b.held=null;b.passing=parcel;b.taking=false
       for(let o of alarmHands)o.hand.visible=false
       return
    }
    if(b.close>=1){
       b.taking=false;b.lift=time;b.nextPail=time+.283
       b.offered.copy(point);b.offeredTurn.copy(parcel.quaternion)
       if(b.end<0)b.offeredTurn.multiply(reverse)
    }
 }
 const lift=smooth((time-b.lift)/.411)
 if(b.toLine!=null){
    if(!b.returned)b.returned=across.x<0?reverse:new T.Quaternion()
    const close=nearTrade(bucketPost)
    if(!close&&b.pass<.39&&(b.pass>.014||time-b.toLine>.988))b.stopGiving=true
    b.pass=Math.max(0,b.pass+elapsedArm*(b.stopGiving?-1:close||b.pass>=.39?1:0))
    if(b.stopGiving&&!b.pass)b.toLine=null
 }
 const returning=b.toLine!=null
 const handOff=returning?smooth(b.pass/.39):0
 const leave=returning?smooth((b.pass-.39)/.31):0
 const elapsed=time-b.fling
 const heave=smooth(elapsed/.407)*(1-smooth((elapsed-.531)/.46))
 const draw=b.pull*(1-smooth(elapsed/.349))
 const lurch=sin(moveTime)*.012,side=cos(time*1.647)*.006
 const angle=-1.744*heave+.126*draw
 // The head can turn before the weight follows. Let the bucket
 // swing toward level and stay below the eyes when looking up.
 const rate=elapsedArm*3.077
 b.heldSlope+=clamp(clamp(-pitch,.155,1.22)-b.heldSlope,-rate,rate)
 b.high+=clamp(Math.max(0,pitch+.155)-b.high,-rate,rate)
 const slope=b.heldSlope-b.high
 const carry=new T.Quaternion().setFromEuler(new T.Euler(pitch-b.high,yaw,0,'YXZ'))
 // The right hand stays over the middle of the bail. Tip the bottom
 // toward the chest and a little to port, then let the water go.
 if(!b.taking){
    point.set(.102+.047*draw+.061*heave+side,-.104+.016*draw-.071*heave+lurch,-.482+.059*draw-.249*heave)
    point.applyQuaternion(carry).add(C.position)
    if(lift<1){
       // Once Perry has let go a step backwards takes the bucket along.
       b.offered.sub(C.position).clampLength(0,.677).add(C.position)
       point.lerp(b.offered,1-lift)
    }
    if(handOff)point.lerp(bucketPost,handOff)
    parcel.rotation.set(pitch+slope-b.heldSlope*.714*heave+angle,yaw+.068+.038*sin(moveTime*.67),-.006+.051*cos(time*1.772),'YXZ')
    if(lift<1)parcel.quaternion.slerp(b.offeredTurn,1-lift)
    if(handOff)parcel.quaternion.slerp(b.returned,handOff)
 }
 parcel.water.visible=elapsed<.301
 parcel.water.rotation.set(-slope*.021-.736*heave,0,-.037*cos(moveTime*.79))
 parcel.water.position.y=-.223-.056*heave+.006*sin(time*8)
 const reach=b.taking?smooth(b.close):1-leave
 const grip=new T.Quaternion().setFromEuler(new T.Euler(.16+.196*draw-.334*heave,.062,HALF,'YXZ')).premultiply(carry)
 // Turn about the bail's own axis, including when it comes in obliquely.
 const axis=new V(1,0,0).applyQuaternion(parcel.quaternion)
 const target=new V(1,0,0).applyQuaternion(C.quaternion)
 if(b.taking&&b.end<0)axis.negate()
 grip.premultiply(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(target,axis),reach))
 const bailPoint=new V(.306,-.479,-.249).applyQuaternion(C.quaternion).add(C.position).lerp(point,reach)
 alarmHands[1].hand.userData.release(1-smooth((reach-.68)/.32))
 handOnPail(1,bailPoint,grip)
 // Start with an open palm coming up under the left side. The bucket
 // rolls over that support. Only the pressing heel follows the bottom.
 const press=smooth((time-b.lift-.051)/.312)*(returning?1-smooth(b.pass/.256):1)
 if(press>0){
    const palm=new V(-.151+.015*heave,-.352-.076*heave,.024).applyQuaternion(parcel.quaternion).add(point)
    palm.lerp(new V(-.251,-.548,-.22).applyQuaternion(C.quaternion).add(C.position),1-press)
    const wrist=new T.Quaternion().setFromEuler(new T.Euler(.153+.149*heave,-.298-.513*heave,.326+.118*heave,'YXZ')).premultiply(carry)
    alarmHands[0].cuff.userData.braced=1
    handOnPail(0,palm,wrist)
 }else alarmHands[0].hand.visible=false
 if(leave>=1)returnPail(b,parcel)
}
function returnPail(b,parcel){
   b.emptying=parcel;parcel.progress=0;b.handedOff=parcel.position.clone()
   b.held=null;b.toLine=null
   for(let o of alarmHands)o.hand.visible=false
}

