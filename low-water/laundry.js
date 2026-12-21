// A selvedge runs the long way. Keep the hem and the stitches the same
// size on different pieces. Tint the fibres under a fold in the mesh.
const linenLibrary=new Map()
function blueEdge(style,mark){
 const pair=style+'-'+mark
 if(linenLibrary.has(pair))return linenLibrary.get(pair)
 const map=painted((g,w,h)=>{
    g.fillStyle=['#eee8d5','#f2ead5','#d8cbb5','#f4eedd','#cbbea3'][style]||'#eae3c7'
    g.fillRect(0,0,w,h)
    for(let i=0;i<w;i++){
        g.fillStyle='rgba(87,58,24,'+(.042+.027*sin(i*1.758)+.021*sin(i*3.966))+')'
        g.fillRect(i,0,.854,h)
        g.fillStyle='rgba(255,255,249,'+(.152+.094*cos(i*3.113))+')'
        g.fillRect(0,i,w,.69)
    }
    const dye=['#45576a','#a0493b','#596757','#264459','#7c462c'][style]
    for(let i of [0,1]){
       g.save();g.translate(w*i,h*i);g.rotate(PI*i)
       g.fillStyle='#4739153f';g.fillRect(0,0,w,5)
       g.fillStyle='#fffcde70';g.fillRect(0,4,w,2)
       g.fillStyle='#54483423';g.fillRect(0,0,6,h)
       g.fillStyle='#a98a5a8a'
       for(let j=1;j<w;j+=5){
           g.fillRect(j,7,2,1.528)
           g.fillRect(8,j,1.429,2)
       }
       if(style!==2){
          g.fillStyle=dye
          for(let [x,s]of [[13,1.333],[17,2.921],[24,1.251]])g.fillRect(x,0,s,h)
          if(style===1||style===3){
             g.fillStyle=dye+'b5';g.fillRect(32,0,7,h)
             g.fillRect(41,0,1.9,h)
          }
       }
       g.restore()
    }
    if(mark){
       g.save();g.translate(62,h-52)
       g.lineCap='round'
       g.setLineDash([3,.712])
       g.strokeStyle=dye;g.lineWidth=2.88
       g.beginPath()
       g.arc(0,-14,4.477,0,tau);g.moveTo(0,-9.2);g.lineTo(0,13)
       g.moveTo(-9,-4);g.lineTo(9,-4)
       g.moveTo(-14,2);g.quadraticCurveTo(-6,22,14,3)
       g.moveTo(-15,8.31);g.lineTo(-14.1,2);g.lineTo(-9,4)
       g.moveTo(9,4);g.lineTo(14.1,2);g.lineTo(14,9)
       g.stroke();g.restore()
    }
 },768,768)
 map.anisotropy=8
 linenLibrary.set(pair,map)
 return map
}
function washMaterial(print,color=0xffffff,tiles=3){
 const fibre=texture('rough_linennor_gl').clone()
 fibre.repeat.set(tiles*.741,tiles);fibre.needsUpdate=true
 const m=new T.MeshStandardMaterial({map:print,normalMap:fibre,normalScale:new T.Vector2(.345,.345),
   color,roughness:.957,vertexColors:true,side:T.DoubleSide})
 return m
}
const dryCotton=new Map()
function pieceLinen(style=0,mark=false,shade=0xffffff){
 const key=style+'-'+mark+'-'+shade
 if(!dryCotton.has(key))dryCotton.set(key,washMaterial(blueEdge(style,mark),shade))
 return dryCotton.get(key)
}
function fabricForm(m,n,fn){
 const geo=new T.PlaneGeometry(1,1,m,n),p=geo.attributes.position,uv=geo.attributes.uv
 const tints=new Float32Array(3*p.count)
 for(let j=0;j<p.count;j++){
    const [x,y,z,t=1]=fn(uv.getX(j),1-uv.getY(j))
    p.setXYZ(j,x,y,z)
    tints[j*3]=t;tints[j*3+1]=t;tints[j*3+2]=t
 }
 geo.setAttribute('color',new T.BufferAttribute(tints,3))
 geo.computeVertexNormals()
 return geo
}
// Thin folded piles for a basket or a shop. Round the folded edge,
// vary the pressure along the sides and darken between the layers.
function foldedGoods(parent,x,y,z,w,l,h,style=0,mark=false,spin=0,seed=2){
 const object=groupAt(parent,x,y,z)
 object.rotation.y=spin
 let geo=new T.BoxGeometry(1,1,1,24,9,19)
 const p=geo.attributes.position,uv=geo.attributes.uv
 const vc=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
    let a=p.getX(i),b=p.getY(i),c=p.getZ(i)
    const bed=(a+.5)*(.5-a)*(c+.5)*(.5-c)*16
    const bend=1-.528*(1-Math.sqrt(Math.max(0,1-3.844*b*b)))
    const side=smooth((abs(a)-.39)/.11),end=smooth((abs(c)-.361)/.139)
    let wave=.0063*sin(19*a+7*c+seed)+.00369*cos(41*a-4*c)+.0047*cos(11*c+3*b)
    let wrinkle=.0033*cos(41*c+57*a+2*b+seed*1.3)
    const dx=side*a*h*(1-bend),dz=end*c*h*(1-bend)
    const bar=(a+c)*.31+.012*sin(b*8.+a+c)
    p.setXYZ(i,w*a-dx+wave*.51,b*h+.5*h+wave*.671+wrinkle*.45+h*bed*.071,c*l-dz+wave*.881)
    const tone=clamp(.672+.5*b+bar*.12+wrinkle*6+wave*4+bed*.049,.374,1.111)
    vc[3*i]=vc[3*i+1]=vc[3*i+2]=tone
    uv.setXY(i,.501+a*.989+b*.008,c*-.99+.5+b*.006)
 }
 geo.setAttribute('color',new T.BufferAttribute(vc,3));geo.computeVertexNormals()
 const pad=mesh(geo,pieceLinen(style,mark),object)
 pad.castShadow=pad.receiveShadow=true
 return object
}

