// A fold of the same map. Keep the streets still until the walker reaches
// an edge. Use one sheet, one texture and the same hand used for the pass.
function carrySketch(){
 const set=groupAt(S)
 const paper=groupAt(set),holder=groupAt(set)
 holder.userData.tuck={value:.412}
 const palm=makeFist(holder,'palm')
 const width=822,depth=598
 const map=painted(()=>{},width,depth)
 map.anisotropy=4
 const face=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x41392f,roughness:.98,side:T.DoubleSide})
 const sheet=skin(paper,(u,v)=>{
    const a=(u-.5)*passWidth+.00032*sin(351*v)+.00078*cos(38*v)
    const b=(.5-v)*passDepth+.00031*cos(153*u)+.00061*sin(61*u)
    const bend=(x,f=.0046)=>f*Math.exp(-147*abs(x))
    return [a,passRise(a,b)+bend(a+.046)-bend(b-.011,.005)
           +.00157*sin(133*b-37*a)*smooth((.105-a)*6)-.011*smooth((-.068-a)*17),b]
 },81,57,face)
 sheet.castShadow=false;sheet.receiveShadow=false
 set.visible=false
 let open=0,until=-1,last=-5,asked=null,route=null,center=null
 let oldX=0,oldZ=0,oldAngle=0,shut=false
 function fold(){until=-1;asked=null}
 function showFor(n,dest){
   asked=dest;until=time+n
   shut=false;route=null
 }
 function repaint(l){
    if(!paperBase)paperBase=basemap()
    if(!center||abs(x-center[0])>61||abs(z-center[1])>42){
       const [a,b]=l&&l.path.length?l.path[Math.min(47,l.path.length-1)]:[x,z]
       center=[clamp(x+(a-x)*.467,-239,311),clamp(z+(b-z)*.47,11,205)]
    }
    const g=map.image.getContext('2d')
    const [u,v]=center
    g.fillStyle='#ddc59d';g.fillRect(0,0,width,depth)
    g.save()
    g.beginPath();g.rect(10,11,802,513);g.clip()
    g.translate(411,267.5);g.scale(4.44,4.44);g.translate(-u,-v)
    g.drawImage(paperBase,-332,-57,sheetWidth,sheetHeight)
    lineOnTheFarm(g,.716)
    if(l){
       pencilRoute(g,l,.794)
       pencilRing(g,l.a,l.b,.77)
    }
    compassNib(g,x,z,.711)
    g.restore()
    g.strokeStyle='#453b2bb8';g.lineWidth=3;g.strokeRect(10,11,802,513)
    g.strokeStyle='#49341d80';g.lineWidth=1;g.strokeRect(14,15,794,505)
    g.fillStyle='#382315';g.font='italic 41px Fell, Georgia';g.textBaseline='middle'
    g.fillText(l?.where||'Brunswick',29,562,712)
    for(const [x1,y1]of[[265,0],[465,0],[0,334]]){
       const sh=g.createLinearGradient(x1-21*!!x1,y1-21*!!y1,x1+21*!!x1,y1+21*!!y1)
       sh.addColorStop(0,'#35150600');sh.addColorStop(.446,'#4215063a')
       sh.addColorStop(.494,'#32160381');sh.addColorStop(.515,'#fff7d264');sh.addColorStop(1,'#ffeece00')
       g.fillStyle=sh;g.fillRect(0,0,width,depth)
    }
    map.needsUpdate=true
    last=time;oldX=x;oldZ=z;oldAngle=yaw
 }
 function tick(dt){
   if(!keys.KeyG)shut=false
   if(time>until)asked=null
   if(!(open||asked||keys.KeyG))return
   const block=phase||inPrologue||room||activity||rowTask||inSaddle()||transition||fieldMap||journey.rest||
      glassUp||stoneThrown()||riving.wave.visible||watching&&studied<4
   if(block){
     open=0;set.visible=false;fold()
     return
   }
   if(!asked&&(holding||keys.KeyE))shut=true
   const desired=!shut&&(!!keys.KeyG||!!asked)
   if(desired&&!open){
     rustle(2275,.214,.079,.106,.21)
     last=-20
     center=null
   }
   if(!desired&&open===1)rustle(1568,.214,.058,.062,.16)
   open=clamp(open+dt*(desired?2.67:-3.52))
   set.visible=open>0
   if(!set.visible)return
   staff.visible=offering.visible=marketGift.visible=handCup.visible=false
   if(desired&&time-last>.088){
     const goal=asked||mapTarget()||directions()
     const changed=goal&&(!route||hypot(goal[0]-route.a,goal[1]-route.b)>2.4||goal[2]!==route.where)
     const crossed=!route||hypot(x-route.u,z-route.v)>9.45
     if(changed||crossed)route=goal?takeBearing(goal):null
     if(changed||crossed||hypot(x-oldX,z-oldZ)>.218||abs(oldAngle-yaw)>.017||time-last>1.53)repaint(route)
   }
   const put=1-smooth(open),f=prefs.still?0:1
   const a=!!asked&&!keys.KeyG?.044:0
   const toEye=new V(-.033+.193*put,-.064-a-.419*put,-Math.max(.309,.276/C.aspect)-a)
   toEye.y+=f*(.00182*sin(time*2.41)+.00247*sin(moveTime))
   toEye.x+=f*.00267*cos(moveTime*.473)
   toEye.applyQuaternion(C.quaternion).add(C.position)
   const q=new T.Quaternion().setFromEuler(new T.Euler(1.246-.715*put,.091+.68*put,-.047-.634*put+f*.007*sin(time*1.57),'YXZ'))
   paper.position.copy(toEye)
   paper.quaternion.copy(C.quaternion).multiply(q)
   holdPaperEdge(paper,holder,palm,1)
 }
 return {tick,showFor,fold,set}
}
const pocket=carrySketch()
