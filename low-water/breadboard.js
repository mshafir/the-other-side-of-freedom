// The captive asked for bread and water on the voyage. At home either
// the loaf or the familiar cup can begin his conversation with Violet.
const loafRest=new V(-.401,.907,.009)
function cutBread(scene){
 const piece=groupAt(scene),slice=groupAt(piece)
 const crumbs=groupAt(scene)
 piece.position.copy(loafRest)
 piece.rotation.set(-.201,.781,-.472,'YXZ')
 const side=painted((g,w,h)=>{
    g.fillStyle='#c9b086';g.fillRect(0,0,w,h)
    let seed=882
    const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let j=0;j<12020;j++){
       const x=w*r(),y=h*r()
       const d=.569+r()**7*(j<620?13.11:2.35)
       g.beginPath();g.ellipse(x,y,d,d*(.413+.602*r()),r()*2.411,0,tau)
       g.fillStyle=j<620?'#80411d7a':j%2?'#ad603433':'#ffefc78c';g.fill()
       if(j<620){
          g.lineWidth=2;g.strokeStyle='#ffe2b5a1';g.beginPath();g.arc(x,y,d*.899,.53,2.472);g.stroke()
       }
    }
 },528,428)
 const bread=new T.MeshStandardMaterial({side:T.DoubleSide,map:side,bumpMap:side,bumpScale:.0026,roughness:.97})
 const crust=new T.MeshStandardMaterial({side:T.DoubleSide,map:side,color:0xa05c27,bumpMap:side,bumpScale:.0051,roughness:.982})
 function contour(a){
    const t=1+.041*sin(3*a+2.31)+.033*cos(7*a)+.017*sin(19*a)+.012*cos(34*a)
    return [.0492*t*cos(a),.0345*t*sin(a)]
 }
 for(let sign of [-1,1]){
    const o=skin(slice,(u,v)=>{
       const [x,z]=contour(u*tau)
       return [x*v,sign*(.0102+.00081*sin(u*151)*v+.00049*sin(v*33)*sin(96*u))-.0023*v*v,z*v]
    },84,16,bread)
    const p=o.geometry.attributes.position,uv=o.geometry.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+p.getX(i)*8.772,.5+p.getZ(i)*12.274)
 }
 skin(slice,(u,v)=>{
    const [x,z]=contour(u*tau)
    const k=1.004+.048*sin(v*PI)+.009*cos(452*u+12*v)
    return [x*k,(.0106+.001*sin(u*151))*(2*v-1)-.00235,z*k]
 },84,11,crust,2,.15)
 const bits=[]
 for(let k=0;k<19;k++){
   const s=.0012+.0016*abs(sin(53.842*k))
   bits.push(bit(crumbs,rock,k%3?0xc38a4c:0xffddad,0,0,0,s,s*.742,s*.68))
 }
 crumbs.visible=false
 const pinch=groupAt(scene),wrist=makeFist(pinch,'pinch')
 pinch.visible=false
 return {piece,bits,crumbs,pinch,wrist}
}
function tasteBread(a,r,t){
 const {pinch:sheet,wrist:cuff,piece,crumbs,bits}=a
 const reach=smooth((t-.163)/.913),lift=smooth((t-1.054)/1.227)
 const mouth=smooth((t-2.638)/.882)
 const away=smooth((t-3.476)/.739)
 const hold=reach*(1-away)
 const rest=fromEyes(.329,-.476,-.056)
 const at=fromEyes(-.043,-.081,-.384)
 at.lerp(fromEyes(.018,-.11,-.143),mouth)
 piece.visible=mouth<.977
 const grab=new T.Quaternion().setFromEuler(new T.Euler(-.201,.781,-.472,'YXZ'))
 const press=C.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(.297-.207*mouth,.751-.179*mouth,.067,'YXZ')))
 piece.quaternion.copy(grab).slerp(press,lift)
 piece.position.copy(loafRest).lerp(at,lift)
 piece.position.y+=.071*sin(lift*PI)+.028*sin(mouth*PI)+.043*smooth((t-.889)/.246)*(1-lift)
 const palm=new V(.019,-.031,.059).applyQuaternion(piece.quaternion).add(piece.position)
 sheet.position.lerpVectors(rest,palm,hold)
 sheet.position.y+=.127*sin(hold*PI)
 sheet.quaternion.copy(piece.quaternion)
 sheet.visible=hold>.006
 sleeveToElbow(sheet,cuff,fromEyes(.326,-.314,.147))
 crumbs.visible=t>1.18
 if(crumbs.visible)for(let [k,p]of bits.entries()){
    const u=sin(931*k),v=(k%6)/6,q=clamp((t-1.18)*(1.854+v))
    p.position.set(loafRest.x+u*(.031+.052*q),.858+(1-q)*(.069+.191*v*q),loafRest.z+v*.092*q)
 }
 if(t>1.11&&!r.lifted){
    r.lifted=true;rustle(2605,.093,.167,.133)
    impact(1334,0,.027,.037)
 }
 if(t>3.435&&!r.sip){
    r.sip=true
    rustle(1312,.129,.242);rustle(3612,.059,.141,.126,.107)
 }
}