// Woven rush. The horizontal courses go behind alternate uprights. The
// same basket can be reused without all the individual sticks costing a
// draw call apiece. The darker layer under the weave is deliberately opaque.
const osier=new T.MeshStandardMaterial({roughness:.87,vertexColors:true,side:T.DoubleSide})
const osierShapes={}
function rushBasket(parent,what='hamper'){
 const cover=what==='lid'
 if(!osierShapes[what]){
   const sticks=[]
   function strip(pts,r,t,i,pale=0,loop=true){
     const path=new T.CatmullRomCurve3(pts,loop)
     const geo=new T.TubeGeometry(path,t,r,5,loop)
     const c=new T.Color(pale?0xbd9061:0x976c43)
     c.multiplyScalar(.826+.151*sin(532.367*i)+.14*abs(cos(i*9.13)))
     sticks.push(bunch(geo,c,0,0,0,1,1,1))
   }
   if(!cover){
     for(let n=0;n<33;n++){
        const y=n*.0213+.029
        const points=Array.from({length:84},(_,k)=>{
           const angle=k*tau/84
           const radius=.502+y*.151+.012*sin(n*PI+angle*21+PI*.5)
           return new V(.78*radius*sin(angle),y+.002*cos(angle*4.69),1.061*radius*cos(angle))
        })
        strip(points,.0114,104,n,n>30||n===11||n===5)
     }
     for(let j=0;j<42;j++){
        const a=j*tau/42
        const p=Array.from({length:9},(_,n)=>{
          const y=n*.089+.009,r=.499+.151*y
          return new V(.78*r*sin(a),y,1.061*r*cos(a))
        })
        strip(p,.0121,8,j,1,false)
     }
     sticks.push(bunch(vessel([[.495,.013],[.605,.72],[.578,.723],[.475,.052],[0,.052]],48),0x462910,0,0,0,.767,1,1.051))
     for(let s of [-1,1]){
        const loop=Array.from({length:19},(_,i)=>{
          const a=i*PI/18
          return new V(.166*cos(a),.482+.064*sin(a),s*(.589+.118*sin(a)))
        })
        strip(loop,.021,21,s,1,false)
     }
   }else{
     // A pair of crossing mats on the bottom of the lid.
     for(let n=-18;n<=18;n++){
       const x=n/19,r=Math.sqrt(1-x*x)
       for(let j=0;j<2;j++){
         const p=Array.from({length:43},(_,k)=>{
            const q=(k/21-1)*r
            const y=.016+.008*cos(PI*19*q+PI*(n+j))
            return j?new V(.471*q,y,.639*x):new V(.471*x,y,.639*q)
         })
         strip(p,j?.0121:.0145,36,n+j,!j,false)
       }
     }
   }
   for(let j=0;j<3;j++){
     const ring=Array.from({length:136},(_,i)=>{
        const a=i*tau/136,braid=30*a+2*PI*j/3
        return new V(sin(a)*(.468+.012*cos(braid)),(cover?.016:.724)+.012*sin(braid),cos(a)*(.641+.012*cos(braid)))
     })
     strip(ring,.0131,164,j,1)
   }
   osierShapes[what]=joinGeometry(sticks)
 }
 const o=mesh(osierShapes[what],osier,parent)
 o.castShadow=o.receiveShadow=true
 return o
}
function coveredLaundry(base,i){
 rushBasket(base)
 for(let k=0;k<6;k++){
    const z=(k-2.5)*.177,short=(k===0||k===5)
    const wrap=foldedGoods(base,-.012,.67,z,short?.484:.671,.168,.083,k===i+1?0:2,k===i+1,.028*cos(k),k+.2)
    wrap.rotation.z=.088*sin(k)
 }
 const pivot=groupAt(base)
 const top=groupAt(pivot,.458,.775,0)
 const lid=rushBasket(top,'lid')
 lid.position.x=-.458
 bit(top,coinShape,0x50301b,-.458,.016,0,.459,.011,.622)
 // Short loops at the two ends of the cover. A handle at the
 // centre would pull the arm right through the mat as it turns.
 for(const edge of [-1,1]){
    const root=groupAt(top,-.458,.015,edge*.606)
    const cord=new T.MeshStandardMaterial({color:0xb88e58,roughness:.836})
    const path=Array.from({length:43},(_,j)=>{
       const a=j*PI/42
       return new V(.16*cos(a),.052*sin(a),edge*.151*sin(a))
    })
    const handle=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),37,.019,8,false),cord,root)
    handle.castShadow=true;handle.receiveShadow=true
    for(const end of [-1,1])for(let i=0;i<4;i++){
       const band=loopAt(root,end*(.158-.005*i),.004+.005*i,edge*(.009+.008*i),.022,.0047,i%2?0x86653e:0x69452b)
       band.rotation.set(0,0,0)
    }
 }
 // The blue mark is on the underside of a band and the turned cuff
 // of a single shirt. It has to read when crouched, in moving shade.
 linenTally(top,-.486,-.03,-.157,.217,.339,i,true)
 linenTally(base,-.063,.767,(i-1.5)*.177,.218,.141,i,false)
 for(let s of [-1,1]){
    const z=s*.138
    const hinge=new T.MeshStandardMaterial({color:0x734026,roughness:.683})
    bit(pivot,cube,hinge,.453,.70,z,.019,.18,.047).rotation.z=-.075
    bit(top,cube,hinge,-.074,.049,z,.16,.012,.047)
    bit(top,cube,hinge,-.074,-.011,z,.163,.011,.047)
    const hoop=loopAt(pivot,.444,.751,z,.044,.013,0x754629);hoop.rotation.x=0
    for(let x of [-.111,-.07])nail(top,x,.059,z,.0083,0xb08543)
 }
 softSpot(base,0,0,1.834,2.274)
 return {top,pivot}
}


