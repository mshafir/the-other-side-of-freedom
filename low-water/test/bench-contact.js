// Compare rendered hands in the last room. Rasterize their two facing
// surfaces to a millimetre grid. Bones alone cannot tell if the fingers
// pass through the other person's hand, or meet the wood too soon.
window.seatContact=({hz=60,turn=0,drop=false,shots=[]}={})=>{
 startSim()
 if(activity)endActivity()
 phase=4;journey.coda=0;enterTogether();hush()
 if(!window.skinSample)window.scanSurfaces('reunion')
 x=-.337;z=1.527
 const a=indoor.scene.userData.reunion
 advance(1.621)
 setDown(a)
 const first=testHands.find(r=>r.hand===a.sheet)
 const home=()=>testHands.find(r=>r.hand.parent===a.steps[0].o&&r.model==='palm'&&r.hand.visible&&r.hand.scale.x>0)
 const p=new V(),u=new V(),v=new V(),w=new V(),shoulder=new V()
 const inCuff=new T.Matrix4(),finger=new V()
 const size=356,n=size*size,upper=new Float32Array(n),lower=new Float32Array(n)
 let now=0,count=0,pairs=0,together=0,next=0,steady=0
 const born=time,frames=[],distances={},when={},press=[]
 const peak=(k,x)=>{
    check(Number.isFinite(x),'Non-finite on bench '+k)
    if(distances[k]==null||x>distances[k]){
       distances[k]=+x.toFixed(5)
       when[k]=+now.toFixed(3)
    }
 }
 function surface(r,key,grid,isTop){
    let meshes=0
    r.mount.children[0].traverse(o=>{
       if(!o.isMesh)return
       window.skinSample(o,key,'circle',(g,orig,tri,points)=>{
          meshes++
          if(!isTop){
             first.cuff.updateWorldMatrix(true,false)
             inCuff.copy(first.cuff.matrixWorld).invert().multiply(o.matrixWorld)
             let depth=-1
             for(let i=0;i<tri.length;i++){
                finger.fromArray(points,tri[i]*4).applyMatrix4(inCuff)
                const {x,y,z}=finger
                depth=Math.max(depth,Math.min(y,.091-y,(y>.046?.055:.045)-hypot(x,z)))
             }
             peak('cuff',depth*1000)
          }
          const f=(v,i)=>{
             v.fromArray(points,i*4).applyMatrix4(o.matrixWorld)
             if(v.z<.2735)peak(key+'InTable',845.5-v.y*1000)
             v.multiplyScalar(1000);v.x+=169;v.z+=1
          }
          for(let i=0;i<tri.length;i+=3){
             f(u,tri[i]);f(v,tri[i+1]);f(w,tri[i+2])
             const x0=Math.max(0,Math.ceil(Math.min(u.x,v.x,w.x)))
             const x1=Math.min(size-1,Math.floor(Math.max(u.x,v.x,w.x)))
             const z0=Math.max(0,Math.ceil(Math.min(u.z,v.z,w.z)))
             const z1=Math.min(size-1,Math.floor(Math.max(u.z,v.z,w.z)))
             const dx=v.x-u.x,dz=v.z-u.z,ex=w.x-u.x,ez=w.z-u.z
             const area=dx*ez-ex*dz
             if(abs(area)<.000001)continue
             for(let j=z0;j<=z1;j++)for(let k=x0;k<=x1;k++){
                const a=((k-u.x)*ez-(j-u.z)*ex)/area
                const b=((j-u.z)*dx-(k-u.x)*dz)/area
                if(a<0||b<0||a+b>1)continue
                const pos=j*size+k,y=u.y+a*(v.y-u.y)+b*(w.y-u.y)
                if(isTop?grid[pos]<y:grid[pos]>y)grid[pos]=y
             }
          }
       })
    })
    check(meshes,'No mesh read at table '+key)
 }
 const palms=[{},{}],rotation=new T.Quaternion()
 for(let step=0;step<22*hz;step++){
    const dt=drop&&step%17===0?.062:1/hz
    if(turn&&now>2.6)yaw=-.974+turn*sin(now*1.716)
    update(dt);now=time-born
    if(room!=='circle'||finished||transition)break
    count++
    dressFingers(indoor.scene)
    const second=home()
    const answer=a.seat.answer
    for(const [i,r] of [first,second].entries()){
       const old=palms[i],key=i?'guest':'host'
       if(!r?.hand.visible){old.last=null;continue}
       r.hand.getWorldPosition(p)
       if(old.last)peak(key+'Speed',old.last.distanceTo(p)/dt)
       if(!old.last)old.last=new V()
       old.last.copy(p)
       if(!i){
          shoulder.copy(C.position).add(u.set(.192,-.216,.064))
          peak('reach',r.wrist.distanceTo(shoulder))
          peak('edge',r.inFrame?-r.end.z:0)
          peak('drape',r.drape)
          peak('wrist',r.angle*180/PI)
       }else{
          const other=a.steps[0].arm.other,body=r.hand.parent.userData.gown
          const wrist=u.copy(other.toHand).applyMatrix4(body.matrixWorld)
          const join=v.set(.049,-.011,.092).applyMatrix4(r.hand.matrixWorld)
          const elbow=w.copy(other.elbow).applyMatrix4(body.matrixWorld)
          peak('join',wrist.distanceTo(join))
          peak('flex',elbow.sub(wrist).angleTo(join.sub(p))*180/PI)
          if(now>6.78)peak('rest',elbow.angleTo(join)*180/PI)
          r.hand.getWorldQuaternion(rotation)
          if(old.q)peak('spin',old.q.angleTo(rotation)/dt)
          if(!old.q)old.q=new T.Quaternion()
          old.q.copy(rotation)
       }
    }
    if(first.hand.visible&&second&&now>4.889&&step%Math.max(1,Math.round(hz*.157))===0&&now<12.531){
       upper.fill(-9999);lower.fill(9999)
       surface(first,'Boston',upper,true)
       surface(second,'Violet',lower,false)
       let thick=-1000,amount=0,at=-1
       for(let i=0;i<n;i++){
          const d=upper[i]-lower[i]
          if(d>thick){thick=d;at=i}
          if(d>=-2)amount++
       }
       if(at>=0){
          pairs++
          const age=answer!=null?time-answer:0
          if(now>6.84&&age>3){
             steady++
             peak('gap',-thick)
             peak('leastArea',-amount)
             if(thick>=-3)together++
          }
          peak('overlap',thick)
          press.push([+now.toFixed(3),+age.toFixed(3),+thick.toFixed(2),at%size-169,Math.floor(at/size)-1,amount])
       }
    }
    if(next<shots.length&&now>=shots[next]){
       render()
       frames.push({t:now,frame:R.domElement.toDataURL('image/jpeg',.93)})
       next++
    }
 }
 return {count,frames,distances,when,press,pairs,steady,together}
}
