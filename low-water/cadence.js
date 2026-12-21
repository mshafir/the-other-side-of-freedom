// A small party coming through Brunswick. The tune is ours. The common
// step in Steuben's manual is two feet, about seventy-five to the minute.
const commonPace=.6096,stepTime=.8
const fieldDrill=(()=>{
 // Sixteenth notes. Grace notes land just before the other hand.
 const bars=[
  [0,3,4,6,8,10,11,12,13.5,14,14.5,15,15.5],
  [0,2,4,5,6,8,11,12],
  [0,2,3,4,6,8,10,12,13,14,15],
  [0,3,4,6,8,9,9.5,10,10.5,11,11.5,12]
 ]
 const beats=[]
 for(let i=0;i<4;i++)for(let n of bars[i]){
   let side=beats.length%2
   const loud=n%4===0
   if(loud&&n!==8)beats.push({at:i*16+n-.143,hand:1-side,strength:.229})
   beats.push({at:i*16+n,hand:side,strength:loud?1:n%1===0?.553:.345})
 }
 function swing(t,hand){
   const cursor=t*5%64
   let level=0
   for(let b of beats){
     if(hand!==b.hand)continue
     const delta=(cursor-b.at+96)%64-32
     const up=delta<0?.482:.637
     const low=Math.min(1,abs(delta)/up)
     level=Math.max(level,(1-low*low)*Math.pow(b.strength,.396))
   }
   return level
 }
 function sound(band,dt){
    const t=band.t,from=t-dt
    if(!audio||SIMULATION||muted||!dt)return
    let near=dist(band.x,band.z)
    if(near>99)return
    const pan=soundPlace(band.x,band.z),gain=(1-smooth((near-7)/89))/(1+.049*near)*(listening()?.41:1)
    const at=(from*5+64)%64
    for(let beat of beats){
       const ds=(beat.at-at+64)%64
       if(ds>=dt*5)continue
       const vol=.355*gain*beat.strength*(.89+.11*Math.random())
       cue('parade'+((beat.hand+(Math.random()<.24?1:0))%3),vol,pan,.949+.046*Math.random(),.013)
    }
    const n=Math.floor(t/3.2)
    if(n!==Math.floor(from/3.2)&&n%10<8){
       cue('whistleAir'+n%10,.0194*gain,pan,1)
    }
    if(Math.floor(t/stepTime)!==Math.floor(from/stepTime)){
       for(let i=0;i<3;i++)cue(alternateCue('tread',4),.132*gain,pan,.75+.04*i,i*.063+.021*Math.random())
    }
 }
 return {swing,sound}
})()

