// The left index finger slides a casting, the right hand receives it.
// Use deformed mesh positions in hand coordinates. The two hands keep
// the same finger pose through their respective contact intervals.
tests.counterHands=()=>{
 if(activity)endActivity()
 startSim()
 phase=night=0;inPrologue=false;room='';hush()
 journey.day=0;journey.session=13;keys={};holding=false
 const {bed,palm,painting}=lottery
 const left=passengersLegs.userData.left
 const point=new V(),board=new T.Matrix4(),inside=new T.Matrix4(),inv=new T.Matrix4()
 const report={},when={}
 const hands=[left.userData.palm,palm].map(k=>testHands.find(f=>f.hand===k))
 const shoulder=new V()
 let samples=0,flights=0,scene,t
 const peak=(k,val)=>{
    if(report[k]==null||val>report[k]){report[k]=+val.toFixed(4);when[k]=[scene,+t.toFixed(4)]}
 }
 if(!window.skinSample)window.scanSurfaces('^counter')
 const raw=(hand,key)=>{
    const p=testHands.find(k=>k.hand===hand)
    const verts=[]
    const toPalm=new T.Matrix4().copy(hand.matrixWorld).invert()
    p.mount.children[0].traverse(o=>{
       if(!o.isMesh)return
       window.skinSample(o,key,'pitch',(g,orig,tri,points)=>{
          const rel=new T.Matrix4().copy(toPalm).multiply(o.matrixWorld)
          for(let i=0;i<orig.length/3;i++)verts.push(point.fromArray(points,4*i).applyMatrix4(rel).clone())
       })
    })
    check(verts.length>3000,'Palm sample '+key)
    return verts
 }
 let draw,carry
 function sample(hand,key,verts,touch){
    board.copy(bed.matrixWorld).invert().multiply(hand.matrixWorld)
    inside.copy(inv).multiply(hand.matrixWorld)
    let desk=1,gap=1
    for(const v of verts){
       point.copy(v).applyMatrix4(board)
       if(abs(point.x)<.594&&abs(point.z)<.837)desk=Math.min(desk,point.y)
       point.copy(v).applyMatrix4(inside)
       const height=abs(point.y)-.00307
       if(height>gap)continue
       const edge=Math.sqrt(point.x*point.x+point.z*point.z)-.0226
       gap=Math.min(gap,Math.max(height,edge,(height+edge+.0008)*.7071))
    }
    peak(key+'Table',-desk*1000)
    if(touch)peak(key+'Gap',gap*1000)
    peak(key+'In',-gap*1000)
 }
 const cases=[[.235,.22,60],[-.39,.19,24],[.49,.387,30],[.06,-.011,120],
    [.445,.107,30],[-.45,.011,60],[.235,.006,60],[-.087,-.064,60],
    [lottery.spare.position.x,lottery.spare.position.z,60,true]]
 for(const [u,v,hz,spare]of cases){
    scene=u
    delete threads.pitch
    travelTo(6,122.44,PI,-.29);advance(.13);hush()
    startPitch();hush()
    const a=activity
    a.anim='end';a.until=0
    if(!spare)a.list=[{x:u,z:v,y:0,side:0,rock:0,angle:2.64}]
    advance(.84);hush()
    const rested=left.position.clone(),angle=left.quaternion.clone()
    inspectCounter()
    check(a.anim==='study','No counter')
    const dt=1/hz
    let last=null,raised=false
    for(let k=0;k<hz*3.671&&activity;k++){
       update(dt)
       if(!activity)break
       samples++
       t=time-a.exam
       bed.updateWorldMatrix(true,true);left.updateWorldMatrix(true,true)
       inv.copy(painting.matrixWorld).invert()
       draw??=raw(left.userData.palm,'counterLeft')
       if(t>1.084)carry??=raw(palm,'counterRight')
       dressFingers(S)
       // Boston is seated facing down the board. Use the same approximate
       // shoulder height as in the full walk, including while he leans.
       for(const [side,f]of hands.entries())if(f.hand.visible){
          shoulder.set(.064,-.216,side?-.192:.192).add(C.position)
          peak(side?'rightReach':'leftReach',f.wrist.distanceTo(shoulder))
       }
       const elapsed=a.flip==null?-1:time-a.flip
       const flight=elapsed>.286&&elapsed<.538
       if(flight)flights++
       const p=painting.position
       if(last)peak('speed',p.distanceTo(last)/dt)
       last=p.clone()
       if(p.z>.842)raised=true
       sample(left.userData.palm,'lead',draw,!raised&&t>.449&&p.z<.834)
       if(palm.visible&&carry)sample(palm,'cup',carry,raised&&!flight&&t>1.14)
       if(a.flip==null&&action&&t>1.753)use()
    }
    check(a.seen,'Never saw the portrait')
    if(activity)endActivity()
    check(rested.distanceTo(left.position)<.0001&&angle.angleTo(left.quaternion)<.0001,'Lap pose not restored')
    hush()
 }
 check(samples>960&&flights>50,'No free flight')
 for(const key of ['leadTable','leadIn','leadGap','cupTable','cupIn','cupGap']){
    check(report[key]<.8,key+' in mm '+[report[key],...when[key]])
 }
 check(report.leftReach<.76&&report.rightReach<.76,'Reach from the seat '+JSON.stringify({report,when}))
 check(report.speed<3.6,'Casting jumped '+[report.speed,...when.speed])
 return {samples,flights,report,when}
}
