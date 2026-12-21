
// King does not give the wording, the form, the hour of his interview
// or the commander's name. Keep this short-lived slip distinct from the
// later certificate of evacuation and from the register in Brunswick.
const passWidth=.257,passDepth=.187
function passRise(x,z){
  const fold=.00223*Math.exp(-98*abs(x-.017))
  const curl=smooth((x-.078-z*.113)/.062)
  const tip=smooth((z-.081-x*.11)/.032)
  return .002+fold+.0063*curl+.0031*tip+.00146*cos(52*x+35*z)+.000411*sin(z*122)
}
function sendBearer(parent,issued=false){
  const slip=groupAt(parent)
  function print(g,w,h){
     g.save()
     g.fillStyle='#efdbb0';g.fillRect(0,0,w,h)
     let grain=g.createLinearGradient(0,0,w,0)
     for(let [v,c]of [[0,'#7442197b'],[.016,'#926f3906'],[.437,'#442e0c14'],[.552,'#6b4b150b'],[.562,'#653a1966'],[.571,'#ffe3c052'],[.61,'#4926000b'],[.98,'#b68d570b'],[1,'#57351d81']])grain.addColorStop(v,c)
     g.fillStyle=grain;g.fillRect(0,0,w,h)
     fleck(g,w,h,7200)
     function ink(text,x,y,width,n,t=.017){
       g.save();g.translate(x,y);g.rotate(-t);g.font=n+'px Pinyon, Georgia, serif'
       g.lineWidth=1.492;g.strokeStyle=g.fillStyle='#34251b'
       g.fillText(text,0,0,width);g.strokeText(text,0,0,width)
       g.restore()
     }
     ink('Staten Island',578,111,371,78,.035)
     ink('Let the Bearer',92,246,709,91)
     ink('pass to New York.',134,518,782,102,.036)
     ink('By Order',551,636,322,73,.043)
     g.beginPath();g.moveTo(458,649)
     g.bezierCurveTo(836,623,969,658,899,665)
     g.quadraticCurveTo(869,671,823,621)
     g.strokeStyle='#47362a';g.lineWidth=2.349;g.stroke()
     g.restore()
  }
  const tex=painted(print,1024,744);tex.anisotropy=8
  scriptReady.then(()=>{
    print(tex.image.getContext('2d'),1024,744);tex.needsUpdate=true
  })
  const front=new T.MeshStandardMaterial({map:tex,roughness:.963,side:T.DoubleSide})
  const face=skin(slip,(u,v)=>{
     const x=(u-.5)*passWidth+.00063*sin(v*232.)+.00041*cos(v*57.)
     const z=(.5-v)*passDepth+.00041*cos(121.*u)+.00064*sin(72*u)
     return [x,passRise(x,z),z]
  },73,47,front)
  const name=inkWords(slip,-.078,-.009,.142,.035,'Boston King',passRise)
  name.trace.value=issued?1.063:0
  name.strokes.visible=issued
  slip.userData.name=name
  return slip
}
function writingDesk(scene,table,candle,board,block,pot,fill){
 const surfaceY=.931
 table(0,-.475,2.834,.796,surfaceY-.0525)
 candle(-.814,.937,-.432)
 fill.intensity=.738
 const candlelight=new T.PointLight(0xffd299,2.786,3.67,1.927)
 candlelight.position.set(-.392,1.654,-.177)
 scene.add(candlelight)
 const paper=sendBearer(scene)
 paper.position.set(.039,surfaceY+.004,-.643)
 paper.rotation.y=PI-.073
 const shade=softSpot(scene,.039,-.643,.478,.37,surfaceY+.001,.698)
 const clerk=groupAt(scene,-.142,0,-1.099)
 const hand=officeArm()
 const pace=animateFigure(clerk,'officer',{room:true,h:1.824,sleeve:hand})
 block(clerk.position.x,clerk.position.z,.561,.5)
 const hat=officersHat(scene)
 hat.position.set(-1.143,surfaceY+.002,-.553);hat.rotation.y=-1.97
 softSpot(scene,-1.143,-.553,.686,.619,surfaceY+.001,.784)
 const ink=groupAt(scene,.339,surfaceY+.001,-.718)
 const brown=new T.MeshStandardMaterial({color:0x38271e,metalness:.143,roughness:.36})
 bit(ink,vessel([[0,0],[.061,.005],[.058,.063],[.046,.087],[.034,.09],[.034,.109],[.041,.114],[.041,.121],[.026,.121],[.022,.087],[.026,.063],[0,.063]]),brown,0,0,0,1,1,1)
 bit(ink,coinShape,0x1c1214,0,.093,0,.027,.01,.027,{roughness:.128})
 const quill=flightFeather(scene)
 softSpot(ink,0,0,.22,.196,.001,.772)
 const leatherCase=(u,v,w,d,y,angle,coat,title)=>{
    const label=painted((g,W,H)=>{
       g.fillStyle=title==='ORDERS'?'#692a18':'#332a1a'
       g.fillRect(0,0,W,H)
       g.lineWidth=3.4;g.strokeStyle='#b89344'
       g.strokeRect(7,7,W-14,H-14)
       g.lineWidth=2.1;g.strokeRect(14,14,W-28,H-28)
       g.fillStyle='#efbd6d';g.font='bold 58px Georgia,serif'
       g.textAlign='center'
       const advance=Math.min(53,356/title.length)
       for(let i=0;i<title.length;i++)g.fillText(title[i],W*.5+advance*(i-.5*(title.length-1)),H*.5+19,advance)
       for(let x of [49,W-49]){
          g.save();g.translate(x,H*.5)
          for(let petal=0;petal<8;petal++){
             g.beginPath();g.ellipse(0,11.3,3.2,9,0,0,tau);g.fill()
             g.rotate(PI/4)
          }
          g.restore()
       }
       fleck(g,W,H,3279)
    },544,112)
    label.anisotropy=8
    const l=groupAt(scene,u,y,v)
    l.rotation.y=angle
    const binding=new T.MeshStandardMaterial({color:coat,roughness:.5,map:texture('old_planks_02Diffuse')})
    bit(l,cube,0xd4b783,0,.025,0,w-.016,.042,d-.016)
    for(let q of [.005,.051])bit(l,cube,binding,0,q,0,w,.009,d)
    const spine=bit(l,coinShape,binding,0,.028,d*.5-.011,.029,w-.003,.029)
    spine.rotation.z=HALF
    for(let t of [-.42,-.398,-.239,.24,.382,.419]){
      bit(l,coinShape,0xb08a4c,w*t,.028,d*.5-.011,.0297,.005,.0297,{roughness:.39,metalness:.764}).rotation.z=HALF
    }
    const inlay=new T.MeshStandardMaterial({map:label,roughness:.462,metalness:.193})
    skin(l,(a,b)=>{
       const theta=1.098*(b-.5)
       return [w*.435*(a-.5),.028+.02943*sin(theta),d*.5-.011+.02943*cos(theta)]
    },2,14,inlay)
    for(let k=0;k<7;k++){
       const col=k%2?0xb39a73:0xe2c893
       bit(l,cube,col,0,.011+.00459*k,-.0013*sin(k*6.3),w-.0153,.00223,d-.0158)
    }
 }
 for(let j=0;j<4;j++){
    leatherCase(.883+j*.007,-.473,.422-.027*j,.296-.012*j,surfaceY+j*.056,-.027+.15*sin(j*7+4),j%2?0x92563e:0x653326,['ACCOUNTS','LETTERS','RETURNS','ORDERS'][j])
 }
 const scroll=groupAt(scene,-.543,surfaceY+.033,-.629)
 scroll.rotation.set(-.034,-.326,1.568)
 for(let k=0;k<8;k++){
    const leaf=bit(scroll,new T.CylinderGeometry(.031-.002*k,.03-.0021*k,.267+.001*k,32,1,true),
       0xdbc397,0,0,0,1,1,1,{side:T.DoubleSide,roughness:.94})
 }
 loopAt(scroll,0,.01,0,.031,.0046,0x7d4336)
 loopAt(scroll,0,.018,0,.031,.0046,0x7d4336)
 softSpot(scene,-.541,-.629,.498,.235,surfaceY+.002)
 const holder=groupAt(scene)
 const reflected=new T.PointLight(0xffdeae,0,.936,1.427)
 scene.add(reflected)
 const palm=makeFist(holder,'palm')
 holder.visible=false
 scene.userData.official={clerk,pace,hand,paper,quill,ink,holder,palm,shade,reflected}
 return paper
}


