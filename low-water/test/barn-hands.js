// Test the climbing cycle on the same rungs as the playable barn. These
// points are the horizontal axis of each dowel in the lean of the stiles.
window.tryTheStiles=({hz=60,drop=false,turn=0,tilt=0,back=false,still=false,shots=[]})=>{
 startSim()
 const old=prefs.still
 prefs.still=+still
 if(activity)endActivity()
 resetStreet()
 travelTo(...farmFoot)
 upTheBarn(tale('gable'))
 const a=activity
 check(a?.kind==='barn','Cannot start climb')
 const fists=timberWork.hands.slice(0,2).map(({hand},i)=>({
    hand,r:testHands.find(m=>m.hand===hand),last:new V(),old:new T.Quaternion(),held:false,i
 }))
 let next=0,count=0,now=0,hands=0,stopped=0,plant=0,missing=0,together=0,station=0,backwards=0
 const frames=[],distances={},when={},root=new V()
 const peak=(k,v)=>{
   check(Number.isFinite(v),'Invalid '+k)
   if(distances[k]==null||distances[k]<v){distances[k]=+v.toFixed(6);when[k]=+now.toFixed(4)}
 }
 const born=time
 for(let n=0;n<hz*9&&activity===a&&!a.walk;n++){
    const dt=drop&&n%12===10?.071:1/hz
    const rest=back&&now>1.936&&now<2.247
    const reverse=back&&now>2.248&&now<3.249
    if(rest)stopped++
    if(reverse)backwards++
    keys={KeyW:!rest&&!reverse,KeyS:reverse}
    yaw=turn*sin(now*2.287)
    if(tilt)pitch=tilt*cos(2.11*now)
    update(dt)
    now=time-born
    dressFingers(S)
    C.updateMatrixWorld(true)
    count++
    let holds=0
    for(const m of fists){
       const {hand,r}=m
       if(!hand.visible){m.held=false;continue}
       hands++
       // Shoulder line remains square to the rungs during free look.
       root.copy(C.position);root.y-=.216;root.z+=.064
       root.x+=m.i?.192:-.192
       peak('reach',root.distanceTo(r.wrist))
       peak('fold',r.angle*180/PI)
       peak('edge',r.inFrame?-r.end.z:0)
       peak('drape',r.drape)
       const rung=Math.round((hand.position.y-farmH)/.304)
       const dy=hand.position.y-farmH-.304*rung
       const dz=hand.position.z-farmZ-atRail(.304*rung)-.004
       if(rung>0&&rung<13&&hypot(dy,dz)<.001)holds++
       if(m.held){
          peak('speed',hand.position.distanceTo(m.last)/dt)
          peak('turn',hand.quaternion.angleTo(m.old)/dt)
       }
       m.held=true;m.last.copy(hand.position);m.old.copy(hand.quaternion)
    }
    if(a.rise>.28&&a.rise<2.552){
       station++
       if(holds>0)plant++
       else missing++
       if(holds===2)together++
    }
    if(next<shots.length&&now>=shots[next]){
       render()
       frames.push({t:now,frame:R.domElement.toDataURL('image/jpeg',.94)})
       next++
    }
 }
 keys={}
 const released=!fists.some(q=>q.hand.visible)
 const done=a.walk
 if(activity)endActivity()
 prefs.still=old
 return {frames,distances,when,done,count,hands,stopped,plant,missing,together,station,backwards,released}
}
