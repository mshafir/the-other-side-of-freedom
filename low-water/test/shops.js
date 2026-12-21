// Compare the actual entrance with the view from the counter. This only
// exists in a simulation build. Include the animated room light and people.
window.tradeViews=()=>Object.keys(trades)
window.tradeView=async function(kind,n=0,width=960,media='image/jpeg'){
 startSim()
 if(activity)endActivity()
 if(room!==kind){
    if(room)leave()
    hush()
    phase=0
    const k=places[kind]
    if(k)travelTo(k.x,k.z+k.front*1.406,k.front<0?PI:0,-.1)
    enter(kind);hush();advance(.31)
 }
 const board=indoor.counter?.work?.position
 const c=indoor.counter
 const {x:swing}=lightInShop.value
 const [px,pz,tx,ty,tz]=n===16||n===17||n===18?
   [c.a>0?c.a-1.794:c.a+1.794,c.b-.489,c.a,n===18?.47:1.272,c.b]:n===13||n===14?
   [-3.48,-1.24*swing,1,.26,-5.72*swing]:n===15?
   [c?.a-.923||-1,1.007,c?.a||0,.585,c?.b||-.8]:[
    [0,2.05,0,1.02,-1.362],
    [2.034,1.726,-1.89,1.28,-2.867],
    [-2.042,1.424,1.704,1.189,-2.672],
    [board?.x||0,1.324,c?.a||0,1.35,c?.b||-1.47],
    [-.791,-2.39,0,1.19,2.57],
    [2.026,-1.565,0,1.566,-3.4],
    [-2.042,-1.625,0,1.316,-3.4],
    [0,1.67,0,1.81,-1.74],
    [board?.x||0,(board?.z||0)+1.51,board?.x||0,1.008,board?.z||0]
 ][n>8?8:n]
 x=px;z=pz
 yaw=Math.atan2(px-tx,pz-tz)
 pitch=Math.atan2(ty-1.54,hypot(px-tx,pz-tz))
 advance(.407);hush()
 if(n>=20&&kind==='homeFarm'){
    let t=tale('apple');t.stage=4;t.uncovered=n>22?2:0
    lean();hush();advance(.22)
    if(n===21)touchItem('weight',.416)
    if(n===22){touchItem('weight',1.01);touchItem('board',.581)}
    if(n>23){
       t.bees=n>25
       if(n===27)t.complete=false
       touchItem('claim'+(n===24||n===26?0:n===25?1:2),n===27?2.712:.726)
    }
 }else if(n>=20&&kind==='orchard'){
    let t=tale('apple')
    t.stage=2;t.load=n<=22?0:n<=24?1:n<=27?3:2
    t.revolutions=n<=23?0:n===24?.511:1
    t.pressed=n>=28?.466:0
    lean();hush()
    advance(.2)
    if(n===21||n===22)touchItem('basket',n===21?.228:.985)
    if(n===23||n===24){keys.KeyE=true;touchItem('handle',n===23?.282:.528)}
    if(n===26||n===27)touchItem('slide',n===26?.837:2.065)
    if(n>=28){keys.KeyE=true;touchItem('bar',[.24,.541,1.015][n-28]||.72)}
    keys.KeyE=false
 }else if(n>=20&&kind==='mill'){
    const t=tale('grist');t.stage=3
    lean();hush()
    if(n===20)advance(.3)
    else if(n===28){t.portion=1;advance(.25);touchItem('meal',1.494)}
    else if(n===29){t.portion=1;advance(.23);touchItem('flour',.753)}
    else{
       touchItem('flour',[.1,.414,.752,.961,1.3,1.784,2.59,3.17,3.29][n-20]||2.316)
       if(n===27){activity.hint();advance(.769)}
    }
 }else if(n>=20&&kind==='quay'){
    const t=tale('cargo')
    t.stage=n<24?1:3
    t.hold=n<24?[1,1,2,2,3,3,4,4]:[1,2,3,4,5,6,7,8]
    if(n===26||n===27){
       c.arrive()
       c.task.update(0)
       advance(.64)
       const pos=n===26?[.151,1.997,.453,1.363,-1.36]:[-1.336,.873,.509,1.415,-1.21]
       x=pos[0];z=pos[1]
       C.position.set(x,1.54,z);C.lookAt(...pos.slice(2));C.updateMatrixWorld(true)
    }else{
       if(n>=24)c.arrive()
       lean();hush()
       if(n===20)advance(.633)
       if(n===21)touchItem('case0',.358)
       if(n===22){touchItem('case0');touchItem('case7',.238)}
       if(n===23||n===24){activity.hint();advance(n===23?.675:2.516)}
       if(n===25){touchItem('case4');touchItem('case3',.266)}
    }
 }else if(n>=20&&kind==='fish'){
    let t=tale('brother')
    Object.assign(t,{stage:1,began:true,nodes:netStart[0].slice()})
    lean();hush()
    if(n===24)touchItem('needle',.451)
    else if(n===25){
       for(let j=0;j<24&&t.panel<1;j++){
          const [from,to]=untangleHint(t.nodes)
          touchItem('peg'+from);touchItem('peg'+to);hearAll()
       }
       check(t.panel===1,'Second panel')
    }else if(n>=21){
       const place=i=>{
          const p=activity.parts.find(q=>q.name==='peg'+i).at.clone().add(activity.board.position).project(C)
          activity.hand.set(p.x,p.y);benchHit(activity)
       }
       keys.KeyE=true;touchItem('peg0',.367)
       if(n===21){place(8);advance(.386)}
       if(n===22||n===23){place(4);advance(n===22?.505:1.025)}
       keys={}
    }
 }else if(n>=20&&kind==='sailmaker'){
    const t=tale('sail')
    Object.assign(t,{stage:1,turns:[0,0,0],wind:n>=24?2:0})
    lean();hush()
    if(n===20)advance(.541)
    if(n===21||n===22)touchItem(n===21?'line0r':'line1l',.197)
    if(n===23)touchItem('flour',.367)
    if(n===24){touchItem('line0l',.461);touchItem('line2l',.461);touchItem('line1r',.393)}
    if(n===25){
       keys={KeyE:true}
       touchItem('reel1',.073)
       for(let k=0;k<=9;k++){
          const z=-.136*cos(k/6),x=.136*sin(k/6)
          const pt=new V(x*.493,activity.workY,(.421+z)*.493)
          pt.add(activity.board.position).project(C);activity.hand.set(pt.x,pt.y);update(.029)
       }
    }
 }else if(n>=20&&kind==='potter'){
    const t=tale('clay')
    Object.assign(t,{stage:3,lines:[],complete:false})
    lean();hush()
    t.size=clayMarks.slice()
    t.size[n===20?4:6]-=.063
    point(.126+clayMarks[n===20?4:6],.241,clayHeight(n===20?4:6));update(.04)
    keys={KeyE:true};advance(n<22?.485:1.372);keys={}
    if(n>=22){
       check(t.stage===4,'Brush')
       touchItem('ink')
       keys={KeyE:true}
       for(let i=0;i<=(n===22?88:163);i++){
          const f=i/163
          point(.12+.131*f*cos(17*f),.241,.369+.116*f*sin(17*f));update(.032)
       }
       keys={}
       if(n>=24){
          advance(.31);touchItem('ink');advance(1.51);hush()
          if(n>=25){
             t.to=n===25?'hester':'elias';t.complete=true;t.ready=journey.day
             leave();hush();enter(n===25?'cook':'orchard');advance(.26);hush()
          }
          indoor.scene.userData.delivery.userData.inspect();advance(.271);hush()
       }
    }
 }else if(n>=20&&kind==='herbs'){
    const t=tale('herb')
    t.stage=2;t.bag=7;t.complete=false;t.levels=n>=24?[3,5,0]:[8,0,0]
    lean();hush()
    if(n>20){
       touchItem('pour'+(n<24?0:1),.388)
       if(n>21)touchItem('pour'+(n<24?1:n===24?2:0),[.488,.846,.776,1.057][n-22])
    }
 }else if(n>=20&&kind==='wheel'){
    const t=tale('forge')
    t.stage=2;t.cutAlong=0;t.cuts=n<22?0:n===22?1:2
    lean();hush()
    const i=t.cuts
    point(...lerpCurve(curves[i],0));update(.05);use()
    const last=[3,34,26,18,39,54,70][n-20]
    for(let n=0;n<=last;n++){point(...lerpCurve(curves[i],n/70));update(.06)}
    if(n===26){advance(.245);check(t.cuts===3,'Curve completion '+t.cuts)}
 }else if(n>=20&&kind==='church'){
    const t=tale('bell')
    Object.assign(t,{stage:1,lesson:n>=25?4:0,jingle:[]})
    lean();hush()
    if(n<23)advance(.72+(n-20)*.82)
    else if(n<25){
       advance(3.158)
       touchItem('note0',n===23?.174:.572)
       if(n===24)touchItem('note2',.167)
    }else{
       for(let j of [3,1,3,4,2,2,1,0])touchItem('note'+j,.4)
       if(n===26)touchItem('repeat',1.412)
    }
 }else if(n>=20&&kind==='store'){
    const t=tale('scales')
    Object.assign(t,{stage:1,count:9,sides:Array(9).fill(0),tries:2,candidates:[0,1,2,3,4,5,6,7,8],odd:1,result:null})
    lean();hush()
    if(n>20){
       c.task.undo()
       for(let i=0;i<6;i++){
         touchItem('w'+i,.37)
         if(i===4&&n===21)break
         touchItem(i<3?'pan-1':'pan1',n===22&&i===5?.146:.527)
       }
       if(n>=23){
          touchItem('pull',n===23?.187:1.262)
          if(n===25)touchItem('w1',.348)
       }
    }
 }else if(n>=20&&kind==='cook'){
    const t=tale('bread')
    t.stage=1;t.baked=0
    lean();hush()
    for(let i=0;i<4;i++){
       touchItem('bowl',n===20?.154:.451)
       if(n===20)break
       touchItem('knead',n===21?.109:.487)
       if(n===21)break
       touchItem('knead',.413)
       touchItem('stone'+i,n===22?.197:.61)
       if(n===22)break
    }
    if(n===23)advance(5.661)
    else if(n===24||n===25){advance(7.94);touchItem('stone3',n===24?.211:.456)}
    else if(n===26)advance(9.313)
 }else if(n>=30&&kind==='tailor'){
    leave();hush();advance(.579)
    const g=locals.hyde
    const t=tale('stitch')
    t.stage=2;t.seam=3;t.complete=false
    const bearing=[.061,.091,-.291,.736,1.44,2.216,.201][n-30],d=n===30?2.419:1.507
    travelTo(g.x+sin(bearing)*d,g.z+cos(bearing)*d,bearing,-.243)
    crouch=n===32||n===34
    advance(.91);hush()
    talkTo(g)
    advance(n===36?11.144:2.353,.041)
    check(t.stage===3&&theDarn?.marked.visible,'Martha takes the corner')
    C.lookAt(g.x,g.group.position.y+(n===35?1.16:1.174),g.z)
    C.updateMatrixWorld(true)
 }else if(n>=20&&kind==='tailor'){
    const t=tale('stitch')
    t.stage=1;t.seam=0;t.paths=samples[0][2].map(()=>[])
    lean();hush()
    let finish=0
    for(let i=0;i<3&&finish<=n-20;i++){
       for(let path of samples[i][2]){
          for(let j of path){
             touchItem('lace'+i+'-'+j,.298)
             if(n===20||n===21&&i===0&&j===12||n===22&&i===1&&j===8||n===23&&i===2&&j===20){
                finish=99;break
             }
          }
          if(finish===99)break
       }
       if(finish===99)break
       if(i<2)advance(.776)
    }
    if(n>=24){
       advance(n===24?.112:.89)
       check(t.stage===2&&activity?.table,'M. Hyde')
       activity.hint();activity.undo()
    }
 }else if(n>=20&&kind==='innEast'){
    const t=tale('board')
    t.stage=3;t.m=boardReset(3)
    t.over=false
    lean();hush()
    const waits=[.132,.291,.438,.529,.847,1.147,1.29,1.42,1.639]
    if(n===29)touchItem('pale-rail',.361)
    else touchItem('hole21',waits[n-20])
 }else if(n>12&&!(kind==='smith'&&n>=20)){
   if(n>=16){
     const speaker=locals[trades[kind].keeper]?.role
     const latch=Object.keys(spokenTakes).find(k=>roleOf(k)===speaker)
     if(latch)speech(latch)
     advance(n===16?.124:1.827)
     if(n===17&&latch){
        const face=Math.atan2(x-c.a,z-c.b),theta=normTurn(face-c.figure.rotation.y)
        if(abs(theta)>.611)throw Error(kind+' failed to turn toward visitor. Remaining angle '+theta)
        if(c.lookAtWork.value.length()>.01)throw Error(kind+' slipping foot after turn')
     }
   }
   if(n===14)underRoof.visible=false
 }else if(n>8&&kind==='tailor'){
   const t=tale('forge');t.stage=8;t.peek=n===11
   x=3.149;z=n===9?-.014:-.963
   yaw=n===9?0:.142; pitch=n===9?.014:.143
   advance(.534)
   if(n===10){attn(3.008,-1.867);advance(.33);hush();check(t.peek,'Lining')}
   if(n===12){t.peek=true;advance(.41);attn(3.008,-1.867);advance(.179);hush();check(t.waited,'Missing pass')}
 }else if(n>=8&&board){
   if(n>8&&kind==='smith'){const t=tale('forge');t.stage=3;t.set=0}
   lean()
   if(activity?.table&&Math.abs(fireHour.value-time)>.08)throw Error('Clock stopped in '+kind)
   if(n>8&&kind==='smith'){
     touchItem('water',1.84)
     for(let i=0;i<3;i++)touchItem('air',i===2?.063:.387)
     const forge=indoor.candles.find(l=>l.userData.heat)
     if(!forge||forge.intensity<11)throw Error('No flare from the forge')
     if(n>9){
       touchItem('iron0',n===20?.411:.291)
       check(tale('forge').set===1,'Missing hammer contact')
     }
     if(n>10&&n!==20){advance(.544);touchItem('water',1.388*(n===11?.531:({21:.337,22:.62,23:.748,24:.921,25:1.114})[n]||.269))}
   }
 }
 if((n===0||n===3)&&board){
   const person=locals[trades[kind].keeper]
   const face=new V(c.a,(person?.h||1.671)*.885,c.b)
   const delta=face.clone().sub(C.position)
   const ray=new T.Raycaster(C.position,delta.clone().normalize(),.003,delta.length()-.224)
   ray.camera=C
   c.work.updateWorldMatrix(true,true)
   const seen=o=>o.visible&&(!o.parent||seen(o.parent))
   const blocked=ray.intersectObject(c.work,true).find(q=>seen(q.object)&&q.object.material?.opacity>.98)
   if(blocked){
      const clear=[]
      for(let j=-13;j<=13;j++){
        const u=j*.135
        const vantage=[new V(0,1.54,2.05),new V(board.x,1.54,1.324)]
        if(hypot(u,2.05-c.b)>4.17)continue
        const all=vantage.every(p=>[0,.093,-.093].every(d=>{
           const v=new V(u+d,face.y,c.b).sub(p)
           const through=new T.Raycaster(p,v.clone().normalize(),.003,v.length()-.22)
           through.camera=C
           return !through.intersectObject(c.work,true).find(q=>seen(q.object)&&q.object.material?.opacity>.98)
        }))
        if(all)clear.push(Math.round(u*100)/100)
      }
      throw Error('Blocked sightline in '+kind+' view '+n+' · clear x '+clear.join(' '))
   }
 }
 if(!n){
    if(dist(px,pz)>.03||!indoor.counter||!trades[kind])throw Error('Bad entrance '+kind)
    const person=contacts.find(k=>k.person&&hypot(k.p.x-c.a,k.p.z-c.b)<.01)
    const table=board&&contacts.find(k=>!k.person&&hypot(k.p.x-board.x,k.p.z-board.z)<.01)
    const points=board?[person,table]:[person]
    for(const item of points){
      if(!item)throw Error('Out of reach of '+kind+' '+(person?'work':'person'))
      C.updateMatrixWorld(true)
      const uv=item.p.clone().project(C)
      if(contactAt(uv)!==item)throw Error(kind+' pointer missed '+(item.person?'keeper':'bench')+' at '+uv.toArray().slice(0,2))
      const prior=C.quaternion.clone()
      C.lookAt(item.p)
      C.updateMatrixWorld(true)
      if(contactAt()!==item)throw Error(kind+' straight ahead missed '+(item.person?'keeper':'bench'))
      C.quaternion.copy(prior);C.updateMatrixWorld(true)
    }
 }
 $('tools').style.display='none'
 await document.fonts.ready
 steadyView.enabled(true)
 if(indoor.key)indoor.key.shadow.needsUpdate=true
 R.shadowMap.needsUpdate=true
 const reset=R.info.autoReset
 R.info.autoReset=false
 for(let i=0;i<7;i++){
    R.info.reset()
    render()
 }
 R.info.autoReset=reset
 const gl=R.getContext(),err=gl.getError()
 if(err!==gl.NO_ERROR)throw Error('WebGL '+kind+' '+err)
 let objects=0,triangles=0
 ;(room?indoor.scene:S).traverseVisible(o=>{
    if(!o.geometry||!o.isMesh)return
    objects++
    const g=o.geometry
    triangles+=Math.trunc((g.index?.count||g.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1)
 })
 const sheet=document.createElement('canvas')
 sheet.width=width
 sheet.height=Math.round(width*canvas.height/canvas.width)
 const ctx=sheet.getContext('2d')
 ctx.drawImage(canvas,0,0,sheet.width,sheet.height)
 const pixels=ctx.getImageData(0,0,sheet.width,sheet.height).data
 let peak=0,mean=0,dark=0
 const total=pixels.length/4
 for(let i=0;i<pixels.length;i+=4){
    const value=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2]
    peak=Math.max(value,peak)
    mean+=value
    dark+=value<21
 }
 return {kind,n,objects,triangles,draws:R.info.render.calls,mean:Math.round(mean/total),
    dark:Math.round(100*dark/total),peak:Math.round(peak),
    image:sheet.toDataURL(media,.94)}
}


