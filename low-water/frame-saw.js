
// A thin blade between two turned handles. A toggle twists the cord
// at the back. The blade can rotate in the cheeks without having to
// swing the whole frame through the work.
function narrowSaw(parent){
 const frame=groupAt(parent)
 const iron=workMetal(0x786c5f,.565)
 const brass=workMetal(0xc28e49,.679,1)
 const ash=surface('weathered_planks',0xa5703c)
 const pear=surface('old_planks_02',0x98502c)
 const rod=groupAt(frame)
 bit(rod,cube,iron,0,0,0,.021,.592,.006)
 const teeth=timberFrame(rod,iron)
 for(let i=0;i<65;i++)teeth.add(.011,-.288+i*.009,.0007,.008,.006,.007,0,0,.473)
 teeth.end()
 for(let side of [-1,1]){
    let head=groupAt(frame,0,side*.312,0)
    head.rotation.x=side===1?0:PI;head.scale.z=side
    const shape=new T.Shape()
    shape.moveTo(.042,.017)
    shape.quadraticCurveTo(.048,.05,.018,.048)
    shape.bezierCurveTo(-.27,.043,-.461,.014,-.554,.022)
    shape.lineTo(-.646,.035)
    shape.bezierCurveTo(-.711,.019,-.758,.006,-.901,.024)
    shape.lineTo(-.906,-.026)
    shape.bezierCurveTo(-.753,-.014,-.617,-.012,-.598,-.04)
    shape.bezierCurveTo(-.581,-.11,-.548,-.06,-.527,-.046)
    shape.quadraticCurveTo(-.335,-.016,.004,-.049)
    shape.quadraticCurveTo(.043,-.05,.042,.017);shape.closePath()
    const cheek=bit(head,new T.ExtrudeGeometry(shape,{depth:.031,bevelSegments:2,bevelThickness:.004,bevelSize:.004}),ash,-.016,0,0,1,1,1)
    cheek.rotation.y=HALF
    cheek.scale.x=-1
    for(let c of [-1,1]){
       bit(head,coinShape,brass,c*.024,0,-.586,.015,.008,.015).rotation.z=HALF
    }
    let collar=groupAt(rod,0,.314*side,0)
    collar.rotation.z=side<0?PI:0
    bit(collar,coinShape,iron,0,-.017,0,.011,.157,.011)
    bit(collar,vessel([[0,0],[.027,.003],[.028,.015],[.02,.025],[.022,.073],[.027,.077],[.024,.094],[0,.096]]),brass,0,.035,0,1,1,1)
    bit(collar,vessel([[0,0],[.029,.003],[.033,.016],[.032,.026],[.026,.035],[.022,.058],[.028,.092],[.032,.146],[.032,.172],[.029,.184],[.021,.193],[0,.197]]),
       pear,0,.116,0,1,side>0?1:.424,1)
    threadLine(collar,-.021,-.059,0,.022,-.059,0,.0047,iron)
 }
 bit(frame,new RoundedBoxGeometry(.049,.592,.053,3,.012),surface('weathered_planks',0xbb8752),0,0,-.586,1,1,1)
 const tension=groupAt(frame,0,0,-.884)
 for(let side of [-1,1]){
    const cord=new T.CatmullRomCurve3(Array.from({length:122},(_,i)=>{
       const f=i/121,t=f*58
       return new V(side*.0091*cos(t),-.335+.67*f,side*.0091*sin(t))
    }))
    bit(tension,new T.TubeGeometry(cord,122,.0059,7,false),0xcbae71,0,0,0,1,1,1)
    for(let i=0;i<2;i++){
       let k=rolledBand(tension,0,side*(.316+i*.013),0,.034,.005,0xaa874f,24)
       k.rotation.set(0,0,HALF-.047*i)
    }
 }
 bit(frame,new RoundedBoxGeometry(.017,.033,.441,3,.008),pear,0,.016,-.826,1,1,1).rotation.x=.121
 return {frame,rod}
}

