// Salt hay is heavy. The sides of the outer layers run down, with loose
// stalks under the lip of each lift. The pairs of poles are for carrying it.
const stackBody=saltHayForm(false)
const rakeTeeth=saltHayForm(true)
const hayWisp=looseReeds()
function saltHayForm(hairs){
 const saved=seed;seed=742203
 const p=[],c=[],uv=[],idx=[]
 const radius=(a,t)=>{
   const spread=.867+.172*sin(t*3.966)-.181*smooth((t-.43)/.48)-.672*Math.pow(smooth((t-.688)/.349),1.623)
   const scuff=.021*sin(a*7+t*4)+.016*cos(a*17+t*5)+.031*sin(a*3-t*2)+.015*cos(a*26-t*6)
   return spread*(1+scuff+.059*cos(a*2))+.017*sin(t*52+a*4)+.024*sin(t*24+1.546*sin(a*2)-.27*cos(a*3))
 }
 const origin=(a,t,r)=>{
    const q=smooth((t-.379)/.62)
    return [cos(a)*r+.071*q,t+.0167*sin(a*8+t*1.3)*r+.0078*cos(a*25)*r,sin(a)*r-.051*q]
 }
 if(!hairs){
   const n=52,m=34
   for(let j=0;j<=m;j++){
     const t=j/m
     for(let i=0;i<=n;i++){
       const a=i/n*tau
       const r=j===m?0:radius(a,t)
       const lit=(.653+.268*smooth(t/.38))*(.89+.071*sin(t*24+1.546*sin(a*2))+.033*cos(a*24+t*4))
       p.push(...origin(a,t,r))
       c.push(lit*1.2,lit,lit*.855)
       uv.push(i/n*4+.011*cos(a*6+t*4)+.02*sin(t*4.29+a*2),1.52*t+.037*sin(a*6+t*2.412)+.02*cos(a*17))
       if(i&&j){
         const here=p.length/3-1
         idx.push(here-2-n,here-1,here,here-2-n,here,here-n-1)
       }
     }
   }
 }else{
   for(let i=0;i<3894;i++){
     const a=rand()*tau,t=.03+rand()*.953
     const r=radius(a,t)
     const lt=1.03+j(.19),tilt=j(.051),d=.016+.081*rand()
     const w=.00143+rand()*.00277
     const y=Math.max(0,t-d)
     const r1=Math.max(r+.015,radius(a+tilt*.44,y)+.008)+rand()*.037
     const first=p.length/3
     for(let k of [0,.46,1]){
       const v=t*(1-k)+y*k,spread=w*(1.176-k)
       const b=a+tilt*k
       const spike=.897*lt*(1-k*.33)
       for(let s of [-1,1]){
         const [x,h,z]=origin(b,v,r+k*(r1-r)-.013+.018*sin(k*PI))
         p.push(x+s*spread*sin(b),h,z-s*spread*cos(b))
         c.push(spike*1.29,spike*1.044,spike*.768)
         uv.push(.5+s*.5,k)
       }
     }
     for(let k=first;k<=first+2;k+=2)idx.push(k,k+2,k+3,k,k+3,k+1)
   }
 }
 seed=saved
 return reedSurface(p,c,uv,idx)
}
function looseReeds(){
 const saved=seed;seed=77192
 const p=[],c=[],uv=[],idx=[]
 for(let i=0;i<100;i++){
   const u=j(.57),v=j(.29),y=rand()*.192,angle=j(.916),w=.003+rand()*.009
   const r=.181+.147*rand(),first=p.length/3
   const col=.493+rand()*.57+y*1.19
   for(let k of [-1,0,1]){
      for(let side of [-1,1]){
        p.push(u+cos(angle)*k*r,v*.02+y+(1-abs(k))*.024+side*w*.23,v+sin(angle)*k*r+w*side)
        uv.push(k,side)
        c.push(col,col*.83,col*.68)
      }
   }
   for(let k=first;k<=first+2;k+=2)idx.push(k,k+2,k+3,k,k+3,k+1)
 }
 seed=saved
 return reedSurface(p,c,uv,idx)
}
function reedSurface(p,c,uv,idx){
 const g=new T.BufferGeometry()
 for(let [name,size,array] of [['position',3,p],['color',3,c],['uv',2,uv]])g.setAttribute(name,new T.Float32BufferAttribute(array,size))
 g.setIndex(idx)
 g.computeVertexNormals()
 return g
}
function cutHaySurface(g){
 const whole=g===stackBody
 const m=whole?surface('riet_01'):new T.MeshLambertMaterial({side:T.DoubleSide})
 m.vertexColors=true
 if(whole)m.normalScale.set(.817,.817)
 return m
}
// Keep the view along the swath clear between bends. These stacks cast
// shadows, and stop light, stones and feet just as freight on the quay does.
const hayHides=[],stakeBirds=[]
// Empty forks with a couple of carrying poles still on them. The hay
// workers are gone for the day. The birds have taken their place.
function emptyForks(u,v,i){
   const base=height(u,v)+1.653+.131*cos(i*9)
   const perches=[]
   for(let s of [-1,1]){
      const a=u+s*1.344,b=v-.184*s
      const h=height(a,b)
      const top=base+.386+.124*sin(7*i+4*s)
      branchWood(a-.078*s,h-.284,b+.093,a,top-.049,b,.085,0x96734e,bough)
      for(let d of [-1,1]){
         branchWood(a-.009*s,base-.366,b,a+s*.036,base+.224,b+d*.316,.042,0x835737,bough)
      }
      perches.push([a,top,b])
      wall(a,b,.23,.33,top-h)
   }
   for(let n=0;n<3;n++){
     const x=u+.153*n,v0=v-.066+.095*n
     beam(x-1.94,base+.091+.076*n,v0+.276,x+2.05,base+.091+.076*n,v0-.169,.043,0xa98255)
   }
   wall(u,v,2.833,.4,1.861).poleRack=true
   stakeBirds.push({u,v,perches})
}
function layCutMeadow(){
 const save=seed;seed=91773
 function bent(u,v,w,h,load=false){
   const y=height(u,v)-.081
   const tint=pick([0xffeba9,0xffdda7,0xfce2ae,0xf7dda4,0xffedbd])
   const angle=j(.35),side=rand()*.379+.717
   const r=load?w*.86:w*(1.221+.193*sin(u*61.14))
   if(!load){
     const o=wall(u,v,r*1.803,w*1.663*side,h-.184)
     o.hay=true
     hayHides.push(o)
   }
   for(let top of [stackBody,rakeTeeth])put(top,u,y,v,r,h,w*side,top===stackBody?tint:0x998260,0,angle)
   for(let i=0;i<(load?5:12);i++){
      const a=rand()*tau
      const x=u+r*.94*cos(a+.14),z=v+w*side*.94*sin(a)
      put(hayWisp,x,height(x,z)+.023,z,w*.611,.56+rand()*.44,w*.73,0xbc994e,0,-a+HALF+j(.81))
   }
   if(load){
     for(let s of [-1,1]){
       const reach=1.74
       const a=u+cos(angle)*.29*s,b=v-sin(angle)*.29*s
       const d=a-sin(angle)*reach,f=b-cos(angle)*reach,p=a+sin(angle)*reach,q=b+cos(angle)*reach
       beam(d,height(d,f)+.042,f,p,height(p,q)+.042,q,.034,0x8b6440)
     }
   }
 }
 for(let [i,[a,b]] of [[810.3,-164.6],[919.3,-150.12],[1013.74,-155.79]].entries())emptyForks(a,b,i)
 for(let [i,[u,d,w,h]] of [
    [781,5,1.37,2.23],[797,-6,1.51,2.53],[804,-4,1.81,3.39],[821,-4,1.641,3.24],[844,-4,1.711,3.1],
    [849,-6,1.21,2.313],[870,6,1.36,1.987],[886,5,1.63,3.14],[914,-4,1.592,2.916],[936,-4,1.63,2.877],
    [945,-3.17,1.34,2.43],[978,6,1.87,3.38],[1008,-5.5,1.511,2.77],[1019,-3.45,1.54,2.912],
    [1031,-4,1.23,2.39],[1054,6,1.46,3.071],[1070,-5,1.563,2.9]
 ].entries()){
    const v=cutSwath(u)+d
    bent(u,v,w,h)
    if(i%3===2)bent(u-3.47,cutSwath(u-3.47)+3.65*Math.sign(d),.842,1.16,true)
 }
 // Smaller windrows lie where the rake left them. Push the mown
 // grass into broken, sinuous lines with pauses between the patches.
 for(let u=769;u<1081;u+=.363+rand()*.873){
    if(cos(u*.176)-.43*sin(u*.76)<-.391)continue
    const angle=Math.atan2(cutSwath(u-.42)-cutSwath(u+.42),.84)
    const side=cos(u*.237)>0?1:-1
    const z=cutSwath(u)+side*(1.64+j(.48)+.683*sin(u*.261))
    put(hayWisp,u,height(u,z)+.012,z,.77+rand()*.518,.31+.67*rand(),.39+.57*rand(),0xbc985d,0,angle+j(.36))
 }
 seed=save
}

