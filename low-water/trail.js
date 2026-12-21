// The hour before dawn, concealment, and a second evening in the salt meadow.
// Threats are sights and sounds. Detection costs the last stretch of progress.
const woods=new T.Group(),meadowShore=new T.Group(),skiffs=new T.Group()
S.add(woods,meadowShore);meadowShore.add(skiffs)
woods.visible=meadowShore.visible=false
const crew=[]
const headingEast=Math.PI*-.5
let trailTime=0,distraction=null,lastCast=-9,patrolNoise=0
const inRoad=(u)=>routeLevel(u)
function scout(name,u,v,h,model,pace=1,patrol=0,kind=2){
 const group=new T.Group()
 S.add(group)
 const data={name,u,v,h,model,roadSpeed:pace,patrol,kind,group,angle:0,walk:0,anim:model==='watch'?null:animateFigure(group,model,{h}),noise:false}
 group.visible=false
 crew.push(data)
 return data
}
for(let p of [
 ['fork',99,-179,1.79,'watch',1.63,10],['bridge',180,-207,1.81,'watch',1.67,21],
 ['team',295,-216,1.73,'rider',1.44,8],['farm dog',325,-221,.69,'dog',2.4,12],
 ['gate',391,-219,1.74,'watch',1.88,13],
 ['meadow',824,-168,1.79,'watch',2.03,13,3],['crossing',930,-151,1.78,'watch',1.91,16,3],
 ['last bend',1024,-157,1.79,'watch',2.03,13,3],['waiting',1089,-87,1.76,'watch',1.23,10,3],
]){
 scout(...p)
}
const searchLight=new T.SpotLight(0xffb063,0,18,.471,.67,1.32)
S.add(searchLight,searchLight.target)
const hintWheel=cast(woods,'wagon',137,-189,2.64,1.52)
hintWheel.position.y=height(137,-189)-.31;hintWheel.rotation.x=-.324
// A place under branches. The player must actually lower himself into it.
const leafRoof=new T.Group();woods.add(leafRoof)
leafRoof.position.set(...[daylightHide[0],height(...daylightHide),daylightHide[1]])
// Ten random leaves were laid here in the first pass. Keep the same
// terrain seed for every other scene when replacing them by the thicket.
for(let i=0;i<50;i++)rand()
const launchZ=marshShore(launchX)
function smallBoat(parent,length,width,paint){
 const hull=new T.Group()
 parent.add(hull)
 unfinishedHulls.push([hull,length,width,paint])
 return hull
}
const bigHull=new T.Group()
meadowShore.add(bigHull)
function hideGround(){
 woods.visible=phase===2;meadowShore.visible=phase===3
 if(phase!==3)putPainterAway()
}
function resumeTrail(){
 $("tools").classList.add("finale")
 staff.visible=false
 const [u,v,a]=(phase===2?trailRest[journey.road]:saltRest[journey.channel])||(phase===2?trailRest[0]:saltRest[0])
 travelTo(u,v,a)
 trailTime=time;night=phase===2?.94-.07*journey.road:.61+.064*journey.channel
 trackClear();light();hideGround()
 if(phase===3)resumeMeadow()
}
function trackClear(){
 exposure=0;patrolNoise=0;distraction=null;restPebble()
 putPainterAway()
 $("shade").style.boxShadow="";$("stance").textContent=""
 farLamp.intensity=searchLight.intensity=0
 resetRoadTraffic();looseRail();settleMeadow()
 for(let g of crew){g.group.visible=false;g.px=g.pz=null;g.alert=0}
}
function trailFailure(why){
 if(transition)return
 caught++
 hush();trackClear()
 fade(why+"   ·   Back under cover",resumeTrail)
}
function trailActors(dt,moving){
 nightTraffic(dt)
 let nearest=Infinity,source=null,level=0,hound=false
 for(let g of crew){
   let range=dist(g.u,g.v)
   g.group.visible=phase===g.kind&&range<69
   if(!g.group.visible)continue
   const dog=g.model==='dog'
   let a=time*g.roadSpeed/g.patrol+g.u
   const bridge=g.name==='bridge'
   let u=g.u+(bridge?5.1:g.patrol)*sin(a),v=g.v+(bridge?1.36:dog?9.45:3.42)*cos(a)
   if(g.name==='waiting'){v=launchZ-10+6*sin(a);u=launchX-8+cos(a)*6}
   let face=Math.atan2(cos(a)*g.patrol,-3.9*sin(a))+.44*sin(time*.94+g.u)
   if(bridge)[u,v,face]=onPlanks(g,a,u,v,face)
   if(g.name==='team'){
      u=294.1+4.82*sin(a);v=inRoad(u)-2.11
      face=cos(a)>0?1.89:-1.182
   }
   if(!g.px){g.px=u;g.pz=v;g.angle=face}
   let listen=distraction&&time-distraction.born>.118&&time-distraction.born<9&&hypot(g.u-distraction.u,g.v-distraction.v)<23
   const wings=phase===3&&checkMarsh(g,listen)
   if(wings){[u,v,face]=wings;listen=true}
   else if(listen){
    u=distraction.u;v=distraction.v
    if(bridge&&u<181)u=Math.max(180,u)
    if(g.heardRock!==distraction){
       g.heardRock=distraction
       if(!dog&&!listening()&&dist(g.px,g.pz)<23){
          converse(g.model!=='watch'?'rdStones':g.heardOnce?'rdNothing':'rdGravel')
          g.heardOnce=true
       }
    }
    face=Math.atan2(u-g.px,v-g.pz)
   }
   if(dog)[u,v,face]=dogsPath(g,u,v,face,listen)
   let speed=Math.min(dt*(listen?2.644:2.113),hypot(u-g.px,v-g.pz))
   const angle=Math.atan2(u-g.px,v-g.pz)
   const wasX=g.px,wasZ=g.pz
   const nextU=g.px+speed*sin(angle),nextV=g.pz+speed*cos(angle)
   if(phase!==3||!solid(nextU,nextV,.216)){
      g.px=nextU;g.pz=nextV
   }else{
      if(!solid(nextU,g.pz,.213))g.px=nextU
      if(!solid(g.px,nextV,.213))g.pz=nextV
   }
   g.angle+=clamp(normTurn(face-g.angle),-3*dt,3*dt)
   speed=hypot(g.px-wasX,g.pz-wasZ)
   g.x=g.px;g.z=g.pz;g.yaw=g.angle
   const motion=g.pace||g.anim
   g.step=(g.step||0)+(dog?speed*5.61:motion.travel(g.x-wasX,g.z-wasZ,g.yaw,dt))
   const h=motion.floorHeight(g,dt,speed>dt*.22),d=dist(g.x,g.z)
   g.group.position.set(g.x,h-(dog?.038:.016),g.z);g.group.rotation.y=g.angle
   if(g.light){
      g.stride=g.step;g.mode=listen||bridge&&freightNight.heard&&!freightNight.clear?'look':'walk'
      if(d<37){
         watchBearer(g,speed>dt*.22,dt)
         g.shine(1)
      }else{
         if(!g.outside){watchBearer(g,false,.15);g.shine(.84)}
         g.pace(g.stride,speed>.001?1:0,0,false,0)
      }
      g.outside=d>=37
      if(nearest>d){source=g;nearest=d}
   }else{
      g.anim(g.step,speed>.001?1:0,0,activeFace===g,dog?.18:0)
      if(!dog&&nearest>d){source=g;nearest=d}
   }
   if(d>23)continue
   let visible=((x-g.px)*sin(g.angle)+(z-g.pz)*cos(g.angle))/Math.max(.04,d)
   let animalSense=dog&&journey.kits.dog?5.18:11.58
   let heard=moving&&d<(crouch?1.44:keys.ShiftLeft?(dog?animalSense*1.32:10.65):dog?animalSense:4.111)*(!dog&&journey.kits.rag?.681:1)
   let clear=!blocked(g.px,g.pz,x,z,crouch)&&abs(h-underfoot(x,z))<4.2
   if(phase===2&&g.px>190&&g.px<432){
      if(clear&&stalkScreen(g.px,g.pz,x,z))clear=false
      if(moving&&brushSound>.172&&d<1.59+brushSound*(crouch?2.7:keys.ShiftLeft?13.3:7.031))heard=true
   }
   let rangeSight=(crouch?(journey.kits.shawl?6.54:8.6):18.21)
   if(phase===3&&crouch&&!moving)rangeSight*=.56
   let seen=clear&&(d<2.37||d<(dog?4.4:rangeSight)&&visible>.84)
   if(behindBarrels(g))seen=heard=false
   if(dog&&(watchDog.friendly||watchDog.curious&&crouch&&(journey.kits.dog||!moving)))seen=heard=false
   g.alert=clamp(g.alert+(heard||seen?.99:-1.43)*dt)
   if(heard||seen){
     if(phase===3&&g.flurry&&time-g.flurry.born<9&&!spoken.has('rdRush')&&!listening())say('rdRush')
     if(dog)hound=true
     level=Math.max(level,seen?(d<3?1.1:.48):.353)
   }
 }
 if(source){
   const g=source
   const pan=soundPlace(g.px,g.pz)
   ;(g.light||cartLamp).getWorldPosition(farLamp.position)
   farLamp.intensity=(g.light?14.637:9.874)*(1+.032*sin(time*19.37)+.023*cos(time*12.091))
   searchLight.position.copy(farLamp.position)
   searchLight.target.position.set(g.px+sin(g.angle)*9,underfoot(g.px,g.pz)-.57,g.pz+cos(g.angle)*9)
   searchLight.intensity=g.light?23.569:0
   if(nearest<12&&time>(g.last||0)){g.last=time+.611;rustle(470,.313,.137,0,pan)}
 }else farLamp.intensity=searchLight.intensity=0
 if(hound&&time>patrolNoise){barkDog(325,-221);patrolNoise=time+4}
 if(level>0&&!exposure&&time>talkUntil&&!listening())bark(hound?19:20,{x:x+1,z:z-4})
 exposure=clamp(exposure+(level||-.629)*dt)
 $("shade").style.boxShadow=exposure?"inset 0 0 110px rgba(222,111,46,"+exposure*.76+")":""
 $("stance").textContent=level>0?(hound?"The dog can hear you":"Get out of the light"):(crouch&&journey.atBank!==2?"Crouched":"")
 if(exposure>=1)trailFailure(hound?"The dog brought them running":"Spotted from the road")
}

