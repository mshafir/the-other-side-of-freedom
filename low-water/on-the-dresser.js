
// Distinct bodies, glaze and weight, as you move from the front room to
// the kitchen. Compare the dots/comb on the tavern mugs, blue rings in
// fig. 3.3, the Flatt family's tea things and Jane Blair's list (1780s).
// The intact painted patterns are new. We don't have that family's plates.
function paintedDish(){
 const tex=painted((g,w,h)=>{
    g.fillStyle='#e6eae5';g.fillRect(0,0,w,h)
    fleck(g,w,h,1731)
    g.translate(w*.5,h*.5)
    g.lineCap='round'
    const cobalt='#274d84',faint='#5185af'
    function stroke(d,col,size,fill){
       const p=new Path2D(d)
       if(fill){g.fillStyle=fill;g.fill(p)}
       g.strokeStyle=col;g.lineWidth=size;g.stroke(p)
    }
    let n=1562
    const r=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
    function ring(radius,hue,size){
       g.lineWidth=size;g.strokeStyle=hue;g.beginPath()
       for(let i=0;i<=96;i++){
          const k=i*PI/48,d=radius+sin(k*3.1)+.6*r()
          g.lineTo(d*cos(k),d*sin(k))
       }
       g.closePath();g.stroke()
    }
    ring(248,cobalt,5);ring(242,faint,2);ring(179,cobalt,3);ring(173,faint,2)
    for(let i=0;i<14;i++){
       g.rotate(PI/7)
       g.save()
       g.translate(1+r(),199+4*r())
       stroke('M-44 0C-23 8 -19 -10 2 -2S26 8 44 0',i%3?cobalt:faint,5)
       stroke('M-16 -10C-6 -21 4 -10 8 -7Q-7 -13 -16 -10',cobalt,1,faint)
       stroke('M-11 5Q2 6 9 14Q-3 8 -11 5',faint,1.4,cobalt)
       for(let j=0;j<3;j++){
          g.fillStyle=cobalt;g.fillRect(30+j*4,7+4*r(),2,3)
       }
       g.restore()
    }
    stroke('M-103 105Q-14 49 -16 7Q-30 -58 51 -103 M-79 93Q44 80 99 29M-38 44Q-71 -4 -114 14',cobalt,6)
    function bloom(x,y,radius){
       g.save();g.translate(x,y);g.scale(radius,radius)
       for(let i=0;i<12;i++){
          g.rotate(PI/6)
          stroke('M0 -4Q-21 -33 1 -52C13 -52 16 -29 0 -4',cobalt,2,i%3?'#87a6be':'#5781a8')
          stroke('M0 -6L-3 -32 M1 -16L6 -36 M5 -14L9 -26',cobalt,2)
       }
       ring(15,cobalt,7);ring(9,faint,9);g.restore()
    }
    for(let [x,y,a,d]of [[-37,46,.18,-.92],[33,78,.62,.76],[-19,-7,1.74,.94],[28,-87,.46,-.72],[32,65,-1.71,.66]]){
       g.save();g.translate(x,y);g.rotate(a);g.scale(d,.83)
       stroke('M0 0Q9 -42 63 -31Q35 -4 0 0',cobalt,3,faint)
       stroke('M0 0L50 -28 M14 -8L22 -26 M24 -15L34 -30 M17 -9L38 -15',cobalt,2)
       g.restore()
    }
    bloom(29,-41,1.034);bloom(92,23,.658);bloom(-105,14,.565)
    for(let i=0;i<376;i++){
       let q=r()*241,x=q*cos(i),y=q*sin(i)
       g.fillStyle=i%3?'#fffcf5ab':'#28201963'
       g.beginPath();g.arc(x,y,2.5*r()**6+.21,0,tau);g.fill()
    }
 },512,512)
 tex.anisotropy=4
 const m=new T.MeshStandardMaterial({map:tex,roughness:.289,emissiveMap:tex,emissive:0x2d2b22})
 return m
}
function serviceWare(wood){
 const {stock:{oak,brass,iron,deep},rail}=wood
 function body(color,roughness=.364,metalness=0){
    return new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:.106})
 }
 const china=paintedDish(),ivory=body(0xfef4d6),pewter=body(0x9a9589,.399,.363)
 const orange=body(0x8e4225,.354),copper=body(0xb27443,.312,.409)
 const black=body(0x262120,.565,.223),steel=body(0x6b6964,.41,.369)
 const green=body(0x35411c,.162,.209),ochre=body(0x392715,.219,.107)
 const ringMetal=body(0x6d301e,.356)
 const dish=vessel([[0,.002],[.052,.002],[.055,0],[.061,0],[.062,.004],[.079,.006],
    [.09,.018],[.101,.022],[.121,.025],[.123,.028],[.117,.03],[.093,.026],[.083,.019],
    [.077,.011],[.051,.009],[0,.009]],40)
 const a=dish.attributes.position
 for(let i=0;i<a.count;i++)dish.attributes.uv.setXY(i,.5+a.getX(i)/.251,.5-a.getZ(i)/.251)
 const metal=vessel([[0,.003],[.071,0],[.089,.005],[.108,.026],[.134,.029],[.135,.032],[.133,.034],
    [.13,.031],[.127,.034],[.102,.029],[.085,.01],[.076,.007],[0,.007]],44)
 function plate(p,u,h,v,m=china,s=1,raise=0){
    const o=bit(p,m===pewter?metal:dish,m,u,h,v,s,s,s)
    o.rotation.set(raise,.022*cos(u*60),0,'XYZ')
    o.rotateY(sin(u*18)*1.23)
    return o
 }


 const mouth=vessel([[0,0],[.024,0],[.025,.004],[.039,.009],[.053,.023],[.062,.046],[.064,.062],[.063,.063],[.061,.063],[.057,.043],[.048,.025],[.032,.014],[0,.009]],31)
 const tea=body(0x603419,.214),rose=body(0x295784)
 const rim=new T.TorusGeometry(.063,.00156,6,38)
 function cup(parent,u,v,set=false,used=false){
    const p=groupAt(parent,u,0,v)
    if(set)plate(p,0,0,0,ivory,.74)
    const bowl=groupAt(p,0,set?.011:0,0)
    bit(bowl,mouth,ivory,0,0,0,1,1,1)
    for(let j of [0,1])bit(bowl,rim,rose,0,.062-.004*j,0,1,1,1).rotation.x=HALF
    if(used)bit(bowl,coinShape,tea,0,.041,0,.057,.0015,.057)
    return bowl
 }
 const flagon=vessel([[0,.013],[.031,.002],[.042,0],[.051,.004],[.055,.011],[.055,.028],
     [.052,.159],[.049,.178],[.038,.193],[.023,.202],[.019,.211],[.015,.28],[.019,.281],
     [.019,.288],[.015,.29],[.015,.297],[.011,.299],[.01,.284]],29)
 function bottle(p,x,z,k){
    const a=groupAt(p,x,.002,z)
    const squat=k%4===2
    const g=bit(a,flagon,k%3?green:ochre,0,0,0,1,1,1)
    if(k%4!==1)rail(a,oak,0,.299,0,.012,.021,.012,coinShape)
    a.scale.set(squat?1.32:1,(squat?.61:.941)+.072*sin(k*5),squat?1.32:1)
    g.rotation.z=.008*sin(k)
    if(k%4===0)bit(a,coinShape,green,0,.125,.052,.015,.009,.015).rotation.x=HALF
 }
 function pot(p,x,z,h=.133,turn=.265){
    const a=groupAt(p,x,0,z)
    a.rotation.y=turn
    a.scale.setScalar(h/.142)
    const urn=vessel([[0,.001],[.044,0],[.051,.005],[.051,.013],[.055,.014],[.056,.018],
       [.074,.023],[.085,.029],[.089,.042],[.093,.066],[.093,.093],[.09,.103],
       [.083,.109],[.059,.117],[.055,.124],[.057,.133],[.056,.136],[0,.136]],49)
    bit(a,urn,orange,0,0,0,1,1,1)
    bit(a,vessel([[.053,.136],[.054,.14],[.038,.15],[.006,.154],[.008,.158],[.011,.164],[.006,.171],[0,.172]],29),orange,0,0,0,1,1,1)
    bit(a,coinShape,ringMetal,0,.136,0,.056,.002,.056)
    for(let i of [0,1,2,3]){
       let j=i<2?i:i+12
       const radius=i<2?.087:.092
       bit(a,new T.TorusGeometry(radius,.0017,6,47),ringMetal,0,.036+.0047*j,0,1,1,1).rotation.x=HALF
    }
    for(let j=0;j<54;j++){
       const angle=j*tau/54
       const o=bit(a,pole,ringMetal,.0922*cos(angle),.073,.0922*sin(angle),.00156,.04,.00156)
       o.rotateY(-angle);o.rotateX(.076)
    }
    formedLoop(a,[[-.072,.037,0],[-.106,.033,0],[-.153,.082,0],[-.146,.122,0],[-.119,.124,0],[-.056,.121,0]],orange,.009,22)
    const curve=new T.CatmullRomCurve3([[.074,.051,0],[.11,.059,0],[.142,.118,0],[.165,.134,0]].map(q=>new V(...q)))
    const spout=new T.TubeGeometry(curve,23,.021,17,false)
    const body=spout.attributes.position
    const u=spout.attributes.uv
    const p0=new V()
    for(let j=0;j<body.count;j++){
       const k=u.getX(j)
       p0.fromBufferAttribute(body,j).lerp(curve.getPointAt(k),.598*smooth(k))
       body.setXYZ(j,p0.x,p0.y,p0.z)
    }
    spout.computeVertexNormals()
    bit(a,spout,orange,0,0,0,1,1,1)
    bit(a,coinShape,black,.165,.134,0,.0072,.0008,.0072).rotation.z=-.972
    return a
 }
 function kettle(p,x,y,z,scale,m){
    const a=groupAt(p,x,y,z)
    a.scale.setScalar(scale)
    const base=vessel([[0,0],[.083,.006],[.113,.019],[.135,.062],[.149,.116],[.15,.153],[.139,.193],[.136,.207],[.149,.213],[.147,.221],[.141,.224],[.129,.214],[.14,.119],[.1,.034],[0,.011]],31)
    bit(a,base,m,0,0,0,1,1,1)
    for(let i of [-1,1]){
       bit(a,coinShape,black,.144*i,.189,0,.017,.037,.017)
       bit(a,knobShape,steel,.154*i,.187,.005,.013,.013,.012)
    }
    const arch=bit(a,new T.TorusGeometry(.157,.0046,7,24,PI),black,0,.19,0,1,1,1)
    arch.rotation.x=-1.823
    return a
 }
 function pack(parent){
    for(let m of [oak,brass,iron,deep,china,ivory,pewter,orange,copper,black,steel,green,ochre,ringMetal,tea,rose])
       joinByMaterial(parent,m)
 }
 return {body,china,pewter,ivory,copper,black,steel,plate,cup,bottle,pot,kettle,pack}
}