// The first two positions in Doyle's lesson. A mouse drag from the
// rail and a grab and drop on the board should agree with separate taps.
tests.nineDown=()=>{
  const t=tale('board')
  t.stage=1;t.m=boardReset(1)
  enter('innEast');advance(.424)
  lean();hearAll()
  const a=activity
  window.nineMove=delay=>{
     advance(delay)
     const cell=(name,rail=false)=>{
       const item=a.parts.find(p=>p.name===name)
       const v=item.at.clone().add(a.board.position)
       if(rail)v.z-=.523*.427
       v.project(C)
       return [innerWidth*(.5+v.x*.5),innerHeight*(.5-v.y*.5)]
     }
     return {grip:a.grip,rail:cell('pale-rail',true),end:cell('hole2'),start:cell('hole3'),
       remove:cell('hole9'),stage:t.stage,ask:t.m.take,men:t.m.board}
  }
  return window.nineMove(.22)
}
tests.nineRelease=()=>{
  const t=tale('board')
  check(t.stage===2&&t.m.take,'slide makes a row')
  touchItem('hole11',.926)
  check(t.stage===3,'full game')
  touchItem('hole1',.326)
  check(t.m.board[1]===1&&t.m.turn===2,'Doyle next')
  activity.undo();advance(.192)
  check(t.m.board[1]===0&&t.m.turn===1&&!activity.grip,'undo during pickup')
  touchItem('pale-rail',.287);check(activity.grip,'pale')
  stand()
  lean();check(!activity.grip&&t.m.held[1]===9,'reserve after standing up')
}


// Drive both a continuous fold and a recovery after missing the sill.
tests.peelDown=()=>{
 const t=tale('bread');t.stage=1;t.baked=0
 enter('cook');advance(.425);lean();hearAll()
 const a=activity
 window.peelMove=delay=>{
    advance(delay)
    function at(name,x=0,y=0){
       const item=a.parts.find(p=>p.name===name)
       const v=item.at.clone().add(a.board.position)
       v.z+=y;v.x+=x;v.project(C)
       return [innerWidth*(.5+v.x*.5),innerHeight*(.5-v.y*.5)]
    }
    return {grip:a.grip,what:a.status(),hover:a.hover?.name,bowl:at('bowl'),left:at('knead',-.092),
       board:at('knead'),out:at('knead',.361),right:at('knead',.086),oven:at('stone3'),baked:t.baked}
 }
 return window.peelMove(.131)
}
tests.peelOut=()=>{
 const t=tale('bread')
 check(t.baked===1&&t.stage===1,'paddle took the loaf')
 touchItem('bowl',.235);touchItem('knead',.253);touchItem('knead',.256);touchItem('stone0',.621)
 check(activity.status().includes('Lift dough'),'taps still work')
 stand();outside()
}


tests.dryCounter=()=>{
 const t=tale('scales')
 t.stage=1
 enter('store');advance(.431);lean();hearAll()
 t.odd=0
 const a=activity
 window.dryMove=delay=>{
    advance(delay)
    const cells={}
    for(const part of a.parts){
       const v=part.node?part.node.localToWorld(new V(0,part.up||0,0)):a.board.position.clone().add(part.at)
       v.project(C)
       cells[part.name]=[innerWidth*(v.x+1)*.5,innerHeight*(1-v.y)*.5]
    }
    return {at:cells,sides:t.sides,candidates:t.candidates,tries:t.tries,result:t.result,
       count:t.count,held:a.grip,over:a.hover?.name}
 }
 return window.dryMove(.228)
}
tests.dryReturn=()=>{
 const t=tale('scales')
 check(t.count===6&&t.candidates.length===6,'Second lesson')
 for(let i of [0,1,2,3]){
    touchItem('w'+i);touchItem(i<2?'pan1':'pan-1')
 }
 touchItem('pull');hearAll()
 check(t.candidates.length===2&&t.tries===1,'two suspects')
 const first=t.candidates[0]
 activityKey('KeyC')
 advance(.58)
 check(!t.sides.some(Boolean)&&t.candidates.length===2,'empty without losing trial')
 touchItem('w'+first);touchItem('pan1')
 stand();outside()
}


