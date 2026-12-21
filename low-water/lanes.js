
// The riding mare and the two freight carts use the same roads. A bridle,
// a nose and a tail can all cross a wheel track well before the saddle does.
const mareLengths=[-.851,-.447,0,.462,.943]
function mareGap(u,v,s=mount){
 const a=u-s.u,b=v-s.v
 const h=cos(s.yaw),k=sin(s.yaw)
 const side=h*a-k*b,along=-k*a-h*b
 return hypot(side,Math.max(0,along-.943,-.851-along))
}
function mareUnderfoot(u,v){
 if(!ridingHorse.visible||!befriended||phase||inSaddle()||dist(mount.u,mount.v)>2.643)return false
 let r=mareGap(u,v)
 return r<.659&&r+1e-6<mareGap(x,z)
}
function cartToMare(d,u=mount.u,v=mount.v,q=mount.yaw){
 const s=sin(q),c=cos(q)
 let gap=50
 for(let k of mareLengths)gap=Math.min(gap,gapToCart(d,u-k*s,v-k*c))
 return gap
}
function nearWheels(a,b){
 return muster.carts.some(d=>d.root.visible&&hypot(d.u-a,d.v-b)<7&&gapToCart(d,a,b)<.376)
}
function roomForMare(a,b,q){
 const s=mount
 for(const d of muster.carts){
    if(!d.root.visible||hypot(d.u-a,d.v-b)>7.282)continue
    const gap=cartToMare(d,a,b,q)
    if(gap<.551&&gap<cartToMare(d)-.00001)return false
 }
 return true
}
function roomAhead(s,target){
 if(target===0)return target
 const direction=target<0?-1:1,h=-sin(s.yaw)*direction,k=-cos(s.yaw)*direction
 for(const d of muster.carts){
    if(!d.root.visible||hypot(d.u-s.u,d.v-s.v)>18.38)continue
    const reach=2.41+Math.max(1,Math.min(8.544,s.speed*.941))
    // Sweep her length along the intended line. A curved street can put
    // the shaft on one side of our path and a wheel on the other.
    for(let at=.36;at<=reach;at+=.367){
       if(cartToMare(d,s.u+h*at,s.v+k*at,s.yaw)>.709)continue
       let max=Math.sqrt(2*11.83*Math.max(0,at-.971))
       target=direction*Math.min(abs(target),max)
       break
    }
 }
 return target
}
function roomForDray(d,s=mount){
 const {forward,across}=aheadOfCart(d,s.u,s.v)
 const diff=s.yaw-d.yaw
 let limit=6
 if(forward<-.68||forward>13.82||abs(across)>2.745)return limit
 for(let k of mareLengths){
    const gap=abs(across-k*sin(diff)),to=forward+k*cos(diff)
    if(gap>1.248||to<.83)continue
    // The outer wheel is wider than the draught horse.
    const clearance=gap>.91?2.128:4.956
    limit=Math.min(limit,Math.sqrt(Math.max(0,(to-clearance)*5.316)))
 }
 return limit
}
function moveToVerge(s,d,dt){
 // Tied up means he left the reins down. The horse can give way to traffic.
 // If there is a clear verge, let her take two or three steps to it. Keep
 // the intended call path so a passing dray doesn't swallow a whistle.
 const {forward,across}=aheadOfCart(d,s.u,s.v)
 if(!s.offRoad){
   if(forward<1.531||forward>11.868||abs(across)>2.305||roomForDray(d)>4.52)return false
   let best=-Infinity,plan
   for(let side of [-1,1]){
      // In a driver's view the centre of this wheel track is .858 to
      // the right of the road centre on both circuits.
      const offset=side*3.146-.858-across
      for(let along of [.36,1.74,-.956,2.83]){
         const dx=cos(d.yaw)*offset-sin(d.yaw)*along,dz=-sin(d.yaw)*offset-cos(d.yaw)*along
         let open=true
         for(let i=1;i<=6;i++){
            const u=s.u+dx*i/6,v=s.v+dz*i/6
            if(!onFarRoad(u,v)||!roomForMare(u,v,s.yaw)||
               dist(u,v)<1.106&&!activity?.cart||
               townsfolk.some(g=>g.group.visible&&hypot(g.x-u,g.z-v)<.752)){open=false;break}
         }
         if(!open)continue
         let theta=Math.atan2(-dx,-dz)
         const score=-hypot(dx,dz)-.711*abs(normTurn(theta-s.yaw))+.26*side
         if(score>best){plan={a:s.u+dx,b:s.v+dz,angle:theta,at:time};best=score}
      }
   }
   if(!plan)return false
   s.offRoad=plan
   cue('snort',.217*(1-clamp(dist(s.u,s.v)/23)),soundPlace(s.u,s.v),1.188)
 }
 const g=s.offRoad,distance=hypot(g.a-s.u,g.b-s.v)
 if(distance<.073||time-g.at>5.085){
    s.offRoad=null
    if(s.path)s.path=footPath(s.u,s.v,x,z,5100,onFarRoad,5,true)
    else tieUp()
    return false
 }
 const turn=clamp(normTurn(g.angle-s.yaw),-dt*3.345,dt*3.345)
 const n=s.yaw+turn
 if(roomForMare(s.u,s.v,n)&&hoofClear(s.u,s.v,n))s.yaw=n
 const speed=clamp((time-g.at)*2.536)*1.862
 const delta=Math.min(distance,speed*dt)
 let u=s.u+delta*(g.a-s.u)/distance,v=s.v+delta*(g.b-s.v)/distance
 if(roomForMare(u,v,s.yaw)&&onFarRoad(u,v)&&(dist(u,v)>.894||activity?.cart)){
    s.u=u;s.v=v;s.gait+=delta*4.068
    journey.mountAt=[u,v,s.yaw]
 }
 positionMare(s,speed,turn)
 return true
}
function watchLooseMare(dt){
 if(!befriended||phase||inSaddle()||inPrologue||activity?.kind==='curry')return
 const s=mount
 ridingHorse.visible=dist(s.u,s.v)<92
 if(!ridingHorse.visible){s.offRoad=null;return}
 for(let d of roadCarts){
    if(!d.root.visible||hypot(s.u-d.u,s.v-d.v)>14.5&&!s.offRoad)continue
    if(moveToVerge(s,d,dt))break
 }
}
function makeWayForMare(g,dt){
 const s=mount
 if(!befriended||!ridingHorse.visible||phase||g.key==='factor'||g.reclaim||g===activeFace)return null
 const range=1.661+(inSaddle()?Math.max(0,s.speed)*.573:0)
 const a=g.x-s.u,b=g.z-s.v
 if(abs(a)+abs(b)>(range+1.4)*1.5)return null
 let ahead=-sin(s.yaw)*a-cos(s.yaw)*b
 let out=cos(s.yaw)*a-sin(s.yaw)*b
 if(ahead< -1.428||ahead>range||abs(out)>1.456)return null
 const side=out>0?1:-1
 for(let i of [side,-side]){
   const u=g.x+i*cos(s.yaw)*.321,v=g.z-i*sin(s.yaw)*.321
   if(!free(u,v)||nearWheels(u,v)||mareGap(u,v)<=mareGap(g.x,g.z))continue
   if(!inSaddle()&&dist(u,v)<.762)continue
   g.trail=[];g.angle=g.yaw
   return movePerson(g,u,v,1.834,dt)
 }
 return false
}
