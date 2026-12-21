// At a neighbour's counter, not at the real William Lawson's house.
const julyPrint=texture('gazetteJuly')
const indigoTape=(()=>{
 const ribTex=painted((g,w,h)=>{
   g.fillStyle='#3a5a80';g.fillRect(0,0,w,h)
   for(let i=0;i<h;i+=2){
      g.fillStyle=i%4?'#0717294d':'#d8eeef3d';g.fillRect(0,i,w,1)
   }
   for(let k=0;k<3;k++){
      g.fillStyle=k===2?'#c7854e':'#dbcea2';g.fillRect(0,8+k*5,w,2);g.fillRect(0,h-10-k*5,w,2)
   }
   for(let i=0;i<w;i+=4){
      g.fillStyle='#0915235d';g.fillRect(i,0,2,h)
      g.fillStyle='#e9efeb33';g.fillRect(i+1,0,1,h)
   }
   fleck(g,w,h,2712)
 },256,96)
 ribTex.anisotropy=6;ribTex.wrapS=ribTex.wrapT=T.RepeatWrapping
 return ribTex
})()
function fittedTape(parent){
 const thread=new T.MeshStandardMaterial({map:indigoTape,roughness:.764,side:T.DoubleSide})
 const fixing=groupAt(parent)
 const {joint,radius}=parent.userData.contour
 // One length wrapped over the handhold. Each new turn at the top
 // overlaps the preceding strip. The small end turns in at the knot.
 const g=new T.PlaneGeometry(.043,1,10,277)
 const p=g.attributes.position,tex=g.attributes.uv,colour=[]
 for(let i=0;i<p.count;i++){
    const across=p.getX(i),f=p.getY(i)+.5
    const a=f*5.08*tau-1.149,h=-.068+f*.176+across+.0014*cos(a-1.36)
    const core=joint(h)
    const edge=.5-across/.043
    const r=radius(a,h)+.00075+.0015*edge+.000215*cos(69*h+1.15*a)+.00034*cos(24*h-3*a)
    p.setXYZ(i,core.x+r*sin(a),h,core.z+r*cos(a))
    tex.setXY(i,f*4.492,edge)
    let tone=.79+.107*sin(5*a+77*h)-.283*smooth((.068-abs(h))*57)-.286*smooth((.29-edge)*6)
    colour.push(tone,tone,tone)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colour,3));g.computeVertexNormals()
 const salt=thread.clone()
 salt.vertexColors=true
 mesh(g,salt,fixing)
 const knot=bit(fixing,knobShape,0x355477,-.011,.111,.021,.013,.008,.01)
 knot.rotation.y=-.63
 const end=new T.PlaneGeometry(.031,.096,4,12)
 const edge=end.attributes.position
 for(let i=0;i<edge.count;i++)end.attributes.uv.setXY(i,Math.floor(i/5)/12,(i%5)*.25)
 let prior=-10
 const fly=mesh(end,thread,fixing)
 fly.frustumCulled=false
 fixing.visible=false
 return swing=>{
   fixing.visible=!!journey.blueTape
   if(!fixing.visible||time===prior)return
   prior=time
   for(let i=0;i<edge.count;i++){
     const t=Math.floor(i/5)/12,u=((i%5)-2)/4
     const v=Math.max(.0,t-.41)
     const a=.83*sin(4.2*time-4.81*t)
     edge.setXYZ(i,-.012-.032*u-.041*t-.023*v*a,
             .11+.034*t-.071*t*t+.009*t*a,
             .019+.051*t+.018*u+.029*sin(2*t)*t*swing+.015*v*cos(7.2*time+2*t))
   }
   edge.needsUpdate=true;end.computeVertexNormals()
 }
}
// The dark guard opens away from its mate. Each rib is riveted at
// the same centre, and the paper between them concertinas as it folds.
function stockFan(parent,u,v){
 const base=groupAt(parent,u,.046,v)
 const pivot=groupAt(base)
 const ribs=[],n=20
 const timber=new T.MeshStandardMaterial({color:0x8f5232,roughness:.438})
 const light=new T.MeshStandardMaterial({color:0xd6b882,roughness:.451})
 const gold=new T.MeshStandardMaterial({color:0xc99a59,roughness:.286,metalness:.49})
 const paper=painted((g,w,h)=>{
   // An original border of red flowers and leaves, picked out in gold.
   g.fillStyle='#e9cea2';g.fillRect(0,0,w,h)
   g.lineCap='round'
   for(let y of [0,h]){
     g.fillStyle='#533734';g.fillRect(0,y-18,w,36);g.fillStyle='#c99d4c';g.fillRect(0,y-10,w,20)
     g.strokeStyle='#9c513f';g.lineWidth=2.8
     for(let dy of [27,34]){
        g.beginPath();g.moveTo(0,abs(y-dy));g.lineTo(w,abs(y-dy));g.stroke()
     }
   }
   for(let j=0;j<13;j++){
     g.save();g.translate((j+.5)*w/13,h*.512+.051*h*cos(PI*j));g.rotate(.34*cos(j*1.34))
     g.strokeStyle='#5b6749';g.lineWidth=3;g.beginPath();g.moveTo(-8,56);g.quadraticCurveTo(28,18,0,-13);g.stroke()
     for(let k of [-1,1]){
       g.fillStyle=k>0?'#697458':'#89926d'
       g.beginPath();g.ellipse(k*14+7,29-9*k,19,6,k*-.62,0,tau);g.fill()
     }
     for(let m=0;m<8;m++){
        g.save();g.translate(0,-14);g.rotate(m*PI/4);g.fillStyle=m%2?'#983d35':'#c8614b'
        g.beginPath();g.ellipse(-1,-14,7,18,.24,0,tau);g.fill();g.restore()
     }
     g.fillStyle='#dfa351';g.beginPath();g.arc(0,-14,8,0,tau);g.fill()
     g.restore()
   }
   fleck(g,w,h,11329)
 },1408,368)
 paper.anisotropy=6
 const leafMat=new T.MeshStandardMaterial({map:paper,side:T.DoubleSide,roughness:.861,color:0xc9c5c5})
 const leaf=new T.PlaneGeometry(1,1,n*2,5)
 const paperMesh=mesh(leaf,leafMat,pivot)
 paperMesh.castShadow=paperMesh.receiveShadow=true
 for(let i=0;i<=n;i++){
   const g=groupAt(pivot,0,i*.0014-.014,0)
   const guard=i===0||i===n
   const length=guard?.294:.144
   bit(g,cube,guard?timber:light,0,0,-length*.453,guard?.018:.0088,guard?.0046:.0018,length)
   if(guard){
     bit(g,cube,gold,0,.00238,-.132,.0021,.00083,.268)
     for(let k of [0,1,2])bit(g,coinShape,gold,0,.00265,-.219-.021*k,.0055,.0015,.0055)
   }
   ribs.push(g)
 }
 bit(base,coinShape,gold,0,.002,0,.008,.042,.008)
 loopAt(base,0,.023,0,.006,.0014,0xebc191)
 nail(base,0,.022,0,.003,0xb6894c)
 const air=softSpot(parent,u+.042,v-.132,.39,.464,.002,.41)
 const p=leaf.attributes.position
 let spread=.061,want=.061,moved=-100,last=-1
 function set(dt,immediate=false){
    const old=spread
    spread=immediate?want:want+(spread-want)*Math.exp(-9.5*dt)
    if(abs(spread-last)<.000021&&time-moved>1.14)return
    last=spread
    const wide=.124+spread*2.321
    const tilt=.523*(1-spread)-.065
    for(let i=0;i<=n;i++){
      const a=wide*(.5-i/n)
      ribs[i].rotation.y=a+tilt
    }
    for(let i=0;i<p.count;i++){
      const f=(i%(2*n+1))/(2*n),s=Math.floor(i/(2*n+1))/5,r=.275-.146*s
      const a=wide*(.5-f)+tilt
      const peak=i%(2*n+1)%2
      const lift=peak*(.0034+.0114*(1-spread)*r/.275)
      p.setXYZ(i,-sin(a)*r,.028*f-.013+lift,-cos(a)*r)
    }
    p.needsUpdate=true;leaf.computeVertexNormals()
    const k=clamp((time-moved)/.83)
    base.rotation.x=-.03+.548*sin(PI*k)
    base.rotation.z=-.142+spread*.126+.13*sin(PI*k)
    air.scale.x=.128+spread*.623
    air.position.x=u-.064*(1-spread)
    if(!immediate&&Math.floor(old*6)!==Math.floor(spread*6))impact(790+spread*340,0,.007,.025)
    R.shadowMap.needsUpdate=true
 }
 function flick(){
    want=want>.534?.061:1
    moved=time
    rustle(3160,.213,.042)
    note(514,231,.072,.018,.04)
 }
 set(0,true)
 return {set,flick,open:()=>want>.54,quiet:()=>{want=.061;set(0,true)}}
}

