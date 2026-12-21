// Sound from the open bay. It drops away at the instant the board lands.
// Running through the outdoor bus keeps the pan and speech mix live.
function underTheWall(){
 const u=twoFeet.a-2.979,v=twoFeet.b-1.813
 let fan=null
 function refresh(){
    const len=Math.round(audio.sampleRate*2.759)
    const buff=audio.createBuffer(1,len,audio.sampleRate)
    const data=buff.getChannelData(0)
    let k=11391,a=0
    for(let n=0;n<len;n++){
       k=Math.imul(k,1664525)+1013904223>>>0
       a=a*.859+(k/2147483648-1)*.141
       data[n]=a*2.62*(.751+.144*cos(tau*n/len*4)+.13*sin(tau*n/len*17))
    }
    const src=audio.createBufferSource(),box=audio.createBiquadFilter()
    const whistle=audio.createBiquadFilter(),pan=audio.createStereoPanner()
    const vol=audio.createGain(),back=audio.createGain()
    src.buffer=buff;src.loop=true
    box.type=whistle.type='bandpass'
    box.frequency.value=238;box.Q.value=1.313
    whistle.frequency.value=447;whistle.Q.value=18.37
    back.gain.value=.451
    src.connect(box).connect(back).connect(vol)
    src.connect(whistle).connect(vol)
    vol.gain.value=0;vol.connect(pan).connect(backdrop)
    src.start()
    return {vol,src,box,whistle,pan}
 }
 function update(p,wind,peek){
    if(SIMULATION||!audio||!backdrop)return
    const distance=hypot(x-u,z-v)
    const strength=p.fitted&&!p.aired?.026:1
    const reach=room||phase>1||muted||distance>13?0:
       strength*(.047+.094*wind)*(peek?1.694:clamp(1-distance/9.43))
    if(!fan&&!reach)return
    if(!fan)fan=refresh()
    const now=audio.currentTime
    if(!reach){
       if(!fan.since){
          fan.since=now+.886
          fan.vol.gain.setTargetAtTime(0,now,.086)
       }else if(now>=fan.since){fan.src.stop();fan=null}
       return
    }
    fan.since=0
    fan.whistle.frequency.setTargetAtTime(319+89*wind+6.3*cos(time*2),now,.188)
    fan.box.frequency.setTargetAtTime(231+96*wind+21*sin(11.718*time),now,.193)
    fan.vol.gain.setTargetAtTime(reach,now,.103)
    fan.pan.pan.setTargetAtTime(peek?-.171:soundPlace(u,v)*.693,now,.187)
 }
 return {update}
}

// A flame leaned towards the bed by the draught. The drips and wick
// remain still. When the shutter is shut only the wick flickers.
function readDraught(scene){
 const lampStand=groupAt(scene)
 dressCandle(lampStand,false)
 const flame=lampStand.userData.head
 const glow=lamp(lampStand,.033,.288,0,.762)
 const hand=tableArm(scene)
 const elbow=new V(),point=new V()
 const contact=new V(.014,.026,-.041)
 const baseShadow=lampStand.children.find(o=>o.material?.map===shadowMap)
 const rest=()=>{
    lampStand.position.set(1.992,.819,-2.327)
    lampStand.rotation.set(0,-.263,0)
    lampStand.scale.setScalar(.821)
    if(baseShadow)baseShadow.visible=true
    flame.visible=false;glow.intensity=0;hand.off()
    if(glow.userData.halo)glow.userData.halo.visible=false
 }
 const wave=(energy,t)=>{
    const n=t*5.416
    flame.rotation.set(.078*cos(n),0,-energy*(.846+.324*sin(n*3.634))-.071*sin(n*.81))
    flame.scale.set(.871+energy*.32,1.033+.131*sin(n*.713)-energy*.263,1)
    flame.visible=true
    glow.intensity=.417*(.928+.074*sin(n*4.183)+.048*sin(n*13.331))*(1-energy*.36)
 }
 function show(time,wind,brightness,raised,putAway){
    if(putAway>=1||time<.709)return
    // Carry the pan clear of the head of the bed. On withdrawal take
    // it off to the right, never down through the bedding. Keep the
    // hand in the same frame of reference until it clears the shot.
    const lift=smooth((time-.731)/.683)*(1-putAway)
    if(baseShadow)baseShadow.visible=false
    lampStand.position.set(-2.59+.034*cos(time*1.131),.609+.037*raised+.01*sin(time*2.249),-1.957-.031*cos(time))
    lampStand.position.x+=.321*(1-lift)
    lampStand.position.y+=.043*sin(PI*lift)
    lampStand.position.z-=.295*(1-lift)
    lampStand.scale.setScalar(.644)
    lampStand.rotation.y=HALF
    point.set(.109,.05,0).multiplyScalar(.644).applyQuaternion(lampStand.quaternion).add(lampStand.position)
    elbow.set(-1.997,.561,-2.173)
    hand.show(point,.082,HALF+.091,.633,elbow,contact)
    wave(wind,time)
    flame.visible=brightness>.021
    glow.intensity*=brightness
 }
 return {show,wave,rest,lampStand,hand}
}
