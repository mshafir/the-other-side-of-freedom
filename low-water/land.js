// Staged geography in metres. Upriver is left when looking from town to the Raritan.
// Road widths below are half the worn width, not the distance between buildings.
// Level the old threshing floor and feather back into the hill before
// reaching a fence or an existing road.
const farmX=-26,farmZ=201,farmH=9.329
function barnGrade(u,v,out){
 const d=Math.max(abs(u-farmX)-6.906,abs(v-farmZ)-5.981)
 const s=1-smooth((d-.1)/3.952)
 return out+s*(farmH+.021*sin(u*1.31+v*.67)*sin(v*1.361)-out)
}
const bounds = {west:-306,east:378,south:247}
const roads = [
 [3.2,[-340,18],[-240,14],[-98,9],[-28,7],[0,6],[34,8],[228,9],[320,12],[408,23]],
 [3.5,[-350,89],[-275,61],[-213,53],[-151,43],[-79,35],[-27,34],[-7,34],[24,34],[182,34],[288,39],[354,54],[430,71]],
 [3.6,[-282,143],[-174,121],[-64,113],[15,111],[225,111],[328,122],[421,153]],
 [2.7,[-104,70],[-32,70]],[2.3,[24,68],[125,68],[245,70],[326,77]],
 [3.5,[-21,4],[-7,34],[-6,100],[-15,144],[-46,202],[-71,289]],
 [2.2,[9,3],[-6,34]], [2.2,[-26,63],[15,61]], [2,[-24,84],[15,85]],
 [2.2,[-116,6],[-107,34],[-103,76],[-118,111],[-152,138],[-177,207],[-222,269]],
 [2.4,[-239,10],[-223,52],[-204,119],[-242,164],[-232,274]],
 [2.4,[-169,5],[-163,56],[-168,122]],
 [2.6,[-49,4],[-43,40],[-46,115],[-89,176]],
 [3.2,[40,4],[39,111],[66,162],[106,193],[136,277]],
 [2.6,[96,4],[96,112],[92,173]],
 [2.8,[151,5],[151,112],[166,157],[212,245]],
 [3.1,[209,4],[210,107],[231,161],[286,196],[333,254]],
 [2.8,[277,4],[270,80],[275,115],[267,186]],
 [2.2,[335,4],[329,64],[334,127]],
 [2.3,[-252,168],[-179,173],[-97,175],[3,164],[164,157],[249,163],[373,184]],
 [1.65,[-297,214],[-199,219],[-98,206],[22,222],[121,215],[222,224],[363,227]],
 [1.9,[31,91],[20,93],[6,104],[-41,100]],
]
const oldRoad=[[1,-155],[52,-160],[98,-175],[126,-191],[145,-206.3],[151,-207],[181,-207],[188,-205],[234,-189],[301,-219],[378,-212],[436,-244],[550,-252]]
const trackSegments = new Map()
function pathIndex(list){
 for(const [width,...ps] of list) for(let i=1;i<ps.length;i++){
   const [a,b]=ps[i-1],[u,v]=ps[i],dx=u-a,dz=v-b
   for(let l=Math.floor((Math.min(a,u)-width-5)/32);l<=Math.floor((Math.max(a,u)+width+5)/32);l++)
    for(let m=Math.floor((Math.min(b,v)-width-5)/32);m<=Math.floor((Math.max(b,v)+width+5)/32);m++){
     const k=l*4096+m
     if(!trackSegments.has(k))trackSegments.set(k,[])
     trackSegments.get(k).push([a,b,dx,dz,width,1/(dx*dx+dz*dz)])
    }
 }
}
pathIndex([...roads,[2.8,...oldRoad],[2.7,[-200,-215],[-63,-167],[1,-155]],[2.5,[-20,-110],[-18,-170]],[2.1,[760,-205],[865,-181],[973,-204],[1066,-168],[1146,-186],[1340,-161]]])
// Worn footpath from the far bank through the damp hollows. No
// wheel ruts here. It joins the cart road downstream.
const farFoot=[[14.51,-110],[15.1,-114.77],[14.65,-118.53],[17.72,-122.26],[18.42,-126.43],
 [22.27,-130.32],[23.762,-135.28],[28.7,-139.58],[38.12,-147.06],[45.41,-148.92],[53.144,-157.14],[57.47,-161.52]]
