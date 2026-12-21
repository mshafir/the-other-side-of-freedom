
// Small tools by the wheel. The pin on the opposite side always remains
// reachable during the rebound. The flash is triggered by a good strike.
function swageTools(parent){
 const metal=new T.MeshStandardMaterial({color:0x413c39,metalness:.483,roughness:.491,
   normalMap:texture('fabric_leather_02nor_gl'),normalScale:new T.Vector2(.093,.093)})
 const hammer=groupAt(parent)
 const grip=tableArm(parent,'grip',true)
 const toPalm=new T.Quaternion(),stem=new V()
 const wrist=new V(),elbow=new V(),face=new V()
 const ash=surface('weathered_planks',0xc4965c)
 bit(hammer,vessel([[0,-.016],[.024,-.016],[.028,.014],[.031,.062],[.023,.239],[.021,.301],[.026,.373],[.027,.386],[.023,.401],[0,.402]],12),ash,0,0,-.061,1,.968,.923)
     .rotation.x=HALF
 bit(hammer,new RoundedBoxGeometry(.183,.061,.083,2,.008),metal,0,0,0,1,1,1)
 bit(hammer,new RoundedBoxGeometry(.048,.071,.09,2,.006),metal,-.104,0,0,1,1,1)
 bit(hammer,new RoundedBoxGeometry(.011,.068,.086,2,.004),0x8d8275,-.127,0,0,1,1,1,{metalness:.54,roughness:.37})
 bit(hammer,new RoundedBoxGeometry(.073,.045,.072,2,.008),metal,.105,0,0,1,1,1)
 bit(hammer,new RoundedBoxGeometry(.018,.029,.081,2,.005),metal,.147,0,0,1,1,1)
 bit(hammer,knobShape,0x83583a,0,0,-.045,.021,.016,.008)
 softSpot(parent,-.835,.213,.352,.586,.001,.53)
 const sparks=groupAt(parent)
 const sparksHot=new T.MeshBasicMaterial({color:0xffd367,toneMapped:false})
 const specks=new T.InstancedMesh(cube,sparksHot,22)
 specks.frustumCulled=false;sparks.add(specks)
 const blink=new T.Sprite(new T.SpriteMaterial({map:amberLight,color:0xffa42f,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 blink.scale.set(.521,.531,1)
 sparks.add(blink)
 // The hand is the pivot. Pick up the hammer on the first draw of the
 // bellows, carry it from pin to pin, and lay it down after the last one.
 const bench=new V(-.719,.134,.357),waiting=new V(-.527,.297,.424)
 const start=new V(),contactPoint=new V(),rest=new V(),axis=new V()
 const angles=new T.Euler(0,0,0,'YXZ'),pose=new T.Quaternion()
 const shelf=new T.Quaternion().setFromEuler(angles.set(.011,.478,.028))
 const ready=new T.Quaternion().setFromEuler(angles.set(.347,-.849,1.326))
 const source=new T.Quaternion(),edge=new T.Quaternion()
 const cradle=bit(parent,new RoundedBoxGeometry(.239,.095,.111,1,.009),ash,-.835,.047,.135,1,1,1)
 cradle.rotation.y=.107
 const edgeTurn=new T.Quaternion().setFromAxisAngle(new V(1,0,0),-HALF)
 let pickup=-100,loaded=false,down=0,last=-1,finish=false
 function strike(i,final){
    if(!loaded)take()
    start.copy(wrist)
    source.copy(hammer.quaternion)
    const u=-.143+.471*cos(PI*i/4),v=-.471*sin(PI*i/4)
    // The hammer goes round the rim. Turn the haft toward the
    // workman's left shoulder rather than reaching past the iron.
    const yaw=Math.atan2(-.465-u,.72-v)
    edge.setFromEuler(angles.set(-.096,yaw,HALF))
    // Work back from the leading edge of the head to the middle knuckles.
    contactPoint.set(.133,0,.251).applyQuaternion(edge).add(face.set(u,.199,v))
    down=clamp(.191+.177*start.distanceTo(contactPoint),.227,.345)
    finish=final
    last=i
    return down
 }
 function take(){
    if(loaded)return
    loaded=true;pickup=time;last=-1
 }
 function reset(){
    loaded=false;last=-1;finish=false
    wrist.copy(bench);hammer.quaternion.copy(shelf)
    hammer.position.copy(wrist).sub(axis.set(0,0,.251).applyQuaternion(shelf))
    grip.off();sparks.visible=false
 }
 function swings(i,elapsed){
   if(!loaded)return
   const contact=elapsed-down
   const picking=time-pickup
   const u=-.143+.471*cos(PI*i/4),v=-.471*sin(PI*i/4)
   sparks.visible=i>=0&&contact>=0&&contact<.232
   let on=1
   if(last<0){
      const lift=smooth((picking-.293)/.441)
      wrist.lerpVectors(bench,waiting,lift)
      wrist.y+=.069*sin(lift*PI)
      hammer.quaternion.slerpQuaternions(shelf,ready,lift)
      on=smooth(picking/.296)
   }else{
      const pass=smooth(elapsed/down)
      const cock=Math.sin(PI*pass)
      const bounce=smooth(contact/.161)
      const sink=smooth((contact+.004)/.064)
      wrist.lerpVectors(start,contactPoint,pass)
      wrist.y+=.079*cock-.059*sink+.154*bounce
      wrist.z+=.049*cock+.035*bounce
      hammer.quaternion.slerpQuaternions(source,edge,pass)
      hammer.rotateX(.552*cock+.293*bounce)
      const retreat=smooth((contact-(finish?.193:.27))/(finish?.517:.386))
      rest.copy(finish?bench:waiting)
      wrist.lerp(rest,retreat)
      wrist.y+=.083*sin(retreat*PI)
      hammer.quaternion.slerp(finish?shelf:ready,retreat)
      if(finish){
         on=1-smooth((contact-.711)/.286)
         if(on<=0){reset();return}
      }
   }
   hammer.position.copy(wrist).sub(axis.set(0,0,.251).applyQuaternion(hammer.quaternion))
   if(on<.02)grip.off()
   else{
      // A grasp is coaxial with the haft even during pickup and impact.
      // A separate roll about it keeps the knuckles above the hot band.
      pose.copy(hammer.quaternion).multiply(edgeTurn)
      const from=1-on
      rest.copy(wrist);rest.z+=.304*from;rest.x+=.274*from;rest.y+=.084*from
      // Turn about the shaft so the back of the left wrist faces
      // up towards the elbow while the steel face is turning down.
      elbow.set(-.382+.278*wrist.x,.549,.653)
      stem.set(-.143,.825,.459).applyQuaternion(toPalm.copy(pose).invert())
      const roll=Math.atan2(stem.x,stem.z)+Math.atan2(.34,.941)
      grip.show(rest,pose,0,0,elbow,null,roll)
   }
   if(sparks.visible){
      sparks.position.set(u,.173,v)
      blink.material.opacity=Math.max(0,.734-6.7*contact)
      for(let j=0;j<specks.count;j++){
         const t=Math.min(contact/.222,1)
         const r=.012+t*(.09+.168*abs(sin(j*27.43)))
         const X=cos(j*2.41),Z=sin(j*2.41)
         dummy.position.set(X*r,(.106+.109*cos(j*8.881))*sin(t*PI)-.093*t,Z*r)
         dummy.rotation.set(-.271+1.417*t,1.571-j*2.41,.338*cos(j*22.85))
         dummy.scale.set(.0026,.0027,.04*(1-t))
         dummy.updateMatrix();specks.setMatrixAt(j,dummy.matrix)
      }
      specks.instanceMatrix.needsUpdate=true
   }
 }
 reset()
 return Object.assign(swings,{strike,take,reset})
}
function smallBellows(parent){
 const b=groupAt(parent,.564,.055,.211)
 const leather=surface('fabric_leather_02',0x613522)
 leather.side=T.DoubleSide
 function outline(t){
    return [.212*sin(t*tau)*(.575-.368*cos(t*tau)),.181*(-cos(t*tau))]
 }
 const ring=new T.Shape()
 for(let j=0;j<=47;j++){
    const [u,v]=outline(j/47)
    if(j===0)ring.moveTo(u,v);else ring.lineTo(u,v)
 }
 ring.closePath()
 const plank=new T.ExtrudeGeometry(ring,{depth:.027,bevelThickness:.002,bevelSize:.003,bevelSegments:2})
 const top=groupAt(b),bottom=groupAt(b)
 for(let s of [0,1]){
    const half=s?top:bottom
    half.position.y=s?.128:0
    bit(half,plank,surface('old_planks_02',s?0xc5874f:0x986341),0,0,0,1,1,1).rotation.x=HALF
    bit(half,new RoundedBoxGeometry(.054,.031,.267,2,.013),surface('weathered_planks',0x754127),0,.013,.193,1,1,1)
    for(let z of [.107,.164])nail(half,0,.031,z,.009)
    for(let i=0;i<29;i++){
       const [x,z]=outline(i/29)
       bit(half,knobShape,0x463222,x*.916,.004,z*.938,.007,.004,.007)
    }
    joinStillLife(half)
 }
 skin(b,(u,v)=>{
    const [x,z]=outline(u),s=1-.123*abs(sin(PI*2*v))
    return [s*x,.133*v-.013,s*z]
 },48,18,leather,1,.283)
 railLine(b,t=>{const [x,z]=outline(t);return[x,.056,z]},.008,0x704633)
 bit(b,new T.CylinderGeometry(.013,.033,.164,20),0xa47542,0,.041,-.221,1,1,1,{metalness:.445}).rotation.x=-HALF
 b.rotation.y=.317
 softSpot(parent,.578,.241,.636,.694,.003,.761)
 return b
}
function quenchPan(parent){
 const tub=groupAt(parent,.628,.028,-.277)
 const lined=surface('old_planks_02',0x865028)
 const body=vessel([[0,0],[.153,0],[.187,.217],[.182,.231],[.168,.223],[.147,.056],[0,.026]],32)
 bit(tub,body,lined,0,0,0,1,1,1)
 for(let j=0;j<16;j++){
    const k=tau*j/16
    threadLine(tub,.154*cos(k),.004,.154*sin(k),.185*cos(k),.22,.185*sin(k),.003,0x402a1d)
 }
 for(let y of [.039,.185])loopAt(tub,0,y,0,.154+.15*y,.009,0x392f2b)
 for(let s of [-1,1])loopAt(tub,s*.181,.162,0,.032,.006,0x372719).rotation.set(0,HALF,0)
 const liquid=innerLiquid(tub,.164,.228,.058,0x314249,.144)
 const pour=quenchIron(parent,tub,liquid)
 softSpot(parent,.628,-.277,.61,.65,.003,.761)
 return pour
}
let boilPuff
function roomVapor(parent,u,y,z,w,rise,n=15){
 if(!boilPuff)boilPuff=painted((g,width,height)=>{
    const cloud=g.createRadialGradient(128,128,0,128,128,126)
    cloud.addColorStop(0,'#ffffff')
    cloud.addColorStop(.316,'#f4f1ef9e')
    cloud.addColorStop(.787,'#e3dfd726')
    cloud.addColorStop(1,'#ffffff00')
    g.fillStyle=cloud;g.fillRect(0,0,256,256)
 })
 const mist=groupAt(parent,u,y,z)
 const list=Array.from({length:n},(_,i)=>{
    const o=new T.Sprite(new T.SpriteMaterial({map:boilPuff,color:0xffeeda,transparent:true,depthWrite:false,opacity:.2}))
    mist.add(o)
    return o
 })
 return (t,power=1)=>{
    mist.visible=power>.001
    if(!mist.visible)return
    list.forEach((p,i)=>{
       const f=(t*.71+i*.618)%1,g=i*5.732+f*2
       const r=w*(.627+f+.233*cos(g*.481))
       p.position.set(w*(cos(g)*.32-.29*f),f*rise,.184*w*sin(g))
       p.scale.set(r,r*1.288,1)
       p.material.opacity=power*.22*Math.sin(f*Math.PI)
    })
 }
}

