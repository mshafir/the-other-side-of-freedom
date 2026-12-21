// Middlesex book B p. 139 lists a rose blanket. The name refers to
// worked corners. The woven bars run on past them, all the way across.
function roseWeave(){
 const map=painted((ctx,w,h)=>{
    let k=771206
    const r=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296)
    const blue='#26394b',red='#863822',ochre='#c7833e'
    const shade=ctx.createLinearGradient(0,0,w,h)
    for(let [i,c]of [[0,'#978872'],[.213,'#d1bf9f'],[.629,'#e2d4af'],[1,'#cbb89b']])shade.addColorStop(i,c)
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
    // Draw the needle marks in the wool, not as floating trim.
    function thread(x,y,X,Y,color,d){
       ctx.beginPath()
       ctx.moveTo(x,y);ctx.lineTo(X,Y)
       ctx.strokeStyle='#281c0b66';ctx.lineWidth=d+1.31
       ctx.stroke()
       ctx.strokeStyle=color;ctx.lineWidth=d;ctx.stroke()
       ctx.strokeStyle='#ead7a134';ctx.lineWidth=.261*d
       ctx.stroke()
    }
    for(let s of [-1,1]){
       ctx.save()
       if(s===1){ctx.translate(w,0);ctx.scale(-1,1)}
       ctx.fillStyle=blue
       for(let [n,t]of [[49,3.91],[56,8.18],[69,13.799],[86,2.16]])ctx.fillRect(n,0,t,h)
       for(let b of [-1,1]){
          const cx=148+r()*6.1,cy=(b<0?123:h-118)+r()*11.7
          ctx.save();ctx.translate(cx,cy);ctx.rotate(r()*.36)
          for(let t=0;t<12;t++){
             ctx.rotate(tau/12)
             const dye=[blue,ochre,red][t%3]
             const length=34+r()*6.7
             for(let i=-6;i<7;i+=2.3){
                thread(10,.31*i,length-abs(i)*1.435,i,dye,2.61)
             }
             thread(39,2,43,-2,red,2.36)
          }
          for(let i=-8;i<9;i+=2.02){
             const rho=Math.sqrt(83-i*i)
             thread(i,-rho,i,rho,i%4<2?red:blue,2.89)
          }
          ctx.restore()
       }
       ctx.fillStyle='#8b492e';ctx.fillRect(0,0,8.6,h)
       for(let i=0;i<h;i+=5.716)thread(2,i,9+r()*5.51,i+2.341,'#bb8958',2.792)
       ctx.restore()
    }
    for(let i=0;i<w;i++){
       ctx.fillStyle='rgba(73,54,43,'+(.018+r()*.147)+')'
       ctx.fillRect(i,0,.781,h)
    }
    for(let i=0;i<h;i++){
       ctx.fillStyle=i%3?'rgba(255,246,217,'+(.067+r()*.061)+')':'rgba(74,32,11,'+(.05+.173*r())+')'
       ctx.fillRect(0,i,w,.822)
    }
    for(let i=0;i<44913;i++){
       const x=r()*w,y=r()*h
       ctx.fillStyle=i%2?'#57352229':'#fffcdd29'
       ctx.fillRect(x,y,r()*6+1.23,r()*1.2+.681)
    }
 },1184,916)
 map.anisotropy=8
 return washMaterial(map,0xe8dcbe,11)
}

