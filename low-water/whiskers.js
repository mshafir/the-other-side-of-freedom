function makeTabby(parent){
 let state=776
 const rnd=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296}
 const actor=groupAt(parent)
 actor.scale.setScalar(.001137)
 const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.93})
 const guard=new T.MeshStandardMaterial({vertexColors:true,roughness:.851,side:T.DoubleSide})
 const layers=[],next=readSkin(PELT),parts={}
 function add(shape,where,part,len){
    const m=bit(where,shape,coat,0,0,0,1,1,1)
    const g=growCoat(shape,part,len,rnd)
    const hair=bit(where,g,guard,0,0,0,1,1,1)
    hair.castShadow=false
    layers.push(hair)
    parts[part]=m
    return m
 }
 const torso=groupAt(actor),head=groupAt(torso,0,159,129),lip=groupAt(head,0,-14,15)
 head.scale.set(1.189,1.146,1.101)
 const inner=groupAt(lip,0,14,-15)
 const paw=groupAt(actor,-49,48,72),fore=groupAt(paw,49,-48,-72)
 add(next(),head,'face',33750)
 add(next(),inner,'chin',2811)
 const ears=[],eyes=[]
 const e=next(),fluff=growCoat(e,'ear',6213,rnd)
 for(let s of [-1,1]){
    const hinge=groupAt(head,32*s,29,1)
    hinge.scale.x=s
    bit(hinge,e,coat,-32,-29,-1,1,1,1)
    const fuzz=bit(hinge,fluff,guard,-32,-29,-1,1,1,1)
    fuzz.castShadow=false
    layers.push(fuzz)
    ears.push(hinge)
    eyes.push(catEye(head,s))
 }
 add(next(),torso,'body',42018)
 add(next(),fore,'paw',8442)
 const lipInside=bit(head,knobShape,0x39191b,0,-26,33,19.2,8.21,20)
 const tongue=bit(lip,knobShape,0xad5652,0,-12.2,29,7.42,2.24,11)
 const nose=groupAt(head,0,-14.716,61.133)
 const wing=bit(nose,knobShape,0x793c2f,0,.623,0,7.831,3.684,2.23)
 const tip=bit(nose,knobShape,0x7e372f,0,-1,.212,4.72,3.642,2.041)
 const roots=[],lines=[]
 const stripes=new T.LineBasicMaterial({color:0xffefdb,transparent:true,opacity:.169,depthWrite:false})
 for(let s of [-1,1]){
    const hole=bit(nose,knobShape,0x2d1b16,4.389*s,.221,1.597,2.141,.963,.821)
    hole.rotation.z=.273*s
    for(let i=0;i<11;i++){
      const j=i%4,k=Math.floor(i/4)
      let x=(5.152+2.775*j+1.72*rnd())*s,y=-18.512-.656*j-k*2.054+rnd(),z=61.22-abs(j-2)*.65-.154*k
      roots.push([x,y,z])
      const length=37.942+rnd()*16.42
      const a=new V(x,y,z-3.16)
      const r=i*.034+rnd()*.774-.438
      const b=new V(x+s*length*.518,y+3+r*7,z+4+18*rnd())
      const c=new V(x+s*length,y-21+r*31,z-2+20*rnd())
      const curve=new T.QuadraticBezierCurve3(a,b,c).getPoints(6)
      for(let m=0;m<6;m++)lines.push(curve[m],curve[m+1])
    }
    for(let j=0;j<2;j++){
       const arc=new T.QuadraticBezierCurve3(
         new V((24+j)*s,15,34),new V((34+2*j)*s,33,50),new V((39+4*j)*s,46-j*5,44)).getPoints(8)
       for(let i=0;i<8;i++)lines.push(arc[i],arc[i+1])
    }
 }
 const whiskers=new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),stripes)
 head.add(whiskers)
 const pore=new T.InstancedMesh(knobShape,new T.MeshStandardMaterial({color:0x614531}),roots.length)
 const frm=new T.Object3D()
 for(let j=0;j<roots.length;j++){
    frm.position.set(...roots[j]);frm.scale.set(.58,.593,1.06)
    frm.updateMatrix();pore.setMatrixAt(j,frm.matrix)
 }
 head.add(pore)
 const tail=groupAt(actor,-.6,13,-133)
 const tipPath=new T.CatmullRomCurve3([[0,48,-24],[-31,19,-70],[-92,11,-32],[-117,14,18],[-104,10,93],[-101,5,158],[-79,7,194]].map(q=>new V(...q)))
 const tube=new T.TubeGeometry(tipPath,68,15,14,false)
 const pos=tube.attributes.position,ink=[]
 for(let j=0;j<=68;j++){
   const t=j/68
   const p=tipPath.getPointAt(t)
   const scale=(1.07-.16*t)*(.996-.67*smooth((t-.944)/.056))
   for(let i=0;i<=14;i++){
      const m=j*15+i
      const color=new T.Color(0x94765c).lerp(new T.Color(0x281f1a),.448+.421*sin(t*54+.42*cos(i*1.4)))
      color.multiplyScalar(.84+.46*rnd())
      if(j>=64)color.multiplyScalar(.239)
      ink.push(color.r,color.g,color.b)
      const u=new V().fromBufferAttribute(pos,m).sub(p).multiplyScalar(scale).add(p)
      pos.setXYZ(m,u.x,u.y,u.z)
   }
 }
 tube.setAttribute('color',new T.Float32BufferAttribute(ink,3))
 bit(tail,tube,coat,0,0,0,1,1,1)
 const brush=bit(tail,growCoat(tube,'body',11039,rnd),guard,0,0,0,1,1,1)
 brush.castShadow=false;layers.push(brush)
 const warm=new V(),toe=new V(),nosePt=new V()
 function act(t,d,awake,reach,focus,meow,wash,squint=0){
    // Keep the shoulders grounded as the head stretches. A separate
    // forefoot can actually trap a bobbin on the boards.
    const breath=sin(t*2.137)
    const interest=clamp((awake-.26)*1.4)
    const sight=actor.worldToLocal(warm.copy(focus)).sub(head.position)
    const toward=Math.atan2(sight.x,sight.z)
    const tilt=clamp(Math.atan2(sight.y,hypot(sight.x,sight.z)),-.774,.892)
    const bend=sin(t*1.201)*.038
    const yawLook=clamp(normTurn(toward),-1.159,.617)
    const bearing=-.217*(1-interest)+yawLook*interest
    torso.scale.y=1+breath*.014-.053*(1-awake)
    head.position.set(-13+10*awake,135+45*awake+breath*1.08-15*reach,127-10*awake+14.7*reach)
    head.rotation.set(.355*(1-interest)-tilt*.721*interest+.0141*breath+.146*wash,
      bearing,bend+.036*(1-interest)-.113*reach,'YXZ')
    lip.rotation.x=.012+.29*meow+.121*wash
    tongue.position.z=29+10.71*wash
    tail.rotation.set(.024*cos(t*1.761),.075*interest+.041*sin(t*1.817),-.037*interest)
    paw.rotation.set(.087*reach-.669*sin(reach*PI),.046*reach,.109*reach,'YXZ')
    paw.position.set(-49-3.67*reach,48+8.082*reach,72+34.37*reach)
    for(let i=0;i<2;i++){
       const s=2*i-1,twitch=Math.pow(Math.max(.01,cos(t*2.07+i*.714)),37)
       ears[i].rotation.set(.114*twitch,-.17+.238*twitch+.139*s*bearing,-.34*(1-awake)-.24*twitch)
       eyes[i](clamp(awake-squint-.348*wash),clamp(normTurn(toward-bearing)*1.041,-.951,.951),tilt*.7,clamp(reach+.256))
    }
    for(let h of layers)h.visible=d<6
    whiskers.visible=pore.visible=d<5.831
    fore.localToWorld(toe.set(-37,21,195))
    nose.localToWorld(nosePt.set(0,0,2.4))
 }
 return {act,eye:head,nose:nosePt,actor,fore,toe,parts,ears,paw}
}
