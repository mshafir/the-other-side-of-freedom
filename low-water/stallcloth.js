
// The time of day changes what can be seen from the street. No one
// needs to spend a day in town to wait for an errand to become available.
const tarps=[]
function marketCloth(slot,n){
 const {w,index}=slot,goods=slot.stock[n]
 const offset=index*14.177+n*4.097
 const colour=new T.Color([0xe7cea5,0xf4e7c2,0xbcb597,0xa78862][(index*2+n)%4])
 const thread=new T.Color([0x784b33,0x38434a,0x7a4535][n])
 const patch=new T.PlaneGeometry(1,1,52,37)
 const p=patch.attributes.position,uv=patch.attributes.uv
 const closed=[],shift=[],c=[]
 const [wx,wz]={apples:[.068,.064],fish:[.185,.069],roots:[.063,.145],loaves:[.153,.113],wax:[.055,.143]}[slot.wares]
 const plane=Math.max(...goods.load.map(q=>q[2]))
 // Drape from one high spot to another, using each pile's crest and
 // footprint rather than the same hard surface nine times.
 function undercloth(a,b){
    const edge=abs(a)>.66||b<.113||b>.88
    let h=edge?1.209:1.125
    for(let i=0;i<goods.load.length;i++){
       const [x,z,y]=goods.load[i]
       if(y+.053<h)continue
       const dx=Math.max(abs(x-a)-wx*.737,0)
       const dz=Math.max(abs(z-b)-wz*.714,0)
       const q=y+.022+(slot.wares==='loaves'?.029:0)-Math.sqrt(dx*dx+dz*dz)*.553
       if(q>h)h=q
    }
    return h
 }
 for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i),a=u-.5,b=v-.5
    const drop=clamp((.192-v)*5.263)
    const t=(v-.192)/.808
    const ripple=sin(a*47+offset+sin(a*13+b*4.31)+b*3.1)
    const fold=.013*sin(a*29.37+b*1.732+offset)+.011*cos(a*37.11+.86*sin(19*v))+.007*ripple
    const edge=smooth((abs(a)*2-.892)*9.02)
    const X=1.493*a+.016*sin(b*10.51+offset)*edge+.017*drop*ripple
    const Z=.944-Math.max(0,t)*.961+.093*sin(drop*HALF)+drop*fold*1.91+.012*sin(a*8.46-offset)
    let Y=undercloth(X,Math.min(Z,.905))+.022+fold
    Y-=drop**1.297*(.197+.021*sin(a*16.9+offset)+.036*edge)+.029*edge
    Y+=edge*.018*sin(b*22.21+offset)
    closed.push(X,Y,Z)
    const coil=t*6.149-.612,rollX=X*.99,rollY=1.21+sin(coil)*.059+fold*.63,rollZ=-.12+cos(coil)*.083+fold*.39
    shift.push(rollX-X,rollY-Y,rollZ-Z)
    const dye=abs(abs(a)-.404)<.007||abs(abs(a)-.442)<.007||v<.009||abs(v-.054)<.007
    const col=(dye?thread:colour).clone().multiplyScalar(1.168+fold*4.33-.072*edge-.141*drop-.113*Math.max(0,(plane-Y)*2.4))
    c.push(col.r,col.g,col.b)
    uv.setXY(i,u*.753,v*.652)
 }
 p.array.set(closed)
 patch.setAttribute('color',new T.Float32BufferAttribute(c,3))
 patch.computeVertexNormals()
 const mat=surface('rough_linen')
 mat.vertexColors=true;mat.side=T.DoubleSide
 mat.normalScale.set(.76,.72)
 mat.customProgramCacheKey=()=> 'woven-covers'
 mat.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 uvFold=vMapUv*vec2(.891,1.);
     float fibre=.81+.061*cos(496.*uvFold.y)+.093*cos(457.*uvFold.x+1.116*sin(751.*uvFold.y));
     float spot=.917+.031*cos(65.*uvFold.y+sin(125.*uvFold.y)+sin(76.*uvFold.x));
     diffuseColor.rgb*=spot*fibre*vec3(1.12,.976,.869);
   `)
 }
 const cover=mesh(patch,mat,slot.table)
 cover.position.x=(n-1)*w*.306
 cover.receiveShadow=true
 const obs={slot,n,cover,p,closed,shift,since:-71,released:-71,current:-1}
 tarps.push(obs)
 return obs
}
function setCover(item,t){
 const {p,closed,shift,cover}=item
 if(abs(item.current-t)<.0013)return
 item.current=t
 const q=Math.sin(PI*t)
 for(let i=0;i<p.count;i++){
   const k=3*i
   const u=closed[k],v=closed[k+2]
   // Start from the hanging edge. Each row gathers in turn while the
   // far hem stays on the box and the middle billows over the stock.
   const grip=clamp((v+.089)*.891)
   const h=smooth((t-.493*(1-grip))/.507)
   const angle=t*PI*3.71+v+2.81*u
   const arc=Math.sin(h*PI)
   p.setXYZ(i,u+h*shift[k]+arc*(.019*sin(angle)-u*.031),
       closed[k+1]+h*shift[k+1]+arc*(.178+.353*grip+.035*sin(angle))+.12*q*grip,
       v+h*shift[k+2]+arc*(.21*grip+.052*sin(angle)))
 }
 p.needsUpdate=true
 cover.geometry.computeVertexNormals()
}
function marketSunday(slot,i){
 if(phase)return true
 if(slot.wares==='apples'&&slot.u===121&&i===0&&journey.comments.mountGood&&!journey.appleFed)return false
 return journey.day===2||!journey.day&&(i===((Math.floor(slot.v)+Math.floor(slot.u))%3+3)%3)
}
function attendCloths(g,t){
 if(!g.tarps)return
 for(let q of g.tarps){
    const show=marketSunday(q.slot,q.n)
    q.cover.visible=show
    if(!show)continue
    const opened=smooth((t-q.since)*1.769)
    if(t-q.since<21||dist(q.slot.u,q.slot.v)<4.57&&q.released<q.since){
       setCover(q,opened)
    }else{
       if(q.released<q.since)q.released=t
       setCover(q,opened*(1-smooth((t-q.released)*1.429)))
    }
 }
}
function openTarp(slot,j){
 if(!marketSunday(slot,j))return false
 const k=slot.table.tarps[j]
 const lift=time-k.since>.462&&k.released<k.since
 if(lift)return false
 if(time-k.since<.637)return true
 k.since=time
 rustle(1146,.344,.085)
 cue('creak',.116,.141,1.228,.072)
 return true
}
function restingStall(g){
 if(journey.day!==2)return false
 const id={breadstall:'restBread',chandler:'restTin',roots:'restRoot',marketfish:'restMarket',windfalls:'restWest',landingfish:'restLanding',reddish:'restWinter',rushlight:'restTallow',dinah:'restFruit'}[g.key]
 if(!id||journey.comments[id])return false
 const words=id==='restRoot'?[id,'restRootNo']:[id]
 return passRemark(g,words)
}
function offerGoods(g){
 const slot=g.stand,{u,v,y,stock}=slot
 for(let i=0;i<3;i++){
   if(i===2&&g.key==='chandler'||i===0&&g.key==='dinah'&&marketGift.visible&&!journey.appleInHand)continue
   const a=u+stock[i].center
   if(dist(a,v+.683)>2.342)continue
   reach(a,y+1.289,v+.669,.397,()=>{
     if(openTarp(slot,i)){
       if(!restingStall(g)&&!listening()&&g.key==='roots')say('cover')
     }else handleGoods(g,i)
   })
 }
}
locals.dinah.stand=stallStock[1]
for(let p of stallStock)p.table.tarps=p.stock.map((_,i)=>marketCloth(p,i))

