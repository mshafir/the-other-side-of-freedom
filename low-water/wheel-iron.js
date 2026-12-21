
// Work on a shallow shoeing plate under the wheel. Broad weathered
// timber stretches from spoke to spoke. Iron and wood have different
// depths, and the eight pins pass through the flat of the band.
function felloe(r,R,h,start,length,bevel=.004){
 const path=new T.Shape()
 path.moveTo(r*cos(start),r*sin(start))
 path.absarc(0,0,r,start,start+length,false)
 path.absarc(0,0,R,start+length,start,true)
 path.closePath()
 const arc=new T.ExtrudeGeometry(path,{depth:h,bevelEnabled:!!bevel,
    curveSegments:32,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3})
 arc.rotateX(-HALF)
 return arc
}
function ashWheelAt(parent){
 const hub=groupAt(parent,-.143,.059,0)
 const bronze=workMetal(0x906034,.519,1)
 const black=workMetal(0x514634,.4,1)
 const ash=surface('old_planks_02',0xc99863)
 const grey=surface('rock_face_03',0x43372d)
 bit(hub,vessel([[0,0],[.51,.007],[.542,.009],[.556,.012],[.584,.029],[.592,.03],[.591,.009],[.559,.001],[0,.001]],84),grey,0,-.054,0,1,1,1)
 rolledBand(hub,0,-.032,0,.562,.006,black)
 softSpot(hub,0,0,1.798,1.67,-.055,.782)
 const boss=bit(hub,vessel([[0,-.041],[.132,-.041],[.135,-.028],[.129,-.009],[.118,.035],[.105,.081],[.103,.109],[.094,.127],[.055,.128],[.046,.115],[.046,.003],[0,.003]],58),
         ash,0,0,0,1,1,1)
 bit(hub,coinShape,0x1a1712,0,.024,0,.048,.108,.048)
 for(let [y,r,d]of [[-.013,.128,.013],[.074,.109,.015],[.119,.091,.011],[.124,.047,.006]]){
    rolledBand(hub,0,y,0,r,d,y===.074?bronze:black)
 }
 for(let i=0;i<6;i++){
    const t=i*PI/3
    const grain=surface('weathered_brown_planks',[0xb78046,0xc08f50,0xe3aa6b,0xc98645][i%4])
    bit(hub,felloe(.386,.461,.084,t-PI/12+.005,PI/3-.01,.003),grain,0,-.034,0,1,1,1)
 }
 for(let i=0;i<12;i++){
    const arm=groupAt(hub)
    arm.rotation.y=i*PI/6
    const spoke=vessel([[0,0],[.039,.009],[.036,.047],[.027,.058],[.023,.218],[.027,.277],[.026,.316],[.018,.343],[0,.347]],16)
    bit(arm,spoke,ash,.088,.006,0,.943,1,1.036).rotation.z=-HALF-.056
    bit(arm,new RoundedBoxGeometry(.056,.057,.059,2,.009),ash,.359,.002,0,1,1,1)
    bit(arm,coinShape,0x51321a,.418,.053,0,.009,.009,.009)
    bit(arm,coinShape,0x77502a,.418,.058,0,.006,.001,.006)
    if(i%3===0){
       for(let s of [-1,1])nail(arm,.071,.131,s*.015,.005)
    }
 }
 return hub
}
function tireBand(hub,i){
 const obj=groupAt(hub)
 const angle=i*PI/4,span=PI/4
 const scale=new T.MeshStandardMaterial({color:0x4e433b,roughness:.664,metalness:.343,map:texture('rock_face_03Diffuse')})
 scale.customProgramCacheKey=()=>'scaled-tire'
 scale.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       vec3 clinker=texture2D(map,vMapUv*vec2(6.195,8.534)).rgb;
       vec3 pitting=texture2D(map,vMapUv*19.71).rgb;
       float smithScale=smoothstep(.266,.554,clinker.g+.342*pitting.g+.069*sin(vMapUv.x*431.));
       totalEmissiveRadiance*=vec3(.428,.161,.049)+vec3(.927,1.018,.851)*smithScale;
    `)
 }
 const o=bit(obj,felloe(.448,.489,.076,angle-span*.5+.003,span-.006,.0026),scale,0,-.007,0,1,1,1)
 const shaft=bit(obj,coinShape,0x3b2a23,.471*cos(angle),.089,-.471*sin(angle),.011,.071,.011)
 const nailhead=bit(obj,vessel([[0,0],[.021,.002],[.028,.007],[.027,.015],[.016,.024],[0,.027]],8),
    workMetal(0xd2a551,.617),shaft.position.x,.074,shaft.position.z,1,1,1)
 const pick=rolledBand(obj,shaft.position.x,.074,shaft.position.z,.028,.002,0x3a271a,23)
 return {obj,o,nailhead,shaft,pick}
}


// The bail turns on its two ears. Tip the bucket over the near side;
// each bit of water remembers where the lip was when it left.
function quenchIron(parent,tub,liquid){
 const bail=groupAt(tub,0,.174,0)
 const dark=workMetal(0x565049,.493)
 const bow=new T.CatmullRomCurve3(Array.from({length:24},(_,i)=>{
    const p=i/23*PI
    return new V(.196*cos(p),.229*sin(p),0)
 }))
 bit(bail,new T.TubeGeometry(bow,39,.005,9,false),dark,0,0,0,1,1,1)
 bit(bail,new T.CylinderGeometry(.015,.015,.127,18),surface('old_planks_02',0x915b31),0,.225,0,1,1,1).rotation.z=HALF
 const hold=tableArm(parent)
 const spray=groupAt(parent)
 const shin=new T.MeshStandardMaterial({color:0xabbfc0,metalness:.465,roughness:.212,transparent:true,opacity:.573,depthWrite:false})
 const beads=new T.InstancedMesh(new T.SphereGeometry(1,7,6),shin,248)
 beads.frustumCulled=false
 const string=groupAt(spray)
 string.add(beads)
 const mist=[]
 for(let j=0;j<7;j++){
    let theta=.886-.29*j
    mist.push(roomVapor(parent,-.143+.471*cos(theta),.153,-.471*sin(theta),.169,.471,9))
 }
 const stream=runningPour(parent,0x798d92,.013)
 const source=new V(),goal=new V()
 const blade=new V(),joint=new V(),elbow=new V(),atRest=tub.position.clone()
 function track(s,active){
    const q=clamp((s-.337)/.371)
    const angle=.917-1.741*q
    const lift=smooth((s-.116)/.224)*(1-smooth((s-.776)/.298))
    const tip=1.314*smooth((s-.245)/.183)*(1-smooth((s-.669)/.158))
    const u=-.143+.471*cos(angle),v=-.471*sin(angle)
    const x=atRest.x*(1-lift)+(u+.322)*lift,y=atRest.y+.369*lift,z=atRest.z*(1-lift)+v*lift
    if(active){
       tub.position.set(x,y,z)
       tub.rotation.z=tip
       bail.rotation.x=.769-.248*lift
       const level=.886-.823*smooth((s-.327)/.386)+.823*smooth((s-.927)/.688)
       liquid.water(level,tip,.5*smooth(s/.121)*(1-smooth((s-1.171)/.41)))
       const approach=smooth(s/.198)*(1-smooth((s-1.067)/.21))
       if(approach>.016){
          blade.set(0,.225,0).applyQuaternion(bail.quaternion).add(bail.position).applyQuaternion(tub.quaternion).add(tub.position)
          blade.z+=.649*(1-approach);blade.x-=.114*(1-approach)
          elbow.set(.67,.579,.915)
          hold.show(blade,0,0,HALF+tip,elbow,null,.445)
       }else hold.off()
       return
    }
    joint.set(x-.174*cos(tip)-.222*sin(tip),y-.174*sin(tip)+.222*cos(tip),z)
    blade.set(u,.166,v)
 }
 function sprayWater(s){
    string.visible=s>.336&&s<1.204
    if(!string.visible){stream.hide();return}
    track(clamp(s,.338,.704),false)
    source.copy(joint)
    track(clamp(s-.152,.338,.704),false)
    goal.copy(blade)
    stream.show(source,goal,(s-.338)/.201,(s-.695)/.221,1-smooth((s-.698)/.263))
    for(let i=0;i<beads.count;i++){
       const delay=.338+.366*(i+.5)/beads.count
       const age=s-delay
       const k=clamp(age/.225)
       track(delay,false)
       dummy.position.lerpVectors(joint,blade,k)
       const r=.002+.0043*cos(i*8.116)**2
       const fall=.012+.019*k
       const theta=3.417*i
       dummy.position.x+=fall*cos(theta)
       dummy.position.y+=(joint.y-blade.y)*k*(1-k)
       dummy.position.z+=fall*sin(theta)
       if(age<0||age>.44)dummy.scale.setScalar(.00001)
       else if(age>.225){
          const life=(age-.225)/.215
          dummy.scale.setScalar(r*.535*(1-life))
          dummy.position.x+=.205*life*cos(theta)
          dummy.position.z+=.205*life*sin(theta)
          dummy.position.y+=.089*sin(life*PI)-.072*life
       }else dummy.scale.set(r,r*(1+3.232*k),r*.86)
       dummy.rotation.set(.102*sin(theta),.244,.201*(2.17-k))
       dummy.updateMatrix();beads.setMatrixAt(i,dummy.matrix)
    }
    beads.instanceMatrix.needsUpdate=true
 }
 return (t,s)=>{
    track(s,true)
    sprayWater(s)
    for(let i=0;i<mist.length;i++){
       const dt=s-.48-.051*i
       mist[i](t+i*.84,smooth(dt/.098)*(1-smooth((dt-.204)/.482)))
    }
 }
}

