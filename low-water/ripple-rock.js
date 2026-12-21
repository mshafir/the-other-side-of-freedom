// The same low-water mark crosses all the faces, independent of the
// texture mapping. A stone partly washed by the tide catches the light of
// a boat much more sharply than the dry crust above.
const fordSurface={value:0},footing=[]
function tideStone(){
 const m=new T.MeshStandardMaterial({map:texture('rock_face_03Diffuse'),normalMap:texture('rock_face_03nor_gl'),
    normalScale:new T.Vector2(.542,.542),vertexColors:true,roughness:.89})
 m.customProgramCacheKey=()=>'alluvium'
 m.onBeforeCompile=q=>{
    q.uniforms.level=fordSurface
    q.vertexShader='varying vec3 inland;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ninland=position;')
    q.fragmentShader='varying vec3 inland;uniform float level;\n'+q.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec3 grain=texture2D(map,vMapUv*2.442+vec2(.379,.451)).rgb;
       float pore=grain.g-.36;
       vec3 q=inland;
       float vein=q.y+.177*q.x+.124*q.z+.016*cos(1.77*q.z-4.13*q.x)+.027*pore;
       float layer=sin(57.83*vein+1.1*sin(33.571*vein)+4.37*pore);
       float ledge=smoothstep(.175,.895,.67*layer+1.71*pore);
       float salt=smoothstep(.824,.999,cos(14.359*vein+1.875))*smoothstep(.511,.939,layer+4.6*pore);
       float stripe=1.-smoothstep(.011,.093,abs(q.y-.413+.136*pore));
       float fringe=smoothstep(.041,.069,q.y-level+.116*pore)*(1.-smoothstep(.029,.146,q.y-level+.116*pore));
       float wetness=1.-smoothstep(level+.059,level+.227,q.y+.319*pore);
       float tideLine=1.-smoothstep(.241,.421,q.y+.238*pore+.025*sin(13.*q.z));
       diffuseColor.rgb*=vec3(1.32,1.46,1.55)*(.74+.169*ledge+.339*grain.g);
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.733+vec3(.047,.037,.023),salt*.693+stripe*.118);
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.423,.651,.457),tideLine*.614);
       diffuseColor.rgb*=1.-.382*wetness;
       diffuseColor.rgb+=fringe*vec3(.062,.071,.047);
    `).replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=mix(roughnessFactor,.182+.254*grain.g,wetness);
    `)
 }
 return m
}
function cutShale(s,steps,number,base=.0,gem=0){
 const g=new T.BoxGeometry(2,2,2,steps,steps,steps)
 const p=g.attributes.position,uv=g.attributes.uv
 const rgb=new Float32Array(p.count*3)
 const k=number*23.025
 const tint=gem?new T.Color(gem):new T.Color([0xb6846b,0x958883,0x946d60,0xaf896a,0x83695e][(number+2*s.i)%5])
 const cap=s.h,depth=gem?cap-base:(cap+.739)*.612
 const tilt=.13*sin(k*2),slope=.096*cos(k*1.442)
 const round=2.55+1.478*(1+sin(k))+(gem?-1.091:.122)
 for(let j=0;j<p.count;j++){
    const a=p.getX(j),b=p.getY(j),c=p.getZ(j),e=abs
    let rho=1/Math.max((e(a)**round+e(b)**round+e(c)**round)**(1/round),
       .656*a+.55*b+.474*c,-.728*a+.432*b-.379*c,-.531*c+.772*b+.377*a,.712*c+.488*b-.444*a)
    const flaw=sin(b*13+a*4+k+1.28*c)
    const fold=cos(a*7.41-3.11*b+c*4.51+k)
    const chip=sin((b+a*.172+c*.156)*27.+k+fold)
    rho*=.921+.028*flaw+.021*chip+.038*fold+.041*sin(k+3.63*c+4.95*b+.727*a)
    const dx=(a+.081*sin(c*2.32+k))*rho*s.a,dz=(c+.083*cos(k+2.52*b))*rho*s.b
    const dy=(b+.024*fold+.044*sin(k+4.4*a)+tilt*a+slope*c)*rho*depth
    const x=s.x+dx*s.c+dz*s.s,z=s.z+dz*s.c-dx*s.s,y=cap-depth+dy
    const uvx=uv.getX(j),uvy=uv.getY(j)
    uv.setXY(j,.156*k+uvx*.684*(abs(g.attributes.normal.getX(j))>.6?s.b:s.a),k*.143+uvy*.72*(abs(g.attributes.normal.getY(j))>.6?s.b:depth))
    p.setXYZ(j,x,y,z)
    const value=clamp(1.121+.029*fold+.134*chip+.197*b+.277*sin(k),.379,1.551)
    rgb[j*3]=tint.r*value;rgb[j*3+1]=tint.g*value;rgb[j*3+2]=tint.b*value
 }
 g.setAttribute('color',new T.BufferAttribute(rgb,3))
 g.computeVertexNormals()
 return g
}
function riverMarkers(){
 const mat=tideStone()
 for(let [i,row] of ledgeStones.entries()){
    const [v,u]=route[i+1]
    const hi=[],low=[],far=[]
    for(let [k,s] of row.entries()){
       let index=i*9+k+14
       hi.push(cutShale(s,k<2?16:11,index))
       low.push(cutShale(s,6,index))
       far.push(cutShale(s,3,index))
    }
    // Little chips on the bed below the lee, visible under water.
    for(let j=0;j<188;j++){
       let spin=2.388*j,s=Math.sqrt((j+1)/188)
       let x=u+3.951+3.361*s*sin(spin)+grainAt(i,j)*.161,z=v+cos(spin)*s*2.113
       const y=height(x,z)
       const size=.014+.168*grainAt(i+21,j+4)**2
       if(y<-.951||x-u<1.137&&size>.096)continue
       const f=grainAt(i+53,j+71)
       const a=size,b=size*(.382+.584*f)
       const c=grainAt(i+21,j+9)*PI
       const g=cutShale({i,x,z,a,b,h:y+size*.639,c:cos(c),s:sin(c)},size<.086?1:2,j,y,[0xa7846d,0x715b4f,0x918375,0xb7ac97][j%4])
       hi.push(g)
       if(size>.133)low.push(g)
    }
    const shape=joinGeometry(hi),wood=[joinGeometry(low),joinGeometry(far)]
    shape.computeBoundingSphere()
    for(let g of wood)g.boundingSphere=shape.boundingSphere
    const o=mesh(shape,mat)
    footing.push(o)
    o.castShadow=o.receiveShadow=true
    sceneryTiles.push({o,shape,wood,span:2,u:u+3.93,v,r:146})
 }
}
riverMarkers()


