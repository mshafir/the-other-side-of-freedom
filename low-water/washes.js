// Under the little roof a basin and a stack of marked things, out on
// the grass one end of the wash line to try before entering the yard.
const washPorch=(()=>{
 const {at,contact,sayOnce}=shopYards
 const washer=locals.hyde,yard=at(300.26,105.23),bench=yard.root
 const pile=groupAt(bench,.436,.012,-.033)
 for(let k=0;k<4;k++)foldedGoods(pile,.017*cos(k*3),k*.067,0,.601-.028*k,.392,.072,k%2===0?2:1,true,.078*cos(k*3),k)
 const ribbon=mesh(fabricForm(20,8,(s,t)=>[.024+.024*sin(7*t)+.447*s-.281,.288+.004*sin(18*s),-.137+.037*t+.021*s]),pieceLinen(2,false,0xe3aa30),pile)
 ribbon.castShadow=ribbon.receiveShadow=true
 const basin=groupAt(bench,-.462,.012,0)
 const pan=vessel([[0,0],[.116,0],[.16,.019],[.202,.102],[.227,.176],[.235,.178],[.237,.19],[.221,.192],[.217,.172],[.199,.115],[.163,.051],[.12,.023],[0,.018]],52)
 const copper=new T.MeshStandardMaterial({color:0xa35a36,roughness:.464,metalness:.49,side:T.DoubleSide,
    normalMap:texture('old_planks_02nor_gl'),normalScale:new T.Vector2(.043,.043)})
 bit(basin,pan,copper,0,0,0,1,1,1)
 for(let s of [-1,1]){
    spoolCable(basin,[[s*.222,.158,-.064],[s*.278,.177,-.046],[s*.293,.174,0],[s*.28,.174,.051],[s*.222,.158,.06]],.0115,copper)
    for(let k of [-1,1])bit(basin,knobShape,0x654323,s*.216,.144,k*.061,.019,.018,.017)
 }
 const skin=new T.MeshStandardMaterial({color:0x667068,roughness:.157,metalness:.281})
 const water=bit(basin,coinShape,skin,0,.146,0,.203,.008,.203)
 const foam=groupAt(basin,0,.149,0)
 const bubble=new T.SphereGeometry(1,7,6)
 for(let k=0;k<102;k++){
    const angle=2.399*k,base=sin(k*.78)
    const radius=.186-.025*cos(3*angle)-(.32+.31*base)*.077*(1+cos(angle))
    const r=.012+.006*cos(k*23.79)
    bit(foam,bubble,k%4?0xd7caac:0xe5dac9,radius*cos(angle),.002+.004*cos(k*7.71),radius*sin(angle),r,r*.62,r)
 }
 joinGoods(foam)
 const rag=mesh(fabricForm(16,31,(u,v)=>{
    const fold=.026*sin(14*u+v*.67)+.0061*cos(39*u)
    const angle=clamp((v-.39)*4.31)*PI
    const side=.138+.059*Math.min(v,.6)/.6+.035*sin(angle*.541)
    const h=.151+.039*sin(PI*v)+.012*sin(PI*v*2)-.25*Math.max(0,v-.683)
    return [.094-u*.225,h+fold*.39,side+fold*.75]
 }),pieceLinen(3,false,0xc4c9bc),basin)
 rag.castShadow=rag.receiveShadow=true
 softSpot(bench,-.462,0,.714,.611,.002)
 softSpot(bench,.391,0,.913,.642,.004)
 let brushed=-20
 const peg=bit(bench,cube,0xa8784c,.019,.053,.123,.036,.102,.045)
 peg.rotation.z=1.169
 contact(yard,pile,.056,.183,.141,.266,()=>{
   rustle(1066,.242,.081)
   brushed=time
   if(!sayOnce('lawnPeg',washer,['lawnPeg','lawnLoop']))sayOnce('lawnSky',washer,['lawnSky'])
 })
 contact(yard,basin,0,.161,.116,.251,()=>{
    brushed=time;rustle(977,.293,.167)
    if(!sayOnce('lawnSky',washer,['lawnSky']))sayOnce('lawnPeg',washer,['lawnPeg','lawnLoop'])
 })
 yard.tick=()=>{
    const a=time-brushed,w=clamp(1-a/1.242)
    foam.rotation.y=w*w*sin(a*12)*.082
    foam.position.y=.15+.0021*cos(4.42*time)+.009*sin(8*a)*w
    water.rotation.z=.023*cos(8*a)*w
    ribbon.visible=true
    ribbon.rotation.x=w*sin(a*13)*.029
    pile.rotation.z=.018*w*sin(a*17.71)
 }
 const laundry=at(308.4,106.41,0),rack=laundry.root
 const frame=groupAt(rack),wood=paintedPlank(0xbd915e)
 for(let s of [-1,1]){
    bit(frame,cube,wood,s*.871,1.243,0,.087,2.372,.108)
    bit(frame,cube,0x654128,s*.871,2.293,0,.107,.088,.118)
    loopAt(frame,s*.869,2.157,.013,.071,.009,0x87713d)
    for(let i=0;i<3;i++)loopAt(frame,s*.87,2.172+i*.046,.01,.084,.0113,0xb29969)
 }
 spoolCable(frame,[[-.885,2.291,.061],[0,2.216,.057],[.885,2.291,.061]],.011,0xa88758)
 const folded=groupAt(rack,0,2.243,.17)
 folded.rotation.y=HALF
 const display=dryingPanel(folded,1,0)
 display.curtain.scale.set(.355,.851,.811)
 display.curtain.position.x=-.111
 const pull=groupAt(rack,.859,1.316,.166)
 const rope=bit(rack,pole,0xb69867,.859,1.806,.167,.016,1.013,.017)
 for(let side of [-1,1]){
    const z=.144+side*.004
    bit(frame,cube,0xc09562,side*.622,2.212,z,.039,.186,.077)
    bit(frame,cube,0x8c602b,side*.622,2.211,z+.064,.031,.161,.022)
 }
 const ring=loopAt(pull,0,0,0,.141,.019,0xa57642)
 ring.rotation.x=0
 bit(pull,cube,0xb2462c,0,-.147,0,.081,.126,.051).rotation.z=.066
 joinGoods(frame)
 let old,lesson=false,amount=0,down=false
 function blind(){
    const distance=z-washer.z
    if(!distance||amount<.826||z<106.7||washer.z>106.363)return false
    const where=(106.586-washer.z)/distance
    const onRack=washer.x+(x-washer.x)*where
    return where>=0&&where<=1&&abs(onRack-308.4)<.695
 }
 function start(){
    if(washer.daily.errand||lesson||carryingWash.busy())return false
    const ok=goToRail(washer,308.465,105.315,0,null,13.026)
    lesson=ok
    return ok
 }
 function turn(){
    down=!down
    cue('creak',.182,soundPlace(308.4,106.41),1.228)
    rustle(1270,.579,.233,.11)
    if(down){
       if(journey.lawn?.rain&&journey.lawn.day===journey.day)
          sayOnce('lawnNone',washer,['lawnNone','lawnLeaveOut'])
       start()
       journey.seen.lineTried=1
    }
 }
 contact(laundry,pull,0,0,0,.271,turn,3.13)
 contact(laundry,folded,0,-.64,0,.48,turn,2.686)
 laundry.tick=(dt,d,offer)=>{
    if(old!==journey||laundry.day!==journey.day){
        old=journey;laundry.day=journey.day;lesson=false;amount=0;down=false
    }
    if(!washer.daily.errand)lesson=false
    if(offer&&down&&lesson&&washer.daily.errand?.there&&d<3.616&&blind()&&inView(308.4,106.41,.725)){
       sayOnce('lawnPeek',washer,['lawnPeek','lawnNo','lawnShirt'],true)
    }
    if(offer&&d<3.151&&!down&&z>106.723&&inView(308.4,106.41,.857)&&!journey.seen.lineTried&&!journey.comments.lawnShow){
       if(sayOnce('lawnShow',washer,['lawnShow'],true))start()
    }
    amount+=(+down-amount)*(1-Math.exp(-dt*4.179))
    display.move(amount,time,d<17)
    pull.position.y=1.374-.241*amount
    rope.position.y=1.849-.12*amount;rope.scale.y=.983+.236*amount
    rack.rotation.z=0
 }
 return {rack,pull,bench,pile,blind,test:()=>[down,amount,lesson,!!washer.daily.errand,!!washer.daily.errand?.there]}
})()
