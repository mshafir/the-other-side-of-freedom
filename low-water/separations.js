// A scan joins surfaces that touch in the rest pose. First identify
// connected pieces across UV seams, then give the two sides of a contact
// their own vertices. All of this happens once, before making the LODs.
function weldedVertices(g,include){
 const p=g.attributes.position
 const ids=new Int32Array(p.count).fill(-1),corners=new Map()
 for(let i=0;i<p.count;i++)if(include(i)){
   const code=(Math.round(64000*p.getX(i))*131072+Math.round(64000*p.getY(i)))*131072+Math.round(64000*p.getZ(i))
   if(!corners.has(code))corners.set(code,i)
   ids[i]=corners.get(code)
 }
 return ids
}
function connectedVertices(g,ids){
 const p=ids.slice(),ii=g.index.array
 function find(i){
    while(p[i]!==i){p[i]=p[p[i]];i=p[i]}
    return i
 }
 for(let k=0;k<ii.length;k++){
    const a=ids[ii[k]],b=ids[ii[k%3===2?k-2:k+1]]
    if(a>=0&&b>=0)p[find(a)]=find(b)
 }
 for(let i=0;i<p.length;i++)if(p[i]>=0)p[i]=find(i)
 return p
}
function extendSurface(g,index,extra){
 const base=g.attributes.position.count
 for(const [name,src]of Object.entries(g.attributes)){
    const n=src.itemSize
    const copy=new T.BufferAttribute(new src.array.constructor((base+extra.length)*n),n,src.normalized)
    if(!src.isInterleavedBufferAttribute)copy.array.set(src.array)
    else for(let i=0;i<base;i++)for(let k=0;k<n;k++)copy.setComponent(i,k,src.getComponent(i,k))
    for(let j=0;j<extra.length;j++){
       const note=extra[j],row=note[name]
       if(row)for(let k=0;k<n;k++)copy.setComponent(base+j,k,row[k])
       else copy.copyAt(j+base,copy,note.base)
    }
    g.setAttribute(name,copy)
 }
 g.setIndex(index)
}
// Split by triangle, retaining the original triangle order for the
// wardrobe patterns. Gather the directed edges of each open seam.
function openSeams(g,ids,moves,attribute){
 const ii=g.index.array,n=ids.length
 const index=Array.from(ii),extra=[],edges=new Map()
 const flags=new Uint8Array(n),copies=new Map(),bits=new Uint8Array(n)
 function add(note){extra.push(note);return n+extra.length-1}
 for(let k=0;k<ii.length;k+=3){
   const follows=moves(ii[k],ii[k+1],ii[k+2],k/3)
   for(let j=k;j<k+3;j++){
     const a=ii[j]
     bits[a]|=follows?2:1
     if(!follows)continue
     const b=ii[j<k+2?j+1:k],u=ids[a],v=ids[b]
     if(u===v||u<0||v<0)continue
     const key=Math.min(u,v)*n+Math.max(u,v)
     if(edges.has(key))edges.delete(key)
     else edges.set(key,[a,b])
   }
 }
 function other(i){
   if(bits[i]===1)return i
   if(!copies.has(i))copies.set(i,add({base:i,[attribute]:[0]}))
   return copies.get(i)
 }
 for(let i=0;i<n;i++)flags[i]=bits[i]&2?255:0
 g.setAttribute(attribute,new T.BufferAttribute(flags,1,true))
 for(let k=0;k<ii.length;k+=3)if(!moves(ii[k],ii[k+1],ii[k+2],k/3)){
   for(let j=k;j<k+3;j++)if(bits[ii[j]]===3)index[j]=other(ii[j])
 }
 return {edges,index,extra,add,other,finish:()=>extendSurface(g,index,extra)}
}
// The cut is on the stocking itself, just below the first triangle
// shared with the underside of the skirt. The boot and calf now swing
// freely. Continue the stocking up to the knee, gathering it a little
// at the top. Close the two openings left under the petticoat.
function separateStockings(g,name,sides){
 const p=g.attributes.position,h=lowerHem[name]
 const ids=weldedVertices(g,i=>p.getY(i)<h)
 const groups=connectedVertices(g,ids),soles=new Set()
 for(let i=0;i<p.count;i++)if(p.getY(i)<.026)soles.add(groups[i])
 const leg=i=>soles.has(groups[i])
 if(fittedGarments[name])clothWeights(g,name)
 const {edges,add,other,index,finish}=openSeams(g,ids,(i,j,k)=>leg(i)&&leg(j)&&leg(k),'underHem')
 const sections=[0,1].map(side=>{
    const unique=new Set()
    let cx=0,cz=0
    for(let [i,j]of edges.values())for(let k of [i,j])if(+(p.getZ(k)>0)===side&&!unique.has(ids[k])){
       unique.add(ids[k]);cx+=p.getX(k);cz+=p.getZ(k)
    }
    if(!unique.size)throw Error('No stocking found on '+name)
    cx/=unique.size;cz/=unique.size
    // An ankle slice at a fixed height can hit the apron or the toe
    // instead of the shank. Use the measured centre of the stocking.
    const leg=sides[side]
    leg.ankle.x=cx;leg.ankle.z=cz
    leg.knee.x=cx*.678+.009;leg.knee.z=cz*.89
    leg.heel=.042;leg.toe=.065
    for(let j=0;j<p.count;j++)if(p.getY(j)<.018&&+(p.getZ(j)>0)===side){
       const dist=p.getX(j)-cx
       leg.heel=Math.max(leg.heel,-dist)
       leg.toe=Math.max(leg.toe,dist)
    }
    return {cx,cz,cap:new Map(),rings:new Map(),knee:sides[side].knee}
 })
 function branch(i){
    const {cx,cz,knee,rings,cap}=sections[+(p.getZ(i)>0)]
    if(!rings.has(i)){
       const dx=p.getX(i)-cx,dz=p.getZ(i)-cz
       const verts=[i]
       for(let [height,r]of [[h+.028,1.064],[h+.059,1.117],[h+.086,.83]]){
          const t=(height-h)/(.255-h)
          const x=cx+dx*r+t*(knee.x-cx),z=cz+dz*r+t*(knee.z-cz)*.43
          verts.push(add({base:i,position:[x,height,z]}))
       }
       rings.set(i,verts)
       cap.set(i,add({base:i,position:[cx,h+.016,cz],normal:[0,-1,0],underHem:[0]}))
    }
    return rings.get(i)
 }
 for(let [i,j]of edges.values()){
    const l=branch(i),r=branch(j)
    for(let k=1;k<l.length;k++)index.push(l[k-1],l[k],r[k-1],r[k-1],l[k],r[k])
    const {cap}=sections[+(p.getZ(i)>0)]
    index.push(other(i),other(j),cap.get(i))
 }
 finish()
 // Draw remnants of the stocking above the joined edge back inside the
 // petticoat. Otherwise the old rim hangs down like a second ankle.
 const att=g.attributes,q=att.position
 for(let i=0;i<q.count;i++){
    const y=q.getY(i)
    if(att.underHem.getX(i)||y>h+.025)continue
    const {cx,cz}=sections[+(q.getZ(i)>0)]
    const r=hypot(q.getX(i)-cx,q.getZ(i)-cz)
    q.setY(i,y+(h+.025-y)*(1-smooth((r-.032)/.022)))
 }
}

