
// Under a windfall until the evening. Everything beyond the times and
// the concealment itself is a possible scene, including the ribbon.
// Offer two responses. A player can move into the other gap, or hold
// a spray of leaves steady until the man passes.
const dayCart=loadCart(false,hillside)
const hiddenMan={group:hiddenRider,bail:groupAt(hiddenRider),stride:0,mode:'walk',alert:0,lift:.16}
walkingLight(hiddenMan,2)
const twigHand=groupAt(woods),twigCuff=makeFist(twigHand)
const thornTwig=groupAt(leafRoof),thornWand=groupAt(hillside)
const sprigHold=new V(.017,.734,-.636)
const knotColour=new T.MeshStandardMaterial({map:texture('rough_linenDiffuse'),color:0x8a1c12,roughness:.865,side:T.DoubleSide})
const tagEnd=groupAt(trailRed)
bit(tagEnd,knobShape,knotColour,-.009,-.005,.003,.063,.047,.048)
bit(tagEnd,new T.TorusGeometry(.055,.012,9,22),knotColour,.018,.039,-.004,.651,.89,1.14).rotation.y=1.193
const ribbon=trailRed.children[0],clothHeld=ribbon.geometry.attributes.position
const foldRibbon=new Float32Array(clothHeld.array)
ribbon.material.roughness=.83
ribbon.material.normalMap=texture('rough_linennor_gl')
ribbon.material.normalScale=new T.Vector2(.256,.282)
function bloodRed(t,pull,breeze){
 for(let i=0;i<clothHeld.count;i++){
    const x=foldRibbon[3*i],y=foldRibbon[3*i+1],z=foldRibbon[3*i+2]
    const k=clamp(-y*2.01)
    let wave=sin(t*2.443+2.34*k)+.526*cos(4.17*t-4.75*k)+.23*sin(t*8.1+1.644*k)
    clothHeld.setXYZ(i,x+k*k*(.026*wave+pull*.081),y+.021*k*wave*wave,z+.045*k*wave-.08*k*breeze)
 }
 clothHeld.needsUpdate=true
 trailRed.rotation.z=.073*sin(t*2.36)-.075*pull
 trailRed.rotation.y=.173*cos(t*.917)+.238*pull
}
function windfallStems(o){
 const mats=[0x56422d,0x90704e,0x949073,0xad916a].map(c=>surface('bark_willow',c))
 const ash=new T.MeshStandardMaterial({color:0xb09869,map:texture('weathered_planksDiffuse'),roughness:.893,side:T.DoubleSide})
 let n=0
 function wood(points,r,tip,age=0,nodes){
    let path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
    const L=path.getLength(),count=nodes||Math.floor(L*5.644)+6,facets=r>.089?15:8
    const g=new T.TubeGeometry(path,count,1,facets,false)
    const v=g.attributes.position,uv=g.attributes.uv
    for(let j=0;j<=count;j++){
       const t=j/count,p=path.getPointAt(t)
       let size=tip+(r-tip)*Math.pow(1-t,1.1)
       for(let k=0;k<=facets;k++){
          let i=j*(facets+1)+k,q=k/facets*tau,stem=new V().fromBufferAttribute(v,i).sub(p)
          stem.multiplyScalar(size*(1+.095*sin(q*4+2*t)+.054*cos(q*11-3*t)+.053*cos(15*t+q*2)))
          if(j===count)p.y+=size*.008*cos(n+k)
          stem.add(p)
          uv.setXY(i,k/facets*Math.max(1,r*4),t*L*.876)
          v.setXYZ(i,stem.x,stem.y,stem.z)
       }
    }
    g.computeVertexNormals()
    const limb=mesh(g,mats[age%4],o)
    limb.receiveShadow=true;limb.castShadow=true
    if(tip>.017){
       let end=path.getPointAt(1)
       let chip=bit(o,coinShape,ash,end.x,end.y,end.z,tip*.98,.004,tip)
       chip.quaternion.setFromUnitVectors(up,path.getTangentAt(1))
    }
    n++
    return path
 }
 wood.combine=()=>{
    for(let m of mats.concat(ash))joinByMaterial(o,m)
 }
 return wood
}
function foliageFans(o,locations,small=false){
 const m=sprigs()
 m.color.setHex(small?0xe5e1a9:0xb9d4ad)
 const fronds=new T.InstancedMesh(leafTip(1),m,locations.length)
 let leaf=new T.Object3D()
 for(const [i,[u,y,v,rx,ry,rz,l]]of locations.entries()){
    leaf.position.set(u,y,v);leaf.rotation.set(rx,ry,rz,'XYZ')
    leaf.scale.set(l,l,l)
    leaf.updateMatrix()
    fronds.setMatrixAt(i,leaf.matrix)
    let tint=new T.Color(i%3===1?0xe0ed9e:0xccdab6)
    fronds.setColorAt(i,tint.multiplyScalar(.707+.24*cos(47.12*i)))
 }
 fronds.computeBoundingSphere()
 fronds.castShadow=fronds.receiveShadow=true
 o.add(fronds)
 return fronds
}
function overgrown(){
 const oldSeed=seed
 seed=73109
 const grow=windfallStems(leafRoof)
 const bud=windfallStems(brushScreen)
 const stem=windfallStems(thornTwig)
 const stick=windfallStems(thornWand)
 twigHand.visible=false
 let boughs=[],tips=[]
 // Root plate to the left, one large trunk and a naturally propped fork.
 grow([[-3.34,.637,.437],[-2.224,.23,-.816],[-.17,.159,-1.061],[1.874,.235,-1.007],[3.76,.033,-1.211],[6.186,.755,-.885]],.291,.094)
 grow([[-3.18,.36,.367],[-2.68,1.039,.62],[-1.342,1.474,.52],[.746,1.589,.336],[2.686,1.27,.47],[4.117,.029,.814]],.244,.058,1)
 grow([[-2.885,.431,.13],[-.55,.197,.86],[2.731,.136,.814],[4.182,.39,.172]],.254,.056,0)
 for(let i=0;i<21;i++){
    const a=i*2.427
    grow([[-2.67,.321,.404],[-2.934,.582+.474*sin(a),.546+.708*cos(a)],
      [-3.321,1.25+1.167*sin(a),.633+1.185*cos(a)],
      [-3.39+j(.64),1.194+1.41*sin(a+rand()*.31),.383+1.92*cos(a)]],.102+rand()*.074,.024,i%3)
 }
 for(let s of [-1,1]){
   for(let i=0;i<8;i++){
      const u=s*(1.52+.154*i),h=1.51+.57*rand()
      let b=grow([[u,.09,-1+j(.636)],[u+.209*s,.497,-1.114+j(.214)],
             [u-.38*s,h,-.898],[u-.76*s,h+rand()*.57,-.43]],.049,.012,i%3)
      for(let k=0;k<4;k++){
         const p=b.getPoint(.208+.211*k)
         boughs.push([p.x,p.y,p.z,j(.897),j(tau),j(.842),.776+rand()*.293])
      }
   }
 }
 for(let k=0;k<19;k++){
   let u=-2.491+k*.256,z=j(.327)
   let t=grow([[u+.273,1.36,.437],[u-.118,1.789,.142+z],[u+j(.773),1.69,-.617+z],[u+.339,1.268+j(.466),-1.096+z]],.038,.009,k)
   for(let i=0;i<4;i++){
      const p=t.getPoint(.18+.234*i)
      boughs.push([p.x,p.y,p.z,1.9+j(.619),j(tau),j(1.731),.737+rand()*.39])
   }
   for(let i=0;i<5;i++)boughs.push([u,.547+rand(),.843,1.024+j(1.3),j(tau),j(3),.672+rand()*.417])
 }
 for(let k=0;k<7;k++){
    let t=bud([[.06+j(.313),.068,0],[j(.336),.723,-.06],[j(.437),1.19,.05],[j(.842),1.626,-.034]],.021,.008,k)
    for(let i=0;i<2;i++){
       let a=t.getPoint(.31+i*.277)
       tips.push([a.x,a.y,a.z,.176+j(.571),j(tau),j(.572),.526+.197*rand()])
    }
 }
 // A thorn catches a loop, two inches to the left of the knot.
 grow([[-1.709,.073,-1.151],[-1.52,.391,-1.238],[-1.041,.806,-1.293],[-.852,.999,-1.247],[-.79,1.141,-1.301]],.026,.008,3)
 grow([[-1.422,.536,-1.265],[-1.188,.745,-1.202],[-1.182,.942,-1.306]],.015,.003,1)
 const loop=stem([[.301,.199,-.857],[.136,.433,-.737],[.041,.691,-.623],[-.264,.969,-.679],[-.352,1.224,-.631]],.021,.012,2)
 stem([[.062,.602,-.684],[.239,.896,-.576],[.426,1.257,-.725]],.019,.003,2)
 const tip=[]
 for(let i=0;i<6;i++){
   let p=loop.getPoint(.513+.084*i)
   tip.push([p.x,p.y+.196,p.z,.079,j(tau),.228+j(.183),.56])
 }
 for(let i=0;i<7;i++)tip.push([.381+j(.316),1.3+j(.307),-.662,.227,j(tau),-.53,.611])
 foliageFans(leafRoof,boughs)
 foliageFans(brushScreen,tips)
 foliageFans(thornTwig,tip,true)
 stick([[0,-.327,0],[.01,.066,0],[-.009,.542,.012],[.031,.791,.002],[0,1,0]],.018,.011,3)
 stick([[.023,.842,.003],[-.041,.966,-.004],[-.088,1.022,.019]],.012,.003,3)
 for(let item of [grow,bud,stem,stick])item.combine()
 for(let o of [thornWand,thornTwig,twigHand,trailRed])movingShadows(o)
 seed=oldSeed
}
overgrown()


