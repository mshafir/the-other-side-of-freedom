// The scantlings are conjectural. On a small vessel a long bar through
// the head of the rudder does the work a wheel would do on a large ship.
// Movement of the hand, timber, blade and lacing all share a single pivot.
function pilotHelm(sail){
 const hull=sail.hull,z=sail.station(1,1)[2]
 const stock=groupAt(hull,0,0,z+.104)
 const oak=paintedPlank(0xa87548),dark=paintedPlank(0x70422c)
 const iron=new T.MeshStandardMaterial({color:0x4f4239,metalness:.483,roughness:.549})
 const salt=new T.MeshStandardMaterial({color:0x986b40,metalness:.226,roughness:.461,
   map:texture('old_planks_02Diffuse'),normalMap:texture('old_planks_02nor_gl'),
   normalScale:new T.Vector2(.241,.241)})
 const post=groupAt(hull,0,.337,z+.026)
 bit(post,cube,dark,0,.003,0,.137,1.319,.066)
 bit(stock,cube,oak,0,.266,.083,.131,1.828,.155)
 for(let y of [.113,.784]){
   for(let s of [-1,1]){
     bit(post,cube,iron,s*.06,y-.33,.058,.028,.051,.119)
     bit(post,cube,iron,s*.165,y-.33,.027,.221,.065,.013)
     bit(stock,cube,iron,s*.066,y+.029,.163,.018,.056,.281)
   }
   bit(post,coinShape,iron,0,y-.334,.084,.031,.087,.031)
   for(let i of [-1,1])bit(post,knobShape,iron,i*.243,y-.33,.042,.011,.011,.01)
 }
 const blade=new T.Shape()
 blade.moveTo(0,.77);blade.lineTo(.178,.74);blade.lineTo(.371,.19)
 blade.lineTo(.407,-.493);blade.lineTo(.257,-.67);blade.lineTo(.03,-.653)
 blade.closePath()
 const sheet=mesh(new T.ExtrudeGeometry(blade,{depth:.064,bevelSegments:1,bevelThickness:.006,bevelSize:.005}),dark,stock)
 sheet.position.set(.032,0,.121)
 sheet.rotation.y=-HALF
 sheet.receiveShadow=sheet.castShadow=true
 // Broader by the mortise, tapering to a polished grip. Cross sections
 // run along the grain and soften toward the hand.
 function bar(u,v,rise=0){
    const t=2*PI*u,b=smooth((v-.18)/.423)
    const slope=.059+.212*v+.043*sin(PI*v)
    const r=.045-.024*b+.0033*sin(26*v)*smooth((v-.864)*8)+.0126*smooth((v-.975)*61)+rise
    const square=n=>Math.sign(n)*Math.pow(abs(n),.338+.662*b)
    return [square(cos(t))*r,1.012+slope+square(sin(t))*r*(1+.227*(1-b)),.237-v*2.558]
 }
 const shaft=skin(stock,(u,v)=>bar(u,v),24,66,oak,1.27,4.821)
 const length=bar(0,1)
 bit(stock,knobShape,salt,0,length[1],length[2],.034,.034,.026)
 for(let t of [0,.121,.163,.286,.846,.98]){
    let tube=skin(stock,(u,v)=>bar(u,t+v*(t<.3?.016:.005),.0032),23,2,t<.3?iron:salt)
    tube.material.side=T.DoubleSide
 }
 for(let k=0;k<23;k++){
    const t=.864+k*.00431,[w,h,v]=bar(0,t)
    const loop=loopAt(stock,0,h,v,w,.006,k%3?0x876646:0xa17946)
    loop.rotation.x=HALF+.066
 }
 const slides=groupAt(stock,0,1.069,.153)
 bit(slides,cube,iron,0,.001,-.05,.142,.138,.183)
 for(let s of [-1,1]){
    bit(slides,cube,iron,s*.068,-.19,-.072,.019,.292,.072)
    bit(slides,coinShape,iron,s*.079,-.249,-.071,.019,.013,.019).rotation.z=HALF
    bit(stock,knobShape,salt,s*.072,1.071,.057,.026,.023,.016)
 }
 for(let x of [-.055,.055])bit(stock,cube,oak,x,.928,.082,.029,.44,.166)
 collectBoards(post)
 collectBoards(slides)
 const spot=t=>{
    const [x,y,z]=bar(0,t)
    return new V(0,y,z)
 }
 const grip=spot(.912)
 const rudderAt=t=>localPoint(stock,...spot(t).toArray())
 return {stock,shaft,grip,rudderAt}
}


