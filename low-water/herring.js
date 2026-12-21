// A herring gull in metres. The shoulders, elbow and wrist follow a common
// beat. The primaries lag the wrist, and fold back alongside the tail when
// the feet settle on a pile. All birds share a single draw and vertex data.
function gullForm(){
 const p=[],tint=[],rest=[],joint=[],faces=[]
 const pale=0xe4e2d8,white=0xf6f3e8,pearl=0xadb4bc,ash=0x8b97a1,licorice=0x242631
 const bill=0xefaf3a,carmine=0xc3371f,rose=0xc89282
 function vertex(x,y,z,c,kind=0,a=0,b=0,at=[x,y,z],value=1){
   let col=new T.Color(c).multiplyScalar(value)
   tint.push(...col.toArray())
   joint.push(kind,a,b)
   rest.push(...at)
   p.push(x,y,z)
   return p.length/3-1
 }
 function pair(i,j,k,l,reverse){
   if(reverse)faces.push(k,j,i,k,l,j)
   else faces.push(i,j,k,j,l,k)
 }
 // Rings normal to the fore/aft axis. Each row gives position, vertical
 // centre, height radius and width radius.
 function loft(profile,N,material,kind=0,offset=0){
   let prev=-1
   for(let [k,[x,y,h,w,z=offset]]of profile.entries()){
      let row=p.length/3
      for(let j=0;j<N;j++){
         let a=j/N*tau,d=cos(a)
         let c=typeof material==='function'?material(x,d,k,j):material
         vertex(x,y+h*d,z+w*sin(a),c,kind,0,0,undefined,.841+.147*d+.019*sin(j*8.31+k))
         if(prev!==-1){
            let i=(j+1)%N
            pair(prev+j,prev+i,row+j,row+i)
         }
      }
      prev=row
   }
 }
 function globe(x,y,z,r,h,w,c,kind=1,n=11){
    const a=[]
    for(let j=0;j<=8;j++){
       const t=j/8*PI
       a.push([x-r*cos(t),y,h*sin(t),w*sin(t)])
    }
    loft(a,n,c,kind,z)
 }
 function cord(start,tip,r,R,col,kind=2){
    const n=6,top=new V(...tip),bottom=new V(...start)
    const dir=new V().subVectors(top,bottom).normalize()
    const base=new V(abs(dir.x)<.7?1:0,0,abs(dir.x)<.7?0:1).cross(dir).normalize()
    const aside=new V().crossVectors(dir,base)
    const from=p.length/3
    for(let j=0;j<n;j++){
       const a=j*tau/n,v=new V().addScaledVector(base,cos(a)).addScaledVector(aside,sin(a))
       vertex(...bottom.clone().addScaledVector(v,r).toArray(),col,kind)
       vertex(...top.clone().addScaledVector(v,R).toArray(),col,kind)
       const i=from+j*2,k=from+(j+1)%n*2
       pair(i,k,i+1,k+1)
    }
 }
 loft([[-.228,.231,0,0],[-.194,.226,.026,.023],[-.123,.211,.052,.052],
   [-.077,.215,.070,.072],[-.023,.21,.079,.076],[.041,.216,.086,.077],
   [.085,.229,.089,.071],[.118,.244,.078,.059],[.139,.263,.063,.046],[.155,.267,0,0]],
   24,(x,d)=>x<.071&&d>.473?ash:d<-.69?0xd0cfc8:pale)
 // Neck and crown blend under the jaw. The forward pivot is above the breast.
 loft([[.068,.269,.01,.009],[.08,.27,.02,.03],[.1,.267,.041,.048],
   [.113,.27,.053,.048],[.133,.272,.059,.049],[.15,.291,.059,.046],
   [.164,.315,.048,.041],[.177,.331,.032,.037],[.192,.329,.013,.014]],23,white,4)
 loft([[.112,.314,.009,.012],[.116,.323,.03,.026],[.126,.332,.04,.039],
    [.142,.338,.046,.045],[.163,.339,.05,.047],[.184,.338,.047,.045],
    [.203,.339,.04,.04],[.217,.335,.03,.03],[.223,.33,.022,.021],[.23,.332,.011,.012]],23,white,1)
 // Pale iris, red orbital skin and a short hood over the eye.
 for(let s of [-1,1]){
    globe(.189,.343,s*.042,.0093,.0093,.0031,0xab5732)
    globe(.189,.343,s*.044,.0077,.0078,.0027,0xe4ca7c)
    globe(.189,.343,s*.0457,.0046,.0049,.002,0x191614)
    globe(.19,.345,s*.0478,.0014,.0013,.0006,white,1,7)
    loft([[.16,.355,0,0],[.187,.353,.0054,.0046],[.204,.353,.002,.0034],[.212,.352,0,0]],8,pale,1,s*.041)
 }
 loft([[.21,.333,.011,.022],[.218,.33,.013,.019],[.235,.331,.01,.014],
   [.266,.33,.0086,.009],[.277,.331,.009,.0081],[.289,.327,.0088,.0069],[.296,.317,.0037,.0028],[.297,.312,0,0]],12,bill,1)
 loft([[.211,.314,.01,.017],[.235,.316,.005,.014],[.265,.315,.008,.01],
    [.273,.314,.009,.009],[.289,.318,.003,.0042],[.294,.32,0,0]],10,0xdd8c2a,1)
 for(let s of [-1,1]){
    globe(.274,.314,s*.008,.0063,.0061,.0022,carmine,1,8)
    globe(.24,.334,s*.013,.0058,.0013,.0017,0x4a3428,1,7)
 }
 // Tail feathers form a shallow fan, separate from the black tips folded above.
 for(let i=-5;i<=5;i++){
   const t=i/5,z=t*.033
   let prev
   for(let j=0;j<=6;j++){
      const r=j/6,h=.218+.026*r+.002*(5-abs(i))
      const X=-.067-.238*r+.014*r*abs(t)
      const mid=z*(1+.49*r),w=.012*(j===6?.386:1)
      const n=vertex(X,h,mid-w,j===6?pale:white,3,t,r)
      vertex(X,h,mid+w,j===6?pale:white,3,t,r)
      if(j)pair(prev,prev+1,n,n+1,true)
      prev=n
   }
 }
 for(let side of [-1,1]){
   const z=.031*side
   cord([-.019,.154,z],[-.049,.092,z],.0091,.0064,rose)
   cord([-.049,.092,z],[-.016,.01,z],.0067,.0048,rose)
   globe(-.049,.091,z,.008,.009,.007,0xb78271,2,8)
   for(let i=-1;i<=1;i++){
      cord([-.012,.009,z],[.043-.011*abs(i),.003,z+.021*i],.0041,.0024,rose)
      if(i> -1){
        let a=vertex(-.012,.006,z,rose,2)
        vertex(.035-.009*abs(i-1),.003,z+.019*(i-1),rose,2)
        vertex(.035-.009*abs(i),.003,z+.019*i,rose,2)
        faces.push(a,a+1,a+2)
      }
   }
 }
 // u goes from the root to the tip. v goes from leading to trailing edge.
 // The resting body is another shape of the same web of feathers.
 function plume(side,u,v,rise,c){
    const flared=smooth((u-.417)*1.963)
    const narrow=smooth((u-.751)*3.856)
    const w=.211-.062*u-.145*narrow
    const lead=.091-.055*sin(u*5.831)-.254*flared+.031*sin(u*12.24)
    const y=.252+.054*sin(u*3.81)+.028*sin(v*3.641)-.018*v+rise
    const x=lead-w*v
    const z=side*(.043+.672*u-.044*v*(1-u)-.173*Math.pow(u,7)*Math.max(0,v-.26))
    const taper=(1-.77*flared)*(1-.963*narrow)
    const restX=.117-.438*u-.149*v*(1-u)+.028*narrow*v
    const restY= .221+.063*sin(u*3.224+.221)-(.101-.062*flared)*v*(1-.661*narrow)+.055*u*u
    const bone=.021+.043*sin(u*3.34+.776)+.023*sin(v*2.79)+.008*cos(u*5.57)*v
    const restZ=(bone+.012*rise)*taper+.026*(1-taper)+rise
    return vertex(x,y,z,c,5,u,side,[restX,restY,side*restZ],.913+.075*sin(PI*v)+.044*cos(u*16))
 }
 for(let s of [-1,1]){
   for(let i=0;i<=21;i++){
      let u=i/21
      for(let j=0;j<7;j++){
         let n=plume(s,u,j/6,0,i>19?licorice:i>15?ash:j===0?0xbdc4c5:pearl)
         if(i&&j)pair(n-8,n-7,n-1,n,s<0)
      }
   }
   // Overlapping secondaries, primary fingers with white mirrors.
   for(let j=0;j<18;j++){
     const start=j/18,outer=j>10
     const len=outer?.248:.061
     for(let i=0;i<8;i++){
       const f=i/7
       let u=start*(1-len)+len*f
       const a=u*.986+.012
       const tip=outer?.38:.622
       for(let k=0;k<=2;k++){
         const b=Math.min(1,a+(k-1)*.038*(i===7?tip:.959))
         const c=outer?(i===7||j>15&&i===5?white:i<3?0x828e98:licorice):i>5?0xe2e0d8:j%4?0xa3acb8:0xb1bbbf
         let n=plume(s,b,.37+f*(.673+.046*sin(j*2.15)),.001+.0025*k,c)
         if(k&&i)pair(n-4,n-3,n-1,n,s<0)
       }
     }
   }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geom.setAttribute('pose',new T.Float32BufferAttribute(rest,3))
 geom.setAttribute('joint',new T.Float32BufferAttribute(joint,3))
 geom.setIndex(faces);geom.computeVertexNormals()
 return geom
}

function gullFlight(){
 const mat=new T.MeshStandardMaterial({roughness:.827,vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>'mantle-and-primaries'
 mat.onBeforeCompile=s=>{
   s.vertexShader=`
    varying vec4 plumage;
    varying float banded;
    attribute vec4 stroke;
    attribute vec3 joint, pose;
    attribute vec4 interest;
    mat2 turnWing(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
   `+s.vertexShader.replace('#include <beginnormal_vertex>',`
     #include <beginnormal_vertex>
     float flight=stroke.x;
     float open=stroke.y;
     float wing=joint.y;
     float elbow=.088+stroke.z;
     float hand=stroke.w;
     if(joint.x>4.5){
       float edge=clamp((.255+.097*sin(wing*2.513)-pose.y)*12.,.0,1.);
       vec3 rest=-normalize(vec3(.36*cos(wing*4.883+.372),.817-.946*edge,joint.z));
       float turn=elbow+hand*smoothstep(.334,.966,wing);
       objectNormal=mix(rest,mat3(1.,0.,0.,0.,cos(turn),-sin(turn)*joint.z,0.,sin(turn)*joint.z,cos(turn))*normal,open);
     }
    `).replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float k=joint.x;
     banded=step(length(instanceMatrix[0].xyz),.852);
     if(k==1.&&position.x>.218&&banded>.5){
       transformed.x-=.162*(position.x-.218);
       transformed.y+=(.324-position.y)*.116;
     }
     plumage=vec4(position,k);
     if(k>4.5){
       plumage=vec4(joint.y,position.x,pose.y,k+open);
       float side=joint.z;
       vec3 across=position-vec3(.024,.251,side*.041);
       vec2 leading=vec2(.363, .049);
       vec2 here=vec2(across.z*side,across.y);
       vec2 distal=turnWing(hand)*(here-leading)+leading;
       here=mix(here,distal,smoothstep(.341,.653,wing));
       here=turnWing(elbow)*here;
       vec3 tip=vec3(position.x-(1.-open)*.116,here.y+.251,side*(.041+here.x));
       transformed=mix(pose,tip,open);
       transformed.z+=side*(.131*(1.-abs(1.-2.*open)));
     }else if(k>2.5&&k<3.5){
       transformed.z+=joint.y*joint.z*flight*.068;
       transformed.y+=joint.z*interest.z;
     }else if(k>1.5&&k<2.5){
       vec3 upper=transformed-vec3(-.039,.148,0.);
       upper.xy=turnWing(-1.061*flight)*upper.xy;
       upper.x-=.023*flight;
       transformed=upper+vec3(-.039,.148,0.);
     }else if(k>.5){
       float w=k>3.5?smoothstep(.245,.329,position.y):1.;
       transformed-=vec3(.126,.289,0.);
       transformed.xy=turnWing(interest.y*w)*transformed.xy;
       transformed.xz=turnWing(interest.x*w)*transformed.xz;
       transformed+=vec3(.126,.289,0.);
       transformed+=w*vec3(.028*flight,interest.w-.053*flight,0.);
     }
     if(k<1.5||k>2.5)transformed.y+=interest.z*.43;
    `)
   s.fragmentShader="varying float banded;varying vec4 plumage;\n"+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float region=plumage.w;
     vec3 point=plumage.xyz;
     float vane=sin(612.7*point.x-325.31*point.y+49.41*point.z);
     float grain=fract(12613.9*sin(dot(floor(point*711.),vec3(.117,8.412,51.643))));
     float fleck=(grain-.49)*.113+.034*vane;
     if(banded>.5){
       if(region==2.)diffuseColor.rgb=vec3(.797,.492,.068);
       if(region==1.&&point.x>.219) {
          float band=1.-smoothstep(.006,.008,abs(point.x-.271));
          diffuseColor.rgb=mix(vec3(.841,.578,.073),vec3(.017,.016,.012),band);
       }
     }
     if(region>4.5){
        float leaf=fract(point.x*18.371+2.457*point.z+point.y);
        diffuseColor.rgb*=.964+.05*smoothstep(.03,.43,leaf)+.147*pow(leaf,7.)+fleck;
     }else if(region<1.5||abs(region-4.)<.5){
        diffuseColor.rgb*=1.+fleck*.61;
        float collar=1.-smoothstep(.25,.297,point.y);
        if(region>3.5)diffuseColor.rgb*=1.-max(0.,grain-.757)*.611*collar;
     }
   `).replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     if(plumage.w>4.5&&plumage.w<5.51) normal*=-faceDirection;
   `)
 }
 return mat
}
function pileBird(c,i){
 const {u,h,v,s}=c
 const yaw=HALF+s*.668
 const reach=8.6+3.45*Math.abs(sin(i*11.41))
 const high=7.31+3.03*cos(i*7.32)
 // Matching the previous and next knots at both ends of the holding
 // pattern makes a second orbit continuous in position and speed.
 const arc=[[0,high-.83,-28],[reach*.89,high,-22.18],[reach*.731,high-.916,-12.677]]
 const course=[[0,0,0],[.627,.845,-2.91],[-reach*.41,3.18,-15.781],...arc,
   [-.614,high-.42,-8.911],[-reach*.928,high+.64,-18.259],...arc,
   [2.827,1.861,-4.36],[.291,.3,-.752],[0,0,0]]
   .map(([x,y,z])=>new V(u+x*s,h+y,v+(u<700?z:-z)))
 const path=new T.CatmullRomCurve3(course)
 const patch=softSpot(S,u,v,.24,.199,h+.004,.849)
 patch.visible=false
 return {u,h,v,i,s,yaw,path,patch,ringed:i%3!==0,flying:-1,cool:-4,eye:0}
}
const gulls=(()=>{
 const geometry=gullForm()
 const max=42
 const stroke=new T.InstancedBufferAttribute(new Float32Array(4*max),4).setUsage(T.DynamicDrawUsage)
 const gaze=new T.InstancedBufferAttribute(new Float32Array(4*max),4).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('stroke',stroke)
 geometry.setAttribute('interest',gaze)
 const flight=new T.InstancedMesh(geometry,gullFlight(),max)
 flight.count=0;flight.frustumCulled=false
 flight.instanceMatrix.setUsage(T.DynamicDrawUsage)
 flight.receiveShadow=true
 S.add(flight)
 const watch=birdPosts.filter(p=>!p.n&&abs(p.u+19)>1.61&&
   (p.s<0||p.u>80&&p.u<240||p.u<-113)||p.n===1&&p.s<0&&p.u>203&&p.u<210).map(pileBird)
 let callX=0,callZ=0,callAt=-60,lastEvent=-30
 function flush(g){
    if(g.flying>=0)return
    g.flying=time
    if(time-lastEvent>1.58){
       lastEvent=time
       const pan=soundPlace(g.u,g.v)
       const distGain=1.-clamp(dist(g.u,g.v)/17)
       nearbyCue('gullLift','wings',2.81,.196*distGain,pan,1.112)
       if(g.ringed)nearbyCue('gull','gull',12.43,.182*distGain,pan,.919)
    }
 }
 function think(dt){
    if(room||night>.887||phase!==3&&(x< -320||x>421||z>21||z< -62))return
    for(let g of watch){
       const d=dist(g.u,g.v)
       if(g.flock)stirGulls(g,d)
       if(g.flying>=0){
          const age=time-g.flying
          if(age>=9*11.64/13&&age<9.5*11.64/13&&d<3.375)g.flying+=5*11.64/13
          if(age>11.64){
              g.flying=-1;g.yaw=-HALF-g.s*.381;g.cool=time+.611
          }
       }
       if(g.flying>=0||d>11.71)continue
       if(!g.flock&&g.ringed&&d<9.12&&time>callAt+7){
           callX=g.u;callZ=g.v;callAt=time
       }
       const approaching=activity?.kind==='landing'&&activity.step<=2&&activity.section===2
       const fast=keys.ShiftLeft||inSaddle()||rowTask?.v>1.36||approaching
       let anxious=approaching&&g.u>210&&g.u<212?10.671:fast?6.464:crouch?1.29:2.75
       let factor=g.i%3===2?1.086:.981
       if(!g.flock&&d<anxious*factor&&time>g.cool){
          flush(g)
          continue
       }
       let angle=Math.atan2(g.v-z,x-g.u)
       if(d<7.363)g.yaw+=clamp(normTurn(angle-g.yaw),-dt*.775,dt*.775)
       g.eye=clamp(normTurn(g.yaw-angle),-.94,.94)*smooth((9.67-d)/3)
    }
 }
 const matrix=new T.Object3D(),position=new V(),tangent=new V()
 function show(cam){
    const U=cam.position.x,V0=cam.position.z
    const t=started?time:coverTime
    flight.count=0
    const add=(u,y,v,heading,bank,pitch,scale,air,open,beat,wrist,eye,nod,lean,bob)=>{
       const i=flight.count
       if(i>=max)return
       matrix.position.set(u,y,v)
       matrix.rotation.set(bank,heading,pitch,'YZX')
       matrix.scale.setScalar(scale);matrix.updateMatrix()
       flight.setMatrixAt(i,matrix.matrix)
       stroke.setXYZW(i,air,open,beat,wrist)
       gaze.setXYZW(i,eye,nod,lean,bob)
       flight.count++
    }
    for(let g of watch){
       const {u,h,v,i,path}=g
       g.patch.visible=false
       if(night>.887||hypot(U-u,V0-v)>98)continue
       const offset=9.44*i+u
       const pulse=t*.783+offset
       let roll=sin(pulse*2.156)*.091
       const cruise=sin(t*2.13+offset)
       const scale=(g.ringed?.791:.981)+.043*sin(73.121*i)
       if(g.flying<0){
          const interest=.157*cos(pulse*2.331)+.371*sin(pulse*.658)+.248*sin(t*3.01+offset)
          const look=hypot(U-u,V0-v)<8?g.eye+interest*.161:interest
          const bob=.007*cos(pulse*3.61)+.003*cos(pulse*2.21)
          const bend=smooth((sin(pulse*.793)-.893)*13)
          g.patch.visible=!g.flock?.side
          add(u,h+.003,v,g.yaw,0,0,scale,0,0,0,0,look,roll-bend*.45,bob*.56,bob)
          continue
       }
       const duration=11.64
       const age=t-g.flying
       const a=clamp(age/duration)
       path.getPoint(a,position);path.getTangent(a,tangent)
       let heading=Math.atan2(-tangent.z,tangent.x)
       const dir=Math.asin(clamp(tangent.y,-1,1))
       const lift=smooth(age/.874)
       const land=smooth((duration-age)/1.102)
       const flare=smooth((duration-age)/.351)
       const strength=lift*land
       const amp=(.219+.781*smooth((cos(pulse*1.64)+.56)*1.19))
       const spike=sin(age*19.1)
       const opening=smooth(age/.238)*flare
       const xRoll=g.s*(-.409+.399*smooth((a-.484)*24)+.319*cos(a*12.71))*strength
       const pitch=dir*.893*strength+.168*(1-land)*opening
       const beat=cos(age*18.64-.384)*(.932-.746*strength+.38*amp)
       heading=g.yaw+normTurn(heading-g.yaw)*smooth(age/.497)
       add(position.x,position.y+.061*spike*strength,position.z,heading,xRoll,pitch,
            scale,strength,opening,beat,.365*sin(age*18.64-.604),.094*cruise,-.755*pitch,0,0)
    }
    const ocean=U< -800,low=U>710
    if(night<.856&&(ocean||V0<133&&(V0> -130||low))){
       const birds=ocean?3:low?5:24
       for(let n=0;n<birds;n++){
          const k=n%3,i=(n-k)/3
          const nested=i*.817+5.7
          const span=18+12*sin(i*4.684)+.663*k
          const speed=.287+.047*cos(i*1.437)
          const a=speed*t+3.676*i+k*.194+sin(n*.96+t*.176)*.193
          const u=(ocean?openSeaX:low?867+257*i:-261+87*i)+span*cos(a)+k*2.867
          const v=(ocean?openSeaZ:low?-96:-51)+(low?73:18)*sin(a)+8.733*cos(i*.668)+k*2.673
          if((u-U)**2+(v-V0)**2>194*194)continue
          const y=(ocean?13:10)+5.179*sin(a*1.476+nested)+.916*k
          const pitch=.147*cos(a*1.476+nested)
          const heading=Math.atan2(-cos(a)*18,-sin(a)*span)
          const strength=smooth((sin(a*3.044+1.834*i)+.03)*2.742)
          const j=t*17.653+n*17.074
          const bank=.262+.119*sin(a*2.923+i)
          add(u,y,v,heading,bank,pitch,(k?.771:.968)+.041*sin(n),1,1,.062+.537*strength*cos(j),.245*strength*sin(j-.52),.02,-.155,.008,0)
       }
    }
    fishThief(add,matrix,t)
    flight.visible=flight.count>0
    flight.instanceMatrix.needsUpdate=stroke.needsUpdate=gaze.needsUpdate=true
 }
 return {think,show,watch,flight,flush,pan:()=>time<callAt+11?soundPlace(callX,callZ):.821*sin(time*1.17)}
})()