function shelterSky(){
 const t=hideHour
 return [1.128-2.253*t,.207+1.342*sin(PI*t),-.362-.437*sin(t*PI)]
}
const inTheBushes=[
 ['rest','fly'],
 ['dayWind','dayLash','dayCheck','dayRed','dayWhom','dayGirl'],
 ['dayKnows','dayShift'],
 ['daySafe','dayLift','dayPromise','dayAgain'],
 ['daySun','daySit']
]
function shelterBegin(point=0){
 const [u,v]=daylightHide
 shelter={stage:0,mark:time,loss:0,sound:time,quiet:false,retries:0,moved:0,sprig:0,hard:0,car:u+17.07}
 hideHour=.013
 hillside.visible=trailRed.visible=hiddenRider.visible=true
 dayCart.gait=0;dayCart.speed=2.484;dayCart.s=0
 farmDog.visible=false
 hiddenMan.yaw=-HALF;hiddenMan.x=u+16.62;hiddenMan.z=v-7.41
 roadGrab(false)
 trailRed.position.set(-.92,.937,-1.272)
 journey.restAt=time;exposure=0
 keys={};crouch=true;yaw=.056;pitch=.081
 if(point>=1&&point<=4){
    shelter.stage=point
    hideHour=[.01,.334,.446,.507,.635][point]
    shelter.car=u-2.071;dayCart.speed=0
    hiddenMan.yaw=point===1?-HALF:point===2?.175:-.345
    hiddenMan.x=point<=2?u-1.54:u+1.384
    hiddenMan.z=point===1?v-7.43:v-2.811
    farmDog.visible=point===3
    x=u+(point===2?.767:-.717)
 }
 journey.underThorn=shelter.stage
 light()
}
function shelterHint(){
 const i=shelter.stage
 label(i<2?'A and D slide you along the log. Move to the right of the ribbon. Or hold E on a leafy branch for cover.':
   i<3?'Watch which way he goes. Slip into the other gap or hold the branch in front of you.':
   i===3?'Stay perfectly still as the dog passes.':'The lane is clear. E to crawl out.')
}
function roadGrab(show){
 twigHand.visible=show
 if(!show)thornTwig.position.set(0,0,0)
}
function shadeSpray(s,dt,d,stage){
 const [u,v]=daylightHide
 const h=leafRoof.position.y
 if(stage<3){
    const mouth=thornTwig.localToWorld(sprigHold.clone())
    if(!s.held)reach(mouth.x,mouth.y,mouth.z,.366,()=>{
        s.held=true;s.snapYaw=yaw;s.snapPitch=pitch
        rustle(2064,.391,.143,.027,-.13)
    })
 }
 if(!keys.KeyE&&!holding||stage>2)s.held=false
 s.sprig=clamp(s.sprig+(s.held?1.448:-2.836)*dt)
 const pull=smooth(s.sprig),w=clamp(x-u,-1.05,1.05)
 const bias=.045*sin(time*2.717)
 thornTwig.position.set((w*.987+.235)*pull,-.287*pull,.042*pull)
 thornTwig.rotation.set(.034*sin(time*1.862)+pull*.112,.08*pull,.079*bias+pull*.158)
 if(s.held&&s.sprig<1){
    const factor=smooth(pull)
    yaw=s.snapYaw*(1-factor)-.072*factor
    pitch=s.snapPitch*(1-factor)-.097*factor
 }
 brushScreen.rotation.z=.044*sin(3*time)
 brushScreen.position.x=w*.268*pull
 if(pull<=.001){roadGrab(false);return false}
 roadGrab(true)
 const target=thornTwig.localToWorld(sprigHold.clone())
 const r=new V(x+.16,h+.234,v-.311)
 twigHand.position.copy(r).lerp(target,smooth(pull*2.13))
 twigHand.rotation.set(.336*pull,.283-.162*pull,-.31-.116*pull)
 const elbow=new V(x+.361,h+.253,v+.066)
 elbow.sub(twigHand.position).applyQuaternion(twigHand.quaternion.clone().invert()).sub(twigCuff.position)
 twigCuff.scale.y=clamp(elbow.length()/.421,.771,1.862)
 twigCuff.quaternion.setFromUnitVectors(up,elbow.normalize())
 if(pull>.751&&Math.abs(d)>.53&&s.held){
    s.hard+=dt
    if(s.hard>.536){
       s.hard=0;s.held=false;s.sprig=.12
       cue('creak',.286,-.214,1.336)
       rustle(1936,.421,.213)
       if(!listening())say('dayNear')
       return false
    }
 }else s.hard=Math.max(0,s.hard-dt*2.11)
 return pull>.758
}
function stickMan(u,v,age,i,dt){
 const s=shelter,g=hiddenMan
 let a=s.car-.716,b=v-7.436,facing=-HALF
 const timeWalk=smooth((age-3.41)/7.442)
 const turn=smooth((age-6.376)/3.173)
 const from=u-1.537,to=u+1.387
 const hook=smooth((age-.375)/1.421)
 const draw=smooth((age-2.89)/1.2)
 const cross=smooth((age-3.851)/3.566)
 const retreat=smooth(age/5.36)
 let knee=0,seek=0,carry=0
 if(i===1){
    // Walk away from the stopped cart from the precise spot where
    // we left him. The spoken line can end between any two steps.
    const pause=smooth(age/1.54)
    a=from+(1-timeWalk)*((s.car-.716-from)*(1-pause)+pause*(-1+.329*sin(age*.391)))
    b=v-7.436+4.625*timeWalk
    knee=.17*timeWalk
    facing=-HALF+(HALF+.175)*smooth((age-.21)/3.723)
    if(age>10.58)facing+=.671*sin((age-10.58)*1.436)*.4*(1-smooth((age-11.88)/1.62))
 }else if(i===2){
    a=from+(to-from)*cross
    b=v-2.811-.971*sin(cross*PI)
    facing=.175+.99*sin(cross*PI)-cross*.52
    seek=hook*(1-draw);carry=draw
    knee=.17+.281*seek+.099*carry
 }else if(i===3){
    const leave=smooth((age-.452)/4.826)
    b=v-2.811-4.639*leave
    a=to-3.673*leave
    const down=smooth((age-7.57)/1.374)
    facing=-.345-2.137*turnToCart(age)+.9112*smooth((age-5.362)/1.441)
    carry=1-down;knee=.269-.17*leave-.099*down
 }else if(i===4){
    a=s.car-.215;b=v-7.45
    facing=-HALF
 }
 const speed=hypot(a-g.x,b-g.z)
 const pace=clamp(speed/Math.max(.001,dt))
 const aim=dt>0?clamp(normTurn(facing-g.yaw),-3.917*dt,3.917*dt):0
 g.stride+=Math.min(.16,speed)*g.pace.metres(speed/Math.max(.001,dt))
 g.yaw+=aim
 g.x=roadsideBoy.x=a;g.z=roadsideBoy.z=b
 const y=height(a,b)
 hiddenRider.position.set(a,y-.019,b)
 hiddenRider.rotation.y=g.yaw
 g.lift=.153+seek*.626+.378*carry
 const talk=roleOf(voiceId)==='scout'
 g.pace(g.stride,pace,clamp(normTurn(Math.atan2(u-.92-a,v-1.272-b)-g.yaw),-.49,.49)*(1-carry),talk,knee)
 const swing=.043*sin(g.stride)*pace
 const fwd=.236+swing+.161*seek+.167*carry
 const wrist=1.067+.021*cos(time*1.861)-.061*seek+.071*carry
 g.bail.position.set(.384-.146*seek,wrist,fwd)
 g.bail.rotation.set(.445+seek*.317,.035+.162*swing,.167-.31*seek,'ZXY')
 g.axis.set(.955,.061+.261*seek,.069).normalize()
 g.bend()
 const grip=g.bail.getWorldPosition(new V())
 const top=hideView.localToWorld(new V(-.92,.937,-1.272))
 const nearEnd=grip.clone().add(new V(.357*cos(g.yaw)+.984*sin(g.yaw),.191+swing,.984*cos(g.yaw)-.357*sin(g.yaw)))
 const seekTip=nearEnd.clone()
 const hookEnd=grip.clone().add(new V(.581-.183*carry,.947-.561*carry,.244+.164*carry))
 if(i<=1||i===4)seekTip.copy(hookEnd)
 if(i===2){
    seekTip.copy(hookEnd).lerp(top,hook)
    nearEnd.y+=.451-.416*cross
    seekTip.lerp(nearEnd,draw)
 }
 if(i===3){seekTip.y+=.035;seekTip.lerp(hookEnd,retreat)}
 const axis=seekTip.clone().sub(grip)
 thornWand.position.copy(grip)
 thornWand.scale.y=clamp(axis.length(),1.04,1.327)
 thornWand.quaternion.setFromUnitVectors(up,axis.normalize())
 const resting=i<2||i===2&&age<1.784
 if(!resting){
    const end=thornWand.localToWorld(new V(.002,.995,-.004))
    let v=hideView.worldToLocal(end)
    trailRed.position.copy(v)
    if(i===2&&age>1.892&&!s.tear){
       s.tear=true
       rustle(3251,.36,.159,.03,-.276)
       rustle(686,.123,.136,.101,-.21)
       if(s.sprig>.35&&!listening())converse('dayBroke')
    }
 }else trailRed.position.set(-.92,.937,-1.272)
 trailRed.visible=!(i===3&&age>6.716||i===4)
 bloodRed(time,clamp(pace+seek),carry)
 if(time>s.sound){
    if(pace>.1)rustle(390,.341,.112,0,soundPlace(a,b))
    s.sound=time+(pace>.2?.443:.913)
 }
 function turnToCart(age){return smooth((age-.121)/1.283)}
}


