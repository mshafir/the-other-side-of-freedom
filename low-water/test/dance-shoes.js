// Inspect the actual rendered soles. A plausible stride length says
// little about an ankle held in one place through a step and a turn.
window.testDancingShoes=(rate=12)=>{
 if(!window.skinSample)window.scanSurfaces('.')
 const {J,P}=shutterYard.pair
 const actor=g=>testFigures.find(f=>f.group===g.group)
 const steps=parlourSteps(P,J,[actor(J).opts.pivot,actor(P).opts.pivot])
 const prev=time
 const v=new V(),mark=new V(),old=new V()
 const peaks={},m={}
 let id,beat
 function measure(field,q){
    if(!(field in peaks)||q>peaks[field]){
       peaks[field]=q
       m[field]=[+q.toFixed(4),id,+beat.toFixed(4)]
    }
 }
 function shoe(g){
    let o
    actor(g).body.traverse(k=>{if(k.isMesh)o=k})
    let a=-2
    const after=[new V(),new V()]
    const fixed=[new V(),new V()]
    return (stance,n,hz)=>{
       window.skinSample(o,g.key,'parlour',(p,orig,indices,out)=>{
          const sole=[new V(),new V()]
          const low=[1,1],number=[0,0]
          const boot=p.attributes.bootF
          for(let i=0;i<orig.length/3;i++){
             if(orig[i*3+1]>.017)continue
             const j=(boot?boot.getX(i)>.5:orig[i*3+2]>0)?1:0
             v.fromArray(out,i*4).applyMatrix4(o.matrixWorld)
             sole[j].add(v)
             low[j]=Math.min(low[j],v.y-twoFeet.y)
             number[j]++
          }
          for(let j=0;j<2;j++){
             const at=sole[j].multiplyScalar(1/number[j])
             if(!Number.isFinite(at.x))throw Error('Empty shoe')
             if(a>=0)measure(g.key+'Speed',at.distanceTo(after[j])*hz)
             if(j===stance){
                measure(g.key+'Below',-1000*low[j])
                measure(g.key+'Above',1000*low[j])
                if(a===n)measure(g.key+'Drift',at.distanceTo(fixed[j])*1000)
                else fixed[j].copy(at)
             }
             after[j].copy(at)
          }
          const space=sole[0].distanceTo(sole[1])
          measure(g.key+'Wide',space*1000)
          measure(g.key+'Narrow',-space*1000)
          a=n
       })
    }
 }
 let frames=0
 J.x=twoFeet.a+1.742;J.z=twoFeet.b-.511;J.yaw=3.582
 J.group.position.set(J.x,twoFeet.y-.003,J.z)
 J.group.rotation.set(0,J.yaw,0)
 for(id of [0,2,3]){
    const pace=id===0?119:id===2?100:186
    const music={part:id,bar:id?2:3,beats:id?62:48}
    const dt=60/(pace*rate),sample=shoe(P),steady=shoe(J)
    let spin=0,yaw
    steps.reset()
    for(let i=0;i<=music.beats*rate;i++){
       beat=i/rate
       time+=dt
       if(id&&[6,18,28,42,46,54].includes(beat))spin=time
       music.beat=beat
       steps.play(dt,60+beat,music,spin,1)
       steps.mark(1,beat,music.bar,.69*sin(PI*beat))
       J.pace(0,0,.011,false)
       if(i){
          measure('rate',abs(normTurn(P.yaw-yaw))/dt)
          mark.copy(P.group.position)
          measure('travel',mark.distanceTo(old)/dt)
       }
       yaw=P.yaw
       old.copy(P.group.position)
       sample(Math.floor(beat)&1,Math.floor(beat),1/dt)
       if(i<=12*rate)steady(1,0,1/dt)
       frames++
    }
 }
 time=prev
 return {frames,m}
}

// A slow follow of a passerby, a half turn and an immediate reversal.
// The loaded shoe should stay on its spot while the other is raised.
window.testStandingTurns=(hz=60,gpu=true)=>{
 const saved=time
 if(gpu&&!window.skinSample)window.scanSurfaces('.')
 const models=['cooper','chandler','hand','watch','judith','carpenter','kitty']
 const u=new V()
 const pending={}
 for(const name of models){
    const f=testFigures.find(f=>f.name===name&&f.opts.pivot?.update&&f.feet&&f.body.children.length)
    if(!f)continue
    let o
    f.body.traverse(m=>{if(m.isMesh)o=m})
    if(!o)continue
    const {group:g,opts}=f
    const was=[g.visible,g.rotation.clone()]
    const turn=opts.pivot.value
    const last=[new V(),new V()],ground=[new V(),new V()],plant=[false,false]
    const state=pending[name]={lift:[0,0],stands:0,shift:0,speed:0,angle:0,roll:0,poses:0,contacts:0}
    g.visible=true
    time+=1
    // The stride rehearsal may have left this very actor running.
    // Let the shoes return from that stride before starting this one.
    g.rotation.set(0,0,0)
    const folded=opts.gear?.fold?.value
    if(folded!=null)opts.gear.fold.value=0
    for(let i=0;i<hz*.51;i++){
       time+=1/hz
       f.step(0,0,0,false)
       setBothFeet()
    }
    if(f.feet.walk.x>0)throw Error('Walking before turn '+name)
    let old=0
    const reverse=1.754
    function sample(m,source,idx,out){
       const a=[new V(),new V()],n=[0,0]
       const boot=m.attributes.bootF
       for(let i=0;i<source.length/3;i++){
          if(source[i*3+1]>.013)continue
          const j=(boot?boot.getX(i)>.5:source[i*3+2]>0)?1:0
          a[j].add(u.fromArray(out,i*4).applyMatrix4(o.matrixWorld))
          n[j]++
       }
       for(let i=0;i<2;i++){
          a[i].multiplyScalar(1/n[i])
          const low=turn.getComponent(i+2)<.00001
          if(state.poses)state.speed=Math.max(state.speed,hz*a[i].distanceTo(last[i]))
          if(low&&plant[i]){
             state.contacts++
             state.shift=Math.max(state.shift,1000*ground[i].distanceTo(a[i]))
          }else if(low)ground[i].copy(a[i])
          last[i].copy(a[i]);plant[i]=low
       }
       state.poses++
    }
    let prev=[0,0]
    for(let t=0;t<4.011;t+=1/hz){
       const wave=clamp(t*.5)*.06
       const aim=wave+Math.min(PI,2.87*clamp(t-.199,0,1.15))-clamp(4.58*(t-reverse),0,3.686)
          +clamp(3.496*(t-2.34),0,.581)+.073*sin(t*2.447)
       g.rotation.set(0,normTurn(aim),0)
       time+=1/hz
       f.step(0,0,0,false)
       setBothFeet()
       if(gpu)window.skinSample(o,name,'turn',sample)
       let lifted=0
       for(let i=0;i<2;i++){
          state.angle=Math.max(state.angle,abs(turn.getComponent(i)))
          const raised=turn.getComponent(i+2)>.00001
          if(raised&&!prev[i])state.lift[i]++
          if(!raised&&!prev[i]&&t>0){
             const rotate=abs(normTurn(old[i]-aim-turn.getComponent(i)))
             state.roll=Math.max(state.roll,rotate)
          }
          if(raised)lifted++
          prev[i]=raised
       }
       if(lifted>1)throw Error('Both feet aloft at '+t)
       if(!lifted)state.stands++
       old=[turn.x+aim,turn.y+aim]
    }
    if(folded!=null)opts.gear.fold.value=folded
    g.visible=was[0];g.rotation.copy(was[1])
 }
 time=saved
 return pending
}
