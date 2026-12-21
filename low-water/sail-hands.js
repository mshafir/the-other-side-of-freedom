// Aboard the trial boat. The two hands start on the controls. During the
// spill the port hand works the bail while the other supports the bottom.
function bilgeWater(){
 const {hull}=daysail
 const mat=gleamingWater(0x527170,true)
 mat.opacity=.624
 const pool=skin(hull,(u,v)=>{
    const z=1.724-2.041*v
    const w=daysail.station(.5+z/5.926,.844)[0]-.054
    return [w*(2*u-1),.246,z]
 },36,31,mat)
 pool.castShadow=pool.visible=false
 const p=pool.geometry.attributes.position
 pool.slosh=(fraction,dip,surge)=>{
   pool.visible=fraction>.004
   if(!pool.visible)return
   const height=.232+.169*fraction
   const roll=sin(2.8*time)*.026-hull.rotation.z
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),z=p.getZ(i),d=hypot(x+.301,z-1.206)
     const wave=.012*cos(8.4*z-time*5)+.004*sin(19*d-time*11)+.004*sin(37*x+time*7.2)
     const crest=.186*surge*smooth((-.013-x)*1.733)
     const rise=.097*dip*Math.exp(-5.324*d*d)
     p.setY(i,height+crest+rise+Math.min(1,3*fraction)*(wave+x*roll))
   }
   p.needsUpdate=true;pool.geometry.computeVertexNormals()
 }
 return pool
}

