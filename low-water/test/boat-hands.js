// The sailor who hails the pilot boat also slides a cup to Boston.
// Exercise the same arm twice. Measure the articulated fingers against
// the cup, the handle and the board in the moving boat's local frame.
window.tryTheHail=({hz=60,drop=false})=>{
 startSim()
 if(activity)endActivity()
 const a=beginPilot()
 const {ship,cox,pair}=a.art
 ship.visible=true
 const sleeve=testFigures.find(r=>r.group===cox).opts.sleeve
 let flex=0,elbowSpeed=0,speed=0,peak=0,bend=0
 const v=new V(),u=new V(),last=new V(),elbow=new V(),point=new V()
 const mug=a.art.service.cup
 const mesh=sleeve.mug.palm
 let handGeo
 mesh.traverse(o=>{if(o.isMesh&&(!handGeo||o.geometry.attributes.position.count>handGeo.geometry.attributes.position.count))handGeo=o})
 const T0=new T.Matrix4(),hit=new V(),s=new V(),Q=new T.Quaternion(),direct=new V(.049,-.011,.092),back=new V(.34,-.137,.941).normalize()
 const max=articulationCheck(mesh),when={}
 let fullRest=false,open=false
 let contact=0
 const high=(k,n,t)=>{if(max[k]==null||n>max[k]){max[k]=+n.toFixed(5);when[k]=+t.toFixed(4)}}
 const old=voiceId,at=voiceStart,t0=time
 for(let i=0;time-t0<10.21;i++){
    const dt=drop&&i%29===18?.067:1/hz
    time+=dt
    const t=time-t0
    voiceId=t<.29?null:t<2.219?'pHail':t<3.632?null:'pEasy'
    voiceStart=t0+(t>3.611?3.611:.29)
    a.step=6
    if(t>=5.7){
       a.step=10
       a.presenting=true
       voiceId=t>9.38?'seaTip':'pEat'
       voiceStart=t0+5.7
    }
    cox.rotation.y=.013
    pair.soldier(a,dt)
    if(a.step===10)a.art.service.tick(a,dt,()=>{})
    const {dest,shoulder,toHand:b,elbow:p}=sleeve
    const d=1.813
    const theta=v.subVectors(b,p).angleTo(u.subVectors(p,shoulder))*180/PI
    const roll=v.angleTo(u.subVectors(dest,b))*180/PI
    if(i){
       const a=p.distanceTo(elbow)*d/dt
       if(a>elbowSpeed){elbowSpeed=a;peak=t}
       speed=Math.max(speed,dest.distanceTo(last)*d/dt)
    }
    flex=Math.max(flex,theta);bend=Math.max(bend,roll)
    last.copy(dest);elbow.copy(p)
    handGeo.updateWorldMatrix(true,false)
    const relaxed=handGeo.morphTargetInfluences[0]
    if(t<.28&&relaxed>.995)fullRest=true
    if(t>1&&t<1.5&&relaxed<.005)open=true
    if(t>6.84&&t<8.618)high('curl',relaxed,t)
    if(i){
       high('rate',mesh.quaternion.angleTo(Q)/dt,t)
       high('finger',point.distanceTo(s.set(.011,.014,-.075).multiply(mesh.scale).applyQuaternion(mesh.quaternion).add(mesh.position))/dt,t)
    }
    point.set(.011,.014,-.075).multiply(mesh.scale).applyQuaternion(mesh.quaternion).add(mesh.position)
    Q.copy(mesh.quaternion)
    if(t>5.706&&t<9.26){
       mug.updateWorldMatrix(true,false)
       T0.copy(mug.matrixWorld).invert().multiply(handGeo.matrixWorld)
       const g=handGeo.geometry.attributes.position
       let least=1,wood=1,rim=1
       for(let k=0;k<g.count;k++){
          handGeo.getVertexPosition(k,hit)
          if(s.copy(hit).sub(direct).dot(back)>.007)continue
          hit.applyMatrix4(T0)
          let {x:u,y:h,z:v}=hit
          if(u>-.539&&u<.577&&v>-.235+.137-.204*a.cupSlide&&v<.235+.137-.204*a.cupSlide)
             wood=Math.min(wood,h)
          if(h<.124&&h>0)least=Math.min(least,hypot(u,v)-(h<.014?.046:h<.06?.044:.042))
          if(h<.119&&h>.028&&u>.035&&u<.086)rim=Math.min(rim,abs(v)-.0059)
       }
       high('inside',-least,t);high('handle',-rim,t);high('plane',-wood,t)
       if(a.cupSlide>.0001&&a.cupSlide<.9999){
          high('gap',least,t)
          contact++
       }
    }
 }
 voiceId=old;voiceStart=at
 endActivity()
 return {flex,elbowSpeed,speed,peak,bend,max,when,contact,fullRest,open}
}
