
// County stoneware was marked with cobalt spirals. Maggie's little shop,
// the carton and its maker are invented. Preserve the player's painted mark.
const saltHue=0xc6aa81
function fireGlaze(flat=false,free=false){
 return painted((g,w,h)=>{
    g.fillStyle=flat?'#ad8160':'#dfcba5';g.fillRect(0,0,w,h)
    for(let i=0;i<1200;i++){
      g.fillStyle=i%2?'#41200b09':'#fff7da16'
      g.fillRect(rand()*w-84,rand()*h,rand()*w*.66+90,rand()*2.34)
    }
    fleck(g,w,h,11730)
    if(flat||free)return
    g.lineCap='round'
    for(let part=0;part<2;part++){
      const centre=part*w*.5
      for(let s of [-1,1]){
        const u=centre+s*w*.069
        for(let du of [0,w]){
          g.strokeStyle='#21416b';g.lineWidth=9;g.beginPath()
          for(let k=0;k<234;k++){
            let a=k*.0587,r=k/239
            g.lineTo(u+du+cos(a)*58*r,.51*h+s*sin(a)*63*r)
          }
          g.stroke()
          g.lineWidth=4;g.beginPath()
          g.ellipse(u+du,.88*h,18,8,0,0,tau);g.stroke()
        }
      }
    }
    for(let y of [.892,.916,.17]){
     g.fillStyle='#274268';g.fillRect(0,y*h,w,4)
    }
 },1024,584)
}
const firedClayMap=fireGlaze(),grayClay=fireGlaze(true)
const handThrown=[[.155,0],[.177,.021],[.168,.064],[.186,.129],[.234,.217],[.24,.273],[.219,.347],[.145,.406],[.131,.458],[.15,.47],[.149,.491],[.125,.491],[.122,.461],[.129,.412],[.197,.344],[.214,.271],[.16,.065],[.127,.038],[0,.038]]
const jugShell=vessel(handThrown,56)
{
 const uv=jugShell.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,jugShell.attributes.position.getY(i)/.491)
}
function stoneJar(parent,u,y,v,dye=firedClayMap,s=.896){
 const pot=groupAt(parent,u,y,v)
 pot.scale.setScalar(s)
 const mat=new T.MeshStandardMaterial({map:dye,color:0xddcca6,bumpMap:grayClay,bumpScale:.0031,roughness:.39,side:T.DoubleSide})
 bit(pot,jugShell,mat,0,0,0,1,1,1)
 for(let a of [-1,1]){
   const handle=loopAt(pot,a*.204,.342,0,.096,.022,0xad9471,PI*1.34)
   handle.scale.y=.608
   handle.rotation.set(HALF,0,a*1.064)
   loopAt(pot,a*.199,.365,0,.036,.009,0x324558).rotation.z=HALF
 }
 loopAt(pot,0,.475,0,.153,.0058,0x273f62)
 softSpot(pot,0,0,.634,.632)
 return pot
}
const jarCrates=groupAt(S),freightBins=[]
for(let [k,u]of [-139,-134.91,-130.72].entries()){
  let v=4.288+.37*cos(k),h=underfoot(u,v)
  let bin=groupAt(jarCrates,u,h,v),top=groupAt(bin,0,.81,-.362)
  let contents=groupAt(bin),packing=groupAt(bin,.223,.241,.031)
  let lid=surface('weathered_planks',0x977550)
  for(let j=0;j<5;j++){
    let n=.153*j-.306
    bit(bin,cube,lid,0,.115,n,1.127,.135,.154)
    bit(top,cube,lid,0,0,n+.362,1.127,.069,.151)
    for(let s of [-1,1]){
      bit(bin,cube,lid,s*.54,.457,n,.047,.694,.15)
      bit(bin,cube,lid,0,.212+j*.126,.402*s,1.128,.127,.051)
      bit(bin,cube,0x6b492f,.489*s,.382,.435,.078,.78,.06)
    }
  }
  for(let a of [-.417,.414]){
    bit(top,cube,0x63482c,a,.046,.363,.117,.049,.787)
    for(let b of [-.305,.321])nail(top,a,.079,.36+b,.016)
  }
  bit(bin,cube,0x996e3e,-.031,.837,.431,.183,.071,.083)
  if(k===1)for(let j=0;j<13;j++)bit(contents,balancePan,j%3?0xb79860:0xffebce,-.136,.207+j*.035,0,1,1,.972)
  else {
   let jar=stoneJar(contents,-.205,.241,0,k?firedClayMap:grayClay,.91)
   jar.rotation.x=-.115
  }
  for(let j=0;j<56;j++){
     let o=bit(packing,pole,j%3?0xb99552:0xd6b475,.129*sin(j*27),j*.008,.067*cos(j),.018,.44+.187*abs(sin(j*7)),.021)
     o.rotation.set(1.56+j*.007,.812*sin(j*19),.2*cos(j*13))
  }
  const tack=groupAt(bin,.28,.194,.196)
  bit(tack,coinShape,0x383838,0,.103,0,.014,.215,.014,{metalness:.39})
  nail(tack,0,.22,0,.03,0x414244)
  tack.rotation.z=-.32;tack.visible=k===2
  softSpot(bin,0,0,1.94,1.583)
  wall(u,v,1.134,.875,.845)
  freightBins.push({u,v,h,top,packing,tack,k})
}
jarCrates.visible=false
episode("clay","The bottom of the box","maggie",{
 others:['elias','hester'],
 wants:(t,k)=>t.stage===5&&['elias','hester'].includes(k),
 where:t=>t.stage===1?[-134.91,5.5,'Boxes by the long wharf']:t.stage===3||t.stage===4?'potter':t.stage===5?'elias':'maggie',
 note:t=>[
   'The potter’s daughter is sweeping up. Look for her by the stone shop on the road to the Landing.',
   'At the water below the sail loft. Lift the lids on the three wooden boxes. Look for a pair of cobalt curls. Check underneath the straw.',
   'Show Maggie what I pulled out of the box. Her shop is farther upriver, past the dairy.',
   'At the potter’s wheel. Hold the clay against each of the brass fingers. Work from the foot up to the mouth.',
   'Dip the brush in the little blue jar on the right. Hold and draw a mark on the front of the new jar. Put the brush back.',
   'The maker will send my jar to Elias at the apple press, or Hester at the bakehouse. I have to tell one of them.'
 ][t.stage],
 say(t,k){
  if(['hester','elias'].includes(k)){t.to=k;t.ready=journey.day+1}
  if(k==='hester')return resolve('clay','My first jar has gone to Hester for pickles. No more whole cabbages for her husband until Christmas.','feed','potUse','potUse2','potUse3')
  if(k==='elias')return resolve('clay','Elias has a new jar on the way. Maggie showed her father the nail and kept her wages.','cork','potApple','potApple2')
  if(!t.stage)return nextBeat('clay',1,['potDrop','potDare','potCount','potFault','potBlue'],'Packing cases   ·   The long wharf')
  if(t.stage===2)return nextBeat('clay',3,['potClaim','potBroke','potShow','potThanks'],'The wheel in the pottery')
  speech(...(t.stage===1?['potWhere']:t.stage===3?['potShape','potTry']:t.stage===4?['potBlue2']:['potTell']))
 },
 again:['potLater'],
 tick(t,dt){
   jarCrates.visible=dist(-135,5)<65
   if(!jarCrates.visible)return
   for(let {u,v,h,k,top,packing,tack}of freightBins){
     let open=!!(t.lid&1<<k)
     top.rotation.x+=clamp((open?-1.774:0)-top.rotation.x,-dt*2.79,dt*2.79)
     if(k===2&&t.straw){
       packing.position.y=Math.min(.794,packing.position.y+dt)
       packing.position.x=Math.min(.61,packing.position.x+.91*dt)
       tack.visible=t.stage===1
     }
     if(t.stage!==1||dist(u,v)>2.81)continue
     if(!open)reach(u,h+.857,v+.107,.432,()=>{
       t.lid=(t.lid||0)|(1<<k);impact(152);rustle(371,.69,.221)
       if(k===2)speech('potRight','potTip')
       else speech(k===1?'potPlate':'potNothing')
     })
     else if(k===2&&top.rotation.x<-1.2){
       if(!t.straw)reach(u+.239,h+.594,v+.066,.32,()=>{rustle(817,.661,.253);t.straw=true})
       else if(packing.position.x>.535)reach(u+.343,h+.377,v+.202,.253,()=>{
         t.stage=2;tack.visible=false;impact(308)
         nextBeat('clay',2,['potNail'],'Salt Glaze   ·   Show Maggie')
       })
     }
   }
 }
})
// The seven brass points are a profile gauge. Extrude the wet clay in place
// instead of scaling the finished jar. Its lip and inside keep their thickness.
const clayMarks=[.161,.185,.218,.238,.211,.142,.13]
const clayHeight=i=>.168+.071*i
const kilnScale=.56
function dampJar(){
 const shape=vessel(Array.from({length:97},(_,i)=>[.191,i*.005]),86)
 const radii=[],levels=[]
 for(let j=0;j<=47;j++){
   let y=j/47*.488
   levels.push(y)
   radii.push(0)
 }
 function profile(radius){
   for(let j=0;j<=47;j++){
     let y=levels[j],n=clamp((y-.034)/.071,0,6)
     let i=Math.min(5,Math.floor(n)),p=n-i
     let h=radius[i],end=radius[i+1]
     let f=(end-radius[Math.max(0,i-1)])*.5,k=(radius[Math.min(i+2,6)]-h)*.5
     radii[j]=h+(3-2*p)*p*p*(end-h)+p*(1-p)*(f*(1-p)-k*p)+
      .00092*sin(y*413)+(j===46?.011:j===47?.007:j===1?.005:0)
   }
   const {position:pos,uv}=shape.attributes
   for(let m=0;m<pos.count;m++){
     const a=tau*Math.floor(m/97)/86,j=m%97,i=j>47?Math.min(47,96-j):j
     let y=levels[i],r=radii[i]
     if(j>47){r-=.018;y=j===48?.488:y*.959+.016}
     const dent=smooth(1-hypot(Math.atan2(sin(a+.52),cos(a+.52))*9.79,(y-.059)*47.98))
     r+=.00098*sin(a*3+y*5.59)-.00314*dent
     pos.setXYZ(m,sin(a)*r,y+.00129*sin(a*5)*Math.min(1,y*81),cos(a)*r)
     uv.setXY(m,.5+a/tau,y/.488)
   }
   pos.needsUpdate=uv.needsUpdate=true
   shape.computeVertexNormals();shape.computeBoundingSphere()
 }
 function reachAt(y){
    const n=clamp(y/.488*47,0,47),j=Math.min(46,Math.floor(n))
    return radii[j]+(radii[j+1]-radii[j])*(n-j)
 }
 return {shape,profile,reachAt}
}
function clayPaint(wet){
 const map=fireGlaze(wet,true),paper=map.image.getContext('2d')
 map.wrapS=T.RepeatWrapping
 const {width:w,height:h}=map.image
 const fade=paper.createLinearGradient(0,0,0,h)
 for(let [n,c] of [[0,'#86340855'],[.211,'#f2d9a611'],[.622,'#e4d7c61a'],[.926,'#551e0b33'],[1,'#491f1173']])fade.addColorStop(n,c)
 paper.fillStyle=fade;paper.fillRect(0,0,w,h)
 paper.save();paper.translate(w*(.5-.52/tau),h*(1-.059/.488));paper.rotate(.34)
 const mark=paper.createRadialGradient(-3,-4,0,0,0,36)
 mark.addColorStop(0,'#592e1427');mark.addColorStop(.734,'#742c111d')
 mark.addColorStop(.871,'#ffe1ad70');mark.addColorStop(1,'#f6d39c00')
 paper.scale(.67,.977);paper.fillStyle=mark;paper.fillRect(-44,-44,88,88)
 for(let i=1;i<=9;i++){
   paper.strokeStyle='#33140752';paper.lineWidth=1.27
   paper.beginPath();paper.ellipse(0,0,i*3.17,i*3.6,-.224,-.53,1.8*PI);paper.stroke()
 }
 paper.restore()
 if(!wet)for(let i=0;i<5797;i++){
   paper.fillStyle=i%12?'#4523054d':'#762f0787'
   paper.beginPath();paper.arc(w*rand(),h*rand(),Math.pow(rand(),4)*2+.211,0,tau);paper.fill()
 }
 const original=paper.getImageData(0,0,w,h)
 function line(p,q){
   paper.beginPath();paper.lineCap='round'
   paper.moveTo(p[0],p[1]);paper.lineTo(q[0],q[1])
   if(!wet){paper.strokeStyle='#39558042';paper.lineWidth=19;paper.stroke()}
   paper.strokeStyle=wet?'#3c3939':'#153774';paper.lineWidth=14;paper.stroke()
   map.needsUpdate=true
 }
 function draw(lines){
   paper.putImageData(original,0,0);let p
   for(let q of lines||[]){if(p&&q)line(p,q);p=q}
   map.needsUpdate=true
 }
 return {map,line,draw}
}
function potteryWheel(a,table,t){
 const size=kilnScale
 const bed=closeWork(a,table,size,{h:.361,z:.717,down:.24,fov:60,aspect:1.717})
 const base=bed.parent
 a.linePoint=(x,z,h)=>bed.at(x,h,z)
 const sample=stoneJar(base,-.657,.024,-.142,firedClayMap,1.066)
 sample.rotation.y=-.038
 const disc=groupAt(base,.126,.049,.073)
 const ink=clayPaint(true),dye=ink.map
 const wood=surface('weathered_planks',0x946847)
 const trim=workMetal(0xcb9244,.483)
 bit(disc,coinShape,wood,0,0,0,.328,.094,.327)
 softSpot(base,.126,.073,.864,.82)
 for(let n=0;n<4;n++)nail(disc,.285*sin(n*HALF),.048,.285*cos(n*HALF),.012)
 bit(disc,coinShape,0x684737,0,.063,0,.238,.035,.237)
 for(let n=0;n<42;n++){
   let r=.249+.064*sin(n*21)*sin(n*21)
   const s=.003+.011*Math.pow(cos(n*11),8)
   bit(disc,knobShape,n%4?0xaa8164:0x654238,sin(n*11)*r,.048,cos(n*11)*r,s,.0021,s*1.54)
 }
 const N=clayMarks.length
 function restored(){return [.209,.123,.124,.128,.138,.218,.222]}
 t.size??=restored();t.lines??=[]
 const wheel=groupAt(disc,0,.085,0),form=dampJar()
 bit(wheel,form.shape,0xf3e5d3,0,0,0,1,1,1,{map:dye,side:T.DoubleSide,bumpMap:grayClay,bumpScale:.0011,roughness:.281})
 const geometry=()=>form.profile(t.size)
 geometry()
 bit(wheel,coinShape,0x87654d,0,.018,0,.133,.018,.133)
 const guide=groupAt(base,.536,0,.123),gauge=[]
 bit(guide,cube,wood,.031,.327,0,.049,.648,.037)
 bit(guide,cube,wood,.032,.041,0,.114,.084,.316)
 for(let k of [-1,1])nail(guide,.031,.084,.114*k,.019)
 bit(guide,knobShape,trim,.032,.651,.001,.042,.025,.035)
 for(let [i,r]of clayMarks.entries()){
   let off=r-.409+.035
   const node=groupAt(guide,off,clayHeight(i),0)
   bit(node,cube,trim,.031-off*.5,.001,0,-off+.063,.012,.018)
   bit(node,knobShape,trim,-.008,.001,0,.026,.012,.018)
   bit(node,coinShape,trim,.031-off,0,0,.023,.066,.023).rotation.x=HALF
   bit(node,cube,0x493324,.031-off,.001,.033,.033,.003,.0018).rotation.z=i*6.08
   const head=bit(node,knobShape,0xd29448,-.02,0,.019,.016,.016,.009,{metalness:.13})
   gauge.push({head,node})
 }
 const brush=groupAt(base,.811,.11,.166)
 const woodTip=vessel([[.011,.088],[.013,.191],[.016,.352],[.013,.404],[.002,.421]])
 bit(brush,woodTip,0x985330,0,0,0,1,1,1)
 bit(brush,vessel([[0,0],[.006,.012],[.014,.032],[.016,.056],[.012,.076],[.012,.082]]),0x303339,0,0,0,1,1,1)
 for(let n=0;n<10;n++){
   const a=n*tau/10
   threadLine(brush,.006*sin(a),.016,.006*cos(a),.014*sin(a),.063,.014*cos(a),.00172,n%2?0x625341:0x292632)
 }
 for(let n=0;n<6;n++)bit(brush,coinShape,n%2?trim:0x896145,0,.073+n*.0054,0,.0164,.005,.0164)
 bit(base,vessel([[0,0],[.118,0],[.128,.029],[.123,.148],[.129,.162],[.117,.181],[.106,.179],[.105,.033],[0,.033]]),0xb8ac90,.816,0,.163,1,1,1,{side:T.DoubleSide,roughness:.36,bumpMap:grayClay,bumpScale:.00136})
 for(let y of [.033,.051,.164])loopAt(base,.814,y,.163,.122,y===.164?.014:.005,0x485872)
 bit(base,coinShape,0x29313a,.814,.134,.164,.111,.016,.111,{roughness:.143})
 softSpot(base,.814,.163,.371,.361)
 const right=handOnTable(table,{point:true,fromBelow:true}),hold=handOnTable(table,{fromBelow:true}),left=tableArm(table,'palm',true)
 let caughtAt=-100,tool=false,distance=0,whirr=0
 let lastG=0,press=0,level=0,gripAt=0,putAt=null
 const stowed=new V(.814,.067,.167),home=brush.quaternion.clone().setFromEuler(new T.Euler(0,0,-.269,'YXZ'))
 const wield=home.clone().setFromEuler(new T.Euler(1.021,.906,0,'YXZ'))
 const origin=new V(),edge=new V(),grip=new V(),stroke=new V(),move=new V()
 const palmPad=new V(.029,.018,-.079),support=new V(-.467,.112,.62)
 brush.position.copy(stowed);brush.quaternion.copy(home)
 // The pointed end is the tool origin, in wheel coordinates. A fast
 // swipe can put the cursor behind the jar in one frame. Follow it
 // along the FRONT of the jar, stamping the trail where the tip is.
 function takeBrush(held){
    grip.set(0,.186,0).applyQuaternion(brush.quaternion).add(brush.position)
    hold.show(bed.at(grip.x,grip.y,grip.z),held,.164+.736*held,-.481,.014,.157,.734)
 }
 function lowerBrush(){
    const d=time-putAt
    const across=smooth(d/.39),dip=smooth((d-.39)/.287)
    brush.position.lerpVectors(origin,edge.copy(stowed).setY(.293),across)
    brush.position.y+=.054*sin(PI*across)
    brush.position.lerp(stowed,dip)
    brush.quaternion.slerpQuaternions(wield,home,across)
    takeBrush(1-smooth((d-.683)/.315))
    if(d>=.998)putAt=null
 }
 function replay(){ink.draw(t.lines)}
 replay()
 a.undo=()=>{
   if(t.stage===4){
      if(t.lines.filter(Boolean).length>9){
        t.erased=(t.erased||0)+1
        say(t.erased>1?'clayAgain':'clayDab')
      }
      t.lines=[];distance=0;replay();return
   }
   if(t.stage!==3)return
   t.size=restored();a.feel();geometry()
 }
 a.hint=()=>t.stage===3?'Hold E over the right edge. Slide toward the brass finger at each height. C starts over.':t.stage===4?'Dip the brush on the right. Hold E to draw on the jar. Return the brush to finish. C clears the mark.':optionalCopy('clay')
 a.onStart=()=>{
   if(!t.stage)optionalTalk(locals.maggie)
   if(t.stage===3)converse('potShape','potTry')
   else if(t.stage===4)converse('potBlue2')
   else label(optionalCopy('clay'))
 }
 a.onEnd=()=>{
   left.off();right.off();hold.off()
   tool=false;press=0;putAt=null;caughtAt=-100
   if(t.lines.at(-1))t.lines.push(null)
   a.update(0)
   if(t.stage===5)displayPot()
 }
 a.vertical={z:.241*size}
 bed.area('clay',.195,.356,.243,.362,.313,()=>{caughtAt=time},()=>t.stage===3||tool)
 bed.area('ink',.818,.228,.168,.162,.23,()=>{
   if(!tool){tool=true;gripAt=time+press*.315;impact(306);return}
   if(t.lines.filter(Boolean).length<8){speech('potAgain');return}
   tool=false;putAt=time;origin.copy(brush.position);impact(252)
   nextBeat('clay',5,['potDry','potOne','potTwo','potTell'],'Elias or Hester')
   a.leave()
 },()=>t.stage===4)
 a.update=dt=>{
   let active=a===activity
   let p=a.pointer.clone().sub(base.position).divideScalar(size)
   let i=Math.round(clamp((p.y-.168)/.071,0,6))
   let grab=active&&a.hover?.name==='clay'&&(holding||keys.KeyE||time-caughtAt<.187)
   guide.visible=t.stage===3
   wheel.visible=t.stage!==5||active
   let good=0
   if(grab&&t.stage===3){
     let r=clamp(p.x-.126,.093,.277),delta=r-t.size[i]
     if(abs(r-clayMarks[i])<.026)delta=clayMarks[i]-t.size[i]
     const diff=clamp(delta,-.083*dt,.083*dt)
     t.size[i]+=diff
     if(abs(diff)>.00001){geometry();R.shadowMap.needsUpdate=true}
   }
   for(let [k,d]of gauge.entries()){
      let done=abs(t.size[k]-clayMarks[k])<.012
      d.head.material.color.setHex(done?0x78946b:i===k&&active?0xffda70:0xb97835)
      d.head.material.emissive.setHex(done?0x254026:i===k&&active?0x754324:0x1b0e03)
      if(done)good++
   }
   if(good>lastG&&active&&t.stage===3){
     note(431+good*32,392+good*32,.242,.061)
     if(good===2)say('potGood')
     if(good===5)say('potTop')
   }
   lastG=good
   if(good===N&&t.stage===3){
      t.size=clayMarks.slice();geometry()
      nextBeat('clay',4,['potBlue2'])
      tool=false
   }
   if(t.stage<4){
     disc.rotation.y+=dt*1.73
     if(active&&time>whirr){rustle(322,.59,grab?.128:.064);whirr=time+.389}
   }else disc.rotation.y=0
   const wants=active&&t.stage===3&&a.hover?.name==='clay'
   const was=press
   press=clamp(press+(wants?1:-1)*dt/.315)
   if(wants){
     if(!was)level=i
     level+=clamp(i-level,-18.21*dt,18.21*dt)
   }
   left.off();right.off();hold.off()
   if(press>0){
     // Even as the wheel slows, let the two hands come away from the
     // exact height of the last pass before reaching for the brush.
     const h=clayHeight(level),u=form.reachAt(h-.134),on=smooth(press)
     right.show(bed.at(.126+.907*u,h,.073+.43*u),on,grab?.83:.18,-.26,.014,.42,.552)
     const hh=clamp(h-.024,.204,.52),r=form.reachAt(hh-.134)
     const here=bed.at(.126-.941*r,hh,.073+.328*r)
     if(on<1)here.lerp(belowFrame(table,edge,-1,.222),1-on)
     left.show(here,.027,-.377,.08,support,palmPad)
   }
   if(!active){
      brush.position.copy(stowed);brush.quaternion.copy(home)
   }else if(putAt!=null)lowerBrush()
   else if(t.stage===4&&tool&&time>=gripAt){
     const d=time-gripAt
     const held=smooth(d/.267),lift=smooth((d-.267)/.19),across=smooth((d-.457)/.296)
     brush.quaternion.slerpQuaternions(home,wield,across)
     // Raise the ferrule clear of the cup before turning the wrist.
     const slide=across<1
     if(slide){
        brush.position.copy(stowed);brush.position.y+=.226*lift
        brush.position.lerp(edge.set(clamp(p.x,-.153,.82),clamp(p.y,.17,.619),.378),across)
        brush.position.y+=.053*sin(PI*across)
     }
     stroke.set(clamp(p.x,-.171,.827),clamp(p.y,.084,.683),brush.position.z)
     move.subVectors(stroke,brush.position).clampLength(0,3.43*dt)
     if(!slide)brush.position.add(move)
     const f=brush.position.x-.126,y=brush.position.y
     const dy=clamp(y-.134,.008,.474),r=form.reachAt(dy)
     const inked=grab&&!slide&&abs(f)<r&&y>.141&&y<.62
     const out=.077+Math.sqrt(Math.max(0,r*r-f*f))
     const target=inked?out:Math.max(.259,out)+.047
     if(!slide)brush.position.z+=clamp(target-brush.position.z,-dt*2.03,dt*2.03)
     takeBrush(held)
     if(inked&&abs(brush.position.z-out)<.019&&t.lines.length<2500){
       let q=[Math.round(512+Math.asin(f/r)*1024/tau),Math.round(584*(1-dy/.488))]
       let last=t.lines.at(-1)
       if(last){
         let h=hypot(last[0]-q[0],last[1]-q[1])
         if(h>1){ink.line(last,q);distance+=h;t.lines.push(q)}
       }else t.lines.push(q)
       if(distance>1264)say('clayRoll')
       else if(distance>166)say('potMark')
     }else if(t.lines.at(-1))t.lines.push(null)
   }
   a.grip=grab
   a.status=t.stage===3?'Hold and shape    ·    '+good+' / 7':t.stage===4?tool?'Paint the jar    ·    C to clear':'Dip the brush':t.stage<3?'Inspect the cargo first':'Let it dry'
 }
}
registerRoom('potter','clay','maggie',potteryWheel,'clay',{
 intro(t){
   if(!t.stage||t.stage===2)return optionalTalk(locals.maggie)
   if(t.stage===1)speech('potWhere')
 },
 furnish(b,env){
   for(let i=0;i<4;i++)stoneJar(env.scene,2.198+i*.514,.024,-2.996,firedClayMap,.834+i*.113)
 }
})


