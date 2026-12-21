function interact(i = 0) {
  update(0.001);
  let p = contacts[i]?.p;
  if (p) {
    yaw = Math.atan2(x - p.x, z - p.z);
    pitch = Math.atan2(p.y - C.position.y, dist(p.x, p.z));
    update(0.001);
    if (!action) throw Error("no contact " + [room, x, z, p.x, p.y, p.z]);
  }
  use();
}
function flee() {
  if (room !== "home") throw Error("missing supper");
  go(-1, 1.64);
  update(0.05);
  interact();

  go(0.6, 1.64);
  toggleDive();
  go(4.08, 1.37);
  go(4.08, 0.55);
  update(0.05);
  interact();
}
window.loaded = () => Object.keys(figures).length === Object.keys(CAST).length && Object.values(maps).every(m=>m.image?.complete);
window.look = (k) => {
  if(k.startsWith("visitStone:"))return liftedLatch(k.slice(11))
  if(k.startsWith("guest:"))return leafShot(k.slice(6))
  if(k.startsWith("uprise:"))return stepVisit(k.slice(7))
  if(k.startsWith("windKey:"))return windingView(k.slice(8))
  if(k.startsWith("withGlass:")){
    Object.assign(silverStory(),{glass:2,where:'wall',tested:false})
    return seeStone(k.slice(10))
  }
  if(k.startsWith('peg:'))return fiddleShot(k.slice(4))
  if(k.startsWith('cot:'))return draftShot(k.slice(4))
  if(k.startsWith('housepair:'))return afterShutter(k.slice(10))
  if(k.startsWith("slats:"))return windowLeaf(k.slice(6))
  if(k.startsWith("frame:"))return missingFlight(k.slice(6))
  if(k.startsWith("duty:"))return dutySight(k.slice(5))
  if(k.startsWith("lean:"))return belowLamp(k.slice(5))
  if(k.startsWith("sill:"))return sillTestView(k.slice(5))
  if(k.startsWith("kept:"))return keptView(k.slice(5))
  if(k.startsWith("losses:"))return accountView(k.slice(7))
  if(k.startsWith("ceramic:"))return tileView(k.slice(8))
  if(k.startsWith("medal:"))return paperView(k.slice(6))
  if(k.startsWith("cab:"))return greenView(k.slice(4))
  if(k.startsWith("glass:"))return throughGlass(k.slice(6))
  if(k.startsWith("case:"))return seeStone(k.slice(5))
  if(k.startsWith('viewOut:')){
    const [,place,side,offset=0,dist=1.23,alt=1.513]=k.split(':')
    $('overlay').style.display=$('tools').style.display='none'
    enter(place)
    hush()
    x=(4.72-dist)*side;z=+offset
    pitch=-.033;yaw=-side*HALF
    C.position.set(x,+alt,z);C.rotation.set(pitch,yaw,0)
    C.fov=57;C.updateProjectionMatrix()
    render()
    return [place,side]
  }
  if(k.startsWith("bees:"))return apiaryView(+k.slice(5))
  if(k.startsWith("rays:"))return bucketCamera(k.slice(5))
  if(k.startsWith('draw:'))return wellCamera(k.slice(5))
  if(k.startsWith('western:'))return visitWindow(k.slice(8))
  if(k.startsWith('street:'))return roadStreet(k.slice(7))
  if(k.startsWith('eights:'))return tobyScene(k.slice(7))
  if(k.startsWith('liner'))return tryFan(+k.slice(5),true,'none')
  if(k.startsWith('oak'))return oakView(+k.slice(3))
  if(k.startsWith('casks:'))return seeBubbles(k.slice(6))
  if(k.startsWith('bevel'))return seeRule(+k.slice(5))
  if(k.startsWith('winnow'))return tryFan(+k.slice(6),true)
  if(k.startsWith('barrow:'))return streetLoad(k.slice(7))
  if(k.startsWith('stock:'))return doorScene(k.slice(6))
  if(k.startsWith('shoat:'))return pigShow(k.slice(6))
  if(k.startsWith('hog:'))return hogView(k.slice(4))
  if(k.startsWith('knot:'))return corkFrame(k.slice(5))
  if(k.startsWith('tabby:'))return catFrame(k.slice(6))
  if(k.startsWith('shell:'))return tossFrame(k.slice(6))
  if(k.startsWith('oyster:'))return atTheCart(k.slice(7))
  if(k.startsWith('rivet:'))return stockReach(k.slice(6))
  if(k.startsWith('strain-'))return eyeLine(k.slice(7))
  if(k.startsWith('tiller:'))return tillerAim(k.slice(7))
  if(k.startsWith('linen:'))return foldAway(k.slice(6))
  if(k.startsWith('palms:'))return measureHyde(k.slice(6))
  if(k.startsWith('stalks:'))return takeStalks(k.slice(7))
  if(k.startsWith('pan:'))return panShot(k.slice(4))
  if(k.startsWith('rain:'))return showerAt(k.slice(5))
  if(k.startsWith('yard:'))return yardStudy(k.slice(5))
  if(k.startsWith('rack:'))return tryPorch(k.slice(5))
  if(k.startsWith('clothes:'))return laundryFrame(k.slice(8))
  if(k.startsWith('lawn:'))return linenStudy(k.slice(5))
  if(k.startsWith('puppy:'))return meetCur(k.slice(6))
  if(k.startsWith('curry:'))return brushStudy(k.slice(6))
  if(k.startsWith('trying:'))return tryingLens(k.slice(7))
  if(k.startsWith('round:'))return frontStudy(k.slice(6))
  if(k.startsWith('cloth:'))return surfaceView(k.slice(6))
  if(k.startsWith('knock:'))return knockLens(k.slice(6))
  if(k.startsWith('fil:'))return filingsLens(k.slice(4))
  if(k.startsWith('busy:'))return workLens(k.slice(5))
  started = true;
  paused = false;
  initSound();
  $("overlay").style.display = "none";
  room = "";
  phase = 0;
  night = 0;
  if(k.startsWith('pane-')){
    const [key,i,t]=k.slice(5).split(':')
    if(activity)endActivity()
    journey.comments={};hush();$('tools').style.display='none'
    return paneAction(key,+i,+t)
  }
  if(k.startsWith('latch-'))return studyThumb(...k.slice(6).split(':'))
  if(k.startsWith('shutter-'))return seeShutter(...k.slice(8).split(':').map(Number))
  if(k.startsWith('shop-'))return shopScene(...k.slice(5).split(':'))
  if(k.startsWith('fitting-'))return fittingStand(k.slice(8))
  if(k.startsWith('cider-'))return ciderStudy(...k.slice(6).split(':').map(Number))
  if(k.startsWith('grate-')){
     const [what,when]=k.slice(6).split(':')
     return deliverLoaf(what!=='both',what,+when||.548)
  }
  if(k.startsWith('column'))return roadFile(+k.slice(6))
  if(k.startsWith('candle-'))return byCandle(k.slice(7))
  if(k.startsWith('specimen'))return newsPair(+k.slice(8))
  if(k.startsWith('entry-'))return atTheLedger(k.slice(6),true)
  if(k.startsWith('earth-'))return bankContact(k.slice(6))
  if(k.startsWith('postmark'))return checkPost(k.slice(8),true)
  if(k.startsWith('mapford')){
    const n=+k.slice(7)
    if(n<4){
       room='';phase=0;night=.233;journey.day=2;light();hideGround();chart=true
       watchedAt(n===2?13:n===3?14:4+n)
    }else {
       studied=4;riverPosition(ford(-38),-38,44);yaw=.642;pitch=-.178;chart=true;update(.025);render()
    }
    showChart()
    return [chart,studied]
  }
  if(k.startsWith('rowview-'))return oarView(k.slice(8))
  if(k.startsWith('handview-'))return handView(k.slice(9))
  if(k.startsWith('bankview-'))return bankView(k.slice(9))
  if(k.startsWith('eddies-')){
     const [t,frames,span,...point]=k.slice(7).split(':').map(Number)
     const before=time
     time=t
     sea=.117
     water.material.uniforms.t.value=time
     steadyView.enabled(!!frames)
     window.viewAt(point)
     for(let j=0;j<frames;j++){
        time+=span
        water.material.uniforms.t.value=time
        render()
     }
     time=before
     return [t,frames,span,C.position.y]
  }
  if(k.startsWith('morrow-'))return customersLens(k.slice(7))
  if(k.startsWith('ways-'))return waysLens(k.slice(5))
  if(k.startsWith('plates-'))return expressionPlate(k.slice(7))
  if(k.startsWith('stride-'))return strideStudy(k.slice(7))
  if(k.startsWith('sweep-')){
    const [on,count,rate,dy,...args]=k.slice(6).split(':').map(Number)
    steadyView.enabled(!!on)
    window.viewAt(args)
    let {x:X,y:Y,z:Z}=C.position
    let y0=yaw
    for(let i=count;i>=0;i--){
      C.position.set(X-i*rate,Y,Z)
      C.rotation.set(pitch,y0+dy*i,0)
      render()
    }
    return [steadyView.sample,frame.width,windowInfo.calls,windowInfo.triangles]
  }
  if(k.startsWith('taa-')){
    const [on,count,...args]=k.slice(4).split(':').map(Number)
    steadyView.enabled(!!on)
    window.viewAt(args)
    for(let n=0;n<count;n++)render()
    return [steadyView.sample,frame.width,windowInfo.calls,windowInfo.triangles]
  }
  if(k.startsWith('rive-'))return rivingStudy(k.slice(5))
  if(k.startsWith('mates-'))return lookForMate(k.slice(6))
  if(k.startsWith('ration-'))return hardBreadLens(k.slice(7))
  if(k.startsWith('hook-'))return firstWatchLens(k.slice(5))
  if(k.startsWith('sack-'))return lockerLens(k.slice(5))
  if(k.startsWith('hazel-'))return caughtAtLunch(k.slice(6))
  if(k.startsWith('shell-'))return shellLens(k.slice(6))
  if(k.startsWith('gable-'))return yardLens(k.slice(6))
  if(k.startsWith('beam-')){
    let [kind,when]=k.slice(5).split(':').map(Number)
    return tryCrossBeam(kind,when)
  }
  if(k.startsWith('forks-'))return shotOfFork(k.slice(6))
  if(k.startsWith('roost-'))return seeFlock(k.slice(6))
  if(k.startsWith('sprat-'))return seeSprat(+k.slice(6))
  if(k.startsWith('hound-'))return dayDogLook(k.slice(6))
  if(k.startsWith('hide-'))return showThorns(k.slice(5))
  if(k.startsWith('bridge-'))return concealInWheels(1,+k.slice(7))
  if(k.startsWith('quays-'))return showStage(k)
  if(k.startsWith('wake-'))return showStrait(k)
  if(k.startsWith('cord-'))return showPainter(k)
  if(k.startsWith('cup-')||k.startsWith('rest-')){
    if(activity)endActivity()
    const [n,h=0,xx=-.337,zz=1.527,fx,fy,fz,tx,ty,tz,fov]=k.slice(k.indexOf('-')+1).split(':').map(Number)
    phase=4;enterTogether();hush();x=xx;z=zz
    const a=indoor.scene.userData.reunion
    advance(1.621)
    if(k.startsWith('rest-')){
       setDown(a)
       hush()
       if(h>0)speech('homeSeat','homeLast','homeKeep')
       advance(Math.max(.01,n),.033)
    }else{
       if(h===1){
          journey.coda=2
          a.dose(0,.036,0,0)
          attn(.95,-1.202)
       }else if(n>=0)attn(.061,.119)
       advance(Math.max(.01,n),.032)
    }
    if(fx!=null){
       C.position.set(fx,fy,fz);C.lookAt(tx,ty,tz);C.fov=fov||53;C.updateProjectionMatrix()
    }
    $('tools').style.display='none'
    render()
    return [journey.coda,voiceId,sizes(a.mug.position.toArray()),sizes(a.steps[0].o.position.toArray())]
  }
  if(k.startsWith('pass-')){
    if(activity)endActivity()
    const [n,h,xx,yy,zz,tx,ty,tz,fov]=k.slice(5).split(':').map(Number)
    arrived();hush()
    let a=indoor.scene.userData.official
    if(n>=0){
       advance(.09);attn(-.142,-1.099)
       advance(n)
    }
    if(h!=null&&h>=0){
       hearAll()
       go(.1,.714)
       attn(a.paper.position.x,a.paper.position.z)
       advance(h)
    }
    update(.011)
    if(xx!=null){
       C.position.set(xx,yy,zz);C.lookAt(tx,ty,tz)
       C.fov=fov||42;C.updateProjectionMatrix()
    }
    $('tools').style.display='none'
    render()
    return [reply,voiceId,+(time-(a.inkTime??time)).toFixed(2),sizes(a.quill.position.toArray())]
  }
  if(k.startsWith('hall-')){
    phase=4;arriveAtHall();hush()
    let [n,theta=0,offset=0]=k.slice(5).split(':').map(Number)
    if(n<0){
       if(n===-2)yaw=PI
       if(n===-3){z=6.849;yaw=-1.243}
    }else{
       z=4.804;x=offset;yaw=theta
       if(n>0){doorKnock(indoor.scene.userData.reunion.lobby);advance(n)}
    }
    update(.016)
    const a=indoor.scene.userData.reunion,l=a.lobby
    const extra=k.slice(5).split(':').map(Number)
    if(extra.length>3){
       const [,,,xx,h,v,tx,ty,tz,fov]=extra
       C.position.set(xx,h,v)
       C.lookAt(new V(tx,ty,tz))
       C.fov=fov||46;C.updateProjectionMatrix()
    }
    $('tools').style.display='none'
    render()
    return [voiceId,reply,+(time-l.pull).toFixed(2),sizes(a.steps[0].o.position.toArray())]
  }
  if(k.startsWith('mudMark')){
     const n=+k.slice(7),day=n>=6?2:0
     const u=38,v=34
     journey.day=day
     tread.wipe()
     const who={}
     for(let j=-6;j<23;j++){
       const xLeft=u+.188*sin(j*.31)+(j%2?.107:-.107)
       tread.record(who,xLeft,v+.616*j,PI+.05*sin(j*.721),.224,.367,1,.994)
       tread.record(who,u+.856+cos(j*PI)*.178,v+.581*j+.254,PI+.1,.224,.367,2,.846)
       for(let s of [1,-1])tread.record(who,u+.856+s*.706,v+.594*j,PI,.133,.648,3,.686)
     }
     const a=n%6
     return window.viewAt([u+.172,v+(a===5?4:1.96),u+.236,v,[-.331,-.55,-.79,-1.057,-1.26,-.227][a],0,a>2&&a!==5?.936:1.626,day])
  }
  if(k.startsWith('shoal'))return soundingView(+k.slice(5))
  if(k.startsWith('ivroom')){
     let n=+k.slice(6)
     if(activity)endActivity()
     delete threads.barlow
     waterCup=helped=coatWon=false
     enter("tavern")
     const t=tale('barlow')
     if(n===1){x=2.61;z=.478;pitch=-.219}
     if(n===2){x=-2.042;z=-1.769;pitch=-.033}
     if(n===3){x=-.227;z=2.107;pitch=-.172;yaw=.804}
     if(n>=4&&n<=7){
        x=2.614;z=.358;pitch=-.159;update(.09);t.limits=1
        hush();serveWater()
        advance([.843,1.637,3.813,5.118][n-4],.03)
     }
     if(n>=8){
        x=-1.716;z=1.791;yaw=0;pitch=-.291;update(.21)
        startBarlow();advance(1.6)
        if(n>=9){
          t.scores=[12,9];t.pot=7
          hush();advance(4.951)
        }
        let a=activity,o=indoor.scene.userData.ordinary
        if(n>=10&&n<=12){use();advance([.209,.418,1.594][n-10],.016)}
        if(n>=23){
           t.opp=1;t.visited=true
           tossToTray(a,t,o,true)
           advance([.163,.255,.328,.516,.778][n-23],.013)
        }
        if(n>=13&&n<23){
           onCane(a,t,o)
           advance(1.387)
           if(n!==20)putCupOver(a,t,o)
           let beats=[.359,.854,2.245,3.12,4.99,6.89,15.6,6.482,34.845,55.521]
           advance(beats[n-13],.048)
        }
     }
     $('tools').style.display='none';update(.022);render()
     return [activity?.anim,t.scores,voiceId,time]
  }
  if(k.startsWith('knuckle')){
     if(activity)endActivity()
     const i=+k.slice(7),p=wim.pod,front=i<3||i>=9
     const s=i>=6?1:-1
     let a=58+s*p.b.w*.5
     const u=front?a-s*.313:a+s*.015,v=front?p.z+.086:p.z+1.111
     let atX=a+s*(front?-.38:1.112),atZ=front?p.z-1.392:p.z+.758
     journey.comments.stoopBoard=true
     travelTo(atX,atZ,Math.atan2(atX-u,atZ-v),-.133)
     update(.065)
     if(i%3!==0){
       attn(u,v)
       advance(i%3===1?.298:.345,.01)
     }
     $('tools').style.display='none';hush();light();render()
     return [activity?.kind,p.b.y,atX,atZ]
  }
  if (k.startsWith('coin')) {
    const shot=+k.slice(4)
    if(activity)endActivity()
    delete threads.pitch
    travelTo(6,122.47,PI,-.162)
    update(.042);hush()
    if(shot>0){
       startPitch()
       advance([0,.9,2.911,3.384,4.34,4.81,5.36,5.35,5.35,5.35,5.35][shot]||5.2,.034)
       if(shot===5||shot===6||shot===7){keys.KeyE=true;use();advance(shot===6?1.13:.476,.016)}
       if(shot===7){keys.KeyE=false;advance(.131,.019)}
       if(shot>=8){
          activity.anim='end';activity.until=0;inspectCounter();advance(1.756)
          if(shot>8){use();advance(shot===9?.416:.994)}
       }
    }
    $('tools').style.display='none';hush();light();render()
    return [activity?.anim,activity?.angle,activity?.list.map(p=>stakeAt(p))]
  }
  if(k.startsWith('scow-')){
    const [day,t,a,b,u,v,lens,h,mm]=k.slice(5).split(':').map(Number)
    journey.day=day;journey.session=18;sea=[.306,.223,-.038][day];night=[0,.076,.16][day]
    travelTo(a,b,Math.atan2(a-u,b-v),lens)
    C.position.set(a,underfoot(a,b)+h,b)
    eye=C.position.y
    C.rotation.set(lens,yaw,0);C.fov=mm||68;C.updateProjectionMatrix()
    water.position.y=sea
    passage.day=day;passage.clock=t;passage.elapsed=t;passage.horseDay=-1
    for(let q of passage.sides)q.anchor=null
    updatesInTown(0,false); street(0,false);campaignTick(0,false);optionalTick(.001,false)
    $('tools').style.display='none';hush();light();render();return
  }
  if(k.startsWith('oncart-')){
    const [i,t]=k.slice(7).split('-').map(Number)
    if(activity)endActivity()
    delete journey.wagons
    for(let d of roadCarts){
       d.waved=-10;d.linger=-1;d.station=null;d.speed=0;d.tip=d.tug=d.loosen=0
       if(d.fell){d.fell.day=-1;droppedLoad(d)}
    }
    const q=rideOn(t,i===9?2:i,i!==8)
    if(i<2)faceSeat(q,-.292,1.689,-.649)
    if(i===9)faceSeat(q,.326,1.071,-1.22)
    $('tools').style.display='none';hush();light();render();return
  }
  if(k.startsWith('dray-')){
    const [i,t,f]=k.slice(5).split('-').map(Number)
    const views=[
      [4.26,1.65,3.1,0,1.1,-1.17],[5.42,1.57,-1.86,-.121,1.093,-1.64],[-3.42,1.47,-4.43,.023,1,-1.656],
      [2.02,1.533,-.31,-.343,1.618,-.861],[-1.21,1.63,-2.195,-.296,1.628,-.733],
      [.323,2.02,-.568,0,1.42,-2.551],[.386,1.95,-.631,-.327,1.926,-.814],
      [1.834,.529,.41,.005,.72,0],[-1.536,1.379,-3.343,.013,1.268,-2.986],
      [.311,1.944,-.569,.266,1.248,.197],[.448,2.012,-.697,.526,1.18,-1.318],[-.822,1.939,-1.841,-.341,1.833,-.77],
      [3.03,1.41,-6.849,.019,1.329,-2.31],[.219,1.831,2.21,.067,1.147,.283],
      [1.94,1.435,-1.798,-.319,1.035,-.704],[-1.74,.739,-.932,-.043,.653,-1.069]
    ]
    for(let d of roadCarts)d.root.visible=false
    const d=roadCarts[t]
    d.s=highRoad.nearest(109,34);d.speed=f?2.11:0;d.gait=f
    d.waved=time+2
    alignToRuts(d)
    x=d.u+.325*cos(d.yaw)-.612*sin(d.yaw);z=d.v-.325*sin(d.yaw)-.612*cos(d.yaw);setCarterPose(d)
    let [a,h,b,A,H,B]=views[i],pt=cartLocal(d,a,h,b),to=cartLocal(d,A,H,B)
    travelTo(pt.x,pt.z,0,-.061);advance(.034)
    for(let o of roadCarts)o.root.visible=o===d
    alignToRuts(d);C.position.copy(pt);C.lookAt(to);C.fov=[4,7,8,11].includes(i)?55:67
    C.updateProjectionMatrix();$('tools').style.display='none';hush();light();render();return
  }
  if(k.startsWith('helpout-')){
    const i=+k.split('-')[1]
    if(activity)endActivity()
    journey.brigade=null
    const b=testAlarm(i,true)
    if(i===0)advance(.926)
    hush();$('tools').style.display='none';light();render();return
  }
  if(k.startsWith('bkt-')){
    const [i,task,t]=k.slice(4).split('-').map(Number)
    if(activity)endActivity()
    alarmBench(task,t)
    const [a,b,A,B,h,H]=[
      [127.298,60.888,123.666,61.979,1.43,1.16],[124.606,59.611,123.141,61.751,1.416,1.078],
      [125.846,59.836,125.186,61.55,1.442,1.304],[121.316,64.561,124.311,61.651,1.451,1.071],
      [128.85,56.873,122.458,60.589,2.28,1.604],[125.811,59.93,124.849,58.318,1.548,1.268],
      [125.28,60.31,125.194,61.397,1.226,1.027],[123.65,60.299,123.49,61.677,1.126,.993],
      [122.024,60.611,122.588,61.761,1.248,1.1],[122.092,56.09,125.19,59.754,1.253,1.046]
    ][i]
    travelTo(a,b,Math.atan2(a-A,b-B),Math.atan2(H-h,hypot(a-A,b-B)))
    advance(.006)
    barrow.visible=true;C.position.y=height(a,b)+h
    C.fov=i===6?48:68;C.updateProjectionMatrix()
    $('tools').style.display='none';hush();light();render();return
  }
  if(k.startsWith('barrow-')){
    const [i,task,t]=k.slice(7).split('-').map(Number)
    if(activity)endActivity()
    if(task>2)alarmBench(task,t)
    const [a,b,h,H]=[[-2.4,.04,1.497,.762],[1.78,2.19,1.383,.868],[-3.32,-1.239,1.511,1.017],[-.82,-1.71,1.693,.827],[-.271,2.257,1.326,.811],[-5.97,1.064,1.691,.951],[-8.15,2.256,1.25,1.471]][i]
    const X=barrowX+a,Z=barrowZ+b
    travelTo(X,Z,Math.atan2(a,b),Math.atan2(H-h,hypot(a,b)))
    advance(.059)
    barrow.visible=true;if(task<=2)smokeOverMarket(task?{heat:task===1?[1.18,.65,1,0]:[0,0,0,1.08],damage:[.632,.225,.443,.22,.05],douse:-999}:null);C.position.y=barrowY+h
    C.fov=i===3?49:68;C.updateProjectionMatrix()
    $('tools').style.display='none';hush();light();render();return
  }
  if(k.startsWith('carrier-')){
    const [i,d]=k.slice(8).split('-').map(Number),g=wandering[i]
    const U=128,V=55,Y=height(U,V)
    if(activity)endActivity()
    const off=d===2?1.566:d===1?-1.34:0
    const z0=d===2?.324:d===1?1.82:d===3?1.174:2.537
    travelTo(U+off,V+z0,Math.atan2(off,z0),-.139);advance(.017)
    for(let f of townsfolk)f.group.visible=false
    g.group.visible=true
    g.group.rotation.set(0,0,0);g.group.position.set(U,Y,V)
    for(let j=0;j<8;j++){g.step=1.064;g.pace(g.step,1,0,0);g.burden?.(true,.098)}
    C.fov=d===3?49:d===2?53:45;C.updateProjectionMatrix();C.position.y=Y+(d>=2?1.21:1.284)
    $('tools').style.display='none';hush();light();render();return
  }
  if(k==='loaves'){
    if(activity)endActivity()
    enter('cook');beginBench(indoor.counter)
    for(let i=0;i<4;i++)for(let part of ['bowl','knead','knead','stone'+i])touchItem(part,.41)
    advance(9.247)
    touchItem('bowl',.26);hush();render();return
  }
  if(k.startsWith('wares-')){
   const [_,s,n]=k.split('-'),i=+s,j=+n
   const tray=stallStock[i]
   const g=i===1?locals.dinah:smallVendors.find(q=>q.stand===tray)
   const {u,v}=tray
   if(activity)endActivity()
   travelTo(u,v+1.916,0,-.218);journey.day=j>=3?2:1
   advance(.427)
   if(j===4||j===5){openTarp(tray,1);advance(j===4?.236:.67)}
   if(j<3){
      handleGoods(g,1);advance(.791,.019)
      if(j>0){use();advance(j===1?.287:1.333,.017)}
   }
   hush();$('tools').style.display='none';light();render();return
 }
 if(k.startsWith('visitAgnes')){
    const i=+k.slice(10),front=i<6
    const [a,b]=front?frontSeat:easySeat
    const t=tale('aisle')
    Object.assign(t,{complete:true,met:true,occupied:true,front,place:[a,b,HALF],mercy:7,fetched:true,hello:2})
    const [da,db,h,H]=[[0,1.269,1.589,.946],[-.883,1.54,1.44,.82],[1.4,.212,1.014,.77],[-.912,2.129,1.021,1.032],[.029,.982,1.32,1.185],[.589,.626,1.39,1.239]][i%6]
    const A=dutch.u+a+(front?-.597:.602),B=dutch.v+b+.169
    travelTo(A+da,B+db,Math.atan2(da,db),Math.atan2(H-h,hypot(da,db)))
    advance(.5);C.position.y=dutch.y+h
    C.fov=i%6>=4?40:68; C.updateProjectionMatrix()
    light();$('tools').style.display='none'
    render();return
  }
  if(k.startsWith('pewTest'))return pewPicture(+k.slice(7))
  if(k.startsWith('throwTest')){
    const i=+k.slice(9)
    resetStreet()
    phase=1;night=1;light()
    travelTo(3.006,68.537,.001,.036)
    if(i>4){phase=0;night=0;light();travelTo(140,27,.023,-.204);inYard=true}
    advance(.142)
    keys.KeyQ=true
    if(i>4)inYard=true
    liftPebble()
    if(i>4)handThrow(.764,.98,true)
    else{
      advance(i===0?.184:i===1?.416:.928)
      if(i>2){letFly();advance(i===3?.069:.147,.021)}
    }
    light();render();return
  }
  if(k.startsWith('nailTest')){
    yardPicture(+k.slice(8));return
  }
  if(k.startsWith('liftTest')){
    gatePicture(+k.slice(8));return
  }
  if(k.startsWith('gcoat')){
    const n=+k.slice(5)
    const u=-7.88,v=68.34
    holdWatchPicture(n<4?1:n<8||n>=12?11:9)
    if(n>=12&&n<24){phase=0;night=0;light();lightWatch()}
    const [a,b,h]=[[.536,1.283,1.329],[1.428,.548,1.315],[.293,1.189,1.707],[.913,-.354,1.798]][n%4]
    const y=height(u,v),o=guards[0].bail.position
    travelTo(u+a,v+b,Math.atan2(a-o.x,b-o.z),Math.atan2(o.y-h-.058,hypot(a-o.x,b-o.z)))
    if(n>=16){
      const [u0,v0,y0]=[[.411,1.121,1.51],[1.051,.348,1.698],[.597,-.29,1.676],[-.07,1.082,1.76]][n%4]
      travelTo(u+u0,v+v0,Math.atan2(u0-.318,v0-.316),Math.atan2(1.258-y0,hypot(u0-.318,v0-.316)))
      C.position.y=y+y0;C.fov=36;C.updateProjectionMatrix()
    }else C.position.y=y+h
    render();return
  }
  if(k.startsWith('watchman')){
    const n=+k.slice(8)
    holdWatchPicture(n);return
  }
  if(k.startsWith('fruitTest')){
   const n=+k.slice(9)
   journey.appleFed=false;journey.appleInHand=n!==0
   journey.comments.mountGood=true
   journey.mountAt=[116.4,54,-HALF]
   horse=befriended=true
   saddleReady()
   if(n===0)travelTo(119.411,51.195,0,-.16)
   else if(n===1)travelTo(119.31,53.94,HALF,-.11)
   else travelTo(119.5,55,.872,-.54)
   advance(.27);hush();light();render();return
  }
  if(k.startsWith('gaolFace')){
    const i=+k.slice(8)
    journey.jail=3;helped=false;waterCup=false;gaolView.drop=-10
    travelTo(183+i*.001,121.261,PI,-.114)
    locals.jailWatch.x=192.331
    crouch=true
    hush();advance(1.31);hush()
    if(i>0){offerDrink();advance([0,.911,1.897,2.48,1.71][i])}
    C.position.set(183.032,gaolFloor+1.08,122.065)
    C.lookAt(183.006,gaolFloor+(i?1.043:1.139),123.08)
    if(i===4){C.position.x=183.911;C.position.z=122.227;C.lookAt(183,gaolFloor+1.039,122.77)}
    C.fov=21;C.updateProjectionMatrix()
    light();render();return locateGaze(i)
  }
  if(k.startsWith('giveTest')){
    const i=+k.slice(8)
    journey.jail=3;waterCup=true;helped=false;gaolView.drop=-12
    if(i===9)travelTo(182.43,120.959,PI+.366,-.013)
    else travelTo(182.982,121.366,PI+.031,-.027)
    crouch=true
    locals.jailWatch.x=191.12
    hush();advance(.9);hush();offerDrink();advance([.001,.23,.521,.732,.931,1.338,1.935,2.713,3.316,1.909][i],.033);light();render();return
  }
  if(k.startsWith('bars-')){
     const [shot,d]=k.slice(5).split('-')
     return cupVisit(shot==='raise',shot==='drink'?'sip':'lift',shot,+d||0)
  }
  if(k.startsWith('stocks')){
    const n=+k.slice(6)
    if(activity)endActivity()
    journey.jail=n===4?1:n<2?2:n===5?3:5
    locals.jailWatch.x=175.12
    helped=n>=2&&n<4;waterCup=n<2||n===5
    if(n===4)travelTo(181.91,104.79,.43,-.44)
    else travelTo(n===3?183.48:182.876,n===3?121.417:120.7,PI-.066,n===1||n===3?-.328:-.012)
    crouch=n!==4
    hush();advance(.9);hush()
    if(n===5){locals.jailWatch.x=186.64;voiceId='listen';update(.12)}
    light();render();return
  }
  if(k.startsWith('mounted')){
    const n=+k.slice(7)
    if(inSaddle())endActivity()
    if(n===4){
      enter('stable')
      x=.27;z=1.69;yaw=-.19;pitch=-.138
      advance(.23);hush();render();return
    }
    befriended=horse=true
    travelTo(10.25,78.97);hush();saddleReady();exerciseMare(.02)
    if(n===0)return window.viewAt([10.26,79.97,10.25,77.47,-.217])
    if(n===1)return window.viewAt([8.766,76.26,9.8,77.48,-.15])
    if(n===5)return window.viewAt([8.391,78.13,9.3,77.47,-.149])
    mountMare();hush();advance(1.372)
    if(n===3){pitch=-.623;yaw+=.6;advance(.16)}
    light();render();return
  }
  if(k==='noticeStreet'){
    if(activity)endActivity()
    travelTo(marketSheet.x,marketSheet.z+1.497)
    advance(.26);readBill();advance(1.9);hush();light();render();return
  }
  if(k.startsWith('wick')){
    const n=+k.slice(4)
    if(activity)endActivity()
    travelTo(139.21,61.994)
    journey.wicks=n===2?2:0
    beginBench(cottonDesk);hush()
    if(n){keys.KeyE=true;touchItem('thread',.4);advance(.816)}else advance(.3)
    light();render();return
  }
  if(k.startsWith('dinner')){
    const n=+k.slice(6)
    if(n===0)arrived();else enter('home')
    hush();met=true
    if(n===1){x=-1.746;z=1.688;pitch=-.162}
    else if(n===2){afterSupper(true);x=2.898;z=-2.228;pitch=.065;yaw=-.11;crouch=true}
    else if(n===3){afterSupper(true);x=-1.225;z=.826;yaw=-2.8;pitch=-.152;crouch=true;household.threat=time-.01}
    hush();advance(n===3?1.8:.213);render();return
  }
  if(k.startsWith('falls:'))return skidScene(k.slice(6))
  if(k.startsWith('sunken:'))return fordSight(k.slice(7))
  if(k.startsWith('silt')){
    const index=+k.slice(4)
    phase=night=1;sea=.153;dive=true;duckedAt=time;air=6
    x=ford(-19);z=-19;yaw=-.36;pitch=index===1?.566:index===2?-.267:.179
    riverClock=21;swept=17.2
    pass=0;safe=true;wet=true
    eye=sea-.183
    for(let i=0;i<4;i++)advance(.079)
    light();hush();render()
    return
  }
  if(k.startsWith('hands-'))return handSet(...k.slice(6).split(':').map(Number))
  if(k.startsWith('tapeGrip')){journey.blueTape=true; k='staff'+k.slice(8)}
  if(k.startsWith('staff')){
    staff.visible=branch.visible=false
    const a=+k.slice(5)
    if(a===4){branch.visible=true;return window.viewAt([9.17,5.24,8.51,3.98,-.779])}
    staff.visible=true
    if(a===5){
       const hall=new T.Scene(),cam=new T.PerspectiveCamera(24,C.aspect,.02,35)
       hall.background=new T.Color(0x66635a)
       hall.add(new T.HemisphereLight(0xfffaf1,0xf8ebdd,1.959))
       let l=new T.DirectionalLight(0xffe9d5,2.75);l.position.set(3,5,4);hall.add(l)
       cam.position.set(-.198,.128,.317);cam.lookAt(0,.012,.02)
       feelAhead(0);staff.rotation.set(0,0,0);staff.position.set(0,0,0)
       hall.add(staff)
       R.render(hall,cam)
       C.add(staff);staff.visible=false
       return
    }
    feelAhead(a%2?.5:0)
    let r=window.viewAt([9.1,.24,17,-39,-.117,a>=2?1:.26])
    staff.visible=false
    return
  }
  if(k.startsWith('windlass'))return cranePicture(+k.slice(8))
  if(k.startsWith('seaGull'))return frameGulls(+k.slice(7))
  if(k.startsWith('saPlan'))return seePlaning(+k.slice(6))
  if(k.startsWith('sash')){
    const [_,kind,oc]=k.split('-')
    enter(kind)
    hush();[x,z,yaw,pitch]=[[0,2.05,.43,-.17],[-1.603,.938,1.51,.022],[-3.779,.031,1.842,-.119],[2.865,-.451,-1.33,.056],[1,.936,2.52,-.067]][+oc]
    advance(.119);hush();render();return
  }
  if(k==='hens'){
     phase=0;x=81.3;z=41.609;eye=height(x,z)+.912
     let a=henYards[0]
     tossGrain(a)
     for(let i=0;i<82;i++){time+=.0625;scratchAbout(.0625)}
     hush()
     return window.viewAt([x,z,80.11,43.9,-.318,0,.853])
  }
  if(k==='pantry'||k==='side')return objectShelf(k==='side')
  if (k === "watch") {
    resetStreet();
    x = -7;
    z = 67;
    yaw = 0;
    pitch = -0.19;
  } else {
    if(activity)endActivity()
    if(k.startsWith('shipSlip:'))return viewShipNews(k.slice(9))
    if(k==='net'||k.startsWith('notice')){
      let t=tale('brother');t.stage=k==='net'?1:2
      enter(k==='net'?'fish':'cooper');beginBench(indoor.counter);hush();advance(.77)
      t.complete=true
      if(k==='noticeR')touchItem('notice1')
      if(k==='noticeL')touchItem('notice0')
      hush();advance(.274);render();return
    }
    if(k==='siblings'){
      const hall=new T.Scene(),cam=new T.PerspectiveCamera(29,C.aspect,.02,35)
      hall.background=new T.Color(0x635445)
      hall.add(new T.HemisphereLight(0xfffaf1,0xf8ebdd,1.91))
      let l=new T.DirectionalLight(0xffe9d5,2.61);l.position.set(3,5,4);hall.add(l)
      cam.position.set(0,.93,4.36)
      for(let i=0;i<4;i++)cast(hall,['ned','judith'][i%2],(i-1.5)*.84,0,i<2?-HALF:0,i%2?1.65:1.74)
      R.render(hall,cam);return
    }
    if(k.startsWith('intake')){
       if(activity)endActivity()
       if(room)leave()
       const n=+k.slice(6),t=tale('grist')
       t.lifted=0;t.stage=1;t.shut=false;watermill.b=0
       travelTo(raceX+3.541,sluiceZ)
       advance(.12);beginBench(climbGate);advance(1.39);hush()
       if(n>0&&n<5)touchItem('pin10',[0,.105,.219,.307,.48][n])
       if(n===5)touchItem('pin9',.213)
       if(n>=6){
          for(let j=10;j>=(n===6?5:0);j--)touchItem('pin'+j,.563)
          advance(1.236);hush()
       }
       if(n>=8)touchItem('iron',[.183,.324,.421,.59,.946,1.405,1.994][n-8])
       update(.002);hush();render();return
    }
    if(k==='sticks'||k==='grind'||k==='grinding'){
      let t=tale('grist')
      if(k==='sticks'){
         t.stage=1;travelTo(raceX+3.54,sluiceZ)
         advance(.12);beginBench(climbGate)
      }else{
         t.stage=3;enter('mill');beginBench(indoor.counter)
         if(k==='grinding'){touchItem('flour');advance(1.58)}
      }
      hush();advance(1.33);render();return
    }
    if(/^underTree\d+$/.test(k)){
       let n=+k.slice(9),t=tale('apple')
       if(activity)endActivity()
       t.picked=0;t.stage=1
       const g=pluck[n%3],i=g.i
       prefs.still=n===9
       catchFruit(t,g);hush();advance(.41)
       use()
       let a=activity
       for(let tick=0;tick<12*(n+1)&&activity===a;tick++){
          const p=a.track,dest=p?p.shade===2?(p.u>0?-1.24:1.23):p.u:a.basket
          keys={KeyD:a.basket<dest-.135,KeyA:a.basket>dest+.135}
          update(.031)
       }
       keys={};render();return
    }
    if(k==='harvest'||k==='presser'||k==='ledger'){
      let t=tale('apple')
      t.stage=k==='harvest'?1:k==='presser'?2:4
      if(t.stage===1){catchFruit(t,pluck[0]);advance(.24);use();advance(.76)}
      else{t.uncovered=2;enter(t.stage===2?'orchard':'homeFarm');beginBench(indoor.counter);advance(1.12)}
      hush();advance(.047);render();return
    }
    if(k.startsWith('pins-')){
      let t=tale('skittles')
      t.stage=1
      startBowling(t)
      hush();advance(.147)
      if(k==='pins-roll'){
       keys.KeyE=true;advance(1.11);keys={};advance(1.297)
      }
      render();return
    }
    if(k==='ceramics'||k==='mark'){
      let t=tale('clay')
      t.stage=k==='mark'?4:3
      if(t.stage===4){
        t.size=clayMarks.slice();t.lines=[]
        for(let n=0;n<142;n++){
          let u=n/141;t.lines.push([512+.114*1024*u*cos(u*18),319+135*u*sin(u*18)])
        }
      }
      enter('potter');beginBench(indoor.counter)
      advance(.61);hush();render();return
    }
    if(k==='reunion'||k==='seat'){
      phase=4;enterTogether();hush()
      if(k==='seat'){setDown(indoor.scene.userData.reunion);advance(5.25)}
      advance(1.69);render();return
    }
    if(k.startsWith('hide')){
      phase=2;hideGround()
      travelTo(daylightHide[0]-.71,daylightHide[1])
      journey.rest=true;shelterBegin()
      let t=+k.slice(4)
      if(t>0){shelter.stage=t;shelter.mark=time-(t===1?9.89:8.64)}
      if(t===2)x+=1.45
      night=.063;light()
      advance(.92)
      hush();render();return
    }
    if(k.startsWith('watchford')){
       const n=+k.slice(9)
       if(rowTask)cancelRow()
       if(activity)endActivity(true)
       room='';phase=0;night=.17;journey.day=2;journey.ferry=5;light();hideGround()
       watchedAt(n)
       return
    }
    if(k.startsWith('tow')){
       const n=+k.slice(3)
       if(rowTask)cancelRow()
       if(activity)endActivity(true)
       room='';phase=0;night=.07;journey.day=1;journey.ferry=1;light();hideGround()
       if(n===6){journey.ferry=3;travelTo(-19,-5.01,.084,-.68);advance(.25);hush();render();return}
       beginRowTask('rescue',-26.59,-18.716,1.124)
       advance(.359,.014)
       const p=cargoKegs[0].position
       rowTask.angle=Math.atan2(x-p.x,z-p.z)-.209
       yaw=rowTask.angle;pitch=-.412
       advance(.194)
       if(n!==0){
         attn(p.x,p.z)
         advance([0,.174,.451,1.27,3.49,5.59][n],.015)
         yaw=rowTask.angle+.09+(n>=4?2.45:n===3?.996:.283)
         pitch=-.373
         if(n===5){keys={KeyW:1};advance(1.55,.022)}
         advance(.01)
       }
       hush();$('label').textContent=''
       render();return
    }
    if(k.startsWith('oar')){
       const n=+k.slice(3)
       if(rowTask)cancelRow()
       if(activity)endActivity(true)
       room='';phase=0;night=.084;journey.day=1;light();hideGround()
       if(n===4)beginRowTask('cargo',207,-20,1.226,{gate:1})
       else beginRowTask('rescue',-18.43,-12.68,1.14)
       potsRun.visible=cargoDeck.visible=n===4
       hush();keys={KeyW:true};advance(n===1?.199:n===2?.418:n===3?.578:.031,.022);keys={}
       if(n===5)yaw+=1.072
       pitch=n===0?-.333:n===4?-.318:-.661
       advance(.011)
       $('label').style.opacity=0
       render();return
    }
    if(k.startsWith('cup')){
       const n=+k.slice(3)
       const a=startArrival({step:3,section:2,trial:0,seen:{},drink:false})
       a.sipTime=n%2?time-1.77:time-9
       const sight=n>=2?1.23:0
       travelTo(209.128,-12.682,HALF-.051,-.331)
       if(n>=4)travelTo(208.341,-12.726,HALF,-.619)
       hush();advance(.107,.025)
       if(sight){
         harborArrival.officer.rotation.y-=sight
         if(n>=4)harborArrival.officer.rotation.y+=sight*.839
       }
       $('label').textContent=''
       render();return
    }
    if(k.startsWith('page')){
       const n=+k.slice(4)
       const a=startArrival({step:6,section:2,trial:0,seen:{},drink:true})
       a.firstWord=time-48;a.finishWord=time-21
       const t=[.32,.61,.873,1.234,1.454,1.897,2.28,3,4,7,6,1.18][n]
       a.shown=false
       travelTo(209,-10.305,PI-.024,-.559)
       if(n===8)travelTo(209.312,-10.601,PI+.176,-.441)
       if(n===9)travelTo(208.415,-10.42,PI-.371,-.382)
       hush();until=time+12;advance(t,.03)
       if(n===10){pitch=-.909;advance(.271)}
       if(n===11){advance(9.899)}
       $('label').textContent=''
       render();return
    }
    if(k.startsWith('ink')){
       const n=+k.slice(3)
       const a=startArrival({step:5,section:2,trial:0,seen:{},drink:false})
       a.firstWord=time-48
       const pen=[.175,.334,.606,1.74,2.696,3.614,4.55,2.181,1.826,2.134,2.146,2.161][n]
       if(n===1||n===2||n===3||n===9||n===10||n===11){
          a.step=4;a.firstWord=time-pen
          a.finishWord=null
       }else a.finishWord=time-pen
       travelTo(209.123,-10.342,PI+.032,-.392)
       if(n===7)travelTo(207.472,-9.64,-HALF-.24,-.278)
       if(n===8)travelTo(210.614,-9.998,HALF+.477,-.222)
       if(n===9)travelTo(209.228,-10.032,PI+.163,-.817)
       if(n===10)travelTo(209.631,-10.283,PI+.452,-.316)
       if(n===11)travelTo(208.543,-10.42,PI-.47,-.34)
       hush();advance(.107,.025)
       $('label').textContent=''
       render();return
    }
    if(k.startsWith('landing')){
       const n=+k.slice(7)
       const group=n===0?0:n===1?1:n===2?2:n===3?2:n===4?2:3
       const a=startArrival({step:n<4?1:n===4?2:n===7?4:5,section:Math.min(2,group),trial:0,seen:{},drink:false})
       if(n===0){Object.assign(a,{u:368,v:-51,pace:2.51,heading:-.17});yaw=HALF-.193}
       if(n===1){Object.assign(a,{u:292,v:-57,pace:2.51,cross:12});yaw=HALF+.242}
       if(n===2){Object.assign(a,{u:244,v:-49,pace:2.51,heading:.759,cross:32});yaw=HALF+.71}
       if(n===3){Object.assign(a,{u:212,v:-22,pace:1.11,heading:.187,cross:45});yaw=HALF+.877;pitch=-.236}
       if(n===4)a.stay=2.31
       if(n===5)travelTo(209.291,-12.744,PI-.125,-.273)
       if(n===6){a.finishWord=-20;travelTo(208.969,-10.346,PI,-.526)}
       if(n===7)travelTo(209.3,-10.151,-1.094,-.32)
       if(n===8)travelTo(208.742,-10.936,.624,-.122)
       if(n===9)travelTo(208.992,-10.112,PI,-.624)
       hush();advance(.234)
       $('label').style.transition='none';$('label').style.opacity=0
       render();return [a.step,a.section,a.u,a.v,...C.position.toArray()]
    }
    if(k.startsWith('pilot')){
       beginPilot()
       const a=activity
       $('label').style.opacity=0
       if(k==='pilot1')Object.assign(a,{u:.982,v:1.934,step:3,hand:0})
       if(k==='pilot2')Object.assign(a,{u:.053,v:-3.74,step:5,hand:3})
       if(k==='pilot3')Object.assign(a,{u:.11,v:.27,step:7,hand:3})
       if(k==='pilot4')Object.assign(a,{u:-.917,v:.451,step:9,hand:3,along:.96})
       if(k==='pilot5')Object.assign(a,{step:10,hand:3,along:1})
       if(k==='pilot6')Object.assign(a,{step:5,hand:3,zoom:true,u:.053,v:-3.74})
       if(['pilot9','pilot10','pilot11','pilot12','pilot13','pilot14'].includes(k)){
          let scene=Number(k.slice(5))
          if(scene===9)Object.assign(a,{step:8,u:-.875,v:.334,hand:3,along:.89,throwAt:time-10})
          if(scene===10||scene===11)return hardBreadLens(scene===10?'1:1.42':'0:1.22')
          if(scene===12)Object.assign(a,{step:1,u:.43,v:3.827})
          if(scene===13)Object.assign(a,{step:2,u:.67,v:-.73})
          if(scene===14)Object.assign(a,{step:4,u:.386,v:-3.368})
          pitch=[-.151,-.135,-.135,-.921,-.494,-.772][scene-9]
          yaw=[1.336,.021,.021,-.251,.684,.28][scene-9]
          advance(scene<10?2.01:scene===10?.501:scene===11?.382:.83)
          hush();render();return
       }
       if(k==='pilot7'||k==='pilot8'){
          Object.assign(a,{step:3,u:.817,v:-.865,hand:0,gust:time-1.37})
          pitch=-.742;yaw=1.014
          advance(.276)
          if(k==='pilot8'){pilotAct();keys={KeyE:true};advance(.651);keys={}}
          hush();render();return
       }
       if(k==='pilot2'||k==='pilot6'){a.u=.388;a.v=-3.395}
       ;[yaw,pitch]=[[-.073,-.192],[.281,-.37],[0,-.066],[1.392,-.131],[1.39,-.22],[.011,-.141],[-.737,-.017]][+k.slice(5)]
       hush();advance(.72);render();return
    }
    if(k.startsWith('loft')){
      openLookout()
      const p=loftBeads[+k.slice(4)].goal
      yaw=Math.atan2(x-p.x,z-p.z);pitch=Math.atan2(p.y-C.position.y,dist(p.x,p.z))
      activity.zoom=true;advance(.63)
      hush();update(.04);render();return
    }
    if(k.startsWith('stowed')){
       let n=+k.slice(6),t=tale('cargo')
       t.stage=n===9?5:4;t.hold=[8,2,5,3,1,7,4,6]
       rowTask=null;bow.visible=cargoDeck.visible=potsRun.visible=false
       if(n===0||n===9||n===8){
          if(n===0)travelTo(207.298,-14.86,1.444,-.731)
          else if(n===8)travelTo(207.172,-11.475,.591,-.486)
          else travelTo(-114.514,-10.71,-1.637,-.744)
          waitForLighter(t);advance(.526)
       }else{
          cargoMoored.visible=false;freightOnDeck(t,true)
          beginRowTask('cargo',207,-20,1.226,{gate:1});potsRun.visible=cargoDeck.visible=true
          if(n>=10){
             rowTask.gate=3
             x=142;z=-43
             rowTask.v=2.121;rowTask.rudder=1.014
             pitch=-.683;yaw=rowTask.angle-.381
             advance(1.229,.008)
             let c=contacts[0]
             if(n>=12&&c)c.fn()
             if(n===10)yaw=rowTask.angle
             advance([.001,.001,.19,.34,.465,.6,.71,.874,1.047,1.35][n-10],.012)
             hush();update(.008);render();return
          }
          if(n>1)keys.KeyW=true
          pitch=n===1?-.318:n===2?-.688:n===3?-.953:n<7?-.627:-.324
          if(n===6||n===5)yaw+=n===6?1.293:-1.66
          if(n===7)yaw+=2.6
          advance(n<4?.241:n===4?.489:.871,.018)
          keys={}
       }
       hush();update(.013);render();return
    }
    if(k==='sailing-test'||k==='cart-test'||k==='fish-test'||k==='ending-woman'||k==='cargo-test'||k==='outlook-test'){
      if(k==='sailing-test'){trySail(tale('sail'));advance(3.25)}
      if(k==='cart-test'){tale("forge").stage=5; startCart(tale("forge"));keys.KeyW=true;advance(2.25)}
      if(k==='fish-test'){startFishing(fishHoles[0]);advance(.1)}
      if(k==='ending-woman'){phase=4;arriveAtHall();z=4.8;hush();doorKnock(indoor.scene.userData.reunion.lobby);advance(23)}
      if(k==='cargo-test'){freightOnDeck(tale('cargo'),true);beginRowTask('cargo',207,-20,1.226,{gate:1});potsRun.visible=cargoDeck.visible=true;advance(.6)}
      if(k==='outlook-test')openLookout()
      hush();update(.04);render();return
    }
    if(k.startsWith('bench-')){
       const which=k.slice(6)
       enter(which)
       beginBench(indoor.counter)
       advance(1.24)
       hush()
       update(.02);render();return
    }
    enter(k);
    if (k === "workshop") {
      x = -1.58;
      z = 0.85;
      pitch = -0.39;
      yaw = 0.48;
    }
    if (k === "tavern") {
      x = -1.58;
      z = 1.69;
      pitch = -0.43;
      yaw = 0;
    }
  }
  update(0.02);
  render();
};
window.viewAt=([u,v,X,Z,f=-.1,tm=0,h=1.61,skyDay=0])=>{
 journey.day=skyDay
 $("overlay").style.display="none";$("tools").style.display='none'
 room="";phase=tm>=1?Math.floor(tm):0;night=tm>1?(phase===2?.87:.72):tm;hideGround()
 x=u;z=v;eye=h<0?-h:underfoot(x,z)+h
 if(h<0)sea=skyDay===1?.221:0
 yaw=Math.atan2(u-X,v-Z);pitch=f
 C.position.set(x,eye,z); C.rotation.set(pitch,yaw,0)
 light()
 nutRuns.tick(.01,false);scratchAbout(.01);workAtCrane(0);dryFreight.update(.05);scowAtRest();updatesInTown(0,false);shopYards.tick(.017);greenWash.tick(0);kitchenLanes(0);cabbageThief.tick(0);street(0,false);campaignTick(0,false);optionalTick(.001,false);if(phase===2||phase===3){trailActors(.05,false);if(phase===3)mooringStep(.05,false)}
 shutterYard.beginFrame(.017);shutterYard.endFrame(.017)
 render()
 return [windowInfo.calls,windowInfo.triangles,buildings.length,sceneryTiles.length,blocks.length]
}
window.assets=()=>Object.fromEntries(Object.entries(figures).map(([name,o])=>[name,o.size.toArray().map(i=>+i.toFixed(3))]))

