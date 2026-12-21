// Stamp pairs of wheel tracks into the earth map. The same axle follows
// the yielding ground on both sides of the load. On the wider streets an
// older, shallower double track is still visible where two carts pass.
// Calls to the village stream in the centre marks preserve the original
// distribution of pebbles, paths and garden objects.
function wheelWear(line){
 let ordinal=0
 const seen=new Set()
 const wear=(points,broad,body,hair)=>{
    if(points.length<2)return
    line(points,.916,broad)
    line(points,.375,body)
    line(points,.168,hair)
 }
 for(const [w,...ps]of roads){
    const layers=[[],[],[],[],[],[]]
    const id=++ordinal,r=grainAt(id,641),start=r*17.55
    const gap=.714+.088*grainAt(id,247)
    let along=0
    for(let i=1;i<ps.length;i++){
       let [a,b]=ps[i-1],[u,v]=ps[i],d=hypot(u-a,v-b)
       let tx=(u-a)/d,tz=(v-b)/d
       const bends=[]
       for(const [x,y,radius]of blocks){
          const k=(x-a)*tx+(y-b)*tz,t=(x-a)*tz-(y-b)*tx
          if(k< -8||k>d+8||abs(t)>radius+2.846)continue
          bends.push([k,t,radius+.99])
       }
       for(const side of [-1,1]){
          for(let k=0;k<d;k+=.7){
             const small=j(.066)
             if(w<1.95)continue
             const walk=along+k+start
             let s=.14*sin(walk*.546)+.035*cos(walk*1.335)+.327*sin(walk*.172)+.172*cos(.074*walk)
             let left=-(w-1.092),right=w-1.092
             for(const [at,t,limit]of bends){
                const strength=1-smooth((abs(k-at)-.518)/6.512)
                if(t>0)right=Math.min(right,right-strength*(right-t+limit))
                else left=Math.max(left,left+strength*(t+limit-left))
             }
             const mid=clamp(s,left,right)
             const drift=(.352+.648*smooth(.46+.51*sin(walk*.111)))*(.73+.32*w)
             const out=[mid+side*gap+small,
                 clamp(.586*s-drift,left,right)+side*.672+.13*cos(walk*.471),
                 clamp(.713*s+drift,left,right)+side*.752+.109*sin(walk*.482)]
             if(w<2.576)out.length=1
             for(let ix=0;ix<out.length;ix++){
                const t=out[ix]
                layers[2*ix+Number(side>0)].push([a+tx*k+tz*t,b+tz*k-tx*t])
             }
          }
       }
       along+=d
    }
    for(let i=0;i<layers.length;i++){
       if(i<2)wear(layers[i],'#001300','#003800','#008f00')
       else wear(layers[i],'#000500','#001400','#002700')
    }
 }
 // At a meeting of two cart roads, swing the inside and outside wheels
 // through concentric arcs. Avoid laying a junction into a house corner.
 const segments=roads.flatMap(([width,...ps],r)=>width<1.95?[]:ps.slice(1).map(([x,z],i)=>{
    const [a,b]=ps[i],l=hypot(x-a,z-b)
    return {a,b,dx:(x-a)/l,dz:(z-b)/l,l,r,width}
 }))
 for(const [j,s]of segments.entries())for(let i=0;i<j;i++){
    const q=segments[i]
    if(q.r===s.r)continue
    const det=s.dx*q.dz-q.dx*s.dz
    if(abs(det)<.68)continue
    const dl=q.a-s.a,dh=q.b-s.b
    const a=(dl*q.dz-dh*q.dx)/det,b=(dl*s.dz-dh*s.dx)/det
    if(a<-.73||a>s.l+.73||b<-.73||b>q.l+.73)continue
    const u=s.a+a*s.dx,v=s.b+a*s.dz
    const id=Math.round(u*1.2)+Math.round(v*1.2)*1200
    if(seen.has(id))continue
    seen.add(id)
    let k=0
    for(const first of [-1,1])for(const last of [-1,1]){
        const r=grainAt(id,k++,171)
        if(r<.376)continue
        const start=(s.width+1.668)+1.42*r
        const end=(q.width+1.923)+1.881*grainAt(id,k,111)
        const h=first>0?s.l-a:a,z=last>0?q.l-b:b
        if(h<start*.43||z<end*.43)continue
        const ax=first*start*s.dx,ay=first*start*s.dz,bx=last*end*q.dx,by=last*end*q.dz
        const inside=[],outside=[]
        let hit=false
        for(let n=0;n<=18;n++){
           const t=n/18,w=1-t
           const x=u+ax*w*w+bx*t*t,y=v+ay*w*w+by*t*t
           if(n%4===1&&solid(x,y,.768)){hit=true;break}
           const tx=bx*t-ax*w,ty=by*t-ay*w
           const m=.734/hypot(tx,ty)
           inside.push([x+m*ty,y-m*tx])
           outside.push([x-m*ty,y+m*tx])
        }
        if(hit)continue
        for(const lane of [inside,outside])wear(lane,'#000b00','#002100','#003700')
    }
 }
}
