// The supper is a composite. Speaking up and keeping quiet both leave Boston
// free to attempt either exit. The direct request for a pass is invented.
let household=null
function laySupper(scene,block){
 const man=groupAt(scene,-1.633,0,-1.069)
 const work=animateFigure(man,'carpenter',{room:true,h:1.80})
 block(-1.633,-1.069,.56,.54)
 const jug=groupAt(scene,-1.908,.859,-.166)
 const shape=[[0,0],[.047,.001],[.054,.013],[.066,.067],[.067,.113],[.069,.121],[.063,.124],[.058,.117],[.058,.094],[0,.092]]
 bit(jug,vessel(shape),0x967450,0,0,0,1,1,1,{roughness:.376})
 loopAt(jug,-.063,.071,0,.035,.008,0x845636).rotation.x=.03
 const milk=bit(jug,coinShape,0xe9d7bc,0,.109,0,.06,.005,.06,{roughness:.315})
 softSpot(jug,0,0,.27,.219,.004,.615)
 // Two hand-forged slide bolts with separate keeps on the jamb.
 // The same blue reflected light makes the ironwork legible with the
 // candles out. It also catches the lower bolt below the player's eye.
 const moon=new T.PointLight(0xa9c8ff,1.673,4.48,1.68)
 moon.position.set(3.921,1.463,-2.16);scene.add(moon)
 const bolts=[]
 for(let [i,h] of [1.611,.348].entries()){
   const base=groupAt(scene,3.5,h,-3.535)
   const slide=groupAt(base)
   bit(base,cube,ironTone,0,0,0,.329,.089,.036)
   for(let u of [-.126,.121,.25]){
     bit(base,cube,ironTone,u,0,.062,.036,.084,.064)
     bit(base,cube,ironTone,u,0,.028,.052,.145,.021)
     for(let s of [-1,1])bit(base,knobShape,fireBrass,u,s*.057,.043,.008,.009,.007)
   }
   bit(slide,coinShape,ironTone,.047,0,.051,.019,.488,.019).rotation.z=HALF
   bit(slide,coinShape,ironTone,.018,.04,.051,.014,.097,.014)
   bit(slide,knobShape,fireBrass,.018,.104,.051,.029,.028,.029)
   bolts.push({slide,base,h,i,open:false})
 }
 const light=new T.PointLight(0xffb664,.001,5,.996)
 light.position.set(0,.139,3.545);scene.add(light)
 const seam=bit(scene,cube,new T.MeshBasicMaterial({color:0xe9a65e}),
   0,.056,3.599,1.418,.017,.026)
 return {man,work,milk,jug,light,seam,bolts}
}
function setSupper(){
 household=indoor.scene.userData.household
 Object.assign(household,{listening:false,voice:false,offered:false,noise:0,threat:0,check:0,lastSound:-50,gotUp:false})
 household.light.intensity=.001
 household.seam.visible=false
 household.man.visible=true
 household.man.position.set(-1.633,0,-1.069)
 household.jug.position.set(-1.908,.859,-.166)
 household.milk.visible=true
 homeWindow()
 for(let t of household.bolts){t.open=false;t.slide.position.x=0;t.slide.rotation.x=0}
 if(journey.finishedSupper)afterSupper(true)
 else speech(48)
}
function bedside(answer){
 household.listening=true
 household.voice=answer
 const question=['dinnerMonday','dinnerWhere','dinnerName','dinnerLook','dinnerMilk',
   'dinnerLeave','dinnerNo','dinnerAsk','dinnerBack','dinnerGoodnight']
 // The room stays playable while they talk. Listen to the man across from
 // you or keep your head down and occupy yourself with the bowl.
 if(answer)speech(50,...question)
 else speech('dinnerMonday','dinnerMilk','dinnerGoodnight',75)
}
function afterSupper(again){
 quiet=true;supper=true;household.listening=false
 journey.finishedSupper=true
 household.man.visible=false
 household.jug.position.set(-1.832,.858,.169)
 household.milk.visible=false
 noiseLevel=0;R.shadowMap.needsUpdate=true
 if(!again){
   speech(...(household.voice?['dinnerWait','dinnerEnd']:['dinnerHush']),fitted?82:83)
 }else speech(fitted?82:83)
}
function mealTick(dt){
 const h=household
 if(!supper){
    let eye=h.man.position
    const face=Math.atan2(x-eye.x,z-eye.z)
    h.man.rotation.y+=normTurn(face-h.man.rotation.y)*clamp(dt*3.88)
    h.work(0,0,0,roleOf(voiceId)==='foreman',voiceId==='dinnerMilk'?.999:.126)
    if(voiceId==='dinnerMilk'&&!h.offered){
       h.offered=true
       cue('thunk',.224,-.29,.833)
    }
    if(h.offered){
      h.jug.position.z=Math.min(.169,h.jug.position.z+dt*.48)
      h.jug.position.x=Math.min(-1.832,h.jug.position.x+dt*.113)
    }
    if(h.listening){
      if(!listening())fade('About one in the morning',()=>afterSupper(false))
      return
    }
    if(dist(-1.72,.1)<2.76){
       reach(-1.58,.953,.12,.465,()=>bedside(false))
       if(met)reach(-1.63,1.247,-1.069,.60,()=>bedside(true))
    }
    return
 }
 for(let t of h.bolts){
   if(t.open){
     t.slide.rotation.x=Math.min(1.319,t.slide.rotation.x+dt*6.86)
     if(t.slide.rotation.x>1.19)t.slide.position.x=Math.max(-.176,t.slide.position.x-dt*.473)
   }
 }
 if(h.threat){
    const since=time-h.threat
    const glow=smooth(since/1.734)*smooth((6.628-since)/1.273)
    h.seam.visible=glow>.12
    h.light.position.x=.27*sin(since*1.19)
    h.light.intensity=glow*(3.744+.57*sin(time*3.1))
    const sheltered=crouch&&(abs(x)>1.428||z<-1.54)
    if(since>=2.847&&!h.check){
       h.check=1
       cue('latch',.316,.04,.632)
       if(!sheltered){
         h.threat=0;h.light.intensity=.001;h.seam.visible=false
         return fade("The floor gave you away",()=>{
           x=0;z=2.58;yaw=0;pitch=-.131
           say('dinnerFold')
           noiseLevel=0;crouch=true
           label('Crouch on the pale boards. Get out of sight if anyone stirs.')
         })
       }
       speech('dinnerStep')
    }
    if(since>6.71){
      h.threat=0;h.check=0
      h.light.intensity=.001;h.seam.visible=false
      noiseLevel=0
    }
    $('stance').textContent=sheltered?'Hold still':'Get low beside the table'
    return
 }
 const moving=keys.KeyW||keys.KeyA||keys.KeyD||keys.KeyS||keys.ArrowUp||keys.ArrowDown
 const onBoards=x>-.483&&x<2.991&&abs(z)<.912
 const step=(journey.kits.echo||journey.kits.rag)?.584:1
 if(moving&&!crouch&&onBoards){
   noiseLevel+=dt*step
   if(time>h.lastSound+.568){h.lastSound=time;cue('creak',.39,0,.826)}
 }else noiseLevel=Math.max(0,noiseLevel-dt*.521)
 $('stance').textContent=noiseLevel>.078?'C  ·  The boards are creaking':crouch?'Moving quietly':''
 if(noiseLevel>.489){
    h.threat=time;h.check=0
    speech(journey.waking?"dinnerSnap":54);journey.waking=true
    for(let i=0;i<4;i++)cue(alternateCue('tread',4),.22+i*.064,.22-i*.092,.773,.26+i*.492)
    return
 }
 if(dist(2.9,-3.43)<1.992){
   if(h.bolts.every(t=>t.slide.position.x<-.17)){
     reach(3.397,1,-3.497,.497,()=>escapeHome(false))
   }else for(let t of h.bolts)if(!t.open){
     reach(3.518,t.h+.084,-3.444,.371,()=>{
        t.open=true
        cue('latch',journey.kits.fat?.123:.32,.15,.722)
        if(journey.kits.fat&&!journey.greased){
           journey.greased=true;converse('wickQuiet')
        }
        if(t.i===0&&!h.bolts[1].open)converse('dinnerDoor')
        if(h.bolts.every(t=>t.open))cue('latch',.227,.16,.947,.286)
     })
   }
 }
 if(dist(4.441,0)<1.67)reach(4.54,1.211,0,.67,()=>{
    if(fitted)nightSash()
    else{
      cue('creak',.281,.314)
      label('The sash is stuck. Try the bolts on the kitchen door.')
    }
 })
 if(dist(0,3.25)<1.28)reach(0,1,3.58,.63,()=>{
   leave()
   resetStreet()
   night=0;light()
 })
}
function houseHint(){
 if(!supper)return household?.listening?'Listen, or press Enter to advance one line.':'Look at him to answer, or keep your eyes on the bowl.'
 if(household?.threat)return 'Crouch to one side. Stay away from the middle of the room.'
 return fitted?'Move quietly to the window by the counter on the right. You fixed it. Slip the lower frame up.':
   'Crouch past the loose boards. There are two bolts on the far door. Look low for the second one, then turn the handle.'
}
