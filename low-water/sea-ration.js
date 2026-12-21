
// A ship's biscuit sized to the Greenwich example (15 by 135 mm) and a
// pewter pint mug with a New York fillet. King's account specifies bread
// and water. The service, utensils and small action of wetting the bread
// are imagined. The part Boston takes really breaks off the top biscuit.
function divideBiscuit(host,map,bitten){
 const seed0=seed;seed=bitten?6871:9654
 const piece=groupAt(host)
 const far=groupAt(host)
 const pieces=[far,piece]
 const m=54,n=30
 const grain=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.00041,roughness:.943,vertexColors:true,side:T.DoubleSide})
 const grainEdge=new T.MeshLambertMaterial({color:0xe5bf84,side:T.DoubleSide,map})
 function axis(i){
    const across=(i/m-.5)*2
    const half=Math.sqrt(1-across*across)
    let swell=1+.017*sin(i*.79)+.018*cos(i*.21)+.007*cos(i*4.174)
    const x=.0675*across*swell
    const edge=.067*half*swell
    const z=edge*(.458-.38*across+.023*cos(i*83.27)+.057*sin(i*4.13))
    return [x,edge,z]
 }
 function pressed(x,z){
    let u=x/.021,v=z/.021
    return smooth(1-hypot(u-Math.round(u),v-Math.round(v))*5.27)
 }
 for(let [side,o]of pieces.entries()){
    const pos=[],faces=[],tones=[],uv=[],c=new T.Color(0xffe7bb)
    for(let bottom of [0,1]){
       for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
          const [x,d,tear]=axis(i)
          const z=side?tear+(d-tear)*j/n:-d+(tear+d)*j/n
          const browning=smooth((hypot(x,z)-.055)*86)
          const rise=.0074+.0005*cos(z*213+x*83)+.000241*sin(253*x-313*z)
          const f=pressed(x,z)
          const y=bottom?-.0069:rise-.0039*f-.0017*browning
          const light=.964+.107*sin(z*49.3+x*32)+jitter()-.532*f-.19*browning
          const k=pos.length/3
          pos.push(x,y,z)
          uv.push(.5+x/.14,.5+z/.14)
          tones.push(c.r*light,c.g*light*(1-.139*browning),c.b*light*(1-.237*browning))
          if(i&&j){
             if(bottom)faces.push(k-n-2,k-1,k,k,k-n-1,k-n-2)
             else faces.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
          }
       }
    }
    function jitter(){return j(.068)}
    const back=(m+1)*(n+1)
    for(let i=0;i<m;i++)for(let k of [0,n]){
       const a=i*(n+1)+k,b=a+n+1
       faces.push(a,a+back,b,b,b+back,a+back)
    }
    const geo=new T.BufferGeometry()
    geo.setIndex(faces)
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(tones,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals()
    const baked=mesh(geo,grain,o)
    baked.castShadow=baked.receiveShadow=true
    // The broken crumb is lighter than either baked surface.
    const inside=skin(o,(u,v)=>{
       const [x,d,z]=axis(Math.round(u*m))
       return [x,(v-.5)*.0133,z+(side?-.00041:.00041)+.00023*cos(14113*u-16*v)]
    },m,6,grainEdge)
    inside.castShadow=false
 }
 seed=seed0
 return {piece,far}
}

