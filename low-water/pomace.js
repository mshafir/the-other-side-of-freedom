
function cheeseCloth(where,parts){
 const {walnut,oak,pale,cyl,iron}=parts
 const tray=groupAt(where)
 const pulp=groupAt(tray,0,.027,0)
 bit(tray,cube,pale,0,.012,0,.498,.022,.436)
 for(let s of [-1,1]){
    bit(tray,cube,walnut,s*.239,.036,0,.021,.043,.441)
    bit(tray,cube,oak,-.106*s+.046,.043,.203,s>0?.208:.156,.043,.024)
    for(let v of [-1,1])nail(tray,s*.239,.058,v*.17,.007)
    bit(tray,cube,oak,.061+.028*s,.027,.262,.009,.027,.113)
 }
 bit(tray,cube,walnut,0,.036,-.207,.446,.037,.018)
 bit(tray,cube,pale,.061,.016,.271,.066,.011,.122).rotation.x=.056
 // The long iron bail on the front doubles as the handhold.
 const bend=[[-.21,.031,.213],[-.21,.049,.261],[-.187,.052,.28],[-.072,.052,.28],[-.049,.049,.261],[-.049,.031,.213]]
 const curve=new T.CatmullRomCurve3(bend.map(p=>new V(...p)))
 bit(tray,new T.TubeGeometry(curve,24,.013,9,false),iron,0,0,0,1,1,1)
 const grip=groupAt(tray,-.132,.052,.28)
 cyl(grip,walnut,0,0,0,.019,.116).rotation.z=HALF
 const cloth=new T.MeshStandardMaterial({map:texture('rough_linenDiffuse'),color:0xf4c793,
    normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.69,.62),roughness:.822})
 const folds=[]
 // Squared cushions sewn flat at their four edges. Lift a corner when
 // the pressure goes up too quickly.
 for(let j=0;j<2;j++){
   const skin=new T.SphereGeometry(1,72,24)
   const p=skin.attributes.position,uv=skin.attributes.uv
   const sq=(t,n)=>Math.sign(t)*abs(t)**n
   for(let i=0;i<p.count;i++){
     let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const angle=Math.atan2(z,x)
     const d=1+.022*sin(31*angle+j)+.012*cos(19*angle-1.647*j)
     const h=sq(y,.526)*.041+.0052*sin(11*angle+j)*(1-abs(y))+.003*cos(16*x+z*11)
     p.setXYZ(i,.204*sq(x,.46)*d,h,.173*sq(z,.462)*d)
     uv.setXY(i,uv.getX(i)*2,uv.getY(i)*.62)
   }
   skin.computeVertexNormals()
   let pad=bit(pulp,skin,cloth,0,.037+j*.066,0,1,1,1)
   pad.rotation.y=-.018+.046*j
   let thread=[]
   for(let i=0;i<72;i++)thread.push(new V().fromBufferAttribute(p,73*12+i))
   const stitch=new T.CatmullRomCurve3(thread,true)
   bit(pad,new T.TubeGeometry(stitch,112,.0023,5,true),0x966037,0,0,0,1,1,1)
   const flap=groupAt(pad,.062,.031,-.016)
   bit(flap,knobShape,cloth,.023,.002,.009,.118,.013,.133)
   folds.push(flap)
 }
 const pulpBed=bit(pulp,knobShape,0xa96525,0,.097,.005,.18,.036,.154)
 const crushed=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.29}),458)
 const pos=new V(),q=new T.Quaternion(),lump=new V()
 const pips=new T.Color(),mat=new T.Matrix4()
 for(let i=0;i<crushed.count;i++){
    let k=Math.sqrt(i/crushed.count),a=i*2.399
    pos.set(.171*k*sin(a),.119+.031*(1-k*k)+.006*sin(i*983),.149*k*cos(a))
    q.setFromEuler(new T.Euler(a*19,i*29,i*67))
    lump.set(.008+.006*cos(i),i%3?.013:.019,.0078)
    crushed.setMatrixAt(i,mat.compose(pos,q,lump))
    crushed.setColorAt(i,pips.setHex([0xe9b259,0xb77d46,0xeec78b,0x983417,0xd4873e,0xf8e1a5][i%6]))
 }
 crushed.castShadow=crushed.receiveShadow=true
 pulp.add(crushed)
 const skid=softSpot(tray,0,0,.861,.667,.001,.9)
 // Elias works the slide from across the counter. A rear crosspiece
 // clears the frame, letting him use his own hands from behind the tray.
 const bar=groupAt(tray,0,.074,-.875)
 for(const x of [-.11,.11]){
    bit(tray,cube,oak,x,.049,-.54,.027,.027,.68).rotation.x=.083
    bit(tray,cube,iron,x,.053,-.223,.039,.006,.067).rotation.x=.103
    nail(tray,x,.057,-.217,.007)
    bit(bar,coinShape,iron,x,0,0,.0215,.033,.0215).rotation.z=HALF
 }
 cyl(bar,walnut,0,0,0,.018,.441).rotation.z=HALF
 const assist={bar,progress:0,weight:0,ready:false}
 const hand=tableArm(where,'unclasp',true)
 const left=new V(),elbow=new V()
 function update(fill,carried,press,tear){
    const k=smooth(carried/.297),move=smooth((carried-.209)/.593),thrust=smooth((carried-.706)/.294)
    tray.position.set(-.561+move*1.083,.031+.114*thrust+.171*sin(carried*PI),-.115+.486*(k-thrust))
    if(move>.98&&thrust<1)tray.position.y=Math.max(tray.position.y,.146)
    tray.rotation.y=.031*sin(carried*tau)
    skid.position.y=.004-tray.position.y
    skid.material.opacity=.827-.393*sin(PI*carried)
    const showing=smooth((carried-.292)/.421)
    pulp.scale.y=.112+.687*fill+.235*thrust-press*6.676
    pulp.scale.x=pulp.scale.z=1+press*.861
    pulpBed.visible=crushed.visible=fill>.003&&showing<.813
    folds[1].parent.scale.y=.156+.827*showing
    folds[1].parent.position.y=.017+.084*showing
    folds[1].rotation.z=.147*tear
    folds[1].scale.x=1+tear*.4
    pulpBed.position.y=.045+.049*fill
    crushed.position.y=-.085+.087*fill
    const active=carried>.0001&&carried<.999
    assist.progress=move
    assist.weight=smooth((carried-.021)/.237)*(1-smooth((carried-.698)/.248))
    if(!active){hand.off();return}
    grip.getWorldPosition(left);where.worldToLocal(left)
    const amount=smooth((carried-.018)/.201)*smooth((1-carried)/.179)
    if(amount<.012){hand.off();return}
    left.lerp(belowFrame(where,elbow,-1),1-amount)
    hand.hand.userData.release(smooth((1-amount)*3))
    hand.show(left,-.029,0,HALF,elbow.set(-.371+.294*move,.238,1.115),null,-.29)
 }
 return {tray,pulp,grip,assist,update}
}