// A very low tick so the open board opposite the pillow is at cheek
// height. The filling presses the centre full and leaves the seams taut.
function strawTick(parent,h,w,d,t,cover,pinch=0){
 const g=new T.BoxGeometry(w,t,d,44,13,37)
 const {position:p,uv}=g.attributes
 const hues=[]
 for(let i=0;i<p.count;i++){
    let x=p.getX(i),z=p.getZ(i),y=p.getY(i)
    const a=x/w*2,b=z/d*2,k=y/t*2
    const tuft=(1-a*a)*(1-b*b)
    const roundX=1-abs(a)**6,roundZ=1-abs(b)**6
    const edge=(1-roundX*roundZ)
    const top=k>0?1:-1
    const stuff=Math.sqrt(Math.max(.001,tuft))
    const f=.00735*cos(19*a+b*7.39)+.0091*sin(x*27.38+b*131.314*a*.173)
    const kinks=.009*sin(31.45*b+1.9*a)+f
    const roll=abs(k)**2
    const crease=(.72+.28*sin(32.94*a+31.08*b))*.063
    const sag=(pinch>0?.053*pinch:.0113)*Math.exp(-4.327*(a*a+b*b))
    const bulb=.186+.394*roundX*roundZ+.218*stuff+.247*tuft
    const seam=.0041*sin(67.33*a+.229*b)+.0047*sin(58.561*b+35.493*a)
    const draw=clamp(1-.93*abs(k))**3
    x=x-.036*roll*a*(1-roundX)+kinks*.403+draw*.011*a
    z=z-.018*roll*b*(1-roundZ)+f*.341+draw*.011*b
    y=y*bulb+top*(.021*stuff+kinks*(.27+.519*edge)+seam*.23)-roll*sag
    p.setXYZ(i,x,y,z)
    uv.setXY(i,.498+.487*a+.009*k,.5+.478*b+.007*k)
    const tint=(.954-.218*edge+.046*k+.044*sin(a*4.033+b*2.996)+14*f*.32)*(1-.143*draw)
    hues.push(tint,tint*.972,tint*.92)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(hues,3))
 g.computeVertexNormals()
 const o=mesh(g,cover,parent)
 o.castShadow=o.receiveShadow=true
 o.position.y=h
 return o
}
function bedsack(parent,x,z){
 const cot=groupAt(parent,x,0,z)
 const frame=groupAt(cot)
 const oak=paintedPlank(0xa67750),dark=paintedPlank(0x775534)
 const catching=new T.MeshStandardMaterial({color:0x4a3124})
 for(let i of [-1,1]){
    bit(frame,cube,oak,0,.196,.495*i,1.942,.119,.058)
    bit(frame,cube,dark,i*.926,.184,0,.079,.124,.973)
    for(let s of [-1,1]){
       bit(frame,cube,oak,i*.922,.163,s*.489,.081,.334,.083)
       bit(frame,coinShape,catching,i*.926,.329,s*.491,.016,.018,.016)
       bit(frame,cube,dark,i*.921,.083,s*.491,.093,.027,.097)
    }
    for(let j=0;j<11;j++){
       const a=(j-5)*.161
       bit(frame,tarLine,oldHemp,a,.202,i*.495,.073,.117,.058).rotation.y=HALF
       threadLine(frame,a,.239,.496,a,.205,-.496,.009,oldHemp)
    }
    for(let j=0;j<3;j++)threadLine(frame,-.939,.206,i*.117+j*.086,.931,.192,i*.117+j*.086,.01,darkerHemp)
 }
 for(let m of [oak,dark,oldHemp,darkerHemp,catching])joinByMaterial(frame,m)
 softSpot(frame,0,0,3.14,1.677,.004,.861)
 const mattress=strawTick(cot,.272,1.857,.954,.138,pieceLinen(3,false,0xa3895f))
 const p=strawTick(cot,.421,.463,.719,.135,pieceLinen(1,false,0xf9f5e7),.956)
 p.rotation.set(.021,-.085,-.106,'YXZ')
 p.position.x=-.69;p.position.z=-.038
 const dye=roseWeave()
 const cloth=fabricForm(112,79,(u,v)=>{
    const a=u*2-1,b=v*2-1
    const edge=abs(b)
    const taper=smooth((edge-.49)/.247)
    const end=smooth((u-.83)/.193)
    const bunch=smooth((.216-u)/.216)
    const angle=sin(14*b+6.32*a)
    const crest=sin(36.741*b+7.121*a)+.422*sin(27.471*b-10.432*a)
    const x=-.526+1.508*u-.093*end+.028*angle*bunch-.072*b-.02*b*b
    const slip=b*.652
    const z=slip-.143*taper*b*(.852+.056*crest)+.041*sin(12.184*u-4.16*v)*taper
    const fall=taper*(edge-.546)*.421+end*(.088-.018*angle)
    const fold=.106*bunch+.025*sin(18.154*a+3*b)*(.39+.43*cos(6*b))+.009*crest+.005*sin(28*a-13.71*b)
    const ridge=.071*Math.exp(-117*(u+.083*b-.211)**2)
    const y=.394+fold-fall+ridge-.025*b*b
    const warmth=clamp(.912+fold*2.111-.227*taper+.105*crest+.292*ridge+.023*sin(9.173*a),.428,1.187)
    return [x,y,z,warmth]
 })
 const blanket=mesh(cloth,dye,cot)
 blanket.castShadow=blanket.receiveShadow=true
 const original=cloth.attributes.position
 function bent(kind){
    const p=original.clone()
    for(let j=0;j<p.count;j++){
       const u=cloth.attributes.uv.getX(j),v=1-cloth.attributes.uv.getY(j)
       const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
       if(kind===0){
          // The bed is dry except for the foot of the one open bay.
          const bow=Math.exp(-26.49*u*u-4.127*(v-.838)**2)
          p.setX(j,x+.081*bow)
          p.setY(j,y+bow*(.152-.046*sin(22.416*u+7.721*v)))
          p.setZ(j,z-.072*bow)
       }else if(kind===1){
          const bow=Math.exp(-4.126*u*u)
          p.setY(j,y+.069*bow-.027*bow*sin(15.472*u+4*v))
          p.setX(j,x+.407*bow)
       }else{
          // The handful lifted in the middle of the pull. Let the
          // weight of the corners pull the rest of the edge down.
          const fold=Math.exp(-31*u*u-10.27*(v-.714)**2)
          p.setY(j,y+.113*fold)
          p.setZ(j,z+.047*fold)
       }
    }
    return p
 }
 cloth.morphAttributes.position=[bent(0),bent(1),bent(2)]
 blanket.updateMorphTargets()
 // A particular stitch under the middle fingers. Use the deformed
 // vertex in the bed frame, including both the draught and the lift.
 const {widthSegments:m,heightSegments:n}=cloth.parameters
 const stitch=Math.round(n*.714)*(m+1)+Math.round(m*.039)
 function corner(v){
    return blanket.getVertexPosition(stitch,v).add(cot.position)
 }
 return {cot,blanket,corner,mattress,pillow:p}
}
