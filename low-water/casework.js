
// The house is bigger than a shop and has three levels. Keep the timbers,
// reveals and brickwork in metres. Each opaque face gets its own patch of
// the daylight atlas. The offline solve uses the very same surfaces.
const caseExtent={east:6.7056,bank:3.6576,right:6.301,back:3.253,up:2.94,down:-2.383,
 stairA:-1.886,stairB:1.904,landing:.033,stepWidth:1.105,steps:16,
 clear:1.194,door:2.481,opening:1.026,partition:-.191,closet:2.718,through:1.139}
const caseTints={
 plaster:['worn_plaster_wall',.259,.371,.891],
 stone:['rustic_stone_wall',.384,.81,.889],
 clay:['brick_wall_04',.637,.576,.915],
 timber:['weathered_brown_planks',.414,.461,.676],
 oak:['old_planks_02',.421,.55,.708],
 birch:['raw_plank_wall',.359,.524,.721],
 enamel:['distressed_painted_planks',.559,.385,.658],
 fir:['weathered_planks',.531,.445,.683],
 paper:['rough_linen',.485,.42,.861],
 iron:['rock_face_03',.648,.34,.471],
 sand:['dirt_floor',.623,.79,.948]
}
function casing(scene){
 const charts=[]
 const basis=new T.Matrix4(),rotation=new T.Quaternion(),on=new V(1,1,1)
 const X=new V(),Y=new V(),Z=new V(),origin=new V()
 const stock=new Map()
 let number=0
 const size=2048,gutter=2
 // Corners come in counterclockwise order as seen from the room.
 function face(type,color,n,seed,o,U,B,l,r){
   if(!stock.has(type))stock.set(type,{points:[],normals:[],uv:[],tint:[],atlas:[],faces:[]})
   const {points,normals,uv,tint,atlas,faces}=stock.get(type)
   const [name,tile]=caseTints[type]
   const x=seed*.713%1,y=(seed*1.337)%1
   const flip=l<r&&['timber','oak','birch','fir','enamel'].includes(type)
   const N=origin.crossVectors(U,B).normalize()
   const index=points.length/3
   const i=[index,index+1,index+2,index,index+2,index+3]
   faces.push(...i)
   for(let k=0;k<4;k++){
      const a=+(k===1||k===2),b=+(k>=2)
      points.push(o.x+a*U.x+b*B.x,o.y+a*U.y+b*B.y,o.z+a*U.z+b*B.z)
      normals.push(N.x,N.y,N.z)
      tint.push(n.r,n.g,n.b)
      const s=a*l,t=b*r
      if(flip)uv.push(x+t*tile,y-s*tile)
      else uv.push(x+s*tile,y+t*tile)
   }
   const pitch=Math.min(l,r)<.065?9:type==='enamel'?12:20
   charts.push({p:[o.x,o.y,o.z,U.x,U.y,U.z,B.x,B.y,B.z,n.r,n.g,n.b],
      w:Math.max(2,Math.ceil(l*pitch)),h:Math.max(2,Math.ceil(r*pitch)),atlas,index})
 }
 function board(x,y,z,w,h,d,color=0xad7e53,type='oak',ax=0,ay=0,az=0){
    if(!(w>0&&h>0&&d>0&&caseTints[type]))throw Error('Invalid stock '+[x,y,z,w,h,d,type])
    const s=new V(x,y,z)
    rotation.setFromEuler(new T.Euler(ax,ay,az,'YXZ'))
    basis.compose(s,rotation,on)
    X.setFromMatrixColumn(basis,0).multiplyScalar(w)
    Y.setFromMatrixColumn(basis,1).multiplyScalar(h)
    Z.setFromMatrixColumn(basis,2).multiplyScalar(d)
    const shade=color.isColor?color:new T.Color(color)
    const rnd=++number*8.851+Math.sin(x*8.494+z*4.81)*.34
    const c=new V()
    const half=s.clone().addScaledVector(X,-.5).addScaledVector(Y,-.5).addScaledVector(Z,-.5)
    const f=(a,b,L,R,n,u)=>face(type,color,shade,rnd+u,c.copy(half).add(n),a,b,L,R)
    const nothing=new V()
    f(X,Y,w,h,Z,1);f(Y,X,h,w,nothing,2)
    f(Z,X,d,w,Y,3);f(X,Z,w,d,nothing,4)
    f(Y,Z,h,d,X,5);f(Z,Y,d,h,nothing,6)
 }
 function finish(){
   // Longer strips first. Leave texels around each island for filtering.
   let ox=0,oy=0,next=0
   let stamp=0x2a395437
   const sorted=charts.slice().sort((a,b)=>b.h-a.h||b.w-a.w)
   for(const t of sorted){
     let {w,h,index,p,atlas}=t
     if(ox+w+gutter*2>size){ox=0;oy=next}
     let i=ox+gutter,j=oy+gutter
     next=Math.max(next,j+h+gutter)
     t.p.push(i,j,w,h)
     ox+=w+gutter*2
     let u=(i+.313)/size,v=1-(j+.313)/size,U=(i+w-.313)/size,V=1-(j+h-.313)/size
     let b=index*2
     atlas[b]=u;atlas[b+1]=v;atlas[b+2]=U;atlas[b+3]=v
     atlas[b+4]=U;atlas[b+5]=V;atlas[b+6]=u;atlas[b+7]=V
   }
   if(next>1846)throw Error('The house light map needs '+next+' rows')
   for(const {p}of charts)for(const a of p)stamp=Math.imul(stamp^Math.round(1e4*a),16777619)
   const id='stone-'+(stamp>>>0).toString(16)
   const map=TEXTURES[id]?texture(id):null
   if(map){
      map.channel=1
      map.generateMipmaps=false
      map.minFilter=T.LinearFilter;map.anisotropy=1
      map.wrapS=map.wrapT=T.ClampToEdgeWrapping
   }
   for(const [type,{points,normals,uv,tint,atlas,faces}]of stock){
      const g=new T.BufferGeometry()
      for(const [name,data,n] of [['position',points,3],['normal',normals,3],['uv',uv,2],['color',tint,3],['uv1',atlas,2]])
          g.setAttribute(name,new T.Float32BufferAttribute(data,n))
      g.setIndex(faces)
      const [name,,scale,roughness]=caseTints[type]
      const mat=new T.MeshStandardMaterial({vertexColors:true,map:texture(name+'Diffuse'),
         roughness,metalness:type==='iron'?.23:0,
         normalMap:TEXTURES[name+'nor_gl']?texture(name+'nor_gl'):null,normalScale:new T.Vector2(scale,scale)})
      if(map){
         mat.lightMap=map
         mat.lightMapIntensity=3.78
         // Transport stores square-root irradiance in ordinary RGB.
         mat.customProgramCacheKey=()=>'case-lit'
         mat.onBeforeCompile=g=>{
            g.fragmentShader=g.fragmentShader.replace('#include <lights_fragment_maps>',
              T.ShaderChunk.lights_fragment_maps.replace('lightMapTexel.rgb','(lightMapTexel.rgb*lightMapTexel.rgb)'))
         }
      }
      const o=mesh(g,mat,scene)
      o.receiveShadow=o.castShadow=true
   }
   const result={id,baked:!!map,used:next,count:charts.length}
   if(SIMULATION)result.patches=charts.map(c=>c.p)
   return result
 }
 return {board,finish}
}


