// The bed by the road. A small, unmarked encounter. The top and sides
// of the two pieces actually follow the plane chosen for the split.
const rivenTools=(()=>{
 const iron=new T.MeshStandardMaterial({color:0x534840,metalness:.55,roughness:.442,
    normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.061,.081)})
 const polished=new T.MeshStandardMaterial({color:0xb9b2a3,metalness:.44,roughness:.344})
 function wood(tone){
   const m=surface('old_planks_02',tone)
   m.normalScale.set(.384,.42)
   return m
 }
 const handle=wood(0xf2bc87)
 function haft(p,rows,m=handle,side=false){
   const geo=vessel(rows,32)
   const pos=geo.attributes.position,uv=geo.attributes.uv
   for(let i=0;i<uv.count;i++){
     let a=pos.getY(i),t=uv.getX(i)
     uv.setXY(i,.235+t*.087+.005*cos(19*a),a*1.66)
     pos.setZ(i,pos.getZ(i)*.945+.0017*sin(a*8.6))
   }
   geo.computeVertexNormals()
   const h=mesh(geo,m,p)
   h.castShadow=h.receiveShadow=true
   if(side)h.rotation.z=HALF
   return h
 }
 function froe(p){
    const g=groupAt(p)
    // Axis of the handle is at -.171. The bright bevel, then a dark
    // wedge, then the mushroomed back. Heel and toe kiss the bolt.
    const plate=new T.Shape()
    plate.moveTo(0,0);plate.lineTo(.0024,.009);plate.lineTo(.0051,.045)
    plate.lineTo(.0048,.051);plate.lineTo(-.0046,.051)
    plate.lineTo(-.005,.045);plate.lineTo(-.002,.011);plate.closePath()
    const edge=new T.ExtrudeGeometry(plate,{depth:.318,bevelEnabled:true,bevelThickness:.0006,bevelSize:.00058,bevelSegments:2})
    bit(g,edge,iron,.161,0,0,1,1,1).rotation.y=-HALF
    bit(g,cube,polished,.001,.051,.0002,.32,.0014,.009)
    for(let s of [-1,1]){
       bit(g,cube,polished,.001,.0037,.0014*s,.319,.0071,.00132).rotation.x=s*.217
    }
    bit(g,coinShape,iron,-.171,.03,0,.023,.053,.023)
    bit(g,coinShape,iron,-.171,.054,0,.024,.006,.024)
    haft(g,[[0,-.006],[.019,-.006],[.022,.002],[.02,.044],[.018,.07],[.0164,.113],[.015,.182],[.0166,.254],[.018,.265],[.016,.275],[0,.277]]).position.x=-.171
    return g
 }
 function club(p){
   const g=groupAt(p)
   // Origin is the bottom of the head. A club made from a single billet.
   const d=haft(g,[[0,-.068],[.033,-.067],[.043,-.052],[.046,-.019],[.044,.022],[.043,.058],[.037,.078],[.021,.096],[.015,.112],[.017,.24],[.019,.3],[.023,.333],[.018,.338],[0,.338]],wood(0xe8ae76))
   d.rotation.z=-HALF;d.position.y=.045
   return g
 }
 return {froe,club}
})()

