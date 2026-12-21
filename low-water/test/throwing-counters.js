// Exercise all six pickups including the crossing between a held
// counter and the first ballistic frame. Sample rendered vertex positions
// so a well-placed bone alone cannot pass this check.
tests.throwingCounters=()=>{
 if(activity)endActivity()
 startSim()
 phase=night=0;inPrologue=false;room='';hush()
 journey.day=0;journey.session=13;keys={};holding=false
 const {bed,palm,stacks}=lottery
 const cast=testFigures.find(f=>f.group===martin.group)
 const own=testHands.find(k=>k.hand===palm)
 const arm=martin.gear.hands[1]
 const touch=new V(),v=new V()
 const board=new T.Matrix4(),pose=new T.Matrix4(),inside=new T.Matrix4(),rel=new T.Matrix4()
 if(!window.skinSample)window.scanSurfaces('^cast')
 const report={},when={}
 let a,hz,samples=0,n=0,pickups=0
 function peak(key,d){
    if(report[key]==null||d>report[key]){
       report[key]=+d.toFixed(4)
       when[key]=[hz,n,+a.t.toFixed(3),+(a.until-time).toFixed(3)]
    }
 }
 function sample(him,held,chip){
    samples++
    bed.updateWorldMatrix(true,true)
    martin.group.updateWorldMatrix(true,true)
    board.copy(bed.matrixWorld).invert()
    const out=arm.dest,h=martin.h
    touch.set(-out.z*h,(out.y-.199)*h,out.x*h).applyMatrix4(martin.group.matrixWorld).applyMatrix4(board)
    inside.copy(chip.matrixWorld).invert()
    let top=1,gap=1,thumb=1,finger=1
    const model=him?cast.body:own.mount.children[0]
    const side=him?'martin':'boston'
    model.traverse(o=>{
       if(!o.isMesh)return
       window.skinSample(o,'casting-'+side,'pitch',(geom,src,tri,p)=>{
          pose.copy(board).multiply(o.matrixWorld)
          rel.copy(inside).multiply(o.matrixWorld)
          for(let i=0;i<src.length/3;i++){
             v.fromArray(p,i*4).applyMatrix4(pose)
             if(him&&v.distanceToSquared(touch)>.13**2)continue
             if(abs(v.z)<.836&&abs(v.x)<.595){
                const slate=abs(v.x+.315)<.203&&abs(abs(v.z)-.676)<.085
                top=Math.min(top,v.y-(slate?.021:0))
             }
             v.fromArray(p,i*4).applyMatrix4(rel)
             const d=Math.max(hypot(v.x,v.z)-.0226,abs(v.y)-.00307)
             gap=Math.min(gap,d)
             if(!him){
                if(src[3*i+1]>.024&&src[3*i]<-.008&&src[3*i+2]<.008)thumb=Math.min(thumb,d)
                if(src[3*i+2]<-.057&&src[3*i+1]>.007)finger=Math.min(finger,d)
             }
          }
       })
    })
    peak(side+'Table',-1000*top)
    peak(side+'In',-1000*gap)
    if(held){
       peak(side+'Gap',1000*gap)
       if(!him)peak('pads',1000*Math.max(thumb,finger))
    }
 }
 for(hz of [24,60,120]){
    delete threads.pitch
    travelTo(6,122.44,PI,-.29);advance(.13);hush()
    startPitch();hush()
    a=activity
    const dt=1/hz,last=new V()
    let old=-1,tap=-1
    for(let j=0;j<45*hz&&a.anim!=='end';j++){
       update(dt)
       if(a.anim==='end')break
       const loft=a.anim==='loft'
       const since=loft?time-a.release:0
       n=a.list.length-(loft?1:0)
       const him=!(n%2),elapsed=time-a.until
       if(!him&&!loft&&a.pull==null&&elapsed>.46&&action){
          a.hand.set([0,-.49,.53][n>>1],.217);a.onAim()
          tap=time;keys.KeyE=true;use()
       }
       if(keys.KeyE&&time-tap>=[0,.58,1.18][n>>1])keys={}
       if(loft&&since>.09)continue
       const chip=castPieces[n].p
       if(n!==old){
          pickups++
          peak('start',chip.position.distanceTo(stacks[n+(him?1:-1)].position)*1000)
       }else if(!loft||since<0)peak('carry',chip.position.distanceTo(last)/dt)
       last.copy(chip.position);old=n
       const held=loft?since<=0:him?elapsed>=-.744:elapsed>.23
       if(loft||j%Math.ceil(hz/15)===0)sample(him,held,chip)
    }
    check(a.anim==='end'&&a.list.length===6,'Unfinished game at '+hz)
    endActivity();hush()
 }
 check(pickups===18&&samples>250,'Missing throws '+[pickups,samples])
 for(let field of ['start','martinIn','martinTable','martinGap','bostonIn','bostonTable','bostonGap','pads'])
    check(report[field]<1,field+' in mm '+JSON.stringify({report,when}))
 check(report.carry<2.7,'Counter jumped '+JSON.stringify({report,when}))
 return {samples,pickups,report,when}
}