function appleLift(t){
 return smooth((t-.176)/.251)-smooth((t-.683)/.194)
}
function feedingMill(where){
 const stock=groupAt(where)
 const fruit=bushel(stock,0,0,0,.208)
 const shadow=softSpot(where,-.839,.427,.567,.63,.004,.781)
 const pips=[],arms=[tableArm(where,'unclasp',true),tableArm(where,'unclasp')]
 const at=new V(),rest=new V(),tip=new V(),elbow=new V()
 const cells=Array.from({length:17},(_,i)=>{
   const row=Math.floor(i/4),col=i%4
   return new V(-.561+[.081,-.002,-.086,.034,-.062][row]+.007*sin(i*13),
     [.556,.603,.612,.683,.681][row]+.008*sin(11*i),-.115+.088*((row%2?3-col:col)-1.5))
 })
 const drop=new V()
 for(let i=0;i<17;i++){
    const q=i*2.399,r=i>13?.067:.118-(i%7===2?.074:.01),level=Math.floor(i/6)
    const pos=new V(r*cos(q),.07+.061*level,r*sin(q))
    const pip=bit(where,appleShape,pipMat[i%2],0,0,0,.476,.468,.48)
    const twig=bit(pip,pole,0x5b3921,0,.126,.003,.004,.089,.005)
    twig.rotation.z=-.12+.438*sin(q)
    pips.push({pip,pos,seed:q})
 }
 function move(loading,wheel,active){
    const stage=appleLift(loading)
    const tilt=smooth((loading-.326)/.192)-smooth((loading-.684)/.189)
    stock.position.set(-.843+.278*stage,.013+.843*stage,.438-.281*stage-.056*tilt)
    stock.rotation.x=tilt*-1.962
    stock.rotation.z=-.094*tilt
    shadow.visible=loading<.3||loading>.76
    shadow.material.opacity=.749*(1-stage)
    for(let j=0;j<arms.length;j++){
       if(!active||loading<=0||loading>=1){arms[j].off();continue}
       const s=j?1:-1
       at.set(s*.191,.194,-.039).applyQuaternion(stock.quaternion).add(stock.position)
       const amount=smooth((loading-.018)/.156)*smooth((1-loading)/.122)
       if(amount<.01){arms[j].off();continue}
       belowFrame(where,rest,s)
       at.lerp(rest,1-amount)
       arms[j].hand.userData.release(smooth((1-amount)*3.628))
       elbow.set(-.618+s*.465,.216+.069*tilt,1.128)
       arms[j].show(at,.446+.357*amount+stock.rotation.x,0,-.094*tilt,elbow,null,s*(-.241+.122*tilt))
    }
    const eat=clamp(wheel)*pips.length
    for(const [i,e]of pips.entries()){
       const {pip,pos,seed:q}=e
       const toss=clamp((loading-.393-.0137*(16-i))*7.8)
       if(i+.996<=eat){pip.visible=false;continue}
       pip.visible=true
       if(!toss){
         pip.position.copy(pos).applyQuaternion(stock.quaternion).add(stock.position)
         pip.rotation.set(stock.rotation.x+sin(q)*1.5,.667*cos(q*3),-.637+.824*cos(q))
         continue
       }
       let r=i-eat
       const k=smooth(-r)
       const n=Math.max(0,Math.ceil(r))
       drop.copy(cells[n])
       if(n)drop.lerp(cells[n-1],smooth(n-r))
       if(active)drop.y+=.004*sin(q*41+wheel*66)
       tip.copy(drop);tip.y-=k*.097;tip.x+=.023*k
       if(!n)tip.z=.64*tip.z+.36*(-.115+.084*((i%4)-1.5))
       at.set(-.565+.741*pos.x,.868+.25*pos.y,-.051+pos.z*.618)
       pip.position.lerpVectors(at,tip,toss*toss)
       const size=.451*(1-.836*k)
       pip.scale.set(size,.968*size,size)
       pip.rotation.set(-1.89+sin(q)*1.534+toss*2.9,q,-wheel*6.321-1.582*k)
    }
 }
 return {stock,move}
}


