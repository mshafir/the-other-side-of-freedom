// The drying ground. The buyer has a patrol and hearing of his own.
// A line can be lowered, used as cover, and raised again. An uncovered
// approach is possible from outside town but working at a lid takes time.
const washDeck=groupAt(S),racks=[],linenBins=[]
const factor=actorAt('factor','agent','clerk',347,96,PI,1.745,'special',{tint:0xabb6d4})
let suspicion=0,inYard=false
const laundryWay=[[347,96],[341,92],[342,85],[352,84],[360,87],[361,95],[354,98]]
Object.assign(factor,{next:0,trail:[],looking:0,retire:0})
function dryingYard(){
 const planks=surface('weathered_planks',0xb3875a)
 for(let [u,v]of [[338,93],[346,87],[355,94],[360,90]]){
   let base=height(u,v)
   const y=base+2.68,c=groupAt(washDeck,u,y,v)
   for(let s of [-1,1]){
     const h=height(u,v+s*3)
     bit(c,cube,planks,0,-(y-h)/2,s*3,.134,y-h+.52,.125)
     wall(u,v+s*3,.131,.134)
     for(let i=0;i<4;i++)loopAt(c,0,-.12-i*.051,s*3,.106,.021,0x867145)
   }
   threadLine(c,0,0,3,0,0,-3,.022,0xc0a17b)
   let pull=groupAt(c,-.3,-1.39,2.99)
   threadLine(c,-.3,-1.39,3,0,.13,3,.023,0x8a6034)
   loopAt(pull,0,0,0,.168,.032,0x95582a).rotation.x=0
   bit(pull,cube,0xa14b35,0,-.23,0,.114,.193,.079)
   let folded=groupAt(c),sheets=[]
   for(let i=0;i<3;i++){
      sheets.push(dryingPanel(folded,i,racks.length))
      for(let s of [-1,1])bit(c,cube,planks,.013,-.011,(i-1)*1.941+s*.891,.056,.222,.044)
   }
   const cover=wall(u,v,.116,5.82,2.49)
   cover.gap=true;cover.open=true
   racks.push({u,v,y,c,folded,pull,sheets,cover,down:false,amount:0})
 }
 for(let [i,[u,v]]of [[339.41,92.28],[347.74,86.67],[356.6,94.69]].entries()){
   let y=height(u,v)
   const base=groupAt(washDeck,u,y,v)
   const {top,pivot}=coveredLaundry(base,i)
   wall(u,v,.822,1.12,1.01)
   linenBins.push({i,u,v,y,base,top,pivot,open:0})
 }
 washDeck.visible=false
}
dryingYard()
// Choose the nearer end once. Keep the elbow outside the mat even
// if the player takes a step or turns while letting it fall.
const wickerLift=(()=>{
 const left=tableArm(washDeck,'unclasp',true),right=tableArm(washDeck,'unclasp')
 const grip=new V(),rod=new V(),down=new V(),upArm=new V(),lateral=new V()
 const front=new V(),above=new V(),axis=new V(),rise=new V()
 const shoulder=new V(),sight=new V(),lens=new T.Quaternion(),palm=new T.Quaternion()
 const basis=new T.Matrix4()
 const rest=1.673
 let current=null,mount=0,side=1,end=1
 function clear(){
    left.off();right.off()
    current=null;mount=0
 }
 function tick(dt,next){
    if(next&&current!==next){
       if(current)clear()
       current=next
       end=z>=next.v?1:-1
       side=next.pivot.rotation.y?-end:end
    }
    if(!current)return
    const b=current,far=dist(b.u,b.v)>2.87
    if(far||transition||handCast.visible||windStone)return clear()
    mount=clamp(mount+(next?dt/.657:-dt/.742))
    if(!mount)return clear()
    // Lead with the eye, then reach. Keep looking into the basket
    // while the hand lets go before drawing the head back.
    const lean=smooth(mount/.753),reach=smooth((mount-.484)/.516)
    const lift=clamp(-b.top.rotation.z/rest)
    const flip=b.pivot.rotation.y?-1:1
    front.set(-.805*flip,0,end*.595)
    lateral.set(front.z,0,-front.x)
    grip.set(-.458,.067,side*.757)
    b.top.localToWorld(grip)
    // Lean over the rim to see the blue marks as soon as the lid
    // rises. The same hinge can open away from either side of a bin.
    rise.set(b.u+(grip.x-b.u)*.574-.496*flip,b.y+1.226+.352*lift+.082*sin(PI*lift),b.v+end*.621)
    C.position.lerp(rise,lean)
    sight.set(b.u+.168*flip*lift,b.y+.844+.197*lift,b.v+end*(.458-.329*lift))
    lens.setFromRotationMatrix(basis.lookAt(rise,sight,up))
    C.quaternion.slerp(lens,lean)
    C.updateMatrixWorld(true)
    if(!reach){left.off();right.off();return}
    // The y-axis of the closed fist follows the actual wicker.
    rod.set(side*flip,0,0).transformDirection(b.top.matrixWorld)
    above.set(-.812*flip,-.234+.344*lift,end*(1.047-.703*lift))
    axis.crossVectors(rod,above).normalize()
    above.crossVectors(axis,rod)
    palm.setFromRotationMatrix(basis.makeBasis(axis,rod,above))
    shoulder.copy(C.position).addScaledVector(front,.083).addScaledVector(lateral,side*.36)
    shoulder.y-=.351
    upArm.copy(grip)
    if(reach<1){
       belowFrame(washDeck,down,side,.327)
       down.z=b.v+end*Math.max(.862,end*(down.z-b.v))
       down.lerp(C.localToWorld(rise.set(side*.467,-.24,-.184)),smooth((lift-.62)/.316))
       upArm.lerp(down,1-reach)
       upArm.y+=.086*sin(PI*reach)
    }
    const arm=side<0?left:right
    // Keep the cuff on the outside of the wicker. Rolling a free
    // fist around a horizontal handle can turn it back on itself.
    arm.sleeve.userData.braced=.96
    arm.show(upArm,palm,0,0,shoulder,null,0,dt*8.92)
    arm.hand.userData.release(.85*(1-smooth((reach-.728)/.272)))
 }
 return {tick,clear,rest,get active(){return !!current},...(SIMULATION?{left,right,grip}:{})}
})()
function countClothes(t,i){
 t.counted=(t.counted||0)|(1<<i)
 let done=linenBins.filter(b=>t.counted&(1<<b.i)).length
 let phrase=['waCount','waTwo','waThird'][done-1]
 suspicion*=.36
 if(done===3){factor.stay=time+10;nextBeat('wash',2,[phrase,'waHeard'],'Ask Martha what went to the boatyard')}
 else{converse(phrase);saveWalk(true)}
}
function changeSheets(r){
 r.down=!r.down
 r.cover.open=!r.down
 rustle(551,.47,.211)
 R.shadowMap.needsUpdate=true
}
function moveFactor(g,t,dt){
 let moving=false
 let going=g.interest||laundryWay[g.next]
 if(time>g.looking){
   if(hypot(g.x-going[0],g.z-going[1])<1.31||time>g.retire&&g.interest){
     g.next=(g.next+1)%laundryWay.length;g.trail=[]
     g.looking=time+(g.interest?4.55:2.76);g.interest=null
   }else{
    if(!g.trail.length)g.trail=footPath(g.x,g.z,...going,730)
    if(g.trail.length&&hypot(g.trail[0][0]-g.x,g.trail[0][1]-g.z)<.261)g.trail.shift()
    let [u,v]=g.trail[0]||going
    moving=movePerson(g,u,v,g.interest?2.68:1.52,dt)
    if(!moving){g.trail=[];g.interest=null;g.next=(g.next+1)%laundryWay.length}
   }
 }else g.yaw+=dt*.911
 if(suspicion>.28&&time>g.retire)g.yaw+=dt*2.7*normTurn(Math.atan2(x-g.x,z-g.z)-g.yaw)
 g.group.rotation.y=g.yaw;g.group.position.set(g.x,underfoot(g.x,g.z),g.z)
 g.pace(g.step,+moving,.099*sin(time*1.4),activeFace===g,.21)
}
function suspectNoise(u,v){
 if(phase||tale('wash').stage!==1||hypot(factor.x-u,factor.z-v)>22)return
 factor.interest=[clamp(u,332,367),clamp(v,77,102)]
 factor.looking=0;factor.trail=[];factor.retire=time+7
 suspicion*=.35
 const t=tale('wash')
 if(!listening()&&!recentlySaid('waStone5',14)){
     const comments=['waStone','waStone2','waStone3','waStone4','waStone5']
     const n=t.stones||0
     if(murmur(comments[n<5?n:2+n%3]))t.stones=n+1
 }
}
function watchLinen(t,dt,moving){
 const nearby=dist(349,91)<65
 washDeck.visible=nearby
 const g=factor
 g.group.visible=nearby
 if(!nearby){inYard=false;suspicion=0;if(wickerLift.active)wickerLift.clear();return}
 if(t.stage===1)moveFactor(g,t,dt)
 else faceVisitor(g,dt,dist(g.x,g.z))
 let d=dist(g.x,g.z)
 if(t.stage!==1&&d<3.14)reach(g.x,g.group.position.y+1.28,g.z,.46,()=>optionalTalk(g))
 for(let r of racks){
    let close=dist(r.u-.3,r.v+3)
    if(close<2.32)reach(r.u-.3,r.y-1.42,r.v+3,.43,()=>changeSheets(r))
    r.amount+=(Number(r.down)-r.amount)*clamp(dt*6.7)
    r.pull.position.y=-1.39-r.amount*.23
    for(let f of r.sheets)f.move(r.amount,time,close<17)
 }
 inYard=t.stage===1&&x>333&&x<365&&z>80&&z<101
 let held=null,busy=false
 for(let b of linenBins){
    let done=!!(t.counted&(1<<b.i))
    const current=dist(b.u,b.v)
    if(!done&&t.stage===1&&current<2.43){
      const grab=()=>{
        if(!crouch){label('C   ·   Get down by the basket');return}
        b.pulling=true
        if(b.open<.17){
           if(b.open<.026)b.pivot.rotation.y=x>b.u?PI:0
           rustle(795,.24,.057)
        }
      }
      reach(b.u,b.y+.811,b.v,.51,grab)
      if(b.pulling&&crouch&&inView(b.u,b.v,.54)&&(keys.KeyE||holding)){
        busy=true
        b.open+=dt*.663
        if(b.open>=1){countClothes(t,b.i);done=true}
      }else if(!crouch||!inView(b.u,b.v,.54))b.pulling=false
      if(!listening())$('stance').textContent=busy?'Lifting the lid…':!crouch?'C   Crouch':'Hold E   ·   Lift the lid'
    }else b.pulling=false
    b.open=done?1:busy&&b.pulling?b.open:Math.max(0,b.open-dt*.946)
    // Keep the same count time. Spend the first beat reaching for the bow.
    b.top.rotation.z=-wickerLift.rest*smooth((b.open-.398)/.602)
    if(crouch&&current<2.48&&((b.pulling&&busy)||done&&(keys.KeyE||holding)&&inView(b.u,b.v,.78))){
       held=b
    }
 }
 wickerLift.tick(dt,held)
 if(!inYard){suspicion=0;return}
 const angle=((x-g.x)*sin(g.yaw)+(z-g.z)*cos(g.yaw))/Math.max(d,.001)
 const seen=(d<2.9||d<(crouch?12.6:21.42)&&angle>(crouch?.557:.303))&&!blocked(x,z,g.x,g.z,crouch)||moving&&keys.ShiftLeft&&!crouch&&d<10.1
 if(seen&&time>g.retire&&suspicion<.026&&!listening()){
    const call=busy?'waClose':d<6?'waHere':'waLeave'
    if(!recentlySaid(call,45))murmur(call)
 }
 suspicion=clamp(suspicion+dt*(seen?(d<2.71?1.346:busy?.876:.614):-.473))
 if(suspicion>.06){
    $('shade').style.boxShadow='inset 0 0 130px rgba(215,69,31,'+(.88*suspicion)+')'
    $('stance').textContent='He’s looking this way'
 }else if(d>3.4&&!listening()&&dist(349,91)<16){
    if(!busy)$('stance').textContent=(crouch?'Low   ·   ':'C   Crouch   ·   ')+'Q   Toss a stone'
    if(t.counted&&!t.second){murmur('waWait');t.second=true}
    else if(!t.counted&&!t.first){murmur('waListen');t.first=true}
 }
 if(suspicion>=1){
   t.attempts++
   t.expulsions=(t.expulsions||0)+1
   speech(t.expulsions===1?'waCaught':['waDog','waDog2','waDog3'][(t.expulsions-2)%3])
   fade('Turned out of the yard   ·   He can’t see through a lowered sheet',()=>{
    travelTo(332,97,-1.78,-.138);suspicion=0;g.looking=0;g.retire=0
    g.x=355;g.z=85;g.trail=[];g.next=3;g.interest=null
   })
 }
}


