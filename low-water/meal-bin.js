
// A stock of grain can be poured, oscillated on the shoe, dropped down
// the eye of the stone, or carried out into the tray as unsifted meal.
const sackTempo=1.84
function fineCorn(where,n,white=false){
 const kern=new T.IcosahedronGeometry(1,0)
 const skin=new T.MeshStandardMaterial({roughness:.923})
 const cloud=new T.InstancedMesh(kern,skin,n)
 const colors=(white?[0xffebc0,0xfcf3d8,0xf6e7be,0xb47739,0xc18c4e,0xeece93]:
      [0xf2d190,0xce9045,0xbd7730,0xe2ac5e,0xf5c36f,0xf7d599,0x9f662a,0xc98643]).map(c=>new T.Color(c))
 cloud.receiveShadow=true;cloud.frustumCulled=false
 for(let i=0;i<n;i++)cloud.setColorAt(i,colors[i%colors.length])
 where.add(cloud)
 const p=new T.Object3D()
 function put(i,x,y,z,scale=1,t=0){
    let size=scale*(.0037+.0013*sin(i*1.726))
    p.position.set(x,y,z)
    p.rotation.set(.387*sin(i*4.319+2.3*t),i*2.438+t,.327*sin(i*7.483+t))
    p.scale.set(size*1.319,size,size*2.181)
    p.updateMatrix();cloud.setMatrixAt(i,p.matrix)
 }
 function finish(count=n){
    cloud.count=count;cloud.instanceMatrix.needsUpdate=true
 }
 return {cloud,put,finish,n}
}
function mealBin(where,m){
 const bin=groupAt(where,-.337,.008,.505)
 const {worn,oak,dark,rust}=m
 softSpot(where,-.334,.487,.993,.756,.016,.879)
 for(let side of [-1,1]){
    bit(bin,cube,worn,.297*side,.076,0,.025,.143,.378)
    bit(bin,cube,oak,0,.068,.184*side,.641,.122,.021)
    bit(bin,cube,dark,.297*side,.09,-.226,.025,.131,.259)
    bit(bin,cube,dark,.297*side,.131,.008,.033,.037,.409)
    bit(bin,cube,worn,0,.133,.186*side,.652,.021,.029)
    for(let edge of [-1,1])nail(bin,.298*side,.149,.183*edge,.0056)
 }
 bit(bin,cube,oak,0,.014,0,.609,.026,.366)
 const meal=groupAt(bin,0,.016,-.009)
 const shape=(a,r)=>{
    const t=a*tau
    const slope=.169*(1-Math.pow(r,.861))+.015*(1-r)**.4
    const ridges=.0045*sin(r*17+2*sin(4*t))+sin(t*17+r*2)*r*.0047+.0034*cos(13*t-2*r)
    return [r*.268*sin(t)+.033*sin(3*t)*r*r,slope+ridges,
       .157*r*cos(t)-.034*(1-r)+.0074*r*cos(t*18)]
 }
 const white=new T.MeshStandardMaterial({map:texture('rough_linenDiffuse'),
     normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.32,.383),
     roughness:.859,color:0xffedc9,side:T.DoubleSide})
 skin(meal,shape,99,41,white,1,.633)
 const flecks=fineCorn(meal,988,true)
 for(let k=0;k<flecks.n;k++){
    const [x,y,z]=shape((k*.618031)%1,Math.sqrt(k/989))
    flecks.put(k,x,y+.001,z,.33+.282*abs(cos(k*7)))
 }
 flecks.finish()
 const scatter=fineCorn(where,168,true)
 for(let k=0;k<scatter.n;k++){
    let r=Math.sqrt(k/172),t=k*4.388
    let u=-.286+.53*r*cos(t)
    scatter.put(k,u,.008,.577+.139*r*sin(t),.319+.612*r)
 }
 scatter.finish()
 const fall=fineCorn(where,267,true),spray=fineCorn(where,50,true)
 function update(q,dt,start,rate){
    const h=q>0?clamp(.15+.77*Math.sqrt(q)):0
    meal.visible=h>0
    meal.scale.set(.61+.42*h,h*.84,.59+.483*h)
    meal.position.y=.026
    const y=.049+.155*h
    fall.cloud.visible=start&&y<.175
    spray.cloud.visible=start
    if(!start)return
    let t=time*4.247
    let count=Math.ceil(fall.n*rate)
    if(fall.cloud.visible){
      for(let i=0;i<count;i++){
         const n=(t+i*.62173)%1
         const u=sin(i*34.831)
         fall.put(i,-.346+.053*u+.014*sin(i*1.729*n),.164-(.16-y)*n**1.64,
            .338+.139*n+.015*sin(i*17.23)*n,.397+rate*.273,n)
      }
      fall.finish(count)
    }
    count=Math.ceil(spray.n*rate)
    for(let i=0;i<count;i++){
       const n=(time*1.627+i*.341)%1
       spray.put(i,-.348+.166*cos(32*i)*n,y+.087*n-.114*n*n,.438+.112*n*sin(i*18),.238+.46*sin(PI*n),n)
    }
    spray.finish(count)
 }
 return {update,bin,meal}
}
function shakingWheat(where,m){
 const chaff=groupAt(m.bucket)
 const pail=fineCorn(chaff,2609)
 for(let k=0;k<pail.n;k++){
    const u=((.75487767*k)%1)*2-1, v=((.5698403*k)%1)*2-1
    let x=u*.214,z=v*.214
    let y=.067*(1-.67*(u*u+v*v))+.0042*cos(22*k)
    pail.put(k,x,y,z,1.337)
 }
 pail.finish()
 skin(chaff,(u,f)=>{
    let x=2*u-1,z=2*f-1
    return [.216*x,.067*(1-.67*(x*x+z*z))-.004,.216*z]
 },24,24,new T.MeshStandardMaterial({color:0xbb863e,side:T.DoubleSide}))
 const stream=fineCorn(where,528),foot=fineCorn(m.shoe,126)
 const drip=fineCorn(where,21)
 const stocks=[]
 for(let k=0;k<2;k++){
    const sack=groupAt(where)
    sackCloth(sack,k+7,true)
    const fill=groupAt(sack,0,.432,0)
    const top=fineCorn(fill,1148)
    for(let j=0;j<top.n;j++){
       let d=Math.sqrt(j/top.n)
       top.put(j,.177*d*sin(j*2.39996),.036-.057*d*d,.177*d*cos(j*2.39996),1.332)
    }
    bit(fill,knobShape,0xbf913e,0,-.033,0,.187,.063,.187)
    top.finish()
    const at=new V(-1.065,.018,k*.558-.266)
    const shade=softSpot(where,at.x,at.z,.701,.778,.013)
    const grip=groupAt(sack,-.157,.169,.142)
    const tip=groupAt(sack,.176,.441,.017)
    stocks.push({sack,at,tip,fill,grip,shade})
 }
 const source=new V(),temp=new V(),handLoc=new V(),rimLoc=new V()
 const body=tableArm(where,'palm',true)
 const other=tableArm(where,'grip')
 const onto=new V(),taking=new V(),sleeve=new V()
 const eye=new V(),end=new V()
 function update(now,t,running,done,feed,rate){
    const mass=1-done
    // Start below the rim, tip the sack with both hands. Release
    // the empty cloth before it drops away from the hopper.
    const letGo=smooth((now-1.641)/.333)
    const reachIn=running?smooth((now-.16)/.261)*(1-letGo):0
    const lift=running?smooth((now-.421)/.549):0
    const roll=running?smooth((now-.578)/.474):0
    const drain=smooth((now-.896)/.772)
    const away=smooth((now-1.693)/.651)
    const loading=running&&now<2.343
    const charge=mass*drain
    const active=running&&charge>.011
    body.off();other.off()
    for(let [index,b]of stocks.entries()){
       const i=t.reversed?1-index:index
       let {sack,at,tip,grip,shade,fill}=b
       const reach=i===t.portion&&loading
       sack.visible=i>t.portion||i===t.portion&&(!running||loading)
       shade.visible=sack.visible&&!reach
       if(!sack.visible)continue
       if(!reach){
          sack.scale.setScalar(1);sack.rotation.set(0,0,0)
          sack.position.copy(at);fill.visible=true
          continue
       }
       const turn=-1.905*roll-.214*sin(roll*PI)-.473*away
       sack.rotation.set(.114*roll,0,turn,'XYZ')
       sack.scale.set(1-.67*drain,.994-.16*away,1-.553*drain)
       sack.position.lerpVectors(at,onto.set(-.907,1.311,-.18),lift)
       sack.position.y+=.014*roll-.484*away
       sack.position.x-=.128*sin(PI*lift)+.952*away
       sack.position.z-=.331*away
       fill.visible=roll<.772
       if(reachIn<.01)continue
       grip.getWorldPosition(handLoc)
       where.worldToLocal(handLoc)
       handLoc.lerp(end.set(-.862-.097*lift,.486+.227*lift,.906-.477*lift),1-reachIn)
       body.show(handLoc,.08+turn*.156,-.409-.367*roll,.239+.548*roll,
          sleeve.set(-.411-.472*lift,.204+.388*lift,1.52-.84*lift),new V(.023,.012,-.069))
       tip.getWorldPosition(source);where.worldToLocal(source)
       sack.localToWorld(rimLoc.set(.102,.443,.134));where.worldToLocal(rimLoc)
       rimLoc.lerp(end.set(-.468+.132*lift,.487+.225*lift,.958-.461*lift),1-reachIn)
       taking.set(-.619+.336*lift,.212+.464*lift,.967-.314*lift)
       other.show(rimLoc,.138,-.623,.823-.703*roll,taking)
    }
    stream.cloud.visible=loading&&drain>.008&&drain<.99
    if(stream.cloud.visible){
      const n=Math.floor((.27+.72*sin(PI*drain))*stream.n)
      for(let k=0;k<n;k++){
         const f=(now*3.716+k*.3294)%1
         const a=.051*cos(k*1.677)*sin(k*.412)
         temp.lerpVectors(source,eye.set(-.458,.817+drain*.071,-.179),f*f)
         stream.put(k,temp.x+.056*sin(f*PI)+a,temp.y+sin(.77*k)*.013,
            temp.z+.062*sin(32*k)*cos(k*4.61),1.242,f*7)
      }
      stream.finish(n)
    }
    foot.cloud.visible=drip.cloud.visible=chaff.visible=active
    if(!active)return
    chaff.position.y=-.012+.211*Math.sqrt(charge)
    chaff.scale.set(.344+.773*Math.sqrt(charge),.58+.43*charge,.344+.773*Math.sqrt(charge))
    const n=Math.floor(foot.n*rate)
    for(let k=0;k<n;k++){
       const f=(time*2.423+.128*feed+.229*k)%1
       foot.put(k,-.098+.139*f,.018+.013*abs(sin(k*23+time*14)),.042*sin(k*24.33),1.178,f)
    }
    foot.finish(n);end.set(.066,.023,.029)
    m.shoe.localToWorld(end);where.worldToLocal(end)
    for(let k=0;k<drip.n;k++){
       let f=(time*3.421+.544*k)%1
       drip.put(k,end.x+.014*cos(k*7),end.y-.102*f*f,end.z+.012*sin(k*46),1.156,f)
    }
    drip.finish()
 }
 return {update,stocks,body,other}
}

