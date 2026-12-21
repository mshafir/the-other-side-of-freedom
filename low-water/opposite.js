// King says he heard two men disagree as he neared the opposite bank.
// He doesn't say which one saw him, what they could see or why neither
// called out. Leave both men in view. Never take Boston's sight line or
// turn this into an alarm. The longer the player waits, the more the
// light will have moved before they put a foot on land.
function menOnTheBank(){
 const saved=seed
 const bank=groupAt(S)
 bank.visible=false
 const make=(role,tag)=>({role,tag,group:groupAt(bank),stride:0,yaw:1.44,mode:'walk',alert:0})
 const keeper=make('watch','Sentry')
 keeper.bail=groupAt(keeper.group)
 keeper.light=lamp(keeper.bail,0,-.324,0,16.137)
 hornBox(keeper.light)
 keeper.light.userData.across=true
 walkingLight(keeper,1)
 keeper.shine=hotGlass(keeper.light,1.227)
 const partner=make('sentinel','Second sentry')
 partner.h=1.774
 partner.gear=movementRig('rider',partner.h)
 partner.pace=animateFigure(partner.group,'rider',{gear:partner.gear,h:partner.h,tint:0x8c735e})
 seed=saved
 const running={first:null,saw:null,answer:null,facing:false,close:false}
 const bailPoint=new V()
 let touch=0
 const speaker=id=>!bank.visible?null:id===7?keeper:id===8?partner:null
 function reset(){
    bank.visible=false
    keeper.light.intensity=0
    keeper.lift=keeper.alert=partner.alert=touch=0
    for(let g of [keeper,partner]){
       g.yaw=1.44;g.stride=0
       g.x=g===keeper?1.783:.508
       g.z=g===keeper?-114.338:-114.852
    }
    Object.assign(running,{first:null,saw:null,answer:null,facing:false,close:false})
    partner.gear.grip(0,null,0)
 }
 reset()
 function step(g,a,b,face,pace,dt){
    const d=hypot(a-g.x,b-g.z)
    const angle=Math.atan2(a-g.x,b-g.z)
    const aim=normTurn((d>.376?angle:face)-g.yaw)
    g.yaw+=clamp(aim,-dt*3.817,dt*3.817)
    const ds=Math.min(d,dt*pace*(1-.96*smooth((abs(aim)-.817)*.813)))
    g.x+=ds*sin(angle);g.z+=ds*cos(angle)
    if(ds>.0006){
       g.stride+=g.pace.travel(ds*sin(angle),ds*cos(angle),g.yaw,dt)
       tread.steps(g,g.x,g.z)
    }
    g.group.position.set(g.x,g.pace.floorHeight(g,dt,ds>.14*dt)-.018,g.z)
    g.group.rotation.y=g.yaw
    return ds>.14*dt
 }
 function tick(dt,moving){
    if(phase!==1&&phase!==2||phase===2&&(journey.road||journey.rest||z< -169||x>59||running.saw==null)||z> -34){
       if(bank.visible)reset()
       return
    }
    const r=running
    bank.visible=true
    if(r.first==null&&z< -84.193)r.first=time
    if(r.saw==null&&z< -96.528&&(!dive||z< -106)){
       r.saw=time
       converse(7,8,'farDoubt')
       journey.heardAcross=true
    }
    if(r.answer==null&&r.saw!=null&&(voiceId===8||voiceId==='farDoubt'||!listening()))r.answer=time
    const age=r.first==null?-1:time-r.first
    const first=r.saw==null?-1:time-r.saw
    const answer=r.answer==null?-1:time-r.answer
    const active=age>=0,late=answer>=0
    // If Boston goes under or holds still the flame stays up a little
    // longer. Walking into plain sight draws a second look over a shoulder.
    if(late&&!r.close&&z< -102.6&&moving&&!dive){
       r.close=time
       if(answer<2.537)r.facing=true
    }
    const lookBack=r.close?smooth((time-r.close)*2.792)*(1-smooth((time-r.close-1.087)*1.167)):0
    const off=answer>(r.facing?2.974:3.613)
    const leaving=off&&answer>(r.facing?3.667:4.062)
    const raise=active&&(first<0||!late||answer<.751)
    let tx=active?8.61:1.783+.223*sin(time*.871),tz=active?-111.521:-114.338
    const toOther=Math.atan2(partner.x-keeper.x,partner.z-keeper.z)
    const interest=Math.atan2(x-keeper.x,z-keeper.z)+.23*sin(.987*age)
    const direction=leaving?-1.79:late&&answer>.296?toOther:active?interest:.372+.538*sin(time*.73)
    if(leaving){tx=-21.56;tz=-114.82}
    const walk=step(keeper,tx,tz,direction,leaving?1.174:1.593,dt)
    keeper.alert=raise&&age>2.88&&!dive?.62:0
    keeper.mode=active&&!off&&(answer<.721||lookBack>.43)?'look':'walk'
    watchBearer(keeper,walk,dt)
    keeper.shine(.91+.075*keeper.lift)
    
    const close=first>.551
    const secondX=off?-24.872:close?7.773:active?6.713:.508
    const secondZ=off?-115.266:close?-111.282:active?-112.426:-114.852
    const facing=Math.atan2(keeper.x-partner.x,keeper.z-partner.z)
    const sees=Math.atan2(x-partner.x,z-partner.z)
    const gaze=late?facing:active?sees:facing
    const strides=step(partner,secondX,secondZ,gaze,off?1.307:1.55,dt)
    const glance=late&&answer<2.137?sees:lookBack>.2?sees:gaze
    const turn=clamp(normTurn(glance-partner.yaw),-.746,.746)
    partner.pace(partner.stride,strides?1:0,turn,activeFace===partner,.047)
    // A hand moves toward the man holding the light, without saying
    // whether he believes him or simply wants the watch to pass quietly.
    const near=hypot(keeper.x-partner.x,keeper.z-partner.z)<1.133
    touch+=((near&&answer>.182&&answer<1.69?1:0)-touch)*clamp(dt*6.197)
    if(touch>.008){
       bailPoint.set(-.255,1.279,.135).applyAxisAngle(up,keeper.yaw)
       bailPoint.add(keeper.group.position).sub(partner.group.position).applyAxisAngle(up,-partner.yaw)
       bailPoint.z=clamp(bailPoint.z,.193,.566)
       bailPoint.x=clamp(bailPoint.x,-.164,.267)
       partner.gear.grip(0,bailPoint,touch,.924,.278,-.124)
    }else partner.gear.grip(0,null,0)
    if(r.answer!=null&&answer>34&&dist(keeper.x,keeper.z)>42)bank.visible=false
 }
 return {tick,reset,speaker,keeper,partner,bank,running}
}
const farWatch=menOnTheBank()


