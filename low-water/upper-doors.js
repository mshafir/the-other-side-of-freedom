// Looking through the upper leaf into an occupied house. These rooms
// are shallow practical sets, seen directly through a hole in the boards.
// The approach, thumb latch, door and person all stay in street space.
function passageRoom(b){
 const s=b.front,root=groupAt(S,b.x,b.y,b.v+s*b.d/2)
 root.rotation.y=s<0?PI:0
 const boards=benchwork(),ware=benchwork(),cloth=benchwork()
 const {board}=boards
 const depth=3.27,w=b.w-.67,h=Math.min(b.H,2.92)
 const oak=0x875b33,brown=0x694731,ash=0xc3a378,cream=0xe6cea2
 const back=b.visitor==='lydia'?0xe8c686:b.visitor==='clem'?0x95a691:0xcdb792
 board(back,0,1.43,-depth,w,2.94,.073)
 board(oak,0,h,-1.637,w,.06,depth)
 board(oak,0,.26,-1.64,w,.092,depth)
 for(let l of [-1,1]){
    board(back,l*w*.5,h*.5,-1.64,.073,h,depth)
    for(let k of [1,2,3])board(brown,l*(k-.5)*.862,h-.136,-1.64,.162,.248,depth)
    board(brown,l*(w*.5-.071),1.343,.054-depth,.162,2.778,.193)
    board(ash,l*w*.498,1.094,-1.59,.15,.061,depth)
 }
 board(brown,0,.68,-3.21,w,1.01,.094)
 board(oak,0,1.154,-3.123,w,.092,.117)
 board(brown,0,2.345,-3.141,w,.208,.176)
 const side=b.visitor==='della'||b.visitor==='matt'?1:-1
 for(let k of [0,1]){
    const y=k* .502+1.172
    board(ash,side*.81,y,-2.973,1.91,.051,.416)
    for(let a of [-1,1])board(brown,side*.81+a*.694,y-.117,-3.011,.059,.073,.397,-.611)
    const pitcher=vessel([[0,0],[.061,0],[.07,.037],[.117,.111],[.119,.187],[.064,.234],[.051,.293],[.059,.301],[.061,.317],[.054,.317],[.045,.291]],17)
    const bowl=vessel([[0,0],[.083,0],[.083,.017],[.122,.046],[.17,.133],[.166,.143],[.156,.136],[.152,.103],[.094,.045],[0,.032]],19)
    for(let a=0;a<5;a++){
       const col=[0x87411f,0xb79054,0xf2dcb3,0x515b50,0xa86636][(k+a+(side+1))%5]
       const q=.861+.22*sin(b.x+a+7*k)
       ware.fit((k+a*3)%3&&a%2?bowl:pitcher,col,side*(.112+.336*a+.034*cos(k+a)),y+.029,-2.962,q,q,q)
       if(a===1)ware.fit(bowl,0xd7b78f,side*(.112+.336*a),y+.091,-2.962,q,q,q)
    }
 }
 // A cotton short gown, kerchief and folded piece on the rail.
 board(oak,-side*1.24,2.193,-3.003,1.539,.112,.193)
 for(let i=0;i<4;i++){
    const x=-side*(.61+i*.379)
    board(ash,x,2.189,-2.855,.027,.035,.194,-.179)
    if(i===1)continue
    const l=i===3?.72:1.31
    for(let k=0;k<6;k++){
       const y=2.184-l*.5-.042*cos(i+k)
       cloth.fit(new T.CylinderGeometry(.024,.082,l,7),[0x869583,0xaf633a,0xeddbb2,0x8b6758][i],x+(k-2.5)*.038,y,-2.831-.018*sin(k),1,1,1,0,0,(k-2.5)*.043)
    }
 }
 for(let [set,name]of [[boards,'timber'],[ware,'glaze'],[cloth,'cloth']]){
    const o=mesh(set.finish(),daylightMaterial(name),root)
    o.receiveShadow=true
 }
 root.visible=false
 return root
}

