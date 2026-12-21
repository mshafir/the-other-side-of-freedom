// Buildings, yards and the working shore. No individual footprint is offered as a survey.
const places={},buildings=[],townMarks=[],hearths=[],hayCarts=[],boatsAtAnchor=[],offshore=[],signData=[],garlands=[],covered=[]
const pick=a=>a[Math.floor(rand()*a.length)]
function panel(type,u,v,h,w,d,thick,col,rot=0){
 put(type,u,h,v,w,thick,d,col,0,rot)
}
function streetSign(text,u,v,y,back=false,w=3,pigment=0x223a36,porch=false){
 const side=back?-1:1
 const market=text==='Market House'
 const h=market?.644:porch?.407:.45
 put(cube,u,y,v,w+.085,h+.075,.087,0x493525)
 for(let i of [-1,1]){
    if(market){
      put(finepost,u+i*w*.36,y+.42,v,.021,.23,.021,0x40372d)
      put(cube,u+i*w*.36,y+.58,v-side*.26,.085,.09,.71,0x44362b)
    }else{
      put(cube,u+i*w*.379,y,v-side*.104,.093,.213,.242,0x60442b)
      put(metalwork,u+i*w*.441,y,v+side*.053,.027,.026,.013,0x534738)
    }
    put(cube,u,y+i*(h+.026)*.5,v+side*.025,w+.099,.032,.082,0x976c46)
 }
 signData.push({text,u,v:v+side*.047,y,back,w,pigment,h})
}
function signTexture(text,pigment,w,h){
 const salt=seed
 const brush=(g,width,height)=>{
   const save=seed
   seed=salt
   g.fillStyle='#'+new T.Color(pigment).getHexString()
   g.fillRect(0,0,width,height)
   g.strokeStyle='#c4a16a';g.lineWidth=height*.012
   g.strokeRect(12,11,width-24,height-22)
   const caps=text.length<10&&text!=='Wool'
   g.fillStyle='#ecd5a0';g.textAlign='center'
   g.font=Math.round(height*(caps?.596:.654))+'px Fell, Georgia, serif'
   if(caps)g.letterSpacing='5px'
   g.fillText(caps?text.toUpperCase():text,width/2,height*.694,width-height*.72)
   for(let i=0;i<1500;i++){
     g.fillStyle=i%2?'rgba(199,149,91,.121)':'rgba(28,22,16,.21)'
     g.fillRect(rand()*width,rand()*height,rand()*width*.055,2.65)
   }
   seed=save
 }
 const map=painted(brush,Math.round(w/h*218),218)
 map.anisotropy=8
 document.fonts.load('98px Fell').then(()=>{
   brush(map.image.getContext('2d'),map.image.width,map.image.height)
   map.needsUpdate=true
 }).catch(()=>{})
 // Preserve the downstream layout seed from the previous procedural painting.
 for(let i=0;i<4500;i++)rand()
 return map
}
function hangSigns(){
 for(const {text,u,v,y,back,w,pigment,h,original}of signData){
  const hold=seed
  const plate=mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({
    map:signTexture(text,pigment,w,h),normalMap:texture('weathered_brown_planksnor_gl'),
    normalScale:new T.Vector2(.177,.313),emissive:0x1f160e,emissiveIntensity:.129
  }))
  plate.position.set(u,y,v);plate.rotation.y=back?PI:0;plate.receiveShadow=true
  sceneryTiles.push({o:plate,u,v,r:94})
  if(original)seed=hold
 }
}
function site(u,v,w,d,o={}){
 const {name,key,front=1,storeys=1,roof="gable",surface:chosenMaterial="wood",style="house",porch=false,noWall=false}=o
 let wallFinish=chosenMaterial
 const plan=setFrontage(u,v,style,key)
 const lease=u===72&&v===22
 if(lease){
   // Forty-four by twenty-four feet. The shillings on the lease
   // and the number of rooms survive. The actual address does not.
   w=44*.3048;d=24*.3048;wallFinish='stone'
   plan.trim=0xcdb588;plan.shutter=0x43554e;plan.door=0x596456
 }
 const finish=plan.brick?'brick':wallFinish
 const H=plan.course??(style==="church"?6.7:style==="shed"?2.67:style==="barn"?4.18:storeys*2.94+.33)
 let wallCol=o.col||pick([0xbfa996,0xe8d8b5,0xcaaf88,0xb39374,0xdad7c2,0xadb6ab,0x9e644d])
 if(plan.paint)wallCol=plan.paint
 let shutter=o.shutter||pick([0x405547,0x4c625e,0x713f31,0x30403e,0x403837,0x7c745e])
 if(plan.shutter)shutter=plan.shutter
 let trim=o.trim||pick([0xd7c9ad,0xf2e3c4,0xad9880,0xaaa68f])
 if(plan.trim)trim=plan.trim
 let woodDoor=o.door||pick([0x7f5137,0x485d55,0x8e5743,0x795945])
 if(plan.door)woodDoor=plan.door
 const upper=finish==='brick'?brick:finish==='stone'?masonry:finish==='plaster'?lime:clapboard
 const tint=upper===brick?0xba7054:upper===masonry?0xb89377:wallCol
 const ground=height(u,v)
 const y=ground+.15
 const half=w*.5,side=d*.5
 const b={u,v,w,d,y,H,front,porch,style,key,name,roof,plan,x:u+(plan.at||0),z:v+front*(side+.11)}
 if(lease)b.lease=true
 const run=side+.36,gr=roof==='gambrel',rise=gr?run*.98:run*(style==='shed'?.51:plan.slope??.732)
 const bands=gr?[[0,.48,0,.742],[.48,1,.742,1]]:[[0,1,0,1]]
 if(o.visitor){
    if(!plan.split||plan.at)throw Error('A half door needs a centered pair of leaves')
    b.visitor=o.visitor
    b.upper={width:plan.low?.976:1.099,height:plan.low?1.976:2.26}
 }
 b.frontGlass=lease?frontOffsets(w).slice(0,2):frontDisplay(b)
 frameHouse(b,finish,wallCol,run,rise,bands)
 buildings.push(b)
 if(key)places[key]=b
 if(!noWall)wall(u,v,w+.18,d+.18,H)
 if(name)streetSign(name,u,v+front*(side+(porch?2.134:.173)),y+(porch?2.36:2.718),front<0,Math.min(3.213,name.length*.14+.966),o.sign,porch)
 // Stone course sunk past the slope, plank face, dressed quoins and the drip edge.
 put(masonry,u,y-.4,v,w+.11,1.27,d+.11,0xb8a691)
 for(let k of [-1,1]){
  for(let a of [-1,1])put(cube,u+a*(half-.045),y+H*.5,v+k*(side-.03),.17,H,.19,trim)
  put(cube,u,y+H-.14,v+k*side,w+.34,.24,.22,trim)
  put(cube,u,y+H+.02,v+k*(side+.11),w+.38,.11,.31,0x897056)
 }
 function windowAt(offset,base,s,axis=false,scale=1,tall=1.4,boards=true){
  const baseY=y+base
  function piece(t,l,h,out,width,height,depth,col){
    const pos=offset+l
    put(t,u+(axis?s*(half+out):pos),baseY+h,v+(axis?pos:s*(side+out)),axis?depth:width,height,axis?width:depth,col)
  }
  if(b.sleepWindow&&axis&&s===1){
   // Lifted lower sash. The upper pane retains its entry in the glass atlas.
   for(let side of [-1,1]){
     piece(cube,side*.5,0,-.111,.117,tall+.201,.52,trim)
     piece(cube,side*.444,0,.078,.031,tall+.032,.17,0x604c3d)
     piece(cube,0,side*.765,-.049,1.026,.124,.398,trim)
   }
   piece(cube,0,.463,-.01,.997,.564,.164,0x221c16)
   piece(paneBox,0,.429,.137,scale,.552,.027,0xffffff)
   registerPane(s,true)
   for(let side of [-1,1])piece(cube,side*.15,.43,.166,.03,.53,.041,trim)
   for(let i of [0,1,2])piece(cube,0,.165+i*.261,.171,.91,i?.029:.062,.051,trim)
   piece(cube,0,.143,.066,.921,.052,.064,0xbfa88b)
   piece(cube,0,-.735,.045,1.1,.08,.71,0x927a5c)
   piece(cube,0,-.792,.141,1.191,.046,.43,trim)
   wallTrim(b,offset,base,s,axis,scale,tall,false,trim)
   return
  }
  const clear=!axis&&s===front&&base<2&&b.frontGlass?.includes(offset)
  if(clear){
    for(let i of [-1,1]){
      piece(cube,i*(scale*.5+.041),0,-.019,.12,tall+.209,.313,trim)
      piece(cube,0,i*(tall*.5+.042),-.019,scale+.22,.098,.313,trim)
      piece(cube,i*scale*.483,0,.129,.035,tall,.052,0x463123)
      piece(cube,0,i*tall*.484,.129,scale,.046,.052,0x463123)
    }
  }else{
    piece(cube,0,0,.046,scale+.21,tall+.21,.12,trim)
    piece(cube,0,0,.11,scale+.075,tall+.08,.08,0x362a21)
  }
  piece(clear?clearBox:paneBox,0,0,.154,scale,tall,.026,0xffffff)
  registerPane(s,axis,clear)
  wallTrim(b,offset,base,s,axis,scale,tall,boards,trim)
  piece(cube,0,-tall*.5-.092,.127,scale+.34,.097,.32,trim)
  piece(cube,0,tall*.5+.103,.1,scale+.28,.08,.16,trim)
  if(style==='barracks'&&base<2.3){
   for(let k=-3;k<=3;k++)piece(metalwork,k*scale*.14,0,.209,.035,tall+.1,.033,0x292622)
   for(let h of [-.41,.41])piece(metalwork,0,h*Math.min(1,tall/1.32),.224,scale+.1,.06,.048,0x463731)
   return
  }
  for(let k of [-1,0,1])piece(cube,0,k*tall*.25,.178,scale,k?.027:.063,.041,trim)
  for(let a of [-1,1])piece(cube,a*scale/6,0,.178,.028,tall,.04,trim)
  // The single green leaf at Judith’s house is operable.
  if(boards&&!(key==='fish'&&clear&&offset<0))for(let a of [-1,1])shutterWing(b,offset,base,s,scale,tall,a,shutter)
 }
 const doorW=style==="barn"?2.86:style==="church"?2.22:plan.low?.976:plan.split||plan.at?1.099:1.32
 const doorH=style==="barn"?3.19:style==="church"?3.66:plan.low?1.976:plan.transom?2.111:2.26
 for(let s of [-1,1]){
  const back=s!==front
  const entry=(!back||style==="barn")&&style!=="barracks"
  if(entry){
   const moving=(key==='tavern'||b.frontGlass)&&!back
   const batch=moving?[shutters,cube,metalwork].map(t=>[t,groups.get(t)?.length||0]):null
   const height=b.upper?doorH*.491:doorH
   put(shutters,b.x,y+height*.5,v+s*(side+.076),doorW,height,.139,woodDoor)
   for(let l of [-1,1]){
    put(cube,b.x+l*(doorW*.5+.071),y+doorH*.5,v+s*(side+.128),.14,doorH+.17,.15,trim)
    if(!plan.split)for(let i=0;i<3;i++){
     put(cube,b.x+l*doorW*.238,y+doorH*(.18+i*.32),v+s*(side+.151),doorW*.394,doorH*.26,.031,woodDoor)
     put(shutters,b.x+l*doorW*.238,y+doorH*(.18+i*.32),v+s*(side+.17),doorW*.307,doorH*.195,.018,woodDoor)
    }
    if(doorW>2)put(cube,b.x+l*.034,y+doorH*.5,v+s*(side+.166),.059,doorH,.085,wood)
   }
   put(cube,b.x,y+doorH+.088,v+s*(side+.14),doorW+(plan.transom?.31:.54),.14,plan.transom?.192:.32,trim)
   if(plan.transom)doorLight(b,s,doorW,doorH,trim)
   if(plan.split)halfDoor(b,s,doorW,doorH,woodDoor)
   else strapHinges(b,s,doorW,doorH)
   if(moving){
     // Keep the jambs on the building. The mouldings, straps, thumb
     // latch and the panel can all move on the same pair of pintles.
     b.leaf=new Map()
     for(const [shape,start] of batch){
       const list=groups.get(shape),panel=[]
       for(const item of list.splice(start)){
         const e=item[0].elements
         if(shape===cube&&(abs(e[12]-u)>.66||e[13]-y>doorH))list.push(item)
         else panel.push(item)
       }
       if(panel.length)b.leaf.set(shape,panel)
     }
   }
   put(masonry,b.x,y-.152,v+s*(side+.44),doorW+.65,.38,.96,0xac9782)
   put(masonry,b.x,y-.298,v+s*(side+.98),doorW+.78,.43,.38,0x897562)
  }
  if(style!=='barn'&&style!=='shed'){
    if(plan.end||plan.at||plan.paired){
     const high=plan.low?1.377:1.621,tall=plan.low?1.133:1.462
     const w=plan.low?.767:.898
     for(let f=0;f<storeys;f++){
       const h=high+2.886*f
       let bays=plan.end?(plan.at?[-1.248,1.357]:[-1.741,1.741]):[-2.164,0,2.164]
       if(plan.end&&entry&&plan.at){
          const other=plan.at>0?-1:1
          bays=[.246*other,Math.min(2.277,half-.872)*other]
          if(f)bays.push(plan.at)
       }
       else if(!plan.end&&entry&&!f)bays=bays.filter(p=>abs(p-(plan.at||0))>1.3)
       for(let a of bays)windowAt(a,h,s,false,w,tall,!back&&(!plan.end||!plan.at))
       const ends=plan.end===-s?[]:plan.end?[-1.075,1.075]:[0]
       for(let a of ends)windowAt(a,h,s,true,w,tall,false)
     }
     continue
    }
    const offsets=frontOffsets(w)
    for(let f=0;f<storeys;f++){
     for(let offset of offsets){
       // Leave the two doors free. At the service bay only the upper
       // light is glazed. The lower half takes a shelf and a sliding hatch.
       if(style==='barracks'&&!back&&!f){
          if(abs(offset)>12)offset=Math.sign(offset)*12.193
          if(offset< -10&&offset> -11){
             b.visitingBay=u+offset
             windowAt(offset,1.983,s,false,.94,.734,false)
             continue
          }
       }
       windowAt(offset,style==='church'?3.18:1.61+f*2.94,s,false,style==='church'?1.35:.94,style==='church'?3.24:1.48,style!=='church'&&style!=='barracks'&&w/(offsets.length+1)>2.48)
     }
     if((!entry||f)&&style!=='barracks')windowAt(0,1.61+f*2.94,s,false,.91,1.45,false)
     if(style==='church'&&back)windowAt(0,3.08,s,false,1.62,3.91,false)
     for(let l of d>8?[-1,1]:[0])windowAt(l*d*.26,style==='church'?3.32:1.64+f*2.94,s,true,.9,style==='church'?3.42:1.41,false)
    }
  }
  if(style==='barn'||style==='shed'){
    for(let i=.12;i<w-.12;i+=.26)if(!entry||abs(i-half)>doorW*.5)
      put(cube,u+i-half,y+H*.48,v+s*(side+.025),.043,H*.96,.059,0x664c39)
    for(let l of [-1,1])put(cube,u+l*(half-.46),y+H*.48,v+s*(side+.068),.114,H*.98,.126,0x80674e)
  }
 }
 garret(b,rise,windowAt,trim,shutter)
 if(porch){
  let width=Math.min(w,8.31)
  put(shingle,u,y+2.96,v+front*(side+1),width,.125,2.39,0x796750,.263*front)
  layShingles(u,y+2.96,v+front*(side+1),0,front,.263,width,2.39,.125,0x796750)
  const count=Math.ceil(width/.609)
  for(let j=0;j<=count;j++){
    let x=u+(j/count-.5)*(width-.133)
    put(cube,x,y+2.845,v+front*(side+1),.083,.127,2.369,0x876648,.263*front)
    put(cube,x,y+2.545,v+front*(side+2.106),.084,.095,.104,0x886045,.263*front)
  }
  for(let i of [-1,1]){
    const x=u+i*(width*.5-.24),z=v+front*(side+1.92)
    put(cube,x,y+1.055,z,.155,2.97,.155,trim)
    put(cube,x,y+2.411,z,.231,.094,.223,trim)
    put(cube,x,y+.189,z,.21,.311,.201,wood)
    put(cube,x-i*.29,y+2.189,z,.108,.881,.112,trim,0,0,i*.791)
    wall(x,z,.18,.18)
  }
  put(cube,u,y+2.504,v+front*(side+1.947),width,.21,.188,wood)
  put(cube,u,y+2.594,v+front*(side+2.122),width+.04,.121,.059,trim)
 }
 // Pitched wood roofs with a distinct gambrel profile on larger Dutch-influenced houses.
 const roofCol=pick([0x746252,0x574d44,0x837564,0x84715c,0x655043])
 for(let [a,c,e,f]of bands){
  const length=(c-a)*run,diff=(f-e)*rise,slope=Math.atan2(diff,length)
  for(let s of [-1,1]){
    const z=v+s*(1-(a+c)*.5)*run,h=y+H+(e+f)*.5*rise
    put(shingle,u,h,z,w+.63,.147,hypot(length,diff)+.094,roofCol,s*slope)
    layShingles(u,h,z,0,s,slope,w+.63,hypot(length,diff)+.094,.147,roofCol,a===0)
    if(a===0)dripEdge(b,s,run,slope,trim)
    for(let l of [-1,1])
     put(cube,u+l*(half+.242),h-.085,z,.148,.25,hypot(length,diff)+.127,trim,s*slope)
  }
 }
 put(cube,u,y+H+rise+.067,v,w+.74,.13,.22,0x695545)
 if(style!=='shed'&&style!=='barn'&&style!=='church'){
  if(lease){
    rand() // Keep the rest of the streets and schedules in place.
    let h=y+H+rise+.817
    for(let end of [-1,1]){
       let X=u+end*(half-.99),Z=v+end*.416
       put(brick,X,h-(rise+2.066)*.5,Z,.813,rise+2.066,1.513,0xa35937)
       put(masonry,X,h-.861,Z,.878,.155,1.581,0x826755)
       for(let k of [0,.18])put(brick,X,h-k,Z,.952,.126,1.655,0x885541)
       for(let hole of [-1,0,1])put(cube,X,h+.071,Z+hole*.47,.637,.022,.348,0x281e1a)
    }
  }else for(let l of w>14?[-1,1]:[u%2?1:-1]){
    let a=u+(plan.end?-plan.end*(half-.502):l*(half-1.32)),b=plan.end?v:v+.64,h=y+H+rise+(plan.low?.734:1.08)
    put(brick,a,h-(rise+1.73)*.5,b,.822,rise+1.73,.78,0xba7657)
    for(let k of [0,.18])put(brick,a,h-k,b,.965,.116,.924,0x865448)
    if(rand()<.53||['cook','smith','tavern','workshop'].includes(key))hearths.push([a,h,b])
  }
 }
 if(gr&&style!=='barn'&&style!=='church'){
  for(let dx of w>10?[-w*.3,0,w*.3]:[-w*.25,w*.25]){
   const z=v+front*side*.76,h=y+H+rise*.467
   put(clapboard,u+dx,h,z,1.38,1.56,1.44,tint)
   put(paneBox,u+dx,h,z+front*.733,.778,.894,.06,0xffffff)
   registerPane(front)
   for(let i of [-1,0,1]){
    put(cube,u+dx+i*.411,h,z+front*.782,.052,1.01,.044,trim)
    put(cube,u+dx,h+i*.469,z+front*.782,.894,.051,.049,trim)
   }
   dressDormer(u+dx,h,z,front,roofCol,trim)
  }
 }
 if(lease)places.lease=b
 return b
}
function house(u,v){
 const isInn=u===-14&&v===57,isBarn=u===13&&v===72,isJoiner=u===1&&v===81
 const b=site(u,v,7.22,5.21,{noWall:true,style:isBarn?'barn':'house',surface:isInn?'brick':'wood',storeys:isInn||u===-27||u===5?2:1,roof:isJoiner||isInn||isBarn||v===42?'gambrel':'gable',key:isInn?'tavern':isBarn?'stable':isJoiner?'workshop':null,col:isBarn?0x8e5643:undefined})
 if(b.key){
    const title=isInn?'The Crooked Crown':isBarn?'Livery':'Joiner'
    streetSign(title,u,b.z+.085,b.y+(isBarn?3.64:2.685),false,isInn?2.945:1.62,isInn?0x1e3a2c:isBarn?0x56392d:0x304036)
    signData.at(-1).original=true
 }
}