function pressJug(where){
 const jug=groupAt(where),glaze=jugGlaze(0)
 const form=vessel([[.012,.01],[.061,.005],[.064,.012],[.063,.019],[.082,.031],[.092,.048],[.088,.08],[.078,.094],[.069,.105],[.069,.123],[.074,.131],[.072,.135],[.064,.135],[.062,.115],[.063,.105],[.076,.08],[.084,.045],[.054,.019],[0,.019]],63)
 const p=form.attributes.position,uv=form.attributes.uv
 for(let i=0;i<p.count;i++){
   const u=p.getX(i),h=p.getY(i),v=p.getZ(i)
   const lip=smooth((h-.112)*42)*smooth((-u-.061)*98)
   p.setXYZ(i,u-.027*lip,h+.008*lip,v)
   uv.setY(i,h/.14)
 }
 form.computeVertexNormals()
 bit(jug,form,glaze,0,0,0,1,1,1)
 const loop=new T.CatmullRomCurve3([[.064,.108],[.132,.127],[.15,.092],[.14,.051],[.081,.037]].map(([u,y])=>new V(u,y,0)))
 bit(jug,new T.TubeGeometry(loop,38,.012,12,false),glaze,0,0,0,1,1,1)
 for(let y of [.11,.118])loopAt(jug,0,y,0,.068,.0019,0xfbd289)
 bit(jug,knobShape,glaze,.083,.047,.001,.02,.013,.021)
 const wet=new T.MeshStandardMaterial({color:0xbd6514,emissive:0x2d1301,roughness:.086})
 const foam=new T.MeshStandardMaterial({color:0xf1b44d,roughness:.14})
 const pour=bit(jug,coinShape,wet,0,.066,0,.068,.005,.068)
 const stream=groupAt(jug,.002,0,-.026)
 const ribbon=bit(stream,coinShape,wet,0,.105,0,.008,.061,.008)
 const churning=groupAt(jug)
 const bubbles=[]
 for(let i=0;i<57;i++){
    let k=.0013+.00134*abs(cos(i*291))
    bubbles.push(bit(churning,knobShape,foam,0,0,0,k,k,k))
 }
 const shine=bit(jug,cube,wet,.001,.166,-.089,.036,.004,.132)
 const runoff=groupAt(jug,-.264,.094,-.182)
 const fall=bit(runoff,coinShape,wet,0,.008,0,.007,.185,.006)
 const pool=bit(jug,knobShape,wet,-.274,.004,-.185,.06,.002,.051)
 const splash=bit(jug,knobShape,wet,-.257,.004,-.164,.038,.002,.062)
 const table=softSpot(jug,0,0,.349,.343,0,.73)
 const porter=tableArm(where,'unclasp')
 const arm=new V(),elbow=new V()
 function set(place,leave,filled,flow,leak,stain,take,pass){
    jug.visible=leave<.994
    jug.position.set(1.022-.439*place+.463*leave,.002+.189*sin(place*PI)+.289*leave,
       .45-.208*place+.118*sin(place*PI)+.917*leave)
    table.visible=leave===0&&(place===0||place===1)
    const h=.019+.098*filled
    const r=.059+.018*sin(PI*filled)
    const thick=.002+flow*(.004+.0012*sin(time*45))
    pour.scale.set(r,.005,r);pour.position.y=h
    pour.visible=churning.visible=filled>.006
    churning.position.y=h+.002
    stream.visible=shine.visible=flow>.008&&leave<.003
    shine.scale.x=thick*4.81
    ribbon.position.y=(h+.168)*.5
    ribbon.scale.set(thick,.17-h,thick)
    ribbon.rotation.z=sin(time*33)*.039
    runoff.visible=leak>.013
    fall.scale.x=fall.scale.z=.006*leak
    pool.visible=splash.visible=stain>0&&leave<.004
    pool.scale.x=.079*stain;splash.scale.z=.073*stain
    for(let i=0;i<bubbles.length;i++){
       let k=i*2.39+time*.086
       let d=r*(.893+.084*sin(537*i+time))
       if(i<16)d=r*(.194+.307*abs(sin(i+time*3.272)))
       bubbles[i].position.set(d*sin(k),i<16?flow*.014*sin(k*4+time*23):0,d*cos(k)-(i<16?.021:0))
    }
    let weight=smooth((take-1.404)/.317)*(1-smooth((take-2.474)/.328))
    if(pass>=0)weight=smooth((pass-.26)/.389)
    if(weight>.003&&jug.visible){
       arm.copy(jug.position).add(elbow.set(.139,.077,.001))
       arm.lerp(belowFrame(where,elbow,1,.307),1-weight)
       arm.y+=sin(PI*weight)*.053
       porter.hand.userData.release(smooth((1-weight)*3.46))
       elbow.set(1.244,.372,1.07)
       porter.show(arm,0,.193,-.01,elbow)
    }else porter.off()
 }
 return {set,jug}
}

