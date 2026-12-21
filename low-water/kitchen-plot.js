// A different crop on either side of a trampled garden path. A few
// beds are half cut, others have already begun to run to seed.
function soilLip(x,z,d){
 const row=z+d*.5
 return .114+.033*sin(row*10.611)+.018*cos(x*6.3+z*2.17)+.011*cos(row*17.13+x*9.73)*sin(x*16.44)
}
let sharedTopsoil
function turnedEarth(){
 if(sharedTopsoil)return sharedTopsoil
 const m=surface('dirt_floor',0x855638)
 m.vertexColors=true
 m.normalScale.set(1.468,1.216)
 m.customProgramCacheKey=()=>'wet-turned-soil'
 m.onBeforeCompile=s=>{
    s.uniforms.chaff={value:texture('forest_ground_04Diffuse')}
    s.vertexShader='varying vec3 bed;\n'+s.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\nbed=position;')
    s.fragmentShader='uniform sampler2D chaff;varying vec3 bed;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 mm=bed.xz;
       vec3 turf=texture2D(chaff,mm*.319).rgb;
       float crease=texture2D(map,mm*2.193+turf.rg*.063).r;
       float warp=sin(mm.y*7.03+mm.x*1.19)*sin(mm.x*5.97+.47*mm.y);
       diffuseColor.rgb*= (.327+.371*turf.b+.57*crease+.183*warp)*vec3(.93,1.07,1.23);
       diffuseColor.rgb+=turf*vec3(.115,.096,.074);
    `)
 }
 return sharedTopsoil=m
}
function sowRow(g,near,u,v,w,d,items,family,base){
 const pos=base.attributes.position,colors=new Float32Array(pos.count*3)
 for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),z=pos.getZ(i)
   const lo=soilLip(x-u,z-v,d),edge=Math.min(w*.5-abs(x-u),d*.5-abs(z-v))
   const top=(.526+.57*smooth(edge*8))*(.681+.627*smooth((lo-.065)*11))
   colors.fill(top,i*3,i*3+3)
 }
 base.setAttribute('color',new T.BufferAttribute(colors,3))
 const cols=base.parameters.widthSegments+1,rows=base.parameters.heightSegments+1
 const occlude=(x,z,r=.342,amt=.651)=>{
    const a=(.5+(x-u)/w)*(cols-1),b=(.5+(z-v)/d)*(rows-1)
    const step=Math.ceil(r*10.341)
    for(let j=Math.max(0,Math.floor(b-step));j<Math.min(rows,b+step+1);j++)
    for(let k=Math.max(0,Math.floor(a-step));k<Math.min(cols,a+step+1);k++){
       let i=j*cols+k,dx=x-pos.getX(i),dz=z-pos.getZ(i)
       if(dx*dx+dz*dz>r*r)continue
       const grain=colors[i*3]*(1-amt*smooth(1-(dx*dx+dz*dz)/(r*r)))
       colors.fill(grain,i*3,i*3+3)
    }
 }
 for(const p of items)occlude(p.x,p.z,.283,.734)
 // Seeded in place without advancing a single step in the town layout.
 let colorSeed=(Math.round(u*571+v*131+79)|0)^0x371302
 const pick=()=>((colorSeed=Math.imul(1664525,colorSeed)+1013904223)>>>0)/4294967296
 const one=a=>a[Math.floor(pick()*a.length)]
 const soil=(x,z)=>height(x,z)+soilLip(x-u,z-v,d)
 const flecks=stillLife(near)
 const tones=[0x332319,0x7c593c,0xac8754,0x544332,0x5c341e,0x4f3722]
 for(let j=0;j<Math.min(w*d,18)*18;j++){
    const x=u+w*(pick()-.5),z=v+d*(pick()-.5),y=soil(x,z)
    const r=.005+.027*pick()
    occlude(x,z,r+.049,.464)
    flecks.bud(x,y-.005,z,r,r*.581,r*(.424+.437*pick()),one(tones),4,.526+.53*pick())
    if(j%4===0){
       const th=pick()*6.28,dx=.079*cos(th),dz=.079*sin(th)
       const dest=[x+dx,y+.006,z+dz]
       const a=[x,y+.012,z],b=[x-.084*dz,y+.007,z+.084*dx]
       flecks.tri(a,b,dest,one([0xaf8a57,0x937847,0x957149]))
    }
 }
 flecks.end()
 if(!family)return
 const crop=stillLife(g),fine=stillLife(near)
 // The dark heart of a leaf, the pale stem, then the lobes beyond the veins.
 function broad(a,head,r,w,yaw,c){
    const t=Math.cos(yaw),b=Math.sin(yaw)
    function pt(n,h,k){return [a[0]+t*k+b*n,a[1]+h,a[2]+b*k-t*n]}
    const p=pt(0,.05,r*.42)
    crop.line(a,p,.004,0x92904a)
    function tip(i,sgn){
       const k=i/8
       const l=w*Math.pow(Math.max(0,sin(k*PI)),.61)*(head?1+.18*sin(PI*k*8):1+.071*cos(k*43))
       return pt(l*sgn,.05+sin(PI*k)*.085-.083*k*k+.096*k*head-.032*abs(sgn)+.013*sin(k*24+sgn),r*(.42+.91*k))
    }
    for(let i=0;i<8;i++){
       let p=tip(i,0),q=tip(i+1,0)
       for(let s of [-1,1]){
          const a=tip(i,s),b=tip(i+1,s),l=.701+.093*s+.213*i/8
          if(s<0){
             crop.tri(b,p,a,c,l)
             crop.tri(q,p,b,c,l*.926)
          }else{
             crop.tri(a,p,b,c,l)
             crop.tri(b,p,q,c,l*.926)
          }
          if(i===2||i===3||i===5)fine.tri(p,[q[0],q[1]+.008,q[2]],b,0xb3b870,.66)
       }
       fine.tri(p,[p[0]+.003,p[1]+.006,p[2]-.003],q,0x9da654,.918)
    }
 }
 // Turnip shoulders break the surface, and a small onion patch is
 // drying off. Several holes have already been pulled for supper.
 if(family!==2){
    let stride=family===1?.408:.277
    for(let k=.214;k<w-.139;k+=stride)for(let j=.229;j<d-.103;j+=stride){
       if(pick()<(j<.827&&k<w*.52?.761:.133))continue
       const x=u-.5*w+k+.074*(pick()-.5),z=v-.5*d+j+.096*(pick()-.5),y=soil(x,z)
       occlude(x,z,family===1?.235:.129,.671)
       if(family===1){
          const r=.067+pick()*.049
          crop.bud(x,y+.003,z,r,r*.905,r*.93,0xe7cf96,12)
          crop.bud(x,y+.038,z,r*.841,r*.564,r*.8,one([0x915561,0x8f666f,0xb37279,0x9e9153]),12)
          for(let i=0;i<8;i++){
             const u=pick()*6.283+i*2.399
             broad([x,y+.063,z],1,.103+.071*pick(),.053+pick()*.038,u,one([0x567135,0x6d8b3e,0x8da149,0x446931]))
          }
       }else{
          const r=.027+pick()*.031
          crop.bud(x,y+.002,z,r,r*1.023,r,one([0xc78b4d,0xd89a50,0xae763a,0x8d6233]),10,.72)
          let wind=pick()*6.28
          for(let i=0;i<6;i++){
             let t=wind+pick()*3,s=.114+.162*pick(),bend=.046+pick()*.139
             let c=one([0x6a8949,0x64803f,0x7e8f3d,0x74834c,0x987e40])
             let m=[x+sin(t)*.023,y+s*.73,z+cos(t)*.023],a=[x,y+.043,z]
             let b=[m[0]+bend*sin(t),y+s*(.57+pick()*.8),m[2]+bend*cos(t)]
             crop.line(a,m,.0062,c)
             crop.tri([m[0]-.006,m[1],m[2]],[m[0]+.006,m[1],m[2]],b,c,1.286)
             crop.tri([m[0],m[1],m[2]-.006],[m[0],m[1],m[2]+.006],b,c,1.127)
          }
       }
    }
 }else{
    // Ribbed winter squash. Keep the stalk and blossom in the same orbit.
    for(let l=0;l<2;l++){
       let prev
       for(let j=.16;j<d-.056;j+=.113){
          const x=u+w*(l-.5)*.427+.157*sin(3.51*j+l*5.316)
          const z=v-d*.5+j,y=soil(x,z)+.082
          let p=[x,y,z]
          if(prev)crop.line(prev,p,.011,0x717938)
          prev=p
          occlude(x,z,.245,.239)
          for(let side of [-1,1])broad(p,0,.156+.137*pick(),.07+.086*pick(),(side>0?PI:0)+pick()*2.31-1.08,
               one([0x65733d,0x78873f,0x4a5b26,0x687b2b]))
       }
    }
    let surface=[],paint=[],idx=[],tint=new T.Color()
    for(let j=.318;j<d-.166;j+=.547+pick()*.527){
       let x=u+(pick()-.5)*(w-.544),z=v-d*.5+j
       const wide=.115+.124*pick(),h=wide*(.59+.451*pick()),y=soil(x,z)+h*.813
       const c=one([0xb5641e,0x8c591d,0x6a6b3b,0xc88633,0xbf6512,0xdf8024])
       function point(i,a){
          const e=(i/20-.5)*PI
          const w=wide*(.969+.042*sin(a*11)+.009*cos(2*a))*Math.pow(Math.max(0,cos(e)),.779)
          const z1=h*sin(e)*(.779+.222*smooth(Math.abs(i-20)*.332))
          return [x+w*sin(a),y+z1,z+w*cos(a)]
       }
       occlude(x,z,wide*1.739,.844)
       const step=88
       for(let i=0;i<=20;i++)for(let k=0;k<step;k++){
          const a=k*tau/step,off=paint.length/3,j=off+(k===step-1?1-step:1)
          const x=point(i,a)
          surface.push(...x)
          tint.setHex(c).multiplyScalar((.416+.727*smooth(i/12))*(.892+.136*sin(11*a+.483)+.081*cos(i*7.3+k*9.87)))
          paint.push(tint.r,tint.g,tint.b)
          if(i)idx.push(off-step,j-step,off,j-step,j,off)
       }
       const tip=[x+.027,y+h+.069,z+.035]
       crop.line([x,y+h*.71,z],tip,.023,0x736226)
       crop.line(tip,[x+.073,y+h+.092,z+.008],.016,0x8a7639)
    }
    const o=new T.BufferGeometry()
    o.setAttribute('position',new T.Float32BufferAttribute(surface,3))
    o.setAttribute('color',new T.Float32BufferAttribute(paint,3))
    o.setIndex(idx);o.computeVertexNormals()
    const fruit=mesh(o,new T.MeshStandardMaterial({vertexColors:true,roughness:.572}),g)
    fruit.castShadow=fruit.receiveShadow=true
 }
 crop.end()
 if(family!==3)fine.end()
}