const stallStock=[]
const villageWells=[[121,60],[181,103],[-75,78],[-150,135],[312,166],[18,18],[68,126],[-219,204]]
function drawWell(u,v){
 const y=height(u,v)
 wall(u,v,2.08,2.08,1)
 for(let k=0;k<5;k++)for(let j=0;j<16;j++){
  const a=j*PI/8+k*.21
  put(masonry,u+sin(a)*.894,y+.084+k*.191,v+cos(a)*.894,.393,.18,k===4?.357:.243,k%2?0xad9584:0x97836d,0,a)
 }
 put(lathe,u,y+.328,v,.854,.083,.854,0x162327)
 for(let l of [-1,1]){
  put(cube,u+l*.914,y+1.48,v,.17,3.32,.18,wood)
  put(shingle,u,y+2.79,v+l*.637,2.83,.106,1.56,0x645041,l*.521)
 }
 // The timber windlass, dipping mug, ironwork and water move independently.
}
const yardTurf=[]
function churchYard(){
 const a=65,b=81,y=height(a,b)
 site(a,b,20,11.8,{key:"church",front:1,roof:'gambrel',style:'church',surface:'stone',trim:0xe2d6bb})
 // The pre-1803 west tower was a town landmark. Upper works here are conjectural.
 const m=a-11.8
 wall(m,b,5.25,5.46,14)
 put(masonry,m,y+5.66,b,5.1,12.7,5.4,0xc09a80)
 for(let k of [10.57,11.58,12.04])put(cube,m,y+k,b,5.58,.25,5.85,0xd8cbc0)
 put(clapboard,m,y+14.01,b,4.28,4.16,4.28,0xdaccb7)
 for(let l of [-1,1]){
  for(let t of [-1,1]) put(cube,m+l*2.07,y+13.99,b+t*2.07,.313,4.58,.316,0xf7e9d2)
  for(let c of [0,1]){
   put(metalwork,m+(c?l*2.144:0),y+14.06,b+(c?0:l*2.144),c?.112:2.21,2.91,c?2.21:.112,0x302a23)
   for(let j=0;j<12;j++)put(cube,m+(c?l*2.242:0),y+12.71+j*.23,b+(c?0:l*2.242),c?.194:2.3,.096,c?2.3:.194,0x6e5949)
  }
 }
 put(cube,m,y+16.29,b,4.853,.498,4.853,0xd9c7a7)
 for(let i=0;i<23;i++){
  let w=4.83-i*.21
  put(shingle,m,y+16.66+i*.246,b,w,.362,w,0x494e4b)
 }
 put(finepost,m,y+22.81,b,.049,2.96,.049,0x956734)
 put(rock,m,y+22.18,b,.28,.35,.28,0xc6953d)
 put(metalwork,m,y+23.93,b,1.61,.068,.082,0xc29136)
 put(metalwork,m+.67,y+23.93,b,.32,.407,.09,0xcd9d45,0,0,.88)
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){
  if(j===2||rand()<.15)continue
  const u=46.4+i*8.7+jitter(.54),v=92.1+j*2.82+jitter(.35)
  // Use the same small perturbations for planting and wear. The group
  // lies inside a compressed church parcel, with two paths left clear.
  const lean=jitter(.079)
  yardTurf.push([u,v,lean])
 }
 layOutMarkers()
 for(let [u,v]of [[47,76],[81,75],[86,88],[86,99],[49,101],[72,94]])tree(u,v,1.21)
 for(let segment of [[43,73,88,73],[43,73,43,103],[43,103,61,103],[69,103,88,103],[88,103,88,73]])railing(...segment)
 function jitter(n){return (rand()-.5)*n}
}
function jailYard(){
 site(183,135,30.4,18.2,{front:-1,surface:"stone",storeys:2,style:"barracks",key:"gaol",roof:"gable"})
 const y=height(183,125)
 for(const u of [169,197]){
  put(cube,u,y+1.21,125.82,1.66,2.58,.18,wood)
  // Wrought iron straps. The moving inspection bolts are separate.
  for(let s of [-1,1]){
     put(cube,u+s*.884,y+1.241,125.788,.176,2.618,.277,0x6c5138)
     put(cube,u+s*.883,y+1.241,125.64,.12,2.513,.034,0x85674a)
  }
  put(cube,u,y+2.588,125.746,2.092,.227,.345,0x72573c)
  put(cube,u,y+2.723,125.705,2.173,.067,.431,0x8a6b4f)
  for(let k=0;k<3;k++){
     put(metalwork,u,y+.34+k*.86,125.708,1.68,.109,.064,0x36312a)
     for(let j=-2;j<=2;j++)put(metalwork,u+j*.334,y+.34+k*.86,125.666,.027,.027,.022,0x625448,0,0,.77)
  }
 }
 wall(places.gaol.visitingBay,125.513,1.289,.863,1.37)
 for(let u of [165,173,179,187,193,201]){
   put(cube,u,height(u,121)+1.33,121,.16,3.28,.16,wood)
   wall(u,121,.18,.18)
 }
 put(cube,183,y+2.85,121,36.67,.176,.29,wood)
 put(shingle,183,y+3.36,123.26,37,.159,5.87,0x695041,-.223)
 for(let k=0;k<7;k++) put(cube,183,y+2.81,121.94+k*.62,36.34,.096,.129,0x825644)
 // The entrance opens onto a covered yard. No inn-style hanging sign.
 const yy=height(183,122)
 for(let k of [-1,1]){
   put(masonry,183+2.031*k,yy+1.178,123.988,.372,3.315,4.063,0xa88a75)
   put(masonry,183+1.544*k,yy+1.158,122.079,.838,3.257,.359,0xac8d73)
 }
 put(masonry,183,yy+2.586,122.079,3.707,.462,.37,0xbfa18c)
 put(cube,183,yy+2.781,123.935,4.363,.143,4.149,0x63503d)
 for(const s of [[162,115,162,149],[162,149,203,149],[203,149,203,115],[162,115,176,115],[190,115,203,115]])railing(...s,1.39)
 for(let p of [[166,119],[173,118],[199,119],[199,117]])stack(...p,1.3,2.28)
}
function pierAt(u,w,len){
 for(let z=-len;z<6.25;z+=.32)
   put(quayPlank,u,.677+.002*cos(z*59),z,w+j(.093),.204,.312+.004*sin(49*z),0xac9177,0,j(.0036))
 ironHeads(u,w,len)
 storesOnPier(u,w,len)
 for(let k of [-1,1]){
  put(cube,u+k*w*.36,.445,3-len/2,.29,.38,len+6.2,0x684630)
  for(let z=-len+.27,n=0;z<5;z+=2.8,n++){
   const x=u+k*(w/2-.19)
   timberPiling(x,z,.154,3.33+j(.324),k,n)
   if(k===1)put(quayPlank,u,.452,z,w-.075,.234,.231,0x84664d)
   if(z<.26){
     const lean=n%2?.615:-.615
     put(sawpit,x-.185*k,-.497,z+1.411,.166,.179,3.331,0x846240,lean)
   }
   wall(x,z,.29,.33,.95)
  }
 }
 if(u!==-19&&u!==40&&u!==151&&u!==209)boat(u+w*.5+.55,-len+1.46)
 if(u!==-19)boatsAtAnchor.push([u,w,len])
}
function shipyard(){
 for(let [u,v,yaw] of [[-94,-16,.46],[136,-27,-.41],[248,-29,.15],[328,-41,-.2],[-276,-43,.41]]){
  offshore.push([u,v,yaw])
 }
 // Trackside firewood, bundles of wrought hoops, spar yard and rope walks.
 for(let [u,v] of [[-178,21],[241,18],[-84,16],[-93,86],[130,146],[305,62],[302,22]]){
  let h=height(u,v)
  wall(u,v,5.2,2.61,1.43)
  for(let i=0;i<4;i++)for(let k=0;k<6-i;k++){
   let b=v+(k-2.5+i*.5)*.371
   put(bole,u,h+.19+i*.299,b,.212,4.81+j(.34),.209,0x9b7655,0,0,i%2?HALF:-HALF)
   if(!i&&!k)for(let l of [-1,1]){
    for(let m of [-1,1])put(cube,u+l*1.61,h+.53,v+m*1.14,.12,1.55,.097,wood)
    put(cube,u+l*1.61,h-.023,v,.162,.163,2.37,wood)
   }
  }
 }
 for(let [u,v]of [[-26,23],[111,27],[121,27],[173,20],[225,15],[230,15],[236,14],[244,15],[256,29],[164,39.42],[255,31],[-151,15],[-127,28],[31,16],[17,28],[376,76],[198,86]]){
  stack(u,v,1.02+rand()*.65,1.66)
 }
 // Survey stakes. These also keep the lane clear while sowing the shore.
 for(const [a,b] of [[-178,7],[218,5],[228,5],[278,7]]){
    clearingPegs.push(wall(a,b,.436,.436))
 }
}

