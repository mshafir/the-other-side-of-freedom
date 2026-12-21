// Room colour is an artistic estimate. We have no acoustic survey of these buildings.
// Keep each early reflection separate from the tail, with a few cm of extra path
// to the far ear. Distances below are excess path lengths, in metres.
const interiorColour={
  timber:{decay:.314,drop:5470,wet:.047,paths:[2.93,4.89,6.33,8.49,10.627,13.5]},
  ordinary:{decay:.572,drop:4180,wet:.069,paths:[3.51,6.83,9.813,12.683,15.74,19.432,24.796]},
  church:{decay:1.362,drop:3170,wet:.11,paths:[5.827,8.739,12.48,16.535,23.722,27.33,31.751,35.925]}
}
function interiorSound(kind,meeting){
   if(kind==='church'||!kind&&meeting)return 'church'
   if(!kind)return ''
   if(['tavern','innEast','stable','sailmaker','mill','quay','wheel','smith','barn'].includes(kind))return 'ordinary'
   return 'timber'
}
function roomImpulse(context,profile){
   const {decay,drop,paths}=profile
   const hz=context.sampleRate,length=Math.ceil(hz*decay)
   const response=context.createBuffer(2,length,hz)
   const k=1-Math.exp(-2*Math.PI*drop/hz)
   // Use a separate random stream. Rebuilding the mixer must never roll new
   // dice in a game of skittles or change a puzzle in progress.
   let seed=Math.round(decay*57417)
   function fuzz(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
   for(let j=0;j<2;j++){
      const out=response.getChannelData(j)
      for(let i=0;i<paths.length;i++){
         const across=(i+j)%2
         const at=Math.round(hz*(paths[i]+(across?.123:0))/343)
         const gain=(i%3===1?-1:1)*(across?.69:.94)/(1+.43*i)
         out[at]+=gain;out[at+1]+=gain*.39
      }
      const tail=Math.round(hz*(paths[1]+.23*j)/343)
      const fadeRate=Math.exp(-6.91/length)
      let amplitude=Math.sqrt(26/length)
      let energy=0,state=0
      for(let i=0;i<length;i++){
          if(i>=tail){
             out[i]+=amplitude*fuzz()*Math.min(1,(i-tail)/(.012*hz))
             amplitude*=fadeRate
          }
          state+=k*(out[i]-state)
          out[i]=state
          energy+=state*state
      }
      const normal=1/Math.sqrt(energy)
      for(let i=0;i<length;i++)out[i]*=normal
   }
   return response
}
function roomReturns(context,dest){
   const input=context.createGain(),entries=[]
   let inside=''
   // Precompute once. Even at the door, never switch a running convolver's
   // impulse. A bell can still be decaying when you step out of the church.
   for(const [name,profile] of Object.entries(interiorColour)){
      const gate=context.createGain(),air=context.createConvolver()
      gate.gain.value=0
      air.normalize=false
      air.buffer=roomImpulse(context,profile)
      input.connect(gate).connect(air).connect(dest)
      entries.push({name,gate,gain:profile.wet})
   }
   return {input,move(next){
      if(next===inside)return
      for(const {name,gate,gain}of entries)gate.gain.setTargetAtTime(name===next?gain:0,context.currentTime,.041)
      inside=next
   }}
}
// The outdoor copy of a shopkeeper may be hundreds of metres from this room
// in scene coordinates. Take the position of the person actually on screen.
function indoorSpeaker(kind,inside,role,keepers=trades,cast=locals){
   if(!kind||!inside||role==='older'||role==='king')return null
   const d=inside.scene.userData,shop=inside.counter
   // A position object follows the speaker for the life of the line.
   if(kind==='lease'&&role==='phoebe')return inside.phoebe?.a
   const other=shop?.companion
   if(role&&other?.role===role&&other.figure?.visible)return other.figure.position
   if(shop&&role&&cast[keepers[kind]?.keeper]?.role===role)return shop.figure?.position||{x:shop.a,z:shop.b}
   if(role==='foreman')return (d.household?.man||d.sash?.man)?.position
   if(role==='groom')return d.groom?.man?.position
   if(role==='officer')return d.official?.clerk?.position
   if(d.ordinary){
      const {guest,keep,stranger}=d.ordinary
      if(role==='crane'&&stranger.visible)return stranger.position
      if(role==='barlow'||role==='inn')return guest.position
      if(role==='keeper')return keep.position
   }
   return d.reunion?.steps.find(s=>s.role===role)?.o.position
}
// Follow the camera. It can lean right over a worktable with a different yaw
// from the player. Retain the consonants when the player turns their back.
function roomBalance(t,cam){
   const dx=t.point.x-cam.position.x,dz=t.point.z-cam.position.z
   const range=Math.hypot(dx,dz)
   const q=cam.quaternion
   const rightX=1-2*(q.y*q.y+q.z*q.z),rightZ=2*(q.x*q.z-q.y*q.w)
   const horiz=Math.max(.96,range*Math.hypot(rightX,rightZ))
   const angle=(dx*rightX+dz*rightZ)/horiz,behind=Math.max(0,(dz*rightX-dx*rightZ)/horiz)
   const far=Math.min(1,Math.max(0,(range-1.86)/5.74))
   t.pan=.596*angle
   t.level=1-.141*far-.045*behind
   t.high=-3.2*behind-1.527*far
}
function placeInRoom(t,first=false){
   if(room===t.where)roomBalance(t,C)
   else {t.pan=0;t.level=1;t.high=0}
   const now=audio.currentTime
   if(first){
      t.leftRight.value=t.pan
      t.gain.value=t.level*t.base
      t.tone.value=t.high
   }else{
      t.leftRight.setTargetAtTime(t.pan,now,.055)
      t.gain.setTargetAtTime(t.level*t.base,now,.055)
      t.tone.setTargetAtTime(t.high,now,.062)
   }
}
