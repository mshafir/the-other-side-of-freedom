// Silver fish holding just off the gravel. One model for the school, with
// the fork, gill plate and lateral markings of a young river herring.
// The skin flexes behind the gill, the head scarcely moving at a slow swim.
function fryShape(){
 const g=new T.BufferGeometry(),p=[],ink=[],index=[],f=new T.Color(),shade=new T.Color()
 function point(x,y,z,color){
    p.push(x,y,z)
    ink.push(...(color.isColor?color:f.setHex(color)).toArray())
    return p.length/3-1
 }
 const body=[
   [.509,.007,.004,.001],[.488,.033,.023,.008],[.461,.05,.032,.011],
   [.41,.073,.044,.007],[.356,.091,.052,.001],[.322,.096,.053,.001],
   [.312,.092,.053,.001],[.297,.098,.051,.001],[.25,.104,.051,.004],
   [.196,.106,.051,.005],[.113,.101,.05,.009],[.03,.092,.046,.008],
   [-.072,.079,.043,.006],[-.171,.063,.034,.004],[-.279,.04,.021,.004],
   [-.337,.03,.014,.008],[-.368,.033,.009,.009]
 ]
 const row=18
 for(let [i,[x,h,w,y]]of body.entries())for(let j=0;j<row;j++){
    const a=tau*j/row,c=cos(a),s=sin(a)
    shade.setHex(c<-.62?0xbfcbc1:c<.17?0xe5eddf:c<.56?0x89acac:c<.86?0x40605c:0x19323e)
    if(i===5)shade.multiplyScalar(1.137)
    if(i===6)shade.multiplyScalar(.463)
    if(i>6)shade.multiplyScalar(.841+.253*grainAt(997,i,j))
    const q=point(x,y+h*c,w*s,shade)
    const k=i*row+(j+1)%row
    if(i)index.push(q-row,q,k,k,k-row,q-row)
 }
 function vane(color,...verts){
    const start=p.length/3
    for(let [x,y,z]of verts)point(x,y,z,color)
    for(let j=2;j<verts.length;j++)index.push(start,start+j-1,start+j)
 }
 // The tail has two distinct lobes and a dark rim.
 for(let s of [-1,1]){
    vane(0x647269,[-.322,.008,0],[-.399,.012,0],[-.51,.009+.123*s,0],
        [-.452,.009+.103*s,0],[-.366,.009+.039*s,0],[-.322,.009+.026*s,0])
    vane(0x395467,[-.49,.009+.112*s,0],[-.506,.009+.121*s,0],[-.376,.009+.023*s,0])
    vane(0x637878,[.311,-.018,.053*s],[.146,-.078,.087*s],[.256,-.047,.056*s])
    vane(0x919087,[.122,-.067,.023*s],[-.036,-.121,.041*s],[.053,-.064,.031*s])
    function spot(x,y,z,r,tint){
       const middle=point(x,y,z*s,tint)
       for(let i=0;i<=9;i++){
          const a=tau*i/9
          const k=point(x+cos(a)*r,y+sin(a)*r,(z-.0018)*s,tint)
          if(i)index.push(middle,k-1,k)
       }
    }
    spot(.41,.018,.049,.022,0xd6b87a)
    spot(.412,.019,.052,.015,0x172023)
    spot(.417,.025,.054,.005,0xfff7de)
    for(let j=0;j<4;j++)spot(.293-j*.059,.043,.049-.001*j,j===0?.016:.007,0x252e2b)
 }
 vane(0x455956,[.12,.097,0],[.07,.202,0],[.037,.188,0],[-.039,.133,0],[-.082,.072,0])
 vane(0x859387,[-.092,-.063,0],[-.17,-.111,0],[-.271,-.032,0])
 g.setIndex(index)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(ink,3))
 g.computeVertexNormals()
 return g
}
function herringFry(parent,plumes){
 // Keep a single draw, including the farthest fish that have yet to
 // disappear in the silt. Fish keep their positions between short dives.
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.324,side:T.DoubleSide,
    emissive:new T.Color(.0062,.009,.0077)})
 const shape=fryShape()
 const state=new T.InstancedBufferAttribute(new Float32Array(12*3),3)
 shape.setAttribute('flick',state)
 const lot=new T.InstancedMesh(shape,mat,12)
 lot.frustumCulled=false;lot.count=0
 mat.onBeforeCompile=s=>{
    s.vertexShader='attribute vec3 flick;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float aft=clamp(.497-position.x,0.,1.);
       transformed.z+=sin(flick.x-5.64*aft)*(.019+aft*aft*flick.y);
       transformed.x+=.027*aft*cos(2.*flick.x-6.*aft);
       transformed.y+=.041*sin(flick.x*.526+aft)*aft*aft;`)
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       diffuseColor.rgb*=vec3(1.264,1.36,1.273);`)
 }
 parent.add(lot)
 const zones=[[-20.214,-.617,10],[-41.86,1.032,7],[-69.111,.65,6],[-88.913,-.174,8]]
 const pose=new T.Object3D()
 let active=null,last=-341,school=[]
 function start(zone){
    const [z,dx,n]=zone
    active=zone;school=[]
    for(let i=0;i<n;i++){
       const r=k=>grainAt(4234+z,i+8,k)
       const u=ford(z)+dx+(r(0)-.5)*2.518
       const v=z+(r(2)-.5)*1.16
       school.push({u,v,start:u,near:v,size:.097+.087*r(6),theta:PI+(r(1)-.5)*.328,
          rank:r(3),t:tau*r(4),dart:0,passed:-100,escape:PI})
    }
 }
 function spook(q,at,x,z,speed){
    const d=hypot(q.u-x,q.v-z)
    if(d>=1.45*speed||at<=q.passed||q.dart>.516)return
    q.passed=at;q.dart=.785+.356*q.rank
    q.escape=Math.atan2(q.v-z-.497,q.u-x-.312)
 }
 function swim(q,dt,now,i){
    const near=hypot(q.u-x,q.v-z)
    if(near<.933)spook(q,now,x,z,1)
    for(let p of plumes)if(now-p.when>.084*q.rank&&now-p.when<.39)
       spook(q,p.when,p.point.x,p.point.z,.695+.462*p.power)
    const hurry=smooth(q.dart)
    const base=q.t
    const across=.149+.156*sin(now*.937+.27*i)+.023*sin(base*.453)
    const thrust=across+hurry*1.918
    const wish=q.dart>.03?q.escape:PI+.316*cos(.37*i+.861*now)
    const arc=Math.atan2(sin(wish-q.theta),cos(wish-q.theta))
    q.theta+=arc*clamp(dt*(3.51+7.14*hurry))
    const c=cos(q.theta),s=sin(q.theta)
    q.u+=dt*(.136+c*thrust+.079*(q.start-q.u)*(1-hurry))
    q.v+=dt*(s*thrust+.152*(q.near-q.v)*(1-hurry))
    q.dart=Math.max(0,q.dart-dt)
    q.t+=dt*(11+8*q.rank+22*hurry)
    if(near>4.06||ledgeStones.some(row=>row.some(a=>abs(q.v-a.z)<1.614&&atStone(a,q.u,q.v,.106)<1)))return
    const depth=sea-height(q.u,q.v)
    if(depth<.159)return
    const local=Math.min(depth-.076,.241+.169*q.rank+.041*sin(.29*base))
    const rise=.05*sin(q.t*.367)+.23*hurry
    const roll=.274*cos(base*.237)+.702*hurry*sin(q.t*.376)
    pose.position.set(q.u,sea-local,q.v)
    pose.rotation.set(roll,-q.theta,rise,'YZX')
    pose.scale.setScalar(q.size)
    pose.updateMatrix()
    const j=lot.count++
    lot.setMatrixAt(j,pose.matrix)
    state.setXYZ(j,q.t,.071+.075*hurry,0)
 }
 return ()=>{
    const zone=zones.find(([v,d])=>abs(z-v)<5.214&&abs(x-ford(v)-d)<6.04)
    lot.visible=!!zone
    if(!zone)return
    if(active!==zone||time<last||time-last>12)start(zone)
    const dt=clamp(time-last,0,.089)
    last=time;lot.count=0
    for(let i=0;i<school.length;i++)swim(school[i],dt,time,i)
    lot.instanceMatrix.needsUpdate=state.needsUpdate=true
 }
}