// Shop locations anchor the drawing on Boston's map and navigation for visitors.
// Set fronts toward the appropriate street, so the contact point is on the actual door.
function buildBrunswick(){
 for(let p of docks)pierAt(...p)
 shipyard()
 churchYard()
 jailYard()
 const shops=[
 // Key, hanging sign, position, frontage and depth, door side, fabric, height, roof
 ['ferryHouse','Ferryman',-30,15,8,6,-1,'wood',1],
 ['sailmaker','Sail Loft',-132,22,13,11,1,'wood',2,'gambrel'],
 ['rope','Cordage',-69,19,13.5,8,1,'wood',1],
 ['potter','Salt Glaze',-259,32,10,8,1,'stone',1],
 ['dairy','Milk & Cream',-196,84,9.4,7.8,1,'plaster',1],
 ['mill','Grist & Meal',-270,131,15,12,-1,'stone',2,'gambrel'],
 ['orchard','Press House',-251,196,14.3,10,1,'wood',1,'gambrel'],
 ['smith','Smith & Farrier',-75,97,14,9,1,'stone',1],
 ['wheel','Wheelwright',-131,99,13.6,8.3,1,'wood',1,'gambrel'],
 ['post','Change of Horses',-67,55,11.8,9,1,'brick',2],
 ['bowls','Wood Turner',-20,127,11,8,-1,'wood',1],
 ['cook','Bakehouse',75,53,11.6,9,-1,'brick',2,'gambrel'],
 ['herbs','Apothecary',120,86,11,8,-1,'plaster',2],
 ['store','Dry Goods',172,52,10,9,-1,'brick',2],
 ['cooper','Cooper',188,20,11,7,1,'wood',1],
 ['quay','Storehouse',254,19,15,9,1,'wood',2,'gambrel'],
 ['boat','Boat Yard',302,27,17,10,1,'wood',1],
 ['wash','Wash House',304,100,11,8,1,'wood',1],
 ['tailor','Tailor',239,86,10.8,9.6,-1,'wood',2,'gambrel'],
 ['book','Bookbinder',114,128,9,7.8,-1,'brick',2],
 ['chapel','Meeting House',41,142,14,9,1,'wood',2],
 ['homeFarm','The Old Farm',-133,194,13,11,1,'stone',1,'gambrel'],
 ['pasture','Wool',17,205,12,10,1,'wood',1,'gambrel'],
 ['innEast','The Cross Keys',298,138,14,10,-1,'brick',2,'gable'],
 ['fish','Net House',353,34,9,6.8,1,'wood',1,'gambrel'],
 ['watchhouse','The Watch',44,51,8.1,6.7,-1,'wood',1]
 ]
 for(let [key,name,u,v,w,d,front,surface,storeys,roof] of shops)
  site(u,v,w,d,{key,name,front,surface,storeys,roof,porch:['smith','post','herbs','store','wash','innEast','boat','orchard'].includes(key),sign:pick([0x673d2c,0x273641,0x283f37,0x49302a])})
 for(let [u,v,k,a]of [
   [110,49,0x985635,'loaves'],[121,49,0x426366,'apples'],[135,49,0xc0984e,'roots'],[136,60,0x745839,'wax'],[110,60,0x53634d,'fish'],
   [-245,46,0x996347,'apples'],[-117,66,0x5b6961,'fish'],[319,63,0x55654b,'roots'],[263,102,0xb3844c,'wax']
 ])coveredStall(u,v,5,k,a)
 for(let [u,v] of villageWells)drawWell(u,v)
 for(let p of [[-195,70],[-135,112],[-58,81],[86,41],[139,79],[171,104],[215.64,40.79],[319,117],[47,131],[-221,158]])hayCarts.push(p)
 // Rows are offset at the ends of the lanes, not a repeating building grid.
 const townPlots=[
 [-304,37],[-285,39],[-275,25],[-221,28],[-205,27],[-187,33],[-146,20],[-86,23],[28,23],[57,21],[72,22],[85,23],[112,21],[127,22],[165,21],[222,23],[293,22],[319,28],
 [-263,82],[-238,85],[-184,60],[-167,78],[-144,61],[-131,56],[-116,49],[-90,48],[-77,52],[-54,51],[58,48],[85,48],[160,54],[199,48],[224,52],[240,52],[256,52],[286,56],[303,57],[346,70],[360,80],
 [-273,113],[-230,115],[-182,100],[-158,95],[-145,103],[-116,92],[-98,87],[-83,84],[-57,93],[110,94],[135,95],[163,88],[178,88],[196,90],[225,98],[252,94],[283,93],[320,97],[354,105],
 [-282,166],[-206,141],[-143,143],[-117,135],[-106,150],[-81,132],[-65,134],[-42,129],[6,129],[23,128],[72,135],[95,129],[134,130],[149,133],[217,142],[246,136],[264,147],[285,151],[319,151],[363,161],
 [-288,220],[-177,194],[-82,197],[-11,181],[66,184],[143,183],[200,176],[236,194],[297,218],[346,204],
 [-271,238],[-186,248],[-100,233],[-51,247],[36,239],[89,246],[211,240],[242,243],[367,247],
 // Farmsteads and timber sheds on the far bank, leaving the river road open.
 [-211,-154],[-136,-128],[-91,-132],[-65,-145],[-36,-137],[63,-126],[91,-138],[191,-229],[353,-189],[477,-289],
 ]
 for(let [u,v] of townPlots){
   let wharf=v>0&&v<32,remote=v>176||v<0, sz=remote?12:9.2, w=sz+j(1.9),d=(wharf?6.7:remote?8.9:7.4)+j(1.3)
   if(u===199&&v===48)continue
   if(buildings.some(b=>abs(b.u-u)<(b.w+w)/2+1.03&&abs(b.v-v)<(b.d+d)/2+1.02))continue
   if(roadAt(u,v)[0]<4.2)continue
   let face=roadAt(u,v+8)[0]<roadAt(u,v-8)[0]?1:-1
   site(u,v,w,d,{front:face,style:wharf&&rand()<.39?'shed':remote&&rand()<.42?'barn':'house',
    storeys:remote?1:rand()<.49?2:1,surface:pick(['wood','wood','wood','plaster','stone','brick']),roof:rand()<.29?'gambrel':'gable',porch:rand()<.19})
 }
 // Small yards with deliberate through paths.
 for(const p of [
   [-245,177,-183,177],[-181,180,-181,214],[-246,215,-190,215],[-288,178,-288,211],
   [-35.72,189,-12,189],[-10,193,-10,216],[-7,216,3,216],[11,216,40,216],[41,216,41,189],[40,189,25,189],
   [-104,180,-49,180],[-166,151,-128,151],[53,122,53,134],[82,149,129,149],
   [202,198,266,198],[268,200,268,215],[214,218,246,218],
   [-212,69,-183,69],[-140,87,-136,87],[-119,87,-111,87],
   [304,179,357,179],[357,179,357,195],[300,193,300,215],
   [105,78,105,101],[104,102,138,102],[138,103,138,93],
   [278,84,300,84],[276,88,276,109],
   [54,-150,104,-150],[106,-149,106,-129],[117,-144,142,-144],
 ]){
   railing(...p)
   // Keep the random layout beyond this driveway stable.
   if(p[0]===-212)for(let k=0;k<8;k++)rand()
   if(p[1]===189&&p[2]===-12)for(let k=0;k<10;k++)rand()
 }
 for(let p of [[-4,168,38,168],[-4,168,-4,180],[-4,185,-4,198],[-4,198,22,198],[22,198,22,189],[9,189,9,198],[-4,189,.5,189],[5.5,189,13,189],[18,189,22,189],[38,168,38,177],[23,182,37,182],[23,182,23,189]])railing(...p)
 for(let p of [[-234,182,11,8],[-141,161,9,6],[28,188,12,7],[85,186,11,7],[198,210,10,6],[257,207,8,6],[321,204,12,8],[-184,87,7,7],[-297,148,8,6],[217,129,7,6],[-190,-130,12,8]]){
   site(...p,{style:'barn',roof:'gambrel',col:0x87503c})
 }
}


