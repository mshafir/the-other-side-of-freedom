// Vegetation and the smaller marks of use. Keep wheel tracks, doorways & the foam line legible.
const windfall=new T.SphereGeometry(1,11,8)
const orchardTrees=[], redBeds=[], shoreCover=[]
// The foreground is a sliding nine by nine set of verges. Each tile owns a
// deterministic patch of soil. Keep the same blades on the way back home.
let castVerge=()=>{}
function meadow(){
 const fine=edgeGrass()
 const bladeMap=texture('grass_medium_01Diffuse')
 const alpha=texture('grass_medium_01Alpha')
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map:bladeMap,alphaMap:alpha,alphaTest:.291,alphaToCoverage:true})
 const patch=new T.BufferGeometry(),tuft=[],orientation=[],uv=[]
 for(let i=0;i<2;i++){
   const angle=PI*.5*i,r=.53,dx=cos(angle)*r,dz=sin(angle)*r
   for(let [sx,sy]of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
     tuft.push(sx*dx,sy?1:-.148,sx*dz)
     orientation.push(0,1,0)
     uv.push((sx+1)*.5,sy)
   }
 }
 patch.setAttribute('position',new T.Float32BufferAttribute(tuft,3))
 patch.setAttribute('normal',new T.Float32BufferAttribute(orientation,3))
 patch.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mat.onBeforeCompile=s=>{
   const header="varying vec4 plant;varying vec2 leafUv;\n"
   s.uniforms.walker={value:C.position}
   s.uniforms.bladeRange=fine.range
   s.uniforms.windClock=windClock
   s.uniforms.evening=dayWindow
   s.vertexShader=header+"uniform float windClock,bladeRange; uniform vec3 walker; attribute vec4 plot; attribute vec3 dye;\n"+s.vertexShader.replace("#include <begin_vertex>",`
    #include <begin_vertex>
    float dir=plot.x*9.31+plot.z*8.33;
    float stretch=fract(dir*3.719);
    float s=length(cameraPosition.xz-plot.xz);
    float height=plot.w;
    float width=min(.94,height*1.81+.066)*(.83+.39*stretch);
    float tip=smoothstep(-.13,.94,position.y);
    float flop=tip*height;
    float bend=.636*sin(plot.x*.92+plot.z*.87+windClock*1.94)+.413*sin(plot.x*.51+windClock*2.18);
    vec2 offset=mat2(cos(dir),-sin(dir),sin(dir),cos(dir))*position.xz*width;
    transformed.xz=offset+flop*(.169*vec2(cos(dir*.31),sin(dir*.31))+vec2(.15,.052)*bend);
    float bladeMix=bladeRange>.1?smoothstep(.381*bladeRange,.977*bladeRange,length(plot.xz-walker.xz)):1.;
    transformed.y=height*position.y*bladeMix-.015;
    transformed+=plot.xyz;
    // The player brushes the reeds aside in a narrow wake. Keep it local
    // to the actual body, even during a water reflection or a shadow pass.
    vec2 away=plot.xz-walker.xz;
    float contact=(1.-smoothstep(.138,.713,length(away)))*(1.-smoothstep(1.76,2.263,abs(walker.y-plot.y)));
    vec2 spread=away/max(length(away),.072);
    transformed.xz+=flop*.561*contact*spread;
    transformed.y-=flop*.646*contact;
    // Angle the top of each cross to avoid the shape of a flat X from above.
    transformed.xz+=offset*tip*.307;
    float bristle=sin(uv.x*17.+dir)*.097+cos(dir)*.44;
    vec2 wave=mat2(0.,-1.,1.,0.)*offset;
    // Let the blades lean out of the plane at differing angles.
    transformed.xz+=bristle*wave*tip+.26*vec2(wave.y+offset.x,wave.x+offset.y)*tip*tip;
    float style=fract(.783*dir);
    leafUv=style<.38?vec2(.219,.1228)+uv*vec2(.254,.125)
       :style<.78?vec2(.6,.143)+uv*vec2(.184,.092)
       :vec2(.588,.007)+uv*vec2(.197,.102);
    plant=vec4(dye*mix(.31,1.326,tip)*(.958+.067*bend),tip);
   `)
   s.fragmentShader=header+"uniform float evening;\n"+s.fragmentShader.replace('#include <map_fragment>',`
    vec4 blade=texture2D(map,leafUv);
    diffuseColor.rgb=mix(vec3(.74),blade.rgb*vec3(1.72,1.55,1.28),.49)*plant.rgb;
   `).replace('#include <alphamap_fragment>',`
    diffuseColor.a=texture2D(alphaMap,leafUv).g;
   `).replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    normal=normalize(viewMatrix[1].xyz+vec3(.157*sin(leafUv.x*726.),.035,.064));
   `).replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*(.123+.066*plant.a)*(1.-evening*.928);
    #include <opaque_fragment>
   `)
 }
 const glades=new Map(),span=16
 const warm=new T.Color(),cool=new T.Color()
 const brightness=new T.Color()
 const lightSeed=[0xb4ab55,0xbfb261,0x95a960,0xb29d4e,0xbdb05e]
 const greenSeed=[0x707e32,0x70863b,0x788c4c,0x69782d,0x8d9047,0x7f8a4d]
 function fill(cell,a,b,Q){
   let state=(Math.imul(a+531,7151323)^Math.imul(b+1877,49309))>>>0
   const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
   const px=a*span,pz=b*span
   let vegetation=[],pigment=[],weeds=[]
   const wet=pz<6&&pz>=-144&&px<670||px>670
   const roll=wet?13.5:[4.2,7.7,13.8,17.6][Q]
   const count=Math.round(span*span*roll)
   for(let i=0;i<count;i++){
     let u=px+rng()*span,v=pz+rng()*span
     if(v>136.49&&v<140.93&&u>-34&&u< -18)continue
     const y=height(u,v)
     if(v< -2.072&&u< -118&&u> -161||y<-.24||deck(u,v)||y<.35&&abs(u-ford(v))<5.2)continue
     let reed=y<.387||(u>704&&v<0&&y<.781)
     const edge=roadAt(u,v)[0]
     if(edge<-.55+rng()*.93||solid(u,v,.093))continue
     const growth=clamp(.55+.27*sin(u*.481+v*.297)+.28*cos(v*.75-u*.28)+.144*sin(v*1.71+u*1.046))
     const heath=v>131||u>704||v<0
     let tall=reed?.584+rng()*.741:heath?.217+.311*growth:.129+.223*growth
     const density=grassStrength(u,v)
     if(density<.131+rng()*.21)continue
     const high=(.47+rng()**1.33*.782)*tall*smooth(.736+.45*edge)*(.144+density*.856)
     const straw=clamp(.216+.401*cos(u*.186-v*.344)+rng()*.287)
     if(!reed&&growth<.36&&rng()<.35)continue
     warm.setHex(lightSeed[Math.floor(rng()*lightSeed.length)])
     cool.setHex(greenSeed[Math.floor(rng()*greenSeed.length)])
     brightness.copy(cool).lerp(warm,reed?.684:straw).multiplyScalar(.716+.431*rng())
     if(u>735&&u<1114&&v< -83&&v> -175&&density<.979){
       const cropped=1-smooth((density-.374)/.607)
       brightness.r*=1+.626*cropped
       brightness.g*=1+.231*cropped
       brightness.b*=1+.358*cropped
       vegetation.push(u,y+.009,v,high*(1-.826*cropped))
     }else vegetation.push(u,y+.009,v,high)
     pigment.push(brightness.r,brightness.g,brightness.b)
     if(!reed&&density>.46&&i%21===5&&growth>.387&&rng()>.364)weeds.push([u,y,v,tall,growth,rng()])
   }
   const geo=new T.InstancedBufferGeometry()
   for(let k in patch.attributes)geo.setAttribute(k,patch.attributes[k].clone())
   geo.setAttribute("plot",new T.InstancedBufferAttribute(new Float32Array(vegetation),4))
   geo.setAttribute("dye",new T.InstancedBufferAttribute(new Float32Array(pigment),3))
   geo.instanceCount=vegetation.length/4
   geo.boundingSphere=new T.Sphere(new V(px+8,height(px+8,pz+8),pz+8),14.68)
   cell.geo=geo
   cell.mesh=mesh(geo,mat)
   cell.mesh.receiveShadow=true
   cell.mesh.matrixAutoUpdate=false
   cell.detail=bankPlants(weeds)
 }
 let lastU=-1e5,lastV=-1e5,lastQ=-1
 castVerge=(u,v)=>{
   if(abs(u-lastU)+abs(v-lastV)<3.17&&quality===lastQ)return
   const switched=quality!==lastQ
   lastU=u;lastV=v;lastQ=quality
   const radius=[30,38,51,61][quality]
   for(let cell of glades.values())cell.current=false
   if(u> -560&&u<1461){
     for(let i=Math.floor((u-radius)/span);i<=(u+radius)/span;i++)for(let k=Math.floor((v-radius)/span);k<=(v+radius)/span;k++){
       const key=i*1000+k
       const d=hypot(i*span+8-u,k*span+8-v)
       if(d>radius)continue
       let cell=glades.get(key)
       if(switched&&cell){dispose(cell);glades.delete(key);cell=null}
       if(!cell){
         cell={};glades.set(key,cell)
         fill(cell,i,k,quality)
       }
       cell.current=true
       let ratio=clamp((d-14)/Math.max(1,radius-14))
       cell.geo.instanceCount=Math.floor(cell.geo.attributes.plot.count*(.079+.921*(1-ratio)**2))
       cell.mesh.visible=!!cell.geo.instanceCount
       if(cell.detail)cell.detail.visible=d<37&&quality!==0
     }
   }
   for(let [key,cell]of glades)if(!cell.current){dispose(cell);glades.delete(key)}
   fine.fill(glades,u,v)
 }
 function dispose(cell){
   S.remove(cell.mesh);cell.geo.dispose()
   if(cell.detail){S.remove(cell.detail);cell.detail.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
 }
}