// Keep the roll in the officer's right hand. His left hand is free.
// These are fractions of the height of the source scan, before posing.
function officeArm(){
 const palm=new V(.031,.44,-.137)
 const hand=fittedArm([new V(-.032,.768,-.117),new V(-.019,.611,-.149),new V(.024,.491,-.153),palm],
     new V(.32,-.935,.114),new V(-.421,-1,-.43))
 hand.key='pass-hand'
 hand.trim=source=>freeCoatSleeve(source,false,{
    split:.456,
    floor:.447,
    center(h){
       const t=clamp((h-.461)/.158)
       return [.032-.059*t,-.146+.009*clamp((h-.637)/.089),-.092]
    },
    side(a,h,v){
      const t=clamp((h-.466)/.218)
      if(h>.79)return false
      const [center]=this.center(h)
      const lip=clamp((h-.564)/.103)
      const edge=-.119+.23*a+.012*lip+.009*t
      return v<edge&&abs(a-center)<.045+.006*t
    }
 })
 hand.mask=`
    float zone=tailored;
    float lower=1.-smoothstep(.57,.668,position.y);
    float pinch=1.-smoothstep(.471,.498,position.y);
    float settle=smoothstep(.581,.87,position.y);
    float tilt=.441*head*clamp(strideF.w*7.064,0.,1.);
    vec2 neckLine=vec2(-.02,.812);
    transformed.xy=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*(transformed.xy-neckLine)+neckLine;
 `
 return hand
}
function freshPass(){
 const d=indoor.scene.userData.official
 const {paper,holder}=d
 Object.assign(d,{inkTime:null,readTime:null,stop:null,scratch:0,slid:false,finish:false,pocketed:false})
 paper.position.set(.039,.935,-.643)
 paper.rotation.set(0,PI-.073,0)
 paper.visible=true;holder.visible=false
 d.shade.visible=true;d.shade.position.set(.039,.932,-.643)
 const line=paper.userData.name
 line.trace.value=0;line.strokes.visible=false
}
function receivePaper(d){
  d.readTime=time
  d.origin=d.paper.position.clone()
  d.before=d.paper.quaternion.clone()
  d.first=C.position.clone()
  d.stop=null
  reply=2
  rustle(3993,.286,.091,.196,.16)
  speech(63)
}
function holdPaperEdge(paper,holder,palm,handProgress){
 holder.position.set(.109,.004,.043)
 holder.position.applyQuaternion(paper.quaternion).add(paper.position)
 holder.position.lerp(fromEyes(.351,-.399,-.095),1-handProgress)
 const hold=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
     new V(0,-1,0),new V(0,0,-1),new V(1,0,0)))
 holder.quaternion.copy(paper.quaternion).multiply(hold)
 holder.rotateY(-.189)
 sleeveToElbow(holder,palm,fromEyes(.287,-.43,.023),.464)
}
function takePass(d){
 const {paper,holder,palm,readTime,origin,before}=d
 if(d.finish)return
 const age=time-readTime
 const take=smooth((age-.482)/.873)
 // Meet the slip where the clerk releases it, then stand up to
 // read it. The paper stays on the desk until the fingers arrive.
 const lean=smooth(age/.447)*(1-smooth((age-.544)/.823))
 const across=d.origin.clone()
 across.x-=.063;across.z+=.567;across.y+=.492
 C.position.lerp(across,lean)
 if(d.stop==null&&(age>2.936&&!holding&&!keys.KeyE))d.stop=time
 const put=d.stop===null?0:smooth((time-d.stop)/.85)
 const toEye=new V(.012+.242*put,.037-.746*put,-Math.max(.312,.283/C.aspect)+.141*put)
 const read=new T.Quaternion().setFromEuler(new T.Euler(1.283-.703*put,.144+.638*put,-.044-.74*put,'YXZ'))
 const settle=new V(-.018,.015*sin(time*1.973),-.035)
 toEye.addScaledVector(settle,prefs.still?0:.316)
 toEye.applyQuaternion(C.quaternion).add(C.position)
 const target=C.quaternion.clone().multiply(read)
 paper.position.copy(origin).lerp(toEye,take)
 paper.position.y+=.077*sin(PI*take)
 d.reflected.position.set(-.228,.185,.099).applyQuaternion(C.quaternion).add(C.position)
 d.reflected.intensity=.374*take*(1-put)
 paper.quaternion.copy(before).slerp(target,take)
 d.shade.visible=age<.499
 holder.visible=age>.08
 // Relax the thumb over the edge only when the paper comes free.
 const handProgress=smooth((age-.076)/.401)
 holdPaperEdge(paper,holder,palm,handProgress)
 if(put>.047&&!d.pocketed){
    d.pocketed=true
    rustle(1571,.31,.103,.049,.21)
    cue('tread1',.086,.26,1.637,.325)
 }
 if(put>=1){
    d.finish=true
    holder.visible=paper.visible=false;d.reflected.intensity=0
    fade('New York',()=>arriveAtHall(false,true))
 }
}
function issuePass(dt){
 const d=indoor.scene.userData.official
 const {clerk,pace,paper,quill,hand,ink}=d
 const name=paper.userData.name
 // Dialogue can be advanced or repeated. Once the name is written
 // the ink and the paper never jump back to start a line a second time.
 const ready=!listening()
 if(d.inkTime==null&&reply===1&&(ready||voiceId===66||voiceId==='letter'))d.inkTime=time
 if(d.inkTime!=null&&reply===1&&ready&&time-d.inkTime<4.4)d.inkTime=time-4.4
 const since=d.inkTime==null?-1:time-d.inkTime
 const dip=smooth((since-.178)/.641)
 const withdraw=smooth((since-3.724)/.736)
 const push=smooth((since-4.578)/.357)
 const release=smooth((since-5.772)/.579)
 const drift=smooth((since-4.99)/.713)
 const active=dip-withdraw
 const handling=push-release
 const pct=clamp((since-.832)/2.86)
 const fraction=pct-.005*sin(18*PI*pct)
 const writing=smooth((since+.012)/.419)*(1-smooth((since-5.434)/.683))
 if(reply!==2){
    name.strokes.visible=pct>.0003
    name.trace.value=fraction*1.034
    const dist=smooth((since-4.9)/.871)
    paper.rotation.y=PI-.073-(PI-.117)*smooth((since-4.986)/.704)
    paper.position.x=.039*(1-dist)
    paper.position.z=-.643+.393*dist
    d.shade.position.copy(paper.position);d.shade.position.y=.932
    d.shade.rotation.z=paper.rotation.y
    if(dist>.001&&!d.slid){d.slid=true;rustle(3211,.383,.087,0,.037)}
 }
 // Turn toward the paper first. Step up to the edge before sliding
 // it across the table, with the feet remaining behind the apron.
 clerk.rotation.y=(1-writing)*clamp(Math.atan2(x+.142,z+1.099),-.489,.489)
 clerk.position.z=-1.099+.091*writing
 const inkMouth=ink.position.clone();inkMouth.y+=.096
 let point=inkMouth.clone()
 if(active>0){
    const a=name.x+name.w*fraction+.00124*sin(121*pct)
    const b=name.z+.004+.0065*cos(94*pct)+.00274*sin(54*pct)
    const here=paper.localToWorld(new V(a,passRise(a,b)+.0011,b))
    point.lerp(here,active)
    point.y+=.119*sin(active*PI)+.0019*abs(sin(99*pct))
    if(pct>.001&&pct<.999&&time>d.scratch){
       d.scratch=time+.096+.057*(1+cos(pct*72))
       rustle(2802+490*cos(pct*13.1),.131,.059,0,.144-.253*pct)
    }
 }
 quill.position.copy(point)
 const axis=new V(.029+.363*active+.039*cos(71*pct),1,-.407-.153*active+.041*sin(98*pct)).normalize()
 quill.quaternion.setFromUnitVectors(up,axis)
 quill.rotateY(.134+.219*active)
 const grip=point.addScaledVector(axis,.113)
 // Push with the heel of the palm. The paper coasts the last span.
 grip.lerp(new V(.186-.121*drift,.962+.087*(1-handling),-.663+.145*drift),handling)
 grip.lerp(new V(.081,1.126,.289).applyQuaternion(clerk.quaternion).add(clerk.position),1-writing)
 grip.y+=sin(handling*PI)*.164
 const frame=clerk.children[0]
 frame.updateWorldMatrix(true,false)
 const inverse=frame.matrixWorld.clone().invert()
 grip.applyMatrix4(inverse)
 hand.pose(grip,new V(.96,-.336-.231*handling,.11-.119*active).normalize(),.037*writing)
 pace(0,0,-.132*writing,roleOf(voiceId)==='officer',.898*writing)
 if(reply===2)return takePass(d)
 if(reply===0&&ready&&dist(-.142,-1.1)<3.44){
    reachPerson(-.142,1.35,-1.099,.686,()=>{
       reply=1
       speech('whence',journey.ashore?'ckPass':null,65,66,'letter')
    })
 }
 if(reply===1&&ready&&since>5.845&&dist(paper.position.x,paper.position.z)<1.463){
    reach(paper.position.x,.952,paper.position.z,.349,()=>receivePaper(d))
 }
}

