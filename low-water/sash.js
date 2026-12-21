// A sliding lower sash, with a nailed-on stop on the room side. The frame
// on the bench and the frame over the sill are literally the same object.
// The upper light stays fixed. No pulleys or counterweights.
const sillLevel=1.125,stopFace=4.568,stopLine=-.53,studY=[1.236,1.529,1.885]
const sashMetal=new T.MeshStandardMaterial({color:0x554f46,roughness:.319,metalness:.28})
const brightIron=new T.MeshStandardMaterial({color:0xaaa7a2,roughness:.291,metalness:.362})
function joinBoard(p,a,h,b,w,l,d,tone=0xe4c794,dark=false,key='old_planks_02'){
 const o=bit(p,cube,timber(key,tone,dark),a,h,b,w,l,d)
 o.userData.stock=key
 return o
}
function wroughtPin(p,x,y,z,i=0){
 const nail=groupAt(p,x,y,z)
 // Flattened rose head, four hammered facets, and a tapered square shank.
 const head=new T.CylinderGeometry(.0067,.012,.0055,5)
 bit(nail,head,brightIron,-.0023,0,0,1,.99,1).rotation.z=HALF
 bit(nail,coinShape,ironTone,.0005,0,0,.0117,.0026,.0117).rotation.z=HALF
 bit(nail,new T.CylinderGeometry(.0006,.004,.065,4),sashMetal,.033,0,0,1,1,1).rotation.z=-HALF
 nail.rotation.x=i*1.57+.371
 return nail
}
function makeSashStop(p,side,dark){
 const strip=groupAt(p,stopFace,1.125,side*.53)
 const faded=side>0?0xaf9680:0xb49d83
 joinBoard(strip,.019,.779,0,.038,1.558,.062,faded,dark)
 joinBoard(strip,.004,.779,side*.031,.027,1.558,.006,0xbca98e,dark)
 joinBoard(strip,.008,.779,-side*.031,.023,1.558,.008,0xc8ae8d,dark)
 // Narrow, torn line of paint along the edge.
 for(let i=0;i<46;i++){
   let y=.021+i*.032
   if(sin(i*6.71)>.57)continue
   joinBoard(strip,-.0007,y,-side*(.028+.001*sin(i*5.427)),.002,.012+.013*cos(i*3.714),.001+.004*abs(sin(i*7.334)),i%2?0x694321:0xe7c893,dark)
 }
 fitWoodwork(strip,[...strip.children],dark)
 for(let [i,y] of studY.entries()){
   bit(strip,coinShape,0x291b14,0,y-1.125,0,.0068,.0029,.0068).rotation.z=HALF
   if(side>0)wroughtPin(strip,0,y-1.125,0,i)
 }
 return strip
}
function pincers(parent){
 const p=groupAt(parent)
 // Origin between the jaws. Handles extend along negative X into the room.
 const limbs=[]
 for(let s of [-1,1]){
   const base=groupAt(p,-.041,0,s*.005)
   limbs.push(base)
   const smith=(points,r,metal)=>{
     const curve=new T.CatmullRomCurve3(points.map(([a,h,b=0])=>new V(a,h*s,b*s)))
     return bit(base,new T.TubeGeometry(curve,24,r,8,false),metal,0,0,0,1,1,1)
   }
   smith([[-.194,-.023],[-.155,-.033],[-.106,-.031],[-.064,-.02],[-.018,-.016],[.005,.002]],.0072,sashMetal)
   smith([[-.029,-.018],[-.012,-.013],[.003,.003],[.009,.019],[.021,.027],[.035,.024,-.003],[.041,.008,-.005]],.0091,ironTone)
   bit(base,cube,brightIron,.042,.008*s,-.004*s,.006,.009,.02)
   bit(base,knobShape,sashMetal,-.194,-s*.023,0,.009,.008,.007)
 }
 bit(p,coinShape,ironTone,-.041,0,0,.017,.029,.017).rotation.x=HALF
 bit(p,coinShape,brightIron,-.041,0,0,.007,.031,.007).rotation.x=HALF
 p.userData.limbs=limbs
 return p
}
function sashHammer(p){
 const o=groupAt(p)
 const iron=sashMetal
 bit(o,coinShape,brightIron,-.006,0,0,.015,.012,.015).rotation.z=HALF
 bit(o,coinShape,iron,-.023,0,0,.012,.032,.012).rotation.z=HALF
 bit(o,new RoundedBoxGeometry(.052,.041,.033,2,.004),iron,-.052,0,0,1,1,1)
 for(let s of [-1,1]){
   let line=new T.CatmullRomCurve3([[-.07,.002,s*.003],[-.09,.007,s*.006],[-.113,-.003,s*.009],[-.132,-.016,s*.011]].map(p=>new V(...p)))
   bit(o,new T.TubeGeometry(line,12,.006,7,false),iron,0,0,0,1,1,1)
 }
 const handle=vessel([[0,-.277],[.011,-.277],[.014,-.264],[.012,-.135],[.009,-.044],[.012,.024],[0,.024]],16)
 bit(o,handle,timber('weathered_planks',0xa8743e,false),-.056,0,0,1.31,1,1)
 return o
}
function buildSash(scene,dark){
 const casework=groupAt(scene)
 const soft=new T.PointLight(dark?0x96bcf5:0xffe8bb,dark?.53:.97,2.67,1.531)
 soft.position.set(3.715,2.195,.26)
 scene.add(soft)
 const stile=(a,h,b,w,l,d,c)=>joinBoard(casework,a,h,b,w,l,d,c,dark)
 for(let s of [-1,1]){
    stile(4.698,1.89,s*.667,.152,1.606,.24,0x574333)
    stile(4.656,1.897,s*.575,.102,1.603,.043,0x634931)
    stile(4.616,1.902,s*.696,.111,1.632,.242,0x987961)
    for(let [a,b,w,d,t]of [[4.55,.642,.022,.075,0x9d8464],[4.534,.601,.019,.015,0xcfac7f],[4.547,.783,.026,.062,0x886748],[4.53,.804,.029,.022,0xad8b64],[4.554,.818,.041,.012,0x704828]]){
      stile(a,1.9,s*b,w,1.64,d,t)
    }
 }
 stile(4.625,1.055,0,.361,.118,1.825,0x774931)
 stile(4.571,1.103,0,.471,.044,1.862,0xb39467)
 stile(4.334,1.109,0,.017,.025,1.85,0xc7a774)
 stile(4.336,1.088,0,.009,.01,1.84,0x653515)
 stile(4.644,2.744,0,.283,.123,1.769,0x8d6c4d)
 stile(4.599,2.815,0,.314,.044,1.823,0xaf8e6c)
 stile(4.608,2.839,0,.337,.019,1.86,0xd7bb8b)
 const leaf=groupAt(scene,4.641,sillLevel,0)
 const fixed=groupAt(scene,4.692,2.05,0)
 function lights(t,n,top){
    const rail=(a,h,b,w,l,d,c)=>joinBoard(t,a,h,b,w,l,d,c,dark)
    const height=.304*n+.055,cream=top?0xc8b597:0xe1caa0
    for(let s of [-1,1]){
       rail(0,height*.5,s*.507,.046,height,.072,cream)
       rail(-.014,height*.5,s*.472,.019,height-.059,.015,0xeece98)
       rail(-.019,height*.5,s*.47,.006,height-.066,.007,0xffe3b4)
       rail(0,height*.5,s*.156,.037,height-.039,.023,cream)
       rail(-.019,height*.5,s*.156,.012,height-.049,.009,0xfbe1b6)
    }
    rail(0,.036,0,.046,.072,.949,0xc5a982)
    rail(-.017,.072,0,.018,.016,.937,0xffdfb3)
    rail(0,height-.028,0,.047,.056,.948,cream)
    rail(-.017,height-.056,0,.018,.016,.937,0xffdaaa)
    for(let i=1;i<n;i++){
       rail(0,.304*i+.035,0,.039,.022,.949,0xc1a27c)
       rail(-.019,.304*i+.035,0,.012,.01,.95,0xf3d7a4)
    }
    if(!top){
      // Finger lift planed into the lower rail.
      rail(-.032,.052,0,.023,.023,.481,0x8d6240)
      rail(-.043,.062,0,.017,.013,.495,0xb5966b)
      rail(-.042,.066,0,.01,.009,.498,0xd7ba8a)
    }
    fitWoodwork(t,[...t.children],dark)
    for(let s of [-1,1])for(let h of [.039,height-.033]){
       bit(t,coinShape,0x9c784c,-.023,h,.491*s,.005,.003,.005).rotation.z=HALF
    }
 }
 lights(fixed,2,true)
 lights(leaf,3,false)
 fitWoodwork(casework,[...casework.children],dark)
 const strip=makeSashStop(scene,-1,dark)
 makeSashStop(scene,1,dark)
 const pins=studY.map((y,i)=>wroughtPin(scene,stopFace,y,stopLine,i))
 const prop=groupAt(scene,4.449,sillLevel,.706)
 joinBoard(prop,0,.27,0,.036,.54,.047,0xad7747,dark)
 joinBoard(prop,-.019,.224,.018,.003,.435,.009,0xd59e62,dark)
 joinBoard(prop,.003,.534,0,.039,.012,.048,0x715537,dark)
 fitWoodwork(prop,[...prop.children],dark)
 prop.rotation.z=-.135
 const hand=groupAt(scene)
 const cuff=makeFist(hand,'palm')
 hand.visible=false
 const o={casework,strip,leaf,pins,prop,hand,cuff,lift:0}
 if(!dark){
    const dish=groupAt(scene,4.436,sillLevel,-.186)
    softSpot(dish,0,0,.33,.284,.001,.88)
    tavernWare(dish,[[0,.005],[.066,.005],[.081,.011],[.098,.042],[.098,.051],[.091,.054],[.088,.041],[.07,.018],[.061,.015],[0,.015]],0x965224,0,0,0,[1,1,1],.39)
    loopAt(dish,0,.049,0,.096,.003,0xf0c181)
    const tongs=pincers(scene),hammer=sashHammer(scene),grip=groupAt(scene)
    const glove=makeFist(grip)
    grip.visible=false
    const mark=softSpot(scene,4.438,.204,.211,.423,sillLevel+.002,.775)
    Object.assign(o,{dish,tongs,hammer,grip,glove,mark})
 }
 return o
}
