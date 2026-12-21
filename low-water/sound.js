// Named performances are decoded on demand, with a small LRU. Keep the first
// patrol reactions hot so a guard can shout without waiting for a URL fetch.
const decoding=new Map(),clipUse=new Map()
let boatVoice=null,streetVoice=null,insideVoice=null
let voiceId,voiceStart=0,currentTalker=null,activeFace=null,ambientDue=0
const titles={jasper:'Jasper',cilla:'Cilla',relief:'Younger watchman',philip:'Philip',phoebe:'Phoebe',adrian:'Adrian',davy:'Davy',ralph:'Ralph',peggy:'Peggy',westBoy:'Joan’s son',toby:'Toby',sarah:'Sarah',kipp:'Mrs. Kipp',sol:'Sol',matt:'Matthew',della:'Della',clem:'Clem',lydia:'Lydia',patience:'Patience',silas:'Silas',oyster:'Nan',lime:'Luke',abel:'Abel',otis:'Otis',below:'The next window',banks:'Banks',drum:'Drummer',driver:'Army driver',joel:'Joel',hatty:'Joel’s mother',bess:'Bess',barlow:'Barlow',crane:'Mr. Crane',martin:'Martin',rebecca:'Rebecca',wim:'Willem',scudder:'Mrs. Scudder',amos:'Amos',win:'Winifred',levi:'Levi',jemima:'Jemima',passage:'Ben',drover:'Horse dealer',sentinel:'Sentry',alice:'Alice',samuel:'Samuel',lem:'Lem',abby:'Abby',perry:'Perry',giles:'Giles',price:'Mr. Price',hannah:'Hannah',beth:'Beth',hal:'Hal',fenn:'Fenn',agnes:'Agnes',caleb:'Caleb',mercy:'Mercy',gardener:'Gideon',caulk:'Boatbuilder',bow:'Oarsman',register:'Clerk at the wharf',breadstall:'Patty',chandler:'Ann',marketfish:'Silas',roots:'Luke',windfalls:'Sarah',landingfish:'Micah',reddish:'Nell',rushlight:'Simon',netter:'Judith',ned:'Ned',inspector:'Man on the wharf',miller:'Hugh',orchardwife:'Orchard keeper',turner:'Will',guest:'Constable',friend:"A friend",mate:'Sailor',cox:'American boatman',agent:'Linen buyer',older:'Boston King · Years later',king:'Boston',violet:'Violet',prisoner:'Young man',hand:'Jonas',gaoler:'Turnkey',ferry:'Ferryman',foreman:'Joiner',watch:'Watchman',officer:'Officer',scout:'Voice on the road',keeper:'Keeper',fruit:'Dinah',bread:'Hester',forge:'Isaac',clerk:'Wood',herb:'Mrs. Van Dyke',fish:'Pieter',bell:'Sexton',sail:'Kitty',coop:'Cooper',cart:'Jacob',needle:'Grace',wool:'Eliza',groom:'Daniel',laundry:'Mrs. Hyde',rider:'Rider',farmer:'Elias',dealer:'Storekeeper',inn:'Tavern guest',yeoman:'Farmer',apprentice:'Apprentice',teamster:'Driver',buyer:'Customer'}
const originalRoles='foreman king buyer rider king king king watch watch king king king king king king ferry king king king watch watch watch watch keeper watch king king king foreman king foreman rider keeper king ferry king watch foreman king foreman prisoner prisoner prisoner keeper inn inn inn keeper foreman king king king watch watch foreman king king king king king prisoner inn keeper older king officer king officer violet king violet king violet prisoner king king foreman inn inn king king king king king'.split(' ')
for(const [id,[role,text]] of Object.entries(DUBBING)){
 originalRoles[id]=role
 if(Number(id)<37)lines[id]=text
}
function roleOf(id){return typeof id==='number'?originalRoles[id]:spokenTakes[id]?.[0]}
function lineText(id){return typeof id==='number'?lines[id]:spokenTakes[id]?.[1]||''}
const audioCuts=PHRASING
function phraseVoice(id,source){
 const plan=audioCuts[id]
 if(!plan)return source
 const rate=source.sampleRate,scale=rate/24000
 // Some decoders include the codec's encoder pad. Use the original take
 // rather than applying cuts to the wrong samples if a decoder differs.
 if(Math.abs(source.length-plan[0]*scale)>.024*rate)return source
 const ranges=plan[1].map(pair=>pair.map(n=>Math.min(source.length,Math.round(n*scale))))
 const samples=source.length-ranges.reduce((sum,[start,end])=>sum+end-start,0)
 if(samples<.18*rate)return source
 const result=audio.createBuffer(1,samples,rate),from=source.getChannelData(0),to=result.getChannelData(0)
 let prev=0,out=0
 for(const [start,end] of [...ranges,[source.length,source.length]]){
    const slice=from.subarray(prev,start)
    const n=slice.length,feather=Math.min(n>>1,Math.round(rate*.008))
    to.set(slice,out)
    for(let k=0;k<feather;k++){
       const gain=smooth(k/feather)
       if(prev)to[out+k]*=gain
       if(start!==source.length)to[out+n-1-k]*=gain
    }
    out+=n
    prev=end
 }
 return result
}
function loadTake(id){
 if(!audio||SIMULATION)return
 const raw=typeof id==='number'?baseAudio[id]:spokenTakes[id]?.[2]
 if(!raw||clips[id]||decoding.has(id))return
 decoding.set(id,true)
 readRecording(raw).then(data=>audio.decodeAudioData(data)).then(buffer=>{
   clips[id]=phraseVoice(id,buffer)
   decoding.delete(id)
   if(typeof id==='string'){
    clipUse.set(id,time)
    if(clipUse.size>45){
      // A narrator can remain at the front for a whole conversation.
      // Skip queued lines instead of letting that one pin every take.
      for(const k of clipUse.keys()){
         if(queue.includes(k)||k===voiceId)continue
         delete clips[k];clipUse.delete(k)
         if(clipUse.size<=45)break
      }
    }
   }
 }).catch(()=>{
   decoding.set(id,false)
   // A missed line still advances using its caption. Allow another
   // performance of the line to retry after the connection recovers.
   if(WEB_RELEASE)setTimeout(()=>{if(!decoding.get(id))decoding.delete(id)},17000)
 })
}
function warmVoices(){
 // The hosted build already queues the first spoken lines of the
 // selected scene. Save bandwidth for those before warming the patrol.
 if(WEB_RELEASE)return
 for(let i of [6,7,8,9,19,20,21,22,23,24,28,34,35,36,37,40,"capture","bread","bound","lead","street","out","yardHey","yardThere","yardWait"]) loadTake(i)
}
function stopSpeech(passing=false){
 if(!voice)return
 try{
    // No hard edges when an urgent shout interrupts a conversation.
    const t=audio.currentTime
    const gate=voice.dismiss
    voice.yielding=!!gate&&passing
    if(gate){
       gate.gain.setValueAtTime(1,t)
       if(passing){
          // Give the closer speaker the foreground immediately, but let
          // a trader behind the player finish quietly in the street.
          gate.gain.exponentialRampToValueAtTime(.133,t+.214)
          gate.gain.exponentialRampToValueAtTime(.079,t+1.18)
          gate.gain.linearRampToValueAtTime(0,t+2.338)
       }else gate.gain.linearRampToValueAtTime(0,t+.061)
    }
    voice.stop(t+(passing?2.36:.064))
 }catch{}
}
function hush(passing=false){
 stopSpeech(passing===true)
 voice=null;voiceId=null;activeFace=null;currentTalker=null;until=0;queue=[]
 streetCall=null;streetLines=null
 $("sub").textContent=""
}
// These handoffs can happen mid-sentence if you run or act straight away.
// Keep the last words audible. Alarms and changes of scene can still interrupt.
function finishBefore(id,next){
 // Let a market call end before answering someone beside it. The
 // customer's reply to the call can wait. Urgent warnings take priority.
 const lastWords=streetLines?.includes(id)||
    id===streetCall&&/^(?:bayCry|rush[FM]$|live(?:Slow|Care|Run|Easy)$)/.test(id)
 if(lastWords&&!phase&&!room&&!transition&&until-time<1.82&&
    !['watch','officer','sentinel'].includes(roleOf(next))&&
    !['emberMind','coalCall','coalSee','netWhoGoes'].includes(next))return true
 // Let the encounter on the bleaching ground finish even when
 // Boston is already through the door at the Cross Keys.
 if(/^lawn/.test(id)&&(next==='waAsk'||next==='millPlay'))return true
 if(id==='liveCoach'&&next==='waAsk')return true
 if(/^livePins/.test(id)&&next==='fishLand')return true
 if(String(id).startsWith('ap')&&['apReady','apCrush','apOut','apAsk','apLetter','apPoint','apHouse','apTrees'].includes(next))return true
 if(id==='sBack'&&next==='sSplash'||id==='potTop'&&next==='potBlue2')return true
 if(/^pair(One|Two|Even|Bent)$/.test(id)&&
   (next==='freightMeet'||next==='freightDeal'))return true
 if((id==='dinnerDoor'||id==='wickQuiet')&&next===6)return true
 if(['listOi','listWait','listHey'].includes(id)&&['listKing','listWell','liveWardNight'].includes(next))return true
 if((id==='yardHey'||id==='yardThere'||id==='yardWait')&&
         (next===52||next==='liveWardNight'||next==='coalPass'))return true
 return id==='upCupLater'&&next==='lead'||id==='mountHang'&&next==='sheetBarrel'||
   id==='stoopBag'&&next==='postAsk'||id==='postBrake'&&next==='postLate'||
   id==='street'&&next==='mountIntro'||id==='dwellCare'&&next==='marketBack'||
   id==='fordJoke'&&next==='fishLand'||id==='ckOne'&&next==='away'||
   id==='emberMind'&&next==='coalCall'&&until-time<1.59||
   id==='aisleLatch'&&next==='aisleKnee'||(id==='postLint'||id==='postAnswer')&&next==='postOther'
}
function speech(...ids){
 // A passer-by begins to call out before Boston can reach them. Keep
 // that first line intact if he turns to them halfway through it.
 if(voiceId!=null&&time<until&&ids.length){
   const same=ids[0]===voiceId
   const hello=(voiceId===streetCall||voiceId==='askBoat'||voiceId==='mountMarket'||voiceId==='mountIntro'||voiceId==='hotDunk')&&
      (roleOf(ids[0])===roleOf(voiceId)||currentTalker&&roleOf(ids[0])==='king')
   if(same||hello||finishBefore(voiceId,ids[0])){
      queue=[]
      converse(...(same?ids.slice(1):ids))
      return
   }
 }
 // Street chatter can fall under a reply to Boston. Never overlap a
 // speaker with their own voice or continue talking across a scene cut.
 const next=ids.find(k=>k!=null)
 hush(!!(next!=null&&voice&&streetVoice?.source===voice&&time<until&&
    !phase&&!room&&!transition&&roleOf(voiceId)!==roleOf(next)))
 queue.push(...ids.filter(i=>i!=null))
 queue.slice(0,5).forEach(loadTake)
}
function converse(...ids){
 const busy=queue.length||time<until
 for(let i of ids)if(i!=null&&!queue.includes(i)&&(!busy||voiceId!==i))queue.push(i)
 queue.slice(0,4).forEach(loadTake)
}
const listening=()=>queue.length>0||time<until
const lineHistory=new Map()
function recentlySaid(id,limit=35){
 return voiceId===id||queue.includes(id)||time-(lineHistory.get(id)??-1e5)<limit
}
let streetCall,streetLines
function murmur(id,...answers){
 if(!listening()&&time>talkUntil&&!transition&&time>=ambientDue){
  // Keep the second speaker in a street exchange audible as well.
  // A close conversation replaces only the words still in the queue.
  converse(id,...answers)
  streetCall=id;streetLines=answers.length?[id,...answers]:null
  ambientDue=time+9;return true
 }
 return false
}
let lastLine=null
function moveLine(repeat=false){
 const id=voiceId??lastLine
 if(!repeat&&!listening()||repeat&&id==null)return
 // Skip a single utterance rather than throwing away a whole exchange.
 stopSpeech()
 if(repeat)queue.unshift(id)
 else if(voiceId==null&&queue.length)queue.shift()
 until=0;voice=null;voiceId=null;activeFace=null
 playback()
}
const quietTurns=new Set(['saLeave2','saThree',40,41,42,63,66,68,69,71,72,'remember','low','drag','why','why2','listen','answer','road','ferryman',
   'saCarolina','saCharge','saTook','saDown','roseSay','roseSay2','roseQuiet','beatProper','beatCart3','pTaken','pWages4','farWait','farThanks','slitOther','slitOne','slitQuiet','netPause','netNever'])
