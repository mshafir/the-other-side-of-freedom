// King records the stocks, the distance and the acquaintance from New York.
// The cup, the layout of the yard and these guarded conversations are staged.
const visitorMotion={value:new T.Vector4(0,0,0,0)}, jailFace={value:new T.Vector4(0,0,0,0)}
const gaolView={taken:-8,drop:-9,sip:-12,reach:{value:0},tuck:{value:0},gaze:{value:new T.Vector2()}}
function keepWatch(){
 prisoner.position.y=.128
 function fit(){
   prisoner.traverse(o=>{
     if(!o.isMesh)return
     o.castShadow=false
     const m=o.material=o.material.clone()
     m.customProgramCacheKey=()=>'gaol-visitor'
     m.onBeforeCompile=s=>{
       s.uniforms.visitorF=visitorMotion
       s.uniforms.reachF=gaolView.reach;s.uniforms.tuckF=gaolView.tuck
       s.vertexShader='uniform vec4 visitorF;uniform float reachF,tuckF;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         float head=smoothstep(.584,.701,position.y);
         float torso=smoothstep(.369,.679,position.y);
         float tilt=visitorF.y*head,turn=visitorF.x*head;
         vec3 pivot=vec3(.02,.649,.318);
         vec3 q=transformed-pivot;
         q.yz=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*q.yz;
         q.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*q.xz;
         transformed=pivot+q;
         transformed.y+=torso*(visitorF.z*.005-.021*visitorF.w);
         transformed.z-=torso*(visitorF.z*.004+.076*visitorF.w);
         transformed.x-=visitorF.w*.037*torso;
         // Hinge forward from the hips while the feet stay in the oak.
         float hips=smoothstep(.019,.208,position.z);
         float weight=hips*smoothstep(.261,.668,position.y);
         weight=mix(weight,1.,smoothstep(.579,.677,position.y));
         transformed.y-=reachF*(.108*weight+.014*weight*(1.-weight))-tuckF*.021*head;
         transformed.z-=reachF*(.31*weight-.029*weight*(1.-weight));
         transformed.x+=weight*(tuckF*.012-reachF*.014);
       `)
       fitFace(s,'captive',jailFace)
       lookAcross(s,'captive',gaolView.gaze,[20.67,43.04,-18.41,42.54,0,0,8.923,2.741,0,36.9,37.2,59])
       // Turn the light with him as he tips his chin back. The old
       // highlights stayed in place while his actual face was turning.
       s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`
         #include <beginnormal_vertex>
         float chin=smoothstep(.584,.701,position.y);
         float down=chin*visitorF.y,aside=chin*visitorF.x;
         objectNormal.yz=mat2(cos(down),-sin(down),sin(down),cos(down))*objectNormal.yz;
         objectNormal.xz=mat2(cos(aside),sin(aside),-sin(aside),cos(aside))*objectNormal.xz;
       `)
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         float response=1.-smoothstep(.028,.109,length(faceP.xy-vec2(0.,.015)));
         outgoingLight+=diffuseColor.rgb*response*vec3(.099,.086,.075);
         #include <opaque_fragment>
       `)
     }
     silhouette(o,'visitor')
   })
 }
 prisoner.userData.onFit=fit
 if(figures.captive)fit()
}
function youngMan(dt,g){
 const here=dist(183,122)
 if(here>19)return
 const elapsed=time-gaolView.sip
 const toward=gaolView.reach.value=smooth((elapsed-.274)/.857)-smooth((elapsed-2.393)/1.021)
 const drink=gaolView.tuck.value=smooth((elapsed-1.247)/.525)-smooth((elapsed-1.998)/.308)
 const speaking=listening()&&roleOf(voiceId)==='prisoner'
 const cautious=elapsed>3.54&&(voiceId==='listen'||voiceId==='wait'||journey.jail===3&&(!listening()||gaolRound.questioning()))&&abs(g.x-183)<7
 const tracing=ironwork.inspection()
 const leaveIt=journey.jail===4||helped&&time-gaolView.drop<1.7
 const aim=cautious?Math.atan2(g.x-183,3):tracing>.42?.247:leaveIt?-.34:here<5?Math.atan2(x-183,123.2-z):.39*sin(time*.486)
 const interest=leaveIt?.619:cautious?.039:tracing>.31?.708:here<5?clamp(.192+(gaolFloor+1.21-eye)*.348,.042,.512):.452
 const a=visitorMotion.value
 const k=1-Math.exp(-dt*6.9)
 a.x+=k*(clamp(aim,-.684,.684)*(1-toward)-a.x)
 a.y+=k*(interest*(1-toward)+(.16-.177*drink)*toward+(speaking?.061*voiceShape.accent:0)-a.y)
 a.z=sin(time*2.1)
 a.w+=k*((speaking?.226:0)+(leaveIt?.72:journey.jail===3?.314:0)-a.w)
 speechPose(jailFace,2.341,speaking)
 const tiring=clamp(toward*.119+.948*(smooth((elapsed-1.033)/.387)-smooth((elapsed-2.183)/.435)))
 const where=gaolView.gaze.value
 const atCup=smooth((elapsed-.091)/.437)-smooth((elapsed-2.724)/.595)
 const lift=cautious?0:clamp((eye-gaolFloor-1.12)/Math.max(1,here),-.35,.492)
 const follow=1-Math.exp(-dt*15)
 where.x+=follow*(2.51*clamp(aim-a.x*.77,-1,1)*(1-atCup)-.66*atCup-where.x)
 where.y+=follow*(lift*2.484*(1-atCup)-1.495*atCup-.687*leaveIt-where.y)
 jailFace.value.z=Math.max(tiring,jailFace.value.z)
}
function ironAt(parent,a,h,b,width,thick,span,metal){
 const f=bit(parent,cube,metal,a,h,b,width,thick,span)
 for(let y of [-1,1])bit(parent,knobShape,metal,a,h+y*(thick*.5-.022),b-.5*span,.012,.012,.008)
 return f
}
function carveStocks(){
 const wood=paintedPlank(0xd2a16d),metal=new T.MeshStandardMaterial({color:0x4a4037,roughness:.46,metalness:.23,map:texture('rock_face_03Diffuse')})
 const oak=surface('old_planks_02',0xcd9e72)
 // Both halves sit on a timber sill. Cut two real openings centered on
 // the ankles, slightly unequal to accommodate the angle of the seated feet.
 for(let k of [-1,1]){
   const s=new T.Shape()
   s.moveTo(-.652,.002*k)
   for(let [a,w,r]of [[-.282,.085,.107],[.166,.075,.116]]){
     s.lineTo(a-w,.002*k)
     for(let i=1;i<=18;i++){
        const f=PI*i/18
        s.lineTo(a-w*cos(f),(.002+r*sin(f))*k)
     }
   }
   const h=k<0?.164:.211
   s.lineTo(.652,.002*k)
   for(let i=0;i<=24;i++)s.lineTo(.652-1.304*i/24,k*(h+.002*sin(3.15*i)+.003*sin(7.29*i)))
   s.closePath()
   const plank=new T.ExtrudeGeometry(s,{depth:.074,bevelThickness:.004,bevelSize:.0021,bevelSegments:2,curveSegments:14})
   bit(barred,plank,wood,0,.205,-.513,1,1,1)
   bit(barred,cube,oak,.641*k,.31,-.47,.136,.721,.162)
   bit(barred,cube,metal,.641*k,.653,-.47,.147,.037,.177)
   ironAt(barred,.541*k,.208,-.525,.073,.372,.019,metal)
   bit(barred,coinShape,metal,.541*k,.211,-.546,.023,.096,.022).rotation.z=HALF
   bit(barred,knobShape,metal,.641*k,.428,-.551,.024,.021,.013)
   for(let j=0;j<2;j++){
     const o=bit(barred,coinShape,metal,.639*k,.16+j*.331,-.554,.0135,.012,.014)
     o.rotation.x=HALF
   }
 }
 ironAt(barred,.541,.116,-.591,.081,.074,.044,metal)
 bit(barred,cube,oak,0,.051,.311,.911,.207,.433)
 bit(barred,cube,wood,0,.101,.203,1.12,.047,.982)
 // A narrow ledge runs between the bars. The slide carries the cup to
 // the other side without passing the handle through the iron.
 const table=groupAt(barred,-.414,.488,-.887)
 bit(table,cube,wood,0,0,0,.359,.055,.972)
 for(let a of [-1,1]){
   bit(table,cube,oak,.163*a,.048,0,.027,.066,.986)
   bit(table,cube,oak,.127*a,-.249,-.39,.061,.498,.083)
   nail(table,.13*a,.031,-.392,.008)
 }
 for(let [a,b,t] of [[-.39,-1.281,-.93],[-.44,-1.217,-.933],[-.365,-1.1969,-.891]])
   bit(barred,cube,0x3a2719,a,.516,b,.062,.002,.01).rotation.y=t
 for(let i=0;i<74;i++){
   const u=1.34*sin(i*75.173),v=.8+.96*cos(i*3.11)
   bit(barred,cube,i%3?0xc69e5d:0x947342,u,.026+.0012*cos(i*6.5),v,.005,.003,.091+.072*sin(11*i)).rotation.y=5.322*i
 }
}
// A patch of sky and reflected timber are visible in still water,
// especially along the far rim. Bend the light for the same small
// wavelets on the water being drawn and in the earthenware cup.
function drinkingWater(inPail=false){
 const m=new T.MeshStandardMaterial({color:inPail?0x394947:0x586363,roughness:.391,metalness:0,transparent:true,opacity:.714})
 m.customProgramCacheKey=()=>inPail?'well-pail':'clear-drink'
 m.onBeforeCompile=s=>{
    s.uniforms.currentTime=windClock
    s.uniforms.evening=dayWindow
    s.vertexShader='varying vec2 wet;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       wet=position.xz;`)
    s.fragmentShader=`varying vec2 wet;
       uniform float currentTime,evening;
    `+s.fragmentShader.replace('#include <normal_fragment_maps>',`
       #include <normal_fragment_maps>
       float r=length(wet),t=currentTime;
       vec2 ripple=wet*.017;
       vec2 shoal=vec2(.177*cos(t*1.54),.128*sin(t*2.13));
       float rings=length(wet-shoal)+.034*sin(11.*wet.y+t)+.062*sin(t-4.*wet.x);
       ripple+=.014*(wet-shoal)*cos(18.*rings-t*7.31+.51*sin(t*1.91));
       ripple.x+=.018*sin(wet.y*8.6+t*3.1+wet.x*4.);
       ripple.y+=.018*sin(wet.x*16.+t*3.5-wet.y*4.);
       ripple+=.294*wet*pow(min(r,1.),21.);
       normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y));
    `).replace('#include <opaque_fragment>',`
       vec3 away=normalize(vViewPosition);
       vec3 ray=transpose(mat3(viewMatrix))*reflect(-away,normal);
       float grazing=clamp(1.-dot(away,normal),0.,1.);
       float horizon=smoothstep(-.045,.19,ray.y);
       vec3 shine=mix(vec3(.122,.081,.048),vec3(.718,.824,.947),horizon);
       float canopy=smoothstep(.48,.57,ray.y+.17*ray.z);
       float post=1.-smoothstep(.037,.075,abs(abs(ray.x)-.449));
       float crack=1.-smoothstep(.012,.045,abs(ray.z-.327-.124*ray.x));
       float glint=1.-smoothstep(.014,.036,abs(ray.x+.233*ray.z-.562));
       vec3 eave=vec3(.088,.038,.018)+.019*sin(ray.z*61.);
       shine=mix(shine,eave,clamp(${inPail?'1.':'.61'}*canopy+.805*post*horizon,0.,1.));
       shine+=horizon*vec3(.841,.905,.955)*(crack*canopy*.926+glint*(1.-canopy)*1.84);
       float wall=1.-smoothstep(.795,1.,r)*.735;
       float flash=pow(grazing,3.82);
       float edge=smoothstep(.954,.988,r);
       outgoingLight*=.279*wall;
       outgoingLight+=(shine*(.058+.733*flash+.294*edge)+
          vec3(.027,.046,.057)*wall*(.5+.121*sin(16.*rings-t*7.31)))*(1.-.903*evening);
       diffuseColor.a=clamp(.559+.38*edge+.234*flash+.135*(1.-wall),.52,.97);
       #include <opaque_fragment>
    `)
 }
 return m
}
function potteryCup(root){
 const slip=new T.MeshStandardMaterial({color:0x936031,roughness:.366,metalness:.017})
 const mottled=surface('worn_plaster_wall',0xce995b)
 bit(root,vessel([[0,0],[.069,0],[.073,.014],[.081,.132],[.083,.172],[.08,.18],[.072,.18],[.071,.165],[.063,.003],[0,.009]]),mottled,0,0,0,1,1,1)
 for(let [y,r] of [[.012,.072],[.151,.081],[.16,.081],[.176,.08]])loopAt(root,0,y,0,r,.0031,0x9a6933)
 spoolCable(root,[[.077,.152,0],[.121,.166,0],[.153,.149,0],[.154,.072,0],[.113,.036,0],[.077,.061,0]],.0126,slip,24)
 const water=bit(root,coinShape,drinkingWater(),0,.156,0,.0725,.004,.0725)
 water.castShadow=false
 return water
}
const handCup=groupAt(C),cupHeld=groupAt(handCup,-.152,-.108,0)
const handWater=potteryCup(cupHeld)
const cupSleeve=makeFist(handCup,'unclasp')
const finalWater=potteryCup(offeredCup)
offeredCup.position.set(-.415,.519,-.558)
handCup.visible=false
handCup.traverse(o=>o.castShadow=false)
carveStocks()
keepWatch()
function liftCup(){
 waterCup=true;gaolView.taken=time;fx(true)
 if(journey.witness==='cox'||journey.askedWater)converse('upCupLater')
 cue('drip1',.191,0,.914,.081)
}
function setDownCup(){
 journey.jail=5;waterCup=false;helped=true
 gaolView.drop=time
 cue('thunk',.118,.21,1.486,.461)
 cue('drip3',.081,.13,.925,.8)
}
// The handle turns clear of the jamb as the cup comes to rest on the
// near end of the slide. Keep the hand, pot and surface of the water
// together through contact, then let momentum take the cup inside.
const onLedge=.462,pushTime=.254,letGo=onLedge+pushTime,clearRail=letGo+.478
const cupHeading=new T.Quaternion(),cupView=new T.Quaternion(),cupUp=new V(0,1,0)
const carryFacing=new T.Euler(0,0,0,'YXZ')
let lastCup=-9,aimCup=0,tipCup=0
function onTheSlide(age){
   const push=clamp((age-onLedge)/pushTime)
   const glide=clamp((age-letGo)/.79375)
   const travel=.16*push*push+.5*glide*(2-glide)
   offeredCup.position.set(-.412,.516,-1.218+travel)
   offeredCup.rotation.y=PI-.701-.374*smooth((age-onLedge)/.536)
   const splash=.057*cos(24*(age-letGo))*clamp(1.88-age)
   levelPot(offeredCup.quaternion,finalWater,.119,splash)
}
function guideOnSlide(age){
   const land=smooth(age/onLedge)
   const free=smooth((age-letGo)/.478)
   const withdraw=clamp((age-letGo)/.23)
   const retreat=letGo<age
   const tip=age/onLedge
   const away=1-smooth((age-letGo-.023)/.419)
   cupHeading.setFromAxisAngle(cupUp,PI-.701-.374*smooth((Math.min(age,letGo)-onLedge)/.536))
   cupCoord.copy(cupHeld.position).applyQuaternion(cupHeading)
   jugAim.copy(offeredCup.position).add(barred.position).sub(cupCoord)
   // Follow through briefly, clear the loop, then drop the released
   // hand below the frame on our side of the ledge.
   if(retreat){
      jugAim.z=barred.position.z-1.058-cupCoord.z+.053*sin(PI*withdraw)-.194*free
      jugAim.x-=.09*smooth(withdraw)
      jugAim.y+=.063*sin(PI*withdraw)
   }else if(age<onLedge){
      jugAim.y+=.118*sin(PI*tip)*(1-tip)
   }
   cupView.copy(C.quaternion).invert()
   jugAim.sub(C.position).applyQuaternion(cupView)
   handCup.position.y-=.49*free
   handCup.position.z+=.182*free
   handCup.position.lerp(jugAim,land*away)
   handCup.quaternion.slerp(cupHeading.premultiply(cupView),land*away)
   handWater.position.y=.119
   followCupSleeve(land*away)
}
// A dipped pot still has a level surface. Shear the disk inside
// the cup, never through its lip as it tips toward either drinker.
const levelAxis=new V(),levelTilt=new T.Quaternion()
function levelPot(mug,water,depth,swell=0,roll=0){
   levelAxis.copy(cupUp).applyQuaternion(levelTilt.copy(mug).invert())
   const side=-levelAxis.x/Math.max(.31,levelAxis.y)+roll
   const along=-levelAxis.z/Math.max(.31,levelAxis.y)+swell
   const radius=.0676+.004*clamp(depth/.155)
   const top=clamp(Math.min(depth,.174-radius*hypot(side,along)),.01,.172)
   const k=Math.min(1,(top-.007)/(radius*hypot(side,along)+.0001))
   water.matrixAutoUpdate=false
   water.matrix.makeScale(radius,.0026,radius)
   water.matrix.elements[1]=radius*k*side
   water.matrix.elements[9]=radius*k*along
   water.matrix.setPosition(0,top,0)
   water.matrixWorldNeedsUpdate=true
}
function cupInHand(frame,tilt,inspect=0,lower=0){
   const q=prefs.still?0:1,bob=.007*sin(moveTime)*q
   frame.position.set(Math.min(.335,C.aspect*.229)-.106*inspect,
      -.291+bob-lower+.184*inspect+.169*clamp(-tilt*.456,0,.3),-.508-.237*inspect)
   frame.rotation.set(clamp(-tilt,-.337,.99)+bob*.43,
      -.14+.033*q*sin(time*.758)+.379*inspect,.022+.032*cos(moveTime*.48)*q)
}
function carryWater(){
 const age=time-gaolView.drop
 const near=dist(183,122)
 const show=waterCup&&!helped
 const giving=helped&&age>=0&&age<clearRail
 handCup.visible=!!(!muster.busyHand()&&!phase&&!activity&&!room&&!rowTask&&!glassUp&&(!journey.appleInHand||near<6)&&(show||giving))
 offeredCup.visible=!!(helped&&(!handCup.visible||age>=letGo))
 if(helped)onTheSlide(age)
 if(!handCup.visible)return
 staff.visible=false
 const reach=clamp((5.12-near)/2.7)
 const raise=1-smooth((time-gaolView.taken-2.7)/1.34)
 const tuck=smooth((time-gaolView.taken)/.34)
 const inspect=gaolRound.carried()
 // Follow a rapid look with the eyes first. The forearm trails the
 // camera turn, keeping the vessel upright as we look down at the wood.
 const dt=time-lastCup
 lastCup=time
 // A fast mouse turn moves Boston's chest too. A speed limit alone
 // left the full cup a half turn behind him. Limit how far the grip
 // trails the eye, and let him look up without emptying the pot.
 const catchUp=dt<0||dt>.167||prefs.still?0:Math.exp(-dt*15.43)
 // Beside the hatch his arm has a fixed destination. Turning his
 // head to watch for the keeper must not drag the cup off the sill.
 if(near<2.3&&(journey.jail>=3||giving)&&dt>=0&&dt<.167){
    aimCup+=clamp(normTurn(yaw-aimCup),-dt*4.34,dt*4.34)
    tipCup+=clamp(pitch-tipCup,-dt*2.18,dt*2.18)
 }else{
    aimCup=yaw+clamp(normTurn(aimCup-yaw)*catchUp,-.104,.104)
    tipCup=clamp(pitch+clamp((tipCup-pitch)*catchUp,-.065,.065),-.98,.331)
 }
 cupInHand(handCup,tipCup,inspect,.189*(1.-Math.max(raise,reach))+.35*(1-tuck))
 handCup.userData.release(giving?smooth((age-letGo+.101)/.186)-.47*smooth((age-letGo-.19)/.248):0)
 if(abs(aimCup-yaw)+abs(tipCup-pitch)>.0001){
    cupView.copy(C.quaternion).invert()
    cupHeading.setFromEuler(carryFacing.set(tipCup,aimCup,0)).premultiply(cupView)
    handCup.position.applyQuaternion(cupHeading)
    handCup.quaternion.premultiply(cupHeading)
 }
 if(near<2.3){
    // Keep the base above the lip even if he crouches against the hatch.
    const pad=jugAim.copy(handCup.position).applyQuaternion(C.quaternion).add(C.position)
    const lift=smooth((2.3-near)/.861)*Math.max(0,gaolFloor+.693-pad.y)
    handCup.position.addScaledVector(cupCoord.copy(cupUp).applyQuaternion(cupView.copy(C.quaternion).invert()),lift)
 }
 handWater.position.y=journey.jail>=3?.119:.156
 cupHeld.visible=show||age<letGo
 reachingThrough()
 handCup.position.y-=.219*ironwork.inspection()
 if(giving)guideOnSlide(age)
 if(cupHeld.visible)levelPot(cupHeading.multiplyQuaternions(C.quaternion,handCup.quaternion),handWater,handWater.position.y,
    -.053*cos(time*3.296),.036*sin(time*2.178))
}