function screwPressStand(a,base,t){
 const mill=appleMill(base),press=ciderScrew(base,mill),tray=cheeseCloth(base,mill)
 const fruit=feedingMill(base),jug=pressJug(base)
 t.load??=0
 t.pressed??=t.stage>2?1:0
 t.revolutions??=t.load>=2?1:0
 const active=()=>t.stage===2&&activity===a
 const ready=k=>()=>active()&&t.load===k&&!a.endAt&&time>=a.until
 const empty=2.493
 let start=-6,carried=-6,pressure=0,sound=0,switchAt=-6
 let tool='',blocked=false,pushing=0,spilled=0,leak=0,warned=0,flow=0
 let folded=false,some=false,lastCatch=0,waitingForElias=false
 let angle=0,changed=-20,handing=-8
 function begin(which){
    if(tool||blocked)return
    tool=which
 }
 function camera(){
    const work=active()||a.endAt&&activity===a
    let u=0,h=1.384,z=1.112,q=-.798,fov=61,w=1.546
    let shift=work&&!prefs.still?smooth((time-switchAt)/.89):work?1:0
    if(work){
       const back=t.load===1&&time<start+2.925?smooth((time-start-empty+.119)/.538):1
       const left=t.load===0?0:t.load===1?back:t.load===3?(1-shift):0
       const right=t.load===2?smooth((time-carried-2.301)/.755):0
       u=-.52*left+.509*right
       h=1.438-.544*left-.419*right
       z=1.179-.511*left-.64*right
       q=-.801+.092*left+.066*right
       fov=60+15*left+19*right
       if(t.load===1&&time-start<2.943){
          const count=(time-start)/empty
          const filled=appleLift(count)
          const take=smooth(count/.141)*(1-smooth((count-.891)/.274))
          const pour=smooth((count-.314)/.161)*(1-smooth((count-.64)/.205))
          // Bend with the basket. Come up slowly as the apples cross
          // the lip of the hopper. Keep both ears in the same grip.
          u+=(-.825+.231*filled-u)*take
          h+=(.742+.399*filled-.086*pour-h)*take
          z+=(.878-.269*filled-.054*pour-z)*take
          q+=(-1.007+.721*filled-.051*pour-q)*take
          fov+=(78-fov)*take
       }
       // Walk the rack across with Elias. Draw it towards the waist
       // to clear the two uprights, then bend to place the jug below
       // the screw. Don't leave the eye at the overview while he works.
       if(t.load===2){
          const age=time-carried,carry=clamp(age/1.671)
          const pull=smooth(carry/.297)-smooth((carry-.706)/.294)
          const across=smooth((carry-.209)/.593)
          const lift=smooth(age/.26)*(1-smooth((age-2.579)/.512))
          const pitcher=smooth((age-1.461)/.424)
          const place=smooth((age-1.632)/.88)
          const pass=t.stage>=3?smooth((time-handing)/.565)*(1-smooth((time-handing-.91)/.781)):0
          const bent=Math.max(lift,pass)
          u+=(-.539+1.057*across+pitcher*(.337-.316*place)-u)*bent
          h+=(.698+.084*pull+.047*pitcher-h)*bent
          z+=(.699+.334*pull+(.197-.165*place)*pitcher-z)*bent
          q+=(-.914+.049*pitcher-q)*bent
          fov+=(78-fov)*bent
       }
       w=1.693-.21*left-.19*right
    }
    const s=tableScale(a,w,fov,work?1:1.063),p=base.position
    C.position.set(p.x+u,p.y+.286+(h-.286)*s,p.z+z*s)
    C.rotation.set(q,0,0);C.updateMatrixWorld(true)
 }
 a.camera=camera
 function once(key,...more){
    if(!recentlySaid(key,28))converse(key,...more)
 }
 a.part('basket',fruit.stock,.276,()=>{
    if(!t.stage)return optionalTalk(locals.elias)
    if(t.stage!==2){
       if(!listening())once('apWorm','apWorm2')
       return
    }
    t.load=1;start=switchAt=time
    a.until=time+2.847
    rustle(364,.741,.264)
    for(let i=0;i<7;i++)impact(155+i*14,.863+.072*i,.051)
 },()=>!t.load,.138)
 a.part('handle',mill.grip,.117,()=>begin('mill'),ready(1))
 a.area('shaft',-.6,.443,.239,.204,.259,()=>begin('mill'),ready(1))
 a.part('slide',tray.grip,.138,slide,ready(3))
 a.area('rack',-.58,.127,-.013,.251,.224,slide,ready(3))
 function slide(){
   // Returning to a loaded mill can put Elias at the far end of
   // the aisle. Keep the pull and let him step up to the handle.
   if(!tray.assist.ready){waitingForElias=true;return}
   waitingForElias=false
   t.load=2;carried=time;switchAt=time;a.until=time+3.088
   impact(142);rustle(317,.81,.21)
   rustle(492,.813,.277,.792)
   impact(177,1.573,.224);impact(216,2.389,.112)
   once('apSet2','apCrush')
 }
 const fulcrum=a.part('bar',press.beam,.158,()=>begin('press'),ready(2))
 // Aiming at the centre of the bar should stay useful as it descends.
 // Accept the visible top of the screw and the column immediately below.
 fulcrum.hit=(u,v)=>hypot(u/.188,v/(v<0?.416:.243))
 for(let i=0;i<2;i++)a.part('beam'+i,press.tips[i],.198,fulcrum.fn,ready(2))
 a.area('screw',.522,.526,-.115,.338,.241,()=>{
   if(t.load===2&&active())begin('press')
   else if(t.load===3)once('apSet')
   else if(!t.oldWood){t.oldWood=1;once('apOld','apOld2')}
   else once('apStand')
 },()=>!a.endAt)
 a.area('teeth',-.583,.581,-.127,.296,.216,()=>{
    if(t.load===1)begin('mill')
    else once('apDont')
 },()=>t.load!==3&&!a.endAt)
 a.part('jug',jug.jug,.168,()=>{
   if(t.complete)once('apNorth','apNorth2','apNorth3')
   else if(t.stage!==3)once('apMug')
   else once('apGate')
 },()=>t.stage<3,.082)
 a.hint=()=>{
   if(!active())return optionalCopy('apple')
   switch(t.load){
    case 0:once('apHands');return 'Tip in the basket of apples on the left.'
    case 1:once('apRollHere');return 'Hold the handle in front of the teeth. Keep turning until all the fruit goes through.'
    case 3:once('apSet');return 'Pull the wooden handle on the front of the tray. Elias has the other side.'
    case 2:once('apStuck');return 'Hold the bar for a moment. Ease off when you hear the cloth creak or see a leak. Let it run and press again.'
   }
 }
 a.onStart=()=>{
    if(!t.stage)optionalTalk(locals.elias)
    else if(active()){
       const cue=t.load===3?'apSet':t.load===2?'apCrush':t.load===1?'apLeave':'apHands'
       once(cue)
    }
    else if(t.stage===1)once('apOverHere')
    else label(optionalCopy('apple'))
    tool='';blocked=false
 }
 a.onEnd=()=>{
    tool='';waitingForElias=tray.assist.ready=false;start=carried=switchAt=-8
    a.walkToDoor=false
    angle=flow=pressure=pushing=spilled=leak=0
    a.grip=false
    a.update(0)
 }
 a.update=dt=>{
    const down=!!(keys.KeyE||holding)
    if(!down){tool='';blocked=false}
    const turning=down&&tool==='mill'&&active()&&t.load===1
    const squeezing=down&&tool==='press'&&active()&&t.load===2
    const d=turning?1:-1
    pushing=clamp(pushing+d*dt*3.853)
    a.grip=!!(turning||squeezing)
    if(turning&&pushing>.883){
       const before=t.revolutions
       t.revolutions=clamp(before+dt*.1688)
       if(time>sound){impact(184+45*cos(t.revolutions*71));rustle(409,.349,.124);sound=time+.255}
       if(t.revolutions>=1){
         t.load=3;tool='';blocked=true;switchAt=time
         a.until=time+.926
         once('apSet')
       }
    }
    if(!turning&&pushing>.003)lastCatch=time
    if(active()&&t.load===1&&t.revolutions>.37&&t.revolutions<.97&&time-lastCatch>2.47&&!turning&&!listening()&&!some){
       some=true;once('apRollTurn')
    }
    if(waitingForElias&&active()&&t.load===3&&tray.assist.ready)slide()
    const moved=t.load===2?clamp((time-carried)/1.671):0
    const placed=t.load===2?smooth((time-carried-1.721)/.746):0
    if(active()&&t.load===2&&!a.endAt&&time>=a.until){
       pressure=clamp(pressure+dt*(squeezing?.88:-.45))
       const inRange=pressure>.362&&pressure<.901
       if(inRange){
          t.pressed=clamp(t.pressed+dt*.147*pressure)
          if(pressure>.386&&time>sound){rustle(1121,.442,.148);sound=time+.358}
          if(t.pressed>.093&&t.pressed<.23&&!squeezing&&!t.eased&&!listening()){
             t.eased=1;once('apBleed')
          }
          if(t.pressed>.668&&t.pressed<.711&&!t.lastPress&&!listening()){
             t.lastPress=1;once('apDrier')
          }
       }
       if(pressure>.706&&time>changed+.739){changed=time;impact(109);note(317,258,.481,.0123)}
       if(pressure>=.98){
          t.pressed=clamp(t.pressed-.084)
          blocked=true;tool='';impact(151);pressure=.287
          warned++;spilled=clamp(spilled+.364)
          if(!listening()){
             if(warned===1)once('apCreak')
             else if(!folded){folded=true;once('apRag','apRag2')}
             else once('apStuck')
          }
       }
       if(t.pressed>=1){
         t.stage=3;tool='';pressure=0;handing=time
         nextBeat('apple',3,['apReady','apPrice','apYes','apBurn','apBurn2','apNames','apGate'],'East to the old farm')
         a.leave(2.266)
       }
    }
    leak=clamp(leak+dt*(pressure>.797?7.19:-2.381))
    flow+=((pressure>.36?pressure:0)-flow)*Math.min(1,dt*12.719)
    angle=clamp(angle+dt*(squeezing||pressure>.055&&active()?3.528:-3.085))
    a.walkToDoor=active()&&(t.load===1||t.load===3||time-carried<1.822)
    const flat=t.pressed*.072+pressure*.017
    mill.turn(t.revolutions*tau*5.779,pushing>.001,1-pushing)
    fruit.move(t.load===0?0:clamp((time-start)/empty),t.revolutions,active())
    tray.update(t.revolutions,moved,flat,leak)
    press.turn(.021*placed+flat,angle,dt,active()&&t.load===2)
    const served=t.stage>=3?time-handing:-1
    jug.set(placed,smooth((served-.646)/1.174),t.pressed,flow,leak,spilled,
       t.load===2?time-carried:-1,served)
    a.status=active()&&time>a.until?(t.load===2&&pressure>.777?'Ease off':''):''
    if(a.grip||flow>.05||moved>0&&moved<1||time<a.until||a.endAt)R.shadowMap.needsUpdate=true
 }
 a.assist=tray.assist
 a.press={tray,mill,fruit,jug,press,get pressure(){return pressure},get leak(){return leak}}
}

