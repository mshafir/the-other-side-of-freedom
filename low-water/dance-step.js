// In a house, a downbeat has a particular place on the floor. The plan
// is in the moving performer's X-forward space. x and z locate a level
// ankle. Keep the ball of the shoe fixed through both pitch and yaw.
function dancingFeet(turn){
 const sole=()=>({x:0,z:0,y:0,roll:0,pitch:0})
 return {turn,shoe:[sole(),sole()],amount:1,bend:0,sway:0,step:0}
}
function spotSteps(d,legs,walk,width,lane,links,shins){
 const {amount,step,sway,turn}=d
 const ball=turn.ball.value
 let hip=.465-d.bend
 for(let i=0;i<2;i++){
    const sole=d.shoe[i],{ankle,knee,toe}=legs[i]
    const {x,y,z,pitch,roll}=sole
    const co=cos(pitch),si=sin(pitch)
    const X=x+(1-co)*toe-.047*si,Y=y+.047*co-toe*si
    const l=hypot(knee.x,.21),r=hypot(ankle.x-knee.x,.208)
    // A long step lowers the hips. Solve before bending either knee,
    // so a lifted heel cannot pull the other foot up off the boards.
    const square=(l+r-.0014)**2-X**2-(z-ankle.z-sway)**2
    hip=Math.min(hip,Y+Math.sqrt(Math.max(.028,square)))
    sole.ax=X;sole.ay=Y
    turn.value.setComponent(i,roll*amount)
    turn.value.setComponent(i+2,0)
    ball.setComponent(i*2,x)
    ball.setComponent(i*2+1,z)
 }
 walk.set(amount,hip-.465,sway,step)
 for(let i=0;i<2;i++){
    const sole=d.shoe[i],{ankle,knee}=legs[i]
    const {ax:X,ay:Y,z,pitch}=sole
    const co=cos(pitch),si=sin(pitch)
    const out=z-ankle.z-sway,dy=Y-hip,b=-hypot(out,dy)
    const l=hypot(knee.x,.21),r=hypot(ankle.x-knee.x,.208)
    const len=hypot(X,b),a=(len*len+l*l-r*r)/(2*len)
    const bend=Math.sqrt(Math.max(0,l*l-a*a))
    const kx=(X*a-b*bend)/len,ky=hip+(b*a+X*bend)/len
    const off=i*3
    segmentFit(links[off],0,.465,knee.x,.255,0,hip,kx,ky)
    segmentFit(links[off+1],knee.x,.255,ankle.x,.047,kx,ky,X,hip+b)
    links[off+2].set(co,si,X-co*ankle.x+si*.047,hip+b-si*ankle.x-co*.047)
    if(shins)shins.value[i].set(X,Y,kx,ky)
    // Reopen the leg plane into the stance. The folds use the very
    // same displacement instead of slipping behind the stocking.
    lane.setComponent(i*2,out)
    lane.setComponent(i*2+1,dy-b)
    width.setComponent(i,.943*sway)
 }
}

