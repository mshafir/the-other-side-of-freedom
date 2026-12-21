
// Split wood with a rough arris. X and Z are the section of the stick,
// Y its length, whether fitted into a post or planted in the ground.
// See Peter O. Wacker, Fences Organized the Rural Landscape, tables 1–3.
function splitStick(kind){
 const rail=kind==='rail',pale=kind==='pale'
 const arris=pale?[[-.5,-.41],[-.479,-.5],[.463,-.5],[.5,-.388],[.5,.394],[.461,.5],[-.467,.5],[-.5,.414]]:
    [[-.497,-.311],[-.304,-.491],[.331,-.486],[.487,-.317],[.511,.293],[.346,.456],[-.251,.508],[-.487,.308]]
 const stations=rail?[[0,.493],[.03,.654],[.052,.934],[.177,1],[.354,1.058],[.615,.936],[.78,1.031],[.931,1],[.97,.724],[1,.487]]:
    pale?[[0,1],[.34,1],[.742,1],[.958,1],[1,.907]]:[[0,1.14],[.17,1.017],[.381,1.052],[.641,.986],[.913,.979],[.977,.98],[1,.779]]
 const vertices=[],coords=[],faces=[]
 function at(i,t,face){
    const [s,portion]=stations[t],k=i%8
    let [a,b]=arris[k]
    const drift=rail?.051:pale?.015:.029
    const noise=sin(14.13*k+s*14.172)+.34*cos(17.552*k-8.342*s)
    a*=portion*(1+drift*noise)
    b*=portion*(1+drift*.769*sin(k*18.04+15.3*s))
    a+=sin(s*PI)*(pale?.008:.036)*cos(s*9.3+1.7)
    b+=sin(s*PI)*(rail?.093:.037)*cos(s*4.6-.3)
    let y=s-.5
    if(s===1&&!rail)y-=pale?.018*Math.abs(.31-a)+noise*.00185:.015*b+.013*a+.0055*noise
    vertices.push(a,y,b)
    coords.push((face%4<2?a:b)*.927+.5,s)
 }
 // Split normals on the adzed faces. Do not smooth the end grain.
 const n=stations.length
 for(let i=0;i<8;i++){
    const start=vertices.length/3
    for(let k=0;k<n;k++){
       at(i,k,i);at(i+1,k,i)
       const a=start+k*2
       if(k<n-1)faces.push(a,a+2,a+1,a+1,a+2,a+3)
    }
 }
 for(let k of [0,n-1]){
   const start=vertices.length/3
   for(let i=0;i<8;i++){
      at(i,k,i)
      if(i>1)faces.push(start,start+(k?i:i-1),start+(k?i-1:i))
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 g.setIndex(faces);g.computeVertexNormals()
 return g
}
const cedarStake=splitStick('post'),chestnutRail=splitStick('rail'),splitPale=splitStick('pale')
function rivenWood(g){
 const rail=g===chestnutRail,pale=g===splitPale
 const m=surface('old_planks_02')
 m.normalScale.set(.875,.942)
 const part='varying vec3 riftLocal;varying vec2 riftSeed;\n'
 m.customProgramCacheKey=()=>'hand-cut-'+g.id
 m.onBeforeCompile=shader=>{
   shader.vertexShader=part+shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     riftLocal=position;
     vec3 center=instanceMatrix[3].xyz;
     float n=fract(center.x*6.8477+center.z*13.1363+center.y*7.3261);
     riftSeed=vec2(n,abs(normal.y));
     float l=length(instanceMatrix[1].xyz);
     float board=floor(n*6.99);
     float gap=abs(normal.x)>.657?position.z:position.x;
     float warp=.0141*sin(position.y*13.545+n*12.433);
     vMapUv=vec2((board+.517+gap*.751+warp)/7.,position.y*l*.409+n*4.74);
     if(abs(normal.y)>.75)vMapUv=position.xz*.092+n;
     vNormalMapUv=vMapUv;
   `)
   shader.fragmentShader=part+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float n=riftSeed.x,t=riftLocal.y;
     float edge=abs(t);
     float wood=texture2D(map,vMapUv*vec2(.342,.494)).r;
     float mark=texture2D(map,vMapUv*vec2(1.813,.794)).r;
     float grain=riftLocal.x*.46+riftLocal.z*.88;
     float lift=sin((grain*82.+wood*4.112+mark*4.73+n)*1.721);
     float scuff=smoothstep(.405,.508,max(abs(riftLocal.x),abs(riftLocal.z)));
     float wear=clamp(.744*n+.215*mark+.497*wood,.0,.851);
     float end=smoothstep(.691,.826,riftSeed.y);
     vec2 chip=riftLocal.xz-vec2(.12,.116)+.049*wood;
     float radius=length(chip);
     float cut=sin(radius*114.+sin(radius*10.4+n)+mark*1.627);
     float check=abs(sin(atan(chip.y,chip.x)*2.+.34*n+mark*.143));
     float broken=smoothstep(.15,.46,radius)*(1.-smoothstep(.017,.068,check));
     vec3 result=diffuseColor.rgb*(.869+.518*wood+.063*lift+.117*(mark-.43));
     result=mix(result,vec3(.153,.13,.104)*(.63+mark),wear*.383);
     result*=1.+.146*scuff;
     result=mix(result,vec3(.188,.128,.073)*(.79+.123*cut+.612*mark)*(1.-.77*broken),end);
     ${rail?`
       float spent=smoothstep(.423,.492,edge+.012*wood);
       result*=1.-.628*spent;
       result*=1.+.028*sin(check*21.+t*11.984);
     `:`
       float dark=1.-smoothstep(-.347,-.184,t+.133*mark);
       result=mix(result,vec3(.017,.021,.007)*(.68+.79*mark),.727*dark);
       float fleck=fract(mark*2.183+wood*1.038);
       float lichen=smoothstep(.75,.981,fleck)*smoothstep(.38,.751,wood)*(1.-smoothstep(-.4,.391,t));
       result=mix(result,vec3(.217,.228,.139),.48*lichen);
       float drip=1.-smoothstep(.22,.418,abs(grain+.062*sin(n*9.)+.163*mark));
       result*=1.-.134*drip;
     `}
     diffuseColor.rgb=result;
   `)
 }
 return m
}
const hedgeSites=[],cedarCorners=new Set()
function gardenPales(a,b,u,v,h,theta,k,tilt,seed){
 const dx=u-a,dz=v-b
 const len=hypot(dx,dz),count=Math.max(2,Math.round((len-.17)/.144))
 const interval=(len-.16)/count,front=sin(theta),side=cos(theta)
 for(let i=0;i<count;i++){
    const n=seed+5.113*i,age=cos(n*2.437)
    if(age>.978&&i>1&&k%4===1)continue
    const r=(.08+interval*(i+.5))/len
    const offset=.078+age*.003
    const x=a+r*dx+offset*front,z=b+r*dz+offset*side
    let heightOf=h*(.894+.019*sin(n*15.12)+.024*age+.023*cos(r*6.283))
    let base=height(a+r*dx,b+r*dz)+.033
    put(splitPale,x,base+heightOf*.5,z,interval*(.718+.055*age),heightOf,.037,age>.7?0xa18464:age<-.5?0x9f8e77:0xaf9c87,
      .015*cos(n),theta+.073*age,.021*cos(n*1.52))
    for(let q of [.302,.726])put(ferryBolt,x+front*.02,base-.031+h*q,z+side*.02,.0095,.015,.0092,0x493321,HALF,theta)
 }
 if(k%2===0)hedgeSites.push([(a+u)*.5-front*.34,(b+v)*.5-side*.34,theta,.687+.069*tilt])
}
function railing(a,b,u,v,h=1.14,solidFence=true,closeBoards=false){
 const len=hypot(u-a,v-b),n=Math.max(1,Math.ceil(len/2.44))
 const pale=closeBoards||(a===105&&b===78)||(a===104&&b===102)||(a===138&&b===103)||(a===53&&b===122)||(a===-212&&b===69)
 const farm=b>157||b< -125
 const jail=h>1.27
 const count=pale?2:jail||farm&&a>-9&&u<42?5:farm&&cos(a*1.107+b*.22)<-.477?3:4
 const base=pale?.302:jail?.19:.166,step=pale?.424:(.91-base)/(count-1)
 const theta=Math.atan2(b-v,u-a)
 let last
 for(let i=0;i<=n;i++){
   const x=a+(u-a)*i/n,z=b+(v-b)*i/n,y=height(x,z)
   // Preserve the two draws from the layout stream per post.
   const twist=j(.22),lean=j(.04)
   const key=x.toFixed(2)+'/'+z.toFixed(2)
   const angle=theta+.37*twist
   const pitch=lean*.743
   const width=.151+.067*twist
   const tint=twist<-.132?0x8e7863:twist>.107?0x78644f:0x867668
   const stickHeight=h*(1.188+.031*twist),roll=.013*sin(i)
   const shoulder=new T.Matrix4().compose(new V(x,y+.442*h,z),new T.Quaternion().setFromEuler(new T.Euler(roll,angle,pitch)),new V(width,stickHeight,width*1.062))
   if(!cedarCorners.has(key)){
      put(cedarStake,x,y+.442*h,z,width,stickHeight,width*1.062,tint,roll,angle,pitch)
      cedarCorners.add(key)
   }
   const now=[x,z,y,shoulder,angle,roll,pitch]
   if(last){
     const [m,l,h0]=last,run=hypot(x-m,z-l),slope=Math.atan2(y-h0,run)
     for(let j=0;j<count;j++){
       const q=base+step*j
       const midY=.5*(h0+y)+h*q+Math.sin(7.3*j+i)*.0077
       const g=twist+Math.sin(i*11+j*9.184)*.378
       const color=cos(m*1.736+j*1.98)
       const tone=color>.728?0xae8c68:color<-.389?0x998360:0x998875
       const railW=(pale?.079:.093)+g*.013
       const railH=(pale?.097:.094)+g*.015
       // A tapered end goes into the post. The darker shoulder of the
       // mortise and a little iron at the pale are visible at arm's length.
       put(chestnutRail,(x+m)*.5,midY,(z+l)*.5,railH,(run-.017)/cos(slope),railW,tone,.006*g,theta,-HALF+slope)
       for(let side of [0,1]){
          const [,,floor,fit,yaw,r,p]=side?now:last
          const py=midY+(side?1:-1)*.5*(y-h0)
          const at=new V(side?-.493:.493,(py-floor-.442*h)/stickHeight,.009*g).applyMatrix4(fit)
          put(sawpit,at.x,at.y,at.z,.008,.089+.009*g,.076,0x3b2b21,r,yaw,p)
       }
     }
     if(pale)gardenPales(m,l,x,z,h,theta,i,lean,i+a*.56+b*1.33)
     if(solidFence)wall((x+m)*.5,(z+l)*.5,abs(x-m)+.126,abs(z-l)+.126,h)
   }
   last=now
 }
}
function finishHedges(){
 const keep=seed
 seed=178319
 for(let [x,z,t,s]of hedgeSites){
    for(let j=-1;j<=1;j++){
       const d=.693*j
       scatterBush(x+d*cos(t),z-d*sin(t),s*.951+j*.018)
    }
 }
 seed=keep
}
