// The three street trades are invented. Watch the hands before going inside.
// Tools, impacts and voices share a clock. A worker can set the tools down
// anywhere in the demonstration. They pick up at the same point afterwards.
const workSeed=seed
const edgeOfSteel=new T.MeshStandardMaterial({color:0x514841,metalness:.48,roughness:.491})
const brightFace=new T.MeshStandardMaterial({color:0xa6a094,metalness:.43,roughness:.361})
const smallWares=new RoundedBoxGeometry(1,1,1,2,.087)
const tradeSurface=[edgeOfSteel,brightFace,...yardWoods]
function benchShadow(group,u,v,h,w,d){
 return softSpot(group,u,v,w,d,h,.797)
}
function mergeTrade(root){
 for(let m of tradeSurface)joinByMaterial(root,m)
}
function doorwayTrade(g,start,plan){
 const [u,v]=g.anchor,y=underfoot(u,v),angle=g.angle
 const yard=groupAt(S,u,y,v)
 yard.rotation.y=angle
 const at=new V(),tmp=new V()
 const job={
    yard,g,clock:start,held:false,weight:1,greeting:0,blows:0,shown:0,
    obstacle(a,b,w,d,h){
       yard.localToWorld(tmp.set(a,0,b))
       wall(tmp.x,tmp.z,w,d,h)
    },
    lift(i,o,a,h,b,tip=.53,drop=-.492,side=.49){
       at.set(a,h,b).applyQuaternion(o.quaternion).add(o.position)
       at.applyAxisAngle(up,angle-g.yaw)
       at.y+=.016
       g.gear.grip(i,at,this.weight,tip,drop,side)
    },
    cue(sound,amt,rate=1,cut=32){
       const d=dist(u,v)
       if(d>=cut||room||phase||this.held||!started)return
       cue(sound,amt*smooth(1-d/cut)/(1+.059*d)*(listening()?.613:1),soundPlace(u,v)*.887,rate,0,true)
    },
    expose(awake,d){
       yard.visible=(awake||phase===1)&&d<51
       if(!awake&&yard.visible&&!this.overnight){
          this.motion(0,-1,1)
          this.overnight=true
       }
    },
    work(dt,d){
       const talking=g===activeFace,engaged=talking||g===currentTalker&&listening()||g.gaze>time||this.until>time
       const aim=normTurn(Math.atan2(x-u,z-v)-angle)
       const watch=engaged
       // First settle the work. A clean stop is possible between strokes.
       const was=this.clock
       if(!this.held&&!engaged)this.clock+=dt
       this.held=!!(engaged||this.held&&this.greeting>.001)
       const amt=clamp(dt*(engaged?1.969:1.652),0,1)
       const aligned=abs(normTurn(angle-g.yaw))<.24
       this.greeting+=clamp(+!!engaged-this.greeting,-amt,amt)
       if(!engaged&&!aligned)this.greeting=Math.max(.737,this.greeting)
       // Keep the chest over the work while the tools are still in hand.
       // Let go first, then turn. Reversing this also prevents a reach
       // across the body when resuming a stroke mid-conversation.
       const away=smooth((this.greeting-.443)/.253)
       this.weight=1-away
       const turn=engaged?aim*smooth((this.greeting-.655)/.345):.032*sin(time*1.661+u)
       g.yaw+=clamp(normTurn(turn+angle-g.yaw),-dt*3.714,dt*3.714)
       const look=watch?normTurn(aim+angle-g.yaw):.068*sin(2.374*this.clock)
       const beats=this.blows
       if(g.gear.fold){
         const angle=g.role==='cart'?.419:g.role==='coop'?.186:.184
         g.gear.fold.value=angle*(1-smooth((this.greeting-.456)/.396))
       }
       const bend=this.motion(this.clock,was,smooth(this.greeting/.533),dt)
       if(this.blows!==beats&&d<5.89&&inView(u,v,.771)&&!blocked(u,v,x,z))this.shown++
       g.group.position.set(u,y-.016,v)
       g.group.rotation.y=g.yaw
       g.pace(0,0,look,talking,(1-away)*bend,null,voiceShape,(1-away)*(.754+.198*bend)-1.284*(g.gear.fold?.value||0))
       this.overnight=false
    },
    prop(a,h,b,r,select){
       const p=yard.localToWorld(new V(a,h,b))
       const earlier=this.touch
       this.touch=()=>{
          earlier?.()
          if(dist(p.x,p.z)>2.38||activity||phase||inSaddle())return
          reach(p.x,p.y,p.z,r,()=>{
             if(tailWatch||activity)return
             this.until=time+3
             select()
          })
       }
    }
 }
 outsideWork.set(g,job)
 plan(job,yard)
 movingShadows(yard)
 return job
}

