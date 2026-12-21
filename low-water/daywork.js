
// Wicker panniers, a crate of freshly landed fish and bundles of work in
// progress. Use the same dimensions in the street and in the carriers' arms.
const workBaskets=new Map()
const oldHemp=new T.MeshStandardMaterial({color:0xb18a54,roughness:.866})
const darkerHemp=new T.MeshStandardMaterial({color:0x795438,roughness:.981})
const parcelLinen=mealCloth()
const plankGoods=paintedPlank(0xa78057),roughGoods=paintedPlank(0xcb9b65)
function hamper(parent){
 const basket=groupAt(parent)
 const tan=paintedPlank(0xd4a86b)
 const rush=paintedPlank(0x976837)
 // Alternate weft over and under the stakes. Oval mouth, inset base.
 function rim(t,f,d=0){
   const wide=.157+.061*f+.027*sin(f*PI)
   return [(wide+d)*sin(t),-.087+f*.184,(wide*.747+d)*cos(t)]
 }
 for(let i=0;i<28;i++){
   skin(basket,(s,t)=>rim((i+s*.79)*tau/28,t,.0041*cos(tau*t*7)),1,24,i%3?tan:rush,.101,1)
 }
 for(let i=0;i<14;i++){
   skin(basket,(s,t)=>rim(tau*s,(i+t*1.061)/14,.0072*sin(s*14*tau+1.726+i*PI)-.005*cos(t*tau)),91,3,i%4?tan:rush,2.3,.082)
 }
 for(let i of [0,1]){
    const o=bit(basket,new T.TorusGeometry(i?.218:.159,i?.013:.007,6,32),i?oldHemp:rush,0,i?.097:-.091,0,1,.747,1)
    o.rotation.x=HALF
 }
 bit(basket,coinShape,rush,0,-.085,0,.163,.023,.125)
 for(let s of [-1,1]){
   spoolCable(basket,[[s*.189,.047,-.041],[s*.222,.153,-.041],[s*.234,.17,.007],[s*.219,.154,.057],[s*.187,.039,.047]],.009,tan,14)
 }
 for(let m of [tan,rush,oldHemp])joinByMaterial(basket,m)
 return basket
}
function crateOfFish(parent,filled=true){
 const box=groupAt(parent)
 for(let s of [-1,1]){
   for(let j=0;j<2;j++){
     bit(box,cube,plankGoods,0,j*.089-.05,s*.167,.501,.081,.022)
     bit(box,cube,roughGoods,s*.247,j*.089-.05,0,.022,.082,.364)
     bit(box,cube,plankGoods,s*.226,0,(2*j-1)*.141,.026,.191,.026)
   }
   bit(box,cube,roughGoods,s*.26,.057,0,.033,.031,.184)
   for(let j of [0,1])for(let i of [-1,1])bit(box,knobShape,darkerHemp,s*.221,j*.089-.05,.179*i,.009,.008,.004)
 }
 bit(box,cube,plankGoods,0,-.098,0,.518,.027,.349)
 for(let m of [plankGoods,roughGoods,darkerHemp])joinByMaterial(box,m)
 if(filled){
    const fish=new T.InstancedMesh(freshShapes.fish,marketMaterial(true),6)
    fish.receiveShadow=fish.castShadow=true
    for(let k=0;k<6;k++){
      dummy.position.set(.02*sin(k*24),-.043+.065*Math.floor(k/2),.072*(k%2?1:-1))
      dummy.rotation.set(.144*sin(k),k%3?PI:0,.064*cos(k*21))
      dummy.scale.setScalar(.961);dummy.updateMatrix();fish.setMatrixAt(k,dummy.matrix)
    }
    box.add(fish)
 }
 return box
}
function fillHamper(basket,kind,variant=0){
 if(kind==='flowers'){
   let plant=leavesByType.gold.clone()
   plant.position.set(.002,-.059,-.011)
   plant.scale.set(.76,.527,.612);plant.rotation.y=1.35
   basket.add(plant)
 }else if(kind==='covered'){
   coverHamper(basket,variant)
 }else if(kind==='eggs'){
   let mat=new T.MeshStandardMaterial({color:0xe5d1b2})
   for(let i=0;i<39;i++){
      let r=.173*Math.sqrt(1-i/39)
      bit(basket,knobShape,mat,sin(2.4*i)*r,.065+i*.0027,.789*cos(2.4*i)*r,.026,.034,.026).rotation.z=sin(i*8.14)
   }
   joinByMaterial(basket,mat)
 }else{
   let m=marketMaterial()
   const roots=new T.InstancedMesh(freshShapes.roots,m,14)
   for(let i=0;i<14;i++){
      dummy.position.set(.029*(i%3-1),.066+.0125*(i%5),.044*sin(5.36*i)+.035*cos(1.425*i))
      dummy.rotation.set(0,.33*sin(i*4),i%2?1.52:-1.261)
      dummy.scale.setScalar(.85);dummy.updateMatrix()
      roots.setMatrixAt(i,dummy.matrix)
      roots.setColorAt(i,new T.Color(i%3?0xd77d2a:0xffba5b))
   }
   roots.castShadow=roots.receiveShadow=true
   basket.add(roots)
 }
}
function streetGoods(kind,variant=0){
 const key=kind+'-'+variant
 if(workBaskets.has(key))return workBaskets.get(key).clone()
 let kit=new T.Group()
 if(kind==='flowers'&&variant===7){
   // The apprentice carries a single tied spray in her free hand.
   const bloom=leavesByType.gold.clone()
   bloom.position.set(.002,-.023,.01);bloom.scale.set(.487,.434,.433)
   bloom.rotation.set(.28,1.364,-.12)
   kit.add(bloom)
   for(let i=0;i<7;i++){
      const a=2.4*i
      spoolCable(kit,[[.019*cos(a),-.136+.023*sin(a),.017*sin(a)],[.009*cos(a),0,.009*sin(a)],[.026*cos(a),.087,.026*sin(a)]],.0038,0x637237,5)
   }
   for(let k=0;k<6;k++)loopAt(kit,0,-.057+.006*k,0,.016,.0039,0xb69a6b)
 }else if(kind==='crate')crateOfFish(kit)
 else if(kind==='cord'){
    for(let j=0;j<11;j++){
       const rope=bit(kit,new T.TorusGeometry(.214-.024*Math.floor(j/4),.016,7,32),j%3?oldHemp:darkerHemp,0,(j%4)*.027-.041,.0,1,.752,1)
       rope.rotation.set(HALF,.031*cos(j*4),.052*sin(j))
    }
    for(let s of [-1,1])for(let j=0;j<4;j++){
       bit(kit,new T.TorusGeometry(.064,.0071,6,17),darkerHemp,0,0,s*.136,.68,1,1).rotation.y=1.317+j*.17
    }
    spoolCable(kit,[[0,0,.142],[.066,-.147,.165],[.188,-.193,.048],[.204,-.24,.027]],.011,darkerHemp)
 }else if(kind==='flour'){
    bit(kit,flourSack,parcelLinen,0,0,0,.341,.567,.317).rotation.z=1.717
    for(let j=-1;j<=1;j++)bit(kit,looseCord,darkerHemp,-.203+j*.012,-.02,.012,.057,.067,.095).rotation.y=HALF
 }else if(kind==='linen'){
    tieLinen(kit,variant)
 }else if(kind==='wood'){
    for(let j=0;j<9;j++){
       const prism=bit(kit,cube,j%2?plankGoods:roughGoods,(j%3-1)*.051,Math.floor(j/3)*.059-.056,.034*cos(j),.049,.057,1.436+.1*sin(j))
       prism.rotation.y=sin(j)*.0167
    }
    for(let s of [-1,1])for(let i=0;i<3;i++)bit(kit,tiedBand,i?oldHemp:darkerHemp,0,0,s*(.41+i*.009),.416,.193,.168).rotation.y=HALF
    // Suspend the bundle from its two lashings. His fingers curl around
    // the short seizing between them, clear of all nine lengths of wood.
    for(let s of [-1,1]){
       spoolCable(kit,[[.019,.061,.429*s],[.011,.094,.408*s],
        [-.014,.243,.106*s],[-.016,.253,.054*s],[-.016,.253,0]],.0103,oldHemp,18)
       for(let k=0;k<4;k++){
         const t=bit(kit,new T.TorusGeometry(.013,.0036,6,13),darkerHemp,
             -.016,.252,s*(.064+.006*k),1,1,1)
         t.rotation.x=.126*s
       }
    }
    bit(kit,coinShape,darkerHemp,-.016,.253,0,.015,.142,.015).rotation.x=HALF
 }else fillHamper(hamper(kit),kind,variant)
 for(let m of [plankGoods,roughGoods,oldHemp,darkerHemp])joinByMaterial(kit,m)
 workBaskets.set(key,kit)
 return kit.clone()
}
function carryGoods(g,kind){
 const spray=kind==='flowers'&&g.model==='kitty'
 const variant=spray?7:kind==='covered'?(g.tag==='Joan'?3:g.key==='hannah'?2:g.pedestrian===17?1:0):
    kind==='linen'?({2:1,5:2,12:3,15:4}[g.extra]??(g.pedestrian===9?2:0)):0
 const kit=streetGoods(kind,variant)
 if(variant===3&&kind==='covered'){
    const pie=kit.getObjectByName('dinner'),empty=kit.getObjectByName('crumbs')
    g.uncover=done=>{pie.visible=!done;empty.visible=done}
 }
 g.group.add(kit)
 movingShadows(kit)
 g.load=kit;g.goods=kind
 const loose=!g.gear
 const side=kind==='wood'
 const apron={seam:[.576,.189],laundry:[.552,.196],market:[.65,.138],inn:[.528,.161]}[g.model]
 const contact=apron?.[0]??.55
 if(loose&&g.model==='market')kit.scale.set(.771,.756,.731)
 const pos=spray?[.268,.626,.212]:loose?[.004,contact+(kind==='linen'?.055:.049),apron?.[1]??.179]:
    side?[.352,.373,.053]:[0,kind==='flowers'?.515:.567,.228]
 const ends=spray?[0,0]:{crate:[.262,.036],flour:[.167,-.114],cord:[.179,-.037],linen:[.206,-.092],wood:[-.016,.254]}[kind]||[.221,.133]
 const point=new V()
 // Both hands stay at the same marks, even when the parcel is in
 // world space during a set-down or a lift.
 if(!loose)g.takeWeight=(p,q,weight)=>{
   for(let i=0;i<(side||spray?1:2);i++){
      point.set(ends[0]*(i?-1:1),ends[1],0).applyQuaternion(q).add(p)
      g.gear.grip(i,point,weight,side?.57:.633,side?-.769:-.41,side?.047:.421)
   }
 }
 let swing=0
 g.burden=(walk,dt,passing=false)=>{
   if(g.uncover)g.uncover(journey.comments.westVisit===journey.day+1)
   const keep=g.loading??1
   kit.visible=keep>.026
   const w=walk?1:0
   swing+=(w-swing)*clamp(dt*4)
   kit.position.set(pos[0]+.018*sin(g.step)*swing,pos[1]*g.h+.009*sin(1.824*time+g.z)+.025*abs(cos(g.step))*swing,pos[2]*g.h)
   kit.rotation.set(.062*cos(g.step)*swing,side?.098:.045*sin(g.step*1.12)*swing,.037*swing*sin(g.step))
   if(loose){
      kit.position.set(pos[0],pos[1]*g.h,pos[2]*g.h)
      kit.rotation.set(.012*swing*sin(g.step),.017*swing*sin(g.step),.013*cos(g.step))
      g.pace.cradle(kit.position,contact)
   }
   if(g.lifting)g.lifting(kit)
   if(!loose&&!passing)g.takeWeight(kit.position,kit.quaternion,keep)
 }
}
function busyHands(){
 const saved=seed
 for(let [k,kind]of Object.entries({
    0:'covered',1:'crate',2:'linen',4:'cord',5:'flour',8:'flowers',9:'linen',10:'wood',12:'eggs',13:'cord',14:'wood',15:'roots',17:'covered'
 }))carryGoods(wandering[k],kind)
 seed=saved
}
busyHands()

