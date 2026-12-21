// A rounded, bedded stone for the banks, the rubble walls and the
// country road. Weld the normals at the seams, keep the facets from
// the chips in the stone, vary scale and wetness at each instance.
function cobbleForm(steps){
 const g=new T.BoxGeometry(2,2,2,steps,steps,steps)
 const p=g.attributes.position
 const normals=new Map()
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const key=[x,y,z].join(',')
   if(!normals.has(key))normals.set(key,[])
   normals.get(key).push(i)
   const n=2.952
   const shell=(abs(x)**n+abs(y)**n+abs(z)**n)**(1/n)
   const plane=Math.max(.419*x+.844*y+.552*z,-.568*x-.416*y+.828*z,.763*x+.217*y-.603*z,-.924*x+.382*y-.381*z)
   const chip=sin(6.713*x+3.42*y-2.098*z)+cos(5.14*z+5.66*y-2.325*x)
   const fold=cos(16.87*(.128*x-.432*z+y)+1.06*chip)
   const r=(.907+.039*chip+.034*fold+.04*sin(4.71*y+.652*x+z))/Math.max(shell,plane)
   p.setXYZ(i,r*(x+.093*z+.057*y),r*(y+.129*x+.072*z),r*(z-.06*y))
 }
 g.computeVertexNormals()
 const normal=g.attributes.normal
 const dir=new V(),v=new V()
 for(let group of normals.values()){
    if(group.length===1)continue
    dir.set(0,0,0)
    for(let n of group)dir.add(v.fromBufferAttribute(normal,n))
    dir.normalize()
    for(let n of group){
       v.fromBufferAttribute(normal,n).lerp(dir,.893).normalize()
       normal.setXYZ(n,v.x,v.y,v.z)
    }
 }
 g.computeBoundingSphere()
 return g
}
const cobbleGrades={}
function sizeCobble(reach){
 const key=reach>58?7:reach>26?4:3
 if(!cobbleGrades[key])cobbleGrades[key]=[key,Math.max(2,Math.floor(key*.67)),2].map(cobbleForm)
 return cobbleGrades[key]
}
function stoneMortar(m){
 m.normalScale.set(.554,.554)
 m.customProgramCacheKey=()=>'weathered-rubble'
 m.onBeforeCompile=s=>{
   s.uniforms.level=fordSurface
   const vars='varying vec3 scaleAt; varying vec4 cobble;\n'
   s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 base=instanceMatrix[3].xyz;
     vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     float chips=sin(base.z*21.914+base.x*13.573+base.y*18.71);
     float shave=.937+.094*sin(dot(position,vec3(.79,2.70,3.472))+chips*7.11);
     transformed*=shave;
     transformed.z+=.11*chips*position.x*position.x;
     vec3 spot=(instanceMatrix*vec4(transformed,1.)).xyz;
     float size=max(dims.x,max(dims.z,dims.y));
     float mortar=1.-smoothstep(.68,1.721,size);
     float sunlight=smoothstep(-.57,.72,position.y);
     vMapUv=uv*clamp(.661*size,.19,2.812)+base.xz*.787;
     vNormalMapUv=vMapUv;
     scaleAt=transformed*dims;
     cobble=vec4(spot.y,.91+.158*chips+.228*sunlight,mortar,spot.x-.46*spot.z);
   `)
   s.fragmentShader=vars+'uniform float level;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float slice=scaleAt.y+scaleAt.x*.173+scaleAt.z*.24;
     float plate=sin(52.*slice+.32*cobble.w+cos(16.83*slice));
     float toast=smoothstep(.817,1.,plate+.43*diffuseColor.g);
     float sand=smoothstep(.859,.978,sin(3.13*cobble.w+.692*scaleAt.y));
     float dry=smoothstep(level-.057,level+.316,cobble.x+.461*diffuseColor.g);
     diffuseColor.rgb*=(2.117+.419*toast)*cobble.y;
     diffuseColor.rgb*=mix(vec3(.579,.712,.701),vec3(1.),dry);
     diffuseColor.rgb+=.012*sand*dry*vec3(.949,.882,.673);
   `)
 }
 return m
}