function replyGap(id,role){
 // Allow a beat after the question and after Boston keeps his promise.
 if(id==='homeTwelve')return .702
 if(id==='homeRepeat')return 1.061
 if(id==='lpLeave')return .964
 if(id==='lpBack'||id==='lpEnd'||id==='lpWait')return .523
 if(id==='lpFold2'||id==='lpSaid')return .274
 if(quietTurns.has(id)||role==='older'||role==='violet'||role==='prisoner'||room==='circle')return .398
 if(!queue.length)return .155
 if(roleOf(queue[0])===role)return .133
 if(inPrologue||room||activity||role==='king')return .07
 return .091
}
function playback(){
 if(time<until){
    if(boatVoice&&boatVoice.source===voice)placeOnBoard(boatVoice,false)
    if(streetVoice?.source===voice&&voice)placeOnStreet(streetVoice)
    if(insideVoice?.source===voice&&voice)placeInRoom(insideVoice)
    return
 }
 boatVoice=streetVoice=insideVoice=null
 $("sub").textContent=""
 activeFace=null
 if(!queue.length){voiceId=null;currentTalker=null;streetCall=null;streetLines=null;return}
 let id=queue[0]
 loadTake(id)
 if(queue.length>1)loadTake(queue[1])
 if(!clips[id]&&decoding.get(id)&&!SIMULATION)return
 queue.shift()
 const txt=lineText(id)
 if(!txt)return
 let role=roleOf(id)
 lastLine=voiceId=id;voiceStart=time;lineHistory.set(id,time)
 halfDoors.heard(id,role)
 if(typeof id==='string'&&id.startsWith('bbl'))dryFreight.heard(id)
 if(typeof id==='string'&&id.startsWith('lp'))eightDollars.heard(id)
 if(id==='loopGuard')footTrade.saw(3,'stockingWitness',8.7)
 if(id==='haulFeet'&&journey.wagons?.lem)journey.wagons.lem.hayStory=true
 const subt=$('sub')
 // Keep the first hands-on work clear even before the sight reaches it.
 // Once lifted, let a line stay put until the speaker has finished.
 const overBox=activity?.kind==='pilot'&&(activity.step<2||activity.step===2&&activity.bundle)
 subt.classList.toggle('aboveHands',!!overBox)
 const overWater=farWatch.speaker(id)||patrolBoats[phase===1?Math.min(2,pass):0].pace.speaker(role,id)
 let who=changingWatch.speaker(id)||houseBell.speaker(role,id)||gaolRound.speak(role,id)||typeof id==='string'&&id.startsWith('march')&&muster.voice(role)|| (overWater?overWater:role==='bess'?locals.bess:phase===3&&/^ck/.test(id)?coastSpeaker(role):phase>=2&&!room&&/^rd|^day|^wagon$|^whistle$/.test(id)?roadSpeaker(role):currentTalker?.role===role||currentTalker?.roadRole===role?currentTalker:currentTalker?.partner?.role===role&&footTrade.togetherNow(currentTalker)?currentTalker.partner:nearestSpeaker(role))
 if(titles[role]){
  const title=document.createElement('span')
  title.textContent=who?.tag||(
    role==='inn'?typeof id==='string'?'Doyle':'Barlow':role==='apprentice'&&/^pot/.test(id)?'Maggie':
    role==='guest'?'Ward':role==='buyer'&&/^market/.test(id)?'Jane':titles[role])
  subt.append(title)
 }
 subt.append(document.createTextNode(txt))
 until=time+(clips[id]?.duration||(SIMULATION?durationOf(id):0)||Math.max(1.65,txt.length*.052))+replyGap(id,role)
 gaolRound.allowResponse(id)
 if(SIMULATION&&window.lineReport)window.lineReport.push({id,role,words:txt,begin:time,end:until,x,z,place:activity?.kind||room||'outside'})
 activeFace=who
 if(audio&&clips[id]){
   voice=audio.createBufferSource()
   voice.buffer=clips[id]
   const p=audio.createStereoPanner(),g=audio.createGain()
   const spatial=who&&Number.isFinite(who.x)&&Number.isFinite(who.z)
   p.pan.value=spatial&&!room?clamp(((who.x-x)*cos(yaw)-(who.z-z)*sin(yaw))*.152,-.72,.72):[2,7,15].includes(id)?-.68:[3,8].includes(id)?.48:0
   g.gain.value=typeof id==="number"?1:.86
   const inRoom=room&&indoorSpeaker(room,indoor,role)
   if(spatial&&!room&&phase>=2){
     const range=dist(who.x,who.z)
     p.pan.value=soundPlace(who.x,who.z)*.67
     g.gain.value*=.87-.363*smooth((range-5)/29)
   }
   if(room==='landing'&&role==='violet'&&reply===2){
      // The oak door stops the high end of her voice. Keep the words clear.
      const door=audio.createBiquadFilter()
      door.type='lowpass';door.frequency.value=id===68?1426:2038
      g.gain.value*=id===68?.714:.858
      voice.connect(door).connect(g)
   }else if(inRoom){
      const shelf=audio.createBiquadFilter()
      shelf.type='highshelf';shelf.frequency.value=2600
      insideVoice={source:voice,point:inRoom,where:room,leftRight:p.pan,gain:g.gain,base:g.gain.value,tone:shelf.gain}
      placeInRoom(insideVoice,true)
      voice.connect(shelf).connect(g)
   }else if(overWater||inPrologue&&activity?.speaker?.(role)){
      const shade=audio.createBiquadFilter()
      shade.type='lowpass';shade.Q.value=-1
      boatVoice={source:voice,node:overWater?overWater.group:activity.speaker(role),pan:p,level:g,shade,point:new V(),onBank:!!overWater}
      placeOnBoard(boatVoice,true)
      voice.connect(shade).connect(g)
   }else if(role==='bess'&&spatial&&!room&&dist(who.x,who.z)>5){
      // Take the close-mic sound off the calls across the hay field.
      const far=smooth((dist(who.x,who.z)-4)/12)
      const air=audio.createBiquadFilter(),field=audio.createBiquadFilter()
      field.type='lowshelf';field.frequency.value=835;field.gain.value=-4.3*far
      air.type='highshelf';air.frequency.value=4616;air.gain.value=-6.13*far
      p.pan.value=soundPlace(who.x,who.z)*.692
      voice.connect(air).connect(field).connect(g)
      g.gain.value*=1-.278*far
   }else if(spatial&&!room&&(phase===0||phase===1&&!safe&&who.guard)&&!inPrologue&&role!=='king'&&role!=='older'&&Number.isFinite(who.z)){
      const shade=audio.createBiquadFilter()
      shade.type='lowpass';shade.Q.value=-1
      streetVoice={source:voice,who,pan:p,level:g,shade,volume:g.gain.value,occluded:false}
      placeOnStreet(streetVoice,true)
      voice.connect(shade).connect(g)
   }else voice.connect(g)
   voice.dismiss=audio.createGain()
   g.connect(p).connect(voice.dismiss).connect(role==='older'?narratorBus:voiceBus)
   voicePlaybackStart=audio.currentTime
   voice.start()
 }
}
function soundPlace(u,v){
 return clamp(((u-x)*cos(yaw)-(v-z)*sin(yaw))/Math.max(1.8,dist(u,v)),-1,1)
}
function note(hz,end,dur,vol=.046,delay=0,pan=0,kind='sine'){
 // At the limit of hearing the mill and the underwater strokes reach
 // exact silence. A Web Audio exponential ramp cannot have a zero end.
 if(!audio||muted||SIMULATION||!(vol>.000001&&end>0&&hz>0))return
 let a=audio.createOscillator(),g=audio.createGain(),p=audio.createStereoPanner()
 const t=audio.currentTime+delay
 a.type=kind;a.frequency.setValueAtTime(hz,t)
 a.frequency.exponentialRampToValueAtTime(end,t+dur*.83)
 p.pan.value=pan
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.011);g.gain.exponentialRampToValueAtTime(.00006,t+dur)
 a.connect(g).connect(p).connect(effects);a.start(t);a.stop(t+dur+.04)
}
function rustle(hz,dur,vol,delay=0,pan=0){
 if(!audio||muted||SIMULATION||!(vol>.000001))return
 let src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),p=audio.createStereoPanner()
 const t=audio.currentTime+delay
 src.buffer=noise;src.loop=true;f.type='bandpass';f.frequency.value=hz;f.Q.value=.77;p.pan.value=pan
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.167,dur*.09))
 g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 src.connect(f).connect(g).connect(p).connect(effects);src.start(t,Math.random()*1.9);src.stop(t+dur+.01)
}
function toll(hz=410,amount=.072,delay=0,pan=0){
 for(let [tone,v,dur]of [[1,1,3.8],[.5,.29,3.2],[1.21,.39,2.73],[1.52,.25,2.6],[2.03,.37,1.9],[2.83,.21,1.42],[3.99,.13,.8]])note(hz*tone,hz*tone*.998,dur,v*amount,delay,pan)
}
function clop(pan=0,amount=.16){
 for(let n of [0,.131]){
    cue(alternateCue('hoof',4),amount*1.29,pan,.785+Math.random()*.13,n)
    cue(alternateCue('tread',4),amount*.833,pan,.685,n)
 }
}
function barkDog(u,v){
 const pan=soundPlace(u,v)
 cue('dog',.458,pan,.92)
 cue('dog',.318,pan,1.06,.335)
}