function scatterBush(u,v,s=1){
 const y=height(u,v),foot=new V(u,y-.041,v)
 const side=new V(),node=new V(),twig=new V(),m=new T.Quaternion()
 // Keep the random sequence stable for subsequent trees and road furniture.
 for(let i=0;i<9;i++){
   const dx=j(s*1.74),dz=j(1.7*s),h=s*(.49+rand()*.59)
   const angle=2.4*i,initial=pick([0x737943,0x707836,0x5e7034,0x656932])
   const t=j(.91),spread=j(5)
   const wrap=sin(u*1.42-v*.8)
   const len=hypot(dx,dz)
   const a=len<.27?angle:Math.atan2(dz,dx)
   side.set(cos(a),0,sin(a))
   const end=new V(u+dx*.74,y+h*.68,v+dz*.74)
   node.lerpVectors(foot,end,.52).addScaledVector(side,-.078*s)
   node.y+=.061*s
   branchWood(...foot.toArray(),...node.toArray(),.018*s,0x847047,wand)
   branchWood(...node.toArray(),...end.toArray(),.013*s,0x736446,wand)
   const color=wrap<-.751?0xa6924b:wrap>.549?0x96b164:0xb9ad58
   for(let r=0;r<4;r++){
      const ang=a+(r===3?PI+.21:1.014*(r-1)+t)
      const rise=r===3?1.037:r===1?.776+.321*t:.188+spread*.183
      const start=r===3?.46:r===0?.29:r===1?.973:.691
      const k=s*(.639+.098*cos(ang*8.311+spread)+.206*start)
      node.lerpVectors(foot,end,start)
      twig.set(cos(ang),rise,sin(ang)).normalize()
      m.setFromUnitVectors(up,twig)
      m.multiply(new T.Quaternion().setFromAxisAngle(up,spread+r*3.705))
      node.addScaledVector(twig,.499*k)
      dummy.position.copy(node)
      dummy.quaternion.copy(m)
      dummy.scale.set(k*(.941+.271*t),k,k)
      dummy.updateMatrix()
      if(!groups.has(shoots))groups.set(shoots,[])
      const tint=new T.Color(color).lerp(new T.Color(initial),.204+.079*r)
      groups.get(shoots).push([dummy.matrix.clone(),tint])
   }
   put(crown,end.x,end.y+.037*s,end.z,.801*s,.887*s,.73*s,initial,t,spread)
 }
}
function garden(u,v,d,w,variety=0){
 if(u!==89)for(let s of [-1,1]){
   // Short boards set into the slope. Let the ends overlap by a hand.
   for(let across of [0,1]){
     const span=across?w:d,n=Math.ceil(span/1.81)
     const pos=i=>{
       let x=u+(across?w*(i/n-.5):s*w*.5),z=v+(across?s*d*.5:d*(i/n-.5))
       return new V(x,height(x,z)+.041,z)
     }
     for(let i=0;i<n;i++){
       const a=pos(i),b=pos(i+1),m=a.clone().lerp(b,.5)
       const dy=Math.atan2(b.y-a.y,span/n)
       put(cube,m.x,m.y,m.z,a.distanceTo(b)+.016,.283,.046,across?0x927961:0x85735f,0,across?0:-HALF,dy)
       if(i){
          const fu=a.x+s*(across?0:.072),fv=a.z+s*(across?.072:0)
          put(cedarStake,fu,a.y+.056,fv,.077,.329+.082*cos(i*2.32+s),.074,0x856344,.074*i/n,.146*s)
       }
     }
   }
 }
 let plants=[]
 for(let k=0;k<w-.4;k+=.63)for(let i=0;i<d-.4;i+=.59){
   const x=u-w*.5+.4+k,z=v-d*.5+.4+i,y=height(x,z)
   const k2=pick([0,1,2])
   if((u===116||u===135)&&abs(z-v)<.86&&abs(x-u)<2.52)continue
   if(u===89&&z-v>1.098&&abs(x-u)<2.73)continue
   plants.push({x,y,z,k:k2})
 }
 if(u===89)return // See nutGround. Preserve the layout sequence for the orchards.
 plotBed(u,v,w,d,plants,variety)
 redBeds.push([u,v,w,d])
}
function growVillage(){
 const original=seed;seed=342058
 for(let [u,v,w,d] of [[-56,144,6,9],[88,94,4,6],[116,96,4,9],[135,143,4,8],[190,67,3,9],[-277,141,5,6],[303,188,4,6],[333,188,4,6],[89,200,6,9],[-92,17,4,6],[-193,205,3,8],[285,103,3,5]])garden(u,v,w,d)
 for(let k=0;k<6;k++)for(let l=0;l<5;l++){
   let u=-236+k*9+j(.99),v=182+l*7+j(.36)
   tree(u,v,.696+rand()*.18)
   orchardTrees.push([u,v])
   for(let i=0;i<13;i++){
     let x=u+j(5.6),z=v+j(4.32)
     put(windfall,x,height(x,z)+.057,z,.071,.064,.073,rand()<.6?0xab361d:0x747c23,cos(i*23),sin(z*42))
   }
 }
 // Clumps in gardens, woodlots and the sheltered bank. Leave the built frontage relatively clear.
 for(let [l,r,p,q,n] of [
  [-411,461,250,337,320],[-415,-300,0,247,95],[374,480,0,274,106],
  [-308,378,110,249,164],[-304,369,10,114,104],[-340,573,-330,-116,720],
  [720,1340,-307,-181,285],[725,1392,159,261,202],
 ]){
   for(let i=0;i<n;i++){
    let u=l+rand()*(r-l),v=p+rand()*(q-p)
    if(v>0&&abs(u)<42&&v<106||u> -256&&u< -181&&v>173&&v<220||u> -11&&u<46&&v>164&&v<222)continue
    if(v<0&&(u>3&&u<32&&v> -149||u>135&&u<194&&(abs(v+207)<6||abs(v+178)<4)||u>453&&u<490&&abs(v+227)<11))continue
    if(shoreDistance(u,v)<3||roadAt(u,v)[0]<2.7||solid(u,v,3.8))continue
    const s=.74+rand()**2*1.54
    if(v<-121&&u>131&&u<190&&abs(u-creekU(v))<10)u=creekU(v)+(u<creekU(v)?-12:12)
    if(u>735&&v<-50&&height(u,v)<.015)v-=27
    tree(u,v,s)
    if(i%3===0)scatterBush(u+j(1.5),v+j(2),.79)
   }
 }
 for(let i=0;i<390;i++){
   let u=rand()*883-329,v=rand()<.42?rand()*3.6:-110-rand()*3.6
   if(abs(u)<55||roadAt(u,v)[0]<2||deck(u,v))continue
   scatterBush(flourApron(u,v)?u+12:u,v,.58+rand()*.84)
 }
 for(let i=0;i<264;i++){
   let a=755+rand()*560,b=marshShore(a)-rand()*104
   if(roadAt(a,b)[0]<1.8)continue
   // Hay was cut here. Keep the passage free and leave a view of the
   // carrying poles from shoulder height, including when crouched.
   if(a<1095){
      const d=b-cutSwath(a)
      if(abs(d)<3.48||d<0&&d>-17&&stakeBirds.some(q=>abs(q.u-a)<4.251))b=cutSwath(a)+5.75+abs(d)*.368
   }
   scatterBush(a,b,.66+rand()*.9)
 }
 for(let i=0;i<6300;i++){
   let a=j(850),b=rand()<.6?j(8):-110+j(9)
   if(deck(a,b)||abs(a)<46)continue
   const r=.048+rand()**3*.38
   put(rock,a,height(a,b),b,r,r*.68,r*.81,0x837664,j(1.43),j(5))
 }
 for(let b of buildings){
  if(!b.key&&rand()>.6||b.u> -35&&b.u<25&&b.v>0&&b.v<104)continue
  for(let s of [-1,1])for(let t=0;t<10;t++){
    const u=b.u+s*(b.w*.44+j(.87)),v=b.z+b.front*(.21+rand()*.71)
    put(rock,u,height(u,v)-.016,v,.08+rand()*.116,rand()*.12,.146,0x826f58,0,j(3.12))
  }
  if(rand()<.58)scatterBush(b.u+b.w*.5-.56,b.z+b.front*.591,.56+rand()*.37)
 }
 // Tubular garden hedges, rope clotheslines and drying linen.
 for(let [u,v]of [[318,93],[294,93],[289,93],[322,83],[81,28.53],[181,74],[-76,152],[-192,93],[310,157],[53,154]]){
   let y=height(u,v)+2.43
   for(let s of [-1,1]){ put(pole,u+s*4,y-1.45,v,.089,3.08,.09,wood);wall(u+s*4,v,.18,.18) }
   for(let k=0;k<8;k++){
    let x=u+k-3.5,h=y-.141*sin(k*.406)
    beam(x-.52,h,v,x+.52,h,v,.014,0xb29a67)
    if(k%3) {
      let dye=pick([0xc3b093,0xc8c9b6,0xebe5cf,0x9a9d93])
      for(let i=0;i<7;i++)put(lime,x+(i-3)*.119,h-.51,v+.046*sin(i*1.74),.135,1.054,.046,dye,.072,.35*cos(i*1.74))
      for(let d of [-.284,.277])put(cube,x+d,h,v,.043,.143,.052,0x896a42)
    }
   }
 }
 nutGround()
 meadow()
 seed=original
}


