
// A small boatbuilder’s model. Equal totals across the beam, and equal moments
// fore and aft. The longer lever arm matters in the second load.
const freightWay=[[207,-20],[181,-28],[154,-41],[122,-46],[89,-33],[58,-43],[20,-30],[-15,-18],[-44,-32],[-74,-44],[-96,-31],[-117,-18]]
const potsRun=groupAt(S),cargoDeck=groupAt(bow),freightFloats=[]
const cargoMoored=smallBoat(S,5.49,1.85,0x654431)
cargoMoored.position.set(205.197,-.08,-14.71)
cargoMoored.rotation.y=-.019
cargoDeck.visible=potsRun.visible=false
let riverCasks,wharfCasks,secondMooring
function freightOnDeck(t,inTransit=false){
 if(!riverCasks){
    riverCasks=cargoFloat(cargoDeck)
    secondMooring=groupAt(cargoMoored,0,0,.774)
    wharfCasks=cargoFloat(secondMooring)
 }
 const weights=t.hold||[8,2,5,3,1,7,4,6]
 if(inTransit)riverCasks.manifest(weights)
 else wharfCasks.manifest(weights)
}
function waitForLighter(t){
 const ready=t.stage===4||t.stage===5
 const unloaded=t.stage===5
 const a=unloaded?-112.713:205.197,b=unloaded?-10.283:-14.71
 cargoMoored.visible=dist(a,b)<71&&!rowTask
 if(!cargoMoored.visible)return
 cargoMoored.position.set(a,sea,b)
 cargoMoored.rotation.y=unloaded?PI-.031:-.019
 if(ready)freightOnDeck(t)
 if(secondMooring)secondMooring.visible=ready&&!t.complete
}
for(let [i,[a,b]]of freightWay.entries()){
 let group=groupAt(potsRun,a,0,b)
 freightFloats.push(group)
 for(let s of [-1,1]){
   bit(group,knobShape,0x865331,0,.09,s*6.72,.34,.441,.34)
   bit(group,coinShape,0x795331,0,.962,s*6.72,.046,2.072,.046)
   bit(group,coinShape,0xffdda6,0,1.307,s*6.72,.05,.216,.05)
   // Rig the moving pennons when the river boats are ready.
 }
}
function stowage(a,table,t){
 t.hold??=[1,1,2,2,3,3,4,4]
 const bed=closeWork(a,table,.432,{h:.747,z:.361,down:1.19,fov:63.85,aspect:1.465,limit:1.02})
 a.workY=bed.at(0,.546,0).y
 const model=trimmedModel(bed.parent)
 const {hull,slots,drums}=model
 const level=cargoLimb(bed.parent,model,-.411,['Left','Right'])
 const list=cargoLimb(bed.parent,model,.411,['Far','Near'])
 // The driver leaves his knuckles on the other edge of the
 // counter, ready to trade places with the next drum Boston lifts.
 const rest=new V(-.196,.066,-.337)
 const mine=handOnTable(table),friend=handOnTable(table,{far:true,pale:true,coat:0x55462d,rest})
 const finger=handOnTable(table,{far:true,pale:true,point:true,coat:0x594729})
 const p=new V(),point=new V(),placed=new V()
 let held=-1,raised=null,travel=null,tag='',give=null,assist=0
 let turn=0,heel=0,advice=null,withdraw=-10
 const heavier=()=>t.stage>=3
 const working=()=>t.stage===1||t.stage===3
 const value=()=>weighHold(t.hold,heavier())
 a.hold={drums,slots,hull,value,get raised(){return held},get aid(){return give}}
 function putBack(){
    held=-1;raised=travel=give=advice=null
    a.grip=false
 }
 function lift(i){
    if(!working())return
    impact(291);rustle(822,.291,.068)
    if(held===-1){
       held=i
       raised={at:time,grab:!!(holding||keys.KeyE),start:a.hand.clone(),drag:false}
       travel=give=advice=null
       return
    }
    if(held===i){putBack();return}
    const j=held
    let n=t.hold[i],m=t.hold[j]
    t.hold[i]=m;t.hold[j]=n
    putBack()
    travel={to:i,from:j,at:time,across:slots[j].v-slots[i].v}
    a.until=time+.386;impact(181,.39);impact(159,.459,.044,.049)
    t.attempts++;saveWalk(true)
    const [end,side]=value()
    if(!end&&!side){
       if(t.stage===1)nextBeat("cargo",2,["freightMeet"],"Tell the cooper how it balances")
       else nextBeat("cargo",4,['freightDeal','freightBoat'],'A loaded boat at the big wharf')
       withdraw=time
       a.leave(1.178)
    }else advice={at:time+.91,end,side,i,j,n,m}
 }
 function consider(){
    if(!advice||time<advice.at)return
    const {end,side,i,j,n,m}=advice;advice=null
    if(!listening()&&working()&&held<0){
       if(n===m)say('pairEven')
       else if(!end)say('pairOne')
       else if(!side)say('pairTwo')
       else if(t.stage===3&&abs(end)>=24)say('pairBent')
       else if(t.stage===3&&abs(end)<16&&abs(i-j)>1&&
            ((m>n?i:j)%4===0||(m>n?i:j)%4===3))say('pairThird','pairDown')
       else if(t.stage===1&&t.attempts>=5&&!recentlySaid('pairTip',55))a.hint()
       else if(t.stage===3&&t.attempts===9&&!recentlySaid('freightDef'))converse('freightDef')
    }
 }
 for(let [i,o]of slots.entries()){
    bed.part("case"+i,o.pin,.186,()=>lift(i),working).rect=.187*bed.size
 }
 bed.area('timber',1.119,.311,-.126,.149,.263,()=>{
    impact(176)
    if(t.stage===3){
       if(!recentlySaid('pairAsk'))converse('pairAsk','pairQuarters','pairHole','pairNoCider')
    }else if(t.stage===1&&!recentlySaid('pairLighter'))converse('pairLighter','pairCost','pairWorth')
 })
 bed.area('cord',-1.121,.324,-.126,.144,.261,()=>{
    rustle(639,.293,.086)
    if(t.stage===3&&!recentlySaid('pairSour'))converse('pairSour','pairSour2')
    else if(!recentlySaid('pairMark'))converse('pairWeights','pairPaint','pairMark')
 })
 for(let [i,x]of [-.411,.411].entries()){
    bed.area('plate'+i,x,.099,.497,.357,.14,()=>{
       impact(137)
       if(t.stage===1&&!recentlySaid('pairWeights'))converse('pairWeights','pairPaint','pairMark')
       else if(t.stage===3&&!recentlySaid('pairComplaint'))converse('pairComplaint','pairFingers')
    })
 }
 a.status=()=>t.stage===3?'End loads count three times    ·    Trade two casks':t.stage===1?'Balance both sides and both ends':'Level'
 a.undo=putBack
 a.hint=()=>{
    if(!working())return optionalCopy('cargo')
    putBack()
    const tip=stowageTip(t.hold,heavier())
    if(!tip)return 'She’s level.'
    give=tip;assist=time
    const who=heavier()?'pairPoint':'pairTip'
    if(!recentlySaid(who,8))converse(who)
    return 'Trade the two he points to. '+(tip.transfers===1?'That should be enough.':'Let the boat settle and check the needles.')
 }
 a.onStart=()=>{
   withdraw=-10
   putBack()
   if(t.stage===1)converse('freightRule')
   else if(t.stage===3){if(!recentlySaid('freightDef'))converse('freightDef')}
   else{speech(t.stage===2?'pairWait':'freightBoat');a.leave(.86)}
 }
 a.onEnd=()=>{
    putBack()
    mine.off();friend.off();finger.off();a.update(0)
 }
 function over(){
   const name=a.hover?.name
   return name?.startsWith('case')?+name.slice(4):-1
 }
 function indicate(h,d,hand,nudge=.018){
   h.base.localToWorld(point.set(.087,.118,.028))
   point.sub(table.position)
   let angle=clamp(.331-point.x*.71,-.27,.55)
   hand.show(point,d,.747*d,-.221*d,.009,angle*d,.021+nudge)
 }
 a.update=dt=>{
    const active=a===activity
    if(active)consider()
    if(active&&raised?.grab){
       if(raised.start.distanceToSquared(a.hand)>.0068)raised.drag=true
       if(!holding&&!keys.KeyE){
          raised.grab=false
          if(raised.drag){
             const n=over()
             if(n>=0&&n!==held)lift(n)
             else putBack()
          }
       }
    }
    const [bow,across]=value()
    const y=-clamp(bow*(heavier()?.00314:.0085),-.086,.086)
    const x=clamp(across*.00669,-.121,.121)
    if(!dt){heel=turn=0;hull.rotation.x=x;hull.rotation.z=y}
    else{
       for(let f=0;f<dt;f+=.011){
          let u=Math.min(.011,dt-f)
          turn+=u*((x-hull.rotation.x)*199-turn*12.56)
          heel+=u*((y-hull.rotation.z)*197-heel*13.37)
          hull.rotation.x+=turn*u;hull.rotation.z+=heel*u
       }
    }
    level(bow,dt);list(across,dt)
    let k=t.hold.join('')
    if(k!==tag){
       tag=k
       for(let i=0;i<8;i++)drums[i].set(t.hold[i])
    }
    mine.off();friend.off();finger.off()
    const drag=held!==-1&&raised?.drag
    const slot=drag?over():-1
    if(travel&&time-travel.at>.837)travel=null
    let part=travel?smooth((time-travel.at-.242)/.388):0
    let lead=give?(time-assist)%4:0
    let shown=give&&time-assist<8?(lead<2?give.from:give.to):-1
    const leaving=withdraw>0?time-withdraw:0
    rest.z=-.337-.632*smooth((leaving-.678)/.457)
    if(active&&(working()||leaving>0)&&!travel&&shown<0)friend.show(rest,0,0,0,.009,0,.039)
    for(let [i,c]of drums.entries()){
       let {u,v}=slots[i]
       let spot=c.base.position
       let x=u,z=v,y=.187,tilt=0,turn=0
       if(i===held){
          const f=smooth((time-raised.at-.193)/.173)
          y+=.197*f
          tilt=.211*f
          if(drag){
             const aim=bed.cursor()
             x+=(clamp(aim.x,-.891,.891)-x)*f;z+=(clamp(aim.z+.126,-.36,.36)-z)*f
             turn=(x-u)*.115
             if(!listening()&&time>raised.at+1.437&&t.stage===3&&
                i%4>0&&i%4<3&&abs(x)>.578)say('pairThird','pairDown')
          }
       }else if(travel&&(i===travel.to||i===travel.from)){
          const own=i===travel.to
          const other=slots[own?travel.from:travel.to]
          const arc=sin(part*PI)
          x+=(other.u-u)*(1-part)
          z+=(other.v-v)*(1-part)
          if(!own){
             x-=arc*travel.across*.868
             z-=arc*clamp(abs(other.u-u)*.68,.19,.412)
          }else if(!travel.across)z+=arc*.131
          y+=own?.181*(1-part)+.131*arc:.296*arc
          turn=(own?1:-1)*arc*.137
          tilt=(own?.113:-.19)*arc
       }else if(slot===i&&slot!==held){
          z-=.113;y+=.046
       }
       p.set(x,y,z)
       if((drag||travel)&&dt)spot.add(p.sub(spot).multiplyScalar(1-Math.exp(-dt*24.83)).clampLength(0,dt*7.36))
       else spot.copy(p)
       c.base.rotation.set(tilt,turn,0)
       if(i===held&&active){
          indicate(c,smooth((time-raised.at)/.316),mine)
       }else if(travel&&active&&i===travel.to)indicate(c,smooth((.824-time+travel.at)/.293),mine)
       else if(travel&&active&&i===travel.from)indicate(c,
          smooth((time-travel.at)/.261)*smooth((.836-time+travel.at)/.24),friend)
       if(shown===i){
          c.base.localToWorld(placed.set(-.067,.14,-.071))
          placed.sub(table.position)
          const d=lead%2
          finger.show(placed,smooth(d/.365)*smooth((2-d)/.459),.31,-.281,.009,.134,.022)
       }
    }
    a.grip=held>=0
 }
}
episode('cargo','One trip','porter',{
 others:['cooper','jonas'],
 accepts:()=>false,
 wants:(t,k)=>t.stage===2&&k==='cooper'||t.stage===5&&k==='jonas',
 accept:(t,k)=>k==='cooper',
 where:t=>[null,'quay','cooper','quay',[207.1,-14.84,'Loaded boat · big wharf'],'jonas'][t.stage],
 note:t=>[
  'The driver at the big wharf is trying to settle a wager. He has a brother who makes barrels.',
  'In the storehouse, the little model needs equal loads on both sides and both ends.',
  'The cooper’s coming to the storehouse. If we miss each other, he keeps a shop between the market and big wharf.',
  'The second load is less forgiving. Balance the model again in the storehouse. The outer casks pull three times as hard.',
  'Board the boat at the big wharf. Take the freight upriver through the gaps in the fishing nets.',
  'Ask Jonas at the long wharf to tell the driver what he saw.'
 ][t.stage],
 say(t,k){
   if(k==='jonas')return resolve("cargo","They settled their wager. Jonas showed me how to set the oars to counter the current.",'oars','pairDamp',t.damp?'pairAlmost':'pairFine','freightThrough','freightPay','freightEnd')
   if(k==='cooper'&&t.stage===2){
     t.hold=[1,2,3,4,5,6,7,8]
     return nextBeat("cargo",3,['freightDoubt','freightDef'])
   }
   if(k==='cooper')return speech(t.stage===3?'freightDef':t.stage===4?'freightBoat':'freightLoot')
   if(!t.stage)return nextBeat("cargo",1,['freightAsk','freightKing','freightBet','freightModel'])
   speech(['','freightModel','pairWait','freightModel','freightCare','freightEnd2'][t.stage])
 },
 tick(t){
   waitForLighter(t)
   if(t.stage===4&&dist(206,-14.71)<5.19)reach(206,.71,-14.71,1.36,()=>{
     freightOnDeck(t,true);cargoMoored.visible=false;cargoDeck.visible=potsRun.visible=true
     beginRowTask('cargo',207,-20,1.226,{gate:1})
     speech('pairRope','freightCare','freightRope')
   })
 },
 again:['freightEnd2']
})
registerRoom('quay','cargo','porter',stowage,'freight',{furnish:brothersBet})
function freightRun(dt){
 const r=rowTask,i=r.gate
 loadCheck.reachEnd(r)
 for(let [k,g]of freightFloats.entries()){
    g.visible=k>=i
    g.position.y=sea+sin(time*1.92+k)*.128
    g.rotation.z=.08*sin(k*82+time*.77)
 }
 const [a,b]=freightWay[i]
 let angle=normTurn(Math.atan2(x-a,z-b)-r.angle)
 if(x<=a+.67&&abs(z-b)<6.61||dist(a,b)<3.91){
   if(++r.gate===freightWay.length){
    cargoDeck.visible=potsRun.visible=bow.visible=false
    seating.visible=frontRope.visible=true
    rowTask=null
    travelTo(-116,-13.66,PI)
    $("stance").textContent=""
    nextBeat('cargo',5,[],'Jonas   ·   At the head of the wharf')
    return
   }
   toll(630,.021)
   if(i===7)speech('freightBell')
 }
 const clip=offshore.some(([u,v])=>dist(u,v)<4.48)
 if(x<a-1.7||x>220||z< -67||z> -11||clip||deck(x,z)){
    const [m,n]=freightWay[i-1]
    let dir=Math.atan2(m-a,n-b)
    travelTo(m,n,dir,-.18);r.gate=i;r.v=0;r.rudder=0;r.angle=dir
    label(clip?'Watch for anchored boats.':'The net caught an oar. Line up the next pair of flags.')
    const t=tale('cargo');t.damp=true;t.attempts++
    if(!recentlySaid('freightCatch',39))speech('freightCatch')
    else if(!recentlySaid('pairOther',16))converse('pairOther')
 }
 $('stance').textContent=i+' / '+(freightWay.length-1)+'    ·    '+(abs(angle)>.362?(angle>0?'D   Turn left':'A   Turn right'):'Between the flags')
}

