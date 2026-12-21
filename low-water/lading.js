// Goods stored on the wharf and outside the joiner's. The footprints are
// unchanged. The player can judge the height of cover from the actual load.
const looseCord=new T.TorusGeometry(1,.051,5,39)
const packageRig=[],sawpit=new T.BoxGeometry(),baleSkin=new T.BoxGeometry(1,1,1,24,14,14)
const flourSack=fullBag(),bigHawser=riverCable(.0137,12)
{
 const bag=baleSkin
 const p=bag.attributes.position,uv=bag.attributes.uv
 for(let i=0;i<p.count;i++){
     let u=p.getX(i),y=p.getY(i),v=p.getZ(i)
     // Project the box onto a soft rectangular bundle. The broad faces
     // stay flat enough to stack, with a tucked fold at the two ends.
     const lp=2*(u**8+y**8+v**8)**.125
     u/=lp;y/=lp;v/=lp
     const end=smooth((abs(u)-.359)*6.91)
     const pinch=Math.exp(-((abs(u)-.29)**2)*612)
     const wrinkles=(.008*sin(34*y+41*u+12*v)+.007*sin(29*v-34*u-13*y))*(.4+end+.65*pinch)
     const taper=1+wrinkles-.022*end-.088*pinch
     const lip=abs(v)+abs(y-.039)
     const flap=Math.exp(-((lip-.364)**2)*216)*.015-.009*Math.exp(-((lip-.411)**2)*761)
     const seam=.006*Math.exp(-((y-.025)**2)*1734)
     u+=Math.sign(u)*end*(flap+seam-.028+.007*sin(38*v))
     y*=taper*1.029
     v*=taper
     p.setXYZ(i,u,y,v)
     uv.setXY(i,uv.getX(i)*1.33,uv.getY(i))
 }
 bag.computeVertexNormals()
}
const tiedBand=new T.TubeGeometry(new T.CatmullRomCurve3(
 Array.from({length:36},(_,k)=>{
    const a=tau*k/36,r=.471/(sin(a)**8+cos(a)**8)**.125
    return new V(.002*sin(3*a),1.027*r*sin(a),r*cos(a))
 }),true),36,.012,6,true)
