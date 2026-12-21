// Consequences travel with the people who actually saw or heard something.
// Private choices never create public knowledge. Names, conversations and
// passing observations here are fictional. None speak for the men in the paper.
const pedestrianNames=[
  'Woman at market','Wharf hand','Seamstress','Parishioner','Stable hand',
  'Carter','Merchant','Clerk','Neighbor','Apprentice','Wagoner','Shopkeeper',
  'Shepherd','Boatman','Groom','Neighbor','Passenger','Seamstress'
]
const littleExchanges=[
 ['liveHeat'],['liveWatch','liveWatch2','liveWatch3'],['liveSea','liveSea2','liveSea3'],
 ['liveTower'],['liveHorse'],['liveOats'],['liveGown'],['liveWater'],
 ['liveFire','liveFire2'],['liveLineUp'],['liveSaw'],['liveMoney','liveMoney2','liveMoney3'],
 ['liveStay'],['liveTide'],['liveShop'],['liveGate'],['liveCross'],['liveRing']
]
const streetRoles={buyer:'liveSecond',dealer:'liveExcuse',yeoman:'liveStay',rider:'liveTurn'}
function passingNews(g){
 const k=g.pedestrian
 const said=journey.comments
 const settled=(id,delay=33)=>threads[id]?.complete&&journey.session-threads[id].at>=delay
 const topics=[]
 if(k===10&&journey.comments.marchWheel&&!said.marchSaw){
    if(!said.liveSaw)return ['liveSaw']
    return ['marchSeen','marchBlue','marchSaw','marchProud',...(journey.comments.marchRide?['marchHelp','marchHelp2']:['marchTold'])]
 }
 if(k===0){
   if(settled('scales'))topics.push(journey.choices.scales==='feed'?['liveWeight']:['liveScene','liveScene2','liveScene3'])
   if(settled('clay')&&journey.choices.clay==='feed')topics.push(['liveJar'])
 }
 if((k===1||k===16)&&settled('cargo'))topics.push(['liveBarrel'])
 if((k===1||k===16)&&settled('news',76)&&threads.news.to==='porter')topics.push(['liveThree','liveThree2'])
 if(k===2){
   if(settled('wash',20))topics.push([threads.wash.stage===5?'liveLinen':'liveLinen2'])
   if(settled('forge'))topics.push(['liveCoach'])
 }
 if(k===3&&settled('bell'))topics.push(['liveBlue','liveHonest'])
 if(k===4&&settled('forge'))topics.push([threads.forge.waited?'liveWait':'liveLeft'])
 if(k===5&&settled('grist'))topics.push(['liveSack'])
 if(k===5&&settled('apple'))topics.push(['liveFruit'])
 if(k===6&&settled('sail'))topics.push(['liveRig','liveRig2','liveRig3'])
 if(k===7){
   if(journey.day===2)topics.push(['liveSunday'])
   if(fitted)topics.push(['liveTil'])
 }
 if(k===8){
    if(settled('skittles',56)){
      const [p,q]=threads.skittles.first
      topics.push([p>q?'livePins':p<q?'livePins2':'livePins3','livePins4','livePins5'])
    }
    if(journey.day===2)topics.push(['liveSun2'])
 }
 if(k===9&&settled('stitch'))topics.push(['liveHem'])
 if(k===12&&settled('sheep'))topics.push(['liveDog','liveDog2'])
 if((k===13||k===10)&&journey.ferry>=3)topics.push(['liveFlood','liveFlood2'])
 if(k===14){
   if(settled('brother')&&threads.brother.public)topics.push(['liveBrother','liveBrother2','liveBrother3'])
   if(settled('fish'))topics.push(['liveLine','livePole','livePole2'])
 }
 if(k===15){
   if(settled('bread'))topics.push(['liveCoat','liveCrust','liveCrust2'])
   if(settled('brother',100)&&threads.brother.public)topics.push(['netGossip'])
 }
 if(k===17&&settled('herb'))topics.push(['liveHue','liveHue2'])
 return topics.find(lines=>!said[lines[0]])
}
function passRemark(g,words){
 if(!words?.length)return false
 const key=words[0]
 journey.comments[key]=true
 if(key==='marchSeen')journey.comments.marchSaw=true
 journey.comments[g.key+'@'+journey.day]=true
 sayHere(g,...words)
 return true
}
function streetChat(g){
 if(g.extra!=null)return footTrade.address(g)
 const news=passingNews(g)
 if(news)return passRemark(g,news)
 let first=g.line,second=littleExchanges[g.pedestrian]
 if(g.pedestrian===10&&journey.comments.marchSaw)second=null
 if(g.pedestrian===15&&journey.jail>=3)second=null
 if(g.pedestrian===4&&tale('forge').complete)first='liveHorse'
 if(g.pedestrian===12&&tale('sheep').complete)first='liveStay'
 if(g.pedestrian===5&&tale('grist').complete)first='liveOats'
 if(g.pedestrian===1&&tale('cargo').complete)first='liveTurn'
 if( journey.comments[first] && second && !journey.comments[second[0]])return passRemark(g,second)
 const farewell=streetRoles[g.role]
 if(journey.comments[first]&&farewell&&!journey.comments[farewell])return passRemark(g,[farewell])
 // A nod on subsequent encounters. There is no information left to repeat
 // until something changes in the character's corner of town.
 if(journey.comments[first]&&journey.comments[g.key+'@'+journey.day]){
    g.greet=time;g.gaze=time+1.7
    return true
 }
 return passRemark(g,[first])
}
// Leave room for a conversation Boston is about to have. These reports
// remain available the next time the two pass, or by turning to the speaker.
function approachingListener(){
 for(const [key,entries] of Object.entries(leadByName)){
    const who=locals[key]
    if(!who||dist(who.x,who.z)>7.25)continue
    if(entries.some(e=>{
       const t=threads[e.id]
       return t?.stage&&!t.complete&&e.wants?.(t,key)
    }))return true
 }
 return false
}
function amblingRemark(g){
 if(g.led)return
 const log=journey.comments
 if(g.pet||journey.session<16||listening()||time<ambientDue||tailWatch||watching&&studied<4||
    inYard||escortActive()||dist(183,121)<18||dist(43,46)<10)return
 if(g.kind!=='walk'){
    if(g.key==='daniel'&&ridingHorse.visible&&dist(mount.u,mount.v)<10.2&&befriended){
        const clean=journey.seen.groomTrip===journey.day+1,wet=journey.seen.riverRide===journey.day+1
        const comment=clean?'combClean':wet?'combWet':null
        if(comment&&!log[comment]&&murmur(comment)){
           log[comment]=true;g.gaze=time+2.5;currentTalker=g;ambientDue=time+12
           return
        }
    }
    if(!log[g.key]){
      const id=reactToPlayer(g)
      if(id&&murmur(id)){log[g.key]=true;g.gaze=time+3;currentTalker=g}
    }
    return
 }
 const d=dist(g.x,g.z)
 let id
 if(glassUp&&inView(g.x,g.z,.958)&&g.role==='yeoman')id='liveGlass'
 else if(crouch&&d<2.69)id={buyer:'liveCoin',yeoman:'liveLow',clerk:'liveKnee'}[g.role]
 else if(keys.ShiftLeft&&d<2.376)id={buyer:'rushF',rider:'rushM',groom:'liveSlow',cart:'liveCare',needle:'liveRun',teamster:'liveEasy'}[g.role]
 if(id&&!log[id]&&murmur(id)){
   log[id]=true;g.gaze=time+1.3;currentTalker=g
   ambientDue=time+19
   return
 }
 if(g.extra!=null){
   if(d<3.41&&time>=talkUntil&&!transition)footTrade.address(g,true)
   return
 }
 const news=passingNews(g)
 if(news&&d<3.367&&time>=talkUntil&&!transition&&!approachingListener()){
   ambientDue=time+29
   passRemark(g,news)
 }
}
function tellWatch(g){
 if(!journey.kits.quiet||journey.ward)return false
 journey.ward=journey.day+1
 sayHere(g,'liveWard','liveWard2','liveWard3','liveWard4','liveWard5')
 saveWalk(true)
 return true
}
function returnVisit(g){
 if(g.key==='keeper'&&journey.jail>=5&&tellWatch(g))return true
 if(g.key==='keeper'&&journey.jail>=5&&journey.comments.stockPin&&!journey.comments.barsWas)
   return passRemark(g,['barsWas','barsNever'])
 if(g.key==='bowlGuest'&&journey.ward&&journey.ward<=journey.day&&!journey.comments.liveWard7)return passRemark(g,['liveWard7'])
 if(g.key==='judith'&&tale('brother').complete&&!tale('brother').public&&!journey.comments.livePrivate&&tale('brother').when<journey.day)return passRemark(g,['livePrivate','livePrivate2'])
 if(g.key==='ferryman'&&journey.day===2&&!journey.comments.liveHold&&!studied&&tale('fish').stage!==2)return passRemark(g,['liveHold','liveLook','liveBoat'])
 return false
}


