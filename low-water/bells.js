
// The archive attests a tower and bell. The handbells, lesson and household
// signal are invented. Color, end shape and the pattern of bars distinguish flags.
const changes=[[0,2,1],[4,3,2,4],[1,2,1,3,0],[4,1,2,0,3,1]]
function handbells(a,table,t){
 const bed=closeWork(a,table,.461,{fov:53,down:1.063,h:.695,z:.446,limit:1.063})
 const parent=bed.parent,bells=[]
 const hands=ringHands(table,bed,bells)
 if(SIMULATION)a.ringers={four:hands.four,bells,bed}
 const score=changeBook(parent)
 t.lesson??=0
 t.jingle??=[]
 let last=0,next=0,demo=0,response=0,key='',mark=-1,until=0
 let again=false,played=-45,ourStrike=-10
 const echo=()=>t.lesson>=4
 function draw(){
   if(time>until)mark=-1
   const tag=[t.lesson,mark,response,again,...t.jingle.map(n=>n[0])].join('|')
   if(key===tag)return
   key=tag
   writeChange(score,t.lesson,echo()?t.jingle.map(n=>n[0]):changes[t.lesson],response,mark,again)
 }
 function chime(i,teacher=false){
   const hz=[293.66,349.23,392,440,523.25][i],light=t.lesson===1
   toll(hz,light?.031:.044,.139,(i-2)*.29)
   impact(710,.144,light?.012:.021,.059)
   hands.strike(i,teacher)
   if(!teacher)ourStrike=time
 }
 function teach(){
   if(echo()&&!t.jingle.length)return
   a.walkToDoor=false
   demo=0;next=time+(echo()?.35:.85);response=0;last=0
   again=echo();mark=-1
 }
 function play(i){
   if(a.endAt)return
   if(echo()){
      if(again||time>played+3)t.jingle=[]
      again=false
      t.jingle.push([i,+clamp(time-played,.157,1.622).toFixed(3)])
      if(t.jingle.length>8)t.jingle.shift()
      mark=t.jingle.length-1;until=time+.32;played=time
      chime(i)
      return
   }
   if(demo<changes[t.lesson].length||time<last)return
   chime(i)
   if(i!==changes[t.lesson][response]){
     t.attempts++
     if(t.attempts===1)say('bMiss')
     else if(t.attempts%5===0)teach()
     return
   }
   mark=response++;until=time+.29
   if(response===changes[t.lesson].length){
     response=0;mark=-1;t.lesson++;saveWalk(true)
     if(t.lesson===4){
       nextBeat('bell',2,['bPrayer','bThreat','bChoice','bShut','bNo','bFinish','bTurn','bGlass'])
       a.leave(1.24)
     }else{
      speech(['','bSoft','bPitch2','bLong'][t.lesson])
      teach();next=time+1.6
     }
   }
 }
 for(let j=0;j<5;j++){
   const u=(j-2)*.383,v=-.121+abs(j-2)*.054
   const o=foundryBell(parent,j,u,v)
   bells.push(o)
   const fn=()=>play(j)
   const hit=bed.part('note'+j,o.bell,.154,fn,null,.155)
   hit.hit=(x,z)=>Math.hypot(x/hit.r,z/(bed.size*.235))
   // Catch the handle as well as the bowl. They are far apart in
   // perspective on the largest bell.
   bed.part('grip'+j,o.bell,.109,fn,null,o.grip.y+.062)
 }
 bed.area('repeat',0,.084,.503,.493,.162,teach)
 a.key=code=>{
    if(/^(Digit|Numpad)[1-5]$/.test(code))play(+code.slice(-1)-1)
 }
 a.undo=teach
 a.onStart=()=>{a.walkToDoor=false;if(!echo())teach()}
 a.onEnd=()=>{hands.hush();again=false;mark=-1;draw()}
 a.hint=()=>echo()?'Play up to eight notes with the handles or keys 1 to 5. Tap the book to hear them back.':'Use the bells or keys 1 to 5, left to right. Listen first. Touch the open book to hear the change again.'
 a.status=()=>echo()?again?'Listen':'Play your own change   ·   Tap the page to repeat':(demo<changes[t.lesson].length?'Listen':'Your turn   ·   Tap the page to repeat')+'      ·      '+(t.lesson+1)+' / 4'
 a.update=()=>{
   const can=activity===a&&time>=next&&!listening()&&a.byBells!==false
   if(can&&echo()&&again){
      if(demo>=t.jingle.length){
         again=false;mark=-1
         if(t.jingle.length<=2)say('echoShort')
         else if(t.jingle.every(v=>v[0]===t.jingle[0][0]))say('echoHeld')
         else if(t.jingle.length===8)say('echoLong')
      }
      else{
        mark=demo;until=time+.435
        chime(t.jingle[demo++][0],true)
        next=time+(t.jingle[demo]?.[1]??.52)
      }
   }else if(can&&!echo()&&demo<changes[t.lesson].length){
     mark=demo;until=time+.531
     chime(changes[t.lesson][demo++],true)
     next=time+.789;last=time+.39
   }
   if(activity===a&&t.lesson===3&&demo===changes[3].length&&time>=last)a.walkToDoor=true
   if(activity===a&&a.walkToDoor&&a.byBells===false&&t.lesson===3&&
      !response&&time>last+6&&time>(a.lastTouch||0)+4&&!listening())say('echoAtDoor')
   const showing=again||!echo()&&(demo<changes[t.lesson].length||time<last-.177)
   hands.pose(t.lesson===1,showing&&time-ourStrike>.502&&!a.endAt,!showing&&!a.endAt)
   draw()
 }
}