tests.sexton=()=>{
 const t=tale('bell')
 t.stage=1;t.lesson=3
 enter('church');advance(.417);lean();hearAll()
 const b=indoor.counter,a=b.task
 const visit=seconds=>{
    for(let k=0;k<seconds*30;k++){
       advance(1/30)
       for(let item of indoor.obstacles){
          if(item===b.hit)continue
          const [x,z,w,d]=item
          check(abs(b.a-x)>w||abs(b.b-z)>d,'Sexton walked into '+item.join(' ')+' at '+[b.a,b.b].join(' '))
       }
       check(b.hit[0]===b.figure.position.x&&b.hit[1]===b.figure.position.z,'out of place')
    }
 }
 visit(12)
 check(b.b>3&&a.walkToDoor,'Sexton at door '+[b.a,b.b])
 touchItem('repeat',.177)
 visit(17)
 check(b.b>3&&a.walkToDoor,'Back and forth '+[b.a,b.b])
 for(let i of changes[3])touchItem('note'+i)
 hearAll();stand()
 check(t.stage===2,'Ready for the ladder')
 lean();visit(7.75)
 check(b.b<-1.56,'He came back '+[b.a,b.b])
 for(let i of [1,2,3,4,5,2,3,3,4]){
    activityKey('Digit'+i);advance(.273)
 }
 check(t.jingle.length===8&&t.jingle[7][0]===3,'Playing from keyboard')
 touchItem('repeat',.67)
 check(a.status()==='Listen','Repeat what I played')
 advance(3)
 check(t.jingle.length===8&&a.status()!=='Listen','Replay stopped')
 stand();outside()
}


tests.partway=()=>{
 const t=tale('forge')
 t.stage=2;t.cuts=0
 enter('wheel');advance(.326);lean();hearAll()
 const cut=k=>{point(...lerpCurve(curves[0],k));update(.048)}
 cut(0);use()
 for(let i=0;i<=33;i++)cut(i/70)
 check(t.cutAlong>.44&&t.cutAlong<.49,'first cut')
 const saved=t.cutAlong
 stand();advance(.37);lean();hearAll()
 check(t.cutAlong===saved,'lost cut')
 cut(saved);use()
 for(let i=33;i<=70;i++)cut(i/70)
 advance(.82)
 check(t.cuts===1&&!t.cutAlong,'Finish resumed cut '+t.cutAlong)
 stand();outside()
}

tests.pint=()=>{
 const t=tale('herb')
 t.stage=2;t.bag=7;t.levels=[8,0,0]
 enter('herbs');advance(.321);lean();hearAll()
 const a=activity
 window.wetMove=delay=>{
    advance(delay)
    const at={}
    for(const part of a.parts){
       const p=part.at.clone().add(a.board.position).project(C)
       at[part.name]=[innerWidth*(1+p.x)*.5,innerHeight*(1-p.y)*.5]
    }
    return {at,held:a.grip,over:a.hover?.name,levels:t.levels}
 }
 return window.wetMove(.214)
}
tests.measures=()=>{
 const t=tale('herb')
 check(t.levels.join()==='3,5,0','Exchange with handle '+t.levels)
 touchItem('pour1');touchItem('pour2',.559);stand()
 check(t.levels.join()==='3,5,0','stepped out with pouring unfinished')
 lean();hearAll();activityKey('KeyC');advance(.21)
 check(t.levels.join()==='8,0,0','refill')
 let list=[[8,0,0]]
 const seen=new Set(['8,0,0'])
 for(let v of list){
    const line=dyeAside(v)
    check((line==='jugLeft')===(v.join()==='7,1,0'),'pint in middle')
    check((line==='dySee')===(v.join()==='7,0,1'),'which jug has a pint?')
    check((line==='dyBit')===(v.join()==='3,2,3'),'two in middle when small full?')
    if(v.join()==='4,4,0')continue
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       if(i===j)continue
       const delta=Math.min(aleSizes[j]-v[j],v[i])
       if(!delta)continue
       const copy=v.slice()
       copy[i]-=delta;copy[j]+=delta
       if(!seen.has(copy.join())){list.push(copy);seen.add(copy.join())}
       if(copy.join()==='4,4,0')continue
       t.levels=v.slice();advance(.07)
       touchItem('pour'+i,.331);touchItem('pour'+j,1.773)
       check(t.levels.join()===copy.join(),'Pour '+v+' '+[i,j]+' '+t.levels)
       hush()
    }
 }
 check(seen.size===16,'All possible levels')
 stand();outside()
 return {states:seen.size}
}


function checkJarChoice(who){
 const t=tale('clay')
 t.stage=4;t.complete=false;t.size=clayMarks.slice();t.lines=[]
 enter('potter');advance(.27);hush()
 const shop=indoor
 lean();hearAll()
 touchItem('ink')
 function make(){
   keys={KeyE:true}
   for(let i=0;i<=112;i++){
      const f=i/112
      point(.126+.107*cos(12*f),.241,.29+.152*f)
      update(.053)
   }
   keys={};advance(.27)
 }
 for(let j=0;j<2;j++){
    make();hearAll()
    check(t.lines.length>80,'Marks')
    activityKey('KeyC')
    check(t.lines.length===0&&queue.includes(j?'clayAgain':'clayDab'),'Speaking over a lost mark')
    hearAll()
 }
 make();hearAll();touchItem('ink');advance(1.41);hearAll()
 check(t.stage===5&&!activity,'Wheel off')
 const mark=JSON.stringify(t.lines)
 const dry=indoor.scene.userData.delivery
 function see(o,first){
   check(o&&indoor.obstacles.includes(o.userData.hit),'No stand')
   const {x,z}=o.position
   if(dist(x,z)>2.37)go(x*.51,z-.25)
   attn(x,z,.36)
   check(activity?.kind==='jar'&&(voiceId===first||queue.includes(first)),'Inspect '+first)
   hearAll()
   touchItem('turn',.56)
   check(o.userData.turn.rotation.y>.7,'Turn by tapping')
   keys={KeyE:true}
   use()
   point(-.14,.055,.15)
   advance(.299);keys={};advance(.11)
   check(o.userData.turn.rotation.y<0,'Turn in hand')
   stand()
   check(JSON.stringify(t.lines)===mark,'Lost paint')
 }
 see(dry,'clayThumb');see(dry,'clayHandle')
 const kitchen=who==='hester',place=kitchen?'cook':'orchard'
 leave();hush()
 stories.clay.say(t,who);hearAll()
 enter(place);advance(.2);hearAll()
 check(!indoor.scene.userData.delivery&&dry.parent,'Fired too early')
 leave();hush()
 journey.day++
 enter(place);advance(.21);hearAll()
 check(!dry.parent&&!shop.obstacles.includes(dry.userData.hit),'Still in pottery')
 const done=indoor.scene.userData.delivery
 check(!done.userData.wet,'Not fired')
 const shade=o=>Array.from(o.userData.ink.map.image.getContext('2d').getImageData(...t.lines[33],1,1).data)
 const [r,g,b]=shade(done),before=shade(dry)
 check(r<52&&b>89&&before[2]<82,'Pigment '+[r,g,b,before])
 see(done,'clayStamp');see(done,kitchen?'jarSmell':'jarBoy')
 leave();hush();enter('potter');advance(.319)
 check(!indoor.scene.userData.delivery&&done.parent,'Two pots')
}
tests.pickled=()=>checkJarChoice('hester')
tests.corked=()=>checkJarChoice('elias')

tests.laying=()=>{
 const t=tale('sail')
 t.stage=1
 enter('sailmaker');advance(.377);lean();hearAll()
 let a=activity
 // Every allowed configuration and all three gusts, including ties.
 let cases=0
 for(let wind of sheetChanges){
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
       let v=[i,j,k],cost=v.reduce((sum,n,b)=>sum+abs(n-wind[b]),0)
       let note=strainOrder(v.map((n,b)=>n-wind[b]),cases%3)
       cases++
       if(!note){check(!cost,'Missed a turn');continue}
       const prior=v[note.i]
       v[note.i]+=note.s
       check((note.line==='sMean')===(note.i===2&&note.s===-1),'Wrong wheel in speech')
       check(abs(v[note.i])<=4&&abs(v[note.i]-wind[note.i])===abs(prior-wind[note.i])-1,'Advice lost a step')
    }
 }
 check(cases===2187,'All turns')
 touchItem('flour',.351)
 check(voiceId==='yardFlour'||queue.includes('yardFlour'),'Flour story')
 hearAll()
 const circle=(i,u)=>{
    const p=a.rig.drums[i]
    const ray=new V((p.u+.118*sin(u))*.493,a.workY,.493*(.421-.118*cos(u))).add(a.board.position).project(C)
    a.hand.set(ray.x,ray.y);benchHit(a);update(.035)
 }
 keys.KeyE=true
 touchItem('reel0',.081)
 for(let k=0;k<=9;k++)circle(0,k/8)
 keys={};advance(.37)
 check(t.turns.join()==='1,0,0','Hand pays through drum '+t.turns)
 check(a.rig.load[1]<-.96,'Takes up strain')
 stand();lean()
 check(voiceId==='yardBefore'||queue.includes('yardBefore'),'Remembered the half wound line')
 hearAll()
 keys.KeyE=true
 touchItem('reel2',.063)
 for(let k=0;k<=10;k++)circle(2,-k/8)
 keys={};advance(.82)
 check(t.wind===1,'Made it through the first gust')
 hearAll()
 keys.KeyE=true
 touchItem('line0l',2.43)
 keys={};advance(.4)
 check(t.turns[0]===-4&&(spoken.has('yardSoft')||queue.includes('yardSoft')),'End of rope '+t.turns)
 hearAll()
 activityKey('KeyC')
 for(let k of 'rrll')touchItem('line1'+k)
 check(spoken.has('yardTwice'),'Over and back')
 hearAll()
 activityKey('KeyC')
 for(let k=0;k<9;k++)touchItem('line'+(k%3)+(k%2?'r':'l'))
 advance(1.42)
 check(voiceId==='yardLift'||queue.includes('yardLift'),'Advice based on actual errors '+t.turns)
 hearAll();activityKey('KeyC')
 for(let step of sheetChanges.slice(1)){
   for(let [i,s]of step.entries())for(let n=0;n<abs(s);n++)touchItem('line'+i+(s>0?'r':'l'))
   hearAll();advance(1.16);hearAll()
 }
 check(t.stage===2&&t.wind===3,'Ready for sloop')
}