function satchelCanvas(c){
 return new T.MeshStandardMaterial({color:c,roughness:.898,map:texture('rough_linenDiffuse'),
       normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.558,.87)})
}
function strapAcross(g,knots,width,thick,mat){
 const curve=new T.CatmullRomCurve3(knots.map(p=>new V(...p)))
 let pos=[],uv=[],index=[]
 for(let i=0;i<=42;i++){
    const t=i/42,O=curve.getPoint(t),a=curve.getTangent(t)
    const b=new V(a.y,-a.x,0)
    if(b.length()<.052)b.set(1,0,0)
    else b.normalize()
    if(b.x<0)b.negate()
    const c=b.clone().cross(a).normalize()
    for(let v of [0,1,2,3]){
       const point=O.clone().addScaledVector(b,v===1||v===2?width*.5:-width*.5)
         .addScaledVector(c,v<2?-thick*.5:thick*.5)
       pos.push(...point.toArray());uv.push(v===1||v===2?1:0,t)
       if(i){let u=(i-1)*4+v,k=(i-1)*4+(v+1)%4;index.push(u,k,u+4,k,k+4,u+4)}
    }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index);geo.computeVertexNormals()
 mat.side=T.DoubleSide
 return bit(g,geo,mat,0,0,0,1,1,1)
}
function onCampaign(g,h,c,i=0){
 const web=satchelCanvas(i%2?0xc6b086:0xa98d60)
 const pack=groupAt(g,0,h*.627,-.19)
 for(let s of [-1,1])strapAcross(g,[
   [s*.16,h*.598,-.137],[s*.177,h*.606,.091],[s*.142,h*.727,.137],
   [s*.14,h*.774,.047],[s*.14,h*.76,-.084],[s*.145,h*.703,-.156]],.048,.009,web)
 const hide=satchelCanvas(0x5a3c26),cloth=satchelCanvas(c)
 bit(pack,new RoundedBoxGeometry(.383,.383,.178,4,.043),cloth,0,0,0,1,1,1)
 bit(pack,new RoundedBoxGeometry(.393,.167,.051,4,.021),cloth,0,.074,-.09,1,1,1)
 const wool=satchelCanvas(i%2===1?0x95847a:0x797257)
 bit(pack,coinShape,wool,0,.24,0,.068,.52,.068).rotation.z=HALF
 for(let side of [-1,1]){
   bit(pack,cube,hide,side*.123,-.009,-.1,.037,.287,.033)
   bit(pack,cube,wheelEdge,side*.123,-.021,-.122,.054,.031,.009)
   spoolCable(pack,[[side*.125,-.03,-.119],[side*.124,.175,-.099],[side*.124,.296,-.041],
       [side*.124,.284,.054],[side*.143,.154,.072]],.012,hide)
 }
 for(let m of [hide,cloth,wheelEdge])joinByMaterial(pack,m)
 joinByMaterial(g,web)
 movingShadows(pack)
 return pack
}
function ropeDrum(b){
 const {group:g,h}=b
 const flaps=cutDrummerCoat(g,h)
 const load=groupAt(g,0,.835,.397)
 const drum=groupAt(load)
 drum.rotation.set(-.122,.014,.133)
 const red=paintedPlank(0xa7361a),maple=paintedPlank(0xbd8554)
 const ropeMat=satchelCanvas(0xd3c6a2),tab=satchelCanvas(0x74472c)
 const skin=new T.MeshStandardMaterial({color:0xd3c39c,roughness:.674,map:texture('rough_linenDiffuse')})
 const cotton=satchelCanvas(0xddcca5)
 strapAcross(g,[[-.123,.991,.272],[-.118,1.118,.19],[.075,h*.727,.151],[.149,h*.785,.03],
    [.15,h*.751,-.099],[.04,h*.654,-.141],[-.164,h*.591,-.121],[-.238,h*.553,.044],[-.203,.931,.339]],.075,.007,cotton)
 bit(drum,coinShape,maple,0,0,0,.213,.397,.213)
 for(let s of [-1,1]){
   bit(drum,coinShape,skin,0,.199*s,0,.215,.008,.215)
   bit(drum,vessel([[.207,-.019],[.225,-.018],[.226,.019],[.207,.02],[.207,-.019]],56),red,
       0,s*.189,0,1,1,1)
   bit(drum,new T.TorusGeometry(.225,.0024,6,56),cotton,0,.194*s,0,1,1,1).rotation.x=HALF
 }
 for(let i=0;i<12;i++){
    const a=i*tau/12,ap=a+PI/12
    const x1=sin(a)*.225,z1=cos(a)*.225
    for(let side of [-1,1]){
       const w=a+side*PI/12
       threadLine(drum,x1,-.182,z1,.226*sin(w),.183,.226*cos(w),.0049,ropeMat)
    }
    const tab1=bit(drum,new RoundedBoxGeometry(.058,.053,.018,2,.005),tab,.224*sin(a),-.089,.224*cos(a),1,1,1)
    tab1.rotation.y=a
    bolt(drum,wheelEdge,x1*1.038,-.089,z1*1.038,.0054)
    bolt(drum,wheelEdge,sin(ap)*.226,.179,cos(ap)*.226,.0057)
 }
 for(let v of [-.01,0,.01])threadLine(drum,-.225,-.206,v,.225,-.206,v,.0017,ropeMat)
 for(let m of [skin,cotton,red,ropeMat,tab,wheelEdge])joinByMaterial(drum,m)
 const stickGeo=vessel([[.001,-.091],[.012,-.089],[.012,.045],[.0089,.166],[.005,.275],[.009,.283],[.009,.308],[.003,.312]],11)
 const tools=[-1,1].map(s=>bit(load,stickGeo,maple,0,0,0,1,1,1))
 movingShadows(load)
 const butt=new V(),contact=new V(),arm=new V(),axis=new V()
 const wield=[stickHand(g,-1,h),stickHand(g,1,h)]
 return function(t,beat,scale){
    const heel=sin(beat)
    flaps(heel)
    load.position.set(.036+.008*heel,.838+.013*abs(heel),.428+.013*sin(beat+.746))
    load.rotation.z=.057*heel
    for(let i=0;i<2;i++){
       const s=i?1:-1,r=tools[i],a=fieldDrill.swing(t,i)
       const y=.283+.03*s+.038*(1-a)
       butt.set(s*.23,y,-.144)
       contact.set(.073*s,.214+.011*s+.226*(1-a),.015)
       contact.sub(butt).normalize()
       r.position.copy(butt)
       r.quaternion.setFromUnitVectors(up,contact)
       arm.copy(butt).applyQuaternion(load.quaternion).add(load.position)
       axis.copy(contact).applyQuaternion(load.quaternion)
       wield[i](arm,axis,heel)
    }
 }
}
function woodenFife(b){
 const {group:g,h,rig}=b
 const fif=groupAt(g)
 const ebony=paintedPlank(0x492719)
 const band=new T.MeshStandardMaterial({color:0xc7ad70,roughness:.414,metalness:.422})
 const end=vessel([[.006,-.343],[.011,-.342],[.011,.082],[.006,.082],[.006,-.343]],16)
 bit(fif,end,ebony,0,0,0,1,1,1).rotation.z=-HALF
 for(let u of [-.33,.068])bit(fif,coinShape,band,u,0,0,.0113,.019,.0113).rotation.z=-HALF
 for(let u of [-.28,-.25,-.222,-.194,-.166,-.138,0])bolt(fif,wheelEdge,u,.009,.003,.0035)
 joinByMaterial(fif,band);joinByMaterial(fif,wheelEdge)
 movingShadows(fif)
 const L=new V(),R=new V()
 return function(t,step){
    const idle=t%32,low=smooth((idle-25.31)/.564)*(1-smooth((idle-31.315)/.568))
    const a=sin(step)
    fif.position.set(.002-.004*a,(.867-.166*low)*h+.016*abs(a),.141+.164*low)
    fif.rotation.set(.05,.518-.228*low,.116+.057*low+.012*sin(t*8.3),'YXZ')
    L.set(-.119,-.004,.013).applyQuaternion(fif.quaternion).add(fif.position)
    R.set(-.251,-.008,.003).applyQuaternion(fif.quaternion).add(fif.position)
    rig.grip(0,L,1,.133,.586,1.)
    rig.grip(1,R,1,.226,.854,-.316)
 }
}

