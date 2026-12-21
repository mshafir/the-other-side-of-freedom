// A little wharf with no crane. The near layer of the rig stays on the
// wharf. The far ends of the two skids sit on the rising boat. Both lengths
// pass under one barrel and return over it. See Falconer (1769), parbuckle.
// Coordinates in this scene are world metres. +X is down the skids,
// +Z is on Boston's right. Keep the middle of the pier free for visitors.
const scaleLanding={x:152.094,y:1.584,z:-4.13,hinge:153.084}
function makeRack(o){
 const {x,y,z,hinge}=scaleLanding
 const base=o.rack=groupAt(o.root,x,y,z)
 const worn=surface('old_planks_02',0xd0a270),grey=surface('old_planks_02',0xa18165)
 const red=surface('old_planks_02',0xaa5035)
 for(let v of [-1.096,1.096]){
   for(let a of [-.36,.897]){
      sawn(base,grey,a,-.472,v,.128,.68,.149)
      sawn(base,wharfIron,a,-.692,v,.147,.111,.162)
      bolt(base,rubbedEdge,a-.084,-.678,v,.014)
   }
   sawn(base,tarredOak,.26,-.168,v,1.742,.136,.136)
   sawn(base,tarredOak,.272,-.639,v,1.332,.092,.104)
   sawn(base,worn,.204,-.404,v-.101*Math.sign(v),1.352,.087,.098).rotation.z=v<0?.367:-.367
   sawn(base,worn,.32,.015,v,1.58,.108,.142)
 }
 for(let a of [-.363,.854]){
    sawn(base,grey,a,-.63,0,.095,.098,2.18)
    sawn(base,tarredOak,a,-.105,0,.138,.116,2.435)
    sawn(base,red,a+.12,-.447,.02,.082,.063,2.394).rotation.x=.272
 }
 for(let j=-5;j<=5;j++){
    const b=.194*j
    sawn(base,j%2?worn:grey,.32,-.031,b,1.683,.061,.191)
    for(let u of [-.34,.845])nail(base,u,.001,b,.009)
 }
 for(let s of [-1,1]){
    for(let n of [s*.343,s*.985]){
       sawn(base,bruisedOak,0,.039,n,.917,.079,.073).rotation.x=s*.236
    }
    // The small horns keep the line clear of the boards.
    sawn(base,tarredOak,.621,.081,.459*s,.083,.21,.082)
    bit(base,coinShape,wharfIron,.619,.195,.458*s,.054,.06,.052)
    sawn(base,wharfIron,.912,-.053,s*.212,.216,.03,.115)
    shaftRing(base,.945,0,s*.211,.024,.222,rubbedEdge).rotation.set(HALF,0,0)
 }
 sawn(base,red,-.536,-.066,0,.059,.166,2.387)
 for(let i=-5;i<=5;i++)bolt(base,wharfIron,-.571,-.049,i*.207,.014)
 // Long skids can slide a little on the receiving craft.
 const slides=o.slides=groupAt(o.root,hinge,y,z)
 const reach=3.117
 for(let s of [-1,1]){
    const v=s*.166
    sawn(slides,worn,reach*.5,-.052,v,reach,.104,.126)
    sawn(slides,tarredOak,reach*.5,-.121,v,.936*reach,.052,.084)
    for(let u of [.306,1.62,2.765]){
       sawn(slides,wharfIron,u,-.079,v,.041,.168,.141)
       nail(slides,u,.005,v,.0092)
    }
 }
 for(let u of [.489,1.511,2.533])sawn(slides,grey,u,-.123,0,.144,.053,.657)
 const catchbar=o.bar=groupAt(slides,.385,-.144,0)
 for(let s of [-1,1])sawn(catchbar,wharfIron,0,.159,s*.38,.061,.381,.038)
 sawn(catchbar,red,0,.245,0,.097,.076,.797)
 // Part of the lower rope is buried in the groove in each skid.
 for(let s of [-1,1]){
    cable(base,[[.974,-.011,.224*s],[.84,-.027,.261*s],[.684,.148,.406*s],
      [.666,.129,.5*s],[.589,.111,.506*s],[.555,.081,.415*s],[.614,.066,.387*s],
      [.68,.082,.44*s],[.631,.089,.508*s],[.557,.079,.478*s]],.0138,0x89644a,35)
 }
 collectBoards(base);collectBoards(slides);collectBoards(catchbar)
 o.casks=[0,1,2].map(i=>{
    const body=brandedCask(o.root,i+1)
    const foot=softSpot(base,0,0,1.094,.67,.007,.747)
    return {body,foot,i:i+1}
 })
 const post=wall(x+.188,z,1.397,2.473,1.118)
 o.post=post
 movingShadows(catchbar,slides)
}
function atTheScow(o){
 const barge=o.boat=groupAt(o.root,155.281,0,-5.018)
 frameScow(barge,true)
 const cloth=new T.MeshStandardMaterial({color:0xd1b785,side:T.DoubleSide,roughness:.94,
    map:texture('rough_linenDiffuse'),normalMap:texture('rough_linennor_gl')})
 for(let i=-1;i<=1;i++){
    for(let j=-1;j<=0;j++){
       const k=(i===0?2:j?3:1)
       const piece=brandedCask(barge,k)
       piece.position.set(.681*i,.587,-2.931+.648*j)
       piece.rotation.set(-HALF,0,.314*i)
       softSpot(barge,piece.position.x,piece.position.z,.96,.81,.248)
    }
 }
 // A worn sail is drying on the scow. When stowed it protects the flour
 // from the leaking sky, held down with a couple of spare scraps of rope.
 const cover=o.cover=groupAt(barge,0,0,-3.285)
 const clothAt=(u,v)=>{
    const x=(u-.5)*2.258,z=(v-.5)*1.801
    const drop=Math.max(0,abs(x)-.856)*1.45+Math.max(0,abs(z)-.536)*1.273
    const edge=smooth(drop*2.402)
    const y=1.031-drop*.577+.044*cos(x*9.36)+.024*sin(z*9.63+x*6)+.016*cos(31*x+.81*cos(5*z))-.067*edge
    return [x-.077*x*edge,y,z-.048*z*edge]
 }
 skin(cover,clothAt,48,36,cloth,2,1.713)
 for(let j of [.146,.832]){
    const path=[]
    for(let i=0;i<32;i++){
       let [x,y,z]=clothAt(j,i/31)
       path.push([x,.016+y,z])
    }
    cable(cover,path,.011,0x725135,54)
 }
 for(let u of [-.188,.232]){
    sawn(barge,tarredOak,u,.288,.886,1.327,.082,.11)
 }
 sawn(barge,tarredOak,.918,.448,.896,.087,.402,1.143).rotation.z=-.257
 sawn(barge,bruisedOak,.861,.512,.896,.055,.132,1.174)
 for(let s of [-1,1]){
    // The landing skid fits through the opening in the near gunwale.
    sawn(barge,bruisedOak,.124,.409,.896+s*.472,1.584,.276,.071)
    const rope=playOut(o.root,.018)
    o.warps.push({rope,s})
 }
 // The hand that signals when to slow down is on the far boat.
 const h=1.704,gear=movementRig('judith',h)
 o.kipp=actorAt('kipp','kipp','judith',155.336,-5.342,-1.3,h,'loader',{gear})
 o.buoy=groupAt(o.root)
 o.spot=softSpot(o.buoy,0,0,.637,.582,.011,.85)
 collectBoards(barge);movingShadows(barge)
}
function landingRig(o){
 const {x,y,z,hinge}=scaleLanding
 const {boat,slides,kipp:g}=o
 const roll=sin(time*1.613)+.417*sin(time*3.551)
 const wake=o.drop&&time>o.drop?Math.exp(-3.429*(time-o.drop))*sin((time-o.drop)*11.74):0
 const rock=.0195*roll-.039*wake
 const tilt=sin(.981*time)*.011
 boat.position.set(155.411+.105*sin(time*.582),sea+.021*roll-.08*wake,-5.008+.056*sin(.773*time))
 boat.rotation.set(tilt,0,rock)
 boat.updateMatrixWorld(true)
 const landing=o.end.set(.513,.333,.896).applyMatrix4(boat.matrixWorld)
 const down=y-landing.y
 o.run=hypot(landing.x-hinge,down)
 o.th=Math.atan2(down,landing.x-hinge)
 slides.rotation.z=-o.th
 for(let {rope,s} of o.warps){
    o.point.set(-1.454,.629,s*3.739).applyMatrix4(boat.matrixWorld)
    rope.bend(o.socket.set(153.538,1.112,s>0?.04:-8.343),o.point,.537)
 }
 o.point.set(.268,.246,-.109).applyMatrix4(boat.matrixWorld)
 const human=g.group
 g.x=o.point.x;g.z=o.point.z
 human.visible=o.open
 human.position.copy(o.point)
 const beckon=o.call?smooth(1-abs(time-o.call-1.286)*.812):0
 const w=o.work,lean=w?clamp((w.t-w.ready-.658)*.713):0
 const pulling=w&&w.caught?clamp((time-w.caught)*2.3):0
 const headOn=dist(g.x,g.z)<7.87||g===activeFace
 const dir=Math.atan2(x-g.x,z-g.z)
 const yawAim=w?-.711:headOn?Math.atan2(C.position.x-g.x,C.position.z-g.z):dir
 g.yaw+=clamp(normTurn(yawAim-g.yaw),-o.delta*3.68,o.delta*3.68)
 human.rotation.set(tilt*.51,g.yaw,rock*.61)
 g.pace(0,0,headOn?normTurn(yawAim-g.yaw):0,g===activeFace,.038,null,voiceShape,lean*.134)
 const handUp=Math.max(beckon,lean*(1-pulling)*(.488+.322*cos(time*3.497)))
 g.gear.grip(0,o.socket.set(.24+.135*beckon*sin(time*6.1),1.013+.538*beckon+.154*lean,.417-.211*beckon),handUp,.554,.796*beckon-.103*lean,.032)
 g.gear.grip(1,o.socket.set(-.242,.893,.437),lean*(.577+.338*sin(time*2.41)),.659,-.305,.15)
}
function returnToRack(o,item){
 const {x,y,z}=scaleLanding
 const {body,i}=item
 const {roll}=flourSizes[i]
 const offset=o.ranks.indexOf(i)-1
 item.v=z+.672*offset
 item.foot.position.set(0,.007,.672*offset)
 item.foot.visible=body.visible=true
 body.position.set(x,y+roll-.011,item.v)
 body.rotation.set(0,-HALF,0)
}
function layFreight(o){
 for(let item of o.casks){
    if(o.log?.which===item.i){
       item.foot.visible=false
       item.body.visible=o.open
       item.body.position.set(.505,.337+flourSizes[item.i].roll,.896).applyMatrix4(o.boat.matrixWorld)
       item.body.quaternion.copy(o.boat.quaternion)
       item.body.rotateZ(o.log.angle||0)
    }else returnToRack(o,item)
 }
 o.bar.rotation.z=0
}