tests.floatOver=()=>{
 let t=tale('brother')
 t.stage=1
 enter('fish');advance(.276);lean();hearAll()
 let a=activity
 const before=t.nodes.join()
 const put=(i,wait)=>{
    const pt=a.parts.find(q=>q.name==='peg'+i).at.clone().add(a.board.position).project(C)
    a.hand.set(pt.x,pt.y);benchHit(a)
    advance(wait)
 }
 keys.KeyE=true
 touchItem('peg0',.459)
 for(let j=1;j<=14;j++){
    put(j,.084)
    if(t.nodes.includes(j))continue
    check(t.nodes.join()===before,'Preview committed a move')
    const trial=t.nodes.map(k=>k===0?j:k)
    check(strain(trial).size===a.rig.preview,'Colour at '+j)
 }
 activityKey('KeyC');keys={};advance(.21);hearAll()
 check(t.nodes.join()===before&&a.problem===a.rig.preview,'Cancel')
 keys.KeyE=true;touchItem('peg0',.39);put(9,1.5);keys={};advance(.433)
 check(t.wide&&t.nodes[0]===9,'End to end')
 check(voiceId==='reachSide'||queue.includes('reachMa'),'Family memory')
 hearAll()
 keys.KeyE=true
 touchItem('peg9',.317)
 put(10,.448)
 check(a.rig.other===5&&a.rig.pick===0,'Two hands')
 advance(.694);keys={};advance(.722)
 check(t.traded&&t.nodes[5]===9&&t.nodes[0]===10,'Helping hand '+t.nodes)
 hearAll();touchItem('needle',.41);hearAll()
 check(t.string,'String')
 const kept=t.nodes.join()
 stand();lean();hearAll()
 check(t.nodes.join()===kept,'Net kept')
 let moves=0
 while(t.stage===1&&moves++<31){
    const [u,v]=untangleHint(t.nodes)
    keys.KeyE=true;touchItem('peg'+u,.153);put(v,.274)
    keys={};advance(.31);hearAll()
 }
 check(t.stage===2&&moves<31,'Net solved')
}
tests.wetHemp=()=>{
 // Whenever a suggested placement would be the last, check that the
 // marked region really covers a crossing. Contacts lie on both segments.
 let n=0
 for(let f of netStart){
   const seed=f.slice()
   for(let k=0;k<504;k++){
      let to=(k*31+Math.floor(k/5))%15
      if(!seed.includes(to))seed[k%seed.length]=to
      const wear=[]
      const bad=strain(seed,wear)
      check([...bad].every(i=>wear[i]&&wear[i].every(p=>p>0&&p<1)),'A scar on an end')
      let j=0,v=seed.slice()
      while(strain(v).size&&j++<19){
         let [u,to]=untangleHint(v)
         check(v.includes(u)&&!v.includes(to),'Hint to a taken peg')
         v[v.indexOf(u)]=to
      }
      check(strain(v).size===0,'Trapped mesh '+seed)
      n++
   }
 }
 check(n===1008,'Reachable meshes')
}

// This pass really meets him at the table. The delivery route also
// exercises leaving early and looking for him in his own shop.
tests.brothers=()=>{
 const t=tale('cargo')
 t.stage=1
 enter('quay');advance(.49);lean();hearAll()
 const b=indoor.counter,c=b.companion
 function checkAisle(){
    if(!indoor.obstacles.includes(c.hit))return
    for(let item of indoor.obstacles){
       if(item===c.hit)continue
       const [a,b,w,d]=item
       check(abs(c.a-a)>w||abs(c.b-b)>d,'Cooper walked into '+item.join(' ')+' at '+[c.a,c.b].join(' '))
    }
 }
 check(!indoor.obstacles.includes(c.hit),'Met him too soon')
 check(!indoorSpeaker('quay',indoor,'coop'),'Voice of a man not in the room')
 check(indoorSpeaker('quay',indoor,'teamster')===b.figure.position,'Voice of driver')
 let followed
 function solve(stage){
    const a=activity
    for(let i=0;i<5&&t.stage===stage;i++){
       a.hint()
       const h=a.hold.aid
       check(h&&h.transfers<=4,'No way through '+t.hold)
       advance(.7)
       touchItem('case'+h.from,.439);touchItem('case'+h.to,.035)
       if(t.stage===stage)advance(.51)
    }
    check(t.stage===stage+1,'Missed both balances '+t.hold)
    check(!a.hold.value().some(v=>v),'Did not level')
 }
 touchItem('timber',.31);hearAll()
 check(lineHistory.has('pairWorth'),'First bet')
 solve(1)
 for(let n=0;n<230;n++){
    advance(1/30)
    checkAisle()
    if(c.figure.visible){
       followed??=indoorSpeaker('quay',indoor,'coop')
       check(followed&&followed.x===c.a&&followed.z===c.b,'Voice did not cross the room')
    }
 }
 hearAll()
 check(t.sawBrother&&lineHistory.has('pairDoor')&&lineHistory.has('pairNo'),'Entry not heard')
 check(c.b<-.973,'Never reached brother '+[c.a,c.b])
 check(!activity&&indoor.obstacles.includes(c.hit),'No brother')
 attn(c.a,c.b,.264);hearAll()
 check(t.stage===3&&lineHistory.has('freightDoubt'),'Wrong brother replied')
 lean();hearAll()
 touchItem('timber');hearAll()
 check(lineHistory.has('pairNoCider'),'Second bet')
 touchItem('cord');hearAll()
 check(lineHistory.has('pairSour2'),'Other brother')
 solve(3);advance(2.3);hearAll()
 check(t.stage===4&&lineHistory.has('freightDeal'),'Next stop')
 outside()
 check(!room,'Blocked in storehouse')
}
tests.loadDrag=()=>{
 const t=tale('cargo')
 t.stage=3
 t.hold=[1,2,3,4,5,6,7,8]
 enter('quay');advance(.44);lean();hearAll()
 const a=activity
 function drag(j){
    const item=a.parts.find(q=>q.name==='case'+j)
    const p=item.node.localToWorld(new V(0,item.up||0,0)).project(C)
    a.hand.set(p.x,p.y);benchHit(a);advance(.298)
    check(a.hover?.name===item.name,'Missed cask '+j)
 }
 keys.KeyE=true
 touchItem('case4',.268);drag(2)
 activityKey('KeyC');keys={};advance(.442)
 check(t.hold.join('')==='12345678'&&a.hold.raised===-1,'Drop after undo')
 for(let i=0;i<5&&t.stage===3;i++){
    a.hint()
    const h=a.hold.aid
    const copy=t.hold.slice()
    keys.KeyE=true
    touchItem('case'+h.from,.215);drag(h.to)
    check(t.hold.join()===copy.join()&&a.hold.raised===h.from,'Moved before release')
    keys={};advance(.482)
    ;[copy[h.to],copy[h.from]]=[copy[h.from],copy[h.to]]
    check(t.hold.join()===copy.join(),'Weight mismatch '+[t.hold,copy])
    hearAll()
 }
 check(t.stage===4&&t.hold.length===8,'Dragging did not solve the second load')
}
tests.oarClear=()=>{
 const t=tale('cargo')
 t.stage=4;t.hold=[8,2,5,3,1,7,4,6]
 freightOnDeck(t,true);cargoMoored.visible=false
 potsRun.visible=cargoDeck.visible=true
 beginRowTask('cargo',207,-20,1.226,{gate:1})
 const minimum={},worst={}
 const pos=new V(),p=new V(),elbow=new V(),shoulder=new V(),along=new V()
 let now=0
 function separation(node,s,a,b,c,r){
   pos.set(a,b,c)
   if(node)node.localToWorld(pos)
   for(let [i,o]of riverCasks.goods.entries()){
      o.base.worldToLocal(p.copy(pos))
      const u=abs(p.z)
      const d=Math.max(hypot(p.x,p.y)-(.157-.024*clamp(u/.16)**2),u-.162)-r
      if((minimum[s]??1)>d){
         minimum[s]=d
         worst[s]=[now,i,+d.toFixed(4),sizes(p.toArray())]
      }
   }
 }
 for(let mode of ['KeyW','KeyD','KeyA','KeyS']){
   keys={[mode]:true}
   for(let i=0;i<79;i++){
     ++now
     const r=rowTask
     yaw=r.angle+(mode==='KeyD'?-1:mode==='KeyA'?1:0)*2.579
     update(1/90)
     check(rowTask,'Unseated')
     dressFingers(S)
     for(let a of scullArms){
        separation(a.palm,'palm',0,0,0,.074)
        for(let m=1;m<12;m++)separation(a.boom,'oar',-m/15,0,0,.027)
        // The cuff frame ends at the button. The bent sleeve and the
        // separate upper arm run between three measured joints.
        const f=a.sleeve.pleating
        a.ball.getWorldPosition(elbow)
        a.pivot.localToWorld(shoulder.copy(a.shoulder))
        check(f.fore.length()>.22&&f.fore.length()<.37,'Short forearm '+f.fore.length())
        for(let m=0;m<=12;m++){
           const t=m/12
           along.lerpVectors(f.wrist,elbow,t)
           separation(null,'sleeve',along.x,along.y,along.z,.071+.015*t)
           along.lerpVectors(elbow,shoulder,t)
           separation(null,'coat',along.x,along.y,along.z,.086+.028*t)
        }
     }
   }
 }
 check(Object.values(minimum).every(v=>v>.0001),'Hit a barrel '+JSON.stringify(worst))
 check(!seating.visible&&!frontRope.visible,'Seat through freight')
 cancelRow()
 check(!rowTask&&!bow.visible&&seating.visible&&frontRope.visible&&cargoMoored.visible,'Restore at quay')
 setSkiffReady(false)
 check(!rowingBody.visible&&!scullArms.some(a=>a.pivot.visible),'Shirt without a man')
 beginRowTask('rescue',-17,-8,.96)
 advance(.135)
 check(rowingBody.visible&&scullArms.every(a=>a.pivot.visible)&&!cargoDeck.visible&&seating.visible&&frontRope.visible,'Rescue after freight')
 cancelRow()
}

