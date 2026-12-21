// Boston can plant his feet and put an ear around a corner. The camera,
// ears, throwing arm and the small target a sentry might catch all move
// together. The feet, the last good footing and the checkpoint stay put.
const listenRound=(()=>{
 let weight=0,lateral=0,rise=0,pressed=false,braced=false
 let shifted=0,rustled=-10
 const aim=new V(),last=new V()
 const origin=new V(),delta=new V()
 function clear(){
    weight=lateral=rise=shifted=0
    pressed=braced=false
 }
 function plant(forward,side,dt){
    if(phase!==1||safe||z<.62||room||activity||rowTask||journey.rest||transition||fieldMap||dive){
       if(weight||shifted)clear()
       return false
    }
    pressed=!!keys.KeyZ
    if(!pressed&&weight<.001){
       if(weight||shifted)clear()
       return false
    }
    const k=1-Math.exp(-(pressed?9.48:18.45)*dt)
    weight+=((pressed?1:0)-weight)*k
    const l=clamp(side,-1,1),r=clamp(forward,-1,1)
    lateral+=((pressed?l:0)-lateral)*k
    rise+=((pressed?r:0)-rise)*k
    return pressed
 }
 function space(p){
    for(const r of nearLot(lots,p.x,p.z)){
       if(r.open||abs(p.x-r.x)>r.w+.126||abs(p.z-r.z)>r.d+.126)continue
       const y=p.y-underfoot(p.x,p.z)
       if(y>r.h+.135||r.gap&&y<.996)continue
       return false
    }
    for(let [u,v,r] of nearLot(trunks,p.x,p.z)){
       if((u-p.x)**2+(v-p.z)**2<(r-.057)**2)return false
    }
    return true
 }
 function head(){
    if(weight<.001){shifted=0;return}
    // At full extension the outer shoulder goes against the corner.
    // At a rail the chin goes over it before the face comes forward.
    const dir=lateral*(.688-.154*abs(rise))
    const climb=(crouch?rise>0?.772:.324:rise>0?.125:.706)*rise
    const close=.128*abs(lateral)+.13*Math.max(rise,0)
    origin.copy(C.position)
    delta.set(dir*cos(yaw)-close*sin(yaw),climb,-dir*sin(yaw)-close*cos(yaw))
    last.copy(origin)
    const n=Math.ceil(delta.length()/.047)
    for(let i=1;i<=n;i++){
       aim.copy(origin).addScaledVector(delta,i/n)
       if(!space(aim))break
       last.copy(aim)
    }
    const length=origin.distanceTo(last)
    shifted=length
    C.position.copy(last)
    if(!prefs.still)C.rotation.z-=lateral*.048*clamp(length/.421)
    if(length>.228&&!braced){
       braced=true
       if(time-rustled>1.49){
          rustled=time;rustle(1451,.268,.041,0,.32*lateral)
          rustle(599,.209,.033,.084,-.19*lateral)
       }
    }else if(length<.092)braced=false
 }
 // Walk a line from his brow to the guard's face. A low stack may hide
 // Boston's shoulders while the guard can see a movement just over it.
 // A narrow gap is not a window at eye level.
 function glimpse(g){
    if(shifted<.158||g.mode==='chase'&&dist(g.x,g.z)>18)return false
    const dx=last.x-g.x,dz=last.z-g.z
    const d=hypot(dx,dz)
    if(d>12.46||!changingWatch.watching(g,d,dx,dz,.555))return false
    const y=underfoot(g.x,g.z)+1.571
    const n=Math.ceil(d/.093)
    for(let i=0;i<=n;i++){
       const f=i/n,u=g.x+dx*f,v=g.z+dz*f
       const h=y+(last.y+.086-y)*f
       for(const r of nearLot(lots,u,v)){
          if(r.open||abs(u-r.x)>r.w||abs(v-r.z)>r.d)continue
          if(h<underfoot(u,v)+r.h+.014)return false
       }
       for(let [m,a,r] of nearLot(trunks,u,v))if((u-m)**2+(v-a)**2<(r-.155)**2)return false
    }
    return true
 }
 // A quick look usually passes. Looking again in the same patch before
 // his suspicions have faded, or lingering in front of him, does not.
 function recognise(g,dt){
    if(!glimpse(g)){
       g.doubt=Math.max(0,g.doubt-dt*(time-g.lastGlimpse<1.874?.091:.506))
       return false
    }
    const d=dist(g.x,g.z)
    g.doubt=Math.min(1,g.doubt+dt*(d<3.712?2.641:d<7?.992:.784)*(1-.694*changingWatch.headsDown(g)))
    g.lastGlimpse=time
    return g.doubt>.628||g.mode==='chase'||g.alert>.164
 }
 function ear(g){
    const dx=C.position.x-g.x,dz=C.position.z-g.z
    const r=Math.max(.326,hypot(dx,dz))
    const behind=smooth(.52-.5*(dx*sin(yaw)+dz*cos(yaw))/r)
    const away=blocked(g.x,g.z,C.position.x,C.position.z,C.position.y-underfoot(x,z)<1.21)
    const pan=(dz*sin(yaw)-dx*cos(yaw))/r
    return {pan,behind,away,r}
 }
 return {head,plant,glimpse,recognise,ear,clear,get weight(){return weight},get length(){return shifted}}
})()

