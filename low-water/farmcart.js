
// A single-axle horse cart, open at the front. Axle, cargo and rider each
// have their own angular motion. The iron tyre rolls with the distance
// travelled by its own hub, which is shorter on the inside of a bend.
const wheelEdge=new T.MeshStandardMaterial({color:0x544c44,metalness:.472,roughness:.548,
 normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.08,.047)})
const rubbedEdge=new T.MeshStandardMaterial({color:0x969184,metalness:.673,roughness:.381})
const wheelRing=vessel([[.579,-.034],[.638,-.034],[.649,-.026],[.65,.025],[.641,.034],[.582,.034],[.579,-.034]],64)
const tyreRing=vessel([[.642,-.035],[.648,-.038],[.658,-.035],[.663,-.03],[.664,.028],[.655,.036],[.643,.034]],64)
const turnedNave=vessel([[.051,-.097],[.083,-.09],[.095,-.073],[.108,-.061],[.112,.021],[.094,.054],[.074,.066],[.074,.089],[.065,.099],[.045,.098]],26)
const handSpoke=vessel([[.027,.063],[.034,.094],[.036,.118],[.034,.144],[.026,.175],[.022,.325],[.015,.531],[.016,.583],[.012,.611]],10)
const greaseCup=vessel([[.013,.076],[.052,.077],[.065,.083],[.064,.101],[.046,.107],[.041,.119],[.016,.119]],16)
const axleBolt=new T.SphereGeometry(1,7,5)
function bolt(o,m,u,y,v,r=.009){
 return bit(o,axleBolt,m,u,y,v,r,r,r)
}
function handWheel(dray,s){
 const o=groupAt(dray.shaft,.706*s,0,0)
 const {rim,oak,trim}=dray
 const disc=(k,m)=>bit(o,k,m,0,0,0,1,1,1).rotation.z=-HALF*s
 disc(wheelRing,rim);disc(tyreRing,wheelEdge)
 disc(turnedNave,oak);disc(greaseCup,wheelEdge)
 for(let i=0;i<14;i++){
    const a=i*tau/14
    const bar=bit(o,handSpoke,i%3?rim:trim,s*.022,0,0,1,1,.848)
    bar.rotation.set(a,0,s*.034)
    bolt(o,wheelEdge,s*.033,.605*cos(a),.605*sin(a),.009)
    if(i%2)bolt(o,rubbedEdge,s*.049,.607*cos(a),.607*sin(a),.008)
 }
 bit(o,coinShape,wheelEdge,0,0,0,.096,.145,.096).rotation.z=HALF
 bit(o,coinShape,rubbedEdge,s*.116,0,0,.028,.044,.028).rotation.z=HALF
 bit(o,cube,wheelEdge,s*.128,.015,0,.016,.089,.013).rotation.x=.29
 for(let m of [rim,oak,trim,wheelEdge,rubbedEdge])joinByMaterial(o,m)
 dray.turns.push({o,s})
}
// Gaps between the boards let a thin strip of light through the bed.
function boxBed(dray){
 const o=groupAt(dray.shaft)
 const {rim,oak,trim,end,side}=dray
 const metal=wheelEdge,iron=rubbedEdge
 function wood(m,u,y,v,w,t,l){
    return bit(o,cube,m,u,y,v,w,t,l)
 }
 for(let n=0;n<9;n++){
    const y=.126+sin(n*3.91)*.004,u=(n-4)*.127
    wood(n%3===1?end:oak,u,y,.038,.124,.054,2.033)
    for(let v of [-.854,-.184,.582,.97])bolt(o,metal,u-.034,y+.027,v,.011)
 }
 for(let n=0;n<4;n++)wood(n%2?end:rim,0,.052,[-.865,-.173,.588,.969][n],1.212,.092,.116)
 for(let s of [-1,1]){
    for(let k=0;k<3;k++){
       const a=wood(k===2?side:k===1?trim:rim,(.578+.016*k)*s,.212+k*.141,.062,.036,.138,2.087)
       a.rotation.z=-.109*s
       for(let v of [-.925,-.381,.284,.946]){
          const x=(.625+k*.016)*s
          bolt(o,metal,x,.194+k*.141,v,.012)
          bolt(o,metal,x,.252+k*.141,v,.012)
          if(k===2){
             wood(v===-.381?metal:oak,.618*s,.307,v,.04,s>0&&v===-.925?.523:.606,.071).rotation.z=-.109*s
             if(s<0||v!==-.925&&v!==-.381)wood(metal,.654*s,.584,v,.046,.031,.078)
          }
       }
    }
    wood(trim,s*.601,.561,.047,.072,.046,2.132)
    wood(end,s*.502,-.113,-.386,.087,.113,2.453)
    wood(iron,s*.488,-.04,-.102,.102,.218,.046)
    wood(rim,s*.462,.293,-.704,.065,.273,.08)
    wood(iron,s*.566,.118,-.769,.054,.607,.044)
    wood(iron,s*.562,-.174,-1.182,.042,.068,.892)
    // Hand rail and the iron strap that holds the step.
    wood(trim,s*.561,.283,-1.214,.067,.531,.064)
    wood(iron,s*.561,.547,-1.214,.08,.042,.076)
    wood(rim,s*.561,.512,-1.086,.068,.072,.267)
    for(let j of [-1,1])bolt(o,iron,s*.564,.546,-1.073+j*.062,.014)
    if(s<0)spoolCable(o,[[s*.601,.553,-.452],[s*.616,.683,-.469],[s*.619,.697,-.711],[s*.607,.678,-.915],[s*.604,.532,-.945]],.014,metal,21)
    else for(let v of [-.932,-.569]){
       wood(oak,.656,.503,v,.146,.063,.044).rotation.z=.37
       bolt(o,iron,.652,.578,v,.012)
    }
    const step=groupAt(dray.shaft,s*.562,.066,-.77)
    dray.steps.push(step)
    for(let k of [-1,1]){
       spoolCable(step,[[0,0,0],[s*.082,-.183,-.067],[s*.121,-.303,-.106+k*.057],[s*.169,-.328,-.286+.128*k]],.017,metal)
       bolt(step,iron,s*.18,-.312,-.286+.148*k,.009)
    }
    bit(step,cube,oak,s*.175,-.338,-.28,.146,.049,.362)
    joinByMaterial(step,metal);joinByMaterial(step,iron)
    wood(iron,s*.562,-.006,.984,.033,.173,.044)
    bit(o,new T.TorusGeometry(.041,.0082,6,15),metal,s*.648,.354,1.118,1,1,1)
 }
 if(!dray.baggage)for(let k=0;k<3;k++){
    wood(k%2?side:trim,0,.211+.137*k,1.087,1.139+k*.036,.135,.049)
    for(let s of [-1,1])bolt(o,metal,s*.492,.189+.137*k,1.116,.0121)
 }
 if(!dray.baggage)wood(oak,0,.561,1.081,1.328,.045,.079)
 wood(iron,0,.068,-1.203,1.121,.061,.287)
 for(let s of [-1,1])wood(iron,.481*s,-.024,-1.239,.032,.204,.097)
 for(let k=0;k<12;k++)wood(metal,(k-5.5)*.084,.100,-1.203,.026,.009,.231)
 wood(oak,0,.037,-.991,1.135,.162,.051)
 wood(rim,0,.426,-.417,1.182,.071,.064)
 for(let i=0;i<3;i++)wood(i===2?oak:trim,0,.487,-.898+i*.158,1.179,.066,.152)
 // The break in the step is in the wood, even before the driver points it out.
 wood(iron,0,0,0,1.394,.114,.109)
 for(let m of [end,oak,rim,trim,metal,iron,side])joinByMaterial(o,m)
 softSpot(dray.root,0,.082,3.343,4.739,.042,.92)
 for(let s of [-1,1])softSpot(dray.root,s*.705,.023,.544,.977,.041,.91)
}


