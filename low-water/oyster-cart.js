// Open two-wheel handcart, shutters for the trays and one board for the
// shell Luke wants to keep. Leave the road behind the market open to drays.
function oysterCart(u,v){
 const foot=height(u,v)
 const cart=groupAt(S,u,foot,v)
 cart.visible=false
 const deck=groupAt(cart)
 const oak=paintedPlank(0xac7441),rim=paintedPlank(0x815a37),trim=paintedPlank(0x4a645b)
 const scrub=paintedPlank(0xd09c66)
 const dark=new T.MeshStandardMaterial({color:0x423228,roughness:.76})
 const iron=new T.MeshStandardMaterial({color:0x4f4439,metalness:.411,roughness:.419,map:texture('rock_face_03Diffuse')})
 const board=(a,h,b,w,t,d,m=oak)=>bit(deck,cube,m,a,h,b,w,t,d)
 const straight=(a,h,b,w,t,d,m)=>bit(deck,cube,m,a,h,b,w,t,d).rotation.y=HALF
 const wheel={turns:[],shaft:groupAt(cart,0,.418,.213),rim,trim,oak}
 wheel.shaft.scale.setScalar(.672)
 for(let s of [-1,1]){
    handWheel(wheel,s)
    const x=s*.348
    board(x,.661,.026,.049,.113,2.099,rim)
    board(x,.765,.054,.059,.112,2.139,trim)
    for(let i of [-1,1]){
       const z=.047+.972*i
       board(x,.721,z,.066,.278,.084,iron)
       nail(deck,x,.864,z,.013,iron)
    }
    board(.288*s,.457,.216,.105,.338,.219,oak)
    board(.241*s,.335,-.704,.081,.652,.071,trim).rotation.x=-.091
    board(.241*s,.051,-.678,.094,.052,.088,iron)
    threadLine(deck,.246*s,.591,-.626,.313*s,.877,-1.631,.041,oak)
    threadLine(deck,.306*s,.855,-1.534,.331*s,.954,-1.877,.026,rim)
    for(let i=0;i<9;i++)loopAt(deck,(.327-i*.001)*s,.951-.0092*i,-1.869+.033*i,.028,.005,0x6b5235).rotation.x=1.83
    softSpot(cart,s*.477,.213,.338,.821,.007,.722)
 }
 wall(u,v+.068,1.015,2.163,1.114)
 wall(u,v-1.407,.743,.873,.941)
 board(0,.418,.213,1.128,.096,.087,iron)
 for(let i=0;i<6;i++)board(-.291+i*.116,.651,.055,.114,.036,2.017)
 for(let i of [-1,1]){
   const z=.054+i*1.012
   for(let h of [.692,.783])straight(0,h,z,.044,.086,.685,trim)
   for(let s of [-1,1]){
     board(s*.232,.718,z+i*.019,.046,.19,.035,iron)
     nail(deck,s*.232,.813,z+i*.019,.0093,iron)
   }
 }
 for(let i=0;i<4;i++)board(.089,.846,.092+i*.173,.898,.046,.171,i===1?rim:scrub)
 board(-.287,.829,.726,.158,.079,.041,rim)
 board(.486,.884,.346,.033,.046,.728,oak)
 softSpot(cart,0,0,2.028,3.637,.007,.739)
 for(const m of [oak,trim,scrub,rim,iron,dark])joinByMaterial(deck,m)
 const stock=createOysters()
 const bed=groupAt(cart,-.01,.772,-.515)
 const heap=[]
 for(let i=0;i<5;i++)for(let j=0;j<7;j++)for(let k=0;k<3;k++){
    const x=(j-3)*.09,z=(i-2)*.167
    const h=.137*(1-(x*x*4+z*z*3))
    if(k===2&&h<.031)continue
    heap.push([x+.019*sin(i+j*k*2.38),h+(k-1)*.054+.023*rand(),z+.031*(rand()-.5),
       .974*rand()-.496+i*PI,.654*(rand()-.5),1.56*(rand()-.5),1.07+.12*rand()])
 }
 stock.load(bed,heap)
 const scraps=groupAt(cart,-.06,.881,.957)
 stock.load(scraps,Array.from({length:19},(_,i)=>[.457*(rand()-.5),-.022-.081*rand(),.114*(rand()-.5),rand()*6.28,.444*rand(),rand()-.5,.95+.3*rand()]),true)
 const ground=groupAt(cart)
 stock.load(ground,Array.from({length:32},(_,i)=>{
    let x=.825*(rand()-.5),z=2.231*(rand()-.5)
    return [x,.014+height(u+x,v+z)-foot,z,tau*rand(),.46*(rand()-.5),i%2?PI:.167*rand(),.416+.581*rand()]
 }),true)
 const flap=groupAt(cart,-.047,.829,-.493)
 const mat=washMaterial(blueEdge(1,false),0xb4ab8c)
 mat.vertexColors=false
 const shade=skin(flap,(u,v)=>{
    const x=u-.5,z=(v-.5)*1.256
    const down=smooth((abs(z)-.44)/.213)
    const side=smooth((abs(x)-.386)/.167)
    return [x*(1-.158*side),.255-x*x*.521-.293*z*z-.126*side-.215*down+.012*cos(x*56+z*6),z*(1-.127*down)]
 },44,42,mat,1.3,1.9)
 shade.material.side=T.DoubleSide
 foldedGoods(cart,-.041,.884,.499,.56,.232,.057,2,false,.042,3)
 const block=bit(cart,coinShape,scrub,-.168,.891,.116,.151,.036,.153)
 for(let j=0;j<5;j++)softSpot(cart,.211*j-.44,-.152,.277,.21,.821,.37)
 const plate=mesh(vessel([[0,.004],[.092,.003],[.129,.021],[.151,.036],[.15,.041],[.134,.041],[.129,.034],[.092,.016],[0,.021]],53),
     new T.MeshStandardMaterial({color:0x9e6338,roughness:.343,map:texture('rock_face_03Diffuse')}),cart)
 plate.position.set(.279,.869,.202)
 plate.castShadow=plate.receiveShadow=true
 const lunch=stock.clam(cart)
 lunch.top.visible=false
 lunch.g.position.set(.275,.92,.201)
 lunch.g.rotation.y=-.738
 lunch.g.scale.setScalar(1.238)
 softSpot(cart,.279,.202,.472,.522,.871,.671)
 const lean=groupAt(cart,.262,.914,-.155)
 const pile=[]
 for(let j=0;j<5;j++)pile.push([.006+.013*sin(j*13),.011+j*.011,-.027,sin(j)*.631,0,.189*sin(j*31.4),1+.122*cos(19*j)])
 board(.24,.862,-.165,.392,.061,.343,rim)
 stock.load(lean,pile,true)
 const pick=stock.clam(lean,2)
 pick.g.position.set(.023,.094,-.022)
 pick.g.rotation.set(-.141,-.085,.178)
 pick.top.visible=pick.soft.visible=pick.fluid.visible=false
 const flesh=stock.clam(cart,1)
 const tool=groupAt(cart)
 bit(tool,coinShape,oak,0,0,0,.017,.131,.016).rotation.z=HALF
 bit(tool,coinShape,iron,.059,0,0,.0178,.019,.0178).rotation.z=HALF
 bit(tool,cube,rubbedEdge,.105,0,0,.084,.0042,.022)
 bit(tool,knobShape,rubbedEdge,.143,0,0,.017,.0022,.01)
 bit(tool,coinShape,wheelEdge,-.061,0,0,.0186,.01,.0186).rotation.z=HALF
 // A little wet dish towel, and a box of the empty top shells below it.
 const wet=softSpot(cart,-.169,.105,.394,.387,.911,.468)
 return {cart,u,v,foot,plate,lean,lunch,pick,tool,flesh,block,wet,bed,flap,stock,ground}
}

