// Crassostrea virginica. The two valves of one animal share a lip. The
// lower half is deeper. Start in the smooth cup, go out to the brittle
// edge, then return down the stepped, ribbed outside to the hinge.
function hingeShell(form=0,lid=false,fine=true){
 const rings=fine?26:7,around=fine?88:26
 const g=new T.BufferGeometry()
 const coords=[],inks=[],indices=[],textureCoords=[]
 const bottom=new T.Color(),c=new T.Color(),milky=new T.Color(0xf6f0e3)
 const s=form*31.396,bulge=.037+.0038*sin(39*s+.431),skew=.006*sin(s)+.004
 const length=.071+.0033*sin(s),full=lid?.012:.029
 const slip=.007*sin(s*293)
 for(let i=0;i<=rings*2+1;i++){
    const inside=i<=rings
    const r=inside?i/rings:(2*rings+1-i)/rings
    const rim=smooth((r-.556)/.43)
    const layer=sin(r*PI*16+s)
    for(let j=0;j<around;j++){
       const a=tau*j/around
       const k=r*cos(a),u=sin(a)*r
       const ripple=sin(a*13+s+.439*sin(a*4))
       const rib=sin(a*9+s)+.47*sin(19*a+s)+.23*cos(34*a+.312*s)
       const corrode=.023*rib+.042*sin(a*6-s)+.032*cos(a*4+s)
       const etch=.703*sin(a*33+87*r+s)+.298*sin(a*92+45*r+s)
       const widen=1+.359*k+.116*cos(2*a+s)*r+rim*corrode
       const x=bulge*u*widen+skew*(.931*k*k-.196*r)+slip*k
       const z=length*k*(1+rim*corrode)+.0022*u
       const shift=.0055*k+.00213*u+.0014*sin(a*4+s)*r+.0019*rib*rim
       let y=-full*Math.pow(1-r*r,.824)*(1+(lid?.191:-.021)*k)
       const stain=hypot(u+.161,k-.198)
       if(inside){
          y+=.00029*layer+.00021*etch*rim
          const edge=smooth((r-.812)/.186)
          const dark=smooth((stain-.177-.031*sin(k*29))/.073)
          const grey=.713+.053*cos(8.59*u+k)*r+.162*rim+.018*etch
          c.setHex(0x4d374b).lerp(milky,.091+dark*.909).multiplyScalar(grey)
          c.lerp(bottom.setHex(0x837563),edge*(.29+.141*ripple))
          if(k<-.7)c.multiplyScalar(1-.85*smooth((-k-.71)*3.733))
       }else{
          const l=Math.max(0,Math.sin(18*r+5.312*u+s))*.45+.4
          y-=.0017+.0031*(1-rim)+.0012*layer
          y+=.00176*rib*r+.00066*etch*r
          c.setHex(0x3c3935).lerp(bottom.setHex(0xdbceb3),clamp(.43+.21*layer+.173*rib+.087*etch))
          c.multiplyScalar(.274+l*.622+.147*rim)
       }
       coords.push(x,(lid?-y:y)+shift,z)
       textureCoords.push(.499+.473*u,.499+.473*k)
       inks.push(c.r,c.g,c.b)
       if(i>0){
          const x=(i-1)*around+j,z=(i-1)*around+(j+1)%around
          if(lid)indices.push(x,z,x+around,z,z+around,x+around)
          else indices.push(x,x+around,z,z,x+around,z+around)
       }
    }
 }
 g.setIndex(indices)
 for(const [key,array,count] of [['position',coords,3],['uv',textureCoords,2],['color',inks,3]])
    g.setAttribute(key,new T.Float32BufferAttribute(array,count))
 g.computeVertexNormals()
 return g
}
function oysterMeat(){
 const g=new T.SphereGeometry(1,46,42),p=g.attributes.position
 const ink=[],c=new T.Color()
 for(let n=0;n<p.count;n++){
    let x=p.getX(n),y=p.getY(n),z=p.getZ(n)
    const r=hypot(x,z),a=Math.atan2(z,x)
    const pleat=sin(23*a+.37*cos(13*a))+.42*sin(a*46+.2*z)
    const shell=smooth((r-.569)/.304)
    const belly=.068*cos(8*r-3.09*x+2*sin(4*z))
    const fold=.029*pleat*shell
    const neck=.303*z+.05*sin(6*a)*r+fold
    p.setXYZ(n,.0282*x*(1+neck)+.0029*z,.0158*y*(1+belly)+.0023*pleat*shell-.0116+.0097*r*r+.0043*z,.053*z+.0067+.0027*fold)
    c.setHex(0xf6dbad).lerp(new T.Color(0x826238),clamp(.275+.082*sin(a*2.448)+.182*r+.249*shell*pleat))
    c.lerp(new T.Color(0x37322a),smooth((r-.819+.053*pleat)/.207)*.818)
    ink.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(ink,3))
 g.computeVertexNormals()
 return g
}
function createOysters(){
 const cups=[],flats=[],both=[]
 for(let n=0;n<3;n++){
    cups.push(hingeShell(n));flats.push(hingeShell(n,true))
    both.push(joinGeometry([hingeShell(n,false,false).toNonIndexed(),hingeShell(n,true,false).toNonIndexed()]))
 }
 const meat=oysterMeat()
 const cold=new T.MeshStandardMaterial({vertexColors:true,roughness:.282,metalness:.067,side:T.DoubleSide})
 const brine=new T.MeshStandardMaterial({color:0xeedcb7,roughness:.074,metalness:.395,opacity:.273,transparent:true,depthWrite:false})
 const wet=new T.MeshStandardMaterial({vertexColors:true,roughness:.115,metalness:.153})
 const back=new T.MeshStandardMaterial({vertexColors:true,roughness:.653})
 function clam(parent,n=0){
   const g=groupAt(parent)
   const valve=bit(g,cups[n],cold,0,0,0,1,1,1)
   const top=groupAt(g,0,-.005,-.07)
   bit(top,flats[n],cold,0,.005,.07,1,1,1)
   const soft=bit(g,meat,wet,0,0,0,1,1,1)
   const fluid=bit(g,knobShape,brine,0,-.006,.004,.031,.005,.056)
   fluid.castShadow=false
   return {g,valve,top,soft,fluid}
 }
 // A cart full of closed shells and smaller waste shells packed into a
 // few draw calls. Each instance still has its own length and orientation.
 function load(parent,pieces,used=false){
    const choose=n=>pieces.filter((p,i)=>i%3===n)
    for(let i=0;i<3;i++){
       const lot=choose(i)
       if(!lot.length)continue
       const pile=new T.InstancedMesh(used?hingeShell(i,false,false):both[i],back,lot.length)
       const frame=new T.Object3D()
       for(let k=0;k<lot.length;k++){
          const [a,h,b,az,rx=0,rz=0,s=1]=lot[k]
          frame.position.set(a,h,b);frame.rotation.set(rx,az,rz,'YXZ')
          frame.scale.set(s*(.942+.081*sin(k)),s,s)
          frame.updateMatrix()
          pile.setMatrixAt(k,frame.matrix)
       }
       pile.castShadow=pile.receiveShadow=true
       parent.add(pile)
    }
 }
 return {clam,load}
}

