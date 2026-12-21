// Des Barres, The Atlantic Neptune, 1777, a view of the Navesink
// Highlands and Sandy Hook from the water. The captain's track is unknown.
// Relative heights are compressed into the last ring of the horizon mesh.
function viewOfTheHook(parent){
 const root=groupAt(parent),head=groupAt(root,-10,0,-273),sail=groupAt(root,0,0,-149)
 const mist=new T.Color(0xd1ab8c)
 const flat=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide,fog:false})
 const fade=(c,u)=>new T.Color(c).lerp(mist,u)
 let seed=6088
 const choose=()=>(seed=seed*16807%2147483647)/2147483647
 // Pack the miniature into one unlit draw for each independent motion.
 function silhouettes(group){
   let xyz=[],col=[]
   const basis=new T.Matrix4()
   group.updateWorldMatrix(true,true)
   basis.copy(group.matrixWorld).invert()
   const p=new V()
   group.traverse(o=>{
     if(!o.isMesh)return
     const m=new T.Matrix4().multiplyMatrices(basis,o.matrixWorld)
     const {attributes,index}=o.geometry
     const c=o.material.color
     for(let i=0;i<(index?.count??attributes.position.count);i++){
       const j=index?index.getX(i):i
       p.fromBufferAttribute(attributes.position,j).applyMatrix4(m)
       xyz.push(p.x,p.y,p.z);col.push(c.r,c.g,c.b)
     }
   })
   group.clear()
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
   const shade=flat(0xffffff)
   shade.vertexColors=true
   mesh(geometry,shade,group)
 }
 // Low spit, a broken double line of scrub and a bay. Vary the
 // tree crowns in silhouette at the scale visible through the glass.
 function bank(z,outline,base,high,ripple,step){
   const p=[],c=[],ix=[]
   const start=outline[0][0],end=outline.at(-1)[0]
   const n=Math.ceil((end-start)/step)
   for(let i=0,j=1;i<=n;i++){
      const x=start+(end-start)*i/n
      while(j<outline.length-1&&x>outline[j][0])j++
      const [a,h]=outline[j-1],[b,k]=outline[j]
      const f=1-abs(2*i/n-1)
      const m=smooth(Math.min(1,f*4.8))
      const noise=.39*sin(18.38*x)+.342*sin(9.672*x)+.326*sin(4.9*x)+.543*sin(x*2.017)+choose()-.539
      const y=h+(k-h)*smooth((x-a)/(b-a))+noise*ripple*m
      for(let [height,level] of [[-1.38,0],[.161,.13],[.618*y,.53],[y,1]]){
         const rgb=new T.Color(base).lerp(new T.Color(high),level*(.96+.134*noise)).lerp(mist,1-m)
         p.push(x,height,z+.077*sin(x*2.77));c.push(rgb.r,rgb.g,rgb.b)
      }
      if(i)for(let w=i*4;w<i*4+3;w++)ix.push(w-4,w,w+1,w-4,w+1,w-3)
   }
   const g=new T.BufferGeometry(),mat=flat(0xffffff)
   mat.vertexColors=true
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setIndex(ix)
   mesh(g,mat,root)
 }
 bank(-292,[[21,0],[37,2.5],[56,4],[71,6.3],[80,7.45],[90,6.9],[106,7.67],[127,5.312],[168,.1]],0xd0a98d,0xb48773,.133,.127)
 bank(-288,[[31,0],[42,1.003],[51,2.701],[58,3.719],[65,3.44],[76,4.88],[81,4.83],[93,3.184],[114,5.539],[156,0]],0xcea78b,0x9c7163,.154,.097)
 bank(-279,[[-26,-.1],[-18,.541],[-14,.617],[-3,1.03],[8,.754],[26,.652],[49,.231],[57,-.09]],0xbe957c,0x896358,.065,.078)
 const sand=flat(0xbd9178),umber=flat(0x83594d),nightfall=flat(0x966553)
 // Break up the edges into fine crowns and glimpses of sky.
 const copse=[0x976958,0xab806b,0x916355,0xa77962,0xc59b80,0xb38a72].map(flat)
 const ridge=new T.CircleGeometry(1,9)
 for(let i=0;i<202;i++){
   const t=choose(),x=2.7+t*42.116
   const h=(.34+choose()**2*2.623)*(.73+.151*sin(t*16)+.197*sin(t*33.88))
   const w=.191+h*(.095+.176*choose()),z=-8-choose()*3
   const bark=copse[choose()<.56?1:2]
   bit(head,cube,bark,x,.21+h*.477,z,.059,h,.083).rotation.z=.12*sin(i*3.08)
   const lean=.143*sin(t*223.11)
   for(let j=0;j<11;j++){
     const a=6.283*j/11
     const g=choose()*.341+.654
     const y=h*(.738+.329*sin(a)*g)
     const shade=copse[Math.floor(choose()*3)+(z<-9.52?2:0)]
     const k=.264+.289*choose()
     bit(head,ridge,shade,x+w*(.812*g*cos(a)+lean),.298+y,z+.099*choose(),w*k,k*h*.563,1).rotation.z=sin(a)*.34
     if(j%3===2)bit(head,ridge,shade,x+w*(1.181*cos(a)+lean),.398+h*(.742+.44*sin(a)),z+.104,w*.238,.109*h,1)
   }
 }
 // In feet. An octagon 29 ft across at the foot, 15 at the head.
 // Original iron lantern with a copper crown and oil lamps. No sweeping beam.
 const light=groupAt(head,0,.447,0)
 light.scale.setScalar(.048)
 const masonry=flat(0xb2866e),pale=flat(0xdcb088),tar=flat(0x60443c),lit=flat(0xffdf9c)
 const shaft=bit(light,new T.CylinderGeometry(7.5,14.5,88.4,8,1),masonry,0,44.2,0,1,1,1)
 shaft.rotation.y=PI/8
 skin(light,(u,v)=>{
   const f=(-3+2*u)*PI/8
   const r=14.5-7*v
   return [r*sin(f),88.4*v,r*cos(f)]
 },1,1,pale)
 for(let i=0;i<6;i++)bit(light,cube,i%2?tar:umber,0,11+13*i,12.697-.916*i,2.257,3.56,1)
 for(const [h,r,t,c] of [[86,8,1,umber],[88,9,2,tar],[90,6.1,2,nightfall],[94.5,5.24,7,lit],[98.4,6,.8,tar]])
  bit(light,new T.CylinderGeometry(r,r,t,12),c,0,h,0,1,1,1)
 for(let i=0;i<8;i++)bit(light,cube,tar,5.3*sin(PI*i/4),94.32,5.3*cos(PI*i/4),.451,7,.58)
 bit(light,new T.ConeGeometry(6.46,4.17,12),tar,0,100.64,0,1,1,1)
 bit(light,cube,tar,0,103,0,.53,3,.53)
 // A few low buildings and a defended enclosure, no modern keeper's house.
 for(let [x,z,w,r]of [[-1.09,-.1,.702,.448],[1.313,-.819,1.18,.611],[2.481,-.27,.747,.363],[5.119,-1.52,1.317,.46]]){
   bit(head,cube,masonry,x,.47,z,w,.617,.61)
   bit(head,new T.CylinderGeometry(.521,.521,w+.094,3),umber,x,.731,z,1,1,r*1.53).rotation.z=HALF
   bit(head,cube,umber,x+w*.269,.96,z,.116,.67,.161)
 }
 bit(head,cube,nightfall,.7,.38,1.18,6,.422,.127)
 for(let j=0;j<33;j++)bit(head,cube,umber,j*.184-2.291,.471,1.264,.123,.328+.27*choose(),.1)
 silhouettes(head)
 // Small two-masted vessel on a crossing course. Stern light travels with her.
 const hull=flat(0x704b43),canvas=flat(0xb48164),aft=flat(0xa3725d)
 const spar=(x,y,z,u,h,k,r=.022,col=hull)=>threadLine(sail,x,y,z,u,h,k,r,col)
 skin(sail,(u,v)=>[(u-.5)*(4.612+.914*v),v*(.646+.271*(u-.491)**2+.185*u**5)-.082,.519*sin(PI*u)*(1-(1-v)**2)],24,4,hull)
 spar(-2.433,.501,0,-4.41,1.176,0,.039)
 spar(-2.686,.608,.115,2.692,.738,.113,.051)
 bit(sail,cube,umber,1.976,.643,0,1.044,.371,.664)
 for(let q of [-1,1]){
    const x=q===1?.718:-1.024,h=q===1?5.166:4.382
    spar(x-.087,.319,0,x+.117,h,0,.056)
    for(let j=0;j<4;j++)spar(x-.177+.13*j,.671,.563,x+.08,h*.716,.083,.012)
    spar(x-.233,h*.698,0,x+.304,h*.696,.109,.051)
    spar(x+.058,h*.793,0,x+.16,h+.272,0,.028)
    spar(x-.236,h-.011,0,x+.261,h-.017,.102,.023)
    skin(sail,(u,v)=>[x+.149+u*.532,h+.09+v*.132-.173*u+.053*sin(4*u),.117],6,2,umber)
    spar(x,h-.194,0,x+.821,1,0)
    spar(x,h-.53,0,x-1.084,.617,.164)
    spar(x,h-.93,0,x+.761,.743,.16,.011)
    for(let j=0;j<3;j++){
       const height=h*[.334,.247,.144][j]
       const g=h*[.52,.803,.951][j], w=(1.681-.412*j)*(q===1?1:.843)
       spar(x-w*.58,g,-.257,x+w*.593,g,.246,.033)
       const panel=(u,v)=>[x+(u-.5)*w*(1.112-.217*v)+.06-.188*sin(v*PI),
         g-(1-v)*height+.144*sin(u*PI)*(1-v),.017+(.55*u-.27)+.407*sin(PI*v)*sin(u*PI)]
       const bounds=[0,.166,.872,1]
       for(let b=0;b<3;b++){
         const dye=b===0?flat(0xb98767):b===2?flat(0x925c4a):j===1?canvas:aft
         skin(sail,(u,v)=>panel(bounds[b]+(bounds[b+1]-bounds[b])*u,v),6,7,dye)
       }
       for(let k=0;k<7;k++)spar(...panel(k/7,0),...panel((k+1)/7,0),.012)
       for(let k=1;k<6;k++)skin(sail,(u,v)=>{const p=panel(k/6+.011*u,v);p[2]+=.026;return p},2,6,flat(0x956852))
    }
 }
 spar(-4.43,1.172,0,-1.016,4.297,0,.016)
 skin(sail,(u,v)=>[-4.009+2.781*(u+v-u*v),1.316+2.456*v-.314*u*(1-v),.266*sin(PI*u)*(1-v)],7,3,canvas)
 spar(.73,3.097,.413,2.413,2.773,.287)
 skin(sail,(u,v)=>[.77+1.537*u+.094*v,1.127+(1.895-.27*u)*v,.173+.221*sin(u*PI)],6,2,canvas)
 spar(-.975,4.271,0,.761,5.017,0,.013)
 spar(2.581,.721,0,2.517,1.266,0,.028)
 for(let j=0;j<7;j++)bit(sail,cube,aft,j*.62-1.874,.474-j*.013,.513,.122,.097,.035)
 for(let i=0;i<21;i++){
    const d=choose()*4
    bit(sail,handPlane,flat(fade(0xe8c9a6,choose())),d+1.889,.075*choose(),.192+choose(),.3+.981*choose(),.025+.059*choose(),1)
 }
 silhouettes(sail)
 function beacon(g,x,y,z,w){
   const b=groupAt(g,x,y,z)
   const flame=bit(b,knobShape,flat(0xfffce7),0,0,0,w*.146,w*.12,w*.146)
   flame.receiveShadow=flame.castShadow=false
   const halo=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false})
   const glow=bit(b,handPlane,halo,0,0,.013,w,w,1)
   glow.castShadow=glow.receiveShadow=false
   halo.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec2 wick;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwick=position.xy;')
      shader.fragmentShader='varying vec2 wick;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
       'float r=length(wick); outgoingLight=vec3(1.,.555,.147)*(.515*exp(-6.*r)+2.671*exp(-22.*r)); diffuseColor.a*=1.-smoothstep(.29,.5,r);\n#include <opaque_fragment>')
   }
   return b
 }
 const tower=beacon(head,0,.447+.048*94.574,.238,3.627)
 const stern=beacon(sail,2.604,1.118,.306,1.249)
 return {root,tower,stern,sail,set(a){
    root.visible=a.step<5
    if(!root.visible)return
    // Let the light move against the point even while the pilots are
    // talking. Its position is independent of where Boston aims the glass.
    // The small sail is running across our bow, then catches a steadier wind.
    const age=a.runAcross||0
    const from=a.crossFrom??5.917
    const speed=(from+5.24)/12.36
    const pull=.081*time
    sail.position.x=(a.crossFrom==null?approachingShip(a):from-speed*age)+.118*sin(pull)
    sail.position.y=-.075+.048*sin(time*1.17)
    sail.rotation.z=.017*sin(time*1.17+.849)
    for(let [b,k] of [[tower,1],[stern,2]]){
       const f=1+.039*sin(5.314*time*k)+.021*sin(9.316*time+k)
       b.scale.setScalar(f*(a.zoom?1:1.411))
    }
 }}
}