tests.toggle=()=>{
 const t=tale('cargo')
 Object.assign(t,{stage:4,hold:[8,2,5,3,1,7,4,6]})
 function ready(){
    freightOnDeck(t,true);cargoMoored.visible=false
    potsRun.visible=cargoDeck.visible=true
    beginRowTask('cargo',142,-43,1.226,{gate:3})
    const r=rowTask
    r.v=2.121;r.rudder=1.014
    pitch=-.683;yaw=r.angle-.381
    return r
 }
 const palm=scullArms.find(m=>m.s===1).palm
 let r=ready()
 advance(1.232,.008)
 const waitForHand=()=>{
    const a=r.shifting
    check(a.release&&a.out===1,'No release')
    advance(.245,.013)
    check(palm.position.x>-.562,'Fist stuck to handle '+palm.position.toArray())
    advance(.336,.009)
    check(palm.localToWorld(new V()).distanceTo(bow.localToWorld(new V(.45,.801,-.52)))<.415,'Reach beyond bow')
    advance(.742,.011)
    check(a.secured&&!a.out&&palm.position.x===-.683,'Grip not restored')
    check(!contacts.length,'Still has a contact')
 }
 check(r.shifting.out===1&&r.list>0&&contacts.length,'Drift did not catch the line')
 const p=contacts[0].p.clone()
 attn(p.x,p.z,.063)
 waitForHand()
 hearAll()
 check(lineHistory.has('pairWrong')&&lineHistory.has('pairOars')&&lineHistory.has('pairSet'),'Speech on first catch')
 cancelRow()
 r=ready()
 advance(1.421,.016)
 check(r.shifting.out===1,'Line carried over')
 keys.KeyS=true;advance(.729,.008);keys={}
 waitForHand();cancelRow()
 r=ready()
 keys.KeyS=true;advance(.718,.022);keys={}
 check(!r.shifting.out&&r.shifting.secured&&!r.shifting.release,'Careful turn')
 hearAll()
 check(lineHistory.has('pairAhead'),'Check before turn')
 cancelRow()
}

// Look for an opaque roof, prop or loft between the camera and the work.
window.workRay=(u,v)=>{
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*u-1,1-2*v),C)
 const seen=o=>o.visible&&(!o.parent||seen(o.parent))
 const nearest=ray.intersectObject(indoor.scene,true).filter(q=>q.object.isMesh&&seen(q.object))
 const rounded=n=>Math.round(n*1000)/1000
 return nearest.slice(0,9).map(({object:o,point,uv,distance})=>[
   o.id,o.geometry.type,o.material?.map===shadowMap?'soft':o.material?.type,o.material?.opacity,
   point.toArray().map(rounded),uv?.toArray().map(rounded),rounded(distance)])
}

// Try one sack first, reach across during the run, close the mill
// halfway through, and finish the other sack after leaving the board.
tests.stoneFloor=()=>{
 const t=tale('grist')
 t.stage=3
 enter('mill');advance(.336);lean();hearAll()
 const a=activity
 function pinch(part,id){
    touchItem(part);hearAll()
    check(lineHistory.has(id),'Missed '+id)
 }
 function arm(g){
    const q=new V(.598+.858*(g.request-.5),.224,.047)
    q.add(a.board.position).project(C)
    a.hand.set(q.x,q.y)
    benchHit(a)
    check(a.hover?.name==='arm','Feed pointer '+sizes(q.toArray()))
 }
 function feed(limit,byHand=false){
    if(byHand)keys.KeyE=true
    for(let n=0;n<1608&&activity;n++){
       let g=a.grinding()
       if(!g.running||g.done>=limit)break
       if(byHand)arm(g)
       else keys={KeyD:g.request-g.feed>.033,KeyA:g.feed-g.request>.033}
       update(.044)
    }
    keys={}
 }
 function point(part){
    const h=a.parts.find(q=>q.name===part)
    const p=h.node?h.node.localToWorld(new V()):h.at.clone().add(a.board.position)
    const d=p.clone().sub(C.position)
    const ray=new T.Raycaster(C.position,d.normalize(),.05,p.distanceTo(C.position)-.022)
    ray.camera=C
    const frames=ray.intersectObject(indoor.scene,true).filter(q=>q.object.isMesh&&q.object.visible)
    check(!frames.find(q=>q.point.y>2.61&&q.object.material?.opacity>.84),'Eye behind the mill loft at '+part)
    const projected=p.project(C)
    check(abs(projected.x)<.99&&abs(projected.y)<.99,'Off-screen '+part+' '+sizes(projected.toArray()))
 }
 point('arm');point('flour');point('secondSack')
 pinch('shoe','burrTap3')
 pinch('skirt','burrOpen3')
 pinch('hopper','burrShort3')
 pinch('arm','burrCount2')
 pinch('meal','burrBlank')
 touchItem('secondSack',1.245*sackTempo)
 check(t.reversed&&a.grinding().pour>0,'Other sack')
 point('hopper')
 advance(1.534*sackTempo)
 point('arm')
 a.hint()
 advance(2.119)
 check(a.grinding().pass>.99,'Hugh at the lever')
 feed(.575,true)
 let first=a.grinding().done
 check(first>=.575&&first<.72,'First half')
 stand()
 check(abs(t.rest-first)<.001&&C.fov===68,'Pause')
 hearAll()
 lean();hearAll()
 check(activity===a,'Did not return to mill')
 touchItem('flour',.342)
 check(a.grinding().done>=first,'Lost work')
 feed(1)
 hearAll()
 check(t.portion===1&&lineHistory.has('burrDriver'),'Story at stones')
 pinch('meal','burrFeel3');pinch('meal','burrSad2')
 touchItem('flour',.336)
 feed(1,true)
 hearAll()
 check(t.portion===2&&t.stage===4,'Mill finished')
 check(lineHistory.has('burrOrder2')&&lineHistory.has('burrBook')&&lineHistory.has('grPath'),'Missed family memory')
 check(!activity&&C.fov===68,'Lens after mill')
}
tests.lostFeed=()=>{
 let t=tale('grist');t.stage=3
 enter('mill');advance(.384);lean();hearAll()
 const a=activity
 touchItem('flour',2.104*sackTempo)
 keys.KeyA=true;advance(8.719,.055);keys={}
 check(!a.grinding().running&&!t.portion&&t.attempts===1,'Stone stalled')
 hearAll()
 check(lineHistory.has('grTorn')&&t.shut&&sluiceFlow.value===0,'Sack after stop')
 const angle=watermill.wheel.rotation.x
 advance(.496)
 check(angle===watermill.wheel.rotation.x,'Wheel turning with no water')
 touchItem('flour',2.818*sackTempo)
 a.hint();advance(3.332)
 check(a.grinding().pass===1&&a.grinding().done>.17&&!t.shut&&sluiceFlow.value>.95&&angle!==watermill.wheel.rotation.x,'Mill restarted')
 stand()
 check(!activity&&t.rest>=.17&&!a.grinding().pass,'No gripping after exit')
}


function snagTest(withPole){
 let t=tale('grist');t.stage=1
 journey.kits.line=withPole
 travelTo(raceX+3.541,sluiceZ)
 advance(.12);beginBench(climbGate);advance(1.1);hearAll()
 const a=climbGate.task
 function pointAt(i,f=.5){
    const [u,v,x,z]=windJam[i]
    const y=a.parts.find(p=>p.name==='pin'+i).at.y
    const p=new V(u+f*(x-u),y,v+f*(z-v))
    p.add(a.board.position).project(C)
    if(abs(p.x)>.98||abs(p.y)>.98)return false
    a.hand.set(p.x,p.y);benchHit(a)
    return a.hover?.name==='pin'+i
 }
 // Catch a blocked branch at an exposed end.
 let missed=false
 for(let i=1;i<7&&!missed;i++){
    if(pinsBranch(0,i)===-1)continue
    for(let j=1;j<17;j++){
       if(!pointAt(i,j/17))continue
       use();advance(.771);hearAll()
       check(!t.lifted&&t.mis&&lineHistory.has('grCatch'),'Moved a pinned branch')
       missed=true;break
    }
 }
 check(missed,'No blocked branch in reach')
 if(withPole){
    check(lineHistory.has('rackTurn')&&!lineHistory.has('rackLook'),'Long pole story')
    touchItem('pin10',.73)
 }else{
    check(lineHistory.has('rackLook')&&!lineHistory.has('rackTurn'),'Borrowed gear too early')
    keys.KeyE=true;touchItem('hook',.217)
    check(a.grip&&pointAt(10),'Did not pick up hook')
    advance(.25);keys={};advance(.67)
    check(a.grip&&lineHistory.has('rackHand'),'Released on branch')
    a.undo()
 }
 check(t.lifted===1024,'Did not move branch under cursor '+t.lifted)
 for(let i=9;i>5;i--)touchItem('pin'+i,.593)
 const mask=t.lifted
 stand()
 check(!activity&&C.fov===68,'Ladder lens')
 advance(.869);beginBench(climbGate);advance(1.34);hearAll()
 check(t.lifted===mask,'Branches returned')
 for(let i=5;i>=0;i--)touchItem('pin'+i,.552)
 hearAll()
 check(t.lifted===allBranches&&snagShade.every(v=>v.x>9),'Debris')
 a.hint();hearAll()
 touchItem('iron',.184)
 const gate=watermill.gate.position.y
 check(!watermill.b,'Gate jumped before hands')
 advance(1.56)
 check(watermill.b>.985&&watermill.gate.position.y>gate+.312,'Grip never lifted watergate')
 hearAll()
 check(!activity&&t.stage===2&&lineHistory.has('burrAll'),'Did not let the wheel go')
}
tests.takeHook=()=>snagTest(false)
tests.keepHook=()=>snagTest(true)


// The same point on the screw head must respond through a full squeeze,
// a slip and thirty separate presses. Slow-turning input may vary slightly
// by frame rate. Leaving the room should preserve both charge and yield.
tests.firstPress=()=>{
 const t=tale('apple')
 t.stage=2
 enter('orchard');advance(.38);lean();hearAll()
 touchItem('teeth');hearAll();touchItem('screw');hearAll();touchItem('jug');hearAll()
 check(['apDont','apOld2','apMug'].every(k=>lineHistory.has(k)),'Inspect press before filling')
 touchItem('basket',3.08)
 keys.KeyE=true;touchItem('handle',1.72);keys={};advance(.28)
 const floor=t.revolutions
 check(floor>.237&&floor<.466,'Partial crush '+floor)
 endActivity();leave();advance(.33);enter('orchard');advance(.51);lean();hearAll()
 check(floor===t.revolutions,'Crank reset on leaving')
 holding=true;touchItem('handle',6.13);holding=false;hearAll()
 check(t.load===3&&t.revolutions===1&&lineHistory.has('apSet'),'Waiting on tray')
 const a=activity,g=a.press
 touchItem('slide',.871)
 check(g.tray.tray.position.z>.23,'Must clear the uprights')
 advance(2.376);hearAll()
 check(lineHistory.has('apCrush')&&lineHistory.has('apSet2'),'Hear Elias')
 check(g.jug.jug.position.distanceTo(new V(.583,.002,.242))<.01,'Jug in place')
 keys.KeyE=true;touchItem('bar',1.08)
 check(g.leak>.2,'Pressure warning')
 advance(.399);keys={};advance(.132)
 check(!t.pressed&&g.pressure<.32,'Overload should not raise juice '+t.pressed)
 hearAll()
 check(lineHistory.has('apCreak'),'Too tight')
 const squeeze=(count,again=false)=>{
    for(let i=0;i<count&&t.stage===2;i++){
       let n=i===0?.814:.432
       holding=true;use();advance(n,.012);holding=false;advance(.84,.012)
    }
 }
 squeeze(6)
 const amount=t.pressed
 check(amount>.266&&amount<.872,'First juice '+amount)
 endActivity();leave();enter('orchard');advance(.396);lean();hearAll()
 check(abs(t.pressed-amount)<.01,'Saved cider')
 touchItem('bar',.15);squeeze(25,true);hearAll()
 check(t.stage===3&&lineHistory.has('apGate')&&lineHistory.has('apDrier'),'Spoken exit '+t.pressed)
 check(!activity,'Put the press down')
 const called=indoor.counter.task
 for(let root of [a.board,called.board]){
    let remains=false
    root.traverseVisible(node=>{if(node.material?.customProgramCacheKey?.()==='ordinary-grip')remains=true})
    check(!remains,'Ghost hand over the press')
 }
 return {scoop:floor,cider:amount}
}


