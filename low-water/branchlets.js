// The source sheet is a set of UV islands from a scan. Some of the opaque
// pixels between them are padding for mipmapping. Cut each blade separately,
// fold it along the midrib and let it spring from the wood at a node.
function leafTip(detail){
 const coords=[],normals=[],indexes=[],uv=[],flex=[]
 // base, tip and half width in the 1024px tree_small_02 sheet.
 const tissue=[
   [182,120,68,74,25],[175,211,41,274,33],[199,352,68,393,32],
   [171,491,68,532,27],[182,622,58,693,31],[210,773,85,832,28],
   [398,474,257,461,34],[412,587,276,602,31],[411,820,280,793,31],
   [692,226,575,182,27],[736,287,835,186,33],[735,432,862,379,27],
   [698,480,590,470,30],[738,544,841,519,28],[693,584,597,572,23],
   [363,213,250,216,21],[422,713,292,704,24]
 ]
 const push=(p,n,u,v,b,c,d)=>{
   coords.push(p.x,p.y,p.z)
   normals.push(n.x,n.y,n.z)
   uv.push(u/1024,1-v/1024)
   flex.push(b,c,d)
   return coords.length/3-1
 }
 const upright=new V(0,1,0)
 function rod(from,to,a,b){
   const dir=to.clone().sub(from).normalize()
   const side=new V().crossVectors(upright,dir).normalize()
   const wall=new V().crossVectors(dir,side)
   const N=detail>1?3:2
   const start=coords.length/3
   for(let i=0;i<N;i++){
      const theta=i*tau/N
      const n=new V().addScaledVector(side,cos(theta)).addScaledVector(wall,sin(theta))
      push(from.clone().addScaledVector(n,a),n,171,114,0,0,-1)
      push(to.clone().addScaledVector(n,b),n,92,78,0,0,-1)
   }
   for(let i=0;i<Math.max(N===2?1:N,1);i++){
      const k=start+2*i,j=start+2*((i+1)%N)
      indexes.push(k,j,k+1,k+1,j,j+1)
   }
 }
 function blade(o,a,L,leafNumber,stretch){
    const [x,y,X,Y,h]=tissue[leafNumber%tissue.length]
    const dx=X-x,dy=Y-y,D=hypot(dx,dy)
    const main=new V(cos(a),.157+.534*sin(leafNumber*3.614)+stretch,sin(a)).normalize()
    const width=new V(-sin(a),0,cos(a))
    width.applyAxisAngle(main,.566*sin(leafNumber*7.53))
    const upright=new V().crossVectors(width,main)
    const roll=.62*cos(leafNumber*6.787)
    const full=L*(.222+.036*sin(leafNumber*4.351))
    const w=detail===2?4:detail===1?3:2
    let last=[]
    function point(t,v){
       const flare=(1-t*.253)*sin(PI*t)**.756*v
       const skel=o.clone().addScaledVector(main,t*L)
          .addScaledVector(width,L*t*t*.082*roll)
          .addScaledVector(upright,L*(.104*sin(t*3.74)-.072*t*t))
       const p=skel.addScaledVector(width,full*flare)
          .addScaledVector(upright,full*(.227*abs(flare)+roll*t*flare))
       const n=upright.clone().addScaledVector(width,-(.341*v+roll*t)).addScaledVector(main,.706*t-.352).normalize()
       const station=.051+.9*t
       const arc=h*flare*.898/D
       return push(p,n,x+dx*station-arc*dy,y+dy*station+arc*dx,t,flare,leafNumber*.517)
    }
    let root=point(0,0)
    for(let j=1;j<w;j++){
       const t=j/w,mid=point(t,0),lo=point(t,-1),hi=point(t,1)
       if(j===1)indexes.push(root,lo,mid,root,mid,hi)
       else{
          const [pl,pm,ph]=last
          indexes.push(pl,lo,mid,pl,mid,pm,pm,mid,hi,pm,hi,ph)
       }
       last=[lo,mid,hi]
    }
    const tip=point(1,0)
    indexes.push(last[0],tip,last[1],last[1],tip,last[2])
 }
 const n=detail===0?2:3
 for(let k=0;k<n;k++){
    let base=new V(0,-.499,0),step=k?4:6
    const point=t=>new V(.124*sin(3.1*t)+.041*t,t*.914-.499,t*.091+.04*sin(t*6.13))
    const side=k===1?1:-1
    const at=t=>k?point(.307+.181*(k-1)).add(new V(side*t*.231,.293*t+.056*sin(t*PI),-.248*t+side*.091*sin(t*PI))):point(t)
    base=at(0)
    for(let i=0;i<step;i++){
       let t=(i+1)/step,tip=at(t)
       const scale=k>0?.0041:.0062
       rod(base,tip,(1.149-i/step)*scale,(1.149-t)*scale)
       const number=k*9+i
       const a=(k*.834+i*2.417)
       if(i||k)blade(tip,a,.182+.046*sin(5.38*number),number,.097)
       if((detail>0||i%2)&&i<step-1){
         const d=base.clone().lerp(tip,.617)
         blade(d,a+PI-.047,.168+.024*sin(i*7.1),number+7,-.13)
       }
       if(i===step-1)blade(tip,a+2.614,.132,number+11,.79)
       base=tip
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('curl',new T.Float32BufferAttribute(flex,3))
 g.setIndex(indexes)
 g.computeBoundingSphere()
 g.userData.study='Tipped shoots '+detail
 return g
}
// The hedge meshes use world-space instances. Turn each spray around the
// joint at the foot of its stem, including the normals and wind animation.
// The player can brush past either side of a hedge or crouch beneath it.
const hedgeContact=`
  uniform vec3 passerBy;
  vec3 turnSpray(vec3 v,vec3 r){
     return v+2.*cross(r,v+cross(r,v))/(1.+dot(r,r));
  }
  mat4 brushPast(mat4 pose){
     vec3 stem=pose[1].xyz;
     vec3 centre=pose[3].xyz-passerBy;
     float span2=dot(stem,stem);
     // Outside a metre plus half the length there can be no contact.
     if(dot(centre,centre)>2.+.5*span2)return pose;
     vec3 root=centre-.499*stem;
     float t=clamp(-dot(root,stem)/span2,0.,1.);
     float gap=length(root+t*stem);
     if(gap>=.92)return pose;

     // Half-angle rotation. Ease the torque over the inner nine centimetres
     // so that a stem aimed straight at the player has no abrupt axis flip.
     float lean=.75*(1.-smoothstep(.237,.92,gap));
     vec3 axis=cross(normalize(stem),root);
     vec3 r=axis*lean*inversesqrt(dot(axis,axis)+.09*.09);
     pose[0].xyz=turnSpray(pose[0].xyz,r);
     pose[1].xyz=turnSpray(stem,r);
     pose[2].xyz=turnSpray(pose[2].xyz,r);
     pose[3].xyz+=.499*(pose[1].xyz-stem);
     return pose;
  }
`
function sprigs(grounded=false){
 const m=new T.MeshLambertMaterial({map:texture("tree_small_02leaves_diff"),side:T.DoubleSide})
 m.customProgramCacheKey=()=>grounded?'hedge-leaves':'individual-leaves'
 m.onBeforeCompile=s=>{
   const common="varying vec4 leafStalk;\n"
   s.uniforms.windClock=windClock
   s.uniforms.evening=dayWindow
   s.vertexShader=common+"uniform float windClock;attribute vec3 curl;\n"+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 w=${grounded?'restingCentre':'instanceMatrix[3].xyz'};
     float t=sin(windClock*1.831+w.x*.916+w.z*.888);
     float f=position.y+.501;
     float b=sin(windClock*2.901+w.z*2.43+w.x*.572);
     float gust=sin(windClock*5.051+curl.z*2.431+dot(w,vec3(.71,.63,.139)));
     transformed.x+=f*f*(.078*t+.033*b);
     transformed.z+=f*.074*sin(.538*w.x+.461*w.z+windClock*1.39);
     transformed.y+=.021*(curl.x*curl.x)*gust+.011*curl.y*b;
     leafStalk=vec4(curl.x,curl.y,curl.z,.553+f*.591+.052*t);
   `)
   if(grounded){
     // The branches held by hand under the windfall use their own pivot.
     // Keep wind phase tied to the undisturbed position.
     s.uniforms.passerBy={value:C.position}
     s.vertexShader=hedgeContact+s.vertexShader.replace('#include <beginnormal_vertex>',`
        vec3 restingCentre=instanceMatrix[3].xyz;
        mat4 tippedSpray=brushPast(instanceMatrix);
        #define instanceMatrix tippedSpray
        #include <beginnormal_vertex>
     `)
   }
   s.fragmentShader=common+"uniform float evening;\n"+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float tip=leafStalk.x;
     float fleck=.879+.197*sin(leafStalk.z*4.16);
     vec3 greenLeaf=vec3(1.22,1.05,1.06)*fleck;
     float edge=smoothstep(.71,.97,abs(leafStalk.y));
     float rib=1.-smoothstep(.012,.069,abs(leafStalk.y));
     diffuseColor.rgb*=leafStalk.z<0.?vec3(.72,.351,.154):
        greenLeaf*(1.+.218*rib+.231*edge-.116*tip);
   `).replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     normal=normalize(.663*normal+viewMatrix[1].xyz*.559);
   `).replace('#include <opaque_fragment>',`
     // Transmitted green through the membrane fades with the sun.
     float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),.0,1.),2.);
     vec3 leafFire=(1.-evening*.943)*vec3(.23,.253,.164)*(.272+rim);
     outgoingLight=(outgoingLight*.973+diffuseColor.rgb*leafFire)*leafStalk.w;
     #include <opaque_fragment>
   `)
 }
 return m
}