// The stock winds round a horizontal spindle. Draw it along the grain and
// pin the end. The merchant only brings out the rule *after* the estimate.
function guessAYard(parent,a,t){
 const brass=new T.MeshStandardMaterial({color:0xd5a34a,roughness:.34,metalness:.428})
 const iron=new T.MeshStandardMaterial({color:0x716966,roughness:.44,metalness:.411})
 const wood=0x723d29,v=.202,inches=.0254,yd=36*inches
 const roll=groupAt(parent,-.639,.094,v)
 const ribTex=indigoTape
 const dark=new T.MeshStandardMaterial({map:ribTex,side:T.DoubleSide,roughness:.79})
 const spool=bit(roll,coinShape,dark,0,0,0,.074,.058,.074)
 spool.rotation.x=HALF
 for(let s of [-1,1]){
   bit(roll,coinShape,wood,0,0,.037*s,.087,.012,.087).rotation.x=HALF
   bit(roll,coinShape,brass,0,0,s*.049,.031,.013,.031).rotation.x=HALF
   bit(parent,cube,0x70442e,-.639,.056,v+s*.069,.047,.119,.034)
 }
 bit(parent,cube,wood,-.639,.011,v,.213,.024,.181)
 bit(roll,coinShape,brass,0,0,0,.0115,.188,.0115).rotation.x=HALF
 softSpot(parent,-.74,v,.341,.277)
 const puck=groupAt(parent)
 nail(puck,0,.014,0,.015,brass)
 bit(puck,coinShape,brass,0,.017,0,.007,.03,.007)
 const selvedge=new T.PlaneGeometry(1,1,54,4)
 const pulled=mesh(selvedge,dark,parent)
 pulled.frustumCulled=false
 pulled.castShadow=pulled.receiveShadow=true
 const clothShadow=softSpot(parent,-.225,v,1,.12,.001,.41)
 const geometry=selvedge.attributes.position,st=selvedge.attributes.uv
 const pin=groupAt(parent)
 const hand=groupAt(parent),cuff=makeFist(hand,'pinch')
 const grab=new V(-.002,.03,-.058),at=new V(),elbow=new V()
 const near=softSpot(parent,0,0,.277,.34,.005,.34)
 hand.visible=near.visible=false
 // The raised red head sits between the thumb and the first finger.
 // Keep the end of the tape clear of the wrist, even at maximum reach.
 function fingers(amount){
   hand.visible=near.visible=amount>.004
   if(!hand.visible)return
   const across=.317-.871*tip
   const relax=1-amount
   hand.rotation.set(-.237+.087*relax,across,1.402+.128*relax,'YXZ')
   at.set(0,.075,0).applyQuaternion(pin.quaternion).add(pin.position)
   at.x+=relax*(.379-.333*tip)
   at.y+=.162*sin(PI*relax)
   at.z+=relax*.621
   hand.position.copy(at).sub(grab.clone().applyQuaternion(hand.quaternion))
   sleeveToElbow(hand,cuff,elbow.set(.414+.653*tip,.176,.904),.513,1.873)
   near.position.set(at.x+.058,near.position.y,at.z+.067)
   near.material.opacity=.282*amount
 }
 bit(pin,coinShape,iron,0,.037,0,.00226,.077,.00226)
 bit(pin,knobShape,0x9f3323,0,.075,0,.013,.0097,.013)
 bit(pin,coinShape,brass,0,.072,0,.014,.005,.014)
 const yard=groupAt(parent)
 bit(yard,cube,0x82542b,yd*.5,.013,0,yd,.023,.058)
 inkPlate(yard,yd*.5,.0248,0,yd,.057,(g,w,h)=>{
    g.fillStyle='#be9353';g.fillRect(0,0,w,h)
    for(let j=0;j<40;j++){
       g.fillStyle=j%2?'#f7db9b39':'#67431c23'
       g.fillRect(0,j*3,w,.69)
    }
    for(let q=0;q<=144;q++){
       let delta=q%4?8:23
       if(!(q%2))delta*=1.3
       const u=q*w/144
       g.fillStyle='#321f13'
       g.fillRect(u,0,q%4?1.55:3,delta)
       if(!(q%4)&&q&&q!==144)inscription(g,String(q/4),u,56,26,'#2e1b10','bold')
       if(!(q%12))g.fillRect(u,h-27,3,27)
    }
    fleck(g,w,h,2701)
 },2048,128)
 for(let x of [.01,yd-.01]){
    bit(yard,cube,brass,x,.013,0,.019,.026,.062)
    nail(yard,x,.025,0,.0034,0x483022)
 }
 const ruleShade=softSpot(yard,yd/2,0,yd*1.39,.138,.0001,.62)
 let mark,tip,guess,when=-10,held=false,release,dragTip,stepAt=-1,beat
 let showing=false,invited=false,markSaid=false,lastEnd
 function next(){
   mark=[-.381,-.236,-.301,-.437,-.284][(t.yardTried||0)%5]
   tip=guess=mark+.121
   puck.position.set(mark,.021,v-.045)
   held=showing=false;release=false;markSaid=false;when=-100
 }
 function invite(){
   if(!invited){
     invited=true
     if(journey.blueTape)converse('shopBlueBack')
     else if(t.yardTried)converse('shopRedo','shopNail')
     else converse('shopEye','shopWorth','shopBlue','shopHonest')
   }
 }
 function start(){
   if(showing)next()
   if(!invited)invite()
   else if(!t.yardTried&&!listening())converse('shopMark')
   held=true
   release=holding||handsOnPad.dragging;dragTip=a.pointer.x
   when=time;beat=1
   rustle(1187,.211,.023)
 }
 function lay(u){
   if(!held)return
   held=release=false;showing=true;when=time
   guess=tip=clamp(u,mark+.101,.846)
   const late=abs(guess-mark-yd)/inches
   const win=late<=1
   t.yardTried=(t.yardTried||0)+1
   t.yardBest=Math.min(late,t.yardBest??1e4)
   const reaction=win?(late<.181?'shopExact':'shopFair'):late<2?'shopNear':guess<mark+.415?'shopSmall':guess<mark+yd?'shopShort':'shopLong'
   const first=win&&!journey.blueTape
   if(win)journey.blueTape=true
   if(first)t.tapeToTie=!stickOwned
   // Drop the demonstration if a very quick player has already pinned
   // the length. Let the current voice finish, then read the rule.
   if(typeof voiceId==='string'&&voiceId.startsWith('shop'))queue=queue.filter(id=>!['shopWorth','shopBlue','shopHonest','shopNail','shopMark'].includes(id))
   verdict=[reaction,...first?['shopOwn',stickOwned?'shopRibbon':'shopPole']:[]]
   note(631,327,.051,.034)
   impact(284,.05,.047,.082)
   saveWalk(true)
 }
 let verdict=null
 function playBack(){
    if(!verdict)return
    converse(...verdict)
    verdict=null
 }
 function done(){
    playBack()
    if(!held)invited=false
    next()
    draw(1)
 }
 function untack(){
   playBack()
   next();invited=false
   rustle(1251,.212,.023)
 }
 function draw(dt){
   let elapsed=time-when
   if(held){
      guess=clamp(a.pointer.x,mark+.101,.846)
      if(time>when+.143)tip+=clamp(guess-tip,-dt*4.741,dt*4.741)
      const direction=sin((tip-mark)*38)
      if(!markSaid&&elapsed>8.41&&!listening()){
         converse(guess<mark+.354?'shopThimble':'shopMark')
         markSaid=true
      }
      if(direction*beat<-.42){
         beat*=-1
         if(time>stepAt+.064){stepAt=time;rustle(2071,.111,.012)}
      }
      if(release&&!holding&&!handsOnPad.dragging){
         release=false
         if(abs(a.pointer.x-dragTip)>.116)lay(a.pointer.x)
      }
   }
   const reveal=showing?smooth((elapsed-.12)*2.7):0
   if(showing&&elapsed>.47)playBack()
   if(reveal&&elapsed<.546)rustleSlide(reveal)
   const extend=held?smooth(elapsed/.218):showing?1-smooth((elapsed-.062)/.267):0
   const raise=(held?.029+.006*sin(time*3.652):0)*extend
   pin.position.set(tip,.023+raise,v)
   pin.rotation.z=held?-.193:-.062
   fingers(extend)
   const spread=tip+.639
   yard.position.set(mark-.034*(1-reveal),.006+.062*(1-reveal),v+.132)
   yard.rotation.set(.673*(1-reveal),-.144*(1-reveal),0)
   yard.visible=showing&&elapsed>.116
   ruleShade.visible=reveal>.89
   roll.rotation.z=-spread/.074
   if(lastEnd===tip&&!held&&elapsed>1.03)return
   lastEnd=tip
   for(let i=0;i<geometry.count;i++){
      const f=(i%55)/54,s=(Math.floor(i/55)-2)*.5,p=f*spread
      const x=-.639+p
      const bend=.018+raise*smooth((f-.71)/.29)+.136*(1-smooth(p/.181))
      geometry.setXYZ(i,x,bend+.0023*sin(12*p)+.00182*cos(s*7)+.002*abs(s),v+s*.028+.002*sin(11*x))
      st.setXY(i,(p-spread)/.136,.5-s*.5)
   }
   geometry.needsUpdate=st.needsUpdate=true
   selvedge.computeVertexNormals()
   clothShadow.position.x=tip-.44*spread
   clothShadow.scale.x=spread*1.34
   R.shadowMap.needsUpdate=true
 }
 function rustleSlide(f){
    if(f<.245&&stepAt<time-.32){rustle(940,.182,.028);impact(213,.294,.023);stepAt=time}
 }
 next();draw(1)
 return {invite,start,lay,draw,done,untack,tip:()=>tip,mark:()=>mark,pin,roll,held:()=>held,showing:()=>showing,mayMove:()=>!showing||time-when>.52}
}

