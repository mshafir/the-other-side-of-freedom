// Hand-seamed coverings, tied over three timbers. The cloth pulls at the
// corners, settles between the rails and lifts at a partly loose back edge.
// Keep the moving hem and its texture in the same material.
function shadeCanvas(tone,selvedge,n){
 const cloth=surface('rough_linen')
 cloth.normalScale.setScalar(.815)
 cloth.side=T.DoubleSide;cloth.vertexColors=true
 cloth.customProgramCacheKey=()=> 'shade-cloth'
 cloth.onBeforeCompile=s=>{
   s.uniforms.sailClock=windClock
   s.uniforms.edge={value:new T.Color(selvedge)}
   s.uniforms.canvasColor={value:new T.Color(tone)}
   s.uniforms.stallId={value:n}
   s.vertexShader='uniform float sailClock,stallId;varying vec2 threadCount;varying vec3 groundPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      threadCount=uv;
      float span=position.x+.221*position.z;
      float loose=smoothstep(1.09,1.61,abs(position.z));
      float gust=sin(sailClock*2.163+stallId*4.752)+.37*sin(sailClock*4.185+stallId);
      float curl=sin(5.36*span+sin(3.8*span)+sailClock*3.034+stallId);
      transformed.z+=loose*(.032+.023*gust)*curl;
      transformed.y+=.034*loose*gust-.016*loose*curl;
      groundPoint=position;
    `)
   s.fragmentShader='uniform float stallId;uniform vec3 edge,canvasColor;varying vec2 threadCount;varying vec3 groundPoint;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float crossThread=threadCount.x+.003*cos(13.*threadCount.y);
      float roll=abs(fract(crossThread)-.5);
      float d=length(fwidth(threadCount));
      float seam=smoothstep(.462-d*.4,.498+d,roll);
      float fade=clamp(.72+.143*groundPoint.z+.102*sin(crossThread*1.215)+.034*sin(24.*groundPoint.z+sin(crossThread*18.)),.47,.999);
      vec3 shade=canvasColor;
      // Cut a narrow selvedge into the run, then patch one worn panel.
      float k=abs(fract(threadCount.x*.25)-.5);
      float tape=(1.-smoothstep(.006,.009+d*.25,abs(k-.472)))+.6*(1.-smoothstep(.0015,.003+d*.25,abs(k-.453)));
      float blue=stallId==1.||stallId==6.?1.:.37;
      shade=mix(shade,edge,min(.99,tape*blue)*(1.-smoothstep(.035,.191,d)));
      float patchSide=abs(groundPoint.x-.78*sin(4.7*stallId)-.21-.034*groundPoint.z);
      float sewn=abs(groundPoint.z-.617-.127*groundPoint.x);
      if(patchSide<.318&&sewn<.287){
        float trim=.572+.32*step(.305,patchSide)+.21*step(.271,sewn);
        shade*=vec3(1.064,1.,.887)*trim;
      }
      shade*=1.032-.383*seam-.196*pow(.5+.5*cos(28.*threadCount.x+groundPoint.z),7.);
      diffuseColor.rgb*=shade*(1.291+.632*fade);
    `)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      // Linen held between the eye and the sun still lets some light through.
      outgoingLight+=diffuseColor.rgb*(.053+.218*(1.-smoothstep(.17,1.23,groundPoint.y-1.91)));
      #include <opaque_fragment>
    `)
 }
 return cloth
}
function canopy(slot){
 const {u,v,w,y,frame,index:n}=slot
 const [kind,front,back,ridge,leg,tone,band,count]=frame
 if(kind==='rack'||kind==='shed')return
 const panels=[],canvas=shadeCanvas(tone,band,n)
 const size=(w+.55)/count,lean=kind==='lean',low=n===4
 const seed=n*13.717,drop=low?.103:n===1?.346:n===6?.152:.223
 const side=lean?-.194:.149
 // The undersides of the panels lie on the edge bars, not the tops of the posts.
 for(let i=0;i<count;i++){
   const strip=new T.PlaneGeometry(1,1,14,57)
   const p=strip.attributes.position,uv=strip.attributes.uv
   const col=[],shade=new T.Color(0xffffff)
   const loss=.921+.056*sin((i-.1)*8.17+seed)+.066*cos(i*5.73+71*seed)
   for(let k=0;k<p.count;k++){
     const t=uv.getX(k),j=i+t,a=(j-count*.5)*size,f=(1-uv.getY(k))*57
     const hem=smooth((f-48)/9),begin=smooth((7-f)/7)
     const b=(clamp(f,7,48)-27)*.0525
     const edge=smooth((abs(t-.5)-.417)*13.6)
     const l=sin(11.377*a+seed+sin(16.32*a)+.561*b)
     const leanout=.247+side*.15+.058*sin(a*3.48+seed)+l*.021
     const go=clamp((f-48)/9),backward=clamp((7-f)/7)
     const caught=smooth((abs(a)-1.751)*.956)
     let z=b+leanout*sin(go*1.457)-.358*sin(backward*1.467)
     const q=clamp(abs(b)/1.05)
     let h=ridge*(1-q)+(b<0?back:front)*q+.093
     h+=.0102*edge+.018*l*(.4+.6*sin(b*6.26)**2)
     h-=sin(q*PI)*(.105+.037*sin(a*2.363+seed)-.107*caught)
     h-=go**1.395*(drop+.058*l+.059*cos(a*1.971-seed))+.203*go
     h-=backward**1.541*(lean?.316:.224)+.14*backward
     h+=backward*.137*smooth((1.86-abs(a))*.746)
     z+=.036*hem*l-.028*begin*l
     if(q>.742){
        const rope=smooth((q-.742)*3.82)
        const corner=smooth((abs(a)-2.128)*2.731)
        const tied=Math.exp(-abs(abs(a)-w*.47)*11)
        h+=corner*.089-.119*tied*(go>.33?hem:begin)
        h+=rope*(.021*tied*cos(14.*b)+.025*sin(24.5*a+seed*3.)*(.2+.811*corner))
     }
     const fade=.971-.079*edge+.084*l-.086*hem-.182*begin-.127*caught
     shade.setScalar(loss*fade);col.push(shade.r,shade.g,shade.b)
     p.setXYZ(k,a+.019*sin(3.*z-.6*a+seed),h,z)
     uv.setXY(k,j,(57-f)*.0823)
   }
   strip.setAttribute("color",new T.Float32BufferAttribute(col,3))
   strip.computeVertexNormals();panels.push(strip)
 }
 const o=mesh(joinGeometry(panels),canvas)
 o.position.set(u,y+.152,v)
 o.castShadow=o.receiveShadow=true
 sceneryTiles.push({o,u,v,r:154})
 canopies.push(o)
}

// Split splints woven over the stakes of an oblong hamper. Make a rounded
// rectangle of uniform arclength so the spacing survives a turn at a corner.
function troughs(slot){
 const base=slot.table,panels=[]
 const a=.587,b=.288,c=.119,d=HALF*c,L=2*(a+b+d)
 const grain=surface('weathered_planks')
 grain.side=T.DoubleSide;grain.vertexColors=true
 function contour(u){
    let t=(u+2)*L*2%(2*L)
    const s=t<L?1:-1
    t%=L
    if(t<2*a)return [(t-a)*s,(b+c)*s,0,s]
    t-=2*a
    if(t<d)return [(a+c*sin(t/c))*s,(b+c*cos(t/c))*s,sin(t/c)*s,cos(t/c)*s]
    t-=d
    if(t<2*b)return [(a+c)*s,(b-t)*s,s,0]
    t-=2*b
    if(t<d)return [(a+c*cos(t/c))*s,-(b+c*sin(t/c))*s,cos(t/c)*s,-sin(t/c)*s]
    return [(a-(t-d))*s,-(b+c)*s,0,-s]
 }
 function mat(W,H,color,F,repeat){
    const g=new T.PlaneGeometry(1,1,W,H)
    const p=g.attributes.position,uv=g.attributes.uv
    const q=new Float32Array(p.count*3),C=new T.Color(color)
    for(let i=0;i<p.count;i++){
       const u=uv.getX(i),v=uv.getY(i),[a,b,h,k]=F(u,v)
       p.setXYZ(i,a,b,h);uv.setXY(i,u*repeat+.14,.17*v)
       C.clone().multiplyScalar(k).toArray(q,3*i)
    }
    g.computeVertexNormals()
    g.setAttribute('color',new T.BufferAttribute(q,3));panels.push(g)
 }
 let n=slot.index,wrap=68
 for(let k=0;k<3;k++){
   if(!slot.openwork[k])continue
   const x=slot.stock[k].center
   const phase=1.327*n+.847*k
   function spot(u,t,lift){
      const [m,h,f,j]=contour(u)
      const r=lift+.011*sin(t*2.19)-.046*(1-t)
      return [x+m+f*r,.937+.225*t+t*.009*cos(13.431*m+phase+17.37*h*t),.488+h+j*r]
   }
   mat(99,2,0x69472b,(u,t)=>[...spot(u,t,-.009),1.16],2.41)
   for(let i=0;i<wrap;i++){
     const tone=i%6===0?0xcd944f:0xb58758
     const factor=1.37+.173*sin(i*75.9+phase)
     mat(2,22,tone,(r,t)=>{
       const u=(i+(r-.5)*.748)/wrap
       const s=cos(i*PI+10*t*PI)
       return [...spot(u,t,-.006*s),factor*(.77+.219*sin(r*PI)-.212*s+.23*t)]
     },.064)
   }
   for(let j=0;j<10;j++){
     const multiplier=1.83+.226*cos(j*71.381+phase)
     mat(204,2,j%4===0?0xae7843:0xcd9c64,(u,f)=>{
       const t=(j+f*.961)/10
       const over=cos(u*wrap*PI+PI*j)
       return [...spot(u,t,.0049+.0081*over),multiplier*(.569+.179*sin(f*PI)+.149*over+.218*t)]
     },4.138)
   }
   // Twisted binding around each lip, two small handles stood away
   // from the heap. Never tuck a loop through the cloth on top.
   for(let t=0;t<=1;t++){
      mat(191,8,0xb08152,(u,f)=>{
         const r=(t?.019:.011)+.0019*sin(142.27*tau*u+f*tau)
         const [a,h,b]=spot(u,t,cos(f*tau)*r)
         return [a,h+r*sin(f*tau),b,(1.27+.254*t)*(1+.303*sin(tau*f))]
      },5.341)
   }
   for(let i of [-1,1]){
      let pts=[[-.127,.142],[-.121,.235],[-.071,.272],[.081,.268],[.117,.233],[.118,.146]]
      const h=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([z,y])=>new V(x+.713*i,.93+y,.481+z))),18,.012,6)
      panels.push(bunch(h,0xcf9759,0,0,0,1,1,1))
   }
 }
 if(panels.length){
    const o=mesh(joinGeometry(panels),grain,base)
    o.receiveShadow=o.castShadow=true
 }
}