episode("wash","Six short","hyde",{
 others:['factor'],accept:(t,k)=>k==='factor',
 where:t=>t.stage===1?linenBins.map(b=>b&&!((t.counted||0)&(1<<b.i))?[b.u,b.v,'Covered basket']:null).find(Boolean):t.stage===3?'boat':null,
 note:t=>[
   'Mrs. Hyde is trying to get my attention at the wash house, at the east end of the upper road.',
   'Three baskets in the drying yard. C to crouch, hold E to lift the lids. Lower sheets by the loops on the posts. Q to draw the buyer away.',
   'Only eighteen. What did the linen buyer mean by the boatyard? I’ll ask Mrs. Hyde.',
   'The boatyard down on Queen Street. Find six cuffs with a little anchor sewn into the inside.',
   'The boatyard bought the shirts from the buyer’s son. I could try to get the money from the buyer first, or take the evidence to Martha.',
   'The man paid up. See Martha gets it all.'
 ][t.stage],
 say(t,k){
   if(k==='factor'){
     if(t.stage===4)return nextBeat('wash',5,['waName','waFound','waPrivate','waRight'])
     return speech(t.stage===5?'waPrivate':t.stage===2?'waHeard':'waListen')
   }
   if(!t.stage)return nextBeat('wash',1,['waAsk','waWho','waTwenty','waPay','waInvitation','waYard','waTouch','waDistract'])
   if(t.stage===2)return nextBeat('wash',3,['waCuts','waToo','waCuffs','waCuffs2'])
   if(t.stage===5)return resolve('wash','Martha was paid. The linen she gave me quiets the sound of my steps.','rag','waPay2','waPay3','waCover')
   if(t.stage===4)return resolve('wash','Martha went to settle accounts in person. Her strips of linen make my footsteps quieter.','rag','waOut','waOut2','waNew','waCover')
   speech(...(t.stage===1?['waYard','waTouch']:['waCuffs2']))
 },
 return:(t,k)=>speech(k==='factor'?'waLater2':tale('stitch').complete&&!t.thanked?(t.thanked=true,'thFound'):'waLater'),
 tick:watchLinen
})
registerRoom("wash","wash","hyde",null,"wash",{onReturn:()=>murmur("waOpen")})


