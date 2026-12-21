
// In King's account there is nobody to stop him on the near bank.
// If Boston heard the men agree to meet in the Crown he is on time.
// Without that knowledge he can still see an opening develop. A quiet
// approach, a look round a corner or simply being present will do.
// They obey the same collision, hearing and reaction rules throughout.
const changingWatch=(()=>{
 const older=guards[2],young=guards[3],pair=[older,young]
 const entries=['listShine','listWrong','listKeeps','listOff','listAsk','listBoot',
   'listInk','listCross','listFather','listTip','listStop','listLet','listSoon',
   'listHour','listUp','listTalk']
 const pattern=/^list[A-Z]/
 const byThePost=new Set(['listOver','listLong','listBy','listBack2','listName',
    'listInk2','listOffer','listForget','listLow','listEnd','listAcross','listShadow',
    'listStraight','listStraight2','listQuiet2','listFront','listStill','listHide','listNear',...entries])
 const directions=new Set(['listCome','listCare'])
 let disturbed=false,recovered=false,firstMover=null,answerTime=0
 let stage='',clock=0,still=0,last=0,line=0,said=0
 let apart=0,plans=0,returning=false,hour=false,spokenHere=false
 function reset(){
    stage='';clock=still=last=line=said=apart=plans=0
    returning=hour=spokenHere=disturbed=recovered=false;firstMover=null;answerTime=0
    for(const g of pair){
       g.reliefWalk=null;g.missing=false;g.lookDown=g.rollTurn=g.closeLamps=0;g.fold=0;g.seenPeek=-100
       g.listHand?.rest()
    }
 }
 function speaker(id){
    if(!pattern.test(id))return
    const role=roleOf(id)
    if(directions.has(id)&&currentTalker?.guard)return currentTalker
    return role==='watch'?older:role==='relief'?young:null
 }
 function onList(id){
    return byThePost.has(id)
 }
 function turn(g,a,b,r){
    const diff=normTurn(Math.atan2(a-g.x,b-g.z)-g.yaw)
    g.yaw+=clamp(diff,-r,r)
    return abs(diff)
 }
 function send(g,u,v){
    let path=footPath(g.x,g.z,u,v,6500,free,1,true)
    if(!path.length&&hypot(u-g.x,v-g.z)>1.31)return false
    // Remove collinear points without cutting round a blocked corner.
    const route=[]
    for(let i=0;i<path.length;i++){
       const [a,b]=path[i],p=path[i-1],q=path[i+1]
       if(p&&q&&2*a===p[0]+q[0]&&2*b===p[1]+q[1])continue
       if(i===0&&hypot(a-g.x,b-g.z)<.136)continue
       route.push([a,b])
    }
    if(free(u,v))route.push([u,v])
    g.reliefWalk={u,v,route,halt:0}
    g.wait=0;g.trail=[];g.goal=null
    return true
 }
 function gather(){
    if(!send(older,1.199,10.33)||!send(young,.799,8.847)){
       for(let g of pair)g.reliefWalk=null
       return false
    }
    stage='meeting';last=time
    return true
 }
 function leave(){
    stage='leaving';last=time
    // Peel away together, then fall into single file on the road uphill.
    if(!older.missing)send(older,-12.31,49.133)
    if(!young.missing)send(young,-16.153,49.741)

    if(young.reliefWalk)young.reliefWalk.at=time+1.426
 }
 function cueLine(id){
    const g=speaker(id)
    if(listening()||time<talkUntil||transition||paused||!g||dist(g.x,g.z)>21.64)return false
    converse(id)
    spokenHere=true
    return true
 }
 function abort(){
    returning=stage==='paper'||line>0
    cutShort()
    stage='away';last=time;apart=0
    firstMover=pair.find(g=>g.mode!=='walk')
    if(!disturbed&&firstMover&&firstMover===older&&young.mode==='walk'&&dist(1,10)<15)answerTime=time+1.481
    disturbed=true
    for(let g of pair)g.reliefWalk=null
 }
 function cutShort(){
    // If he is interrupted in the middle of a sentence, come back
    // to the thought, rather than playing the reply without its cue.
    if(stage==='paper'&&line>0&&((entries[line-1]===voiceId&&until>time+.39)||queue.includes(entries[line-1])))line--
    queue=queue.filter(id=>!onList(id))
    if(onList(voiceId)){
       const hold=queue
       hush()
       queue=hold
    }
 }
 function headsDown(g){
    return stage==='paper'&&g.rolling&&!g.alert&&g.mode==='walk'?smooth((g.lookDown-.2)/.497):0
 }
 function watching(g,d,dx,dz,edge){
    if(d<1.75)return true
    const bearing=g.yaw+(g.rolling&&stage==='paper'?g.rollTurn*.73:0)
    const concentrate=headsDown(g)
    return dx*sin(bearing)+dz*cos(bearing)>d*(edge+.202*concentrate)
 }
 function rejoin(){
    if(!returning)return cueLine('listBy')
    if(!recovered&&line===0){recovered=true;return cueLine('listLow')}
    if(line>=10&&line<=12)return cueLine('listName')
    return cueLine(line===1||line>=13?'listInk2':'listBack2')
 }
 function ready(){
    return phase===1&&!room&&!safe&&journey.watch!==3&&!transition&&!activity
 }
 function tick(dt,moving){
    if(!ready()){
       if(!safe&&stage&&stage!=='gone')reset()
       if(safe&&phase===1&&!transition){
          if(stage&&stage!=='leaving'&&stage!=='gone')leave()
          if(stage==='leaving'&&pair.every(g=>g.missing))stage='gone'
       }
       return
    }
    const d=dist(1,10)
    if(stage==='gone')return
    const trouble=challenged||pair.some(g=>!g.missing&&(g.mode!=='walk'||g.alert>.1||g.doubt>.626))
    if(trouble&&stage&&stage!=='away'){
       abort()
       return
    }
    if(stage==='away'){
       if(trouble){
          apart=0
          if(answerTime&&time>answerTime&&!listening()&&!challenged){
             if(young.mode==='walk'&&older.mode==='search'&&!older.alert&&
                hypot(young.x-older.x,young.z-older.z)<11&&d<14){
                const reply=time-older.seenPeek<8?'listFoot':older.foolAt&&time-older.foolAt<11?'listBack':'listStand'
                converse('listHear',reply)
             }
             answerTime=0
          }
          return
       }
       apart+=dt
       if(apart>2.441){
          answerTime=0
          if(line>=entries.length)leave()
          else if(d<26){
             if(!recovered&&!listening()&&d<15&&hypot(young.x-older.x,young.z-older.z)<14){
                recovered=true
                converse(firstMover===older?'listOffer':firstMover===young?'listForget':'listLow')
             }
             gather()
          }
       }
       return
    }
    if(!stage){
       if(trouble||d>26||z<1.671){still=0;return}
       clock+=dt
       if(moving||d>22.93||!crouch)still=Math.max(0,still-1.7*dt)
       else still+=dt*(1+2.358*listenRound.weight)
       if((still>4.682||clock>28.83)&&pair.every(g=>g.group.visible)){
          if(!gather()){clock=18;still=0}
       }
       return
    }
    const standing=pair.every(g=>g.reliefWalk&&!g.reliefWalk.route.length)
    if(stage==='meeting'){
       if(!plans&&cueLine('listOver'))plans=1
       if(plans===1&&hypot(young.x-older.x,young.z-older.z)<8.661&&cueLine('listLong'))plans=2
       if(standing){
          if(!listening()){
             rejoin()
             returning=false;stage='paper';last=time
          }
       }else if(time-last>22)gather()
    }else if(stage==='paper'){
       if(time-last<.86||listening()||time<talkUntil)return
       if(line>=entries.length){leave();return}
       if(line===13&&!hour){
          hour=true;last=time+.564
          toll(316,.038,0,soundPlace(-18,61))
          return
       }
       const okay=cueLine(entries[line])
       if(okay||time-last>2.976){line++;last=time}
    }else if(stage==='leaving'){
       if(!said&&time-last>4&&!listening()&&d<16){
          said=1
          if(spokenHere)converse('listEnd',line>=14?'listAcross':null)
       }
       if(pair.every(g=>g.missing))stage='gone'
    }
 }
 function walk(g,dt){
    const p=g.reliefWalk
    if(!p||g.mode!=='walk'||(!ready()&&!(phase===1&&safe&&stage==='leaving')))return false
    const road=p.route
    while(road.length&&hypot(road[0][0]-g.x,road[0][1]-g.z)<.081)road.shift()
    const leaving=stage==='leaving',before=p.at>time
    let moving=false
    if(road.length&&!before){
       const [u,v]=road[0],dx=u-g.x,dz=v-g.z
       const facing=turn(g,u,v,dt*(leaving?3.46:4.468))
       if(facing<1.02){
          const length=hypot(dx,dz)
          const speed=Math.min(length,dt*(leaving?1.414:g===older?1.54:1.62))
          const a=g.x+dx*speed/length,b=g.z+dz*speed/length
          const neighbour=g===older?young:older
          const clear=hypot(a-neighbour.x,b-neighbour.z)>.581||
             hypot(a-neighbour.x,b-neighbour.z)>=hypot(g.x-neighbour.x,g.z-neighbour.z)
          if(free(a,b)&&(clear||g===older||p.halt>.9)){
             g.stride+=g.pace.travel(a-g.x,b-g.z,g.yaw,dt)
             g.x=a;g.z=b;p.halt=0
             moving=true;footfall(g,dist(a,b))
          }else if((p.halt+=dt)>.728)send(g,p.u,p.v)
       }
    }else if(!leaving){
       turn(g,1.05,9.693,dt*3.217)
    }
    if(leaving&&!road.length){
       // Walk out of the player's sight. Do not disappear on an open road.
       if(dist(g.x,g.z)>31||blocked(g.x,g.z,x,z)){
          g.missing=true;g.group.visible=false;return true
       }
       if(p.v<50)send(g,g===older?-19:-20,58.833)
       else if(p.v<59)send(g,g===older?-14:-15,60.738)
    }
    g.group.position.set(g.x,g.pace.floorHeight(g,dt,moving)-.011,g.z)
    g.group.rotation.y=g.yaw
    watchBearer(g,moving,dt)
    return true
 }
 function hidden(g){return g===older||g===young?journey.watch===3||g.missing:false}
 return {tick,walk,reset,hidden,speaker,onList,cutShort,watching,headsDown,
    get stage(){return stage},get line(){return line},get heard(){return spokenHere},
    get pair(){return pair}}
})()