// The pot leaves the wheel as soon as Maggie puts it aside. The same
// painted stroke then belongs to one room only. A sale on the last day
// leaves the piece drying here when Boston leaves the state.
function displayPot(){
 const t=tale('clay')
 if(t.stage!==5||!indoor||!room)return
 const wet=!t.complete||journey.day<t.ready
 const where=wet?'potter':t.to==='elias'?'orchard':'cook'
 for(let kind of ['potter','cook','orchard']){
    const env=rooms[kind],old=env?.scene.userData.delivery
    if(!old||kind===where)continue
    old.removeFromParent()
    const i=env.obstacles.indexOf(old.userData.hit)
    if(i>=0)env.obstacles.splice(i,1)
    delete env.scene.userData.delivery
 }
 if(room!==where||indoor.scene.userData.delivery)return
 const {task:a,work:o}=workSurface(indoor.scene,wet?-2.01:2.247,2.466)
 o.position.y=.736
 const plank=surface('weathered_planks',0x906741)
 bit(o,cube,plank,0,-.048,0,.696,.083,.693)
 softSpot(o,0,0,1.05,1.075,-.734)
 for(let u of [-.281,.281]){
   for(let v of [-.281,.281]){
      bit(o,cube,plank,u,-.404,v,.083,.663,.087)
      nail(o,u,-.01,v,.011)
   }
   bit(o,cube,plank,u,-.536,0,.056,.038,.566)
   bit(o,cube,plank,0,-.46,u,.564,.038,.063)
 }
 const turn=groupAt(o)
 if(wet)bit(turn,coinShape,plank,0,.006,0,.194,.024,.194)
 const jar=groupAt(turn,0,wet?.018:-.005,0)
 jar.scale.setScalar(kilnScale)
 const ink=clayPaint(wet)
 ink.draw(t.lines)
 const form=dampJar();form.profile(t.size||clayMarks)
 const mat=new T.MeshStandardMaterial({map:ink.map,color:wet?0xf3e5d3:0xe5dac3,roughness:wet?.55:.236,
   side:T.DoubleSide,bumpMap:ink.map,bumpScale:wet?.00072:.0011})
 bit(jar,form.shape,mat,0,0,0,1,1,1)
 bit(jar,coinShape,wet?0x79543b:0x9b825d,0,.016,0,.163,.024,.163)
 softSpot(jar,0,0,.566,.523)
 // Lug handles are pressed on once the thrown wall can bear them.
 if(!wet){
    for(let sign of [-1,1]){
       const strap=new T.CatmullRomCurve3([[.145,.393],[.215,.402],[.282,.382],[.277,.342],[.225,.301]]
          .map(([x,y])=>new V(x*sign,y,0)))
       const slip=new T.MeshStandardMaterial({color:0xcdb890,bumpMap:grayClay,bumpScale:.0013,roughness:.34})
       const strapShape=new T.TubeGeometry(strap,27,.017,12,false)
       const p=strapShape.attributes.position
       for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*1.91)
       strapShape.computeVertexNormals()
       bit(jar,strapShape,slip,0,0,0,1,1,1)
       bit(jar,new T.TubeGeometry(new T.CatmullRomCurve3([0,.12,.25,.38,.52,.65,.77,.89,1].map(t=>{
           let k=strap.getPointAt(t);k.z=.031;return k
       })),21,.004,7,false),0x2f4361,0,0,0,1,1,1)
       bit(jar,knobShape,slip,sign*.234,.307,0,.023,.035,.035)
       bit(jar,knobShape,0x293c5a,sign*.239,.318,.033,.013,.014,.003)
    }
    if(where==='cook'){
      bit(jar,vessel([[.098,.474],[.102,.491],[.155,.494],[.158,.505],[.147,.516],[.044,.54],[.036,.55],[.042,.568],[.041,.576],[0,.581]],49),0xd6b98b,0,0,0,1,1,1,{side:T.DoubleSide,bumpMap:grayClay,bumpScale:.0011,roughness:.265})
      loopAt(jar,0,.517,0,.136,.004,0x294371)
      loopAt(jar,0,.563,0,.041,.003,0x264674)
    }else{
      bit(jar,coinShape,0xa7804e,0,.476,0,.117,.081,.117,{bumpMap:grayClay,bumpScale:.0027})
      bit(jar,coinShape,surface('weathered_planks',0xab844d),0,.52,0,.128,.034,.128)
    }
 }
 const hit=[o.position.x,o.position.z,.66,.65]
 indoor.obstacles.push(hit);indoor.scene.userData.delivery=o
 Object.assign(o.userData,{hit,wet,turn,jar,ink,a,inspect:()=>beginBench({work:o,task:a})})
 const reach=handOnTable(o,{point:true})
 let touch=0,start,grip=0,angle=0,sweep=0,last=0
 a.kind='jar'
 a.view=true;a.vertical={z:.055}
 a.camera=()=>{
   const r=tableScale(a,1.657,44,1.494)
   C.position.copy(o.position).add(new V(0,.153+.178*r,.524*r))
   C.rotation.set(-.327,0,0)
   C.updateMatrixWorld(true)
 }
 a.hint=wet?'Drag the board to turn the jar. Look down at the foot. Space to stand.':'Turn the jar from side to side. Space to stand.'
 a.onStart=()=>{
    // Leave the first view facing the guest, just as Hester describes it.
    touch=grip=sweep=angle=0;turn.rotation.y=0
    let first=wet?!t.sawWet:!t.sawDone
    if(wet){
       if(first)converse('clayThumb','clayPrint','clayBottom')
       else if(!recentlySaid('clayHandle'))converse('clayHandle')
       t.sawWet=true
    }else{
       if(first)converse('clayStamp',...(where==='cook'?['jarBaker','jarExcuse','jarPickles']:['jarElias','jarNerve','jarElias2']))
       else if(where==='cook'){if(!recentlySaid('jarSmell'))converse('jarSmell','jarSalt','jarSecret')}
       else if(!recentlySaid('jarBoy'))converse('jarBoy')
       t.sawDone=true
    }
 }
 a.area('turn',0,.143,.057,.196,.183,p=>{
    start=last=p.x;touch=time;sweep=0;angle=turn.rotation.y
    rustle(224,.364,.127)
 })
 a.update=dt=>{
   let held=touch&&!!(holding||keys.KeyE)
   if(held){
      let value=clamp(a.pointer.x,-.37,.37)
      angle+=7.87*(value-last);last=value
      sweep=Math.max(sweep,abs(value-start))
   }else if(touch){
      if(sweep<.008)angle+=start<0?-.786:.786
      touch=0
   }
   grip=clamp(grip+dt*(held?11:-6),0,1)
   turn.rotation.y+=clamp((angle-turn.rotation.y)*(1-Math.exp(-dt*18)),-5*dt,5*dt)
   const u=clamp(last||0,-.096,.096)
   reach.show(new V(u,wet?.016:.166,Math.sqrt((wet?.194:.133)**2-u*u)),grip,.51,-.22,0,.13,.165)
   a.grip=!!held
 }
 a.onEnd=()=>{reach.off();turn.rotation.y=0;touch=0}
}
function offerJar(piece){
 const p=piece.position
 if(dist(p.x,p.z)<2.78)reach(p.x,p.y+.16,p.z,.312,piece.userData.inspect)
}