window.gallery=()=>{
 const hall=new T.Scene(),cam=new T.PerspectiveCamera(28,innerWidth/innerHeight,.02,35)
 hall.background=new T.Color(0x494a4c)
 hall.add(new T.HemisphereLight(0xfff6e8,0xcad4df,2.14))
 const l=new T.DirectionalLight(0xffe3c9,2.59)
 l.position.set(-3,6,4);hall.add(l)
 cam.position.set(0,2.7,11.3)
 for(let [i,name] of ['boatman','waterman','boatman','waterman','boatman','waterman','hand','sailor','clerk','rider','farmer','seam'].entries()){
   const u=(i%6-2.5)*1.87,v=3.6-1.75*Math.floor(i/6)
   const m=cast(hall,name,u,0,i<2?-PI/2:i<4?0:i<6?PI/2:-PI/2,i===12?.74:i===15?1:1.53)
   m.position.y=v
 }
 R.render(hall,cam)
}


// Accelerated controller for automated playthroughs. Every step runs tick, camera,
// collision, exposure and audio timing. Positions only jump on explicit scene cuts.
function durationOf(id){
 const n=takeSeconds[id]
 if(!n)throw Error('Missing take '+id)
 return n
}
const check=(ok,msg)=>{if(!ok)throw Error(msg+' at '+[+x.toFixed(2),+z.toFixed(2),room,phase,voiceId,queue.join('/'),Math.floor(time)])}
const sizes=a=>a.map(n=>n.toFixed(2)).join(',')
const nearContact=(u,v)=>contacts.slice().sort((a,b)=>hypot(a.p.x-u,a.p.z-v)-hypot(b.p.x-u,b.p.z-v))[0]
function attn(u,v,d=.71,h){
 update(.01)
 let c=nearContact(u,v)
 check(c&&hypot(c.p.x-u,c.p.z-v)<d,'No target '+[u,v]+' · '+JSON.stringify(contacts.map(c=>sizes(c.p.toArray()))))
 let p=c.p
 const eye=rowTask?.comingIn?C.position:{x,z}
 yaw=Math.atan2(eye.x-p.x,eye.z-p.z);pitch=clamp(Math.atan2((h??p.y)-C.position.y,hypot(eye.x-p.x,eye.z-p.z)),-1.32,1.32)
 update(.005)
 check(action,'No ray '+sizes(p.toArray()))
 use();keys={}
}
function advance(t,dt=.074){
 for(let n=0;n<t;n+=dt)update(Math.min(t-n,dt))
}
function hearAll(){
 keys={};advance(.11)
 for(let n=0;n<1100&&listening();n++)update(.072)
 check(!listening(),'line stuck')
}
// The reading route listens to each instruction before turning. This
// second route lets actions overlap with words when a prop is available.
// Both obey the same movement and input rules. Neither advances a subtitle.
let simulatedWorking=false
function movingOn(delay=.74){
 if(!simulatedWorking)return hearAll()
 keys={};advance(delay)
}
function afterReply(id,delay=.336){
 if(!simulatedWorking)return hearAll()
 keys={}
 for(let i=0;i<912&&listening()&&voiceId!==id&&queue.includes(id);i++)update(.047)
 advance(delay)
}
function go(u,v,reach=.24,fast=false,replan=false){
 if(simulatedJog&&!fast&&!phase&&!room&&!crouch&&!tailWatch&&!inSaddle()&&!escortActive()&&!inYard&&dist(u,v)>.79)fast=true
 let stuck=0,old=caught,spotted=tale("wash").attempts
 for(let i=0;i<3800&&dist(u,v)>reach;i++){
   yaw=Math.atan2(x-u,z-v)
   keys={KeyW:1,ShiftLeft:fast}
   let start=dist(u,v)
   update(Math.min(.073,start/(fast?4.68:3.16)))
   check(spotted===tale('wash').attempts,'Spotted in wash yard');check(caught===old,'Caught walking to '+[u,v])
   if(dist(u,v)>=start-.001){if(++stuck>15)break}else stuck=0
 }
 keys={}
 if(replan&&dist(u,v)>=reach+.012)return false
 check(dist(u,v)<reach+.012,'Blocked towards '+[u,v]+' collision '+[free(x+.06,z),nearWheels(x+.06,z),mareGap(x+.06,z),free(u,v),rollingUnderfoot(u,v)]+' crowd '+townsfolk.filter(g=>g.group.visible&&dist(g.x,g.z)<.73).map(g=>g.key))
}
function approach(u,v,size=1.75,retries=0){
 if(simulatedRider&&!retries&&dist(u,v)>106)tryRiding(u,v)
 let path=plottedWalk(x,z,u,v,150000)
 // A player walks round a stopped dray. The map gives permanent
 // directions, so rescan a few metres locally if traffic is in the way.
 if(retries&&path.length>4&&!phase&&!room&&!inMeeting(x,z)){
    const offset=Math.min(12+retries,path.length-1)
    const [i,j]=path[offset]
    const safe=(m,n)=>free(m,n)&&(n>=0||deck(m,n))&&!inWayOfBench(m,n)&&
       !horseInWay(m,n)&&(!ridingHorse.visible||!befriended||mareGap(m,n)>.832)&&
       !muster.carts.some(d=>d.root.visible&&gapToCart(d,m,n)<.663)&&
       !porters.all.some(b=>b.g.group.visible&&porters.gap(b,m,n)<.814)&&
       !townsfolk.some(g=>g.group.visible&&g.kind!=='special'&&hypot(g.x-m,g.z-n)<.61)
    const way=footPath(x,z,i,j,4000,safe,z<1?-20:1,true)
    if(way.length)path=way.concat(path.slice(offset+1))
 }
 check(path.length,'No road to '+[u,v])
 for(let j=0;j<path.length;j++){
  let [a,b]=path[j]
  if(dist(u,v)<size)break
  // Walk around someone stopped in the road rather than clipping through them.
  if(nearWheels(a,b)||horseInWay(a,b)||townsfolk.some(g=>g.group.visible&&g.kind!=='special'&&hypot(a-g.x,b-g.z)<.67)){
   let alt=[[-1,0],[1,0],[0,-1],[0,1]].map(([i,j])=>[i+a,j+b]).filter(([m,n])=>!nearWheels(m,n)&&!horseInWay(m,n)&&!horseInWay((x+m)*.5,(z+n)*.5)&&free(m,n)&&free((x+m)*.5,(z+n)*.5)&&!townsfolk.some(g=>g.group.visible&&hypot(m-g.x,n-g.z)<.72)).sort((t,s)=>dist(...t)-dist(...s))[0]
   if(alt){
      if(go(...alt,.25,false,retries<5)===false)return approach(u,v,size,retries+1)
      continue
   }
  }
  if(go(a,b,.18,false,retries<8)===false){
     advance(.526)
     return approach(u,v,size,retries+1)
  }
 }
 check(dist(u,v)<Math.max(size+.5,1.27),'cannot approach '+[u,v])
}
function talk(who,departure){
 const g=locals[who]
 // A porter may be halfway to the next turning by the time we reach
 // the corner where we saw them. Follow the person, not the old spot.
 let tries=0
 do{
    approach(g.x,g.z,2.19)
 }while(dist(g.x,g.z)>2.692&&++tries<8)
 attn(g.x,g.z)
 if(departure!=null)afterReply(departure)
 else hearAll()
}
function door(u,v,h){
 approach(u,v,1.58);attn(u,v,1.14);check(room===h,'Door '+h)
}
function outside(){
 go(0,2.52);attn(0,3.57);check(!room,'Exit')
}
function startSim(){
 if(started)return
 started=true;paused=false;initSound();$('overlay').style.display='none'
 resetStreet();update(.04)
}
function steerTo(u,v,control){
 const r=rowTask
 const target=Math.atan2(x-u,z-v)
 let diff=normTurn(target-r.angle-r.rudder*.521)
 keys={KeyW:abs(diff)<.51,KeyA:diff<-.15,KeyD:diff>.15,KeyS:abs(diff)>1.27&&r.v>1.71}
 if(control)control(r,diff)
 yaw=r.angle
 update(.071)
}
function toTheJail(repair=true){
 if(room!=='workshop')enter('workshop');hearAll()
 if(repair&&!fitted)trySash()
 go(3.71,1.575);go(2.82,1.32);attn(2.54,.52);movingOn(.658)
 outside()
 check(waterCup,'Water')
 if(simulatedRider)borrowMare()
}
function simJail(repair=true){
 toTheJail(repair)
 talk('keeper')
 check(journey.jail===2,'Count '+journey.jail)
 approach(183,121,1.01);toggleDive();go(182.98,121.476);advance(.55)
 attn(183,122.91);hearAll()
 check(journey.jail===3,'Cup '+journey.jail)
 for(let i=0;i<200&&abs(locals.jailWatch.x-183)<6.68;i++)update(.068)
 attn(183,122.91);afterReply('remember',1.141)
 check(journey.jail===4,'Confide')
 attn(182.42,122.38);hearAll()
 check(journey.jail===5,'Jail')
 rehearse()
}
function simFerry(method){
 check(journey.day===1,'Day one')
 talk('ferryman','ferryStart')
 approach(-19,1,1.02)
 go(-19,-1.25);attn(-16.67,-4)
 check(rowTask,'skiff')
 for(let i=0;i<2300&&rowTask;i++){
   let r=rowTask
   let k=cargoKegs.findIndex((k,i)=>!(r.got&(1<<i)))
   let goal=cargoKegs[k]?.position
   if(goal&&dist(goal.x,goal.z)<4.65){
    yaw=Math.atan2(x-goal.x,z-goal.z);pitch=-.2
    attn(goal.x,goal.z)
   }else steerTo(goal?.x??-17,goal?.z??-6)
 }
 check(journey.ferry===3,'Boat work '+rowTask?.got);afterReply('ferryThanks',1.142)
 if(method==='first')return
 talk('jonas','shoalCome')
 check(journey.shoal?.told,'Whose boat?')
 approach(-116,3);go(-116,-9.146)
 attn(-119.031,-9.936,.849)
 check(activity?.kind==='soundings','Board at long wharf')
 if(method==='moor')return
 const summary=simScow(method)
 hearAll()
 check(journey.ferry===4,'At the red cloth')
 talk('jonas')
 check(journey.ferry===5,'Jonas')
 rehearse()
 return summary
}
function simSunday(choice){
 check(journey.day===2,'Sunday')
 approach(9,5);hearAll();attn(10,0)
 if(choice==='talk'||choice==='nod'){
   go(10.38,5);advance(1);attn(12.09,4.126);hearAll()
 }
 for(let [v,u] of route.slice(1,5)){
   yaw=Math.atan2(x-u,z-v)
   let offered=false
   for(let i=0;i<650&&(!waiting||boatNear()||studied===1&&!(journey.bankWatch&1)||studied===3&&!(journey.bankWatch&2));i++){
     if(boatNear()&&!offered){
       offered=true
       if(choice==='talk'||!choice&&studied===3)attn(11.488,3.491)
       else if(choice==='nod')yaw=PI
       else if(choice!=='call'&&!crouch)toggleDive()
     }
     update(.075)
   }
   if(crouch)toggleDive()
   yaw=Math.atan2(x-u,z-v)
   attn(u,v)
 }
 check(studied===4,'Map')
 check(!!journey.noticed===(choice==='call'),'Bank notice')
 check(journey.bankWatch===3,'Both patrols')
 if(!choice||choice==='talk')check(journey.hadWord,'Distract boat')
 attn(8.5,4)
 for(let i=0;i<127&&!stickOwned;i++)update(1/30)
 check(stickOwned,'branch');movingOn(1.23)
 door(-14,60.7,'tavern');go(2.78,1.02);attn(2.64,-1.63);hearAll()
 check(journey.watch===1,'bar');outside()
}
const tests={cupFirst:()=>simJail(false),jail:simJail,ferry:simFerry,sunday:simSunday,bankCall:()=>simSunday('call'),bankTalk:()=>simSunday('talk'),bankAway:()=>simSunday('nod')}
let simulatedJog=false,stepTiming=null
function recordPlayStep(dt){
 if(!stepTiming||dt<=0)return
 if(pathCheck?.due<=time)drawPathSample()
 const walking=!!(keys.KeyW||keys.KeyA||keys.KeyD||keys.KeyS)
 const kind=activity||rowTask?'hands':tailWatch?'following':walking&&!room?'walk':walking?'room':listening()?'listen':'shift'
 stepTiming[kind]+=dt
 if(listening())stepTiming.speech+=dt
 if(keys.ShiftLeft)stepTiming.run+=dt
}
tests.jog=()=>{simulatedJog=true}
tests.flow=()=>{simulatedWorking=simulatedJog=true}
window.simulate=(id)=>{
 startSim()
 stepTiming={hands:0,following:0,walk:0,room:0,listen:0,shift:0,speech:0,run:0}
 let began=time,wasRidden=riderMetres
 const v=tests[id]()
 if(window.testCopies&&!journey.skip){
    const record=JSON.parse(JSON.stringify(packWalk()))
    try{readCopy(JSON.stringify({lowWater:1,current:record}))}
    catch(e){throw Error(id+' could not travel '+ JSON.stringify([record.position,record.room,record.phase,record.journey.day,record.journey.jail,record.journey.ferry,record.studied,record.deck,record.landing?.step,record.scow?.from,soundRecord(record)]))}
 }
 const timing=Object.fromEntries(Object.entries(stepTiming).map(([k,v])=>[k,Math.round(v*10)/10]))
 stepTiming=null
 return {t:Math.round(time-began),total:Math.round(time),d:journey.day,p:phase,pos:sizes([x,z]),timing,...(simulatedRider?{riding:Math.round(riderMetres-wasRidden)}:{}),...v}
}