function apiaryView(n){
 startSim()
 if(activity)endActivity()
 const t=tale('apple'),g=beeGrove,post=n>=9?1:0,p=g.spots[post]
 t.stage=4;t.picked=7
 t.flight={stage:2,lines:[[g.spots[0].u,g.spots[0].v,-222,188]]}
 const b=t.flight
 if(n===0){
   travelTo(-144.2,197.431,.051)
   advance(.211);g.skep(t,-1);advance(.623)
 }else if(n===12||n===13||n===14){
   travelTo(g.hollow.u,g.hollow.v+1.319,.051)
   advance(.222);g.hollow.inspect(t,b);advance(.621)
   if(n!==12){use();advance(n===13?.425:1.234)}
 }else if(n>=15){
   const {u,v}=g.stile
   travelTo(u+1.469,v+.527,HALF,-.33)
   advance(.368);attn(u,v+.591);advance(n===15?.363:n===16?1.15:1.461)
 }else{
   travelTo(p.u+.862,p.v+.171,HALF,-.5)
   advance(.231);g.stone(t,post);advance(.215)
   if(n!==1){
      use();advance([0,0,.63,1.4,2.71,2.85,3,2.47,3,2.05,2.986,3][n],.03)
      if([5,6,7,8,10,11].includes(n)){
        yaw=activity.target
        keys.KeyE=true;advance(n===5||n===10?.231:n===6?.506:1.421,.024);keys={}
      }
   }
 }
 hush();render()
 return {eye:C.position.toArray(),hover:activity?.kind,face:yaw,err:activity?.target-yaw,wing:activity?.wing?.clone().project(C).toArray()}
}


// Start from the yard of the old farm. No assignments to bearings,
// decision, phase or player position after the player has seen the skep.
function followBeeTest(mark,point){
 function walk(u,v,r){
   const from=[x,z]
   try{approach(u,v,r)}
   catch(e){throw Error('Bee walk from '+from+' to '+[u,v]+' failed. '+String(e))}
 }
 const t=tale('apple'),g=beeGrove
 Object.assign(t,{complete:true,stage:4,picked:7})
 const start=[-144.141,197.61,.014,-.31]
 travelTo(...start);advance(.49)
 attn(-144.19,196.339)
 check(activity?.kind==='hive','Expected skep')
 hearAll()
 check(lineHistory.has('beeTool'),'The sight was explained')
 stand()
 const b=t.flight
 function bearing(n,lose){
    const p=g.spots[n]
    walk(p.u+.93,p.v,.626)
    attn(p.u,p.v)
    const a=activity
    check(a?.kind==='sighting','Expected sight at '+n)
    hearAll();advance(1.428)
    if(lose){advance(8.126);check(!b.lines[n]&&a.turns>=1,'Lost the first return');a.hint()}
    let view=0,measured=false
    for(let j=0;j<1500&&activity===a;j++){
       const projected=a.wing.clone().project(C)
       const err=projected.x*(C.aspect>1?1:C.aspect)
       if(!a.endAt&&a.departing){
          if(abs(projected.x)<1&&abs(projected.y)<1)view++
          if(point){
             if(abs(err)>.036&&j%37===0)a.pointOut({clientX:(projected.x+1)*innerWidth*.5,clientY:(1-projected.y)*innerHeight*.5})
             holding=abs(err)<.06
          }else keys={KeyD:err>.017,KeyA:err<-.017,KeyE:abs(err)<.059}
       }else keys={}
       update(.023)
       if(a.steady>.632)measured=true
    }
    keys={};holding=false
    check(measured&&view>19&&b.lines[n]&&activity!==a,'Lost line '+[view,a.target,a.aim,a.steady,a.turns,measured])
    check(free(x,z),'Sight ended inside stump')
    hearAll()
 }
 bearing(0,!point)
 check(b.stage===1&&lineHistory.has('beeStump'),'Hear about second stone')
 const a=structuredClone(b.lines[0])
 bearing(1,false)
 check(a.join()==b.lines[0].join()&&b.stage===2&&lineHistory.has('beeCross'),'Dropped first pencil line')
 for(const [x1,y1,x2,y2]of b.lines){
   const det=(x2-x1)*(g.hollow.v-y1)-(y2-y1)*(g.hollow.u-x1)
   check(abs(det)<.01,'Bearing misses the tree')
 }
 const {u,v}=g.stile
 function cross(n){
    walk(u+n*1.45,v+.58,.52)
    attn(u,v+.59)
    check(activity?.kind==='stile','Could not step up')
    let lo=0
    for(let j=0;j<141&&activity;j++){update(.03);lo=Math.max(lo,C.position.y-height(C.position.x,C.position.z))}
    check(!activity&&(x-u)*n<0&&free(x,z)&&lo>1.86,'Could not step down '+[x,z,lo])
    hearAll()
 }
 cross(1)
 const tree=g.hollow
 function choose(leave){
   walk(tree.u,tree.v+1.334,.69)
   attn(tree.centre.x,tree.centre.z+.17)
   check(activity?.kind==='beeTree','Could not look inside')
   hearAll()
   if(leave)stand()
   else{use();advance(1.614)}
   hearAll()
   check(!activity&&b.stage===3,'The tree should be optional')
   check(dist(tree.u,tree.v)<2.618,'Leave on foot at the tree '+[x,z])
 }
 choose(!mark)
 check(!!b.marked===mark&&lineHistory.has(mark?'beeSign':'beeSecret'),'Reaction at the tree')
 cross(-1);walk(locals.honey.x,locals.honey.z,2.19);talk('honey')
 check(lineHistory.has(mark?'beeMind':'beeFool'),'The woman should remember')
 if(mark){
    cross(1);choose(false)
    check(!b.marked&&b.changed,'Could not reconsider')
    cross(-1);walk(locals.honey.x,locals.honey.z,2.19);talk('honey')
    check(lineHistory.has('beeClever'),'I should be able to tell her')
 }
 return {mark,bearings:b.lines}
}
tests.lineMark=()=>followBeeTest(true,true)
tests.lineStay=()=>followBeeTest(false,false)


// Follow the real contact ray, then a key or a screen position. A repeat
// with a different catch mustn't rewrite Peggy's first response.
function tryFan(shot=999,draw=false,style='help'){
 const f=sweepings,{u,v,y}=f
 if(activity)endActivity()
 inPrologue=false;phase=0;night=0
 journey.day=0;journey.session=104;journey.comments={}
 room='';keys={};holding=false;hush();startSim();ambientDue=time+37
 hideGround();light()
 travelTo(u,v+1.487,0,-.439);advance(.436)
 const interim=()=>{
   if(draw)render()
   return {...activity?.report?.(),line:voiceId,w:journey.comments.seedSpill,round:journey.comments.seedRounds}
 }
 if(!shot)return interim()
 const book=()=>attn(u,v+.052,.173,y+.111)
 book()
 let a=activity
 check(a?.kind==='flax','Could not take basket '+[a?.kind,phase,room,voiceId])
 hearAll()
 advance(.753)
 if(shot===1)return interim()
 const hold=()=>pressGameKey({code:'KeyE',preventDefault(){}})
 const dt=1/60
 let passes=[]
 for(let j=0;j<9&&a.state!=='clean';j++){
    if(style!=='random'){
       for(let k=0;k<500&&f.windAt(time+.856)<1.241;k++)update(dt)
    }
    hold()
    check(a.state==='drawing','Not drawing '+a.state)
    advance(.543,dt)
    if(shot===2)return interim()
    releaseGameKey('KeyE')
    advance(.159,dt)
    if(shot===3)return interim()
    for(let k=0;k<102&&a.state==='fall';k++){
       if(style==='help')keys.KeyD=k<9
       if(style==='none'||style==='return')keys.KeyA=k<6
       if(style==='mouse')benchCursor({clientX:innerWidth*.609,clientY:innerHeight*.673})
       update(dt)
       if(shot===4&&k===12||shot===5&&k===21||shot===6&&k===28)return interim()
    }
    keys={};advance(.57,dt)
    passes.push(a.report())
    if(shot===7)return interim()
    if(shot>=20&&shot<35&&j===shot-20)return interim()
    hearAll()
 }
 check(a.state==='clean','Not clean '+JSON.stringify(passes))
 if(shot===8)return interim()
 hold();releaseGameKey('KeyE')
 check(a.state==='tip','No pour '+a.state)
 advance(.611,dt)
 if(shot===9)return interim()
 advance(.247,dt)
 if(shot===10)return interim()
 advance(1.61,dt)
 check(!activity&&journey.comments.seedRounds===1,'No result '+[activity?.kind,journey.comments.seedRounds])
 if(shot===11)return interim()
 hearAll()
 check(lineHistory.has('flaxRace')||lineHistory.has('flaxPiece'),'No explanation '+[voiceId])
 const results={passes:passes.map(t=>[t.husk,t.spill]),...interim()}
 if(style==='none'||style==='return'){
    check(results.w>0&&lineHistory.has('flaxPiece'),'No spill under this hand')
    if(shot===12)return interim()
    if(style==='return'){
       let copy=JSON.parse(JSON.stringify(packWalk()))
       check(soundRecord(copy),'Invalid sweepings record')
       journey.comments.seedPending=0
       travelTo(-161.043,8.14)
       advance(.235);resumeWalk(copy);advance(2.65)
       check(journey.comments.seedPending===results.w,'Unexpected amount on cloth')
    }
    attn(u,v+.123,.198,y+.059)
    a=activity
    check(a?.kind==='corners','No gathering '+[a?.kind,journey.comments.seedPending])
    hearAll();advance(.532)
    if(shot===13)return interim()
    keys.KeyD=true;advance(.79,dt);keys={}
    if(shot===14)return interim()
    if(style==='return'){
       benchCursor({clientX:innerWidth*.132,clientY:innerHeight*.734})
       use()
    }else pressGameKey({code:'KeyA',preventDefault(){}})
    advance(.832,dt);keys={}
    check(lineHistory.has('sweepLift')||queue.includes('sweepLift'),'Missed the lift cue')
    if(shot===15)return interim()
    hearAll()
    hold();advance(.478,dt)
    if(shot===16)return interim()
    advance(.511,dt)
    if(shot===17)return interim()
    advance(.451,dt)
    if(shot===18)return interim()
    releaseGameKey('KeyE')
    advance(3.265,dt);hearAll()
    check(!activity&&!journey.comments.seedPending&&journey.comments.seedCollected===results.w,'Seed lost '+[activity?.kind,journey.comments.seedPending])
    results.gathered=journey.comments.seedCollected
 }else if(style==='help'||style==='mouse')check(!results.w&&lineHistory.has('flaxRace'),'Missed the clean catch '+results.w)
 return results
}
tests.cleanSeed=()=>tryFan(999,false,'help')
tests.noCatch=()=>tryFan(999,false,'none')
tests.strawAgain=()=>tryFan(999,false,'return')
tests.seedPointer=()=>tryFan(999,false,'mouse')

