
// Grace has turned out the lining. Right arm of the wearer, left from
// Boston's point of view. The napped edges of the tear separate, then
// the paper moves with a second pull. The other two have no pass.
function turnOutLining(coat,dye,front,wool,lining,welt){
 const backing=groupAt(coat)
 const under=(u,v)=>{
   const q=front(.029+.896*u,.413+.237*(1-v)+u*.019)
   return [q.x,q.y,.181+.013*sin(PI*u)+.006*sin(10*v+u*.926)]
 }
 skin(backing,under,29,18,lining,.175,.342)
 const edge=0x785435
 for(let u of [.014,.923])railLine(backing,v=>under(u,v),.0034,edge)
 for(let k=0;k<13;k++){
    const t=(k+.18)/13
    const p=under(t,.041),q=under(t+.034,.045)
    threadLine(backing,p[0],p[1],p[2]+.002,q[0],q[1],q[2]+.003,.0014,0x604323)
 }
 const hinge=groupAt(coat,-.162,-.455,.194)
 function hem(u,v){
    const [x,y,z]=under(u,v)
    const torn=(1-v)**12*(.009*sin(u*53.62)+.009*cos(u*14.434))
    return [x+.162,y+.455+torn,z-.183+.016*(1-v)*sin(11*u+v)+.021*sin(v*PI)]
 }
 skin(hinge,hem,49,14,wool,.218,.276)
 railLine(hinge,u=>hem(u,0),.0031,0xb79568)
 railLine(hinge,v=>hem(.003,v),.0032,dye[2])
 railLine(hinge,v=>hem(.999,v),.0032,dye[2])
 for(let k=0;k<17;k++){
    const [x,y,z]=hem(.042+k*.056,0)
    spoolCable(hinge,[[x,y,z],[x+.004*cos(k*7),y-.017,z+.003],[x+.003,y-.01+.017*cos(k),z+.012]],.00114,k%2?dye[0]:0x9d7e5b,7)
 }
 const slip=groupAt(coat,-.137,-.637,.221)
 slip.rotation.z=.133
 const slipPaper=new T.MeshStandardMaterial({color:0xe5d1a8,roughness:.926,side:T.DoubleSide})
 for(let j=0;j<4;j++){
    bit(slip,new RoundedBoxGeometry(.147,.151,.004,1,.0016),slipPaper,0,.001*j,.0036*j,1,1,1)
       .rotation.z=.021*sin(3.873*j)
 }
 const top=(u,v)=>[(u-.5)*.145,.078*v-.026*sin(PI*u),.018+.038*v*(1-v)]
 skin(slip,top,13,7,slipPaper)
 railLine(slip,u=>top(u,0),.0018,0xaf8657)
 for(let k=0;k<6;k++){
    const x=.003*sin(k*2.31),y=-.018+.005*cos(3.859*k)
    bit(slip,knobShape,k%2?0x963823:0x7c241a,x,y,.025+.0007*k,.021,.022,.007)
 }
 const seal=loopAt(slip,.002,-.017,.035,.017,.0017,0x5e1611)
 seal.rotation.x=0
 joinStillLife(backing);joinStillLife(hinge);joinStillLife(slip)
 let began=-20,gone=-20,amount=0,old=0
 return {
    tryIt(t){began=t},
    take(t){gone=t},
    update(t,open,hasPaper){
       const gap=t-began,last=t-gone
       const raised=open||gap<1.594
       const dt=Math.min(.08,t-old);old=t
       amount+=clamp((raised?1:0)-amount,-dt*3.2,dt*4.176)
       hinge.rotation.x=-2.582*smooth(amount)
       hinge.rotation.z=-.386*smooth(amount)
       hinge.scale.y=1-.406*smooth(amount)
       hinge.position.z=.194+.021*smooth(amount)
       // Keep the edge of the folded pass behind the fabric until revealed.
       slip.visible=hasPaper&&amount>.414||last<.392
       if(slip.visible){
          const s=last<.392?smooth(last/.392):0
          slip.position.set(-.137-.026*s,-.667+.066*amount-.26*s,.19+.006*amount+.394*s)
          slip.rotation.x=-.089-.417*s
          slip.rotation.z=.113-.263*s
          slip.scale.setScalar(1-.829*smooth(4*s-3))
       }
       return gap<1.316?.034*sin(16*gap)*Math.exp(-gap*3.7):0
    }
 }
}
function threeInMending(scene,board,block){
 const palette=[
   [0x76402c,0x8c593a,0x502d22,0xd5b888],
   [0x285889,0x336988,0x204965,0xcdb38e],
   [0xa57d58,0x865939,0x714d38,0xd8c6a7]
 ]
 const rack=groupAt(scene)
 const coats=[]
 board(3.226,2.602,-2.061,3.186,.116,.121,0x644332)
 for(let s of [-1,1]){
    const a=3.219+s*1.481
    board(a,2.878,-2.071,.079,.662,.079,0x694935)
    board(a,2.822,-2.271,.066,.558,.066,0x694935).rotation.x=-.937
 }
 for(let i=0;i<3;i++){
   const u=2.25+.939*i
   const cap=groupAt(rack,u,2.574,-2.061)
   loopAt(cap,0,-.027,.019,.052,.007,0x3f3129).rotation.y=HALF
   railLine(cap,t=>[.054*sin(PI*2*t),-.096+.067*cos(t*PI*2),.026],.009,0xa68f63,22,true)
   const holder=groupAt(scene,u,2.452,-2.073)
   const work={holder,palette:palette[i]}
   patchedCoat(scene,work)
   holder.scale.set(1.133,1.195+.0351*sin(i*3.94),.976)
   holder.rotation.y=i===1?-.078:i?.127:-.101
   holder.name='coat in for mending'
   coats.push({u,holder,inner:work.inner})
   softSpot(scene,u,-1.986,1.354,.894,.005,.521)
 }
 joinStillLife(rack)
 block(3.22,-2.07,2.937,.527)
 return coats
}

