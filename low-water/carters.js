
// Informal lifts on two local carts. Follow the same actual ruts on each
// round. Lay a ribbon down the road at a quarter-metre spacing so the axle
// can follow the horse around an uneven bend without cutting a corner.
const circuit=[
 [-223,53],[-211,51.4],[-195,50],[-151,43],[-79,35],[-62,34.7],[-31,35.236],[-23,34.98],[-21.5,34.269],[-19.72,32.574],[-18.76,32.025],[-15.492,32.066],[-9,32.55],[-6.22,32.71],[-1.66,33.966],[7,34],
 [28,34],[47,34],[83,34],[107,34],[146,34],[175,35.82],[181,35.97],[206,35.11],[237,36.16],[263,37.39],
 [277,38.51],[274,54],[270,80],[273,106],[274,116],[259,114],[228,111],[194,111],[166,111],
 [139,111],[95,111],[31,111],[9,111],[-9,111],[-62,113],[-95,114],[-116,115],[-166,120],
 [-190,121],[-204,119],[-213,92],[-220,68]
]
function bendTrack(rows){
 const curve=rows.map(([u,v])=>new T.Vector2(u,v))
 const path=new T.CurvePath(),count=curve.length
 let last,first
 for(let i=0;i<count;i++){
   const p=curve[i],prev=curve[(i+count-1)%count],next=curve[(i+1)%count]
   let back=prev.clone().sub(p),ahead=next.clone().sub(p)
   let l=Math.min(8.3,.48*Math.min(back.length(),ahead.length()))
   let a=p.clone().addScaledVector(back.normalize(),l),b=p.clone().addScaledVector(ahead.normalize(),l)
   if(last)path.add(new T.LineCurve(last,a));else first=a
   path.add(new T.QuadraticBezierCurve(a,p,b))
   last=b
 }
 path.add(new T.LineCurve(last,first))
 const len=path.getLength(),n=Math.ceil(len*4)
 const pts=Array.from({length:n},(_,i)=>path.getPoint(i/n))
 function sample(t,r=0){
   const q=(t/len-Math.floor(t/len))*n
   let i=Math.floor(q),alpha=q-i
   const a=pts[i%n],b=pts[(i+1)%n]
   const angle=Math.atan2(a.x-b.x,a.y-b.y)
   return {u:a.x+(b.x-a.x)*alpha+r*cos(angle),v:a.y+(b.y-a.y)*alpha-r*sin(angle),angle}
 }
 function nearest(u,v){
    let k=0,d=1e6
    for(let i=0;i<pts.length;i++){
       const a=pts[i],s=(a.x-u)**2+(a.y-v)**2
       if(s<d){d=s;k=i}
    }
    return k*len/n
 }
 return {pts,len,sample,nearest}
}
const highRoad=bendTrack(circuit)


function progressOf(dray,i){
 // Positive is always ahead, including across the seam of the circuit.
 return highRoad.sample(dray.s+i*dray.dir,dray.dir*.858)
}
function alignToRuts(dray,delta=0){
 poseOnTrack(dray,progressOf(dray,0),progressOf(dray,drayLength),delta)
}
function poseOnTrack(dray,{u,v,angle},ahead,delta,ground=height){
 const root=dray.root
 const yaw=Math.atan2(u-ahead.u,v-ahead.v)
 const rise=ground(ahead.u,ahead.v)-ground(u,v)
 const grade=Math.atan2(rise,drayLength)
 const right=ground(u+.686*cos(yaw),v-.686*sin(yaw)),left=ground(u-.686*cos(yaw),v+.686*sin(yaw))
 const roll=Math.atan2(right-left,1.372)
 const bend=normTurn(yaw-(angle+(dray.west?PI:0)))
 const oldYaw=dray.yaw??yaw
 dray.turn=normTurn(yaw-oldYaw)
 for(let {s,o}of dray.turns)o.rotation.x-=(delta-.706*s*dray.turn)/.664
 dray.u=u;dray.v=v;dray.yaw=yaw;dray.bend=clamp(bend,-.61,.61)
 root.position.set(u,(left+right)*.5,v)
 root.rotation.set(grade,yaw,roll,'YXZ')
 if(delta)tread.cart(dray,u,v,yaw,delta,dray.speed,drayLength)
 const speed=clamp(dray.speed/3.93)
 dray.shaft.position.y=.665+speed*(.0081*sin(12.81*dray.s)+.004*cos(18.17*dray.s))
 dray.shaft.rotation.x=speed*.009*cos(5.898*dray.s)
 dray.mare.rotation.z=-roll
 dray.mare.position.y=-.014+.02*speed*sin(dray.gait*2)
 dray.speaker.x=u-.31*cos(yaw)-.688*sin(yaw)
 dray.speaker.z=v+.31*sin(yaw)-.688*cos(yaw)
 for(const step of dray.steps)step.rotation.x=.083*speed*sin(dray.gait+dray.s*.27)+.168*sin((time-dray.swing)*11)*clamp(1-(time-dray.swing)*.82)
 setCarterPose(dray)
 if(!dray.baggage)shiftLoad(dray,dray.loosen||0,dray.tip||0,dray.tug||0)
}
function cartLocal(dray,u,h,v){
 return dray.root.localToWorld(new V(u,h,v))
}
const roadCarts=[false,true].map((west,i)=>{
 const dray=freightSeat(west)
 dray.dir=west?-1:1
 dray.s=west?highRoad.nearest(204,111):highRoad.nearest(-62,34)
 Object.assign(dray,{waved:-1,swing:-5,linger:-1,groan:0,clack:0,callAfter:-1})
 alignToRuts(dray)
 return dray
})