const halfDoors=(()=>{
 const people={
    lydia:['maggie',1.663],
    clem:['judith',1.65],
    matt:['cooper',1.749],
    della:['dyer',1.694]
 }
 const saved=seed
 seed=118972
 const list=households.map(b=>{
    const key=b.visitor
    const [model,h]=people[key],s=b.front
    const root=passageRoom(b),angle=s>0?0:PI,gear=movementRig(model,h)
    if(key==='della')gear.ends={value:[new V(),new V()]}
    const g=actorAt(key,key,model,b.x,b.z-s*.363,angle,h,'lodger',{gear})
    g.group.position.y=b.y
    const sill=b.upper.height*.491
    const r={key,b,s,g,root,sill,angle,open:0,target:false,depart:0,sign:-s,wait:0}
    if(key==='lydia')r.yarn=holdTheWool(r)
    if(key==='matt')r.piece=cupAndBall(r)
    if(key==='clem')r.piece=listenToCups(r)
    if(key==='della')r.piece=oldPlate(r)
    return r
 })
 seed=saved
 // An exchange can be interrupted by another person, a pause, or
 // Boston walking away. Remember a detail only when it reaches the ear.
 const memories=new Map([
    ['cupHead','cupHead'],['cupKnow','cupKnow'],['cupFew4','cupFew'],
    ['plateRivet','plateRivet'],['plateBed','plateBed'],['plateWing','plateRooster'],
    ['toyTell','toyTomorrow'],['loopChair','loopChair'],['loopViolet','loopViolet']
 ])
 let conversation=null
 function heard(id,role){
    const key=memories.get(id)
    if(key)journey.comments[key]=true
    const boston=role==='king'&&/^(?:toy|plate|loop|cup)[A-Z]/.test(id)
    const other=boston?queue.map(roleOf).find(k=>k!=='king'):role
    if(other&&Object.hasOwn(people,other))conversation=list.find(r=>r.key===other)
    else if(!boston||other)conversation=null
 }
 function silent(){return phase||room||journey.day>2||journey.rest||tailWatch||transition}
 function answer(r,call=false){
    r.depart=time+27
    r.target=true
    if(!r.open){
       r.wait=time+(call?.292:.068)
       cue('latch',.211,-.147,.913)
    }
    if(r.yarn)return r.yarn.greet(call)
    r.piece.speak(call)
 }
 function draw(r,dt,near=true){
    const {g,b,s,root,angle,yarn}=r
    const place=root.position
    const was=r.open
    const from=near?dist(b.x,b.z):99
    const holding=activity&&(activity===yarn?.work||activity===r.piece?.a)
    const close=from<2.9&&s*(z-b.z)>0
    if(holding)r.depart=time+12
    if(from>15||time>r.depart&&(!close||time>r.depart+10))r.target=false
    if(!near||from>24)r.open=0
    else if(time>=r.wait)r.open=clamp(was+dt*(r.target?.692:-.586))
    if(r.open!==was){
       if(was===0||was===1)cue('creak',.197,-.11,.889+sin(b.x)*.15)
       if(r.open===0)cue('thunk',.203,-.272,.714)
       moveLeaf(b,smooth((r.open-.037)*1.424))
    }
    root.visible=g.group.visible=r.open>0
    if(!r.open)return
    const came=smooth((r.open-.418)/.562)
    const t=time+g.h*7
    const side=s<0?1:-1
    // Back away with the moving leaf. It swings into the room, so
    // wait on the latch side until its free edge is safely past.
    const back=smooth((r.open-.073)/.297)
    const d=-.277-(.147+.621*back)*(1-came)
    const c=-side*(.027+(.146+.098*back)*(1-came))+.012*sin(.9*t)*came
    g.x=b.x+s*c;g.z=place.z+d*s
    g.group.position.set(g.x,b.y-.008+.009*sin((1-came)*5.7),g.z)
    g.group.rotation.y=angle
    const speaker=activeFace===g
    const face=holding&&activity.track!=null?activity.track:clamp(normTurn(Math.atan2(x-g.x,z-g.z)-angle),-.653,.653)
    const working=!!holding
    const turn=working&&voiceId!=='loopBoots'&&voiceId!=='loopReveal'
    g.pace(came*3.866-back*3.072,.66*(sin(came*PI)+sin(back*PI)),face*came,speaker,working?.311:0,null,voiceShape,turn?(activity.lower??.323):.053)
    // Hand to iron, then after the leaf has swung past the shoulder,
    // hands down to the lip of the sill. The hinge is world-west.
    const hinge=b.shopHinge,op=hinge.rotation.y
    const latch=b.upper.width-.151
    const pull=1-smooth((r.open-.182)/.215)
    r.pull=0
    for(let i of [0,1]){
       const dir=i?-1:1
       const swing=dir===s?pull:0
       const point=new V(dir*(.241+.017*sin(t)),r.sill+.086+.004*cos(t*2),.429)
       if(swing){
          const absX=hinge.position.x+cos(op)*latch-s*sin(op)*.084
          const absZ=hinge.position.z-sin(op)*latch-s*cos(op)*.084
          point.lerp(new V(s*(absX-g.x),r.sill+.372,s*(absZ-g.z)),swing)
       }
       if(!g.gear.ends)g.gear.grip(i,point,Math.max(came,swing),.498,-.291,.021)
       else if(swing){r.iron=point;r.pull=swing}
    }
    yarn?.animate(dt,c,d,came)
    r.piece?.animate(dt,c,d,came)
 }
 function animate(dt,moving){
    if(conversation){
       const {b,key}=conversation
       if(!listening())conversation=null
       else if(dist(b.x,b.z)>10.81&&!activity&&queue.every(id=>[key,'king'].includes(roleOf(id)))){
          conversation=null
          leaveCaller(key,dist(b.x,b.z))
       }else conversation.depart=time+17
    }
    for(const r of list){
       const {b,s}=r
       const near=!silent()&&abs(x-b.x)<25&&abs(z-b.z)<26
       if(!near&&!r.open)continue
       draw(r,dt,near)
       if(!near||activity||fieldMap||inSaddle()||rowTask||listening()||inYard||escortActive())continue
       if(r.yarn&&!r.open&&!r.target&&!journey.comments.loopInvite&&
          dist(b.x,b.z)<6.44&&s*(z-b.z)>.992&&abs(x-b.x)<4.517&&
          time>talkUntil&&!blocked(b.x,b.z+s*.33,x,z))answer(r,true)
    }
 }
 function contact(){
    if(silent()||activity||fieldMap||rowTask||inSaddle()||inYard||escortActive())return
    for(let r of list){
       const {b,s}=r
       const u=b.x,v=b.z+.134*s
       if(dist(u,v)>2.581||s*(z-b.z)<.078||abs(x-u)>1.506||blocked(x,z,u,v))continue
       if(r.open>.72){
          if(!listening()||conversation!==r)reachPerson(u,b.y+1.493,v,.378,()=>answer(r))
          if(r.yarn)r.yarn.contact()
          else r.piece.contact()
       }else if(!r.target&&r.open<.048){
          const use=()=>{
             if(!prefs.still)rapWall(new V(u,b.y+1.516,v),true,{normal:new V(0,0,s),reply:()=>answer(r)})
             else {impact(372,.011,.077,.093);answer(r)}
          }
          reach(u,b.y+1.511,v,.512,use)
          reach(u+.35,b.y+b.upper.height-.146,v,.201,use)
       }
    }
 }
 return {list,answer,contact,animate,heard}
})()