// Pan the exchange on the boats as the two hulls close. Older Boston and
// Boston's own voice stay centered. Preserve consonants on the long hail.
function placeOnBoard(b,first){
 if(!first&&time<b.next)return
 b.next=time+.041
 const p=b.node.getWorldPosition(b.point)
 const d=hypot(C.position.x-p.x,C.position.z-p.z)
 const side=((p.x-C.position.x)*cos(yaw)-(p.z-C.position.z)*sin(yaw))/Math.max(1.112,d)
 const mute=smooth((d-3)/21)
 const behind=smooth(clamp(((p.x-C.position.x)*sin(yaw)+(p.z-C.position.z)*cos(yaw))/Math.max(.16,d)))
 const set=(param,to)=>{
    if(first)param.value=to
    else param.setTargetAtTime(to,audio.currentTime,.053)
 }
 if(b.onBank){
    // Let the timbre change when he drops below the surface, but only
    // take the edge off the consonants. This is a two-line conversation.
    set(b.shade.frequency,dive?1738:10247-5322*mute-2863*behind)
    set(b.level.gain,(dive?.776:1)*(.931-.213*mute-.061*behind))
    set(b.pan.pan,.746*side)
 }else{
    set(b.shade.frequency,14776-6778*mute-3257*behind)
    set(b.level.gain,.858-.172*mute-.048*behind)
    set(b.pan.pan,.643*side)
 }
}


