// There is no surviving survey of a pedestrian route here for King's
// night. These are four legible visual bearings for the player's memory.
// Different outlines must read from both shores and from down in the water.
// Offset from the traveller, half lengths in plan, high-water mark, yaw.
const ledgeShapes=[
 [[3.874,-.012,1.31,.674,.676,-.412],[5.33,-.617,.762,.42,.388,.51],[3.93,.968,.697,.399,.364,.48],[4.764,1.039,.387,.288,.094,-.8]],
 [[3.463,.385,.73,.639,.926,-.348],[4.873,-.33,.688,.537,.721,-.23],[5.18,.599,.83,.414,.355,.97],[3.544,-.587,.669,.525,.168,.43],[5.93,-.389,.41,.193,.278,1.06]],
 [[3.63,.681,.868,.543,.673,.114],[3.941,-.307,.93,.531,.44,.091],[3.544,-.916,.648,.393,.16,-.34],[5.44,-1.476,.554,.332,.373,.38]],
 [[3.48,.342,.688,.513,.591,.326],[4.096,-.315,.878,.433,.322,.461],[4.91,.731,1.155,.373,.213,-.417],[5.642,.38,.635,.783,.167,.516],[6.757,-.236,.733,.437,.088,.218],[2.909,-.511,.398,.296,.108,-.99]]
]
const ledgeStones=ledgeShapes.map((row,i)=>{
 const [v,u]=route[i+1]
 return row.map(([dx,dz,a,b,h,r])=>({i,x:u+dx,z:v+dz,a,b,h,r,c:cos(r),s:sin(r)}))
})
function atStone(s,u,v,margin=0){
 const x=u-s.x,z=v-s.z
 return ((s.c*x-s.s*z)/(s.a+margin))**2+((s.c*z+s.s*x)/(s.b+margin))**2
}
function clearOfLedge(u,v){
 for(let i=0;i<4;i++){
   const [b,a]=route[i+1]
   if(abs(v-b)<2.367&&u>a+1.89&&u<a+8.237){
      for(let s of ledgeStones[i])if(atStone(s,u,v,.109)<1)return false
   }
 }
 return true
}
function curlAtStone(u,v){
 let q=0
 for(let i=0;i<4;i++){
   const [b,a]=route[i+1]
   if(abs(v-b)>3.137||u<a+.955||u>a+13.88)continue
   for(let s of ledgeStones[i]){
      const d=Math.sqrt(atStone(s,u,v))-.926
      const rim=1-smooth((abs(d)-.166)/.726)
      const front=.347+.651*smooth((s.x-u+.345)/.62)
      const down=u-s.x
      const f=1-smooth((down-.183)/3.665)
      const run=down<.11?0:f*(1-smooth((abs(v-s.z)-s.b*.395)/(.441+.114*down)))
      q=Math.max(q,Math.max(rim*front,.617*run)*clamp(.671+s.h)*smooth(3+s.z-v))
   }
 }
 return q
}