// The visible eye is in the same place as the knot in the workpiece.
// Fibres bend around the knot on both the top and the side of the bolt.
const knotX=.059,knotZ=.026,knotRadius=.017
const boltWidth=.113,boltDepth=.074,boltLen=.449
function flatGrain(ctx,w,h){
 ctx.fillStyle='#cd995e';ctx.fillRect(0,0,w,h)
 let s=77
 function r(){s=(s*1664525+1013904223)>>>0;return s/4294967296}
 const cx=w*(knotX/boltWidth+1)/2,cz=h*(knotZ/boltDepth+1)/2,radius=knotRadius*w/(boltWidth*2)
 for(let j=-155;j<h+90;j+=2.18){
   let u=r()
   ctx.lineWidth=1+1.19*u
   ctx.strokeStyle='rgba(105,49,14,'+(.071+u*.211)+')'
   ctx.beginPath()
   for(let i=-4;i<w+7;i+=6){
      const f=(i-w*.42)/w
      const dy=141*f*f+3.55*sin(i*.018+j*.0033)+1.79*sin(i*.049+j*.0158)
      const delta=j+dy-cz
      const push=radius*1.21*Math.exp(-(((i-cx)*.00531)**2+(delta*.00814)**2))
      ctx.lineTo(i,j+dy+Math.sign(delta)*push+r()*2.7)
   }
   ctx.stroke()
 }
 for(let i=0;i<75;i++){
    const y=h*r()
    ctx.fillStyle=r()<.43?'#663a1817':'#edc07a22'
    ctx.fillRect(0,y,w,r()*9)
 }
 for(let j=radius*1.23;j>0;j-=1.67+r()*.96){
   ctx.beginPath();ctx.ellipse(cx-.18*j,cz+.026*j,j*1.12,j*.864,.31,0,tau)
   ctx.fillStyle=j>radius*.914?'#905424':j>radius*.42?'#74421b':'#35200f'
   ctx.fill();ctx.lineWidth=.714+r()*.726;ctx.strokeStyle=r()<.41?'#5a2d16':'#bc7a46';ctx.stroke()
 }
 for(let i=0;i<5;i++){
   let a=i*1.313
   ctx.beginPath();ctx.moveTo(cx,cz)
   for(let j=.11;j<1.41;j+=.11){
     ctx.lineTo(cx+radius*j*cos(a)+r()*6,cz+radius*j*sin(a)+r()*7)
   }
   ctx.lineWidth=3.13;ctx.strokeStyle='#2a130fbc';ctx.stroke()
 }
 fleck(ctx,w,h,48502)
}
function rivingBolt(p){
 const body=groupAt(p)
 const m=surface('old_planks_02',0xf0bd84)
 m.normalScale.set(.411,.52)
 const map=painted(flatGrain,1024,670);map.anisotropy=6
 const end=new T.MeshStandardMaterial({map,roughness:.719})
 const halves=[]
 const warps=[]
 for(let side of [-1,1]){
    const half=groupAt(body,0,-boltLen,0)
    halves.push(half)
    for(let face=0;face<6;face++){
       const n=face===3?29:face<2?13:8,l=face===3?8:26
       const geo=new T.PlaneGeometry(1,1,n,l)
       const top=face===3
       const pos=geo.attributes.position,uv=geo.attributes.uv
       const model=mesh(geo,top?end:m,half)
       model.frustumCulled=false;model.castShadow=model.receiveShadow=true
       const shape=[]
       for(let j=0;j<=l;j++)for(let i=0;i<=n;i++){
         const a=2*i/n-1,b=j/l
         // x along the blade, h from the top down, d from the cut to the outside.
         const [x,h,d]=face===0?[-a*side,b,0]:face===1?[a*side,b,1]:face===2?[(i/n-.5)*2,1,side>0?1-b:b]:
           face===3?[a,0,side>0?b:1-b]:face===4?[-1,b,side>0?i/n:1-i/n]:
           [1,b,side>0?1-i/n:i/n]
         const u=boltWidth*x+.00136*sin(5.41*h+.6*x)*h
         const y=(1-h)*boltLen
         const z=side*(boltDepth+.00241*sin(8.26*h+.63*x)*h+.00095*x*x)
         shape.push({u,y,z,x,d,h})
       }
       warps.push((left,right)=>{
          for(let [i,q]of shape.entries()){
            let {u,y,z,x,d,h}=q
            const split=(left+right)*.5+x*(right-left)*.5+.007*h*sin(h*4.86)+.0013*sin(x*24+h*13)*h
            const edge=split+(z-split)*d
            pos.setXYZ(i,u,y,edge)
            if(top)uv.setXY(i,.5+.5*x,.5-.5*edge/(boltDepth+.001))
            else uv.setXY(i,.108+.672*(face>3?edge:u)+.002*sin(y*5.03+x*4),y*.91)
          }
          geo.computeVertexNormals()
          pos.needsUpdate=uv.needsUpdate=true
       })
    }
 }
 function shape(a,b){warps.forEach(f=>f(a,b))}
 shape(.049,.053)
 return {body,halves,shape}
}

