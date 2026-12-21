
// First-person rowing. Continue the sleeves over a moving, gathered
// shoulder seam. A glance back turns the shoulder girdle a little way
// with the head. The wrists stay on the handles throughout the stroke.
function rowingLinen(tint=0xd3c19e){
 return new T.MeshStandardMaterial({color:tint,map:texture('rough_linenDiffuse'),
     normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.467,.531),
     side:T.DoubleSide,roughness:.893})
}
function sleeveHead(where,cloth){
 const piece=groupAt(where)
 function yoke(u,f){
    const phi=tau*f
    const x=.104-.324*u
    const hem=Math.exp(-((u-.467)**2)/.00068)
    const r=Math.sqrt(Math.max(0,1-(Math.max(0,x)/.104)**2))
    const lift=.006-.041*Math.exp(-u*7.67)
    const gather=.761*clamp((.51-u)/.17)+.138
    const pressed=.936+.071*sin(8*phi+1.13*sin(u*11))+.031*cos(21*phi-7*u)
    const d=r*(1+gather*(pressed-1))+.029*hem
    const pleat=sin(phi*4+.167*sin(u*8))*.007
    return [x+pleat,lift+(.113+.019*u)*d*sin(phi)+.013*smooth(u)-.029*u*u,
       (.117+.042*u)*d*cos(phi)+.008*sin(u*11+phi)]
 }
 const body=skin(piece,yoke,37,52,cloth,.462,.994)
 for(let k of [.436,.453]){
    const marks=[]
    for(let j=0;j<67;j++){
       const [a,b,c]=yoke(k+.002*sin(j*3),j/67)
       marks.push([a,b*1.005,c*1.008])
    }
    laidCord(piece,k===.436?0x9a8767:0xdcc7a2,marks,.00129,82,true)
 }
 return piece
}
function atShoulders(parent){
 const top=groupAt(parent,0,.964,.105)
 const cloth=rowingLinen(0xc4b18e)
 // A short front opening in the shirt. The camera is at the eyes.
 function shirt(a,f){
    const u=(a-.5)*tau
    const d=.198+.014*sin(f*4.3)-.069*smooth((f-.794)*5)
    const z=.125+.016*cos(f*3.127)
    const fold=.006*cos(19*u+f*4.243)+.004*sin(11*u+5*f)
    const neck=1-smooth((f-.893)*9.346)
    return [(d+fold)*sin(u)*neck,-.51+.631*f+.0035*sin(f*27+u*7),
       -(z+fold)*cos(u)*neck-.04*sin(f*PI)]
 }
 skin(top,shirt,77,32,cloth,2,1)
 // Folded cloth at the collar. Close across the nape, leaving the
 // first-person view over the shoulder uninterrupted.
 function collar(a,f){
    const u=(a-.5)*tau,r=.093+.022*f+.006*sin(8*u+f)
    return [r*sin(u),.108-.037*f+.009*cos(u*4-.9*f)-.027*Math.max(0,cos(u)),.024-r*cos(u)]
 }
 const neck=rowingLinen(0x604536)
 skin(top,collar,81,11,neck)
 for(let n=0;n<3;n++)laidCord(top,n===2?0x613a21:0x845637,
    Array.from({length:64},(_,i)=>collar(i/64,.233+.272*n)),.0018,85,true)
 const chest=groupAt(top)
 const placket=Array.from({length:15},(_,i)=>shirt(.514,.179+.047*i))
 laidCord(chest,cloth,placket,.004,28)
 for(let n of [3,6,10,13]){
    const b=bit(chest,coinShape,0xe2cdb3,...placket[n],.009,.006,.009)
    b.rotation.x=HALF
 }
 return top
}