function householdThings(scene,r,wood){
 const objects=groupAt(scene)
 function dress(parent){
    const out=groupAt(parent)
    objects.attach(out)
    return out
 }
 function foot(p,u,v,l,d){
    const mist=softSpot(p,u,v,l,d,.0026,.665)
    mist.material.depthWrite=false
    return mist
 }
 function goods(p,id,u,v,h,a=0){
    const o=layIn(p,id,u,.003,v,h,a)
    const d=id==='spoon'?h*7:id==='loaf'?h*2.412:h*1.901
    foot(p,u,v,d*1.469,d)
    return o
 }
 function towel(p,u,v,h=.002,col=2,fold=.481,l=.284,rot=-.119){
    return foldedGoods(p,u,h,v,fold,l,.054,col,false,rot,u*49.31+l)
 }
 const {stock:{oak,brass,iron,inlay,walnut},rail}=wood
 const {up,down}=caseExtent
 const {body,china,pewter,ivory,copper,black,steel,plate,cup,bottle,pot,kettle,pack}=serviceWare(wood)
 function shelf(q,i){return dress(q.shelf(i))}
 // Plates of two weights, in a cupboard above the deep drawers.
 // 4 pewter, 11 tin-glazed and plain, plus the smaller saucers.
 {
    const high=shelf(r.pewter,2),middle=shelf(r.pewter,1),low=shelf(r.pewter,0)
    for(let i=0;i<5;i++)plate(high,(i-2)*.296,.114,-.045,china,.942+.019*sin(3.846*i),1.296)
    for(let j=0;j<4;j++)plate(middle,j*.332-.5,.138,-.026,pewter,1.019,1.351)
    for(let j=0;j<5;j++)plate(low,-.514,.0132*j,.062,j===4?china:ivory,.98)
    for(let j=0;j<3;j++)cup(low,-.135+j*.172,-.024+.061*cos(j))
    const jug=waterPitcher(low)
    jug.position.set(.521,0,.044);jug.rotation.y=1.262
    foot(low,.521,.044,.311,.282)
    const corner=dress(r.nook)
    const grapes=groupAt(corner,-.112,0,.043)
    grapes.scale.setScalar(.799)
    fruitHod(grapes,0,.007,0,.162,8)
    bottle(corner,.327,-.083,2)
    const back=dress(r.back)
    for(let i of [0,1,3,4])bottle(back,.603-i*.16,-.088+.072*sin(6*i),i+1)
    towel(back,-.372,.031,.002,2)
    towel(back,-.378,.058,.066,1,.434,.238,.018)
    const c=dress(r.trunk)
    goods(c,'basket',-.232,.018,.383,.196)
    bottle(c,.391,.025,6)
 }
 // Front parlour. A layer of cream linen with a blue stripe drops over
 // both edges. The English redware is banded and engine turned.
 {
    const p=dress(r.parlor)
    const m=stripedBedcloth('#d1b68c').clone()
    m.side=T.DoubleSide
    const runner=skin(p,(u,v)=>{
       let a=u-.5,d=.852-v*1.704
       const end=clamp((abs(d)-.481)*2.702)
       const side=sin(10.62*u)
       const y=.008+sin(8*u+13*v)*.0034-.353*end
       const z=(end?.495+.042*end+.031*end*side:abs(d))*Math.sign(d)
       return [.529*a+.019*end*sin(13*v),y+.027*end*sin(u*26)*end,z]
    },27,46,m)
    runner.receiveShadow=runner.castShadow=true
    const tea=groupAt(p,0,.011)
    const board=groupAt(r.parlor,0,.001,0)
    const root=pot(board,-.004,-.104,.146,-2.925)
    const shadow=foot(tea,-.004,-.104,.318,.337)
    const first=cup(board,-.37,.26,true)
    const leave=cup(board,-.337,-.213,true)
    for(let m of [first,leave]){
       const bottom=m.parent
       p.attach(bottom.children[0])
       pack(m)
    }
    pack(root)
    foot(p,-.37,.26,.309,.312);foot(p,-.337,-.211,.31,.302)
    const spoon=bentSpoon(p,wood.stock.silver)
    spoon.position.set(-.497,.001,.242)
    spoon.rotation.set(-HALF,-.287,-.106,'YXZ')
    plate(tea,.034,.001,.217,china,1.092)
    foot(tea,.035,.217,.4,.416)
    const bread=layIn(board,'loaf',.05,.028,.22,.069,-.419)
    const jug=waterPitcher(p)
    jug.position.set(-.611,.001,-.207);jug.rotation.y=1.571;jug.scale.setScalar(.741)
    foot(p,-.611,-.207,.264,.297)
    const light=groupAt(p,.672,.002,-.321)
    unlit(light)
    const stool=dress(r.box)
    const pot0=goods(stool,'bowl',-.273,-.059,.113,.912)
    towel(stool,.279,.011,.002,3,.358,.319,.159)
    const glass=body(0x667f73,.148,.106)
    glass.transparent=true;glass.opacity=.641
    const tumbler=vessel([[0,0],[.032,0],[.036,.004],[.043,.11],[.041,.11],[.033,.01],[0,.011]],17)
    bit(p,tumbler,glass,-.628,.004,.021,1,1,1)
    foot(p,-.628,.021,.132,.137)
    r.tea={board,root,shadow,first,leave,bread}
 }
 function unlit(p){
    bit(p,vessel([[0,0],[.064,.002],[.067,.014],[.042,.019],[.027,.034],[.017,.066],[.018,.111],
       [.035,.117],[.027,.126],[.014,.13],[.013,.17],[.024,.192],[.029,.197],[.022,.232],[.026,.24],[0,.24]],23),
       brass,0,0,0,1,1,1)
    bit(p,coinShape,ivory,0,.327,0,.017,.186,.017)
    bit(p,coinShape,black,0,.423,0,.002,.019,.002).rotation.z=.373
    foot(p,0,0,.213,.209)
    return p
 }


 // A few family books and papers. One horizontal on top of another,
 // some stitched and slumped against the case.
 const bindings=[0x773c2e,0xa1673c,0x624531,0x65574c,0x3d4636].map(c=>body(c,.716))
 const sheet=body(0xdcbd8d,.803)
 const leather=body(0x533428,.881)
 function book(p,x,y,z,id,width=.164,length=.233,thick=.037){
    const b=groupAt(p,x,y,z)
    const cover=bindings[id%bindings.length]
    bit(b,cube,sheet,.001,thick*.5,0,width-.005,thick-.004,length-.006)
    for(let i of [-1,1]){
       bit(b,cube,cover,0,.5*thick+i*(.5*thick-.001),0,width,.0037,length)
    }
    const size=thick*.494
    bit(b,coinShape,cover,-width*.5+.007,.5*thick,0,.009,length,size).rotation.x=HALF
    for(let k of [-.42,-.363,-.226,.217,.374,.422]){
       bit(b,coinShape,k<0&&k>-.41||k===.374?brass:leather,-width*.5+.006,.5*thick,length*k,.01,.0036,size+.001).rotation.x=HALF
    }
    bit(b,cube,leather,-width*.5-.002,thick*.5,length*.106,.003,thick*.72,length*.149)
    return b
 }
 function pile(p,x,z,count){
    let y=0
    for(let i=0;i<count;i++){
       const b=book(p,x,y,z,i,.219-i*.016,.307-i*.017,.042)
       b.rotation.y=i*.168+sin(i*7)*.147
       y+=.043
    }
    return y
 }
 function folds(p,x,z){
    for(let i=0;i<8;i++){
       let y=.0035+i*.003
       const o=bit(p,cube,sheet,x+.007*cos(i*4),y,z,.281,.00295,.187)
       o.rotation.y=.283*sin(i*.611)
    }
 }
 {
    const b=shelf(r.bookcase,1)
    for(let i=0;i<13;i++){
       const h=.28-.014*(i%5),w=.173+.009*sin(i*2.47)
       const o=book(b,-.513+i*.045,h*.5,-.03,i,w,h,.0365)
       o.rotation.set(-HALF,HALF,0,'YXZ')
    }
    pile(b,.342,.017,3)
    const top=shelf(r.bookcase,2)
    towel(top,.018,0,.002,1,.351,.291,.023)
    folds(top,-.329,-.022)
    bottle(top,.488,-.006,8)
    const low=shelf(r.bookcase,0)
    pile(low,-.333,.117,2)
    folds(low,.011,.047)
    unlit(groupAt(low,.413,0,.057)).scale.setScalar(.751)
 }
 {
    const linen=dress(r.linen)
    for(let [k,u]of [[0,.344],[1,-.263]]){
       const pileSize=k?3:5
       for(let i=0;i<pileSize;i++)towel(linen,u+.016*cos(i),.012+.013*sin(i*4),.003+i*.056,(i+3*k)%4,.482,.344,.061*sin(i*3.513))
    }
    goods(dress(r.bench),'reed',0,.031,.116,.194).position.y=.48
    const p=dress(r.papers)
    folds(p,-.316,.031)
    pile(p,.143,.017,2)
    unlit(groupAt(p,.428,0,.034))
    const spare=dress(r.spare)
    towel(spare,.018,.005,.477,2,.407,.231,.172)
    const bed=dress(r.perch)
    goods(bed,'bowl',.017,.031,.078).position.y=.477
 }


 // Under the receiving rooms. Keep enough of the hearth and floor bare
 // to show where you're free to move the long fence boards.
 {
    const w=dress(r.wash)
    towel(w,.565,-.047,.004,1,.563,.282,.059)
    goods(w,'bucket',-.621,.051,.34,.172)
    goods(w,'bowl',.057,-.012,.119,-.53)
    const c=dress(r.kitchen)
    kettle(c,.612,0,-.068,.817,copper)
    kettle(c,-.742,0,-.041,.94,black)
    layIn(c,'pot',-.035,.002,-.216,.241,.084)
    rail(c,oak,-.139,.022,.129,.558,.04,.224)
    goods(c,'loaf',-.143,.127,.118,.056).position.y=.04
    goods(c,'spoon',.384,.236,.023,.626)
    const rack=shelf(r.hutch,0)
    goods(rack,'bowl',.714,.005,.117,.142)
    for(let i=0;i<6;i++)bottle(rack,i*.163-.826,.083*cos(i*3.7),i+1)
    const rack1=shelf(r.hutch,1)
    for(let i=0;i<5;i++)cup(rack1,.743-i*.146,.03*cos(i))
    goods(rack1,'reed',-.589,.003,.118)
    const rack2=shelf(r.hutch,2)
    for(let i of [-1,1])bottle(rack2,i*.701,-.033,4)
    for(let i=0;i<4;i++)towel(rack2,.03*i-.007,.03,.056*i,1,.663,.382,.085*sin(i))
    const box=dress(r.strong)
    goods(box,'basket',-.399,-.031,.263,.246)
    const d=groupAt(box,.389,0,.03)
    fruitHod(d,.031,.013,0,-.267,11)
    const high=dress(r.goods)
    for(let i=0;i<5;i++)bottle(high,-.459+i*.214,.01+.044*sin(i*2.313),i+19)
    pack(w);pack(c)
 }
 for(let m of [...bindings,sheet,leather])joinByMaterial(objects,m)
 pack(objects)
 return objects
}

