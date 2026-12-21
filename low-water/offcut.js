// A single gnawed piece of rail stays physically in the mouth, hand,
// air or grass. Chip has to run to wherever it lands and bring it back.
const chipGame=(()=>{
 const rail=groupAt(S)
 const n=24,steps=35,vertices=[],tex=[],colors=[],index=[]
 for(let k=0;k<=steps;k++){
    const p=k/steps,wear=(1-smooth(p/.124))*.34+smooth((p-.85)/.15)*.37
    for(let j=0;j<=n;j++){
       const theta=j*tau/n,m=cos(theta),r=sin(theta),w=sin(theta*4+p*4.32)
       const edge=cos(21.43*p+theta*13)
       const f=.017*(1+.14*abs(w)-wear+.063*edge)
       vertices.push(.459*(p-.5)+wear*(w*.014+edge*.017),f*m+.01*sin(p*3.296),f*r+.007*cos(p*4.64))
       tex.push(p*1.2,j/n*.165)
       const stain=.94+wear*.8+.073*edge-.234*smooth(1-abs(p-.473)*7.23)
       colors.push(stain,stain,stain)
       const i=k*(n+1)+j
       if(j<n&&k<steps)index.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1)
    }
 }
 for(let j=1;j<n-1;j++){
   const b=steps*(n+1)
   index.push(0,j+1,j,b,b+j,b+j+1)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 geom.setIndex(index);geom.computeVertexNormals()
 const m=mesh(geom,new T.MeshStandardMaterial({map:plankGoods.map,color:0xe5ab62,vertexColors:true,roughness:.863}),rail)
 m.castShadow=m.receiveShadow=true
 const cur=yardDogs[1],dog=cur.g
 // The rail is attached to Chip. During the game it stays in world space.
 function jaw(){
   curPoint(cur,.477,.536,-.125,rail.position,false)
   rail.rotation.set(.023,cur.pose.x+.453,-cur.pose.x*.147+.064*cos(time*3.12),'YXZ')
 }
 function follow(){
   if(rail.parent===dog.group)jaw()
 }
 function reset(){
   dog.group.add(rail);jaw()
 }
 reset()


 const take=groupAt(S),sleeve=makeFist(take)
 take.visible=false
 const along=new V(),rightward=new V(),catchAt=new V(),aim=new V(),handPlace=new V()
 const toward=new T.Quaternion(),rx=new T.Quaternion().setFromAxisAngle(new V(0,0,1),HALF)
 const beat=(a,stage)=>{a.part=stage;a.mark=a.t}
 function getJaw(point){
    curPoint(cur,.477,.536,-.125,point)
    return point
 }
 function offer(a,ready){
    if(!a.interact)return
    getJaw(catchAt)
    catchAt.addScaledVector(a.right,.148)
    reach(catchAt.x,catchAt.y,catchAt.z,.244,()=>{
       if(ready)beat(a,'pull')
    })
 }
 function handAt(a,t,curl=0,launch=0){
    // The underhand throw starts beneath the shoulder. The staff fist wraps
    // around the same 34 mm thickness as the piece taken from the dog.
    take.visible=true
    handPlace.set(.212+.092*curl-launch*.164,-.215+.093*curl+.024*launch-.043*sin(PI*t),
       -.459+.21*curl-launch*.168)
    handPlace.applyQuaternion(C.quaternion).add(C.position)
    if(t<1){
       getJaw(catchAt)
       catchAt.addScaledVector(a.right,.087).addScaledVector(a.along,-.009)
       handPlace.lerp(catchAt,1-t)
    }
    take.position.copy(handPlace)
    take.rotation.set(.043*launch-.293*curl,-.136*t-.051*curl,-HALF+.286*t+.63*curl-.061*launch,'YXZ')
    take.quaternion.premultiply(C.quaternion)
    curArm(take,sleeve,rightward,along)
    if(rail.parent===S){
       rail.quaternion.copy(take.quaternion).multiply(rx)
       const axis=aim.set(1,0,0).applyQuaternion(rail.quaternion)
       rail.position.copy(handPlace).addScaledVector(axis,-.087)
       rail.position.y-=.007
    }
 }
 function dogLegs(a,dt,u,v,s){
    const pace=curMove(cur,u-dog.x,v-dog.z,s,dt)
    if(pace>.1&&time>a.step){
        const d=dist(dog.x,dog.z)
        const w=.087*clamp(1-d/16)
        rustle(483,.063,w,soundPlace(dog.x,dog.z),.011)
        rustle(1012,.047,w*.72,soundPlace(dog.x,dog.z),.049)
        a.step=time+.189+.028*sin(4.745*time)
    }
    return pace
 }
 function openLane(a){
   // Avoid a cart, wall or person, even where the top of the throw would
   // otherwise clear it. The dog must be able to return along his own path.
   const want=3.63+9.33*smooth((a.power-.145)/.854)
   const px=dog.x,pz=dog.z
   function lane(delta){
     const angle=yaw+delta
     const u=-sin(angle),v=-cos(angle)
     let end=0
     for(let t=.61;t<=want;t+=.19){
       const nx=x+u*t,nz=z+v*t
       if(!free(nx,nz)||townsfolk.some(g=>g!==dog&&g.group.visible&&abs(g.x-nx)<.824&&abs(g.z-nz)<.824)
          ||(ridingHorse.visible&&abs(mount.u-nx)<1.33&&abs(mount.v-nz)<1.33))break
       end=t
     }
     for(let t=end;t>2.615;t-=.39){
        const nx=x+u*t,nz=z+v*t
        if(quietRun(px,pz,nx,nz)&&quietRun(x,z,nx,nz))
            return new V(nx,underfoot(nx,nz)+.036,nz)
     }
   }
   return lane(0)||lane(.086)||lane(-.086)
 }
 function launch(a){
    const stop=openLane(a)
    if(!stop){
       curLine(cur,['curNo'])
       return beat(a,'feint')
    }
    a.dest=stop;a.range=dist(stop.x,stop.z)
    a.runX=dog.x;a.runZ=dog.z
    a.leg=stop.clone().sub(dog.group.position);a.leg.y=0;a.leg.normalize()
    a.toward=stop.clone().addScaledVector(a.leg,-.511)
    a.originRail=rail.position.clone()
    a.rot=rail.quaternion.clone()
    a.flight=clamp(.489+.047*a.range,.645,1.15)
    a.down=false;a.toMouth=false
    a.turns++
    rustle(555,.294,.142,.234,.03)
    if(a.turns===1)curLine(cur,['curGo'])
    beat(a,'run')
 }
 function arc(a,t){
    // Parabolic flight followed by a smaller rebound. The rotation comes
    // to rest crosswise to the run, where the offcut fits the mouth.
    const k=clamp(t/a.flight),bob=clamp((t-a.flight)/.22)
    rail.position.lerpVectors(a.originRail,a.dest,k)
    rail.position.y+=4.905*a.flight*a.flight*k*(1-k)+.303*bob*(1-bob)
    const landing=Math.atan2(a.leg.x,a.leg.z)
    toward.setFromAxisAngle(up,landing)
    rail.quaternion.copy(a.rot).slerp(toward,k)
    rail.rotateY(k*tau*(a.range>7?2:1))
    rail.rotateZ(.32*sin(PI*2*k)+sin(bob*PI)*.18)
    if(k>=1&&!a.down){
       a.down=true
       const pan=soundPlace(a.dest.x,a.dest.z)
       cue('tread1',.232,pan,1.31)
       rustle(1922,.241,.101,pan,.051)
    }
 }

 function play(q){
    const from=[x,z,yaw,pitch]
    const a={kind:'fetch',streetAt:dog,from,q,low:crouch,interact:true,part:'come',mark:0,reached:0,step:0,turns:0,foiled:0,
      hint(){
          if(this.part==='come'||this.part==='wait')return 'Take the wood from his mouth. You can throw it as often as you like.'
          return 'Look out over the grass. Hold E or the mouse, then let go to throw. A quick tap will fool him.'
      },
      onStart(){
         curKneel(a);a.foot=1.004
         if(!journey.comments.curNick)curLine(q,['curNick'],locals.daniel)
      },
      onEnd(){
         take.visible=false;cur.pose.dip=0
         if(rail.parent!==dog.group)reset()
         q.companion=time+8.42
         if(a.turns)journey.seen.fetch=(journey.seen.fetch||0)+a.turns
      },
      useKey(){
        if(a.part==='wait')use()
        else if(a.part==='aim')a.tapped=true
      },
      tick(dt){
        const t=a.t-a.mark,k=a.part
        const held=keys.KeyE||holding
        let pace=0,turn=0,bob=-.049,prick=.312,wag=.679
        const come=k==='come'||k==='wait'||k==='pull'
        const bend=k==='pull'?smooth((t-.83)/.536):come?0:1
        cur.pose.dip=0
        if(k==='come'){
           pace=curApproach(a,dt,1.723)
           if(a.reached>(a.turns?.687:.154))beat(a,a.turns?'wait':'pull')
        }
        if(come){
           curView(a,a.t,-.467+.254*bend)
           yaw=a.bearing;pitch=-.213
           if(k==='wait'){
              offer(a,true)
              if(t>1.461&&a.turns>1)curLine(cur,['curAgain'])
           }
           if(k==='pull'){
             const tug=smooth((t-.096)/.263)*(1-smooth((t-.769)/.207))
             turn=.164*tug*sin(15.711*t);bob=.121*tug*sin(t*14.031)-.071
             if(t>.141&&!a.turns)curLine(cur,['curDrop'])
           }
        }else{
           // The player remains on one knee and can turn toward the open
           // part of the green. Aiming down cannot fire through the ground.
           yaw=a.bearing+clamp(normTurn(yaw-a.bearing),-1.312,1.312)
           pitch=clamp(pitch,-.626,.381)
           C.rotation.set(pitch,yaw,0)
        }
        along.set(-sin(yaw),0,-cos(yaw));rightward.set(-along.z,0,along.x)
        if(k==='aim'){
          const wind=held||a.tapped
          if(wind&&!a.raised)a.raised=a.t
          a.tapped=false
          a.power=a.raised?clamp((a.t-a.raised)*1.17):0
          handAt(a,1,smooth(a.power))
          turn=-.35-.271*a.power;bob=.091+.371*a.power
          // A very short click is a feint even if released between two updates.
          action=()=>{a.tapped=true}
          if(a.raised&&!held){
              if(a.power<.173){a.foiled++;beat(a,'feint')}
              else beat(a,'throw')
          }
        }
        if(k==='feint'){
           const b=sin(PI*smooth(t/.633))
           handAt(a,1,0,b*.278)
           turn=.571*sin(PI*clamp(t/.748));bob=.091+.386*b
           prick=1;wag=a.foiled>1?.127:.493
           if(t>.36){
             if(a.foiled>1)curLine(cur,['curFooled'])
             else if(!a.yap){cue('dog',.126,.178,1.166);a.yap=true}
           }
           if(t>.68){a.raised=0;beat(a,'aim')}
        }
        if(k==='throw'){
           const fling=smooth(t/.239)
           handAt(a,1,smooth(a.power)*(1-fling),fling)
           if(t>=.217)launch(a)
        }
        if(k==='run'){
           if(t<.234){
              take.position.addScaledVector(along,-dt*.71);take.position.y-=dt*2.207
              curArm(take,sleeve,rightward,along)
           }else take.visible=false
           if(t>.034)pace=dogLegs(a,dt,a.toward.x,a.toward.z,4.556)
           const left=hypot(dog.x-a.toward.x,dog.z-a.toward.z)
           const get=a.down&&left<.133
           bob=get?-.96:clamp(.433-t*.671,-.339,.386)
           if(get){
             curFace(dog,Math.atan2(a.leg.x,a.leg.z),dt)
             if(!a.arrive)a.arrive=t
             cur.pose.dip=.211*smooth((t-a.arrive)/.396)
             if(t-a.arrive>.428){
               reset();beat(a,'lift')
             }
           }
           if(a.part==='run')arc(a,t)
           if(t>7||pace<0){a.part='return';a.mark=a.t;reset()}
        }
        if(k==='lift'){
           cur.pose.dip=.211*(1-smooth(t/.389));bob=-.965+.735*smooth(t/.413)
           if(t>.432)beat(a,'return')
        }
        if(k==='return'){
           const d=hypot(dog.x-a.runX,dog.z-a.runZ)
           bob=-.143;wag=.896
           if(d<.13||t>8){
              a.raised=a.arrive=0;a.reached=0;a.yap=false;a.power=0
              a.eye=C.position.clone()
              a.along.set(dog.x-x,0,dog.z-z).normalize()
              a.right.set(-a.along.z,0,a.along.x)
              a.bearing=Math.atan2(-a.along.x,-a.along.z)
              a.from=[x,z,yaw,pitch]
              a.returnTurn=a.t
              beat(a,'come')
           }else pace=dogLegs(a,dt,a.runX,a.runZ,clamp(d*1.531,1.573,4.152))
        }
        if(come&&a.returnTurn>0){
           curView(a,a.t-a.returnTurn,-.467+.254*bend)
        }
        curPose(cur,dt,pace,turn,bob,prick,wag)
        follow()
        if(k==='pull'){
           if(t>.833&&rail.parent!==S){
               S.attach(rail)
               rustle(1331,.231,.076,.035,.011)
           }
           handAt(a,bend)
           if(t<.419){
              take.position.y-=.51*(1-smooth(t/.419))
              curArm(take,sleeve,rightward,along)
           }
           if(t>1.382){a.raised=0;a.tapped=false;beat(a,'aim')}
        }
      }
    }
    startActivity(a)
 }
 return {rail,reset,follow,play}
})()
