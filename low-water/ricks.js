// Firewood at the kitchen end of the house. Whole sticks and the halves and
// quarters cleft from a larger round share the same bark and end-grain shader.
// Z runs with the fibres. Split faces are pale even after the end weathers.
function splitBillet(part){
 const n=part===1?11:part===2?7:4
 const points=[],coord=[],rings=[],grain=[],faces=[]
 const jitter=part*7.45
 for(let j=0;j<=n;j++){
    if(part===1&&j===n)break
    const a=j*tau/(part*n)
    const r=1+.053*sin(3*a+jitter)+.053*cos(7*a+.66*jitter)+.044*cos(5*a+1.52*jitter)
    rings.push([r*cos(a),r*sin(a)])
 }
 if(part>2)rings.push([.049,-.068])
 const size=rings.length
 const stations=[-.5,-.417,.092,.448,.5]
 function add(j,k,kind){
    const [u,v]=rings[j%size],l=stations[k],edge=k===0||k===4
    const t=l+.5
    const radius=.975+sin(u*3.62+v*4.36+6.141*l)*.041-(edge?.041:.0)-.073*l
    const X=(u*radius+(part===4?-.5:0)+.042*cos(7*l+.45*part))*(part===4?1:.5)
    const Y=(v*radius+(part>1?-.5:0)+.083*sin(5*l+.97*part))*(part>1?1:.5)
    const Z=l+(edge?.0171*v+.016*u+.0082*sin(8*u-9.42*v):0)
    points.push(X,Y,Z)
    if(kind===0)coord.push(j/size,t)
    if(kind===1)coord.push((u-v)*.5,t)
    if(kind===2)coord.push(u*.5,v*.5)
    grain.push(u,v,kind)
 }
 for(let j=0;j<size;j++){
   let start=points.length/3,kind=j>=n?1:0
   for(let k=0;k<5;k++){
      add(j,k,kind);add(j+1,k,kind)
      let i=start+k*2
      if(k<4)faces.push(i,i+1,i+2,i+1,i+3,i+2)
   }
 }
 for(let k of [0,4]){
    let i=points.length/3
    for(let j=0;j<size;j++){
      add(j,k,2)
      if(j>1)faces.push(i,i+j-(k?1:0),i+j-(k?0:1))
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute("position",new T.Float32BufferAttribute(points,3))
 g.setAttribute("uv",new T.Float32BufferAttribute(coord,2))
 g.setAttribute("treeRing",new T.Float32BufferAttribute(grain,3))
 g.setIndex(faces);g.computeVertexNormals()
 g.userData.billet=part
 return g
}
const firewood=[1,2,4].map(splitBillet),ricks=[],choppingBlocks=[]
function splitEnd(g){
 const m=surface('bark_willow')
 m.normalScale.set(.781,.874)
 m.customProgramCacheKey=()=>'firewood-'+g.userData.billet
 m.onBeforeCompile=s=>{
   const vary='varying vec4 cracks;varying vec3 cleft;varying float blockGrit;\n'
   s.uniforms.oldBoards={value:texture('old_planks_02Diffuse')}
   s.vertexShader=vary+'attribute vec3 treeRing;\n'+s.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     float ink=fract(dot(instanceMatrix[3].xyz,vec3(4.316,5.398,7.216)));
     cracks=vec4(treeRing,ink);
     cleft=position;
     blockGrit=smoothstep(.29,.31,dims.y);
     float scale=mix(dims.x*2.64,dims.x,step(.5,treeRing.z));
     vMapUv=uv*vec2(scale,dims.z)*.824+vec2(ink,-ink*3.);
     vNormalMapUv=vMapUv;
   `)
   s.fragmentShader=vary+'uniform sampler2D oldBoards;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     float speck=texture2D(map,vMapUv).r;
     float scar=texture2D(oldBoards,vMapUv*.717).g;
     float bark=1.-step(.5,cracks.z),endCut=step(1.5,cracks.z);
     float n=cracks.w;
     vec2 grainAt=cracks.xy+vec2(.174*n-.146,.138*n)+vec2(.054,.063)*speck;
     float angle=atan(grainAt.y,grainAt.x+.00001);
     float radius=length(grainAt)+.021*sin(angle*4.+n*8.);
     float period=radius*(55.+94.*n);
     float rings=pow(.5+.5*sin(period+3.26*scar+sin(period*.47)),4.)*(1.-smoothstep(.627,2.77,fwidth(period)));
     float radial=abs(sin(angle*2.+n*4.51+scar*.674+sin(radius*9.)*.025));
     float check=(1.-smoothstep(.004,.038+fwidth(radial)*.55,radial))*smoothstep(.274,.816,radius);
     check*=1.-smoothstep(.034,.224,fwidth(radial));
     vec3 barkColour=vec3(.104,.082,.066)*(.48+speck*4.5+scar*1.12)*(.77+.271*n);
     vec3 riven=vec3(.43,.259,.13)*(.67+scar*1.182+speck*.55);
     vec3 disc=mix(vec3(.462,.286,.144),vec3(.24,.183,.136),n)*(.562+scar*1.316+speck*.888);
     disc*=.968+.187*sin(21.*n-3.15*radius)+.041*sin(58.*grainAt.x+13.*grainAt.y+3.17*scar);
     if(endCut>.99&&blockGrit>.99){
        // Chop marks. The line of fibres breaks away at the near edge.
        vec2 p=cracks.xy;
        float cuts=0.,cutsLip=0.;
        for(int i=1;i<=11;i++){
           float r=float(i),yaw=sin(r*17.62+n*4.923)*.427+n;
           vec2 q=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p;
           q+=vec2(.42*cos(4.783*r+n),.67*sin(r*21.03+n));
           float m=1.-smoothstep(.21,.387+.093*sin(r),abs(q.y));
           float g=q.x+.018*scar+.009*sin(13.*q.y);
           cuts=max(cuts,(1.-smoothstep(.007,.029,abs(g)))*m);
           cutsLip=max(cutsLip,(1.-smoothstep(.007,.057,abs(g-.018)))*m);
        }
        disc*=1.-.72*cuts+.316*cutsLip;
        disc*=.67+.44*speck+.37*scar;
     }
     disc*=1.-.214*rings-.618*check;
     disc*=1.-.457*smoothstep(.89,1.033,radius);
     vec3 timber=mix(mix(riven,disc,endCut),barkColour,bark);
     float seam=smoothstep(.278,.514,abs(cleft.z));
     timber*=.589+.411*seam+.094*cleft.y;
     diffuseColor.rgb*=timber;
   `).replace('#include <normal_fragment_maps>',`
      vec3 theFlatFace=normal;
      #include <normal_fragment_maps>
      normal=normalize(mix(theFlatFace,normal,.163+.837*bark));
   `)
 }
 return m
}
function stackFirewood(){
 const saved=seed,order=dummy.rotation.order
 seed=853236
 dummy.rotation.order='YXZ'
 const free=(x,z,w,d,margin=.8,house)=>{
   if(roadAt(x,z)[0]<Math.max(w,d)*.69+.36||z<7)return false
   const overlap=(a,b,u,v,r)=>abs(x-a)<u+w+r&&abs(z-b)<v+d+r
   if(blocks.some(([a,b,r])=>overlap(a,b,r,r,.61)))return false
   if(redBeds.some(([a,b,bw,bd])=>overlap(a,b,bw*.5,bd*.5,.58)))return false
   return !walls.some(o=>{
     let own=house&&abs(house.u-o.x)<.296&&abs(house.v-o.z)<.296
     return overlap(o.x,o.z,o.w,o.d,own?.04:margin)
   })
 }
 for(let b of buildings){
   const {u,v,w,d,front}=b
   // Start the run east of the stone house independently of how much
   // wood fits by its gable. Joel has his own fixed working yard too.
   if(u===85&&v===23)seed=690985356
   if(b.sleepWindow)seed=2318027596
   if(b.style!=='house'||v<1||u>390||(u>-34&&u<29)||rand()<.164)continue
   const depth=.461+rand()*.274
   const side=rand()<.5?1:-1
   const angles=[HALF*side,-HALF*side,front>0?PI:0]
   if(rand()<.233)angles.unshift(angles.pop())
   const r=.127+.051*rand()
   for(let rot of angles){
     const c=Math.round(cos(rot)),s=Math.round(sin(rot))
     const full=.5*(s?d:w)
     const move=j(Math.max(.3,(2*full-3.5)*.89))
     const offset=(s?w:d)*.5+depth*.5+.398
     const X=u+s*offset+c*move,Z=v+c*offset-s*move
     const L=Math.min(1.61,full-abs(move)-.217,.72+.974*rand())
     if(L<.64)continue
     const point=(at,far)=>[X+c*at+s*far,Z-s*at+c*far]
     const w0=s?depth*.5+.111:L+.124,d0=s?L+.124:depth*.5+.111
     if(!free(X,Z,w0,d0,1.3,b))continue
     const left=height(...point(-L,0)),right=height(...point(L,0))
     if(abs(left-right)>.147)continue
     const base=(Math.max(left,right,height(X,Z))*.43+Math.min(left,right,height(X,Z))*.57)-.019
     const high=3+Math.floor(rand()*5)
     const h=high*r+.067
     const bed=wall(X,Z,2*w0,2*d0,h)
     bed.woodpile=true
     const pal=[0xb4a599,0xc5b3a1,0x9f988f,0x959292,0xc1b8a7,0xafa998,0x94918e,0xc3beae]
     function place(g,x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
       const [a,b]=point(x,z)
       put(g,a,base+y,b,w,h,d,col,rx,rot+ry,rz)
     }
     const cote=rand()<.628
     const rail=rand()<.65
     for(let a of [-1,1]){
       place(rail?chestnutRail:cedarStake,0,.008,depth*a*.342,.103,2*L+.147,.122,0x61513d,0,0,HALF)
       if(cote)place(cedarStake,(L+.027)*a,h*.39,depth*j(.581),.091,h*1.248,.085,0x5e5144,j(.202),j(.411),-.111*a)
     }
     for(let i=0;i<high;i++){
       const fall=cote?-.021*i:.077*i
       const start=-L+fall+j(.049),end=L-fall+j(.049)
       let x=start
       const y=.056+r*(i+.5)
       while(x<end-.052){
          const kind=rand()<.271?0:rand()<.438?1:2
          const w=Math.min((kind===1?1.742:1.12)*r*(.835+rand()*.298),end-x+.017)
          if(w<.063)break
          const lean=kind===0?j(4):kind===2?HALF*Math.floor(rand()*4):PI*Math.floor(rand()*2)
          const color=new T.Color(pal[Math.floor(rand()*pal.length)]).multiplyScalar((i===0?.63:1)*(.81+rand()*.391))
          const topLoss=(.75+.29*sin(X))*(x/L*Math.sign(cos(X+Z))+.596)+.237*cos(3.389*x+X)
          // Leave a hollow where the householder has taken in the last armful.
          const draw=i<high-2||high-i>topLoss||sin(Z*13.4)<-.358
          const roll=lean+j(.347)
          const a=y+j(.026),b=j(.117),size=r*(1.089+j(.14)),length=depth+j(.163),pitch=j(.142),turn=j(.132)
          if(draw)place(firewood[kind],x+w*.5,a,b,w*1.073,size,length,color,pitch,turn,roll)
          x+=w
       }
     }
     const points=[point(-L,depth*.45),point(L,depth*.45)]
     const path=[point(0,depth+.124),point((full*.6-move)*(s?-s*front:(move>0?1:-1)),depth*.762),point((full+.24)*(s?-s*front:(move>0?1:-1))-move,depth+.084)]
     const site={X,Z,rot,L,depth,base,h,points,path}
     ricks.push(site)
     for(let i=0,n=11+24*rand();i<n;i++){
       const [x,z]=point(j(2*L+.405),depth*.53+.963*rand()**2)
       const sc=.5+rand()**1.41
       put(firewood[2],x,height(x,z)+.011,z,.034*sc,.016*sc,(.062+rand()*.119)*sc,pal[i%8],j(.131),j(6.283),i%3*1.54+j(1.33))
     }
     if(rand()<.487){
       for(let a of [1,-1]){
          const [x,z]=point(a*(L*.67+.551),1.58+rand()*.898)
          if(!free(x,z,.33,.33,1.18))continue
          const y=height(x,z),h=.377+.098*rand(),diam=.379+.19*rand()
          const block=wall(x,z,diam,diam,h)
          block.chopping=true
          put(firewood[0],x,y+h*.5-.09,z,diam,diam,h+.159,0xaba394,-HALF+j(.046),j(5),0)
          for(let i=0;i<52;i++){
             const t=j(6.283),q=.27+1.23*rand()**2
             const u=x+q*cos(t),v=z+q*sin(t)
             const r=.73+rand()**3
             put(firewood[2],u,height(u,v)+.012,v,.041*r,.018*r,(.033+rand()*.119)*r,pal[i%8],j(.11),t+j(3),PI+j(3))
          }
          b.choppingBlock={x,z,y,h,diam,rot}
          choppingBlocks.push(b.choppingBlock)
          site.chop=[x,z]
          break
       }
     }
     break
   }
 }
 seed=saved
 dummy.rotation.order=order
}
function yardFootways(line){
 for(let {points,path,chop} of ricks){
    for(let w of [.86,1.31,1.567,2.012,2.457]){
      line(points,w,'#3e0004')
      line(path,w*.707,'#240002')
      if(chop)line([path[0],chop,[chop[0]+.33,chop[1]-.29]],w+.59,'#3f0004')
    }
    line(points,.735,'#980009')
 }
}
