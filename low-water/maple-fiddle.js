// Long axis is +X from the button. +Y is the crown of the bridge.
// All contacts, on the table and in Jasper's hands, are in metres.
function mapleFiddle(room){
 const body=groupAt(room),bow=groupAt(body)
 const rose=new T.MeshStandardMaterial({color:0x512521,roughness:.359})
 const maple=new T.MeshStandardMaterial({color:0xb06a31,roughness:.362})
 const gilt=new T.MeshStandardMaterial({color:0xdfaa65,roughness:.394})
 const boxwood=new T.MeshStandardMaterial({color:0x8d5032,roughness:.397})
 const black=new T.MeshStandardMaterial({color:0x281a16,roughness:.336})
 const dark=new T.MeshStandardMaterial({color:0x140c09,roughness:.681})
 const wire=new T.MeshStandardMaterial({color:0xd7bd8c,metalness:.271,roughness:.466})
 const glaze=new T.MeshStandardMaterial({color:0x9d8061,metalness:.32,roughness:.353})
 const string=(g,arr,d,mat=black)=>threadLine(g,...arr,d,mat)
 const tube=(g,pts,d,col,n=19)=>spoolCable(g,pts,d,col,n)
 const bead=(g,mat,at,w,l=w,d=w)=>bit(g,knobShape,mat,...at,w,l,d)
 const disc=(g,mat,at,r,h)=>bit(g,coinShape,mat,...at,r,h,r)
 function bound(g,mat,coords,h,yaw=false){
    const f=new T.Shape()
    for(let [i,p] of coords.entries())i?f.lineTo(...p):f.moveTo(...p)
    f.closePath()
    const carved=new T.ExtrudeGeometry(f,{depth:h,bevelEnabled:true,steps:1,
       bevelThickness:.00061,bevelSegments:2,bevelSize:.00072})
    const piece=bit(g,carved,mat,0,0,0,1,1,1)
    if(yaw)piece.rotation.x=-HALF
    return piece
 }
 // The plate follows three lobes and the sharp turn back into each corner.
 // Use separate arcs to preserve the hooked points through the arching.
 const forms=[
   [[0,0],[.0012,.036],[.012,.069],[.034,.09],[.065,.101],[.091,.1015],[.115,.096],[.143,.081],[.155,.083]],
   [[.155,.083],[.1555,.072],[.161,.063],[.174,.056],[.192,.054],[.214,.058],[.227,.067],[.232,.078]],
   [[.232,.078],[.243,.074],[.25,.075],[.267,.082],[.284,.083],[.316,.076],[.342,.054],[.354,.019],[.355,0]]
 ]
 const edge=[]
 for(let form of forms){
    let track=new T.CatmullRomCurve3(form.map(([u,v])=>new V(u,0,v)))
    edge.push(...track.getSpacedPoints(29).slice(edge.length?1:0))
 }
 const outline=[...edge,...edge.slice(1,-1).reverse().map(p=>new V(p.x,0,-p.z))]
 const count=outline.length
 const coating=kind=>{
    const c=document.createElement('canvas')
    c.width=1024;c.height=512
    const d=c.getContext('2d')
    const img=d.createImageData(1024,512)
    for(let j=0;j<512;j++){
       const y=Math.abs(j-255.5)
       const grain=.058*sin(y*.862+.81*sin(y*3.524))+.043*sin(y*2.25988)+.067*sin(y*.046)
       for(let i=0;i<1024;i++){
          const l=(j*1024+i)*4
          const flame=.108*sin(.1569*i+.37*sin(.232*i)+.021*y+.53*cos(.107*y+.043*i))
          const abrasion=clamp(.76-.00189*Math.abs(151-i)-.0035*y)
          let scale=.923+(kind?flame:grain)+.09*cos(i*.018+j*.007)+.117*abrasion+.047*cos(i*818+j*368)
          img.data[l]=scale*197;img.data[l+1]=scale*(110+.76*abrasion*47)
          img.data[l+2]=scale*43+.19*abrasion*81;img.data[l+3]=255
       }
    }
    d.putImageData(img,0,0)
    const map=new T.CanvasTexture(c)
    map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
    return new T.MeshStandardMaterial({map,roughness:.374,side:T.DoubleSide,bumpMap:map,bumpScale:.000129})
 }
 const wood=coating(0),back=coating(1)
 function track(u){
    const f=u*count
    const k=Math.floor(f)
    const p=outline[k%count],q=outline[(k+1)%count]
    return [p.x+(q.x-p.x)*(f-k),p.z+(q.z-p.z)*(f-k)]
 }
 function crown(x,z){
    const v=Math.pow(Math.min(1,Math.abs(x-.1775)/.1775),2.29)
    const reach=.054+.047*clamp(((x-.193)/.092)**2)*(x<.193?1:.706)
    return .048+.016*clamp((1-v)*(1-Math.pow(Math.min(1,Math.abs(z)/reach),2.18)))
 }
 // Lower plate, ribs, edgework and the top cut on the same mould.
 for(const s of [-1,1]){
    const plate=skin(body,(u,v)=>{
       const [p,r]=track(u)
       const top=v<.934,ratio=clamp(v/.937)
       const x=.1775+(p-.1775)*ratio,z=r*ratio
       const h=top?(crown(x,z)-.048)*clamp((1-ratio)*16):v<.952?0:v<.99?-.003:-.0039
       return [x,(s===1?.048:.0149)+s*h,z]
    },count,32,s>0?wood:back)
    const pos=plate.geometry.attributes.position,uv=plate.geometry.attributes.uv
    for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/.355,.5+pos.getZ(i)/.21)
    for(let f of [.952,.97]){
       const line=outline.map(p=>[(p.x-.1775)*f+.1775,s===1?.04822:.0148,p.z*f])
       spoolCable(body,line,.000685,dark,count,true)
    }
 }
 skin(body,(u,v)=>{
    const [x,z]=track(u)
    return [.1775+(x-.1775)*.981,.017+.028*v,z*.963]
 },count,3,back,4,.29)
 for(let s of [-1,1]){
    // Twin eyes, wings and nicks, flush to the arch.
    const f=(x,z,y=0)=>[x,crown(x,z*s)+.000615+y,s*z]
    for(const p of [[.146,.0356],[.215,.022]])disc(body,dark,f(...p),.0045,.0017)
    tube(body,[[.146,.0356],[.145,.045],[.158,.0417],[.174,.0316],[.193,.025],
       [.211,.0187],[.219,.017],[.218,.023],[.215,.022]].map(p=>f(...p)),.00133,dark,29)
    tube(body,[[.159,.0417],[.171,.0335],[.189,.0259],[.203,.0218]].map(p=>f(...p)),.00202,dark)
    for(let i of [-1,1])tube(body,[f(.172,.033),f(.177,.032+i*.006)],.000857,dark,4)
    // Finish the maple bridge with the feet cut to the belly.
    string(body,[.163,.062,s*.017,.163,.085,s*.011],.00277,gilt)
    string(body,[.163,.072,s*.013,.163,.081,s*.019],.0029,gilt)
    bit(body,cube,gilt,.163,.063,s*.016,.006,.003,.011)
    for(let v of [.006,.009])string(body,[.163,.078,s*v,.163,.068,s*.015],.00187,gilt)
 }
 tube(body,[[.163,.085,-.018],[.163,.089,0],[.163,.085,.018]],.00304,gilt)
 tube(body,[[.163,.082,-.016],[.163,.085,0],[.163,.082,.016]],.00362,gilt)
 // A shallow wedge, with a narrow box at the nut. No chinrest or adjusters.
 string(body,[.333,.035,0,.487,.049,0],.0124,maple)
 bead(body,maple,[.355,.036,0],.022,.017,.015)
 const neck=bound(body,maple,[[.339,.037],[.48,.05],[.481,.063],[.339,.069]],.021)
 neck.position.z=-.0105
 const finger=bound(body,black,[[.241,-.019],[.483,-.0116],[.483,.0116],[.241,.019]],.0055,true)
 finger.position.set(0,.082,0);finger.rotateY(.037)
 const tail=bound(body,black,[[.014,-.009],[.083,-.015],[.111,-.019],[.116,0],
    [.111,.019],[.083,.015],[.014,.009]],.005,true)
 tail.position.y=.049;tail.rotateY(-.201)
 for(let s of [-1,1]){
    string(body,[.002,.031,0,.019,.059,.006*s],.00111,wire)
    const cheek=bound(body,maple,[[.478,.051],[.485,.061],[.535,.053],[.553,.046],
       [.56,.011],[.544,.024],[.531,.035],[.493,.041]],.0048)
    cheek.position.z=s>0?.007:-.0118
 }
 bit(body,cube,gilt,.482,.07,0,.004,.004,.024)
 bead(body,black,[-.002,.029,0],.004,.005,.005)
 bead(body,maple,[.563,.043,0],.0223,.021,.012)
 for(let s of [-1,1]){
    const spiral=[]
    for(let i=0;i<34;i++){
       const k=i*.367,r=.021-i*.00055
       spiral.push([.565+cos(k)*r,.043+sin(k)*r,s*(.01+i*.000218)])
    }
    tube(body,spiral,.00225,boxwood,37)
    bead(body,gilt,[.565,.043,.018*s],.004,.0041,.002)
 }
 for(let j=0;j<4;j++){
    const k=j-1.5,s=j%2?1:-1,y=.052-j*.0027,x=.494+j*.0147
    const bridge=.092-.0017*k*k,nut=.073
    const thick=.000743-j*.000108
    const gut=j===0?glaze:wire
    string(body,[.107,.077,k*.0093,.163,bridge,k*.0107],thick,gut)
    string(body,[.163,bridge,k*.0107,.481,nut,k*.00586],thick,gut)
    string(body,[.481,nut,k*.00586,x,y,k*.00331],thick,gut)
    string(body,[x,y,s*.031,x,y,-s*.014],.00341,black)
    for(let i=0;i<3;i++){
       bit(body,tarLine,wire,x,y,k*.00331+i*.00094,.004,.0012,.004).rotation.x=HALF
    }
    bead(body,black,[x,y,s*.033],.0085,.004,.0096).rotation.z=1.121*j
    bead(body,gilt,[x,y,s*.042],.00184)
 }
 body.remove(bow)
 for(let mat of [black,dark,maple,boxwood,gilt,wire,glaze])joinByMaterial(body,mat)
 body.add(bow)
 // Bow from a 1770s hatchet head and a cut boxwood frog.
 tube(bow,[[0,.018,.042],[0,.018,-.13],[0,.017,-.314],[0,.017,-.503],[0,.019,-.652]],.00352,rose,19)
 bit(bow,cube,wire,0,.001,-.328,.0092,.0015,.635)
 bit(bow,cube,gilt,0,.0005,-.647,.01,.0025,.011)
 bit(bow,cube,black,0,.014,-.646,.008,.012,.015)
 bit(bow,cube,boxwood,0,.008,-.648,.009,.014,.009).rotation.x=-.38
 bit(bow,cube,boxwood,0,.011,.007,.011,.014,.047)
 bead(bow,boxwood,[0,.005,-.012],.006,.005,.006)
 string(bow,[0,.018,.033,0,.018,.055],.0058,black)
 for(let k=0;k<9;k++){
    string(bow,[0,.018,.033+k*.00261,0,.018,.034+k*.00261],.00591,k%2?glaze:wire)
 }
 for(let mat of [black,boxwood,wire,glaze])joinByMaterial(bow,mat)
 // A small tin cup with rolled lip and a folded seam.
 const cup=groupAt(room)
 const tin=new T.MeshStandardMaterial({color:0x918673,metalness:.346,roughness:.429})
 const section=vessel([[0,0],[.042,0],[.043,.002],[.043,.006],[.041,.006],[.045,.089],
    [.046,.093],[.044,.094],[.0435,.089],[.039,.006],[0,.004]],36)
 bit(cup,section,tin,0,0,0,1,1,1)
 bit(cup,new T.TorusGeometry(.045,.0018,6,27),glaze,0,.092,0,1,1,1).rotation.x=HALF
 tube(cup,[[.043,.077,0],[.065,.081,0],[.074,.05,0],[.065,.019,0],[.041,.016,0]],.005,tin)
 string(cup,[-.011,.005,.039,-.012,.088,.043],.0016,glaze)
 joinByMaterial(cup,tin);joinByMaterial(cup,glaze)
 const under=softSpot(room,1.556,-1.924,.733,.33,.815,.741)
 // Both beats sit within a forearm's reach of the near edge.
 const tinAt=new V(1.043,.8116,-1.943)
 const contact=softSpot(room,tinAt.x,tinAt.z,.209,.207,.811,.765)
 const pin=new V(.163,.093,0),hold=new V(.428,.047,0)
 const base=new V(),q=new T.Quaternion(),restQ=new T.Quaternion()
 const tilt=new T.Euler(0,0,0,'YXZ')
 const ready=groupAt(room)
 ready.position.set(1.817,.819,-1.906)
 ready.rotation.y=3.038
 function putDown(){
    under.visible=true
    body.position.copy(ready.position)
    body.quaternion.copy(ready.quaternion)
    // The bow rests independently, almost parallel to the top.
    bow.position.copy(base.set(1.926,.826,-1.735).sub(body.position)
       .applyQuaternion(q.copy(body.quaternion).invert()))
    bow.quaternion.copy(q).multiply(restQ.setFromEuler(tilt.set(.001,HALF-.042,HALF,'YXZ')))
 }
 function turnCup(f=0,hit=0){
    // Turn around the centre of the tin. The handle stays on the
    // far side so it clears the thumb and the table on the way over.
    const angle=-PI*f+.033*hit,lift=sin(PI*f)
    cup.rotation.set(.021*hit,-.821,angle,'ZXY')
    cup.position.set(tinAt.x+.047*sin(angle),tinAt.y+.047*(1-cos(angle))+.108*lift+.0024*abs(hit),tinAt.z-.033*lift)
    contact.material.opacity=.765-.639*lift
 }
 putDown();turnCup()
 return {body,bow,cup,tinAt,hold,pin,under,putDown,turnCup}
}