function approachingShip(a){
   if(!a.watchReady)return 5.917
   const age=Math.max(0,a.stay-a.watchAt)
   return 5.917-9.868*(1-Math.exp(-.0324*age))
}

// Boston has to step around the jib if he comes to the telescope on
// the port side. His hands settle on the rail, but looking stays live.
function takeFirstWatch(a){
   a.watchReady=true
   a.lifting={u:a.u,v:a.v,yaw: normTurn(.004-yaw),pitch:.008-pitch,progress:0}
   a.scanAge=0
   a.bearing=0
   a.focus=0
   a.dwell=0
   a.offWatch=0
   a.scanned=''
   a.watchAt=a.stay
   a.runAcross=0;a.earlyLight='';a.crossFrom=null
   impact(427)
   if(voiceId!=='pWatch')queue=queue.filter(k=>k!=='pWatch')
   converse('pGlass')
}
function liftToLight(a,dt){
   const r=a.lifting
   const initial=smooth((r.progress-.42)/.578)
   r.progress=Math.min(1,r.progress+dt*.778)
   const ease=smooth((r.progress-.42)/.578)
   // Cross in front of the mast, past the pins.
   const settled=smooth(clamp(ease*2.198-.395))
   a.u=r.u+(.384-r.u)*settled
   a.v=r.v+(-3.442-r.v)*Math.min(1,ease*1.372)
   yaw+=r.yaw*(ease-initial)
   pitch+=r.pitch*(ease-initial)
   if(ease>=1)delete a.lifting
}
function nightWatchReady(a,dt){
   if(!a.watchReady)return false
   const {tower,stern,sail}=a.art.offing
   const dir=C.getWorldDirection(new V())
   const degree=o=>dir.dot(o.getWorldPosition(new V()).sub(C.position).normalize())
   const towerView=degree(tower),sailView=degree(sail),lampView=degree(stern)
   const ready=a.zoom&&!a.lifting&&C.fov<18
   const lookAtTower=ready&&towerView>.9968
   const lookAtSail=ready&&Math.max(lampView,sailView)>.9971
   const both=lookAtTower&&lookAtSail
   const speaking=!!listening()
   if(a.crossFrom==null&&!speaking)a.crossFrom=approachingShip(a)
   if(a.crossFrom!=null)a.runAcross+=dt
   if(!a.scanned){
      const crossing=lookAtTower&&towerView>.9991||lookAtSail&&sailView>.9991
      a.focus=clamp(a.focus+(crossing?dt:-1.438*dt))
      // Hold a sighting while Boston or the other pilot is speaking.
      // Lowering the glass before they finish lets the player pass it up.
      const which=both?'pair':lookAtSail?'ship':lookAtTower?'tower':''
      if(speaking&&a.focus>.823&&ready&&which&&a.stay-a.watchAt>1.823)
         a.earlyLight||=which
      if(!a.zoom)a.earlyLight=''
      if(!speaking&&ready&&(a.earlyLight||a.focus>.38)){
         a.scanned=a.earlyLight||which
         if(a.scanned==='ship')converse('seaSail','seaSail2')
         else if(a.scanned==='pair')converse('seaTwo','seaTop')
         else if(a.scanned==='tower')converse('seaTower','seaCasks','seaBrits')
      }
   }
   if(a.scanned){
      a.scanAge+=dt
      a.bearing=both?a.bearing+dt:Math.max(0,a.bearing-.37*dt)
      if(a.scanned==='pair'&&a.scanAge>5.156&&a.runAcross<8.75&&!a.study&&a.zoom&&!listening()){
         a.study=true
         converse('seaStudy')
      }
      // Time to answer while a sail occupies the bearing formerly held
      // by the tower. The stern itself clears that bearing a few beats later.
      if(!a.pastLight&&a.bearing>1.186&&a.runAcross>10.576&&a.runAcross<15.96&&both&&!listening()){
         a.pastLight=true
         converse('seaLamp','seaPast','seaTable','seaMercy')
      }
      if(a.scanned!=='tower'&&a.pastLight&&!a.lamps&&lookAtTower&&towerView>.99952&&!listening()){
         a.dwell+=dt
         if(a.dwell>.668){
            a.lamps=true
            converse('seaTower','seaCasks','seaBrits')
         }
      }
   }
   if(listening())return false
   if(!a.zoom)return true
   a.offWatch+=dt
   if(a.pastLight)return a.lamps||a.offWatch>6.234
   return a.scanAge>17.21||a.offWatch>11.865
}

