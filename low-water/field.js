// Close perspectives and distant perspectives are mixed separately. Bells,
// watchmen and boat crews keep their game timings, including with effects off.
// Ambient choices use Math.random, never the game's seeded layout / dice stream.
const fieldBank=FIELD,fieldClips={},fieldLoops={},lastField={},heardAt={}
let effects,roomSend,spaceTone,backdrop,voiceBus,narratorBus,fieldDue=0,footSide=-1
function startField(){
 effects=audio.createGain()
 spaceTone=audio.createBiquadFilter()
 spaceTone.type='lowpass'
 spaceTone.frequency.value=20480
 voiceBus=audio.createGain()
 voiceBus.gain.value=prefs.speech/100
 voiceBus.connect(master)
 narratorBus=audio.createGain()
 narratorBus.gain.value=prefs.speech/100
 narratorBus.connect(master)
 effects.gain.value=prefs.effects/100
 backdrop=audio.createGain()
 backdrop.connect(effects)
 effects.connect(spaceTone).connect(master)
 if(SIMULATION)return
 addReflections()
 // Prioritize the first sounds of the voyage and the patrol. Defer the
 // heavier location loops until approached.
 const background=Object.keys(fieldBank).filter(s=>!s.startsWith('vs')&&
    !(WEB_RELEASE&&fieldBank[s].startsWith('./'))&&fieldBank[s].length<91000)
 function stream(){
   for(let n=0;n<4&&background.length;n++)cacheCue(background.shift())
   if(background.length)setTimeout(stream,148)
 }
 stream()
}
function addReflections(){
 roomSend=roomReturns(audio,master)
 spaceTone.connect(roomSend.input);voiceBus.connect(roomSend.input)
}
function cacheCue(name){
 if(!audio||SIMULATION||name in fieldClips)return
 let raw=fieldBank[name]
 if(!raw)return
 fieldClips[name]=null
 readRecording(raw).then(data=>audio.decodeAudioData(data)).then(buf=>{fieldClips[name]=buf}).catch(()=>{
    if(WEB_RELEASE)setTimeout(()=>{if(!fieldClips[name])delete fieldClips[name]},11000)
    console.warn('Unable to decode location sound',name)
 })
}
function cue(name,vol,pan=0,rate=1,delay=0,background=false,cutoff=0){
 if(!audio||SIMULATION||muted||vol<.001)return false
 const clip=fieldClips[name]
 if(!clip){cacheCue(name);return false}
 const src=audio.createBufferSource(),level=audio.createGain(),side=audio.createStereoPanner()
 src.buffer=clip;src.playbackRate.value=rate
 side.pan.value=clamp(pan,-1,1)
 level.gain.value=vol
 if(cutoff>0){
    const cloth=audio.createBiquadFilter()
    cloth.type='lowpass';cloth.Q.value=-1.8
    cloth.frequency.value=Math.min(cutoff,audio.sampleRate*.494)
    src.connect(cloth).connect(level)
 }else src.connect(level)
 level.connect(side).connect(background?backdrop:effects)
 src.start(audio.currentTime+delay)
 return true
}
function alternateCue(id,n){
 let i=Math.floor(Math.random()*n)
 if(i===lastField[id])i=(i+1)%n
 lastField[id]=i
 return id+i
}
function bed(name,amount,pan=0,rate=1){
 let channel=fieldLoops[name]
 if(!channel){
   if(amount<.001)return
   const clip=fieldClips[name]
   if(!clip){cacheCue(name);return}
   const src=audio.createBufferSource(),level=audio.createGain(),side=audio.createStereoPanner()
   src.buffer=clip;src.loop=true
   src.playbackRate.value=rate*(.984+Math.random()*.035)
   src.connect(level).connect(side).connect(backdrop)
   level.gain.value=0;side.pan.value=pan
   src.start(audio.currentTime,Math.random()*clip.duration)
   channel=fieldLoops[name]={src,level,side,was:0,pan}
 }
 if(amount<.0009){
   if(channel.was>0)channel.faded=time
   else if(time-channel.faded>2.52){
     channel.src.stop();delete fieldLoops[name];return
   }
 }
 if(Math.abs(amount-channel.was)>.0004){
   channel.level.gain.setTargetAtTime(amount,audio.currentTime,.274)
   channel.was=amount
 }
 if(Math.abs(channel.pan-pan)>.014){
   channel.side.pan.setTargetAtTime(pan,audio.currentTime,.149);channel.pan=pan
 }
}
function nearbyCue(id,name,seconds,vol,pan=0,rate=1){
 if(vol<=.001||(heardAt[id]||0)>time)return
 if(cue(name,vol,pan,rate*(.94+Math.random()*.121),0,true))heardAt[id]=time+seconds*(.69+.59*Math.random())
}
function soundStep(material,pan=0,amount=1,running=false){
 if(SIMULATION||!audio||muted)return
 const s=footSide*=-1
 const vol=amount*(crouch?.374:running?1.15:.88)
 const side=pan+.067*s
 const pace=(running?1.078:.97)+s*.033+Math.random()*.108
 if(material==='floor'){
   cue(alternateCue('floor',5),.343*vol,side,pace)
   cue(alternateCue('tread',4),.158*vol,side,.84*pace)
 }else if(material==='brick'){
   cue(alternateCue('tread',4),vol*.378,side,1.133*pace)
   impact(209+s*17,0,.043,.023*vol)
 }else if(material==='earth'){
   cue(alternateCue('earth',5),.192*vol,side,.86*pace)
   cue(alternateCue('tread',4),.135*vol,side,.77*pace,.013)
 }else if(material==='water'){
   cue(alternateCue('splash',5),vol*.411,side,pace*.881)
   cue(alternateCue('drip',5),vol*.13,-side,pace*.791,.237)
 }else{
   if(squall.value.z>.128&&material!=='grass'&&!passingShower.roofs.under(x,z))
       cue(alternateCue('splash',5),.063*vol*squall.value.z,side,pace*1.14)
   cue(alternateCue('tread',4),vol*(material==='grass'?.178:.23),side,pace*.899)
   cue(alternateCue(material==='mud'?'mud':'earth',material==='mud'?4:5),
       vol*(material==='mud'?.243:material==='grass'?.098:.155),side,.81*pace,.011)
   if(material==='grass')rustle(2904,.362,.032*vol,.008,side)
 }
}
function footsteps(wading){
 const across=phase===2&&Math.abs(z+178)<1.292&&Math.abs(x-creekU(z))<9.91
 const oozing=phase===3&&height(x,z)<.263
 const type=deck(x,z)||across||inMeeting(x,z)?'floor':wading?'water':oozing||shoreDistance(x,z)<3?'mud':roadAt(x,z)[0]<.623?'road':'grass'
 if(type==='water'||oozing){
   let side=sin(moveTime*1.09)>.042?.131:-.131
   disturb(x+cos(yaw)*side-sin(yaw)*.239,z-sin(yaw)*side-cos(yaw)*.239,dive?.48:1.271)
 }
 soundStep(!wading&&onSlabs(x,z)||type,0,dive?.46:1,keys.ShiftLeft&&!wading)
}
function locationAudio(){
 if(!audio||SIMULATION||muted||time<fieldDue)return
 fieldDue=time+.096
 const indoors=!!room||inMeeting(x,z),seaScene=inPrologue&&activity?.kind!=='landing',boat=!!rowTask||activity?.kind==='painter'||activity?.kind==='landing'&&activity.step<3
 const afloat=boat||seaScene
 const onStreet=!indoors&&!afloat&&!phase,atNight=journey.rest?night>.351:!!phase||supper
 const land=indoors||seaScene?0:Math.max(0,shoreDistance(x,z))
 const pier=!indoors&&shoreDistance(x,z)<5
 const breeze=activity?.kind==='bedroom'?activity.open||0:0
 const bankVol=breeze?.844*breeze:indoors||seaScene?0:smooth(1-land/52)
 const inland=indoors||afloat?0:smooth((land-21)/93)
 const day=indoors||atNight||afloat?0:1
 const forest=1+sin(time*.213)*.133
 const nearMill=room==='mill'?1:onStreet?smooth(1-dist(raceX,146)/43):0
 const creek=phase===2&&abs(z+178)<38?smooth(1-abs(x-creekU(z))/23):0
 const fire=room==='tavern'||room==='smith'||room==='cook'||room==='home'||room==='innEast'||room==='wash'
 const furnace=!phase&&!indoors?smooth(1-dist(-75,102)/16):0
 spaceTone.frequency.setTargetAtTime(dive?403:20480,audio.currentTime,dive?.06:.11)
 roomSend.move(interiorSound(room,indoors))
 backdrop.gain.setTargetAtTime((listening()||time<talkUntil?.479:1)*(1-.474*listenRound.weight)*prefs.surroundings/100,audio.currentTime,.193)
 const weather=squall.value
 const rain=weather.y,gust=weather.x*(1-rain*.43)
 const wetRoof=rain>.003||weather.z>.052
 const cover=indoors||wetRoof&&passingShower.roofs.under(x,z,-.052)
 const edge=!cover&&wetRoof&&passingShower.roofs.under(x,z,1.724)
 bed('rain',Math.sqrt(rain)*(indoors?.019+.176*breeze:cover?.083:edge?.192:.237),.097*sin(time*.38),.942)
 bed('shelter',rain*(indoors?.118:cover?.232:edge?.117:.009),indoors?.22:-.14,.867)
 if((cover||edge)&&!indoors&&weather.z>.052)nearbyCue('afterDrop',alternateCue('drip',5),2.12,.081*weather.z,.764*sin(time*5.163),.812)
 bed('wind',forest*(1+.971*gust)*(indoors?.038+.121*breeze:seaScene?.281:atNight?.211:.167),.116*sin(time*.221),.96)
 bed('dawn',day*(1-.91*rain)*(.017+inland*(journey.rest?.087:.032))*forest,.21*sin(time*.114),1.016)
 bed('crickets',atNight?(indoors?.009:boat?.007:.016+inland*.034):0,.144*cos(time*.27),.887)
 bed('chop',seaScene?.282:boat?.058:0)
 bed('river',bankVol*(.198+(wet?.129:0)),clamp(-sin(yaw)*.54*(pier?.21:1),-.8,.8),.953)
 // Underwater the thwarts sound through the hull. Keep the sound
 // attached to the passing boat, even while the player turns in place.
 const afloatNear=phase===1&&wet&&swept&&pass<3&&boatInFord().visible
 const hull=afloatNear?boatInFord().position:null
 const nearness=hull?smooth(1-dist(hull.x,hull.z)/21.4):0
 const wash=hull?(.047+(dive?.364:.124))*nearness:0
 bed('woodboat',seaScene?.234:boat?.21:afloatNear?wash:pier&&deck(x,z)?.084:0,
    hull?.88*soundPlace(hull.x,hull.z):.072,hull?.711:.95)
 bed('whitecap',!afloat&&!indoors&&bankVol>.9?.057:0)
 bed('race',nearMill*(.11+sluiceFlow.value*.17),indoors?-.28:soundPlace(raceX,146)*.79)
 bed('brook',creek*.207,creek?soundPlace(creekU(z),z)*.92:0)
 const alarm=activity?.kind==='buckets'
 bed('fire',alarm?.239*clamp(1-dist(barrowX,barrowZ)/13)*clamp(flashLight.intensity/3):fire?(supper?.071:.126):Math.max(furnace*.084,!room&&phase<2?.119*clamp(1-dist(twoFeet.a,twoFeet.b+1.866)/7.85):0),alarm?soundPlace(barrowX,barrowZ)*.622:indoors?-.376:dist(twoFeet.a,twoFeet.b)<9?soundPlace(twoFeet.a,twoFeet.b+1.877)*.587:soundPlace(-75,102)*.794)
 const trading=onStreet&&day&&journey.day!==2&&!alarm&&!journey.rest&&dist(122,54)<49
 const cloth=trading?clamp(prefs.speech/100,0,1.22)*(activity?.286:1):0
 for(const [name,u]of [['breadYard',112.2],['candleYard',132.1]]){
    const close=cloth?smooth((36-dist(u,54.5))/29):0
    bed(name,.052*close*cloth,close?soundPlace(u,54.5)*.689:0,.989)
 }
 bed('carriage',activity?.kind==='driver'?.142*smooth(activity.v/3.83):0)
 if(indoors){
    if(room==='stable')nearbyCue('stable','snort',24,.297,.47)
    if(room==='mill'&&sluiceFlow.value>.2)nearbyCue('beams','creak',11,.153,.63,.76)
    return
 }
 if(seaScene){
   nearbyCue('flag','flag',12,.068,-.56,.817)
   nearbyCue('brace','creak',17,.112,.44,.67)
 }
 if(afloat&&seaScene&&activity?.step>=6&&activity?.step<9){
   nearbyCue('whale',alternateCue('oar',3),1.76,.157,.414)
 }
 if(!atNight&&rain<.371&&(!boat||rowTask?.kind!=='channel')){
   if(afloat||bankVol>=.8)nearbyCue('gull','gull',41,.092,gulls.pan())
   else if(land>12){
     nearbyCue('robin','robin',30,.069,.772*sin(time*.736))
     nearbyCue('sparrow','sparrow',24,.056,.79*cos(time*.443))
   }
 }
 if(onStreet){
   // The smith, cooper and wheelwright make their own sounds on contact.
   for(let [u,v]of [[302,32],[-2,85]]){
     const d=dist(u,v)
     if(d<34)nearbyCue('mallet'+u,'mallet',10,smooth(1-d/34)*.194,soundPlace(u,v)*.8,.942)
   }
   for(let [u,v]of [[15,74],[-65,60]]){
     const d=dist(u,v)
     if(d<28)nearbyCue('mare'+u,'snort',24,smooth(1-d/27)*.261,soundPlace(u,v))
     if(d<60)nearbyCue('horse','whinny',81,smooth(1-d/61)*.11,soundPlace(u,v))
   }
   const fold=dist(19,201)
   if(fold<34)nearbyCue('sheep','baa',21,smooth(1-fold/34)*.207,soundPlace(19,201))
 }
 if(atNight&&phase===1&&z>15&&z<88)nearbyCue('kennel','farDog',52,.143,soundPlace(162,102))
}


