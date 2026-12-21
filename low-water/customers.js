// A conversation two people would have had if Boston had not turned up.
// Use the real people on their rounds. Each has to get there, and can be
// stopped on the way. The bucket alarm takes precedence over every purchase.
function visitingCustomers(){
 let current=null,soon=0,cooling=0,firstFoot=0
 const pitches=[
  ['giles','breadstall',111.28,51.33],
  ['beth','dinah',119.984,51.185],
  ['fenn','roots',136.183,53.793],
  ['abby','chandler',135.13,62.193],
  ['hal','marketfish',110.938,59.427]
 ]
 const saleFish=mesh(freshShapes.fish,marketMaterial(true))
 saleFish.visible=false
 const arrivedFish=mesh(freshShapes.fish,saleFish.material)
 arrivedFish.visible=false
 const fallAt=new V()
 const moments={
   trayWood:7,trayBarrel:5,trayPaid:5,trayNot:4,trayEgg:5,trayPin:5,
   trayFlame:5,trayMan:6,trayKept:5,rootFree:5
 }
 const after={
   trayWood:['trayMiddle','traySlip'],trayBarrel:['trayTruth'],
   trayEgg:['traySmall','traySmall2'],trayNot:['trayPeel'],trayPin:['trayPin6'],trayFlame:[null,'trayDim'],
   trayMan:['trayAsk','trayWait'],rootFree:['rootStill2','rootStill']
 }
 const groups=Object.fromEntries(Object.entries(moments).map(([name,len])=>[name,Array.from({length:len},(_,j)=>name+(j?j+1:''))]))
 function pick(name){
   const l=journey.comments
   let entry
   switch(name){
     case 'giles':entry=!l.trayWood?'trayWood':journey.day?'trayBarrel':null;break
     case 'beth':entry=tale('scales').complete?journey.choices.scales==='feed'?'trayPaid':'trayNot':'trayEgg';break
     case 'abby':entry=journey.brigade?'trayFlame':'trayPin';break
     case 'hal':entry=!l.trayMan?'trayMan':journey.day?'trayKept':null;break
     case 'fenn':entry='rootFree'
   }
   return entry&&!l[entry]?entry:null
 }
 function sceneWord(id){
    return typeof id==='string'&&(/^(tray|root[A-Z])/.test(id))
 }
 function stop(delay=9,leaving=false){
    if(!current)return
    const {visitor:g,host:h,word,participants,active,step}=current
    if(active&&(!current.ended||step+1<moments[word])){
       // Leaving the stall ends the exchange. Let the current speaker
       // finish at street volume while the player is still within earshot.
       if(sceneWord(voiceId)){
          if(leaving)leaveCaller(roleOf(voiceId),Math.min(dist(g.x,g.z),dist(h.x,h.z)))
          else hush()
       }else if(sceneWord(queue[0]))queue=queue.filter(id=>!sceneWord(id))
    }
    for(let person of participants){
       if(!person)continue
       person.bargain=null
       if(person.trail)person.trail.length=0
       person.gaze=time+.57
    }
    if(h.gear)for(let i=0;i<2;i++)h.gear.grip(i,null,0)
    if(word==='trayWood')g.gear.grip(1,null,0)
    if(word==='rootFree')onionThrow.finish()
    if(word==='trayPaid'){
       for(let r of reserve){
          if(!r.fruit.visible)continue
          r.fruit.position.copy(r.dest)
          if(!journey.comments.trayPaid){
             r.fruit.visible=false
             r.landed=false
             h.stand.goods.setMatrixAt(r.i,r.m)
             h.stand.goods.instanceMatrix.needsUpdate=true
          }
       }
    }
    saleFish.visible=false
    g.wait=time+.733
    firstFoot=0;cooling=time+delay;current=null
 }
 function approach(i){
    const [name,key,u,v]=pitches[i]
    const g=locals[name],h=locals[key],word=pick(name)
    if(!g||!h||!word||g.hidden||h.hidden||g.led||g.reclaim||g.lifting||g===activeFace||time<g.gaze)return null
    // Try either side of the expected spot if somebody is standing on it.
    const point=word==='trayPaid'?[119.804,50.375]:[u,v]
    const alt=word==='trayPaid'?[0,.105,-.129]:i===4?[0,.17,-.13]:[0,.461,-.458,.823,-.84,1.078]
    for(let xshift of alt){
       const a=xshift+point[0],v=point[1]
       if(!free(a,v)||dist(a,v)<.911||nearWheels(a,v)||horseInWay(a,v))continue
       const path=footPath(g.x,g.z,a,v,8000,(m,k)=>dist(m,k)>.83&&free(m,k),1,true)
       if(!path.length&&hypot(g.x-a,g.z-v)>.747)continue
       while(path.length&&hypot(path.at(-1)[0]-a,path.at(-1)[1]-v)<.482)path.pop()
       path.push([a,v])
       const t={slot:i,visitor:g,host:h,word,participants:[g,h],arrival:null,path,goal:[a,v],start:time,stall:0,
         active:false,lines:groups[word],step:-1,ended:null}
       current=g.bargain=h.bargain=t
       g.trail=[]
       return t
    }
 }
 function toStall(g,dt){
    const t=current
    if(t?.visitor!==g||t.arrival)return false
    let p=t.path[0]
    if(!p){t.arrival=time;return false}
    if(hypot(g.x-p[0],g.z-p[1])<.083){t.path.shift();t.stall=0;return false}
    // A customer won't walk through Boston to get to the box.
    const nearPlayer=dist(g.x,g.z)<.88&&dist(...p)<.797
    if(!nearPlayer&&movePerson(g,...p,1.547,dt)){
       t.stall=0;return true
    }
    if((t.stall+=dt)>.913){
       if(!t.again){
          const [u,v]=t.goal
          const alternate=footPath(g.x,g.z,u,v,12000,(m,k)=>dist(m,k)>.847&&free(m,k),1,true)
          if(alternate.length){t.again=true;t.stall=0;t.path=alternate.concat([[u,v]]);return false}
       }
       if(hypot(g.x-t.goal[0],g.z-t.goal[1])<.583&&t.slot!==4&&t.word!=='trayPaid')t.arrival=time
       else stop(3.97)
    }
    return false
 }
 // For the quieter resolution at the scales, Beth takes three actual
 // apples from the front of the red heap and carries them away. Leave
 // the one Boston can take up and inspect where it is.
 const reserve=[]
 function settleBeth(t,g){
    const slot=t.host.stand
    if(!reserve.length){
       const choices=[]
       for(let i=0;i<slot.goods.count;i++){
          if(i===slot.stock[0].index)continue
          const m=new T.Matrix4()
          slot.goods.getMatrixAt(i,m)
          const p=new V().setFromMatrixPosition(m).add(slot.table.position)
          const q=.12*(p.y-slot.y)-1.85*abs(49.8-p.z)-abs(119.552-p.x)
          choices.push({i,m,p,q})
       }
       choices.sort((a,b)=>b.q-a.q)
       for(let j=0;j<3;j++){
          const {i,m,p}=choices[j]
          const finish=marketMaterial()
          slot.goods.getColorAt(i,finish.color)
          const fruit=mesh(freshShapes.apples,finish,g.load)
          fruit.visible=false;fruit.castShadow=false
          fruit.quaternion.setFromRotationMatrix(m)
          fruit.scale.setScalar(.846)
          const dest=new V(.118-.084*j,.157+.029*(j===1),j===1?-.053:.019)
          reserve.push({i,m,p,fruit,dest})
       }
    }
    if(!t.active)return
    const dt=time-t.began
    if(dt<0)return
    g.load.updateWorldMatrix(true,false)
    for(let [j,fruit] of reserve.entries()){
       const a=dt-j*1.231
       if(a<0)break
       const rise=smooth((a-.482)*1.717)
       const lift=sin(PI*rise)
       const source=fruit.p.clone()
       const to=fruit.dest.clone().applyMatrix4(g.load.matrixWorld)
       const h=source.lerp(to,rise)
       h.y+=lift*.181
       if(a>.489){
          if(!fruit.fruit.visible){
             slot.goods.setMatrixAt(fruit.i,new T.Matrix4().makeScale(0,0,0))
             slot.goods.instanceMatrix.needsUpdate=true
             fruit.fruit.visible=true
             rustle(2087,.177,.047)
          }
          fruit.fruit.position.copy(g.load.worldToLocal(h.clone()))
          if(rise===1&&!fruit.landed){
             fruit.landed=true
             cue('thunk',.047,soundPlace(g.x,g.z),1.721+j*.132)
          }
       }
       if(a<1.219){
          const take=smooth(a/.449)*(1-smooth((a-.991)*4.691))
          const local=h.sub(g.group.position).applyAxisAngle(up,-g.yaw)
          // Start and end with the carrying hand back on the handle.
          const ready=new V(.221,.133,0).applyQuaternion(g.load.quaternion).add(g.load.position)
          local.y+=.049+.033*(1-take)
          local.x+=.023
          const reach=ready.lerp(local,take)
          reach.y+=sin(PI*take)*.116
          g.gear.grip(0,reach,1,.76,-.62,-.318)
       }
    }
 }
 function bethTurns(t){
    if(t.word!=='trayPaid')return 0
    return smooth((time-t.arrival)*2.41)*(t.active?1-smooth((time-t.began-3.81)*1.642):1)
 }

 // Keeping a good grip below, Giles shifts the whole load to see
 // whether he can get a finger under the cord. The knot holds.
 function tryMiddle(t,g){
    if(t.step<3)return
    if(t.think==null)t.think=time
    if(t.step>=5&&t.letGo==null)t.letGo=time
    const age=time-t.think
    const shift=smooth((age-.264)*1.423)*(1-smooth((age-3.964)*.986))
    const pull=smooth((age-.813)*1.106)*(1-smooth((age-3.445)*1.628))
    const fall=t.letGo==null?0:smooth((time-t.letGo)*1.883)
    const tug=pull*.032*(1+sin(age*12.813))
    const load=g.load
    const angle=.771*shift
    load.rotation.set(-.094*shift,.098-angle,shift*.082)
    load.position.x-=shift*.121+tug
    load.position.y+=shift*.092+tug*.381
    load.position.z+=.201*shift
    const anchor=new V(-.021,-.089,.068).applyQuaternion(load.quaternion).add(load.position)
    const grip=new V(-.032,.089,.404).applyQuaternion(load.quaternion).add(load.position)
    grip.y+=.034+tug*.583
    g.gear.grip(0,anchor,1,.119,-.113,-.883)
    g.gear.grip(1,grip,pull*(1-fall),.413,-.553,-.796)
    if(pull>.77&&tug>.049&&(!t.sound||time-t.sound>.44)){
       t.sound=time
       rustle(1267,.138,.035)
       cue('creak',.074,soundPlace(g.x,g.z),1.296)
    }
 }
 function featureFish(t,g){
    // Silas takes one from the crate Hal is carrying. The pointed end
    // stays under the hand as the fish turns tail-up, then it goes on
    // the clean side of the counter. Avoid the spurious reach of a body
    // coming in from the other side of the stall.
    if(t.word!=='trayMan'||g!==t.host||!g.gear||t.step!==5&&!t.lift)return
    if(t.lift==null)t.lift=time
    const age=time-t.lift
    const reach=smooth(age/.71),lift=smooth((age-.77)/.563),lay=smooth((age-2.245)/.682)
    const face=Math.atan2(t.visitor.x-g.x,t.visitor.z-g.z)
    const turn=smooth((age-1.316)/.899)
    g.yaw=face+normTurn(-.694-face)*turn
    g.group.rotation.y=g.yaw
    const dest=new V(g.x+.043,g.group.position.y+1.337,g.z+.538)
    const p=fallAt
    if(t.fishStart==null){
       t.visitor.load.updateWorldMatrix(true,true)
       t.fishStart=t.visitor.load.localToWorld(new V(-.041,.112,.047))
    }
    p.set(-.242,1.493,.485).applyAxisAngle(up,g.yaw)
    p.add(g.group.position).lerp(t.fishStart,1-lift).lerp(dest,lay)
    saleFish.visible=age>.713&&age<2.951
    saleFish.position.copy(p)
    saleFish.rotation.set(.016,-.991+turn*.983,1.31*lift*(1-lay),'YXZ')
    const at=new V(.127,0,.038).applyQuaternion(saleFish.quaternion).add(p)
    at.sub(g.group.position).applyAxisAngle(up,-g.yaw)
    g.gear.grip(1,at,reach*(1-smooth((age-2.87)/.437)),.73,-.59,-.023)
    if(age>2.948&&!t.setDown){
      t.setDown=true
      arrivedFish.position.copy(dest)
      arrivedFish.rotation.set(0,-.43,.192)
      arrivedFish.visible=true
      cue('thunk',.069,soundPlace(dest.x,dest.z),1.438)
    }
 }
 function face(g,dt){
    const t=current
    if(t!==g.bargain||!t.arrival)return false
    const walk=t.word==='rootFree'&&onionThrow.shift(g,dt)
    const other=t.host===g?t.visitor:t.host
    const override=t.word==='rootFree'&&onionThrow.bearing(g)
    const [a,b]=override||[other.x,other.z]
    const gaze=Math.atan2(a-g.x,b-g.z)
    const leanOver=t.visitor===g?bethTurns(t):0
    const turns=normTurn(gaze+normTurn(PI-.058-gaze)*leanOver-g.yaw)
    const lean=smooth((time-t.arrival)*1.267)
    const body=clamp(turns,-dt*3.713,dt*3.713)
    g.yaw+=body
    g.group.rotation.y=g.yaw
    const voice=activeFace===g
    const lookDown=t.active&&t.step>=1&&t.step<4&&!voice
    const q=voice?.088+.053*sin((time-voiceStart)*3.1):lookDown?.193:.046
    g.pace(g.step,walk?1:0,clamp(turns-body,-.667,.667),voice,q*lean)
    if(recoverableLoad(g))g.burden(false,dt)
    g.group.position.set(g.x,underfoot(g.x,g.z)-.016,g.z)
    if(t.word==='rootFree')onionThrow.pose(g)
    if(t.word==='trayMan')featureFish(t,g)
    if(t.word==='trayPaid'&&t.visitor===g)settleBeth(t,g)
    if(t.word==='trayWood'&&t.visitor===g)tryMiddle(t,g)
    return true
 }
 function endPart(t){
    if(t.ended!=null)return
    t.ended=time
    journey.comments[t.word]=true
 }
 function tick(dt){
    const unavailable=phase!==0||inPrologue||room||rowTask||activity||transition||journey.rest||
      inYard||tailWatch||escortActive()||journey.day===2||wayfarer.active()
    if(unavailable){
       if(current)stop()
       firstFoot=0
       arrivedFish.visible=false
       return
    }
    if(!current){
      if(time<cooling||time<soon||dist(122,54)>30.749)return
      soon=time+.578
      let picks=[]
      for(let i=0;i<pitches.length;i++){
         const [name,key,u,v]=pitches[i]
         if(dist(u,v)>14.529||!pick(name))continue
         const aim=inView(u,v,.663)?-3.11:0
         picks.push([i,dist(u,v)+aim])
      }
      if(!picks.length){firstFoot=0;return}
      if(!firstFoot)firstFoot=time
      if(time-firstFoot<.96||journey.session<10||listening())return
      for(let [i] of picks.sort((a,b)=>a[1]-b[1]))if(approach(i))break
      return
    }
    const t=current,g=t.visitor,h=t.host,near=Math.min(dist(g.x,g.z),dist(h.x,h.z))
    const targetRange=dist(...t.goal)
    if(g.reclaim||g.led||g.hidden||h.hidden)return stop(3.54)
    if(targetRange>18)return stop(3.54,true)
    if(!t.arrival){
       if(time-t.start>39.851)return stop(5.15)
       return
    }
    if(!t.active){
       if(time-t.arrival>24.226)return stop(3.77)
       if(time-t.arrival<.46||listening()||time<talkUntil||time<ambientDue||near>7.552||
          !inView(g.x,g.z,.313)&&!inView(h.x,h.z,.29)||blocked(x,z,h.x,h.z))return
       t.active=true;t.began=time
       ambientDue=time+18
       speech(...t.lines)
       return
    }
    if(listening()&&!sceneWord(voiceId)&&voiceId!=null&&!t.lines.includes(queue[0]))return stop(5.32)
    if(near>11.326)return stop(7.68,true)
    ambientDue=Math.max(ambientDue,time+1.774)
    const part=t.lines.indexOf(voiceId)
    if(part>t.step){
       t.step=part
       if(part>=Math.min(3,t.lines.length-1))journey.comments[t.word]=true
    }
    if(t.word==='rootFree'){
       if(onionThrow.tick(t,dt))endPart(t)
    }else if(!listening()){
       endPart(t)
    }
    if(t.ended!=null&&time-t.ended>1.128&&!listening())stop(7.126)
 }
 function interrupt(g){
    const t=current
    if(t&&t.participants.includes(g)){
       if(t.word==='rootFree'&&onionThrow.give(g))return true
       stop(10.01)
    }
    if(t&&t.active&&!t.participants.includes(g))stop()
    // Leave the main leads available straight away. These short answers
    // concern only people whose conversation the player actually heard.
    const log=journey.comments
    if(!g||g.key==='dinah'||g.key==='chandler'&&journey.wicks!==3)return false
    for(let [id,lines]of Object.entries(after)){
       if(!log[id])continue
       const take=lines.find(line=>line&&!log[line]&&roleOf(line)===g.role)
       if(!take||id==='rootFree'&&!journey.marketCatch?.high)continue
       log[take]=true
       if(take==='rootStill2')return sayHere(g,take,'rootWife','rootWife2'),true
       return passRemark(g,[take])
    }
    return false
 }
 return {tick,toStall,face,interrupt,stop,approach,current:()=>current,apples:()=>reserve.filter(r=>r.fruit.visible).length}
}
const marketCustomers=visitingCustomers()