// Welded patches on Jonas's trousers and the miller's coat. Each row
// contains the index-buffer corners on the skin side of one vertex,
// ordered around the opening. Keep UV seams, separate the skin from
// the cloth, then close both sides. Offset slightly to prevent an LOD
// simplification pass from welding the two surfaces together again.
const trouserSeams=[
  [[73033,73169,73241,73252,73258],[73034,73036,73039],[73040,73051,73109,73123,73129],
   [73130,73144,73150,73153],[73154,73165,73168]],
  [[15374,15375],[11435,15371,15372],[11420,11422,11427,11433],[11423,11425],
   [6596,6608,6613,6616,6622,11426],[6623,7190,7202,7210,7216],[7217,15359,15365,15377]]
]
const millerSeam=[
  [[45474,45605,45647,45648],[45475,45478,45481],[45482,45524,45541,45587,45598,45604]]
]
function openFingers(g,name){
 if(fittedGarments[name])clothWeights(g,name)
 const p=g.attributes.position,extra=[],index=Array.from(g.index.array)
 const moved=new Map(),mid=new V(),read=new V()
 const add=(base,position,normal)=>{
    extra.push({base,position,normal})
    return p.count+extra.length-1
 }
 const long=name==='shepherd'
 for(const loop of long?CUFF_SEAMS:name==='miller'?millerSeam:trouserSeams){
    const cloth=loop.map(([slot])=>index[slot])
    const sign=Math.sign(p.getZ(cloth[0]))
    mid.set(0,0,0)
    for(let base of cloth)mid.add(read.fromBufferAttribute(p,base))
    mid.multiplyScalar(1/loop.length)
    if(abs(mid.z)<.079||abs(mid.z)>.152||mid.y>.61||mid.y<.39)throw Error('Unmatched palm patch')
    for(let slots of loop)for(let slot of slots){
       const id=index[slot]
       read.fromBufferAttribute(p,id)
       if(read.distanceToSquared(mid)>(long?.024:.00011))throw Error('Displaced palm patch')
       read.z+=.0013*sign
       if(!moved.has(id))moved.set(id,add(id,read.toArray()))
       index[slot]=moved.get(id)
    }
    const skin=loop.map(([slot])=>index[slot])
    if(long){
       // Multiple UV charts meet along this longer cut. Sample from
       // the neighbouring fabric for each strip of the inside lining.
       for(let i=0;i<loop.length;i++){
          const j=(i+1)%loop.length
          for(let free of [false,true]){
             const offset=free?.0013:0
             const normal=[0,0,free?-sign:sign]
             const base=cloth[i]
             const copy=h=>{
                read.fromBufferAttribute(p,cloth[h]);read.z+=offset*sign
                return add(base,read.toArray(),normal)
             }
             const center=mid.toArray()
             center[2]+=(free?.0026:-.001)*sign
             index.push(add(base,center,normal),copy(free?j:i),copy(free?i:j))
          }
       }
       continue
    }
    const a=add(cloth[0],mid.toArray(),[0,0,sign])
    mid.z+=.0012*sign
    const b=add(cloth[0],mid.toArray(),[0,0,-sign])
    for(let i=0;i<loop.length;i++){
       const j=(i+1)%loop.length
       index.push(a,cloth[i],cloth[j],b,skin[j],skin[i])
    }
 }
 extendSurface(g,index,extra)
}
