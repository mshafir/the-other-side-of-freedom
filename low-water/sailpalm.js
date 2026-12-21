// The needle goes through the canvas and into neither the bench nor the
// heel of a hand. A sailmaker's palm sits across the hand at the base of
// the thumb. Coordinates in this section are local to Boston's open hand.
function pushingPalm(parent){
 const palm=groupAt(parent)
 const oak=harnessHide(0xbb713f,.51,.86),salt=harnessHide(0xd9a96b,.421,.713)
 const inside=harnessHide(0x945733,.607,.924)
 const thickness=.0031
 function welt(profile,width,skin,side=false){
    const line=new T.CatmullRomCurve3(profile.map(e=>new V(...e)),true)
    const body=new T.BufferGeometry(),pos=[],uv=[],faces=[]
    const seam=[[],[]]
    const n=84
    for(let k=0;k<=n;k++){
       const t=k/n,p=line.getPointAt(t)
       const tangent=line.getTangentAt(t)
       const across=side?new V(.511,0,.86):new V(.122*cos(t*tau),.044,.998)
       const normal=new V().crossVectors(across,tangent).normalize()
       across.crossVectors(tangent,normal).normalize()
       const w=width*(side?1+.35*cos(2*t*tau):1+.183*cos(t*tau+.21))
       const section=[[-w,.31],[-w+.0008,1],[0,1],[w-.0008,1],[w,.51],[w,-.16],
          [w-.0004,-.38],[0,-.46],[-w+.0005,-.37],[-w,-.16],[-w,.31]]
       function point(r,h){
          return p.clone().addScaledVector(across,r).addScaledVector(normal,thickness*h)
       }
       for(const j of [0,1])seam[j].push(point((w-.0035)*(j?1:-1),.99))
       for(const [j,[r,h]]of section.entries()){
          const z=pos.length/3
          pos.push(...point(r,h).toArray());uv.push(t,j/10)
          if(j&&k)faces.push(z-12,z-11,z,z,z-1,z-12)
       }
    }
    body.setIndex(faces)
    body.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    body.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    body.computeVertexNormals()
    const piece=mesh(body,skin,palm)
    piece.receiveShadow=piece.castShadow=true
    const thread=groupAt(palm)
    for(const arc of seam){
       for(let j=0;j<n;j+=2){
          const a=arc[j],b=arc[j+1]
          threadLine(thread,...a.toArray(),...b.toArray(),.00072,side?0xdeb479:0xdfc199)
       }
    }
    joinGoods(thread)
    return piece
 }
 welt([
   [.001,.012,.031],[.003,.025,.028],[.011,.039,.029],[.028,.049,.032],
   [.049,.038,.032],[.061,.016,.034],[.068,-.011,.036],[.063,-.034,.035],
   [.054,-.045,.033],[.038,-.049,.032],[.023,-.042,.03],[.015,-.027,.027],
   [.012,-.011,.024],[.005,.0,.025]
 ],.0226,oak)
 welt([
   [-.026,.054,.021],[-.019,.062,.019],[-.003,.066,.008],[.011,.056,.001],
   [.015,.041,.000],[.01,.03,.004],[-.006,.025,.016],[-.022,.031,.027],[-.027,.042,.028]
 ],.0094,salt,true)
 const grip=groupAt(palm,-.0034,.003,.021)
 grip.scale.set(.838,.893,.838)
 grip.rotation.set(.012,.021,HALF-.057)
 const button=new T.MeshStandardMaterial({color:0xb48647,roughness:.304,metalness:.49,
   normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.094,.094)})
 const rim=0xb38047
 bit(grip,vessel([[0,-.014],[.023,-.013],[.027,-.006],[.028,.002],[.025,.006],[.021,.008],[0,.008]]),inside,0,0,0,1,1,1)
 loopAt(grip,0,.004,0,.024,.0013,0xa77544)
 bit(grip,vessel([[0,.002],[.022,.003],[.021,.009],[.019,.011],[.014,.009],[0,.009]]),button,0,0,0,1,1,1)
 loopAt(grip,0,.01,0,.0183,.00136,rim)
 // The needle end seats in one of the little pits in the plate.
 const pits=groupAt(grip)
 for(let j=0;j<4;j++){
    const n=Math.max(1,j*6)
    for(let i=0;i<n;i++){
       const a=(i+.5)*tau/n+j*.3,r=.0051*j
       const u=r*cos(a),v=r*sin(a),h=.00936+(j===3?.0007:0)
       bit(pits,coinShape,0x432917,u,h,v,.00186,.00058,.00186)
       const edge=loopAt(pits,u,h+.00025,v,.00172,.00046,0xe1b978,PI*1.73)
       edge.rotation.z=a*.2
    }
 }
 joinGoods(pits)
 // A waxed lashing still shows at the back.
 for(let k=0;k<4;k++){
    const y=-.037+.0048*k
    spoolCable(palm,[[.048,y,.016],[.064,y,.023],[.066,y+.004,.041],[.055,y+.005,.052]],.00162,bindingHemp,11)
 }
 return palm
}