// Positive Z faces the road, positive X runs along the gable.
function houseByTheBend(){
 const saved=seed
 const house=buildings.find(b=>b.sleepWindow)
 const block=house.choppingBlock
 const {x:u,z:v,h,y}=block,bottom=y+h-.008,top=bottom+boltLen
 const root=groupAt(S,u,top,v)
 root.rotation.y=HALF;root.visible=false
 const bolt=rivingBolt(root),wedge=rivenTools.froe(root),mallet=rivenTools.club(root)
 const room=groupAt(S,house.u+house.w/2,house.y,house.v)
 room.rotation.y=HALF
 const lining=surface('worn_plaster_wall',0xb19575)
 lining.normalScale.set(.252,.276)
 const plank=surface('old_planks_02',0x9d7c5a)
 bit(room,cube,plank,0,.008,-1.85,4.62,.064,3.68)
 for(let edge of [-1,1]){
    bit(room,cube,lining,edge*2,1.341,-1.5,.061,3.39,3.22)
    bit(room,cube,plank,edge*1.89,1.42,-2.81,.24,3.28,.211)
    bit(room,cube,lining,edge*1.23,1.56,-.228,1.544,3.05,.052)
 }
 bit(room,cube,lining,0,1.463,-2.999,4.33,3.02,.137)
 bit(room,cube,plank,0,2.919,-1.25,4.19,.178,3.55)
 for(let y of [.415,2.737])bit(room,cube,lining,0,y,-.237,1.055,1.003,.063)
 bit(room,cube,plank,0,2.149,-.571,4.471,.229,.171)
 // The bed is set lengthwise along the wall, with a folded cover at its foot.
 const bed=groupAt(room,-.899,.008,-1.426)
 for(let i of [-1,1]){
   for(let j of [-1,1])bit(bed,pole,plank,i*.44,.521,j*.913,.052,1.042,.052)
   bit(bed,cube,plank,0,.651,i*.924,.881,.298,.063)
 }
 bit(bed,cube,plank,0,.451,0,.847,.18,1.83)
 const tick=surface('rough_linen',0xe7dbb5)
 bit(bed,knobShape,tick,0,.562,0,.54,.169,1.14)
 bit(bed,knobShape,tick,.118,.734,.714,.356,.14,.207)
 bit(bed,cube,surface('rough_linen',0x894743),0,.733,-.595,1.04,.141,.527)
 bit(room,cube,plank,0,1.721,-2.641,1.447,.056,.47)
 for(let [i,c] of [0xd9b45e,0x657a63,0x6a5365].entries()){
   bit(room,vessel([[.047,0],[.062,.07],[.044,.136],[.031,.181],[.031,.219]]),c,(i-1)*.223,1.748,-2.627,1,1,1)
 }
 const run=house.d*.5+.36,a=Math.atan(.732)
 // The bottom of the patch sits above the original fourth course.
 const roof=groupAt(S,house.u+house.w/2-.319,house.y+house.H,house.v+run)
 roof.rotation.x=a
 const fresh=surface('weathered_brown_planks',0xffd599)
 fresh.emissive.set(0x302011)
 const fixed=bit(roof,cube,fresh,0,.111,-.622,.222,.019,.202)
 fixed.rotation.x=-.068
 softSpot(root,0,0,.379,.271,-boltLen+.004)
 const spare=groupAt(root,.522,-top+height(u,v-.52)+.058,-.357)
 for(let i=0;i<6;i++){
   let obj=bit(spare,cube,surface('old_planks_02',i%2?0xd5965c:0xdcbb8b),.042*cos(i*9),i*.019,0,.16+.049*sin(i*4.721),.017,.458-.071*sin(1.8*i))
   obj.rotation.y=.291+.348*cos(i*3.831)
 }
 softSpot(spare,0,0,.44,.783,-.046)
 for(let s of [-1,1]){
   const scrap=bit(root,cube,fresh,s*(.4+.128*s),-top+height(u+.135,v-.4*s)+.012,.135,.063,.026,.241)
   scrap.rotation.y=s*.764
 }
 const bH=1.698,mH=1.629
 const joel=actorAt('joel','joel','caleb',u-.547,v+.039,HALF,bH,'special',{tint:0xc59970,gear:movementRig('caleb',bH,true)})
 const ma=actorAt('hatty','hatty','judith',room.position.x-.514,house.v+.031,HALF,mH,'special',{tint:0xbfb4ee,reflecting:true,gear:movementRig('judith',mH)})
 ma.group.position.y=house.y+.028
 // The tools, the cutoff and both hands use block space, even when Boston
 // has taken the tool and Joel is watching from a pace to the left.
 function workingHand(glove,side){
   const pos=groupAt(root)
   pos.scale.x=side;pos.visible=false
   const cuff=makeFist(pos,glove)
   return {pos,cuff,side}
 }
 const left=workingHand('grip',-1),right=workingHand('grip',1)
 const wave=groupAt(C),cuff=makeFist(wave,'palm')
 wave.visible=false
 const r={u,v,house,room,root,wave,cuff,bolt,wedge,mallet,joel,ma,left,right,fixed,top,
   struck:-120,waved:-120,away:0}
 seed=saved
 return r
}
const riving=houseByTheBend()
function cutShape(r,a){
 // Angle, seat and pry the iron. Both the highlight and the hands turn with it.
 const {wedge,mallet,bolt}=r
 const line=(a.heel+a.tip)*.5,angle=-Math.atan((a.tip-a.heel)/(boltWidth*2))
 const lift=a.lift??0,open=a.open??0
 const lost=a.drop??0
 const q=smooth(open)
 wedge.position.set(0,.0022-.031*a.strike+lift,line-.003*a.strike+.022*q)
 wedge.rotation.set(q*.621-.005,angle,a.rolled??.0,'YXZ')
 const pivot=new V(.041,.049,0).applyQuaternion(wedge.quaternion).add(wedge.position)
 mallet.position.copy(pivot)
 const t=a.club
 mallet.position.add(new V(.111*t,.156*t,.064*t))
 mallet.rotation.set(.036,-.496-.257*t,-.136-1.147*t,'YXZ')
 bolt.halves[1].rotation.set(.182*q+1.45*lost,.114*lost,-.151*lost)
 bolt.halves[1].position.y=-boltLen-lost*.193
 bolt.halves[1].position.x=.071*lost
 bolt.halves[1].position.z=.105*lost
 bolt.halves[0].rotation.x=-.042*q
}
function stockHands(r,a){
 const elbow=new V()
 function around(hand,tool,at,yaw){
   const {pos,cuff,side}=hand
   const tip=elbow.set(side*.36,-.081,.533)
   pos.visible=true
   pos.position.copy(at.applyQuaternion(tool.quaternion).add(tool.position))
   pos.quaternion.copy(tool.quaternion).multiply(yaw)
   tip.sub(pos.position).applyQuaternion(pos.quaternion.clone().invert())
   tip.x*=side
   tip.sub(cuff.position)
   cuff.quaternion.setFromUnitVectors(up,tip.clone().normalize())
   cuff.children[0].scale.y=clamp((tip.length()+.078)/.487,1,2.8)
 }
 const hold=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
 around(r.left,r.wedge,new V(-.171,.166,0),hold(.068,-.18,.035))
 if(a.part===2){
   around(r.right,r.mallet,new V(.211,.045,0),hold(.093,.066,-HALF))
 }else r.right.pos.visible=false
 r.mallet.visible=a.part===2
}
function holdJoelsTool(r,dt,working,age=0){
 const {joel:g,ma,wedge,mallet,top,u,v}=r
 const lean=clamp(working)
 const round=age%4.92
 const swing=(k)=>smooth((k-.09)/.614)*(1-smooth((k-.69)/.174))
 const club=.828*swing(round)+.521*swing(round-.998)+.198*swing(round-1.841)
 const hit=1-smooth(abs(round-.871)*6.4)
 if(activity?.kind!=='riving'){
   cutShape(r,{heel:.033,tip:.012,rolled:.067*lean,club:.074+club*lean,
     strike:.084+hit*.482*lean,open:0,lift:.001-.00094*cos(age*.742)})
   let index=[.858,1.859,2.716].findIndex(at=>round>=at&&round-at<dt*1.32)
   if(lean>.41&&index!==-1&&time-r.struck>.33){
      r.struck=time
      const d=dist(u,v),p=soundPlace(u,v),vol=.473*(1-smooth((d-2.91)/27.6))
      const soft=blocked(x,z,u,v)?.377:1
      if(d<29)cue(index?'thunk':'chop',vol*(index?.68:1)*soft,p,index?.984:1.041,0,true)
   }
 }
 // Reach over the bolt from the hips. The wrist follows the actual
 // haft in block space, including the angle at which it enters the wood.
 const fold=(.464+.022*hit-.052*club)*smooth(lean)
 g.gear.fold.value=fold
 function grip(i,tool,point,tip,sag){
    g.group.worldToLocal(tool.localToWorld(point))
    g.gear.grip(i,point,smooth((lean-.422)/.542),tip,sag,.029)
 }
 grip(1,wedge,new V(-.171,.178,0),.86,-.379)
 grip(0,mallet,new V(.213,.045,0),.546,-.58)
 const eyeAngle=(g,visitor)=>visitor?clamp(normTurn(Math.atan2(x-g.x,z-g.z)-HALF),-.744,.744):.027*sin(time*.571)
 const atWork=lean>.418&&g.gaze<time
 const face=eyeAngle(g,!atWork)
 const gT=g===activeFace&&listening()
 g.pace(0,0,face,gT,atWork?.282+.112*hit:gT?.052:.185,null,voiceShape,-.261*fold)
 const hattyTurn=eyeAngle(ma,dist(ma.x,ma.z)<7.45)
 const visit=time-r.waved
 const wave=smooth((visit-.548)*1.935)*(1-smooth((visit-2.28)*2.481))
 const p1=new V(.19+.092*sin(visit*10.83),1.42+.061*wave,.31)
 ma.gear.grip(0,p1,wave,.117,.894,.371)
 ma.gear.grip(1,new V(-.205,1.023,.563),.976,.813,-.616)
 ma.pace(0,0,hattyTurn,activeFace===ma&&listening(),.36)
}
function waveFromYard(r){
 const t=time-r.waved,o=r.wave
 const a=smooth(t/.393)*(1-smooth((t-1.063)/.516))
 if(!(o.visible=a>.001&&!activity&&!room&&!phase&&!inSaddle()))return
 o.position.set(.167+.027*sin(11.13*t),-.343+.333*a,-.377-.032*a)
 o.rotation.set(1.517,-1.187,.199*sin(11.13*t)-.099,'ZYX')
 putSleeve(o,r.cuff,new V(.31,-.496,-.042))
}
function nodAtWindow(){
 const c=journey.comments
 const r=riving
 if(listening()&&/^rve/.test(voiceId)&&time-r.waved<3.32)return
 r.waved=time
 if(!c.shave)return sayHere(r.ma,'rveEarly')
 if(!c.hatty){
    c.hatty=true
    sayHere(r.ma,'rveWave','rveWave2','rveWave3','rveWave4','rveWave5')
 }else if(!c.named){
    c.named=true
    sayHere(r.ma,'rveNote','rveNote2','rveNote3','rveNote4')
 }else if(r.fixed.visible){
    if(!patchWeather.windowTalk())sayHere(r.ma,c.seenPatch?'rveDry':'rveEnd')
    c.seenPatch=true
 }else sayHere(r.joel,'rveAgain')
 saveWalk()
}
function rivingChat(fromWood){
 const r=riving,c=journey.comments
 if(c.shave){
   if(!c.hatty)return sayHere(r.joel,'rveAsk6')
   if(r.fixed.visible){
      if(!c.ladder){c.ladder=true;return sayHere(r.joel,'rveNext','rveNext2')}
      if(!patchWeather.rainTalk())sayHere(r.ma,'rveDry')
      return
   }
   return sayHere(r.joel,'rveLater')
 }
 if(!c.joel){
    sayHere(r.joel,'rveMeet','rveMeet2','rveEye','rveEye2')
    c.joel=true
    saveWalk()
 }else if(fromWood)startRiving()
 else sayHere(r.joel,'rveHelp')
}
function keepHouse(dt,interactive=true){
 const r=riving,{u,v,house,root,room:inside,joel,ma}=r
 const d=dist(u,v),awake=!phase&&!room&&!inPrologue&&d<54
 const c=journey.comments,done=!!c.shave
 root.visible=joel.group.visible=ma.group.visible=awake
 inside.visible=!room&&d<66
 r.fixed.visible=done&&(journey.day>c.shave.day||journey.session-c.shave.at>185)
 waveFromYard(r)
 patchWeather.weather(dt,interactive&&awake)
 if(!awake)return
 const cleared=activity?.kind==='riving'||c.joel||done
 r.away+=clamp((cleared?1:0)-r.away,-dt*1.2,dt*1.2)
 const aside=smooth(r.away)
 joel.group.position.z=joel.z=v+.039-.818*aside
 joel.group.position.x=joel.x=u-.547+.074*aside
 joel.group.rotation.y=joel.yaw=HALF-.39*aside
 joel.group.position.y=height(joel.x,joel.z)
 holdJoelsTool(r,dt,1-aside,time+4.27)
 if(!interactive||activity||inSaddle()||tailWatch)return
 r.bolt.body.visible=!r.fixed.visible
 r.wedge.visible=r.mallet.visible=!done
 if(done){
   r.bolt.halves[1].rotation.set(1.584,-.162,.271)
   r.bolt.halves[1].position.set(.068,-boltLen-.3,.255)
 }
 if(d<3.38&&!blocked(x,z,u,v)&&!done)reach(u,r.top+.026,v,.42,()=>rivingChat(true))
 if(dist(joel.x,joel.z)<3.44&&!blocked(x,z,joel.x,joel.z))
    reachPerson(joel.x,joel.group.position.y+1.338,joel.z,.493,()=>rivingChat(false))
 if(x>inside.position.x+.172&&dist(ma.x,ma.z)<6.318&&abs(z-ma.z)<.833*(x-inside.position.x)+.519)
    reachPerson(inside.position.x+.055,inside.position.y+1.457,ma.z,.359,nodAtWindow)
 if(d<6.638&&!c.joel&&!c.joelCry&&!blocked(x,z,u,v)&&time-r.struck<1.58&&murmur('rveSnap'))c.joelCry=true
}