// The traveller will appear to pass just to the left of the snag. Give
// this one a shape that still reads when its broad foot is under water.
function strandedBough(){
 const forks=[]
 const branch=(r,tint,...points)=>forks.push({r,tint,knots:points.map(([a,h,b])=>new V(a-8,h,b-69))})
 branch(.243,0x967357,[4.18,-.649,.711],[4.284,.451,-.024],[5.935,.334,.227],[7.315,.053,-.413])
 branch(.174,0xa78263,[4.225,.175,.197],[3.98,.828,.13],[4.136,1.246,.018],[3.887,1.533,.14])
 branch(.113,0xb29e83,[3.957,.823,.125],[3.641,1.089,.032],[3.318,1.576,-.041],[3.089,1.946,-.2])
 branch(.054,0x9a896f,[3.627,1.09,.046],[3.472,1.398,.295],[3.348,1.477,.427],[3.096,1.643,.563])
 branch(.044,0xc9ac82,[3.352,1.579,-.049],[3.352,1.786,-.183],[3.386,2.032,-.224],[3.331,2.12,-.278])
 branch(.057,0xcbb290,[4.118,1.234,.021],[4.436,1.39,.019],[4.55,1.391,.071],[4.771,1.545,-.043])
 branch(.069,0x836448,[5.955,.347,.228],[6.652,.561,.113],[7.311,.523,-.112],[7.734,.661,.063])
 branch(.027,0x897359,[6.652,.555,.114],[6.823,.677,.147],[6.876,.841,.122],[6.97,.887,.141])
 branch(.086,0x765537,[4.312,.377,-.039],[4.651,.181,-.782],[5.36,.158,-1.239],[6.677,-.155,-1.657])
 for(let i=0;i<23;i++){
    const h=grainAt(i,522),sign=i%2?1:-1
    const dx=h*1.517,dh=.042+grainAt(i,87)*.319
    branch(.012+.009*grainAt(2,i),[0x947151,0x988568,0x927a4f,0x674d39][i%4],
      [3.933+dx,.077,-1.081],[4.11+dx,.181+dh*.287,-.462],
      [4.65+dx,.086+dh,-.024],[4.94+dx,.058+dh*.36,sign*.726])
 }
 const shape=forkSurface(forks,17,6),wood=[forkSurface(forks,9,3),forkSurface(forks,6,2)]
 const o=mesh(shape,woodColour(false))
 o.castShadow=o.receiveShadow=true
 sceneryTiles.push({o,shape,wood,span:3,u:-3,v:-69,r:138})
}
strandedBough()


