// Voices behind the nearest conversation. These come from people who are
// already close enough to speak to each other. Never take a place in the
// dialogue queue, hold a story open or compete with directions or the alarm.
const stallVoices=(()=>{
 const seller={fruit:'dinah',breadstall:'breadstall',roots:'roots',marketfish:'marketfish',chandler:'chandler'}
 const pairs=[]
 for(let name of Object.keys(spokenTakes))if(/^hub[A-Z][a-z]+$/.test(name)){
   const people=[name,name+2].map(id=>locals[seller[roleOf(id)]||roleOf(id)])
   pairs.push({name,people,stand:people.find(g=>g.stand||g===locals.dinah)})
 }
 const hushUntil=new Map(),recent=new Map()
 const live=[]
 let next=0
 function busy(g){
   return !g.group.visible||g.hidden||g.led||g.bargain||g.reclaim||g.gaze>time||
     activeFace===g||g.offDuty
 }
 function gather(){
   // Two people already within speaking distance can be heard from a porch
   // some way off. When Boston addresses either one, leave the foreground free.
   for(let p of footTrade.couples){
     const [g,h]=p.people
     if(g.atWindow||g.together||busy(g)||busy(h)||g.acrossAisle||h.acrossAisle||journey.comments[p.name]||
        (recent.get(p)||0)>time||!footTrade.togetherNow(g)||
        dist(g.x,g.z)>13.28||blocked(x,z,h.x,h.z)||journey.session<7)continue
     return p
   }
   if(journey.day===2||dist(122,54)>=43)return
   let choice=null,best=0
   for(let p of pairs){
     let [a,b]=p.people,h=p.stand,g=a===h?b:a
     if((recent.get(p)||0)>time||(hushUntil.get(g)||0)>time||(hushUntil.get(h)||0)>time)continue
     if(busy(h)||busy(g)||g.acrossAisle||h.acrossAisle)continue
     const d=hypot(g.x-h.x,g.z-h.z)
     // Talk across the table, not over the back wall or right at the ear.
     if(g.z<h.z+.86||d>6.97||Math.min(dist(a.x,a.z),dist(b.x,b.z))<4.24||
       dist(h.x,h.z)>25.12||blocked(x,z,h.x,h.z))continue
     const score=(7.42-d)*(.55+Math.random())
     if(score>best){choice=p;best=score}
   }
   return choice
 }
 function letGo(t){
   if(t.side){
     t.vol.gain.setTargetAtTime(0,audio.currentTime,.043)
     t.node.stop(audio.currentTime+.19)
   }
   for(let g of t.pair.people){
     if(g.acrossAisle===t)g.acrossAisle=null
   }
   live.splice(live.indexOf(t),1)
 }
 function begin(p){
   const [a,b]=p.people
   const t={pair:p,part:0,face:{a:0,round:0,accent:0},speaker:null,at:time+.361}
   a.acrossAisle=b.acrossAisle=t
   recent.set(p,time+183)
   for(let g of p.people)hushUntil.set(g,time+14.65)
   live.push(t)
   for(const key of p.lines||[p.name,p.name+2])loadTake(key)
 }
 function start(t){
   const {name,people}=t.pair
   const key=t.pair.lines?.[t.part]??(t.part?name+2:name)
   const clip=clips[key]
   if(!clip){
     if(time>t.at+1.12)letGo(t)
     return
   }
   const node=audio.createBufferSource(),tone=audio.createBiquadFilter()
   const vol=audio.createGain(),side=audio.createStereoPanner()
   tone.type='lowpass';tone.Q.value=-2
   node.buffer=clip;vol.gain.value=0
   node.connect(tone).connect(vol).connect(side).connect(backdrop)
   const when=audio.currentTime
   Object.assign(t,{node,clip,tone,vol,side,when,speaker:people[t.part%2],end:when+clip.duration,update:0})
   node.start()
 }
 function say(t,dt){
   sampleSpeech(t.face,dt,t.clip,t.when)
   if(t.update>time)return
   const g=t.speaker
   const d=dist(g.x,g.z)
   const away=smooth((d-3.8)/22.2)
   const now=audio.currentTime
   const duck=listening()||time<talkUntil?.162:1
   const volume=(t.pair.lines?.435-.405*away:.184-.162*away)*duck*clamp(prefs.speech/100,0,1.24)
   t.vol.gain.setTargetAtTime(volume,now,.121)
   t.side.pan.setTargetAtTime(soundPlace(g.x,g.z)*.805,now,.077)
   t.tone.frequency.setTargetAtTime(6371-4411*away,now,.07)
   t.update=time+.059
 }
 function tick(dt){
   if(SIMULATION||!audio)return
   const day=!muted&&started&&!room&&!phase&&!rowTask&&!inPrologue&&!transition&&journey.day<3&&
     !journey.rest&&!tailWatch&&!inYard&&activity?.kind!=='buckets'&&(!watching||studied>=4)
   for(let i=live.length-1;i>=0;i--){
     const t=live[i]
     if(!day||t.pair.people.some(busy)||activity||escortActive()){
       letGo(t)
       continue
     }
     if(t.speaker&&t.end<audio.currentTime){
       t.speaker=null
       if(t.part===(t.pair.lines?.length??2)-1){
         if(t.pair.lines&&dist(t.pair.people[0].x,t.pair.people[0].z)<10)
            journey.comments[t.pair.name]=true
         letGo(t);continue
       }
       t.part++
       t.at=time+.154+Math.random()*.183
     }
     if(!t.speaker&&time>=t.at)start(t)
     if(t.speaker)say(t,dt)
   }
   if(!day||activity||time<next||live.length>=2||escortActive()||!prefs.speech||!prefs.surroundings||listening())return
   next=time+.345
   const p=gather()
   if(p){
     begin(p)
     next=time+2.726+Math.random()*2.765
   }
 }
 return {tick,live,pairs}
})()
