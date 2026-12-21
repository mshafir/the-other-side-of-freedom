
// The driver actually sees his brother coming in. They can settle
// this at the bench, or Boston can go and find him down the street.
function brothersBet(b,env){
 const t=tale('cargo'),owner=locals.cooper
 const entrance=[.394,3.199],end=[1.104,-1.231]
 const visit={
    role:owner.role,a:entrance[0],b:entrance[1],standing:2.549,work:b.work,
    task:{get lastTouch(){return b.task.lastTouch}}
 }
 const model=groupAt(env.scene,visit.a,0,visit.b)
 const circle=[visit.a,visit.b,.487,.483]
 visit.hit=circle
 counterMotion(visit,owner,model)
 visit.walkAisle([[1.049,2.473],[1.317,1.197],[1.32,-.474],end])
 model.visible=false
 const keeper=b.perform,arrive=b.arrive
 let here=false
 function presence(on,walk=false){
    model.visible=here=on
    const pos=env.obstacles.indexOf(circle)
    if(!on){if(pos>=0)env.obstacles.splice(pos,1);return}
    if(pos<0)env.obstacles.push(circle)
    visit.standing=2.549
    visit.arrive();visit.task.walkToDoor=true
    if(!walk)visit.atLastMark(-.613)
    else cue('latch',.233,.363,1.072)
 }
 b.companion=visit
 b.arrive=()=>{
    arrive()
    presence(t.stage>=2&&t.stage<5)
 }
 b.perform=()=>{
    keeper()
    let should=t.stage>=2&&t.stage<5
    if(here!==should)presence(should,true)
    if(!here)return
    if(visit.b<1.19&&t.stage===2&&!t.sawBrother){
       t.sawBrother=true
       converse('pairDoor','pairNo')
    }
    visit.perform()
 }
 b.special=()=>{
    if(!model.visible||dist(visit.a,visit.b)>4.134)return
    reachPerson(visit.a,1.314,visit.b,.411,()=>{
       if(t.stage===2||t.stage===4)return stories.cargo.say(t,'cooper')
       if(!t.doubt){
         t.doubt=true
         converse('pairComplaint','pairFingers')
       }else speech('freightDef')
    })
 }
}
// A model on pivots. Two plates let the visitor see the falling end and
// the dipping side without drawing instruments over the game.
function trimmedModel(base){
 const rest=groupAt(base,0,.012,-.126)
 const hull=groupAt(rest,0,.225,0)
 const wood=surface('weathered_planks',0xb08354)
 const dark=surface('weathered_planks',0x795034)
 const red=surface('weathered_planks',0x85402a)
 const brass=workMetal(0xc99d55,.513)
 const metal=workMetal(0x66574b,.43)
 const slots=[],drums=[]
 softSpot(rest,0,0,3.281,1.562,-.009,.839)
 bit(rest,cube,dark,0,.033,0,2.223,.082,.924)
 for(let s of [-1,1]){
    bit(rest,cube,wood,0,.078,s*.417,1.816,.046,.066)
    bit(rest,cube,brass,0,.141,s*.443,.065,.159,.04)
    bit(rest,coinShape,metal,0,.209,s*.47,.023,.024,.023).rotation.x=HALF
    for(let i of [-1,1])nail(rest,i,.08,s*.398,.023,0x61554b)
 }
 bit(hull,cube,wood,0,-.029,0,1.835,.062,.832)
 for(let i=0;i<11;i++){
    bit(hull,cube,i%2?wood:dark,(i-5)*.159,.011,0,.153,.027,.818)
 }
 // An open, carvel model with raised ends. Left is aft, right is forward.
 function mould(f,h,s){
    const u=f*2-1,m=smooth((abs(u)-.627)/.373)
    const d=u>0?.92:.533
    return [u*(1.194+.094*h),-.051+h*(.162+.099*m),s*(.421+h*.047)*(1-m*d)]
 }
 for(let s of [-1,1]){
    for(let i=0;i<2;i++){
       skin(hull,(f,v)=>mould(f,(v+i)/2,s),44,3,i?red:wood,4,.21)
    }
    for(let b of [0,.48,1]){
       const p=Array.from({length:31},(_,n)=>mould(n/30,b,s))
       laidCord(hull,b?b>.5?wood:brass:dark,p,b===1?.017:.011,42)
    }
    for(let j of [-1,1]){
       bit(hull,cube,wood,s*1.017,.046,j*.152,.268,.088,.051).rotation.y=.421*s*j
       nail(hull,s*.958,.093,j*.17,.014)
    }
    bit(hull,coinShape,brass,s*1.124,.135,0,.039,.174,.036)
    bit(hull,coinShape,metal,s*1.124,.228,0,.064,.022,.064)
    const l=[]
    for(let j=0;j<=45;j++){
       let a=5*PI*j/45
       l.push([s*1.124+.057*sin(a),.111+.0014*j,.057*cos(a)])
    }
    woundLine(hull,l,.0088,82)
 }
 bit(hull,cube,red,-1.26,.064,0,.053,.253,.413)
 bit(hull,cube,dark,1.26,.092,0,.054,.282,.074)
 const chalk=groupAt(base,.938,.037,.472)
 chalk.rotation.y=-.174
 bit(chalk,pole,0xebe3d4,0,0,0,.014,.239,.017).rotation.z=1.414
 softSpot(base,.916,.473,.364,.118,.004,.54)
 for(let i=0;i<8;i++){
    const u=(i%4-1.5)*.435,v=(i<4?-1:1)*.202
    const pos=groupAt(hull,u,.022,v)
    caskBed(pos,0,0,dark)
    const keg=markedCask(hull)
    keg.base.position.set(u,.187,v)
    drums.push(keg)
    const pin=groupAt(hull,u,.305,v)
    slots.push({u,v,pos,pin})
 }
 return {wood,dark,metal,brass,rest,hull,slots,drums}
}

// The two limbs show the small residual imbalance directly, even when
// a heavy cask has tilted the boat as far as its wooden stops allow.
function cargoLimb(base,model,x,labels){
 const p=groupAt(base,x,.013,.497)
 const {brass,wood,dark,metal}=model
 bit(p,new RoundedBoxGeometry(.771,.068,.284,2,.014),dark,0,.031,0,1,1,1)
 const slide=inkPlate(p,0,.067,0,.732,.254,()=>{},723,246)
 const needle=groupAt(p)
 let recorded=null
 bit(needle,coinShape,brass,0,.082,.052,.022,.024,.023)
 bit(needle,knobShape,metal,0,.094,.053,.013,.008,.013)
 bit(needle,cube,brass,0,.076,.014,.004,.01,.059)
 for(let s of [-1,1])for(let d of [-1,1])nail(p,s*.356,.069,d*.115,.009)
 function update(value,dt){
    if(recorded!==value){
       recorded=value
       slide.redraw((g,w,h)=>{
          placard(g,w,h,'#373329','#ac905b')
          for(let i=-9;i<=9;i++){
             let u=w*.5+i*31
             g.fillStyle=i?'#b09a73':'#e1d0a9'
             g.fillRect(u-2,128,4,i?i%3?21:32:69)
          }
          g.fillRect(69,174,w-138,2)
          inscription(g,value?labels[0]+'            '+labels[1]:'Level',w*.5,68,62,'#fff1c6')
          if(value)inscription(g,abs(value),value<0?76:w-76,66,47,'#ffdf8a','normal')
       })
    }
    let mark=.287*Math.sign(value)*Math.pow(clamp(abs(value)/22),.67)
    needle.position.x+=(mark-needle.position.x)*(dt?1-Math.exp(-dt*12.54):1)
 }
 return update
}