function rationMug(meal){
 const cup=groupAt(meal,-.184,.036,.067)
 const metal=new T.MeshStandardMaterial({
   color:0x958b7e,metalness:.336,roughness:.404,side:T.DoubleSide,
   roughnessMap:texture('worn_plaster_wallDiffuse'),
   normalMap:texture('worn_plaster_wallnor_gl'),normalScale:new T.Vector2(.044,.046)
 })
 const form=[[0,0],[.0435,0],[.046,.001],[.046,.004],[.0447,.006],[.044,.009],
   [.046,.011],[.046,.012],[.044,.013],[.041,.072],[.04,.085],
   [.0415,.087],[.042,.09],[.0417,.092],[.0406,.093],[.04,.094],
   [.04,.114],[.0415,.119],[.041,.1208],[.039,.121],[.0376,.119],[.0376,.092],[.038,.083],[.042,.013],[.039,.008],[0,.008]]
 const shell=vessel(form,78)
 const p=shell.attributes.position
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const a=Math.atan2(x,z)
    const d=1+.009*sin(a*3.02+y*36)-.033*smooth(1-hypot((a+1.34)*3.45,(y-.067)*42))
    p.setXYZ(i,x*d,y*(1+.003*sin(a*5.65)),z*d)
 }
 shell.computeVertexNormals()
 bit(cup,shell,metal,0,0,0,1,1,1)
 const handle=spoolCable(cup,[[.037,.105,0],[.054,.11,0],[.071,.103,0],[.082,.085,0],[.079,.065,0],[.062,.039,0],[.043,.029,0]],.0059,metal,40)
 handle.scale.z=1.411
 for(let h of [.029,.104]){
    bit(cup,knobShape,metal,.042,h,0,.0081,.0093,.0092)
 }
 const water=skin(cup,(u,v)=>[.03861*v*sin(tau*u),.1,.03861*v*cos(tau*u)],56,13,
   new T.MeshStandardMaterial({color:0x6c7978,metalness:.296,roughness:.182,side:T.DoubleSide}))
 water.castShadow=false
 const line=water.geometry.attributes.position,uv=water.geometry.attributes.uv
 function surfaceHeight(level,gravity,swirl){
    const h=level,y=Math.max(.368,gravity.y),xShift=gravity.x/y,zShift=gravity.z/y
    const centre=Math.min(h,.118-.039*abs(hypot(xShift,zShift)))
    for(let i=0;i<line.count;i++){
       const u=line.getX(i),v=line.getZ(i)
       const r=uv.getY(i)
       const ripple=.0016*r**11+(.00027+swirl*.00164)*(sin(time*11-u*121)+cos(time*14-v*133))
       line.setY(i,Math.max(.009,centre-xShift*u-zShift*v+ripple))
    }
    line.needsUpdate=true
    water.geometry.computeVertexNormals()
 }
 const shadow=softSpot(meal,cup.position.x,cup.position.z,.169,.18,.035,.928)
 return {cup,surfaceHeight,shadow}
}


