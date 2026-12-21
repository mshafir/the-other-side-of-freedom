
// A small cloth sample on an invented winding frame. The bolt rope
// follows the foot of the cloth. At three points a cringle takes the
// strain away from the stitches and into the lines on the drums.
function cutDuck(){
 const cloth=painted((g,w,h)=>{
    const saved=seed;seed=32819
    g.fillStyle='#d8c9a3';g.fillRect(0,0,w,h)
    for(let j=0;j<3141;j++){
       g.fillStyle=j%2?'#3f241013':'#fff6d62c'
       g.fillRect(rand()*w,0,.6+rand()*1.8,h)
       g.fillRect(0,rand()*h,w,.91+rand())
    }
    for(let side=0;side<2;side++){
       const y=side?h-39:0
       g.fillStyle='#76553638';g.fillRect(0,y,w,39)
       g.fillStyle='#35270f79';g.fillRect(0,y+19,w,3)
       g.fillStyle='#efd7a2'
       for(let i=0;i<w;i+=12)g.fillRect(i,y+18,9,3)
    }
    for(let x=18;x<w;x+=Math.round((w-36)/6)){
       g.fillStyle='#4d2b2243';g.fillRect(x-11,0,26,h)
       g.fillStyle='#f3e9b0b1';g.fillRect(x+9,0,4,h)
       for(let z of [-7,6]){
          g.fillStyle='#2a160d60';g.fillRect(x+z,0,2.8,h)
          for(let d=0;d<h;d+=13){
             g.fillStyle='#5c4232';g.fillRect(x+z-1,d,4,4)
             g.fillStyle='#dfc99e';g.fillRect(x+z,d+2,3.5,9)
          }
       }
    }
    // A patched rectangle of a sacking, retaining part of the barrel mark.
    g.save()
    g.translate(1156,224);g.rotate(-.067)
    g.fillStyle='#25170b4e';g.fillRect(-157,-119,324,246)
    g.fillStyle='#dec692';g.fillRect(-160,-121,324,244)
    g.font='bold 74px Georgia';g.textAlign='center';g.fillStyle='#573626c0'
    g.fillText('FLOUR',4,18)
    g.strokeStyle='#59392173';g.lineWidth=6;g.beginPath()
    g.ellipse(0,0,137,74,0,0,tau);g.stroke()
    g.setLineDash([11,7]);g.lineWidth=2.7;g.strokeStyle='#573220'
    g.strokeRect(-147,-108,294,216);g.restore()
    for(let x=0;x<w;x+=4){
       g.fillStyle='#3020190a';g.fillRect(x,0,1.4,h)
    }
    const shaded=g.createLinearGradient(0,0,0,h)
    shaded.addColorStop(0,'#472404bb');shaded.addColorStop(.151,'#7e4c2111')
    shaded.addColorStop(.712,'#fff1c428');shaded.addColorStop(1,'#85480e50')
    g.fillStyle=shaded;g.fillRect(0,0,w,h);fleck(g,w,h,26561)
    seed=saved
 },1542,528)
 cloth.anisotropy=6
 return new T.MeshStandardMaterial({map:cloth,bumpMap:cloth,bumpScale:.00084,roughness:.897,side:T.DoubleSide})
}
function littleSail(base,wood,dark,brass){
 const across=84,along=29,span=.843
 const canvas=bit(base,new T.PlaneGeometry(1,1,across,along),cutDuck(),0,0,0,1,1,1)
 const vs=canvas.geometry.attributes.position
 canvas.frustumCulled=false
 const edge=bentLine(base,.0136,across,9)
 const eyes=[],lang=[]
 for(let side of [-1,1]){
    bit(base,cube,dark,side*.918,.057,-.397,.076,.108,.673)
    bit(base,cube,wood,side*.918,.121,-.597,.093,.067,.287)
    for(let v of [-.517,-.081])nail(base,side*.918,.121,v,.014)
    lang.push(bentLine(base,.012,along,8))
 }
 bit(base,cube,wood,0,.103,-.662,1.882,.195,.091)
 bit(base,cube,dark,0,.202,-.647,1.785,.037,.082)
 for(let n=-4;n<5;n++)nail(base,n*.213,.222,-.648,.011,0x47352a)
 softSpot(base,0,-.381,2.56,.994,.006,.702)
 for(let n=0;n<3;n++){
    const eye=groupAt(base)
    const pts=Array.from({length:32},(_,i)=>{
       let a=i*tau/32
       return [.036*sin(a),.002*sin(2*a),.043+.049*cos(a)]
    })
    woundLine(eye,pts,.0119,36,true)
    for(let j=0;j<6;j++){
       bit(eye,coinShape,j%3?0x886645:0xb68f61,0,.002,j*.0054,.024,.006,.016).rotation.x=HALF
    }
    const knot=groupAt(eye,-.003,0,.088)
    woundLine(knot,[[0,0,.049],[.008,.014,.013],[.006,.006,-.019],[-.008,-.016,-.007],[-.011,0,.016],[.022,.009,.031],[.026,-.003,.063]],.008,28)
    eyes.push(eye)
 }
 // Each short length of stitching catches the rope from the back
 // of the doubled cloth. The stitches move with their own sections.
 const stitches=[]
 for(let n=0;n<43;n++){
    const k=n*2
    const stitch=bit(base,pole,n%3?0xd8c095:0xe5d5b1,0,0,0,.0031,.039,.0029)
    stitches.push({k,stitch})
 }
 const positions=Array.from({length:3},()=>new V()),patch=new V()
 let now=0
 function shape(level,wake=0){
   let gust=.13*sin(now*1.965)+.14*sin(now*4.09)
   for(let n=0;n<=across;n++){
      const x=(n/across-.5)*span*2
      const u=clamp(x/.682,-1,1)
      const local=level[1]+(level[u<0?0:2]-level[1])*smooth(abs(u))
      const loose=clamp(.395-local*.119,.087,1.59)
      const scallop=sin(u*PI)**2
      const pull=clamp(local*.00845,-.075,.062)-.027*scallop
      const flap=gust+.19*sin(2.61*now+3.26*x)+wake*.86
      for(let k=0;k<=along;k++){
         const f=k/along,v=PI*f
         const broad=sin(v)*(.048-.044*loose+.088*flap)
         const rumple=sin(v)*(.029*sin(x*18.4+v*1.47)+.009*sin(x*36.1-v))
         const wave=sin((x+.03)*9.782-.77*f)*(.426*f+.574*sin(v))
         const y=.167-.026*f+broad+loose*(rumple+.023*wave)-loose*.022*scallop*f
         const z=-.647+f*(.414+pull)+sin(v)*loose*.011
         vs.setXYZ(n+k*(across+1),x+.009*sin(v+x*3.5)*loose*f,y,z)
      }
   }
   vs.needsUpdate=true;canvas.geometry.computeVertexNormals()
   const idx=along*(across+1)
   edge.through((p,u,k)=>p.fromBufferAttribute(vs,idx+k))
   for(const {k,stitch}of stitches){
      stitch.position.copy(edge.points[k]);stitch.position.y+=.0134;stitch.position.z-=.013
      stitch.rotation.set(-1.372,-.211,0,'YXZ')
   }
   lang[0].through((p,u,k)=>p.fromBufferAttribute(vs,k*(across+1)))
   lang[1].through((p,u,k)=>p.fromBufferAttribute(vs,k*(across+1)+across))
   for(let j=0;j<3;j++){
      let c=eyes[j]
      c.position.copy(edge.points[8+34*j])
      c.rotation.x=.074*(.35+sin(now*1.37+j))
      positions[j].set(0,0,.098).applyQuaternion(c.quaternion).add(c.position)
   }
   patch.fromBufferAttribute(vs,12*(across+1)+63)
 }
 return {positions,canvas,patch,update(dt,tension,gust){now+=dt;shape(tension,gust)}}
}

