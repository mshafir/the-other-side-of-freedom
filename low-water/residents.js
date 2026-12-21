// Residents return to their post and turn towards a visitor. Walkers pause on
// sight of the player and remember whether they have already given directions.
const townsfolk=[],locals={},wandering=[],allAnimals=[],messengers=[],hotspots=[]
const mainSaveKey='low-water.brun.2'
let journey={day:0,opening:0,jail:0,ferry:0,watch:0,road:0,channel:0,
 saves:0,session:0,visits:{},comments:{},choices:{},seen:{},kits:{}}
// This man works inside the boat yard. Jonas can be several streets away.
locals.caulker={key:'caulker',role:'caulk',model:'hand',h:1.773}
const threads={}
function tale(key){return threads[key]??={stage:0,attempts:0,complete:false}}
function spokenDay(id){return journey.visits[id]||0}
function actorAt(key,role,model,u,v,face=0,h=1.7,kind='chat',opts={}){
 const group=new T.Group()
 S.add(group)
 const attire=streetDress(model,key)
 const g={key,role,model,attire,gear:opts.gear,x:u,z:v,angle:face,yaw:face,h,kind,group,anchor:[u,v],gaze:0,step:0,wait:0,pace:animateFigure(group,model,{h,attire,...opts})}
 group.position.set(u,underfoot(u,v),v);group.rotation.y=face
 group.visible=false
 locals[key]=g;townsfolk.push(g)
 return g
}
function nearestSpeaker(role){
 if(!role||room)return
 let near=11,who
 for(const npc of townsfolk)if(npc.role===role&&npc.group.visible){
    let d=dist(npc.x,npc.z)
    if(d<near){near=d;who=npc}
 }
 return who
}
function sayHere(g,...ids){
 g.gaze=time+5
 speech(...ids)
 currentTalker=g
}
function inView(u,v,limit=.54){
 let d=Math.max(.01,dist(u,v))
 return ((x-u)*sin(yaw)+(z-v)*cos(yaw))/d>limit
}
function normTurn(a){return Math.atan2(sin(a),cos(a))}
// A handful of trades have a separate pair of hands outside the shop.
// The same scan can work independently in a room and on the street.
const outsideWork=new Map()
function arrangeCast(){
 for(let args of [
  ['joiner','foreman','carpenter',-2.12,85,-1.78,1.8],
  ['keeper','gaoler','gaoler',176.95,115.74,2.24,1.78],
  ['jailWatch','watch','watch',169,120.3,2.24,1.85,'special',{marchCoat:'gaol-coat'}],
  ['ferryman','ferry','ferryman',-21.48,6.31,.73,1.77],
  ['jonas','hand','jonas',-118.58,6.28,1.2,1.81,'chat',{gear:movementRig('jonas',1.81)}],
  ['rounds','watch','watch',43,45.66,PI,1.806,'special',{marchCoat:'rounds'}],
  ['dinah','fruit','market',121,48.58,0,1.64],
  ['hester','bread','baker',75,46.54,PI,1.64],
  ['pieter','fish','pieter',342,5.3,-.95,1.73],
  ['isaac','forge','smith',-73.13,104.43,0,1.87,'chat',{gear:movementRig('smith',1.87)}],
  ['jacob','cart','carpenter',-128.191,105.176,0,1.78,'chat',{gear:movementRig('carpenter',1.78,true)}],
  ['daniel','groom','farmer',-68.2,61.75,0,1.8,'chat',{gear:movementRig('farmer',1.8)}],
  ['sexton','bell','clerk',68.2,89.72,-.43,1.73],
  ['mrs','herb','laundry',118,79.9,PI,1.63],
  ['grace','needle','seam',237.14,79.184,PI,1.66],
  ['hyde','laundry','dyer',302.9,106.16,.32,1.6,'chat',{gear:movementRig('dyer',1.6)}],
  ['eliza','wool','shepherd',15.8,211.66,.28,1.69],
  ['kitty','sail','kitty',-131,29.38,.3,1.68,'chat',{gear:movementRig('kitty',1.68)}],
  ['cooper','coop','cooper',186.108,25.746,0,1.77,'chat',{gear:movementRig('cooper',1.77,true)}],
  ['elias','farmer','farmer',-250,202.88,.23,1.72,'chat',{gear:movementRig('farmer',1.72)}],
  ['wood','clerk','clerk',115,122,-3,1.82],
  ['porter','teamster','rider',212.76,6.1,-.6,1.8],
  ['doyle','inn','doyle',296,130.7,PI,1.75],
  ['cook','dealer','inn',172,44.51,PI,1.57],
  ['hugh','miller','miller',-267,122.7,PI,1.78,'chat',{gear:movementRig('miller',1.78)}],
  ['maggie','apprentice','maggie',-259,39.55,.27,1.62,'chat',{gear:movementRig('maggie',1.62)}],
  ['jane','buyer','laundry',121,52.77,PI,1.61],
  ['rover','rider','rider',239,26.63,1.16,1.78],
 ])actorAt(...args)
 // Street conversations point to real people nearby. No camera snap or choice panel.
 const loops=[
  ['buyer','inn','buyerHeat',[102,34],[142,34],[142,58],[126,53],[101,53]],
  ['rider','farmer','cargo',[220,9],[266,9],[270,34],[211,34],[210,11]],
  ['needle','seam','hat',[280,110],[335,116],[333,77],[278,72]],
  ['yeoman','miller','tower',[41,100],[39,35],[93,35],[95,110]],
  ['groom','rider','spent',[-96,36],[-51,36],[-45,72],[-104,72]],
  ['teamster','rider','freight',[-282,63],[-168,48],[-169,118],[-270,120],[-272,143],[-289,145]],
  ['dealer','dyer','sunday',[-157,42],[-169,12],[-105,10],[-109,39]],
  ['clerk','clerk','cartRuts',[164,31],[182,34],[201,34],[208,66],[151,69],[151,33]],
  ['buyer','inn','fire',[-32,32],[22,33],[24,9],[-23,7]],
  ['apprentice','seam','skirt',[210,50],[211,102],[258,110],[272,67]],
  ['cart','carpenter','swamp',[81,114],[148,109],[150,69],[92,67],[94,111]],
  ['dealer','market','riverPrice',[-36,111],[-100,116],[-105,71],[-47,72]],
  ['yeoman','farmer','pastureWay',[-8,161],[-106,175],[-97,205],[7,222],[95,218]],
  ['cart','carpenter','waterLane',[60,8],[149,9],[150,34],[96,34],[95,9]],
  ['groom','carpenter','woodLane',[302,48],[355,54],[336,16],[302,13]],
  ['buyer','inn','keeperRoad',[130,158],[195,160],[210,207],[130,217]],
  ['rider','clerk','greatRoad',[-264,140],[-188,127],[-146,125],[-142,149],[-241,167]],
  ['needle','seam','trunk',[52,140],[65,161],[132,160],[148,112],[40,112]]
 ]
 loops.forEach(([role,model,line,...path],i)=>{
   const h=1.6+rand()*.21
   let g=actorAt('walk'+i,role,model,...path[0],0,h,'walk',{gear:wrists[model]?movementRig(model,h):null,tint:crowdMasks[(i*7+3)%crowdMasks.length]})
   Object.assign(g,{line,path,pedestrian:i,tag:pedestrianNames[i],next:1,retry:0,trail:[],walkingSpeed:1.01+rand()*.45})
   wandering.push(g)
 })
 for(let [i,[u,v]]of hayCarts.entries()){
   let a=i%2===0?0:.23
   let g=actorAt('mare'+i,'','mare',u+3.2,v-.314,-HALF,1.91,'animal')
   allAnimals.push(g)
   wall(g.x,g.z,2.42,.74,1.42)
 }
 const curSize=[.65,.698,.62,.603,.751]
 for(let [i,[u,v]]of [[145,56],[-67,75],[325,119],[-122,26],[185,103]].entries()){
   const dog=actorAt('hound'+i,'','dog',u,v,-HALF,curSize[i],'animal',{patch:i+1})
   dog.pet=true; allAnimals.push(dog)
 }
}
function faceVisitor(g,dt,d,walk=false){
 if(g.atWindow&&footTrade.visiting.pose(g,dt))return
 if(g.led&&wayfarer.turn(g,dt))return
 if(g.bargain&&marketCustomers.face(g,dt))return
 const chat=g.acrossAisle
 const friend=chat&&chat.pair.people[chat.pair.people[0]===g?1:0]
 const faceFriend=friend&&d>1.81
 const aim=g.reclaim?.turn??Math.atan2((faceFriend?friend.x:x)-g.x,(faceFriend?friend.z:z)-g.z)
 let watch=g.daily?haltForVisitor(g,d):activeFace===g||time<g.gaze||d<3.76||faceFriend
 if(!walk){
   let angle=watch||g.reclaim?.turn!=null?aim:g.angle+.113*sin(time*.38+g.x)
   g.yaw+=clamp(normTurn(angle-g.yaw),-dt*2.84,dt*2.84)
 }
 let work=!walk&&!watch&&(g.kind==='animal'||g.kind==='seller'||['cart','forge','bread','coop','herb','laundry'].includes(g.role))?.28+.42*sin(time*1.85+g.x):0
 const off=chat?.speaker===g
 const base=g.pace.floorHeight?g.pace.floorHeight(g,dt,walk):underfoot(g.x,g.z)
 const hunch=g.kind==='walk'&&!watch?squall.value.y*(.158+.063*sin(g.z*.422+time*1.64)):0
 // Measure the angle left to the neck after this step has turned
 // the shoulders. Otherwise both can try to lead on the same frame.
 g.group.rotation.y=g.yaw
 const turns=normTurn(aim-g.yaw)
 g.pace(g.step,walk?1:0,watch?turns:0,g===activeFace||off,work,null,off?chat.face:voiceShape,greetingNod(g)+(g.daily?.dip||hunch-(g.reclaim?.along?.715*g.gear.fold.value:g.key==='ned'?.947*g.gear.fold.value:0)))
 if(recoverableLoad(g))g.burden(walk,dt)
 g.group.position.set(g.x,base-.016,g.z)
}
// Keep the feet on the pavement and any load still in the arms.
// The greeting comes from the neck. A checkpoint can rewind the clock.
function greetingNod(g){
 const a=time-g.greet
 return a>0&&a<.739?.475*sin(PI*a/.739)**2:0
}
function movePerson(g,u,v,speed,dt,tolerance=.06){
 let a=u-g.x,b=v-g.z,d=hypot(a,b)
 const t=Math.min(speed*dt,d)
 if(d<tolerance)return false
 let q=Math.atan2(a,b)
 let nx=g.x+t*a/d,nz=g.z+t*b/d
 if(!free(nx,nz))return false
 g.yaw+=clamp(normTurn(q-g.yaw),-dt*4.6,dt*4.6)
 g.step+=g.pace?.travel?g.pace.travel(nx-g.x,nz-g.z,g.yaw,dt):t*5.06
 g.x=nx;g.z=nz
 if(!g.pet&&g!==locals.rounds)tread.steps(g,nx,nz)
 return true
}
// Day walkers follow complete traversable blocks. A single missed step
// at a diagonal fence used to make them turn around for good.
function amble(g,dt){
 if(g.led)return wayfarer.passage(g,dt)
 if(g.bargain)return marketCustomers.toStall(g,dt)
 if(g.atWindow)return false
 if(g.acrossAisle||g.wait>time||!g.together&&(g.gaze>time||g===activeFace)||dist(g.x,g.z)<(g.together?(g.leader?.315:.72):1.32))return false
 if(g.partner){
    const keep=footTrade.follow(g,dt)
    if(keep!=null)return keep
 }
 if(!g.trail.length){
   if(!g.paths)g.paths=[]
   const [u,v]=g.path[g.next],prior=(g.next+g.path.length-1)%g.path.length
   let last=g.path[prior],reuse=hypot(last[0]-g.x,last[1]-g.z)<.97
   let p=reuse&&g.paths[g.next]||footPath(g.x,g.z,u,v,16000,free,1,true)
   if(p.length){
     if(reuse)g.paths[g.next]=p
     g.trail=p.slice()
   }else{
     g.next=(g.next+1)%g.path.length;g.wait=time+1.21;return false
   }
 }
 const [u,v]=g.trail[0]
 let d=hypot(u-g.x,v-g.z)
 if(d<.091){
   g.trail.shift()
   if(!g.trail.length){
      g.wait=time+1.486+1.442*(1+sin(g.step*.49))
      if(g.together)g.wait=time+.12
      if(g.extra===0&&g.next===17&&footTrade.visiting.begin())g.wait=time+.53
      g.angle=g.yaw;g.next=(g.next+1)%g.path.length
      return false
   }
 }
 const [a,b]=g.trail[0]
 if(movePerson(g,a,b,g.walkingSpeed*(g.kind==='walk'?1+.236*squall.value.y:1),dt)){
    if(g.partner)g.paceWay=g.yaw
    return true
 }
 if(hypot(a-g.x,b-g.z)<.11)return false
 // If a handcart has moved into a route, approach the next street instead.
 g.paths[g.next]=null;g.trail=[];g.wait=time+.46
 g.next=(g.next+1)%g.path.length
 return false
}
function talkTo(g){
 if(g.led)wayfarer.end()
 if(marketCustomers.interrupt(g))return
 g.gaze=time+5
 journey.visits[g.key]=spokenDay(g.key)+1
 if(g.kind==='neighbour')return cabbageThief.speak(g)
 if(g.key==='jonas'&&boatNear())return talkOnBank(g)
 if(g.pet)return helloDog(g)
 if(g.kind==='helper')return streetTalk(g)
 if(g.kind==='freight')return atFreightGate(g)
 if(g.kind==='seller')return tradeChat(g)
 if(g.kind==='walk')return streetChat(g)
 if(returnVisit(g))return
 if(g.key==='rover'&&tale('forge').complete)return sayHere(g,tale('forge').waited?'waited':'emptySeat')
 const paper=tale('news')
 const extra=(g.key==='hyde'||g.key==='porter')&&paper.complete&&paper.to===g.key&&!paper.reported&&journey.session-paper.at>80
 if(optionalTalk(g)||storyTalk(g)){
    if(extra){paper.reported=true;converse(g.key==='hyde'?'wire':'wire2')}
    return
 }
 if(extra){paper.reported=true;sayHere(g,g.key==='hyde'?'wire':'wire2');return}
 if(g.key==='rover')return sayHere(g,'greatRoad')
 if(g.line)return sayHere(g,g.line)
 sayHere(g,'goOn')
}
function updatesInTown(dt,moving,nearWork=null){
 halfDoors.animate(dt,moving)
 marketLife()
 visitPorches(dt,moving)
 streetCarts(dt)
 porters.tick(dt,moving,nearWork)
 eightDollars.tick(dt,!nearWork)
 footTrade.visiting.step(dt,nearWork)
 if(!nearWork||journey.rear)muster.pass(dt)
 if(!nearWork)ferryCrowd(dt)
 brokenEgg.visible=!phase&&brokenEgg.day===journey.day&&dist(brokenEgg.position.x,brokenEgg.position.z)<23
 for(let boat of movingBoats){
   boat.rotation.z=.017*sin(time*.72+boat.position.x)
   boat.position.y=-1.35+sea+.053*sin(time*.84+boat.position.x)
 }
 for(let g of townsfolk){
   if(g===nearWork||g.kind==='push'||g.kind==='papers'||g.kind==='loader'||g.kind==='lodger'||g.kind==='shells'||g.kind==='passage'||g.kind==='porch'||g.kind==='wharf')continue
   const leaving=g.key==='jonas'&&!phase&&jonasComes(g,dt)
   let d=dist(g.x,g.z)
   let awake=!phase&&(journey.day<3||g.kind!=='walk')||phase===1&&g.kind==='animal'
   g.group.visible=!!(awake&&d<(g.kind==='special'?86:62)&&!g.hidden)
   const job=outsideWork.get(g)
   if(job)job.expose(g.group.visible,d)
   if(!g.group.visible){
      if(awake&&g.extra!=null&&!g.hidden)footTrade.far(g,dt)
      continue
   }
   if(g.partner)footTrade.atJail(g)
   if(g.extra===6&&inSaddle()&&d<4.86&&!listening()&&time>ambientDue&&!nearWork&&!transition&&!blocked(x,z,g.x,g.z))
       footTrade.address(g,true)
   if(g.cur){curInStreet(g.cur,d,moving,dt,!!nearWork);continue}
   if(g.kind==='special'||g.kind==='helper'&&activity?.kind==='buckets')continue
   const crossing=(g.kind==='walk'||g.kind==='helper'||g.kind==='freight')?passingWheel(g,dt):null
   const wash=g.key==='hyde'&&!phase&&(handleBlanket(g,dt,d)||carryingWash.turn(g,dt,d))
   const walk=wash?wash.walking:crossing??(g.key==='cook'?rainLife.takeShelter(g,dt):g.kind==='freight'?clearingTheLane(g,dt):g.daily?goAboutDay(g,dt,d):g.reclaim?collectGear(g,dt):leaving||(g.kind==='walk'||g.kind==='helper')&&amble(g,dt))
   if(job)job.work(dt,d)
   else if(!wash)faceVisitor(g,dt,d,walk)
   if(walk&&!phase&&d<11.4)hearShoes(g,d)
   if(nearWork||g.key==='hyde'&&washPorch.blind())continue
   if(!phase&&g.key==='daniel'&&inSaddle()&&d<7.85&&!blocked(x,z,g.x,g.z))amblingRemark(g)
   if(!phase&&g.kind==='freight')freightNews(g,d,moving)
   if(!phase&&g.kind==='helper'&&moving&&!g.led&&!g.bargain)passingWork(g)
   if(phase||inSaddle()||d>4.7||g.kind==='animal'||blocked(g.x,g.z,x,z))continue
   if(job)job.touch()
   g.daily?.touch?.(d)
   if(!g.atWindow&&d<3.3)reachPerson(g.x,g.group.position.y+g.h*.789,g.z,.58,()=>talkTo(g))
   if(!g.atWindow&&!g.together&&(moving||glassUp)&&d<3.46&&!g.bargain&&g.kind!=='neighbour')amblingRemark(g)
 }
}
function reactToPlayer(g){
 if(g.pet)return null
 if(journey.jail===0&&g.key==='joiner'&&!spoken.has('outside'))return 'lead'
 if(g.key==='hester'&&journey.jail>=2&&!tale('bread').complete)return 'flour'
 if(g.key==='dinah'&&!tale('scales').stage)return 'short'
 if(g.key==='isaac'&&!tale('forge').stage)return 'iron'
 if(g.key==='pieter'&&!tale('fish').stage)return 'bite'
 if(g.key==='sexton'&&!tale('bell').stage)return 'listenBell'
 if(g.key==='eliza'&&!tale('sheep').stage)return 'bleat'
 if(g.key==='grace'&&!tale('stitch').stage)return 'hem'
 if(g.key==='hyde'&&!tale('wash').stage)return 'quietly'
 if(g.key==='porter'&&!tale('cargo').stage)return 'list'
 if(g.key==='maggie'&&!tale('clay').stage)return 'potDrop'
 if(g.key==='hugh'&&!tale('grist').stage)return 'grStop'
 if(g.key==='judith'&&!tale('brother').stage)return 'netWait'
 if(g.key==='elias'&&!tale('apple').stage)return 'apCall'
 if(g.key==='turner'&&!tale('skittles').stage)return 'pinCall'
 if(g.key==='mrs'&&!tale('herb').stage)return 'leaf'
 if(g.key==='keeper'&&journey.jail===0)return 'jailer'
 if(g.key==='ferryman'&&journey.jail<2)return 'atFerry'
 return null
}
arrangeCast()