function roseHead(root,metal,y){
 const nail=groupAt(root,0,y,0)
 bit(nail,new T.CylinderGeometry(.0054,.0008,.083,4),edgeOfSteel,0,-.041,0,1,1,1)
 const shape=new T.CylinderGeometry(.0068,.014,.012,4)
 const rose=bit(nail,shape,metal,0,.006,0,1,1,1)
 rose.rotation.y=.76
 return nail
}
function anvilAt(j,parent){
 const cut=groupAt(parent,0,0,.543)
 const die=.845
 // The horn points away from the nail header and the box of cold nails.
 bit(cut,new T.CylinderGeometry(.209,.244,.689,19),yardOak,0,.295,0,1,1,1)
 bit(cut,coinShape,yardCedar,0,.637,0,.209,.018,.209)
 for(let i of [-1,1]){
    bit(cut,smallWares,edgeOfSteel,i*.127,.68,0,.104,.067,.207)
    for(let s of [-1,1])bit(cut,smallWares,edgeOfSteel,i*.131,.66,.083*s,.11,.043,.086)
 }
 bit(cut,smallWares,edgeOfSteel,0,.726,0,.272,.078,.161)
 bit(cut,smallWares,ironYard,0,.756,0,.229,.112,.131)
 bit(cut,smallWares,edgeOfSteel,-.009,.799,0,.441,.078,.163)
 bit(cut,smallWares,brightFace,-.009,die-.009,0,.441,.019,.163)
 bit(cut,new T.CylinderGeometry(.006,.069,.184,21),edgeOfSteel,.292,.782,0,1,1,1).rotation.z=-1.715
 for(let i of [0,1])bit(cut,i?coinShape:cube,edgeOfSteel,-.178,die,.038-i*.07,.022,.0016,.022)
 bit(cut,cube,edgeOfSteel,-.082,die,-.014,.031,.002,.031)
 for(let i=0;i<16;i++){
    const a=i*2.391
    bit(cut,smallWares,edgeOfSteel,.13*sin(a),.652,.162*cos(a),.018,.012,.021).rotation.y=a
 }
 // The full-sized wheel hoop is waiting behind Isaac when he asks about it.
 const ring=new T.CylinderGeometry(.758,.758,.081,76,1,true)
 const tire=groupAt(parent,-.858,.761,-.241)
 const lining=edgeOfSteel.clone();lining.side=T.DoubleSide
 bit(tire,ring,lining,0,0,0,1,1,1).rotation.x=HALF
 bit(tire,ring,lining,0,0,0,.977,1.024,.977).rotation.x=HALF
 for(let s of [-1,1])bit(tire,new T.RingGeometry(.739,.758,76),lining,0,0,s*.041,1,1,1)
 tire.rotation.set(-.22,.94,0)
 bit(parent,cube,yardOak,-.87,.573,-.496,.127,1.239,.136)
 const box=groupAt(parent,-.548,.048,.56)
 const ref=groupAt(box,0,.256,0)
 toolCrate(ref,.467,.59,.391,yardPine)
 bit(ref,cube,yardCedar,0,.296,0,.427,.016,.363)
 for(let k=0;k<18;k++){
    const nail=roseHead(ref,k%2?brightFace:edgeOfSteel,.318+.008*sin(4.64*k))
    nail.position.x=.117*cos(k*7.371)
    nail.position.z=.096*sin(k*1.921)
    nail.rotation.set(1.401,k*3.571,0,'YXZ')
 }
 benchShadow(parent,-.557,.532,.008,.863,.781)
 benchShadow(parent,0,.551,.009,.936,.934)
 j.obstacle(0,.535,.471,.408,.85)
 j.obstacle(-.552,.537,.47,.396,.703)
 j.obstacle(-.852,-.31,.891,1.071,1.44)
 mergeTrade(parent)
 const clampTool=groupAt(parent),hammer=groupAt(parent)
 bit(clampTool,smallWares,edgeOfSteel,0,0,.182,.031,.024,.451)
 bit(clampTool,smallWares,ironYard,0,.012,.343,.075,.043,.069)
 bit(clampTool,cube,edgeOfSteel,0,.034,.344,.022,.003,.022)
 bit(clampTool,smallWares,brightFace,0,0,.041,.034,.027,.119)
 bit(hammer,coinShape,yardCedar,0,0,.067,.019,.383,.016).rotation.x=HALF
 bit(hammer,smallWares,edgeOfSteel,0,0,.227,.059,.133,.064)
 bit(hammer,smallWares,brightFace,0,-.061,.227,.063,.032,.067)
 bit(hammer,smallWares,brightFace,0,.065,.227,.055,.041,.033)
 bit(hammer,coinShape,yardOak,0,0,.259,.019,.012,.016).rotation.x=HALF
 mergeTrade(clampTool);mergeTrade(hammer)
 const metal=new T.MeshStandardMaterial({color:0xb07147,roughness:.772,emissive:0xff600a})
 const nail=roseHead(parent,metal,0)
 const blank=new V(),a=new V(),drop=new V(-.534,.638,.516),q=new V()
 const events=[1.01,1.683,2.311,2.882]
 const spare=roseHead(parent,brightFace,.66)
 spare.position.set(-.497,.643,.681)
 spare.rotation.set(1.529,.425,-.186,'ZXY')
 j.prop(-.08,.889,.534,.263,()=>{
    if(journey.seen.rose||tale('forge').stage||journey.comments.roseWarm)talkTo(j.g)
    else{journey.comments.roseWarm=1;sayHere(j.g,'roseWarm')}
 })
 j.prop(-.542,.653,.577,.282,()=>touchFilings(j,spare,true))
 j.motion=(clock,was,stop)=>{
    const t=clock%10.74
    const hits=events.filter(e=>t>=e).length
    const next=events[hits]
    let rise=next?smooth(1-abs(t-next+.197)/.251)*1.216:0
    if(next&&t>next-.197)rise=1.216*smooth((next-t)/.197)
    const after=t-(events[hits-1]??-20)
    if(after<.224)rise+=.253*sin(after*PI/.224)
    if(clock>was&&after>=0&&after<clock-was&&was>=0&&!stop){
       j.blows++
       j.cue('iron',.128,.907+hits*.038,53)
       j.cue('thunk',.196,.986+hits*.037,53)
    }
    const rest=smooth((t-3.28)/1.38)*(1-smooth((t-8.52)/1.251))
    const lift=smooth((t-3.13)/.65)*(1-smooth((t-4.06)/.868))
    // The tool's eye sits over the pritchel hole. Lift, tip and throw.
    const fetching=smooth((t-8.916)/.628)*(1-smooth((t-9.565)/1.175))
    const up=(lift*.162+fetching*.241)*(1-stop)
    const twist=(lift*2.113-fetching*.178)*(1-stop)
    a.set(-.082-.292*lift*(1-stop)-.075*rest,.88+up-.004*rest,.529+.113*fetching-.133*lift).lerp(q.set(-.011,.883,.509),stop)
    clampTool.rotation.set((1-stop)*.071*rest,.959+stop*.544-.714*rest*(1-stop),twist,'YXZ')
    clampTool.position.copy(a).sub(blank.set(0,.034,.343).applyQuaternion(clampTool.quaternion))
    const eject=smooth((t-3.597)/.451)
    q.copy(a)
    if(t<5){
       q.lerp(drop,eject)
       q.y+=.108*sin(eject*PI)
    }
    nail.position.copy(q)
    nail.quaternion.copy(clampTool.quaternion)
    nail.rotation.x+=eject*1.41*(t<5)
    nail.scale.set(.667+hits*.093,1.683-hits*.171,.667+hits*.093)
    nail.visible=t<5||t>9.511
    metal.emissiveIntensity=1.931*(1-smooth(t*.264))
    const swing=rise*(1-rest)*(1-stop)
    const path=1.059-.107*rest*(1-stop)+stop*.351
    hammer.rotation.set(-swing,-path,.044*sin(hits*2)*(1-rest)*(1-stop)*(1-smooth((t-3.219)/.803)), 'YXZ')
    hammer.position.set(.114+.104*rest,.966+.214*sin(swing)-.043*rest-.002*hits*(1-smooth((t-4.6)/.623)),.417-.141*sin(swing)-.098*rest).lerp(q.set(.317,.921,.492),stop)
    j.lift(1,clampTool,0,0,.054,.758,-.321,.363)
    j.lift(0,hammer,0,0,.022,.661,-.321,.397)
    return .742-.34*swing+.171*lift
 }
}
const firstTrade=doorwayTrade(locals.isaac,.382,anvilAt)