// Use the very same line for the chalk, the kerf, the drop, and the test
// for keeping the saw in the cut. Surfaces meet along uncut grain.
function wheelBlank(parent,path,i){
 const g=groupAt(parent)
 const wood=surface('old_planks_02',[0xe8b974,0xe1a86c,0xd6a766][i])
 wood.customProgramCacheKey=()=>'jacob-oak'
 wood.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 grainAt;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       grainAt=position.xy;
    `)
    s.fragmentShader='varying vec2 grainAt;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float x=grainAt.x,y=grainAt.y;
       float twist=y+.029*sin(3.33*x+5.02*y)+.0053*sin(6.36*x+8.72*y);
       float knots=length(grainAt*vec2(.56,1.17)-vec2(-.189,.104));
       float bend=.073*exp(-86.*knots*knots);
       float fibre=216.*(twist-bend);
       float curl=.5+.5*cos(fibre+4.31*sin(7.11*y-5.7*x)+.271*sin(46.12*x+11.6*y));
       float ridge=1.-.123*pow(curl,4.)-.092*pow(.5+.5*cos(1.717*fibre),5.);
       diffuseColor.rgb*=ridge*(1.16-.371*exp(-636.*knots*knots));
    `)
 }
 const waste=groupAt(g,0,0,.264)
 const edge=surface('weathered_planks',0xb67a47)
 for(let side of [-1,1]){
    const shape=new T.Shape()
    const first=path[0],end=path[path.length-1]
    const wall=side===1?.326:-.399
    shape.moveTo(first[0],-wall)
    for(let [x,y]of path)shape.lineTo(x,-y)
    shape.lineTo(end[0],-wall)
    shape.closePath()
    const piece=new T.ExtrudeGeometry(shape,{depth:.112,bevelEnabled:false})
    const p=piece.attributes.position,uv=piece.attributes.uv
    for(let k=0;k<p.count;k++){
       const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
       uv.setXY(k,[.019,.179,.463][i]+(y+.356)*.143,(x+.821)*.527+i*.132+z*.048)
    }
    const stock=mesh(piece,[wood,edge],side>0?waste:g)
    stock.castShadow=stock.receiveShadow=true
    stock.position.set(0,.354,side>0?-.264:0)
    stock.rotation.x=-HALF
 }
 if(i===2){
   // Jacob's third curve detours around this locating pin. Driven into
   // the piece that stays on the bench, just behind the chalk.
   const pin=workMetal(0x483830,.549)
   bit(g,coinShape,pin,-.354,.467,-.188,.035,.066,.035)
   bit(g,new T.OctahedronGeometry(.035,1),pin,-.354,.498,-.188,.991,.367,.964)
   softSpot(g,-.354,-.188,.193,.147,.468,.62)
 }
 return {g,waste}
}

function crookBench(parent){
 const oak=surface('weathered_planks',0x7c4f2c)
 for(let side of [-1,1]){
    const jaws=groupAt(parent,side*.901,0,-.022)
    bit(jaws,new RoundedBoxGeometry(.159,.357,.721,3,.012),oak,0,.177,0,1,1,1)
    bit(jaws,cube,surface('old_planks_02',0x8b6343),0,.361,0,.133,.174,.723)
    for(let k of [-1,1]){
       bit(jaws,coinShape,oak,.005,.456,.26*k,.047,.146,.047)
       bit(jaws,vessel([[0,0],[.056,.006],[.059,.019],[.046,.024],[.043,.049],[.054,.052],[.049,.067],[.028,.071],[0,.073]],12),
          surface('old_planks_02',0x724122),.005,.502,.26*k,1,1,1)
       if(k<0)bit(jaws,new RoundedBoxGeometry(.212,.031,.084,2,.004),workMetal(0x665749,.424),-.049*side,.491,-.288,1,1,1)
    }
    softSpot(parent,side*.901,0,.411,1.156,.003,.663)
 }
 softSpot(parent,0,0,2.326,1.411,.002,.559)
 const ruler=groupAt(parent,0,0,.486)
 ruler.rotation.y=-.066
 smallRule(ruler,0,0,1.608)
 for(let i of [0,1]){
    const chalk=bit(parent,coinShape,0xe7dcb5,.792+i*.15,.022,.513,.018,.14+.052*i,.018)
    chalk.rotation.set(HALF,1.196-i*1.775,-.023)
 }
}

