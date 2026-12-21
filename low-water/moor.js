// An invented watch beside the whaleboat. The brother is an opportunity
// to overhear something in private. No decision depends on hearing the end.
const brothers='ckSeen ckWhere ckHat ckSure ckTell ckHush ckSay ckWait'.split(' ')
const isBoatTalk=()=>brothers.includes(voiceId)||queue.some(id=>brothers.includes(id))
const skiffGuard=(()=>{
 const body=groupAt(meadowShore)
 const g={group:body,bail:groupAt(body),tag:'By the lantern',mode:'walk',alert:0,stride:0,flank:0}
 g.light=groupAt(g.bail,0,-.324,0)
 hornBox(g.light)
 walkingLight(g,3)
 g.shine=hotGlass(g.light,1.437)
 return g
})()
function hotGlass(lamp,w){
 const halo=new T.Sprite(new T.SpriteMaterial({map:lightBloom,blending:T.AdditiveBlending,depthWrite:false,color:0xffdfc4}))
 lamp.add(halo)
 halo.scale.set(w*1.653,w*1.653,1)
 halo.position.z=.014
 return (n=1)=>{
   const heat=n*(1.117+.047*sin(time*17.11)+.063*cos(time*9.07))
   lamp.userData.lit.value=heat
   lamp.userData.flame.rotation.z=.096*sin(time*6.63)
   const d=lamp.getWorldPosition(new V()).distanceTo(C.position)
   halo.material.opacity=clamp(heat*(.558+.211*smooth((d-7)/19)))
 }
}
const boatGuard=(()=>{
 const wood=paintedPlank(0x9d784b)
 const whale=craft(bigHull,8.19,1.996,.942,{open:true,color:0x535745}),ship=whale.hull,men=[]
 outfitWhaler(ship,whale,wood,men,[-1.21,.597])
 seaRoll(ship,-.14,.393,2.51,1.596,.194,.238,0x978159)
 hank(ship,-.441,.419,2.393,.184)
 seaRoll(ship,.372,.461,-2.3,1.81,.153,.016,0x856e4a)
 bit(ship,rigSpar,wood,.411,1.186,2.891,.034,1.493,.034)
 bit(ship,cube,wood,.269,1.857,2.89,.332,.058,.067)
 const lamp=groupAt(ship,.155,1.473,2.89)
 hornBox(lamp)
 spoolCable(ship,[[.155,1.772,2.857],[.163,1.864,2.89],[.155,1.877,2.924],[.155,1.777,2.923]],.012,turnedIron)
 const shine=hotGlass(lamp,2.914)
 movingShadows(ship)
 return {lamp,shine,men,ship,oars:0,x:0,z:0,role:'scout',tag:'Boatman'}
})()
function coastSpeaker(role){
 if(role==='scout')return boatGuard
 if(role==='watch')return skiffGuard
 if(role==='officer')return onPier
}
function setSkiffReady(on){
 rowingBody.visible=on
 if(!on)rowingBody.rotation.y=0
 for(let arm of scullArms)arm.pivot.visible=on
}
function putPainterAway(){
 if(!boatLine.clew.visible&&!skiffGuard.group.visible&&!bigHull.visible)return
 boatLine.show(false)
 skiffGuard.group.visible=bigHull.visible=false
 if(!rowTask)bow.visible=false
 setSkiffReady(true)
}
function resumeMeadow(){
 skiffs.visible=true
 skiffGuard.start=null;skiffGuard.lured=skiffGuard.trick=null;skiffGuard.lures=0
 if(journey.loose)return resumeChannel()
 mooringStep(.05,false)
}
function timeOfLight(now){
 // He comes close for three seconds, then goes down by the boat again.
 // When he is talking about his brother he watches the other man's face.
 const g=skiffGuard
 if(g.start==null)g.start=now-1.442
 if(g.trick&&now-g.trick.born<g.trick.span)g.start=now-.643
 const line=brothers.indexOf(voiceId)
 if((line>=0&&line<4)||queue.includes('ckSeen'))g.start=now+.242
 const t=Math.max(0,now-g.start),tide=11.3,k=t%tide
 const check=smooth((k-3.212)/2.654)*(1-smooth((k-6.786)/2.97))
 const flash=smooth((k-4.215)/1.553)*(1-smooth((k-7.336)/1.363))
 const cycle=Math.floor(t/tide)
 return {check,flash,k,cycle}
}
function listenAtBank(){
 const g=skiffGuard,m=distraction
 if(!m||g.lured===m||dist(finalBerth.x,finalBerth.z)>26||time-m.born>2.06)return
 g.lured=m
 const range=hypot(m.u-g.x,m.v-g.z)
 if(range>21.4)return
 if(hypot(m.u-launchX,m.v-launchZ)<4.34){
   // A stone on our side brings the light to the mooring.
   g.trick=null
   g.start=time-4.391
   speech('ckNoise','ckAnother')
   return
 }
 if(g.trick&&time-g.trick.born<g.trick.span)return
 const limit=m.u>launchX+3?7.17:3.045
 const u=clamp(m.u,launchX+3.322,launchX+4.737+limit)
 const v=clamp(m.v,launchZ-limit,marshShore(u)-1.642)
 const dur=Math.max(1.6,hypot(u-launchX-4.737,v-launchZ)*.391)
 const repeat=g.lures||0
 g.trick={u,v,aim:Math.atan2(m.u-u,m.v-v),born:time,dur,span:repeat?dur*2+.783:dur*2+5.634}
 g.lures=repeat+1
 if(!repeat)speech('ckNoise','ckWaiter')
 else speech('ckBrush')
}
function waitInBoats(dt,going=0,drifting=null){
 const g=skiffGuard,{check,flash}=timeOfLight(time)
 const approach=going>0?smooth(going/2.17):0
 let rocked=drifting?.speed||0
 const a=drifting?.angle??-2.933
 const u=drifting?.x??launchX+5.456,v=drifting?.z??launchZ+5.759
 bigHull.position.set(u,sea+.036*sin(time*1.638),v)
 bigHull.rotation.set(.017*cos(time*1.5),a,.032*sin(time*1.34),'YXZ')
 const boat=boatGuard
 boat.x=u+.233*sin(a);boat.z=v+.233*cos(a)
 boat.oars=rocked
 boat.shine(.914)
 dipWhaler(boat.ship,boat.men,time*4.164,rocked,time,true,activeFace===boat)
 const gangway=bigHull.localToWorld(new V(-.063,.573,3.113))
 const f=g.group,turn=sin(time*.78)
 let aa=launchX+4.721-check*2.63+.099*turn
 let bb=launchZ+.914-check*3.076-.112*cos(time*.761)
 const q=g.trick
 let redirected=0
 if(q){
   const t=time-q.born
   if(t>=q.span)g.trick=null
   else{
     redirected=smooth(t/q.dur)*smooth((q.span-t)/q.dur)
     aa+=(q.u-aa)*redirected
     bb+=(q.v-bb)*redirected
     if(!q.noted&&g.lures===1&&t>q.span-q.dur-1.63){
        q.noted=true
        if(!listening()&&!going)converse("ckCold")
     }
   }
 }
 const h=height(aa,bb)-.021
 const y=h+(gangway.y-h)*approach+.261*sin(approach*PI)
 const xg=aa+(gangway.x-aa)*approach
 const zg=bb+(gangway.z-bb)*approach
 const speed=hypot(xg-g.x,zg-g.z)
 const move=dt&&speed>dt*.221&&speed<dt*6&&!drifting
 const face=going?normTurn(PI+a)+.245+.671*clamp((going-2.679)/2.15):check>.122&&flash<.744&&move?
    Math.atan2(xg-g.x,zg-g.z):Math.atan2(boat.x-xg,boat.z-zg)+.071*turn
 const searching=going?0:flash
 let lookAt=face+normTurn(Math.atan2(finalBerth.x-xg,finalBerth.z-zg)-face)*searching
 if(!going&&check>.692&&flash<.536)lookAt=.09*sin(time)
 if(q&&redirected>.063&&!going){
   lookAt=move?Math.atan2(xg-g.x,zg-g.z):q.aim
 }
 if(!Number.isFinite(g.yaw)||dt>.212)g.yaw=lookAt
 else g.yaw+=clamp(normTurn(lookAt-g.yaw),-dt*3.78,dt*3.78)
 g.x=xg;g.z=zg;g.alert=searching;g.mode=searching>.04?'search':'walk'
 g.stride+=move?speed*g.pace.metres(speed/Math.max(.001,dt)):0
 f.position.set(xg,y,zg);f.rotation.set(bigHull.rotation.x*approach,g.yaw,bigHull.rotation.z*approach,'YXZ')
 watchBearer(g,move,dt)
 g.shine(.938+.21*searching)
 if(!going&&!drifting)tread.steps(g,g.x,g.z)
 if(move&&time>(g.foot||0)&&dist(xg,zg)<14){
    cue(alternateCue(going?'floor':'mud',going?5:4),.138,soundPlace(xg,zg)*.74,.769)
    g.foot=time+.438
 }
 const bright=g.light.getWorldPosition(new V())
 if(going||activity?.kind==='painter'||dist(g.x,g.z)<12){
    farLamp.position.copy(bright)
    farLamp.intensity=(7.421+8.61*searching)*(1+.052*sin(9.166*time))
    searchLight.position.copy(bright)
    searchLight.target.position.set(finalBerth.x,.488,finalBerth.z-1.363)
    searchLight.intensity=searching*44
 }
}
function rigRope(a=null){
 const tremor=a?.rock||0
 const drift=a?.severed?smooth((time-a.severed)/2.342):0
 bow.position.set(finalBerth.x+.291*drift,sea+.026*cos(time*2.114),finalBerth.z+1.274*drift)
 bow.rotation.set(.011*cos(time*1.714),finalBerth.yaw+.011*sin(time*.781),.022*sin(time*1.344)+tremor,'YXZ')
 boatLine.align(a)
}
function slipAboard(){
 if(activity||rowTask||transition)return
 if(!crouch){label('Crouch to climb aboard quietly.');return}
 takePainter()
}
function mooringStep(dt,moving){
 const d=dist(finalBerth.x,finalBerth.z-2)
 if(d>104){putPainterAway();return}
 bigHull.visible=skiffGuard.group.visible=bow.visible=true
 setSkiffReady(false)
 boatLine.show(true)
 rigRope()
 listenAtBank()
 if(d<23.6&&!spoken.has('ckSeen')&&!listening()&&!skiffGuard.trick)say(...brothers)
 waitInBoats(dt)
 if(d<14&&time>(skiffGuard.knock||0)){
   cue('creak',.107+.075*sin(time),soundPlace(finalBerth.x,finalBerth.z),.89)
   skiffGuard.knock=time+2.63+1.661*cos(time*.937)
 }
 if(d>5.213)return
 if(!crouch&&!transition&&d<3.74){
   const warn=moving?.64:.26
   exposure+=dt*(warn+.629)
   if(exposure>.38&&!spoken.has('ckNoise')){spoken.add('ckNoise');speech('ckNoise','ckLine')}
   if(exposure>1)return trailFailure("He could see you from the boat")
 }
 reach(cleat.x,cleat.y,cleat.z,.739,slipAboard)
 for(let s of [-1,1]){
    const p=bow.localToWorld(new V(.449*s,.693,1.617))
    reach(p.x,p.y,p.z,.538,slipAboard)
 }
 if(!exposure&&d<4.46&&!isBoatTalk()&&!listening()&&!crouch)
   $("stance").textContent='C   ·   Crouch'
}
putPainterAway()

