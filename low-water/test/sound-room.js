// An offline audio render through playback(), with a half turn between the
// impulses. Never route the test signals to the player's sound device.
window.listenInside=async function({rate=48000,place,id,sample=false,off=false}){
   if(!started){
      startSim()
      hush()
      await audio.close()
   }
   hush()
   audio=null
   enter(place)
   hush()
   C.rotation.set(0,0,0)
   if(place==='circle')C.position.set(0,1.48,1.31)
   const volume=off?0:1
   prefs.speech=100*volume
   audio=new OfflineAudioContext(2,Math.round(rate*(sample?13:1.637)),rate)
   master=audio.createGain();master.connect(audio.destination)
   startField();addReflections()
   roomSend.move(interiorSound(room,false))
   if(sample){
      const raw=typeof id==='number'?baseAudio[id]:spokenTakes[id][2]
      clips[id]=phraseVoice(id,await audio.decodeAudioData(payloadBytes(raw).buffer))
   }else{
      const pulse=audio.createBuffer(1,Math.round(rate*1.24),rate)
      for(const t of [.24,.825])pulse.getChannelData(0)[Math.round(t*rate)]=.517
      clips[id]=pulse
   }
   queue=[id];playback()
   const pos=insideVoice?.point,angle=insideVoice?.pan
   const initial=angle||0,elapsed=clips[id].duration
   const turn=audio.suspend(sample?elapsed*.47:.468).then(async()=>{
      C.rotation.set(.027,Math.PI,0)
      playback()
      await audio.resume()
   })
   const [done]=await Promise.all([audio.startRendering(),turn])
   const pair=[done.getChannelData(0),done.getChannelData(1)]
   if(sample){
      const len=Math.min(Math.round((elapsed+.56)*rate),done.length)
      const pcm=new Int16Array(len*2)
      for(let k=0;k<len;k++){
         for(let j=0;j<2;j++)pcm[k*2+j]=Math.round(clamp(pair[j][k],-1,1)*32764)
      }
      const bytes=new Uint8Array(pcm.buffer)
      let s=''
      for(let i=0;i<bytes.length;i+=12000)s+=String.fromCharCode(...bytes.subarray(i,i+12000))
      return btoa(s)
   }
   function energy(from,to,channel){
      let result=0
      for(let ch of channel==null?[0,1]:[channel]){
         for(let i=Math.round(rate*from);i<Math.min(done.length,Math.round(rate*to));i++)result+=pair[ch][i]**2
      }
      return Math.sqrt(result)
   }
   const dry=energy(.239,.246)
   const ratio=(from,to)=>Math.round(energy(from,to)/(dry||1)*10000)*.0001
   const side=at=>Math.sign(energy(at,at+.005,1)-energy(at,at+.005,0))
   const report={id,room,at:pos?[pos.x,pos.z]:null,initial,after:insideVoice?.pan||0,
      left:side(.239),right:side(.824),dry,return:ratio(.246,.752),late:ratio(.56,.804),tail:ratio(1.225,1.632)}
   hush()
   return report
}

// Exercise the same paths as the market callers. A person can leave
// earshot, address another speaker, or interrupt a trader with a reply.
// Use a pulse train to measure the old voice underneath the new one.
window.soundOutside=async function({rate,mode}){
   if(!started){startSim();hush();await audio.close()}
   hush()
   room='';phase=0
   const g=locals.kipp
   travelTo(g.x+.84,g.z+2.31,0,.02)
   prefs.speech=100
   audio=new OfflineAudioContext(2,Math.round(rate*3.4),rate)
   master=audio.createGain();master.connect(audio.destination)
   startField()
   const pulse=audio.createBuffer(1,Math.round(rate*3.37),rate)
   const at=[.146,.37,.536,.9,1.5,2.18,2.98]
   for(const t of at)pulse.getChannelData(0)[Math.round(t*rate)]=.512
   clips.bblHere=pulse
   currentTalker=g;queue=['bblHere','bblWait'];playback()
   let initial=voiceId,after,waiting
   const start=time
   const first=audio.suspend(.31).then(async()=>{
      time=start+audio.currentTime
      if(mode==='passer')speech('thHold')
      if(mode==='same')speech('bblOne')
      if(mode==='away'||mode==='gone'){
         z=g.z+(mode==='away'?16:45)
         leaveCaller('kipp',dist(g.x,g.z))
         playback()
      }
      after=voiceId;waiting=queue.slice()
      await audio.resume()
   })
   const next=audio.suspend(1.11).then(async()=>{
      time=start+audio.currentTime
      if(mode==='away'){z=g.z+23;playback()}
      await audio.resume()
   })
   const last=audio.suspend(1.78).then(async()=>{
      time=start+audio.currentTime
      if(mode==='away'){z=g.z+29;playback()}
      await audio.resume()
   })
   const [done]=await Promise.all([audio.startRendering(),first,next,last])
   const l=done.getChannelData(0),r=done.getChannelData(1)
   const energy=at.map(t=>{
      let e=0
      for(let i=Math.floor(rate*t)-5;i<Math.floor(rate*t)+404;i++)e+=l[i]*l[i]+r[i]*r[i]
      return Math.round(Math.sqrt(e)*1e5)/1e5
   })
   delete clips.bblHere
   return {mode,initial,after,waiting,energy}
}

