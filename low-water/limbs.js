// The main limbs carry a continuous bark surface over two bends. A collar
// flares into the trunk, then the grain splits into smaller branchlets.
// Build the near, middle and distant versions together, on the same axis.
const limbCells=new Map(),limbOcclusion=[]
const limbSpacing=38
function growLimb(knots,r,tint){
 const [base,elbow,knee,tip]=knots
 const i=Math.floor(knee.x/limbSpacing),j=Math.floor(knee.z/limbSpacing)
 const slot=i+10000*j
 if(!limbCells.has(slot))limbCells.set(slot,{i,j,rows:[]})
 limbCells.get(slot).rows.push({knots,r,tint})
 const mat=new T.Matrix4(),s=new V(),c=new T.Color(tint).multiplyScalar(1.92)
 for(let k=0;k<3;k++){
    const a=knots[k],b=knots[k+1],slope=s.subVectors(b,a)
    const t=r*(1-.259*k)
    const h=slope.length()
    if(t*t*h<.116)continue
    mat.compose(new V().addVectors(a,b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,slope.normalize()),new V(t,h,t))
    limbOcclusion.push([9,c.r,c.g,c.b,...mat.elements.filter((v,i)=>i%4!==3)])
 }
 // A short lateral fork beneath the leaves, sometimes with a dead tip.
 // Its shape is fixed by the tree's own coordinates.
 const f=sin(4.24*base.x+.714*base.y+3.21*base.z),side=f>0?1:-1
 const p=knee.clone().sub(elbow)
 const shift=p.clone().cross(up).normalize()
 const t=elbow.clone().addScaledVector(p,.306).addScaledVector(shift,side*(.374+.379*abs(f)))
 t.y+=.216+.33*f
 const a=t.clone().lerp(tip,.231).addScaledVector(shift,.525*side)
 a.y+=.251+.18*f
 const rod=(a,b,t)=>branchWood(a.x,a.y,a.z,b.x,b.y,b.z,t,tint,wand)
 rod(elbow,t,r*.316);rod(t,a,r*.141)
 if(f>.252||f<-.491){
    const b=a.clone().addScaledVector(shift,-.413*side)
    b.y+=.352
    rod(t,b,r*.133)
    if(f>.611){
       const end=tip.clone().lerp(b,.432)
       rod(b,end,r*.09)
    }
 }
}

