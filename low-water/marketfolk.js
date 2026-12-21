
// They can be found going about their own business both before and after
// the commotion. The two lines draw from people who are already here.
const streetHands=[]
function morningTraffic(){
 const old=seed
 seed=45181
 const roster=[
  ['fenn','smith',1.852,0xbd8062,null,[115,64],[129,65],[133,53],[116,53]],
  ['hal','hand',1.742,0xe8a967,'crate',[103,56],[105,43],[105,38],[111,37],[103,60],[108,62]],
  ['giles','walker',1.81,0x82a893,'wood',[128,65],[132,64],[142,63],[143,55],[127,53]],
  ['perry','will',1.772,0xadb8d6,'cord',[130,46],[138,37],[144,55],[128,55],[108,53],[108,45]],
  ['hannah','judith',1.697,0x72ad87,'covered',[120,57],[128,57],[133,63],[141,55],[115,55]],
  ['beth','maggie',1.664,0xb57b79,'eggs',[116,52],[114,46],[127,46],[127,53],[116,57]],
  ['price','gideon',1.82,0x927053,'linen',[127,54],[114,55],[105,67],[121,67],[125,57]],
  ['abby','kitty',1.618,0xb84c42,null,[132,61],[128,53],[135,54],[132,58]]
 ]
 for(let [j,[name,model,h,tint,goods,...path]]of roster.entries()){
    const g=actorAt(name,name,model,...path[0],0,h,'helper',{gear:movementRig(model,h,!!goods),tint})
    Object.assign(g,{crew:j,next:1,trail:[],walkingSpeed:1.02+.278*sin(2.49*j),path,load:null,offDuty:false})
    if(goods)carryGoods(g,goods)
    streetHands.push(g)
 }
 seed=old
}
morningTraffic()

function streetTalk(g){
 if(secondSun.atMarket(g))return
 const replies=[],id=g.key,j=g.crew,result=journey.brigade
 const today=journey.day,log=journey.comments
 const add=(...lines)=>replies.push(lines)
 if(id==='perry'&&journey.papers?.sent)add('lpMarket','lpMarket2','lpMarket3')
 if(id==='perry'&&journey.papers?.taken===7)add('lpWind','lpWind2')
 if(result){
   if(today>result.day){
      if(id==='abby')add(result.saved?'coalReturn':'coalReturnBad')
      if(id==='hannah'&&today===result.day+1)add('coalDay')
      if(id==='perry'&&result.helped)add('coalKnow')
   }
   if(id==='price'){
      add('coalNews')
      add('coalStory','coalStory2','coalStory3','coalStory4','coalStory5','coalStory6')
   }
   if(id==='perry')add('coalName','coalName2','coalName3','coalName4','coalName5')
   if(id==='hal')add('coalDamp','coalDamp2')
   if(id==='abby')add('coalNod')
   if(id==='fenn')add('coalAsk')
   if(id==='beth')add('coalDry')
   if(id==='giles')add('coalDrink')
   if(id==='hannah'&&result.helped)add('coalGood','coalGood2','coalGood3')
 }
 if(id==='perry'){
    if(journey.ferry>=3)add('dwellRiver','dwellRiver2','dwellRiver3')
    add('dwellName','dwellName2','dwellName3')
    add('dwellTrade')
 }
 if(id==='price'){
    if(fitted)add('dwellSash','dwellSash2','dwellSash3','dwellSash4','dwellSash5')
    add('dwellEye','dwellEye2','dwellEye3')
 }
 if(id==='abby'){
    if(tale('stitch').stage)add('dwellA','dwellA2','dwellA3')
    if(tale('news').stage)add('dwellSkin','dwellSkin2','dwellSkin3')
    add('dwellA4')
 }
 if(id==='giles'){
   if(tale('aisle').complete&&tale('aisle').completeDay<today)add('dwellGo3')
   add('dwellGo');add('dwellGo2')
 }
 if(id==='hal'){
    if(tale('fish').complete)add('dwellP','dwellP2','dwellP3')
    add('dwellP4')
 }
 if(id==='beth'){
    if(tale('scales').complete){
       if(journey.choices.scales==='feed')add('dwellEgg5','dwellEgg6')
       else add('dwellEgg7')
    }
    add('dwellEgg','dwellEgg2','dwellEgg3');add('dwellEgg4')
 }
 if(id==='hannah'){
    if(tale('wash').complete)add('dwellH5')
    add('dwellH','dwellH2','dwellH3');add('dwellH4')
 }
 if(id==='fenn'){
    if(tale('sheep').complete)add('dwellOx5','dwellOx6')
    add('dwellOx','dwellOx2','dwellOx3');add('dwellOx4')
 }
 const words=replies.find(q=>!log[q[0]])
 if(words){
    if(words[0]==='dwellEgg')dropEgg()
    return passRemark(g,words)
 }
 g.gaze=time+1.63;g.greet=time
}
function passingWork(g){
 if(listening()||time<ambientDue||inYard||escortActive()||tailWatch||dist(g.x,g.z)>2.88)return
 const id=(!inSaddle()&&keys.ShiftLeft?{price:'dwellHalt',beth:'dwellCare'}[g.key]:
    g.key==='perry'&&crouch?'dwellLook':g.key==='hannah'&&inSaddle()?'dwellHorse':null)
 if(id&&!journey.comments[id]&&murmur(id)){
    journey.comments[id]=true;g.gaze=time+1.42;currentTalker=g
    ambientDue=time+17
 }
}

