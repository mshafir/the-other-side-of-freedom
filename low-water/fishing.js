
// Coiled line, cork and hand tension. The current moves a hook downriver.
const tackle=groupAt(S),fishStuff=groupAt(S),fishHoles=[]
fishStuff.visible=tackle.visible=false
const creelShape=vessel([[0,0],[.21,0],[.238,.034],[.263,.221],[.31,.317],[.277,.325],[.212,.052],[0,.048]],20)
function basketAt(o,u,y,v,cloth=0xab743a){
 const creel=groupAt(o,u,y,v)
 bit(creel,creelShape,cloth,0,0,0,1,1,1,{side:T.DoubleSide})
 for(let k=0;k<9;k++){
  loopAt(creel,0,.02+k*.037,0,.227+.009*k,.012,k%2?0x6e4728:0xb68d53)
 }
 for(let k=0;k<17;k++){
   let angle=k*tau/17
   threadLine(creel,.234*cos(angle),0,.234*sin(angle),.31*cos(angle),.32,.31*sin(angle),.012,0x805c31)
 }
 let hoop=loopAt(creel,0,.304,0,.302,.024,0x805131,PI)
 hoop.rotation.x=0
 softSpot(creel,0,0,.926,.891)
 return creel
}
for(let [i,[u,v,name]]of [[335,-8.713,'Downriver · Net house'],[209,-16.2,'Big wharf · Freight'],[40,-11.41,'Below the watch house']].entries()){
 let pot=basketAt(tackle,u-.516,.783,v)
 for(let k=0;k<6;k++)loopAt(pot,0,.19+k*.019,0,.179+.014*cos(k*8),.026,0xbfa37a)
 bit(pot,pole,0xa33923,.054,.315,.062,.034,.231,.035).rotation.x=.476
 fishHoles.push({u,v,name,i,pot})
}
function waterRings(parent,n,r=.948){
 const rings=groupAt(parent)
 for(let k=0;k<n;k++){
   let circle=mesh(new T.RingGeometry(.93,1,57),new T.MeshBasicMaterial({color:0xf7eddb,transparent:true,depthWrite:false}),rings)
   circle.rotation.x=-HALF
 }
 rings.show=(a,b,phase,force)=>{
   rings.position.set(a,sea+.059,b)
   rings.children.forEach((o,i)=>{
     let k=(phase+i/n)%1
     o.scale.set((.27+k)*r*force,(.16+k)*r*force,1)
     o.material.opacity=(1-k)*force*.895
     o.position.x=.246*sin(i*3.06)*k
   })
 }
 return rings
}
const glints=waterRings(fishStuff,4,1.62),bubbles=waterRings(fishStuff,4,.886)
const bobber=groupAt(fishStuff)
bit(bobber,knobShape,0xae3919,0,.122,0,.157,.187,.158)
bit(bobber,coinShape,0xffe19f,0,.153,0,.162,.046,.164)
bit(bobber,coinShape,wood,0,.284,0,.033,.196,.034)
const cordLine=Array.from({length:14},()=>bit(fishStuff,pole,0xf1e3b2,0,0,0,.009,1,.009))
const fishingBoard=groupAt(C,.31,-.319,-.56)
fishingBoard.visible=false
bit(fishingBoard,cube,0x80542c,0,0,0,.193,.041,.316)
for(let s of [-1,1])bit(fishingBoard,cube,0x966539,0,.011,s*.152,.245,.05,.054)
const coils=[]
for(let i=0;i<16;i++){
 let c=loopAt(fishingBoard,0,0,(i-7.5)*.015,.103,.009,i%4?0xc7a46e:0x99673d)
 c.rotation.set(0,0,0);c.scale.y=.489
 coils.push(c)
}
fishingBoard.rotation.set(.642,-.66,-.22)
const catchFish=groupAt(fishStuff)
const silver=new T.MeshStandardMaterial({color:0x899fa5,roughness:.36,metalness:.18})
let flank=bit(catchFish,knobShape,silver,0,0,0,.39,.113,.068)
const tailFin=bit(catchFish,new T.ConeGeometry(.118,.196,3),0x76664a,.423,.006,.0,.868,1,.272)
tailFin.rotation.z=HALF
for(let s of [-1,1]){
 bit(catchFish,knobShape,0x14110f,-.273,.033,s*.044,.022,.021,.018)
 for(let i=-2;i<3;i++)bit(catchFish,knobShape,0x405961,.06,i*.023,s*(.065-i*i*.0017),.286,.0045,.0076)
}
function startFishing(hole){
 const {i,u,v}=hole,t=tale("fish")
 const a={kind:'angling',hole,step:'ready',view:true,from:[x,z,yaw,pitch],percent:.5,length:0,tilt:0,tension:.25,power:0,run:false}
 let aim=0,floatX=0,floatZ=0,bite=0,lastTime=0,splashed=0,custom=0
 const keyFish=["fishFirst","fishSecond","fishThird"][i]
 function failed(words){
   t.attempts++;speech(i===0?words:'fishFly')
   a.step='ready';a.startLoad=time+.68;fx(true)
 }
 function act(){
    if(a.startLoad>time||a.endAt)return
    if(a.step==='ready'){
      a.step='cast';a.load=time
      rustle(668,.3,.094)
    }else if(a.step==='cast'){
      a.step='flight';a.castAt=time;aim=yaw
      a.length=a.power
      floatX=x-sin(aim)*a.length;floatZ=z-cos(aim)*a.length
      rustle(1753,.33,.155)
    }else if(a.step==='wait'){
      if(time<bite)return failed(custom?'fishHurry':'fishEmpty')
      if(time>bite+1.37)return failed('fishNever')
      a.step='pull';a.fight=time;a.tension=.41
      if(i===0)say('fishSet')
      fx(true)
    }
 }
 a.onStart=()=>{
   fishStuff.visible=fishingBoard.visible=true
   x=u;z=v;yaw=0;pitch=-.229
   if(i===0&&!t.first)converse('fishCast','fishHard','fishPull')
   t.first=true
   splashed=time-.57
 }
 a.onEnd=()=>{
   fishStuff.visible=fishingBoard.visible=false
   $('lung').style.display='none'
 }
 a.undo=()=>{if(!a.endAt){a.step='ready';a.startLoad=0}}
 a.hint=()=>a.step==='pull'?'Hold E while she rests. Let go when the line sings. Keep some tension until she’s right at the dock.':'Point at the ripples. E to pay out line, E again when the distance looks right. Wait for the cork to sink, then E.'
 a.tick=dt=>{
   const t0=time
   sea=bankLevel(.191+.029*sin(time*.31),dt);water.position.y=sea;water.material.uniforms.t.value=time
   yaw=clamp(normTurn(yaw)+dt*.637*(Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight))),-1.27,1.27)
   pitch=clamp(pitch,-1.073,.235)
   let tx=u+sin(time*(.116+i*.043)+2*i)*(2.72+i*1.27)
   let tz=v-9.77-i*2.11+cos(.374*time+i)*1.33
   a.center=[tx,tz]
   glints.show(tx,tz,time*.584,1)
   let d=dist(tx,tz)
   glints.visible=['ready','cast','flight','wait'].includes(a.step)
   let status='',line=0
   bobber.visible=!(a.step==='ready'||a.step==='cast')
   catchFish.visible=a.step==='show'
   bubbles.visible=false
   $('lung').style.display='none'
   if(time-splashed>3.81&&glints.visible){rustle(1068,.51,.111,0,soundPlace(tx,tz));splashed=time}
   action=act
   const h=1.913
   if(a.step==='ready'){
     status="Face the rising fish    ·    E  take up the line"
     bobber.position.set(x-.365,1.17,z-.728)
   }
   if(a.step==='cast'){
     line=a.power=3.61+15.69*(.5-.5*cos((time-a.load)*1.84))
     status="E  Cast    ·    "+Math.round(line*1.09)+" yd    ·    Ripples about "+Math.round(d*1.09)+" yd"
   }
   C.position.set(x,h,z)
   C.rotation.set(pitch,yaw,0)
   if(a.step==='flight'){
     let k=clamp((time-a.castAt)/.62)
     bobber.position.set(x+(floatX-x)*k,sea+(1-k)*1.13+2.119*sin(k*PI),z+(floatZ-z)*k)
     line=a.length*k
     if(k===1){
       a.step='wait';fx(true)
       const drift=hypot(floatX-tx,floatZ-tz)
       custom=drift<3.515-i*.36
       bite=time+(custom?1.65+rand()*2.69:4)
     }
   }
   if(a.step==='wait'){
     let age=time-bite
     status=age>=0&&custom?"E  Strike!":"Watch the cork"
     floatX+=dt*.238
     let nibble=age<0&&age> -1.4
     bobber.position.set(floatX,sea+.066*sin(time*5.4)-(age>=0&&custom?.619:nibble?.112*abs(sin(time*8.74)):0),floatZ)
     bubbles.show(floatX,floatZ,time*1.1,nibble?.431:age>=0?1.26:.266);bubbles.visible=true
     if(!custom&&age> -1.72){speech('fishEmpty');a.step='ready'}
     if(age<dt&&age>=0&&custom)rustle(1681,.42,.201)
     if(age>1.37)failed('fishNever')
     line=a.length
   }
   if(a.step==='pull'){
     const progress=time-a.fight
     const press=keys.KeyE||holding||keys.KeyS||keys.ArrowDown
     const run=sin(progress*(2.68+i*.41)-1.25)+.69*cos(progress*1.71+2*i)>.404
     let delta=run?.36+i*.044:-.34
     a.tension=clamp(a.tension+dt*(delta+(press?.622:-.218)),-.06,1.07)
     a.length+=dt*((run?.716+i*.187:.105)-(press?2.52:0))
     a.run=run
     let f=aim+.35*sin(progress*.6)
     floatX=x-Math.max(a.length,.5)*sin(f);floatZ=z-Math.max(a.length,.5)*cos(f)
     bobber.position.set(floatX,sea+(run?-.146:.063),floatZ)
     line=a.length
     bubbles.show(floatX,floatZ,time*1.71,run?1.02:.54);bubbles.visible=true
     if(time>lastTime){
      note(121+a.tension*355,114+a.tension*356,.23,.033)
      rustle(741,.3,run?.16:.043);lastTime=time+.159
     }
     fishingBoard.rotation.x=.718+(press?.212*sin(time*13):0)
     $('lung').style.display='block'
     $('air').style.width=100*clamp(a.tension)+'%'
     $('air').style.background=a.tension<.2||a.tension>.83?'#ee8857':'#bdcfb4'
     status=Math.round(Math.max(0,line)*1.09)+" yd    ·    "+(a.tension>.78?'Let go':a.tension<.27?'Pull!':run?'Running   ·   Ease off':'Hold E   ·   Pull')
     if(a.tension>=1||a.tension<0)failed(a.tension>=1?'fishRun':'fishSlack')
     else if(a.length<1.54){
       a.step='show'
       t.caught|=1<<i
       a.endAt=time+3.64
       fx(true);speech(keyFish)
       if(t.caught===7){t.stage=2;converse('fishLine')}
       saveWalk(true)
     }
   }
   if(a.step==='show'){
     catchFish.visible=true;bobber.visible=false
     catchFish.position.set(x-.69*sin(yaw),h-.107+.707*sin(pitch),z-.69*cos(yaw))
     catchFish.rotation.set(.17*sin(time*11),yaw,.116*sin(time*6))
     catchFish.scale.set(i===0?.48:i===1?.98:.823,i===1?.234:i===2?1:.56,i===1?.4:.88)
     silver.color.setHex([0x9dabae,0x7d6741,0x899da2][i])
     status=['White perch','American eel','Striped bass'][i]
   }
   const start=new V(.326,-.244,-.628).applyQuaternion(C.quaternion).add(C.position)
   let pt=start
   for(let [k,c]of cordLine.entries()){
     c.visible=bobber.visible
     if(!c.visible)continue
     let f=(k+1)/cordLine.length,end=start.clone().lerp(bobber.position,f)
     end.y-=(.352+.17*sin(time*2))*sin(f*PI)*(a.step==='pull'?1-a.tension:1)
     c.position.lerpVectors(pt,end,.5);c.scale.y=pt.distanceTo(end)
     c.quaternion.setFromUnitVectors(up,end.clone().sub(pt).normalize())
     pt=end
   }
   for(let [i,c] of coils.entries())c.visible=i<=16-line*.8
   $('stance').textContent=status
 }
 startActivity(a)
}
episode('fish','Three for the ferryman','pieter',{
 others:['ferryman'],
 where:t=>t.stage===2?'ferryman':t.stage===1?(()=>{let p=fishHoles.find(h=>!(t.caught&(1<<h.i)));return [p.u,p.v,p.name]})():null,
 wants:(t,k)=>t.stage===2&&k==='ferryman',
 note:t=>[
  'There’s a fisherman downriver by the last dock, near the net house. He’s short of hands.',
  'Try a hand line at the end of three wharves. The last dock downriver, the freight dock and the one below the watch house. Look for the baskets.',
  'Three fish for the boy’s uncle. The ferryman is at the foot of the cart road.'
 ][t.stage],
 say(t,k){
   if(k==='ferryman')return resolve('fish','Pieter knew all along. The ferryman gave me a longer boat hook to reach farther from the skiff.','line','fishLand','fishKnowing','fishSecret')
   if(!t.stage){
     t.caught=0
     nextBeat('fish',1,['fishDebt','fishThing','fishBoy','fishTake'],'A basket at the end of the wharf')
   }else speech(t.stage===1?'fishTake':'fishLine')
 },
 tick(t){
   tackle.visible=true
   for(let h of fishHoles){
    let u=h.u-.516,v=h.v
    h.pot.visible=dist(u,v)<55
    if(dist(u,v)<3.4){
     reach(u,1.117,v,.57,()=>{
       if(!t.stage){t.stage=1;t.caught=0}
       remember('fish')
       startFishing(h)
     })
    }
   }
 },
 again:['fishAte']
})