tests.printTrail=()=>{
 // Look down the same trail the watcher just made, then check that a
 // stale track and one from a different pair of shoes get no credit.
 const g=locals.rounds
 journey.day=2
 travelTo(39,37)
 yaw=0;pitch=-.776
 keys={KeyW:true};crouch=false
 const outsider={}
 for(let i=0;i<19;i++)tread.steps(outsider,39,37.5-i*.18)
 check(!tread.reading(g),'borrowed prints')
 for(let i=0;i<19;i++)tread.steps(g,39,37.5-i*.18,'rounds')
 check(tread.reading(g),'tracks missing')
 yaw=PI
 check(!tread.reading(g),'read backwards')
 yaw=0
 const old=time;time+=26
 check(!tread.reading(g),'stale trail')
 time=old
 tread.erase(g)
 check(!tread.reading(g),'uncleared prints')
 keys={}
 return {trail:true}
}
tests.tail=()=>{
 const g=locals.rounds
 approach(35,43)
 attn(g.x,g.z)
 check(tailWatch,'Start tail')
 let past=[],last=0
 for(let i=0;i<5400&&tailWatch;i++){
  if(i%4===0)past.push([g.x,g.z])
  if(tailWatch.node!==last){last=tailWatch.node}
  let k=past.findIndex(t=>dist(...t)>.7)
  if(k>0)past.splice(0,k)
  let d=dist(g.x,g.z)
  if(past.length>60)past.shift()
  let [a,b]=past[0]||[g.x,g.z]
  let q=Math.atan2(x-a,z-b)
  yaw=Math.atan2(x-g.x,z-g.z)
  crouch=d<10.4
  keys={}
  if(d>9.8||past.length>25){
    let t=normTurn(q-yaw)
    if(abs(t)>.44)yaw=q
    keys={KeyW:true}
  }
  update(.073)
  check(!missedTail,'missed at '+last+' guard '+[g.x,g.z])
 }
 keys={};hearAll()
 check(journey.watch===3,'Tail '+last)
 return {missedTail}
}
function borrowMare(){
 if(horse)return
 door(13,75.4,'stable')
 go(-2.67,2);attn(-3.5,2);go(0,.3)
 toggleDive();advance(1);attn(0,-1.4,1.4)
 check(horse,'Horse');outside()
}
tests.village=()=>{
 // Observe the two routes and loosen the fence during the afternoon.
 borrowMare()
 seeOrchard(!tale('apple').trees)
 rehearse();hearAll()
 check(room==='home','Supper')
 go(-1,1.64);attn(-1.63,-1.069);hearAll()
 go(.6,1.64);toggleDive()
 go(4.08,1.37);go(4.08,.55);attn(4.67,0);advance(1.74)
 check(phase===1&&crouch,'Came through window crouched')
 go(7,85);go(7,77);go(12,76);attn(13,74.8);check(mareOutside.visible,'Mare')
 for(let pos of [[8,77],[8,66],[13,64],[17.5,64],[17.5,58.045]])go(...pos)
 attn(17.5,56.116)
 check(journey.boardDown&&free(17.5,56,true)&&!free(17.5,56),'Under fence')
 go(17.5,40);go(18,32)
 approach(11,1);go(11,-5)
 check(safe,'Bank')
}
function walkFord(a=1,b=6){
 for(let [v,u]of route.slice(a,b)){
   let count=0
   while(dist(u,v)>.27&&++count<551){
     if(swept&&riverClock-swept>2.1&&riverClock-swept<6.73&&!dive)toggleDive()
     if((!swept||riverClock-swept>=6.73)&&dive)toggleDive()
     yaw=Math.atan2(x-u,z-v);keys={KeyW:true};update(.065)
   }
   check(dist(u,v)<.34,'Ford '+[u,v])
   keys={}
 }
}
tests.river=()=>{
 walkFord()
 check(pass===3,'All crews passed')
 go(15,-114);check(phase===2,'Shore');hearAll()
}
function alongTrail(u,v,low){
 if(!!low!==!!crouch)toggleDive()
 let path=footPath(x,z,u,v,42000,(m,n)=>walkTrailOK(m,n,crouch,true),-370)
 check(path.length,'No pass to '+[u,v])
 for(let [i,[a,b]]of path.entries()){
   if(dist(a,b)<.26)continue
   go(a,b,.148,simulatedJog&&!low&&!crew.some(g=>hypot(a-g.px,b-g.pz)<18))
 }
}
tests.road=()=>{
 for(let pt of [[66,-150],[115,-156],[150,-178],[185,-178,1],[215,-176],[265,-181],[306,-188],[345,-191],[369,-241],[436,-237],[472,-227]])alongTrail(...pt)
 toggleDive();attn(daylightHide[0]-.62,daylightHide[1])
 check(journey.rest,'hide')
 avoidSearch()
}
function avoidSearch(){
 check(journey.rest,'Daylight')
 let d=time
 while(shelter.stage<4&&time-d<155){
   keys={KeyD:shelter.stage===1&&x<daylightHide[0]+.794,KeyA:shelter.stage===2&&x>daylightHide[0]-.819}
   update(.065)
 }
 keys={}
 check(shelter.stage===4&&!shelter.retries,'Lost under cover '+shelter.stage)
 hearAll();advance(1.2);use();check(phase===3,'Marsh transition')
}
function reachWhaler(){
 for(let pt of [[818,-129],[837,-101],[886,-114],[915,-87],[948,-101],[975,-105],[1040,-84],[1065,-94],[1108,-93],[1108,-76,1]])alongTrail(...pt)
 // The patrol turns on its own clock. A late arrival can put the lamp
 // directly over the last stretch. Wait here for it to move inland.
 const patrol=crew.find(g=>g.name==='waiting')
 for(let n=0;n<581;n++){
   let last=patrol.px
   update(.075)
   if(patrol.px<1091.6&&(patrol.px<last||patrol.px<1085.871))break
 }
 alongTrail(1099,-74,1)
 attn(cleat.x,cleat.z)
 check(activity?.kind==='painter','Climb over the gunwale')
}
function drawKnife(){
 const then=time,catches=caught,a=activity
 let looked=0
 for(let i=0;i<866&&activity;i++){
   const danger=activity.flash>.12
   if(danger)looked++
   keys={KeyE:!danger}
   update(.062)
 }
 keys={}
 check(time-then>6&&time-then<41,'Cut the painter')
 check(!activity&&journey.loose&&rowTask?.kind==='channel'&&catches===caught,'Clear the bank')
 // The final frame of the knife task must already have the new
 // grip. The previous boat may have stopped in the middle of a pull.
 for(const arm of scullArms){
   check(arm.session===rowTask.begin&&arm.lastPose===time,'Stale hands on launch')
   check(Math.abs(arm.boom.rotation.y-.284)<.001,'Oar already pulling at launch')
 }
 return {sawLight:looked*.062,elapsed:time-then}
}
tests.painter=()=>{phase=3;resumeTrail();reachWhaler();return drawKnife()}
tests.painterCaught=()=>{
 phase=3;travelTo(1099,-74);crouch=true;hideGround()
 spoken.add('ckSeen')
 update(.06)
 attn(cleat.x,cleat.z)
 advance(1.74)
 const then=caught
 keys={KeyE:true}
 for(let i=0;i<200&&activity&&then===caught;i++)update(.059)
 keys={}
 check(activity?.kind==='painter'&&caught>then,'Lantern')
 advance(4.22)
 return drawKnife()
}
tests.marsh=()=>{
 reachWhaler();drawKnife();advance(7)
 for(let i=0;i<2750&&rowTask&&!rowTask.comingIn;i++){
    const [a,b]=z<12?[1132,12]:z<75?[1117,75]:[islandX,islandLand+1]
    steerTo(a-.19*clamp(b-z,0,13),b)
 }
 check(rowTask?.comingIn,'Come alongside')
 finishStage()
 check(room==='office','On land')
}
tests.passFromOfficer=()=>{
 check(room==='office','On Staten Island')
 hearAll();attn(-.142,-1.099);hearAll()
 check(indoor.paper.visible&&indoor.paper.userData.name.trace.value>=1,'Passport signed')
 go(.107,.627)
 attn(0,-.25);hearAll()
 check(room==='landing','Stairway')
}
tests.waitAtLatch=()=>{
 check(room==='landing'&&reply===1,'Top of the stairs')
 hearAll()
 go(0,4.854)
 attn(0,frontSill+.046)
 advance(7.112)
 check(indoor.scene.userData.reunion.lobby.hinge.rotation.y>.361&&reply===2,'Halfway')
}
tests.oneKnock=()=>{
 hearAll()
 go(0,4.854)
 attn(0,frontSill+.046);advance(1.4);hearAll()
 for(let i=0;i<600&&reply<4;i++)update(.066)
 check(reply===4&&indoor.scene.userData.reunion.lobby.hinge.rotation.y>1.474,'Answered')
 go(.11,2.72)
 check(room==='circle','Reunion')
}
tests.rushDoor=()=>{
 phase=4;arriveAtHall()
 hearAll()
 go(.14,4.799)
 attn(0,frontSill+.046)
 yaw=0;pitch=0;keys={KeyW:1}
 for(let i=0;i<449&&room==='landing';i++){
   if(listening())moveLine()
   update(.037)
   if(reply<4)check(z>=4.591,'Walked through door')
 }
 keys={}
 check(room==='circle','Advance through door')
 advance(4.948)
 check(indoor.scene.userData.reunion.lobby.stepIn==null,'Candle set down')
}
tests.welcome=()=>{
 check(room==='circle','At the table')
 hearAll()
 go(-.395,1.667)
 attn(.069,.079);hearAll()
 attn(-1.956,-.461);hearAll()
 recallEach(afterVisits.filter(wishToTell).map(s=>s.id))
 tests.passAtHome()
 tests.stay()
}
tests.office=()=>{tests.passFromOfficer();tests.oneKnock();tests.welcome()}
tests.passOnly=()=>{
 arrived();hearAll()
 attn(-.142,-1.099)
 for(let i=0;i<8&&listening();i++){moveLine();advance(.071)}
 advance(2.04)
 check(indoor.paper.userData.name.trace.value>=1,'After a line skip')
 go(.11,.612)
 attn(0,-.25)
 keys={KeyE:true};advance(11)
 check(room==='office'&&indoor.scene.userData.official.holder.visible,'Hold to read')
 keys={};advance(1.19)
 check(room==='landing','Into pocket')
}
tests.returned=()=>{arrived();tests.office()}
tests.roadOnly=()=>{phase=2;resumeTrail();tests.road()}
tests.marshOnly=()=>{phase=3;resumeTrail();tests.marsh()}


