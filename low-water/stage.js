// Staten Island. Two tinned lanterns can be seen beyond the shell beds.
// The house at the end of the lane is an imagined place of interview.
const receivingHouse=buildings.find(b=>b.u===islandX-17)
const officerGate=[receivingHouse.x,receivingHouse.z]
const stageProps=(()=>{
 const timber=groupAt(meadowShore)
 const lights=[]
 for(let q of stages){
   const {x,z,s}=q
   const hook=groupAt(timber,x+s*1.334,2.538,z)
   hook.rotation.y=-s*.073
   bit(hook,cube,turnedIron,-.237*s,0,0,.917,.048,.039)
   for(let h of [-.044,.071]){
      const ring=bit(hook,new T.TorusGeometry(.154,.012,6,29),turnedIron,0,h,0,1,1,1)
      ring.rotation.x=HALF
   }
   spoolCable(hook,[[0,-.517,0],[-s*.326,-.104,0],[-s*.422,-.012,0]],.023,turnedIron)
   spoolCable(hook,[[-s*.591,-.006,0],[-s*.601,-.104,0],[-s*.633,-.084,.052],[-s*.642,-.026,.03]],.016,turnedIron)
   const light=groupAt(hook,-s*.612,-.398,0)
   hornBox(light)
   light.scale.setScalar(1.139)
   const flame=hotGlass(light,2.327)
   // Keep one tiny glow at distance even when the lantern is subpixel.
   const halo=new T.Sprite(new T.SpriteMaterial({map:lightBloom,color:0xffdc94,blending:T.AdditiveBlending,depthWrite:false}))
   light.add(halo)
   lights.push({light,flame,halo})
   for(let i=0;i<2;i++){
     const u=x+s*1.062,v=z+6.265+i*.777
     cutCask(timber,u,v,.774,.791-i*.133,.432+i*1.101)
     softSpot(timber,u,v,1.374,1.36,.782,.751)
   }
   hank(timber,x+s*.829,.79,z+2.572,.239)
   softSpot(timber,x+s*.829,z+2.572,.641,.741,.784,.611)
   for(let t=0;t<4;t++){
      const v=z+9.842+t*2.865
      const u=x+s*1.407
      const post=groupAt(timber,u,.786,v)
      bit(post,rigSpar,paintedPlank(0x7d603e),0,.513,0,.058,1.112,.057)
      if(t)spoolCable(timber,[[u,1.786,v-2.882],[u+.061*s,1.423,v-1.499],[u,1.786,v]],.026,darkerHemp,15)
   }
   if(s>0){
      const h=groupAt(timber,x+s*2.873,.111,z+4.26)
      h.rotation.y=.08
      fitSkiff(h,6.262,2.07,0x725746)
      const bundle=groupAt(h)
      seaRoll(bundle,.174,.381,-1.27,1.466,.13,-.137,0x8b7051)
      hank(bundle,-.331,.328,.591,.219)
      bit(bundle,rigSpar,paintedPlank(0x87472d),-.47,.759,0,.044,5.483,.047).rotation.x=HALF
      spoolCable(timber,[[x+1.318,1.126,z],[x+1.81,.711,z+.664],[x+2.642,.995,z+1.217]],.021,darkerHemp,19)
   }
 }
 const lane=groupAt(timber,...[officerGate[0],receivingHouse.y,officerGate[1]])
 const bracket=groupAt(lane,-1.361,2.317,-.338)
 bit(bracket,cube,turnedIron,0,0,.081,.041,.049,.539)
 bit(bracket,cube,turnedIron,0,-.263,.207,.04,.563,.038).rotation.x=-.673
 const lamp=groupAt(bracket,0,-.32,-.122)
 hornBox(lamp)
 const porch=hotGlass(lamp,2.972)
 for(let i=0;i<6;i++)for(let s of [-1,1]){
    const u=islandX-4.447+s*2.401-i*1.156,v=150.934+i*1.018+s*.831
    const h=height(u,v)
    bit(timber,driftPile,paintedPlank(0x836849),u,h+.454,v,.109,1.154,.11)
    if(i){
       const b=height(u+1.156,v-1.018)
       for(let y of [.449,.844])
          threadLine(timber,u,h+y,v,u+1.156,b+y,v-1.018,.063,0x634635)
    }
 }
 const deckHanks=groupAt(timber,islandX-5.563,0,134.092)
 hank(deckHanks,-.25,.79,.41,.152)
 const lineup=new V(islandX-4.329,1.091,134.643)
 const block=groupAt(timber,lineup.x,.771,lineup.z)
 bit(block,driftPile,paintedPlank(0xb99161),0,.186,0,.081,.452,.081)
 bit(block,cube,turnedIron,0,.379,0,.076,.069,.226)
 for(let k of [-1,1])bit(block,coinShape,turnedIron,0,.394,.096*k,.027,.086,.027)
 joinByMaterial(timber,turnedIron)
 return {lights,porch,lamp,lineup}
})()
// The hand at the landing opens before the line reaches it and closes on
// the bight. Transfer the pose of the original left wrist into the coat's
// frame. The officer in the office still uses his own captured hand.
function receiveLine(group,body,arm){
 const palm=groupAt(group)
 palm.userData.skinTone=new T.Color(2.37,2.91,2.808)
 makeFist(palm,'unclasp').visible=false
 const pivot=new V(-.049,-.011,.092)
 const fit=1.823*arm.palm/pivot.length()
 const toCuff=new T.Quaternion().setFromUnitVectors(pivot.normalize(),new V(0,0,1))
 const across=new V(),edge=new V(),back=new V(),basis=new T.Matrix4()
 palm.scale.set(-fit,fit,fit)
 function grasp(amount){
    palm.userData.release(amount)
    palm.position.copy(arm.dest).applyMatrix4(body.matrix)
    back.copy(arm.toHand).applyMatrix4(body.matrix).sub(palm.position).normalize()
    across.set(-1,0,0).addScaledVector(back,back.x).normalize()
    edge.crossVectors(across,back)
    palm.quaternion.setFromRotationMatrix(basis.makeBasis(edge,across,back)).multiply(toCuff)
 }
 return {palm,grasp}
}
const onPier=(()=>{
 const group=groupAt(meadowShore)
 const arm=officeArm()
 arm.key='catch-line'
 arm.handSeam=true
 const hat=groupAt(group)
 officersHat(hat).rotation.y=-.254
 movingShadows(hat)
 const pace=animateFigure(group,'officer',{h:1.823,sleeve:arm,hat})
 const foot=softSpot(meadowShore,0,0,1.388,1.167,.782,.682)
 return {group,arm,pace,foot,...receiveLine(group,group.children[1],arm),x:islandX-pierHalf,z:148.331,angle:PI,step:0,role:'officer',tag:'Officer',hand:new V(),gesture:0}
})()
function islandGlow(dt){
 const p=stageProps,distTo=dist(islandX,islandLand),near=distTo<25
 for(let [k,{light,flame,halo}]of p.lights.entries()){
    if(!prefs.still)light.rotation.z=.051*sin(time*1.59+k*3.3)
    flame(1.617)
    const scale=4.2+.077*distTo
    halo.scale.setScalar(scale)
    halo.material.opacity=.514+.084*sin(time*3.36+k)+.276*smooth(distTo/70)
 }
 p.porch(1.449)
 if(near||journey.ashore){
    const home=dist(...officerGate)<12.668
    const here=p.lights[0].light
    const side=p.lights[1].light
    const a=(home?p.lamp:here).getWorldPosition(new V())
    farLamp.position.copy(a);farLamp.intensity=(home?13.31:18.43)*(1+.041*sin(time*7.47))
    searchLight.position.copy(side.getWorldPosition(new V()))
    searchLight.target.position.set(islandX+4,.671,islandLand+6)
    searchLight.intensity=26.196
 }
}
function callAcross(dt,r=null){
 const g=onPier
 if(z<26){
    g.x=islandX-pierHalf;g.z=148.331;g.angle=PI
 }
 g.group.visible=g.foot.visible=z>35
 if(!g.group.visible)return
 const landed=!!journey.ashore,coming=r?.comingIn
 const standing=landed&&g.destination===portWalk.length
 let u=g.x,v=g.z
 if(landed){
   if(!g.destination)g.destination=1
   const p=g.destination===portWalk.length-1?[officerGate[0]-1.071,160.194]:portWalk[g.destination]
   if(p&&dist(g.x,g.z)<11.7&&(g.destination>1||time>(g.walkAt||-1))){
     u=p[0];v=p[1]
     if(hypot(g.x-u,g.z-v)<.12)g.destination++
   }
 }else if(z>76){
    u=islandX-5.33+.811*smooth((g.z-144)/-9.244);v=134.23
 }
 const range=hypot(u-g.x,v-g.z)
 // Follow the weight of the coil in, turn to the post, and lower
 // the hand over the horn. Boston can see the whole handoff.
 const take=coming?.success&&coming.throwAt?time-coming.throwAt-1.12:-1
 const across=smooth((take-.102)/.936)
 const down=smooth((take-.26)/.781)
 const openPalm=smooth((take-.983)/.34)
 const watch=Math.atan2(x-g.x,z-g.z)
 const turn=range>.038?Math.atan2(u-g.x,v-g.z):watch+normTurn(-.169-watch)*across
 const stride=clamp(normTurn(turn-g.angle),-3.421*dt,3.421*dt)
 g.angle+=stride
 const d=Math.min(range,dt*(landed?1.738:1.465))
 if(d){
   g.x+=d*(u-g.x)/range;g.z+=d*(v-g.z)/range
   g.step+=d*g.pace.metres(d/Math.max(.001,dt))
   if(time>(g.last||0)&&dist(g.x,g.z)<16){
      g.last=time+.473
      const material=islandDeck(g.x,g.z)?'floor':'earth'
      cue(alternateCue(material,5),.201*(1-smooth(dist(g.x,g.z)/16)),soundPlace(g.x,g.z),.821)
   }
 }
 const group=g.group
 group.position.set(g.x,underfoot(g.x,g.z)-.013,g.z)
 group.rotation.y=g.angle
 g.foot.position.copy(group.position);g.foot.position.y+=.021
 let open=coming?.started&&!coming.tied?smooth((time-coming.started-.784)/.963)*(1-openPalm):0
 let signal=!coming&&z>94&&!landed?.728+.257*sin((time+1)*2.33):0
 const intent=standing&&dist(g.x,g.z)>3?.247+.633*smooth(sin(time*2.463)):Math.max(open,signal)
 g.gesture+=(intent-g.gesture)*(1-Math.exp(-dt*6))
 const wave=g.gesture
 const carry=down*(1-openPalm)
 const lift=wave*(1-down)
 const aim=new V(.044+.246*lift,.477+.274*lift,-.146+.016*lift)
 aim.lerp(new V(.127,.445,-.131),carry)
 aim.x-=.051*sin(PI*down)
 g.arm.pose(aim,new V(.24+.743*lift+.114*carry,-.944+.833*lift,.042).normalize(),.064*lift)
 g.hand.copy(g.arm.dest)
 group.children[1].localToWorld(g.hand)
 const close=smooth((take+.091)/.16)*(1-smooth((take-.884)/.168))
 g.grasp((.443+.557*wave)*(1-close))
 g.pace(g.step,d>.001?1:0,clamp(normTurn(Math.atan2(x-g.x,z-g.z)-g.angle),-.432,.432),
     roleOf(voiceId)==='officer',.037*wave)
}