function shelterView(dt){
 action=null
 const s=shelter,[u,v]=daylightHide,i=s.stage,age=time-s.mark
 const advance=next=>{
   speech(...inTheBushes[next])
   s.mark=time;s.stage=next;exposure=0;s.moved=0
   journey.underThorn=next
   saveWalk(true)
 }
 const dir=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 const before=x
 x=clamp(x+dir*dt*.923,u-1.19,u+1.19)
 z=v-.03;yaw=clamp(normTurn(yaw),-1.663,1.663);pitch=clamp(pitch,-.677,.711)
 const walk=abs(x-before)
 const low=shadeSpray(s,dt,dir,i)
 C.position.set(x,leafRoof.position.y+.751+.011*sin(time*3.2)-.077*s.sprig,z)
 C.rotation.set(pitch,yaw,0)
 const pace=i===0?Math.min(2.55,Math.sqrt(Math.max(.024,(s.car-u+2.071)*5.6))):i===4?2.067:0
 const stop=i===0?u-2.071:i===4?u-126:s.car
 dayCart.glance=i===1||i===2||i===3?.979:0
 s.car=rollNightCart(dayCart,s.car,()=>v-9.822,dt,pace,stop)
 if(i<4&&age>11&&s.car>u-.6)s.car=u-2.071
 stickMan(u,v,age,i,dt)
 let atRisk=false,msg=''
 if(i===0){
   if(age>6.862&&!listening()&&(dayCart.speed<.13||age>10))advance(1)
 }else if(i===1){
   if(age>6.16){
      const obscured=x>u+.38||low
      if(!obscured&&(age>8.76||s.retries))msg='D   ·   Slip to the right'
      atRisk=age>11.663&&!obscured
   }
   if(age>13.67&&!listening()&&!atRisk)advance(2)
 }else if(i===2){
   if(x>=u-.32&&!low){
      if(age>6.141||s.retries)msg='A   ·   Slip to the left'
      atRisk=age>8.89
   }
   if(age>11.116&&!listening()&&!atRisk){
      advance(3)
      farmDog.visible=true
   }
 }else if(i===3){
    // He's coming along the track well before the man whistles for him.
    const t=age-5.9
    const da=u+13.7-1.423*t
    const db=v-2.213-6*(1-smooth(t/8.937))-5.532*smooth((t-11.37)/3.674)+.439*cos(t)
    farmDog.position.set(da,height(da,db)-.018,db)
    farmDog.rotation.y=-HALF+.411*cos(t*.6)
    const sniff=smooth(1-abs(da-u)/4.737)
    dogPace(t*10.132,.968,.559*sniff,0,.17+.487*sniff)
    if(t>4.1&&!s.whistled){
       s.whistled=true
       dogWhistle()
       if(!journey.greeted)barkDog(da,db)
       converse('dayDog',journey.greeted?'dayAway':journey.jail>=3?'dayWhistle':'dayStill')
    }
    if(t>5.97&&t<11.959)atRisk=walk>.001&&!journey.kits.dog&&!journey.greeted
    if(t>12.451&&!s.back){
       s.back=true
       if(!listening())say(journey.greeted?'dayBreath':'dayPot')
    }
    if(t>13.836&&!listening()){
       advance(4);farmDog.visible=false
    }
 }else{
    if(age>3.684)action=()=>{
       hillside.visible=false;roadGrab(false)
       $("shade").style.boxShadow="";$("stance").textContent=""
       journey.rest=false;delete journey.restAt;delete journey.underThorn
       fade("Seven that evening   ·   The salt meadows",()=>{
         phase=3;resumeTrail();speech('smell');saveWalk(true)
         label('Keep near the road. The water is on your right.')
       })
    }
    if(age>4.433&&!listening())msg='E   ·   Leave at seven that evening'
 }
 if(atRisk){
   exposure+=dt*(i===3?1.31:.728)
   if(walk>.015&&i<3)exposure-=dt*.48
 }else exposure=Math.max(0,exposure-dt*1.4)
 if(walk>0&&time>s.moved){
   s.moved=time+.333;rustle(1581,.32,.136)
 }
 $('stance').textContent=msg
 $('shade').style.boxShadow=exposure?'inset 0 0 121px rgba(201,93,32,'+exposure*.84+')':''
 if(exposure>=1){
   exposure=0;s.retries++;caught++
   s.mark=time+(i===3?-9:i===2?-3:-5);s.whistled=false;s.tear=false
   s.held=false;s.sprig=0
   if(i===1)x=u-.756
   if(i===2)x=u+.873
   label(i===3?'The dog heard you. Stay still.':'Back under the branches. Move away from him or draw the leaves over you.')
   impact(116)
 }
 // The opening and final stretches compress most of the fourteen hours.
 // Let the sun reach the west only after both searches and the dog.
 const target=i===0?.008+.311*smooth(age/9.83):
    i===1?.334+.112*smooth(age/17):
    i===2?.446+.061*smooth(age/11):
    i===3?.507+.128*smooth(age/20):
    .635+.365*smooth(age/7.78)
 const advanceTime=Math.max(hideHour,target)
 if(advanceTime>hideHour+.0024){
    hideHour=advanceTime
    night=.031+.25*(1-smooth(hideHour/.302))+.449*smooth((hideHour-.652)/.348)
    light()
 }
}