// These are marks in a small parlour, not a reconstruction of formal
// figures. Each line is a phrase. The first pair advance and retreat
// in three, the others travel to the side and return on a quick double.
// The following beat belongs to the OTHER shoe. Coordinates in metres.
const threeBeats=[
 [0,0],[.12,0],[.28,-.03],[.34,.03],[.28,.03],[.14,.03],
 [.04,.03],[-.03,.2],[-.1,.25],[-.16,.25],[-.12,.24],[0,.24],
 [.15,.24],[.27,.22],[.3,.07],[.25,.03],[.12,-.11],[.03,-.12],
 [-.06,-.25],[-.21,-.24],[-.28,-.21],[-.19,-.12],[-.1,-.11],[0,0]
]
const quickBeats=[
 [0,0],[.056,.21],[.1,.23],[.11,.445],[.12,.479],[.034,.472],[-.053,.265],[-.117,.251],
 [-.16,.037],[-.139,.036],[-.072,-.194],[.015,-.206],[.188,-.205],[.208,-.126],[.107,-.13],[.005,0],
 [.103,0],[.296,.014],[.357,-.127],[.313,-.125],[.208,-.315],[.068,-.314],[-.086,-.329],[-.205,-.153],
 [-.268,-.132],[-.19,.003],[-.113,.033],[.032,.203],[.06,.221],[.018,.214],[0,.015],[.006,.014]
]
function parlourSteps(P,J,heels){
 const feet=dancingFeet(heels[1]),still=dancingFeet(heels[0])
 const base=2.387,origin=twoFeet
 const before={},now={},after={}
 let song=null,turn=-1,last=0,discount=0,steps=threeBeats,pace=0
 const turns=[]
 function reset(){song=null;turn=-1;last=0;discount=0;pace=0;turns.length=0}
 function hit(n,r){
    let k=0
    for(let at of turns)k+=clamp(n-at,0,4)
    const idx=n-k-discount
    const [u,v]=steps[Math.max(0,idx)%steps.length]
    const pause=(idx/steps.length)&1
    const f=pause?.885:.927
    const finish=song?smooth((song.beats-n)/3.81):0
    const along=(pause?-v:u)*f*finish,across=(pause?u:v)*f*finish
    const angle=(-.36*across-.624*along)*finish
    const turning=k%4!==0
    const dir=angle+HALF*k
    const side=n&1?1:-1
    const radius=side*(turning?.107:.124)
    r.x=along+radius*sin(dir)
    r.z=across+radius*cos(dir)
    r.heading=dir;r.side=side
 }
 function play(dt,t,music,spin,amount){
    if(song!==music&&music){
       reset();song=music;last=spin
       steps=song.bar===3?threeBeats:quickBeats
    }
    if(!music&&!amount)reset()
    if(music)pace=music.beat
    else if(turn>=0&&pace<turn+5)pace=Math.min(turn+5,pace+dt*2.215)
    // Keep the landing behind us for the first step of the next
    // rotation. A second request can fall exactly on the fourth beat.
    if(turns.length&&pace>=turns[0]+5){turns.shift();discount+=4}
    if(spin>0&&spin!==last&&music){
       last=spin
       turn=Math.max(turn<0?0:turn+4,Math.floor(pace))
       turns.push(turn)
    }
    if(!turns.length)turn=-1
    const beat=Math.floor(pace),raw=pace-beat
    hit(beat-1,before);hit(beat,now);hit(beat+1,after)
    const support=beat&1,side=now.side
    const swap=smooth((raw-.046)/.886)
    const weight=.424*raw+.576*smooth(raw)
    const raising=sin(PI*swap)
    let arc=0
    for(let at of turns)arc+=smooth((pace-at)/1.513)*smooth((at+5-pace)/1.513)
    const yaw=.5*(before.heading+now.heading+(after.heading-before.heading)*(.686*raw+.314*smooth(raw)))
    const X=.5*(before.x+now.x+(after.x-before.x)*weight)
    const Z=.5*(before.z+now.z+(after.z-before.z)*weight)
    // A gentle transfer onto the flat foot, then come back to two
    // points of support at the instant the table hears the other heel.
    const motion=sin(PI*raw)**2
    const lift=(steps===threeBeats?.046:.083)*(1+.51*arc)*raising
    const skip=(beat%4===3?.68:1)
    const level=smooth((t-3.341)/.635)
    const left=origin.a-.609,right=origin.b+.31
    const target=base+yaw
    const forward=X*sin(base)-Z*cos(base)
    const lateral=X*cos(base)+Z*sin(base)
    if(amount>.001){
       P.x=left+forward;P.z=right+lateral
       P.yaw=target
    }else{
       P.x+=clamp(left-P.x,-dt*.53,dt*.53);P.z+=clamp(right-P.z,-dt*.53,dt*.53)
       P.yaw+=clamp(normTurn(base-P.yaw),-dt*2.714,dt*2.714)
    }
    feet.amount=level*amount
    feet.sway=side*(.015-.004*arc)*motion
    feet.step=side*(.49-weight)
    feet.bend=.005+.017*(1-motion)+.0036*arc
    for(let i=0;i<2;i++){
       const foot=feet.shoe[i],flat=i===support
       const u=(flat?now.x:before.x+(after.x-before.x)*swap)-X
       const v=(flat?now.z:before.z+(after.z-before.z)*swap)-Z
       const dir=flat?now.heading:before.heading+(after.heading-before.heading)*swap
       foot.x=(cos(yaw)*u-sin(yaw)*v)/1.618
       foot.z=(sin(yaw)*u+cos(yaw)*v+(flat?0:-side*raising*.069*arc))/1.618
       foot.roll=dir-yaw
       foot.y=flat?0:skip*lift/1.618
       foot.pitch=flat?0:-(.154+arc*.083)*raising*(1-swap)
    }
    P.pace.plant(feet)
    P.step=PI*pace-HALF
    P.group.rotation.set(0,P.yaw,0,'YXZ')
    P.pace(P.step,amount*.633,.234*sin(PI*pace*.179)-.186*arc,
       P===activeFace,.086+.118*amount,null,voiceShape,.056+.131*amount)
    P.group.position.set(P.x,underfoot(P.x,P.z)-.003,P.z)
    return {phase:amount*sin(PI*pace-.41),arc}
 }
 function mark(amount,beat,bar,rock){
    const beatInBar=(beat/bar)%1
    const count=smooth((beatInBar-.347)/.577)
    const raised=sin(PI*count)
    const legs=standingLegs.get('walker')
    // Rock the left heel about the toe. The right stays put while
    // the bow crosses over the bridge. Do not translate the group.
    still.amount=amount;still.sway=-.0096*rock
    still.step=.086*rock
    still.bend=.002+.0042*(1-raised)
    for(let i=0;i<2;i++){
       const {ankle}=legs[i],sole=still.shoe[i]
       sole.x=ankle.x;sole.z=ankle.z
       sole.pitch=i?0:-.249*raised
    }
    J.pace.plant(still)
 }
 return {reset,play,mark,feet,still}
}
