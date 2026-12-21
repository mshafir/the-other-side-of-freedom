// A sailmaker's strain test. The little winding frame, and the test itself,
// are game devices, not a claim to reproduce an eighteenth-century machine.
const sheetChanges=[[1,0,-1],[2,-1,1],[-1,2,-2]]
function canvasSkin(col,band){
 let tex=painted((g,w,h)=>{
    g.fillStyle=col;g.fillRect(0,0,w,h)
    for(let i=0;i<1000;i++){
      g.fillStyle=i%3?'#531e0012':'#fcf3ca1c'
      g.fillRect(0,i*1.183,w,1);g.fillRect(i*1.324,0,1,h)
    }
    fleck(g,w,h,8290)
    for(let i=0;i<=7;i++){
      let u=i*w/7
      g.fillStyle='#3e2d1e40';g.fillRect(u-7,0,13,h)
      g.fillStyle='#fff4cd48';g.fillRect(u-7,0,3,h)
      g.strokeStyle='#3015089a';g.setLineDash([3,4]);g.lineWidth=1.6
      for(let offset of [-4,4]){
       g.beginPath();g.moveTo(u+offset,0);g.lineTo(u+offset,h);g.stroke()
      }
    }
    g.fillStyle=band;g.fillRect(0,h*.116,w,h*.042)
    g.fillStyle='#fffbe2';g.fillRect(0,h*.169,w,h*.006)
    let patina=g.createRadialGradient(w*.515,h*.42,160,w*.515,h*.42,w*.69)
    patina.addColorStop(0,'#fff9d32d');patina.addColorStop(1,'#502d186a')
    g.fillStyle=patina;g.fillRect(0,0,w,h)
 },1024,1024)
 tex.anisotropy=4
 return new T.MeshStandardMaterial({map:tex,roughness:.968,side:T.DoubleSide})
}
// Pulling one line shares strain with the next. The hint knows which
// direction would still help. It can never send a correct wheel backwards.
function strainOrder(delta,prefer=0){
 let ix=-1,best=-1
 for(let n=0;n<3;n++){
    const j=(n+prefer)%3
    if(delta[j]&&abs(delta[j])>best){best=abs(delta[j]);ix=j}
 }
 if(ix===-1)return null
 const s=delta[ix]<0?1:-1
 const line=[['yardBack','yardLift'],['yardFold','yardEven'],['sMean','yardTake']][ix][s>0?1:0]
 return {i:ix,s,line}
}
function loftFrame(a,table,t){
 const bed=closeWork(a,table,.493,{h:.706,z:.497,down:1.016,fov:59,limit:1.041})
 const base=bed.parent
 const dark=surface('weathered_planks',0x613e2d)
 const wood=surface('weathered_planks',0xa56e42)
 const brass=workMetal(0xcd9845,.64)
 const roll=surface('weathered_planks',0x70472f)
 const sample=littleSail(base,wood,dark,brass)
 const face=tensionRuler()
 const drums=[-.682,0,.682].map(u=>sampleWheel(base,u,wood,dark,brass,roll,face))
 const across=groupAt(table)
 across.scale.x=-1
 const rest=new V(.253,.159,.627)
 const pulls=[table,across].map(frame=>({
    hand:handOnTable(frame,{rest}),target:new V(),approach:0,
    contact:0,roll:0,turn:0,tilt:0
 }))
 function spare(){
    for(const arm of pulls){arm.hand.off();arm.approach=arm.contact=0}
 }
 function haulAt(i,p,grip,roll,turn,tilt){
    // Left hand for the port drum. Keep the same hand on a spindle
    // throughout a turn, even if the grip passes the centre line.
    const arm=pulls[+(i===0)]
    arm.contact=grip;arm.roll=roll;arm.turn=turn;arm.tilt=tilt
    arm.target.copy(p)
    if(i===0)arm.target.x*=-1
 }
 const touch=handOnTable(table,{point:true})
 const tablePoint=new V()
 const since=[0,0,0],spent=[0,0,0]
 let reveal=-1,way=0,demo=0,stable=0,changes=0,haul=null,grasp=null
 let sway=-100,look=-100,entered=false,moved=-100
 let want=null
 let twist=0
 t.wind??=0;t.turns??=[0,0,0]
 const solved=()=>t.wind>=sheetChanges.length
 const difference=()=>t.turns.map((v,i)=>v-sheetChanges[Math.min(2,t.wind)][i])
 const measure=()=>{
    if(solved())return [0,0,0]
    const [l,m,r]=difference()
    return [l*2-m,m*2-l-r,r*2-m]
 }
 const load=measure()
 a.workY=.214*bed.size+.004
 function turn(i,s,spin=false){
    if(solved()||a.endAt||time<a.until)return false
    if(abs(t.turns[i]+s)>4){
       if(!listening())say(s>0?'yardHard':'yardSoft')
       a.feel(117);return false
    }
    for(let k=0;k<3;k++)if(k!==i)spent[k]=0
    if(spent[i]===0)since[i]=t.turns[i]
    spent[i]++
    t.turns[i]+=s;t.attempts++;changes++;stable=0
    demo=0;entered=true;moved=time;want=null
    grasp={i,s,spin,at:time}
    const word=measure()[i]
    rustle(465+word*21,.207,.101)
    impact(342+word*11,0,.039,.076);impact(512,.123,.032,.047)
    const strikes=spent[i]>=4&&t.turns[i]===since[i]
    if(strikes&&!listening()&&!spoken.has('yardTwice')){
       say('yardTwice','yardKing','yardMissed');spent[i]=0
    }
    if(!solved()&&changes%9===0)want=strainOrder(difference(),i)
    if(changes%21===0)label('H   ·   Watch for a glint at one of the handles')
    return true
 }
 function setHold(i,s){
    if(!turn(i,s))return
    if(holding||keys.KeyE)haul={i,s,at:time,origin:a.hand.clone()}
 }
 function light({i,s}){
    reveal=i;way=s;demo=time+5.2
 }
 function release(){haul=null;twist=0}
 function forearm(dt){
    if(haul&&!holding&&!keys.KeyE)release()
    if(haul){
       const {i,s}=haul
       const p=bed.cursor()
       if(s){
          if(a.hand.distanceToSquared(haul.origin)>.147)release()
          else if(time-haul.at>.648){
             if(turn(i,s))haul.at=time-.27
             else release()
          }
       }else{
          // Turn around the spindle. A partial sweep is still visible
          // in the hand and the lever, but pays out no rope until it clicks.
          const u=p.x-drums[i].u,v=p.z-.421
          let r=hypot(u,v)
          if(r>.057){
             const angle=Math.atan2(u,-v)
             if(haul.was!==null)twist+=normTurn(angle-haul.was)
             haul.was=angle
             if(abs(twist)>.911){
                let sign=twist>0?1:-1
                if(turn(i,sign,true)){
                   twist-=sign*.911
                   haul.steps++
                }else release()
             }
          }
          if(haul&&!haul.steps&&time>haul.at+1.41&&!listening())say('yardAssist')
       }
    }
    a.grip=!!haul
    if(want&&!haul&&time>moved+.796&&!listening()){
       const live=strainOrder(difference(),want.i)
       if(live&&live.s===want.s&&live.i===want.i&&!recentlySaid(live.line,8)){
          converse(live.line);light(live)
       }
       want=null
    }
 }
 for(const [i,o]of drums.entries()){
    for(let k of o.pegs)bed.part('line'+i+(k.s<0?'l':'r'),k.head,.119,()=>setHold(i,k.s),()=>!solved())
    bed.part('reel'+i,o.pivot,.136,()=>{
       const pt=bed.cursor(),u=pt.x-o.u,v=pt.z-.421
       release();moved=time;want=null
       haul={i,s:0,at:time,was:hypot(u,v)>.06?Math.atan2(u,-v):null,steps:0}
       impact(266)
    },()=>!solved())
 }
 bed.area('flour',.426,.172,-.439,.202,.165,()=>{
   look=time;rustle(742,.46,.156)
   if(!recentlySaid('yardFlour'))converse('yardFlour','yardDust')
 })
 a.onStart=()=>{
    entered=true;release();want=null
    if(t.stage===1){
       if(t.turns.some(v=>v))converse('yardBefore')
       else if(!recentlySaid('sTest'))converse('sTest')
    }
 }
 a.onEnd=()=>{
    spare();touch.off();release()
    entered=false;stable=0;want=grasp=null;look=-100;changes=0
    a.update(0)
 }
 a.undo=()=>{
    if(solved())return
    release();grasp=null;want=null;demo=0
    t.turns=[0,0,0];stable=0;changes=0;spent.fill(0);impact(164)
 }
 a.status=()=>solved()?'Ready for the river':(t.wind+1)+' / 3   ·   Red lets out     Brass takes in'
 a.hint=()=>{
    if(solved())return optionalCopy('sail')
    const v=strainOrder(difference())
    if(!v)return 'All three beads are over the marks. Hold still.'
    light(v)
    return 'Center the three beads on the red marks. Turn the gleaming handle once. Watch the neighboring lines.'
 }
 a.rig={sample,drums,measure,load}
 a.update=dt=>{
   let active=activity===a
   if(active)forearm(dt)
   const levels=measure()
   let aligned=levels.every(e=>!e)
   for(let i=0;i<3;i++)load[i]+=(levels[i]-load[i])*(active?1-Math.exp(-dt*12.62):1)
   let wave=time-sway
   sample.update(dt,load,Math.max(0,1-wave*.61)*sin(wave*7.341))
   let grab=haul?.s===0?haul.i:-1
   for(let [i,o]of drums.entries()){
      const w=grasp?.i===i&&!grasp.spin?clamp((time-grasp.at)*2.827):1
      const pull=grab===i?-.463*twist:w===1?0:-grasp.s*.56*sin(w*PI)
      if(o.wind(sample.positions[i],dt,load[i],-t.turns[i],pull,time<demo&&i===reveal?way:0)&&
         active&&entered&&!solved()&&time>a.started+.214)note(533+78*i,566+84*i,.142,.033)
   }
   const elapsed=time-look
   for(const arm of pulls)arm.contact=0
   touch.off()
   if(active&&elapsed<.931){
      const p=sample.patch
      touch.show(bed.at(p.x,p.y+.012,p.z),smooth(elapsed/.297)*smooth((.931-elapsed)/.297),.21,-.101,.011,.12,-.075)
   }else if(active&&grab>=0){
      const pt=bed.cursor(),u=pt.x-drums[grab].u,v=pt.z-.421
      const r=Math.max(hypot(u,v),.121)
      haulAt(grab,bed.at(drums[grab].u+.113*u/r,.223,.421+.113*v/r),.88,-.51,(grab===0?-1:1)*twist*.193,-.232)
   }else if(active&&grasp&&time-grasp.at<.316){
      const {i,s}=grasp
      const o=drums[i].pegs[+(s>0)]
      o.head.getWorldPosition(tablePoint).sub(table.position)
      tablePoint.y+=.012
      haulAt(i,tablePoint,.796,-.454,.554,.179)
   }
   for(const arm of pulls){
      arm.approach=clamp(arm.approach+(arm.contact?4.46:-3.926)*dt)
      const w=smooth(arm.approach)
      if(!w){arm.hand.off();continue}
      arm.hand.show(arm.target,w,arm.contact*w,arm.roll,.011,arm.turn,arm.tilt)
   }
   if(active&&!solved()&&aligned){
      stable+=dt
      if(stable>.57){
        release()
        changes=stable=demo=0;spent.fill(0);t.turns=[0,0,0];t.wind++
        a.feel(622);a.until=time+.81
        if(solved()){
           nextBeat("sail",2,['yardSeam','yardPress','yardSewn','sTrial','sBoat'])
           a.leave(1.52)
        }else{
           sway=time;rustle(423,.626,.178)
           converse(t.wind===1?'sWarn':'sTrue');saveWalk(true)
        }
      }
   }else stable=0
 }
}
registerRoom("sailmaker","sail","kitty",loftFrame,"canvas")