function whalerMeal(meal){
 const ration=groupAt(meal,.168,.036,.061)
 const plate=groupAt(ration)
 biscuitTray(plate,3)
 const cakes=plate.children.slice(-3)
 const map=cakes[2].children[0].material.map
 plate.remove(cakes[2])
 plate.scale.set(.678,.74,.701)
 for(let [j,o]of cakes.slice(0,2).entries()){
    o.scale.set(.771,.466,.823)
    o.position.y=.026+j*.021
 }
 const cover=groupAt(ration,0,.049,.002)
 const {piece,far}=divideBiscuit(cover,map,true)
 const flour=groupAt(ration)
 const bits=[]
 for(let i=0;i<28;i++){
    const p=bit(flour,rock,i%4?0xe8c789:0xc08b4e,0,0,0,.0034,.002,.0028)
    bits.push(p);p.rotation.set(i*39,i*.36,i*53.1)
 }
 const {cup,surfaceHeight,shadow}=rationMug(meal)
 const start=cup.position.clone()
 const mugPos=start.clone().add(new V(0,.093,0))
 const cupGrab=new V(.079,.07,0)
 const mealAt=cover.position.clone().add(ration.position)
 const fist=groupAt(meal),palm=groupAt(meal)
 const sleeve=makeFist(fist)
 palm.userData.tuck={value:.45}
 const cuff=makeFist(palm)
 // Neither hand is holding food before Boston steps aboard.
 fist.visible=palm.visible=flour.visible=false
 const head=new T.Quaternion(),eyeAt=new V(),cupFacing=new T.Quaternion(),upHere=new V()
 const point=(x,y,z)=>new V(x,y,z).applyQuaternion(head).add(eyeAt)
 const inHand=new V(.065,.006,.028)
 const euler=new T.Euler()
 function setStill(a){
   palm.visible=fist.visible=flour.visible=false
   piece.visible=!(a.bite&1)
   piece.position.set(0,0,0);piece.rotation.set(0,0,0)
   cup.position.copy(start);cup.rotation.y=0
   cup.quaternion.identity()
   far.position.set(0,0,0)
   shadow.material.opacity=.861
 }
 function drip(amount,noise){
    const world=cup.getWorldQuaternion(cupFacing)
    upHere.copy(up).applyQuaternion(world.invert())
    surfaceHeight(.102-.051*amount,upHere,noise)
 }
 function findSense(a,drink){
    const f=drink?cup:cover
    const p=f.localToWorld(new V(0,drink?.091:.007,.014))
    reach(p.x,p.y,p.z,drink?.15:.171,()=>begin(a,drink))
 }
 function begin(a,drink){
    if(a.taste||a.bite&(drink?2:1))return
    a.taste={when:time,drink,wet:0,tip:0,dip:0,drop:0,start:time,letGo:false,told:false}
    a.takeAt=time;a.drank=drink
    // This is an alternative to the optional long press, never a test
    // of dexterity. A tap is sufficient for bread and for water.
 }
 function handleCup(a,m,t){
    const grasp=smooth(t/.527)*(1-smooth((t-2.841)/.594))
    const moving=smooth((t-.437)/.927)*(1-smooth((t-2.103)/.816))
    const tip=smooth((t-1.297)/.457)*(1-smooth((t-1.85)/.414))
    const drain=smooth((t-1.491)/.486)
    const toLip=point(.022*(1-tip),-.079+.014*tip,-.361+.242*tip)
    const handToHead=new T.Quaternion()
    // Keep the drink upright in the world even if the camera looks down.
    euler.setFromQuaternion(C.quaternion,'YXZ')
    const direction=new T.Quaternion().setFromEuler(new T.Euler(.038+.832*tip,euler.y-.107,.035*sin(time*4.1),'YXZ'))
    handToHead.copy(meal.getWorldQuaternion(new T.Quaternion())).invert().multiply(direction)
    cup.quaternion.identity().slerp(handToHead,moving)
    toLip.sub(new V(0,.121,0).applyQuaternion(handToHead))
    cup.position.copy(start).lerp(toLip,moving)
    cup.position.y+=.027*sin(moving*PI)
    shadow.material.opacity=.861*(1-smooth(moving*3.76))
    fist.position.copy(point(.267,-.476,-.065)).lerp(cupGrab.clone().applyQuaternion(cup.quaternion).add(cup.position),grasp)
    fist.position.y+=.12*sin(grasp*PI)
    fist.quaternion.copy(cup.quaternion);fist.rotateZ(.104);fist.rotateY(.115)
    sleeveToElbow(fist,sleeve,point(.297,-.404,.127))
    fist.visible=grasp>.015
    drip(drain,moving)
    if(t>.463&&!m.lift){
       m.lift=1;rustle(1143,.209,.094)
    }
    if(t>1.516&&!m.swallow){
       m.swallow=1
       cue('drip2',.104,.06,.795)
       rustle(1063,.31,.067,.12)
    }
    if(!m.word&&t>1.928&&!(a.bite&1)&&!listening()){
       m.word=1;converse('seaSip')
    }
    if(t>2.832&&!m.set){
       m.set=1;impact(587,0,.053,.059);cue('thunk',.082,.131,1.31)
    }
    return t>3.469
 }
 function takeCrust(a,m,t){
    // Split the nearest side along the line of tool marks and lift the
    // broken piece. Release for a dry bite, or turn to the cup.
    const pressure=smooth(t/.467),crack=smooth((t-.389)/.184)
    const pick=smooth((t-.501)/.554)
    const onCup=mugPos.clone().sub(eyeAt).applyQuaternion(head.clone().invert())
    const toward=onCup.z<0&&hypot(onCup.x,onCup.y)<.147
    if(!m.letGo&&t>.241&&!(keys.KeyE||holding))m.letGo=true
    if(!m.dip&&!m.drop&&t>.46&&toward&&(!m.letGo||t>.698)){
       m.dip=time
    }
    if(!m.dip&&!m.drop&&t>1.421&&!m.letGo&&!m.told&&!listening()){
       m.told=true;converse('seaTip')
    }
    if(!m.drop){
       if(m.dip&&time-m.dip>1.314)m.drop=time
       else if(!m.dip&&t>.996&&(m.letGo||t>11.69))m.drop=time
    }
    const settle=m.drop?time-m.drop:0
    const wet=m.dip?time-m.dip:0
    const submerge=m.dip?smooth((wet-.748)/.343)*(1-smooth((wet-1.226)/.304)):0
    const near=m.dip?smooth(wet/.758):0
    const bite=smooth(settle/.595)
    const away=smooth((settle-.607)/.57)
    const grip=pressure*(1-away)
    const lift=point(.064,-.096,-.382)
    // The narrow corner will fit into a vessel too small for the whole cake.
    const dipPose=new T.Quaternion().setFromEuler(new T.Euler(-.618,.041,1.201,'YXZ'))
    const corner=new V(-.043,0,.038).applyQuaternion(dipPose)
    const dunk=start.clone().add(new V(.006,.176-(a.bite&2?.136:.092)*submerge,0)).sub(corner)
    lift.lerp(dunk,near)
    lift.y+=.113*sin(near*PI)
    lift.lerp(point(.049,-.115,-.158),bite)
    lift.y+=.084*sin(bite*PI)
    piece.position.set(0,0,crack*.008).lerp(lift.clone().sub(mealAt),pick)
    piece.position.y+=.051*sin(pick*PI)
    piece.visible=settle<.619
    piece.quaternion.identity().slerp(head,pick).slerp(dipPose,near).slerp(head,bite)
    far.position.z=-.002*crack
    const rest=point(.256,-.417,-.053)
    const pickUp=inHand.clone().applyQuaternion(piece.quaternion).add(piece.position).add(mealAt)
    palm.position.lerpVectors(rest,pickUp,grip)
    palm.position.y+=.113*sin(grip*PI)
    palm.quaternion.copy(piece.quaternion)
    palm.rotateY(.906);palm.rotateX(-.635+.327*pick)
    palm.rotateZ(-.04-.52*near*(1-bite))
    palm.userData.tuck.value=.684*grip
    palm.visible=grip>.01
    sleeveToElbow(palm,cuff,point(.349,-.342,.137))
    drip(a.bite&2?1:0,submerge)
    flour.visible=crack>.5
    if(flour.visible){
       const elapsed=t-.49
       for(let [i,p] of bits.entries()){
          const u=sin(i*126.63),r=(i%9)/9,s=clamp(elapsed*(1.798+r))
          p.position.set(.06*u*(.981+.62*s),.012+(1-s)*(.037+.19*s*r),.023+s*r*.06)
       }
    }
    if(t>.428&&!m.crack){
       m.crack=1
       impact(822,0,.044,.039)
       rustle(3221,.104,.197,.056,.152)
       rustle(814,.152,.061,.091)
    }
    if(submerge>.63&&!m.wet){
       m.wet=true
       journey.dipped=true
       cue('drip2',.077,-.22,1.189)
    }
    if(settle>.532&&!m.bit){
       m.bit=true
       rustle(m.wet?964:2621,.143,m.wet?.083:.211)
       rustle(1961,.173,.105,.07)
       rustle(1183,.113,.088,.331)
       rustle(831,.148,.056,.601)
       if(!listening()){
         if(m.wet)converse('seaTide')
         else if(!a.bite)converse('seaDry','seaBite')
         else if(t>3.4)converse('seaSalt')
       }
    }
    return settle>1.23
 }
 function tick(a,dt,finish){
    if(a.step<10)return
    const m=a.taste
    setStill(a)
    if(a.presenting&&a.step===10&&!m){
       const v=a.cupSlide||0
       cup.position.set(.027-.211*v,.036,-.137+.204*v)
       shadow.position.x=cup.position.x;shadow.position.z=cup.position.z
       drip(0,.411*sin(v*PI))
       return
    }
    shadow.position.x=start.x;shadow.position.z=start.z
    if(m){
       const t=time-m.when
       // Lean enough to reach the board without pushing an arm through
       // it. The direction of gaze still belongs to the player.
       const reach=m.drink?smooth(t/.438)*(1-smooth((t-2.866)/.594)):
          smooth(t/.428)*(1-.63*smooth((t-.586)/.571))+(m.dip?.63*smooth((time-m.dip)/.701):0)-((m.dip?1:.37)*smooth(m.drop?(time-m.drop)/.623:0))
       C.position.addScaledVector(new V(m.drink?-.121:.018,-.114,-.566).applyQuaternion(meal.getWorldQuaternion(new T.Quaternion())),reach)
       C.updateMatrixWorld(true)
       head.copy(meal.getWorldQuaternion(cupFacing)).invert().multiply(C.quaternion)
       eyeAt.copy(meal.worldToLocal(C.position.clone()))
       const done=m.drink?handleCup(a,m,t):takeCrust(a,m,t)
       if(done){
          a.taste=null;a.bite|=m.drink?2:1
          if(a.bite===3)finish()
          else saveWalk(true)
       }
    }else{
       drip(a.bite&2?1:0,0)
       if(a.step===10&&(!listening()||voiceId==='pEat'||a.bite)){
         if(!(a.bite&1))findSense(a,false)
         if(!(a.bite&2))findSense(a,true)
       }
    }
 }
 return {tick,cup,ration,piece,far,plate}
}

