// Sciurus carolinensis. The body is about 24 cm from nose to rump.
// Local +X is forward. Limb attachment points and the nut share those
// coordinates. The coat follows the rise of the shoulders and tail.
function squirrelPelt(parent,kind,rows,density,coat=true){
 const pos=[],col=[],faces=[],grain=[],norms=[]
 const m=kind==='flag'?39:kind==='coat'?36:28,n=kind==='flag'?20:28
 const tail=kind==='flag',head=kind==='face'
 const points=rows.map(v=>new V(...v.slice(0,3)))
 const profile=new T.CatmullRomCurve3(points)
 const depth=new T.CatmullRomCurve3(rows.map((p,i)=>new V(i*.013,p[3],p[4])))
 const center=new V(),direction=new V(),across=new V(),vertical=new V(),d=new V()
 const c=new T.Color(),honey=new T.Color(0xa97945),white=new T.Color(0xf4e9ce)
 const graphite=new T.Color(0x594f43),shade=new T.Color(0x493e37),agouti=new T.Color(0x988877)
 function axis(t){
    profile.getPoint(t,center);profile.getTangent(t,direction)
    across.set(0,0,1);vertical.crossVectors(across,direction).normalize()
    depth.getPoint(t,d)
 }
 function point(t,q){
   const y=cos(q),z=sin(q),s=center.clone()
   s.addScaledVector(vertical,y*d.y).addScaledVector(across,z*d.z)
   const ash=.071*sin(t*291.31+q*7.23)+.061*cos(t*97.036+q*15)
   if(tail){
     c.copy(graphite).lerp(white,.211+.373*Math.pow(abs(z),6.18)+ash)
     c.multiplyScalar(.598+.571*t+.234*Math.pow(abs(y),11))
   }else{
     let bib=smooth((-y-.127)*2.18)
     const side=smooth((.458-y)*1.713)*(1-bib)
     c.copy(agouti).lerp(honey,.449*side+ash)
     c.lerp(graphite,.368+.173*cos(t*8.76)+ash)
     c.lerp(white,bib*(head?.762:.942))
     if(head){
        const eye=smooth(1-hypot((t-.556)/.172,(y-.17)/.407))
        const nose=smooth((t-.779)*3.726)
        c.lerp(white,eye*.821).lerp(honey,nose*.583)
     }
     c.multiplyScalar(.746+.322*t+.16*y+ash)
   }
   return s
 }
 for(let j=0;j<=m;j++){
    axis(j/m)
    for(let i=0;i<=n;i++){
      const q=i/n*tau
      const pt=point(j/m,q)
      pos.push(...pt.toArray())
      const out=vertical.clone().multiplyScalar(cos(q)*d.z).addScaledVector(across,sin(q)*d.y).normalize()
      norms.push(...out.toArray())
      col.push(c.r*.796,c.g*.796,c.b*.796)
      grain.push(0)
      if(i&&j){
         const k=j*(n+1)+i
         faces.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
      }
    }
 }
 // A guard hair has a dark root and band, with a lighter tip. The
 // tail has a fringe with its own much longer, white-tipped hairs.
 for(let j=0;j<(coat?density:0);j++){
    const t=.026+.944*rand(),a=rand()*tau
    axis(t)
    const root=point(t,a)
    const out=vertical.clone().multiplyScalar(cos(a)).addScaledVector(across,sin(a)).normalize()
    const acrossHair=out.clone().cross(direction).normalize()
    const k=tail?.017+rand()*.0194:head?.002+rand()*.002:.0031+.0047*rand()
    const size=(tail?.00125:head?.00033:.00048)*(.523+.91*rand())
    const end=root.clone().addScaledVector(out,tail?k*.873:k*.631)
    end.addScaledVector(direction,(tail?.966:-1.068)*k)
    end.addScaledVector(acrossHair,jitterCoat(k))
    const middle=root.clone().lerp(end,.641).addScaledVector(out,k*.147)
    const id=grain.length,lt=rand()
    const warm=c.clone()
    if(lt<.17)warm.lerp(shade,.663)
    else if(lt>.767)warm.lerp(white,tail?.26:.37)
    for(let l=0;l<5;l++){
       const tip=l===4
       const from=tip?end:l<2?root:middle
       const p=from.clone().addScaledVector(acrossHair,tip?0:(l%2?1:-1)*size*(l<2?1:.544))
       const weight=.729+.247*lt
       const tone=warm.clone().multiplyScalar(weight*(tip?1.121:l<2?.671:.878))
       if(tip&&tail&&lt>.359)tone.lerp(white,.434)
       pos.push(...p.toArray());col.push(...tone.toArray());norms.push(...out.toArray());grain.push(tip?1:l<2?.131:.656)
    }
    faces.push(id,id+2,id+1,id+1,id+2,id+3,id+2,id+4,id+3)
 }
 function jitterCoat(k){return (rand()-.5)*k*.463}
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geom.setAttribute('normal',new T.Float32BufferAttribute(norms,3))
 geom.setAttribute('guardHair',new T.Float32BufferAttribute(grain,1))
 geom.setIndex(faces)
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.customProgramCacheKey=()=>'silver-coat'
 mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec4 pelt; attribute float guardHair;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       pelt=vec4(position,guardHair);
    `)
    s.fragmentShader=`
       varying vec4 pelt;
       float fleck(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float tip=pelt.a;
       float comb=fleck(floor(pelt.xyz*vec3(448.,1269.,1391.)));
       float salt=.7*fleck(floor(pelt.xyz*686.))+.3*comb;
       diffuseColor.rgb*=.653+salt*.628+tip*.218;
    `).replace('#include <opaque_fragment>',`
       float rim=1.-abs(dot(normal,normalize(vViewPosition)));
       outgoingLight+=diffuseColor.rgb*(.093+.103*tip*rim);
       #include <opaque_fragment>
    `)
 }
 const fur=mesh(geom,mat,parent)
 fur.receiveShadow=true;fur.castShadow=!tail
 return fur
}

function makeNutHolder(high){
 const saved=seed;seed=97935
 const base=new T.Group(),fox=groupAt(base),lumbar=groupAt(fox),face=groupAt(lumbar,.117,.006,0)
 const tail=groupAt(fox,-.067,.057)
 const fawn=0x9f7b57,rust=0x7f5837
 const fur=0x847361,dark=0x5a4339
 const black=new T.MeshStandardMaterial({color:0x201919,metalness:.074,roughness:.212})
 const flesh=new T.MeshLambertMaterial({color:0x704a3b})
 const gleam=new T.MeshBasicMaterial({color:0xe1decb})
 const tips=new T.MeshStandardMaterial({color:0x574033,roughness:.521,side:T.DoubleSide})
 const soft=new T.SphereGeometry(1,high?16:9,high?12:7)
 const down=new T.MeshLambertMaterial({color:0x90785d})
 down.customProgramCacheKey=()=>'legs-agouti'
 down.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 gFur;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      gFur=position;
   `)
   s.fragmentShader='varying vec3 gFur;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 f=fract(floor(gFur*vec3(64.,51.,87.))*.1031);
      f+=dot(f,f.zyx+33.33);
      float k=fract((f.x+f.y)*f.z);
      diffuseColor.rgb*=.528+.689*k;
   `)
 }
 function oval(holder,color,x,y,z,a,b,d,tilt=0){
    const p=bit(holder,soft,color,x,y,z,a,b,d)
    p.rotation.z=tilt
    return p
 }
 squirrelPelt(lumbar,'coat',[
    [-.042,.007,0,.005,.007],[-.032,.006,0,.037,.034],[.001,.005,0,.056,.046],
    [.028,.006,0,.056,.047],[.065,.013,0,.043,.038],[.091,.011,0,.036,.036],[.121,.006,0,.032,.031],
    [.139,.002,0,.014,.021]
 ],4283,high)
 squirrelPelt(face,'face',[
    [-.019,.001,0,.009,.014],[-.006,.006,0,.025,.024],[.018,.006,0,.033,.029],
    [.036,.003,0,.029,.026],[.053,-.005,0,.018,.018],[.069,-.009,0,.008,.009],[.073,-.009,0,.003,.004]
 ],2474,high)
 squirrelPelt(tail,'flag',[
    [.019,-.009,0,.012,.016],[-.028,-.009,0,.015,.019],[-.065,.032,0,.017,.024],
    [-.069,.092,0,.019,.028],[-.053,.143,0,.021,.027],[-.032,.188,0,.018,.02],
    [.002,.216,0,.004,.006]
 ],5144,high)
 const eyes=[],arms=[],legs=[],ears=[]
 const nose=oval(face,black,.0715,-.0081,0,.0044,.0053,.0074,-.16)
 oval(face,0xc5a785,.056,-.0174,0,.011,.0071,.011)
 const jaw=oval(face,0xd3c29f,.046,-.0185,0,.015,.0068,.012)
 for(let s of [-1,1]){
    const eye=groupAt(face,.037,.0094,s*.0247)
    eye.rotation.y=.348*s
    oval(eye,0xcfbfa8,0,0,-s*.001,.0105,.00876,.0038,-.138)
    oval(eye,dark,.001,.001,0,.0093,.0079,.0041)
    eyes.push(oval(eye,black,.001,.00028,.0012*s,.0079,.00661,.00492))
    oval(eye,gleam,.004,.00236,.0053*s,.00162,.00114,.00056,-.697)
    if(high)oval(eye,gleam,-.0023,-.00147,.0056*s,.00047,.00049,.0004)
    oval(face,fawn,.051,-.0096,.013*s,.0118,.0079,.0064)
    oval(face,dark,.07,-.0087,.006*s,.00217,.00218,.0024)
    const ear=groupAt(face,.009,.023,.016*s)
    ear.rotation.x=s*.216
    oval(ear,fur,0,.0123,0,.0071,.0172,.0116,.241)
    oval(ear,flesh,.0032,.0138,.0016*s,.00451,.0133,.0094,.321)
    oval(ear,dark,.006,.0091,s*.003,.0024,.007,.006,.149)
    ears.push(ear)
    if(high){
       for(let i=0;i<8;i++){
          const z=s*.017
          const ly=-.01+j(.006)
          spoolCable(face,[[.055+j(.006),ly,z],[.053,ly+j(.004),z*2.14],
             [.038+j(.015),ly+j(.023),z*(3+rand()*.97)]],.000223,0xa69074,6)
       }
       for(let i=0;i<7;i++)threadLine(ear,-.005,.023,s*.00042*i,-.008+j(.004),.029+rand()*.003,.005*s,.00059,fur)
    }
    const wrist=groupAt(fox)
    const upper=oval(fox,down,0,0,0,.012,.032,.012)
    const lower=oval(fox,down,0,0,0,.008,.037,.007)
    oval(wrist,0xc28962,0,0,0,.012,.0057,.0063)
    for(let k=0;k<4;k++){
       let b=(k-1.5)*.00316
       oval(wrist,0xa87d57,.009,0,b,.008,.00206,.00174)
       if(high)threadLine(wrist,.014,0,b,.019,.003,b,.00082,tips)
    }
    arms.push({s,upper,lower,wrist})
    // The haunch covers the ankle in the feeding posture. The heel
    // comes forward and down in the contact part of each running stride.
    const drum=oval(fox,down,-.017,.056,.035*s,.038,.044,.023,.079)
    const heel=oval(fox,0x907458,-.017,.028,.034*s,.025,.024,.018,-.331)
    const foot=groupAt(fox,-.021,.008,.038*s)
    oval(foot,0x947458,.022,0,0,.034,.009,.013)
    if(high)for(let k=0;k<5;k++){
       const b=(k-2)*.00416
       oval(foot,0x916747,.05,0,b,.015,.0041,.0024)
       threadLine(foot,.062,.002,b,.067,-.002,b,.001,tips)
    }
    legs.push({s,heel,drum,foot})
 }
 const stone=groupAt(base),kernel=groupAt(stone)
 oval(kernel,0x874620,0,0,0,.0164,.0174,.0153)
 if(high)for(let i=0;i<17;i++){
    const a=i*tau/17
    const p=Array.from({length:15},(_,j)=>{
       const k=.08+(PI-.16)*j/14,b=a+.117*sin(k*16.4+i*71)+.034*sin(i+k*27)
       return [.0162*sin(k)*cos(b),.0169*cos(k),.0151*sin(k)*sin(b)]
    })
    spoolCable(kernel,p,.00112,i%3?0x985c33:0x622e14,14)
 }
 stone.visible=false
 function between(o,p,q,extra=.003){
    o.position.addVectors(p,q).multiplyScalar(.5)
    o.scale.y=.5*q.distanceTo(p)+extra
    o.quaternion.setFromUnitVectors(up,q.clone().sub(p).normalize())
 }
 seed=saved
 return {base,fox,lumbar,face,tail,nose,jaw,eyes,ears,arms,legs,stone,kernel,between}
}


function squirrelMotion(r,t,pose={}){
 const {stride=0,run=0,feed=0,nut=false,rest=1,attention=0,glance=0,blink=0,arm=0,lookUp=0}=pose
 const spine=r.lumbar
 const gait=sin(stride),reach=sin(stride-.812)
 const nibble=(sin(t*29.346)+.236*cos(t*64.71))*feed
 const chest=.89*rest+.114+.041*sin(t*4.156)+.168*attention-.36*arm+run*.124*gait
 const bounce=.0026*sin(t*3.732)+.012*run*(1-cos(stride*2))+.007*attention
 spine.position.set(-.029,.057+bounce,0);spine.rotation.z=chest
 r.face.rotation.set(.043*sin(t*5.6),glance-.143*attention,-chest*.794-.263-.286*feed+.192*attention+.043*nibble-.212*arm+.681*lookUp,'YXZ')
 r.nose.position.y=-.0081+.00083*sin(t*47.13)
 r.jaw.position.y=-.0185+.0017*nibble
 r.tail.rotation.z=.967*(1-rest)+.092+.093*sin(t*3.12)-.09*attention+.279*run*gait+.257*arm
 r.tail.rotation.x=.07*sin(t*2.47)+.184*run*reach+.144*attention*sin(t*11.94)
 r.tail.position.y=.057+bounce
 const lid=1-.962*Math.max(blink,smooth((cos(t*1.628)-.991)/.009))
 for(let eye of r.eyes)eye.scale.y=.00661*lid
 for(let [i,ear] of r.ears.entries())ear.rotation.z=.129*sin(t*5.41+i)+.193*attention+.28*smooth((cos(t*7.17+i)-.825)/.175)
 for(let {s,drum,heel,foot}of r.legs){
    const b=run*(.069*gait+.009*s)
    const h=run*.021*Math.max(0,cos(stride))
    drum.position.set(-.02+b*.34,.05+bounce,.034*s)
    drum.rotation.z=.119-run*.592*gait
    heel.position.set(-.037+b*.81,.029+bounce*.442,.035*s)
    foot.position.set(-.041+b,.008+h,.039*s)
    foot.rotation.z=-h*7-.041*run
 }
 const nose=r.face.position.clone().add(new V(.069,-.016,0).applyQuaternion(r.face.quaternion))
 nose.applyQuaternion(spine.quaternion).add(spine.position)
 const place=pose.nutPos||nose.clone().add(new V(.004+.009*run,-.0238+.017*run-.009*attention+.002*nibble-.048*lookUp,0))
 place.y=Math.max(.023,place.y)
 for(let {s,wrist,upper,lower}of r.arms){
    const start=new V(.09,.005,.026*s).applyQuaternion(spine.quaternion).add(spine.position)
    let paw=new V(.111+.051*run*reach,.008+.017*run*Math.max(0,-gait),.031*s)
    const aim=place.clone().add(new V(-.013,-.003,.0148*s))
    if(!nut&&!pose.nutPos)aim.add(new V(-.019,-.011,.009*s))
    paw.lerp(aim,pose.hold??rest)
    const mid=start.clone().lerp(paw,.476).add(new V(-.025-.012*rest,-.011,.009*s))
    r.between(upper,start,mid,.007)
    r.between(lower,mid,paw,.007)
    wrist.position.copy(paw)
    wrist.rotation.y=s*(.128+.439*rest);wrist.rotation.z=.443*rest-.188*run
 }
 r.stone.visible=nut
 if(nut){
   r.stone.position.copy(place)
   r.kernel.rotation.y=t*.172+sin(t*2.349)*.243+.062*nibble
 }
 return place
}

// The chair beside Jemima is an ordinary chair. This happens in the same
// view as her conversation and can be interrupted by standing up.
function porchAnimal(){
 const s=makeNutHolder(true)
 const hand=groupAt(chairLegs)
 const cuff=makeFist(hand,'palm')
 chairLegs.add(s.base)
 const shadow=softSpot(chairLegs,.132,-.37,.196,.165,.579,.773)
 const slip=new V(.215,.628,-.261)
 const take=new V(),start=new V(.123,.573,-.349)
 const angle=-1.136
 s.base.position.copy(start);s.base.rotation.y=angle
 const local=p=>p.clone().sub(s.base.position).applyQuaternion(s.base.quaternion.clone().invert())
 let setting='sleep',date,delay,owed=false,fed=false,carry=false,lastLook=0,seen=false,again=false,fromTurn=0,
     fromHand=0,lastPower=0,padAt=0
 const animal=s.base
 function close(){
   animal.visible=shadow.visible=hand.visible=false;setting='sleep'
 }
 close()
 function forward(mode){
    setting=mode;date=time
 }
 function sit(){
   close();forward('waiting')
   carry=false;fed=false;seen=false
   owed=!!journey.comments.nutKept
   again=!!journey.comments.nutThank
   delay=owed||journey.comments.nutLook?1.63:4.07
 }
 function begin(){
   if(setting!=='on'||time-date<.479)return
   forward('give');rustle(1376,.328,.031,.179,.186)
   lastLook=yaw
 }
 function scatter(){
   if(setting==='gone'||setting==='sleep')return
   fromTurn=animal.rotation.y;fromHand=lastPower
   forward('gone');rustle(1351,.51,.072,0,-.336)
 }
 function current(){return setting}
 function tick(a,dt){
    if(setting==='sleep'||setting==='finished')return
    let life=time-date,m=journey.comments
    if(setting==='waiting'){
       // Let Jemima finish talking. Cross the porch as Boston answers.
       if(life<delay||listening()&&queue.length>0)return
       if(listening()&&time<until-.72)return
       forward('up');padAt=0
       life=0
       if(again)converse('nutCold',owed?'nutBack':'nutAgain')
       else if(!m.nutLook)converse('nutLook','nutBeware','nutThere')
       else converse('nutThere')
       m.nutLook=true
    }
    animal.visible=shadow.visible=true
    let feed=.12,rest=1,power=0,run=0,stretch=0,turn=.177*cos(3.724*time)
    let mood=.294+.217*cos(life*3.676)
    let aiming=0
    let position=start.clone(),at=angle-.313
    if(setting==='up'){
       const q=smooth(life/.81)
       position.lerp(new V(.478,.033,-.936),1-q)
       position.y+=sin(q*PI)*.288
       run=sin(q*PI);rest=smooth((q-.711)/.289)
       mood=.411+.526*rest
       at=-2.135+.441*q
       if(life>.21&&!padAt){padAt=1;rustle(1159,.2,.037,0,.343)}
       if(life>.81){forward('on');rustle(1451,.215,.076)}
    }else if(setting==='gone'){
       const q=smooth((life-.128)/.704)
       power=fromHand*(1-smooth(life/.49))
       position.lerp(new V(.32,.011,-1.463),q)
       position.y+=sin(q*PI)*.427
       rest=1-smooth(q*2.46);run=sin(q*PI)
       at=fromTurn+normTurn(1.395-fromTurn)*smooth(life*4.42)
       if(q>=1){close();return}
    }else if(setting==='on'){
       const watching=pitch<-.558&&abs(normTurn(yaw-chairLegs.rotation.y+.219))<.824
       if(watching)seen=true
       if(seen&&!listening()&&!m.nutPet&&!owed){
          converse('nutPet','nutHouse','nutHere');m.nutPet=true
       }
       if(!seen&&life>7.3&&!listening()&&!m.nutRail){m.nutRail=true;converse('nutRail')}
       if(seen&&life>14.821&&!listening()&&!m.nutStill){m.nutStill=true;converse('nutStill')}
       if(watching&&(!listening()||voiceId==='nutHere'||m.nutPet&&queue.length===0&&again)){
          const p=chairLegs.localToWorld(position.clone().add(new V(.044,.145,.062)))
          reachAtKnee(p,begin)
       }
       feed=.163+.089*sin(time*2.418);mood=.193+.286*smooth(.731+cos(time*1.763))
       at=angle-.354+.169*sin(life*1.453)
       if(life>59&&!listening())scatter()
    }else if(setting==='give'){
       power=smooth(life/.763)
       stretch=smooth((life-.668)/.651)*(1-smooth((life-1.562)/.829))
       rest=1-.32*stretch
       at=angle-.367*(1-power)+.294*stretch
       turn*=1-power
       feed=.113
       mood*=1-stretch
       aiming=stretch
       if(life>.417&&life<1.57&&abs(normTurn(lastLook-yaw))>.94){
          scatter()
          if(!m.nutMove){converse('nutMove','nutMove2');m.nutMove=true}
       }else if(life>1.476&&!fed){
          fed=true;carry=true
          rustle(1768,.258,.053)
          if(owed){
             carry=false
             converse('nutCatch')
          }else if(again)converse('nutAnother')
          else converse('nutThank','nutJoke','nutNo','nutHair')
          m.nutThank=true;m.nutKept=!owed;saveWalk()
       }
       if(life>2.447&&owed){power=1-smooth((life-2.447)/.571)}
       if(life>3.012){if(owed)scatter();else forward('wait');life=0}
    }else if(setting==='wait'){
       power=1
       at=angle
       feed=0;mood=.838
       // Offer it back or let him find it where he left it.
       const p=chairLegs.localToWorld(slip.clone())
       reachAtKnee(p,()=>{forward('back');carry=true})
       if(life>10.618)forward('back')
    }else if(setting==='back'){
       power=1-smooth((life-1.761)/.486)
       stretch=smooth(life/.658)*(1-smooth((life-.911)/.794))
       rest=1-.32*stretch
       at=angle+.294*stretch
       turn*=1-power
       feed=.144
       mood*=1-stretch;aiming=stretch
       if(life>.816&&carry){
          carry=false
          rustle(1364,.217,.063)
          m.nutKept=false;saveWalk()
          if(!m.nutCatch){m.nutCatch=true;converse('nutCatch')}
       }
       if(life>2.453)scatter()
    }
    animal.position.copy(position);animal.rotation.y=at
    shadow.visible=position.y>.556&&hypot(position.x-start.x,position.z-start.z)<.069
    lastPower=power
    hand.visible=power>.016
    hand.position.set(.342-.097*power,.173+.421*power,-.121-.183*power)
    hand.rotation.set(-.194,.482,-HALF-.212,'YXZ')
    sleeveToElbow(hand,cuff,new V(.353,.851,.247))
    const grip=local(slip)
    const display=!owed||fed
    const nut=display&&!carry
    if(aiming>0){
       take.set(.095,.123,.004).lerp(grip,aiming)
       // Once he lets go, draw the paws back independently of the nut.
       if(!nut&&((setting==='give'&&fed)||(setting==='back'&&carry)))take.x=Math.min(.127,take.x)
    }
    squirrelMotion(s,time,{stride:life*18.26,run,rest,nut,feed,attention:mood,arm:stretch,glance:turn,
       lookUp:setting==='on'||setting==='wait'?.294+.707*smooth((sin(life*1.864)+.65)/.86):0,
       nutPos:aiming>.02?take:undefined})
    if(carry||owed&&power>.019&&!fed){
       s.stone.visible=true
       if(carry)s.stone.position.copy(grip)
       else s.stone.position.copy(local(slip.clone().add(new V(.097,-.421,.183).multiplyScalar(1-power))))
    }
 }
 function reachAtKnee(p,fn){
    reach(p.x,p.y,p.z,.118,fn)
 }
 return {close,sit,tick,s,current,hand,slip}
}
const coatPocket=porchAnimal()


// Only one of these spots can be within sight at a time. Use a single
// articulated animal for them, keeping the reactions local to each spot.
const nutRuns=(()=>{
 const r=makeNutHolder(true)
 const ground=softSpot(S,0,0,.363,.211,0,.856)
 S.add(r.base)
 r.base.visible=ground.visible=false
 function onPost(left,right,k,b,side,drop){
   const run=(right-left)/Math.ceil((right-left)/2.44)
   const a=left+k*run
   return {a,b,side,run,drop,yaw:side>0?0:PI,post:true}
 }
 const spots=[
   {a:88.83,b:202.02,yaw:.993,post:false},
   onPost(-104,-49,16,180,1,1),
   onPost(278,300,4,84,1,-1),
   onPost(-245,-183,18,177,-1,1),
   onPost(304,357,15,179,-1,1),
   onPost(82,129,15,149,-1,1)
 ]
 function reset(s){
    s.gone=s.second=false
    s.date=time
    s.flee=s.dive=0
    s.notice=0;s.wary=0
 }
 function railingY(s,u){
   const n=(u-s.a)/s.run,k=Math.floor(n),t=n-k
   const x=s.a+k*s.run
   const y0=height(x,s.b),y1=height(x+s.run,s.b)
   const cap=smooth((.115-Math.min(t,1-t)*s.run)/.066)
   return y0+(y1-y0)*t+1.079+.107*cap
 }
 const pot=new V()
 function upTree(t){
    const {x,y,z,topU,topV,arm,width}=walnutBole
    const f=clamp(t/arm)
    const radius=width*(1.015-.501*f+.31*Math.exp(-9*f))
    const arc=clamp(f*1.423)**2*2.64
    return pot.set(x+(topU-x)*f-radius*sin(arc),y+t,z+(topV-z)*f-radius*cos(arc))
 }
 function skitter(s,dt,walk){
    let {a,b,yaw:turn}=s
    const d=dist(a,b)
    const fast=inSaddle()||walk&&(keys.ShiftLeft||keys.ShiftRight)
    const quiet=crouch&&!inSaddle()
    const tread=(fast?5.67:quiet?.837:2.46)*(s.post?1:.785)
    const see=quiet?1.394:fast?8.794:4.36
    const age=time-s.date
    let lean=0,hop=0,speed=0,step=0,away=0
    const chat=!(activity||room||fieldMap||transition||listening()||inSaddle()||inPrologue)
    if(!s.flee){
      if(!s.post&&chat&&d<4.692&&inView(a,b,.862)&&pitch<-.091&&!(tale('herb').bag&4)){
        s.notice+=dt
        if(s.notice>.387)say(tale('herb').stage===1?'nutDye':'nutNibble')
      }
      if(d<tread)s.wary+=dt
      else s.wary=0
      if((s.wary>(fast?.015:.172)||d<.56)&&!fieldMap){
        s.flee=time
        rustle(3683,.332,.049,0,soundPlace(a,b))
      }
    }
    let watch=clamp(Math.max(.804*smooth((see-d)*1.538),s.wary*5))
    let baseY=height(a,b)+.009,rest=1
    if(s.post){
       const run=s.run*s.side
       const destination=a+run*2
       if(s.flee){
          const k=clamp((time-s.flee)/1.486)
          const w=k+.028*sin(k*tau*2)
          a+=run*w*2
          speed=smooth(Math.min(k,1-k)*10.266)
          rest=1-speed
          step=14*PI*w
          watch=1-speed
          hop=(.012+.048*abs(sin(step)))*speed
          // Cover the two gaps in bounds. Pivot towards the garden on
          // the second post if followed down the rail.
          if(k>=1){
            s.second=true
            if(dist(destination,b)<tread*1.158&&!s.dive){
               s.dive=time;rustle(2356,.293,.046,0,soundPlace(destination,b))
            }
          }
       }
       baseY=railingY(s,a)
       if(s.dive){
           const dur=time-s.dive
           const t=clamp((dur-.087)/.552)
           turn+=normTurn(-HALF*s.drop-turn)*smooth(dur/.224)
           b+=s.drop*t*1.546
           const pos=height(a,b)
           baseY=baseY+(pos-baseY)*t*t+.092*sin(t*PI)
           speed=smooth(dur*7);rest=1-speed
           lean=-.843*sin(PI*t)
           step=dur*32
           if(t===1){
             const span=(dur-.639)*3.824
             b+=s.drop*span
             hop=.092*abs(sin(step*.514))
             away=smooth((span-2.3)*1.478)
             baseY=height(a,b)-away*.23
           }
       }
    }else if(s.flee){
       const life=time-s.flee
       const q=clamp((life-.173)/.598)
       const rise=clamp((life-.614)/1.844)
       const point=upTree(.065+rise*5.43)
       const heading=Math.atan2(b-point.z,point.x-a)
       turn+=normTurn(heading-turn)*smooth(life/.211)
       const aim=clamp((life-.479)/.344)
       turn+=normTurn(-HALF+clamp((point.y-walnutBole.y)/walnutBole.arm*1.423)**2*2.64-turn)*smooth(aim)
       a+=(point.x-a)*q;b+=(point.z-b)*q
       baseY=height(a,b)+(point.y-height(a,b))*q
       speed=smooth(life*5.24);rest=1-speed
       step=life*34.122
       hop=.124*abs(sin(q*PI*3))+.08*sin(q*PI)
       lean=1.48*smooth(aim)+.094*sin(step*.957)
       away=smooth((rise-.93)/.069)
    }
    if(away>.997){s.gone=true;return}
    r.base.visible=true
    r.base.position.set(a,baseY+hop,b)
    r.base.rotation.set(0,turn,lean,'YXZ')
    const look=clamp(normTurn(Math.atan2(b-z,x-a)-turn),-.835,.835)
    const interest=watch*rest
    const glance=.173*cos(age*3.53)+look*interest
    const nibble=smooth(.49+.816*sin(4.36*age)+.172*cos(age*7))*(1-watch)*rest
    squirrelMotion(r,time,{stride:step,run:speed,feed:nibble,nut:true,rest,attention:interest,glance,lookUp:.57*interest})
    ground.visible=abs(lean)<.099&&hop<.085&&away<.02&&(!s.dive||time-s.dive>.622)
    if(ground.visible){
      ground.position.set(a,baseY+.008,b)
      ground.material.opacity=.897*(1-hop*8)
      ground.scale.set(s.post?.206:.446,s.post?.175:.376,1)
    }
 }
 function tick(dt,walk){
    r.base.visible=ground.visible=false
    if(room||phase||inPrologue||transition)return
    for(let s of spots){
       if(dist(s.a,s.b)>25){
          if(s.date!=null&&dist(s.a,s.b)>30)s.date=null
          continue
       }
       if(s.date==null)reset(s)
       if(!s.gone)skitter(s,dt,walk)
       break
    }
 }
 return {tick,r,spots,reset}
})()