// The heads of these barrels are set a little way inside the ends of
// the staves. Keep fingers on the head while the cradle slides, then
// let go with the left to turn the barrel on the ends of the skids.
function shoveTheLoad(o){
 const hands=[-1,1].map(side=>{
    const hand=groupAt(o.root)
    hand.userData.tuck={value:.366}
    const sleeve=makeFist(hand,'palm')
    hand.visible=false
    hand.scale.y=side
    return {side,hand,sleeve}
 })
 const rear=new V(),point=new V(),elbow=new V(),axis=new V()
 const local=new T.Quaternion(),inv=new T.Quaternion()
 const angle=new T.Euler(0,0,0,'YXZ')
 return (item,t,turn=0)=>{
    for(let {side,hand,sleeve} of hands){
       const reach=smooth((t-.069-(side<0?.066:0))/.281)
       const letGo=smooth((t-(side<0?1.109:1.348))/.322)
       const on=reach*(1-letGo)
       hand.visible=on>.002
       if(!hand.visible)continue
       const {body,i}=item
       const {h}=flourSizes[i]
       const press=hand.userData.tuck.value=.488-.376*on
       hand.userData.thumbnail.position.set(-.0195+.006*press,.0518-.016*press,-.0125-.025*press)
       local.setFromEuler(angle.set(HALF-.131*side,-HALF-.026*side,side*.119+.087*turn))
       hand.quaternion.copy(body.quaternion).multiply(local)
       point.set(side*.091,side>0?.025:.008,h+.004)
       point.applyQuaternion(body.quaternion).add(body.position)
       rear.set(.259*side,-.548,.016).applyQuaternion(C.quaternion).add(C.position)
       hand.position.lerpVectors(rear,point,on)
       hand.position.y+=.089*sin(on*PI)
       hand.position.x-=.095*sin(on*PI)
       elbow.set(.35*side,-.414,.138).applyQuaternion(C.quaternion).add(C.position)
       axis.subVectors(elbow,hand.position).applyQuaternion(inv.copy(hand.quaternion).invert())
       axis.y*=side
       axis.sub(sleeve.position)
       sleeve.scale.y=clamp((axis.length()+.072)/.49,.785,2.49)
       sleeve.quaternion.setFromUnitVectors(up,axis.normalize())
    }
 }
}