// A padded collar and the two hames transfer draft from the shoulders.
// The shafts end near the shoulder and the breeching turns round the rump.
const drayLength=2.831
const traceRing=new T.TorusGeometry(.041,.006,6,15)
function hitchCart(dray){
 const p=dray.mare=groupAt(dray.root,0,0,-drayLength)
 const h=dray.neck=groupAt(p,0,1.327,-.362)
 const horse=groupAt(p)
 const nod=dray.nod={value:new T.Vector2()}
 dray.hooves=animateFigure(horse,'mare',{h:1.922,bridle:nod,tint:dray.west?0xb49080:0xffffff})
 horse.rotation.y=PI
 const reins=dray.reins=[]
 const gear=groupAt(p)
 const oak=dray.oak,hide=stirrupLeather,back=saddleHide,iron=wheelEdge,glint=rubbedEdge
 function hitch(u,y,v,t=1){
    const o=bit(gear,traceRing,glint,u,y,v,t,t,t)
    o.rotation.y=HALF
    return o
 }
 for(let a of [-1,1]){
    const half=(d,y,z)=>[a*d,y,z]
    const w=[half(.501,.55,1.96),half(.422,.779,.763),half(.389,.907,-.147),half(.374,.964,-.537)]
    // Draw bars follow the curve of the flank.
    spoolCable(gear,w,.035,oak)
    spoolCable(gear,[w[2],w[3]],.0377,iron,4)
    spoolCable(gear,[half(.46,.747,1.863),half(.391,.792,.452),half(.291,1.018,-.314)],.019,hide)
    spoolCable(gear,[half(.419,.733,1.693),half(.364,.803,.476),half(.348,.998,-.316)],.018,back)
    for(let k of [0,1]){
       const r=k*.014
       spoolCable(gear,[[0,1.49,.008],half(.229,1.377,.003),half(.346,1.159,.012),
         half(.341,1.02,.012),half(.308,.887,.026),half(.153,.803,.055),[0,.789,.053]].map(([x,y,z])=>[x,y,z+r*1.94]),.019,hide,23)
       const c=k?.029:0
       spoolCable(gear,[half(.061,1.548,-.278+c),half(.172,1.504,-.317+c),half(.239,1.388,-.377+c),
          half(.313,1.16,-.479+c),half(.291,.947,-.551+c),half(.183,.855,-.563+c),[0,.813,-.549+c]],k?.038:.046,k?hide:back,26)
    }
    spoolCable(gear,[half(.113,1.593,-.256),half(.217,1.458,-.298),half(.329,1.196,-.409),
      half(.369,1.044,-.445),half(.257,.881,-.512),half(.086,.812,-.513)],.02,iron)
    bolt(gear,glint,a*.111,1.596,-.252,.03)
    bolt(gear,iron,a*.125,1.578,-.258,.034)
    for(let i of [-1,1])spoolCable(gear,[half(.421,.791,.417),half(.336,1.092,.435),half(.287,1.287,.342),
       half(.136,1.417,.291),[0,1.46,.271]].map(([x,y,z])=>[x,y,z+.01*i]),.012,hide)
    // A band broad enough for the mare to take the weight on a slope.
    for(let k=0;k<3;k++)spoolCable(gear,[half(.387,.907,-.021),half(.359,1.07,.34),
      half(.284,1.087,.661),half(.23,1.046,.788),[0,1.036,.825]].map(([x,y,z])=>[x,y+.017*k,z]),.015,hide)
    spoolCable(gear,[half(.33,1.265,-.006),half(.382,.882,.013),half(.412,.846,.013),half(.448,.923,.013),half(.326,1.182,.021)],.015,hide)
    hitch(a*.393,.854,.402,.747)
    hitch(a*.349,1.232,-.424,.777)
    hitch(a*.349,1.042,-.441)
    hitch(a*.363,1.212,.03,.89)
    const hook=a===1?.145:-.035
    bit(h,traceRing,glint,hook,.028,-.799,.72,.72,.72).rotation.y=HALF
    let x0=a*.136-.296
    const guide=spoolCable(dray.shaft,[[x0,.984,-1.123],[x0,.981,-1.339],[a*.253-.109,.914,-2.011],
      [a*.314-.011,.823,-2.498],[a*.342,.725,-2.859],[a*.335,.685,-3.246],[a*.236,.683,-3.653],[hook,.692,-3.991]],
      .0093,hide,34)
    guide.castShadow=false
    const pos=guide.geometry.attributes.position
    reins.push({pos,hold:new Float32Array(pos.array),a,x0,guide})
 }
 for(let m of [hide,back,iron,glint,oak])joinByMaterial(gear,m)
}
function seatCarter(dray){
 const name=dray.west?'will':'gideon',h=dray.west?1.759:1.82
 const rider=dray.driver=groupAt(dray.shaft,-.31,.146,-.682)
 const rig=dray.rig=movementRig(name,h)
 const tint=dray.baggage?0x507752:dray.west?0x466483:0xab7564
 dray.pace=animateFigure(rider,name,{h,seat:true,tint,gear:rig})
 dray.h=h
 rider.rotation.y=PI
 // Driver is on a bench above the axle. The shade follows his heels on
 // the step, not the floor of the cart.
 rider.children.find(o=>o.isMesh&&o.material.transparent).visible=false
 dray.speaker=dray.baggage?{role:'driver'}:{role:dray.west?'lem':'samuel',tag:dray.west?'Lem':'Samuel'}
}
function setCarterPose(dray){
 const {speed,rig,driver,pace,h,gait,west,broken}=dray
 const moving=clamp(speed/3.72),jolt=moving*.022*sin(gait*2+.973)
 driver.position.y=.146+jolt
 let greeting=dray===activity?.cart||dray.waved>time
 const talk=activeFace?.role===dray.speaker.role
 const chatting=activity?.cart===dray&&(talk||currentTalker===dray.speaker&&listening()||time<dray.waved+1.774)
 let look=greeting?(chatting?-.933:moving?-.261:-.741):0
 if(!activity&&greeting)look=normTurn(Math.atan2(x-dray.u,z-dray.v)-dray.yaw-PI)
 if(dray.glance!=null)look=dray.glance
 if(speed>1.03)look*=chatting?.843+.231*sin(time*1.674):.612+.372*sin(time*1.464)
 const elapsed=clamp(time-(dray.lastFrame||0),0,.2)
 dray.lastFrame=time
 dray.look=(dray.look||0)+(1-Math.exp(-elapsed*5.621))*(clamp(look,-1.013,1.013)-(dray.look||0))
 look=dray.look
 const bob=moving*.049*cos(gait*2+.136)+.009*sin(time*2.431)
 const turn=dray.bend*.156+.031*cos(time*1.746)
 dray.nod.value.set(bob,turn);dray.neck.rotation.set(bob,turn,0)
 dray.hooves(gait,moving,0,0)
 pace(0,0,look,talk,.39+.169*moving+.119*sin(time*1.415))
 const breath=.0085*cos(time*2.71)
 for(let {pos,hold,a,x0} of dray.reins){
    let tug=clamp(-dray.brake*.18)+.12
    let pull=.036*sin(gait*2+.584)*moving+.081*dray.bend*a+tug*.041
    let up=.017*sin(time*2.591+a*2.39)+jolt+tug*.073
    const P=new V(driver.position.x-x0,.984+up-driver.position.y+h*.199,.441-pull)
    rig.grip(a<0?0:1,P,1,.84,-.207,.159)
    for(let i=0;i<pos.count;i++){
       const u=hold[i*3],v=hold[i*3+1],z=hold[i*3+2]
       const along=smooth((-z-1.144)*.55),bit=smooth((-z-3.292)*1.35)
       pos.setXYZ(i,u-bit*.811*turn,v+up*(1-along)+bit*.793*bob+breath*sin(4*z+gait)*moving,z+(1-along)*pull)
    }
    pos.needsUpdate=true
 }
}
function freightSeat(west,baggage=false){
 const old=seed
 seed=west?35921:851
 const root=groupAt(S),shaft=groupAt(root,0,.664,0)
 const dray={root,shaft,west,baggage,turns:[],steps:[],speed:0,brake:0,gait:0,bend:0,
  oak:paintedPlank(0x9c6846),end:paintedPlank(0x96592f),trim:paintedPlank(0xc29967),
  rim:paintedPlank(baggage?0x664727:west?0x4d6d6b:0x7d3726),side:paintedPlank(baggage?0x736849:west?0x46656a:0x854131)}
 root.visible=false
 boxBed(dray)
 handWheel(dray,-1);handWheel(dray,1)
 hitchCart(dray);seatCarter(dray)
 if(!baggage)ropeMarks(dray)
 movingShadows(root)
 seed=old
 return dray
}

