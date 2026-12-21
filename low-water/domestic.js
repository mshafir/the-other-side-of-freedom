// Reusable fittings for the houses, workrooms and New York interiors. Batch
// stationary joinery by timber rather than by board. Cut UVs by the foot so
// floorboards don't show the same entire picture on every short end.
import {mergeGeometries as joinGeometry} from 'three/addons/utils/BufferGeometryUtils.js'
function fitWoodwork(scene,subset,dark){
 const cuts=new Map()
 let k=0
 for(let o of subset){
   let key=o.userData.stock
   if(!key||o.parent!==scene)continue
   o.updateMatrix()
   const g=cube.clone(),uv=g.attributes.uv,pos=g.attributes.position,n=g.attributes.normal
   const stain=new Float32Array(pos.count*3),tone=o.material.color
   const scale=o.scale
   const along=Math.max(scale.x,scale.z)
   const plain=key==='dirt_floor'||key==='rock_face_03'||key==='rustic_stone_wall'||key==='worn_plaster_wall'||key==='brick_wall_04'
   const horizontal=scale.y<along
   const unit=key==='brick_wall_04'?1.46:key==='rustic_stone_wall'?1.87:plain?2.9:3.54
   let phase=.44+.4*sin(13.971*k),cross=.5+.425*cos(6.955*k)
   for(let i=0;i<pos.count;i++){
     const a=pos.getX(i)*scale.x,b=pos.getZ(i)*scale.z,h=pos.getY(i)*scale.y
     const wall=abs(n.getY(i))<.7,front=abs(n.getZ(i))>.7
     let u=front?a:wall?b:a,v=wall?h:b
     if(!plain&&(!horizontal&&wall||!wall&&scale.z>scale.x))[u,v]=[v,-u]
     if(key==='old_planks_02'||key==='weathered_planks'){
       const bands=key==='old_planks_02'?7:9
       // Keep a single board between the edges of one scan when possible.
       uv.setXY(i,(Math.floor(cross*bands)+.5)/bands+v/(bands*.496),phase+u/unit)
     }else uv.setXY(i,phase+u/unit,cross+v/unit)
     const wear=plain?1:.91+.089*cos(k*41.1412)
     stain[i*3]=tone.r*wear;stain[i*3+1]=tone.g*wear;stain[i*3+2]=tone.b*wear
   }
   g.setAttribute('color',new T.BufferAttribute(stain,3))
   g.applyMatrix4(o.matrix)
   if(!cuts.has(key))cuts.set(key,[])
   cuts.get(key).push(g)
   scene.remove(o)
   k++
 }
 for(let [key,chunks] of cuts){
    let m=timber(key+'',0xffffff,dark)
    // Don't mutate the single-board material shared with moving objects.
    const stock=windowLight(m.clone(),dark)
    stock.vertexColors=true
    stock.normalScale.setScalar(key==='worn_plaster_wall'?.47:.78)
    const o=mesh(joinGeometry(chunks),stock,scene)
    o.castShadow=o.receiveShadow=true
    for(let g of chunks)g.dispose()
 }
}
const fireHour={value:0},fireLow={value:1}
function liveFire(){
 return new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{life:fireHour,strength:fireLow},
   vertexShader:`
     varying vec2 p;varying float phase;
     void main(){
        p=uv;
        phase=modelMatrix[3].z*17.+modelMatrix[3].x*21.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 p;varying float phase;uniform float life,strength;
     float value(vec2 x){
        vec3 f=fract(x.xyx*vec3(.103,.107,.113));
        f+=dot(f,f.zxy+27.3);
        return fract((f.x+f.y)*f.z);
     }
     float billow(vec2 x){
       vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
       return mix(mix(value(i),value(i+vec2(1.,0.)),f.x),mix(value(i+vec2(0.,1.)),value(i+1.),f.x),f.y);
     }
     void main(){
       float t=life*.97+phase;
       vec2 u=p;
       u.x+=.118*u.y*sin(t*4.02-6.48*u.y);
       u.y=u.y/max(.21,strength);
       vec2 flow=vec2(u.x*4.68-t*.21,u.y*2.54-2.59*t);
       float air=billow(flow+3.);
       float flame=.57*billow(flow+vec2(air*.88,0.))+.29*billow(flow*2.6+air)+.14*billow(flow*5.32-t);
       float border=abs(u.x-.5)*2.;
       float lift=clamp((flame-.33)*1.52+.76-u.y*1.36-border*border*.96,0.,1.);
       float fade=smoothstep(0.,.119,p.y)*(1.-smoothstep(.57,1.,border))*(1.-smoothstep(.7,1.,u.y));
       vec3 heat=mix(vec3(.91,.082,.004),vec3(1.,.61,.065),smoothstep(.25,.84,lift));
       heat+=vec3(.61,.383,.253)*smoothstep(.63,.96,lift);
       gl_FragColor=vec4(heat*1.42,fade*lift*strength);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
}
let fireSkin
const ironTone=new T.MeshStandardMaterial({color:0x282624,roughness:.46,metalness:.47})
const fireBrass=new T.MeshStandardMaterial({color:0xb59451,roughness:.415,metalness:.395})
// The fired bricks continue down onto the hearth. Iron dogs keep the logs
// above a shallow bed of coals. A crane appears only over a cooking fire.
function chimneyBreast(kind,scene,board,block,bottle,pot,dark){
 const rough=['workshop','smith','mill','wheel','cooper','boat','fish','quay'].includes(kind)
 const kitchen=['cook','home','circle','tavern','innEast'].includes(kind)
 const masons=rough?'rustic_stone_wall':'brick_wall_04'
 const breast=rough?0xbba590:0xc1a58a
 const spruce=rough?0x543322:kitchen?0x705039:0x805039
 const hearth=rough?1.12:.987
 const h=rough?1.23:kitchen?1.33:1.112
 const mantel=h+.18
 block(0,-3.4,2.25,1.1)
 board(0,(3.42+h-.079)*.5,-3.521,hearth*2,3.42-h+.079,.873,breast,masons)
 board(0,1.032,-3.737,1.42,2.22,.195,0x241b18,masons)
 board(0,h-.062,-3.159,1.442,.21,.28,0x554230,masons)
 board(0,h+.03,-3.162,1.642,.071,.325,0x493128,masons)
 for(let s of [-1,1]){
   board(s*(hearth+.662)*.5,h*.5,-3.478,hearth-.662,h,.85,breast,masons)
   board(s*.652,h*.482,-3.416,.033,h*.964,.59,0x493025,masons)
   board(s*.886,h-.158,-3.026,.177,.41,.256,spruce)
   board(s*.886,h-.072,-2.95,.236,.131,.276,spruce)
   board(s*.886,h-.27,-2.94,.119,.391,.122,spruce).rotation.x=.714
 }
 board(0,h+.131,-3.38,2.62,.098,1.179,spruce)
 board(0,h+.067,-3.294,2.48,.059,.904,spruce)
 board(0,h+.004,-2.983,2.36,.068,.157,spruce)
 board(0,.013,-3.167,2.46,.029,1.631,0x675548,'rock_face_03')
 for(let k=0;k<8;k++)board((k-3.5)*.302,.042,-2.648,.298,.026,.572,0x968673,'rock_face_03')
 for(let k=0;k<2;k++)softSpot(scene,0,-2.836,2.86,1.235,.056+k*.001,.53)
 // Hot spots vary with each coal, the outer ashes are grey.
 const coals=new T.InstancedMesh(rock,new T.MeshStandardMaterial({roughness:.925}),81)
 const hot=new T.InstancedMesh(rock,new T.MeshBasicMaterial(),32)
 let make=new T.Object3D()
 for(let [count,layer] of [[81,coals],[32,hot]]){
   for(let k=0;k<count;k++){
     const live=layer===hot
     make.position.set(.55*sin(25.591*k)*(.4+.595*abs(cos(k*3.33))),live?.107+.043*sin(7.49*k):.07,-3.176+.235*cos(k*23.99))
     make.rotation.set(.32*sin(k),k*19.141,.17)
     make.scale.setScalar((live?.017:.049)*(.86+.61*abs(cos(k*7.47))))
     make.scale.x*=1.732
     make.updateMatrix()
     layer.setMatrixAt(k,make.matrix)
     layer.setColorAt(k,new T.Color(live?[0x982300,0xff7304,0xd73508,0xffb939][k%4]:[0x44291c,0x301f17,0x161513,0x6c5343,0x191512][k%5]))
   }
   scene.add(layer)
 }
 for(let i of [-1,1]){
   let a=i*.398
   bit(scene,cube,ironTone,a,.139,-3.236,.038,.042,.658)
   bit(scene,cube,ironTone,a,.085,-3.47,.05,.165,.052)
   for(let k of [-1,1])threadLine(scene,a+.123*k,.035,-2.903,a,.191,-2.916,.024,ironTone)
   const stand=vessel([[0,0],[.049,0],[.056,.023],[.032,.037],[.027,.119],[.047,.143],[.047,.153],[.03,.157],[.017,.224],[.043,.246],[.039,.269],[0,.271]],16)
   bit(scene,stand,ironTone,a,.161,-2.928,1,1,1)
   bit(scene,knobShape,rough?ironTone:fireBrass,a,.462,-2.923,.051,.052,.051)
 }
 if(kitchen){
   bit(scene,coinShape,ironTone,-.616,.677,-3.14,.016,.706,.016)
   threadLine(scene,-.604,.821,-3.14,.046,.821,-3.178,.016,ironTone)
   threadLine(scene,-.604,.592,-3.14,-.323,.817,-3.16,.015,ironTone)
   loopAt(scene,-.123,.816,-3.17,.044,.009,0x2b231f).rotation.set(0,HALF,0)
   threadLine(scene,-.123,.783,-3.17,-.123,.693,-3.17,.008,ironTone)
   const kettle=groupAt(scene,-.123,.322,-3.17)
   const wall=vessel([[0,0],[.118,.011],[.153,.036],[.171,.139],[.158,.182],[.13,.199],[.14,.218],[.146,.229],[.147,.236],[.134,.239],[.12,.23],[.13,.199]],24)
   bit(kettle,wall,ironTone,0,0,0,1,1,1)
   bit(kettle,new T.TorusGeometry(.165,.009,6,27,PI),ironTone,0,.196,0,1,1,1)
   bit(kettle,coinShape,ironTone,0,.221,0,.142,.011,.142)
 }
 for(let i=0;i<4;i++){
   const log=bit(scene,new T.CylinderGeometry(.064,.078,1.152-i*.05,13,2),timber('bark_willow',i===3?0x594333:0x351d16,dark),0,i<2?.224:.321,-3.321+.216*(i%2),1,1,1)
   log.rotation.set(.1,.12*cos(3.97*i),1.528+.068*sin(i*3.87))
 }
 fireSkin??=liveFire()
 for(let i=0;i<6;i++){
   let a=i%3-1
   const o=mesh(handPlane,fireSkin,scene)
   o.position.set(a*.272,.403+.066*sin(i*3.47),i<3?-3.349:-3.067)
   o.rotation.y=.811*sin(i*4.17)
   o.scale.set(.48,.687+.19*sin(i*11.41),1)
 }
 // The brightest halo sits low, behind the actual charred timber.
 let ember=new T.Sprite(new T.SpriteMaterial({map:flameMap,color:0xff8338,
   transparent:true,opacity:.39,depthWrite:false,blending:T.AdditiveBlending}))
 ember.position.set(0,.18,-3.003);ember.scale.set(1.48,.711,1);scene.add(ember)
 const castLight=new T.PointLight(0xff982f,7.78,5.2)
 castLight.position.set(.074,.572,-2.784);castLight.userData.heat=true
 scene.add(castLight)
 if(rough){
   layIn(scene,'mallet',-.833,mantel,-2.99,.201,-1.044)
   pot(-.439,mantel,-2.993,.074,.118,0x75543b)
   bottle(.926,mantel,-3.019)
   threadLine(scene,.881,.164,-2.942,1.221,1.072,-3.115,.016,ironTone)
   loopAt(scene,1.222,1.132,-3.105,.052,.013,0x292721).rotation.x=.092
 }else if(kitchen){
   layIn(scene,'reed',-.851,mantel,-2.99,.126,.314)
   layIn(scene,'pot',.921,mantel,-2.969,.265,-.738)
   pot(-.389,mantel,-3.004,.069,.142,0x493429)
   pot(-.231,mantel,-2.983,.071,.121,0x714531)
 }else{
   for(let k=0;k<4;k++){
     const a=.361+k*.235
     if(k===2)bottle(a,mantel,-2.995)
     else pot(a,mantel,-2.982,.084,.138+.039*cos(k*5.4),k===0?0x605848:0x745032)
   }
   layIn(scene,'basket',-.841,mantel,-2.972,.197,-.524)
 }
 return castLight
}

let candleSkin
function dressCandle(wick,dark){
 const wax=new T.MeshStandardMaterial({color:0xefdfb9,roughness:.665})
 const holder=vessel([[0,0],[.064,.001],[.076,.01],[.082,.019],[.087,.034],[.084,.038],[.079,.036],[.075,.026],[.064,.018],[.039,.018],[.032,.025],[.026,.069],[.033,.076],[.033,.083],[0,.083]],30)
 bit(wick,holder,fireBrass,0,0,0,1,1,1)
 bit(wick,new T.TorusGeometry(.028,.005,8,19),fireBrass,.094,.05,0,1,1,1)
 bit(wick,vessel([[0,0],[.024,0],[.022,.177],[.018,.179],[.016,.173],[.012,.165],[0,.164]],26),wax,0,.077,0,1,1,1)
 for(let i=0;i<5;i++){
   const dribble=.032+.013*sin(i*37)
   bit(wick,knobShape,wax,.022*sin(1.3*i),.246-dribble,.022*cos(1.3*i),.0048,dribble,.0042)
 }
 bit(wick,pole,0x392719,0,.25,0,.0024,.026,.0024)
 softSpot(wick,0,0,.277,.245,.001,.86)
 const head=groupAt(wick,0,.251,0)
 const flame=vessel([[0,0],[.009,.002],[.013,.016],[.011,.027],[.005,.044],[.003,.056],[0,.065]],14)
 const p=flame.attributes.position
 for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.0072*(p.getY(i)/.065)**2)
 candleSkin??=new T.MeshBasicMaterial({color:new T.Color(3.041,2.131,.54)})
 const flamelet=bit(head,flame,candleSkin,0,0,0,1,1,1)
 flamelet.castShadow=false
 const glow=new T.Sprite(new T.SpriteMaterial({map:flameMap,color:0xffca60,transparent:true,
    opacity:dark?.488:.36,depthWrite:false,blending:T.AdditiveBlending}))
 glow.scale.set(.266,.291,1);glow.position.y=.045;head.add(glow)
 wick.userData.head=head
}
const householdLinen=new Map()
function stripedBedcloth(tone){
 if(householdLinen.has(tone))return householdLinen.get(tone)
 const map=painted((g,w,h)=>{
   g.fillStyle=tone;g.fillRect(0,0,w,h)
   for(let i=0;i<10;i++){
     const a=i*w/10
     for(let k=0;k<4;k++){
       g.fillStyle=['#aba28e59','#38250e41','#a65236','#e5d6aa'][k]
       g.fillRect(a+k*3,0,[2,4,2,1][k],h)
     }
   }
   for(let i=1;i<5;i++)for(let s of [-1,1]){
     const b=h*(.5+s*(.415+i*.01))
     g.fillStyle=i%2?'#ddc999':'#6d3c2d'
     g.fillRect(0,b,w,3)
   }
   for(let i=0;i<h;i+=2){
     g.fillStyle='#ffefd21d';g.fillRect(0,i,w,1)
     g.fillStyle='#2f281319';g.fillRect(i,0,1,h)
   }
 },512,512)
 map.anisotropy=4
 const cloth=new T.MeshStandardMaterial({map,roughness:.962,side:T.DoubleSide,
  normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.611,.611)})
 householdLinen.set(tone,cloth)
 return cloth
}
// A drape follows the two long edges of the support. Compress the selvedge
// where it folds over, then add smaller puckers that break the silhouette.
function bedclothes(parent,u,h,v,w,d,edge,fall,tint,turn=0){
 let g=new T.PlaneGeometry(1,1,82,47)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
   const a=p.getX(i)*2,b=p.getY(i)*2
   const s=Math.sign(a),fold=Math.max(0,abs(a)-edge)/(1.001-edge)
   const down=Math.max(0,abs(b)-.814)/.186
   let dent=.012*sin(a*31+sin(5.31*b))+.006*cos(a*47+1.57*b)+.012*sin(9*a+3*b)
   let ridge=.019*sin(22*b-a)+.016*cos(19*b+sin(a*14))
   const x=s*(Math.min(abs(a),edge)*w*.5+.047*sin(1.943*fold)+fold*.071*fold)+ridge*fold
   const z=-d*.5*clamp(b,-.813,.813)-Math.sign(b)*(.063*down+.024*down*sin(43*a))
   const y=dent+.011*sin(17*b+sin(8*a))+ridge*.42+.0077*sin(23*(a+b))-fall*(fold**1.47+down**1.47*.53)*(1+.062*sin(38*a+11.9*b))
   p.setXYZ(i,x,y,z)
 }
 g.computeVertexNormals()
 const sheet=mesh(g,stripedBedcloth(tint),parent)
 sheet.position.set(u,h,v);sheet.rotation.y=turn
 sheet.castShadow=sheet.receiveShadow=true
 return sheet
}
function lateDish(parent,u,v,r,offset=0){
 const bowl=groupAt(parent,u,.858,v)
 bowl.rotation.y=offset;bowl.scale.setScalar(r)
 layIn(bowl,'bowl',0,0,0,.109,-.624)
 softSpot(bowl,0,0,.463,.457,.002,.644)
 const broth=new T.MeshStandardMaterial({color:0x885322,roughness:.202,metalness:.135})
 bit(bowl,coinShape,broth,0,.067,0,.126,.008,.116).castShadow=false
 for(let i=0;i<22;i++){
   let a=i*1.624,dist=.026+i*.0039
   let bean=part(bowl,i%5?rock:knobShape,[0x623519,0xc89241,0xad7749,0x6f5d31,0x8b5932][i%5],
     dist*sin(a),.067+.003*sin(i*6.6),dist*cos(a),i%3?.014:.022,.013,.011)
   bean.rotation.set(.19*sin(i),i*.43,.19*cos(i))
 }
 let spoon=layIn(bowl,'spoon',.163,0,.139,.024,-.234)
 // The raised handle rests over the lip of the bowl.
 spoon.rotation.x=-.334
 spoon.position.y=.045
 softSpot(bowl,.183,.151,.137,.362,.002,.562)
}
function fruitHod(parent,u,h,v,angle,n=10){
 const basket=groupAt(parent,u,h,v)
 basket.rotation.y=angle
 layIn(basket,'reed',0,0,0,.124)
 for(let i=0;i<n;i++){
   const a=i<=5?((i%3)-1)*.097:.067*cos(i*1.571)
   const b=i<=5?(i<3?1:-1)*.056:.076*sin(i*1.571)
   const apple=layIn(basket,'apple',a,i<=5?.026:.089,b,.083+.006*sin(i),.46*i)
   apple.rotation.z=.22*cos(36*i)
 }
 softSpot(basket,0,0,.639,.495,.002,.773)
}
function domesticDetails(kind,{scene,board,table,block,pot,bottle,candle,contact},dark){
 const theme=trades[kind]?.theme
 const before=scene.children.length
 function place(id,a,h,b,y,angle=0,d=.57){
   const o=layIn(scene,id,a,h,b,y,angle)
   softSpot(scene,a,b,d,d*.919,h+.002,.79)
   return o
 }
 function stool(a,b){
   place('stool',a,0,b,.467,.452,.718)
   block(a,b,.421,.421)
 }
 function spinning(a,b){
   place('wheel',a,0,b,1.194,-1.191,1.397)
   block(a,b,1.21,.65)
 }
 function chest(a,b,w=1.21){
   board(a,.389,b,w,.648,.742,0x714328)
   board(a,.738,b,w+.036,.112,.785,0x8c6240)
   for(let i of [-1,1]){
     let x=a+.38*i*w
     board(x,.441,b+.376,.067,.704,.029,0x322b25)
     board(x,.801,b,.069,.018,.77,0x302b25)
     for(let k=1;k<5;k++)bit(scene,knobShape,ironTone,x,.139*k+.077,b+.395,.009,.009,.012)
   }
   board(a,.685,b+.39,.121,.154,.046,0x27201a)
   loopAt(scene,a,.635,b+.44,.034,.006,0x6e5235).rotation.x=.21
   contact(a,b,w*1.532,1.316)
   block(a,b,w,.82)
 }
 function pegRail(a,h,b,w,n=8){
   board(a,h,b,w,.14,.082,0x795434)
   for(let k=0;k<n;k++){
     const x=a-.462*w+.924*w*k/(n-1)
     threadLine(scene,x,h,b,x,h+.027,b+.162,.0161,0x905739)
     bit(scene,knobShape,0x723f25,x,h+.027,b+.153,.02,.023,.019)
   }
 }
 if(kind==='home'||kind==='circle'){
   let home=kind==='home',u=home?-3.39:3.67,b=home?-2.174:-1.995
   const linen=timber('rough_linen',0xdfd2b7,true)
   const p=bit(scene,knobShape,linen,u,.833,-3.159,.629,.141,.312)
   p.rotation.y=.14
   {
     for(let s of [-1,1])for(let k of [-1,1]){
        const stem=vessel([[0,0],[.068,0],[.068,.821],[.055,.878],[.069,.931],[.048,.996],[.064,1.038],[.042,1.093],[.014,1.112]],16)
        bit(scene,stem,timber('weathered_planks',0x876144,true),u+s*.843,0,(home?-2.357:-2.214)+k*1.172,1,1,1)
     }
     board(u,.914,-3.464,1.707,.415,.102)
   }
   if(home){
     lateDish(scene,-1.566,.112,1.046,-.126)
     lateDish(scene,-.976,.182,.918,.144)
     lateDish(scene,-2.074,.374,.929,-.208)
     place('reed',2.663,1.069,-.586,.132,-.095)
     place('pot',3.048,1.069,-.539,.285,-.458)
     place('spoon',3.223,1.069,-.342,.024,1.268,.292)
     fruitHod(scene,3.92,1.067,-.581,.318,8)
     spinning(-3.601,2.928);stool(-2.834,2.422)
     for(let s of [-1,1]){
       board(s*1.85,1.677,-3.678,1.092,.067,.373,0x70492c)
       if(s<0)place('basket',-1.822,1.712,-3.657,.167,-.261)
       else{
         for(let i=0;i<3;i++)pot(s*1.551+i*.261,1.713,-3.642,.094,.176,0x805434)
       }
     }
   }else{
     place('reed',-3.54,.855,-3.075,.117,.344)
     spinning(-3.667,2.484)
     place('bucket',3.811,0,2.666,.339,-.967,.847)
     block(3.811,2.666,.555,.56)
   }
   bedclothes(scene,u,home?.847:.912,b,home?2.592:2.712,home?2.467:2.65,.653,.437,home?'#8c5641':'#505659',.006)
   bedclothes(scene,u,home?.902:.968,b-.568,home?2.562:2.692,.586,.669,.436,'#a39c7d',.006)
 }
 if(kind==='workshop'){
   pegRail(-3.044,2.231,-3.712,2.585,9)
   for(let i=0;i<8;i++){
      const a=-3.044+2.585*.462*(i/4-1)
      if(i===1||i===5)continue
      const y=2.141-.036*sin(i*3.2)
      if(i%3===0){
        layIn(scene,'axe',a,y-.417,-3.593,.619,-HALF)
      }else{
        layIn(scene,'mallet',a,y-.167,-3.592,.327,.162)
      }
   }
   chest(-3.67,-3.144,1.442)
   place('reed',-3.977,.797,-3.022,.158,-.319)
   place('bowl',-3.357,.796,-3.327,.103,-.72)
   stool(-2.41,-2.841)
   place('axe',-3.245,0,1.709,.744,-HALF).rotation.z=.212
   place('stool',3.818,0,2.865,.471,.394)
   block(3.818,2.865,.441,.442)
   place('basket',2.061,.856,-.212,.256,.59)
   place('bowl',2.064,.856,.384,.102,-.12)
   for(let i=0;i<63;i++){
      const u=-1.152+1.918*sin(48*i),v=.765+.439*cos(i*1.693)
      const path=new T.TorusGeometry(.019+.015*abs(cos(i*5)),.0034,4,11,3.69+.947*sin(i))
      const piece=bit(scene,path,timber('old_planks_02',i%3?0xb78754:0xb89c78,false),u,.011,v,1,1,1)
      piece.rotation.set(1.195,.267*sin(i),i*13.7)
   }
 }else if(kind==='tavern'){
   chest(-3.647,-3.155,1.604)
   fruitHod(scene,-3.831,.797,-3.227,.2)
   place('pot',-3.168,.797,-3.116,.267)
   stool(-2.384,-2.773)
   stool(-3.934,2.721)
   for(let i=0;i<2;i++){
     let a=3.47-.984*i
     cast(scene,'cask',a,2.792,1.62+i*.472,1.136)
     contact(a,2.792,1.598,1.761)
     block(a,2.792,1.012,.961)
   }
   pegRail(-2.886,2.164,-3.686,2.588,6)
   for(let k=0;k<5;k++)pot(-4.608,1.124,-2.952+k*.221,.069,.136+.065*sin(k),0x9c6442)
   place('basket',1.68,1.071,-.573,.175,-.41)
   place('bowl',3.183,1.071,-.292,.089,-.43)
 }else if(kind==='stable'){
   place('bucket',3.651,0,2.654,.369,.964,.963)
   block(3.651,2.654,.628,.628)
   place('reed',-3.117,.858,2.096,.13,.203)
   place('basket',-4.052,.857,1.746,.146,.194)
 }else if(kind==='office'){
   chest(-3.275,-3.102,1.812)
   chest(-3.852,1.044,1.168)
   stool(3.014,1.996)
   stool(2.34,2.441)
   for(let k=0;k<3;k++){
     const y=.911+k*.681
     board(3.16,y,-3.49,2.426,.089,.477,0x8b5732)
     for(let n=0;n<5;n++)board(2.371+n*.325,y+.224,-3.577,.297,.357,.336,n%2?0x735443:0x866442)
     for(let n=0;n<5;n++)board(2.371+n*.325,y+.215,-3.41,.22,.073,.019,0xb6a589)
   }
   place('basket',-3.711,.797,-3.204,.2)
 }else if(theme==='linen'||theme==='wash'||theme==='canvas'){
   if(kind==='tailor'||kind==='wash'){
     spinning(-3.647,-1.668);stool(-3.154,-.876)
   }else{
     chest(-3.211,2.964,1.972)
     place('reed',-3.55,.794,2.892,.156,.219)
     place('bowl',-2.623,.797,2.963,.085)
   }
   if(theme==='wash'){
     place('bucket',3.622,0,-1.223,.38,.43,.956)
     block(3.622,-1.223,.641,.641)
   }
 }else if(theme==='paper'){
   chest(-3.122,2.778,1.821)
   place('basket',-3.149,.796,2.794,.19,-.24)
 }else if(theme==='wheel'||theme==='iron'){
   place('bucket',-3.891,0,-2.051,.371,1.14,.96)
   block(-3.891,-2.051,.648,.648)
   stool(-2.656,-2.179)
   place('axe',4.291,0,-2.238,.72,-.854).rotation.z=-.153
 }else if(theme==='pub'||theme==='pins'){
   fruitHod(scene,-3.135,.858,-2.584,.201)
   stool(-4.064,-1.151)
   stool(-2.781,-1.293)
 }else if(['oven','store','clay','herbs'].includes(theme)){
   if(theme==='store'||theme==='oven'||kind==='homeFarm')fruitHod(scene,-4.511,1.128,-2.451,HALF,9)
   place('bucket',3.419,0,2.797,.354,-.447,.89)
   block(3.419,2.797,.612,.644)
   stool(4.014,2.445)
   if(kind==='homeFarm'||theme==='herbs')spinning(-3.561,2.626)
 }else if(theme==='corn'||theme==='freight'){
   place('bucket',-3.377,0,-1.878,.34,1.265,.967)
   block(-3.377,-1.878,.64,.627)
   stool(3.811,2.595)
   if(kind==='orchard')fruitHod(scene,-2.017,.651,-2.963,.45,9)
 }
 fitWoodwork(scene,scene.children.slice(before),dark)
}