function workTheHelm(steer,gear,man,aboard,pilot,box){
 const stock=steer.stock
 const p=new V(),q=new V(),towardHand=new V(),toBox=new V()
 const palmAtRest=new V(.253,.816,.153)
 const shoulder=new V(.204,1.356,.008)
 let pointTime=0,soften=0
 let reach=0,pressure=0,notice=0,grab=0,off=0,lastTick=-10,high=false,rub=0
 const hungry=['pCup','pBiscuit','pLook','seaBox','pDust2']
 function work(a,dt,gaze,speaking,t){
   const n=a.step
   const first=n<2,started=n>=10
   const run=n===3
   const alarm=voiceId==='pMen'||voiceId==='pFlag'||voiceId==='pTaken'
   const address=first&&hungry.includes(voiceId)
   const answer=address||n===4&&speaking||n===2&&voiceId==='pFlour'
   const filling=run?smooth((a.pressure-.228)/.556):0
   // At the moment of capture he still has the helm. He releases it
   // before he steps around Boston or goes forward to look at the bread.
   const relax=started?smooth(t/.583):0
   const aim=started?.061:n>=7?.092:run?.183-filling*.121:.106
   const wave=sin(1.622*time+.864*sin(time*.713))
   const weather=(n<7?.056:.013)*wave+.011*sin(time*3.124)
   const press=aim+weather
   const restart=a!==off
   if(restart){off=a;pressure=press;notice=0;soften=pointTime=reach=grab=rub=0}
   const prior=pressure
   pressure+=(press-pressure)*(1-Math.exp(-dt*3.919))
   stock.rotation.y=pressure
   if(!started&&high!==(a.pressure>.653)&&run&&time-lastTick>1.732){
      high=a.pressure>.653;lastTick=time
      cue('creak',(.077+.013*high)/(1+.422*abs(a.v-3)),soundPlace(man.getWorldPosition(p).x,p.z),high?.742:1.036)
   }
   const target=answer?1:.114+.091*sin(time*1.187)
   notice+=(target-notice)*(1-Math.exp(-dt*4.231))
   const pointing=first&&(voiceId==='pCup'||voiceId==='seaBox')||n===2&&voiceId==='pRip'||alarm&&n===5
   // Lead with the eyes. Let the elbow leave his side before the forearm
   // extends, then settle a little during the last words.
   pointTime=pointing?pointTime+dt:0
   const ask=pointing?smooth((pointTime-.091)/.594)*(1-.142*smooth((pointTime-1.028)/.579)):0
   soften+=(ask-soften)*(1-Math.exp(-dt*(pointing?20.61:7.11)))
   reach+=(soften-reach)*(1-Math.exp(-dt*(pointing?13.42:8.637)))
   grab+=((run?filling*.817:0)-grab)*(1-Math.exp(-dt*3.824))
   rub+=((first&&!address?.835:0)-rub)*(1-Math.exp(-dt*2.92))
   const toward=first?1.526:n>=7?1.749:1.676
   // Keep his hips over the bar. He used to turn his whole body to
   // look at Boston, leaving the tiller on the far side of his chest.
   const turn=clamp(normTurn(gaze-toward),-.203,.231)
   const strain=clamp((pressure-prior)/Math.max(.004,dt)*3.316,-1,1)
   const angle=toward+notice*turn+.041*reach-.061*strain+.029*sin(time*.721)
   if(restart)man.rotation.y=angle
   man.rotation.y+=clamp(normTurn(angle-man.rotation.y),-2.78*dt,2.78*dt)
   const look=pointing&&pointTime>.081&&pointTime<1.079?(first?1.987:2.414):answer?gaze:n>=6?2.493:n===2?2.191:2.37
   const watch=clamp(normTurn(look-man.rotation.y),-.981,.981)
   const roll=pilot.rotation.z
   const lean=first?.171+.047*sin(time*1.81)+.139*reach:.142+.436*grab+.196*abs(strain)
   const dip=first?.279*reach+.038:n===3?-.161:n===4&&speaking?.055:-.038
   man.rotation.z=-roll*.708+.045*strain
   man.rotation.x=.021+.014*wave
   aboard(0,0,watch,speaking,lean,null,voiceShape,dip)
   const handle=man.worldToLocal(steer.rudderAt(.936))
   const held=1-relax
   // The right arm takes the tiller. The left is free to indicate
   // the locker. Its distance supplies a direction, never an arm length.
   gear.grip(1,handle,held,.676,-.789,.018)
   const gather=rub*(1-reach), rise=sin(PI*reach)
   q.copy(palmAtRest)
   q.y+=.016*wave
   q.lerp(p.set(.142,1.068+.011*sin(4.68*time),.204),gather)
   if(first){
      toBox.set(0,.495,.014)
      man.worldToLocal(box.localToWorld(toBox))
   }else toBox.set(1.142,1.593,2.237)
   toBox.sub(shoulder).normalize()
   p.copy(shoulder).addScaledVector(toBox,.595)
   q.lerp(p,reach)
   q.x+=.067*rise
   q.y+=.124*rise
   towardHand.set(-.026-.51*gather,-.717+.419*gather,.659)
   towardHand.lerp(toBox,reach)
   if(grab>.002){
      q.lerp(man.worldToLocal(steer.rudderAt(.992)),grab*.902)
      towardHand.lerp(p.set(.613,-.664,.385),grab)
   }
   gear.grip(0,q,1,towardHand.z,towardHand.y,-towardHand.x)
   gear.indicate.pose(toBox,reach)
   return true
 }
 return work
}