function enterShop(name){
 const p=places[name]
 approach(p.x,p.z+1.42*p.front,1.07)
 if(dist(p.x,p.z)>2.76)go(p.x,p.z+1.44*p.front)
 attn(p.x,p.z)
 for(let i=0;i<36&&activity?.kind==='thumb';i++)update(.061)
 check(room===name,'Enter '+name);hearAll()
}
function lean(){
 const p=indoor.counter.work.position
 if(dist(p.x,p.z)>2.7)go(p.x,p.z+1.5)
 attn(p.x,p.z);check(activity?.table,'Focus table');advance(.32)
}
function touchItem(k,s=0){
 const a=activity;check(a?.table,'Not at table '+k)
 const item=a.parts.find(p=>p.name===k)
 check(item,'Tool '+k)
 let point=item.node?item.node.localToWorld(new V(0,item.up||0,0)):item.at.clone().add(a.board.position)
 point.project(C)
 a.hand.set(point.x,point.y)
 update(.001)
 check(abs(point.x)<1&&abs(point.y)<1,'Offscreen '+k+' '+sizes(point.toArray()))
 check(a.hover===item&&action,'Missed '+k+' hit '+a.hover?.name+' '+sizes(point.toArray()))
 use();advance(s||.39)
}
function stand(){
 if(activity)activityKey('Space')
 check(!activity,'leave bench')
 advance(.21)
}
tests.firstEnos=()=>{
 talk('wood');enterShop('book')
 let t=tale("news")
 lean();hearAll()
 for(let i=0;i<16;i++){
   let j=t.order[i]
   if(i===j)continue
   touchItem('scrap'+j);touchItem('scrap'+i)
 }
 check(t.stage===2,'Page saved')
 hearAll();touchItem('column0');hearAll();touchItem('column1');hearAll()
 check(t.stage===2&&t.seen===3,'Read both')
 overNews(0,...specimens[0].enos)
 check(t.names===1,'First notice')
}
tests.laterEnos=(person='porter')=>{
 const t=tale('news')
 if(!activity){
   check(room==='book'&&t.names===1,'First surname forgotten')
   lean();hearAll()
 }
 overNews(1,...specimens[1].enos);hearAll()
 check(t.stage===3&&t.names===3,'Two notices');stand();outside()
 talk('cooper');talk(person)
 check(t.complete&&t.to===person,'Names')
}
tests.print=()=>{tests.firstEnos();tests.laterEnos('hyde')}