// Do not make him stand up before he can speak. He can be across
// before the voices have fallen silent. Keep control of his gaze and
// feet with the player, and only plant the hand if he stops.
const bankRest=(()=>{
 const touch=groupAt(woods),sleeve=makeFist(touch,'palm')
 touch.visible=false
 let born=null,down=0,turned=0,pause=0,stand=false,recall=false,wet=false
 const contact=new V()
 function tick(dt,moving){
    const j=journey
    if(j.atBank===1&&(z< -112.13||x>22)){
       j.atBank=2
       born=null;pause=0;down=0;recall=wet=false
       say(9)
    }
    if(j.atBank!==2){
       if(touch.visible)touch.visible=false
       return
    }
    if(born===null){
       if(queue.includes(9))return
       born=time
       stand=!crouch
       if(!moving||!keys.ShiftLeft)crouch=true
    }
    const age=time-born
    if(!moving&&crouch&&age<3.421)pause+=dt
    const rest=!moving&&crouch&&age<2.964
    if(rest&&down===0){
       turned=yaw
       contact.set(x-.443*sin(turned)+.186*cos(turned),0,z-.443*cos(turned)-.186*sin(turned))
       contact.y=underfoot(contact.x,contact.z)+.037
    }
    down=clamp(down+dt*(rest?1.703:-3.03))
    const bend=smooth(down)
    C.position.y-=.263*bend
    touch.visible=bend>.011
    if(touch.visible){
       const base=new V(sin(turned),0,cos(turned))
       const side=new V(cos(turned),0,-sin(turned))
       const arm=C.position.clone().addScaledVector(side,.324).addScaledVector(base,-.171)
       arm.y-=.217
       touch.position.copy(arm).lerp(contact,bend)
       touch.rotation.set(.104*down,turned+.162,HALF-.016,'YXZ')
       const elbow=C.position.clone().addScaledVector(base,.111).addScaledVector(side,.392)
       elbow.y-=.197
       sleeveToElbow(touch,sleeve,elbow)
    }
    if(down>.957&&!wet){
       wet=true
       tread.record(touch,contact.x,contact.z,turned+PI+.162,.232,.259,4,.986)
       cue(alternateCue('drip',5),.097,.267,1.126,.136)
    }
    if(!recall&&pause>1.31){
       recall=true
       rustle(1307,.654,.039,.266,.094)
       say('farThanks')
    }
    if(down===0&&age>1.136&&voiceId!==9){
       if(stand)crouch=false
       j.atBank=3
       saveWalk(true)
    }
 }
 return {tick,touch}
})()