// Stiff felt over a round crown, with the three sides cocked back on
// themselves. A small black cockade, no badge of unit or rank.
function officersHat(parent){
 const band=groupAt(parent)
 band.scale.set(1.095,1.071,1.073)
 const felt=new T.MeshStandardMaterial({map:texture('rough_linenDiffuse'),normalMap:texture('rough_linennor_gl'),
    normalScale:new T.Vector2(.17,.176),roughness:.968,color:0x302d2c,side:T.DoubleSide})
 const binding=new T.MeshStandardMaterial({color:0xb8a17a,roughness:.563,metalness:.254,side:T.DoubleSide})
 const ribbon=new T.MeshStandardMaterial({color:0x231f22,roughness:.823,side:T.DoubleSide})
 bit(band,vessel([[0,.121],[.027,.121],[.067,.118],[.084,.107],[.093,.093],[.097,.066],[.1,.009],[.097,-.002],[.089,-.002],[.09,.047],[.023,.086],[0,.086]],48),felt,0,0,0,1,1,1.132)
 const brim=(a,r)=>{
    const theta=tau*a
    const flat=.5+.5*cos(theta*3-.071)
    const turn=1-flat**1.82
    const rise=smooth((r-.159)/.98)
    const bow=.0094*sin(theta*2+.86)*r
    let width=.097+.124*r-.097*turn*r**1.936
    const y=.004+.124*rise*turn+.033*r+.018*flat*r+bow
    return [width*sin(theta),y,1.112*width*cos(theta)]
 }
 skin(band,brim,90,14,felt,5.9,.742)
 skin(band,(u,v)=>{
   const [a,y,b]=brim(u,.963+.037*v)
   return [a*1.006,y+.0014,b*1.006]
 },91,3,binding)
 cable(band,Array.from({length:126},(_,i)=>brim(i/126,1)),.0032,0xad9171,181,true)
 for(let i of [0,1]){
    const trim=bit(band,coinShape,ribbon,0,.033+.009*i,0,.104,.009,.115)
    trim.rotation.z=.014
 }
 const cockade=groupAt(band,.123,.083,.071)
 cockade.rotation.set(.002,.968,-.063)
 skin(cockade,(u,v)=>{
    let t=u*tau,w=.008+v*(.027+.004*cos(t*14))
    return [sin(t)*w,w*cos(t),.008*sin(16*t)*v+.007*v]
 },84,5,ribbon)
 bit(cockade,knobShape,binding,0,0,.014,.009,.009,.005)
 spoolCable(cockade,[[0,-.06,0],[0,-.031,.013],[0,0,.01]],.0028,binding,7)
 joinByMaterial(band,felt);joinByMaterial(band,ribbon);joinByMaterial(band,binding)
 return band
}