function layDownTest(){
 const f=sweepings
 const {w}=tryFan(13,false,'none')
 const arms=testHands.filter(p=>p.hand.parent===f.root)
 check(arms.length===2,'Missing hands '+arms.length)
 let seen=0,entries=0,speed=0,edge=10,lowest=100
 const last=[null,null],pt=new V()
 function watch(dt){
    update(dt)
    C.updateMatrixWorld(true)
    arms.forEach(({hand},i)=>{
       const was=last[i],now=hand.visible?hand.getWorldPosition(new V()):null
       if(was&&now)speed=Math.max(speed,was.distanceTo(now)/dt)
       if(!!was!==!!now){
          const ndc=pt.copy(now||was).project(C)
          edge=Math.min(edge,Math.max(abs(ndc.x),abs(ndc.y)))
          if(now)entries++
       }
       if(now){
          seen++
          lowest=Math.min(lowest,now.y-f.y)
       }
       last[i]=now
    })
 }
 function wait(span,hz){
    for(let i=0;i<Math.ceil(hz*span);i++)watch(1/hz)
 }
 const still=prefs.still
 for(let n=0;n<7;n++){
    const hz=[24,60,120][n%3]
    prefs.still=n%2===1
    if(n){
       attn(f.u,f.v+.123,.198,f.y+.059)
       check(activity?.kind==='corners','Missing cloth '+n)
       wait(.922,hz)
    }
    keys.KeyA=true;wait(n===0?.16:.738,hz);keys={}
    if(n>1){
       keys.KeyD=true;wait(.714,hz);keys={}
       if(n>2){
          activityKey('KeyE');keys.KeyE=true
          wait([.127,.334,.541,.87][n-3],hz);keys={}
       }
    }
    activityKey('Space')
    wait(2.423,hz)
    check(!activity&&!last[0]&&!last[1],'Still holding '+n)
    const c=journey.comments
    if(n<6)check(c.seedPending===w&&!c.seedCollected,'Lost or duplicated seed '+[n,w,c.seedPending])
    else check(!c.seedPending&&c.seedCollected===w,'Lost the pour '+c.seedCollected)
 }
 prefs.still=still
 check(entries===12&&edge>1.01&&speed<5.5&&lowest>-.019,'Cloth release '+[entries,edge,speed,lowest])
 return {entries,edge,speed,lowest,seen}
}
tests.layDown=layDownTest



// Ralph's chest. Stage numbers correspond to the saved state. Views above
// twelve keep playing the activity to inspect the same objects in motion.
function startRule(p,out=false,letters=false){
 const f=shortMeasure,{u,v,y}=f
 if(activity)endActivity()
 inPrologue=false;phase=0;night=0;room='';keys={};holding=false;hush();startSim()
 journey.day=0;journey.session=104;journey.comments={ruleAt:p,ruleOut:out,ruleInitials:letters,ruleUp:p===12}
 ambientDue=time+37
 hideGround();light()
 travelTo(u,v+1.475,0,-.479);f.display();advance(.427)
}
function seeRule(i){
 const f=shortMeasure,{u,v,y,post}=f
 startRule([14,15,16,17].includes(i)?0:i===18?4:i===19?5:i===20?11:i===21?12:i===22?10:i===23?7:i===24?3:i===25?8:i===26?6:i===27?1:i===28?11:i===29?7:i===30?7:i===31?5:i===32?0:Math.min(12,i),i===19||i===31,i===20||i===21||i===28)
 if(i===28){travelTo(u,v+1.48,.506,-.16);advance(.346);render();return}
 if(i===13){render();return}
 if(i===11||i===20||i===21)attn(post.x,post.z,.175,post.y)
 else attn(u,v+.067,.221,y+.063)
 check(activity?.kind==='bevel'||activity?.kind==='handbill','Look at the repair '+[activity?.kind,i,voiceId])
 const a=activity
 hearAll();advance(1.149)
 const tap=(tm=.8)=>{a.useKey();advance(tm)}
 if(i>=14&&i<18){
    tap()
    if(i>14)tap(1.84)
    if(i>15)tap(.97)
    if(i>16)tap(.97)
 }
 if(i===18)tap(1.644)
 if(i===19||i===24||i===27){keys.KeyD=true;advance(i===19?.641:i===27?.93:2.103);keys.KeyD=false}
 if(i===20)tap(.791)
 if(i===22){keys.KeyD=true;advance(.717);keys.KeyD=false}
 if(i===23||i===25){keys[i===23?'KeyE':'KeyW']=true;advance(i===23?2.768:.476);keys={}}
 if(i===26){tap();advance(.24)}
 if(i===29||i===30){keys.KeyE=true;advance(i===29?4.125:1.09);keys={}}
 if(i===31){keys.KeyD=true;advance(.362);keys={}}
 if(i===32){tap();tap(.466)}
 render()
 return a.report()
}

// Work both ways, from street contacts to the next morning. Use the camera
// ray on the same brass and wood a player sees, including the charcoal choice.
function repairBox(mouse=false,silent=false,restore=false){
 const w=shortMeasure,{u,v,y,g,post,b}=w
 startRule(0);const before=time
 const storyLines=new Set()
 let marks=0
 function settle(t=.86){
    if(silent)advance(t)
    else{advance(t);hearAll()}
    for(const id of lineHistory.keys())if((''+id).startsWith('rule'))storyLines.add(id)
 }
 const come=()=>{attn(u,v+.067,.222,y+.063);settle()}
 const r=()=>activity?.report?.()
 const progress=i=>check(r()?.p===i&&!r().turning,'At step '+i+' '+JSON.stringify(r()))
 const dt=.023
 function press(code='KeyE',t=.044){
    pressGameKey({code,preventDefault(){}});advance(t,dt);releaseGameKey(code);advance(.061,dt)
 }
 function use(){
    press();settle()
 }
 function pointer(X,Z,H){
    const p=new V(X,H??activity.workY,Z).add(w.root.position).project(C)
    check(abs(p.x)<1&&abs(p.y)<1,'Gesture outside frame '+sizes([X,Z,p.x,p.y,r().p]))
    benchCursor({clientX:innerWidth*(p.x+1)*.5,clientY:innerHeight*(1-p.y)*.5})
 }
 function follow(name,X,Z,a=X,k=Z,t=.53,n=8){
    pointer(X,Z)
    check(r()?.hover===name,'Aim for '+name+' '+JSON.stringify(r()))
    check(!!action,'Click '+name)
    holding=true;action();advance(.095,dt)
    for(let i=1;i<=n;i++){
       pointer(X+(a-X)*i/n,Z+(k-Z)*i/n)
       advance(t/n,dt)
    }
    holding=false;advance(.086,dt)
    settle(.773)
 }
 function click(name,X,Z){
    pointer(X,Z);check(r()?.hover===name,'Touch '+name+' '+JSON.stringify(r()))
    action();settle()
 }
 journey.witness=mouse?'cox':'seaman'
 if(!silent)journey.comments.seedTalk=true
 come();progress(0)
 if(!silent){
    for(let i=0;i<6;i++){
       if(mouse&&i===1)follow('newsprint',-.031,-.008,.078,-.008,.94,22)
       else if(mouse)click('newsprint',i<2?0:i===2?.119:i===3?0:-.119,-.008)
       else use()
       if(i===1)settle(1.46)
    }
 }else{press('KeyC');settle()}
 progress(1)
 if(mouse)follow('blade',-.034,-.006,.183,.004,.816,18)
 else {press('KeyD',1.713);use()}
 settle(1.382);progress(2)
 use();progress(2)
 if(mouse)follow('pin',-.061,.133,-.083,.133)
 else{press('KeyA',.705);use()}
 settle();progress(3)
 if(mouse){
    for(let i=0;i<4&&r().p===3;i++)
       follow('inches',-.145+i*.073,.152,-.065+i*.073,.152,.62)
 }else press('KeyD',3.873)
 settle(1.45);progress(4)
 if(mouse)click('stamp',-.114,.135)
 else use()
 settle(1.26);check(r().rotating===1,'Turn it')
 if(mouse)click('stamp',-.148,.134)
 else use()
 settle(1.26);progress(5)
 if(mouse)click('chest',-.013,-.099)
 else use()
 settle(1.25);check(r().gotOld,'Remove short piece')
 if(restore){
    const record=JSON.parse(JSON.stringify(packWalk()))
    endActivity();resumeWalk(record);advance(.79);come()
    check(r().gotOld&&r().p===5&&!b.small.position.equals(new V()),'Moved wood restored')
 }
 use();progress(5)
 if(mouse)follow('chest',.07,-.14,.111,-.171)
 else{
    for(let j=0;j<44&&r().error>.012;j++)press('KeyD',.037)
    use()
 }
 settle(1.91);progress(6)
 use();progress(6)
 if(mouse)follow('blank',.017,.103,-.0103,.103)
 else{
    for(let j=0;j<41&&r().shift>.0014;j++)press('KeyA',.059)
    use()
 }
 settle(1.206);progress(7)
 if(mouse)follow('awl',.158,.023,.173,.131)
 else press('KeyE',2.043)
 settle(5.1);progress(8)
 if(mouse)follow('board',-.003,.073,-.005,-.124)
 else press('KeyW',1.391)
 settle(.52);progress(9)
 for(let side of [-1,1,-1,1]){
    if(mouse)click(side<0?'tapLeft':'tapRight',side*.081,-.104)
    else press(side<0?'KeyA':'KeyD',.436)
 }
 settle(1.78);progress(10)
 if(mouse){
    pointer(.157,.032);check(r().hover==='charcoal','The charcoal')
    holding=true;action();advance(.132)
    for(let t of [.035,-.023,.037,-.028,.051,-.05,.052,-.017,.033,-.023]){
       pointer(t,.027);advance(.116,dt)
    }
    holding=false;settle()
    check(r().dark===1,'Rub '+r().dark)
    click('notice',-.039,.023)
 }else use()
 settle(1.243)
 check(!activity&&w.progress()===11,'Take the notice '+JSON.stringify(r()))
 attn(post.x,post.z,.174,post.y)
 settle()
 check(activity?.kind==='handbill','Ready to nail')
 use();settle(3.01)
 const c=journey.comments
 check(w.progress()===12&&!!c.ruleInitials===mouse&&c.ruleUp&&!activity,'Hang it '+[w.progress(),c.ruleUp,c.ruleInitials])
 journey.day++
 advance(.536)
 attn(g.x,g.z,.231,g.group.position.y+1.394)
 settle()
 check(c.ruleNews&&(silent||storyLines.has(mouse?'ruleAsk2':'ruleNo')),'Different claimants '+[c.ruleNews,voiceId,Array.from(storyLines).slice(-4)])
 if(!silent)for(const k of ['rulePeg','ruleHorse2','ruleLord','ruleCourt','ruleFoot','ruleMark','ruleWell',mouse?'ruleOar':'ruleFriend','ruleOdd']){
    check(storyLines.has(k),'Did not hear '+k)
 }
 return {seconds:Math.round(time-before),initials:!!c.ruleInitials,lines:storyLines.size}
}
tests.boxRule=()=>repairBox(false,false,true)
tests.impression=()=>repairBox(true)
tests.pinRush=()=>repairBox(false,true)