const flagForms=['square','split','bands']
let loftBeads=[],towerProps=groupAt(S)
towerProps.visible=false
function flagsAbove(){
 for(let [i,model]of movingBoats.entries()){
   if(i>2||!figures.sloop)continue
   model.updateWorldMatrix(true,true)
   let peak=new V(0,-9999,0),p=new V()
   model.traverse(o=>{
     if(!o.isMesh)return
     let a=o.geometry.attributes.position
     for(let i=0;i<a.count;i++){
       p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
       if(p.y>peak.y)peak.copy(p)
     }
   })
   const mast=groupAt(S,peak.x,peak.y,peak.z)
   bit(mast,coinShape,0x6c4936,0,.955,0,.059,2.67,.061)
   let geo=new T.PlaneGeometry(3.5,1.69,16,6)
   geo.translate(1.77,.923,0)
   const a=geo.attributes.position
   for(let k=0;k<a.count;k++){
      if(i===1)a.setX(k,a.getX(k)*(1-.422*(1-abs(a.getY(k)-.923)/.845)))
   }
   const dye=painted((g,w,h)=>{
    g.fillStyle=['#a73a1e','#174483','#f4e6bd'][i];g.fillRect(0,0,w,h)
    if(i===2){g.fillStyle='#993014';for(let j=0;j<3;j++)g.fillRect(0,28+j*79,w,31)}
    fleck(g,w,h)
   })
   const m=mesh(geo,new T.MeshStandardMaterial({map:dye,roughness:1,side:T.DoubleSide}),mast)
   mast.rotation.y=[-.18,.477,.661][i]
   const goal=mast.localToWorld(new V(1.57,.93,0))
   loftBeads.push({mast,geo,goal})
 }
}
const openingAtTop=[53.2,height(65,81)+18.8,78.47]
for(let u of [-1,1]){
  bit(towerProps,cube,timber('weathered_planks',0x765435,false),openingAtTop[0]+u*1.03,openingAtTop[1],openingAtTop[2]-.088,.144,3.41,.177)
}
bit(towerProps,cube,timber('weathered_planks',0x765435,false),openingAtTop[0],openingAtTop[1]-.459,openingAtTop[2]-.97,4.63,.157,.296)
function openLookout(){
 const t=tale('bell')
 if(!loftBeads.length)flagsAbove()
 if(loftBeads.length<3)return label("The ships are still loading.")
 let old=room,position=[x,z,yaw,pitch]
 t.spotted??=0
 let a={kind:'tower',tower:true,view:true,zoom:false,steady:0,from:old?returnSpot:position,found:-1}
 let fog=S.fog.density,oldYaw
 a.onStart=()=>{
  room=''
  x=openingAtTop[0];z=openingAtTop[2];yaw=0;pitch=-.074
  C.position.set(...openingAtTop);C.rotation.set(pitch,0,0)
  towerProps.visible=true
  S.fog.density=.00463
  if(t.stage===2&&!listening()&&!recentlySaid('bGlass',42))speech('bTurn','bGlass')
  for(let m of movingBoats)m.visible=true
 }
 a.hint="Sweep the river from side to side. C raises the glass. Hold E steadily on each flag until Boston identifies it."
 a.undo=()=>a.zoom=!a.zoom
 a.onEnd=()=>{
   towerProps.visible=false
   S.fog.density=fog
   $('glass').hidden=true
   if(old){
     room=old;x=position[0];z=position[1];yaw=position[2];pitch=position[3]
     a.from=null
   }
 }
 a.tick=dt=>{
   let speed=a.zoom?.266:.824
   yaw=clamp(yaw+speed*dt*(Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight))),-1.389,1.34)
   pitch=clamp(pitch+speed*dt*(Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))),-.73,.311)
   $('glass').hidden=!a.zoom
   let fov=a.zoom?14:64
   C.fov+=(fov-C.fov)*clamp(dt*12);C.updateProjectionMatrix()
   C.position.set(...openingAtTop)
   C.rotation.set(pitch+.0006*sin(time*1.23),yaw,.0004*sin(time*.8))
   S.fog.density=a.zoom?.00287:.00436
   let best=.99897,matched=-1
   C.updateMatrixWorld(true)
   const front=C.getWorldDirection(new V())
   for(let [i,b]of loftBeads.entries()){
     let angle=front.dot(b.goal.clone().sub(C.position).normalize())
     if(angle>best){best=angle;matched=i}
     const geo=b.geo,p=geo.attributes.position
     for(let k=0;k<p.count;k++)p.setZ(k,.169*sin(time*4.8+p.getX(k)*2.3+p.getY(k)*1.32)*p.getX(k))
     p.needsUpdate=true
   }
   if(a.found!==matched)a.steady=0
   a.found=matched
   if(a.zoom&&matched!==-1&&(keys.KeyE||holding))a.steady+=dt
   else a.steady=0
   if(a.steady>1.127&&!(t.spotted&(1<<matched))){
      t.spotted|=1<<matched;converse(['bRed','bWind','bWhite'][matched])
      if(t.spotted===7){
       t.stage=3;saveWalk(true)
       label("Tell the sexton what you saw.")
      }
   }
   if(matched<0)action=()=>a.zoom=!a.zoom
   else if(!a.zoom)action=()=>a.zoom=true
   const count=(t.spotted&1)+((t.spotted>>1)&1)+((t.spotted>>2)&1)
   $('stance').textContent=(a.zoom?'C   Lower the glass':'C   Raise the glass')+'    ·    '+(t.spotted===7?'Space   Downstairs':matched<0||!a.zoom?'Flags   '+count+' / 3':t.spotted&(1<<matched)?'Seen':a.steady>.07?'Steady…':'Hold E')
   water.material.uniforms.t.value=time
 }
 startActivity(a)
}
episode('bell','One peppercorn','sexton',{
 where:t=>t.stage===1||t.stage===2?'church':null,
 note:t=>[
  'Find the man in the churchyard. The bells sound different today.',
  'Inside the stone church. Follow the changes on the table. The highest notes belong to the smallest bells.',
  'Climb the ladder to the left. The sexton wants me to look at all three pennants. One has a fork in its tail.',
  'A blue pennant in two tails. Tell the sexton. I never saw the man he hoped to see.'
 ][t.stage],
 say(t){
  if(!t.stage)return nextBeat('bell',1,['bRent','bRent2','bRent3','bPitch','bInfo'])
  if(t.stage===3)return resolve('bell',"The blue pennant was up. I could tell him nothing about his son. Hold Z to borrow his glass by day.",'sight','bHome','bGo','bTruth','bThank')
  speech(t.stage===2?'bRepeat':'bInfo')
 },
 again:['bBack']
})
registerRoom('church','bell','sexton',handbells,'chapel',{
 replay:true,
 furnish(b,{scene,board,block}){
    b.walkAisle([[1.574,-1.511],[2.537,-1.384],[2.507,.774],[1.594,1.357],[1.567,3.188]])
    for(let i of [-1,1])board(-2.93+i*.463,1.62,-1.677,.078,3.62,.08).rotation.x=-.224
    for(let i=0;i<10;i++)board(-2.93,.214+i*.314,-1.67+(.214+i*.314-1.62)*-.229,1.04,.082,.089,wood)
    block(-2.93,-1.46,1.13,.38)
    b.special=()=>{
      if(dist(-2.93,-1.674)<2.38)reach(-2.93,1.387,-1.68,.573,()=>{
        if(tale('bell').stage<2)return speech('bInfo')
        openLookout()
      })
    }
 }
})