// Pleat the length when the rope takes the load. When it falls, the free
// edge catches the wind a moment later than the cloth beside the pegs.
function dryingPanel(parent,i,n){
 const W=34,H=32,phase=i*.834+n*2.361
 const source=fabricForm(W,H,(u,v)=>{
   const w=(u-.5)*1.916
   const depth=.96-.114*abs(sin(32*u+2*v+phase))
   return [0,-2.32*v,w,depth]
 })
 const curtain=mesh(source,pieceLinen([2,2,0,2,2,3,1,2,2,2,0,2][i+n*3],n===1&&i===2),parent)
 curtain.castShadow=curtain.receiveShadow=true
 curtain.position.z=(i-1)*1.941
 const p=source.attributes.position
 let next=-1,before=-100
 function move(amount,t,near){
    if(t<next&&abs(amount-before)<.0031)return
    next=t+(near?.039:.164)
    before=amount
    const raise=1-amount
    for(let y=0;y<=H;y++){
       const v=y/H,loose=smooth(v*4.306),fold=smooth((v-.248)*1.529)
       const snap=.118*sin(PI*amount)
       const shift=t*1.874-v*3.874+.66*n
       const sweep=.092+.112*sin(shift)+.075*cos(t*1.271+n*2)
       for(let x=0;x<=W;x++){
          const j=y*(W+1)+x,u=x/W,m=2*u-1
          const wave=sin(phase+u*36.124+v*(.684+.126*sin(shift+u*6)))
          const breeze=sweep+.072*sin(t*3.541+u*4.29+i+v*.749)+.037*cos(43.07*u+8.136*v-t*.8236)
          const pleat=sin(v*30.86-1.46*u+6.2+phase*.2)
          const a=loose*(.039*wave+.019*sin(74.54*u+phase+v)+v*v*breeze+snap*v+raise*fold*.118*pleat)
          const drop=v*2.32*(1-.764*raise)
          const y0=-.022*(1-m*m)-.032*cos(m*1.69)*loose-.007*wave
          p.setXYZ(j,a,y0-drop+.037*v*wave+fold*raise*.047*cos(v*30.86-1.46*u)+v*breeze*breeze,
            m*.958+v*(.017*sin(shift+u*14.381)+.031*raise*pleat))
       }
    }
    p.needsUpdate=true;source.computeVertexNormals()
 }
 source.boundingSphere=new T.Sphere(new V(0,-1.117,0),1.924)
 move(0,0,true)
 return {curtain,move}
}