// The Gazette names the market house in 1781. In 1783 Schöpf found it in
// ruins. Neither dates the damage. This open frame with part of its roof
// gone is a playable conjecture, not the later market on Hiram Street.
function oldMarketHouse(){
 const saved=seed;seed=43325
 const x=132.4,z=41.978,y=height(x,z)+.02
 // Use the reported plan of the earlier market as a guide to the
 // wartime frame. 30 by 14 ft, Wall & Pickersgill, vol. 1, p. 283.
 // Scale from the old site template, keeping all the joinery, loose
 // boards and collision rectangles in the same coordinate frame.
 const sx=9.144/11.2,sz=4.2672/5.74
 const scaleX=a=>x+(a-x)*sx,scaleZ=b=>z+(b-z)*sz
 const layout=new T.Matrix4().makeScale(sx,1,sz).setPosition(x*(1-sx),0,z*(1-sz))
 function timber(g,...args){
   put(g,...args)
   const list=groups.get(g)
   list[list.length-1][0].premultiply(layout)
 }
 function marketWall(a,b,w,d,h){wall(scaleX(a),scaleZ(b),w*sx,d*sz,h)}
 const left=x-5.442,right=x+5.442
 const boards=[0x977665,0x785640,0x755b40,0x846245,0x93765a]
 buildings.push({u:x,v:z,w:9.144,d:4.2672,style:"market",front:1,y,H:3.04,x,z:z+2.1336})
 function brace(a,b,c,d,e,f,width=.146){
   const t=new V(d-a,e-b,f-c)
   timber(cube,(a+d)*.5,(b+e)*.5,(c+f)*.5,width,t.length(),width,pick(boards),t.normalize())
 }
 for(let k of [-1,1]){
   const v=z+2.762*k
   for(let i=0;i<5;i++){
      const u=left+i*2.721
      const base=height(scaleX(u),scaleZ(v))
      timber(masonry,u,base+.086,v,.526,.439,.534,0x867162)
      marketWall(u,v,.397,.397,2.86)
      timber(cube,u,y+1.36,v,.223,3.46,.224,pick(boards))
      if(i>0)brace(u-.77,y+3.017,v,u,y+2.122,v)
      if(i<4)brace(u+.77,y+3.017,v,u,y+2.122,v)
      for(let b of [1.86,2.61,2.824])timber(finepost,u,y+b,v+k*.098,.018,.071,.018,0x432c1b,HALF)
   }
   timber(cube,x,y+3.13,v,11.498,.255,.244,pick(boards))
   // Broken rear sill and boarded section round the old door.
   for(let i=0;i<62;i++){
     const a=left+.098+.173*i
     if(k>0&&(i<14||i>31)||k<0&&i>28&&i<42)continue
     if(k<0&&i>42&&i%4===1)continue
     const size=k===1?2.965:k===-1&&i<28?1.365+j(.171):.468+(i-42)*.066+j(.186)
     timber(cube,a,y+size*.5-.066,v+k*.068,.168+j(.012),size+.164,.095,pick(boards),0,0,j(.01))
   }
   for(let i=0;i<9;i++){
      const a=left+i*1.361
      const broken=i===7&&k===1
      let end=broken?.92:3.232
      brace(a,y+4.91,z,a,y+4.91-end*.612,z+k*end,.134)
      if(k===1&&i%2===0){
        timber(cube,a,y+3.22,z,.19,.223,5.845,0x77563e)
        brace(a,y+3.22,z,a,y+4.89,z,.134)
        for(let s of [-1,1])brace(a,y+3.18,z+s*1.76,a,y+4.16,z,.108)
      }
   }
   for(let row=0;row<8;row++){
      const b=.235+row*.399
      let end=k===-1?5.94:row===0?5.21:row===1?4.225:row<5?2.62+j(.171):2.05+j(.386)
      timber(shingle,x+(end-5.9)*.5,y+5.006-.612*b,z+k*b,end+5.9,.16,.533,0xbfa988,k*.549)
      // The ends of split shakes project unevenly beyond the laths.
      if(row===7||end<4)for(let i=0;i<(row===7?43:5);i++){
        const a=row===7?x-5.765+i*(end+5.91)/43:x+end+j(.416)
        timber(cube,a,y+4.96-.61*b,z+k*b,.218,.086,.696+j(.153),pick(boards),k*.549,j(.14),j(.088))
      }
   }
 }
 timber(cube,x,y+4.98,z,11.92,.255,.207,0x674734)
 marketWall(left+3.934,z+2.771,3.082,.265,3)
 marketWall(left+2.365,z-2.771,5.061,.264,1.25)
 marketWall(right-1.72,z-2.771,3.47,.259,1.64)
 const front=z+2.762
 const gate=left+4.081
 timber(shutters,gate,y+1.302,front+.181,1.521,2.721,.076,0x556758)
 for(let u of [-.799,.799])timber(cube,gate+u,y+1.333,front+.26,.112,2.776,.138,0x876a54)
 timber(cube,gate,y+2.725,front+.256,1.886,.165,.142,0x876a54)
 for(let h of [.418,2.341]){
   timber(metalwork,gate-.563,y+h,front+.236,.534,.093,.047,0x382d23)
   for(let i=0;i<3;i++)timber(finepost,gate-.73+.174*i,y+h,front+.275,.015,.025,.015,0x493926,HALF)
 }
 timber(metalwork,gate+.588,y+.98,front+.261,.117,.293,.071,0x2f2c22)
 timber(finepost,gate+.588,y+.98,front+.307,.029,.144,.034,0x261d17,HALF)
 marketSheet.set(scaleX(gate),y+1.593,scaleZ(front+.283)+.008)
 for(let b of [-1,1])for(let a of [-1,1])timber(finepost,gate+a*.395/sx,y+1.593+b*.187,front+.306,.009,.041,.009,0x584636,HALF)
 streetSign('Market House',scaleX(gate),scaleZ(front)+.967,y+2.911,false,3.378,0x543625)
 // A few empty benches, long planks and fallen roof debris in the bays.
 for(let [u,v]of [[x-3.92,z-1.4],[x-3.79,z+.76],[x+3.574,z-1.38]]){
   const h=height(scaleX(u),scaleZ(v))
   for(let s of [-1,1])for(let k of [-1,1])timber(cube,u+s*1.17,h+.364,v+k*.306,.133,1.051,.117,pick(boards))
   for(let i=-1;i<2;i++)timber(cube,u,h+.941,v+i*.316,2.959,.151,.303,pick(boards))
   marketWall(u,v,2.961,.947,1.02)
 }
 for(let i=0;i<31;i++){
   const u=x+3.46+j(2.574),v=z+.927+j(1.43),d=.22+rand()*.438
   timber(cube,u,height(scaleX(u),scaleZ(v))+.027+rand()*.04,v,d,.058,.132,pick(boards),j(.351),j(3),j(.23))
 }
 seed=saved
}
const marketSheet=new V()


