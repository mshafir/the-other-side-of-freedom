// The warehouse foundations excavated across the river preserve several
// different answers to the same problem. Short boards over the worst mud,
// a later stone yard and narrow drains with cobble sides. This is a small
// sample of such repairs, not a pavement down the length of Water Street.
const beddedYards=[
 {x:-157.15,z:16.594,w:3.542,d:5.611,exit:-1,through:true,side:1},
 {x:6.08,z:61.492,w:3.467,d:3.443,exit:1,through:false,side:-1},
 {x:151.12,z:7.492,w:3.186,d:2.267,exit:1,through:true,side:1}
]
const slabShapes=[]
function buildSlab(i){
 // Fracture lines in the upper course follow the faces of thin shale.
 const x=.484,z=.473
 const k=n=>.022+.168*grainAt(i,45,n)
 const pts=[[-x+k(1),z],[-x,z-k(2)],[-x,-z+k(3)],[-x+k(4),-z],[x-k(5),-z],[x,-z+k(6)],[x,z-k(7)],[x-k(8),z]]
 const pos=[],uv=[],index=[],tones=[]
 function vertex(a,h,b,amount){
    pos.push(a,h,b)
    uv.push(a,h===-.5?b-.4:b)
    tones.push(amount,amount,amount)
 }
 vertex(0,.494,0,1)
 for(let r=0;r<4;r++)for(let n=0;n<8;n++){
    const [a,b]=pts[n]
    const rim=.96-.107*grainAt(i,n,7),h=.342-.168*grainAt(i,n,1)
    const all=[rim,1,1,.94][r]
    vertex(a*all,[.496-.049*grainAt(n,i),h,h-.017,-.5][r],b*all,[1,.831,.64,.307][r])
 }
 for(let n=0;n<8;n++){
    const a=1+n,b=1+(n+1)%8
    index.push(0,b,a)
    for(let r of [0,16])index.push(r+a,r+b,r+b+8,r+a,r+b+8,r+a+8)
 }
 const item=new T.BufferGeometry()
 item.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 item.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 item.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 item.setIndex(index);item.computeVertexNormals()
 return item
}
function slateMaterial(){
 const m=new T.MeshStandardMaterial({map:texture('rock_face_03Diffuse'),normalMap:texture('rock_face_03nor_gl'),roughness:.869})
 m.normalScale.set(.563,.563);m.vertexColors=true
 m.customProgramCacheKey=()=>'split-apron'
 m.onBeforeCompile=s=>{
    s.uniforms.squall=squall
    s.uniforms.dusk=dayWindow
    s.vertexShader='varying vec2 flagEdge;\n'+s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       flagEdge=(instanceMatrix*vec4(position,1.)).xz;
       vMapUv=uv*vec2(.35,.295)+instanceMatrix[3].xz*vec2(.563,.412);
       vNormalMapUv=vMapUv;
    `)
    s.fragmentShader='varying vec2 flagEdge;uniform vec4 squall; uniform float dusk;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       float mottled=clamp(.17+.6*sin(flagEdge.x*1.783)+.531*sin(flagEdge.y*3.59+sin(flagEdge.x*.916)),.16,1.);
       float oil=.171+.819*squall.z;
       diffuseColor.rgb*=1.-(.137+.294*mottled)*oil;
    `).replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(roughnessFactor-oil*(.28+.375*mottled),.186,.9);
    `).replace('#include <opaque_fragment>',`
       float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
       float reflection=oil*.648*pow(edge,3.)*mottled;
       outgoingLight=mix(outgoingLight,vec3(.446,.551,.68)*(1.-.873*dusk),reflection);
       #include <opaque_fragment>
    `)
 }
 return m
}
function padBed(line){
 for(const {x,z,w,d,exit,through,side} of beddedYards){
    const far=z+d*.5*exit
    const lane=x+side*(w*.5+.217)
    for(const s of [1.21,1.416,1.59,1.93]){
       line([[x,z-d*.31],[x,z+d*.31]],w*s,'#730018')
       line([[lane,z-d*.52],[lane,z+d*.49]],.56*s,'#360047')
    }
    if(through)for(let k of [-1,1]){
       const u=x+k*.719
       line([[u,far],[u,far+exit*1.381],[u+exit*.721,far+exit*3.27]],.314,'#4ab300')
    }
 }
}
function onSlabs(x,z){
 if(x< -161||x>156||z<3||z>66)return
 for(let b of beddedYards){
    if(abs(x-b.x)<.5*b.w+.131){
       const q=b.exit*(z-b.z)-.5*b.d
       if(q<0&&q> -b.d)return 'brick'
       if(b.through&&q>=0&&q<1.214&&abs(x-b.x)<1.216)return 'floor'
    }
 }
}
function freightDoors(){
 const old=seed;seed=77392
 for(let i=0;i<4;i++)slabShapes.push(buildSlab(i))
 const slab=()=>slabShapes[Math.floor(4*rand())]
 const tone=()=>pick([0xae9a89,0x988f81,0xb5a68c,0x9d9389,0xa6a398,0x817565,0xa99786,0x93897d])
 const low=streetHeight
 function seat(g,u,v,w,h,d,col,yLift,yaw){
    const fall=Math.atan2(low(u,v-d*.472)-low(u,v+d*.472),d)
    const cant=Math.atan2(low(u+w*.47,v)-low(u-w*.47,v),w)
    put(g,u,low(u,v)-h*.5+yLift,v,w,h,d,col,fall,yaw,cant)
 }
 for(const {x,z,w,d,through,exit,side} of beddedYards){
    const rows=Math.max(6,Math.round(d/.349))
    const extra=Array.from({length:rows+1},()=>j(.176));extra[0]=extra[rows]=0
    for(let k=0;k<rows;k++){
       const size=d/rows+extra[k+1]-extra[k]
       const v=z-d*.5+(k+.5)*d/rows+.5*(extra[k]+extra[k+1])
       const margin=.348*rand()**2
       let left=x-w*.5+margin
       const limit=x+w*.5-.223*rand()
       while(left<limit-.046){
          let span=.298+rand()*.436
          if(left+span>limit-.233)span=limit-left
          const u=left+span*.5
          const sink=(abs(u-x)>.446&&abs(u-x)<.943)?.011:0
          const border=smooth((abs(u-x)+span*.5-w*.5+.387)/.32)
          const end=smooth((abs(v-z)+size*.5-d*.5+.225)/.226)
          const dip=.019*end+(.024+.033*rand())*border+.011*(1+sin(14.321*u-6.288*v))
          seat(slab(),u,v,span+.007,.115,size+.002,tone(),.057+rand()*.021-sink-dip,j(.107))
          left+=span
       }
    }
    const edge=z+exit*d*.5
    if(through){
       for(let n=0;n<5;n++){
          const b=edge+exit*(.134+n*.244),u=x+j(.294)
          const w=2.815-j(.357)
          const yLift=.057-n*.007+j(.013)
          seat(quayPlank,u,b,w,.137,.21+j(.031),n%2?0x835b51:0x957358,yLift,j(.063))
          for(let s of [-1,1]){
             const a=u+s*1.073
             put(ferryBolt,a,low(a,b)+yLift+.003,b,.014,.014,.014,0x57514b)
          }
       }
    }
    // Fragments and hoggin at the unbound edges.
    for(let j1=0;j1<189;j1++){
       const s=rand()<.5?-1:1
       const u=x+(w*.5+(s===side?.543:.054)+rand()**2*.424+j(.394))*s,v=z+j(d*1.018)
       if(v<6.41&&deck(u,v))continue
       const k=.019+rand()**3*.107
       seat(slab(),u,v,k,.073,.89*k+rand()*.067,tone(),.011+j(.024),j(2.951))
    }
    // A slight swale along the lower side. A short pair of planks lets a
    // loaded handbarrow get across it without dropping the front wheel.
    const lane=x+side*(w*.5+.217)
    const length=d+(through?.954:.289),n=Math.ceil(length/.194),range=length/n
    for(let k=0;k<n;k++){
       const v=z+exit*((k+.5)*range-d*.5)
       const u=lane+.043*sin(v*1.774)+.087*cos(v*2.11)
       for(let s of [-1,1]){
          const a=u+s*(.193+j(.027)),b=v+j(.049)
          seat(slab(),a,b,.223+j(.071),.158,range+j(.049),tone(),.044+(side!==s?.009:0)+j(.044),j(.39))
       }
       seat(slab(),u,v,.238,.093,range+.013,0x4f463c,.009,j(.147))
    }
    if(through)for(let n=0;n<3;n++){
       const b=z-exit*(d*.273-.201*n)
       seat(quayPlank,lane,b,1.082,.074,.175,0x855f42,.094+j(.011),j(.047))
    }
 }
 seed=old
}