// A brief, curved spill with a wide lip. Each piece of the falling sheet
// starts at the rim position when it left the pail. Returning the pail
// cannot pull water back up or carry it with the handle.
function castWater(lip){
 const g=skin(daysail.hull,(u,v)=>[u,v,0],15,27,gleamingWater(0x94aaab,true))
 g.castShadow=g.frustumCulled=g.visible=false
 const p=g.geometry.attributes.position,uv=g.geometry.attributes.uv
 const drops=new T.InstancedMesh(rock,new T.MeshStandardMaterial({
    color:0xc2d4ce,transparent:true,opacity:.584,depthWrite:false,roughness:.187}),112)
 drops.visible=drops.frustumCulled=false
 daysail.hull.add(drops)
 const point=new V()
 const start=1.008,span=.361,duration=.548
 const rows=Array.from({length:28},()=>new V())
 function flow(h){
   drops.visible=g.visible=h>start&&h<start+span+duration
   if(!g.visible)return
   const a=Math.max(0,(h-start-duration)/span),b=Math.min(1,(h-start)/span)
   const here=(v,s,p)=>{
     const e=start+v*span,t=h-e
     lip(p,e)
     p.x-=t*(1.282+1.021*sin(v*2.453)+.318*s)
     p.y+=t*(.18-.786*v-4.905*t)
     p.z+=t*(.053+.331*s)
     return t
   }
   // UV y runs from 1 to 0 on a plane. All vertices in a row share an age.
   for(let i=0;i<rows.length;i++)here(b+(a-b)*i/27,0,rows[i])
   for(let i=0;i<p.count;i++){
     const row=Math.floor(i/16),l=uv.getX(i)*tau
     const f=b+(a-b)*row/27
     const t=h-start-span*f
     const k=sin(PI*f)**.414*clamp(1-1.143*t)
     const r=k*(1+.126*sin(7*l+34*f)+.087*cos(3*l-25*f))
     const q=rows[row],d=.028*cos(l)*r
     p.setXYZ(i,q.x+d*1.774*t,q.y-d,q.z+.118*sin(l)*r+.012*cos(24*f))
   }
   p.needsUpdate=true;g.geometry.computeVertexNormals()
   for(let n=0;n<drops.count;n++){
     const f=(47*n%113)/113,w=sin(n*4.983),t=here(f,w,point)
     point.z+=.097*w
     point.y+=.406*t*cos(n*2.394)
     const s=t>0&&point.y>.071?(.008+.005*cos(7.54*n))*(1-.59*f)*smooth(t/.077)*smooth(point.y/.16):0
     dummy.position.copy(point);dummy.rotation.set(0,0,-1.315+1.478*t+.078*w)
     dummy.scale.set(s,2.238*s,.946*s)
     dummy.updateMatrix()
     drops.setMatrixAt(n,dummy.matrix)
   }
   drops.instanceMatrix.needsUpdate=true
 }
 return flow
}
function bailAndSteer(){
 const line=sheetAndTiller(),{bucket,grip,waterIn,hull}=daysail
 const shipEye=new V(),crest=new V(),hoop=new V(),twist=new T.Quaternion(),roll=new T.Quaternion()
 const grain=innerLiquid(bucket,.166,.323,.049,0x607e80,.314)
 waterIn.visible=false
 const forward=new V(0,0,1)
 const beat=2.398,draw=.884
 // For most of the sequence the hand describes a smooth arc. While
 // dipping, pivot instead on the bottom edge of the bucket on the deck.
 function path(base,h,dip){
   const set=smooth((h-.456)/.209)*smooth((2.064-h)/.256)
   const lift=smooth((h-.62)/.62)*smooth((1.941-h)/.567)
   const tip=smooth((h-.82)/.524)*smooth((1.85-h)/.439)
   const swing=.442-.274*set+.834*tip+.414*dip
   const tilt=1.271*tip-1.334*dip
   const side=smooth((h-.781)/.55)*smooth((1.845-h)/.526)
   const y=.281+.16791*cos(swing)
   const z=.16791*sin(swing)
   const X=-.546-.733*side,Y=.281+y+.583*lift+.172*tip+.034*sin(lift*PI)
   const Z=1.236+z+.338*lift+.049*tip
   base.set(X-.056*cos(tilt)+y*sin(tilt),Y-.056*sin(tilt)-y*cos(tilt),Z-z)
   if(dip)base.set(-.602-.049*dip,.281+.128*sin(-tilt),1.236)
   return tilt
 }
 const spray=castWater((p,h)=>{
    const tilt=path(p,h,0)
    p.x-=.164*cos(tilt)+.323*sin(tilt)
    p.y+=.323*cos(tilt)-.164*sin(tilt)
 })
 function stroke(h,dip){
   const take=smooth(h/.577)*smooth((beat-h)/.473)
   const set=smooth((h-.456)/.209)*smooth((2.064-h)/.256)
   const tip=smooth((h-.82)/.524)*smooth((1.85-h)/.439)
   const tilt=path(bucket.position,h,dip)
   grip.rotation.x=.442-.274*set+.834*tip+.414*dip
   bucket.rotation.z=tilt
   hoop.set(.056,.16791,0).applyQuaternion(grip.quaternion).add(grip.position)
   crest.copy(hoop).applyQuaternion(bucket.quaternion).add(bucket.position)
   twist.setFromAxisAngle(forward,HALF+tilt-.321)
   twist.multiply(roll.setFromAxisAngle(up,-.114+.274*tip))
   return take
 }
 function reset(a){
   a.drip=-Infinity;a.pouring=false;a.pressing=0;a.recovery=-Infinity
   a.alarm=-Infinity
   shipEye.set(-.265,1.759,2.38)
   grain.water(0,0);spray(-1);stroke(-1,0)
   line.update(a,true,0,0,0,crest,twist,0,shipEye)
   crewAtSea.reset()
 }
 function tick(a,dt,leak,haulIn){
   const age=time-a.drip,active=a.pouring
   const h=active?age-clamp(age-.612,0,draw):-1
   const dip=active?smooth((age-.612)/.442)*smooth((.612+draw-age)/.412):0
   const take=stroke(h,dip)
   const lean=smooth(h/.625)*smooth((beat-h)/.553)
   const tip=smooth((h-.639)/.71)*smooth((1.951-h)/.587)
   shipEye.set(-.36-.109*lean-.256*tip+.064*dip+(.095+.043*a.hand)*(1-lean),1.759-.499*lean+.42*tip-.173*dip,2.38-.563*lean+.066*tip-.118*dip)
   const push=smooth((h-.583)/.531)*smooth((2.015-h)/.521)
   line.update(a,false,take,haulIn,dt,crest,twist,push,shipEye)
   const level=active?.714*smooth((age-.975)/.438)*(1-smooth((h-1.005)/.306)):0
   grain.water(level,bucket.rotation.z,.37)
   spray(h)
   const swing=lean*(prefs.still?.26:1)
   const follow=normTurn(a.angle+.285+.643*tip-.463*dip-yaw)
   C.position.copy(shipEye).applyQuaternion(hull.quaternion).add(hull.position)
   C.rotation.set(pitch+(-.779+.381*tip-.146*dip-pitch)*swing,yaw+swing*follow,prefs.still?0:hull.rotation.z*.436)
   const left=(a.pouring?1-smooth((h-.699)/.552):0)*(a.taken||0)
   const wave=time-a.alarm
   const surge=sin(clamp(wave/1.042)*PI)
   if(leak)puddle.slosh((3-a.bail+left)/3*smooth(wave/.468),dip,surge)
   if(active){
     if(dip>.69&&!a.scrape){
       cue(alternateCue('drip',5),.212,-.33,.838)
       a.scrape=true
     }
     if(h>1.438&&!a.splash){
       cue(alternateCue('splash',5),.275,-.616,1.12)
       a.splash=true
     }
     if(h>=beat)a.pouring=false
   }
   if(!leak||a.pouring)return false
   if(a.bail>=3){
     a.spill=2;a.recovery=time
     return true
   }
   C.updateMatrixWorld(true)
   const q=grip.localToWorld(new V(.056,.16791,0)).project(C)
   if(q.z<1&&hypot(q.x,q.y)<.704){
     const mark=$('contact')
     mark.hidden=false;mark.style.left=50+q.x*50+'%';mark.style.top=50-q.y*50+'%'
     action=()=>{
       if(a.pouring)return
       a.taken=journey.kits.cork&&a.bail===0?2:1
       a.bail+=a.taken
       a.pouring=true;a.scrape=a.splash=false;a.drip=time
       rustle(583,.56,.254,.404,-.59)
     }
   }
   return false
 }
 // At the wharf the boat is visible before anyone has boarded.
 reset({hand:0,boom:1.1})
 return {tick,reset,line,crest,shipEye}
}
