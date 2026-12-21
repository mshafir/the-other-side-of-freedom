
// A small board to keep the die on the table. Cannon runs here in decimetres,
// at a fixed clock. Read the high face directly off the settled orientation.
const boneFace=[3,4,5,2,6,1]
const dieHalf=.024
const throwX=.279,throwZ=.196,boardHigh=.029
const ivBoardX=-1.559,ivBoardZ=.053,ivHeight=.8525
function oldBone(scene){
 const geometry=new RoundedBoxGeometry(1,1,1,4,.087)
 const m=boneFace.map(n=>{
    const dye=painted((g,w,h)=>{
       const ground=g.createLinearGradient(0,h*.2,w,h)
       ground.addColorStop(0,'#dbbb7f')
       ground.addColorStop(.34,'#ead4a3');ground.addColorStop(.706,'#f1dcab')
       ground.addColorStop(1,'#bb965a')
       g.fillStyle=ground;g.fillRect(0,0,w,h)
       for(let i=0;i<488;i++){
          g.strokeStyle=i%3?'#743e1810':'#fff2d21f';g.lineWidth=1
          let a=grainAt(i,n)*w,b=grainAt(n,i)*h
          g.beginPath();g.moveTo(a,b)
          g.lineTo(a+sin(n)*17,b+65);g.stroke()
       }
       fleck(g,w,h,6385)
       let pips=n%2?[[0,0]]:[]
       if(n>=2)pips.push([-1,-1],[1,1])
       if(n>=4)pips.push([-1,1],[1,-1])
       if(n===6)pips.push([-1,0],[1,0])
       for(let [i,[a,b]]of pips.entries()){
          const x=w/2+a*w*.267+grainAt(n,i)*3.3,y=h/2+b*h*.269+grainAt(i,16)*3.1
          const r=n===1?.098*h:.074*h
          g.beginPath();g.arc(x,y,r*1.219,0,tau);g.strokeStyle='#78411c95';g.lineWidth=3.3;g.stroke()
          const ink=g.createRadialGradient(x-3,y+6,1,x,y,r)
          ink.addColorStop(0,'#3b2110');ink.addColorStop(.78,'#24140d');ink.addColorStop(1,'#6b431c')
          g.fillStyle=ink
          g.beginPath();g.arc(x,y,r,0,tau);g.fill()
       }
    },256,256)
    dye.anisotropy=8
    return windowLight(new T.MeshStandardMaterial({map:dye,bumpMap:dye,bumpScale:.00143,roughness:.557}),false)
 })
 const o=mesh(geometry,m,scene)
 o.castShadow=false;o.receiveShadow=true
 o.scale.setScalar(dieHalf*2)
 return o
}
function upperDie(q){
 const v=new V(0,1,0).applyQuaternion(q.clone().invert())
 const a=[v.x,-v.x,v.y,-v.y,v.z,-v.z]
 return [boneFace[a.indexOf(Math.max(...a))],Math.max(...a)]
}
function restDie(o,value=5){
 const dir=new V()
 let n=boneFace.indexOf(value)
 dir.setComponent(n>>1,n%2?-1:1)
 o.quaternion.setFromUnitVectors(dir,up)
 o.rotateOnWorldAxis(up,.316)
 o.position.set(-.026,boardHigh+dieHalf,.086)
}
function bones(cupSide,random=Math.random){
 const vec=Bowl.Vec3
 const world=new Bowl.World({gravity:new vec(0,-98.1,0),allowSleep:true})
 world.solver.iterations=15
 world.defaultContactMaterial.friction=.427
 world.defaultContactMaterial.restitution=.275
 // A fallen piece can strike the raised lip, flip and change the throw.
 function box(x,y,z,w,h,d){
   world.addBody(new Bowl.Body({type:Bowl.Body.STATIC,
     position:new vec(10*x,10*y,10*z),shape:new Bowl.Box(new vec(w*5,h*5,d*5))}))
 }
 box(0,-.031,0,.782,.062,.619)
 for(let s of [-1,1]){
    box(s*(throwX+.019),.016,0,.038,.034,throwZ*2+.067)
    box(0,.016,s*(throwZ+.018),throwX*2+.053,.034,.036)
 }
 const dir=cupSide?1:-1
 const body=new Bowl.Body({
   mass:.054,position:new vec(-.413+.85*random(),.864,.788*-dir),
   shape:new Bowl.Box(new vec(10*dieHalf,10*dieHalf,10*dieHalf)),
   velocity:new vec(-5.1+10.2*random(),1.5+random()*2.94,dir*(5.78+4.8*random())),
   angularVelocity:new vec(dir*(6+random()*22),-14+24*random(),-21+42*random()),
   angularDamping:.417,linearDamping:.201,sleepSpeedLimit:.17,sleepTimeLimit:.081
 })
 // Uniform on SO(3). Equal Euler intervals bias the polar faces.
 const mix=random(),i=tau*random(),j=tau*random()
 const a=Math.sqrt(1-mix),b=Math.sqrt(mix)
 body.quaternion.set(a*sin(i),a*cos(i),b*sin(j),b*cos(j))
 world.addBody(body)
 let last=-1,age=0,acc=0
 body.addEventListener('collide',e=>{
    const v=abs(e.contact.getImpactVelocityAlongNormal())
    if(age-last<.047||v<2.54)return
    last=age
    const volume=.011+clamp(v/16)*.075
    impact(767+368*cos(age*72),.002,volume,.044)
    impact(1174+531*sin(age*39),0,volume*.59,.041)
    rustle(2643,.019,volume,.001,body.position.x*.089)
 })
 // The throw is sampled before either player lifts the die. The wrist
 // ends at the start of this exact trajectory. Unwind the difference
 // between the grip and the sampled tumble during the first free spin,
 // before it hits the tray. The rigid body and the score are unchanged.
 const offset=new T.Quaternion(),turn=new T.Quaternion(),free=new T.Quaternion()
 step.origin=new V(body.position.x*.1,boardHigh+body.position.y*.1,body.position.z*.1)
 step.release=mesh=>{
    const q=body.quaternion
    offset.set(q.x,q.y,q.z,q.w).invert().multiply(mesh.quaternion)
 }
 return step
 function step(mesh,dt){
    const pos=body.position,q=body.quaternion
    acc+=Math.min(dt,.114)
    while(acc>=1/180){
       acc-=1/180;age+=1/180;world.step(1/180)
    }
    mesh.position.set(pos.x*.1,boardHigh+pos.y*.1,pos.z*.1)
    mesh.quaternion.copy(q)
    if(age<.093){
       const u=age/.093
       mesh.quaternion.multiply(turn.copy(offset).slerp(free,u*u*(3-2*u)))
    }
    if(pos.y<-.6||abs(pos.z)>throwZ*10||abs(pos.x)>throwX*10)return -1
    if(body.sleepState===Bowl.Body.SLEEPING||age>1.626){
       let [n,high]=upperDie(mesh.quaternion)
       if(high<.985||pos.y>dieHalf*11.1)return -1
       return n
    }
    return 0
 }
}