tests.scales=()=>{
 talk("dinah");enterShop("store");lean();hearAll()
 const t=tale('scales')
 for(let n of [3,6,9]){
  check(t.count===n,'weights '+t.count)
  for(let k=0;k<2&&t.candidates.length>1;k++){
   if(t.result!==null)activityKey('KeyC')
   advance(.53)
   const m=t.candidates.length/3
   for(let i=0;i<m*2;i++){
     touchItem('w'+t.candidates[i]);touchItem(i<m?'pan-1':'pan1')
   }
   touchItem('pull');hearAll()
  }
  check(t.candidates.length===1,'Narrow weights')
  touchItem('w'+t.candidates[0]);touchItem('case');hearAll()
 }
 stand();outside();talk('dinah');check(t.complete,'Weights')
}


tests.oven=()=>{tests.fillOven();deliverLoaf(true)}
tests.fillOven=()=>{
 check(journey.jail>=5,'Complete jail before this test')
 talk('hester');enterShop('cook');lean();hearAll()
 const t=tale('bread')
 for(let k=0;k<2;k++){
    for(let n=0;n<4;n++){
      for(let part of ['bowl','knead','knead','stone'+n])touchItem(part,.58)
    }
    advance(8.39)
    for(let n of [3,2,1,0])touchItem('stone'+n,.44)
    check(t.baked===4,'First order '+t.baked)
    hearAll()
 }
 check(t.stage===2,'Two orders')
 stand();outside()
}

// At 30 fps a sheep could glide up the rail, then never move parallel
// to it again. Test both faces of the corner with the dog under control.
tests.flockRail=()=>{
 talk('eliza')
 const t=tale('sheep')
 if(!crouch)toggleDive()
 approach(15.5,188,1.013)
 for(let [i,u,v] of [[3,22.3,181.31],[5,21.95,182.02]]){
   const g=flock[i]
   g.x=u;g.z=v;g.vx=g.vz=0
   for(let k=0;k<3&&!(t.inPen&(1<<i));k++){
      whistleAt(i)
      for(let f=0;f<300&&!(t.inPen&(1<<i));f++){
         update(1/30)
         check(g.x<=21.95||g.z<=181.31||t.inPen&(1<<i),'Crossed rail')
      }
   }
   check(t.inPen&(1<<i),'Stuck along fence '+[i,g.x,g.z])
 }
}

tests.sheep=()=>{
 talk('eliza')
 const t=tale('sheep')
 approach(3,171)
 for(let q=0;q<15&&t.inPen!==63;q++){
   let g=flock.find(f=>!(t.inPen&(1<<f.key))),m=folds[g.band]
   if(!crouch)toggleDive()
   approach(m.u,188,1.013)
   attn(g.x,g.z,1)
   let a=t.inPen;advance(1.1)
   for(let k=0;k<140&&!(t.inPen&(1<<g.key));k++)update(.071)
   if(a===t.inPen)console.log('miss',q,g.key,g.x,g.z,collie.x,collie.z,dogPoint.target)
 }
 check(t.stage===2,'herd '+t.inPen)
 for(let [i,p] of folds.entries()){
   approach(p.u-1,184)
   let pt=p.latch.getWorldPosition(new V())
   attn(pt.x,pt.z);advance(1)
 }
 check(t.stage===3,'bars');hearAll()
 if(crouch)toggleDive()
 approach(-124.38,181.82,.88);toggleDive();advance(.5)
 for(let b of [181.328,181.82,182.312])attn(-125.4,b)
 check(t.stage===4,'lost '+t.loose)
 toggleDive()
 talk('eliza');check(t.complete,'sheep')
}


tests.fish=()=>{
 talk("pieter")
 for(let hole of fishHoles){
   approach(hole.u,5,.91)
   go(hole.u,hole.v+1.36)
   attn(hole.u-.516,hole.v)
   let a=activity
   check(a?.kind==='angling','Fishing at '+hole.i)
   if(!hole.i)hearAll()
   advance(.18);use()
   for(let k=0;k<65&&a.step==='cast';k++){
      update(.062)
      yaw=Math.atan2(x-a.center[0],z-a.center[1])
      if(abs(a.power-dist(...a.center))<.54)use()
   }
   for(let k=0;k<128&&a.step!=='pull';k++){
     update(.05)
     if(a.step==='wait'&&bobber.position.y<sea-.45)use()
   }
   check(a.step==='pull','Strike '+a.step)
   for(let k=0;k<950&&a.step==='pull';k++){
     keys.KeyE=a.tension<.534
     update(.076)
   }
   check(a.step==='show','Catch '+a.step)
   advance(4);hearAll();go(hole.u,5)
 }
 talk('ferryman');check(tale("fish").complete,'Ferry catch')
}


tests.cargo=()=>{
 talk('porter')
 let t=tale('cargo')
 enterShop('quay');lean();hearAll()
 function arrange(what){
   for(let [i,n]of what.entries()){
     let j=t.hold.indexOf(n,i)
     if(i===j)continue
     touchItem('case'+i);touchItem('case'+j)
     if(activity?.endAt)break
   }
   hearAll();stand();outside()
 }
 arrange([1,3,2,4,4,2,3,1]);check(t.stage===2,'load one '+t.hold)
 talk('cooper');enterShop('quay');lean();hearAll()
 arrange([8,2,5,3,1,7,4,6]);check(t.stage===4,'load two '+t.hold)
 approach(209,5,.75);go(209,-14.45);attn(206,-14.71)
 check(rowTask?.kind==='cargo','Board')
 for(let i=0;i<4800&&rowTask;i++){
   let [a,b]=freightWay[rowTask.gate]
   steerTo(a-1,b)
 }
 check(t.stage===5,'Freight '+rowTask?.gate+' attempts '+t.attempts)
 go(-116,3);talk('jonas')
 check(t.complete,'Unload')
}


function point(u,v,h=.07){
 const a=activity
 const p=(a.linePoint?a.linePoint(u,v,h):new V(u,h,v)).add(a.board.position).project(C)
 check(abs(p.x)<1&&abs(p.y)<1,'Offscreen '+sizes(p.toArray()))
 a.hand.set(p.x,p.y)
}
function runCart(){
 const t=tale('forge')
 const [u,v]=homeCart(t)
 approach(u,v);attn(u,v)
 const a=activity
 check(a?.kind==='driver','driver')
 for(let n=0;n<3700&&activity;n++){
   let [i,j]=a.route[a.next]
   const error=normTurn(Math.atan2(x-i,z-j)-a.angle)
   keys={KeyW:abs(error)<.654,KeyS:abs(error)>.662||a.next===a.route.length-1&&dist(i,j)<8,
    KeyA:error>.07,KeyD:error<-.07}
   if(a.next===a.route.length-1&&a.v<2.1){keys.KeyW=true;keys.KeyS=false}
   update(.072)
   if(n%501===500)console.log('cart',n,a.next,t.attempts,sizes([x,z,a.v,a.angle]))
 }
 check(!activity,'coach '+a.next);hearAll()
}
tests.rim=()=>{
 talk('isaac');talk('jacob')
 let t=tale('forge')
 enterShop('wheel');lean();hearAll()
 for(let i=0;i<3;i++){
  point(...lerpCurve(curves[i],0));update(.05);use()
  for(let n=0;n<=70;n++){point(...lerpCurve(curves[i],n/70));update(.06)}
  hearAll();check(t.cuts===i+1,'cuts '+t.cuts)
 }
 stand();outside()
 enterShop("smith");lean();hearAll()
 touchItem('air');touchItem('air')
 for(let i of [0,4,2,6,1,5,3,7]){
   if(!$("stance").textContent.startsWith("Orange"))touchItem("air")
   touchItem("iron"+i)
 }
 check(t.set===8,'Iron '+t.set)
 advance(.82);touchItem("water");hearAll();stand();outside()
 talk('daniel')
 check(t.stage===5,'Box')
}
tests.coach=()=>{
 const t=tale('forge')
 runCart()
 check(t.stage===6,'Arrival')
 talk('doyle');talk('grace')
 enterShop('tailor');go(2.96,.711);go(3.1,-.633)
 attn(3.008,-1.867);hearAll();attn(3.008,-1.867)
 check(t.stage===9,'Pass')
 go(3,1.77);outside()
 talk('doyle')
 runCart()
 check(t.complete,'Last seat')
}
tests.coachOnly=()=>{tale('forge').stage=5;tests.coach()}


tests.bellCord=()=>{
 const t=tale('forge')
 t.stage=6
 talk('doyle')
 approach(299.34,131.42,1.33);attn(299.34,132.43)
 check(t.stage===10&&!t.waited,'bell decision');hearAll()
 runCart()
 check(t.complete&&!t.waited,'alternate')
}


tests.bells=()=>{
 talk('sexton');enterShop('church');lean();hearAll()
 const t=tale("bell")
 for(let seq of changes){hearAll();advance(7);for(let i of seq)touchItem('note'+i);hearAll()}
 check(t.stage===2,'Change');stand();go(-1.79,1.62);go(-1.74,-.69)
 attn(-2.93,-1.68);check(activity?.tower,'Tower')
 activityKey("KeyC")
 for(let {goal:p}of loftBeads){yaw=Math.atan2(x-p.x,z-p.z);pitch=Math.atan2(p.y-C.position.y,dist(p.x,p.z));keys={KeyE:true};advance(1.42);keys={};hearAll()}
 check(t.spotted===7,'Seen '+t.spotted);stand();go(-1.71,1.81);outside();talk('sexton');check(t.complete,'Out')
}


tests.thread=()=>{
 talk('grace');enterShop('tailor');lean();hearAll()
 for(let [k,[n,m,groups]]of samples.entries()){
  for(let path of groups)for(let i of path)touchItem('lace'+k+'-'+i)
  hearAll()
 }
 let t=tale("stitch")
 check(t.stage===2,"Stitch "+[t.seam,JSON.stringify(t.paths)])
 stand();outside();talk('hyde');talk('grace')
 check(t.complete&&journey.kits.shawl,'Wrap')
}


function rummage(){
 const t=tale('wash')
 enterShop('boat');lean();hearAll()
 let pairs=[[0,3],[7,9],[2,14],[4,12],[6,11],[1,15]]
 touchItem("rag1");touchItem("rag0")
 advance(2)
 for(let [i,j]of pairs){touchItem('rag'+i);touchItem('rag'+j)}
 hearAll();check(t.stage===4,'Rags')
 stand();outside()
}
function doLaundry(cash=false){
 const t=tale('wash')
 talk('hyde')
 check(t.stage===1,'Washhouse')
 approach(332,97);if(!crouch)toggleDive()
 let distracted=0
 for(let b of linenBins){
   const i=b.i,[u,v]=[[340.08,93.8],[348.77,85.35],[357.54,96.21]][i]
   for(let m=0;m<5&&!(t.counted&1<<i);m++){
     const before=t.attempts
     try{
       if(!crouch)toggleDive()
       // From the middle basket go round the end of the sheets.
       // Repeating the same diagonal across the open yard after
       // an expulsion gets spotted before he can take a stone.
       if(i===0)approach(332,97,.9)
       else if(i===1){
         if(x>333&&z>87)approach(332,97,1)
         approach(331,79,.86);approach(349,79,.66)
       }else{
         if(z<86){approach(349,79,.85);approach(366,79,.89)}
         else approach(332,102,.79)
         approach(366,102,.711);approach(358,102,.742)
       }
       const clear=()=>i===0?factor.x>352&&factor.z<88:
         i===1?factor.x>359&&factor.z>90:factor.x<344&&factor.z<94
       for(let n=0;n<1470&&!clear();n++)update(.052)
       if(!i&&!racks[0].down){
          approach(336.5,96,.86);attn(337.7,96);advance(.25)
       }
       if(i===1)approach(349,81,.594)
       if(i===2){
         approach(357.54,100.43,.389)
         yaw=Math.atan2(x-342,z-100.2);pitch=.433;update(.01)
         const old=factor.retire
         keys={KeyQ:true};liftPebble();advance(.64,.03)
         keys={};letFly()
         for(let j=0;j<44&&pebble&&!pebble.hit;j++)update(.033)
         check(pebble?.hit&&factor.retire>old,'Buyer missed the stone '+[x,z,factor.x,factor.z,pebble?.contact])
         distracted++
       }
       approach(u,v,.721)
       if(dist(b.u,b.v)>2.36)go(u,v)
       attn(b.u,b.v);keys={KeyE:true};advance(1.79);keys={}
       console.log('lid',i,t.counted,t.attempts)
     }catch(e){keys={};if(before===t.attempts)throw e;hearAll()}
     if(t.stage===2)break
   }
   check(t.counted&1<<i,'Could not count basket '+i)
 }
 check(distracted,'Did not hear any of the throws')
 check(t.stage===2,'Covers')
 if(crouch)toggleDive()
 hearAll()
 talk('hyde');check(t.stage===3,'Buyer')
 rummage()
 if(cash){talk('factor');check(t.stage===5,'Got cash')}
 talk('hyde')
 check(t.complete,'Paid')
}
tests.wash=()=>doLaundry()
tests.buyer=()=>doLaundry(true)


tests.loft=()=>{
 talk('kitty');enterShop('sailmaker');lean();hearAll()
 let t=tale('sail')
 for(let changes of sheetChanges){
   for(let [i,n]of changes.entries())for(let k=0;k<abs(n);k++)touchItem("line"+i+(n<0?'l':'r'))
   advance(1.46);hearAll()
 }
 check(t.stage===2,'Rigging')
 stand();outside()
}
tests.trial=()=>{
 let t=tale('sail')
 approach(-168,3.5,.62);go(-168,-11.21)
 attn(-171.154,-11.306)
 check(activity?.sailing,'Aboard')
 let a=activity,old=-1,tack=-1,n=0
 for(;n<15000&&activity;n++){
    let k=a.leg,[u,v]=riverCourse[k],d=dist(u,v)
    if(n%607===0||k!==old){console.log('sail',n,k,sizes([x,z,a.wind,a.angle,a.v,d]));old=k}
    let aim=Math.atan2(x-u,z-v)
    if(k===1&&x>u+2){
       if(z< -86)tack=1
       if(z> -34)tack=-1
       let side=normTurn(aim-a.wind)
       if(abs(side)<1.037)aim=a.wind+1.037*tack
    }
    let error=normTurn(aim-a.angle-a.hand*.134)
    keys={KeyA:error>.036,KeyD:error<-.036,KeyW:a.boom>a.ideal+.035,KeyS:a.boom<a.ideal-.035,KeyE:k===2&&d<10.035&&a.v>1.29}
    if(a.spill===1){
        yaw=a.angle+.21;pitch=-.684
        if(action)use()
    }
    update(.063)
 }
 check(t.stage===3&&t.pumped,'Docked '+[t.stage,t.pumped,t.attempts])
 hearAll();talk('kitty');check(t.complete,'Paid')
}
tests.sail=()=>{tests.loft();tests.trial()}


function aboardWalk(u,v){
 let a=activity,q=0
 while(hypot(a.u-u,a.v-v)>.078&&q++<211){
  yaw=Math.atan2(a.u-u,a.v-v)
  keys={KeyW:true};update(.059)
 }
 keys={}
 check(q<211,'Blocked on deck '+[u,v,a.u,a.v])
}
function nextLuff(a){
 // A loose sheet is a window, not a test for the minimum sampled
 // pressure. Wait for the change in cloth and sound on a fresh gust.
 let wind=0
 while(a.slack&&wind++<81)update(.047)
 while(!a.slack&&wind++<153)update(.047)
 check(a.slack,'Wind never let up')
}
function pilotAct(index=0){
 advance(.065)
 let c=contacts[index]
 check(c,"Deck cue "+[activity?.step,activity?.u,activity?.v])
 const p=c.p
 yaw=Math.atan2(x-p.x,z-p.z);pitch=clamp(Math.atan2(p.y-C.position.y,dist(p.x,p.z)),-1.371,1.33)
 update(.007)
 check(action,"On deck "+activity.step)
 use()
}
tests.ocean=()=>{
 let a=beginPilot()
 movingOn(3.821);pilotAct();movingOn(1.973)
 check(a.step===1,"Box")
 pilotAct();afterReply('pRip',1.793)
 aboardWalk(.036,2.31);aboardWalk(.638,-.856)
 pilotAct();movingOn(1.122)
 for(let i=0;i<3;i++){
    aboardWalk(.894,-.795+i*1.292)
    nextLuff(a)
    pilotAct();keys={KeyE:true};advance(1.129);keys={}
    check(a.hand===i+1,'Tie '+[a.hand,a.stitch,a.pulling,a.pressure,a.hold])
 }
 check(a.step===4,'Mended')
 aboardWalk(.827,-2.311);aboardWalk(.348,-3.423);pilotAct();hearAll()
 check(a.step===5,'Glass '+[a.step])
 activityKey("KeyC");yaw=-.738;pitch=-.01;advance(1.737);check(a.seen,'Boat')
 hearAll();advance(.32);hearAll();check(a.step===6,'Whale '+a.step)
 pilotAct()
 aboardWalk(.471,-2.111);aboardWalk(.51,.412);aboardWalk(-.48,1.411);movingOn(1.072)
 pilotAct();movingOn(.966)
 let wait=0
 while(!a.withinReach&&wait++<174)update(.066)
 const p=a.art.ship.localToWorld(new V(0,1.14,-1.31))
 yaw=Math.atan2(x-p.x,z-p.z);pitch=-.161;update(.063)
 check(action,'Throw');use();advance(2.6);afterReply('pWait',1.163)
 check(a.step===9,'Alongside '+[a.along,wait,a.landed])
 pilotAct();hearAll()
 check(a.step===10,'Aboard')
 pilotAct();advance(2.461);pilotAct();advance(3.627);hearAll()
 check(a.step===11,'Ate')
 pilotAct();hearAll();advance(.21);hearAll()
 check(activity?.kind==='landing'&&inPrologue,'River')
}


