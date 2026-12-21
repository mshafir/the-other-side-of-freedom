// Deliberately catch a dark apple after collecting two sound ones.
// One run rescues the pair, the second lets the bad one spoil a neighbour.
function wrongApple(hz,quick,still,photo=null,contact=null){
 const dt=1/hz,t=tale('apple')
 const before=prefs.still
 prefs.still=+still
 if(activity)endActivity()
 t.picked=0;t.stage=1
 catchFruit(t,pluck[0])
 const a=activity
 hearAll();use()
 let k=0,frames=0,peak=0,turn=0,high=0,poses=0
 while(!a.reject&&k++<hz*27){
    const dest=a.track?.u??a.basket
    keys={KeyD:a.basket<dest-.119,KeyA:a.basket>dest+.119}
    update(dt)
 }
 keys={}
 check(a.reject&&a.earned===2,'Did not collect the third apple '+a.earned)
 const start=time
 const last=new V(),q=new T.Quaternion(),hand=bushelHands[1].hand
 let cast=false
 while(a.reject&&time-start<13){
    if(quick&&!cast&&time-start>.684){
       check(action,'No chance to save the pair')
       use();cast=true
    }
    update(dt)
    if(!still){
       if(frames){
          peak=Math.max(peak,last.distanceTo(hand.position)*hz)
          turn=Math.max(turn,q.angleTo(hand.quaternion)*hz)
       }
       if(a.reject?.gone)poses++
       if(a.reject?.take!=null&&contact)contact.sample(a.reject,time-a.reject.take,hz)
       high=Math.max(high,hand.position.y)
       last.copy(hand.position);q.copy(hand.quaternion)
    }
    if(photo)photo(time-start)
    frames++
 }
 check(!a.reject&&!rotten.visible,'Stuck with rotten fruit')
 check(a.earned===(quick?2:1),'Wrong apples lost')
 check(still||poses>.32*hz&&peak<4.62&&turn<9&&high>.503,'Sorting gesture '+[hz,peak,turn,high,poses])
 advance(.391,.025)
 check(a.track&&!a.reject,'Tree stopped dropping fruit')
 endActivity();prefs.still=before
 return {hz,quick,still,frames,peak,turn,poses}
}
// Probe the actual finger vertices after opening the fist. Cast from the
// middle of the apple to those vertices, using the photo scan itself.
function orchardContact(){
 if(!window.skinSample)window.scanSurfaces('^fruit')
 const hand=bushelHands[1].hand,own=testHands.find(k=>k.hand===hand)
 const v=new V(),p=new V(),ray=new T.Ray(new V(0,stockShapes.apples?0:.014,0)),hit=new V()
 const {attributes,index}=appleShape
 const verts=Array.from(index.array,i=>new V().fromBufferAttribute(attributes.position,i))
 // Group triangles by longitude before the hundreds of thousands of rays.
 const n=144,bins=Array.from({length:n},()=>[])
 const angle=u=>Math.atan2(u.x,u.z)
 for(let i=0;i<verts.length;i+=3){
    const a=angle(verts[i]),b=a+normTurn(angle(verts[i+1])-a),c=a+normTurn(angle(verts[i+2])-a)
    let lo=Math.floor(n*Math.min(a,b,c)/(2*PI)),hi=Math.floor(n*Math.max(a,b,c)/(2*PI))
    if(hi-lo>=n/2){lo=0;hi=n-1}
    for(let j=lo;j<=hi;j++)bins[(j+n)%n].push(i)
 }
 const local=new T.Matrix4(),apple=new T.Matrix4()
 const peaks={}
 let worst=0,gap=0,takes=0,at,bad
 function delta(){
    ray.direction.subVectors(v,ray.origin)
    const d=ray.direction.length()
    if(d>.123)return .012
    ray.direction.normalize()
    const sector=(n+Math.floor(n*angle(v)/(2*PI)))%n
    for(const i of bins[sector]){
       if(!ray.intersectTriangle(verts[i],verts[i+1],verts[i+2],false,hit))continue
       return .619*(d-hit.distanceTo(ray.origin))
    }
    return .012
 }
 function sample(q,t,hz){
    if(t<.26||t>1.07)return
    const fruit=q.gone?appleBoughs.children.findLast(o=>o.geometry===appleShape):rotten
    let finger=.012,thumb=.012
    carrier.updateWorldMatrix(true,true)
    fruit.updateWorldMatrix(true,false)
    if(q.gone){
       check(fruit.material===rotten.material,'Thrown apple changed colour')
       if(!q.probed){takes++;q.probed=true}
    }
    own.mount.children[0].traverse(o=>{
       if(!o.isMesh)return
       window.skinSample(o,'fruit','picking',(geom,src,tri,out)=>{
          local.copy(hand.matrixWorld).invert().multiply(o.matrixWorld)
          apple.copy(fruit.matrixWorld).invert().multiply(o.matrixWorld)
          for(let i=0;i<src.length/3;i++){
             v.fromArray(out,i*4).applyMatrix4(apple)
             if(v.lengthSq()>.143**2)continue
             const d=delta()
             p.fromArray(out,i*4).applyMatrix4(local)
             if(p.z>0)thumb=Math.min(thumb,d)
             else finger=Math.min(finger,d)
          }
       })
    })
    const overlap=-1000*Math.min(thumb,finger)
    const mode=t<.484?'approach':q.gone?'launch':'grip'
    if(!peaks[mode]||peaks[mode][0]<overlap)peaks[mode]=[+overlap.toFixed(3),+t.toFixed(3),hz,q.late]
    if(worst<overlap){worst=overlap;at=[hz,+t.toFixed(3),q.late]}
    if(t>=.484&&t<.814&&gap<1000*Math.max(thumb,finger)){
       gap=1000*Math.max(thumb,finger);bad=[hz,+t.toFixed(3),q.late]
    }
 }
 return {sample,report(){return {takes,worst,gap,at,bad,peaks}}}
}
function fruitTrials(tolerance){
 const result=[],contact=orchardContact()
 for(let hz of [24,60,120])for(let quick of [true,false])for(const still of [false,true])result.push(wrongApple(hz,quick,still,null,contact))
 const grip=contact.report()
 check(grip.takes===9&&grip.worst<tolerance&&grip.gap<tolerance,
       'Apple left the fingers or went through them '+JSON.stringify(grip))
 return {...grip,cases:result.length,frames:result.reduce((x,b)=>x+b.frames,0),peak:Math.max(...result.map(b=>b.peak))}
}
tests.sortApples=()=>{
 const loaded=stockShapes.apples
 check(loaded,'Missing scanned fruit')
 const scanned=fruitTrials(1.1),geometry=appleShape.clone()
 // A slow connection can leave the simpler model on the tree.
 try{
    stockShapes.apples=null;appleShape.copy(ripeApple())
    return {scanned,waiting:fruitTrials(1.8)}
 }finally{
    appleShape.copy(geometry);stockShapes.apples=loaded
 }
}
window.orchardShots=(times,quick=true)=>{
 startSim()
 const shots=[]
 wrongApple(60,quick,false,t=>{
    if(t>=times[shots.length]){
       light();render()
       shots.push(R.domElement.toDataURL('image/jpeg',.93))
    }
 })
 return shots
}