const brokenEgg=groupAt(S)
function dropEgg(){
 if(!brokenEgg.children.length){
   const halves=new T.SphereGeometry(.032,13,8,0,tau,.12,1.626)
   for(let s of [-1,1]){
      const shell=bit(brokenEgg,halves,0xdbc5a8,.127*s,.026,.05*s,1,1.129,1,{side:T.DoubleSide})
      shell.rotation.z=s*1.16
   }
   for(let i=0;i<6;i++)bit(brokenEgg,knobShape,0x948652,.051*sin(i*2.31),.004,.032*cos(i*1.61),.066,.004,.055,{roughness:.061})
   bit(brokenEgg,knobShape,0xe79a22,.011,.013,.02,.036,.011,.032,{roughness:.114})
   softSpot(brokenEgg,0,0,.31,.25,.003,.537)
   movingShadows(brokenEgg)
 }
 brokenEgg.position.set(x,height(x,z)+.032,z)
 brokenEgg.day=journey.day
}
function neighbourSaw(g){
 const r=journey.brigade
 if(!r)return false
 const line=g.key==='chandler'&&r.helped?'coalMention':g.key==='marketfish'?'coalRemember':g.key==='roots'?'coalWick':null
 return !!line&&!journey.comments[line]&&passRemark(g,[line])
}

// A man from the watch keeps the coach road clear. The player can see
// him leave it to take a look, then find him on his ordinary beat.
const marketWatch=(()=>{
 const old=seed
 const path=[[139,54],[127,54],[113,55],[112,64],[126,64],[141,64],[144,55]]
 const g=actorAt('freightWatch','watch','watch',...path[0],-HALF,1.812,'freight',{tint:0xceb6ac})
 Object.assign(g,{next:1,walkingSpeed:1.206,path,trail:[]})
 seed=old
 return g
})()
function clearingTheLane(g,dt){
 const b=activity?.kind==='buckets'?activity:null
 let t=b&&(b.stopping||b.helped>=3||b.ready&&time-b.ready>41)
 if(t&&g.duty!==b){
    g.duty=b
    g.observe=footPath(g.x,g.z,128.3,57.174,2400,free,1,true)
    g.observe.push([128.3,57.174]);g.trail=[]
 }
 if(g.duty&&!b){
    g.duty=null
    g.wait=time+(journey.brigade?.saved?48:6.1)
    g.observe=null
 }
 if(!g.duty)return amble(g,dt)
 const p=g.observe[0]
 if(p){
    if(hypot(p[0]-g.x,p[1]-g.z)<.154)g.observe.shift()
    else if(dist(g.x,g.z)>.81&&movePerson(g,p[0],p[1],2.89,dt))return true
    else if(dist(g.x,g.z)>.81)g.observe.shift()
 }
 g.angle=Math.atan2(barrowX-g.x,barrowZ-g.z)
 if(!g.observe.length&&dist(g.x,g.z)<8.9&&b.helped)b.noticed=true
 return false
}
function atFreightGate(g){
 const result=journey.brigade,said=journey.comments
 if(result){
    if(result.saved){
       if(!said.emberThanks)return passRemark(g,['emberThanks','emberThanks2','emberThanks3'])
       if(!said.emberLie&&journey.session-tale('brigade').at>58)
          return passRemark(g,['emberLie','emberLie2','emberLie3'])
       if(!said.emberSun)return passRemark(g,['emberSun'])
    }
    else if(result.helped&&!said.emberBlue)return passRemark(g,['emberBlue','emberBlue2','emberBlue3'])
    if(!result.helped&&!said.emberQuick)return passRemark(g,['emberQuick'])
    if(journey.day===result.day&&!said.emberWater)return passRemark(g,['emberWater'])
 }
 if(journey.day===2&&!said.emberLows)return passRemark(g,['emberLows'])
 if(!said.emberCask)return passRemark(g,['emberCask','emberCask2','emberCask3'])
 if(!said.emberCoil)return passRemark(g,['emberCoil','emberCoil2','emberCoil3','emberCoil4','emberCoil5'])
 if(!said.emberGuard)return passRemark(g,['emberGuard'])
 g.gaze=time+.633
}
function freightNews(g,d,moving){
 if(d>4.89||phase||listening()||tailWatch||activity||journey.session<14)return
 const result=journey.brigade
 if(result?.saved&&d<3.91&&journey.day===result.day&&!journey.comments.emberThanks&&time<g.wait){
    g.gaze=time+6.953
    return atFreightGate(g)
 }
 if(!moving||ambientDue>time||!inView(g.x,g.z,.412))return
 if(keys.ShiftLeft&&!journey.comments.emberMind&&!result&&dist(barrowX,barrowZ)>7.3){
    if(murmur('emberMind')){g.gaze=time+2.97;journey.comments.emberMind=true}
 }
}