// Two neighbours making their own rounds. Distance, not a list of
// teleports, drives the wheels, the horse and the sound on the ground.
const cartStops=[[-170,47],[-111,36],[-38,34],[48,34],[95,34],[174,35],[257,37],
 [242,113],[180,111],[79,111],[-49,113],[-153,119]].map(q=>highRoad.nearest(...q))
const slipLanes=[[-219,70],[-154,44],[94,34],[211,35],[270,73],[208,111],[39,111],[-100,114],[-196,120]]
    .map(q=>highRoad.nearest(...q))
function cartRecord(d){
 const log=journey.wagons??={}
 return log[d.speaker.role]??={journeys:0}
}
function alongCircuit(d,s){
 return ((s-d.s)*d.dir+highRoad.len)%highRoad.len
}
function aheadOfCart(d,u,v){
 const dx=u-d.u,dz=v-d.v
 return {across:dx*cos(d.yaw)-dz*sin(d.yaw),forward:-dx*sin(d.yaw)-dz*cos(d.yaw)}
}
function gapToCart(d,u,v){
 const q=aheadOfCart(d,u,v)
 const dy=q.forward
 const dx=abs(q.across)
 return Math.min(hypot(Math.max(0,dx-.816),Math.max(-1.16-dy,dy-1.43,0)),
     hypot(Math.max(0,dx-.384),Math.max(1.28-dy,dy-3.884,0)))
}
function rollingUnderfoot(u,v){
 if(muster.inRoad(u,v)||porters.under(u,v))return true
 for(let d of roadCarts)if(d.root.visible&&dist(d.u,d.v)<6.38){
   const next=gapToCart(d,u,v)
   if(next<.296&&next<gapToCart(d,x,z))return true
 }
 return false
}
function carterWords(d,...words){
 speech(...words)
 currentTalker=d.speaker
}
function shoutForRoom(d){
 if(d.callAfter>time||activity&&!inSaddle()||listening()||tailWatch||watching||journey.session<13)return
 if(murmur(d.west?'haulYell':'liftYell')){
    currentTalker=d.speaker
    ambientDue=time+9
    d.callAfter=time+48
 }
}
function hailCart(d){
 if(activity||phase||tailWatch||escortActive())return
 if(d.speed<.456&&dist(d.u,d.v)<3.69)return stepUp(d)
 const id=d.west?'haulWave':'liftWave'
 d.waved=time+14
 d.invited=time+1
 carterWords(d,d.speed>1?'liftAsk':'liftHold',id)
}
function byTheRoad(d,near){
 if(near>11.32||activity||transition||fieldMap||rowTask||journey.jail===1&&offering.visible||
    tailWatch||watching||escortActive()||inYard||phase||blocked(d.u,d.v,x,z,true))return
 const {speaker:s,west:w}=d
 const high=d.root.position.y
 reachPerson(s.x,high+1.971,s.z,.531,()=>hailCart(d))
 if(near<4.966){
    const step=cartLocal(d,.619,.921,-.735)
    reach(step.x,step.y,step.z,.61,()=>hailCart(d))
    reach(d.u,high+.833,d.v,.719,()=>hailCart(d))
 }
 if(listening()||time<ambientDue||time<d.callAfter||d.waved>=time||journey.session<26)return
 if(near<6.298&&inView(d.u,d.v,.841)&&!journey.comments[d.speaker.role+'-hello']){
    if(murmur(w?'haulHi':'liftHi')){
       currentTalker=s;ambientDue=time+11;d.waved=time+6.281
       d.callAfter=time+20
       journey.comments[s.role+'-hello']=true
    }
 }else if(near<5.11&&w&&time-d.waved<2.72&&time-d.waved>0&&inView(d.u,d.v,.424)){
    if(murmur('haulWait')){currentTalker=s;d.callAfter=time+57}
 }
}
function cartAge(d,dt,near){
 const ride=activity?.cart===d?activity:null,called=d.waved>time
 let limit=d.west?3.816:3.472
 const bend=normTurn(progressOf(d,6).angle-progressOf(d,0).angle)
 limit*=1-.505*clamp(abs(bend)*1.28)
 if(called||ride?.out!=null||ride&&ride.t<1.66||time<d.linger)limit=0
 if(ride?.shifting)limit=Math.min(limit,.916)
 if(near<14&&!ride){
    const {across,forward}=aheadOfCart(d,x,z)
    if(abs(across)<1.254&&forward>1.05&&forward<10.13){
       // Stop before the horse reaches someone's shoulder. A player
       // crossing the lane continues to move while the driver yields.
       const cap=Math.sqrt(Math.max(0,(forward-4.963)*5.466))
       if(cap<limit&&forward<7.2&&abs(across)<.935&&!called)shoutForRoom(d)
       limit=Math.min(limit,cap)
    }
 }
 if(befriended&&ridingHorse.visible&&hypot(mount.u-d.u,mount.v-d.v)<14.442){
    let cap=roomForDray(d)
    if(cap<limit&&inSaddle()&&!called)shoutForRoom(d)
    limit=Math.min(limit,cap)
 }
 // Regular stops are independent of the player. A call can hold the
 // cart a little longer. There is no fare, timer or transport menu.
 let nearest=1e4,station
 for(let at of cartStops){
    let ahead=alongCircuit(d,at)
    if(ahead<nearest&&!(d.station===at&&ahead<10)){nearest=ahead;station=at}
 }
 if(nearest<3.47)limit=Math.min(limit,Math.sqrt(Math.max(.29,nearest*4.131)))
 if(nearest<.171){
   d.linger=time+4.33+.577*cos(station)
   d.station=station
   if(ride&&ride.t>21&&time>(ride.lastWord||0)+4.17&&!listening()&&!ride.shifting&&ride.out==null&&!ride.called){
      ride.called=true
      carterWords(d,d.west?'haulSide':'liftSide')
   }
 }
 const old=d.speed,brake=called||ride?.out!=null?4.62:3.249
 d.speed+=clamp(limit-old,-dt*brake,dt*1.777)
 d.brake=(d.speed-old)/(dt||1)
 let delta=(old+d.speed)*dt*.5
 if(near<8.371&&!ride&&delta>0){
    const {across,forward}=aheadOfCart(d,x,z)
    if(abs(across)<1.237&&forward>=1.019){
       if(abs(across)<.748&&forward>2.1)delta=Math.min(delta,Math.max(0,forward-4.208))
       else if(forward<2.163)delta=Math.min(delta,Math.max(0,forward-1.64))
    }
 }
 if(delta>0&&befriended&&ridingHorse.visible&&hypot(mount.u-d.u,mount.v-d.v)<8.154){
   const at=progressOf(d,delta),head=progressOf(d,delta+drayLength)
   const q={u:at.u,v:at.v,yaw:Math.atan2(at.u-head.u,at.v-head.v)}
   const after=cartToMare(q)
   if(after<.551&&after<cartToMare(d)-.00001){d.speed=0;delta=0}
 }
 d.s=(d.s+delta*d.dir+highRoad.len)%highRoad.len
 d.gait+=delta*4.391
 if(ride)ride.distance+=delta
 return delta
}
function streetCarts(dt){
 watchLooseMare(dt)
 const running=!phase&&!inPrologue&&activity?.kind!=='driver'&&activity?.kind!=='landing'&&!room
 for(let d of roadCarts){
    if(d.fell)droppedLoad(d)
    if(!running||journey.day===2&&!d.west){
       d.root.visible=false;continue
    }
    const near=dist(d.u,d.v),own=activity?.cart===d
    d.root.visible=near<103
    const ds=cartAge(d,dt,near)
    if(d.root.visible){
       alignToRuts(d,ds)
       if(!own)byTheRoad(d,near)
       if(ds>.0001&&near<45){
          const a=clamp(d.speed/3.8),fade=1-smooth(near/43),p=soundPlace(d.u,d.v)
          if(time>d.clack){
             clop(own?-.085:p,(own?.077:.152)*fade)
             d.clack=time+clamp(1.108/Math.max(d.speed,.48),.338,.846)
          }
          if(time>d.groan){
             cue('creak',.091*fade,own?.249:p,.621+.372*a)
             d.groan=time+1.744+.316*cos(d.s*.617)
          }
       }
    }else{
       const {u,v}=progressOf(d,0)
       d.u=u;d.v=v
    }
 }
}
// Roaming people yield to the wheel on their side and find their way
// back to the next street corner once the load has gone past.
// When two teams stand abreast, moving directly away from one can push
// someone into the other. Walk out lengthwise, then turn onto the verge.
// Throw the short path away as soon as either driver sets off.
function betweenTeams(g,dt){
 let lane=g.between
 if(lane&&(time>lane.until||lane.carts.some(d=>!d.root.visible||d.speed>.127))){
    g.between=lane=null
 }
 if(!lane){
    if(g.recheck>time)return null
    const carts=muster.carts.filter(d=>d.root.visible&&d.speed<=.127&&
       abs(d.u-g.x)<9&&abs(d.v-g.z)<9&&gapToCart(d,g.x,g.z)<3.378)
    if(carts.length<2)return null
    const lead=carts[0],c=cos(lead.yaw),s=sin(lead.yaw)
    const clear=(a,b)=>free(a,b)&&carts.every(d=>gapToCart(d,a,b)>.268)&&dist(a,b)>.643
    // Resolve both the shoulder width between the wheels and a person
    // who materialises close to a loaded cart when the street streams in.
    const quarters=(a,b)=>clear(a*.25,b*.25)
    const next=g.leader||g.path?.[g.next]
    const advance=(next?.x??next?.[0]??g.x)-g.x,down=(next?.z??next?.[1]??g.z)-g.z
    const width=carts.map(d=>aheadOfCart(lead,d.u,d.v).across)
    let best=1e3,path
    for(let across of [Math.min(...width)-2.554,Math.max(...width)+2.554])for(let along of [5.42,-2.924]){
       const u=lead.u+c*across-s*along,v=lead.v-s*across-c*along
       if(!clear(u,v))continue
       const road=footPath(4*g.x,4*g.z,4*u,4*v,2328,quarters,4,false)
       const cost=road.length*.25+.61*hypot(g.x+advance-u,g.z+down-v)
       if(road.length&&cost<best){best=cost;path=road}
    }
    g.recheck=time+1.41
    if(!path)return null
    g.between=lane={path:path.map(([a,b])=>[a*.25,b*.25]),carts,until:time+10.61}
    g.trail=[]
 }
 const target=lane.path[0]
 const d=hypot(g.x-target[0],g.z-target[1])
 if(d<.103){
    lane.path.shift()
    if(!lane.path.length)g.between=null
    return false
 }
 if(dist(...target)<.525)return false
 if(movePerson(g,...target,1.481,dt))return true
 g.between=null
 return null
}
function passingWheel(g,dt){
 if(activity?.kind==='buckets'||g.reclaim||g===activeFace)return null
 if(g.between){const edge=betweenTeams(g,dt);if(edge!==null)return edge}
 const byHorse=makeWayForMare(g,dt)
 if(byHorse!==null)return byHorse
 const dodge=porters.pass(g,dt)
 if(dodge!==null)return dodge
 for(let d of muster.carts){
    if(!d.root.visible||hypot(g.x-d.u,g.z-d.v)>10.78)continue
    const {across,forward}=aheadOfCart(d,g.x,g.z)
    if(g.kind==='walk'&&!g.led&&!g.atWindow&&d.speed<=.127&&
       abs(across)<=1.984&&forward> -2.26&&forward<6.04){
       const edge=betweenTeams(g,dt)
       if(edge!==null)return edge
    }
    if(forward< -1.574||forward>5.247+d.speed*.896||abs(across)>1.425)continue
    if(abs(across)>1.349)return false
    const side=across>0?1:-1
    const u=g.x+cos(d.yaw)*.44*side,v=g.z-sin(d.yaw)*.44*side
    if(free(u,v)&&dist(u,v)>.85&&!muster.carts.some(other=>other!==d&&other.root.visible&&
       gapToCart(other,u,v)<.31&&gapToCart(other,u,v)<gapToCart(other,g.x,g.z))){
       g.trail=[];g.angle=g.yaw
       return movePerson(g,u,v,2.316,dt)
    }
 }
 return null
}