function walkTrailOK(u,v,low,probe=false){
 if(!probe&&wheelRisk(u,v))return false
 if(phase===2){
   if(u<-34||u>531||v>-109.6)return false
   let road=inRoad(u)
   if(v<road-48||v>road+51){
     if(u<66&&v< -109.7&&v>road-48)return true
     if(!probe)labelOnce("trackside","Too far from the road. Listen for wheels.")
     return false
   }
   if(u>145&&u<186&&underfoot(u,v)<4.8){
    if(abs(v+178)<3.33){
      if(!probe&&!transition)trailFailure("Lost your footing on the log")
    }else if(!probe)labelOnce("creekside","A deep cut in the bank. Look for the cart bridge or the fallen logs.")
    return false
   }
   if(u>153&&u<181&&abs(v+207)>2.05&&abs(v+207)<2.71)return false
 }else{
   if(u<731||u>1153||v<swampLine(u)-24||v>marshShore(u)-.61)return false
   if(height(u,v)<-.447){
    if(!probe){
      labelOnce('marshMud','Deep water. Go around the end of the ditch.')
      if(!listening()&&x<1050)say('rdSink')
    }
    return false
   }
 }
 return !solid(u,v,.242,low)&&!nearLot(trunks,u,v).some(([a,b,r])=>(u-a)**2+(v-b)**2<r*r)
}
function whereNext(){
 if(phase===2){
   if(x<80)return [75,-160,'Turn right after the river. Follow the road toward the light.']
   if(x<183){
      const s=freightNight
      if(s.ask&&!s.started)return [redCart.u-2.51,redCart.v,'Crouch behind the cart so he knows when to go.']
      if(s.started&&x<182)return s.stop?[181,-205.39,'Stay low. Squeeze between the right rail and the cart while he has the watch looking the other way.']:
          [redCart.u-1.85,redCart.v,'Crouch and walk behind the barrels. When the cart stops, go past on the right.']
      if(abs(z+178)<9&&x>123)return [183,-178,'Left log. Crouch to balance or take hold of the rope with E. Keep walking.']
      if(x<152&&!s.solo)return [144,-206,'Tap the back of the red cart to ask for cover. Or cross on the logs closer to the river.']
      return [183,-207,'A stone on the far bank might turn his head. Or try the pair of logs closer to the river.']
   }
   if(x<286)return [281,-206,'Go on past the wagon. Listen for the dog on the far side.']
   if(x<356)return [360,-225,watchDog.friendly?'Keep going toward the pale posts.':'Stay low by the dog or throw a stone. You can crouch, hold your hand out with E and wait.']
   return [...daylightHide,'Past the last fence. Crouch under the branches beside the striped post.']
 }
 if(!rowTask){
  if(x<1061)return hintMeadow()
  if(dist(launchX,launchZ-2)>6)return [launchX,launchZ-2,'Leave the road now. Find the two boats and crouch by the smaller one.']
  return [launchX,launchZ,'Crouch and climb into the smaller boat. Watch the lantern.']
 }
 return [islandX,islandLand,'Watch the current. Stay between the branches and line up the two lamps.']
}
function trailHint(){
 if(phase===3&&journey.ashore)return label("Follow the right-hand pier to the lamp beside the house door. Use E on the handle.")
 if(phase===3&&rowTask)return rowHint()
 const [a,b,t]=whereNext(),turn=normTurn(Math.atan2(x-a,z-b)-yaw)
 const dir=abs(turn)>2.26?'Behind you':turn>.6?'To your left':turn<-.6?'To your right':'Ahead'
 label(t+(dist(a,b)>9?'  ·  '+dir:''))
}
function trailStep(dt,moving){
 if(phase<2||phase>3)return
 hideGround()
 trailActors(dt,moving)
 if(transition)return
 if(phase===2){
   night=.978-.397*smooth((x-280)/201)
   if((!journey.atBank||journey.atBank===3)&&!listening()&&time-landed>3.4&&x<77)say('far')
   if(x>44&&x<67)say('sound')
   if(x>94&&x<141&&!listening())say('brush')
   dogSpeech()
   if(x>292&&x<317&&!watchDog.friendly){
      if(!journey.heardDog){journey.heardDog=true;barkDog(nightDog.px,nightDog.pz)}
      if(!listening())say(journey.kits.dog?'rdHeel':'dogRoad')
   }
   if(x>386&&x<409)say('dawn')
   if(x>437)say(10)
   takeLine(dt,moving)
   for(let [i,m] of [118,202,339,434].entries())if(x>=m&&journey.road===i){
    journey.road++;saveWalk()
   }
   if(dist(...daylightHide)<8){
     const [u,v]=daylightHide
     reach(u-.62,leafRoof.position.y+.497,v,1.63,()=>{
       if(!crouch)return label("Lower yourself under the branches.")
       fade('About five in the morning',()=>{
        travelTo(u-.71,v,-.22,.042);crouch=true
        night=.13;light();journey.rest=true;trackClear();shelterBegin()
        const loaf=tale('bread')
        const snack=journey.kits.feed?(loaf.complete&&!loaf.gave?(loaf.shared?'slitShared':'breadFor'):'breadRoad'):loaf.gave?'slitPocket':null
        speech("rest","fly",snack);label("Daylight  ·  Stay hidden and listen")
       })
     })
   }
 }else{
   night=.43+.512*smooth((x-760)/333)
   water.position.y=sea=islandTide()
   if(x<1049)marshVoice()
   if(x>926&&(!listening()||x>981))say('island')
   if(x>997)say('marsh')
   if(x>1059)say('skiff')
   for(let [i,m] of [883,997,1081].entries())if(x>=m&&journey.channel===i){
    journey.channel++;saveWalk()
   }
   mooringStep(dt,moving)
 }
 if(abs(night-sky.material.uniforms.n.value)>.003)light()
}
function conceal(dt){shelterView(dt)}