// The bottom 180 rows of this texture hold a dense set of ambient cubes.
// Blend neighbours in the room and then evaluate with the actual bent
// normal. A page turns from the window to the wall and changes colour. The
// lit surface can be seen directly, or in the dressing glass.
function caseAir(scene,atlas){
 if(!atlas.baked)return
 const light=texture(atlas.id)
 const decl=`
    uniform sampler2D householdAir;
    vec3 airSlice(vec3 q,float dir) {
      vec2 uv=vec2(.5+q.x+48.*floor(q.y),2048.-1848.5-q.z-30.*dir)/2048.;
      vec3 a=texture2D(householdAir,uv).rgb;
      vec3 b=texture2D(householdAir,uv+vec2(48./2048.,0.)).rgb;
      return mix(a*a,b*b,fract(q.y));
    }
    vec3 fromWindows(vec3 p,vec3 n) {
       float y=clamp((p.y-.106)/.357,0.,7.)+8.;
       if(p.y<0.)y=clamp((p.y+2.272)/.293,0.,7.);
       if(p.y>2.94)y=clamp((p.y-3.046)/.357,0.,7.)+16.;
       vec3 q=vec3(clamp((p.x+6.183)/.263,0.,47.),y,clamp((p.z+3.089)/.213,0.,29.));
       vec3 w=n*n;
       vec3 e=w.x*airSlice(q,n.x<0.?1.:0.);
       e+=w.y*airSlice(q,n.y<0.?3.:2.);
       e+=w.z*airSlice(q,n.z<0.?5.:4.);
       return e;
    }`
 const entry='#include <lights_fragment_maps>'
 const known=new Map()
 function addProbe(src){
    if(!src||src.lightMap||!(src.isMeshStandardMaterial||src.isMeshPhongMaterial||src.isMeshLambertMaterial))return src
    if(known.has(src))return known.get(src)
    // Cached bedclothes and figure textures are used in other houses too.
    // Leave those materials alone, including custom arm and skin shaders.
    const mat=src.clone(),key=src.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-stone-house-probes'
    mat.onBeforeCompile=(shader,renderer)=>{
       src.onBeforeCompile(shader,renderer)
       shader.uniforms.householdAir={value:light}
       shader.fragmentShader=decl+'\n'+shader.fragmentShader.replace(entry,`
          ${entry}
          #if defined( RE_IndirectDiffuse )
             vec3 houseNormal = geometryNormal * mat3(viewMatrix);
             vec3 houseAt = cameraPosition - vViewPosition*mat3(viewMatrix);
             irradiance += fromWindows(houseAt,houseNormal) * 4.19;
          #endif
       `)
    }
    known.set(src,mat)
    return mat
 }
 scene.traverse(o=>{
    if(!o.isMesh)return
    let m=o.material
    o.material=Array.isArray(m)?m.map(addProbe):addProbe(m)
 })
}