const kitchenMix=[]
function cabbage(kind){
 if(kitchenMix[kind])return kitchenMix[kind]
 const {tri,leaf,bud,line,end}=stillLife(new T.Group())
 const hues=[[0x385a29,0x5d7a39,0x849a58,0x8da253],[0x486037,0x6e8141,0x8c9168,0x8c9c50],[0x4a5928,0x63752b,0x8f8831,0xa59441]][kind]
 for(let i=0;i<17;i++){
    let a=i*2.3986, f=i/16, r=(1-f)*.197+.066, col=hues[3-Math.floor(i/5)]
    let wide=r*(.344+f*.266)
    function vertex(k,q){
      let l=r*(k+.045),w=wide*q*Math.pow(Math.max(.03,sin(PI*k*.97)),.615)
      let bend=.039+.179*f+.165*k-(.147-.16*f)*k*k+.063*sin(k*3)
      let y=bend+abs(q)*(.008+.014*k+.017*sin(a*18+q*2+k*8))+.018*cos(k*5)
      let o=.019*sin(PI*k)
      return [cos(a)*l+sin(a)*w+sin(a+.464)*o,y,sin(a)*l-cos(a)*w-cos(a+.464)*o]
    }
    for(let k=0;k<5;k++)for(let q=-2;q<2;q++){
       let m=vertex(k*.2,q/2),n=vertex((k+1)*.2,q/2)
       let l=vertex((k+1)*.2,(q+1)*.5),b=vertex(k*.2,(q+1)*.5)
       let s=(.404+k*.172)*(q<0?.866:1.07)
       tri(m,n,b,col,s);tri(b,n,l,col,s+.112)
    }
    for(let k=0;k<5;k++){
      let a=vertex(k*.17,0),b=vertex((k+1)*.17,0)
      tri([a[0]-.003,a[1]+.005,a[2]],b,[a[0]+.003,a[1]+.006,a[2]],0xa1ac64)
    }
 }
 const body=end()
 return kitchenMix[kind]=body
}
function plotBed(u,v,w,d,items,variety=0){
 const g=new T.Group()
 S.add(g);sceneryTiles.push({o:g,u,v,r:61})
 // Pitch the soil to the ground under every furrow.
 let base=new T.PlaneGeometry(w,d,Math.ceil(w*9),Math.ceil(d*9))
 base.rotateX(-HALF)
 let a=base.attributes.position,uv=base.attributes.uv
 for(let k=0;k<a.count;k++){
   let x=a.getX(k),z=a.getZ(k)
   let mound=soilLip(x,z,d)
   a.setXYZ(k,x+u,height(x+u,z+v)+mound,z+v)
   uv.setXY(k,x*.78,z*.81)
 }
 base.computeVertexNormals()
 const mud=mesh(base,turnedEarth(u,v),g)
 mud.receiveShadow=true
 const close=new T.Group()
 g.add(close)
 sceneryTiles.push({o:close,u,v,r:22})
 sowRow(g,close,u,v,w,d,items,variety,base)
 if(variety)return
 for(let t=0;t<3;t++){
    let list=items.filter(e=>e.k===t)
    if(!list.length)continue
    const master=cabbage(t),o=new T.InstancedMesh(master.geometry,master.material,list.length)
    for(let [i,{x,y,z}]of list.entries()){
       let q=sin(x*113+z*931)
       dummy.position.set(x+.056*cos(z*88),y+.097,z+.059*sin(x*147))
       dummy.rotation.set(.097*sin(q*3),x*239+z*16,.137*cos(z*182))
       dummy.scale.setScalar(.79+q*.241)
       dummy.updateMatrix()
       o.setMatrixAt(i,dummy.matrix)
       o.setColorAt(i,new T.Color(0xf8ffea).multiplyScalar(.818+.31*cos(x+z*3)))
    }
    o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();g.add(o)
 }
}