// The tide stake is conjectural. Rather than a modern striped gauge
// use cuts in an old length of oak. The wet edge follows the water.
const uprightAtBank=12.927
function stakeCarving(){
 const o=groupAt(S,uprightAtBank,0,-1)
 const rings=[[-.744,.079],[-.278,.071]]
 for(let i=0;i<6;i++){
   const y=.082+i*.1524
   rings.push([y-.043,.063],[y-.009,.059],[y-.003,.053],[y+.022,.062])
 }
 rings.push([.929,.056],[.975,.052],[1.03,.045])
 const g=new T.CylinderGeometry(1,1,1,28,rings.length-1,true)
 const p=g.attributes.position,t=g.attributes.uv,colors=[]
 for(let i=0;i<p.count;i++){
    let j=rings.length-1-Math.floor(i/29)
    const [h,r]=rings[j]
    const a=Math.atan2(p.getX(i),p.getZ(i))
    const angle=.02*sin(a*6.1)+.026*cos(3*a+1.86)
    const edge=j===rings.length-1
    const kerf=j>1&&j<26&&j%4===0
    const y=h+.0027*sin(a-j*.642)+.002*sin(a*4)+edge*(.015*cos(17*a)+.044*sin(a*3))
    const width=r*(1+angle+.019*sin(h*9+a*7))
    p.setXYZ(i,width*sin(a)+.046*h,y,width*cos(a)-.031*h)
    t.setXY(i,.316+t.getX(i)*.233,.089+y*.451)
    const c=new T.Color(kerf?0xe8c392:edge?0xd7ae84:0x78563a)
    c.multiplyScalar(.97+.103*sin(11*a)+.169*cos(3*a+.384)+.12*sin(24*h))
    colors.push(...c.toArray())
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 const mat=surface('old_planks_02',0xffffff)
 mat.vertexColors=true;mat.roughness=.877;mat.side=T.DoubleSide
 mat.onBeforeCompile=s=>{
   s.uniforms.level=fordSurface
   s.vertexShader='varying float postY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npostY=position.y;')
   s.fragmentShader='varying float postY;uniform float level;\n'+s.fragmentShader
     .replace('#include <map_fragment>',`#include <map_fragment>
       float dry=smoothstep(level+.033,level+.093,postY+.04*(diffuseColor.g-.29));
       diffuseColor.rgb*=mix(vec3(.326,.497,.368),vec3(1.491,1.532,1.346),dry);`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=.219+.776*dry;')
 }
 const stake=mesh(g,mat,o)
 stake.receiveShadow=stake.castShadow=true
 bit(o,coinShape,0xa18053,.045,.976,-.031,.046,.028,.046)
 const ties=[]
 for(let i=0;i<=124;i++){
   const h=.595+.000662*i+.005*cos(i*.327),a=i*.303
   ties.push([.069*sin(a)+.046*h,h,.069*cos(a)-.031*h])
 }
 spoolCable(o,ties,.007,0xb79c72,138)
 spoolCable(o,[[.032,.679,.054],[.06,.629,.068],[.044,.588,.069],[-.002,.61,.067],[.018,.637,.079],[.046,.589,.103],[.083,.528,.094],[.101,.486,.07]],.008,0x94714a,28)
 return o
}
const oldPeg=stakeCarving()

