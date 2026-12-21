// The lower part of each marker tree is one surface, down to the
// collars where the dry limbs split off. See banks/fork.py.
function bankSculpture(name){
 const source=BANKS[name]
 const buf=payloadBytes(source).buffer
 const [n,tri]=new Uint32Array(buf,0,2)
 const raw=new Int16Array(buf,8,n*3)
 const positions=Float32Array.from(raw,x=>x/4400)
 const tint=new Uint8Array(buf,8+n*6,n*2)
 const index=new Uint16Array(buf,8+8*n,3*tri)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(positions,3))
 g.setAttribute('uv',new T.BufferAttribute(tint,2,true))
 g.setIndex(new T.BufferAttribute(index,1));g.computeVertexNormals()
 return g
}
function rootAt(g,u,v,s,bearing){
 const p=g.attributes.position
 const side=cos(bearing),depth=sin(bearing)
 const top=height(u,v)
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),h=p.getY(i)
    if(h>.762)continue
    const w=u+(x*side+z*depth)*s,q=v+(z*side-x*depth)*s
    const grade=streetHeight(w,q)-top
    const r=hypot(x,z)
    let tuck=smooth((r-.521)/.762)*.151
    p.setY(i,h+(grade/s-tuck)*(1-smooth((h-.131)/.63)))
 }
 g.computeVertexNormals()
 return g
}
function bareBark(deep){
 const m=new T.MeshStandardMaterial({map:texture('bark_willowDiffuse'),
    normalMap:texture('bark_willownor_gl'),roughness:.861})
 m.customProgramCacheKey=()=>deep?'mottled trunk':'old willow'
 m.onBeforeCompile=s=>{
    const header='varying vec3 grainPos, cambium; varying vec2 cavity;\n'
    s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       grainPos=position;
       cambium=normal;
       cavity=uv;
    `)
    s.fragmentShader=header+s.fragmentShader.replace('#include <map_fragment>',`
       // Wrap the same bark around the crotch and the root flares.
       // Keep the small fissures even when the dominant axis changes.
       vec3 face=normalize(cambium);
       vec3 w=pow(abs(face),vec3(3.1));
       w/=dot(w,vec3(1.));
       vec3 bark=grainPos;
       float k=.174*sin(bark.y*2.279)+.13*sin(4.337*bark.y+.891*bark.z);
       float fib=sin(9.412*bark.x+7.476*bark.z+4.267*bark.y+2.78*k);
       float flare=1.-smoothstep(.016,.887,bark.y);
       float shift=smoothstep(1.264,3.4,bark.y);
       vec3 st=(bark-vec3(.058*k+shift*bark.x*.313,0.,.172*k+.106*shift*bark.z))*vec3(.891,.754,.896);
       st+=vec3(.009*fib,.014*sin(12.786*bark.z+7.813*bark.x),.013*fib);
       vec3 will=texture2D(map,st.zy).rgb*w.x+
                 texture2D(map,st.xz).rgb*w.y+texture2D(map,st.xy).rgb*w.z;
       float lobe=.3*will.r+.515*will.g+.185*will.b;
       float plate=texture2D(map,(st.xy+vec2(st.z,.24*st.z))*.433).g;
       float split=texture2D(map,vec2(st.x+st.z,st.y)*2.224).g;
       float crust=smoothstep(.174,.371,split);
       float scab=smoothstep(.194,.357,lobe);
       float streak=smoothstep(.251,.327,plate+.186*split+.067*fib);
       float albino=.37*cos(3.268*bark.x+1.847*bark.y-4.665*bark.z)+.221*sin(5.71*bark.x+6.37*bark.z+4.061*bark.y);
       float smoothWood=${deep?'smoothstep(1.042,3.854,bark.y+1.284*albino+.26*fib+5.792*(plate-.27)+.742*streak)':'smoothstep(2.161,5.42,bark.y+.413*fib+plate*2.)*.311'};
       vec3 silver=vec3(.538,.463,.364)*(.635+.261*streak+.241*will.g+.134*scab);
       vec3 plateCol=will*vec3(.561,.521,.482)*(.591+.316*crust+.36*scab+.17*streak);
       vec3 dry=mix(plateCol,silver,smoothWood);
       float wet=1.-smoothstep(.018,.474,bark.y+plate*.24+.076*fib);
       float moss=smoothstep(.291,.411,plate+streak*.081+crust*.087)*flare*.727;
       vec3 scurf=mix(dry,dry*vec3(.717,.917,.586)+vec3(.043,.061,.014),moss);
       vec3 splinter=vec3(.432,.292,.151)*(.542+.351*crust+.517*will.r);
       diffuseColor.rgb=mix(scurf,splinter,cavity.y)*(.089+.911*cavity.x)*(1.-.493*wet);
    `).replace('#include <normal_fragment_maps>',`
       vec2 flank=texture2D(normalMap,st.zy).xy*2.-1.;
       vec2 root=texture2D(normalMap,st.xz).xy*2.-1.;
       vec2 trunk=texture2D(normalMap,st.xy).xy*2.-1.;
       vec3 mark=w.x*vec3(0.,flank.y,flank.x)+w.y*vec3(root.x,0.,root.y)+w.z*vec3(trunk,0.);
       mark-=face*dot(face,mark);
       float spin=${deep?'3.37159265':'-.087'};
       mark.xz=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*mark.xz;
       normal=normalize(normal+mat3(viewMatrix)*mark*(.73-.573*smoothWood));
    `)
    if(deep)s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',T.ShaderChunk.fog_fragment.replace('fogFactor );','fogFactor * .381 );'))
 }
 return m
}
function wayTree(u,v,s,variation){
 const record=FORKS[+variation]
 const yaw=variation?PI+.23:-.087
 const shape=rootAt(bankSculpture(record.type),u,v,s,yaw)
 const low=rootAt(bankSculpture(record.type+'-distant'),u,v,s,yaw)
 const trunk=mesh(shape,bareBark(variation))
 trunk.castShadow=trunk.receiveShadow=true
 trunk.position.set(u,height(u,v)-.053,v)
 trunk.rotation.y=yaw
 trunk.scale.setScalar(s)
 sceneryTiles.push({o:trunk,u,v,r:295,span:2.55,shape,wood:[low,low]})
 const mat=surface('bark_willow',variation?0xe1d4ad:0xbca98e)
 mat.side=T.DoubleSide
 if(variation){
    mat.customProgramCacheKey=()=>'bare-tree'
    mat.onBeforeCompile=t=>{
      t.fragmentShader=t.fragmentShader.replace('#include <fog_fragment>',T.ShaderChunk.fog_fragment.replace('fogFactor );','fogFactor * .417 );'))
    }
 }

 const pos=[],uv=[],colors=[],indices=[]
 function arm(list,start,end,n=12,k=7,stripped=0){
    let curve=new T.CatmullRomCurve3(list.map(p=>new V(...p)))
    let frames=curve.computeFrenetFrames(n,false)
    const base=pos.length/3,a=curve.getLength(),skin=.64+.229*sin(base)
    for(let i=0;i<=n;i++){
      let t=i/n,p=curve.getPointAt(t)
      for(let j=0;j<=k;j++){
        const q=j*2*Math.PI/k
        let r=end+(start-end)*(1-t)**1.313
        r*=(1+.081*sin(5*q+4*t)+.049*cos(q*3-2*t)+.136*cos(11*q+t))*s
        let pt=p.clone().multiplyScalar(s).addScaledVector(frames.normals[i],r*cos(q)).addScaledVector(frames.binormals[i],r*sin(q))
        if(stripped&&i===n)pt.y+=r*.784*cos(q*5+2)
        let pigment=skin*(.847+.18*cos(q*3+t))*(.91+.11*t)
        if(stripped&&t>.88)pigment*=1.71
        pos.push(pt.x,pt.y,pt.z)
        uv.push(j/k*Math.max(.16,start*4.2),t*a*.58)
        colors.push(pigment*1.15,pigment,pigment*.853)
        if(j<k&&i<n){
          let a=base+i*(k+1)+j
          indices.push(a,a+1,a+k+2,a,a+k+2,a+k+1)
        }
      }
    }
    const top=base+n*(k+1)
    for(let j=1;j<k-1;j++)indices.push(top,top+j,top+j+1)
    return curve
 }
 const limbs=record.fork
 for(let [ix,ps]of limbs.entries()){
    const b=new T.CatmullRomCurve3(ps.map(([x,y,z])=>new V(x,y,z)))
    for(let k=0;k<7;k++){
      let t=.353+.096*k,f=b.getPointAt(t)
      const c=k*2.416+.949*ix+(variation?1.834:0)
      const ux=cos(c)-.234+.46*ix,vx=sin(c)
      let r=1.04+.349*sin(k*11+ix),start=.108-.052*t
      const a=[[f.x,f.y,f.z],[f.x+ux*.36,f.y+.32,f.z+vx*.413],[f.x+ux*.56,f.y+.774,f.z+vx*.577],
        [f.x+ux*.82*r,f.y+.845+.174*sin(k),f.z+vx*r*.776],[f.x+ux*r,f.y+1.18+.378*cos(13*c),f.z+vx*r]]
      const small=arm(a,start,.017,10,6)
      for(let j=0;j<5;j++){
        const pt=small.getPointAt(.39+.143*j)
        const d=c+.913*j
        let dx=cos(d),dz=sin(d)
        const t=.476+.367*cos(k*3+j*7)
        const q=arm([pt.toArray(),[pt.x+dx*.264,pt.y+.151,pt.z+dz*.29],[pt.x+dx*.411,pt.y+.317,pt.z+dz*.462],[pt.x+dx*t,pt.y+.57+.21*dx,pt.z+dz*t]],.031,.0048,5,4)
        for(let l=0;l<3;l++){
          let p=q.getPointAt(.386+l*.176)
          let b=d+l*2.44
          arm([p.toArray(),[p.x+.093*cos(b),p.y+.1+.081*l,p.z+.169*sin(b)],[p.x+.276*cos(b),p.y+.185+.167*l,p.z+.24*sin(b)]],.011,.0027,3,3)
        }
      }
    }
 }
 let g=new T.BufferGeometry()
 g.setAttribute("position",new T.Float32BufferAttribute(pos,3))
 g.setAttribute("color",new T.Float32BufferAttribute(colors,3))
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 mat.vertexColors=true
 const o=mesh(g,mat)
 o.castShadow=o.receiveShadow=true
 o.position.copy(trunk.position)
 o.rotation.y=variation?Math.PI+.23:-.087
}

