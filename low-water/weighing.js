
// A steel equal-arm beam and two cord-hung pans. The graduated rack,
// upright, pointer and catch are devices of this particular exercise.
function shopBalance(bed){
 const {parent:root}=bed
 const gold=workMetal(0xe0ad5a,.819,1),dark=workMetal(0x927148,.522,1)
 const brass=workMetal(0xcda254,.736),steel=workMetal(0x564f45,.776,1)
 const pale=workMetal(0xf1c078,.751),oak=paintedPlank(0x72402a)
 const table=groupAt(root,0,0,-.248)
 bit(table,new RoundedBoxGeometry(.406,.048,.244,2,.015),oak,0,.029,.018,1,1,1)
 softSpot(table,0,.057,.85,.558,.003,.633)
 bit(table,vessel([[0,0],[.073,0],[.079,.016],[.079,.024],[.055,.025],[.053,.056],[.038,.071],[.023,.078],[.018,.26],[.023,.337],[.041,.364],[.035,.381],[.016,.398],[.017,.452],[.028,.47],[0,.489]]),dark,0,.047,-.048,1,1,1)
 for(let i of [-1,1]){
    nail(table,.154*i,.053,-.041,.021,0x513829)
    const wedge=bit(table,cube,gold,i*.059,.486,-.052,.027,.061,.056)
    wedge.rotation.z=PI*.245
    rolledBand(table,0,.126+.121*(i+1),-.048,i===1?.024:.028,.004,brass)
 }
 const pivot=groupAt(table,0,.522)
 // A squared centre, turned ends and a loop at each pivot.
 bit(pivot,new RoundedBoxGeometry(.19,.066,.065,3,.013),steel,0,0,0,1,1,1)
 const tray=[],chain=[],overs=[],shadow=[]
 const arm=vessel([[0,0],[.024,0],[.03,.011],[.028,.019],[.022,.027],[.019,.086],[.014,.312],[.022,.327],[.022,.332],[.014,.343],[.01,.376],[0,.379]],22)
 const bowl=vessel([[0,.008],[.108,.011],[.153,.014],[.182,.019],[.201,.026],[.226,.041],[.243,.055],[.253,.068],[.257,.069],[.259,.063],[.247,.042],[.217,.019],[.151,-.002],[.055,-.009],[0,-.009]],76)
 for(let i of [-1,1]){
    const pole=bit(pivot,arm,steel,i*.086,0,0,1,1,1)
    pole.rotation.z=-HALF*i
    for(let j of [0,1]){
       const collar=bit(pivot,coinShape,gold,i*(j?.413:.112),0,0,j?.023:.029,.012,j?.023:.029)
       collar.rotation.z=HALF
    }
    let pin=rolledBand(pivot,i*.473,0,0,.0218,.0061,dark);pin.rotation.x=0
    const hook=groupAt(table,i*.473,.522)
    chain.push(hook)
    let loop=rolledBand(hook,0,-.024,0,.0193,.0047,steel)
    loop.rotation.set(0,HALF,0)
    const cup=groupAt(hook,0,-.385,0)
    tray.push(cup)
    bit(cup,bowl,brass,0,0,0,1,1,1)
    rolledBand(cup,0,.067,0,.257,.0041,gold)
    rolledBand(cup,0,.061,0,.252,.0026,dark)
    for(let r of [.118,.127,.181,.185,.219])rolledBand(cup,0,r<.18?.012:r<.198?.022:.037,0,r,.00162,r===.127||r===.185?dark:pale)
    // Three cords pass through eyes and double back into short bindings.
    for(let j=0;j<3;j++){
       const v=PI*(2*j/3-.5)
       const x=cos(v)*.242,z=sin(v)*.242
       let loop=rolledBand(cup,x,.068,z,.01,.0032,steel,18);loop.rotation.set(0,HALF-v,0)
       threadLine(cup,x,.077,z,0,.346,0,.0046,0x875f38)
       threadLine(cup,x,.082,z,.813*x,.129,.813*z,.0058,0xcfa96d)
       threadLine(cup,.113*x,.317,.113*z,0,.346,0,.0063,0xa37e49)
    }
    shadow.push(softSpot(table,i*.473,.004,.973,.843,.003,.711))
    overs.push(new V(i*.473,.137,-.248))
 }
 const rivet=bit(pivot,vessel([[0,0],[.036,0],[.041,.016],[.039,.021],[.024,.023],[.019,.032],[0,.034]]),gold,0,0,.023,1,1,1)
 rivet.rotation.x=HALF
 // The index sweeps an engraved quadrant at the foot of the post.
 bit(root,new RoundedBoxGeometry(.509,.027,.305,3,.022),oak,0,.019,.072,1,1,1)
 inkPlate(root,0,.034,.082,.49,.263,(g,w,h)=>{
    let tint=g.createLinearGradient(0,0,w,h)
    tint.addColorStop(0,'#996437');tint.addColorStop(.42,'#e7c88c')
    tint.addColorStop(.707,'#b58945');tint.addColorStop(1,'#b68842')
    g.fillStyle=tint;g.fillRect(0,0,w,h);fleck(g,w,h,8208)
    g.translate(w/2,-116);g.strokeStyle='#593617';g.fillStyle='#583311'
    for(let i=0;i<4;i++){
       g.beginPath();g.arc(0,0,[307,357,371,442][i],PI*.231,PI*.769)
       g.lineWidth=i===1?5:2;g.stroke()
    }
    for(let i=-20;i<=20;i++){
       g.save();g.rotate(i*.041)
       g.fillRect(-2.5,307,i%5===0?7:3,i%5===0?68:34)
       g.restore()
    }
    for(let i of [-1,1]){
       g.save();g.translate(i*316,327);g.rotate(-i*.176)
       inscription(g,'Heavy',0,0,58,'#563116','italic')
       g.restore()
    }
    inscription(g,'=',0,404,81,'#583418')
 },910,495)
 // A sliding catch holds the upright level. The slender wire two
 // inches ahead of the post runs down to the pointer's pivot.
 bit(root,new RoundedBoxGeometry(.084,.033,.622,3,.009),oak,0,.019,-.032,1,1,1)
 threadLine(root,0,.036,-.046,0,.045,-.202,.014,dark)
 threadLine(root,0,.038,-.046,0,.046,.254,.008,steel)
 threadLine(root,0,.033,-.183,0,.441,-.197,.0072,dark)
 threadLine(root,0,.436,-.197,0,.516,-.208,.0061,dark)
 for(let i of [-1,1]){
    bit(root,cube,dark,i*.024,.033,-.134,.036,.03,.026)
    nail(root,i*.027,.048,-.134,.01)
 }
 const pointer=groupAt(root,0,.055,-.046)
 bit(pointer,cube,steel,0,0,.093,.013,.012,.194)
 bit(pointer,new T.ConeGeometry(.021,.077,4),steel,0,.001,.189,1,1,1).rotation.x=HALF
 nail(pointer,0,.004,0,.027,0x854424)
 for(let x of [-.205,.205])for(let z of [-.028,.18])nail(root,x,.035,z,.011)
 const lever=groupAt(root,0,.042,.248)
 bit(root,vessel([[0,0],[.065,.009],[.057,.044],[.032,.053],[0,.061]]),dark,0,.005,.251,1,1,1)
 bit(lever,vessel([[0,0],[.026,0],[.016,.046],[.028,.073],[.045,.082],[.052,.099],[.051,.109],[.039,.128],[.024,.135],[0,.136]]),gold,0,0,.005,1,1,1)
 // Racked, individually numbered trial weights.
 const rack=groupAt(root,0,.005,.493)
 bit(rack,new RoundedBoxGeometry(2.024,.06,.214,3,.017),surface('old_planks_02',0x854d2d),0,.031,0,1,1,1)
 softSpot(root,0,.488,2.654,.386)
 const handles=[]
 const bell=vessel([[0,0],[.058,0],[.064,.008],[.064,.018],[.058,.024],[.057,.026],[.056,.071],[.046,.079],[.026,.082],[.023,.103],[.025,.117],[.039,.126],[.042,.143],[.041,.149],[0,.15]],52)
 for(let i=0;i<9;i++){
    const x=(i-4)*.224
    bit(rack,coinShape,surface('rough_linen',0x39211a),x,.061,0,.076,.009,.076)
    rolledBand(rack,x,.067,0,.076,.0047,dark,43)
    const weight=groupAt(root,x,.069,.493)
    handles.push(weight)
    bit(weight,bell,i%3===0?brass:i%3===1?gold:pale,0,0,0,1,1,1)
    for(let y of [.021,.062,.068])rolledBand(weight,0,y,0,y>.043?.056:.06,.00162,y===.068?dark:gold,39)
    inkPlate(weight,0,.151,0,.057,.057,(g,w,h)=>{
       for(let j=1;j>=0;j--)inscription(g,''+(i+1),w*.5,h*.481+j*4,115,j?'#ffecb396':'#301504','bold')
    },132,132,{transparent:true})
 }
 // Slate and velvet box. The merchant needs a place to put the weight
 // he will take away. Its lid is folded back on the two brass hinges.
 const box=groupAt(root,.947,.006,-.208)
 box.rotation.y=-.052
 bit(box,new RoundedBoxGeometry(.262,.045,.341,3,.014),oak,0,.026,0,1,1,1)
 bit(box,new RoundedBoxGeometry(.21,.034,.293,3,.013),surface('rough_linen',0xb31d2c),0,.056,0,1,1,1)
 for(let i of [-1,1]){
    bit(box,cube,oak,0,.069,i*.155,.253,.068,.021)
    bit(box,cube,oak,.119*i,.069,0,.022,.068,.319)
    bit(box,cube,dark,.071*i,.103,-.156,.038,.016,.022)
    for(let s of [-1,1])nail(box,s*.109,.104,i*.155,.007)
 }
 bit(box,cube,brass,0,.076,.165,.072,.028,.015)
 const lid=groupAt(box,0,.085,-.17)
 lid.rotation.x=.994
 bit(lid,new RoundedBoxGeometry(.259,.025,.332,3,.008),oak,0,0,-.16,1,1,1)
 bit(lid,new RoundedBoxGeometry(.211,.016,.28,3,.006),surface('rough_linen',0x671323),0,-.014,-.165,1,1,1)
 const frame=groupAt(root,-.955,0,-.167)
 frame.rotation.y=.052
 bit(frame,new RoundedBoxGeometry(.282,.036,.49,3,.008),surface('old_planks_02',0x93563a),0,.023,0,1,1,1)
 const chalk=inkPlate(frame,0,.043,0,.243,.442,()=>{},370,652)
 bit(frame,vessel([[0,0],[.015,.007],[.014,.169],[.01,.174],[0,.174]],12),0xd4c8ae,.016,.053,.211,1,1,1).rotation.set(.089,.115,HALF)
 function incline(moment){
    pivot.rotation.z=moment
    pointer.rotation.y=-moment*5.27
    for(let side of [-1,1]){
       const index=side<0?0:1
       const u=.473*side
       const b=chain[index]
       b.position.set(u*cos(moment),.522+u*sin(moment),0)
       const v=overs[index]
       v.set(0,-.385,0).applyQuaternion(b.quaternion).add(b.position)
       v.z-=.248
       shadow[index].position.x=v.x
       shadow[index].material.opacity=clamp(.836-v.y*2.218,.26,.81)
    }
 }
 return {incline,handles,lever,chain,tray,overs,chalk}
}

