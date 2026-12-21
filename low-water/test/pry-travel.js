// A mouse can move across a whole board between two draws. Test the
// moving iron itself as well as the hands and the persisted milestones.
tests.pryTravel=()=>{
 const report={},when={}
 let samples=0,lifts=0
 const pos=new V(),tip=new V(),grasp=new V()
 for(const hz of [24,60,120]){
    stepVisit('0:.729:1:1')
    const a=activity,t=silverStory().tread
    const {base,hammerRest,nail,head,grip,hole,bridge,scraps,hammer,target}=a.kit
    const {hand}=grip
    const dt=1/hz,oak=scraps[1].item
    const lastNail=nail.position.clone(),lastHead=new V(),lastGrip=new V(),lastOak=new V()
    let first=true,held=false,fly=-1,high=0
    const peak=(key,v)=>{
       if(report[key]==null||v>report[key]){report[key]=+v.toFixed(5);when[key]=[hz,+a.t.toFixed(3)]}
    }
    function run(duration){
       for(let n=0;n<Math.ceil(duration*hz)&&activity;n++){
          update(dt)
          samples++
          const p=nail.position
          tip.copy(head.position).applyQuaternion(hammer.quaternion).add(hammer.position)
          peak('nail',p.distanceTo(lastNail)/dt)
          if(!first){
             peak('hammer',tip.distanceTo(lastHead)/dt)
             if(t.fit)peak('oak',oak.position.distanceTo(lastOak)/dt)
          }
          first=false
          if(hand.visible&&held)peak('palm',hand.position.distanceTo(lastGrip)/dt)
          held=hand.visible
          if(held&&!t.removed&&a.t>1.12){
             grasp.set(0,.027,0).applyQuaternion(hammer.quaternion).add(hammer.position)
             peak('grip',grasp.distanceTo(hand.position))
          }
          if(t.removed&&fly<0)fly=time
          if(fly>0){
             high=Math.max(high,p.y)
             if(time-fly>.405){
                peak('land',p.distanceTo(pos.set(-.132,.005,-.046)))
                check(high>.139,'Nail did not clear the step')
             }
          }
          lastHead.copy(tip);lastNail.copy(p);lastGrip.copy(hand.position);lastOak.copy(oak.position)
       }
    }
    function aim(v,hit=true){
       pos.copy(v).add(base.position).project(C)
       a.hand.set(pos.x,pos.y);a.onAim()
       if(hit){keys.KeyE=true;use()}
    }
    function pull(){
       aim(hole)
       if(!t.caught){
          a.hand.x+=.509/C.aspect;a.onAim()
          run(.15)
       }
       a.hand.y-=.481;a.onAim()
       run(.076);keys={};run(1.221)
       lifts++
    }
    aim(hammerRest);keys={};run(.797)
    pull();check(t.raised&&!t.removed,'Missed first pull')
    aim(bridge);keys={};run(1.41)
    pull();check(t.removed&&fly>0,'Missed second pull')
    aim(scraps[1].rest);keys={};run(.29)
    aim(target,false);run(1.628);check(t.fit,'Oak not seated')
    for(let j=0;j<8&&!t.fixed;j++){
       aim(target);run(j===1?.76:.074)
       keys={};run(.844)
    }
    check(t.hard&&t.fixed,'Missing hard blow at '+hz)
    endActivity();hush()
 }
 for(let [name,max]of Object.entries({nail:2.7,hammer:3.7,palm:4.8,oak:1.6,grip:.001,land:.0001})){
    check(report[name]<=max,name+' '+JSON.stringify({report,when}))
 }
 return {samples,lifts,report}
}
