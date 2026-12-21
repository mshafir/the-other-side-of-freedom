// The five curs have homes. One has a piece of a cart rail, one steals
// food, and the shy one at the well can teach you how to meet the dog on
// the road. Nothing here can alarm a jailer or obstruct a paying job.
const curWays=[
 [[145,56],[146.7,52.83],[141.07,49.8],[137.88,53.55],[142.3,56.11]],
 [[-67,75],[-64.9,70.74],[-67.73,66.35],[-69.71,70.26],[-71.09,75.93]],
 [[325,119],[326.8,114.67],[321.59,114.13],[317.81,115.08],[324.46,114.64]],
 [[-122,26],[-124.38,29.91],[-127.5,30.03],[-128.94,28.47],[-128.83,30.56],[-125.77,30.39],[-124.64,29]],
 [[185,103],[189,104.44],[192,102.08],[188.38,101.06],[186.78,102.57]]
]
// Match the base-of-neck rotation in animation.js. Move the collar with
// the neck, the stick with the jaw and the fingers with the ear.
function curPoint(q,x,y,z,to,world=true){
 const u=q.g.h/.744934082
 const n=smooth((x-.128)/.145)*smooth((y-.308)/.181)
 const turn=q.pose.x*n,bend=q.pose.y*n
 const a=x-.257,b=y-.459
 const h=cos(turn)*a+sin(turn)*z
 const dip=(q.pose.dip||0)*smooth((x+.147)/.522)*smooth((y-.02)/.235)
 to.set(-(cos(turn)*z-sin(turn)*a),.459+b*cos(bend)+h*sin(bend)+abs(q.walk||0)*.007-dip,.257+h*cos(bend)-b*sin(bend))
 to.multiplyScalar(u)
 if(world)to.applyAxisAngle(up,q.g.yaw).add(q.g.group.position)
 return to
}
function curCollar(q){
 const width=q.i===3?.018:.028
 const rise=[134,142,144,143,135,127,128,125,126,136,137,137,133,124,118,108,95,91,91,96,107,116,127,132]
 const n=72,cord=q.i===3
 const pts=[],index=[],seg=cord?8:6
 for(let j=0;j<=n;j++){
    const t=tau*(j%n)/n,i=Math.floor(j/3)%24
    const rad=(rise[i]*(3-j%3)+rise[(i+1)%24]*(j%3))/3000+.0032
    for(let k=0;k<seg;k++){
       const d=cos(k*tau/seg)*width*.5,flute=cord?.0024*sin(t*32+k*.21):0
       const b=cos(t)*(rad+sin(k*tau/seg)*(cord?.0081:.005)+flute)
       const a=sin(t)*(rad+sin(k*tau/seg)*(cord?.0081:.005)+flute)
       pts.push([.298+cos(.74)*b+sin(.74)*d,.487-sin(.74)*b+cos(.74)*d,.006+a])
       const m=j*seg+k,h=j*seg+(k+1)%seg
       if(j<n)index.push(m,h,h+seg,m,h+seg,m+seg)
    }
 }
 const geometry=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(pts.length*3),3)
 geometry.setAttribute('position',pos)
 geometry.setIndex(index)
 const ring=mesh(geometry,new T.MeshStandardMaterial(
   cord?{color:0xb49a64,roughness:.98}:{color:0xd59a43,roughness:.344,metalness:.526}),q.g.group)
 ring.material.side=T.DoubleSide;ring.frustumCulled=false;ring.receiveShadow=true
 const p=new V()
 return show=>{
   ring.visible=show
   if(!show)return
   for(let j=0;j<pts.length;j++){
     const a=pts[j]
     curPoint(q,a[0],a[1],a[2],p,false)
     pos.setXYZ(j,p.x,p.y,p.z)
   }
   pos.needsUpdate=true;geometry.computeVertexNormals()
 }
}
function quietRun(u,v,a,b){
 const n=Math.ceil(hypot(a-u,b-v)*6)
 for(let i=1;i<=n;i++)if(!free(u+(a-u)*i/n,v+(b-v)*i/n))return false
 return true
}
function curFace(g,heading,dt,speed=4.47){
 g.yaw+=clamp(normTurn(heading-g.yaw),-dt*speed,dt*speed)
}
function curMove(q,dx,dz,s,dt){
 const g=q.g,d=hypot(dx,dz)
 if(d<.048||dt<=0)return 0
 const dir=Math.atan2(dx,dz)
 curFace(g,dir,dt,5.86)
 const amt=Math.min(s*dt,d)*clamp(.16+cos(dir-g.yaw))
 const u=g.x+dx/d*amt,v=g.z+dz/d*amt
 if(!free(u,v))return -1
 g.x=u;g.z=v;g.step+=amt*(s>2.84?6.353:7.926)
 return clamp(amt/(dt*1.125))
}
function curPose(q,dt,walk,pan,tilt,ear,wag){
 const g=q.g
 const move=1-Math.exp(-dt*12.68)
 q.rate+=(clamp(walk)-q.rate)*move
 q.walk=q.rate*sin(g.step)
 q.pose.x+=(-.504+pan-q.pose.x)*move
 q.pose.y+=(tilt+.051*q.rate*cos(g.step*2)+.019*cos(time*2.41+q.i)-q.pose.y)*move
 q.pose.z+=(ear-q.pose.z)*move
 q.pose.w=wag*sin(time*(9.018+q.i*.843)+q.i*1.529)
 g.group.position.set(g.x,underfoot(g.x,g.z)-.016,g.z)
 g.group.rotation.set(0,g.yaw,0)
 g.pace(g.step,q.rate,0,0,0,q.pose)
 q.band?.(dist(g.x,g.z)<15.46)
}
function homeCur(q){
 const g=q.g
 g.x=g.anchor[0];g.z=g.anchor[1];g.yaw=g.angle
 Object.assign(q,{session:journey,today:journey.day,rate:0,walk:0,way:1,dwell:q.i*.34+.21,
   companion:0,startled:0})
 if(q.i===1)chipGame.reset()
}
const yardDogs=curWays.map((way,i)=>{
 const g=locals['hound'+i]
 const q=g.cur={i,g,way:1,pose:new T.Vector4(-.503,-.063,0,0)}
 if(i===3||i===4)q.band=curCollar(q)
 return q
})
function curLine(q,words,by=null){
 if(listening()||tailWatch||watching&&studied<4||journey.comments[words[0]])return false
 if(by&&hypot(by.x-x,by.z-z)>10.461)return false
 journey.comments[words[0]]=true
 if(by)sayHere(by,...words)
 else converse(...words)
 return true
}
function curTrust(q){return journey.seen[q.g.key+'ear']||0}
function curInStreet(q,d,moving,dt,passing=false){
 const i=q.i,g=q.g
 if(q.session!==journey||journey.day!==q.today)homeCur(q)
 if(phase){g.group.visible=false;return}
 const dx=x-g.x,dz=z-g.z
 const to=Math.atan2(dx,dz)
 const home=hypot(x-g.anchor[0],z-g.anchor[1])
 const known=curTrust(q)
 const near=!passing&&d<5.41&&quietRun(g.x,g.z,x,z)&&!inSaddle()
 const call=near&&!moving&&(crouch||inView(g.x,g.z,.911))
 const hurrying=near&&d<2.16&&moving&&keys.ShiftLeft&&!crouch
 const wary=!known&&(i===4||i===0)
 if(hurrying&&wary&&time>q.startled+2.4){
    q.startled=time+1.184;q.companion=0
    if(!tailWatch)cue('dog',.106,soundPlace(g.x,g.z),1.193)
 }
 if(call&&crouch&&d<3.55&&!known&&i===4&&journey.jail>=5)curLine(q,['curWait'])
 let walk=0,tilt=-.073,ear=.217*sin(time*3.56),pan=0,wag=.165
 const p=time+i*2.373
 if(q.startled>time||near&&d<.616){
   if(d>.017&&home<12)walk=curMove(q,-dx,-dz,1.971,dt)
   wag=.089;tilt=-.112
 }else if(near&&(call||q.companion>time||d<2.484)&&home<11.688){
   const range=call?(crouch?(known?.993:1.466):wary?2.102:1.41):1.886
   if(d>range+.156)walk=curMove(q,dx*(d-range)/d,dz*(d-range)/d,1.52,dt)
   else curFace(g,to,dt,2.811)
   pan=clamp(normTurn(to-g.yaw),-.376,.376)+.063*sin(p*2.78)
   tilt=(crouch?.059:.278)+(i===1?-.158:0)
   ear=.4+.441*sin(p*2.613)
   wag=known?.813:wary?.136:.481
   q.dwell=2.317
 }else{
   if(q.companion&&home>11.3&&d<5){
      if(!passing&&(!journey.day||i===3))curLine(q,['curRiver'])
      q.companion=0
   }
   q.dwell-=dt
   const path=curWays[i],at=path[q.way]
   const edge=hypot(g.x-at[0],g.z-at[1])
   if(q.dwell<=0&&edge>.139){
     if(quietRun(g.x,g.z,...at))walk=curMove(q,at[0]-g.x,at[1]-g.z,.978+.356*sin(p*1.17),dt)
     else{
       const route=footPath(g.x,g.z,...at,456,free,1,true)
       const k=route.filter(a=>hypot(g.x-a[0],g.z-a[1])>.245).findLast(a=>quietRun(g.x,g.z,...a))
       if(k)walk=curMove(q,k[0]-g.x,k[1]-g.z,1.294,dt)
       else walk=-1
     }
   }
   if(edge<=.139||walk<0){
      q.dwell=2.352+2.28*(1+sin(p*.775))
      q.way=(q.way+1)%path.length
   }
   const sniff=(!walk?smooth(q.dwell/.5):.097)*(.62+.37*cos(p*2.639))
   pan=.267*sin(p*1.54);tilt=-.111-.865*sniff
   wag=.141+.109*(1+sin(p))
 }
 curPose(q,dt,walk,pan,tilt,ear,wag)
 if(i===1){
   chipGame.follow()
   if(known&&call&&d<1.96)curLine(q,['curHoof'],locals.daniel)
 }
 if(!near||q.startled>time)return
 if(q.companion>time&&i===3&&d<2.62)curLine(q,['curDock','curFood'],locals.kitty)
 if(d<(crouch?3.393:2.788)){
   reachPerson(g.x,g.group.position.y+g.h*.739,g.z,.463,()=>talkTo(g))
 }
}
