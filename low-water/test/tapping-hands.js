// Measure the closed knuckles against the tabletop and the fingertips
// against the tin. Use the displayed vertices after the cuff shader.
tests.beatHands=()=>{
 if(activity)endActivity()
 hearJasper(2,2,'look')
 const a=activity,{cup}=a.kit
 const room=cup.parent
 room.updateWorldMatrix(true,true)
 if(!window.skinSample)window.scanSurfaces('^beat')
 const pt=new V(),board=new T.Matrix4(),rel=new T.Matrix4(),inv=new T.Matrix4()
 function surface(hand,key){
    const p=testHands.find(k=>k.hand===hand)
    const verts=[]
    const local=new T.Matrix4().copy(hand.matrixWorld).invert()
    p.mount.children[0].traverse(o=>{
       if(!o.isMesh)return
       window.skinSample(o,key,'duet',(g,orig,tri,points)=>{
          rel.copy(local).multiply(o.matrixWorld)
          for(let i=0;i<orig.length/3;i++)verts.push(pt.fromArray(points,4*i).applyMatrix4(rel).clone())
       })
    })
    check(verts.length>3000,'Missing knuckles '+key)
    return verts
 }
 const fists=testHands.filter(p=>p.hand.parent===room&&p.hand.visible).map(p=>p.hand)
 const left=fists.find(p=>p.scale.x<0),right=fists.find(p=>p.scale.x>0)
 const L=surface(left,'beatWood'),R=surface(right,'beatCup')
 const report={},when={}
 let frames=0,held=0
 const peak=(key,x)=>{
    if(report[key]==null||x>report[key]){report[key]=+x.toFixed(4);when[key]=+a.t.toFixed(4)}
 }
 function gap(hand,verts){
    board.copy(room.matrixWorld).invert().multiply(hand.matrixWorld)
    inv.copy(cup.matrixWorld).invert().multiply(hand.matrixWorld)
    let top=1,tin=1
    for(const v of verts){
       pt.copy(v).applyMatrix4(board)
       top=Math.min(top,pt.y-.8105)
       if(hand===left)continue
       pt.copy(v).applyMatrix4(inv)
       const r=hypot(pt.x,pt.z)
       const dx=r-(.041+.004*clamp((pt.y-.006)/.084))
       const lip=hypot(r-.045,pt.y-.092)-.0018
       tin=Math.min(tin,lip,Math.max(-pt.y,pt.y-.094,dx))
    }
    return hand===left?top:tin
 }
 let l=-1,r=-1
 const prev=[left.position.clone(),right.position.clone()]
 function sample(dt,label){
    update(dt)
    room.updateWorldMatrix(true,true)
    frames++
    for(let [i,h]of fists.entries()){
       // Include the direction change between consecutive beats.
       peak('speed',h.position.distanceTo(prev[i])/dt)
       prev[i].copy(h.position)
    }
    const wood=gap(left,L)*1000,tin=gap(right,R)*1000
    peak('woodIn',-wood);peak('tinIn',-tin)
    if(time-l>=.043&&time-l<.058)peak('woodGap',wood)
    if(time-r>=.043&&time-r<.058)peak(label+'Gap',tin)
    if(cup.rotation.z<-.09&&cup.rotation.z>-.985*PI){
       peak('turnGap',tin)
       held++
    }
 }
 function tap(code){
    if(code==='KeyA')l=time
    else r=time
    activityKey(code);keys[code]=false
 }
 function pattern(label){
    for(const code of ['KeyA','KeyD','KeyA','KeyA','KeyD','KeyD','KeyD','KeyA']){
       tap(code)
       for(let n=0;n<12;n++)sample(.009,label)
    }
    for(let n=0;n<18;n++)sample(.023,label)
 }
 pattern('rim')
 for(let n=0;n<620&&a.mode!=='knock';n++){update(.029);moveLine()}
 check(a.mode==='knock','Missing demonstration')
 moveLine();tap('KeyD')
 for(let n=0;n<340&&a.mode!=='warm';n++){
    moveLine()
    sample(.012,'rim')
 }
 check(held>28&&cup.rotation.z<-.979*PI,'Never turned over the cup')
 // Let the hand clear the rim before trying the inverted base.
 for(let n=0;n<27;n++)sample(.012,'rim')
 pattern('base')
 for(const field of ['woodIn','tinIn','woodGap','rimGap','turnGap','baseGap']){
    check(abs(report[field])<.95,field+' in mm '+JSON.stringify({report,when}))
 }
 check(report.speed<3.2,'Hand jumped '+JSON.stringify({report,when}))
 activityKey('Space');advance(1.58)
 check(!activity&&cup.rotation.z<-.979*PI,'Cup reset itself when standing')
 return {frames,held,report}
}