tests.clay=()=>{
 talk("maggie")
 let t=tale('clay')
 for(let {u,v,k,packing}of freightBins){
    approach(u,v+1.54,.77);attn(u,v+.107);hearAll()
    if(k===2){
      attn(u+.24,v+.066)
      for(let i=0;i<55&&packing.position.x<=.535;i++)update(.037)
      check(t.straw&&packing.position.x>.535,'Straw still covers nail')
      attn(u+.343,v+.202);hearAll()
    }
 }
 check(t.stage===2,'Tack')
 talk('maggie')
 enterShop('potter');lean();hearAll()
 for(let i=0;i<7;i++){
   point(.126+clayMarks[i],.241,clayHeight(i));update(.013)
   check(activity.hover?.name==='clay','Clay height '+i)
   keys={KeyE:true};advance(1.64);keys={};advance(.37)
 }
 check(t.stage===4,'Shaped '+t.size);hearAll()
 touchItem('ink')
 keys={KeyE:true}
 for(let n=0;n<143;n++){
   let u=n/142
   point(.126+.134*u*cos(u*16),.241,.35+.135*u*sin(u*16));update(.049)
 }
 keys={};advance(.81);hearAll()
 touchItem('ink');hearAll();stand();outside()
 talk('elias');check(t.complete,'Order')
}


tests.dye=()=>{
 talk('mrs')
 const t=tale('herb')
 for(let {items,i}of dyeStands){
   let a=items.find(o=>o.kind===requiredDyes[i])
   approach(a.u,a.v,1.67);attn(a.u,a.v);hearAll()
   check(t.bag&1<<i,'Herb '+i)
 }
 check(t.stage===2,'Gardens')
 enterShop('herbs');lean();hearAll()
 for(let m=0;m<12&&!t.complete;m++){
   const [i,j]=jugSolution(t.levels)
   touchItem('pour'+i,.51);touchItem('pour'+j,1.91)
 }
 check(t.complete&&t.poured===7,'Split dye '+t.levels)
 hearAll();stand();outside()
}

function bowlwood(angle,side=0,force=1.08){
 let a=activity
 if(side){keys={KeyD:side>0,KeyA:side<0};advance(abs(side)/1.34)}
 yaw=-HALF-angle
 keys={KeyE:true};advance(force);keys={}
 advance(.14)
 check(a.flight,'release ball')
 let deadline=time+10
 while(a.flight&&!a.endAt&&time<deadline)advance(.052)
 check(time<deadline,'never stopped')
}
tests.pins=()=>{
 const t=tale('skittles')
 talk('turner')
 approach(alleyStart-1.516,alleyZ+.29,1.24);attn(alleyStart-.48,alleyZ+.29)
 check(activity?.kind==='bowl','Alley');hearAll()
 for(let i=0;i<12&&!t.complete;i++){
   let limit=time+22
   while(t.other&&!t.complete&&time<limit)advance(.1)
   if(t.complete)break
   check(!t.other,'turn')
   hearAll()
   let target=tallPins.filter(m=>m.pin.visible)[0]
   bowlwood((target.base[1]-.131)/target.base[0])
   console.log('King frame',t.end,t.shot,JSON.stringify(t.card))
 }
 check(t.complete&&t.first[0]>3,'bowling score '+t.first)
 hearAll();advance(3.54);check(!activity,'end')
 return {pins:t.first}
}
tests.banks=()=>{
 let t=tale('skittles')
 t.stage=1;t.complete=true
 startBowling(t,true);hearAll()
 const angles=[.17,.173,.182,.205,.194,.204,.153,.167,-.183,-.178,-.192,-.194,-.165,-.175,.225,.242,.216,-.2,.233,-.205,-.23,-.216,-.219]
 for(let a of angles){
   bowlwood(a,0,.972)
   if(t.trick)break
 }
 check(t.trick,'Red')
 advance(4)
}


function playMorris(){
 const t=tale('board')
 let turns=0
 for(let n=0;n<90&&!t.over;n++){
   hearAll();advance(1.82)
   const m=t.m
   if(t.over)break
   if(m.turn!==1){advance(.827);continue}
   const q=boardChoice(m,1)
   if(m.take)touchItem('hole'+q,.958)
   else{
     check(q,'No valid move')
     if(q[0]>=0)touchItem('hole'+q[0],1.16)
     touchItem('hole'+q[1],1.7)
   }
   turns++
 }
 check(t.complete,'Over '+[t.stage,t.m?.n])
 hearAll();stand()
 return {turns,wins:t.wins||0}
}
tests.morris=()=>{
 talk('doyle');enterShop('innEast')
 lean();hearAll()
 const result=playMorris()
 outside()
 return result
}


tests.apple=()=>{
 talk('elias')
 const t=tale('apple')
 for(let q of pluck){
   approach(q.u,q.v+1.46,.6);attn(q.u,q.v+.279);check(activity?.kind==='picking','basket')
   hearAll();use();let a=activity
   for(let tick=0;tick<2200&&activity;tick++){
     const p=a.track,dest=p?p.shade===2?(p.u>0?-1.24:1.23):p.u:a.basket
     keys={KeyD:a.basket<dest-.135,KeyA:a.basket>dest+.135}
     update(.039)
     if(!p&&action&&a.t>14)use()
   }
   keys={};check(t.picked&1<<q.i,'apples '+q.i);hearAll()
 }
 enterShop("orchard");lean();hearAll();touchItem('basket',2.962)
 keys={KeyE:true};touchItem('handle',6.664);keys={};hearAll()
 touchItem('slide',3.141);hearAll();touchItem("bar")
 for(let i=0;i<28&&t.stage===2;i++){
   keys={KeyE:true};use();advance(i===0?.86:.46);keys={};advance(.899)
 }
 check(t.stage===3,'Pressing '+t.load+' · '+activity?.status);hearAll();stand();outside()
 talk('honey');enterShop('homeFarm');lean();touchItem('weight',.914);touchItem('board')
 advance(1.05);touchItem("claim0");hearAll();touchItem("claim2");hearAll()
 stand();outside();check(t.complete,'Statement')
}


tests.grain=()=>{
 talk('hugh')
 let t=tale('grist')
 approach(raceX+3.51,sluiceZ,.79);attn(raceX+2.192,sluiceZ);hearAll()
 check(activity===climbGate.task,'Reach gate')
 for(let i=windJam.length-1;i>=0;i--)touchItem('pin'+i,.542)
 hearAll();touchItem('iron');hearAll();stand()
 check(t.stage===2,'Gate lifted')
 enterShop('mill');lean();hearAll()
 for(let k=0;k<2;k++){
    touchItem('flour')
    for(let v=0;v<1550&&activity;v++){
      let g=activity.grinding()
      if(!g.running)break
      keys={KeyD:g.request-g.feed>.031,KeyA:g.feed-g.request>.031}
      update(.039)
    }
    keys={};hearAll();check(t.portion>k,'Flour '+k)
 }
 stand();outside()
 approach(bankSeat[0],bankSeat[1],1.84);attn(...bankSeat);hearAll()
 check(t.complete,'Remember');stand()
}

function inSilence(shopVisit=false){
 talk('judith');enterShop('fish');lean();hearAll()
 let t=tale('brother')
 for(let i=0;i<42&&t.stage===1;i++){
    let [from,to]=untangleHint(t.nodes)
    check(from!=null&&to!=null,'Floats '+t.nodes)
    touchItem('peg'+from);touchItem('peg'+to)
    hearAll()
 }
 check(t.stage===2,'Lost');stand();outside()
 if(shopVisit)tests.shopEdward()
 enterShop('cooper');lean();hearAll()
 touchItem('notice0');hearAll();touchItem('lower');touchItem('notice1')
 hearAll();touchItem('lower');stand();outside()
 check(t.stage===3,'Two papers')
 const b=oysterBoats[2]
 approach(b.u,b.v+2.431,.65)
 if(!crouch)toggleDive()
 attn(b.u,b.v+.957);hearAll()
 check(t.stage===4,'Found Ned')
}
function bringNed(noise=true,cut=false){
 const t=tale('brother')
 if(crouch)toggleDive()
 let waiting=0
 for(let c of netCovers){
   let [u,v]=[c.u,c.v-1.432]
   approach(u,v,.548)
   if(dist(c.u,c.v)>2.546)go(c.u,c.v-1.422,.214)
   let g=sheerLegs[t.safe]
   // Throw inland at the first two posts. At the flour wharf a
   // crate breaks the line of flight, so use the patrol's turn instead.
   const throwHere=noise&&t.safe<2
   if(throwHere){
      const k=g.anchor,ux=k[0]-8.91,vz=k[1]+15.04
      yaw=Math.atan2(x-ux,z-vz);pitch=.548
      update(.067);toss()
      check(pebble,'Ready to throw')
      advance(pebble.duration+.722)
      check(shadowSlip.retire>time+7,'Follow the sound')
      const [gx,gz]=[g.x,g.z]
      advance(.324)
      check(hypot(g.x-gx,g.z-gz)<.001,'Inspector slid while listening')
   }
   for(let j=0;j<490;j++){
      if(throwHere&&shadowSlip.retire>time+7)break
      if(t.safe===7?g.yaw<1.78&&g.x<348:g.yaw<.286&&g.z<g.anchor[1]+1.9)break
      update(.051);waiting+=.051
   }
   let old=t.attempts
   attn(c.u,c.v);check(shadowSlip.to,'No whistle '+c.i)
   for(let j=0;j<640&&shadowSlip.to;j++){
      update(.042)
      if(cut&&t.safe===8&&shadowSlip.next===9)return
   }
   check(old===t.attempts,'Spotted '+c.i+' seen '+shadowSlip.seen+' '+witnessPhase(g))
   check(t.safe>=c.i,'Did not follow '+c.i+' Ned '+sizes([ned.x,ned.z])+' phase '+witnessPhase(g))
   hearAll()
 }
 approach(judith.x,judith.z,2.19)
 hearAll();check(t.stage===6,'Judith arrived '+t.stage)
 return waiting
}
function witnessPhase(g){return sizes([g.x,g.z,g.yaw,ned.x,ned.z,time])}
function netEnd(isPublic,promise=false){
 const t=tale('brother')
 if(isPublic){
   approach(355.76,40.787,.746);attn(355.76,39.656)
 }else{
   approach(348.966,39.5,.76);attn(pullLocation.x,pullLocation.z)
 }
 hearAll();check(t.complete&&t.public===isPublic,'Witness')
 check(isPublic?abs(shedWindow.rotation.y-leafOpen)<.02:abs(shedWindow.rotation.y)<.02,'Shutter facing')
 check(isPublic?bellCaller.group.visible&&ned.group.visible:!ned.group.visible&&netHouse.shopHinge.rotation.y===0,'Witness position')
 if(!isPublic&&promise){
    // His sister's next line must not summon him onto the steps again.
    speech('netBack');advance(.411)
    check(!ned.group.visible&&listening(),'Supper behind the closed shutter')
    hearAll()
 }
 return {retries:t.attempts}
}
tests.net=()=>{inSilence();bringNed(false);return netEnd(false)}
tests.together=()=>{inSilence();bringNed();return netEnd(true)}
tests.silence=inSilence
tests.lastStack=()=>{
 const t=tale('brother')
 t.stage=4
 for(let hz of [15,19,24,29.97,30,48,50,59.94,60,72,80,90,120,144,165]){
    for(let i=0;i<netCovers.length+1;i++){
       t.safe=i;putDownCargo(t);callAlong(t,i+1)
       const w=shadowSlip
       check(w.to,'No walk '+i)
       for(let f=0;f<24*hz&&w.to.length;f++){
          let step=betweenStacks(w,1/hz)
          check(step||!w.to.length,'Stuck by cargo '+[i,hz,ned.x,ned.z])
          check(free(ned.x,ned.z),'Cargo clipping')
       }
       check(!w.to.length,'Long detour')
    }
 }
 t.safe=8;shadowSlip=null
 travelTo(348.35,19.21);advance(12,.03333)
 check(t.stage===5&&t.safe===9&&!t.attempts,'Eighth cover')
 approach(judith.x,judith.z,2.19)
 hearAll()
 check(t.stage===6,'Net house')
 netEnd(false)
}
tests.signal=()=>{
 let t=tale('brother');t.stage=4;t.safe=0
 travelTo(161.7,7.44);advance(.16);bringNed(false);return netEnd(false)
}

function objectShelf(side){
 const stage=new T.Scene(),cam=new T.OrthographicCamera(-6.1,6.1,3.74,-3.74,.05,60)
 const light=new T.DirectionalLight(0xffefd2,2.15)
 stage.background=new T.Color(0x756968)
 light.position.set(-5,6,8)
 stage.add(light,new T.HemisphereLight(0xfff4f0,0xcfdeea,1.77))
 cam.position.set(0,8.45,17);cam.lookAt(0,0,0)
 const info=[]
 for(let [i,name] of 'hen reed basket bucket wheel axe spoon mallet stool apple bowl pot'.split(' ').entries()){
   if(!figures[name])continue
   const f=figures[name]
   let height=1.87*f.size.y/Math.max(...f.size.toArray())
   let g=cast(stage,name,(i%5-2)*2.394,0,side?-HALF:0,height)
   g.position.y=(1-Math.floor(i/5))*2.56-height*.5
   info.push([name,...f.size.toArray().map(v=>v.toFixed(3))].join(' '))
 }
 R.render(stage,cam)
 return info
}

// The boat has inertia and a cross-current. Control it using the same
// strokes and drag as the player's steering sweep, including a yielding stop.
function steerArrival(untilStep=2,fast=false){
 const a=activity
 check(a?.kind==='landing','Approach')
 if(!a.step){
   hearAll()
   keys={KeyW:true};advance(.093);keys={}
 }
 check(a.step===1,'Oar')
 for(let i=0;i<3400;i++){
   if(a.section>=untilStep&&untilStep<2)return
   if(a.near&&a.pace<2.121)break
   let [u,v]=a.u>352?[348,-59]:a.u>283?[275,-57]:a.u>253?[246,-51]:[209,-20.89]
   const slow=a.cross>0&&a.cross<26.2&&a.u<289||a.u<214&&a.v> -24
   const goal=Math.atan2(v-a.v,a.u-u)
   const turn=goal-a.heading-.259*a.spin
   keys={KeyA:turn>.016,KeyD:turn<-.016,KeyW:fast&&!slow&&a.u>221,KeyS:slow}
   update(.063)
   check(a.trial===0,'River collision '+[a.u,a.v,a.section,voiceId])
 }
 keys={}
 check(a.near,'Did not reach red cloth '+[a.u,a.v])
 attn(211.51,-17.73)
 check(a.step===2,'Catch post '+[a.step,a.pace])
 hearAll()
}
tests.steer=()=>{startArrival();steerArrival()}
tests.catchUp=()=>steerArrival(2,true)
tests.firstBend=()=>steerArrival(1)
tests.comeIn=()=>steerArrival()
tests.quay=()=>{
 const a=activity
 check(a?.kind==='landing'&&a.step===2,'Moored')
 hearAll();advance(1.77);attn(211.186,-17.528)
 hearAll()
 check(a.step===3,'Quay')
 go(209,-12.29)
 attn(207.316,-12.756);hearAll()
 check(a.drink,'Cup')
 go(209,-10.511)
 attn(209.058,-8.798);hearAll()
 check(a.step===4,'Clerk asks')
}
function callToDesk(who){
 const a=activity
 hearAll()
 check(a?.kind==='landing'&&a.step===4,'Witness')
 if(who==='seaman')attn(210.538,-11.106)
 else attn(207.316,-12.756)
 hearAll()
 check(a.step===5&&journey.witness===who,'Call a witness')
 if(dist(208.918,-9.292)>2.49)go(209,-10.45)
 attn(208.918,-9.292);hearAll();advance(.184)
 check(a.step===6,'Read back')
}
tests.askAtWharf=()=>callToDesk('cox')
tests.answerAtWharf=()=>{
 hearAll();attn(209.058,-8.798);advance(.66)
 check(activity?.objection==='face'&&journey.entry==='face','Answer clerk')
}
tests.afterWharf=()=>{
 check(journey.entry==='face'&&activity?.objection==='face','Lost reply')
 hearAll();advance(.21);hearAll()
 check(room==='workshop'&&hypot(returnSpot[0]-places.workshop.x,returnSpot[1]-places.workshop.z)<1.391,'Return to workshop')
 check(namesAtLanding()[0]==='inkSpoke','Newspaper memory')
}
tests.earlyTalk=()=>{
 const a=startArrival({step:4,section:2,seen:{},drink:true,trial:0})
 advance(.19)
 check(voiceId==='upName7','Question')
 attn(207.316,-12.756)
 check(a.step===5&&voiceId==='upName7','Interrupted clerk')
 go(209,-10.308)
 for(let i=0;i<880&&voiceId!=='upInk2';i++)update(.071)
 check(voiceId==='upInk2','Wet ink')
 attn(208.918,-9.292)
 check(a.step===6&&voiceId==='upInk2','Interrupted read back')
 for(let i=0;i<280&&voiceId!=='upInk4';i++)update(.071)
 check(voiceId==='upInk4','No read back')
 tests.answerAtWharf()
 tests.afterWharf()
}
function witnessAt(who,reply='page'){
 callToDesk(who)
 atTheLedger(reply)
 check(room==='workshop'&&!inPrologue,'Work after landing')
}
tests.witness=()=>witnessAt('seaman')
tests.coxtalk=()=>witnessAt('cox','face')
tests.pilot=()=>{tests.ocean();tests.comeIn();tests.quay();tests.witness()}

tests.avoidScow=()=>{
 // A bad heading, a failure to yield, and passing the wharf must rewind
 // just the relevant bend. Never repeat the open sea or erase day choices.
 const result=[]
 for(let [section,target,cause] of [[0,-27,'upScrape'],[1,-42,'upSide'],[2,-59,'upCatch2']]){
   const a=startArrival({step:1,section,seen:{},trial:0})
   for(let k=0;k<1190&&!a.trial;k++){
      const aim=Math.atan2(target-a.v,12)
      const delta=aim-a.heading-.23*a.spin
      keys={KeyA:delta>.02,KeyD:delta<-.02}
      update(.067)
   }
   keys={}
   result.push([a.trial,a.u,a.v,a.section,voiceId,queue[0]])
   check(a.trial===1&&a.section===section&&(voiceId===cause||queue[0]===cause),'Missed cause '+[section,cause,JSON.stringify(result)])
 }
 return {hits:result}
}