// Match the two scraps of a single shirt. Blue thread conceals the small
// anchor on the underside. Two pairs belong to someone else entirely.
function scraps(a,parent,t){
 const offsets=[0,5,2,0,3,6,4,1,7,1,6,4,3,7,2,5]
 let open=[],backAt=0,peek=0
 const cloths=[]
 t.found??=0
 let total=()=>[0,1,2,3,4,5].filter(k=>t.found&(1<<k)).length
 function show(i){
    let p=cloths[i]
    if(open.length>=2||open.includes(i)||t.found&(1<<p.k))return
    open.push(i)
    rustle(1312,.21,.082)
    if(open.length<2)return
    const q=cloths[open[0]]
    if(q.k!==p.k){
      backAt=time+1.46;t.attempts++;t.mismatches=(t.mismatches||0)+1
      if(t.mismatches===6)label('Match the red stitches as well as the anchor. H for a quick look.')
    }else{
      t.found|=1<<p.k
      a.feel(452+p.k*53)
      if(p.k>5)converse("waMove")
      if(total()===6){
        nextBeat('wash',4,['waSix','waBoy','waAsk2','waSell','waReceipt','waReturn'])
        a.leave(1.83)
      }
      open=[];saveWalk(true)
    }
 }
 function cuff(g,w,h,k,reverse){
   g.fillStyle=reverse?'#f1e4c6':'#dac69c';g.fillRect(0,0,w,h)
   g.fillStyle='#63442b14';for(let i=0;i<w;i+=4)g.fillRect(i,0,1,h)
   g.fillStyle='#ffffff3e';for(let i=0;i<h;i+=4)g.fillRect(0,i,w,1)
   fleck(g,w,h,471)
   for(let d of [13,w-13]){
     g.strokeStyle='#977755';g.setLineDash([8,4])
     g.beginPath();g.moveTo(d,3);g.lineTo(d,h-2);g.stroke()
   }
   g.setLineDash([])
   if(!reverse){
     g.strokeStyle='#245474';g.lineWidth=4
     for(let dy of [21,26]){g.beginPath();g.moveTo(4,dy);g.lineTo(w-4,dy);g.stroke()}
     g.fillStyle='#443420';g.fillRect(72,89,36,6)
     g.beginPath();g.arc(w-61,88,16,0,tau);g.fillStyle='#eae0c8';g.fill();g.strokeStyle='#a8855a';g.stroke()
     g.fillStyle='#42341d';g.fillRect(w-69,85,5,6);g.fillRect(w-58,85,5,6)
     return
   }
   g.strokeStyle='#143654';g.lineWidth=9
   if(k<6){
     g.beginPath()
     g.arc(93,39,14,0,tau);g.moveTo(93,52);g.lineTo(92,132)
     g.moveTo(61,67);g.lineTo(125,67);g.moveTo(41,93);g.quadraticCurveTo(97,164,140,92)
     g.moveTo(45,113);g.lineTo(40,91);g.lineTo(59,96)
     g.moveTo(136,113);g.lineTo(141,91);g.lineTo(123,96)
     g.stroke()
     inscription(g,['I','II','III','IV','V','VI'][k],w*.721,h*.5,72,'#952e1d','bold')
   }else{
     inscription(g,k===6?'F. B.':'S. M.',w*.5,h*.5,78)
   }
 }
 for(let [i,k]of offsets.entries()){
   const u=(i%4-1.5)*.476,v=(Math.floor(i/4)-1.5)*.302
   softSpot(parent,u,v,.659,.365)
   const node=groupAt(parent,u,.021,v)
   const piece=groupAt(node)
   node.rotation.y=.086*sin(i*9128)
   bit(piece,cube,0xddc28e,0,0,0,.421,.028,.219)
   inkPlate(piece,0,.015,0,.423,.218,(g,w,h)=>cuff(g,w,h,k,false),320,163)
   const rev=groupAt(piece)
   rev.rotation.x=PI
   inkPlate(rev,0,.015,0,.423,.218,(g,w,h)=>cuff(g,w,h,k,true),320,163)
   cloths.push({node,piece,k})
   a.area('rag'+i,u,.052,v,.2,.124,()=>show(i),()=>t.stage===3&&!(t.found&(1<<k)))
 }
 a.hint=()=>{
   if(t.stage!==3)return optionalCopy('wash')
   peek=time+1.52
   return 'Match the numbers on the cuffs with anchors. Each pair came from one shirt.'
 }
 a.status=()=>t.stage===3?'Pair the cuffs   ·   '+total()+' / 6 shirts':t.stage<=2?'Scraps and rags    ·    Ask at the wash house':'Six shirts   ·   Take the evidence to Martha or confront the buyer'
 a.onStart=()=>{if(t.stage===3)converse(recentlySaid('waHome',65)?null:'waHome','waHint');else if(t.stage<3)label('The rag basket   ·   Mrs. Hyde will know where this came from.')}
 a.update=dt=>{
    if(open.length===2&&time>backAt)open=[]
    for(let [i,b]of cloths.entries()){
      const flip=!!(t.found&(1<<b.k))||open.includes(i)||time<peek
      b.piece.rotation.x+=((flip?PI:0)-b.piece.rotation.x)*clamp(dt*14)
      b.node.position.y=.033+.101*sin(b.piece.rotation.x)
    }
 }
}
registerRoom('boat','wash','caulker',scraps,'canvas',{
 intro(t){
   if(!t.stage)label('A basket of rags from the wash house.')
   else if(t.stage===3)speech('waHome')
 },
 talk:t=>speech(...(t.stage>=4?['waSell','waReceipt']:['waBoy'])),
 furnish(b,{board,block}){
   for(let i=0;i<3;i++){
     board(-3.51+i*.308,1.662,1.038,.079,3.374,.128,wood).rotation.z=-.107
     board(-3.652+i*.308,.544,1.028,.268,1.027,.076,0xa3815b).rotation.z=-.107
   }
   block(-3.148,1.038,1.23,.23)
 }
})

