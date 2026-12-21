// The doorstep and the work beyond it. Paths stay clear of the steps,
// benches and window handles. No off-screen trip can lose the shopkeeper.
const doorRounds=[]
function atTheDoor(id,speed,hold,...stations){
 const g=locals[id]
 // End of a leg = position, object to attend to, dwell in seconds, head inclination.
 stations.unshift([...g.anchor,g.x+sin(g.angle),g.z+cos(g.angle),hold,.01])
 const f=g.daily={g,stations,speed,stop:0,next:0,clock:hold*(.13+.37*(1+cos(g.x*1.71))),visit:0,dip:0,focus:0,look:0,day:-1}
 doorRounds.push(f)
}
atTheDoor('hester',1.034,11,
 [77.44,45.43,80.68,46.1,1.62,.24],[78.49,44.85,80.16,43.96,8.54,.372],
 [76.57,45.01,75,48.63,1.43,.02])
atTheDoor('daniel',1.292,7,
 [-69.88,62.48,-70.92,61.42,6.82,.153],[-69.57,63.44,-66.59,76.1,3.28,.033],
 [-67.93,63.27,-65.56,60.72,5.54,.047])
atTheDoor('sexton',.932,7.8,
 [70.46,89.54,71.93,86.94,2.51,-.27],[72.57,88.58,76.54,84.51,6.58,.045],
 [71.76,90.54,65,81,4.9,-.463])
atTheDoor('mrs',.784,8.63,
 [116.07,79.09,116.21,80.72,4.03,.12],[115.06,79.91,116.21,80.77,6.131,.08],
 [116.12,78.79,121,48.58,3.55,-.03])
atTheDoor('grace',.892,12.21,
 [236.29,78.85,236.44,79.97,4.88,.211],[234.74,78.92,234.16,79.97,5.57,.17],
 [235.54,78.06,239,81.09,1.27,-.113])
atTheDoor('hyde',1.12,9.76,
 [301.76,106.78,302.9,104,1.47,.113],[300.12,106.85,300.22,105.21,7.14,.24],
 [299.06,107.47,296,130.7,5.1,.011],[301.42,107.71,304,104.11,.81,-.019])
atTheDoor('eliza',1.067,6.3,
 [14.61,211.99,12,206,2.22,.02],[12.09,211.13,8,193,2.44,-.019],
 [10.15,210.82,8.16,178.44,7.55,-.02],[11.53,212.37,-125.7,181.82,1.03,.17],
 [14.68,212.77,17,210.1,2.41,.14])
atTheDoor('kitty',1.043,9.12,
 [-133.86,29.92,-135.3,28.68,2.19,.125],[-135.79,29.62,-135.94,28.67,7.93,.174],
 [-135.11,30.73,-131,27.57,2.11,-.17])
atTheDoor('elias',1.146,5.65,
 [-249.13,203.87,-247.09,202.92,.87,.03],[-246.92,204.41,-245.29,203.41,3.31,.089],
 [-245.58,204.41,-245.29,203.41,5.274,.211],[-247.41,205.11,-254.93,208.99,3.4,-.04],
 [-249.91,204.15,-251,201.09,.78,.04])
atTheDoor('wood',.91,7.7,
 [116.24,120.68,117.59,121.69,2.55,.224],[117.94,120.72,117.81,121.69,7.95,.172],
 [116.89,120.11,115.74,124.09,2.19,-.21])
atTheDoor('hugh',1.086,8.81,
 [-268.19,121.74,-279.51,130.7,.81,-.019],[-270.24,121.63,-279.51,126,3.98,-.1],
 [-272.97,122.16,-279.51,121.9,7.58,.31],[-269.11,120.64,-270,124.89,2.11,-.114])
atTheDoor('maggie',1.16,9.17,
 [-257.62,40.38,-255.11,38.41,1.51,.34],[-255.08,39.41,-255.03,38.41,7.24,.183],
 [-256.68,39.71,-257.98,38.07,1.98,.5])
function haltForVisitor(g,d){
  return activeFace===g||time<g.gaze||currentTalker===g&&listening()||
    d<(inSaddle()?3.61:2.76)||d<3.37&&inView(g.x,g.z,.966)
}
function goAboutDay(g,dt,d){
 const f=g.daily,st=f.stations
 let dip=0,walking=false,attend=false
 const target=(u,v,h=0)=>{
   g.angle=Math.atan2(u-g.x,v-g.z)
   dip=h
 }
 if(f.day!==journey.day){f.day=journey.day;f.visit=0}
 if(f.errand)return byRail(g,dt)
 const birds=g.key==='hester'&&henYards.find(y=>y.u===79.64)
 if(haltForVisitor(g,d)){
   f.visitor=time
 }else if(birds&&time-birds.since<9.5){
   target(...birds.feed,.312)
   f.clock=Math.min(f.clock,.01)
   if(!f.next&&f.stop!==2)f.next=1
 }else if(g.key==='eliza'&&dogPoint.call>0&&time-dogPoint.call<3.47){
   target(7,179)
 }else if(f.visitor&&time-f.visitor<.85){
   target(x,z,crouch?.218:0)
 }else if((f.clock-=dt)>0){
   const [, ,u,v,t,h]=st[f.stop]
   f.look+=dt
   if(g.netSpot&&!journey.comments.pigTied){
     const p=g.netSpot
     target(p.x,p.z,.283)
     attend=true
   }else if(f.stop){
     const inspect=smooth(Math.min(1,f.look*1.683))*smooth(Math.min(1,f.clock*1.041))
     target(u,v,h*inspect)
     attend=t>3&&f.clock>1.04
   }else{
     const idle=sin(f.look*.86+g.x)
     target(u,v,idle*.031)
     g.angle+=.18*idle
   }
 }else{
   if(f.stop===f.next)f.next=(f.stop+1)%st.length
   let [u,v]=st[f.next]
   const a=u-g.x,b=v-g.z,l=hypot(a,b)
   if(l<.076){
      f.stop=f.next
      f.clock=st[f.stop][4]*(1+.193*sin(g.step*.423+f.visit+g.z))
      f.look=0
      if(!f.stop)f.visit++
      target(...st[f.stop].slice(2,4))
   }else{
      target(u,v)
      const r=Math.min(1,.63/l),n=g.x+a*r,m=g.z+b*r
      if(abs(normTurn(g.angle-g.yaw))<.47&&!nearWheels(n,m)&&
           !(ridingHorse.visible&&!mount.offRoad&&hypot(mount.u-n,mount.v-m)<1.334)&&
           !townsfolk.some(p=>p!==g&&p.group.visible&&abs(p.x-n)<.68&&hypot(p.x-n,p.z-m)<.658)){
         walking=movePerson(g,u,v,f.speed,dt)
      }
   }
 }
 f.dip+=(dip-f.dip)*clamp(dt*6.3)
 f.focus+=((attend?1:0)-f.focus)*clamp(dt*3.75)
 if(f.task)f.task(walking,dt,d)
 return walking
}