// A relaxed hand opens as the forearm rises. Each hinge turns about the
// measured knuckle on the sculpt. Mirror the right-hand model only once.
const fingerJoints=[[.02,-.063,.439],[.027,-.041,.913],[.034,-.007,.654]]
// The end of the scan and the hand are lit by the same material
// through their overlap. Interpolate the normals onto the forearm.
function wristColour(s){
 s.vertexShader='varying float joinSkin;\n'+s.vertexShader
 s.fragmentShader='varying float joinSkin;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.092,.049,.03),joinSkin);
    #include <roughnessmap_fragment>`)
}
function indexBones(s,curl,forearm){
 wristColour(s)
 s.uniforms.bendIndex=curl
 s.uniforms.armDirection=forearm
 // Continue the skin past the wrist along the moving bare forearm,
 // instead of gathering it at the opening of Boston's shirt cuff.
 s.vertexShader='uniform vec3 armDirection;\n'+s.vertexShader.replace(
   'transformed=mix(transformed,endOfWrist+.002*wristAxis,smoothstep(-.009,.025,underSleeve));',`
     float closing=smoothstep(.022,.059,underSleeve);
     float bend=smoothstep(-.023,.023,underSleeve);
     vec3 towardArm=normalize(mix(wristAxis,armDirection,bend));
     vec3 member=forearm-underSleeve*wristAxis;
     vec3 u=cross(wristAxis,towardArm);
     member+=cross(u,member)+cross(u,cross(u,member))/max(.01,1.+dot(wristAxis,towardArm));
     // Retain the heel of the palm, then meet the forearm at a 30 mm
     // radius. Both surfaces turn their normals about the same axis.
     member=mix(member,.03408*normalize(member+1.e-7),smoothstep(-.018,.02,underSleeve));
     joinSkin=smoothstep(-.029,.003,underSleeve);
     #if defined(STANDARD) && !defined(FLAT_SHADED)
       vNormal=normalize(mix(vNormal,normalMatrix*normalize(member+1.e-7),joinSkin));
     #endif
     transformed=endOfWrist+min(underSleeve,.059)*towardArm+member*(1.-closing);`)
 s.vertexShader='uniform float bendIndex;\n'+s.vertexShader.replace('epidermis=transformed;',`
   float indexD=smoothstep(.0187,.024,position.y)
      *smoothstep(-.016,.008,position.x)*(1.-smoothstep(-.007,.013,position.z));
   ${fingerJoints.map(([x,z,r],i)=>`{
      float angle=bendIndex*${r}*indexD*(1.-smoothstep(${z-.008},${z+.008},position.z));
      vec2 centre=vec2(${x},${z});
      mat2 joint=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
      transformed.xz=joint*(transformed.xz-centre)+centre;
      #if defined(STANDARD) && !defined(FLAT_SHADED)
        vec3 normalAt=transpose(mat3(modelViewMatrix))*vNormal;
        normalAt.xz=joint*normalAt.xz;
        vNormal=normalize(normalMatrix*normalAt);
      #endif
   }`).join('')}
   epidermis=transformed;`)
}
function shipsFinger(arm,parent,h){
 const sleeve=groupAt(parent)
 const forearm=sleeve.userData.forearm={value:new V(.34,-.137,.941)}
 const curl=sleeve.userData.curl={value:1}
 sleeve.userData.skinTone=new T.Color(.633,1.074,1.293)
 const spare=makeFist(sleeve,'point')
 spare.visible=false
 const nail=sleeve.userData.indexNail
 const original=nail.position.clone(),orient=nail.quaternion.clone()
 const frame=new T.Matrix4(),bias=new T.Quaternion()
 const u=new V(),v=new V(),w=new V(),point=new V()
 const joint={value:arm.toHand},stem={value:new V(0,1,0)}
 const turn=new T.Quaternion(),bend=new T.Quaternion()
 const grip=new V(),knuckle=new V(),swing=new V()
 sleeve.scale.set(-.881,.881,.881)
 const pivot=new V(.049,-.011,.092).multiply(sleeve.scale)
 const pad=new V(.011,.033,-.079).multiply(sleeve.scale).sub(pivot).normalize()
 const from=new V(0,0,-1)
 let last=-1
 function pose(toward,amount){
    const k=smooth((amount-.062)/.777)
    const dt=time-last
    curl.value=.809-.748*k
    nail.position.copy(original)
    nail.quaternion.copy(orient)
    for(const [x,z,r]of fingerJoints){
       bend.setFromAxisAngle(up,r*curl.value)
       knuckle.set(x,0,z)
       nail.position.sub(knuckle).applyQuaternion(bend).add(knuckle)
       nail.quaternion.premultiply(bend)
    }
    const a=arm.toHand,b=arm.elbow
    stem.value.subVectors(b,a).normalize()
    point.set(b.z-a.z,a.y-b.y,a.x-b.x).normalize()
    forearm.value.copy(point).negate()
    grip.set(-a.z,a.y,a.x).multiplyScalar(h)
    swing.copy(toward)
    if(k>0)point.lerp(swing.normalize(),k).normalize()
    w.copy(point).negate()
    u.set(-1,0,0).addScaledVector(w,w.x).normalize()
    v.crossVectors(w,u)
    frame.makeBasis(u,v,w)
    turn.setFromRotationMatrix(frame)
    turn.multiply(bias.setFromAxisAngle(frontG,-.13-.641*k))
    turn.multiply(bias.setFromUnitVectors(pad,from))
    if(dt>.001&&dt<.166)sleeve.quaternion.rotateTowards(turn,6.62*dt)
    else sleeve.quaternion.copy(turn)
    forearm.value.applyQuaternion(bias.copy(sleeve.quaternion).invert())
    forearm.value.x*=-1
    sleeve.position.copy(grip).sub(swing.copy(pivot).applyQuaternion(sleeve.quaternion))
    last=time
 }
 return {joint,stem,pose}
}