// A surviving column of the Gazette, 18 July 1781, p.3. The two items
// really do touch in print. Keep the names as printed. Nothing here is a
// record of King, Judith, Ned or the fate of anyone on the Malton.
function drapersPaper(parent){
 const u=-.329,v=-.204,w=.245,d=w/.5230914
 const page=groupAt(parent,u,.01,v)
 const paper=new T.PlaneGeometry(w,d,22,72)
 const p=paper.attributes.position
 // Background light is very strong in this bay. A matte off-white tint
 // keeps letterpress readable in full sun, including the faint rules.
 julyPrint.colorSpace=T.SRGBColorSpace;julyPrint.needsUpdate=true
 const mat=new T.MeshStandardMaterial({map:julyPrint,color:0xbbbdc9,roughness:1,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     diffuseColor.rgb=max(vec3(.0038),diffuseColor.rgb-.023);
   `)
 }
 const face=mesh(paper,mat,page)
 face.receiveShadow=face.castShadow=true
 face.rotation.x=-HALF
 let remembered=-10
 function wave(k){
    if(abs(k-remembered)<.001)return
    remembered=k
    for(let i=0;i<p.count;i++){
       let x=i%23/22,t=Math.floor(i/23)/72
       const bias=.002*cos(t*64+x)-.001*sin(88*t+2*x)
       const fold=.0035*Math.exp(-abs(t-.812)*74)+.005*Math.exp(-abs(t-.509)*164)
       let rise=.003*sin(t*16)*sin(x*4.382)+bias+fold
       rise+=.004*Math.pow(abs(x-.5)*2,4)+.016*Math.pow(t,16)*x
       rise+=k*Math.pow(x,3)*(.041+.015*sin(21*t+time*7))
       p.setXYZ(i,(x-.5)*w-.006*k*x**4+.00091*cos(58*t),
           (.5-t)*d+.0015*sin(33*x),rise)
    }
    p.needsUpdate=true;paper.computeVertexNormals()
 }
 wave(0)
 softSpot(parent,u,v,.372,.643,.002,.55)
 const box=groupAt(parent,u,.027,v+.103)
 const gold=new T.MeshStandardMaterial({color:0xd5a24c,roughness:.243,metalness:.491})
 const bed=0x542a29
 bit(box,cube,bed,0,.009,0,.25,.016,.158)
 for(let side of [1,-1]){
   bit(box,cube,0x753c27,0,.022,side*.081,.259,.039,.009)
   bit(box,cube,0x63351f,side*.128,.022,0,.009,.039,.17)
   bit(box,cube,gold,0,.041,side*.081,.255,.0011,.0033)
 }
 const shape=vessel([[0,.004],[.01,.004],[.013,.005],[.014,.0068],[.0148,.01],[.0135,.011],[.012,.011],[.011,.01],[.009,.0106],[.005,.0123],[0,.0127]],32)
 for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   let x=.044*(i-2)+.0013*cos(i+j*7),z=.045*(j-1)
   const button=bit(box,shape,gold,x,.016,z,1,1,1)
   button.rotation.set(.054*sin(i),0,.069*cos(j+i))
   const ring=loopAt(box,x,.025,z,.014,.00091,0xffdb87)
   ring.rotation.x+=button.rotation.x
   bit(box,knobShape,0xf9db88,x-.003,.02845,z+.003,.0024,.00054,.0019)
 }
 bit(box,cube,gold,0,.022,.087,.073,.019,.0034)
 nail(box,.102,.022,0,.0026,gold)
 const shadow=softSpot(box,0,0,.421,.298,-.014,.56)
 let slide=0,desired=0
 function update(dt,air){
   const next=desired+(slide-desired)*Math.exp(-10*dt)
   wave(air*(1-slide*.73))
   if(abs(next-slide)<.0001&&abs(next-desired)<.0001)return
   slide=abs(next-desired)<.0001?desired:next
   box.position.x=u+.358*slide
   box.position.y=.025-.017*slide+.051*sin(PI*slide)
   box.position.z=v+.111-.029*slide+.058*sin(PI*slide)
   box.rotation.y=.091+slide*.233
   box.rotation.z=.04*sin(PI*slide)
   shadow.material.opacity=.46-.45*sin(PI*slide)
   R.shadowMap.needsUpdate=true
 }
 box.rotation.y=.091
 return {u,v,box,update,show:()=>{desired=1;rustle(1710,.223,.035);impact(1312,.121,.019)},close:()=>{desired=0},aside:()=>slide>.923}
}
function dressCounter(c){
 const t=tale('scales')
 const board=c.work,a=c.task
 const game=guessAYard(board,a,t)
 const page=drapersPaper(board),fan=stockFan(board,.535,-.044)
 for(let [x,z,col,size]of [[.006,-.442,0x494055,.88],[.152,-.418,0xcb9a4e,.871],[.225,-.32,0x913d36,.699],[-.731,-.398,0x568278,.915],[-.61,-.321,0xe8d9bd,.78]]){
   spoolAt(board,x,z,col,size)
   softSpot(board,x,z,.263,.29)
 }
 // A pair of wool cards, with the leather backs resting on the table.
 for(let s of [0,1]){
   const pad=groupAt(board,-1.038,.026+.052*s,-.181+s*.047)
   pad.rotation.y=-.24+.393*s
   bit(pad,cube,0x895938,0,0,0,.281,.021,.154)
   bit(pad,cube,0x5f3e27,0,.013,0,.261,.013,.138)
   bit(pad,coinShape,0x9f6d3c,0,0,.142,.021,.177,.021).rotation.x=HALF
   const pins=new T.InstancedMesh(pole,new T.MeshStandardMaterial({color:0x777476,metalness:.24,roughness:.576}),240)
   let n=0
   const temp=new T.Object3D()
   for(let j=0;j<10;j++)for(let k=0;k<24;k++){
     temp.rotation.x=-.25;temp.position.set((k-11.5)*.0103,.027,(j-4.5)*.013)
     temp.scale.set(.00076,.019,.00076)
     temp.updateMatrix();pins.setMatrixAt(n++,temp.matrix)
   }
   pad.add(pins)
 }
 let close='',section='',shutAt=-10
 let atX=0,atZ=0,scale=1
 function approach(next){
   if(!next)section=''
   else queue=queue.filter(id=>!['shopWorth','shopBlue','shopHonest','shopNail','shopMark','shopFan'].includes(id))
   close=next
   a.until=time+(prefs.still?.092:.315)
 }
 function uncover(){
   if(close){approach('');return}
   if(!page.aside()){
     page.show()
     if(!t.shopButtons){
       t.shopButtons=true
       converse('shopButton','shopWho','shopLawson')
     }else converse('shopPaper')
   }
   approach('paper')
 }
 function readPaper(top){
   if(!page.aside())return uncover()
   const e=tale('brother')
   const seeking=e.stage>=2&&!e.complete&&e.stage<=3
   if(top){
      if(section==='stock'){approach('');return}
      section='stock';approach('paper')
      converse('shopOld')
   }else{
      if(section==='case'){approach('');return}
      approach('paper');section='case'
      const words=['shopUnder','shopCase','shopClaim','shopShip','shopMalton','shopNames','shopFew','shopNext']
      if(seeking)words.push('shopEdward','shopJuly','shopNed')
      else words.push('shopName','shopOnly')
      words.push('shopLast','shopEnd','shopLost','shopWait')
      converse(...words)
      t.shopNotice=true
      t.heardEdward=seeking
      saveWalk(true)
   }
 }
 function seeFan(){
   fan.flick()
   shutAt=time
   if(fan.open()){
     approach('fan')
     if(!t.touchedFan)converse('shopFan')
     else if(t.touchedFan===1)converse('shopFan2')
     t.touchedFan=(t.touchedFan||0)+1
   }else approach('')
 }
 const idle=()=>!game.held()&&!close&&game.mayMove()
 a.area('spindle',-.639,.126,.216,.156,.118,game.start,idle)
 a.part('pin',game.pin,.082,game.start,idle,.056)
 a.area('pullTape',0,.072,.229,1.23,.93,p=>game.lay(p.x),()=>game.held())
 a.area('foldingFan',.502,.066,-.191,.174,.185,seeFan,()=>idle()||close==='fan')
 a.part('gilt',page.box,.163,uncover,idle,.022)
 a.area('goods',page.u,.017,page.v-.112,.136,.103,()=>readPaper(true),()=>idle()||close==='paper')
 a.area('hearing',page.u,.018,page.v+.118,.136,.111,()=>readPaper(false),()=>page.aside()&&(idle()||close==='paper'))
 a.putBack=()=>{
   if(close){if(close==='fan')seeFan();else approach('');section='';return}
   if(game.held())return game.untack()
   endActivity()
 }
 a.undo=()=>{if(close)return a.putBack();game.untack()}
 a.onStart=()=>{
   close=section=''
   atX=atZ=0;scale=1
   if(!t.sawShop){t.sawShop=true;game.invite()}
 }
 a.onEnd=()=>{
   if(t.shopNotice&&section==='case'&&!t.savedScrap&&!listening()){
      t.savedScrap=true;converse('shopSave')
   }
   game.done();fan.quiet()
   page.close();page.update(4,0)
   close=section=''
 }
 a.hint=()=>close==='paper'?'Touch either part of the paper to hear it read. Space sets it down.':close==='fan'?'Touch the fan again to close it.':game.held()?'Pull the blue tape a yard from the brass tack. Move right and set down the pin with E or a click.':game.showing()?'Compare the pin with the right end of the rule. Take the spindle to try again.':'Try drawing the blue tape from its spindle. There’s a paper under the buttons.'
 a.camera=()=>{
   const at=board.position
   const distance=.996*Math.min(1.286,scale)
   tableScale(a,scale*C.aspect,68,1.286)
   const tilt=1.472-.252*clamp((scale-.31)/.69)
   C.position.set(at.x+atX,at.y+distance*sin(tilt)+.048,at.z+atZ+distance*cos(tilt)+.062*distance)
   C.rotation.set(-tilt,0,0)
   C.updateMatrixWorld(true)
 }
 a.update=dt=>{
   const k=prefs.still?1:1-Math.exp(-dt*11.7)
   const read=close==='paper',open=close==='fan'
   let area=1
   if(read)area=section?.215:.392
   else if(open)area=.439
   scale+=(area*Math.max(1,(read?.873:open?1.254:1.52)/C.aspect)-scale)*k
   atX+=((read?page.u:open?.514:0)-atX)*k
   atZ+=((read?page.v+(section==='case'?.109:section==='stock'?-.103:.004):open?-.209:0)-atZ)*k
   game.draw(dt)
   fan.set(dt)
   const r=clamp((time-shutAt)*1.383)
   page.update(dt,sin(r*PI))
   a.grip=game.held()
   if(['pin','spindle'].includes(a.hover?.name)&&!t.eyeHint&&!listening()&&a.t>1.244){
      converse('shopNail');t.eyeHint=true
   }
 }
 if(SIMULATION){
    a.study=(k,tilt)=>{
      if(k==='fan')seeFan()
      if(['gilt','ad','paper'].includes(k))uncover()
      if(k==='ad')section='stock'
      if(k==='paper')section='case'
      if(k==='tape'){game.start();game.lay(game.mark()+tilt)}
      if(k==='hold'){
         game.start()
         const p=board.position.clone().add(new V(game.mark()+tilt,.07,.21)).project(C)
         a.hand.set(p.x,p.y)
      }
    }
    a.report=()=>({focus:close,section,at:game.mark(),tip:game.tip(),held:game.held(),shown:game.showing()})
 }
}