// A gap at the end of the orchard wall. The green husks lie below the
// trees, separate from the cultivated rows. Hold the center clear.
const nutRoot=[89.716,204.465]
let walnutBole
function nutGround(){
 let old=seed;seed=475864
 walnutBole=tree(...nutRoot,1.891,false,2)
 tree(84.16,201.36,1.65,false,0)
 tree(93.966,201.63,1.423,false,0)
 const a=91.45,b=193.14,len=6.81
 wall(a,b+len*.5,.606,len,.737)
 for(let row=0;row<6;row++){
    for(let s of [-1,1]){
       let at=.066*row+j(.134)
       while(at<len-row*.11){
          const size=.245+rand()*.443,x=a+j(.069)+s*(.171-.014*row),z=b+at+size*.5
          const base=height(x,z)
          const y=base-.024+row*.139+.026*sin(z*4.14)
          put(rock,x,y,z,.216-.016*row,.119+j(.031),size*.751,
            pick([0x676358,0x877966,0x75675b,0x5c554b,0x967158,0x766c5f]),j(.357),j(.387),j(.286))
          at+=size*.998
       }
    }
 }
 for(let i=0;i<152;i++){
   const u=a+j(1.293),v=b+rand()*len
   put(rock,u,height(u,v)+.042,v,.106,.082,.125,pick([0x79725f,0x584c43,0x887c6c]),j(.64),j(3))
 }
 for(let i=0;i<5;i++)scatterBush(a+.396,b+rand()*len,.42)
 scatterBush(84.31,200.14,.63)
 scatterBush(92.71,203.56,.834)
 // Thin fallen leaves collect in the lee of the wall and between roots.
 for(let i=0;i<476;i++){
    const u=i<300?89+j(7.692):91.392+j(1.657)
    const v=i<300?202+j(4.82):193.43+rand()*len
    const r=.882+j(.572)
    put(rock,u,height(u,v)+.013,v,.035*r,.007*r,.096*r,pick([0x927642,0xa67b40,0x644429,0x918034,0x59412b,0x835524]),j(.212),j(tau),j(.236))
 }
 seed=old
}