const wrappingEnd=new T.TubeGeometry(new T.CatmullRomCurve3([
  [-.024,.033,-.018],[.04,-.006,-.03],[.023,-.071,-.018],[-.011,-.018,0],
  [.003,.049,.004],[.041,.053,-.013],[.025,.032,-.028],[.018,.014,-.043],
  [-.022,-.015,-.027],[-.061,-.024,-.039],[-.05,-.122,.008],[-.092,-.154,.028]
].map(k=>new V(...k))),28,.009,5)
function baleCover(){
 let m=surface('rough_linen',0xffdeb9)
 m.normalScale.set(.436,.436)
 m.side=T.DoubleSide
 m.customProgramCacheKey=()=>'ladingMark'
 m.onBeforeCompile=s=>{
   const decal='varying vec2 bill; varying float wharf;\n'
   s.uniforms.press={value:baleInk}
   s.vertexShader=decal+"varying vec3 bagCoord;\n"+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    bagCoord=position;
    wharf=1.-step(.048,abs(instanceMatrix[3].z-10.366));
    float k=floor(mod(abs(2.21*instanceMatrix[3].x+4.6*instanceMatrix[3].z),4.));
    bill=vec2(mod(k,2.),floor(k*.5));
   `)
   s.fragmentShader=decal+"uniform sampler2D press;varying vec3 bagCoord;\n"+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 pnt=abs(bagCoord);
     float fold=abs(pnt.z+abs(bagCoord.y-.039)-.39);
     float seam=smoothstep(.403,.467,pnt.x)*(1.-smoothstep(.002,.028,fold));
     seam=max(seam,(1.-smoothstep(.004,.021,abs(bagCoord.y-.025)))*smoothstep(.42,.468,pnt.x));
     float knot=.912+.053*cos(bagCoord.z*51.+bagCoord.y*29.);
     vec3 yarn=texture2D(map,vMapUv*vec2(.366,.431)).rgb;
     float fibre=cos(bagCoord.y*386.5+bagCoord.z*12.)*cos(bagCoord.x*916.+bagCoord.z*451.71);
     diffuseColor.rgb*=1.+fibre*.086*smoothstep(.377,.54,max(pnt.x,pnt.z));
     diffuseColor.rgb*=knot*1.24*(.78+.52*yarn);
     diffuseColor.rgb*=mix(.421,1.,smoothstep(-.529,-.09,bagCoord.y));
     diffuseColor.rgb*=mix(vec3(1.),vec3(.023,.012,.006),.291*seam);
     diffuseColor.rgb*=.561+.439*smoothstep(.01,.083,abs(pnt.x-.289));
     if(wharf>.5&&bagCoord.y>.22){
         vec2 bundleP=bagCoord.xz*vec2(1.811,1.3);
         float around=length(bundleP+vec2(.163,.067));
         float contact=abs(around-.434);
         float spread=1.-smoothstep(.069,.243,length(bundleP-vec2(.553,.263)));
         float darken=max(.15,.96-.41*(1.-smoothstep(.01,.191,contact))
            -.38*(1.-smoothstep(.233,.491,around))-.64*spread);
         diffuseColor.rgb*=mix(1.,darken,smoothstep(.22,.44,bagCoord.y));
     }
        float weft=sin(bagCoord.y*305.+yarn.g)*.058;
       vec2 p=vec2(sign(bagCoord.z)*bagCoord.x*2.65,bagCoord.y*1.731)+yarn.rg*.018+.482;
       if(abs(bagCoord.z)>.377&&max(abs(p.x-.5),abs(p.y-.5))<.49){
          float print=texture2D(press,.5*(p+bill)).a*(.918+weft-.188*yarn.r);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.198,.211,.164),print);
       }
    `)
 }
 return m
}
function bundle(u,y,v,w,h,d,tint){
  const twist=.072*(grainAt(u,v,y)-.5)
  const c=cos(twist),s=sin(twist),mid=y+h*.49
  put(baleSkin,u,mid,v,w,h,d,tint,0,twist)
  for(let sign of [-1,1]){
    for(let i=0;i<2;i++){
      const a=sign*w*(.283+i*.0127)
      put(tiedBand,u+a*c,mid,v-a*s,Math.min(w,.87),h,d,i?0xab8453:0x896342,0,twist)
    }
    const a=w*.289*sign,b=-.477*d
    const size=Math.min(1,h*1.844)
    for(let j of [-1,1]){
       put(wrappingEnd,u+a*c+j*b*s,mid+.066*sign,v+j*b*c-a*s,size,size,size,
        sign<0?0xac875a:0xb78d55,0,twist+(j>0?0:PI))
    }
  }
}
function flourBag(u,y,v,h,pale,t=0){
 y-=.013+abs(t)*.129
 let col=pale?0xdfcfb3:0xa89775
 put(flourSack,u,y+h*.469,v,h*.728,h,h*.64,col,0,u*5,t)
 // Twist the bindings with the sack, whose seam drifts to one side.
 const pose=new T.Quaternion().setFromEuler(new T.Euler(0,u*5,t))
 const spin=new T.Euler().setFromQuaternion(pose.clone().multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),HALF)))
 function neck(lift,side=0){
   return new V(.071*lift*.728,lift,(.061*lift+side)*.64).multiplyScalar(h).applyQuaternion(pose)
 }
 for(let i=0;i<4;i++){
    const p=neck(.369+i*.011),r=.129+i*.0021
    put(looseCord,u+p.x,y+h*.469+p.y,v+p.z,r*h*.728,r*h*.64,.121*h,0xb78c57,spin.x,spin.y,spin.z)
 }
 const knot=neck(.384,.126)
 put(wrappingEnd,u+knot.x,y+h*.469+knot.y,v+knot.z,.66*h,.722*h,.66*h,0xa88353,0,u*5,t)
}
function onScantlings(u,y,v,w,d){
 for(let k of [-1,0,1])put(cube,u+w*k*.416,y+.038,v,.138,.153,d+.03,0x684931)
 for(let k=0;k<6;k++)
    put(sawpit,u,y+.131,v+d*((k+.5)/6-.5),w,.07,d*.151,k%2?0xc89d73:0xaa8159,.006*sin(u),0,.004*cos(v))
}
function storeGoods(u,v,h,w){
 const y=height(u,v)
 const seed0=seed;seed=(Math.abs(u*72993+v*119943)+.61)|0
 const type=v===10.366?'cable':v===64||u===-4||u===3&&v===65?'sawn':u===9||u===-21?'box':w>2.6?'wagon':u===-9&&v===75?'sawn':v===75?'flour':u===-10&&v===74?'hoops':u===-12&&v===66?'bales':
  (v< -100?'sawn':(['box','sawn','bales','hoops','flour','box','cable'][Math.floor(rand()*7)]))
 if(type==='wagon'){
    packageRig.push(['wagon',u,v,h*1.18,.031,y])
    bundle(u+.37,y+1.132,v,1.359,.618,.868,0xcead79)
    flourBag(u-.646,y+1.125,v-.03,.714,1,.21)
 }else if(type==='sawn'){
    onScantlings(u,y,v,w,1.416)
    const n=Math.max(5,Math.ceil((h-.166)/.142)),dp=(h-.166)/n
    for(let k=0;k<n;k++){
      let width=1.37/4
      for(let i=0;i<4;i++)put(sawpit,u+j(.142),y+.166+dp*(k+.5),v+(i-1.5)*width,
       w+j(.18),dp*.91,width-.026,[0xc59469,0xb18355,0x846242,0xbb966e,0x9b7957][Math.floor(rand()*5)],j(.013),j(.053),j(.011))
    }
    for(let s of [-1,1]){
       let x=u+w*s*.287
       for(let n of [-1,1])put(finepost,x,y+h*.5,v+.70*n,.021,h,.023,0x977a50)
       put(finepost,x,y+h+.011,v,.021,1.413,.022,0x917453,Math.PI/2)
    }
    for(let k=0;k<4;k++)put(sawpit,u+j(.33),y+h+.027+k*.055,v+j(.51),w*.876,.053,.181,0xd4ac7d,j(.019),j(.39),j(.014))
 }else if(type==='bales'){
    onScantlings(u,y,v,w,1.48)
    const n=Math.ceil((h-.16)/.74),rows=(h-.15)/n
    for(let i=0;i<n;i++)for(let s of [-1,1])
      bundle(u+j(.071),y+.143+i*rows,v+.369*s,w,rows,.738,pick([0xb19a82,0xc5a671,0xd1c1a6,0xa99a82,0x96825d]))
 }else if(type==='hoops'){
    const lift=h>1.95?h*.5:Math.min(.924,h*.801)
    for(let k of [-1,1])for(let j of [-1,1]){
       const a=u+k*w*.251,b=v+j*.37
       packageRig.push(['cask',a,b,lift,u+v*j,y-.026])
       if(h>1.95)packageRig.push(['cask',a-.047,b+.018,lift,v+j,y+lift-.047])
    }
    if(h<1.95)bundle(u,y+lift-.054,v-.046,w*.87,h-lift+.071,1.26,0xae986f)
 }else if(type==='cable'){
    onScantlings(u,y,v,w,1.41)
    bundle(u,y+.155,v,w,.589,1.3,0xb5a88d)
    put(bigHawser,u-.163,y+.731,v-.067,1,1,1,0xc6ab87)
    flourBag(u+.55,y+.788,v+.26,h-.632,1,-.241)
 }else if(type==='flour'){
    onScantlings(u,y,v,w,1.434)
    bundle(u,y+.157,v,w,.567,1.37,0xc3b197)
    for(let i=0;i<3;i++)for(let n of [-1,1])
      flourBag(u+(i-1)*.324*w,y+.716,v+n*.328,h-.579+j(.123),rand()>.44,j(.279))
 }
 seed=seed0
 return type!=='box'
}