function forkSurface(rows,sides,count){
 const rings=count*3
 const xyz=[],uv=[],color=[],normals=[],ix=[]
 const dir=new V(),S0=new V(),R0=new V(),centre=new V(),point=new V(),across=new V(),wall=new V(),before=new V()
 for(const {knots,r,tint}of rows){
    const [a,b,c,d]=knots
    const grain=a.x*.24+a.y+d.z*.171
    const path=new T.CatmullRomCurve3(knots,false,'catmullrom',.381)
    const span=r*4.172
    const shade=new T.Color(tint).multiplyScalar(2.06)
    let trunk=(xyz.length/3),len=.295*(1.+sin(14.9*d.y))
    for(let i=0;i<=rings;i++){
       const v=i/rings
       path.getPoint(v,centre)
       path.getTangent(v,dir)
       if(!i){
          S0.crossVectors(dir,abs(dir.y)>.967?new V(0,0,1):up).normalize()
          R0.crossVectors(dir,S0)
       }else{
          S0.addScaledVector(dir,-dir.dot(S0)).normalize()
          R0.crossVectors(dir,S0)
       }
       // Displace only between forks. A twig always starts in solid wood.
       const between=sin(3*PI*v)
       centre.addScaledVector(S0,r*.216*between*cos(12.4*v+grain))
       centre.addScaledVector(R0,r*.161*between*sin(17*v+2.17*grain))
       if(i===0)centre.addScaledVector(dir,-.586*r)
       else len+=centre.distanceTo(before)
       before.copy(centre)
       const collar=.444*Math.exp(-15*v)+.177*Math.exp(-425*(v-.317)**2)+.102*Math.exp(-215*(v-.68)**2)
       const line=r*(1.016-.698*v+collar)
       for(let k=0;k<=sides;k++){
          let theta=k*tau/sides+.202*sin(3.43*v+grain)
          const lobe=.093*sin(3*theta+grain+5.23*v)+.057*cos(6*theta+sin(11*v)+grain)+.038*sin(9*theta+17.72*v)
          across.copy(S0).multiplyScalar(cos(theta)).addScaledVector(R0,sin(theta))
          point.copy(centre).addScaledVector(across,line*(1+lobe))
          wall.copy(across).addScaledVector(dir,.061+.114*sin(17*v+3*theta+grain)).normalize()
          xyz.push(point.x,point.y,point.z)
          normals.push(wall.x,wall.y,wall.z)
          const gain=(.893+.239*lobe+.147*wall.y)*(.871+.142*smooth(v*7))
          color.push(shade.r*gain,shade.g*gain,shade.b*gain)
          uv.push(k/sides*span+.066*grain,len*.688)
          if(i&&k){
             const e=trunk+(sides+1)*i+k
             ix.push(e-sides-2,e-sides-1,e-1,e-sides-1,e,e-1)
          }
       }
    }
    const t=trunk+rings*(sides+1)
    for(let j=1;j<sides-1;j++)ix.push(t,t+j,t+j+1)
 }
 const g=new T.BufferGeometry()
 g.setIndex(ix)
 for(let [name,array,stride]of [['position',xyz,3],['uv',uv,2],['normal',normals,3],['color',color,3]])
    g.setAttribute(name,new T.Float32BufferAttribute(array,stride))
 g.computeBoundingSphere()
 return g
}
function woodColour(instanced=true){
 const m=surface('bark_willow')
 if(m.normalScale)m.normalScale.set(.587,.606)
 m.vertexColors=!instanced
 m.customProgramCacheKey=()=>instanced?'timber-bark':'limb-bark'
 m.onBeforeCompile=s=>{
   const coord='varying vec3 barkCoord;varying float barkLift;\n'
   s.uniforms.barkDusk=dayWindow
   s.vertexShader=coord+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        vec3 anchor=instanceMatrix[3].xyz;
        float width=length(instanceMatrix[0].xyz);
        float h=length(instanceMatrix[1].xyz);
        vMapUv=uv*vec2(.116+4.78*width,h*.721)+anchor.xz*.314;
        barkCoord=(instanceMatrix*vec4(position,1.)).xyz;
        barkLift=(position.y+.5)*h*step(.154,width)+step(width,.154)*2.;
        #ifdef USE_NORMALMAP
          vNormalMapUv=vMapUv;
        #endif
      #else
        barkCoord=position;
        barkLift=1.94;
      #endif
   `)
   s.fragmentShader=coord+'uniform float barkDusk;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      // Fine fissures, a silver-grey scurf higher up, and dark damp bark at the foot.
      vec3 fold=texture2D(map,vMapUv*2.041+vec2(.71,.13)).rgb;
      float plates=smoothstep(.21,.409,fold.r);
      vec3 washed=texture2D(map,vMapUv.yx*.342+vec2(.23,.71)).rgb;
      float barkMark=sin(4.92*barkCoord.z-6.51*barkCoord.x+1.371*barkCoord.y);
      float grey=smoothstep(.279,.376,washed.r+barkMark*.028+.051*(plates-.5));
      float low=(1.-smoothstep(.078,1.354,barkLift+.171*barkMark+washed.g*1.09));
      diffuseColor.rgb*=vec3(1.093,1.214,1.33)*(.797+.506*plates);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.29,1.432,1.521)+vec3(.0064,.0123,.0083),grey);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.691,.879,.594),low);
   `).replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*vec3(.083,.091,.097)*(1.-.961*barkDusk);
      #include <opaque_fragment>
   `)
 }
 return m
}
function setLimbs(){
 const surface=woodColour(false)
 for(const {i,j,rows}of limbCells.values()){
    const shape=forkSurface(rows,9,4),wood=[forkSurface(rows,6,2),forkSurface(rows,4,1)]
    const o=mesh(shape,surface)
    o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false
    // Cull against the high resolution envelope, shared by all levels.
    for(let lower of wood)lower.boundingSphere=shape.boundingSphere
    sceneryTiles.push({o,shape,wood,span:limbSpacing*.5,u:(i+.5)*limbSpacing,v:(j+.5)*limbSpacing,r:173})
 }
 limbCells.clear()
}
