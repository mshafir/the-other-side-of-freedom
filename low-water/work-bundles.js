
// Loads are built once per household. The creases of a folded piece and its
// exposed hems still need to read at the distance of a face or a pair of hands.
const parcelPrints=new Map()
function marketCheck(kind=0){
 if(parcelPrints.has(kind))return parcelPrints.get(kind)
 const dye=['#354561','#843a2c','#465168','#894137','#5a6246'][kind]
 const cloth=painted((g,w,h)=>{
    g.fillStyle=['#eddbb7','#efd2a7','#e7e1cb','#eee5d5','#ded4bb'][kind]
    g.fillRect(0,0,w,h)
    for(let i=0;i<2;i++){
       g.save()
       if(i){g.translate(w,0);g.rotate(HALF)}
       if(kind!==1||!i)for(let k=0;k<12;k++){
          g.fillStyle=dye+(kind===3?'58':'88')
          g.fillRect(12+k*42,0,kind===2?17:11,h)
          g.fillStyle=dye+'72'
          g.fillRect(7+k*42,0,2.75,h)
          g.fillStyle='#fff3cb3d'
          g.fillRect(17+k*42,0,2,h)
       }
       for(let j=0;j<w;j+=2){
          g.fillStyle=j%4===0?'#453a1d15':'#ffffff20';g.fillRect(j,0,1,h)
       }
       for(let b of [2,5,8,12,17,w-17,w-12,w-8,w-5,w-3]){
          g.fillStyle=dye+'cc';g.fillRect(b,0,1.76,h)
       }
       g.restore()
    }
 },512,512)
 cloth.anisotropy=8
 const mat=washMaterial(cloth,0xfdf5eb,2.45)
 parcelPrints.set(kind,mat)
 return mat
}
function coverHamper(basket,k){
 const hasPie=k===3
 const needle=new T.MeshStandardMaterial({color:0xa48b59,roughness:.84})
 const mat=marketCheck(k)
 function lay(parent,empty){
   // Long ends fold back under their own weight. Two creases catch at the rim.
   const n=46,m=61
   const point=(u,v)=>{
      const a=u*2-1,b=v*2-1
      const long=abs(b),side=abs(a)
      const r=.459-.226*a*a+.054*(k-1.48)*a
      const fold=smooth((long-r)/.268)
      const fall=Math.max(0,long-r)
      const load=empty?.021:.051
      const rim=.098+load*(1-.849*smooth((long-.15)*1.971))
      const wrinkle=sin(14*a-2.7*b+k)*.0078+.0036*cos(31*a+b*.81)+.0026*sin(19*b+5*a)
      const soft=.031*(1-a*a)*(1-.766*b*b)*(empty?-1:.76)
      const high=rim+soft+wrinkle-.025*a*a+.019*a*b
      const pull=empty?.026*Math.exp(-98*((a-.247)**2+(b+.041)**2)):0
      const drape=high-fall*(.296+.064*a*sin(k)+.031*cos(a*9))+.016*fold*sin(a*6+k)-.012*abs(a*b)+pull
      const narrow=hasPie&&a<0?.093:.155+.01*sin(k)
      const x=a*(narrow+.021*fold+.014*b)+.026*b+.027*fall*sin(a*6.717)+.008*sin(2*b+k)
      const z0=b*(.288-.052*a*a)
      const off=Math.sign(b)*(.202-.043*a*a+.004*cos(13*a)+.219*fall*wrinkle*5.13)
      const z=z0+(off-z0)*fold+wrinkle*2*fold-(empty?.009:0)
      const shade=clamp(.91+13.12*wrinkle+soft*.817-.032*side-.142*fold+.067*sin(a*6+3.2*b),.57,1.136)
      return [x,drape,z,shade]
   }
   const geo=fabricForm(n,m,point)
   if(hasPie){
      // A frayed hole for the rolled scrap. Let the background and the
      // prisoner's hand show through, even at a shallow angle.
      const p=geo.attributes.position,cut=geo.index.array
      const faces=[]
      for(let i=0;i<cut.length;i+=3){
         const a=cut[i],b=cut[i+1],c=cut[i+2]
         const x=(p.getX(a)+p.getX(b)+p.getX(c))/3-.044
         const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3+.017
         if((x/.026)**2+(z/.041)**2>1)faces.push(a,b,c)
      }
      geo.setIndex(faces)
      const middle=empty?.132:.169
      for(let i=0;i<19;i++){
         const a=i*2.4
         const x=.044+.026*cos(a),z=-.017+.041*sin(a)
         const high=middle+.011*sin(2*a)
         threadLine(parent,x,high,z,x-.009*cos(a),high+.004+sin(a*14)*.003,z-.012*sin(a),.00089,needle)
      }
   }
   const cover=mesh(geo,mat,parent)
   cover.castShadow=cover.receiveShadow=true
 }
 if(hasPie){
    const pie=groupAt(basket),empty=groupAt(basket)
    pie.name='dinner';empty.name='crumbs';empty.visible=false
    const plate=new T.MeshStandardMaterial({color:0xb86d38,roughness:.38})
    const crust=surface('worn_plaster_wall',0xeaa961)
    const dish=vessel([[0,0],[.079,0],[.115,.018],[.132,.034],[.132,.04],[.126,.043],[.103,.026],[.075,.01],[0,.01]])
    bit(basket,dish,plate,-.027,.041,.002,1,1,1)
    bit(basket,new T.TorusGeometry(.12,.0031,6,42),0xf2b263,-.027,.078,.002,1,1,1).rotation.x=HALF
    // A fluted, covered pie barely visible beneath one turned corner.
    skin(pie,(s,t)=>{
       const a=s*tau,r=t*.134
       return [-.027+r*sin(a),.103+.027*(1-t*t)+.004*sin(a*16)*t**8+.0024*cos(3*a+4*t),.002+r*cos(a)]
    },71,8,crust)
    for(let i=0;i<36;i++){
       const a=i*tau/36
       bit(pie,knobShape,crust,-.027+.123*cos(a),.098+.0021*sin(6*a),.002+.123*sin(a),.014,.009,.009).rotation.y=-a
    }
    for(let i=0;i<9;i++){
       bit(empty,knobShape,crust,-.048-.039*cos(i*2.821),.057+.005*cos(i*2.81),.057*sin(i*2.67),.004,.005,.006).rotation.z=i*1.257
    }
    lay(pie,false);lay(empty,true)
    for(const group of [pie,empty])for(let m of [needle,crust])joinByMaterial(group,m)
 }else lay(basket,false)
}
function babyCap(kit){
 const hat=groupAt(kit,.02,.106,.023)
 hat.rotation.set(.152,.596,-.083)
 const soft=pieceLinen(2,false,0xfffdf2)
 const floss=new T.MeshStandardMaterial({color:0xe5dfc9,roughness:.92})
 const shape=(u,v)=>{
    const a=.275+u*(tau-.55),b=v*HALF
    const t=.071*cos(b)*(1+.072*sin(13*a)*v+.03*cos(5*a))
    return [sin(a)*t,.022-.028*cos(a)*cos(b)+.019*sin(b),.021-.09*sin(b)-.012*cos(a)*cos(b),.84+.18*sin(13*a)*v]
 }
 const dome=mesh(fabricForm(38,13,shape),soft,hat)
 dome.receiveShadow=dome.castShadow=true
 const edge=mesh(fabricForm(89,4,(u,v)=>{
    const a=.275+u*(tau-.55),fold=.0042*sin(32*a)
    const [x,y,z]=shape(u,0)
    return [x+sin(a)*.012*v,y-.005*v*cos(a)+v*fold,z+(.019+.79*fold)*v,.868+fold*37]
 }),soft,hat)
 edge.castShadow=edge.receiveShadow=true
 spoolCable(hat,Array.from({length:27},(_,j)=>shape(j/26,0).slice(0,3)),.00197,floss,64)
 for(const s of [-1,1]){
    spoolCable(hat,[[s*.023,.001,.013],[s*.035,.009,.065],[s*.086,.009,.101],
      [s*.138,.014,.064],[s*.119,.004,.046],[s*.106,.011,.082],[s*.137,.003,.134]],.0038,floss,26)
 }
 joinByMaterial(hat,floss)
}
function tieLinen(kit,k){
 const knot=groupAt(kit)
 // The wide folds keep their shape. Only the loose end runs over the side.
 let rows=[[.066,.036,.064,.049],[.08,.086,.043],[.042,.046,.038,.047,.048],
    [.098,.053,.058],[.065,.053,.033,.045]][k]
 let y=-.109
 for(let j=0;j<rows.length;j++){
   const top=j===rows.length-1,style=(k+3*j)%5
   const width=.451+.022*cos(13*j+4*k)-.019*top
   const dim=.297+.027*sin(2.373*j+k*.719)
   const dy=rows[j]
   const o=foldedGoods(kit,.006*sin(j*12),y,.009*cos(7*j+k),width,dim,dy+.004,style,false,.064*sin(j*4.38)*(.69+.197*k),15*k+5*j)
   const pad=o.children[0]
   if(k&&j===1||k===3&&j===2)pad.material=marketCheck(k)
   if(k===3&&j===0)pad.material=pieceLinen(1,false,0xc2867c)
   if(k===1&&top)pad.material=pieceLinen(4,false,0xa6b9d0)
   y+=dy
 }
 const total=y+.109
 // A tied tape rather than elastic bands around the edges.
 const tape=pieceLinen(2,false,k===1?0x9d4931:k===3?0x51617a:0xaf976d)
 for(let s of [-1,1]){
    const a=s*(.146+.019*sin(k*2.31+s))
    const strip=fabricForm(96,3,(u,v)=>{
       const f=u*tau,r=(sin(f)**10+cos(f)**10)**-.1
       const yy=(.5*total+.005)*cos(f)*r+(y-.109)*.5
       const z=.165*sin(f)*r
       return [a+(v-.5)*.017+.008*sin(f+3*s),yy+.0022*cos(8*f+v),z,.871+.075*cos(4*f)]
    })
    mesh(strip,tape,knot).castShadow=true
    bit(knot,wrappingEnd,darkerHemp,a,y+.017,-.009,.511,.308,.69)
 }
 if(k===4)babyCap(kit)
 if(k===3){
    const pin=new T.MeshStandardMaterial({color:0xc7bb9f,metalness:.41,roughness:.337})
    threadLine(kit,.019,y+.01,.021,-.052,y+.014,.086,.0017,pin)
    bit(kit,knobShape,0x575e61,-.052,y+.014,.086,.006,.006,.006)
 }
}