// In 1779 the specified coat for Jersey and New York was blue with buff
// facings. Reverse that scheme on the drummer. The men behind have a mix
// of issued clothes and what they would have worn at home.
function campaignCloth(g,mode){
 if(mode==='rounds')return watchClothes(g,false)
 const buff=mode==='buff-coat',stain=mode==='foot-stain'
 g.vertexShader='varying vec3 fieldFit;\n'+g.vertexShader.replace('#include <project_vertex>',`
    fieldFit=position;
    ${buff||mode==='gaol-coat'?`
       // Tuck the arms of the standing scan into the sides of the coat.
       // The two articulated sleeves are placed on separate shoulders.
       float bind=smoothstep(.348,.413,position.y)*(1.-smoothstep(.669,.816,position.y));
       float wide=.097+.034*(1.-smoothstep(.37,.63,position.y))+.016*smoothstep(.621,.775,position.y);
       float taperF=sqrt(max(.1,1.-position.x*position.x*63.));
       float edgeF=wide*taperF;
       float Z=abs(position.z);
       float widthF=min(Z,edgeF-(Z-edgeF)*.49);
       transformed.x-=bind*smoothstep(.088,.123,Z)*.21*position.x;
       transformed.z+=sign(position.z)*bind*(widthF-Z);
    `:''}
    #include <project_vertex>
 `)
 if(mode==='gaol-coat'){
    g.fragmentShader='varying vec3 fieldFit;\n'+g.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       float handG=smoothstep(.102,.124,abs(fieldFit.z))*smoothstep(.348,.393,fieldFit.y)*(1.-smoothstep(.491,.552,fieldFit.y));
       vec3 woolG=vec3(.018,.025,.037)*(.76+.26*sin(153.*fieldFit.y));
       diffuseColor.rgb=mix(diffuseColor.rgb,woolG,handG);
    `)
    return
 }
 g.fragmentShader='varying vec3 fieldFit;\n'+g.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float u=abs(fieldFit.z),v=fieldFit.y,w=fieldFit.x;
   ${stain?`
     vec2 onCloth=vec2((v-.093)/.046,(fieldFit.z-.049)/.064);
     float march_edge=.968+.181*sin(462.*v+sin(w*781.))+.113*cos(w*216.);
     float march_spot=(1.-smoothstep(.13,march_edge,length(onCloth)))*(1.-smoothstep(.003,.051,w));
     diffuseColor.rgb*=mix(vec3(1.),vec3(.37,.113,.087),march_spot);
   `:`
     vec3 march_rgb=diffuseColor.rgb;
     float march_base=max(.007,dot(march_rgb,vec3(.24,.59,.17)));
     float march_blue=smoothstep(.0,.014,march_rgb.b-march_rgb.r);
     float march_body=smoothstep(.227,.336,v)*(1.-smoothstep(.763,.824,v));
     float march_edge=1.-smoothstep(.003,.021,abs(u-(.022+.33*(v-.614))));
     float march_lapel=march_edge*smoothstep(.545,.643,v)*smoothstep(.037,.079,w);
     float march_dark=march_body*smoothstep(.089,.138,u);
     float march_trim=max(march_lapel,smoothstep(.748,.766,v)*smoothstep(.041,.087,w));
     vec3 march_wool=mix(${buff?'vec3(.64,.378,.147),vec3(.025,.064,.127)':'vec3(.027,.057,.088),vec3(.732,.463,.211)'},march_trim);
     float march_stock=mix(.0,1.,smoothstep(.242,.421,v));
     float march_tone=${buff?'clamp(pow(march_base*24.,.739),.214,1.583)':'clamp(pow(march_base*21.,.756),.153,1.457)'};
     float march_recolor=march_body*max(march_blue,${buff?'march_dark':'march_lapel'});
     diffuseColor.rgb=mix(march_rgb,march_wool*march_tone,march_recolor);
   `}
 `)
}
function stickHand(g,s,h,coat=0xe0b072,model='grip'){
 const cloth=foldedSleeve(g,coat)
 const grip=groupAt(g)
 grip.userData.skinTone=new T.Color(2.864,3.567,3.96)
 makeFist(grip,model).visible=false
 grip.scale.set(s*.992,.979,.973)
 const top=new V(),wrist=new V(),elbow=new V(),zDir=new V(),xDir=new V(),axis=new V(),pole=new V()
 const basis=new T.Matrix4()
 const side=new V(.049*s,-.011,.092)
 const correct=new T.Quaternion().setFromAxisAngle(up,-s*Math.atan2(.049,.092))
 return (at,rod,bob,wristDir=null)=>{
    top.set(s*.211,h*.744+.012*abs(bob),.011)
    grip.position.copy(at)
    if(wristDir)zDir.copy(wristDir)
    else zDir.set(s*.147,-.067,-.294)
    zDir.addScaledVector(rod,-zDir.dot(rod)).normalize()
    xDir.crossVectors(rod,zDir).normalize()
    basis.makeBasis(xDir,rod,zDir)
    grip.quaternion.setFromRotationMatrix(basis).multiply(correct)
    wrist.copy(side).applyQuaternion(grip.quaternion).add(at)
    axis.subVectors(wrist,top)
    let distance=Math.max(.001,axis.length())
    axis.divideScalar(distance)
    pole.set(s*.596,-1,-.324)
    pole.addScaledVector(axis,-pole.dot(axis)).normalize()
    let length=Math.max(.291,distance*.51)
    elbow.copy(top).addScaledVector(axis,distance*.52).addScaledVector(pole,Math.sqrt(Math.max(.002,length*length-distance*distance*.25)))
    cloth({top,elbow,wrist})
 }
}