// A coil of cable as seen from Boston's side of the load. Wind one
// continuous length. Adjacent turns bear on one another, falling out on
// the left. The working end is tucked into the middle of the coil.
function riverCable(step,flutes){
 const rounds=10.476
 const e=(.41-rounds)*tau
 const pts=[]
 const last=new V()
 for(let k=0;k<=rounds*24;k++){
    const t=k/24,a=e+tau*t
    const low=smooth((t-.5)*.296)
    const fold=.012*cos(t*1.323+.217)
    const r=.422+.033*cos(3*a+.12*t)+.008*sin(a*9)+.012*sin(a*2+.233*t)+fold
    const u=.031*sin(t*.623)+r*cos(a)
    const v=-.021*cos(t*.841)+(r+.042)*sin(a)
    const h=Math.max(.0065,.022+.0442*t+.012*sin(3*a+1.3)+low*(.016*cos(a*3+t*.124)+.019*sin(a*2+t*.121)))
    pts.push(last.set(u,h,v).clone())
 }
 for(const p of [[-.364,.491,.199],[-.396,.467,.074],[-.324,.406,-.039],[-.18,.496,-.064],[-.04,.352,-.111],[.087,.113,-.168],[.182,.032,-.117],[.205,.025,.038],[.144,.026,.162]])pts.push(new V(...p))
 const path=new T.CatmullRomCurve3(pts)
 path.arcLengthDivisions=2222
 const total=path.getLength()
 const n=Math.ceil(total/step),xyz=[],idx=[],ink=[],shading=[]
 const f=new V(),right=new V(),normal=new V(),side=new V(),lump=new V(),base=new V()
 let prior=up
 for(let j=0;j<=n;j++){
    const t=j/n,h=total*t,axis=path.getTangentAt(t,f)
    path.getPointAt(t,base)
    right.crossVectors(prior,axis).normalize()
    normal.crossVectors(axis,right).normalize()
    prior=normal
    const foot=smooth((base.y-.004)*14),edge=smooth((base.y-.421)*13)
    const outside=Math.max(.01,hypot(base.x,base.z)),tip=smooth((h-total+.121)/.107)
    for(let i=0;i<=flutes;i++){
       const theta=tau*i/flutes
       const lay=theta*3-tau*h*11.39+.041*sin(h*17.9)
       const groove=(.5+.5*cos(lay))**1.714
       const radius=.02641*(1+.024*cos(11.7*h)-.137*groove)*(1-.119*tip)*(j===0||j===n?.031:1)
       side.copy(right).multiplyScalar(cos(theta)).addScaledVector(normal,sin(theta))
       lump.copy(base).addScaledVector(side,radius)
       xyz.push(lump.x,lump.y,lump.z)
       ink.push(-h*11.39/3,i*1.5/flutes)
       const out=(base.x*side.x+base.z*side.z)/outside
       const visible=.56+.257*out+.237*edge+.063*sin(h*2.43)
       const adjacent=1-(1-edge)*Math.max(0,side.y)**1.27*.691-(1-foot)*.376
       const ao=Math.max(.067,visible*adjacent*(1-.136*groove)*(.823+.141*side.y))
       shading.push(ao,ao*.926,ao*.748)
       if(i<flutes&&j<n){
          const k=j*(flutes+1)+i,w=k+flutes+1
          idx.push(k,k+1,w,w,k+1,w+1)
       }
    }
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(ink,2))
 g.setAttribute('color',new T.Float32BufferAttribute(shading,3))
 g.computeVertexNormals()
 return g
}

