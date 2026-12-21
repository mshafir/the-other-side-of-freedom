
// The cart under the hill. This is a possible encounter, not an identification
// of any of the people present in King's account. No riding across the roadblock.
// The driver can keep the sentry talking but Boston must get himself past him.
for(const [i,g]of crew.entries()){
 if(g.model!=='watch')continue
 g.mode='walk';g.stride=g.alert=0
 g.bail=groupAt(g.group)
 g.light=groupAt(g.bail,0,-.324,0)
 hornBox(g.light)
 walkingLight(g,(i+2)%5)
 g.shine=hotGlass(g.light,1.631)
}
const bridgeWatch=crew.find(g=>g.name==='bridge')
const bridgeMan=crew.find(g=>g.name==='team')
const nightDog=crew.find(g=>g.model==='dog')
const roadsideBoy={role:'scout',tag:'His companion'}
function roadSpeaker(role){
 if(journey.rest)return role==='teamster'?dayCart.speaker:role==='scout'?roadsideBoy:null
 if(role==='samuel')return redCart.speaker
 if(role==='watch'){
   if(x>113&&x<243)return bridgeWatch
   let found,near=42
   for(let g of crew)if(g.light&&g.group.visible&&dist(g.x,g.z)<near){near=dist(g.x,g.z);found=g}
   return found
 }
 if(role==='teamster')return blueCart.speaker
 if(role==='scout')return bridgeMan
}
function loadCart(east,road=woods){
 const d=freightSeat(!east)
 road.add(d.root)
 if(!east)d.speaker={role:'teamster',tag:'Driver'}
 return Object.assign(d,{clack:-1,groan:-1,waved:-1,swing:-9})
}
const redCart=loadCart(true),blueCart=loadCart(false)
const cartLamp=groupAt(blueCart.shaft,.686,1.08,-.502)
hornBox(cartLamp)
const blueLight=hotGlass(cartLamp,1.829)
{
 const arm=groupAt(blueCart.shaft,.663,0,-.522)
 bit(arm,cube,blueCart.oak,-.073,.753,0,.046,1.592,.061)
 bit(arm,cube,blueCart.trim,-.023,1.438,0,.213,.049,.07)
 bit(arm,rigSpar,turnedIron,.024,1.397,.023,.008,.119,.009)
}
const lastCart=loadCart(false,meadowShore)
const lastWick=groupAt(lastCart.shaft,.684,1.08,-.502)
hornBox(lastWick)
const winkInMist=hotGlass(lastWick,2.755)
let freightNight,watchDog
const saltWheels=[[760,-205],[865,-181],[973,-204],[1066,-168],[1146,-186],[1340,-161]]
function resetRoadTraffic(){
 freightNight={turned:false,started:false,ask:false,stop:0,dig:0,passing:false,heard:false,
    free:false,clear:false,shore:null,red:null}
 watchDog={friendly:!!journey?.greeted}
 for(const d of [redCart,blueCart,lastCart]){
    d.speed=0;d.gait=0;d.glance=null;d.root.visible=false
    d.s=0;d.clack=d.groan=-1
 }
}
resetRoadTraffic()
function cartLocation(u,d,road){
 const v=road(u)
 const unit=d.west?-1:1
 const angle=Math.atan2(-unit,road(u-.42*unit)-road(u+.58*unit))
 return {u,v,angle}
}
function wheelRisk(u,v){
 for(const d of [redCart,blueCart,lastCart]){
    if(!d.root.visible||!d.root.parent.visible||dist(d.u,d.v)>6.58)continue
    const r=gapToCart(d,u,v)
    if(r<.285&&r<gapToCart(d,x,z)-.0000001)return true
 }
 return false
}
// Use the same moving wheels, pulling traces and driver as the daylight rounds.
// Work in lengths along the track. The cart slows to the rate of a man keeping
// low and will yield if someone crosses in front of the draught horse.
function rollNightCart(d,a,road,dt,pace,limit,ground=underfoot){
 if(a==null)return
 let near=dist(a,road(a))
 d.root.visible=near<100
 const dir=d.west?-1:1
 if(d.u!=null&&near<13.56){
   const {forward,across}=aheadOfCart(d,x,z)
   if(forward>1.05&&forward<8.41&&abs(across)<1.22){
     if(forward>1.98&&abs(across)<.738)pace=Math.min(pace,Math.max(0,forward-4.53)*2.56)
     else if(forward<2.14)pace=Math.min(pace,Math.max(0,forward-1.67)*2.41)
   }
 }
 let old=d.speed
 d.speed+=clamp(pace-old,-3.41*dt,2.512*dt)
 let delta=.5*(old+d.speed)*dt
 d.brake=(d.speed-old)/(dt||1)
 const at=cartLocation(a,d,road)
 const stride=abs(sin(at.angle))
 const gap=dir*(limit-a)/Math.max(.25,stride)
 if(delta>=gap){
   d.speed=0
   delta=Math.max(0,gap)
 }
 a+=dir*delta*stride
 if(delta>0)d.gait+=delta*4.4
 d.s+=delta
 if(!d.root.visible)return a
 const tail=cartLocation(a,d,road)
 const nose=cartLocation(a+dir*drayLength*stride,d,road)
 if(d.west)tail.angle+=PI
 poseOnTrack(d,tail,nose,delta,ground)
 if(delta>.00001&&near<43){
    const vol=1-smooth(near/43),pan=soundPlace(d.u,d.v)
    const planks=ground===underfoot&&abs(-207-d.v)<2.41&&a>151&&a<179
    if(time>d.clack){
       clop(pan,.17*vol)
       if(planks)cue(alternateCue('floor',4),.253*vol,pan,.79)
       d.clack=time+clamp(1.003/Math.max(d.speed,.42),.357,.758)
    }
    if(time>d.groan){
       cue('creak',.163*vol,pan,.66+.138*d.speed)
       d.groan=time+1.423+.337*cos(d.s*.622)
    }
 }
 return a
}
function roadOver(u){
 return inRoad(u)-.23*smooth((u-141)/10)*smooth((191-u)/10)
}
function nightTraffic(dt){
 const s=freightNight
 const before=phase===2&&!journey.rest
 blueCart.root.visible=redCart.root.visible=lastCart.root.visible=false
 if(before){
    if(x>28&&x<301){
       if(s.red==null)s.red=x>105?144.02:Math.min(101,x+42)
       passageByCart(dt)
    }
    if(x>199&&x<397){
       rollNightCart(blueCart,292.81,a=>inRoad(a)+.14,dt,0,292.81)
       if(blueCart.root.visible)blueLight(.962)
    }
 }else if(phase===3&&x>751&&x<1036){
    if(s.shore==null)s.shore=x+88
    s.shore=rollNightCart(lastCart,s.shore,u=>routeLevel(u,saltWheels),dt,2.763,680)
    if(lastCart.root.visible)winkInMist(1.095)
 }
}
const wheelAt=144.02,passingAt=174.39
function tapForPassage(){
 const s=freightNight,t=journey.wagons?.samuel||{}
 if(s.ask||s.red>wheelAt+.14)return
 s.ask=time;s.familiar=t.journeys>0
 redCart.waved=time+21
 if(journey.bridgeHelp){
   speech('rdWait','rdLow')
 }else{
   speech(s.familiar?'rdSam':'rdNew','rdOnce',
      ...(s.familiar?['rdLook','rdSee']:[]),
      ...(t.liftHome?['rdWife','rdTry']:['rdAsk','rdOwn']),
      t.load==='caught'?'rdDebt':'rdAway','rdLow')
 }
}
function passageByCart(dt){
 const s=freightNight,d=redCart
 const at=s.red
 const behind=aheadOfCart(d,x,z)
 const reachBack=behind.forward<-.98&&behind.forward>-6&&abs(behind.across)<2.21
 const ready=at>wheelAt-.156
 if(!s.ask&&ready&&at<wheelAt+.146&&!s.solo){
    const near=dist(wheelAt,roadOver(wheelAt))
    if(near<17.48&&!listening()){
       if(near<4.13&&behind.across>.63&&journey.wagons?.samuel?.liftGlass)say('rdSpoon')
       else if(near>6.1)say('rdRed')
    }
    if(near<3.452&&d.u!=null){
       const rap=()=>{
          const rear=behind.forward<-.99
          const side=Math.sign(behind.across)||1
          const normal=new V(rear?0:side,0,rear?1:0).applyQuaternion(d.root.quaternion)
          // Stay outside the spokes if knocking on the side.
          const impact=rear?cartLocal(d,.096,1.041,1.111):cartLocal(d,.644*side,1.139,-.51)
          rapWall(impact,false,{normal,reply:tapForPassage})
       }
       for(let side of [-1,1]){
         const p=cartLocal(d,.688*side,.637,0)
         reach(p.x,p.y,p.z,.674,rap)
       }
       const q=cartLocal(d,0,1.156,1.044)
       reach(q.x,q.y,q.z,.849,rap)
       if(!listening())reachPerson(d.speaker.x,d.root.position.y+1.929,d.speaker.z,.649,tapForPassage)
    }
    if(x>157.193&&z>-195)s.solo=true
 }
 if(s.ask&&!s.started&&!listening()){
    if(reachBack&&crouch||x>wheelAt+5.14||dist(d.u,d.v)>15){
       s.started=true;d.waved=0
       journey.bridgeHelp=true
       if(x<wheelAt+5.14)converse('rdSlow')
    }else if(time-s.ask>19&&!s.called){
       converse('rdWait');s.called=true
    }
 }
 // The spoken instructions and the knock can be skipped. His horse
 // waits for a crouching man behind the wheel, never for a hidden timer.
 const going=s.started||s.solo
 const approach=going&&at>161
 if(approach&&!s.heard&&at>165.318){
    s.heard=true
    if(!s.solo&&dist(175,-207)<22)converse('rdStep','rdTown','rdPaper','rdPouch')
 }
 if(approach&&at>=passingAt-.11){
    if(!s.stop)s.stop=time
    if(!s.dig&&!listening()&&time-s.stop>.614){
       s.dig=time
       if(!s.solo&&dist(175,-207)<23)converse('rdCount','rdAlone')
    }
    if(s.dig&&!s.passing&&!listening()){
       s.passing=time
       if(!s.solo&&dist(175,-207)<17){
         if(x<173.4)converse('rdGo')
         converse('rdStop','rdGoods')
       }
    }
    if(s.passing&&!s.free&&!listening()&&time-s.passing>=4.126){
       s.free=time
       if(!s.solo&&dist(175,-207)<21){
         if(x<183.1)converse('rdEmpty','rdDog')
         converse('rdFree')
       }
    }
    if(s.free&&!s.clear&&!listening()&&time-s.free>1.142)s.clear=time
 }
 if(s.stop&&!s.clear)d.glance=1.074
 else d.glance=null
 const waitAt=s.clear?308:going?passingAt:wheelAt
 const gap=waitAt-at
 const pace=s.clear?3.54:going?s.solo?3.44:1.581:2.43
 const limit=Math.min(pace,Math.sqrt(Math.max(0,gap)*4.992))
 s.red=rollNightCart(d,at,roadOver,dt,Math.max(.39,limit),waitAt)
}
function onPlanks(g,a,u,v,face){
 if(g!==bridgeWatch)return null
 const s=freightNight
 if(!s.heard||s.clear&&s.red>186){
    // The east end of the bridge is seven feet wide each side of centre.
    // The watch leans over the rail, then paces back across to the lane.
    const turn=sin(a*2.52)
    return [180.96+2.2*cos(a*2.52),-207+1.57*turn,
             -HALF-.897*cos(a*2.52)+.27*sin(time*1.08)]
 }
 const back=s.passing?smooth((time-s.passing)/2.077):0
 const release=s.clear?smooth((time-s.clear)/1.826):0
 const px=176.046-2.37*back+1.88*release
 const pz=-208.696+.019*sin(time*2.512)
 let theta=Math.atan2(redCart.speaker.x-px,redCart.speaker.z-pz)
 if(s.passing)theta+=normTurn(.823-theta)*smooth(back)
 if(release)theta+=normTurn(1.84-theta)*release
 return [px,pz,theta]
}
function behindBarrels(g){
 if(g!==bridgeWatch||!redCart.root.visible||!crouch)return false
 // First block sight with the actual cart. Then, while he is talking,
 // his attention and his light stay on the opposite side of the load.
 const s=freightNight,d=redCart
 if(x>186||x<145)return false
 if(s.heard&&!s.clear&&z>d.v+1.098&&x>d.u-2.36)return true
 for(let i=1;i<29;i++){
    const p=i/29
    const r=aheadOfCart(d,x+(g.px-x)*p,z+(g.pz-z)*p)
    if(r.forward>-1.16&&r.forward<1.343&&abs(r.across)<.796)return true
 }
 return false
}