// The old arms were part of the same surface as the tails. New side panels
// cover the two openings they leave below the seam, ending just at the hip.
function cutDrummerCoat(g,h){
 const wool=satchelCanvas(0xeab16f),flap=satchelCanvas(0xc89560),seam=satchelCanvas(0xb18657)
 const tape=satchelCanvas(0x243951),ivory=satchelCanvas(0xf6e9c8)
 const skirts=[]
 wool.side=flap.side=T.DoubleSide
 for(let s of [-1,1]){
    const root=groupAt(g)
    skirts.push(root)
    function shape(a,t,e=0){
       const range=.791+1.707*a
       const fold=.009*sin(4*range+.31*t)+.021*sin(13*range+t)+.016*cos(23*range-.51*t)
       const pleat=1+fold*(1-.87*t)
       const b=.158-.041*t+.0038*sin(4*t+1.26)
       const tail=smooth(t/.28)*(1-smooth((t-.79)/.21))
       const w=(b*pleat+.004-.021*(1-tail)+e)
       const y=.312+.287*t-.023*cos(3.87*a)*(1-t)
       const z=.008-.012*t+(.108-.016*t+e)*cos(range)*pleat
       return [s*w*h*sin(range),y*h,z*h]
    }
    skin(root,shape,34,22,wool,.637,.928)
    skin(root,(u,v)=>shape(.047+u*.576,.518+.132*v-.037*sin(u*5.812+.191)*(1-v),.009),24,10,flap,.273,.131)
    for(let m of [0,.989]){
       const points=Array.from({length:12},(_,k)=>shape(m,k/11,.002))
       spoolCable(root,points,.002,flap)
    }
    spoolCable(root,Array.from({length:11},(_,k)=>shape(.047+k*.0576,.52-.037*sin(k*.5812+.191),.011)),.003,seam)
    for(let u of [.116,.312,.548]){
       const v=shape(u,.566,.013)
       bit(root,coinShape,wheelEdge,...v,.008,.003,.008).rotation.z=HALF
    }
    const epaulette=groupAt(g,s*.203,.778*h,-.006)
    epaulette.rotation.z=-s*.34
    const strip=new RoundedBoxGeometry(.129,.018,.066,2,.007)
    bit(epaulette,strip,tape,0,0,0,1,1,1)
    for(let w of [-.024,.024])bit(epaulette,cube,ivory,0,.009,w,.114,.002,.004)
    bolt(epaulette,rubbedEdge,-s*.042,.012,0,.009)
    for(let i=0;i<12;i++)bit(epaulette,rigSpar,tape,s*.061,-.012+.0017*cos(i*1.674),-.032+i*.0059,.003,.031,.003)
    for(let m of [wheelEdge,flap])joinByMaterial(root,m)
    joinByMaterial(epaulette,tape)
 }
 return heel=>skirts.forEach((sk,i)=>{
    sk.position.y=.015*abs(heel)
    sk.position.z=(i?-.017:.017)*heel
 })
}