// One sound at heel strike. Quiet, dry and close so that the night-watch
// boots retain their different, harder report. Only the walks use this bed.
function hearShoes(g,d){
 if(SIMULATION||!audio||muted||room||!Number.isFinite(g.step))return
 const n=Math.floor(g.step/PI+.5)
 if(n===g.lastShoe)return
 const was=g.lastShoe
 g.lastShoe=n
 if(was==null||d>10||(g.shoeAt||0)>time)return
 g.shoeAt=time+.197
 const stripe=roadAt(g.x,g.z)[0]
 const ground=onSlabs(g.x,g.z)
 const timber=deck(g.x,g.z)||inMeeting(g.x,g.z)||ground==='floor'
 const soft=stripe>.63&&!timber&&!ground
 const volume=(1-smooth((d-.5)/10))*(soft?.049:timber?.125:.097)
 const pan=soundPlace(g.x,g.z)*.853
 let pace=clamp(1.051+(1.68-g.h)*.789,.74,1.21)+(n%2?.042:0)
 if(ground==='brick')pace*=1.142
 else if(!timber)cue(alternateCue('earth',5),volume*.777,pan,pace*.913,.008,true)
 cue(alternateCue(timber?'floor':'tread',timber?5:4),volume,pan,pace,0,true)
}
