// Separate scratch page, no journey. Exercise the exact edge of both
// distance ramps through a real Web Audio graph. Simulations skip note().
window.soundEdges=async function(){
 if(SIMULATION||started)throw Error('Use --falloff before the title button')
 muted=false
 const levels=[]
 for(let rate of [44100,48000])for(let where of ['sluice','oar']){
   for(let gap of [0,-.2,1.75,5,24]){
     audio=new OfflineAudioContext(2,Math.round(rate*.97),rate)
     effects=audio.createGain()
     effects.connect(audio.destination)
     noise=audio.createBuffer(1,3*rate,rate)
     const v=noise.getChannelData(0)
     for(let i=0;i<v.length;i++)v[i]=.26*sin(819*tau*i/rate)
     if(where==='sluice'){
       x=raceX;z=130+34+gap
       watermill.next=time-1
       advanceMill({stage:2},.083)
     }else{
       const at=boatInFord().position
       dive=true;stroke=-1
       z=at.z+2.6;x=at.x+19.6+gap
       oars(4.51)
     }
     const wave=await audio.startRendering()
     let peak=0
     for(let c of [0,1])for(let v of wave.getChannelData(c))peak=Math.max(peak,abs(v))
     if(!Number.isFinite(peak)||(gap>=0?peak!==0:peak<=0))throw Error([where,gap,rate,peak].join(' / '))
     levels.push(peak)
   }
 }
 return levels
}