// A small portable scratter. One wooden drum passes a stationary comb.
// The two assemblies share a removable rack. See Brunswick-making.md for
// which parts are reconstructed, especially the scale and moving rack.
function appleMill(where){
 const oak=surface('raw_plank_wall',0xc78e61),walnut=surface('weathered_planks',0xa37144)
 const pale=surface('weathered_planks',0xffd291)
 const iron=new T.MeshStandardMaterial({color:0x513933,roughness:.444,metalness:.51})
 const root=groupAt(where,-.561,0,-.115)
 const cyl=(g,m,x,y,z,r,h)=>bit(g,coinShape,m,x,y,z,r,h,r)
 const peg=(g,x,y,z)=>cyl(g,iron,x,y,z,.011,.012).rotation.x=HALF
 const round=(g,m,x,y,z,r,h)=>cyl(g,m,x,y,z,r,h).rotation.x=HALF
 for(let s of [-1,1]){
    bit(root,cube,walnut,s*.309,.279,0,.069,.472,.412)
    bit(root,cube,oak,s*.306,.030,0,.121,.061,.631)
    bit(root,cube,pale,s*.217,.51,0,.051,.233,.467).rotation.z=-s*.437
    bit(root,cube,oak,s*.278,.619,0,.034,.07,.512)
    bit(root,cube,walnut,0,.487,s*.22,.683,.289,.037)
    for(let j of [0,1])peg(root,s*.305,.583-j*.197,.243)
    peg(root,s*.263,.587,.243)
    bit(root,cube,oak,-.039,.435,.254*s,.168,.162,.041)
 }
 bit(root,cube,oak,-.203,.402,0,.096,.207,.388).rotation.z=-.256
 bit(root,cube,pale,.18,.393,0,.112,.137,.407).rotation.z=.19
 bit(root,cube,oak,-.146,.343,0,.032,.24,.39).rotation.z=.358
 bit(root,cube,walnut,.133,.333,0,.029,.213,.39).rotation.z=-.327
 for(let d of [-.148,0,.148])bit(root,cube,pale,-.309,.201,d,.078,.087,.064)
 round(root,iron,-.039,.435,.278,.058,.02)
 round(root,pale,-.039,.435,0,.024,.733)
 const roller=groupAt(root,-.039,.435,0)
 round(roller,walnut,0,0,0,.111,.402)
 // Alternate the rotating teeth with the fixed ones. The crank handle
 // and the centre of the drum are on the same shaft.
 for(let i=0;i<15;i++){
    let z=-.184+i*.026
    bit(root,cube,i%3?walnut:oak,.109,.444,z,.07,.047,.013).rotation.z=.148
    for(let j=0;j<8;j++){
       let q=j*PI/4+.057*i
       bit(roller,cube,(i+j)%3?pale:oak,.117*sin(q),.117*cos(q),z+.013,.021,.042,.011).rotation.z=-q
    }
 }
 const crank=groupAt(root,-.039,.435,.308)
 round(crank,iron,0,0,0,.04,.044)
 round(crank,walnut,0,0,.026,.026,.032)
 bit(crank,cube,iron,.012,.083,0,.034,.173,.024).rotation.z=-.171
 round(crank,iron,.026,.157,0,.028,.037)
 const grip=groupAt(crank,.026,.157,.102)
 const lathe=vessel([[0,-.098],[.029,-.098],[.031,-.078],[.022,-.07],[.017,-.031],[.017,.042],[.022,.065],[.028,.07],[.029,.087],[.011,.096],[0,.096]])
 bit(grip,lathe,pale,0,0,0,1,1,1).rotation.x=HALF
 round(grip,iron,0,0,.096,.012,.008)
 softSpot(root,0,0,1.228,.871,.004,.86)
 const power=tableArm(where,'unclasp')
 const at=new V(),elbow=new V()
 function turn(q,held,lift){
   roller.rotation.z=crank.rotation.z=-q-.613
   if(!held){power.off();return}
   grip.getWorldPosition(at);where.worldToLocal(at)
   power.hand.userData.release(smooth(lift*2.924))
   at.lerp(belowFrame(where,elbow,1,.169),smooth(lift))
   elbow.set(at.x+.238, .315+.154*cos(q+.613),1.066)
   // The crank peg turns in its bearing. Keep the forearm steady.
   power.show(at,HALF,0,0,elbow,null,.61+.32*cos(q+.613))
 }
 return {root,crank,roller,grip,turn,oak,pale,walnut,iron,cyl}
}

