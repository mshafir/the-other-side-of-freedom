// An imagined wharf entry, not an image of a surviving register. There are
// no other invented captives by name. The dry entries describe cargo.
// The clerk and player see the same page from opposite ends of the desk.
const scriptReady=document.fonts.load('42px Pinyon').catch(()=>[])
function entryPaper(g,w,h){
  g.save()
  g.fillStyle='#ddbe87';g.fillRect(0,0,w,h)
  let rand=903,unit=()=>(rand=Math.imul(16807,rand)>>>0)/4294967295
  for(let i=0;i<71;i++){
    const x=w*unit(),y=h*unit(),r=78+114*unit()
    const d=g.createRadialGradient(x,y,2,x,y,r)
    d.addColorStop(0,i%3?'#fff6da29':'#944c2113');d.addColorStop(1,'#fff5e301')
    g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)
  }
  fleck(g,w,h,19000)
  // Deckle, crease and turned, thumb-darkened corners.
  const fade=g.createLinearGradient(0,0,w,0)
  for(const [at,shade]of [[0,'#72481b55'],[.011,'#66411204'],[.441,'#c68c4210'],[.496,'#44280977'],[.501,'#341800cd'],[.508,'#71462736'],[.544,'#a0461311'],[.983,'#ddad550a'],[1,'#71512482']])fade.addColorStop(at,shade)
  g.fillStyle=fade;g.fillRect(0,0,w,h)
  g.strokeStyle='#7f3c276b';g.lineWidth=1.61
  function rule(x,y,X,Y){
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
  }
  for(let x of [72,177,652,969,1032,1455,1756])rule(x,124,x+unit()*6-3,h-84)
  for(let i=0;i<=12;i++){
     let y=138+79*i
     g.strokeStyle=i?'#64462c63':'#a229178c';rule(43,y,890,y+1.736);rule(936,y,w-33,y-2.56)
  }
  function script(text,x,y,tall,width){
    g.save();g.translate(x,y);g.rotate(.017*(unit()-.5));g.translate(0,unit()*4)
    g.fillStyle=unit()<.46?'#3c2b1d':'#352216'
    g.globalAlpha=.827+.125*unit()
    g.lineJoin='round';g.lineWidth=.93
    g.font=tall+'px Pinyon,serif';g.textAlign='left';g.textBaseline='alphabetic'
    if(text)g.fillText(text,0,0,width)
    g.strokeStyle=g.fillStyle
    if(text)g.strokeText(text,0,0,width)
    g.restore()
  }
  script('New Brunswick',162,98,86,485)
  script('To the Landing',1042,99,85,509)
  script('16',814,74,55,80);script('17',1695,71,56,103)
  let records=[
    ['6', 'Heads of Tobacco', 'by sloop', 'At the Ferry',''],
    ['2', 'Cases of Bottles', 'marked','Common Green', 'do.'],
    ['4', 'Barrels of Flour', '', 'To be weighed', ''],
    ['16', 'Pine Boards', 'loose', '',''],
    ['1', 'Anchor, without stock', '', 'in the store', ''],
    ['3', 'Coils, new Rope', '','for the landing', ''],
    ['', 'Two Sails, torn', 'separate','Fore and aft', ''],
    ['5', 'Kegs of Nails', '', 'Damaged by water', ''],
    ['', 'An iron Kettle', 'black','', ''],
  ]
  for(let [i,row] of records.entries()){
    let y=201+79*i
    for(let j=0;j<row.length;j++){
       const [x,width]=[[94,76],[207,412],[666,208],[1055,388],[1473,267]][j]
       script(row[j],x+4*unit(),y,62+unit()*9,width)
    }
  }
  // A struck count and the marks left by the clerk resting the heel of
  // his hand on earlier entries break up the regularity of the columns.
  g.lineWidth=2.3;g.strokeStyle='#4d382c';rule(90,419,144,461);rule(92,461,141,424)
  script('18',139,431,42,46)
  for(let i=0;i<109;i++){
     g.fillStyle=unit()<.5?'#47221720':'#31120849'
     let x=1566+unit()**5*219,y=227+unit()**2*772
     g.beginPath();g.arc(x,y,3.16*unit(),0,tau);g.fill()
  }
  g.restore()
}
const riseOfPaper=(x,z)=>.031*(1-Math.exp(-58*abs(x/.802)))-.046*abs(x/.802)+.003*(.5-z/.528)
function inkWords(paper,x,z,w,d,text,lift=riseOfPaper){
 const lettering=(g,W,H)=>{
   g.clearRect(0,0,W,H)
   g.font='92px Pinyon,serif'
   g.fillStyle=g.strokeStyle='#20150f'
   g.lineWidth=2.081;g.textBaseline='alphabetic'
   g.fillText(text,11,81,W-22);g.strokeText(text,11,81,W-22)
 }
 const tex=painted(lettering,512,114)
 scriptReady.then(()=>{
   const canvas=tex.image
   lettering(canvas.getContext('2d'),canvas.width,canvas.height)
   tex.needsUpdate=true
 })
 tex.anisotropy=8
 const trace={value:0}
 const m=new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 m.onBeforeCompile=shader=>{
    shader.uniforms.trace=trace
    shader.fragmentShader='uniform float trace;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       diffuseColor.a*=1.-smoothstep(trace-.009,trace+.005,vMapUv.x);
       diffuseColor.rgb*=1.+.33*smoothstep(.051,.173,trace-vMapUv.x);
    `)
 }
 // A few millimetres of clearance at the curved inner margin without a
 // flat card floating over the page.
 const strokes=skin(paper,(u,v)=>{
    let a=x+u*w,b=z+(.5-v)*d
    return [a,lift(a,b)+.00105,b]
 },24,2,m)
 strokes.castShadow=false
 return {strokes,trace,x,z,w,d}
}
function enteredAtWaterStreet(parent){
 const written=painted(entryPaper,1832,1206)
 const update=(m,fn)=>{const g=m.image.getContext('2d');fn(g,m.image.width,m.image.height);m.needsUpdate=true}
 written.anisotropy=8
 const stock=new T.MeshStandardMaterial({map:written,side:T.DoubleSide,roughness:.941})
 const leaves=skin(parent,(u,v)=>{
   let x=.802*(u-.5),z=.528*(.5-v)
   return [x,riseOfPaper(x,z),z]
 },128,8,stock)
 const first=inkWords(parent,.057,.16,.156,.038,'Boston King.')
 const end=inkWords(parent,.241,.16,.134,.038,'Taken at Sea.')
 scriptReady.then(()=>update(written,entryPaper))
 return [first,end]
}


// The scans have different proportions and authored palm pivots. Solve for
// a fixed pair of bones and a rigid hand. A little travel at the collarbone
// is possible, lengthening a forearm to hit an arbitrary prop is not.
function fittedArm(original,gripAxis,fold){
 const [socket,bend,wrist,tip]=original
 const upper=socket.distanceTo(bend),lower=bend.distanceTo(wrist),palm=wrist.distanceTo(tip)
 const maxArm=upper+lower-.0038
 const dir=new V(),toHand=new V(),elbow=new V(),pole=new V()
 const q=new T.Quaternion(),basis=new V(),source=new V(),target=new V()
 const shoulder=new V(),ahead=new V(),dest=new V(),distal=new V(),desired=new V(),across=new V()
 const handQ=new T.Quaternion(),adjust=new T.Quaternion(),axisN=new V()
 const matrices=[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()]
 const supplied={value:matrices}
 function link(m,pivot,point,from,to){
    source.subVectors(from,pivot).normalize()
    target.subVectors(to,point).normalize()
    q.setFromUnitVectors(source,target)
    m.makeRotationFromQuaternion(q)
    m.setPosition(basis.copy(pivot).applyQuaternion(q).negate().add(point))
 }
 const goal=new V(),grasp=new V(),contact=SIMULATION?new V():null
 const saved=new T.Quaternion()
 let last=-1
 gripAxis.normalize()
 function pose(p,axis,rise=0,orient=null,lockWrist=false,wristLimit=.937){
    if(contact)contact.copy(p)
    shoulder.copy(socket);shoulder.x+=rise
    axisN.copy(axis)
    if(axisN.lengthSq()<.00001)axisN.copy(gripAxis)
    handQ.setFromUnitVectors(gripAxis,axisN.normalize())
    if(orient)handQ.slerp(q.setFromUnitVectors(source.subVectors(wrist,tip).normalize(),orient.direction),orient.amount)
    const dt=time-last
    // Limit discontinuities at the start of a new action. An actor
    // restored from a checkpoint can take up the new pose immediately.
    if(dt>0&&dt<.166){
       const move=source.subVectors(p,grasp),reach=1.743*dt
       if(move.lengthSq()>reach*reach)grasp.add(move.setLength(reach))
       else grasp.copy(p)
       handQ.copy(saved.rotateTowards(handQ,9.63*dt))
    }else grasp.copy(p)
    goal.copy(grasp)
    saved.copy(handQ)
    last=time
    desired.subVectors(tip,wrist).applyQuaternion(handQ)
    // A rigid wrist target may enter gradually. Otherwise the solver
    // changes the effective length of the forearm in one frame as a
    // light touch becomes firm pressure on the side of the mug.
    const brace=+lockWrist
    if(brace)goal.addScaledVector(desired,-brace)
    const hand=(1-brace)*palm
    dir.subVectors(goal,shoulder)
    let span=dir.length()
    if(span<.00001)dir.set(0,-1,0)
    else dir.multiplyScalar(1/span)
    // Roll the shoulder into the last few centimetres of a reach.
    const slide=clamp(span-(maxArm+hand-.011),0,.031)
    shoulder.addScaledVector(dir,slide)
    span=clamp(span-slide,hypot(upper-lower-hand,.063),maxArm+hand)
    dest.copy(shoulder).addScaledVector(dir,span)
    // A near-vertical forearm can pass through the old bend guide.
    // A lateral bias keeps the elbow on its own side of the shirt.
    pole.copy(fold)
    if(orient?.guide)pole.lerp(orient.guide,orient.amount)
    const under=clamp((Math.abs(pole.dot(dir))/pole.length()-.79)*5)
    pole.x-=.423*under
    pole.z+=(fold.z>=0?.491:-.491)*under
    pole.addScaledVector(dir,-pole.dot(dir)).normalize()
    function setElbow(length){
       const along=clamp((span*span+upper*upper-length*length)/(2*span),-upper,upper)
       const drop=Math.sqrt(Math.max(0,upper*upper-along*along))
       elbow.copy(shoulder).addScaledVector(dir,along).addScaledVector(pole,drop)
       distal.subVectors(dest,elbow).normalize()
    }
    setElbow(lower+hand)
    if(hand>.000001){
       desired.multiplyScalar(1/palm)
       // Let the palm turn to meet the handle, up to the available
       // wrist bend. Re-solve the elbow for that shorter end segment.
       const theta=desired.angleTo(distal)
       const angle=theta+Math.asin(clamp(hand/lower*sin(theta),-1,1))
       const minimum=Math.max(0,span-upper+.0037)
       const maxBend=Math.acos(clamp((minimum*minimum-lower*lower-hand*hand)/(2*lower*hand),-1,1))
       const flex=Math.min(wristLimit,angle,maxBend)
       const end=Math.sqrt(lower*lower+hand*hand+2*lower*hand*cos(flex))
       setElbow(end)
       const beta=Math.atan2(lower*sin(flex),hand+lower*cos(flex))
       across.copy(desired).addScaledVector(distal,-distal.dot(desired))
       if(across.lengthSq()<.00001)across.copy(pole)
       ahead.copy(distal).multiplyScalar(cos(beta)).addScaledVector(across.normalize(),sin(beta)).normalize()
       adjust.setFromUnitVectors(desired,ahead)
       handQ.premultiply(adjust)
       toHand.copy(dest).addScaledVector(ahead,-hand)
       if(brace){
          dest.addScaledVector(ahead,brace*palm)
          goal.copy(grasp)
       }
    }else{
       toHand.copy(dest)
       if(lockWrist){dest.add(desired);goal.add(desired)}
    }
    matrices[2].makeRotationFromQuaternion(handQ).setPosition(basis.copy(tip).applyQuaternion(handQ).negate().add(dest))
    link(matrices[0],socket,shoulder,bend,elbow)
    link(matrices[1],bend,elbow,wrist,toHand)
 }
 // An unladen runner has no external target. Drive the shoulder and
 // elbow through a relaxed arc. This keeps the elbow below the shoulder
 // on the backswing, even with the hand close to the hip.
 function swing(drive,side){
    shoulder.copy(socket)
    const a=-.116+.513*drive,b=1.662+.548*drive
    elbow.set(sin(a),-cos(a),side*(.193-.061*drive)).setLength(upper).add(shoulder)
    toHand.set(sin(b),-cos(b),-side*(.066+.13*drive)).setLength(lower).add(elbow)
    dest.set(sin(b+.052),-cos(b+.052),-side*(.066+.171*drive)).setLength(palm).add(toHand)
    link(matrices[0],socket,shoulder,bend,elbow)
    link(matrices[1],bend,elbow,wrist,toHand)
    link(matrices[2],wrist,toHand,tip,dest)
    contact?.copy(dest)
    grasp.copy(dest);goal.copy(dest)
    saved.setFromRotationMatrix(matrices[2])
    last=time
 }
 return {pose,swing,matrices:supplied,elbow,toHand,dest,palm,...(SIMULATION?{original,upper,lower,dir,pole,shoulder,goal,contact}:{})}
}

function writersSleeve(){
 const arm=fittedArm([new V(-.081,.789,.101),new V(-.063,.668,.142),new V(.04,.714,.164),new V(.157,.771,.194)],
  new V(.942,.278,.267),new V(-.226,-1,.437))
 arm.key='ledger-hand'
 arm.mask=`
    float zone=smoothstep(.074,.094,position.z)
              *smoothstep(.614,.635,position.y)*(1.-smoothstep(.756,.845,position.y));
    zone=max(zone,smoothstep(.04,.052,position.x)*smoothstep(.091,.137,position.z));
    float across=position.x-.21*(position.y-.673);
    float lower=smoothstep(-.082,-.031,across)*(1.-smoothstep(.698,.759,position.y));
    lower=max(lower,smoothstep(-.032,-.013,position.x)*zone);
    float pinch=smoothstep(.022,.067,position.x);
    float focus=clamp(strideF.w*9.,0.,1.);
    vec2 rest=vec2(-.063,.818);
    float tilt=.419*focus*head;
    transformed.xy=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*(transformed.xy-rest)+rest;
 `
 return arm
}
function rigSleeve(shader,arm){
 arm.lineCoat?.(shader)
 if(arm.handSeam){
   shader.uniforms.palmStart={value:arm.toHand}
   shader.vertexShader='uniform vec3 palmStart;\n'+shader.vertexShader
 }
 if(arm.other){
   shader.uniforms.opposite=arm.other.matrices
   shader.vertexShader='uniform mat4 opposite[3];\n'+shader.vertexShader
 }
 shader.uniforms.fitted=arm.matrices
 shader.vertexShader=(arm.trim?'attribute float tailored;':'')+'uniform mat4 fitted[3];\n'+shader.vertexShader.replace('#include <project_vertex>',`
    ${arm.mask}
    mat4 limb=(1.-lower)*fitted[0]+lower*fitted[1];
    limb=(1.-pinch)*limb+pinch*fitted[2];
    ${arm.other?`
       if(position.z>0.){
          limb=(1.-lower)*opposite[0]+lower*opposite[1];
          limb=(1.-pinch)*limb+pinch*opposite[2];
       }
    `:''}
    vec3 cuffTarget=(limb*vec4(position,1.)).xyz;
    ${arm.lunge?`
       cuffTarget.xy=sitB+mat2(cos(leanOver),-sin(leanOver),sin(leanOver),cos(leanOver))*(cuffTarget.xy-sitB)+vec2(.029*leanOver,0.);
    `:''}
    ${arm.hail?'cuffTarget=mix(cuffTarget,boatWrist,1.-smoothstep(.473,.502,position.y));':''}
    ${arm.handSeam?'cuffTarget=mix(cuffTarget,palmStart,1.-smoothstep(.468,.493,position.y));':''}
    transformed=mix(transformed,cuffTarget,zone);
    // Shadow cameras need the same wrist position. Only a smooth,
    // lit surface carries a normal varying. DEPTH_PACKING need not
    // be defined when the colour target is disabled.
    #if defined(STANDARD) && !defined(FLAT_SHADED)
       vNormal=normalize(mix(vNormal,normalMatrix*mat3(limb)*normal,zone));
    #endif
    #include <project_vertex>
 `)
}
function flightFeather(holder){
 const pen=groupAt(holder)
 const stem=vessel([[0,0],[.002,.013],[.003,.053],[.00381,.11],[.00353,.209],[.00261,.281],[.0002,.389]],12)
 bit(pen,stem,0x99733b,0,0,0,1,1,1)
 const tex=painted((g,w,h)=>{
   g.clearRect(0,0,w,h)
   for(let i=0;i<468;i++){
     const y=i/468
     let radius=.073+.896*sin(PI*y)**.737
     for(let s of [-1,1]){
      let torn=i>136&&i<142||i>229&&i<233||s===1&&i>309&&i<318
      const q=radius*(s>0?.41:.494)*(torn?.675:1)*(.989+.021*sin(i*13.67))
      g.strokeStyle=i%4?i%3?'#efddba':'#cfba91':'#fbf5df'
      g.lineWidth=2.96
      g.beginPath();g.moveTo(.5*w,h*(1-y));g.quadraticCurveTo(w*(.5+.581*q*s),h*(1-y-.026*radius),w*(.5+q*s),h*(1-y-.106*radius));g.stroke()
     }
   }
 },156,593)
 const foil=new T.MeshStandardMaterial({color:0xf4ebd9,map:tex,alphaTest:.504,side:T.DoubleSide,roughness:.934})
 skin(pen,(u,v)=>[(u-.5)*.053,.146+.243*v,.019*v*v-.021*(u-.5)**2],11,22,foil)
 return pen
}
function quillWork(parent,paper,ink,entries,inspection){
 const arm=writersSleeve()
 const quill=flightFeather(parent)
 const end=new V(),axis=new V(),goal=new V(),nib=new V()
 const spin=new T.Matrix4()
 const shaft=new V()
 const blank=ink.position.clone()
 blank.y+=.12
 let scratch=-1
 function penman(a,man){
    if(a.step===4&&a.firstWord==null&&voiceId==='upName2')a.firstWord=voiceStart
    if(a.firstWord==null&&(a.step>4||a.step===4&&['upName3','upName4','upName5','upName6','upName7','upAsk','upAsk2'].includes(voiceId)))a.firstWord=-199
    if(a.step===5&&a.finishWord==null&&voiceId==='upInk')a.finishWord=voiceStart
    if(a.finishWord==null&&(a.step>5||a.step===5&&['upAlone','upInk2'].includes(voiceId)))a.finishWord=-199
    inspection.move(a)
    let work=0
    end.copy(blank)
    for(let [i,line] of entries.entries()){
       const when=i?a.finishWord:a.firstWord
       const t=when==null?-1:time-when
       const duration=i?2.634:2.187
       const frac=clamp((t-.715)/duration)
       const pct=frac-.004*sin(frac*19*PI)
       line.trace.value=pct*1.024
       line.strokes.visible=frac>.0001
       if(t<0||t>duration+1.627||a.step===6)continue
       const approach=smooth((t-.11)/.593)
       const release=smooth((t-duration-.821)/.749)
       const f=approach-release
       work=smooth(t/.554)-smooth((t-duration-.91)/.793)
       let u=line.x+line.w*pct+.0017*cos(pct*PI*34)
       let v=line.z+.0038+.0063*sin(pct*PI*29)+.00265*cos(pct*19.3)
       goal.set(u,riseOfPaper(u,v)+.001,v).add(paper.position)
       end.lerp(goal,f)
       end.y+=.129*sin(f*PI)+.0013*abs(cos(pct*PI*21))
       if(frac>.006&&frac<.993&&time>scratch){
          scratch=time+.084+.071*(1+sin(time*21.3))
          const pan=soundPlace(209,-9.12)
          rustle(2604+514*cos(pct*32.1),.148,.033*clamp(2.73-dist(209,-9.21)),0,pan)
       }
    }
    // At the insistence of the player, the man looks at the space and
    // starts to lift the pen. The nib never makes the additional mark.
    if(a.step===6&&a.objection&&a.objection!=='quiet'){
       if(voiceId==='upInk7')a.secondThought??=time
       if(a.secondThought!=null){
          const t=time-a.secondThought
          const reach=smooth((t-.253)/.931)-smooth((t-2.166)/1.304)
          work=(a.objection==='page'?.871:.577)*reach
          end.x-=work*.336
          end.z-=work*.237
          end.y+=reach*.133+.013*work*sin(time*3.786)
          if(t>3.31&&!a.knock){
             a.knock=true
             cue('thunk',.057,-.19,1.883)
             note(1193,1089,.14,.007)
          }
       }
    }
    // Idle the pen above the mouth of the bottle to keep the nib wet.
    quill.position.copy(end)
    axis.set(-.148+.549*work+.035*sin(13.86*time)*work,1,.508+.223*work+.049*sin(17.26*time)*work).normalize()
    quill.quaternion.setFromUnitVectors(up,axis)
    quill.rotateY(.253+.022*cos(time*2.62))
    // tip and shank in the unposed scan's native coordinates
    const body=man.children[0]
    body.updateWorldMatrix(true,false);quill.updateWorldMatrix(true,false)
    spin.copy(body.matrixWorld).invert().multiply(quill.matrixWorld)
    nib.set(0,0,0).applyMatrix4(spin)
    shaft.set(0,-1,0).transformDirection(spin)
    arm.pose(nib,shaft,.044*work)
    return work
 }
 return {quill,arm,penman,inspection}
}


// Another offer of water. Keep this particular cup with the boatman, even
// if the player calls on a different witness. The answer is a refusal.
function boatmanSleeve(){
 const arm=fittedArm([new V(-.038,.773,-.094),new V(-.031,.624,-.131),new V(.008,.492,-.151),new V(.016,.447,-.134)],
   new V(1,.07,.139),new V(-.54,-.87,-.45))
 arm.key='offer-water'
 arm.trim=freeCoatSleeve
 arm.mask=`
    float zone=tailored;
    float lower=1.-smoothstep(.563,.681,position.y);
    float pinch=1.-smoothstep(.462,.507,position.y);
 `
 return arm
}
function wharfCup(extra){
 const arm=boatmanSleeve()
 const center=new V(),axis=new V()
 return {arm,offer(a){
    let age=time-(a.sipTime||-101)
    const show=smooth(age/1.07)-smooth((age-2.387)/1.429)
    const s=1.813
    center.set(.122+.182*show+.007*sin(time*2.497),.553+.131*show+.005*cos(time*2.13),-.153+.064*show)
    axis.set(.108-.017*show,.981,.007*cos(time)).normalize()
    arm.pose(center,axis,.009)
    extra.position.set(-s*center.z-.114,s*center.y-.088,s*center.x-.01)
    extra.rotation.set(.034*cos(time*.917),PI-.115,.014*sin(1.6*time),'YXZ')
 }}
}


// The source coat is fused to the underside of the sleeve. At contact the
// wrist and cuff still form their own connected mesh. Separate the side of
// the coat along that seam and close both surfaces inside the shadowed fold.
function freeCoatSleeve(input,watch=false,coat=null){
 const p=input.attributes.position,n=input.attributes.normal,t=input.attributes.uv
 const elements=input.index.array
 const x=[],u=[],tex=[],index=[],weights=[]
 const label=[],id=new Map(),weld=new Uint32Array(p.count),groups=[]
 const split=coat?.split??.521
 for(let i=0;i<p.count;i++){
    let k=[p.getX(i),p.getY(i),p.getZ(i)].join()
    if(!id.has(k)){groups.push(id.size);id.set(k,id.size)}
    weld[i]=id.get(k)
 }
 function root(i){
    while(groups[i]!==i){groups[i]=groups[groups[i]];i=groups[i]}
    return i
 }
 for(let i=0;i<elements.length;i+=3){
    for(let j=0;j<3;j++){
       let a=elements[i+j],b=elements[i+(j+1)%3]
       if(Math.max(p.getY(a),p.getY(b))<split)groups[root(weld[b])]=root(weld[a])
    }
 }
 const finger=new Set()
 for(let i=0;i<p.count;i++){
    if(p.getZ(i)<-.131&&p.getX(i)>.005&&p.getY(i)>.417&&p.getY(i)<Math.min(.492,split))
      finger.add(root(weld[i]))
 }
 for(let i=0;i<p.count;i++){
    const a=p.getX(i),h=p.getY(i),v=p.getZ(i)
    let side=h<split?finger.has(root(weld[i])):
       v<-.103+.011*clamp((h-.541)/.136)&&abs(a+.032+.22*(h-.617))<.056
    if(watch){
       const palm=clamp((.51-h)/.113),pit=clamp((h-.519)/.24)
       const along=.014+.029*palm-.033*pit
       const edge=.104+.014*palm-.017*pit
       side=h>.404&&v<-edge&&abs(a-along)<.054-.022*palm
    }
    if(coat&&(!coat.split||h>=split))side=coat.side(a,h,v)
    label.push(side?1:0)
 }
 const points=new Map(),seam=new Map(),folded=new Set()
 function add(i,side){
    const id=2*i+side
    if(points.has(id))return points.get(id)
    let idx=x.length/3
    points.set(id,idx)
    x.push(p.getX(i),p.getY(i),p.getZ(i))
    u.push(n.getX(i),n.getY(i),n.getZ(i));tex.push(t.getX(i),t.getY(i))
    weights.push(side*(1-smooth((p.getY(i)-.649)/.11)))
    return idx
 }
 for(let i=0;i<elements.length;i+=3){
    let a=elements[i],b=elements[i+1],c=elements[i+2]
    let side=+(label[a]+label[b]+label[c]>1)
    if(!side||(!watch&&!coat?.cut)||p.getY(a)+p.getY(b)+p.getY(c)>(coat?.cut??1.498/3)*3)
       index.push(add(a,side),add(b,side),add(c,side))
    for(let k=0;k<3;k++){
       const A=elements[i+k],B=elements[i+(k+1)%3],v=weld[A],w=weld[B]
       if(Math.min(p.getY(A),p.getY(B))<(coat?.floor??(watch?.383:.47))||Math.max(p.getY(A),p.getY(B))>.839)continue
       let id=Math.min(v,w)*groups.length+Math.max(v,w)
       if(!seam.has(id))seam.set(id,{side,A,B})
       else{
          const e=seam.get(id)
          if(e.side!==side){
             for(let [a,b,k]of [[A,B,side],[e.A,e.B,e.side]]){
                if((watch||coat?.cut)&&k&&Math.max(p.getY(a),p.getY(b))<(coat?.cut??.496))continue
                for(const i of [a,b]){
                  const vi=add(i,k),j=3*vi
                  if(folded.has(vi))continue
                  folded.add(vi)
                  // Ease the jagged triangle split back into each fold.
                  if(coat){
                     const h=p.getY(i),blend=smooth((.744-h)/.149)
                     const [along,wrist,body]=coat.center(h)
                     const sign=x[j+2]>0?-1:1
                     x[j+2]+=((k?wrist+.011:body)*sign-x[j+2])*blend*.741
                     x[j]+=(along-x[j])*(k?.296:.131)*blend
                     continue
                  }
                  const scale=(watch?.964:.783)*smooth((.758-p.getY(i))/.131)
                  x[j+2]+=((k?-.119:-.091)-x[j+2])*scale
                  const rest=watch?.023+.018*clamp((.519-p.getY(i))/.115)-.039*clamp((p.getY(i)-.519)/.115):-.042
                  x[j]+=(rest-x[j])*(watch?k?.596:.202:.163)*scale
                }
                // Close the cut with a narrow strip to the local axis of
                // the limb. A single shared centre would span the elbow
                // like a sail when the watchman raises his lantern.
                function lining(i){
                   let at=x.length/3,h=p.getY(i)
                   const elbow=clamp((h-.45)/.167)
                   const rest=watch?.039-.053*elbow-.005*clamp((h-.617)/.112):.008-.039*elbow
                   const through=watch?smooth((.748-h)/.098):1
                   const j=3*add(i,k)
                   x.push(x[j]+through*((k?rest:-.013)-x[j]),h,x[j+2]+through*((k?watch?-.135:-.124:-.054)-x[j+2]))
                   if(coat){
                      let [along,wrist,body]=coat.center(h)
                      const blend=smooth((.742-h)/.08)
                      x[3*at]=x[j]+blend*((k?along:along-.024)-x[j])
                      x[3*at+2]=x[j+2]+blend*((k?wrist:body+.026)*(x[j+2]>0?-1:1)-x[j+2])
                   }
                   u.push(0,0,k?1:-1)
                   tex.push(t.getX(i),t.getY(i))
                   weights.push(k*(1-smooth((h-.649)/.11)))
                   return at
                }
                const c=lining(a),d=lining(b)
                index.push(add(b,k),add(a,k),c,add(b,k),c,d)
             }
          }
          seam.delete(id)
       }
    }
 }
 if(watch){
    // The inside folds on the scan were fused to the waistcoat. Ease the
    // exposed lip back into an oval cuff, retaining the outer embossing.
    for(let i=0;i<weights.length;i++){
       if(weights[i]<=.01)continue
       const j=3*i,h=x[j+1],inner=smooth((x[j+2]+.154)/.042)
       const flex=smooth((.742-h)/.154)
       const x0=.022-.037*clamp((h-.483)/.136)
       const z0=-.146+.013*clamp((h-.541)/.164)
       const dx=x[j]-x0,dz=x[j+2]-z0
       const r=hypot(dx*.983,dz)
       const limit=.036-.006*inner+.0023*cos(74*h)
       const ease=(.79+.21*inner)*flex*clamp((r-limit)/Math.max(.001,r))
       x[j]-=ease*dx
       x[j+2]-=ease*dz
    }
 }
 if(coat?.fold)for(let i=0;i<weights.length;i++){
   if(weights[i]===0)coat.fold(x,i*3)
 }
 const g=new T.BufferGeometry()
 for(let [name,data,j]of [['position',x,3],['normal',u,3],['uv',tex,2],['tailored',weights,1]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,j))
 g.setIndex(index)
 return g
}


// The last line of the entry is fresh. Draw the book by the dry leaf,
// release the edge and let its weight carry it the last few inches.
// Input is live during the lean. Stepping away gives the camera right back.
function openLedger(parent,cover,paper){
 const point=groupAt(paper),sleeve=makeFist(point,'point')
 const shade=softSpot(paper,.176,.193,.164,.081,.023,.633)
 const finger=new V(.005,.033,-.084)
 const spot=new V(),tip=new V(),arm=new V(),shoulder=new V(),axis=new V()
 point.visible=shade.visible=false
 function blank(){
   return paper.localToWorld(new V(.196,riseOfPaper(.196,.191)+.002,.191))
 }
 function pointToEntry(a){
   const age=time-a.disputeAt
   point.visible=shade.visible=a.step===6&&a.objection==='page'&&age>=0&&age<3.14&&dist(208.954,-9.236)<1.9
   if(!point.visible)return
   // Keep this a single right hand, including a retreat from the
   // desk halfway through the gesture.
   const reach=smooth(age/.714)*(1-smooth((age-2.311)/.815))*(1-smooth(a.pageBack||0))
   const draw=smooth((age-.818)/.941)
   const u=.123+.134*draw,v=.203+.004*cos(5*age)
   const contact=riseOfPaper(u,v)+.0035
   spot.set(u,contact,v)
   shoulder.copy(C.position)
   shoulder.x+=.311*cos(yaw)+.136*sin(yaw)
   shoulder.y-=.393
   shoulder.z+=.136*cos(yaw)-.311*sin(yaw)
   paper.worldToLocal(shoulder)
   // For the still-camera option, point from the shoulder at the line
   // when it is too far away to lay a finger on. No floating cuff.
   axis.subVectors(spot,shoulder)
   const reachDistance=axis.length(),far=smooth((reachDistance-.653)/.269)
   if(reachDistance>.775){
     spot.copy(shoulder).addScaledVector(axis,.775/reachDistance)
     spot.y+=far*.086
   }
   belowFrame(paper,tip,1,.246)
   tip.lerp(spot,reach);tip.y+=.102*sin(PI*reach)
   const down=Math.atan2(axis.y,hypot(axis.x,axis.z))
   const turn=Math.atan2(-axis.x,-axis.z)
   point.rotation.set((-.727+.074*draw)*(1-far)+(down+.202)*far+.17*(1-reach),
     (.123-.391*draw)*(1-far)+turn*far,1.333+.097*draw-.433*far,'YXZ')
   point.position.copy(tip).sub(arm.copy(finger).applyQuaternion(point.quaternion))
   arm.copy(shoulder).sub(point.position)
   arm.applyQuaternion(inkSpin.copy(point.quaternion).invert()).sub(sleeve.position)
   sleeve.scale.y=clamp((arm.length()+.197)/.479,1.13,1.887)
   sleeve.quaternion.setFromUnitVectors(up,arm.normalize())
   shade.position.set(u,contact+.0014,v)
   shade.material.opacity=.733*clamp(reach-.22)*(1-far)
   if(age>.693&&!a.tapped&&far<.38){
     cue('thunk',.062,.156,1.427)
     rustle(2048,.35,.121,.034,.05)
     a.tapped=true
   }
 }
 const inkSpin=new T.Quaternion()
 const hand=groupAt(parent)
 const cuff=makeFist(hand,'palm')
 const right=new V(),rest=new V(),fingers=new V(),elbow=new V()
 const shadow=softSpot(parent,.1,-.12,.284,.371,.097,.55)
 shadow.visible=false
 softSpot(cover,0,0,1.34,.851,.001,.698)
 softSpot(parent,.486,.193,.278,.255,.005,.881)
 hand.visible=false
 function move(a){
   pointToEntry(a)
   const t=a.shown?10:a.step===6?a.stay:-5
   const turn=smooth((t-.579)/1.378)
   const slide=smooth((t-.813)/1.281)
   cover.rotation.y=turn*PI
   cover.position.set(-.123*sin(PI*turn),.007*sin(PI*turn),-.043*turn-.116*slide)
   if(t>.517&&!a.scrape&&!a.shown){
      a.scrape=true
      rustle(1428,.583,.071,.074,0)
      cue('creak',.133,.102,1.247,.177)
   }
   if(t>1.971&&!a.settled&&!a.shown){
      a.settled=true;cue('thunk',.093,-.14,1.118)
   }
   hand.visible=t>=0&&t<2.683&&(a.withdraw||0)<.974&&dist(208.954,-9.236)<1.944
   shadow.visible=hand.visible
   if(!hand.visible)return
   const press=(smooth((t-.071)/.511)-smooth((t-1.966)/.663))*(1-smooth(a.withdraw||0))
   const edge=turn<.5?-.261-.119*sin(2*turn*PI):-.261+.119*sin(2*turn*PI)
   const reach=.227*cos(PI*turn)-.094*sin(turn*PI)
   belowFrame(parent,rest,1,.263)
   fingers.set(reach,.118+.027*(1-abs(cos(PI*turn))),edge-.056).add(cover.position)
   hand.position.copy(rest).lerp(fingers,press)
   hand.position.y+=.188*sin(PI*press)
   shadow.position.set(hand.position.x,.104,hand.position.z+.035)
   shadow.material.opacity=clamp(press-.16)*.621
   hand.rotation.set(.066+.07*turn,PI+.824*(1-turn)+.133*sin(PI*press),HALF-.016,'YXZ')
   elbow.copy(C.position);elbow.x-=.31;elbow.y-=.411;elbow.z-=.071
   parent.worldToLocal(elbow)
   elbow.sub(hand.position).applyQuaternion(hand.quaternion.clone().invert()).sub(cuff.position)
   cuff.scale.y=clamp(elbow.length()/.47,.828,2.69)
   cuff.quaternion.setFromUnitVectors(up,elbow.normalize())
 }
 function view(a,dt,stepping){
   if(a.step!==6)return
   const t=a.stay
   if(stepping){
      a.released=true
      if(a.objection==='page')a.withdrawPoint=true
   }
   if(a.withdrawPoint)a.pageBack=clamp((a.pageBack||0)+dt*3.62)
   // A deliberate turn of the mouse or keyboard cancels the automatic
   // tilt. The same applies to a drag on a touch screen.
   if(a.aimYaw!=null){
      a.manualLook=(a.manualLook||0)+hypot(normTurn(yaw-a.aimYaw),pitch-a.aimPitch)
      if(a.manualLook>.059)a.freeLook=true
   }
   const recordAim=()=>{a.aimYaw=yaw;a.aimPitch=pitch}
   if(a.released)a.withdraw=clamp((a.withdraw||0)+dt*3.32)
   if(voiceId==='upInk5'&&a.thatMoment==null)a.thatMoment=t
   const lookUp=t-(a.thatMoment??Infinity)-(a.objection==='page'?1.343:0)
   const lean=(a.shown?1:smooth((t-.146)/1.87))*(1-smooth((lookUp-.62)/1.31))*(1-(a.withdraw||0))
   // The open book is heavy. Step in as the hand goes forward,
   // then follow its turn into the reading position. Don't stretch
   // across the desk when the player has started stepping away.
   const bend=a.shown?0:smooth(t/.542)*(1-smooth((t-1.156)/1.013))*(1-smooth(a.withdraw||0))
   if(lean<=0&&bend<=0)return recordAim()
   const hold=prefs.still?0:lean
   right.set(208.903,2.314,-9.845)
   C.position.lerp(right,hold)
   if(bend)C.position.lerp(right.set(209.021,2.247,-10.074),bend)
   if(!a.shown&&t<2.64&&!a.released&&!a.freeLook&&!prefs.still){
     const v=clamp(5.311*dt*lean)
     yaw+=v*normTurn(PI-.014-yaw)
     pitch+=v*(-.854-pitch)
   }
   if(t>2.66&&a.focusYaw==null){a.focusYaw=yaw;a.focusPitch=pitch}
   if(t>2.783&&lookUp<.503&&(abs(pitch-a.focusPitch)>.091||abs(yaw-a.focusYaw)>.112))a.freeLook=true
   if(!a.freeLook&&lookUp>.51&&lookUp<1.931&&!a.released&&!prefs.still){
      pitch+=clamp((lookUp-.51)*dt*6.05)*(-.022-pitch)
   }
   recordAim()
   C.rotation.set(pitch,yaw,0)
 }
 return {move,view,blank,point,shade}
}
