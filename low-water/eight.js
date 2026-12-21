// An optional meeting on the upper road. Nothing in King's text
// connects him to the two offers printed side by side in 1778.
const eightDollars=(()=>{
 const saved=seed;seed=4091778
 const toby=actorAt('toby','toby','micah',29.54,106.77,-.79,1.752,'papers',{gear:movementRig('micah',1.752)})
 const sarah=actorAt('sarah','sarah','maggie',44.609,106.972,-1.056,1.684,'papers',{gear:movementRig('maggie',1.684)})
 const papers=pocketNotes(),book=aDoubleBook(papers),clipping=twoRewards(papers[0])
 const subject=book.root
 const b={toby,sarah,book,clipping,gather:0,log,tell,reply,loose,released}
 const scene=b.scene=atTheClasp(b)
 const wind=b.wind=blownDownTheRoad(b,papers)
 const arm=new V(),gift=new V()
 const goods=streetGoods('covered')
 sarah.group.add(goods)
 // Sarah needs a free hand to catch the bill. A willow bow over her
 // forearm carries the basket while she reaches. The two short ears
 // on the rim are for lifting it with both hands.
 const hoop=[]
 for(let k=0;k<=18;k++){
    const t=k*PI/18
    hoop.push([.215*cos(t),.095+.244*sin(t)**.847,0])
 }
 for(let side of [-1,1])spoolCable(goods,hoop.map(([u,v,w],k)=>
    [u+.004*cos(k*1.718)*side,v,w+side*(.0067+.002*sin(k*1.718))]),.0082,side>0?oldHemp:darkerHemp,40)
 for(let side of [-1,1]){
    spoolCable(goods,[[.202*side,.07,-.023],[.223*side,.116,0],[.202*side,.07,.023]],.0095,darkerHemp,12)
 }
 joinByMaterial(goods,darkerHemp)
 joinByMaterial(goods,oldHemp)
 movingShadows(goods)
 goods.scale.setScalar(.813)
 const loadPoint=new V()
 let active=false,stamp,shy=-180
 function log(){return journey.papers??={taken:0}}
 function tell(...words){
    sayHere(toby,...words)
    ambientDue=time+13
    shy=time
 }
 function reply(...words){
    sayHere(sarah,...words)
    ambientDue=time+13
    shy=time
 }
 function loose(){
    if(log().loose)return
    wind.launch()
 }
 function heard(id){
    const h=log()
    if(id==='lpBit')h.hook=true
    if(id==='lpMistake')h.foldHeard=true
    if(id==='lpChair')h.chair=1
    if(id==='lpBack')h.sorry=1
    if(id==='lpEnd')h.wait=1
    if(id==='lpNo')h.done=1
    if(id==='lpSon')h.sent=1
    if(id==='lpGive')h.gave=1
    if(id==='lpShop2')h.shop=1
    if(id==='lpRing')h.ring=1
 }
 function released(){
    const h=log()
    if(h.read&&!h.gave){
       if(!listening())tell(...(h.mark===1?['lpMud']:h.mark===2?['lpBrown']:[]),'lpGive')
       else converse(...(h.mark===1?['lpMud']:h.mark===2?['lpBrown']:[]),'lpGive')
       h.read=2
    }
 }
 function speakBook(hand){
    const h=log()
    if(activity||wind.busy()||!active||inSaddle()||tailWatch||escortActive())return
    if(!h.loose){
       if(!hand&&!h.intro){h.intro=1;tell('lpPardon','lpBit');return}
       scene.begin(true);return
    }
    if(currentTalker===toby&&listening()&&voiceId!=='lpOver'&&voiceId!=='lpInk')return
    if(h.taken&1){
       if(!h.read||hand)return scene.begin(false)
       if(!h.chair)return tell('lpBridge','lpYears','lpSize','lpChair')
       if(!h.sorry)return tell('lpFold','lpFold2','lpSaid','lpBack')
       if(!h.done)return tell(...(h.wait?[]:['lpAwake','lpWait','lpEnd']),'lpLeave','lpNo')
    }
    if(h.taken!==7&&!h.counted){h.counted=1;return tell('lpThree','lpThree2')}
    if(!(h.taken&1)){
       if(!h.askLost){h.askLost=true;return tell('lpWhere')}
       toby.greet=time;return
    }
    if(!(h.taken&4)&&!h.inLetter){h.inLetter=1;return tell('lpBills')}
    if(!(h.taken&2)&&!h.forBill){h.forBill=1;return tell('lpInk')}
    if(!h.origin){h.origin=1;return tell('lpAsk','lpHave','lpHave2')}
    if(!h.cold){h.cold=1;return tell('lpCold')}
    if(journey.brigade?.helped&&!h.pails){h.pails=1;return tell('lpHands')}
    if(!h.sent)return tell('lpSon')
    if(journey.comments.dwellTrade&&!h.shop)return tell('lpShop','lpShop2')
    if((h.taken&4)&&!h.ring)return tell('lpRing')
    if(!h.shirt){h.shirt=1;return tell('lpBad','lpBad2')}
    toby.greet=time
 }
 function speakSarah(){
    const h=log()
    if(activity||wind.busy()||!active||tailWatch||escortActive())return
    if(!h.loose)return reply('lpLock')
    if(h.caught&&!(h.taken&2)){
       wind.pick(wind.slips[1])
       return
    }
    if(!(h.taken&1)){
       if(dist(...windSpot(0))<.667)return reply('lpSole')
       return reply('lpLost')
    }
    if(!(h.taken&2))return reply('lpBlue')
    if(h.recipient&&!h.both){h.both=1;return reply('lpBoth')}
    if(!h.next){h.next=1;return reply('lpNext')}
    if(!h.father){h.father=1;return reply('lpFather')}
    sarah.greet=time
 }
 function windSpot(i){
    const o=wind.slips[i].root.position
    return [o.x,o.z]
 }
 function turn(g,dt,has,attending){
    const aim=Math.atan2(x-g.x,z-g.z)
    const target=attending?aim:g.angle+.16*cos(time*.43+g.h*7)
    const h=log()
    const glance=h.loose&&!h.read&&!(h.taken&1)&&g!==activeFace&&dist(g.x,g.z)>3
    const dir=glance?Math.atan2(wind.slips[0].root.position.x-g.x,wind.slips[0].root.position.z-g.z):target
    g.yaw+=clamp(normTurn(dir-g.yaw),-dt*2.981,dt*2.981)
    g.group.rotation.set(0,g.yaw,0)
    g.group.position.set(g.x,underfoot(g.x,g.z)-.019,g.z)
    if(g===toby){
       const up=has?0:1
       const lift=.957+.167*up+sin(time*1.61)*.011
       const shake=h.loose?0:.024*sin(time*6.871)*smooth(cos(time*2.08))
       gift.set(.02+shake,lift,.393-.067*up)
       if(!has){
          subject.position.copy(gift).applyQuaternion(g.group.quaternion).add(g.group.position)
          subject.rotation.set(-.369+.136*sin(time*1.737)+shake,g.yaw,.21+shake*4,'YXZ')
          book.pose(h.loose&&!h.done?1:0,h.loose&&!h.done?.421:0,0,h.loose?h.taken:7)
          subject.visible=true
       }
       for(let i=0;i<2;i++){
          const s=i?-1:1
          arm.copy(gift)
          arm.x+=s*(has?.209:.102)
          arm.y-=has?.162:i?.032:.014
          arm.z+=has?-.201:.016
          g.gear.grip(i,arm,has?.433:1,.422,-.578,.28)
       }
    }else{
       const up=b.gather
       g.gear.grip(0,arm.set(.357+.012*up,1.071+.044*up,.381-.03*up),1,.784,-.396,.041)
       g.gear.grip(1,arm.set(-.249,1.184,.416),up,.423,-.313,.537)
       const held=g.gear.hands[0]
       loadPoint.lerpVectors(held.elbow,held.toHand,.523)
       const swing=.028*sin(time*2.061)+.108*up
       goods.rotation.set(swing,.156,-.016-.054*up,'YXZ')
       goods.position.set(-loadPoint.z*g.h,loadPoint.y*g.h+.0172+.002*up,loadPoint.x*g.h)
         .sub(arm.set(0,.339*.813,0).applyQuaternion(goods.quaternion))
    }
    g.pace(g.step,0,clamp(normTurn(dir-g.yaw),-.538,.538),g===activeFace,.065,null,voiceShape,greetingNod(g)+(g===sarah?.023:.061+.061*cos(time*1.163)))
 }
 function hint(){
    if(phase||room||activity||inSaddle()||!active||escortActive()||inMeeting(x,z))return false
    const h=journey.papers
    if(!h?.loose||h.done||h.day!==journey.day||dist(37,107)>15.2||shy+94<time)return false
    label(h.read?'Look up from the clasp to speak to Toby.':h.taken&1?'Bring the newsprint to the man with the brown pocketbook, west of the church.':wind.slips[0].landed?'There’s a folded newspaper against the church fence by the corner.':'Step on a loose paper, or reach for it as it blows past.')
    return true
 }
 function tick(dt,allow){
    const present=!inPrologue&&!phase&&journey.day<2&&!room&&dist(37,107)<74.41
    toby.group.visible=sarah.group.visible=present
    active=!!present
    const busy=activity?.kind==='leather'
    if(!present){
       wind.clear()
       subject.visible=false
       if(!busy)scene.clear()
       return
    }
    const h=log()
    if(stamp!==h){stamp=h;shy=-180}
    const a=dist(toby.x,toby.z),d=dist(sarah.x,sarah.z)
    turn(toby,dt,busy,a<4.321||toby===activeFace)
    turn(sarah,dt,false,d<4.981||sarah===activeFace)
    wind.chase(dt,allow)
    if(!allow||activity||tailWatch||escortActive()||watching||journey.rest||transition||rowTask)return
    if((!listening()&&time>=ambientDue&&journey.session>16&&time>talkUntil)&&!inYard){
       if(a<4.65&&!h.intro&&!h.loose&&inView(toby.x,toby.z,.164)&&murmur('lpPardon')){
          h.intro=1;currentTalker=toby;ambientDue=time+18
       }
       if(d<4.4&&inSaddle()&&!h.horse&&murmur('lpHorse')){
          h.horse=true;currentTalker=sarah;ambientDue=time+23
       }
    }
    if(inSaddle())return
    if(a<3.382&&!blocked(toby.x,toby.z,x,z)){
       reachPerson(toby.x,toby.group.position.y+1.452,toby.z,.422,()=>speakBook(false))
       reach(subject.position.x,subject.position.y,subject.position.z,.23,()=>speakBook(true))
    }
    if(d<3.3&&!blocked(sarah.x,sarah.z,x,z)){
       reachPerson(sarah.x,sarah.group.position.y+1.337,sarah.z,.547,speakSarah)
       if(b.gather>.83)reach(...wind.slips[1].root.position.toArray(),.37,speakSarah)
    }
 }
 seed=saved
 return {tick,hint,heard,speakBook,speakSarah,log,scene,wind,toby,sarah,book,clipping,...(SIMULATION?{
   goods,armful:height=>{b.gather=height;turn(sarah,1/61,false,true)}
 }: {})}
})()
