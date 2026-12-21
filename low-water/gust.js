// The bill is a single sheet, the clipping doubled and the letter
// folded down to a short, sealed packet. The three follow the same gust.
// They can be caught in the air, or held down by standing on them.
function blownDownTheRoad(b,notes){
 const group=groupAt(S)
 const hand=groupAt(S)
 hand.userData.fine={value:0}
 const cuff=makeFist(hand,'pinch')
 hand.visible=group.visible=false
 const ready=new T.Quaternion(),toward=new V(),orient=new T.Euler(0,0,0,'YXZ')
 const seedNote=b.toby
 const {sarah}=b
 const wind=[
   // seconds, distance down the road, reach across it, height over the rut
   [[0,.31,.22,1.13],[.58,.77,.997,1.068],[1.36,2.513,1.18,.058],
    [2.33,2.773,1.318,.009],[3.06,5.13,1.944,.613],[4.32,9.62,1.93,.094],
    [4.986,10.181,1.842,.01],[5.613,11.467,.596,.446],[6.524,13.008,-1.741,.868],
    [7.218,13.668,-3.581,.84],[7.689,13.636,-3.677,.754]],
   [[0,.35,.17,1.15],[.844,2.271,-.16,1.441],[1.418,5.35,.086,.843],
    [2.119,7.428,.391,.068],[2.813,7.73,.63,.012],[3.285,8.7,.446,.576],
    [4.528,12.911,.488,.937],[5.312,14.932,.28,1.059]],
   [[0,.35,.16,1.154],[.521,.754,.664,1.312],[1.179,1.741,1.718,.377],
    [1.439,2.31,1.852,.033],[1.834,2.794,1.965,.182],
    [2.246,3.776,2.144,.045],[2.709,4.685,2.418,.011]]
 ]
 const spaces=[[.206,.133],[.221,.146],[.183,.102]]
 const slips=notes.map((material,i)=>{
    const root=groupAt(group)
    const [w,d]=spaces[i]
    const mesh=skin(root,(s,t)=>[(s-.5)*w,0,(.5-t)*d],17,12,material)
    mesh.castShadow=false;mesh.frustumCulled=false
    if(!i){
       const uv=mesh.geometry.attributes.uv
       for(let j=0;j<uv.count;j++)uv.setXY(j,(104+754*uv.getX(j))/1078,1-(558+(1-uv.getY(j))*450)/1578)
    }
    const shadow=softSpot(group,0,0,.352,.253,.019,.612)
    return {i,root,geo:mesh.geometry,shadow,track:wind[i],n:-1,span:w,snap:0,rattle:-6}
 })
 let stamp=null,started=-1,elapsed=0,grip=null,foot=null,flourish=0,dipped=0
 function clear(){
    grip=foot=null;dipped=0
    group.visible=hand.visible=false
 }
 function launch(){
    clear()
    elapsed=-.321
    stamp=b.log()
    started=time;flourish=time
    stamp.loose=true;stamp.day=journey.day
    stamp.taken=stamp.taken||0
    b.tell('lpOops','lpStep')
    rustle(936,.72,.176,.11)
    rustle(1580,.471,.141,.421,.37)
 }
 function bank(s,dt,t){
    const curve=s.track,j=s.i,r=s.root
    let k=0
    while(k+2<curve.length&&t>curve[k+1][0])k++
    const q=curve[k],last=curve[k+1]
    const a=clamp((t-q[0])/(last[0]-q[0]))
    const w=a+.153*(smooth(a)-a)
    const qx=q[1]+(last[1]-q[1])*w,qz=q[2]+(last[2]-q[2])*w
    const flight=t<curve.at(-1)[0]
    const high=q[3]+(last[3]-q[3])*w+sin(PI*a)*((last[3]+q[3])>.356?.076:.004)
    const U=seedNote.x+qx,V=seedNote.z+qz
    const land=underfoot(U,V)
    const spin=t*(j===0?4.83:j===1?7.46:3.256)+j
    const air=smooth((high-.023)*3.238)
    const catchUp=j===1?smooth((t-4.354)/.957):0
    const targetY=Math.max(.028,high)
    r.position.set(U,land+targetY,V)
    if(catchUp>0){
       const g=sarah
       toward.set(-.249,1.18,.416).applyQuaternion(g.group.quaternion).add(g.group.position)
       r.position.lerp(toward,catchUp)
    }
    const tip=j===0?smooth((t-6.331)/1.354):0
    const fan=air*(1-catchUp)*(1-tip)
    const rise=tip*(1.429+.09*cos(8*time))
    const flat=flight?1:.186
    const checkRoad=underfoot(U,V+.082)-underfoot(U,V-.082)
    r.rotation.set(-Math.atan(checkRoad/.164)*(1-air)+fan*.891*sin(spin)+rise+.284*catchUp,
         j+(Math.min(t,curve.at(-1)[0])*(j?1.56:1.23))*(1-catchUp)+.096*flat*sin(spin)*fan+-.043*tip,
         fan*.49*cos(spin*.546)+catchUp*1.329+.284*tip,'YXZ')
    if(!flight&&j===0){
       r.position.y-=.008
       r.position.z+=.011*sin(time*2.214)
    }
    if(k!==s.n){
       s.n=k
       if(q[3]<.1&&t<curve.at(-1)[0]+.06&&dist(U,V)<7.3&&t>s.rattle+.307){
          s.rattle=t
          rustle(1132+90*j,.162,.163,.036,soundPlace(U,V))
       }
    }
    if(j===1){
       b.gather=catchUp
       if(!flight&&!stamp.caught){
          stamp.caught=true
          if(!listening()&&dist(U,V)<5.41)b.reply('lpThis')
       }
    }
    s.landed=!flight;s.aloft=air
    const spot=s.shadow
    spot.visible=catchUp<.746&&tip<.891
    spot.position.set(U,land+.022,V)
    const wide=.328+.164*air
    spot.scale.set(wide,wide*.773,1)
    spot.material.opacity=(1-.822*air)*.592
 }
 function curl(s,t,press){
    const p=s.geo.attributes.position
    const flow=s.aloft??0,k=s.i===2?.289:1
    const amount=1-press
    for(let i=0;i<p.count;i++){
       const x=i%18/17-.5,y=Math.floor(i/18)/12-.5
       const bend=.0029*cos(15*x+2*k*y)+.0027*sin(y*18)
       const flutter=.028*cos(8*x+t*24+2.4*y)+.038*x*sin(y*4.3+t*26)
       const edge=(1.25*x*x+.618*y*y)*(.053+.019*sin(time*7+x))
       const wave=k*(bend+amount*(edge+flow*flutter))
       p.setY(i,wave+.0017*cos(y*9))
    }
    p.needsUpdate=true;s.geo.computeVertexNormals()
 }
 function pick(s,footfall=false){
    if(grip||!stamp||stamp.taken&(1<<s.i)||activity||inSaddle()||room)return
    const start=s.root.position.clone()
    if(dist(start.x,start.z)>2.311)return
    grip={s,start,q:s.root.quaternion.clone(),t:time,foot:footfall}
    if(!s.i){
       if(footfall)stamp.mark=1
       else if(s.landed||squall.value.y>.154)stamp.mark=2
    }
    if(footfall){stamp.trod=true;footTrade.saw(0,'footWitness')}
    else if(!s.landed)stamp.snatch=true
    if(s.i===1)b.gather=0
    stamp.taken|=1<<s.i
    const now=stamp.taken===7
    if(s.i===1&&stamp.caught)stamp.recipient=true
    if(!listening()&&time-flourish>.689){
       if(s.i===1&&s.landed&&dist(sarah.x,sarah.z)<3.4)b.reply('lpThis')
       else if(!s.landed&&dist(sarah.x,sarah.z)<4.4)b.reply('lpFast')
       else if(dist(b.toby.x,b.toby.z)<9.885){
          if(!s.landed)b.tell(footfall?'lpToe':'lpGrip')
          else if(!now&&s.i&&!(stamp.taken&1))b.tell('lpOver')
       }
       flourish=time
    }
    rustle(1016,.323,.132,.155,soundPlace(start.x,start.z))
    cue('thunk',footfall?.057:.012,0,1.93,.032)
 }
 function retrieve(q){
    const {s,start,foot}=q
    const elapsed=time-q.t
    const enter=smooth(elapsed/.26),lift=smooth((elapsed-.254)/.406),put=smooth((elapsed-.783)/.421)
    const settled=enter*(1-put)
    const watch=C.quaternion
    s.root.visible=true
    s.root.position.lerpVectors(start,fromEyes(.044+.141*put,-.061-.326*put,-.263+.054*put),lift)
    ready.copy(watch).multiply(readyLocal.setFromEuler(orient.set(1.344-.741*put,-.271,-.097,'YXZ')))
    s.root.quaternion.copy(q.q).slerp(ready,lift)
    s.shadow.visible=lift<.12
    const target=toward.set(s.span*.471,.007,.016).applyQuaternion(s.root.quaternion).add(s.root.position)
    ready.copy(s.root.quaternion).multiply(readyLocal.setFromEuler(orient.set(.618,-.877,HALF-.151,'YXZ')))
    pinchAt(hand,cuff,target,ready,settled)
    curl(s,elapsed,.901)
    if(put===1){hand.visible=s.root.visible=false;grip=null;dipped=0}
 }
 const readyLocal=new T.Quaternion()
 function chase(dt,allow){
    const state=b.log()
    if(stamp!==state){
       stamp=state;clear();started=-1
       elapsed=state.loose?11:0
    }
    group.visible=!!state.loose&&!room&&!phase&&!inPrologue&&state.day<=journey.day
    hand.visible=false
    b.gather=0
    if(!group.visible)return
    elapsed+=dt
    if(elapsed<=0){group.visible=false;return}
    const playable=allow&&!activity&&!inSaddle()&&!tailWatch&&!watching&&!escortActive()
    if(!playable&&grip)grip=null
    for(let s of slips){
       const has=state.taken&(1<<s.i)
       s.root.visible=s.shadow.visible=!has&&elapsed>.116*s.i
       if(!s.root.visible)continue
       const t=elapsed-.116*s.i
       bank(s,dt,t)
       const pos=s.root.position,d=dist(pos.x,pos.z)
       if(d>23.661){s.root.visible=s.shadow.visible=false;continue}
       const under=s.aloft<.163&&d<.531
       curl(s,t,+under)
       if(!playable||grip)continue
       if(under){
          if(foot!==s){
             foot=s;s.snap=time
             s.toeX=pos.x;s.toeZ=pos.z
          }
          if(time-s.snap>.076)pick(s,true)
          else {
             pos.x=s.toeX;pos.z=s.toeZ
             if(d<.382)pick(s,true)
          }
       }
       if(d<2.29&&!grip){
          reach(pos.x,pos.y,pos.z,.302+Math.min(.111,d*.045),()=>pick(s,under))
       }
    }
    if(foot&&dist(foot.toeX,foot.toeZ)>.66)foot=null
    if(grip)retrieve(grip)
    if(!playable||state.taken===7||listening()||time-flourish<4.273||time<talkUntil||started<0)return
    if(dist(sarah.x,sarah.z)<6.711&&!(state.taken&2)&&!state.road){
       state.road=1;b.reply(state.caught?'lpThis':'lpRoad');flourish=time
    }else if(dist(seedNote.x,seedNote.z)<8.65){
       if(!state.ink&&!(state.taken&2)){state.ink=1;b.tell('lpInk')}
       else if(!state.over&&!(state.taken&1)){state.over=1;b.tell('lpOver')}
       else return
       flourish=time
    }
 }
 return {chase,clear,launch,pick,slips,busy:()=>!!grip}
}
