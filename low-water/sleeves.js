
// Gather the fabric around the bending elbow. A single side of a
// photographed arm has no information about the cloth behind the wrist.
// Lay a new sleeve on the same shoulder, elbow and cuff as the hands.
function foldedSleeve(person,wool){
 const top={value:new V()},middle={value:new V()},end={value:new V()}
 const cloth=new T.MeshStandardMaterial({
   color:wool,roughness:.914,map:texture('rough_linenDiffuse'),
   normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.361,.361),
   vertexColors:true,side:T.DoubleSide
 })
 cloth.customProgramCacheKey=()=>'gathered-indigo'
 cloth.onBeforeCompile=g=>{
   Object.assign(g.uniforms,{shoulder:top,crook:middle,wrist:end})
   g.vertexShader=`
     uniform vec3 shoulder,crook,wrist;
     vec3 through(vec3 p,float f){
         vec3 a=mix(shoulder,crook,p.y*2.);
         vec3 b=mix(crook,wrist,2.*p.y-1.);
         vec3 axis=mix(a,b,f);
         vec3 u=normalize(crook-shoulder),v=normalize(wrist-crook);
         vec3 direction=normalize(mix(u,v,f));
         vec3 start=normalize(cross(u,vec3(.527,.541,.801)));
         vec3 side=start-direction*dot(direction,start);
         side=normalize(side+.001*cross(direction,vec3(.79,.368,.164)));
         vec3 outwards=cross(direction,side);
         return axis+side*p.x+outwards*p.z;
     }
   `+g.vertexShader
   g.vertexShader=g.vertexShader.replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      float flex=smoothstep(.327,.673,position.y);
      vec3 here=through(position,flex);
      vec3 v=vec3(position.x,.0,position.z);
      vec3 crossRound=normalize(through(position+.032*vec3(position.z,0.,-position.x),flex)-here);
      vec3 along=normalize(through(position+vec3(0.,.001,0.),smoothstep(.327,.673,position.y+.001))-here);
      objectNormal=normalize(cross(along,crossRound));
      objectNormal=normalize(objectNormal+normal.y*along*.711);
   `).replace('#include <begin_vertex>',`
      vec3 transformed=here;
   `)
 }
 const tuck=bit(person,knobShape,wool,0,0,0, .061,.069,.061,{
   roughness:.867,map:texture('rough_linenDiffuse'),
   normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.34,.32)})
 tuck.castShadow=false
 const o=skin(person,(a,t)=>{
   const phi=tau*a
   const gathered=smooth((t-.085)/.35)*(1-.743*smooth((t-.694)/.211))
   const gather=.042*sin(13*phi+t*4)+.051*cos(42*t+sin(3*phi))+.057*sin(14*t+phi)
   const crease=.041*cos(phi*7+2.47*t)+.064*sin(74*t+2.011*sin(phi*2-t))+.046*cos(6.*phi-14.*t)
   let cuff=smooth((t-.842)/.081),hem=smooth((t-.923)/.019)*(1-smooth((t-.978)/.013))
   let radius=.067-.021*t+.002*sin(3.77*t)
   radius-=.0093*cuff
   radius*=1.16+.19*smooth((t-.727)/.046)
   radius*=1+(gather+crease)*gathered+.026*sin(phi*3.+8.1*t)
   radius+=.0023*hem
   radius*=1-.471*smooth((t-.979)/.022)
   let cap=.592+.408*smooth(t/.182)
   return [cap*radius*cos(phi),-.037+t*1.044,cap*radius*sin(phi)]
 },43,75,cloth,.63,1.544)
 o.frustumCulled=false
 o.castShadow=false
 const paint=[]
 const p=o.geometry.attributes.position
 for(let i=0;i<p.count;i++){
    let t=p.getY(i),phi=Math.atan2(p.getZ(i),p.getX(i))
    const pleat=.06*cos(phi*4+.61*t)+.05*sin(63*t+sin(phi*3.27))
    const tone=.962+.089*sin(t*108.73+phi*2.)+pleat+.038*sin(t*167+phi*10)-.021*smooth((t-.783)/.181)
    const facing=(t>.737&&t<.936&&abs(t-.782)>.013)||t>.942
    const color=facing?(wool===0xe0b072?[.039,.116,.345]:[1.186,1.226,1.116]):[1.,1.,1.]
    paint.push(...color.map(v=>v*tone))
 }
 o.geometry.setAttribute('color',new T.Float32BufferAttribute(paint,3))
 return body=>{
    top.value.copy(body.top);middle.value.copy(body.elbow);end.value.copy(body.wrist)
    tuck.position.copy(body.top).lerp(middle.value,.059)
    tuck.scale.set(.081,.075,.088)
 }
}


// Violet's gown ends just below the bend of her arm. Fit over a
// narrower white shift and leave the working part of the arm free.
// CW 1983-227 and CW's Albany shift are references for the cut.
// Rotate a cross-section with the bones, then recompute surface normals
// so the little bunched edges catch light as she sets down the candle.
function fittedGownSleeve(person,arm,shoulder,wrist,s){
 const pieces=[]
 const indigo=new T.MeshStandardMaterial({color:0x3c5360,roughness:.865,
     map:texture('rough_linenDiffuse'),normalMap:texture('rough_linennor_gl'),
     normalScale:new T.Vector2(1.18,1.13),vertexColors:true,side:T.DoubleSide})
 const white=indigo.clone()
 white.color.set(0xe3d6c1)
 white.normalScale.set(.59,.61)
 const skinTone=new T.MeshStandardMaterial({color:0x5f3422,roughness:.609,vertexColors:true})
 skinTone.customProgramCacheKey=()=>'bare-wrist'
 skinTone.onBeforeCompile=g=>{
    g.vertexShader='varying vec2 pore;\n'+g.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n pore=uv;')
    g.fragmentShader=`
       varying vec2 pore;
       float dotOfColour(vec2 p){vec3 r=fract(vec3(p.xyx)*.1031);r+=dot(r,r.yzx+32.17);return fract((r.x+r.y)*r.z);}
       `+g.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 skinCell=pore*vec2(158.,114.);
       float speck=dotOfColour(floor(skinCell*2.4))+.471*dotOfColour(floor(skinCell));
       float crease=sin(skinCell.y*2.81+sin(skinCell.x*.268)+.246*sin(skinCell.x*2.011));
       float fold=smoothstep(.625,.885,pore.y);
       diffuseColor.rgb*=.811+.198*speck+.087*fold*crease;
       `)
 }
 function cut(material,m,n,around,down,measure){
    const colors=[]
    const o=skin(person,(u,v)=>{
       const a=-tau*u
       const [t,x,z,r,g=r,b=r]=measure(a,v)
       colors.push(r,g,b)
       return [x*cos(a),t,z*sin(a)]
    },m,n,material,around,down)
    o.frustumCulled=false
    const g=o.geometry
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.attributes.position.setUsage(T.DynamicDrawUsage)
    g.attributes.normal.setUsage(T.DynamicDrawUsage)
    const fabric=g.attributes.position.array.slice()
    pieces.push({g,fabric,m,bare:material===skinTone})
 }
 const seam=(a,angle,w)=>smooth((cos(a-angle)-1+w)/w)
 cut(indigo,72,72,.442,.39,(a,v)=>{
    const cap=Math.sqrt(Math.max(.003,1-(1-clamp(v/.259))**2))
    // The cap is set into the shoulder. Small gathers ease out at the
    // bicep, then stack in oblique wrinkles on the inside of the bend.
    const t=-.109+.719*v
    const bend=smooth((v-.394)/.451)
    const gather=Math.exp(-((v-.191)**2)/.022)
    const pinch=.9+.71*sin(a-.49*s)
    const pressed=Math.cos(39*v+.83*sin(a*2+3.5*v)+1.47*sin(a+.21))
    const folds=.0058*(1-smooth((v-.172)/.639))*sin(6*a+2*v+.62*sin(4*a+5*v))
      +.0031*sin(11*a-2.17*v+.44*cos(6*a))*gather+.00174*sin(17*a+3.4*v)*gather+.00162*cos(13*a+6*v+1.6*sin(2*a+4*v))+.00236*sin(6*a-14*v+1.26*sin(a+v))
      +(.0027*pressed+.00196*cos(73*v+1.44*cos(a+v))+.0024*sin(3*a-13.4*v))*bend*pinch
    const dart=seam(a,1.12*s+.387*sin(3*v+.9),.017)
    let r=(.0641-.0096*v+.00286*sin(PI*v)+folds-.0017*dart)*cap
    const edge=smooth((v-.927)/.06)
    const tone=.831+.094*sin(3*a-3.17*v)+folds*31+.076*sin(12*a-5*v)+.062*sin(14*a+3*v+2*sin(3*a))-.217*dart-.131*edge+.06*pressed*bend
    return [t,r,r*(.962+.077*gather),tone*.954,tone,tone*1.074]
 })
 // Rolled facing with a narrow line of backstitch and a turned under edge.
 cut(indigo,80,23,.431,.075,(a,v)=>{
    const wave=.008*sin(5*a)+.0063*cos(3*a-.014*s)+.0034*sin(12*a)
    const t=.504+v*.127+wave
    const roll=sin(v*PI)
    const edge=smooth((v-.906)/.092)
    const stitch=(1-smooth(abs(v-.827)/.046))*(.653+.347*sin(39*a+v))
    const fold=.0042*cos(8*a+v*.713)+.0028*sin(6*a-v*1.22)+.0015*cos(19*a+v*.91)
    const r=.0593+.0048*roll+fold+.00147*cos(v*13.4)+.0054*(1-v)-.012*edge
    const tone=.779+fold*25+.092*roll+.23*stitch-.272*edge
    return [t,r,r*.979,tone*.954,tone,tone*1.099]
 })
 cut(white,114,17,.392,.048,(a,v)=>{
    const edge=smooth((v-.847)/.151),lip=1-smooth(abs(v-.826)/.092)
    const t=.578+.099*v+.006*sin(5*a)+.0063*cos(3*a-.014*s)+.003*sin(10*a)
    const pleat=.0018*cos(17*a-.741*v)+.0023*sin(25*a+1.17*v)+.001*sin(36*a+1.714*v)
    const r=.0521+pleat+.0033*v+.00167*lip-.0113*edge
    const tone=.437+.407*smooth((v-.382)/.379)+pleat*32-.31*edge
    return [t,r,r*.926,tone]
 })
 cut(skinTone,48,45,1,1,(a,v)=>{
    // A flatter surface next to the ulna. Tendons and the two little
    // prominences either side of the wrist emerge as the forearm tapers.
    const t=.531+.545*v
    const vein=seam(a,.46+.36*sin(4*v+1.1),.021)*smooth((v-.201)/.29)
    const tendon=(seam(a,-.62+.26*v,.042)+seam(a,-.3+.31*v,.025))*smooth((v-.446)/.361)
    const bone=Math.exp(-((v-.818)**2)/.0028)*(.63+.32*cos(2*a+.357))
    const crease=Math.exp(-((v-.893-.007*sin(a))**2)/.00023)
    const radius= .0428+.0039*sin(5.57*v)-.0153*smooth((v-.276)/.596)-.0043*(1-smooth(v/.223))
    const shape=(.0014*cos(3*a+v*2.26)+.0025*sin(2*a+1.19*v-.142*s))*(1-.574*smooth((v-.442)/.358))
    const r=(radius+shape+.00066*vein+.00121*tendon+.0025*bone-.00056*crease)*(1-.779*smooth((v-.916)/.084))
    const tone=.907-.47*(1-smooth((v-.196)/.172))+.08*cos(a*2-2.28*v)+.076*sin(9*v-2*a)+.09*bone-.181*crease
    return [t,r*(1+.126*smooth((v-.613)/.227)),r*.939,tone-.093*vein,tone+.016*bone,tone+.063*v]
 })
 const top=new V(),middle=new V(),end=new V(),u=new V(),v=new V()
 const side=new V(),out=new V(),bend=new T.Quaternion(),twist=new T.Quaternion()
 const p=new V(),a=new V(),b=new V(),N=new V()
 const join=new V(),dir=new V(),flat=new V(),path=new V(),roll=new T.Quaternion()
 return (body,hand)=>{
    const m=arm.matrices.value
    top.copy(shoulder).applyMatrix4(m[0]).applyMatrix4(body.matrix)
    middle.copy(arm.elbow).applyMatrix4(body.matrix)
    end.copy(wrist).applyMatrix4(m[1]).applyMatrix4(body.matrix)
    // Fit the end of the forearm to the oval of the scanned wrist,
    // including its changing angle when she lets go of the candle.
    join.set(.049,-.011,.092).multiply(hand.scale).applyQuaternion(hand.quaternion).add(hand.position)
    dir.set(.34,-.137,.941).multiply(hand.scale).applyQuaternion(hand.quaternion).normalize().negate()
    flat.set(0,1,0).applyQuaternion(hand.quaternion)
    top.x+=s*.01
    top.z*=.518
    top.y+=.013
    u.subVectors(middle,top).normalize()
    v.subVectors(end,middle).normalize()
    side.set(1,0,0).addScaledVector(u,-u.x).normalize()
    out.crossVectors(side,u)
    bend.setFromUnitVectors(u,v)
    roll.setFromUnitVectors(v,dir)
    // Positions are local to her root. Avoid an entire second skinning
    // pass in the shadow shaders. Rings with a wavy hem share no frame.
    u.subVectors(middle,top)
    v.subVectors(end,middle)
    for(const {g,fabric,m,bare}of pieces){
       const {position,normal}=g.attributes
       let prev=Infinity
       for(let j=0,i=0;j<fabric.length;j+=3,i++){
          const x=fabric[j],t=fabric[j+1],z=fabric[j+2]
          if(t!==prev){
             prev=t
             const f=smooth((t-.347)/.306)
             p.copy(top).addScaledVector(u,(2*t)*(1-f)+f).addScaledVector(v,(2*t-1)*f)
             twist.identity().slerp(bend,f)
             a.copy(side).applyQuaternion(twist)
             b.copy(out).applyQuaternion(twist)
             if(bare&&t>.791){
                const f=smooth((t-.791)/.21)
                const endEase=smooth((t-.848)/.179)
                // Do not force the wrist tangent all the way up the arm.
                path.copy(join).addScaledVector(dir,(t-1)*.392)
                p.lerp(path,endEase)
                twist.identity().slerp(roll,f)
                a.applyQuaternion(twist)
                b.applyQuaternion(twist)
                const j=.083*f
                a.multiplyScalar(.974-j*2.34).addScaledVector(flat,j*2.72*a.dot(flat))
                b.multiplyScalar(.985-j*1.52).addScaledVector(flat,j*2.87*b.dot(flat))
             }
          }
          position.setXYZ(i,p.x+a.x*x+b.x*z,p.y+a.y*x+b.y*z,p.z+a.z*x+b.z*z)
       }
       position.needsUpdate=true
       g.computeVertexNormals()
       for(let i=0;i<normal.count;i+=m+1){
          N.fromBufferAttribute(normal,i).add(p.fromBufferAttribute(normal,i+m)).normalize()
          normal.setXYZ(i,N.x,N.y,N.z)
          normal.setXYZ(i+m,N.x,N.y,N.z)
       }
    }
 }
}