function watchedAt(n){
  const cam=[[8.67,5.34,10,0,-.19],[8.572,5.6,6.25,2.19,-.21],[6.32,3.79,10.2,.04,-.173],[11.4,6.32,8.41,.6,-.27],[9,4,18,-21,-.11],[9,4,1,-43,-.059],[9,4,-8,-69,-.048],[9,4,10,-93,-.042],[14,5,4,2,-.135],[6,1,8,6,-.061]][n]
  const [u,v,U,V,pic]=cam||[[10.27,2.24,10,.03,-.163],[9.5,5.71,12,4.11,-.278],[9.2,5.22,7.8,-14,-.095],[9,3.9,-8,-69,-.049],[9,4,10,-93,-.032],[9.93,5.09,11.46,3.48,-.71]][n-10]
  travelTo(u,v,Math.atan2(u-U,v-V),pic)
  watching=n>=4&&n<8;waiting=watching
  if(watching){studied=n-4;walker=-V}
  else{studied=0;walker=0}
  bankScene.boat=null
  if(n===12){watching=true;studied=1;walker=21;bankScene.boat={age:7.68,which:1,notice:0}}
  else if(n===13||n===14){watching=waiting=keys.KeyZ=true;studied=n-11;journey.bankWatch=3;walker=-V}
  else if(n===15){watching=true;studied=3;walker=74;bankScene.boat={age:7.83,which:2,notice:0}}
  else {journey.bankWatch=3;bankScene.boat=null}
  advance(.44);hush();light();render()
}

function holdWatchPicture(n){
 const g=guards[0],v=68.34,u=-7.88,d=n%5
 phase=n>=5?1:0;night=phase?1:.043
 const start=[[u,v+3.68],[u+1.947,v+1.52],[u+3.414,v-.041],[u+1.884,v-.874],[u+.73,v+1.48]][d]
 travelTo(...start,Math.atan2(start[0]-u,start[1]-v),[-.17,-.242,-.187,-.311,-.266][d])
 light();hideGround()
 for(let i=0;i<18;i++){
    time+=.045
    g.group.position.set(u,height(u,v),v)
    g.group.rotation.y=g.yaw=0
    g.x=u;g.z=v;g.alert=n>=10?.876:0
    g.group.visible=true
    watchBearer(g,false,.045);lightWatch()
 }
 hush();render()
}
tests.yardGrid=()=>{
 const room=[]
 for(let v=53;v<59;v+=.25){
   let line=''
   for(let u=3;u<23;u+=.25)line+=free(u,v)?'.':solid(u,v,.26)?'#':'O'
   room.push(v.toFixed(2)+': '+line)
 }
 return [room,[5,6,7,15,16,17,18,19].map(u=>[u,...[54,56,57,58].map(v=>+underfoot(u,v).toFixed(2))])]
}

function yardPicture(n){
 const [u,v,a,b,p]=[
   [15.936,57.744,15.258,56.609,-.476],[16.349,57.39,17.5,54.81,-.03],[16.461,56.941,16.503,56.17,-.547],
   [16.748,56.858,16.491,56.221,-.678],[16.113,57.529,16.535,56.235,-.437],
   [17.589,58.053,17.49,56,-.17],[17.541,58.051,17.4,56,-.288],[17.498,56.661,17.9,54,.007]
 ][n]
 travelTo(u,v,Math.atan2(u-a,v-b),p)
 journey.hammer=n>0&&n<5;journey.offered=!!n;journey.favours=true
 journey.pulled=[0,0];journey.boardDown=lowBoard.open=n>=6
 nailHeads.forEach(o=>o.visible=n<=4);nails=n<=4?0:2
 pry.work=-1;pry.resting=0;pry.reach=0
 if(n>=5){phase=1;night=1;crouch=n===7}
 holding=false;advance(.352)
 if(n>=2&&n<=4){holding=true;takeNail(0);advance([0,0,.52,1.881,2.477][n])}
 if(n>=6)advance(.802)
 hush();light();render()
}
function seeOrchard(risk=false){
 approach(16.744,59)
 go(17.447,57.787)
 hearAll();attn(17.513,54.829);hearAll()
 check(journey.offered,'Hammer offered')
 attn(gideon.x,gideon.z);hearAll()
 check(journey.appleWages,'Wages')
 go(15.607,57.617)
 attn(15.321,56.68)
 check(journey.hammer,'Got hammer')
 go(16.541,57.155)
 if(risk){
   holding=true;attn(16.5,56.121);advance(1.391);holding=false
   check(journey.pryWarnings===1&&!nails,'Stopped by Gideon')
 }
 hearAll()
 for(let [i,a] of [16.5,18.5].entries()){
   go(a,57.316)
   for(let j=0;j<190&&nailHeads[i].visible;j++){
     if(pry.checking&&pry.work>=0)holding=false
     if(!pry.checking&&pry.work<0){holding=true;attn(a,56.12)}
     advance(.108)
   }
   holding=false;update(.037)
   check(!nailHeads[i].visible,'Still nailed '+[i,pry.resting,time,pry.course,pry.checking,pry.work,gideon.x,gideon.z,journey.pulled])
 }
 check((journey.pryWarnings||0)===(risk?1:0),'Read footsteps')
 check(nails===2&&!free(17.5,56,true),'Waiting for dark')
 hearAll()
 attn(18.397,56.11);hearAll()
 check(!journey.boardDown,'Got out too soon')
 go(15.606,57.868);attn(15.277,56.614);hearAll()
 check(!journey.hammer&&journey.lent,'Returned hammer')
}
tests.yard=()=>seeOrchard(true)

function gatePicture(n){
 const [u,v,a,b,p]=[
   [6.407,59.547,6.07,57.39,-.26],[6.073,57.526,7.494,57.456,-.291],[6.262,58.277,6.65,56.28,-.177],
   [6.487,57.838,6.54,56.39,-.168],[6.434,57.573,6.411,56.39,-.086],
   [6.328,58.487,6.283,56,-.14],[6,60.47,6,56,.114],[5.94,55.197,6.28,56,-.098],
   [6.013,57.47,7.55,57.307,-.438],[6.251,58.167,6.469,56.48,-.169],
   [5.87,62.892,5.84,56,.138]
 ][n]
 travelTo(u,v,Math.atan2(u-a,v-b),p)
 const l=lifting
 gateOpen=n===5||n===6||n===7
 boxMoved=n>0
 weight=n===0?0:n===2?2:10
 journey.lowGate=n===5
 holding=l.pulling=false;l.pinned=null;l.t=0;l.grab=0
 if(n>7){phase=1;night=1}
 restoreYard()
 if(n>=8)street(0,false)
 advance(.236)
 if(n===3||n===4||n===9){
    tryGate();holding=true;advance(n===3?1.395:2.21)
 }
 hush();light();render()
}
function pulleyTest(low=false,tryAll=false){
 approach(6.19,61.73);go(6.125,59.192);hearAll()
 attn(6,57.883);hearAll()
 check(boxMoved,'Moved box')
 go(6.245,57.535)
 function pullAt(stop){
   holding=true;attn(6.419,56.473)
   for(let i=0;i<60&&lifting.pulling&&lifting.t<stop;i++)advance(.077)
   holding=false;advance(1.15);hearAll()
 }
 function draw(i){
   attn(7.41,56.694+.462*i);advance(.385)
 }
 if(tryAll){
   draw(0);pullAt(.965)
   check(!gateOpen&&balance()===2,'Too light')
   draw(3);draw(2);pullAt(.948)
   check(!gateOpen&&balance()===14,'Too heavy')
   draw(3)
 }else draw(3)
 draw(1)
 check(balance()===10&&!gateOpen,'Needs release')
 hearAll()
 if(tryAll){
   pullAt(.327)
   check(!gateOpen,'Too soon')
   pullAt(1.1)
   check(!gateOpen&&journey.shedNoise,'Crash')
 }
 pullAt(low?.548:.816)
 check(gateOpen&&!!journey.lowGate===low&&free(6.24,56,true)&&free(6.24,56)!==low,'Lift '+[gateOpen,journey.lowGate,weight,lifting.t])
 if(low)toggleDive()
 go(6.195,52.416);go(6.195,57.4)
 if(low)toggleDive()
 go(6.111,62.158)
}
tests.balance=()=>pulleyTest(false,true)
tests.lowGate=()=>pulleyTest(true)


function kitchen(wake=false){
 rehearse();hearAll();check(room==='home','Home')
 go(-1.03,1.54);attn(-1.58,.12);hearAll()
 check(supper&&!household.voice,'Silent meal')
 go(.655,1.572)
 if(wake){
    go(.598,-.388);go(.608,.585);advance(.32)
    check(household.threat,'Floor noise')
    if(wake===2){
      toggleDive();go(2.07,.598);advance(6.981)
      check(!household.threat&&x>1.5,'Hidden')
    }else{
      advance(4.31);check(!household.threat&&z>2,'Spotted')
    }
 }
 if(!crouch)toggleDive()
 if(x<.62)go(.663,1.296)
 go(.43,1.156);go(.452,-2.176);go(2.897,-2.229)
 attn(3.518,-3.444,.722,1.695);advance(.64)
 check(household.bolts[0].open&&!household.bolts[1].open,'Upper')
 attn(3.518,-3.444);advance(.64)
 check(household.bolts.every(t=>t.slide.position.x<-.17),'Both')
 attn(3.4,-3.494);check(!room&&phase===1&&!crouch,'Kitchen exit')
}
tests.kitchen=()=>kitchen()
tests.floor=()=>kitchen(1)
tests.hideRoom=()=>kitchen(2)
tests.warehouse=()=>{
 check(gateOpen&&phase===1,'Ready to go')
 toggleDive()
 for(let [a,b] of [[-4,85.495],[6.864,85.436],[7.882,77],[7.916,67.434],[6.189,61.589],[6.23,55],[6.188,52.706]])go(a,b)
 yaw=1.161;pitch=.527;update(.115);toss();check(pebble.contact==="shed"&&pebble.finish.x>4,"Stone passed through the wall");advance(3.297)
 check(routeName==='Loading shed','Wrong way')
 approach(11,1);go(11,-5);check(safe,'Bank')
}

tests.stones=()=>{
 resetStreet()
 phase=1;night=1;light()
 travelTo(3.012,68.537,.266,.327)
 advance(.325)
 keys.KeyQ=true;liftPebble();advance(.04);keys.KeyQ=false;letFly()
 check(pebble,'No stone')
 const low=pebble
 check(low.contact==='cargo'&&low.finish.z>=65.703,'low hit '+low.contact+' '+sizes(low.finish.toArray()))
 // Standing in the open by the stack draws the nearest man after
 // that noise. Try the second cast from a fresh run, same footing.
 advance(1.851);hush();resetStreet()
 travelTo(3.012,68.537,.266,.327)
 advance(.325)
 keys.KeyQ=true;liftPebble();advance(.893);keys.KeyQ=false;letFly()
 let high=pebble
 check(high,'No stone lifted '+[time-tossTime,paused,transition,!!windStone,caught]);check(high.charge>.991&&high.finish.z<62,'lob '+high.contact+' '+sizes(high.finish.toArray()))
 advance(1.731);hush()
 let p=guards.find(g=>g.foolAt!=null&&hypot(g.foolX-high.finish.x,g.foolZ-high.finish.z)<2)
 check(p,'Nobody heard the second stone '+high.contact+' '+sizes(high.finish.toArray()))
 followClatter(p.foolX,p.foolZ,high.contact)
 check(p.wait>1.82,'Repeated stones were ignored')
 return [low,high].map(o=>[o.contact,sizes(o.finish.toArray())])
}


// Exercise the in-world targets, not direct changes to story progress.
function playPitch(inspect=true){
 const result=tale('pitch')
 approach(6,122,1.042)
 attn(martin.x,martin.z);hearAll()
 check(result.stage,'Invitation')
 const d=lottery.bed.position
 attn(6,d.z+.154)
 check(activity?.kind==='pitch','Table')
 const a=activity
 for(let [u,v] of [[0,0],[.236,.236],[-.236,-.118]]){
    advance(5.46);hearAll()
    check(a.anim==='lead'&&action,'No offer to throw '+a.anim)
    let pt=new V(d.x+v,d.y+.002,d.z-u).project(C)
    benchCursor({clientX:(pt.x+1)*.5*innerWidth,clientY:(1-pt.y)*.5*innerHeight})
    const [angle,p]=tossToward(u,v,0)
    check(abs(angle-a.angle)<.017,'Aim offset '+[a.angle,angle])
    keys.KeyE=true;use()
    advance(Math.acos(1-2*p)/(.856*PI),.026)
    check(abs(p-holdCounter(a))<.04,'Wrong power')
    keys.KeyE=false;update(.00001)
 }
 advance(1.41);hearAll()
 check(a.anim==='end'&&result.scores,'Never settled')
 const scores=result.scores
 check(scores[0]>0,'Always missed')
 if(inspect&&!result.complete){
    advance(1.749);use();advance(1.763)
    check(a.anim==='study'&&action,'Pick up')
    use();advance(.814)
    check(result.complete&&journey.kits.portrait,'Did not turn')
    hearAll();advance(1.234)
    check(!activity,'Stuck studying')
 }else endActivity()
 return {winner:scores[0]===scores[1]?'draw':scores[0]>scores[1]?'Boston':'Martin',scores}
}
tests.pitch=playPitch
tests.piece=()=>{
 playPitch(false)
 check(!activity&&tale('pitch').stage===2,'Interrupted')
 attn(6,lottery.bed.position.z+.154)
 advance(2.429)
 check(activity?.anim==='study'&&action,'Did not pick back up')
 use();advance(1.13);hearAll()
 advance(1.24)
 check(!activity&&tale('pitch').complete,'Did not finish interrupted story')
 return playPitch()
}
tests.steps=()=>{
 approach(58,41.7,.81);attn(wim.x,wim.z);hearAll()
 check(journey.comments.stoopBoard,'Wim')
 let p=wim.pod,u=p.x-p.b.w*.5
 go(u-.52,p.z-1.376)
 attn(u+.313,p.z+.086)
 check(activity?.kind==='rap','Brick')
 advance(1.121);hearAll()
 go(u-1.129,p.z+1.11)
 attn(u-.015,p.z+1.111)
 check(activity?.kind==='rap','Wood')
 advance(1.121);hearAll()
 go(u-.79,p.z-1.284)
 go(57,42.1);advance(.174);hearAll()
 check(journey.comments.stoopDone,'No answer from Wim')
}
tests.porchSeat=()=>{
 approach(149,127,1);attn(rebecca.x,rebecca.z);hearAll()
 const [u,v]=rebecca.pod.seats[0]
 attn(u,v);hearAll()
 check(activity?.kind==='stoop','Not sitting')
 for(let i=0;i<2;i++){attn(rebecca.x,rebecca.z);hearAll()}
 check(journey.comments.stoopWindow,'Did not hear her last story')
 endActivity()
 advance(.626)
 check(!activity&&!passengersLegs.visible,'Standing')
}

function tavernClick(a,o,target){
 const p=target==='cup'?o.cup.position.clone():o.die.position.clone()
 if(target==='cup')p.y+=a.anim==='return'?-.08:.09
 p.add(o.table.position).project(C)
 check(abs(p.x)<.987&&abs(p.y)<.99,'Off camera '+[target,a.anim,p.x,p.y])
 benchCursor({clientX:(p.x+1)*.5*innerWidth,clientY:(1-p.y)*.5*innerHeight})
 check(action,'Missed '+target+' '+[a.anim,a.hand.x,a.hand.y])
 use()
}
function playBarlow(cover=true,breakOff=false){
 const t=tale('barlow')
 if(!room)door(-14,60.7,'tavern')
 hearAll();go(-1.651,1.82)
 attn(ivBoardX,ivBoardZ)
 let a=activity
 check(a?.kind==='barlow','Sitting at the Crown')
 const o=indoor.scene.userData.ordinary
 let seen=false,asked=false
 let start=time
 for(let i=0;i<12000&&activity===a;i++){
    update(.057)
    if(a!==activity)break
    if(a.anim==='arrival'&&cover&&!a.covered&&a.visit>1.316){
       tavernClick(a,o,'cup');check(a.covered,'Cup not over die')
    }
    if(a.anim==='ready'&&time-a.started>2.681&&time>a.next&&time-a.lastDie>.753){
       if(a.t>.95&&t.rolls===0){check(action,'Die reticle');use()}
       else tavernClick(a,o,t.pot>=7||t.scores[0]+t.pot>=15?'cup':'die')
    }
    if(a.anim==='speak'&&voiceId==='ivFix9')asked=true
    if(a.anim==='speak'&&voiceId==='ivFix13')seen=true
    if(a.anim==='return'&&time-a.start>1.04)tavernClick(a,o,'cup')
    if(breakOff&&t.visited&&t.traded&&t.rolls>=3&&a.anim==='ready'){
        endActivity();check(!activity,'Bench release')
        let total=t.scores[0]+t.scores[1]+t.pot
        outside();door(-14,60.7,'tavern');go(-1.652,1.821)
        attn(ivBoardX,ivBoardZ)
        a=activity;breakOff=false
        check(a?.kind==='barlow'&&total===t.scores[0]+t.scores[1]+t.pot,'Bank after stepping away')
    }
 }
 check(t.won&&asked&&seen&&t.covered===cover&&!coatWon,'Lost story '+JSON.stringify([a.anim,t,asked,seen,coatWon]))
 if(cover)hearAll()
 go(-.051,1.452);go(-.012,-2.197);go(-1.657,-2.213)
 attn(pegX,-3.383)
 check(t.complete&&coatWon&&bribe,'Coat still pegged')
 hearAll();go(-.15,-1.813);go(0,1.784)
 outside()
 return {seconds:Math.round(time-start),rolls:t.rolls,scores:t.scores,losses:t.losses||0,covered:t.covered}
}
tests.barlow=playBarlow
tests.barlowOut=()=>playBarlow(false,true)
tests.innWater=()=>{
 door(-14,60.7,'tavern');go(2.727,.713)
 attn(2.916,-.51);advance(1.43)
 check(activity?.kind==='waterJug'&&action,'Early grasp')
 use();advance(4.01)
 check(action,'Drink before the end of the line')
 use();advance(.68);check(waterCup,'No early cup')
 hearAll();outside()
}
tests.innCup=()=>{
 door(-14,60.7,'tavern')
 go(2.851,.721)
 attn(3.416,-.636)
 check(listening()&&tale('barlow').limits,'No bottle caution')
 hearAll();attn(2.916,-.51)
 check(activity?.kind==='waterJug','Did not reach for jug')
 advance(4.11)
 check(action,'Cup unreachable')
 use();advance(.698)
 check(!activity&&waterCup,'No water after service')
 hearAll();outside()
}

