// Sample the *posed* wrists against the moving tools at several play
// rates. This is intentionally separate from the scoring/route tests.
// Fast input can complete the work while a previous gesture is playing.
window.workMoves=({hz=60,skip=false,rapid=false,only='',shots=[]}={})=>{
 startSim()
 const distances={},when={},counts={},frames=[]
 const p=new V(),d=new V(),v=new V()
 const q=new T.Quaternion()
 let frame=0,stop,job,origin,next=0
 const inc=k=>counts[k]=(counts[k]||0)+1
 function peak(k,n){
    check(Number.isFinite(n),'Invalid '+k+' in '+job)
    if(distances[k]==null||n>distances[k]){
       distances[k]=+n.toFixed(6);when[k]=+(time-origin).toFixed(4)
    }
 }
 function reset(){
    holding=false;keys={}
    if(activity)endActivity()
    if(room)leave()
    if(phase!==0)resetStreet()
    phase=0;hush()
 }
 function station(name,where,id,data,visit,bench=true){
    if(only&&only!==name)return
    reset()
    const taleAt=Object.assign(tale(id),data)
    enter(where);advance(.63);hush()
    if(bench)lean()
    hush();advance(.528);hush()
    job=name;origin=time;stop=()=>{}
    visit(activity,taleAt,indoor.scene)
    reset()
 }
 const cache=new WeakMap()
 function watch(tag,hand){
    if(!hand.visible)return
    const rig=testHands.find(f=>f.hand===hand)
    check(rig,'No hand at '+tag)
    peak('wrist',rig.angle*180/PI)
    peak('edge',+rig.inFrame)
    inc(tag)
    const s=cache.get(hand)||{at:new V(),q:new T.Quaternion()}
    const dt=time-s.time
    hand.getWorldPosition(v)
    hand.getWorldQuaternion(q)
    if(s.frame===frame-1&&dt>.002&&dt<.111){
       peak(job+'Speed',s.at.distanceTo(v)/dt)
       peak(job+'Turn',q.angleTo(s.q)*180/PI/dt)
    }
    s.at.copy(v);s.q.copy(q);s.time=time;s.frame=frame
    cache.set(hand,s)
 }
 function play(t){
    const to=time+t
    while(time<to-.00001){
       const dt=Math.min(to-time,skip&&frame%19===6?.079:1/hz)
       update(dt);frame++
       dressFingers(indoor.scene)
       stop(dt)
       if(shots[next]!=null&&time-origin>=shots[next]){
          render()
          frames.push(R.domElement.toDataURL('image/jpeg',.908))
          next++
       }
    }
 }
 function tap(k,seconds){
    touchItem(k,.001)
    play(seconds)
 }
 station('oven','cook','bread',{stage:1,baked:0,attempts:0},(a,t)=>{
    const {cook,peel,left,right,turns,jobs,taken}=a.baking
    const seen=new Set()
    stop=()=>{
       watch('knead',right.hand);watch('fold',left.hand)
       check(!(right.hand.visible&&cook.hand.visible),'Two right hands at the oven')
       peak('orders',jobs.length)
       for(const j of jobs.slice(1)){
          if(j.kind!=='out')continue
          check(turns[j.id].obj.visible,'Loaf vanished from stone '+j.id)
          inc('waiting')
       }
       if(!cook.hand.visible)return
       check(peel.visible,'No peel under loaf')
       watch('oven',cook.hand)
       const feed=smooth((-peel.position.z-.431)/.617)
       peel.worldToLocal(cook.hand.getWorldPosition(p))
       peak('ovenGap',1000*p.distanceTo(d.set(0,.006,.351+.331*feed)))
       if(taken.visible&&jobs[0])seen.add(jobs[0])
    }
    const beat=rapid?.228:.553
    for(let i=0;i<4;i++){
       for(const key of ['bowl','knead','knead','stone'+i])tap(key,beat)
    }
    play(1.321)
    // Set all four loaves in the "ready" window and lift them in
    // quick succession. The normal voyage runs the actual baking clock.
    for(const b of turns){check(b.stage>=0,'No loaf');b.stage=.859}
    for(let i=3;i>=0;i--)tap('stone'+i,rapid?.091:.419)
    play(3.29)
    check(!jobs.length&&t.baked===4,'Unfinished batch')
    counts.borne=seen.size
 })
 station('press','orchard','apple',{stage:2,load:2,pressed:0,revolutions:1},a=>{
    const {hands,beam}=a.press.press
    stop=()=>{
       for(let i=0;i<2;i++){
          const g=hands[i]
          if(!g.hand.visible)continue
          watch('press',g.hand)
          if(g.contact<.999999)continue
          beam.worldToLocal(g.hand.getWorldPosition(p))
          inc(i?'outer':'inner')
          p.x=abs(p.x)
          peak('pressGap',1000*p.distanceTo(d.set(i?.393:.305,0,0)))
       }
       if(hands.every(h=>h.hand.visible)){
          const b=hands[0].hand.getWorldPosition(p).distanceTo(hands[1].hand.getWorldPosition(d))
          peak('closePress',1-b)
       }
    }
    // Click the live screw. Include slipping under excess pressure,
    // short lifts, and the reverse motion when the player lets go.
    keys.KeyE=true;tap('bar',1.323);keys={};play(1.649)
    for(let i=0;i<9;i++){
       holding=true;use();play(i?.439:.821)
       holding=false;play(.815)
    }
    play(1.076)
 })
 station('bell','church','bell',{stage:1,lesson:4,jingle:[]},a=>{
    const {four,bells}=a.ringers
    stop=()=>{
       for(const k of four){
          const hand=k.palm.hand
          watch('bell',hand)
          const age=time-k.stamp
          if(k.bell<0||!hand.visible||age<.163||age>.381)continue
          const {grip,bell}=bells[k.bell]
          const point=bell.localToWorld(d.copy(grip))
          peak('bellGap',point.distanceTo(hand.getWorldPosition(p))*1000)
          inc(k.far?'teacher':'player')
       }
    }
    for(const i of [1,5,2,4,3,3,1,4]){
       a.key('Digit'+i)
       play(rapid?.186:.486)
    }
    play(.98)
    a.undo()
    play(5.64)
 })
 station('cup','tavern','barlow',{stage:1,played:true},(a,t,scene)=>{
    startBarlow()
    const o=scene.userData.ordinary,at=new V()
    advance(.874);hush()
    let from=time
    stop=()=>{
       const f=clamp((time-from)/1.233)
       const s=smooth((f-.159)/.662)
       placeCup(o,s,at);gripMug(o,s,1)
       dressFingers(scene)
       watch('cup',o.grasp)
       o.cup.worldToLocal(o.grasp.getWorldPosition(p))
       peak('cupGap',1000*p.distanceTo(d.set(.103,.087,0)))
       peak('cupTurnError',o.cup.quaternion.angleTo(o.grasp.quaternion)*180/PI)
    }
    for(let i=0;i<4;i++){
       at.set(i&1?.157:-.149,0,i&2?.144:-.129)
       from=time
       play(1.234);frame++
    }
 },false)
 return {counts,distances,when,frames}
}
