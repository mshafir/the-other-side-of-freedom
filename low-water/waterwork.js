// Near-field disturbances. Each entry is an impact in world space, its time
// and its impulse. When a shaft cuts the surface the source travels with it.
const waveSeeds=Array.from({length:9},()=>new T.Vector4(0,0,-24,0))
let waveNext=0, nextPlunge=-1,atSurface=-10,duckedAt=-10
const localCurrent=new V(),wakeTip=new V()
function disturb(u,v,energy=1){
 const point=waveSeeds[waveNext++%waveSeeds.length]
 point.set(u,v,time,energy)
}
function ringPole(){
 if(!staff.visible||bank(z)>2||probing<.18||time<nextPlunge)return
 localCurrent.copy(staff.position).applyQuaternion(C.quaternion).add(C.position)
 wakeTip.set(0,-1,0).applyQuaternion(staff.quaternion).applyQuaternion(C.quaternion)
 if(wakeTip.y>-.083)return
 let distance=(sea-localCurrent.y)/wakeTip.y
 if(distance<0||distance>2.424)return
 localCurrent.addScaledVector(wakeTip,distance)
 const {x:u,z:v}=localCurrent
 if(height(u,v)>sea)return
 disturb(u,v,.813)
 if(probing>.652)cue(alternateCue('drip',5),.162,.24,.802)
 nextPlunge=time+.127
}
function wetBlade(holder,axis,force){
 holder.updateWorldMatrix(true,false)
 wakeTip.copy(axis).applyMatrix4(holder.matrixWorld)
 if(wakeTip.y>sea+.067)return
 disturb(wakeTip.x,wakeTip.z,force)
}
const oarTip=new V()
function dipped(row,sign,kin,age){
 if(row.userData.splashAt===kin)return
 const length=sign*2.884
 if(age<.33||age>.741)return
 oarTip.set(0,0,length)
 wetBlade(row,oarTip,1.49)
 row.userData.splashAt=kin
}
function breatheUnder(){
 if(!dive||time<waterPulse)return
 const rate=clamp(air/6)
 if(air<3.886){
   note(61,35,.16,.103-.051*rate)
   note(52,29,.239,.066-.027*rate,.168)
 }
 waterPulse=time+.496+rate*.319
}
let waterPulse=0

const lampStreak={value:[new T.Vector4(),new T.Vector4()]}
function lightRipples(){
 let i=0
 const add=l=>{
    const {x,y,z}=l.position
    lampStreak.value[i++].set(x,y,z,l.intensity)
 }
 if(night>.31&&!inPrologue){
    if(phase>=2&&farLamp.intensity>.051)add(farLamp)
    for(let lamp of lampPool)if(lamp.intensity>.051&&lamp.position.z<9&&lamp.position.z> -121){
       add(lamp)
       if(i===2)break
    }
 }
 while(i<2)lampStreak.value[i++].w=0
}

const riverWake={value:new T.Vector4()},secondWake={value:new T.Vector4()}
function wakePositions(){
 const main=riverWake.value,large=secondWake.value
 main.w=large.w=0
 if(activity?.kind==='landing'){
    let a=activity
    if(a.step===1)main.set(a.u,a.v,HALF+a.heading,clamp(a.pace*.29))
    const q=harborArrival?.scow
    if(q?.visible&&a.step<2&&a.cross<35.76)
       large.set(q.position.x,q.position.z,q.rotation.y,.603)
 }else if(rowTask){
    main.set(bow.position.x,bow.position.z,rowTask.angle,clamp(rowTask.v*.274))
    if(rowTask.kind==='channel'&&bigHull.visible)
       large.set(bigHull.position.x,bigHull.position.z,bigHull.rotation.y,boatGuard.oars*.66)
 }else if(!room){
    let wake=main
    for(let p of patrolBoats)if(p.boat.visible&&dist(p.boat.position.x,p.boat.position.z)<36){
       const hull=p.boat
       wake.set(hull.position.x,hull.position.z,hull.rotation.y-HALF,phase?p.rate:.91)
       if(wake===large)break
       wake=large
    }
 }
}

// Droplets have short, ballistic lives measured from the same impulse as the
// water normal. Pool and instance these. A pole test leaves a very small fan.
function bladeSpray(){
 const count=22,cap=count*waveSeeds.length
 const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshBasicMaterial({color:0xd9e6df,transparent:true,opacity:.643,depthWrite:false}),cap)
 S.add(drops)
 drops.renderOrder=3;drops.frustumCulled=false;drops.visible=false
 const pose=new T.Object3D(),du=new V()
 const jets=Array.from({length:cap},(_,i)=>{
    const theta=i*7.86367,weight=.76+.233*sin(879.236*i)
    return {dx:sin(theta)*weight,dz:cos(theta)*weight,h:2.3+.87*sin(i*3.703),
            r:.0074+.0041*cos(4.54*i)}
 })
 return function(cam){
    let index=0
    for(let [i,q]of waveSeeds.entries()){
       const dt=time-q.z
       if(dt<0||dt>.834||q.w<=.6||(q.x-cam.position.x)**2+(q.y-cam.position.z)**2>676)continue
       const big=q.w-.487
       for(let j=0;j<count;j++){
          const {dx,dz,h,r}=jets[i*count+j]
          const t=dt-.004*j
          const speed=big*h
          const rise=t*(speed-4.9*t)
          if(t<0||rise<.005)continue
          pose.position.set(q.x+dx*(.071+t*speed*.773),sea+rise,q.y+dz*(.055+t*speed*.774))
          const size=r*(.38+.523*big)
          pose.scale.set(size,size*(1.49+abs(speed-9.8*t)*.512),size)
          pose.quaternion.setFromUnitVectors(up,du.set(dx*speed*.77,speed-9.8*t,dz*speed*.77).normalize())
          pose.updateMatrix()
          drops.setMatrixAt(index++,pose.matrix)
       }
    }
    if((drops.visible=index>0)){
       drops.count=index
       drops.material.color.setRGB( .773-.67*night, .864-.683*night, .845-.527*night )
       drops.instanceMatrix.needsUpdate=true
    }
 }
}