// In the street next to the rack, including before the player has spoken.
function showStaves(x0=0,z0=1.726,angle=0,look=-.449,clock=.753){
 if(activity)endActivity()
 inPrologue=false;phase=0;night=0;room='';keys={};holding=false;hush();startSim()
 journey.day=0;journey.session=104;journey.comments={}
 ambientDue=time+41;hideGround();light()
 const {u,v}=cooperYard
 travelTo(u+x0,v+z0,angle,look)
 advance(clock,.0312)
}
function seeBubbles(def){
 const [x0,z0,angle,look,clock]=def.split(':').map(Number)
 showStaves(x0,z0,angle,look,clock)
 render()
 const f=cooperYard,p=f.g,d=f.davy
 return {x,z,y:p.group.position.y-f.y,boy:d.group.position.y-f.y,
   bubbles:f.soap.bubbles.filter(q=>q.mesh.visible).map(b=>sizes(b.p.toArray()))}
}

function oakStart(c={}){
 showStaves(0,1.864,.18,-.48,.656)
 const {u,y,v}=cooperYard
 Object.assign(journey.comments,c)
 attn(u-.33,v+.041,.131,y+.094)
 check(activity?.kind==='oak','At cooper yard '+[activity?.kind,voiceId])
 advance(1.397,.03)
}
function oakView(i){
 oakStart(i>=15?{kegDone:true,kegTrials:7}:i>=10?{kegPick:true,kegTrials:7}:i>=7?{kegTrials:7}:{})
 const a=activity
 const tap=(t,down=false)=>{keys.KeyE=down;a.useKey();advance(t,.023)}
 if(i>=15){
    a.hand.set(-.63,.174);a.onAim()
    advance(1.262,.026)
    if(i>=16)tap(.926,true)
    if(i>16){keys.KeyE=false;advance(i===17?.679:1.629,.025)}
 }else if(i>=10){
    if(i>=11)a.key('KeyA')
    if(i>=12)tap(i===12?.993:i===13?3.363:6.431)
 }else if(i>=7){
    if(i===9)a.key('KeyD')
    if(i>7)tap(1.055)
 }else if(i>0){
    if(i===6)a.key('KeyD')
    tap(.947)
    if(i>=2&&i<=5){
       tap(i===2?.652:1.965)
       if(i>=4)tap(.874,true)
       if(i===5){keys.KeyE=false;advance(.557,.026)}
    }
 }
 render()
 return a.report()
}

// Try three end-grains, two bad guesses and both outcomes. A return on
// the next market day checks the blocked sale and the cap on its post.
function kegTest(mouse=false,quick=false,offer=mouse){
 const w=cooperYard,{u,v,y,g,davy}=w
 oakStart()
 const c=journey.comments,t0=time
 const heard=id=>lineHistory.has(id)
 const r=()=>activity?.report?.()
 const is=m=>check(r()?.mode===m,'Expected '+m+' '+JSON.stringify(r()))
 const dt=.023
 const key=(code='KeyE',tm=.038)=>{
    pressGameKey({code,preventDefault(){}});advance(tm,dt)
    releaseGameKey(code);advance(.045,dt)
 }
 function point(p){
    const k=p.clone().add(w.root.position).project(C)
    check(Math.max(abs(k.x),abs(k.y))<1,'Can see it '+JSON.stringify([p,k]))
    benchCursor({clientX:innerWidth*(k.x+1)*.5,clientY:innerHeight*(1-k.y)*.5})
 }
 function click(tm=.046){
    check(action,'Live gesture '+JSON.stringify(r()))
    holding=true;use();advance(tm,dt);holding=false;advance(.035,dt)
 }
 const doIt=t=>mouse?click(t):key('KeyE',t)
 function select(n){
    const m=r().mode
    if(mouse){
       if(m==='choice')point(n?w.a.short[0].position:w.a.button.position)
       else point(new V(-.528+n*.189,m==='rack'?.086:.067,m==='rack'?.298:-.064))
       const h=m==='choice'?n?'plain':'brass':(m==='rack'?'try':'long')+n
       check(r().hover===h,'Touch '+h+' '+JSON.stringify(r()))
    }else{
       if(m==='choice')key(n?'KeyD':'KeyA')
       else{
          for(let i=0;i<4&&r().slot!==n;i++)key('KeyD')
          check(r().slot===n,'Slide over to '+n+' '+JSON.stringify(r()))
       }
    }
    doIt()
 }
 function settle(t=1){
    advance(t,dt)
    if(!quick)hearAll()
 }
 const come=()=>{attn(u-.331,v+.041,.126,y+.102);advance(1.517,dt)}
 settle()
 for(let i=0;i<3;i++){
   is('rack')
   select(i);settle(.923);is('hold')
   doIt();settle(1.648);is('ready')
   if(i===0&&!quick){
      doIt(.042);settle();is('ready')
      doIt(1.919);settle(1.15);is('ready')
      check(heard('oaBurst3')&&heard('oaEarly'),'Failed breaths')
   }
   doIt(i===1?.616:.786)
   if(i===0&&mouse&&!quick){
      advance(.183,dt)
      const b=w.soap.bubbles.find(f=>f.mesh.visible&&f.from)
      check(b,'Bubble');point(b.p);click()
      check(!b.mesh.visible&&r().touch,'Pop it')
   }
   settle(4.105)
   check((c.kegTrials&(1<<[0,2,1][i]))!==0,'Blow through '+i+' '+JSON.stringify(r()))
   if(i===0&&!quick){endActivity();advance(.638);come();is('rack')}
 }
 is('judge')
 if(!quick)for(const i of [0,2]){
   select(i)
   advance(1.038);is('study')
   doIt()
   settle(1.018);is('judge')
 }
 select(1)
 advance(.949);is('study')
 doIt();settle(2.215);is('choice')
 if(!quick){
   check(heard('oaBad')&&heard('oaSap3')&&heard('oaInside3'),'Pores')
   endActivity();advance(.628);come();is('choice')
 }
 select(offer?0:1)
 check(c.kegDone&&!!c.kegPaid===offer,'Trade '+JSON.stringify(r()))
 advance(1.026);hearAll();advance(3.265)
 check(!activity&&heard(offer?'oaHalf3':'oaQuiet3'),'Done '+JSON.stringify(r()))
 if(quick)return [time-t0,c.kegDone]
 journey.day++
 advance(.757)
 function talkTo(f){
   attn(f.x,f.z,.142,f.group.position.y+f.h*.771);hearAll()
 }
 if(offer){talkTo(g);check(heard('oaTrade2'),'He remembers')}
 talkTo(g);talkTo(g);check(heard('oaStory7'),'Cane')
 talkTo(davy)
 come();is('ready')
 // Deliberately hit the post too low, then clear the cap.
 for(let n=0;n<5&&!c.kegFly;n++){
    const x=-.63,y=n===0?-.787:.218
    benchCursor({clientX:innerWidth*(x+1)*.5,clientY:innerHeight*(1-y)*.5})
    advance(.821,dt)
    is('ready')
    doIt(.94);advance(4.684,dt)
    if(n===0)check(!c.kegFly,'No credit for hitting the wood')
 }
 check(c.kegFly,'Over the post '+JSON.stringify(r()))
 hearAll();endActivity()
 return [time-t0,c.kegPaid,c.kegFly]
}
tests.hogshead=()=>kegTest()
tests.hogsheadTap=()=>kegTest(true)
tests.hogsheadBack=()=>kegTest(true,false,false)
tests.hogsheadOffer=()=>kegTest(false,false,true)
tests.hogsheadRush=()=>kegTest(false,true)

// Check the wide view that immediately follows a close view. A sleeve can
// be out of frame at the table and reach the ceiling a frame later.
tests.clearBenches=()=>{
 if(activity)endActivity()
 if(room)leave()
 let benches=0,exits=0,hands=0,interiors=0
 const isHand=o=>testHands.some(f=>f.hand===o)
 function clear(b,when){
    const seen=[]
    b.work.traverseVisible(o=>{if(isHand(o))seen.push(o)})
    check(!seen.length,'Hand left behind at '+room+' '+when)
    exits++
 }
 for(const kind of Object.keys(trades)){
    enter(kind);hush()
    interiors++
    const b=indoor.counter
    if(kind==='wash'){
       check(!b?.task,'Unexpected indoor laundry task')
       leave();hush()
       continue
    }
    check(b?.work&&b.task,'Missing bench '+kind)
    beginBench(b);advance(.354);hush()
    stand()
    clear(b,'on standing')
    b.work.traverse(o=>{if(workHands.has(o))hands++})
    benches++
    leave();hush()
 }
 check(interiors===19&&benches===18&&hands>=45,'Incomplete counter inspection '+[benches,hands])
 const t=tale('apple')
 t.stage=4;t.uncovered=2
 enter('homeFarm');hush()
 const b=indoor.counter
 let interruptions=0
 for(const mode of ['ours','theirs','finish']){
    t.complete=false;t.bees=true
    beginBench(b);hush();advance(.24)
    touchItem('claim2',mode==='ours'?.406:1.473)
    const isOurs=mode==='ours'
    if(!isOurs){hush();speech('apTrees');advance(.38,.02)}
    let raised=false
    b.work.traverseVisible(o=>{
       if(isHand(o)&&!!o.userData.skinTone!==isOurs)raised=true
    })
    check(raised,'Expected pointing hand '+mode)
    if(mode==='finish'){
       advance(3.54,.02)
       check(!activity,'Farm table did not release')
    }else{stand();interruptions++}
    clear(b,mode)
    hush()
    beginBench(b);advance(.11);clear(b,'on return')
    stand();hush()
 }
 leave()
 return {interiors,benches,exits,hands,interruptions}
}