function seePlaning(n){
 if(activity)endActivity()
 fitted=false
 journey.sashWork=null
 enter('workshop')
 hush()
 const o=indoor.scene.userData.sash,s=windowState()
 let steps=['jam','jam','tool','pins','dropped','lift','plane','shave','restore','hammer','prop','done']
 const moving=n>=12
 const show=moving?[1,3,4,5,5,5,5,5,5,5,5,5,7,7,7,7,9,10,10,10,10,10,10][n-12]:n
 s.step=steps[show]||'jam'
 if(show>=4){s.pulled=[0,1,2];s.lost=2}
 if(show===8)s.passes=[2,2]
 if(show>=10)s.strikes=[2,2,2]
 if(show===11)fitted=true
 layTools(o,s)
 if(n===1){x=3.624;z=-.016;yaw=-HALF;pitch=-.052}
 if(n>=2&&typeof workWindow==='function'){
    return seeCut(aPlan(o,s),n)
 }
 advance(.517);hush()
 C.updateMatrixWorld(true);render()
}
function seeCut(a,n){
 startActivity(a)
 const {o,s}=a
 if(n===3||n===9){
   fingerOn(a,o.pins[1].position)
   saAim(a)
 }
 if(n===12){aimWork(4.58,1.185,0);advance(.523)}
 else if(n===13){aimWork(...o.pins[1].position.toArray());keys={KeyE:true};advance(.379);keys={}}
 else if(n===14){aimWork(4.526,1.141,-.047);advance(.279)}
 else if(n>=15&&n<24){aimWork(4.591,1.522,0);advance(.196+(n-15)*.314,.034)}
 else if(n===28){aimWork(...o.pins[1].position.toArray());advance(.235)}
 else if(n===29){aimWork(4.461,1.392,.698);advance(.472)}
 else if(n>=30){
   endActivity()
   fitted=true
   enter('home');afterSupper(true)
   x=3.89;z=.164;crouch=true
   advance(.287);nightSash()
   advance(.173+(n-30)*.339);hush();render();return
 }
 else if(n===7||n>=24&&n<=27){
    const sign=n>=24?1:-1
    if(n===25||n===27)s.passes[0]=2
    fingerOn(a,new V(viceX+sign*.433,viceY,viceZ));saAim(a);use()
    advance(.11)
    fingerOn(a,new V(viceX+sign*.127,viceY,viceZ))
    advance(n===26?.379:n===27?.047:.251,.014)
 }else advance(.093)
 hush();C.updateMatrixWorld(true);render()
 return [s.step,a.slot,a.u]
}
function aimWork(x,y,z,click=true){
 const p=new V(x,y,z).project(C),s=windowState()
 check(abs(p.x)<.99&&abs(p.y)<.99,'Off screen '+[s.step,x,y,z,p.x,p.y])
 benchCursor({clientX:(p.x+1)*.5*innerWidth,clientY:(1-p.y)*.5*innerHeight})
 check(!click||action,'No '+[s.step,activity?.anim?.n,x,y,z])
 if(click)use()
}
function trySash(stopAt){
 if(room!=='workshop')enter('workshop');hearAll()
 if(atVice(windowState())){go(viceX,1.157);attn(viceX,.121)}
 else {
    go(1.06,1.68);go(3.759,1.275);go(3.751,.213)
    attn(4.536,0)
 }
 check(activity?.kind==='joinery','Not working')
 const a=activity,s=a.s,o=a.o
 function next(step,delay,wait=true){
    advance(delay,.043);keys={}
    if(wait){
       if(step==='done')afterReply('saLead3',.971)
       else movingOn(step==='shave'?.396:.812)
    }
    check(s.step===step,'Expected '+step+' got '+s.step)
 }
 if(s.step==='jam'){
    aimWork(4.58,1.185,0)
    next('tool',1.46)
    aimWork(4.468,1.157,.245);next('pins',.591)
 }
 if(s.step==='pins')for(let i of [2,0,1]){
    if(s.pulled.includes(i))continue
    aimWork(...o.pins[i].position.toArray())
    if(stopAt==='nail'&&i===0){
       advance(1.718);hearAll()
       check(s.pulled.length===1&&a.anim.p<1,'Partial tug')
       return
    }
    keys={KeyE:1}
    next(i===1?'dropped':'pins',1.769)
 }
 if(s.step==='dropped'){
    aimWork(4.526,1.141,-.047);next('strip',.723,false)
    aimWork(4.568,1.537,-.536);next('lift',.984)
    aimWork(4.591,1.522,0);next('plane',3.124)
 }
 if(s.step==='plane'){aimWork(...o.blade.position.clone().add(new V(0,.071,0)).toArray());next('shave',.217)}
 const plane=(u,click=true)=>aimWork(viceX+u,viceY,viceZ,click)
 if(s.step==='shave'&&!s.passes[0]){
   plane(-.17);plane(-.38,false);next('shave',1.079)
   check(!s.passes[0],'Cross cut went through')
 }
 for(let side of [-1,1]){
    for(let i=s.passes[side===1?1:0];i<2;i++){
       plane(.433*side)
       advance(.35,.038)
       if(i===0&&side===1){keys={KeyA:true};advance(.478,.023);keys={}}
       else plane(.063*side,i===1)
       next(side===1&&i===1?'restore':'shave',.854)
       check(s.passes[side===1?1:0]===i+1,'Uncut')
       if(stopAt==='grain')return
    }
 }
 aimWork(viceX,viceY,viceZ);next('attach',3.076)
 aimWork(4.48,1.514,-.76);next('hammer',1.02)
 for(let i of [0,2,1,1,2,0]){
    aimWork(...o.pins[i].position.toArray())
    advance(.604)
 }
 next('test',.466)
 aimWork(4.59,1.186,0);keys={KeyE:1};next('prop',1.144)
 aimWork(4.461,1.392,.698);next('done',1.073)
 check(!activity&&fitted,'Sash')
}
tests.sash=trySash
tests.halfPin=()=>trySash('nail')
tests.halfBoard=()=>{
 const s=windowState()
 check(s.step==='pins'&&s.pulled.length===1,'Missing nail on resume')
 trySash('grain')
}
tests.endBoard=()=>{
 const s=windowState()
 check(s.step==='shave'&&s.passes[0]===1,'Lost work on reload')
 trySash()
}
function frameGulls(n){
 const g=gulls.watch.find(b=>b.u>205&&b.u<208&&!b.path.closed)
 g.flying=-1;g.yaw=1.128;g.eye=-.02
 const {u,h,v}=g
 const views=[[u+1.029,h+.422,v+.431,64],[u-1.08,h+.37,v+.117,44],[u+.34,h+.393,v-.923,41],
     [u+.017,h+.461,v+1.556,61],[u+1.81,h+.99,v+3.21,54]]
 let eye=views[n]
 let target=new V(u,h+.24,v)
 if(n>=5){
    const a=([.071,.136,.198,.255,.314,.45,.866,1.821,3.82,6.8,8.165,10.587,11.463,11.613])[n-5]
    time=11.83;g.flying=time-a
    let p=g.path.getPoint(a/11.64)
    eye=[p.x+1.614,p.y+.721,p.z+.777,58]
    target.copy(p);target.y+=.341
 }
 C.position.set(...eye.slice(0,3));C.lookAt(target)
 C.fov=eye[3];C.updateProjectionMatrix()
 x=eye[0];z=eye[2]
 hideGround();light();$('tools').style.display='none';render()
 return [g.u,h,v,gulls.watch.length,gulls.flight.count]
}

tests.waterbirds=()=>{
 const g=gulls.watch.find(b=>b.u>205&&b.u<208)
 const u=g.u+1.245,v=g.v+.994
 travelTo(u,v)
 crouch=true
 advance(.568)
 check(g.flying<0,'Quiet approach disturbed a gull')
 crouch=false;advance(.092)
 check(g.flying>0,'Gull stayed near walker')
 advance(11.528,.038)
 check(time-g.flying<8.17&&g.flying>=0,'Landed too near walker')
 const past=g.path.getPoint(9/13),again=g.path.getPoint(4/13)
 check(past.distanceTo(again)<.0001,'Position discontinuity in orbit')
 check(g.path.getTangent(9/13).angleTo(g.path.getTangent(4/13))<.002,'Turn discontinuity')
 travelTo(209,2.98);advance(12.5)
 check(g.flying===-1,'No return')
 travelTo(g.u+2.292,g.v+4.35)
 keys={ShiftLeft:true}
 advance(.077);keys={}
 check(g.flying>=0,'Not startled by a run')
 return {roosts:gulls.watch.length,cycles:2}
}

function showPainter(k){
 const [t,l=0,cut=0,held=0,view=0]=k.slice(5).split(':').map(Number)
 if(activity)endActivity()
 rowTask=null;phase=3;started=true;night=.938;journey.loose=false
 travelTo(launchX+.81,launchZ-3.541,-3.019,-.122)
 crouch=true;light();hideGround()
 C.position.y=underfoot(x,z)+.89
 hush();spoken.add("ckSeen");skiffGuard.start=time-l
 skiffGuard.yaw=undefined
 mooringStep(.022,false)
 if(t>=0){
   journey.strands=cut
   takePainter()
   advance(t-held,.046)
   keys={KeyE:true}
   if(held)advance(held,.042)
   keys={}
 }else{
   for(let i=0;i<20;i++)waitInBoats(.047)
   if(view){
      C.position.set(launchX+2.54,1.689,launchZ-2.944)
      C.lookAt(launchX+3,.828,launchZ+2.61)
   }
 }
 if(activity?.kind==='painter'&&view){
   const target=boatLine.glint
   C.position.copy(target).add(new V(-.409,.195,.278))
   C.lookAt(target);C.fov=31;C.updateProjectionMatrix()
 }else{C.fov=68;C.updateProjectionMatrix()}
 render()
 return [activity?.kind,activity?.flash,activity?.cut]
}

function showStrait(k){
 const [t,w=0,d=0,u,v,h=-.221,j=0]=k.slice(5).split(':').map(Number)
 if(activity)endActivity()
 rowTask=null;phase=3;started=true;night=.942
 journey.loose=true;journey.way=0
 hush();resumeTrail();night=.942;light()
 keys={}
 if(w)advance(w,.0471)
 if(u){
   x=u;z=v;journey.way=1
   rowTask.angle=yaw=-3.14159+j
   pitch=h
   update(.0112)
 }else if(t){
   for(let i=0;i<t/.044&&rowTask&&room!=='office';i++){
      const r=rowTask
      if(r.comingIn){update(.044);continue}
      const [u,v]=z<12?[1132,12]:z<75?[1117,75]:[islandX,islandLand+.66]
      const diff=normTurn(Math.atan2(x-u+.19*clamp(v-z,0,13),z-v)-r.angle-r.rudder*.52)
      keys={KeyW:abs(diff)<.51,KeyA:diff<-.15,KeyD:diff>.15,KeyS:abs(diff)>1.27&&r.v>1.71}
      yaw=r.angle
      update(.044)
   }
 }
 keys={}
 if(rowTask&&!rowTask.comingIn){
    yaw=rowTask.angle+d
    pitch=h
    C.rotation.set(pitch,yaw,0)
 }
 render()
 return [x,z,rowTask?.angle,rowTask?.v,room,caught,voiceId]
}

function coilUp(){
 const r=rowTask
 check(r?.comingIn,'In the boat')
 hearAll();advance(3.67)
 const a=frontRope.getWorldPosition(new V())
 attn(a.x,a.z)
 check(r.comingIn.liftAt,'Coil')
 advance(1.97)
}
function castToOfficer(){
 const p=rowTask.comingIn
 const h=onPier.hand
 attn(h.x,h.z)
 advance(3.047)
 check(p.tied,'Line on post')
 return p
}
function disembarkNow(){
 const [u,v]=portWalk[0]
 hearAll();attn(islandX-3.271,132.328)
 check(journey.ashore&&!rowTask,'Step onto the pier')
 advance(1.532)
}
function followToOffice(){
 hearAll()
 for(let i=1;i<portWalk.length;i++){
   let pt=portWalk[i].slice()
   if(i===portWalk.length-1){pt[0]+=.74;pt[1]+=.27}
   advance(1.876)
   go(pt[0],pt[1],.33)
 }
 attn(...officerGate)
 check(room==='office','In the house')
}
function finishStage(){
 coilUp()
 castToOfficer()
 disembarkNow()
 followToOffice()
}
tests.pierOnly=()=>{
 phase=3;journey.loose=true;journey.onStage=true;resumeTrail()
 finishStage()
}
tests.lostRope=()=>{
 phase=3;journey.loose=true;journey.onStage=true;resumeTrail()
 coilUp()
 yaw=0;update(.05);use();advance(3.61)
 check(!rowTask.comingIn.liftAt,'Haul the wet line back')
 finishStage()
}
function showStage(k){
 const [n=0,view=0]=k.slice(6).split(':').map(Number)
 hush();phase=3;journey.ashore=false;journey.loose=true;journey.onStage=true;resumeTrail()
 night=.942;light()
 advance(.43)
 let a=frontRope.getWorldPosition(new V())
 if(n>0){attn(a.x,a.z);advance(Math.min(1.552,n))}
 if(n>=1.552){
   attn(onPier.hand.x,onPier.hand.z)
   advance(Math.min(5,n-1.552))
 }
 if(n>7){
    disembarkNow()
    if(n>10){advance(16);go(1141.8,147,.21);advance(4.1)}
    if(n>11){advance(4.42);go(1140.56,151.94,.21);advance(2)}
    if(n>12){advance(7.7);go(1132.32,156.44,.21)}
    yaw=Math.atan2(x-onPier.x,z-onPier.z)
    pitch=-.151
    if(view){yaw=Math.atan2(x-1147,z-115);pitch=-.28}
    update(.032)
 }else if(view===1){
    C.position.set(1145.31,2.82,132.713);C.lookAt(onPier.hand)
 }else if(view===2){
    C.position.set(1143.531,2.047,131.51);C.lookAt(1142.6,1.721,134.27)
 }else if(view===3){
    C.position.set(1138.63,4.085,127.319);C.lookAt(1144,.533,136.094)
 }
 render()
 return [onPier.hand.toArray(),rowTask?.comingIn?.tied,n,voiceId]
}

// A second way through the same stories. Earn the mare, whistle, look
// at the saddle, use the reins, and get down when the way is too narrow.
// Time deliberately includes approaching her and slowing for traffic.
let simulatedRider=false,riderMetres=0
tests.ride=()=>{simulatedRider=simulatedJog=true}
function tryRiding(u,v){
 if(!befriended||phase||room||rowTask||activity||tailWatch||escortActive()||inYard||z<6||crouch||inMeeting(x,z))return
 const s=mount
 if(dist(s.u,s.v)>3.19){
    callMare()
    if(!s.path)return
    for(let i=0;i<154&&s.path&&dist(s.u,s.v)>2.769;i++)update(.066)
 }
 if(dist(s.u,s.v)>2.856)return
 update(.032)
 let c=nearContact(s.u,s.v)
 if(!c||hypot(c.p.x-s.u,c.p.z-s.v)>.07)return
 const clear=(m,n)=>onFarRoad(m,n)&&!solid(m,n,1.42)&&!inMeeting(m,n)&&
   !nearLot(trunks,m,n).some(([a,b,r])=>hypot(m-a,n-b)<r+1.36)
 const route=footPath(s.u,s.v,u,Math.max(7,v),84000,clear,5)
 if(route.length<42)return
 yaw=Math.atan2(x-s.u,z-s.v)
 pitch=Math.atan2(c.p.y-C.position.y,dist(s.u,s.v))
 update(.007)
 if(!action)return
 use()
 check(inSaddle(),'Could not touch the saddle')
 const began=time,start=dist(u,v)
 let stop=0,near=0
 for(let i=0;i<3000;i++){
   if(dist(u,v)<6.567||time-began>start*.39+3||stop>2.31)break
   let best=dist(...route[near])
   for(let j=near+1;j<=Math.min(route.length-1,near+12);j++){
      let d=dist(...route[j])
      if(d<best){near=j;best=d}
   }
   if(near>=route.length-5)break
   const sight=steps=>{
     const [a,b]=route[Math.min(route.length-1,near+steps)]
     return Math.atan2(s.u-a,s.v-b)
   }
   let aim=sight(s.speed>4?4:3),bend=abs(normTurn(sight(12)-aim))
   let delta=normTurn(aim-s.yaw-.095*s.lean)
   let pace=abs(delta)>1.191?0:abs(delta)>.499?2:bend>.384?3.8:10.9
   keys={KeyW:pace>0&&s.speed<pace+.44,KeyS:s.speed>pace+1.15,KeyA:delta>.066,KeyD:delta<-.066,ShiftLeft:pace>6}
   const px=x,pz=z
   update(.06)
   check(inSaddle(),'Fell from saddle')
   let d=dist(px,pz)
   riderMetres+=d
   if(d<.01)stop+=.06
   else stop=0
 }
 keys={}
 activityKey('Space')
 update(.079)
 check(!inSaddle()&&free(x,z),'Unsafe dismount')
}


// Take the picture before a HUD or a subtitle is composited over it.
window.capturePractice=async input=>{
  quality=3;resize()
  if(input==='frontispiece'){
    started=false;paused=true
    placeTitleBoat();coverReady=true;dirty=true;driftCover(11022)
  }else if(Array.isArray(input)){
    started=true;paused=false
    window.viewAt(input)
  }else window.look(input)
  await document.fonts.ready
  await new Promise(resolve=>requestAnimationFrame(resolve))
  steadyView.enabled(true)
  for(let i=0;i<13;i++)render()
  return canvas.toDataURL('image/webp',.902)
}

// Test builds only. Sample the walking test through the same scene renderer
// across rooms and returns. Stills for checking occlusion and camera position
// are optional. These irregularly spaced frames aren't used for fps reporting.
let pathCheck
window.samplePath=(cadence,pictureEvery=0,qualityLevel=2)=>{
 prefs.quality=qualityLevel;applyPrefs()
 window.benchmarking=true
 pathCheck={cadence,pictureEvery,due:.05,n:0,images:[],places:new Set(),calls:0,tris:0}
 if(pictureEvery){
   const c=document.createElement('canvas')
   c.width=320;c.height=180
   pathCheck.ctx=c.getContext('2d',{willReadFrequently:true})
 }
}
function drawPathSample(){
 const p=pathCheck,gl=R.getContext()
 const place=room||activity?.kind||(rowTask?'oars':phase===1&&safe?'ford':'street'+phase)
 if(![C.position.x,C.position.y,C.position.z,C.fov].every(Number.isFinite))
   throw Error('Camera at '+place+' '+time)
 render()
 const code=gl.getError()
 if(code!==0||gl.isContextLost())throw Error('WebGL '+code+' in '+place+' at '+time)
 p.due+=p.cadence
 p.places.add(place);p.calls=Math.max(p.calls,windowInfo.calls||R.info.render.calls)
 p.tris=Math.max(p.tris,windowInfo.triangles||R.info.render.triangles)
 if(p.ctx&&p.n%p.pictureEvery===0){
   const ctx=p.ctx
   ctx.drawImage(canvas,0,0,320,180)
   const pixels=ctx.getImageData(0,0,320,180).data
   let sum=0,min=255,max=0
   for(let i=1;i<pixels.length;i+=148){
     sum+=pixels[i];min=Math.min(pixels[i],min);max=Math.max(pixels[i],max)
   }
   p.images.push({n:p.n,t:+time.toFixed(2),place,voiceId,pose:sizes([x,z,yaw,pitch]),
     luma:[min,Math.round(sum/Math.ceil(pixels.length/148)),max],jpg:ctx.canvas.toDataURL('image/jpeg',.83)})
 }
 p.n++
}
window.pathResults=()=>{
 const {n,places,images,calls,tris}=pathCheck
 const result={n,places:[...places],calls,tris,...R.info.memory,programs:R.info.programs.length,images}
 pathCheck.images=[]
 return result
}