function startRiving(){
 if(activity)return
 const r=riving
 const a={kind:'riving',table:true,hand:new T.Vector2(0,.48),from:[x,z,yaw,pitch],view:true,
  heel:.012,tip:.012,part:0,rolled:.036,strike:0,club:0,open:0,drop:0,wait:0,knock:0,tries:0}
 a.hint=()=>[
   'Slide the blade with the mouse or W and S. Aim a thumb’s width in from the edge nearest you. Click or E sets the handle end.',
   'Swing the free end between the knot and the near edge. Click or E to set it. C lifts the blade again.',
   'Click or press E to strike the back of the blade with the club.',
   'Hold the click or E and draw the handle towards you with the mouse or S.'][a.part]||'The shingle is coming away.'
 a.onStart=()=>{
   r.away=1
   r.left.pos.visible=true
   r.wedge.visible=true
   r.mallet.visible=false
   speech('rveWork')
   document.body.classList.add('atbench')
 }
 a.onEnd=won=>{
   r.left.pos.visible=r.right.pos.visible=false
   r.wedge.visible=r.mallet.visible=!won
   if(!won){hush();return}
   journey.comments.shave={day:journey.day,at:journey.session,tries:a.tries,heel:a.heel,tip:a.tip}
   sayHere(r.joel,'rveAsk','rveAsk2','rveAsk3','rveAsk4','rveAsk5','rveAsk6')
 }
 a.undo=()=>{
   if(a.part>2||a.knock)return
   a.part=0;a.hand.y=.35
   cue('latch',.128,0,1.161)
 }
 // The position of the back edge is visible in the wood, with no gauge.
 // A small counter-tilt leaves the toe of the froe free for the second cut.
 function lineAt(point){
   const t=.5+.5*point/boltWidth
   return a.heel+(a.tip-a.heel)*t
 }
 function aim(){
   const where=clamp(.018-.115*a.hand.y,-.057,.069)
   if(a.part===0){a.heel=where;a.tip=a.heel-.014}
   if(a.part===1)a.tip=where
 }
 function click(){
   if(time<a.wait||a.t<.314||a.knock)return
   aim()
   if(a.part<2){
     const here=a.part?a.tip:a.heel
     let issue
     if(here>boltDepth-.011)issue='rveClose'
     else if(here<boltDepth-.039)issue='rveWidth'
     else if(a.part&&lineAt(knotX)<knotZ+knotRadius+.0032)issue='rveAway'
     if(issue){
        a.wait=time+.43;a.tries++;a.reject=time
        cue('thunk',.174,0,1.231)
        if(!listening()||voiceId!==issue)speech(issue)
        return
     }
     if(a.part===0){
        a.part=1;a.hand.y=.082
        speech('rveTip');cue('latch',.157,-.09,1.124)
     }else{
        a.part=2;a.club=.58;a.rolled=0
        r.bolt.shape(a.heel,a.tip)
        speech('rveKnock');cue('latch',.137,.15,.967)
     }
     a.wait=time+.249
   }else if(a.part===2){
     a.knock=time;a.wait=time+.535
   }else if(a.part===3){
     a.pull=a.hand.y;a.bend=a.open
   }
 }
 a.onAim=()=>{
   aim()
   if(!a.endAt)action=click
 }
 a.tick=dt=>{
   keepHouse(dt,false)
   C.position.set(r.u+.157,r.top+.479,r.v+.002)
   C.rotation.set(-1.207,HALF,0)
   C.fov=clamp(51+28*clamp(1.33-C.aspect),51,73)
   C.updateProjectionMatrix();C.updateMatrixWorld(true)
   let yy=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)
   if(yy)a.hand.y=clamp(a.hand.y+yy*dt*(a.part===3?1.82:.94),-.988,.988)
   a.onAim()
   if(a.part<2){
     const lift=a.reject?Math.max(0,1-(time-a.reject)*2.753):0
     a.rolled=.057-a.part*.024+.104*lift
     a.lift=.003+.036*lift+.008*smooth(1-a.t*4.432)
     if(a.part===1)a.lift=0
   }
   if(a.part===2){
     a.lift=0
     if(a.knock){
       const t=time-a.knock
       a.club=.58*(1-smooth(t/.178))+.344*smooth((t-.189)/.093)
       a.strike=smooth((t-.126)/.057)
       if(t>=.167&&!a.hit){
          cue('chop',.478,0,.967)
          cue('mallet',.351,0,1.251,.017)
          a.hit=true
       }
       if(t>.49){a.part=3;a.hand.y=.316;a.knock=0;a.pull=null;speech('rveTwist')}
     }
   }
   if(a.part===3){
      r.right.pos.visible=r.mallet.visible=false
      const holdingNow=holding||keys.KeyE
      if(!holdingNow)a.pull=null
      if(holdingNow&&a.pull!=null){
         const q=clamp(a.bend+(a.pull-a.hand.y)*1.331)
         a.open+=clamp(q-a.open,-dt*1.64,dt*1.583)
         if(!a.moved&&a.open>.16){cue('creak',.268,0,1.257);a.moved=true}
         if(a.open>.86){
            a.part=4;a.done=time;a.endAt=time+1.443
            cue('chop',.384,0,1.181);cue('thunk',.297,.236,1.294,.334)
         }
      }
   }
   if(a.part===4){
     a.open=1
     const diff=time-a.done
     a.drop=smooth(diff/.443)
     a.lift=.189*smooth(diff/.567)
   }
   cutShape(r,a)
   stockHands(r,a)
     R.shadowMap.needsUpdate=true
 }
 startActivity(a)
}
