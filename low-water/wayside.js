// Ask a person in the road, or keep the sketch in hand while walking.
// No scene switch. The market workers have business of their own. A person
// already walking can sometimes show Boston a way through the next block.
const wayQuestions=[
 ['Jail',177,115,12],['Water',181,103,4.71],['Ferry',-21,6,12],['Wharf',-118,3,14],
 ['Fork',9,5,6.61],['Tavern',-14,61,6],['Guard',43,45,6],['Livery',13,75,5],
 ['Bench',1,84,4],['Gable',-26,205,11],
 ['Bread',75,49,6],['Fish',342,5,5],['News',114,124,5],['Forge',-75,102,6],
 ['Aisle',193,51,18],['Bell',66,88,8],['Apple',-250,203,9],['Herb',120,82,5],
 ['Scales',122,51,9],['Clay',-259,38,4],['Stitch',238,80,6],['Sheep',16,211,5],
 ['Grist',-268,123,5],['Brother',352,39,6],['Cargo',213,6,9],['Wash',303,105,5],
 ['Sail',-131,29,5],['Board',296,131,5],['Skittles',-23,122,6],['Pitch',4,125,4]
].filter(([id])=>!!spokenTakes['way'+id])
function wantTheWay(target){
 // When he is following a lead, he asks for a place, not a name he
 // doesn't yet know. Don't confide the purpose of the walk in strangers.
 const [u,v]=target
 const specific=wayQuestions.find(([id,a,b,r])=>hypot(a-u,b-v)<r)
 return specific?'way'+specific[0]:['wayTurn','wayGround','wayBlind'][(journey.askCount||0)%3]
}
function toTheTurn(){
 let guide=null
 const any=(g)=>g.kind==='walk'||g.kind==='helper'||g.kind==='push'
 function end(){
   if(!guide)return
   const {g,arm}=guide
   if(arm!=null)g.gear.grip(arm,null,0)
   if(g.kind==='walk'){
      g.trail.length=0;g.gaze=time+.75
   }
   g.led=null
   pocket.fold()
   guide=null
 }
 function toSay(w){
    const [a,b]=w.target,g=w.g,dx=a-g.x,dz=b-g.z
    const near=hypot(dx,dz)<11.681&&!blocked(g.x,g.z,a,b)
    return near?'Near':abs(dx)>abs(dz)?dx>0?'East':'West':dz>0?'Fields':'River'
 }
 function point(w,answer=true){
    const g=w.g,a=toSay(w)
    const [u,v]=w.target
    // Face the actual landmark from wherever this conversation happened.
    const heading=Math.atan2(u-g.x,v-g.z)
    w.direction=heading
    w.phase='point'
    let s=normTurn(heading-g.yaw)>0?1:-1
    if(g.gear){
       if(g.goods==='wood')s=-1
       if(!g.load&&!g.gear.hands[s>0?0:1])s=-s
       if((!g.load||g.goods==='wood')&&g.gear.hands[s>0?0:1])w.arm=s>0?0:1
    }
    w.side=s
    w.face=heading-s*(w.arm==null?.215:.697)
    w.pointAt=time
    w.until=time+4.09
    g.gaze=time+4.84
    if(answer&&!listening()){
       const thank=['wayThank','wayRight','wayKind'][(journey.askCount||0)%3]
       sayHere(g,'road'+(g.roadRole||g.role)+a,a==='Near'?'wayThanks':thank)
    }
 }
 function escortPath(g,goal){
    const [u,v]=goal,d=hypot(g.x-u,g.z-v)
    if(d<25||g.kind!=='walk'||inMeeting(u,v)||!free(g.x,g.z))return null
    // Use the same walking corridor as the other residents. Do not cut
    // diagonally across a fence, take a shortcut through a room or go to sea.
    const path=plottedWalk(g.x,g.z,u,v)
    let leg=[],distLast=0,last=[g.x,g.z]
    const n=clamp(12+d*.132,16,27)
    for(let i=0;i<path.length;i++){
       const pt=path[i],a=pt[0],b=pt[1]
       if(b<2.72||inMeeting(a,b)||hypot(12-a,b-57)<10.11)break
       if(hypot(a-g.x,b-g.z)<.57&&i===0)continue
       let clear=true
       for(let k=1;k<=7;k++)if(!free(last[0]+k*(a-last[0])/8,last[1]+k*(b-last[1])/8))clear=false
       if(!clear)break
       if(hypot(x-a,z-b)<.483&&i<=2)continue
       leg.push(pt)
       distLast+=hypot(a-last[0],b-last[1]);last=pt
       if(distLast>n||hypot(a-u,b-v)<4.23)break
    }
    return distLast>=9.38?leg:null
 }
 function subject(){
   if(phase||room||activity||rowTask||inSaddle()||tailWatch||inYard||escortActive()||journey.rest||inPrologue||fieldMap||transition||watching&&studied<4)return null
   let best=null,score=.87
   const d=new V()
   for(let g of townsfolk){
      if(!any(g)||g.atWindow||g.hidden||!g.group.visible||g.lifting||g.reclaim||dist(g.x,g.z)>3.348||blocked(x,z,g.x,g.z))continue
      d.set(g.x,g.group.position.y+g.h*.817,g.z).applyMatrix4(C.matrixWorldInverse)
      const q=hypot(d.x,d.y)*1.34
      if(d.z>-.081||q>score)continue
      best=g;score=q
   }
   return best
 }
 function ask(){
    const g=subject()
    if(!g)return false
    if(guide?.g===g&&guide.phase==='ask'&&listening())return true
    if(guide?.g===g&&guide.phase==='lead'){point(guide);return true}
    if(listening()&&currentTalker&&currentTalker!==g&&currentTalker.kind!=='walk')return false
    const target=mapTarget()||directions()
    if(!target)return false
    end()
    if(g.bargain)marketCustomers.stop()
    const first=wantTheWay(target),road=escortPath(g,target)
    const w=guide={g,target,phase:'ask',start:time,road,leg:0,score:0,pace:0}
    g.led=w
    if(g.kind==='walk')g.trail=[]
    const answer=road?'Come':toSay(w)
    w.line='road'+(g.roadRole||g.role)+answer
    journey.askCount=(journey.askCount||0)+1
    journey.heardDirections=true
    sayHere(g,first,w.line,answer==='Near'?'wayThanks':null)
    g.gaze=time+8
    ambientDue=time+10
    pocket.showFor(5.54,target)
    return true
 }
 function passage(g,dt){
    let w=guide
    if(!w||g!==w.g)return false
    if(w.phase==='ask'){
       if(time-w.start>13.64||activeFace===g&&voiceId===w.line||!listening()){
          if(!w.road)point(w,false)
          else{
            w.phase='lead';w.depart=time+1.17;w.last=time
            g.gaze=time
            if(journey.askCount===1)converse('waySure')
          }
          pocket.fold()
       }
       return false
    }
    if(w.phase!=='lead'||time<w.depart)return false
    const range=dist(g.x,g.z)
    if(range>6.2){
       if(time-w.last>14.333||range>21){end();return false}
       if(!w.waited&&!listening()&&time-w.last>2.61&&range<11.072){
          w.waited=true
          sayHere(g,'road'+(g.roadRole||g.role)+'Stay')
       }
       return false
    }
    w.last=time
    const pt=w.road[w.leg]
    if(!pt){point(w);return false}
    const [a,b]=pt
    if(hypot(a-g.x,b-g.z)<.096){w.leg++;w.score=0;return false}
    if(hypot(a-x,b-z)<.684&&range<1.063){
       w.score+=dt
       if(w.score>1.54)point(w)
       return false
    }
    const ok=movePerson(g,a,b,1.916+clamp(3.77-range)*.268,dt)
    w.score=ok?0:w.score+dt
    if(w.score>.646)point(w)
    return ok
 }
 function turn(g,dt){
   const w=guide
   if(w?.g!==g||w.phase!=='point')return false
   if(time>w.until&&activeFace!==g){end();return false}
   g.yaw+=clamp(normTurn(w.face-g.yaw),-3.131*dt,3.131*dt)
   const age=time-w.pointAt
   const q=smooth((age-.139)*1.819)*smooth((w.until-time-.09)*1.244)
   const look=normTurn(Math.atan2(x-g.x,z-g.z)-g.yaw)
   if(w.arm!=null){
      const side=w.side,arm=new V(side*.535,g.h*(.714+.039*smooth(age*1.6)),.456)
      const extend=.914+.036*sin(age*3.934)
      arm.x*=extend
      g.gear.grip(w.arm,arm,q,.771,.377+.042*sin(age*4),-.531)
   }
   const glance=smooth((age-2.23)*2.18)
   g.group.rotation.y=g.yaw
   g.pace(g.step,0,clamp(normTurn(w.direction-g.yaw)*(1-glance)+clamp(look,-.577,.577)*glance,-.67,.67),g===activeFace,.114)
   if(recoverableLoad(g))g.burden(false,dt)
   return true
 }
 function tick(){
    if(!guide)return
    const {g}=guide
    if(phase||room||activity||rowTask||inSaddle()||tailWatch||inYard||escortActive()||transition||!g.group.visible||g.hidden||dist(g.x,g.z)>24)end()
 }
 return {ask,passage,turn,end,tick,active:()=>guide}
}
const wayfarer=toTheTurn()
