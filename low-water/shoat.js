// The shoulder is buried in the body, the pastern has a different
// length fore and aft. Bend along the bone lengths, preserving the
// shape of each toe and letting the hock fold before the foot lifts.
function shoatLeg(g,coat,actor,s,fore){
 const skin=g.clone()
 const base=g.attributes.position.array,p=skin.attributes.position
 const soft=g.attributes.normal.array,n=skin.attributes.normal
 const u=s*(fore?78:72),v=fore?166:-185
 const o=bit(actor,skin,coat,u,0,v,1,1,1)
 skin.boundingSphere.radius+=143
 o.frustumCulled=false
 const shadow=softSpot(actor,u,v,128,183,6,.744)
 const count=p.count
 const weight=new Float32Array(count*4)
 for(let i=0;i<count;i++){
   const y=p.getY(i)
   weight[i*4]=smooth((344-y)/295)
   weight[i*4+1]=smooth((y-33)/75)*smooth((286-y)/114)
   weight[i*4+2]=smooth((y-46)/225)
   weight[i*4+3]=smooth((y-95)/181)*smooth((412-y)/120)
 }
 return function stride(at,lift,tilt,dy,step,turn,surface){
    const xx=(fore?-1:1)*tilt*31
    const reach=at+xx
    const hock=(fore?.572:-.608)*lift
    const forward=turn*step*61
    let footZ=v+reach+(fore?14:-15)
    const offset=surface(u+forward,footZ)
    shadow.position.set(u+forward,offset+6,footZ)
    shadow.material.opacity=.798-.0117*lift
    const angle=reach*.00331+lift*(fore?.00365:.0017)
    const cosA=cos(angle),sinA=sin(angle)
    for(let i=0;i<count;i++){
       const a=i*3,b=i*4
       const toe=weight[b],joint=weight[b+1],up=weight[b+2],lean=weight[b+3]
       const drift=fore?7:9
       p.array[a]=base[a]+lean*(s*7.1+turn*drift)+toe*forward
       p.array[a+1]=base[a+1]+up*dy+(1-up)*(lift+offset-2.5)+joint*(lift*.236-reach*reach*.00117)
       p.array[a+2]=base[a+2]+reach*toe+joint*hock
       n.array[a+1]=soft[a+1]*cosA+soft[a+2]*sinA
       n.array[a+2]=soft[a+2]*cosA-soft[a+1]*sinA
    }
    p.needsUpdate=n.needsUpdate=true
 }
}
function shoatEye(head,s){
 const socket=groupAt(head,84.834*s,8.33,82.06)
 socket.rotation.y=s*1.121
 socket.rotation.x=.047
 const rim=bit(socket,knobShape,0x44271e,0,0,0,19.71,10.85,7.6,{roughness:.652})
 const eye=bit(socket,knobShape,0x2c1408,0,-.3,1.2,12.44,7.83,9.713,{roughness:.143})
 const pupil=bit(socket,knobShape,0x0e0807,0,.47,8.9,6.42,5.179,2.648,{roughness:.093})
 const spark=bit(socket,knobShape,0x96a79c,-3.154,2.41,11.246,1.66,.821,.453)
 const light=bit(socket,knobShape,0xe9e1d9,-1.67,2.553,11.623,.661,.579,.479)
 const lid=groupAt(socket)
 const fold=new T.CatmullRomCurve3([new V(-18,-.4,2),new V(-11.54,5.7,6.24),new V(-2,7.258,7.49),new V(8.9,5.1,6.643),new V(17,-.62,2.1)])
 bit(lid,new T.TubeGeometry(fold,19,1.746,6),0x4d3529,0,0,0,1,1,1)
 return shut=>{
   eye.scale.y=7.83*(1-shut*.984)
   pupil.scale.y=5.179*(1-shut*.96)
   spark.visible=light.visible=shut<.53
   rim.scale.y=10.85-7.126*shut
   lid.position.set(0,-6.13*shut,3.073*shut)
 }
}
function buildShoat(root){
 let state=19181
 const pick=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296
 const next=readSkin(NETTLE,.02)
 const actor=groupAt(root),sway=groupAt(actor),nose=groupAt(sway,0,323,219)
 const crown=groupAt(nose,0,-12,82)
 actor.scale.setScalar(.00097)
 const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.806})
 const guard=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.757})
 const hairs=[]
 function fleece(where,skin,part,count){
    const mesh=bit(where,skin,coat,0,0,0,1,1,1)
    const bristles=bit(where,growCoat(skin,part,count,pick),guard,0,0,0,1,1,1)
    hairs.push(bristles);bristles.castShadow=false
    return mesh
 }
 const body=fleece(sway,next(),'bristles',87142)
 const head=fleece(crown,next(),'mask',34639)
 const eyes=[shoatEye(crown,-1),shoatEye(crown,1)]
 const pinna=next(),ears=[]
 for(let s of [-1,1]){
    const ear=groupAt(crown,s*72,59,-24)
    const side=groupAt(ear)
    side.scale.set(s*.983,1.126,1)
    fleece(side,pinna,'tuft',6986)
    ears.push(ear)
 }
 // Short irregular whiskers above and below the mouth. The eyes and
 // muzzle stay damp where the hog noses in earth.
 const whiskers=[],ink=[]
 for(let i=0;i<58;i++){
    const side=i%2?-1:1,z=161+47*pick(),y=-32-27*pick()
    let x=side*(39.8+2.74*pick())
    whiskers.push(x,y,z,x+side*(6+15*pick()),y-6-14*pick(),z-6+13*pick())
    const c=pick()*.159+.078
    ink.push(c*.361,c*.311,c*.184,c,c*.919,c*.616)
 }
 const brush=new T.BufferGeometry()
 brush.setAttribute('position',new T.Float32BufferAttribute(whiskers,3))
 brush.setAttribute('color',new T.Float32BufferAttribute(ink,3))
 const wire=new T.LineSegments(brush,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.259}))
 crown.add(wire);hairs.push(wire)
 for(let s of [-1,1]){
   const nostril=bit(crown,knobShape,0x261315,s*19,-23,203.5,9,13,8,{roughness:.49})
   nostril.rotation.z=s*.157
 }
 const front=next(),rear=next()
 const legs=[]
 for(let f of [true,false])for(let s of [-1,1])legs.push(shoatLeg(f?front:rear,coat,actor,s,f))
 const tail=groupAt(sway,0,383,-307)
 const tailPoints=[]
 for(let i=0;i<25;i++){
    const a=i*.346,t=i/24,r=47-23*t
    tailPoints.push(new V((1-cos(a))*r*.69-18*t,sin(a)*r+19*t,-i*4.33-.011*i*i))
 }
 const tailShape=new T.CatmullRomCurve3(tailPoints)
 bit(tail,new T.TubeGeometry(tailShape,61,6.83,10),0x683c28,0,0,0,1,1,1)
 const end=tailPoints.at(-1)
 bit(tail,knobShape,0x4f3025,end.x,end.y,end.z,7.74,11.336,7.212)
 const shade=softSpot(actor,0,-4,591,1021,8,.716)
 const footprint=softSpot(actor,0,357,333,433,8,.656)
 function surface(u,v){
    const a=root.rotation.y,h=actor.scale.x
    return (height(root.position.x+h*(u*cos(a)+v*sin(a)),root.position.z+h*(v*cos(a)-u*sin(a)))-root.position.y)/h
 }
 function move(t,cycle,pace,burrow,turn,d,alert,chew,headTurn=0){
    const step=smooth(pace*.814)
    const beat=sin(cycle),bob=cos(2*cycle)
    const look=burrow*Math.min(1,1-.471*step)
    const sniff=sin(t*8.416)+.177*sin(13*t)
    const bite=chew*(.631+.369*cos(18.2*t))
    const wobble=.031*step*beat+.017*sin(t*1.919)
    const dy=step*(7.586*bob-3)-9.877*look
    const tilt=.073*look+.023*step*bob
    sway.rotation.set(tilt,.031*beat*step,wobble,'YXZ')
    sway.position.set(4*step*beat,dy,0)
    body.scale.x=1+.018*sin(t*2.811)
    const rooting=Math.min(1.11,.958+sniff*.032-clamp(surface(0,354),-44,66)*.005)
    nose.rotation.set((.416-.327*alert)*(1-look)+rooting*look+sniff*.014+.033*step*bob-.035*bite,
       .317*turn+look*.237*sin(4.31*t)+.084*cos(t*2.312)+headTurn+.047*step*beat,
       .126*turn+.097*look*sin(t*3.9)+.019*sin(t*6.41),'YXZ')
    crown.position.z=82+sniff*2.549
    head.scale.y=1+.024*bite
    const close=Math.max(smooth((sin(2.36*t)-.985)/.015),smooth((sin(1.313*t+.56)-.998)/.002))
    for(let i=0;i<2;i++){
       const s=i?1:-1
       const flick=smooth((sin(t*2.027+s*1.18)-.863)/.137)*sin(31*t)
       ears[i].rotation.set(-.178+.198*alert+.082*step*bob+.101*flick,s*(.197+.183*turn+.162*flick),s*(- .491+.265*alert+.164*flick-.116*look))
       eyes[i](close)
    }
    tail.rotation.set(.213+.266*cos(t*3.42),.284*sin(t*9.53)+.172*step*beat,.162*sin(7.18*t))
    const dz=(surface(0,300)-surface(0,-300))/600,dx=(surface(300,0)-surface(-300,0))/600
    shade.rotation.set(-HALF-dz,0,dx,'ZXY')
    footprint.rotation.copy(shade.rotation)
    shade.position.y=8.5
    footprint.position.y=6+surface(0,357)
    footprint.material.opacity=.179+.538*look
    hairs.forEach(o=>o.visible=d<7.337)
    for(let i=0;i<4;i++){
       const f=i<2,sgn=i%2===0?-1:1
       const phi=(cycle+(f?0:PI+.486)+(sgn<0?PI:0))%tau/tau
       const touch=.616-.153*smooth((pace-1.12)*.783)
       const at=phi<touch?1-2*phi/touch:-cos(PI*(phi-touch)/(1-touch))
       const stride=step*(67.03+clamp(pace,0,2.72)*23.66)
       const lift=phi<touch?0:step*(43+22*step)*sin(PI*(phi-touch)/(1-touch))
       const roll=dy+sgn*wobble*82-(f?158:-182)*tilt
       legs[i](stride*at,lift,tilt,roll,step,turn,surface)
    }
 }
 return {actor,nose,crown,move}
}
