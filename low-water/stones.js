
// The horse supports the funnel. A tapered trough (the shoe) shakes
// against the iron turning in the eye of the runner. The lid and staves
// stop the meal being flung out of the stones. The chalk gauge that
// lets a player anticipate the changing force of the brook is Hugh's.
function setOfStones(where){
 const oak=paintedPlank(0xb88555),worn=paintedPlank(0xcea16a)
 const dark=paintedPlank(0x704628),rust=workMetal(0x503c2b,.26)
 const iron=workMetal(0x403b34,.37),brass=workMetal(0xb28848,.552)
 const shoeing=groupAt(where,-.353,.004,-.13)
 const ring=groupAt(shoeing)
 const light=paintedPlank(0xe5c69b)
 const store=groupAt(shoeing,0,.008,0)
 const capstan=groupAt(shoeing,0,.426,0)
 softSpot(where,-.353,-.13,1.362,1.437,.004,.986)
 // Staves, with a door left in the hoop for the meal spout.
 bit(store,coinShape,dark,0,.026,0,.391,.033,.391)
 for(let i=0;i<32;i++){
    const a=tau*i/32
    const board=groupAt(store,sin(a)*.362,0,cos(a)*.362)
    board.rotation.y=a
    let top=.328+.0027*sin(17*i),bt=i===0?.211:.032
    bit(board,cube,i%4===2?oak:dark,0,(bt+top)/2,0,.0711,top-bt,.035)
    for(let k of [.081,.269]){
       if(k<bt||i%4===1)continue
       bit(board,coinShape,rust,0,k,.021,.005,.019,.005).rotation.x=HALF
    }
 }
 for(let [y,c]of [[.084,iron],[.264,rust],[.327,dark]]){
    bit(store,vessel([[.375,-.018],[.385,-.016],[.388,.013],[.374,.018]],72),c,0,y,0,1,1,1)
    if(y<.32){
       const dog=groupAt(store)
       dog.rotation.y=y<.1?-.76:1.13
       bit(dog,cube,c,0,y,.389,.079,.032,.009)
       for(let j of [-1,0,1])bit(dog,knobShape,brass,.026*j,y,.395,.006,.006,.003)
    }
 }
 // Planks across the lid with a dark eye, a split and a ring to lift it.
 const lid=groupAt(store,0,.343,0)
 bit(lid,coinShape,oak,0,-.009,0,.378,.021,.378)
 for(let i=-5;i<=5;i++){
    const v=i*.067
    const w=Math.sqrt(.386**2-(abs(v)+.021)**2)
    const eye=abs(i)<2?.116:0
    for(let s of [-1,1]){
       bit(lid,cube,i%3===1?light:worn,s*(w+eye)*.5,.004,v,w-eye-.003,.021,.064)
       if(abs(i)<5)nail(lid,s*(w-.027),.012,v,.006)
    }
 }
 bit(lid,coinShape,0x32251b,0,.007,0,.101,.023,.101)
 bit(lid,vessel([[.077,-.011],[.088,.014],[.103,.011],[.11,-.003]],51),iron,0,.019,0,1,1,1)
 for(let s of [-1,1]){
    const h=groupAt(lid,s*.246,.024,0)
    bit(h,cube,dark,0,0,0,.057,.036,.496)
    for(let d of [-1,1])nail(h,0,.017,.219*d,.009)
    const key=loopAt(h,0,.034,.05,.036,.005,0x664932)
    key.rotation.set(.128,0,HALF)
    bit(h,cube,iron,0,.021,.078,.021,.047,.039)
 }
 // Horse, with pinned joint rather than four bars passing through one another.
 for(let s of [-1,1]){
    for(let d of [-1,1]){
       bit(ring,cube,dark,s*.3,.503,d*.223,.049,.389,.058)
       bit(ring,cube,oak,s*.3,.581,d*.223,.063,.041,.075)
       bit(ring,coinShape,iron,s*.3,.611,d*.254,.009,.013,.009).rotation.x=HALF
       nail(ring,s*.296,.712,d*.221,.011)
       threadLine(ring,s*.18,.664,d*.222,s*.3,.532,d*.222,.017,oak)
    }
    bit(ring,cube,worn,0,.682,.224*s,.691,.061,.058)
    bit(ring,cube,oak,.28*s,.64,0,.066,.037,.555)
 }
 // Hopper built in laps. Leave the end of each pin showing.
 const bucket=groupAt(ring,-.093,.695,-.036)
 for(let i=0;i<4;i++){
    const f=groupAt(bucket)
    f.rotation.y=i*HALF
    for(let k=0;k<5;k++){
       const shape=(u,t)=>{
         const e=(k+.022+.96*t)/5,w=.072+.218*e
         return [(2*u-1)*(w+.006),-.043+.348*e,w]
       }
       skin(f,shape,16,1,(k+i)%3?oak:dark,1.37,.31)
       const strip=shape(.5,.041)
       for(let sign of [-1,1]){
          let p=shape(.5+.411*sign,.475)
          bit(f,coinShape,rust,p[0],p[1],p[2]+.001,.004,.008,.004).rotation.x=2.127
       }
       bit(f,cube,dark,0,strip[1],strip[2],strip[2]*2,.007,.009).rotation.x=.537
    }
    bit(f,cube,worn,.022,.308,.285,.583,.033,.044)
    bit(f,cube,worn,.24,.249,.253,.027,.108,.029).rotation.set(.639,0,-.417)
    nail(f,.257,.325,.285,.007)
 }
 // The iron has sides, so the shoe hops as each facet comes round.
 bit(capstan,cube,iron,0,.036,0,.041,.223,.038)
 bit(capstan,coinShape,brass,0,.134,0,.031,.025,.031)
 bit(capstan,knobShape,rust,0,.157,0,.023,.024,.024)
 const shoe=groupAt(ring,-.052,.477,-.024)
 shoe.rotation.y=-.162
 bit(shoe,cube,worn,-.018,0,0,.323,.019,.123)
 for(let s of [-1,1]){
    const side=bit(shoe,cube,oak,-.011,.027,.061*s,.361,.077,.018)
    side.rotation.y=-s*.073
    threadLine(ring,-.217,.669,s*.225,-.218,.516,s*.038,.006,0xab8549)
 }
 bit(shoe,cube,dark,-.174,.026,0,.015,.082,.147)
 bit(shoe,cube,0x97623b,.129,.05,.092,.215,.055,.038)
 const bridle=groupAt(shoe,.242,.059,.09)
 loopAt(bridle,0,0,0,.033,.0058,0x534232).rotation.x=.063
 // Meal falls through the projecting spout, not through an open side.
 const gutter=groupAt(store,0,.139,.375)
 gutter.rotation.x=.251
 bit(gutter,cube,dark,0,.018,0,.168,.077,.052)
 bit(gutter,cube,worn,0,0,.044,.163,.024,.173)
 for(let d of [-1,1]){
    bit(gutter,cube,oak,.074*d,.043,.044,.024,.088,.167)
    nail(gutter,.073*d,.084,.104,.006)
 }
 const bridleLine=bentLine(where,.006,32,8)
 const end=new V(),to=new V(),from=new V()
 const through=groupAt(where,.094,.403,-.233)
 bit(where,cube,oak,.094,.226,-.233,.052,.462,.052)
 bit(through,coinShape,iron,0,0,0,.052,.046,.052).rotation.x=HALF
 for(let s of [-1,1]){
   bit(through,coinShape,brass,0,0,.023*s,.058,.009,.058).rotation.x=HALF
   bit(through,coinShape,iron,0,0,.032*s,.018,.026,.018).rotation.x=HALF
 }
 function crank(dt,power,feed){
    capstan.rotation.y+=dt*power*5.377
    shoe.rotation.z=-.093-.237*feed+.013*sin(capstan.rotation.y*8)
    shoe.rotation.y=-.162+.026*cos(capstan.rotation.y*4)
    shoe.position.z=-.024+.011*cos(capstan.rotation.y*4)
    bridle.getWorldPosition(from)
    where.worldToLocal(from)
    end.set(.598+.858*(feed-.5),.271,-.255)
    to.set(.104,.462,-.247)
    bridleLine.through((p,t)=>{
       if(t<.371){
          p.lerpVectors(from,to,t/.371)
          p.z+=.091*sin(t*PI/.371)
       }else{
          const n=(t-.371)/.629
          p.lerpVectors(to,end,n)
          p.y-=.032*sin(PI*n)
       }
    })
 }
 return {worn,dark,oak,iron,rust,light,brass,store,shoe,capstan,bucket,crank}
}