// Track the actual speaker, including on the moving carts. Keep speech
// intelligible while turning. The end of a call fades behind a building.
// Boston has walked away. The speaker can finish the sentence, but
// nobody starts the next part of the exchange. The normal pan and the
// wall filter keep working as the house falls behind him.
function leaveCaller(key,range){
 if(!room&&!phase&&range<27&&voiceId!=null&&roleOf(voiceId)===key){
    queue.length=0
    if(voice&&streetVoice?.source===voice){streetVoice.leaving=true;voice.walkedOff=true}
 }else hush()
}
function placeOnStreet(b,first=false){
 if(!first&&time<b.next)return
 b.next=time+.049
 const who=b.who
 if(!Number.isFinite(who?.x)||!Number.isFinite(who?.z)||room||phase&&!(phase===1&&who.guard))return
 if(phase===1){
    const {pan,behind,away,r}=listenRound.ear(who)
    const distance=smooth((r-2)/19)
    const move=(param,to)=>{
       if(first)param.value=to
       else param.setTargetAtTime(to,audio.currentTime,.046)
    }
    move(b.pan.pan,pan*(.628+.164*distance))
    move(b.level.gain,b.volume*(1-.325*distance-.069*behind-(away?.17:0))*(1+.092*listenRound.weight))
    move(b.shade.frequency,(17063-7431*distance-4091*behind)*(away?.323:1))
    return
 }
 const d=dist(who.x,who.z)
 if(first||time>b.wallAt){
    b.wallAt=time+.217
    b.occluded=d>3.748&&d<29&&blocked(who.x,who.z,x,z)
 }
 const fromBack=smooth(((who.x-x)*sin(yaw)+(who.z-z)*cos(yaw))/Math.max(1,d))
 const distance=smooth((d-2)/14)
 const wall=b.occluded?1:0
 const dim=(1-.684*smooth((d-10.1)/22))*(b.leaving?1-smooth((d-13)/15):1)
 const adjust=(param,value)=>{
    if(first)param.value=value
    else param.setTargetAtTime(value,audio.currentTime,.074)
 }
 adjust(b.pan.pan,soundPlace(who.x,who.z)*(.547+.229*distance))
 adjust(b.level.gain,b.volume*(1-.284*distance-.048*fromBack-.166*wall)*dim)
 adjust(b.shade.frequency,(16642-7297*distance-3411*fromBack)*(wall?.336:1))
}