// Jacob holds a spoke between a stop and the screw of a small bench.
// The handles come towards him. Steel returns above the work, not through it.
function spokeAt(j,parent){
 const apron=groupAt(parent,0,0,.711)
 for(let s of [-1,1]){
    for(let p of [-1,1]){
       sawn(apron,yardPine,.46*s,.357,.197*p,.093,.819,.103).rotation.z=.041*s
       bit(apron,coinShape,edgeOfSteel,.455*s,.662,.257*p,.014,.02,.013).rotation.x=HALF
    }
    sawn(apron,yardOak,.46*s,.243,0,.066,.088,.521)
    sawn(apron,yardOak,.46*s,.657,0,.122,.107,.538)
    sawn(apron,yardOak,0,.674,.194*s,1.009,.172,.064)
    sawn(apron,yardCedar,0,.792,.135*s,1.323,.095,.268)
 }
 sawn(apron,yardOak,0,.246,0,1.131,.088,.096)
 for(let s of [-1,1])for(let p of [-1,1]){
    bit(apron,coinShape,edgeOfSteel,.454*s,.842,.206*p,.009,.006,.009)
 }
 // Iron dog, screw-box and waste wedge. Keep the grain of the blank
 // running the length of the upright, even at the tenon.
 sawn(apron,yardPine,0,.849,-.174,.226,.082,.385)
 sawn(apron,yardPine,0,.853,.144,.214,.063,.193)
 sawn(apron,yardCedar,.053,.864,.041,.061,.038,.177)
 sawn(apron,yardOak,-.082,.836,-.298,.057,.086,.22)
 bit(apron,coinShape,yardCedar,.026,.743,-.309,.044,.232,.044).rotation.z=-HALF
 bit(apron,coinShape,yardOak,.143,.741,-.309,.059,.079,.061).rotation.z=HALF
 bit(apron,coinShape,yardCedar,.145,.721,-.308,.012,.294,.012).rotation.x=.526
 bit(apron,smallWares,edgeOfSteel,-.061,.881,-.372,.033,.049,.038)
 for(let i=0;i<4;i++){
   const x=.327+.071*i
   sawn(apron,i%2?yardPine:yardCedar,x,.87,.011-.014*i,.063,.061,.62).rotation.y=.076
 }
 const spoke=bit(apron,new T.CylinderGeometry(.036,.054,.657,9),yardCedar,0,.919,-.172,.91,1,.88)
 spoke.rotation.set(HALF,.01,.276)
 sawn(apron,yardCedar,0,.922,.173,.051,.053,.097)
 sawn(apron,yardPine,-.033,.911,-.515,.11,.078,.041)
 for(let i=0;i<6;i++){
    let s=curledShaving(apron,i)
    s.visible=true
    s.position.set(i<3?-.27-.103*i:-.16+.021*i,.825,.18-.117*(i%3))
    s.scale.setScalar(.54+.142*sin(i*2))
    s.rotation.y=-.51+i*1.8
 }
 benchShadow(parent,0,.711,.009,2.263,1.372)
 benchShadow(apron,.442,-.019,.844,.687,.931)
 benchShadow(apron,0,-.04,.845,.461,1.014)
 j.obstacle(0,.708,1.253,.583,.947)
 mergeTrade(parent)
 const shave=groupAt(parent)
 bit(shave,smallWares,edgeOfSteel,0,0,0,.33,.014,.051)
 bit(shave,cube,brightFace,0,-.008,-.022,.327,.003,.014).rotation.x=-.319
 const shape=vessel([[0,-.09],[.019,-.091],[.022,-.079],[.017,-.051],[.022,.029],[.017,.059],[.014,.069],[0,.072]],18)
 for(let s of [-1,1]){
    spoolCable(shave,[[.121*s,0,0],[.185*s,.011,0],[.208*s,.036,-.017],[.225*s,.047,-.086]],.009,edgeOfSteel)
    bit(shave,shape,yardCedar,s*.225,.051,-.116,1,1,1).rotation.x=HALF
    bit(shave,coinShape,brightFace,s*.225,.052,-.064,.018,.017,.017).rotation.x=HALF
 }
 mergeTrade(shave)
 const shaving=curledShaving(parent,0)
 const ribbon=shavingCurl(parent)
 ribbon.position.set(-.391,.844,.788)
 ribbon.rotation.y=-1.216
 j.prop(0,.937,.557,.293,()=>talkTo(j.g))
 j.prop(-.419,.907,.762,.265,()=>touchFilings(j,ribbon,false))
 const home=new V(.013,.947,.738)
 j.motion=(clock,was,stop)=>{
    const t=clock%9.853
    const gap=[.36,1.484,2.529,3.571,5.12,6.086,7.493]
    const k=gap.filter(e=>t>=e).length-1
    const at=t-(gap[k]??-12)
    const p=smooth(at/.48),back=smooth((at-.53)/.402)
    const w=p*(1-back)
    // Keep the last placement through the next cut. A new stroke
    // used to skip back over the spoke and snap to a different angle.
    const until=(gap[k+1]??gap[0]+9.853)-t
    const rest=Math.max(stop,smooth((at-.93)/.198)*smooth(until/.236))
    const rise=.092*sin(back*PI)
    const old=k<0?0:sin(k*3.71)
    const tilt=old+(k+1<gap.length?sin((k+1)*3.71)-old:-old)*smooth(1-until/.361)
    const arc=.781-.373*w
    shave.position.set(.013*tilt+.024*w,.955+rise-.004*w,arc)
    shave.position.lerp(home,rest)
    shave.rotation.set(-.271-.074*w,.124*tilt-.061*w,.048*tilt)
    shaving.visible=at>=.074&&at<.968&&stop<.97
    if(shaving.visible){
       const fetch=smooth((at-.414)*1.694)
       shaving.scale.set(.516*p,.644*p,.533*p)
       shaving.rotation.set(.32*fetch,.832*tilt+PI*fetch,fetch*4.772)
       shaving.position.set(-.042-fetch*.272,.941+.064*sin(fetch*PI)-.677*fetch*fetch,arc-.364*fetch)
    }
    j.lift(0,shave,.224,.052,-.122,.607,-.521,.136)
    j.lift(1,shave,-.224,.052,-.122,.611,-.518,.127)
    if(was>=0&&at>=.102&&at-.102<clock-was&&!stop){
       j.blows++
       const d=dist(j.g.x,j.g.z),vol=.491*smooth(1-d/22)
       if(d<21&&!phase&&!room&&started){
          const pan=soundPlace(j.g.x,j.g.z)*.724
          rustle(936+k*29,.42,vol*.51,0,pan)
          rustle(2162+196*tilt,.245,vol*.38,.07,pan)
          rustle(1356+182*tilt,.182,vol*.38,.212,pan)
       }
       j.cue('mallet',.052,1.315,16)
    }
    return .72-.351*w+.07*tilt
 }
}
const secondTrade=doorwayTrade(locals.jacob,.529,spokeAt)



