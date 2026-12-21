// Pick the same physical stick up from either side, interrupt the
// approach, then check that the timber cannot jump between two copies
// on a missed frame or when the player recovers control.
window.takeTheBranch=({u=8.89,v=6.12,hz=30,still=false,duck=false,drop=false,
    cancel=false,aim=8.5,shots=[]}={})=>{
 startSim()
 if(activity)endActivity()
 if(room)leave()
 const before=prefs.still
 prefs.still=+still
 phase=0;resetStreet();resetFord();journey.day=2;stickOwned=false
 studied=4;walker=110;waterCup=helped=holding=false
 branch.visible=true;staff.visible=false
 travelTo(u,v);crouch=duck;advance(.634);hush()
 const rig=testHands.find(g=>g.hand===staff)
 const {wood}=staff.userData
 const p=new V(),q=new V(),last=new V(),a=new T.Quaternion(),b=new T.Quaternion()
 const turns=new T.Quaternion(),at=new V(),w=new V(),aimAt=new V(),eye=new V()
 const distances={},when={},frames=[]
 let old,was=false,active=false,next=0,closed=0,t=0,tick=0,hands=0
 const peak=(k,x)=>{
    check(Number.isFinite(x),'Invalid '+k)
    if(distances[k]==null||x>distances[k]){
       distances[k]=+x.toFixed(5)
       when[k]=+t.toFixed(4)
    }
 }
 attn(aim,3.655)
 const start=time
 const begin=bankPickup.busy
 while(t<4.763){
    const dt=drop&&tick%13===2?.081:1/hz
    if(cancel&&t>.117)keys.KeyS=true
    update(dt);t=time-start;tick++
    dressFingers(S)
    peak('advance',Math.hypot(x-u,z-v))
    if(active){
       peak('look',turns.angleTo(C.quaternion)/dt)
       peak('eye',eye.distanceTo(C.position)/dt)
    }
    eye.copy(C.position);turns.copy(C.quaternion)
    if(branch.visible===!!(staff.visible&&wood.visible))throw Error('Extra or missing branch at '+[u,v,t])
    const prop=branch.visible?branch:wood
    prop.getWorldPosition(at);prop.getWorldQuaternion(b)
    if(active){
       peak('shift',at.distanceTo(last)/dt)
       peak('spin',b.angleTo(a)/dt)
    }
    active=true;a.copy(b);last.copy(at)
    if(staff.visible){
       hands++
       peak('edge',+rig.inFrame)
       peak('wrist',rig.angle*180/PI)
       if(rig.wrist){
          const m=C.matrixWorld.elements,l=hypot(m[0],m[2])
          const side=m[0]/l,z0=m[2]/l
          w.set(.192*side-.064*z0,-.216,.192*z0+.064*side).add(C.position)
          peak('span',w.distanceTo(rig.wrist))
       }
       if(!was&&stickOwned){
          closed++
          peak('position',branch.getWorldPosition(p).distanceTo(at)*1000)
          peak('turn',branch.getWorldQuaternion(turns).angleTo(b)*180/PI)
          turns.copy(C.quaternion)
       }
       was=stickOwned
       staff.getWorldPosition(q)
       if(old)peak('speed',aimAt.distanceTo(q)/dt)
       old=true;aimAt.copy(q)
    }
    if(next<shots.length&&t>=shots[next]){
       render();frames.push(R.domElement.toDataURL('image/jpeg',.93));next++
    }
    if(!bankPickup.busy&&t>(cancel?.236:3.316))break
 }
 keys={};prefs.still=before
 return {u,v,begin,done:stickOwned,t,hands,closed,distances,when,frames}
}

// Both slots need to be readable through the full pull. The high notch
// is above the visible band in a purely hand-centred camera.
window.tryTheHandle=({u=6.24,v=57.55,hz=30,high=false,duck=false,jam=false,still=false,drop=false,shots=[]}={})=>{
 startSim()
 if(activity)endActivity()
 if(room)leave()
 const q=prefs.still;prefs.still=+still
 phase=0;resetStreet();resetFord();journey.day=2;stickOwned=true;branch.visible=false
 boxMoved=boxWall.open=true;gateOpen=journey.lowGate=shutterWall.gap=shutterWall.open=false
 waterCup=helped=holding=false
 weight=jam?0:10
 const l=lifting
 Object.assign(l,{t:0,next:0,grab:0,pulling:false,jam:0,pinned:-1,drop:0})
 l.leaf.rotation.y=0
 travelTo(u,v);crouch=duck;advance(.85);hush()
 keys.KeyE=true
 const start=time
 const rig=testHands.find(g=>g.hand===l.palm)
 const p=new V(),d=new V(),w=new V(),prev=new V(),turn=new T.Quaternion()
 const distances={},when={},frames=[]
 let n=0,t=0,full=0,hands=0,next=0,was=false
 const peak=(k,x)=>{
    check(Number.isFinite(x),'Invalid '+k)
    if(distances[k]==null||x>distances[k]){
       distances[k]=+x.toFixed(5)
       when[k]=+t.toFixed(4)
    }
 }
 attn(6.419,56.473,.37)
 keys.KeyE=true
 const pulling=l.pulling,stuck=l.jam>0
 while(t<5.951){
    const dt=drop&&n%11===2?.079:1/hz
    if(l.t>(high?.847:.547))keys={}
    update(dt);t=time-start;n++
    dressFingers(S)
    if(l.palm.visible){
       hands++
       if(staff.visible)throw Error('Two hands at shed')
       peak('edge',+rig.inFrame);peak('wrist',rig.angle*180/PI)
       const m=C.matrixWorld.elements,len=hypot(m[0],m[2])
       w.set((.192*m[0]-.064*m[2])/len,-.216,(.192*m[2]+.064*m[0])/len).add(C.position)
       peak('span',w.distanceTo(rig.wrist))
       l.palm.getWorldPosition(p)
       if(was)peak('speed',p.distanceTo(prev)/dt)
       if(was)peak('swing',C.quaternion.angleTo(turn)/dt)
       prev.copy(p);turn.copy(C.quaternion);was=true
       if(l.grab>=.9999){
          full++
          l.handle.localToWorld(d.set(0,-.086,.17))
          peak('gap',d.distanceTo(p)*1000)
          for(const g of [p,new V(6.972,3.529,56.554),new V(6.972,3.92,56.554),
            l.hook.localToWorld(new V(0,0,.182))]){
             g.project(C)
             peak('crop',Math.max(abs(g.x),abs(g.y)))
          }
       }
    }
    if(next<shots.length&&t>=shots[next]){
       render();frames.push(R.domElement.toDataURL('image/jpeg',.934));next++
    }
    if(!l.pulling&&!l.grab&&t>.87)break
 }
 keys={};prefs.still=q
 return {pulling,stuck,t,full,hands,open:gateOpen,slot:journey.lowGate,fov:C.fov,distances,when,frames}
}
