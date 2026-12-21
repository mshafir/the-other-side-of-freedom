
// The end of the upstairs hall shares the back wall of the household.
// On the other side, the people and the light really are in this room.
// Positive Z leads back to the head of the stairs.
const frontSill=3.984
// The hand of a captured pose touches the apron. The same fingers
// would stretch the apron when the arm came up. Fit a separate hand at
// each cuff. The grasp and the door handle now have the same origin.
function smallHand(person,arm,tip,wrist,sign,open=false){
 const hand=groupAt(person)
 hand.userData.skinTone=new T.Color().setScalar(.834)
 const cuff=makeFist(hand,sign<0||open?'palm':'grip')
 cuff.visible=false
 const rest=new V(.049*sign,-.011,.092)
 const radius=rest.length()
 rest.normalize()
 const turn=new T.Quaternion().setFromAxisAngle(up,PI)
 const base=rest.clone().applyQuaternion(turn)
 const aim=new V(),spin=new T.Quaternion()
 const toward=new V()
 
 return function grip(body,on=true,resting=null){
    hand.visible=on
    if(!on)return
    const bones=arm.matrices.value
    hand.position.copy(tip).applyMatrix4(bones[2]).applyMatrix4(body.matrix)
    toward.copy(wrist).applyMatrix4(bones[1]).applyMatrix4(body.matrix)
    toward.sub(hand.position)
    const h=toward.length()
    toward.normalize()
    hand.quaternion.setFromUnitVectors(base,toward).multiply(turn)
    if(resting?.amount){
       // The forearm solver has already brought the wrist to the hand.
       // Transfer the palm roll without swinging that joint a second time.
       hand.quaternion.slerp(resting.rotation,resting.amount)
       aim.copy(rest).applyQuaternion(hand.quaternion)
       hand.quaternion.premultiply(spin.setFromUnitVectors(aim,toward))
    }
    // The measured palm-to-wrist distance is constant. Use the
    // same scale along every axis, including the reflected hand.
    const scale=h/radius
    hand.scale.set(scale*sign,scale,scale)
    return hand
 }
}
// A gathered cloth hangs from the waist down. The creases ease out
// before the hem. The lower part moves with the leading leg, while
// movement at the tape follows the waist. Measured against CW 1991-523.
const apronFold=`
 vec2 seatedCloth(float along,float h){
    float hide=1.-smoothstep(.254,.545,h);
    float bend=smoothstep(.055,.403,h);
    float lap=smoothstep(-.101,.112,along);
    float front=.154*hide+hide*lap*.039+.052*hide*bend;
    float drop=.181*(1.-bend)+lap*hide*.116*bend;
    return vec2(front,drop);
 }
`
function lineGown(person){
 const seam=groupAt(person)
 seam.scale.setScalar(1.65)
 const gait={value:new T.Vector2()}
 const sitting=seam.userData.sitting={value:0}
 function cloth(color){
    const m=new T.MeshStandardMaterial({color,map:texture('rough_linenDiffuse'),
       normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.53,.54),
       side:T.DoubleSide,roughness:.917,vertexColors:true})
    m.customProgramCacheKey=()=>'apron-tape'
    m.onBeforeCompile=s=>{
        s.uniforms.gait=gait
        s.uniforms.sitting=sitting
        s.vertexShader='uniform vec2 gait;uniform float sitting;\n'+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            float ease=1.-smoothstep(.047,.383,position.y);
            float leg=smoothstep(-.044,.044,position.x)*2.-1.;
            transformed.z+=ease*(gait.x*leg*.061+gait.y*.009);
            transformed.y+=ease*abs(gait.x)*.017;
            transformed.x+=.012*ease*gait.y;
            transformed.zy+=seatedCloth(position.z,position.y)*sitting;
            transformed.x*=1.+.102*sitting*smoothstep(.0,.24,.497-position.y);
        `)
        s.vertexShader=apronFold+s.vertexShader
    }
    return m
 }
 const skirt=cloth(0x495064),mantua=cloth(0x344e5e),linen=cloth(0xd1b28f),band=cloth(0xc7a17c)
 function piece(f,n,m,mat,w,d){
    const o=skin(seam,f,n,m,mat,w,d),pos=o.geometry.attributes.position
    const c=[]
    for(let k=0;k<pos.count;k++){
       const x=pos.getX(k),v=pos.getY(k),z=pos.getZ(k)
       const twist=sin(z*28+v*18+x*6)*.086+.032*sin(x*76+z*138+v*46)
       const soil=1-smooth((v-.051)/.151)
       const shadow=smooth((.534-v)/.068)+smooth((v-.533)/.034)
       const tone=.718+twist-.184*soil+.112*shadow
       c.push(tone,tone-.018*soil,tone-.061*soil)
    }
    o.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
    return o
 }
 // Only the cloth behind the cut seam shows under the arm.
 piece((u,v)=>{
    const t=u*tau
    const dart=.0027*sin(8*t+v*4.2)+.0022*cos(13*t+v*3.5)+.0016*sin(23*t-2.4*v)
    const w=.065+.009*sin(v*PI)+.005*v+dart+.0015*sin(28*v+4*t)
    return [sin(t)*w,.54+v*.227,.019+cos(t)*w*.557-.018*v]
 },96,27,mantua,.638,.35)
 function hem(theta,v){
    const angle=theta+.037*sin(theta*6+v*4.518+sin(theta*12))
    const x=sin(angle),z=cos(angle)
    const openness=.021*smooth((.187-v)/.18)+.029*(1-v)+.023*(1-smooth((v-.682)/.315))
    const a=.078+openness,b=.073+.826*openness
    const fold=.006*sin(theta*17.49-3*v)+.005*cos(theta*27+3.468*v)+.003*sin(theta*41.15-v)
    const furrow=.009*sin(13.81*theta+.739*v)+.003*sin(23*theta+v*3.117)
    const crease=.0034*sin(23*v+4.941*theta+.479*sin(12.38*theta))
    const r=(fold*(.823+.177*v)+furrow*(1.02-v*.179)+crease)*(1-.81*smooth((v-.82)/.185))
    const lip=.0039*(1-smooth(v/.017))
    return [(a+r+lip)*x,.068+.512*v+.011*sin(5.*theta+.15)*(1-v),.017+(b+.874*r+lip)*z]
 }
 piece((u,v)=>hem(tau*u,v),176,46,skirt,1.38,.717)
 piece((u,v)=>{
    const t=(u-.5)*2
    const extent=1.063+.227*(1-v)
    const angle=extent*t-.062+.036*sin(v*5+1.527)
    const body=hem(angle,v*.896+.105)
    const edge=.005*(1-smooth((1-abs(t))/.041))
    const ease=.013+.014*(1-v)
    const ripple=.004*sin(18.6*t+v*7.12)+.006*cos(t*5.7+v*2.66)-.003*cos(t*36.25-.93*v)
    const tuck=.003*smooth((v-.719)/.201)*sin(58.77*t)+.004*(1-smooth(v/.017))
    const r=(ease+ripple+tuck+edge)*(1.-.47*smooth((v-.832)/.157))
    body[0]+=r*sin(angle)
    body[1]+=.012*sin(t*5.242+.318)*(1-v)-.012*t*t*(1-v)
    body[2]+=r*cos(angle)
    return body
 },108,50,linen,1.078,.866)
 // Tape and a turned edge. Lift the centre of the tape a little to
 // follow the figure when she twists away from the door.
 piece((u,v)=>{
    const t=u*tau,flute=.0031*sin(t*4)+.0014*sin(8*t)
    const r=.00161*sin(v*8.41+1.43*sin(t*3))+.0013*sin(t*11+v*2)+.008*(1-v)-.018*smooth((v-.554)/.448)
    return [(.094+r)*sin(t),.554+.06*v+.004*cos(t+.477)+.002*sin(t*6),.018+(.084+r+flute)*cos(t)]
 },96,21,band,.75,.113)
 seam.userData.gait=gait
 return seam
}
function latchArm(lobby,person){
 const lining=lineGown(person)
 const shoulder=new V(.001,.773,-.105)
 const elbow=new V(-.008,.612,-.122)
 const wrist=new V(.036,.497,-.139)
 const palm=new V(.054,.443,-.136)
 const arm=fittedArm([shoulder,elbow,wrist,palm],new V(.32,-.94,.064),new V(-.46,-1,-.56))
 const flip=a=>new V(a.x,a.y,-a.z)
 const rightWrist=new V(.045,.489,.119),rightPalm=new V(.068,.439,.112)
 arm.other=fittedArm([flip(shoulder),flip(elbow),rightWrist,rightPalm],new V(.32,-.94,-.064),new V(-.27,-1,.54))
 const cloth={
   floor:.348,cut:.749,
   fold(x,i){
      const h=x[i+1],a=x[i],v=x[i+2]
      if(h<.056||h>.78)return
      // Keep the panel from the scan all the way to the waist.
      // Only the loose ends where the old sleeves met it fold inside.
      const bound=smooth((h-.056)/.036)*(1-smooth((h-.714)/.064))
      const underTape=1-smooth((h-.589)/.036)
      const inside=smooth((abs(v)-.078)/.019)*(1-smooth((a-.011)/.041))
      const u=.018+.019*smooth((h-.524)/.086)
      const radius=.057+.029*(1-smooth((h-.14)/.339))
      const r=hypot(a-u,v)
      const shrink=bound*clamp((r-radius)/Math.max(r,.00001))*Math.max(inside,underTape)
      x[i]+=(u-a)*shrink
      x[i]-=.024*underTape*smooth((h-.508)/.069)
      x[i+2]*=1-shrink
   },
   center(h){
      let low=clamp((.513-h)/.105),mid=clamp((.627-h)/.113)
      return [-.005+.041*mid+.032*low,-.122-.009*mid+.007*low,-.078-.024*low-.014*mid]
   },
   side(a,h,v){
      const upper=smooth((h-.566)/.176)
      if(h<.481){
         if(v>0)return h>.368&&a>.036&&a<.1&&v>.08+.014*smooth((h-.43)/.054)
         return h>.391&&a>.029&&a<.089&&v<-.108
      }
      if(abs(v)<.098-.014*upper||h>.791)return false
      let [center]=this.center(h)
      if(v>0)center+=.007
      return abs(a-center)<.034+.011*upper
   }
 }
 arm.trim=geometry=>freeCoatSleeve(geometry,false,cloth)
 arm.mask=`
   float zone=tailored;
   float lower=1.-smoothstep(.568,.661,position.y);
   float pinch=1.-smoothstep(.471,.512,position.y);
 `
 arm.key='at-the-latch'
 arm.lineCoat=s=>{
   s.uniforms.sitting=lining.userData.sitting
   s.vertexShader=apronFold+'uniform float sitting;\n'+s.vertexShader
 }
 arm.mask+=`
   transformed.xy+=seatedCloth(position.x,position.y)*sitting*(1.-zone);
   transformed.y+=.011*(1.-zone)*sitting*smoothstep(.768,.916,position.y);
   float bodice=1.-smoothstep(.65,.748,position.y);
   transformed.x-=.022*sitting*bodice*(1.-zone);
   // Ease the shoulders into the raised sleeve.
   float gather=smoothstep(.06,.124,abs(position.z))*(1.-smoothstep(.722,.802,position.y));
   float returned=smoothstep(.081,.096,abs(position.z))*(1.-smoothstep(.768,.789,position.y))*smoothstep(.699,.746,position.y);
   transformed.x-=returned*.013;
   transformed.z*=1.-.134*returned;
   transformed.z*=1.-gather*.125*(1.-zone);
 `
 const inv=new T.Matrix4(),end=new V(),axis=new V(),knob=new V()
 const load=new V(),lightSide=new V(),knuckles=new V()
 const {brass,wax,shine}=lobby
 const leftGrip=smallHand(person,arm,palm,wrist,-1),rightGrip=smallHand(person,arm.other,rightPalm,rightWrist,1)
 const sleeveL=fittedGownSleeve(person,arm,shoulder,wrist,-1)
 const sleeveR=fittedGownSleeve(person,arm.other,flip(shoulder),rightWrist,1)
 const cover=smallHand(person,arm.other,rightPalm,rightWrist,1,true)
 cover(null,false)
 arm.take=(person,latch,amount,moving,place=null)=>{
    // The handle follows the swing on a curved path. Her wrist follows
    // the handle until she has given the door enough momentum.
    const body=person.userData.gown??=person.children.find(o=>o.userData.onFit)
    const sit=place?.sit||0
    lining.userData.sitting.value=sit
    lining.position.y=.006*moving+.003*sin(time*1.7)
    lining.rotation.y=.021*moving*sin(time*4.82)
    lining.userData.gait.value.set(moving*sin(lobby.travel*6.538),moving*cos(lobby.travel*6.538))
    body.updateWorldMatrix(true,false)
    inv.copy(body.matrixWorld).invert()
    latch.getWorldPosition(knob).applyMatrix4(inv)
    end.set(.047+.041*moving+.016*sin(time*2.2),.495+.018*moving,-.152+.007*sin(time*1.95)).lerp(knob,amount)
    axis.set(.367,-.921,.012).lerp(new V(.982,-.119,.14),amount).normalize()
    end.lerp(new V(.171,.566,-.084),sit)
    axis.lerp(new V(.877,-.471,.261),sit).normalize()
    arm.pose(end,axis,.019*amount)
    // Her other hand is through the loop of a candlestick. Keep the
    // pan level in world space as she backs up and turns.
    const held=lobby.approach!=null
    // The pan lands before the fingers come out of the brass loop.
    // Give the hand its own arc back to her side.
    const age=lobby.stepIn==null?0:time-lobby.stepIn
    const home=smooth((age-3.617)/.649)
    const putDown=!held||home>.996
    const carry=held?smooth((time-lobby.approach-.11)/.706)*(1-smooth((age-4.26)/.386)):0
    const level=.599+.093*amount+.021*sin(time*2.692)*moving+.005*sin(time*1.86)
    load.set(.213-.069*amount-.018*moving,level,.141+.034*amount-.009*sin(time*2))
    brass.rotation.y=person.rotation.y+.226
    brass.position.copy(load).applyMatrix4(body.matrixWorld)
    brass.position.y-=.047
    lightSide.set(.094,0,0).applyQuaternion(brass.quaternion)
    brass.position.sub(lightSide)
    const settle=held?Math.max(home,1-smooth((time-lobby.approach-.038)/.739)):1
    brass.rotation.y+=normTurn(-.081-brass.rotation.y)*settle
    brass.position.lerp(new V(.603,.847,-.752),settle)
    brass.position.y+=.056*sin(PI*settle)
    knuckles.set(.093,.052,0).applyQuaternion(brass.quaternion).add(brass.position).applyMatrix4(inv)
    axis.set(.362,-.941,-.04).lerp(new V(.96,-.21,-.16),carry).normalize()
    end.set(.053-.079*moving,.453+.025*moving,.151+.004*sin(time)).lerp(knuckles,carry)
    const touch=place?.ease||0
    end.lerp(new V(.137,.582,.11),sit)
    const press=place?.press||0
    const rot=new T.Quaternion().setFromEuler(new T.Euler(.2975-.0355*press,1.0197+.0063*press,1.2552+.0148*press,'YXZ'))
    const facing=person.quaternion.clone().invert().multiply(rot)
    if(touch>0){
       end.lerp(place.point.clone().applyMatrix4(inv),touch)
       end.y+=.062*sin(PI*touch)
       // Aim the wrist in the direction of the forearm. The hand comes
       // to rest with the palm down, rather than closing on the table.
       axis.lerp(new V(.774,-.117,.514),touch).normalize()
    }
    const wristDir=new V(.049,-.011,.092).applyQuaternion(rot).transformDirection(inv)
    arm.other.pose(end,axis,.026*carry+.076*touch,{direction:wristDir,amount:touch,guide:new V(-.419,-.463,.928)})
    const hold=leftGrip(body),carryHand=rightGrip(body,!place?.open)
    const rest=cover(body,!!place?.open,{rotation:facing,amount:touch})
    sleeveL(body,hold)
    sleeveR(body,rest||carryHand)
    shine.position.copy(brass.position);shine.position.y+=.316
    shine.intensity=(.974-.251*amount)*(.955+.057*sin(26*time)+.041*cos(32*time))
    wax.scale.y=.921+.127*cos(23.17*time)
    wax.rotation.z=.086*cos(17.46*time)+.194*moving
    for(const shade of brass.children)if(shade.material?.transparent)shade.visible=putDown
    if(shine.position.distanceToSquared(lobby.mapAt)>.00046||!putDown&&room==='landing'&&lobby.pull!=null&&time-lobby.pull<1.627){
       R.shadowMap.needsUpdate=true
       lobby.mapAt.copy(shine.position)
    }
 }
 return arm
}
function buildLanding(env,skirting){
 const {scene,board,pot,bottle,block,candle}=env
 const hinge=groupAt(scene,-.628,0,frontSill)
 const light=new T.PointLight(0xffc483,0,3.62,1.68)
 light.position.set(.061,1.447,4.676)
 scene.add(light)
 const jamb=0x86664c,fence=0x604630
 const from=scene.children.length
 // The wall is cut clear through, with a transom beam above it.
 for(let i of [-1,1]){
    board(2.82*i,1.613,4,4.36,3.43,.109,0xcda989,'worn_plaster_wall')
    for(let k=0;k<6;k++)board(2.82*i,.09+.18*k,3.9,4.37,.175,.066,skirting)
    for(let h of [.072,1.085])board(2.82*i,h,3.851,4.37,.081,.103,skirting)
    for(let k of [1,2])board(i*2*k,1.58,3.84,.16,3.2,.18,wood)
    board(.703*i,1.114,3.967,.141,2.33,.325,jamb)
    for(let h of [3.775,4.155]){
       board(.73*i,1.147,h,.218,2.303,.057,jamb)
       board(.816*i,1.133,h+(h>4?.038:-.038),.029,2.26,.048,fence)
       board(.655*i,1.107,h+(h>4?.031:-.031),.036,2.235,.038,0x9c7b5b)
       board(.731*i,.101,h,.22,.196,.104,fence)
    }
    board(1.224*i,1.474,7.413,.136,3.089,6.894,0xbb997a,'worn_plaster_wall')
    for(let h of [.11,.861])board(i*1.134,h,7.432,.115,.07,6.91,jamb)
    for(let j=0;j<24;j++){
       board(i*1.133,.471,4.144+j*.288,.043,.751,.284,0x735740+(j%2)*0x0b0b0b)
    }
    for(let j=0;j<3;j++)board(i*1.091,1.48,4.467+j*2.48,.129,3.149,.179,wood)
 }
 board(0,2.804,4,1.344,1.205,.119,0xc4a783,'worn_plaster_wall')
 board(0,2.283,3.965,1.776,.184,.366,jamb)
 for(let h of [3.771,4.162]){
   board(0,2.319,h,1.856,.14,.069,jamb)
   board(0,2.399,h,1.968,.062,.173,fence)
 }
 board(0,.012,3.946,1.354,.036,.415,0x876749)
 for(let j=0;j<21;j++){
    board(0,-.048,4.247+.319*j,2.457,.096,.314,j%2?0x86694c:0x937549,'old_planks_02')
    if(j%4===1)board(0,2.993,4.247+.319*j,2.517,.208,.16,wood)
 }
 board(0,3.161,7.392,2.43,.157,6.879,jamb)
 board(0,1.48,10.792,2.68,3.33,.115,0xd0bba2,'worn_plaster_wall')
 // Top of the common stairs. The way home narrows as the player
 // passes the last baluster and a candle on the shelf.
 board(-.36,1.433,10.611,1.287,1.503,.078,0x281b16)
 for(let j=-2;j<=2;j++){
    for(let k=-1;k<=1;k++){
       const pane=bit(scene,cube,new T.MeshBasicMaterial({color:0x3c4d62}),-.36+.243*j,1.437+.461*k,10.56,.215,.434,.023)
       pane.castShadow=false
    }
 }
 board(-.363,.732,10.481,1.411,.089,.312,0x58412d)
 for(let j=0;j<6;j++){
    let x=-.936+.258*j
    board(x,.422,9.84,.092,.921,.082,jamb)
    bit(scene,knobShape,0x6a4630,x,.477,9.84,.072,.179,.072)
    for(let h of [.232,.692])bit(scene,coinShape,0x573a28,x,h,9.84,.065,.058,.065)
 }
 board(-.304,.936,9.84,1.593,.129,.165,0x593723)
 board(.423,.597,9.84,.181,1.21,.178,0x60422a)
 bit(scene,knobShape,0x805032,.423,1.221,9.84,.122,.124,.12)
 // Three hooks and a cloak on the inner wall.
 board(1.051,1.815,7.062,.099,.176,1.498,jamb)
 for(let v of [6.52,7.08,7.602]){
    bit(scene,coinShape,0x724a31,.919,1.822,v,.026,.243,.026).rotation.z=1.378
    bit(scene,knobShape,0x876047,.796,1.852,v,.038,.039,.041)
 }
 const cloth=new T.MeshStandardMaterial({color:0x42372c,map:texture('rough_linenDiffuse'),normalMap:texture('rough_linennor_gl'),side:T.DoubleSide})
 skin(scene,(u,v)=>{
    const h=Math.pow(v,.841),t=2*u-1
    const fold=.054*Math.sin(17*t+h*4)*(.46+.54*h)
    return [.792+fold+.217*t*t,1.86-h*1.52+.073*t-.031*cos(t*19),7.068+t*(.123+.341*h)]
 },58,32,cloth)
 block(.997,7.097,.48,.87)
 board(-.887,1.052,5.072,.461,.061,.524,jamb)
 for(let k of [4.894,5.216])board(-.986,.948,k,.086,.329,.097,jamb).rotation.z=-.817
 block(-.939,5.01,.419,.526)
 candle(-.921,1.091,5.027)
 fitWoodwork(scene,scene.children.slice(from),true)
 // Joinery on the moving door. Keep the wood coordinates on each
 // board when it turns away from the player.
 const doorTimber=(a,b,c,w,h,d,col)=>{
    let o=board(a,b,c,w,h,d,col,'old_planks_02')
    hinge.add(o);return o
 }
 for(let k=0;k<7;k++)doorTimber(.092+.179*k,1.118,0,.1782,2.157,.062,k%2?0x876347:0x906b4d)
 for(let h of [.295,1.89]){
    doorTimber(.628,h,-.063,1.229,.133,.062,0x694632)
    bit(hinge,cube,ironTone,.288,h,-.11,.558,.052,.026)
    bit(hinge,coinShape,ironTone,.011,h,-.119,.026,.182,.026)
    for(let j=0;j<7;j++){
       for(let f of [-1,1]){
          let a=.088+j*.179,b=h+.023*(j%2-.5)
          bit(hinge,knobShape,ironTone,a,b,f>0?.032:-.096,.009,.009,.007)
       }
    }
 }
 fitWoodwork(hinge,[...hinge.children],true)
 const lock=groupAt(hinge,1.107,1.042,0)
 bit(lock,cube,ironTone,0,0,.049,.081,.242,.027)
 bit(lock,cube,ironTone,.03,0,-.056,.218,.103,.043)
 for(let s of [-1,1]){
    let ring=bit(lock,coinShape,fireBrass,0,.022,.069*s,.042,.012,.042)
    ring.rotation.x=HALF
    bit(lock,coinShape,ironTone,0,.022,.088*s,.01,.052,.01).rotation.x=HALF
    bit(lock,knobShape,fireBrass,0,.022,.131*s,.038,.035,.044)
 }
 const handle=groupAt(lock,0,.022,-.147)
 const thumb=bit(lock,cube,ironTone,0,.039,.108,.024,.117,.019)
 const bolt=bit(lock,cube,ironTone,.109,.042,-.089,.167,.031,.032)
 const fist=groupAt(scene);fist.visible=false
 const cuff=makeFist(fist)
 const brass=groupAt(scene,.603,.847,-.752)
 dressCandle(brass,true)
 const wax=brass.userData.head
 const shine=new T.PointLight(0xffbb73,.818,3.885,1.682)
 shine.castShadow=true
 shine.shadow.mapSize.set(384,384)
 shine.shadow.camera.near=.137
 shine.shadow.bias=-.00049
 shine.shadow.normalBias=.0151
 scene.add(shine)
 return {hinge,light,handle,thumb,bolt,fist,cuff,brass,wax,shine,mapAt:new V(100,0,0)}
}


// Leave enough space around the bench for a person to reach the door.
// These paths are measured from the feet. Reversing the same motion on
// the way back would make Violet walk backwards through the furniture.
const toTheDoor=[[.95,-1.202],[1.418,-.729],[1.463,.692],[1.25,1.872],[.174,3.008],[.197,3.42]]
const toTheTable=[[.634,2.42],[1.318,1.596],[1.531,.463],[1.421,-.64],[.95,-1.202]]
function arriveAtHall(resume=false,pocket=false){
  enter('landing')
  const a=indoor.scene.userData.reunion,l=a.lobby
  Object.assign(l,{approach:null,crack:null,pull:null,stepIn:null,travel:0,called:false,raps:0,spoken:false,moved:false,behind:false,foot:0})
  a.drink.visible=true
  a.portrait.visible=false
  l.hinge.rotation.y=0
  l.light.intensity=0
  l.fist.visible=false
  l.thumb.rotation.x=0
  l.bolt.position.x=.109
  a.steps[0].o.position.set(.95,0,-1.202)
  a.steps[0].o.rotation.y=0
  x=.32;z=9.174;yaw=.058;pitch=-.125
  reply=1
  if(!pocket)speech(63)
  if(!resume)saveWalk(true)
}
function clearHall(u,v){
 if(room!=='landing'&&room!=='circle')return abs(v)<3.31
 // Walking through the open door is the change of scene.
 if(v< -3.3||v>9.53)return false
 if(room==='circle'&&v<3.92&&v>2.426&&abs(u+.574)<.232)return false
 if(v<=3.51)return true
 if(v<4.291&&abs(u)>.39)return false
 if(room==='landing'&&reply<4&&v<4.591)return false
 return abs(u)<.836
}
function walkHomePath(a,points,d){
 const person=a.steps[0].o
 let dx=0,dz=0
 for(let k=1;k<points.length;k++){
    let [u,v]=points[k-1]
    dx=points[k][0]-u
    dz=points[k][1]-v
    const along=hypot(dx,dz)
    if(d<=along||k===points.length-1){
       const t=clamp(d/along)
       person.position.set(u+dx*t,0,v+dz*t)
       break
    }
    d-=along
 }
 return Math.atan2(dx,dz)
}
function violetAtDoor(a,dt){
 const {lobby:l,steps}=a
 const {o,p,arm}=steps[0]
 const focus=Math.atan2(x-o.position.x,z-o.position.z)
 let grab=0,target=focus,move=0
 const ready=l.approach==null?-1:time-l.approach
 const draw=l.pull==null?-1:time-l.pull
 const returnTrip=l.stepIn==null?-1:time-l.stepIn
 const begin=o.position.clone()
 if(returnTrip>=0){
    // Turn back only as Boston actually crosses the sill.
    let t=clamp((returnTrip-.12)/3.881)
    const stretch=smooth(t)
    target=walkHomePath(a,toTheTable,stretch*4.066)
    target+=normTurn(focus-target)*smooth((t-.711)*3.38)
    if(returnTrip>=4.655){
       o.position.set(.95,0,-1.202)
       l.stepIn=null;l.approach=null;target=focus
    }
 }else if(draw>=0){
    const swing=smooth((draw-.103)/1.187)
    const gap=l.gap
    const free=smooth((draw-.025)/1.041)
    l.thumb.rotation.x=-.811*smooth(draw*7)*(1-smooth((draw-.531)*3.1))
    l.bolt.position.x=.109-.064*smooth(draw*5)*(1-smooth((draw-.682)*3.6))
    l.hinge.rotation.y=gap+(1.529-gap)*swing+.007*sin(21*draw)*smooth((draw-1.227)*11)*(1-smooth((draw-1.429)*4.3))
    l.light.intensity=.616+.989*swing
    // Release the knob before stepping clear. Let her shoulders
    // finish following the door before turning to face Boston.
    const clear=smooth((draw-.223)/.881)
    o.position.set(.436+.198*clear,0,2.782-.362*free)
    grab=1-smooth((draw-.012)/.483)
    target=-.91+normTurn(focus+.91)*smooth((draw-.182)/.741)
    if(!l.moved&&swing>.05){l.moved=true;cue('creak',.11,-.313,1.391)}
    if(!l.spoken&&swing>.436){l.spoken=true;speech(72)}
    if(draw>1.309&&l.spoken&&!listening())reply=4
 }else if(l.crack!=null){
    const finger=time-l.crack
    const tug=smooth((finger-.133)/1.687)
    const shift=smooth((finger-.061)/1.557)
    const tilt=smooth((finger-.498)/1.481)
    const breath=.012*sin(time*2.27)
    grab=1
    l.bolt.position.x=.109-.064*smooth(finger*6.07)
    l.thumb.rotation.x=-.73*smooth(finger*6.07)
    l.hinge.rotation.y=l.gap*tug
    l.light.intensity=.616*tug
    o.position.set(.197+.239*tilt+breath*tilt,0,3.42-.638*shift)
    target=.014-.924*tilt
 }else if(ready>=0){
    const progress=clamp((ready-.21)/4.072)
    const walk=progress-.082*sin(progress*tau)
    target=walkHomePath(a,toTheDoor,walk*5.264)
    target+=normTurn(.011-target)*smooth((progress-.749)*5.31)
    grab=smooth((ready-3.654)/.693)
 }
 const d=begin.distanceTo(o.position)
 l.travel+=d
 move=dt?clamp(d/dt*1.105):0
 if(d>.0001&&l.travel>=l.foot){
    l.foot=l.travel+.473
    const pan=clamp((o.position.x-x)*.223,-.64,.64)
    soundStep('floor',pan,Math.min(.74,.276+.944/(1+dist(o.position.x,o.position.z))))
 }
 o.rotation.y+=clamp(normTurn(target-o.rotation.y),-dt*2.6,dt*2.6)
 arm.take(o,l.handle,grab,move)
 p(l.travel*6.538,move,clamp(normTurn(focus-o.rotation.y)*.62,-.46,.46),roleOf(voiceId)==='violet',.026+.18*grab)
}
function doorKnock(l){
 reply=2
 l.approach=time+.292
 l.focus=new V(-.136,1.542,4.506)
 crouch=false
}
function knuckles(l){
 const t=time-l.approach+.292
 const fist=l.fist
 fist.visible=t<1.333
 if(!fist.visible)return
 const curve=smooth(Math.min(t,1.33-t)/.328)
 const lean=curve*(prefs.still?.717:1)
 const beats=[.447,.682,1.007]
 let hit=0
 for(let [i,at]of beats.entries()){
    hit=Math.max(hit,Math.max(0,1-abs(t-at)*7.74))
    if(l.raps===i&&t>=at){
      l.raps++
      rustle(942-132*i,.059,.23,0,.117)
      impact(244-.17*i,.002,.102,.132)
      impact(137+4*i,.008,.075,i===2?.282:.216)
    }
 }
 C.position.lerp(l.focus,lean)
 const q=new T.Quaternion().setFromEuler(new T.Euler(-.136,0,0,'YXZ'))
 C.quaternion.slerp(q,lean)
 const center=new V(.128-.023*hit,-.445+.346*curve+.019*hit,-.321-.117*hit)
 fist.position.copy(center).applyQuaternion(C.quaternion).add(C.position)
 const push=smooth((t-.28)/.101)*(1-smooth((t-1.103)/.141))
 fist.position.lerp(new V(-.019,1.389+.021*hit,frontSill+.193-.119*hit),push)
 fist.rotation.set(.118+.188*hit,.34-.266*hit,-2.027+.157*hit)
 const elbow=new V(.323,-.33,.03).applyQuaternion(C.quaternion).add(C.position)
 elbow.sub(fist.position).applyQuaternion(fist.quaternion.clone().invert()).sub(l.cuff.position)
 l.cuff.scale.y=clamp(elbow.length()/.485,.98,1.4)
 l.cuff.quaternion.setFromUnitVectors(up,elbow.normalize())
}
function waitOnStairs(dt){
 const a=indoor.scene.userData.reunion,l=a.lobby
 violetAtDoor(a,dt)
 for(const {o,p}of a.steps.slice(1)){
    const angle=Math.atan2(-o.position.x,4-o.position.z)
    o.rotation.y+=clamp(normTurn(angle-o.rotation.y),-dt*1.79,dt*1.79)
    p(0,0,.147*sin(time),false)
 }
 if(reply===1){
    if(!listening()&&dist(0,frontSill)<1.536)
        reach(0,1.385,frontSill+.046,.631,()=>doorKnock(l))
 }else if(reply===2){
    knuckles(l)
    let t=time-l.approach
    if(!l.called&&t>1.092){l.called=true;speech(68,71,'alive',69)}
    if(t>4.246&&l.called&&l.crack==null){
       l.gap=.791+.24*smooth((-x+.068)/.576)
       l.crack=time
       cue('latch',.285,.214,.936)
       cue('creak',.133,-.166,.826,.412)
    }
    if(l.crack!=null&&time-l.crack>1.84&&!listening()){
       reply=3;l.pull=time
    }
 }else if(reply===4&&z<frontSill-.038){
    l.stepIn=time
    enterTogether(true)
 }
}
function messageAtDoor(){
 return reply===1?'At the far end of the hall, knock on the door.':
   reply===4?'The door is open. Walk through to Violet.':'Listen for Violet.'
}