function wetWalk(u,v){
 if(u<10||u>62||v> -108||v< -164)return 1
 let dist=5
 for(let i=1;i<farFoot.length;i++){
    const [a,b]=farFoot[i-1],[x,z]=farFoot[i]
    if(v>b+3||v<z-3)continue
    const dx=x-a,dz=z-b
    const at=clamp(((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz))
    dist=Math.min(dist,hypot(u-a-at*dx,v-b-at*dz))
 }
 const wide=1-smooth((abs(v+114)-.875)/3.7)
 const r=dist-.269-.481*wide+.126*sin(v*1.54+.674*u)+.096*sin(u*3.429)
 return .051+smooth(r/(1.072+wide*.52))*.949
}
function trail(z){return z>35?-6:10-z*.46}
const noTracks=[]
function roadAt(x,z){
 let edge=10, rut=0
 for(let seg of trackSegments.get(Math.floor(x/32)*4096+Math.floor(z/32))||noTracks){
   let u=x-seg[0],v=z-seg[1],t=clamp((u*seg[2]+v*seg[3])*seg[5]),a=u-t*seg[2],b=v-t*seg[3],d=Math.sqrt(a*a+b*b)
   edge=Math.min(edge,d-seg[4])
   rut=Math.max(rut,1-abs(d-.87)*2.6)
 }
 return [edge,rut]
}
const bank = z=>Math.max(z,-110-z)
function smooth(t){t=clamp(t); return t*t*(3-2*t)}
// Unlike a height offset on the boat, this lets the same geometry guide feet and depth checks.
function marshShore(u){return -68+12*sin(u*.04)+7*cos(.064*u)+4*sin(.159*u)}
function islandShore(u){return 143+12*sin(u*.052)+7*sin(u*.082)}
function coastHeight(u,v){
 const b=Math.max(marshShore(u)-v,v-islandShore(u)),marsh=v<20
 const r=.09*sin(u*.85+v*.41)+.12*sin(u*.24)*cos(v*.23)
 if(b<0)return Math.max(b*.14,-1.8+r)
 if(!marsh)return Math.min(13,b*.14)+r
 let ground=.46+.24*sin(u*.11+v*.02)+.23*sin(v*.2)+r
 if(v<-169)ground+=smooth((-v-169)/60)*6
 return Math.min(b*.146,saltCauseway(u,v,ground-lowSpots(u,v)))
}
function height(u,v){
 if(u>670) return coastHeight(u,v)
 let b=bank(v),d=abs(u-ford(v)),rough=.052*sin(u*.84+v*.28)+.045*sin(v*1.7+u*.5)
 if(b<0)return Math.max(b*.33,-.34-.37*sin(v*.12)**2-1.7*clamp((d-3)/6)+rough,ridgeSkin(u,v))
 const base=.03+Math.min(1.9,b*.135)+rough+.103*sin(u*.23)*clamp(b/6)
 // Packed embankments meet the two planked slopes of the ferry. At
 // high tide the wheels still have to roll clear of the water.
 if(abs(u+22.616)<2.711&&b<4.179){
    const bed=.418+.026*b+rough*.117
    return base+(Math.max(bed,base)-base)*smooth((2.711-abs(u+22.616))*.901)*smooth((4.179-b)/1.413)
 }
 if(v<0)return routeGround(u,v,base+smooth((b-9)/79)*(5.1+sin(u*.043)*1.7+cos(v*.1)*1.2+sin(v*.041+u*.073))+
   smooth((b-130)/175)*(13+7*sin(v*.045+u*.028)))
 const rises=smooth((abs(u)-29)/95)*(2.6+sin(u*.042)*.57)*smooth((v-22)/95)
 const hill=smooth((v-102)/146)*(10+3.4*sin(u*.03+v*.017)+2*sin(u*.051))
 const level=base+rises+hill+smooth((v-245)/114)*(12+8*sin(u*.03)+4*cos(u*.056))+
 smooth((abs(u-16)-242)/140)*smooth((v-10)/132)*(6+3*sin(v*.054+u*.039))
 return abs(u-farmX)<11.12&&abs(v-farmZ)<10.14?barnGrade(u,v,level):level
}
function shoreDistance(u,v){return u>670?Math.max(marshShore(u)-v,v-islandShore(u)):bank(v)}
const docks=[[-238,3.9,10],[-168,5.3,13],[-116,4.4,16],[-49,3.3,9],[-19,3.2,6],[40,4,13],[96,3.6,10],[151,5.4,17],[209,5.4,18],[239,4.6,19],[277,4.1,11],[335,3.7,10]]
// Wide loading apron east of the landing. Keep the older narrow piers
// separate when sowing the bank so the seed still reproduces its woodlots.
let apronLaid=false
function flourApron(u,v){return u>=211.69&&u<223.14&&v>=-3.28&&v<6.2}
function deck(u,v){
 if(u>670&&v>100)return islandDeck(u,v)
 if(apronLaid&&(flourApron(u,v)||cutStage(u,v)))return true
 if(v>=6.4||v< -20)return false
 for(const [a,w,len]of docks) if(abs(u-a)<w*.5 && v> -len)return true
 return false
}
function underfoot(u,v){
 if(u>=26.463&&u<=34.176&&v>=39&&v<=58.4){
    const big=v<51,a=big?30.183:30.293,h=big?2.212:2.213
    const across=abs(u-a)-3.048,along=Math.abs(v-(big?44.263:55.531))
    if(across<.141&&along<(big?5.1:2.83))return h
    if(across<.825&&along<.844&&(big||u>a))return Math.max(height(u,v),h-Math.max(0,Math.floor((across+.081)/.228))*.071)
 }
  if(abs(u-farmX)<3.173&&abs(v-farmZ)<5.874)return farmH+.111
  if(abs(u-193.4)<10.64&&abs(v-52.2)<10.64)return meetingFloor(u,v)
  if(u>136&&u<193&&v< -120)return Math.max(height(u,v),bridgeLevel(u,v))
  return deck(u,v)?Math.max(.78,height(u,v)):walkUp(u,v,height(u,v))
}
// The near patch resolves a wheel groove. Every patch, even in the distance,
// has the same half-metre perimeter. Zipper triangles join it to the inner grid.
// This avoids both cracks in the horizon and ledges at changes of detail.
const earthTiles=[], quilts=new Map()
const earthSpan=32, edging=64
function groundLayout(n){
  const uv=[],faces=[]
  for(let k=0;k<edging;k++)uv.push(k/edging,0)
  for(let k=0;k<edging;k++)uv.push(1,k/edging)
  for(let k=0;k<edging;k++)uv.push(1-k/edging,1)
  for(let k=0;k<edging;k++)uv.push(0,1-k/edging)
  for(let l=1;l<n;l++)for(let k=1;k<n;k++)uv.push(k/n,l/n)
  const p=(k,l)=>edging*4+(l-1)*(n-1)+k-1
  for(let l=1;l<n-1;l++)for(let k=1;k<n-1;k++){
    const i=p(k,l)
    if((l+k)%2)faces.push(i,i+n-1,i+1, i+1,i+n-1,i+n)
    else faces.push(i,i+n-1,i+n, i,i+n,i+1)
  }
  for(let side=0;side<4;side++){
    const outer=k=>(edging*side+k)%(4*edging)
    const inner=l=>side===0?p(l,1):side===1?p(n-1,l):side===2?p(n-l,n-1):p(1,n-l)
    let k=0,l=1
    while(k<edging||l<n-1){
      if(k===edging||l<n-1&&(l+.5)/n<(k+.5)/edging){
        faces.push(outer(k),inner(l),inner(l+1))
        l++
      }else{
        faces.push(outer(k),inner(l),outer(k+1))
        k++
      }
    }
  }
  const index=new Uint16Array(faces)
  quilts.set(n,{uv:new Float32Array(uv),index})
}
function streetHeight(u,v){return graded(u,v,height(u,v)-.037*roadAt(u,v)[1])}
function graded(u,v,y){
 y+=landInHills(u,v)
 if(abs(u-193.4)<10.64&&abs(v-52.2)<10.64)return meetingFloor(u,v)-.042
 if(abs(u-183)<3&&abs(v-124)<3.54){
    // Grade the earth beneath the planked middle room.
    const t=smooth((abs(u-183)-1.951)/.913)+smooth((abs(v-124)-2.038)/.762)
    return y-clamp(1-t)*Math.max(0,y-height(183,122)+.116)
 }
 return y
}
function surfacePatch(a,b,n){
  const {uv,index}=quilts.get(n),count=uv.length/2
  const pos=new Float32Array(count*3),tex=new Float32Array(count*2),colour=new Float32Array(count*3)
  for(let i=0;i<count;i++){
    const u=a+uv[2*i]*earthSpan,v=b+uv[2*i+1]*earthSpan,y=height(u,v)
    const [edge,rut]=roadAt(u,v)
    pos[i*3]=u;pos[i*3+1]=graded(u,v,y-.037*rut);pos[i*3+2]=v
    tex[i*2]=u/3.1;tex[i*2+1]=-v/3.1
    colour[i*3]=smooth((edge+1.45)*.392)*smooth((y-.22)*1.9)
    if(v<0&&pos[i*3+1]>y)colour[i*3]*=1-smooth((pos[i*3+1]-y)/.07)
    if(u>670)colour[i*3]*=wornRushes(u,v)
    else if(v< -109)colour[i*3]*=wetWalk(u,v)
    colour[i*3+1]=rut
    colour[i*3+2]=smooth((y+.1)*2.2)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('uv',new T.BufferAttribute(tex,2))
  g.setAttribute('color',new T.BufferAttribute(colour,3))
  g.setIndex(new T.BufferAttribute(index,1))
  g.computeVertexNormals()
  const norm=g.attributes.normal
  for(let i=0;i<4*edging;i++){
    const u=pos[i*3],v=pos[i*3+2]
    const dx=streetHeight(u-.23,v)-streetHeight(u+.23,v),dz=streetHeight(u,v-.23)-streetHeight(u,v+.23)
    const m=1/Math.sqrt(.2116+dx*dx+dz*dz)
    norm.setXYZ(i,m*dx,.46*m,m*dz)
  }
  g.userData.study='Ground '+n
  g.computeBoundingSphere()
  return g
}
function sculpt(){
  const mat=earth()
  for(let n of [8,16,32,64,128])groundLayout(n)
  for(const [u0,u1] of [[-448,640],[704,1472]]){
    for(let a=u0;a<u1;a+=earthSpan)for(let b=-448;b<384;b+=earthSpan){
      earthTiles.push({mat,u:a+16,v:b+16,n:0,o:null,base:null})
    }
  }
}
const lastFooting={x:1e5,z:1e5,q:-1}
function groundDetails(u,v){
  if(abs(u-lastFooting.x)+abs(v-lastFooting.z)<2.8&&quality===lastFooting.q)return
  lastFooting.x=u;lastFooting.z=v;lastFooting.q=quality
  for(let tile of earthTiles){
    const dx=Math.max(0,abs(u-tile.u)-16),dz=Math.max(0,abs(v-tile.v)-16)
    const d2=dx*dx+dz*dz
    if(d2>282*282){
      if(tile.o)tile.o.visible=false
      continue
    }
    const scale=[.44,.78,1,1.23][quality]
    const wanted=d2<13*13*scale&&quality>=2?128:d2<34*34*scale?64:d2<75*75*scale?32:d2<124*124?16:8
    if(tile.n!==wanted){
      const g=wanted===8&&tile.base?tile.base:surfacePatch(tile.u-16,tile.v-16,wanted)
      if(!tile.o){
        tile.o=mesh(g,tile.mat)
        tile.o.matrixAutoUpdate=false
        tile.o.receiveShadow=true
      }else{
        if(tile.n!==8)tile.o.geometry.dispose()
        tile.o.geometry=g
      }
      if(wanted===8)tile.base=g
      tile.n=wanted
    }
    tile.o.visible=true
  }
}
