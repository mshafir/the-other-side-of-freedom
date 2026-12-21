
// A small hand lead, with a recess for the tallow. Falconer (1769)
// describes the material a boatman could collect from the bottom. These
// casts compare the bed, not the depth of water under a sloping line.
function tallowedLead(parent){
 const block=groupAt(parent)
 const dull=new T.MeshStandardMaterial({color:0x686968,metalness:.46,roughness:.614,
     normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.293,.314)})
 const tallow=surface('rock_face_03',0xffebb7)
 const profile=[[.0263,.008],[.0263,0],[.031,0],[.033,.004],[.032,.037],[.025,.117],[.021,.171],[.017,.19],[0,.194]]
 bit(block,vessel(profile,10),dull,0,0,0,1,1,1)
 bit(block,new T.TorusGeometry(.016,.0054,9,21),dull,0,.199,0,1,1,1)
 const dressing=bit(block,coinShape,tallow,0,.001,0,.027,.008,.027)
 tallow.color.multiplyScalar(1.713)
 bit(block,lathe,0xe7bf8e,0,.223,0,.006,.033,.006)
 for(let n=0;n<4;n++)loopAt(block,0,.218+.0033*n,0,.0067,.0018,0xad8552)
 cable(block,[[0,.206,.027],[.002,.202,.003],[.002,.208,-.008],[.002,.219,-.001]],.0036,0xc18c55,17)
 for(let y of [.036,.071,.129,.133,.144]){
    loopAt(block,0,y,0,.03491-y*.079,.00078,0x827c6d)
 }
 collectBoards(block)
 const dirt=[]
 for(let i of [1,2,3]){
   const layer=groupAt(block)
   dirt.push(layer)
   const color=i===2?0x302722:i===1?0xbc8851:0x726552
   const pitch=surface('rock_face_03',color)
   if(i===2)pitch.roughness=.263
   bit(layer,coinShape,pitch,0,-.0038,0,.0259,.0018,.025)
   for(let k=0;k<81;k++){
       const a=k*2.397,r=.024*Math.sqrt(k/81)
       const q=i===2?.00149+.0021*sin(k*2.17)**2:i===1?.00126+.00268*sin(k*3.116)**4:.00216+.00277*sin(k*1.279)**4
       const tone=i===2?k%3?0x30231c:0x453a33:i===1?k%7?0xd5a668:0x896952:
         [0x392822,0x887464,0x484236,0x83684e][k%4]
       bit(layer,rock,tone,r*sin(a),-.00435,r*cos(a),q*1.205,q*.744,q).rotation.set(a,a*.79,k*.669)
   }
   if(i===3)for(let n=0;n<15;n++){
      // A chip of shell caught in the grease.
      const a=n*.116-.812
      bit(layer,knobShape,n%2?0xd8c7ac:0xffebcd,-.007+.0083*sin(a),-.011,.003+.00835*cos(a),.00146,.00111,.00794).rotation.y=a
   }
   layer.visible=false
   collectBoards(layer)
 }
 return {block,show(kind=0){dirt.forEach((m,k)=>m.visible=kind===k+1)}}
}
function soundingGear(){
 const set=groupAt(C)
 set.visible=false
 const lead=tallowedLead(set)
 const thread=playOut(set,.00398)
 const fingers=groupAt(set),other=groupAt(set)
 other.scale.x=-1
 for(let h of [fingers,other])h.userData.cuff=makeFist(h)
 const handle=groupAt(fingers)
 const staff=bit(handle,rigSpar,bruisedOak,0,-1.039,0,.026,4.14,.025)
 const iron=bit(handle,lathe,wharfIron,0,-3.017,0,.029,.186,.029)
 for(let v of [.11,.134,.147,.168,-.154])loopAt(handle,0,v,0,.022,.0042,0x8c5f31)
 const coils=groupAt(other)
 for(let n=0;n<4;n++){
    const curl=.056+n*.0068
    cable(coils,[[0,-.049,.007],[-curl,-.131,.011],[-curl*.86,-.218,.018],
         [0,-.246-n*.012,.023],[curl,-.187,.014],[curl,-.146,.012],
         [.023,.022,.008],[0,.064,0],[-.005,.01,-.01]],.00473,0xc4a16f,51)
 }
 const grip=groupAt(fingers)
 for(let k of [-1,1])cable(grip,[[0,.054,.002*k],[-.002*k,.031,.002*k],[.004*k,-.028,.002*k],[.001*k,-.062,0]],.0042,0xb18a60,23)
 set.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}})
 const palm=groupAt(set)
 palm.userData.cuff=makeFist(palm,'palm')
 return {set,lead,thread,fingers,other,handle,coils,grip,palm}
}
const lineMotion=soundingGear()
function tuckCuff(h){
 const cuff=h.userData.cuff
 const axis=new V(.38*Math.sign(h.scale.x),-.391,.077).sub(h.position)
 axis.applyQuaternion(h.quaternion.clone().invert())
 axis.x*=Math.sign(h.scale.x)
 axis.sub(cuff.position)
 cuff.quaternion.setFromUnitVectors(up,axis.normalize())
}
// Lower both the lead and the coiled line below the gunwale before
// bringing up the pole. The pole heel follows the same path in reverse
// on a new cast. Both ends of its four-metre shaft must clear the view.
const lineLift=.464,poleLift=.505
const rightBelow=new V(.252,-.469,-.152),leftBelow=new V(-.252,-.469,-.152)
const laidBack=new T.Quaternion().setFromAxisAngle(new V(1,0,0),.762)
function readyWeight(a){
 const gear=lineMotion,{lead,thread,fingers:h,other:l,coils,handle,grip}=gear
 const point=a.drop
 const t=point?time-point.at:-10
 const inspect=point?point.haul==null?0:smooth((time-point.haul-.713)*1.846):0
 const winding=point?point.haul==null?0:smooth((time-point.haul)*2.635)*(1-inspect):0
 const draw=point?point.haul==null?0:smooth((time-point.haul)*.884):0
 const flying=t>=.334&&draw<1
 const toss=t>0?smooth(t/.334)*(1-smooth((t-.343)/.559)):0
 const arc=t>0?sin(PI*clamp(t/.334)):0
 const rest=point&&point.putAway?smooth((time-point.putAway)/.628):0
 const lift=inspect*(1-rest)
 const stow=point?.fromPole&&t<0?smooth(-t/lineLift):
    a.log.readings===3&&point?.putAway?smooth((time-point.putAway-.142)/.486):0
 const side=Math.min(.247,C.aspect*.20)
 const breath=prefs.still?0:.005*cos(time*2.29)
 const reel=Math.sin(12*time)*winding
 handle.visible=false;coils.visible=true
 lead.block.visible=h.visible=l.visible=grip.visible=true
 let extend=clamp(toss*1.433)
 h.position.set(side+.043*arc-.133*toss-.113*lift-.028*winding,-.073+breath+.144*toss-.169*arc-.12*reel+.068*lift,
     -.578-.124*extend+.031*arc-.057*reel+.141*lift)
 h.rotation.set(.039+.083*toss+.192*lift,-.121-.116*toss,-.206*.46-.612*toss-.226*lift)
 l.position.set(-side,-.164-breath+.062*lift+.088*reel,-.498-.053*toss+.04*reel)
 l.rotation.set(.118-.179*lift,.313,.257)
 h.position.lerp(rightBelow,stow)
 l.position.lerp(leftBelow,stow)
 const weight=lead.block
 const pivot=new V(.0,-.063*(1-lift),.0).applyQuaternion(h.quaternion).add(h.position)
 const upturned=new T.Quaternion().setFromUnitVectors(up,new V(.431,-.246,-.889).normalize())
 weight.rotation.set(-.045+(.081+.46*arc)*sin(time*2.266),.055,-.194+.122*cos(time*3))
 weight.quaternion.slerp(upturned,lift)
 const axis=new V(.431,-.246,-.889).normalize()
 const forearm=new V(.774,-.596,.36)
 const radial=new V().crossVectors(axis,forearm).normalize()
 const palmPose=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(radial,axis,forearm.crossVectors(radial,axis)))
 h.quaternion.slerp(palmPose,lift)
 const knot=new V(0,.111+.117*(1-lift),0)
 weight.position.copy(pivot).sub(knot.applyQuaternion(weight.quaternion))
 if(flying){
    if(!point.origin)point.origin=C.localToWorld(weight.position.clone())
    const end=point.end.clone()
    if(t<point.hit){
       const r=clamp((t-.334)/(point.hit-.334))
       end.copy(point.origin).lerp(point.end,r)
       end.y+=4.905*(point.hit-.334)**2*r*(1-r)
    }else end.y-=clamp((t-point.hit)*1.518)*point.depth*(1-draw)
    C.worldToLocal(end)
    weight.position.lerp(end,1-draw)
    if(draw>.03)weight.position.y-=.276*sin(PI*draw)
    weight.rotation.x+=(1-draw)*(.26*cos(t*13)-pitch)
    weight.rotation.z+=Math.sin(time*15)*.228*(1-draw)
 }
 grip.visible=!flying&&lift<.421
 lead.show(point?.sampled&&inspect>.1?point.kind:0)
 const end=new V(0,.232,0).applyQuaternion(weight.quaternion).add(weight.position)
 const start=new V(0,.051,0).applyQuaternion(l.quaternion).add(l.position)
 thread.bend(start,flying?end:new V(.004,.05,0).applyQuaternion(h.quaternion).add(h.position).lerp(end,lift),flying?.134+.629*(1-winding):.343)
 tuckCuff(h);tuckCuff(l)
}
function sounderPole(a,stow=0){
 const {lead,thread,fingers:h,other:l,coils,handle,grip}=lineMotion
 lead.block.visible=l.visible=thread.line.visible=grip.visible=false
 handle.visible=h.visible=true
 const b=a.stroke||0, pull=sin(b*PI)
 const toward=Math.sin(time*1.981)*.006
 const brake=a.brake?.738:0
 const force=clamp((pull+brake)*1.213)
 const load=a.flung&&!a.log.barrel
 const cut=load?smooth((time-a.flung)*2.201):a.secured?1-smooth((time-a.secured-1.049)*2.886):0
 h.position.set(Math.min(.292,.214*C.aspect)+.012*force+.593*cut,-.164-.046*force-.473*cut+toward,-.506-(.135-.233*b)*force)
 const tilt=.214+(.49-.96*b)*pull+.036*Math.sin(time*1.61)
 h.rotation.set(tilt+pitch*.49,.023,.227+.184*force,'YXZ')
 h.position.lerp(rightBelow,stow)
 h.quaternion.slerp(laidBack,stow)
 tuckCuff(h)
}
function scowHands(a){
 const {palm}=lineMotion
 lineMotion.set.visible=true
 palm.visible=false
 if(a.drop?.fromPole&&a.drop.at-time>lineLift)
    return sounderPole(a,1-smooth((a.drop.at-time-lineLift)/poleLift))
 if(a.log.readings!==3||a.drop||a.handOver>time)return readyWeight(a)
 sounderPole(a,1-smooth((time-(a.poleAt??-5))/poleLift))
 if(!a.secured||time-a.secured>1.058)return
 const q=smooth((time-a.secured)*4.49)*(1-smooth((time-a.secured-.383)*1.481))
 const target=boatToUnload.keg.getWorldPosition(new V())
 target.y+=.129
 C.worldToLocal(target)
 const p=target.normalize().multiplyScalar(.663)
 palm.position.set(.209,-.491,-.401).lerp(p,q)
 palm.rotation.set(.175+q*.432,-.196,-.12-q*.914,'YZX')
 tuckCuff(palm)
 palm.visible=true
}