// First Dutch Reformed church. Hunter and Butchko 2019, figs 2.1–2.2,
// Steele 1867, pp. 50–51. Roughly square, two doors, a four-sided roof.
// The detailed joinery and the interior work use these same centre lines.
const dutch={u:193.4,v:52.2,y:height(193.4,52.2)+.121,half:8.178,posts:[],hazards:[]}
function meetingFloor(u,v){
 const t=Math.max(abs(u-dutch.u),abs(v-dutch.v))-8.34
 const ground=height(u,v)
 return ground+(dutch.y-ground)*(1-smooth(t*.446))
}
function standMeetingHouse(){
 const {u,v,y,half:w}=dutch
 buildings.push({u,v,w:2*w,d:2*w,y,H:7.231,front:-1,x:u,z:v-w,style:'church'})
 const found=(x,z,w,d,h=2.88,kind='wall')=>{
   const item=wall(x+u,z+v,w,d,h)
   item.kind=kind
   dutch.hazards.push(item)
   return item
 }
 // Split both doors. The narrow leaf swings after the lower bolt slides.
 for(let s of [-1,1])found(s*4.648,-w,7.313,.379,6.66,'frame')
 found(-w,0,.38,2*w,6.66)
 found(0,w,2*w,.38,6.66)
 found(w,-6.974,.38,2.529,6.66)
 found(w,1.957,.38,12.457,6.66)
 dutch.lock=found(.566,-w,.936,.167,2.487,'bolt')
 for(let j of [-1,1]){
   found(.018,1.539*j,.47,.47,6.817,'pillar')
   // The outside bays are divided from the cross aisle and the wall pews.
   for(let i=0;i<6;i++)found(3.857*j,-3.246+i*.993,4.649,.553,1.041,'pew')
   found(j*7.225,.974,1.148,7.018,1.129,'pew')
 }
 found(0,6.897,5.119,2.127,2.93,'pulpit')
 found(3.068,6.673,.92,2.51,2.329,'pulpit')
 found(-.877,-2.929,.71,.327,.303,'stool')
 found(.914,.447,.677,.349,.323,'stool')
 // Foundations are full instances in the radiance bake.
 put(masonry,u,y-.564,v,16.758,1.028,16.758,0x817064)
 for(let s of [-1,1]){
   for(let dir of [0,1]){
     const a=dir?s*w:0,b=dir?0:s*w
     const facade=!dir&&s===-1,sideDoor=dir&&s===1
     const panels=dir?[-5,-1.673,1.673,5]:[-6.358,-3.31,3.31,6.358]
     const intervals=[]
     if(facade)intervals.push([-1.013,1.013,0,2.974])
     if(sideDoor)intervals.push([-5.723,-4.292,0,2.716])
     for(let spot of panels)if(!sideDoor||spot!==-5){
        intervals.push([spot-.751,spot+.751,1.164,5.6])
        dutch.posts.push({a:dir?a:spot,b:dir?spot:b,s,dir})
     }
     intervals.sort(([a],[b])=>a-b)
     let start=-8.31
     function stone(x,X,h,H){
        if(X-x<.012||H-h<.012)return
        const mid=(x+X)/2,m=u+(dir?a:mid),n=v+(dir?mid:b)
        put(masonry,m,y+(h+H)*.5,n,dir?.413:X-x,H-h,dir?X-x:.413,0xb5a190)
     }
     for(let [min,max,bottom,top] of intervals){
        stone(start,min,0,6.841)
        stone(min,max,0,bottom)
        stone(min,max,top,6.841)
        start=max
     }
     stone(start,8.31,0,6.841)
   }
 }
}

