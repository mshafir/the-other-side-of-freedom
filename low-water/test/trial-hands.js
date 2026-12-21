// Traverse both ends of the tiller, heel over, go slack and bail to the
// final drop. The trial boat has its own coordinate frame. A fast tack is
// not an arm movement. Measure the wrist relative to the moving deck.
window.tryWorkingSail=({hz=60,still=false,short=false,drop=false})=>{
   startSim()
   if(activity)endActivity()
   const t=tale('sail')
   const original=prefs.still,plug=journey.kits.cork
   journey.kits.cork=short
   prefs.still=+still
   t.stage=2;t.pumped=false;t.leg=0
   trySail(t)
   const a=activity,{line,crest,shipEye}=workAtSea
   const {bucket,hull,grip}=daysail
   const arms=[line.sheet,line.helm].map(g=>testHands.find(r=>r.hand===g))
   const old=[new T.Quaternion(),new T.Quaternion()],hand=[new V(),new V()]
   const aim=new T.Quaternion(),unroll=new T.Quaternion(),deck=new T.Matrix4()
   const here=new V(),angle=new T.Quaternion()
   const water=new V(),mark=new V(),pitchLast=new T.Quaternion(),prev=new V()
   const data={},which={},where={}
   const peak=(key,value)=>{
      if(!Number.isFinite(value))throw Error(key+' invalid at '+time)
      if(data[key]==null||value>data[key]){
        data[key]=value
        which[key]=[time-base,a.pouring?time-a.drip:-1,a.angle].map(x=>+x.toFixed(3))
      }
   }
   const base=time
   let frames=0,count=0,queue=false,under=0,submerged=0,returned=0
   for(let k=0;k<24*hz&&time-base<22;k++){
      const dt=drop&&k%23===19?.067:1/hz
      time+=dt
      const q=time-base
      keys=q>=6?{}:{KeyW:q<3,KeyS:q>=3,KeyA:q<1.753,KeyD:q>2&&q<5}
      if(!queue&&q>=6){
         queue=true;a.spill=1;a.alarm=time;a.bail=0
      }
      if(a.spill!==1&&queue)returned+=dt
      x=28;z=-51
      const turn=smooth((q-5.18)/.778)
      if(!queue){
         yaw=a.angle+.21*turn
         pitch=-.684*turn+(-.739+.324*sin(q*1.61))*(1-turn)
      }
      action=null
      a.tick(dt)
      dressFingers(S)
      hull.updateWorldMatrix(true,false)
      deck.copy(hull.matrixWorld).invert()
      unroll.copy(hull.quaternion).invert()
      const arm=crewAtSea.gear.hands[0]
      peak('shroud',1680*arm.dest.distanceTo(arm.contact))
      angle.multiplyQuaternions(unroll,C.quaternion)
      if(frames){
        peak('gaze',angle.angleTo(pitchLast)/dt)
        peak('dolly',shipEye.distanceTo(prev)/dt)
      }
      prev.copy(shipEye);pitchLast.copy(angle)
      for(let j=0;j<arms.length;j++){
        const {mount,hand:obj,angle:angleHere,wrist,inFrame,end}=arms[j]
        if(!obj.visible)throw Error('Unattached hand at '+q)
        mount.updateWorldMatrix(true,false)
        mount.getWorldQuaternion(aim).premultiply(unroll)
        here.copy(wrist).applyMatrix4(deck)
        peak('wrist'+j,angleHere*180/PI)
        if(inFrame&&(!where[j]||where[j].end[2]>end.z))where[j]=Object.fromEntries(Object.entries({eye:shipEye,end,wrist:here,hand:obj.position,angle:obj.quaternion,actual:arms[j].actual,arm:arms[j].shoulder,fore:arms[j].fore,aim}).map(([k,v])=>[k,v.toArray().map(n=>+n.toFixed(3))]))
        peak('exposed'+j,inFrame?-end.z:0)
        if(frames){
           const distance=hand[j].distanceTo(here)
           peak('turn'+j,aim.angleTo(old[j])/dt)
           peak('speed'+j,distance/dt)
           peak('step'+j,distance)
        }
        const shoulder=mark.copy(shipEye)
        shoulder.x+=j?.201:-.202
        shoulder.y-=.218
        shoulder.z+=.042
        peak('span'+j,here.distanceTo(shoulder))
        old[j].copy(aim)
        hand[j].copy(here)
        if(a.pouring&&j===0){
           const h=time-a.drip
           if(h>.584&&h<2.792){
              here.set(.056,.16791,0)
              grip.localToWorld(here)
              here.applyMatrix4(deck)
              peak('hoop',1000*here.distanceTo(obj.position))
           }
           if(h>.94&&h<1.26){
              water.set(.169,.323,0).applyQuaternion(bucket.quaternion).add(bucket.position)
              under=Math.max(under,Math.max(0,.402-water.y))
           }
           if(h>2.11&&h<2.21){
              water.set(-.168,.323,0).applyQuaternion(bucket.quaternion).add(bucket.position)
              peak('rim',water.x+.912)
           }
        }
      }
      if(action&&a.spill===1&&!a.pouring){
        action()
        if(!a.pouring)throw Error('Bucket inactive')
        count++
      }
      if(a.pouring&&time-a.drip>1.29&&under){submerged++;under=0}
      frames++
      if(returned>.81)break
   }
   keys={}
   const result={data,which,where,frames,count,submerged,done:a.spill===2&&t.pumped&&!puddle.visible}
   endActivity()
   result.stowed=!line.helm.visible&&!line.sheet.visible&&!puddle.visible&&!masterSailor.visible
   journey.kits.cork=plug;prefs.still=original
   return result
}