// The cooper drives a hoop with a mallet and a separate driver. The
// opening exposes the chime and the croze just inside each curved stave.
function crozeAt(j,parent){
 const z0=.641,r=.228,h=.847
 const shell=groupAt(parent,0,0,z0)
 const profile=[[.204,.017],[r,.012],[r,.022],[r,.048],[.244,.145],[.262,.291],[.269,.393],[.269,.467],[.261,.587],[.241,.714],[r,.826],[r,h],[.209,h+.004],[.196,h-.017],[.196,h-.048],[.202,h-.048],[.202,h-.061],[.198,h-.061],[.208,.728],[.235,.586],[.241,.441],[.229,.25],[.202,.137],[.197,.079],[.19,.072],[.204,.019]]
 const steps=18
 const shaper=profile.map(([radius,y])=>new T.Vector2(radius,y))
 for(let i=0;i<steps;i++){
    let l=tau*i/steps,g=new T.LatheGeometry(shaper,4,l,tau/steps-.0066)
    let uv=g.attributes.uv
    for(let k=0;k<uv.count;k++){
       uv.setXY(k,uv.getX(k)*.067+(i*.179)%.826,g.attributes.position.getY(k)*.307+.156*cos(l)+.332)
    }
    bit(shell,g,i%6===3?yardCedar:i%3?yardPine:yardOak,0,.003*cos(l*7),0,1,1,1)
 }
 bit(shell,coinShape,yardOak,0,.081,0,.204,.022,.206)
 bit(shell,coinShape,yardStrap,0,.093,0,.197,.012,.197)
 function band(group,y,radius,metal){
   const p=[[radius-.016,-.017],[radius+.008,-.021],[radius+.012,-.016],[radius+.008,.016],[radius+.005,.021],[radius-.01,.021],[radius-.016,-.017]]
   bit(group,vessel(p,39),metal,0,y,0,1,1,1)
   bit(group,smallWares,metal,.042,y,radius+.001,.086,.04,.016).rotation.y=.183
   for(let x of [.02,.067])bit(group,knobShape,brightFace,x,y,radius+.016-.126*x,.006,.006,.004)
 }
 band(shell,.069,.239,edgeOfSteel)
 band(shell,.236,.259,edgeOfSteel)
 band(shell,.592,.261,edgeOfSteel)
 for(let k=0;k<6;k++){
    const o=sawn(shell,k%2?yardPine:yardOak,-.539,.044+.057*(k>>1),.036*(1+(k>>1))-.149*(k%2),.938,.051,.142)
    o.rotation.y=1.35-.131*(k>>1)
 }
 const stake=groupAt(parent,.724,0,.629)
 for(let i of [0,1,2]){
   const hoop=groupAt(stake,-.009*i,.385-i*.018,.068*i)
   band(hoop,0,.342+i*.006,edgeOfSteel)
   hoop.rotation.set(1.24+.071*i,-.19+.112*i,1.151*i)
 }
 sawn(stake,yardPine,0,.318,-.184,.121,.742,.129)
 benchShadow(parent,-.047,.583,.01,1.182,1.14)
 benchShadow(parent,-.563,.536,.009,.956,1.724)
 benchShadow(parent,.731,.631,.008,.992,1.108)
 j.obstacle(0,z0,.518,.544,.85)
 j.obstacle(-.551,.636,.33,.929,.273)
 j.obstacle(.709,.656,.522,.321,.71)
 mergeTrade(parent)
 const hoop=groupAt(parent,0,.764,z0)
 band(hoop,0,.242,ironYard)
 mergeTrade(hoop)
 const driver=groupAt(parent),maul=groupAt(parent)
 bit(driver,smallWares,yardOak,0,.112,0,.057,.216,.051)
 bit(driver,smallWares,edgeOfSteel,0,.014,0,.062,.034,.054)
 bit(driver,smallWares,edgeOfSteel,0,.233,0,.066,.033,.065)
 bit(driver,smallWares,yardCedar,0,.245,0,.057,.019,.056)
 bit(driver,smallWares,edgeOfSteel,0,.047,0,.061,.019,.052)
 bit(maul,coinShape,yardCedar,0,0,.089,.021,.43,.019).rotation.x=HALF
 bit(maul,vessel([[0,-.115],[.051,-.115],[.066,-.084],[.069,.002],[.063,.101],[.057,.117],[0,.117]],25),yardOak,0,0,.241,1,1,1)
 for(let s of [-1,1]){
   bit(maul,coinShape,edgeOfSteel,0,s*.074,.241,.071,.026,.071)
   bit(maul,coinShape,yardPine,0,s*.111,.241,.054,.013,.054)
 }
 mergeTrade(driver);mergeTrade(maul)
 const strikes=[.83,1.569,2.647,3.47,4.27,5.653,6.489,7.312]
 const dir=[.453,.276,.097,.018,-.172,-.334,-.216,.063,.453]
 const point=new V()
 const putDown=new T.Quaternion().setFromEuler(new T.Euler(HALF,-HALF,0,'YXZ'))
 j.prop(0,.764,.738,.371,()=>playTheHoop(j))
 j.motion=(clock,was,stop)=>{
    const duet=j.duet
    const blows=duet?duet.at:strikes
    const t=duet?duet.age:clock%11.639
    const period=duet?duet.age-duet.last:clock-was
    let n=0,fall=0
    while(n<blows.length&&t>=blows[n]){
       fall+=smooth((t-blows[n])/.048)
       n++
    }
    const ago=t-(blows[n-1]??-6)
    const reset=smooth((t-8.789)*.611)
    let h=.766-.0052*fall*(1-reset)
    const hand=smooth((ago-.094)/.549)
    let a=dir[Math.max(0,n-1)]+(dir[n]-dir[Math.max(0,n-1)])*hand
    const place=.043*sin(hand*PI),lean=.086+.076*cos(t*tau*3/11.639)
    const wait=blows[n]??t+999
    let lift=smooth(1-abs(wait-t-.228)/.293)
    if(wait-t<.228)lift=smooth((wait-t)/.228)
    const power=(duet?.waiting?.16:0)+
       (duet?Math.min(lift,smooth(ago/.164))*.953:lift*1.179)+(ago<.197?.162*sin(PI*ago/.197):0)
    const beat=.012*Math.exp(-47*ago)
    hoop.position.y=h
    hoop.rotation.z=.019*sin(a*1.183)+beat
    hoop.scale.x=hoop.scale.z=1+.018*fall*(1-reset)*.108
    const aim=PI-.765*a
    driver.rotation.set(lean,aim,-.127-.231*a,'YXZ')
    driver.position.set(-.24*sin(a),h+.019+place-beat*.436,z0-.248*cos(a))
    const ang=1.423+.117*a
    point.set(0,.254,0).applyQuaternion(driver.quaternion).add(driver.position)
    maul.rotation.set(-power,-ang,.087*a,'YXZ')
    maul.position.set(point.x+.241*sin(ang)+.019*power,point.y+.117+.148*sin(power),point.z-.241*cos(ang)+.061*power)
    if(stop>.001){
       // Rest the iron across the head without passing through the
       // wrist. Interpolating three angles had turned an extra 270°.
       driver.quaternion.slerp(putDown,stop)
       driver.position.lerp(point.set(.104,.882,z0-.166),stop)
       maul.rotation.x*=1-stop
       maul.rotation.y+=(-HALF+ang)*stop
       maul.rotation.z*=1-stop
       maul.position.lerp(point.set(.297,.964,z0-.158),stop)
    }
    j.lift(1,driver,0,.114,0,.721,-.296,.114)
    j.lift(0,maul,0,0,.017,.722,-.143+.079*power,.267)
    if(duet)duet.last=t
    if(ago>=0&&ago<period&&was>=0&&!stop){
       j.blows++
       if(duet)barrelTone(.042,1.12)
       j.cue('mallet',duet?.318:.231,.717+n*.037,45)
       j.cue('thunk',.126,.731+n*.022,41)
    }
    return .694-.177*power+.066*sin(6*t)
 }
}
const thirdTrade=doorwayTrade(locals.cooper,.274,crozeAt)
seed=workSeed