// The handle turns through one tooth and springs back on a pawl. The
// spindle stays where the player left it. A finger can turn it directly.
function sampleWheel(base,u,wood,dark,brass,drumWood,scaleFace){
 const plate=groupAt(base,u,.011,.421)
 const axle=groupAt(plate,0,.028,0)
 const lever=groupAt(plate,0,.153,0)
 const stop=groupAt(plate,0,.042,0)
 const pegs=[]
 const amber=()=>new T.MeshStandardMaterial({color:0xb57427,roughness:.37,metalness:.29})
 const iron=workMetal(0x675746,.617)
 const root=0
 bit(plate,new RoundedBoxGeometry(.526,.073,.378,1,.023),wood,0,root,0,1,1,1)
 softSpot(plate,0,0,.738,.577,-.008,.83)
 for(let x of [-.216,.216])for(let v of [-.117,.117]){
    nail(plate,x,.039,v,.012)
    bit(plate,cube,iron,x,.045,v,.017,.003,.003).rotation.y=v
 }
 bit(plate,coinShape,iron,0,.051,0,.141,.033,.141)
 bit(axle,coinShape,drumWood,0,.101,0,.119,.131,.119)
 const coil=[]
 for(let i=0;i<=137;i++){
    const f=i/137,a=7*tau*(f-1)
    coil.push([.118*cos(a),.052+.083*f,.118*sin(a)])
 }
 woundLine(axle,coil,.00745,182)
 bit(axle,coinShape,dark,0,.124,0,.148,.026,.148)
 bit(axle,coinShape,brass,0,.156,0,.146,.027,.146)
 bit(axle,coinShape,wood,0,.174,0,.112,.016,.112)
 const teeth=[]
 for(let i=0;i<18;i++){
    let a=i*tau/18
    teeth.push(bunch(cube,i%2?0xa6773e:0x865328,.144*sin(a),.156,.144*cos(a),.023,.023,.025,0,a+.296))
 }
 mesh(joinGeometry(teeth),new T.MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.383}),axle)
 for(let i=0;i<6;i++){
    let a=i*PI/3
    bit(axle,cube,brass,.068*sin(a),.182,.068*cos(a),.019,.006,.096).rotation.y=a
    nail(axle,.094*sin(a),.185,.094*cos(a),.007,0x37281b)
 }
 bit(axle,coinShape,brass,0,.189,0,.049,.042,.049)
 bit(axle,coinShape,iron,0,.213,0,.029,.016,.029)
 bit(axle,cube,0x1b1713,0,.222,0,.038,.001,.004).rotation.y=.73
 bit(stop,cube,iron,.151,.135,-.079,.024,.025,.085).rotation.y=-.714
 bit(stop,coinShape,brass,.183,.076,-.105,.014,.169,.014)
 for(let s of [-1,1]){
    bit(lever,cube,iron,s*.161,-.018,0,.125,.029,.032)
    const color=s<0?0x9f311b:0xe1a343
    const stem=groupAt(lever,s*.214,-.039,0)
    const head=groupAt(stem,0,.121,0)
    const val=s<0?new T.MeshStandardMaterial({color,roughness:.351}):amber()
    bit(stem,coinShape,iron,0,-.006,0,.019,.122,.019)
    bit(stem,vessel([[.02,0],[.031,.014],[.033,.022],[.026,.054],[.034,.088],
        [.044,.101],[.046,.116],[.041,.133],[.028,.148],[.004,.152]],26),val,0,0,0,1,1,1)
    bit(stem,coinShape,brass,0,.023,0,.032,.009,.032)
    bit(stem,coinShape,iron,0,.084,0,.036,.008,.036)
    nail(stem,0,.153,0,.012,s>0?0x7e5b26:0x524236)
    pegs.push({s,head,val})
 }
 const strip=groupAt(base,u,.078,.089)
 bit(strip,cube,dark,0,-.035,0,.257,.081,.364)
 bit(strip,cube,wood,0,.012,0,.251,.014,.357)
 const face=bit(strip,handPlane,scaleFace,0,.021,0,.246,.355,1)
 face.rotation.x=-HALF
 for(let s of [-1,1]){
    for(let a of [-1,1])nail(strip,s*.101,.023,a*.153,.009)
    bit(strip,cube,0x8a2817,s*.079,.039,0,.083,.036,.012)
    bit(strip,cube,brass,s*.119,.041,0,.015,.04,.019)
 }
 const link=groupAt(base,u,.137,.089)
 const marker=amber()
 bit(link,vessel([[.012,-.031],[.026,-.026],[.034,-.016],[.035,.013],[.026,.026],[.009,.029]],29),marker,0,0,0,1,1,1).rotation.x=HALF
 bit(link,coinShape,0xe8cf94,0,0,0,.0357,.009,.0357).rotation.x=HALF
 for(let s of [-1,1]){
   bit(link,coinShape,0x5a3116,0,0,.014*s,.0347,.003,.0347).rotation.x=HALF
   bit(link,coinShape,brass,0,0,.031*s,.018,.011,.018).rotation.x=HALF
 }
 const line=bentLine(base,.0091,29,9)
 const hook=groupAt(base,u,.126,.269)
 bit(hook,coinShape,iron,0,-.024,0,.021,.099,.021)
 bit(hook,coinShape,brass,0,.024,0,.026,.01,.026)
 woundLine(hook,[[0,0,0],[.035,.009,.024],[.097,.007,.051],[.119,.005,.118],[.119,.001,.167]],.0091,36)
 const pivot=groupAt(plate,0,.219,0)
 let test=0,turn=0
 function wind(from,dt,val,target,tap,glow){
   lever.rotation.y=tap
   turn+=clamp((target*.883-turn)*(1-Math.exp(-dt*13)),-dt*8.46,dt*8.46)
   axle.rotation.y=turn
   const latch=.041*sin(turn*18)
   stop.rotation.y=latch
   for(let n of pegs)n.val.emissive.setRGB(1,.818,.426).multiplyScalar(
     n.s===glow?.53+.412*sin(time*6):0)
   const offset=clamp(val,-5.82,5.82)*.02689
   const end=.269-from.z
   const bow=.0026*clamp(-val*.33,-.12,1.761)
   const z=.089+offset
   const ht=t=>.139+(.126-.139)*t**9+(from.y-.139)*(1-t)**9-bow*sin(t*PI)
   const y=ht(clamp((z-from.z)/end))
   line.through((v,i)=>v.set(u,ht(i),from.z+end*i),-.118*turn)
   let was=test
   test=abs(val)<.142
   link.position.set(u,y,z)
   link.rotation.x=Math.atan2(from.y-.126+bow*PI*cos(PI*(z-from.z)/end),end)
   marker.color.setHex(test?0x3a6b55:0xb45421)
   return test&&!was
 }
 return {pegs,axle,pivot,wind,link,u}
}

function tensionRuler(){
 const map=painted((g,w,h)=>{
    g.fillStyle='#deb978';g.fillRect(0,0,w,h)
    for(let i=0;i<410;i++){
       g.fillStyle=i%3?'#6332090c':'#eff3ba17'
       g.fillRect(rand()*w,0,1,rand()*h)
    }
    g.fillStyle='#442509bb'
    g.fillRect(6,7,w-12,h-14)
    g.fillStyle='#d6b16e';g.fillRect(8,9,w-16,h-18)
    for(let i=-5;i<=5;i++){
       const y=h/2+h*i*.02689/.355
       g.fillStyle=i?'#432519':'#8a1d11'
       let trim=i%2?66:32
       g.fillRect(trim,y-3,w-2*trim,i?5:12)
       if(i)g.fillRect(w*.34,y-3+h*.013445/.355,w*.32,2)
    }
    fleck(g,w,h,4621)
 },322,460)
 map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:.453,metalness:.116})
}
