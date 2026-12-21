
episode('scales','An honest pound','dinah',{
 others:['cook','jane'],
 wants:(t,k)=>k==='jane'&&t.stage===2,
 accept:(t,k)=>['cook','jane'].includes(k),
 where:t=>t.stage===1?'store':null,
 note:t=>[
  'Two women are arguing over a pound of sugar at the market. Dinah wants a second opinion.',
  'Inside Dry Goods. Set an equal number on each pan and pull the brass handle. The short weight will rise. Put it in the velvet case.',
  'I know whose mark is on it. Return the weight to Dinah or show the woman in line. Both are at the apple stall.'
 ][t.stage],
 say(t,k){
   if(k==='cook'){
     if(!t.stage)return speech('shopStall')
     if(t.stage===1)return speech(...(room==='store'?['marketRule','marketCase']:['shopWelcome']))
     return speech('marketAsk2')
   }
   if(t.stage===2){
    if(k==='jane')return resolve("scales","The customer called the whole market over. Dinah never got the chance to say it herself.",'word','marketTell','marketStop','marketMad')
    return resolve("scales","I let Dinah break the news to her customers herself. She put aside a loaf for my journey.",'feed','marketBack','marketHurt','marketQuiet')
   }
   if(k==='jane')return speech('marketJane')
   nextBeat('scales',1,['marketAsk','marketWant','marketGuess'],'Test the pound at Dry Goods')
 },
 return:(t,k)=>{
   if(k==='cook')return merchantAgain(t)
   speech(k==='jane'?'marketJane':journey.choices.scales==='feed'?'marketLate':'marketMad')
 }
})
function merchantAgain(t){
 if(!t.asked){
    t.asked=true
    return speech(journey.choices.scales==='word'?'shopPublic':'shopDone')
 }
 if(!t.yardTried&&room==='store')return speech('shopBalance')
 speech('marketAfter')
}
const balancePan=vessel([[0,.007],[.173,.014],[.207,.025],[.248,.055],[.254,.06],[.259,.052],[.229,.019],[.178,-.006],[0,-.01]],48)
function brassScale(a,table,t){
 const bed=closeWork(a,table,.461,{h:.697,z:.436,down:1.032,fov:59,limit:1.031})
 const {lever,handles:weights,tray:trays,overs,chain,incline,chalk}=shopBalance(bed)
 const pick=handOnTable(table)
 const dials=weights.map(()=>new V())
 const swing=[-10,-10]
 const here=new V(),tip=new V()
 let cursor=-1,latched=false,amount=0,res=0,held=-10,rate=0
 let carry=null,leverAt=-10,passed=-1,passedAt=0
 let chalkKey=''
 function stock(){
   const n=t.count
   t.candidates=Array.from({length:n},(_,i)=>i)
   t.tries=n===3?1:2;t.sides=Array(n).fill(0)
   t.odd=Math.floor(rand()*n);t.result=null
   cursor=-1;latched=false;res=0
 }
 function blank(){
   carry=null;pick.off()
   t.sides=t.sides.map(()=>0);cursor=-1;latched=false;t.result=null;res=0
 }
 if(!t.count){t.count=3;stock()}
 else if(t.result!==null&&t.result!==undefined){res=t.result;latched=true}
 function select(i){
   if(i>=t.count||t.complete||t.stage>1)return
   if(latched&&t.candidates.length!==1)blank()
   cursor=cursor===i?-1:i
   if(cursor<0)carry=null
   else{
      carry={id:i,up:time,at:weights[i].position.clone(),held:holding||keys.KeyE,
        origin:a.hand.clone(),drag:false,down:0}
   }
   a.feel(522)
 }
 function place(s){
   if(latched||cursor<0)return
   if(t.sides.filter(x=>x===s).length>=3&&t.sides[cursor]!==s){
      if(!listening())say('scaleSpill')
      return label('Only three on a pan.')
   }
   swing[s===1?1:0]=time+.302
   putDown()
   t.sides[cursor]=s;cursor=-1
   a.feel(391);impact(762,.307,.061,.16)
 }
 function putDown(toCase=false){
   if(!carry)return
   carry.held=false;carry.drag=false;carry.down=time
   carry.at.copy(weights[carry.id].position)
   if(toCase){passed=carry.id;passedAt=time}
 }
 function follow(){
   const down=holding||keys.KeyE
   if(!carry?.held||carry.down)return
   if(carry.origin.distanceToSquared(a.hand)>.0064)carry.drag=true
   if(down)return
   const drag=carry.drag
   carry.held=false;carry.drag=false
   if(!drag)return
   const hit=a.hover?.name
   if(hit==='case')accuse()
   else if(hit?.startsWith('pan'))place(+hit.slice(3))
   else{
      if(bed.cursor().z>.323&&cursor>=0)t.sides[cursor]=0
      putDown();cursor=-1
   }
 }
 function weigh(){
   leverAt=time;carry=null;cursor=-1
   if(latched){blank();return}
   if(t.candidates.length===1)return say('marketCase')
   if(t.sides.reduce((a,b)=>a+b,0)!==0||!t.sides.includes(-1))return speech('marketEmpty')
   cursor=-1
   const light=t.sides[t.odd]
   t.candidates=t.candidates.filter(i=>t.sides[i]===light)
   t.tries--
   t.result=res=light;latched=true
   held=time;impact(183);impact(741,.24,.047,.18)
   if(!t.tries&&t.candidates.length>1){
    t.attempts++;speech('marketAgain')
    a.until=time+1.1;t.reset=true
   }else if(!light)say('marketEven')
   else say('marketUp')
 }
 function accuse(){
   if(cursor<0)return speech('marketCase')
   if(t.candidates.length>1){speech('marketProof');return}
   if(cursor!==t.odd){putDown();cursor=-1;speech('marketWrong');return}
   putDown(true)
   impact(301);impact(617,.216)
   if(t.count===9){
     t.stage=2;t.winner=cursor
     cursor=-1
     nextBeat('scales',2,['marketMine','marketWarn','marketAsk2'])
     a.leave(3.28)
   }else{
     t.count+=3;stock()
     speech(...(t.count===6?['marketPractice','marketMore']:['marketLast']))
     saveWalk(true)
   }
 }
 for(let i=0;i<weights.length;i++)bed.part('w'+i,weights[i],.089,()=>select(i),
      ()=>t.stage<=1&&i<t.count&&!carry?.drag&&!(cursor>=0&&t.sides[i]&&i!==cursor),.127)
 for(let s of [-1,1])bed.part('pan'+s,trays[s>0?1:0],.256,()=>place(s),()=>cursor>=0&&!latched,.029)
 bed.part('pull',lever,.077,weigh,()=>t.stage<=1,.095)
 bed.area('case',.947,.082,-.208,.123,.164,accuse,()=>t.stage<=1)
 a.onEnd=()=>{
   cursor=-1;carry=null;pick.off();a.grip=false;leverAt=-10;passed=-1
   a.update(0)
 }
 a.undo=blank
 a.hint=()=>t.candidates.length===1?'The only remaining stamped number is chalked on the slate. Lift it and put it in the red case.':t.candidates.length>=6?'Try three equal groups. Weigh one group against another. If they balance, the third group has it.':'Try one of the chalked numbers against another. A level scale clears both.'
 a.onStart=()=>{
   if(t.stage===0)t.stage=1
   if(t.count===3)converse('marketRule','marketCase')
 }
 a.status=()=>t.stage>=2?'Dinah’s mark':t.reset?'That still leaves more than one.':t.candidates.length===1?'Proven    ·    Set the light weight in the velvet case':(latched?'C   ·   Clear pans':'Lift a weight, then choose its pan')+'      ·      '+t.tries+' trial'+(t.tries===1?'':'s')+' left'
 a.update=(dt)=>{
   if(t.reset&&time>=a.until){delete t.reset;stock()}
   follow()
   const target=latched?res*.134:0
   if(!dt){amount=target;rate=0}
   else{
      // Solve a damped spring analytically so the scale will ring the
      // same way at 24 and 120 fps. The latch holds it while loading.
      const h=amount-target,k=21,w=6.533
      const q=(rate+w*h)/k
      const wave=h*cos(k*dt)+q*sin(k*dt),f=Math.exp(-w*dt)
      amount=target+wave*f
      rate=f*(k*(q*cos(k*dt)-h*sin(k*dt))-w*wave)
      if(abs(amount)>.195){amount=clamp(amount,-.195,.195);rate*=-.325}
   }
   for(let side=0;side<2;side++){
      const dt=time-swing[side]
      const impulse=latched?Math.max(0,time-held):9
      const lift=.161*sin(impulse*13.8)*Math.exp(-impulse*5.136)
      chain[side].rotation.x=(dt<0?0:.117*sin(dt*16.187)*Math.exp(-dt*3.867))+lift
      chain[side].rotation.z=(side?1:-1)*(.247*lift+(dt<0?0:.061*sin(dt*11.291)*Math.exp(-dt*4.792)))
   }
   incline(amount)
   const release=clamp((time-leverAt)/.481)
   lever.rotation.x=.763*sin(release*PI)
   let mark=t.candidates.join('')+':'+t.tries
   if(chalkKey!==mark){
    chalkKey=mark
    chalk.redraw((g,w,h)=>{
      g.fillStyle='#2b3334';g.fillRect(0,0,w,h);fleck(g,w,h,9233)
      g.scale(w/196,h/360)
      inscription(g,'Still in',98,59,47,'#f1e8d0')
      for(let j of t.candidates)inscription(g,''+(j+1),48+j%3*49,127+Math.floor(j/3)*58,56,'#ebe4d2')
      g.fillStyle='#d8c4a3';g.fillRect(25,282,146,2);inscription(g,'I'.repeat(t.tries),98,308,41,'#ebdbbc')
      g.globalCompositeOperation='destination-out';fleck(g,196,360,12342)
    })
   }
   a.grip=cursor>=0
   let used={1:0,'-1':0}
   for(let i=0;i<9;i++){
     const obj=weights[i]
     obj.visible=i<t.count
     if(!obj.visible)continue
     const s=t.sides[i],p=dials[i]
     const rack=(i-4)*.224
     p.set(rack,.071,.493)
     if(s){
       const n=used[s]++,j=s>0?1:0
       p.set([-.087,.087,0][n],.016,[-.044,-.044,.083][n])
       p.applyQuaternion(chain[j].quaternion).add(overs[j])
     }
     if(t.stage>=2&&i===t.winner||i===passed&&time-passedAt<.697)p.set(.947,.082,-.208)
     obj.rotation.x=s?chain[s>0?1:0].rotation.x:0
     obj.rotation.z=s?chain[s>0?1:0].rotation.z:0
     obj.rotation.y=sin(8.17*i)*.122
     if(i!==carry?.id){
        const v=dt?1-Math.exp(-dt*20.3):1
        obj.position.lerp(p,v)
        if(obj.position.distanceToSquared(p)<.000027)obj.position.copy(p)
     }
   }
   if(carry){
     const {id,at,up,down,drag}=carry
     const d=weights[id],u=time-up
     let strength=1
     if(!down){
        const take=smooth((u-.209)/.164)
        strength=smooth(u/.253)
        here.copy(at)
        here.y+=.124*take
        if(drag){
           const thumb=bed.cursor()
           here.x+=(clamp(thumb.x,-1,1)-at.x)*take
           here.z+=(clamp(thumb.z,-.423,.526)-at.z)*take
           here.y+=.109*take
        }
     }else{
        const left=time-down,f=smooth(left/.317)
        here.lerpVectors(at,dials[id],f)
        here.y+=.104*sin(PI*f)
        strength=1-smooth((left-.307)/.297)
        if(left>.608)carry=null
     }
     d.rotation.x=0;d.rotation.z=0
     const hereNow=d.position
     if(dt>0)hereNow.add(here.sub(hereNow).clampLength(0,dt*7.05))
     else hereNow.copy(here)
     tip.copy(bed.at(hereNow.x,hereNow.y+.122,hereNow.z))
     pick.show(tip,strength,.554*strength,-.234,.023,.057,-.328)
   }else if(release<1){
     tip.copy(bed.at(0,.147-.036*sin(release*PI),.251+.065*sin(release*PI)))
     pick.show(tip,smooth(release/.295)*(1-smooth((release-.617)/.383)),.167,-.178,.012,.122,-.21)
   }else pick.off()
 }
}
registerRoom('store','scales','cook',brassScale,'store',{
 intro(t){
    if(!t.stage)nextBeat('scales',1,['shopBefore','shopBefore2'])
    else if(t.stage===1){
       speech(t.welcomed?'shopWelcome':'marketShop')
    }else if(!t.yardTried)speech('shopBalance')
    else speech('marketAsk2')
    t.welcomed=true
 },
 onReturn(t){merchantAgain(t)}
})