const sailmakersBench=(()=>{
 const {at,contact}=shopYards,kitty=locals.kitty
 const stall=at(-136.42,28.73),bench=stall.root
 const pile=groupAt(bench,-.546,.007,-.023)
 for(let i=0;i<3;i++){
    const parcel=foldedGoods(pile,0,i*.047,.019*sin(i*3.2),.492,.426,.049,2,false,i*.088-.106,i+4)
    parcel.children[0].material=pieceLinen(2,false,[0xc1aa80,0xb99764,0xcba968][i])
 }
 softSpot(bench,-.542,-.034,.87,.584,.004)
 const roll=groupAt(bench,-.921,.112,.012)
 roll.rotation.set(HALF,.063,.122,'YXZ')
 bit(roll,coinShape,surface('rough_linen',0xdbc59a),0,0,0,.101,.451,.101)
 for(let k=0;k<16;k++){
    loopAt(roll,0,.227+.003*cos(2.453*k),0,.021+.005*k,.0037,k%2?0xb59769:0xd6be98)
 }
 for(let z of [-.133,.133])for(let j=0;j<2;j++)loopAt(roll,0,z+j*.012,0,.103,.0061,0x96713c)
 const tackle=groupAt(bench,.811,.029,-.016)
 // Lay the coil flat. The short end comes out of the centre.
 for(let k=0;k<8;k++){
    const knots=[]
    for(let i=0;i<32;i++){
       let a=tau*i/32,r=.124+.014*(k%4)+.008*sin(4*a+k)
       knots.push([1.044*r*cos(a),.026*(k>3)+.008*sin(3*a+k*.17),r*sin(a)])
    }
    const o=laidCord(tackle,bindingHemp,knots,.0106,73,true)
    const uv=o.geometry.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*7,uv.getY(j)*.662)
 }
 const end=laidCord(tackle,bindingHemp,[[.108,.027,.01],[0,.07,-.009],[-.131,.087,.052],[-.251,.029,.22],
      [-.347,.006,.23],[-.398,-.116,.276],[-.386,-.243,.271]],.01,44)
 const cord=end.geometry.attributes.uv
 for(let j=0;j<cord.count;j++)cord.setXY(j,4.38*cord.getX(j),cord.getY(j))
 softSpot(bench,.821,-.026,.65,.554,.006)
 const fid=groupAt(bench,.392,.041,-.107)
 bit(fid,vessel([[0,-.171],[.004,-.166],[.026,.041],[.031,.108],[.031,.134],[.026,.139],[.032,.148],[.034,.165],[.03,.177],[0,.178]]),
   paintedPlank(0xa76e39),0,0,0,1,1,1)
 for(let j=0;j<4;j++)loopAt(fid,0,.105+j*.005,0,.031,.0014,0x613718)
 fid.rotation.set(.027,.329,-HALF,'YXZ')
 softSpot(bench,.392,-.103,.483,.142,.005,.73).rotation.z=.24
 const steel=new T.MeshStandardMaterial({color:0xd2cfb5,roughness:.272,metalness:.438})
 const needles=[]
 for(let j=0;j<2;j++){
    const needle=groupAt(bench,j?.363:-.174,.015,j?.071:.118)
    needle.rotation.y=j?-.262:.503
    needles.push(needle)
    threadLine(needle,-.059,0,0,.064,0,0,.00167,steel)
    const eye=loopAt(needle,.068,0,0,.0031,.00098,0xd2cfb5)
    eye.scale.x=2.24
    if(j)spoolCable(needle,[[.071,.002,0],[.061,.006,.019],[0,.001,.029],[-.116,0,.006],[-.089,-.002,.067],
    [.032,.003,.056],[.059,0,.097]],.0013,0xc9b47c,37)
 }
 const pin=needles[0],pinRest=pin.position.clone(),pinTurn=pin.quaternion.clone()
 const rest=new V(-.046,.081,.002)
 const restful=new T.Quaternion().setFromEuler(new T.Euler(.018,-.251,-HALF,'YXZ'))
 const palm=pushingPalm(bench)
 const self=groupAt(bench)
 const sleeve=makeFist(self,'palm')
 const patch=softSpot(bench,-.054,.024,.225,.184,.008)
 const ready=new V(),turn=new T.Quaternion()
 const cover=pieceLinen(0,false,0xd0b789)
 let open=0
 function flap(s,t){
    const c=.0026*sin(t*32+s*17)+.0133*cos(t*15.7-s*3)
    const a=PI*open
    const u=-.337+s*.507+(cos(a)-1)*s*.491
    const h=.164-.037*s+.044*sin(PI*s)+c+sin(a)*(.271*s+.064*sin(PI*s))+.036*open*s
    const v=(t-.5)*.408+.036*sin(s*4)*open+.023*s
    return [u,h,v,.841+c*6.11]
 }
 const coverGeo=fabricForm(43,43,flap),wrapped=mesh(coverGeo,cover,bench)
 wrapped.frustumCulled=false;wrapped.castShadow=wrapped.receiveShadow=true
 function unlock(v){
    if(v===open)return
    open=v
    const {position:p,uv}=coverGeo.attributes
    for(let i=0;i<p.count;i++){
       let [x,y,z]=flap(uv.getX(i),1-uv.getY(i))
       p.setXYZ(i,x,y,z)
    }
    p.needsUpdate=true
    coverGeo.computeVertexNormals()
 }
 function reset(){
    palm.position.copy(rest);palm.quaternion.copy(restful)
    pin.position.copy(pinRest);pin.quaternion.copy(pinTurn)
    patch.material.opacity=.74
    unlock(0)
    self.visible=false
 }
 reset()

 function discover(a){
    a.focus=[-.031,.096,.024,.412,.631,.047]
    a.hint=()=>!noise?'Lift the canvas.':!wearing?'Pick up the leather.':'Move to turn your hand. Try the loose needle, or press on the leather to slip it off.'
    let when=0,wearing=false,held=false,noise=false,lift=Infinity,prick=-21
    a.locked=false
    a.begin=()=>a.tell('ropeTuck')
    a.spots=()=>lift===Infinity?[['flap',a.near(...flap(.802,.561).slice(0,3)),.723]]:[
       ['palm',localPoint(palm,-.012,.008,.022),wearing?.619:.277],
       ...(wearing?[['pin',localPoint(pin,0,0,0),.163]]:[])]
    a.choose=key=>{
       if(a.locked||a.back)return
       if(key==='flap'){a.locked=true;lift=a.t;return}
       if(key==='pin'){a.locked=true;prick=a.t;return}
       when=a.t;wearing=!wearing;a.locked=true;held=true
       rustle(803,.133,.104)
       if(wearing){
           a.hand.set(0,0)
           a.tell('ropePalm','ropeTrade')
       }
    }
    a.advance=dt=>{
       if(lift===Infinity)return
       const t=a.t-lift
       const part=smooth((t-.344)*1.087)*a.weight
       unlock(part)
       if(!noise&&t>=.34){noise=true;rustle(1415,.469,.127);rustle(668,.372,.075,.21)}
       if(t<1.781){
          const weight=smooth(t*3.04)*(1-smooth((t-1.282)*2.748))
          const pan=smooth(t*2.176)*(1-smooth((t-1.1)*1.611))
          a.focus[0]=-.031-.218*pan;a.focus[1]=.096+.114*pan;a.focus[3]=.412+.166*pan
          fingertipsAt(a,a.near(...flap(.984,.674).slice(0,3)),true,weight*a.weight,.21*part)
          return
       }
       if(!held){
          a.locked=false;leftPull.visible=false
          return
       }
       const s=clamp((a.t-when)/2.026),h=wearing?s:1-s
       const takePin=a.t-prick
       const show=smooth((takePin-.357)*1.341)*(1-smooth((takePin-3.43)*1.391))*a.weight
       const take=smooth((h-.147)*2.007)*a.weight
       const fit=smooth((h-.481)*2.634)
       const spin=clamp((h-.837)*6.191)*a.weight
       const rise=smooth(h*6.86)*(1-smooth((h-.732)*4.773))*a.weight
       const look=sin(1.75*time)*.162+.095
       const swivel=.7*clamp(a.hand.x*1.27,-1,1)*(1-show)-.116*show
       turn.setFromEuler(new T.Euler(.17+.291*a.hand.y*spin,1.37+(look+swivel)*spin,-.864-.189*spin,'ZXY'))
       turn.premultiply(C.quaternion)
       ready.copy(fromEyes(.007+.009*spin*sin(time*2.13)+.043*show,-.026+spin*.024,-.241-.069*show))
       bench.worldToLocal(ready)
       palm.position.lerpVectors(rest,ready,take)
       palm.position.y+=.051*sin(PI*take)
       palm.quaternion.slerpQuaternions(restful,turn,take)
       patch.material.opacity=.76-.716*take
       const handle=localPoint(palm,.029,-.048,.041)
       fingertipsAt(a,handle,true,rise,.18)
       self.visible=h>.362&&a.weight>.15
       if(self.visible){
          self.quaternion.copy(palm.quaternion)
          const wrist=new V(.015,-.016,.146).multiplyScalar(1-fit).applyQuaternion(palm.quaternion)
          self.position.copy(palm.position).add(wrist)
          const below=bench.worldToLocal(fromEyes(.123,-.215,-.146))
          self.position.lerp(below,1-smooth((h-.38)*4.161)*a.weight)
          const elbow=bench.worldToLocal(fromEyes(.312,-.353,.103))
             .sub(self.position).applyQuaternion(self.quaternion.clone().invert()).sub(sleeve.position)
          sleeve.scale.y=clamp((elbow.length()+.064)/.49,.817,2.241)
          sleeve.quaternion.setFromUnitVectors(up,elbow.normalize())
       }
       if(s>=1){
          a.locked=false
          if(wearing){if(!a.tried){a.tell('ropeDisk');a.tried=true}}
          else held=false
       }
       if(takePin<4.601){
          a.locked=true
          // Seat the blunt eye in the plate. The pin extends clear of
          // both hands. A small sound when it seats, then let go.
          const reach=smooth(takePin*3.111)*(1-smooth((takePin-4.173)*2.931))*a.weight
          const p=localPoint(palm,-.0137,.0026,.021)
          const d=new V(.793,-.061,-.605).normalize().applyQuaternion(C.quaternion)
          const stroke=smooth((takePin-1.421)*3.11)*(1-smooth((takePin-2.919)*2.83))
          p.addScaledVector(d,-.073-.023*(1-stroke))
          pin.position.lerpVectors(pinRest,bench.worldToLocal(p),show)
          pin.position.y+=.052*sin(show*PI)
          const angle=new T.Quaternion().setFromUnitVectors(new V(1,0,0),d)
          pin.quaternion.slerpQuaternions(pinTurn,angle,show)
          fingertipsAt(a,localPoint(pin,-.017,.001,0),true,reach,.179)
          if(stroke>.988&&!a.rang){
             a.rang=true;note(2261,2105,.124,.021);note(1733,1712,.139,.025)
          }else if(!stroke)a.rang=false
       }
    }
    a.finish=reset
 }
 const touch=()=>leanOver(stall,kitty,'sailPalm',discover)
 contact(stall,bench,-.31,.187,.076,.224,touch)
 contact(stall,bench,.056,.13,.043,.235,touch)
 return {bench,palm,self,stall,pin,open:()=>open}
})()