function sawView(a,dt){
 const rise=a.rise,turn=a.severed?smooth((time-a.severed-.39)/1.736):0
 const clamber=smooth(a.t/1.783)
 const deep=a.alarm>0?smooth((a.alarm-time)/1.18):0
 const look=new V(-.161-.057*rise,1.011+.226*rise-.243*deep,1.002+.334*rise)
 const pitchBase=-.11-.237*rise
 const yawBase=finalBerth.yaw+2.533
 const moveBack=smooth((a.t-.91)/.85)
 look.x*=moveBack;look.z+=.22*(1-moveBack)
 look.lerp(new V(.001,1.28,0),turn)
 bow.localToWorld(look)
 C.position.lerpVectors(a.begin,look,clamber)
 if(!prefs.still)C.position.y+=.247*sin(clamber*PI)
 x=C.position.x;z=C.position.z;eye=C.position.y
 const target=yawBase+(finalBerth.yaw-yawBase)*turn
 const aim=pitchBase+.05*deep-turn*(pitchBase+.21)
 if(!a.aboard||turn){
   yaw=a.facing+normTurn(target-a.facing)*smooth((a.t-.18)/1.48)
   pitch=a.look+(aim-a.look)*clamber
   a.aboard=clamber===1
 }else{
    const back=a.want||a.alarm>time?dt*10:0
    // Lower the camera by the amount the hand goes up. Preserve a
    // player's independent look toward the watch while the knife is still.
    pitch=clamp(pitch+(a.last-a.rise)*.237,-1.18,.554)
    yaw+=normTurn(target-yaw)*clamp(back)
    pitch+=(aim-pitch)*clamp(back)
    yaw+=dt*.94*(Number(!!keys.ArrowLeft)-Number(!!keys.ArrowRight))
 }
 a.last=a.rise
 C.rotation.set(pitch,yaw,prefs.still?0:(.029*sin(clamber*tau)+bow.rotation.z*.319)*clamber)
}
function takePainter(){
 const a={
  kind:'painter',low:true,from:[x,z,yaw,pitch],begin:C.position.clone(),look:pitch,facing:yaw,
  rise:0,cut:Math.max(journey.strands||0,(journey.kits.knot?.232:0)+(journey.seen.bight?.092:0)),stroke:0,want:false,rock:0,alarm:0,last:0,noise:0,warning:-1,
  onStart(){
    for(let actor of crew)actor.group.visible=false
    exposure=0;$('shade').style.boxShadow=''
    cue('creak',.273,.151,.816)
    cue('splash1',.31,-.423,.907,.304)
    cue('floor4',.36,-.081,.843,.518)
    cue('floor1',.284,.139,.942,1.046)
    cue('iron',.121,.491,1.38,1.557)
    journey.channel=3
  },
  hint(){return a.severed?'Wait for the boat to drift.':'Hold E or the mouse to lean up and cut. Release as the lantern comes round. Keep low until he turns away.'},
  undo(){keys.KeyE=holding=false},
  onEnd(done){
    boatLine.hand.visible=false
    if(!done){
       if(a.severed){a.from=null;return launchSecond()}
       skiffGuard.start=null
       if(!a.aborted)hush()
       cue('creak',.184,-.176,.957)
    }
  },
  tick(dt){
    sea=water.position.y=islandTide()
    water.material.uniforms.t.value=time
    const {flash,k,cycle}=timeOfLight(time)
    const covered=a.alarm>time
    a.flash=flash
    a.want=(holding||keys.KeyE)&&a.t>1.31&&!covered&&!a.severed
    a.rise=clamp(a.rise+dt*(a.want?2.72:-4.81))
    if(!a.severed){
       if(a.t>1.67&&!listening()&&!a.talked&&flash<.1&&!skiffGuard.trick){
         a.talked=true
         if(!a.cut||a.cut<.5)say('ckBlade')
         if(journey.kits.knot&&a.cut<.51)say('ckHelp')
         else if(journey.kits.edge)say('ckEdge')
       }
       if(!a.want&&a.t>10.33&&!a.cut&&!listening())say("rope")
       if(cycle>0&&k>2.13&&k<2.47&&!listening()&&a.called!==cycle&&cycle<6){
          a.called=cycle
          if(cycle<=2&&spoken.has('ckWait')&&!spoken.has('ckLight'))say('ckLight','ckBar','ckDrop')
          else if(cycle===3)say('ckAnother')
       }
       if(covered)a.want=false
       if(flash>.351&&a.rise>.13&&!covered){
          a.noise+=dt*flash*a.rise
          if(a.noise>.237&&a.warning!==cycle){
             a.warning=cycle
             if(a.noise<.456){speech('ckNoise','ckLine');a.warned=true}
          }
          if(a.noise>1.444){
             // A close call here has its own retry, never replay the road.
             caught++;a.alarm=time+3.904
             a.cut=journey.strands||0;a.noise=0;a.aborted=true
             speech('ckMove','ckLine','ckStay')
             cue('splash4',.481,.015,.799)
             a.rock=.095
          }
       }else a.noise=clamp(a.noise-1.636*dt,0,1.5)
       if(flash>.19&&!a.warned&&!covered&&a.t>1.8&&!listening())say('ckStay')
       if(a.rise>.78&&a.want){
          const prior=a.cut
          a.stroke+=dt*10.843
          const saw=abs(cos(a.stroke))
          a.cut=Math.min(1,a.cut+dt*(.527+.766*saw)*(journey.kits.edge?.135:.089))
          const q=Math.floor(a.cut*3)
          if(q>Math.floor(prior*3)){
             journey.strands=q/3
             if(q<3){
               say(q===1?'ckSlip':'ckOne')
               cue('chop',.137,-.054,1.43)
               cue('creak',.139,-.054,1.79)
               saveWalk(true)
             }else{
               cue('thunk',.295,.03,1.168)
               cue('splash0',.28,.37,1.399,.315)
               a.severed=time
               a.from=null
             }
          }
          let beat=Math.floor((a.stroke+1.22)/PI)
          if(a.beat!==beat){
             a.beat=beat
             rustle(1684,.213,.091,0,.19)
             cue('creak',.057+.016*sin(beat*1.05),-.14,1.781+.17*cos(1.77*beat))
             a.rock+=.0054*cos(a.stroke)
          }
       }
    }
    a.rock*=Math.exp(-dt*4.328)
    rigRope(a)
    waitInBoats(dt,a.severed?time-a.severed:0)
    sawView(a,dt)
    $("stance").textContent=a.t<1.963||a.severed?'':covered?'Stay down':a.noise>.147?'Release to duck':flash>.14||a.want||a.cut>.36?'':'Hold E  ·  Cut'
    const shade=clamp(a.noise*.642)
    $("shade").style.boxShadow=shade?'inset 0 0 117px rgba(223,116,64,'+shade+')':''
    if(a.severed&&time-a.severed>=2.254){
       endActivity(true)
       launchSecond()
    }
  }
 }
 startActivity(a)
}
function launchSecond(){
 const u=bow.position.x,v=bow.position.z
 trackClear()
 setSkiffReady(true)
 boatLine.show(false)
 journey.loose=true
 journey.way=0
 bigHull.visible=skiffGuard.group.visible=true
 beginRowTask('channel',u,v,finalBerth.yaw)
 pitch=-.213
 saveWalk(true)
}