function ciderScrew(where,materials){
 const {oak,pale,walnut,iron,cyl}=materials
 const rack=groupAt(where,.522,0,-.115)
 const grit=surface('raw_plank_wall',0xfacd86)
 for(let s of [-1,1]){
    const u=s*.321
    bit(rack,cube,walnut,u,.033,0,.156,.068,.641)
    bit(rack,cube,walnut,u,.341,0,.109,.604,.163)
    bit(rack,cube,oak,u,.606,0,.065,.19,.096)
    bit(rack,cube,oak,0,.091,s*.132,.576,.063,.08)
    for(let z of [-.082,.082])bit(rack,cube,iron,u,.214,z,.116,.053,.009)
    bit(rack,cube,walnut,u,.564,0,.187,.148,.188)
    for(let h of [.209,.568,.593])cyl(rack,h>.57?oak:iron,u,h,.089,.015,.044).rotation.x=HALF
    bit(rack,cube,walnut,0,.08,s*.27,.697,.036,.036)
    nail(rack,u,.704,0,.012)
    bit(rack,cube,iron,u,.051,.329,.029,.053,.007)
 }
 bit(rack,cube,oak,0,.568,0,.883,.116,.151)
 bit(rack,cube,walnut,0,.124,0,.556,.041,.478)
 softSpot(rack,0,0,1.091,.884,.003,.841)
 for(let i of [-1,1]){
    bit(rack,cube,iron,i*.277,.57,0,.029,.124,.159)
    bit(rack,cube,iron,i*.384,.57,0,.031,.147,.194)
 }
 const foot=groupAt(rack,0,.377,0)
 bit(foot,cube,oak,0,0,0,.44,.055,.379)
 for(let i of [-1,1]){
    bit(foot,cube,walnut,.116*i,.036,0,.068,.028,.369)
    for(let s of [-1,1])nail(foot,.116*i,.051,.141*s,.008)
 }
 cyl(foot,iron,0,.043,0,.072,.034)
 const screw=groupAt(rack)
 cyl(screw,grit,0,.241,0,.045,.393)
 // One complete turn seats the follower a little over an inch further.
 const pitch=.028
 const thread=new T.CatmullRomCurve3(Array.from({length:351},(_,k)=>{
   const theta=tau*k/28
   return new V(.043*sin(theta),.057+pitch*k/28,.043*cos(theta))
 }))
 bit(screw,new T.TubeGeometry(thread,311,.0096,7,false),oak,0,0,0,1,1,1)
 cyl(screw,walnut,0,.478,0,.065,.137)
 cyl(screw,grit,0,.542,0,.059,.034)
 for(let y of [.43,.529])loopAt(screw,0,y,0,.065,.006,0x392e26)
 const beam=groupAt(screw,0,.48,0)
 cyl(beam,pale,0,0,0,.023,.893).rotation.z=HALF
 const tips=[]
 for(let s of [-1,1]){
    cyl(beam,walnut,s*.432,0,0,.037,.021).rotation.z=HALF
    cyl(beam,oak,s*.446,0,0,.032,.019).rotation.z=HALF
    for(let i=0;i<3;i++)loopAt(beam,s*(.283-.006*i),0,0,.023,.0026,0x563821).rotation.y=HALF
    tips.push(groupAt(beam,s*.358,0,0))
 }
 const hands=[tableArm(where,'unclasp',true),tableArm(where,'unclasp')]
 const grip=new V(),elbow=new V(),rest=new V()
 // The leather under the foot yields first. A screw has inertia. It
 // cannot throw the hands in reverse in one frame when the cloth slips.
 let descent=0,ready=0,worked=-10
 function turn(sunk,amount,dt,active){
    const step=.0116*dt
    if(amount>.016&&active)worked=time
    // Let a hand clear the passing bar, even when E comes up in the
    // middle of a turn. The screw still has weight between two pulls.
    const within=active&&time-worked<.863
    ready=dt?clamp(ready+dt*(within?3.764:active?-2.74:-3.256)):0
    descent=dt&&(ready>0||amount>0)?descent+clamp(sunk-descent,-step,step):sunk
    screw.position.y=.372-descent
    foot.position.y=.372-sunk
    const angle=descent*tau/pitch
    screw.rotation.y=-angle
    for(let i=0;i<2;i++){
      const hand=hands[i],s=i?1:-1
      if(!ready){hand.off();continue}
      // A quarter revolution per grip. Take the oncoming end in the
      // left hand just inside the right, pass it out to the left and
      // let it run free behind the screw while the right comes round.
      const b=angle+(i?0:-HALF)
      const theta=b-PI*Math.floor((b+PI*.25)/PI)
      const enter=i?.698:.74,leave=i?.74:.698
      const drive=smooth((theta+enter-.026)/enter)*(1-smooth((theta-HALF+.031)/leave))
      const along=i?-theta:HALF-theta
      const working=smooth(ready),weight=smooth(Math.min(amount,ready))*drive
      const give=1-weight
      // Match the tip on this side, independently of the turn count.
      grip.set(.522+s*(i?.393:.305)*cos(along),screw.position.y+.48,-.115-s*(i?.393:.305)*sin(along))
      rest.set(.509+.285*s,.628,.188)
      rest.lerp(belowFrame(where,elbow,s),1-working)
      elbow.set(.502+.336*s,.604,.736)
      grip.lerp(rest,give)
      grip.y+=sin(PI*weight)*.051
      hand.show(grip,-.329*give,along*weight-.416*s*give,-s*(HALF-.756*give),elbow,null,s*(.122+.071*weight))
      if(SIMULATION)hand.contact=weight
      hand.hand.userData.release(smooth(give*2.273))
    }
 }
 return {rack,beam,tips,turn,...(SIMULATION?{hands}:{})}
}
