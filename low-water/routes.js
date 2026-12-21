// Short-lived routes for a person trying to get to a specific place.
// The walkability predicate is shared with the player and the patrol simulation.
function footPath(a,b,u,v,max=14000,valid=free,start=1,corners=false){
 // Footpaths to the wet end of a pier must stay on the boards. The
 // inland guard routes still start at +1, and back-country paths supply
 // their own passability and bounds.
 if(start===1&&valid===free&&(b<1||v<1)){
   start=-20
   valid=(a,b)=>(b>=0||deck(a,b))&&free(a,b)
 }
 function nearest(m,n){
  let i=Math.round(m),j=Math.round(n)
  let best=null,bd=10
  for(let dx=-2;dx<3;dx++)for(let dz=-2;dz<3;dz++){
    const d=hypot(i+dx-m,j+dz-n)
    if(d<bd&&valid(i+dx,j+dz)&&j+dz>=start){best=[i+dx,j+dz];bd=d}
  }
  return best
 }
 const from=nearest(a,b),to=nearest(u,v)
 if(!from||!to)return []
 const open=[],best=new Map()
 function push(node){
  let i=open.length
  open.push(node)
  while(i&&open[(i-1)>>1].f>node.f){open[i]=open[(i-1)>>1];i=(i-1)>>1}
  open[i]=node
 }
 function pop(){
  const result=open[0],last=open.pop()
  if(open.length){
   let i=0
   while(2*i+1<open.length){
    let k=2*i+1
    if(k+1<open.length&&open[k+1].f<open[k].f)k++
    if(last.f<=open[k].f)break
    open[i]=open[k];i=k
   }
   open[i]=last
  }
  return result
 }
 push({u:from[0],v:from[1],f:0,g:0})
 let steps=0
 while(open.length&&steps++<max){
  let t=pop()
  if(t.u===to[0]&&t.v===to[1]){
    let path=[]
    while(t){path.push([t.u,t.v]);t=t.previous}
    return path.reverse()
  }
  const key=t.u*4096+t.v
  if(t.g>(best.get(key)??Infinity))continue
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    if(!i&&!j)continue
    let m=t.u+i,n=t.v+j
    if(n<start)continue
    const tag=m*4096+n
    const cost=t.g+(i*j?1.414214:1)
    if(cost>=(best.get(tag)??Infinity)||!valid(m,n)||!valid(m-i*.5,n-j*.5))continue
    if(corners){
      let clear=true
      for(let a=1;a<12;a++){
        if(a!==6&&!valid(m-i*a/12,n-j*a/12)){clear=false;break}
      }
      if(!clear||i*j&&(!valid(m-i,n)||!valid(m,n-j)))continue
    }
    best.set(tag,cost)
    let d=hypot(to[0]-m,to[1]-n)
    push({u:m,v:n,g:cost,f:cost+1.095*d,previous:t})
  }
 }
 return []
}
const watchRounds=[
 [43,45.66],[39,35],[57,34],[89,34],[96,38],[96,56],[96,68],[67,68],[39,68],[39,34],[18,33],[-8,34],[-19,46],[-19,57],[-15.4,61.6]
]
const pauses={2:3.8,5:6.1,7:4.01,9:4.27,11:5.1,14:5}
let tailWatch=null,missedTail=0
function startShadow(k=0){
 const g=locals.rounds
 tread.erase(g)
 g.x=watchRounds[k][0];g.z=watchRounds[k][1];g.yaw=PI
 journey.watch=2
 tailWatch={node:k,path:[],dwell:time+(k?3.42:5.2),silent:0,sight:0,checkpoint:k,wait:0,retried:false}
 if(!k)speech("watchStart")
 chart=false;showChart()
 label('Follow at a distance   ·   Keep him in sight')
}
function tailFailure(reason){
 const from=tailWatch.checkpoint
 missedTail++
 let [u,v]=watchRounds[from]
 let behind=from===0?[43,53]:watchRounds[Math.max(0,from-1)]
 let length=hypot(u-behind[0],v-behind[1])
 let pass=footPath(...behind,u,v)
 const pos=from===0?[35,49]:pass[Math.max(0,pass.length-11)]||[u,v+9]
 fade(reason,()=>{
   travelTo(...pos,Math.atan2(pos[0]-u,pos[1]-v))
   startShadow(from)
 })
}
function followWatch(dt){
 const g=locals.rounds
 if(journey.watch===3){
  g.group.visible=false;g.hidden=true;tailWatch=null;return
 }
 let d=dist(g.x,g.z)
 if(!tailWatch){
   if(!g.group.visible)return
   faceVisitor(g,dt,d)
   if(journey.watch===1&&d<18&&d>2.4)reachPerson(g.x,g.group.position.y+1.27,g.z,.89,startShadow)
   else if(d<2.4)reachPerson(g.x,g.group.position.y+1.27,g.z,.61,()=>tellWatch(g)||speech("watchHalt"))
   return
 }
 const w=tailWatch
 let moving=false,dx=x-g.x,dz=z-g.z
 g.group.visible=true
 let face=(dx*sin(g.yaw)+dz*cos(g.yaw))/Math.max(.01,d)
 let open=!blocked(g.x,g.z,x,z,crouch)
 let looking=inView(g.x,g.z,.44)&&open&&d<32&&abs(pitch)<.71
 // Walking with his fresh heel marks under your gaze buys time
 // around a turn. It will not tell you where he went before you met him.
 const reading=!looking&&d<36&&tread.reading(g)
 w.silent=looking?Math.max(0,w.silent-dt*3):w.silent+(reading?.17:1)*dt
 if(w.silent>5||d>30)$("stance").textContent="Losing him…"
 if(w.silent>13||d>44){speech('watchLost');return tailFailure('Lost in the crowd  ·  Pick up his trail')}
 let watchingBack=w.dwell>time&&w.node>0
 let spotted=d<2.55||open&&face>.603&&d<(crouch?6.67:12.92)||d<6.73&&keys.ShiftLeft&&(keys.KeyW||keys.KeyS)
 w.sight=clamp(w.sight+dt*(spotted?(d<3.1?1.05:.572):-.73))
 if(w.sight>.08)$("stance").textContent="He’s looking your way"
 $("shade").style.boxShadow="inset 0 0 98px rgba(176,62,25,"+(.74*w.sight)+")"
 if(w.sight>=1){speech('watchHalt');return tailFailure('He spotted you  ·  Stay back when he turns')}
 if(w.dwell<=time){
   if(!w.path.length){
     const next=watchRounds[w.node+1]
     if(!next){
       if(d<15&&open){
         journey.watch=3
         speech('watchEnd','watchStop')
         stateNote('He’ll take the other man inside. N  ·  Supper')
         g.hidden=true
         tailWatch=null;return
       }
       $("stance").textContent='Get close enough to hear'
       faceVisitor(g,dt,39,false);return
     }
     w.path=footPath(g.x,g.z,...next)
     if(!w.path.length)throw Error('No route to watch stop '+[w.node+1])
   }
   if(w.path.length&&hypot(w.path[0][0]-g.x,w.path[0][1]-g.z)<.211)w.path.shift()
   if(w.path.length){
    moving=movePerson(g,...w.path[0],1.897,dt)
    if(!moving){
      w.wait+=dt
      if(w.wait>1){w.path=[];w.wait=0}
    }else w.wait=0
   }
   if(!w.path.length){
    w.node++;w.dwell=time+(pauses[w.node]||0)
    if([5,9,11].includes(w.node))w.checkpoint=w.node
    if(w.node===5)speech("watchMarket")
    if(w.node===9)speech("watchGo")
    if(w.node===11)speech("watchBridge")
   }
 }else if(watchingBack){
   const a=g.yaw+PI
   g.yaw+=dt*(w.node%2?1.07:-.88)
 }
 g.group.position.set(g.x,g.pace.floorHeight(g,dt,moving)-.011,g.z)
 g.group.rotation.y=g.yaw
 g.pace(g.step,moving?1:0,0,g===activeFace)
 if(moving){tread.steps(g,g.x,g.z,'rounds');footfall(g,d)}
}