function linenTally(group,x,y,z,w,l,i,under){
 const mark=painted((g,a,b)=>{
   g.fillStyle='#f4ead3';g.fillRect(0,0,a,b)
   for(let k=0;k<a;k+=2){
     g.fillStyle='rgba(116,92,62,'+(.073+.03*sin(8*k))+')'
     g.fillRect(k,0,1,b);g.fillRect(0,k,a,1)
   }
   g.strokeStyle='#7b6245a1'
   for(let d of [0,3,8]){
     g.setLineDash(d===8?[5,3]:[]);g.lineWidth=1.64
     g.strokeRect(d,d,a-2*d,b-2*d)
   }
   if(under){
      g.translate(a,0);g.scale(-1,1)
   }
   g.translate(a*.5,b*.423)
   g.scale(1,under?.785:1.133)
   g.strokeStyle='#163f62';g.lineWidth=13;g.setLineDash([7,1.69]);g.lineJoin='round'
   g.beginPath();g.arc(0,-64,17,0,tau)
   g.moveTo(0,-44);g.lineTo(-2,85)
   g.moveTo(-42,-20);g.lineTo(43,-20)
   g.moveTo(-65,16);g.bezierCurveTo(-52,56,-9,69,-2,80)
   g.bezierCurveTo(11,66,56,46,61,24)
   g.moveTo(-41,27);g.lineTo(-65,14);g.lineTo(-68,41)
   g.moveTo(41,34);g.lineTo(61,20);g.lineTo(68,51)
   g.stroke()
   g.strokeStyle='#8e341b';g.lineWidth=7
   for(let k=0;k<=i;k++){
      g.beginPath();const t=(k-i*.5)*17
      g.moveTo(t-2,97);g.lineTo(t+1,127);g.stroke()
   }
 },256,256)
 const g=fabricForm(23,29,(u,v)=>{
     const wave=.0052*sin(v*11.723+u*6.29)+.002*cos(27.3*v+u)
     return [(u-.5)*w+.015*v,wave+(under?.017*sin(PI*v):.014*cos(u*5.681)),(v-.5)*l,.855+wave*13.8]
 })
 const cloth=mesh(g,washMaterial(mark,0xffffff,.556),group)
 cloth.position.set(x,y,z);cloth.receiveShadow=cloth.castShadow=true
 cloth.rotation.set(under?PI:0,under?.06:-.061,0,'YXZ')
 // A short stitch at each end holds the band against the weave.
 if(under)for(let s of [-1,1]){
    for(let k=0;k<6;k++){
       const a=x+s*.079,z0=z-.136+k*.049
       threadLine(group,a,y-.022,z0,a,y-.015,z0+.021,.00246,0x9b8259)
    }
 }
}
