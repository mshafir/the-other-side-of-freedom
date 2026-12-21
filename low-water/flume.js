
// Water below the strainer. The same waves move down the length of
// the trough and over the wheel. The shadow of each branch is removed
// as the blockage clears. In still water only the small ripples move.
const snagShade=Array.from({length:11},()=>new T.Vector4(17,17,19,19))
function flumeLight(swirl){
 return new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,
   uniforms:{clock:weatherClock,load:sluiceFlow,snow:{value:swirl?1:0},axis:solarAxis,
     sky:skyColour,snags:{value:snagShade}},
   vertexShader:`
   varying vec2 st; varying vec3 place,at;
   uniform float clock,load;
   void main(){
      vec3 p=position;st=uv;
      float phase=uv.y*(4.26+.21*sin(uv.x*7.21))-clock*(1.+5.*load);
      p.y+=(.002+.011*load)*sin(23.6*uv.x+.711*sin(2.*phase))*sin(phase);
      place=p;
      at=(modelMatrix*vec4(p,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`
   varying vec2 st; varying vec3 place,at;
   uniform float clock,load,snow; uniform vec3 axis,sky;
   uniform vec4 snags[11];
   float toss(vec2 p){
      vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
      h+=dot(h,h.yzx+33.33);
      return fract((h.x+h.y)*h.z);
   }
   float riffle(vec2 p){
      vec2 a=floor(p),b=fract(p);
      b=b*b*(3.-2.*b);
      vec2 g=vec2(1.,0.);
      return mix(mix(toss(a),toss(a+g.xy),b.x),mix(toss(a+g.yx),toss(a+g.xx),b.x),b.y);
   }
   void main(){
      float width=abs(st.x-.5)*2.;
      float edge=smoothstep(.77,1.,width);
      float d=length(cameraPosition-at);
      float on=clamp(.082+.918*load+.36*snow,0.,1.);
      vec2 q=vec2(1.912*st.x,st.y);
      float glide=clock*(.08+1.64*on);
      vec2 large=q-vec2(0.,.643*glide);
      vec2 rush=q-vec2(0.,glide);
      float a=riffle(large*vec2(4.2,2.77));
      float b=riffle(rush*vec2(13.1,3.74)+.92*a);
      float c=riffle(rush*vec2(29.,8.97)+1.61*b);
      float v=sin(rush.y*27.+c*3.+sin(24.*q.x-2.371*clock));
      vec2 slope=vec2(b-.5+.492*(c-.5),.431*(a-.5)+.211*v)*(1.49+on)*(.59+.44*on);
      if(d<18.){
        float f=riffle(37.4*rush+vec2(2.413*c,1.617*b));
        slope+=vec2(.291*f-.145,(f-.5)*.465)*(1.-smoothstep(8.,18.,d));
      }
      vec3 eye=normalize(cameraPosition-at);
      vec3 n=normalize(vec3(slope.x,1.,slope.y));
      float angle=clamp(dot(n,eye),0.,1.);
      float mirror=.048+.91*pow(1.-angle,3.83);
      vec3 r=reflect(-eye,n);
      float bank=clamp(.31+.348*width+abs(r.x)*.766-.511*r.y+.287*(a-.5),0.,1.);
      vec3 env=mix(.8*sky+.138,vec3(.156,.119,.067)*(.637+.54*c),bank);
      vec3 bed=mix(vec3(.084,.089,.059),vec3(.162,.157,.089),.41*a+.59*b);
      bed*=.94-.492*edge;
      vec3 col=mix(bed,env,mirror);
      col+=vec3(.096,.115,.107)*(.54+.39*c+.32*v);
      float glare=pow(clamp(dot(r,normalize(axis)),0.,1.),86.);
      col+=vec3(1.29,1.214,.93)*1.44*glare;
      float under=0.,fizz=0.;
      if(abs(place.z-16.2)<1.59&&d<24.){
         vec2 p=place.xz-vec2(.023,16.219);
         float gap=3.;
         for(int k=0;k<11;k++){
            vec4 ends=snags[k];
            vec2 e=ends.zw-ends.xy;
            vec2 s=p-ends.xy;
            gap=min(gap,length(s-e*clamp(dot(s,e)/max(.001,dot(e,e)),0.,1.)));
         }
         under=.87*(1.-smoothstep(.004,.137,gap));
         fizz=.513*(1.-smoothstep(.024,.073,gap));
      }
      vec2 flakes=rush*vec2(46.19,21.41)+vec2(a*2.3+b,c+v*.319);
      float head=smoothstep(.652,.904,.29*a+.39*c+.32*b);
      float foam=smoothstep(.77,1.171,riffle(flakes)*.73+.414*head+.162*edge+.184*b+.212*snow+.389*fizz);
      col*=1.-under;
      col=mix(col,vec3(.871,.884,.763),foam);
      gl_FragColor=vec4(col,.797+.151*mirror+.119*foam+.206*under-snow*(.42+.207*v));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
   }`
 })
}


// Vary the diameter and curve, leaving each limb close to the line used
// for picking. The ends should look broken instead of sawn and planed.
function driftBranch(where,j,r){
 const baseRadius=.043+.006*sin(6.923*j+.217)
 const taper=.413+.145*cos(3*j)
 const bark=surface('bark_willow',[0xc09677,0x997052,0xbfa182,0xc2a082,0x916c48][j%5])
 bark.normalScale.setScalar(1.164);bark.roughness=.52+.23*sin(j)
 bark.side=T.DoubleSide
 const wood=paintedPlank([0xd8b38b,0xb79466,0xe0bd8b,0xc9a77a][j%4])
 function spine(t){
    return [.022*sin(t*6.67+j*2.71)+.0067*sin(t*18.7+6*j),
            .011*sin(t*6.97+j*1.27)+.014*(t-.24)*cos(t*3.53+j),r*(2*t-1)]
 }
 const knots=[.164+.059*cos(j*7),.37+.044*sin(j*1.942),.684+.147*sin(j*19)]
 function mark(a,t){
    const k=a*tau
    let swell=0
    for(let n of knots)swell+=.32*Math.exp(-((n-t)**2)/.000747)
    const v=.978+.058*cos(9*k+t*5.117+j)+.071*sin(3*k-t*4+j)+.022*cos(15*k-t*7.812)
    let radius=baseRadius*(1-t*taper)*(v+swell)
    const [x,y,z]=spine(t)
    const fracture=(.013*cos(k*3+j)+.028*sin(k*8-j)+.007*sin(k*14+j)+.026*sin(k+j*2))*smooth((abs(.5-t)-.43)/.07)
    return [x+radius*cos(k),y+radius*sin(k),z+fracture]
 }
 skin(where,mark,28,57,bark,.743,r*2.723)
 for(let n of [0,1]){
    const p=spine(n)
    skin(where,(a,t)=>{
       let [x,y,z]=mark(a,n)
       return [p[0]+(x-p[0])*t,p[1]+(y-p[1])*t,p[2]+(z-p[2])*(.71+.29*t)*t+(2*n-1)*.009*(1-t)]
    },28,6,wood,.414,.176)
    const shard=stillLife(where)
    for(let k=0;k<(n?5:9);k++){
       const a=k/10+j*.21
       const start=mark(a,n)
       const end=mark(a+.047,n)
       const side=mark(a+.027,n?.922:.072)
       const far=mark(a+.021,n)
       far[2]+=(n?1:-1)*(.012+.037*abs(cos(43*k+j)))
       far[1]+=.0041*sin(j+68*k)
       for(let q of [[start,side,far],[side,end,far],[end,start,far]])
         shard.tri(...q,0xb18756,.85+.15*sin(k))
    }
    shard.end()
 }
 const off=stillLife(where)
 const green=[0x827c32,0xad8537,0x5a7435,0x758246,0x967b42,0x755632]
 const seed=(k)=>.5+.5*sin(9.513*j+31.313*k+Math.sqrt(k+3))
 function ash(p,q,width,colour){
    const d=new V(...q).sub(new V(...p)).normalize(),right=d.clone().cross(up)
    if(right.lengthSq()<.01)right.set(.94,0,.12)
    right.normalize()
    const across=right.clone().cross(d).normalize()
    const edge=(v,k,f)=>{
       const a=k*tau/9
       return v.map((x,i)=>x+f*width*(cos(a)*right.getComponent(i)+sin(a)*across.getComponent(i)))
    }
    for(let k=0;k<9;k++){
       const a=edge(p,k,1),b=edge(p,k+1,1),c=edge(q,k+1,.477),e=edge(q,k,.477)
       off.tri(a,b,c,colour,1-.183*sin(k*2.33))
       off.tri(c,e,a,colour,.938-.187*sin(k*2.33))
       off.tri(e,c,q,0xb88c58)
    }
 }
 function willow(tip,az,side,id){
    const n=Math.sin(az),d=Math.cos(az)
    const h=.123+.044*seed(id),w=.024+.018*seed(id+52),c=green[(j+id)%6]
    const form=(i,k)=>{
       const t=i/10
       const a=h*t,l=w*sin(t*PI)*(.73+.193*(i%2))*k
       return [tip[0]+n*a+d*l,tip[1]+.043*t+.014*side*sin(PI*t)-.462*abs(l),
               tip[2]+d*a-n*l]
    }
    for(let i=0;i<10;i++){
       const a=form(i,0),b=form(i+1,0)
       for(let k of [-1,1]){
          const r=form(i,k),e=form(i+1,k)
          const tilt=1.01+k*.163+.089*sin(id+i)
          off.tri(a,b,r,c,tilt);off.tri(b,r,e,c,tilt*.91)
       }
       if(i<7)off.tri(a,b,form(i+1,.071),0xe0bb6b,.95)
    }
 }
 for(let [i,n]of knots.entries()){
    const start=spine(n),s=(i+j)%2?1:-1
    const lean=.049+seed(i*7)*.134
    const end=[start[0]+lean*s,start[1]+.036+.036*seed(i),start[2]+.08+.114*seed(i+117)]
    ash(start,end,i===2?.014:.022,0x71513a)
    if((j*5+3*i)%4<2){
       const far=[end[0]+.038*s,end[1]+.063*seed(183+i),end[2]+.081]
       ash(end,far,.007,0x705129)
       willow(far,s*.343,s,i*7+1)
       willow(end,s*1.584,-s,i*7+2)
    }
 }
 off.end()
 return spine
}

// Water drips off the lifted end until the branch clears the catwalk.
function wetHands(where){
 const right=tableArm(where),left=tableArm(where,'grip',true)
 const hook=rakeForSnags(where,right)
 const arm=new V(),elbow=new V(),temp=new V()
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshStandardMaterial({color:0xe4d8be,roughness:.146,transparent:true,opacity:.57}),31)
 mesh.frustumCulled=false;where.add(mesh)
 let cut=null,point=.5,when=-10,blocked=false
 let lifting=-10
 function pick(o,time,along,miss){
    cut=o;point=along;when=time;blocked=miss
 }
 function reachGate(){
    lifting=time;cut=null;hook.reset()
 }
 function off(){
    right.off();left.off();mesh.visible=false
 }
 function reset(){
    off()
    cut=null;lifting=-10;hook.reset()
 }
 function animate(now,level,target=null){
    off()
    if(now-when>.577)cut=null
    if(!cut&&lifting<0){
       if(target)hook.move(target,1)
       else hook.reset()
       return
    }
    if(cut){
       const t=now-when
       const {part,spine}=cut
       const f=smooth(t/.186)*smooth((.577-t)/.246)
       part.localToWorld(arm.set(...spine(point)))
       where.worldToLocal(arm)
       hook.move(arm,f)
       mesh.visible=!blocked&&t>.192
       if(!mesh.visible)return
       for(let k=0;k<31;k++){
          const v=clamp((t-.164-.147*sin(k*6.71)**2)/.361)
          const a=(k*.2717)%1
          part.localToWorld(temp.set(...spine(a)));where.worldToLocal(temp)
          const h=temp.y-.025-1.131*v*v
          dummy.position.set(temp.x-.296*v*v,Math.max(.023,h),temp.z+.019*v*sin(k*5))
          const m=.0064*sin(PI*v)*smooth(h/.067)
          dummy.rotation.set(.13*sin(k),0,-.093)
          dummy.scale.set(m,m*2.24,m);dummy.updateMatrix();mesh.setMatrixAt(k,dummy.matrix)
       }
       mesh.instanceMatrix.needsUpdate=true
    }else if(lifting>0){
       const t=now-lifting
       let join=smooth(t/.332)*smooth((1.588-t)/.412)
       if(join<.001)return
       for(let s of [-1,1]){
          arm.set(s*(.116+.318*(1-join)),.441+.339*level-.189*(1-join),-.987+.702*(1-join))
          const hand=s===1?right:left
          hand.show(arm,-.487,.015*s,s*.025,elbow.set(s*.394,.282+.254*join,.417))
       }
    }
 }
 return {pick,off,animate,reset,reachGate}
}

// The miller's pole reaches a different place on the wood on every
// attempt. Keep the shaft on the line from the iron bend to the palm.
// A longer pole from the ferry lets Boston keep a foot on the lower rung.
function rakeForSnags(where,right){
 const rake=groupAt(where),grip=groupAt(rake)
 const ash=paintedPlank(0xba7c44),iron=workMetal(0x584837,.529)
 const socket=workMetal(0x826143,.455)
 const handle=bit(rake,vessel([[.015,.072],[.019,.11],[.023,.334],[.026,1.48],
    [.027,1.68],[.033,1.71],[.031,1.731],[0,1.727]],21),ash,0,0,0,1,1,1)
 bit(rake,vessel([[.003,-.104],[.011,-.082],[.016,.036],[.023,.148],
    [.029,.163],[.024,.193],[.021,.211]],16),iron,0,0,0,1,1,1)
 bit(rake,coinShape,socket,0,.16,0,.03,.029,.03)
 const curve=[[0,.071,0],[-.021,.013,0],[-.047,-.017,0],[-.087,-.022,.003],
     [-.121,.005,.003],[-.125,.043,.003],[-.118,.063,.005]]
 laidCord(rake,iron,curve,.0126,38)
 bit(rake,knobShape,iron,-.118,.063,.005,.014,.021,.014)
 for(let k of [-1,1])bit(rake,knobShape,socket,0,.131,k*.021,.008,.008,.005)
 for(let k=0;k<3;k++)loopAt(rake,0,.296+.013*k,0,.023,.006,0x773223)
 const wraps=[]
 for(let i=0;i<=173;i++){
    const t=i/173*tau*11
    wraps.push([.026*cos(t),.0012*i,.026*sin(t)])
 }
 woundLine(grip,wraps,.0077,174)
 const hand=new V(),outside=new V(),pole=new V(),side=new V(),knuckles=new V(),p=new V()
 const basis=new T.Matrix4(),angles=new T.Euler(0,0,0,'YXZ')
 const turn=new T.Quaternion(),support=new V(),previous=new V(),offset=new V(),lead=new V()
 let moved=-10
 function reset(){
    moved=-10
    rake.visible=!journey.kits.line
    rake.position.set(1.588,-.272,-1.012)
    rake.rotation.set(HALF,.044,.009)
    handle.scale.y=1
    grip.position.y=1.397
 }
 function sight(at,x,y,z){
    C.localToWorld(at.set(x,y,z))
    where.worldToLocal(at)
    return at
 }
 function move(point,f){
    const helpful=journey.kits.line
    const h=.302+.182*clamp(point.x,-.613,.689)
    const wrist=.278+.027*cos(f*PI)
    sight(hand,h+.205*(1-f),-wrist-.092+.164*f,helpful?-.382:-.492)
    sight(outside,h+.092,-.67,-.127)
    p.copy(point)
    p.x+=.824*(1-f)
    p.y+=.452*(1-f)
    p.z+=.323*(1-f)
    pole.subVectors(hand,p)
    // Keep the pole in the palm as the current takes a freed branch.
    // The elbow and the shaft sometimes line up. Carry the transverse
    // axis through that position instead of rolling the rake half a turn.
    const len=helpful?2.145:1.773
    const at=Math.max(.001,pole.length()),dt=time-moved
    const continuing=dt>=0&&dt<.196
    moved=time
    pole.multiplyScalar(1/at)
    knuckles.subVectors(outside,hand).normalize()
    side.crossVectors(pole,knuckles)
    if(continuing){
       previous.set(1,0,0).applyQuaternion(rake.quaternion)
       support.copy(previous).addScaledVector(pole,-previous.dot(pole))
       if(side.dot(support)<0)side.negate()
       side.addScaledVector(support,.526)
    }
    if(side.lengthSq()<.00001)side.set(1,0,0).addScaledVector(pole,-pole.x)
    side.normalize()
    knuckles.crossVectors(side,pole)
    turn.setFromRotationMatrix(basis.makeBasis(side,pole,knuckles))
    rake.visible=true
    if(continuing)rake.quaternion.rotateTowards(turn,dt*6.365)
    else rake.quaternion.copy(turn)
    const reach=clamp(at,.414,len-.124)
    // The hook releases when it passes Boston's elbow.
    offset.copy(p).addScaledVector(pole,reach)
    lead.subVectors(offset,hand).clampLength(0,.281)
    hand.add(lead).addScaledVector(side,.062)
    if(continuing){
       offset.subVectors(hand,right.hand.position).clampLength(0,3.821*dt)
       hand.copy(right.hand.position).add(offset)
    }
    pole.set(0,1,0).applyQuaternion(rake.quaternion)
    rake.position.copy(hand).addScaledVector(pole,-reach)
    handle.scale.y=len/1.73
    grip.position.y=len-.248
    angles.setFromQuaternion(rake.quaternion)
    right.show(hand,angles.x,angles.y,angles.z,outside,null,.031)
 }
 reset()
 return {reset,move,rake}
}