// Fixed rule, sliding chalk arm and a separate iron tongue connected to
// the feed trough. Both movements stay on the same plane as the player's grip.
function tendingRod(where,m){
 const {iron,oak,worn,dark,brass,rust}=m
 const holder=groupAt(where,.598,0,.119)
 softSpot(where,.587,.133,1.756,1.291,.009,.864)
 for(let j=0;j<4;j++){
   const d=j*.204-.307
   bit(holder,cube,[dark,oak,dark,worn][j],0,.047,d,1.196,.087,.201)
   for(let s of [-1,1])nail(holder,.558*s,.094,d,.006)
 }
 const plate=groupAt(holder,0,.126,-.021)
 bit(plate,cube,dark,0,.021,-.309,1.18,.095,.106)
 for(let s of [-1,1]){
    bit(plate,cube,oak,0,.035,.215*s-.021,1.183,.056,.038)
    bit(plate,cube,worn,0,.069,.215*s-.021,1.183,.015,.038)
    bit(plate,cube,brass,0,.071,.211*s-.021,1.156,.005,.006)
    bit(plate,cube,oak,.539*s,.002,-.023,.079,.061,.668)
    bit(plate,cube,rust,.518*s,.032,.243,.097,.079,.291)
    for(let k of [-1,1]){
       nail(plate,.541*s,.073,.23+.117*k,.011,0xb59064)
       nail(plate,.525*s,.071,-.303,.017,0x302a23)
    }
 }
 const slider=groupAt(plate,0,.018,-.083)
 bit(slider,cube,oak,0,-.02,.06,.391,.036,.425)
 const marks=[]
 for(let s of [-1,1]){
    const mark=groupAt(slider,.105*s,.047,0)
    bit(mark,cube,oak,0,-.014,.039,.071,.039,.398)
    // Build broken chalk strokes as a single alpha plane on each bar.
    inkPlate(mark,0,.007,.038,.077,.386,(g,w,h)=>{
       for(let j=0;j<113;j++){
          const v=j/113
          const x=(.46+.061*sin(v*2.63+s)+.024*cos(j*53))*w
          const d=w*(.17+.013*cos(j*67))
          const n=Math.min(1,Math.min(1-v,v)*21)
          g.fillStyle='rgba(255,249,208,'+(.716+.168*cos(j*27))+')'
          g.fillRect(x-d*n,v*h,d*2*n,h/77)
       }
       g.fillStyle='#fff8d313'
       for(let j=0;j<983;j++)g.fillRect(w*(.411+.288*cos(j*13)+.094*sin(j*.436)),h*.5*(1+sin(j*17)),4,2)
    },128,584,{transparent:true,depthWrite:false})
    marks.push(mark)
 }
 const guide=groupAt(holder,0,.205,-.292)
 inkPlate(guide,0,.015,-.015,1.079,.084,(g,w,h)=>{
    g.strokeStyle='#271810dc'
    for(let j=0;j<=30;j++){
       const x=w*(.1+.8*j/30)
       g.lineWidth=j%5?3:6
       g.beginPath();g.moveTo(x,h*.92);g.lineTo(x+.934*sin(j*19),h*(j%5?.43:.094));g.stroke()
    }
    fleck(g,w,h,420)
 },1327,99,{transparent:true,depthWrite:false})
 const pointer=groupAt(holder,0,0,0)
 bit(pointer,cube,iron,0,.228,.008,.035,.023,.737)
 // Forged point and ring, pinned to a short sliding wooden handle.
 bit(pointer,vessel([[0,0],[.018,.115],[.017,.14]],9),iron,0,.239,-.392,1,1,.43).rotation.x=HALF
 bit(pointer,cube,rust,0,.222,-.37,.028,.089,.074)
 bit(pointer,cube,brass,0,.268,-.37,.057,.024,.039)
 bit(pointer,cube,worn,0,.185,.252,.086,.112,.126)
 bit(pointer,cube,rust,0,.229,.28,.079,.027,.117)
 const handle=groupAt(pointer,0,.255,.292)
 bit(handle,vessel([[.049,-.04],[.054,-.014],[.047,0],[.032,.036],[.024,.083],[.03,.131],[.044,.149],
   [.045,.16],[.031,.18],[.013,.189],[0,.19]],32),dark,0,0,0,1,1,1)
 for(let k of [-1,1]){
    bit(handle,coinShape,brass,0,k===1?.13:.034,0,.033,.016,.033)
    bit(handle,coinShape,iron,.021*k,-.01,-.057,.008,.019,.008)
 }
 const tie=bentLine(where,.0072,28,8)
 const chisel=groupAt(holder,.205,.122,.347)
 chisel.rotation.y=-.066
 bit(chisel,pole,0xece1b4,0,0,0,.016,.182,.017).rotation.z=HALF
 const p=new V()
 function read(feed,request,margin,pressure){
    pointer.position.x=(feed-.5)*.858
    slider.position.x=(request-.5)*.858
    for(let [i,t]of marks.entries())t.position.x=(i?1:-1)*margin*.858
    pointer.position.z=pressure*.002*sin(time*32)
    pointer.rotation.z=.013*pressure*sin(time*41)
    handle.getWorldPosition(p);where.worldToLocal(p)
    p.y+=.073
    tie.through((v,f)=>{
       let a=f*tau*2.73
       v.set(.598+pointer.position.x+.022*cos(a),.271+.012*sin(a),-.251-.031*f)
    })
    return p
 }
 return {read,slider,pointer,holder,handle}
}

