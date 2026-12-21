
// Goods on the waterfront. Warping the sheets and outline of each seam
// together keeps the rope, cloth, corks and eyes in a single surface.
function railLine(set,F,r,col,n=42,closed=false){
 const path=Array.from({length:n+1},(_,i)=>F(i/(closed?n+1:n)))
 return spoolCable(set,path,r,col,n+6,closed)
}
function loopOfLine(set,u,h,v,d=.24,rise=.64,n=5,col=0xac8350){
 const coils=groupAt(set,u,h,v)
 for(let i=0;i<n;i++){
    railLine(coils,t=>{
       const x=t*tau,rough=sin(i*7.912+t*tau)
       return [
         (d+.018*rough)*sin(x)*(.73-.407*cos(x)),
         -(rise+.046*sin(i*12.251))*(1-cos(x))*.5,
         i*.0218+.02*sin(2*x+i)
       ]
    },.0145,i%3?col:0x9d703b,29,true)
 }
 for(let i=0;i<5;i++){
   const y=-rise*.118-.016*i
   railLine(coils,t=>[.115*sin(t*tau),y+.014*sin(t*tau+.412),n*.01+.122*cos(t*tau)],.012,col,12,true)
 }
 return coils
}
function lineBrake(set,u,y,z,w,h=.41){
 const block=groupAt(set,u,y,z)
 bit(block,knobShape,0x83522b,0,-h/2,0,w,h*.5,w*.631)
 for(let s of [-1,1])threadLine(block,s*w,.005,0,s*w,-h,-.02,.014,ironTone)
 threadLine(block,0,0,0,0,-h,0,.032,ironTone)
 bit(block,coinShape,ironTone,0,-h*.521,.014,w*.23,w*1.43,w*.23).rotation.x=HALF
 for(let k of [0,h])loopAt(block,0,-k,0,w*.39,.013,0x342a25).rotation.x=0
 return block
}
function sheetsOnHorse(set,env,fish=false){
 const {board,block,contact}=env
 const texture=surface('rough_linen',fish?0xc1a57f:0xd8c4a3)
 texture.side=T.DoubleSide
 const a=fish?-3.62:3.46,z=-2.793
 block(a,z,1.97,1.286);contact(a,z,3.492,2.381)
 for(let s of [-1,1]){
    for(let t of [-1,1]){
       board(a+.783*s,.596,z+.286*t,.073,1.339,.079,0x795233).rotation.x=-t*.477
    }
    board(a,.322,z+s*.44,1.743,.063,.075,0x71492c)
 }
 board(a,1.191,z,1.942,.066,.114,0x855938)
 const wrap=(u,v)=>{
    const d=v*2-1,x=u*1.474-.743
    return [a+x,1.251-.816*(Math.sqrt(d*d+.0064)-.08)+.035*cos(x*37)*d+.047*abs(d)*sin(7*x),
     z+.24*d+.062*Math.tanh(d*14)+abs(d)*(.061*sin(u*27)+.044*cos(u*47+v*1.9))]
 }
 const sheet=skin(set,wrap,57,25,texture,1.3,1.5)
 for(let v of [.012,.988])railLine(set,u=>wrap(u,v),.005,fish?0x815841:0x885138,60)
 for(let u of [.039,.697])railLine(set,v=>wrap(u,v),.008,0x90674b)
 return sheet
}

function hangCourse(set,env){
 const {board,block,contact,scene}=env
 // A partly finished course hangs from temporary stops under the loft beams.
 const linen=surface('rough_linen',0xffeac6)
 linen.side=T.DoubleSide
 const end=(u,v)=>{
   const curl=.017*cos(37*u+1.4*v)+.036*sin(78*u+1.8*v)+.16*sin(7.7*u-1.2*v)
   const hem=1.087+1.101*u*u+.139*cos(7.6*u)+.061*sin(20*u)
   const head=3.572-.27*sin(PI*u)-.43*u+.11*sin(tau*2.4*u)
   const ext=.087+.075*sin(11.776*u+v)+.032*cos(29*u-1.6*v)
   return [-4.426+6.239*u+.186*v+.3*(1-v)*sin(5.4*u),hem*(1-v)+head*v+curl*.17,
         -3.15+.219*(1-v)+curl+.137*sin(33.15*u+ext*5)*(1-v*.51)]
 }
 skin(set,end,167,38,linen,4.51,1.786)
 for(let j=0;j<=11;j++){
   const u=j/11
   railLine(set,v=>{const [x,y,z]=end(u,v);return [x,y,z+.008]},!j||j===11?.014:.0058,j===0||j===11?0xb29255:0xb49c7c)
   if(j<11){
       railLine(set,v=>{const [x,y,z]=end(u+.0051,v);return[x,y,z+.006]},.005,0xe7d9b9)
   }
 }
 for(let v of [0,1]){
   railLine(set,u=>end(u,v),.0195,0x9a7e51,168)
   railLine(set,u=>{const [x,y,z]=end(u,v+(v?-.023:.026));return [x,y,z+.011]},.007,0xb5a173,168)
 }
 const lightOak=0xb4a078
 for(let j=0;j<=10;j++){
   const [x,y,z]=end(j/10,1)
   loopAt(set,x,y,z,.05,.011,lightOak).rotation.x=0
   if(j%2)continue
   threadLine(set,x,y+.034,z,x,4.155,-3.48,.011,0xa28b63)
   board(x,4.003,-3.48,.061,.175,.136,0x845331)
 }
 const [u,h,v]=end(0,0)
 loopAt(set,u,h,v,.075,.017,0x9e8050).rotation.x=.629
 // Warm secondary illumination through the hanging flax, cheap in shadow.
 const sailGlow=new T.PointLight(0xffe3b9,4.16,4.01,1.91)
 sailGlow.position.set(-2.34,2.682,-2.017);scene.add(sailGlow)
 block(-1.806,-3.165,5.42,1.064)
 for(let k=0;k<3;k++){
   const x=-3.897+1.071*k
   const s=groupAt(set,x,0,-2.938)
   for(let j=0;j<3;j++){
      const pile=bit(s,knobShape,0xc2ae91,-.012,.169+j*.26,-.064,.566,.23,.46)
      pile.rotation.y=sin(k*9.43+j*4.89)*.12
      pile.scale.x-=.025*j
   }
   for(let d of [-1,1])railLine(s,t=>[.242*d+.015*sin(t*tau+k),.429+.447*cos(t*tau),-.064+.447*Math.tanh(2*sin(t*tau))],.018,0x81522e,26,true)
   contact(x,-2.96,1.989,1.796)
 }
 lineBrake(set,1.836,3.048,-2.29,.135,.36)
 spoolCable(set,[[1.85,3.058,-2.29],[1.71,2.898,-2.256],[1.822,2.702,-2.315],[2.33,1.973,-3.17],[2.57,1.047,-3.527]],.022,0xa58457)
 board(2.641,1.086,-3.7,.074,.082,.413)
 loopOfLine(set,2.651,1.109,-3.554,.241,.949,6)
 sheetsOnHorse(set,env)
}


// Knot the twine in pairs of swept diagonals. Taper under its own weight.
// Independent tubes keep the holes open at oblique angles without alpha noise.
function drySeine(set,env){
 const {board,contact,block}=env
 const top=u=>2.71-.489*abs(sin(tau*1.5*u))+.128*sin(PI*4*u)
 const web=(u,v)=>{
    const fold=.132*cos(18.7*u+.71*v)+.066*cos(52*u-.613*v)
    return [-1.75+6.033*u+.294*(1-v)*cos(PI*4.69*u),
       top(u)-(.787+.342*sin(PI*u)+.093*cos(tau*4*u))*(1-v),
       -3.273+fold+.149*sin(PI*v)-.25*(1-v)+.092*sin(PI*u*4)*(1-v)]
 }
 const materials=[0xb3986e,0x916d41,0xbda273]
 const pieces=[]
 for(let j of [-1,1])for(let k=0;k<54;k++){
   const m=k/41,n=.297,t=Math.min(1,m/n),r=Math.max(0,(m-1)/n)
   if(t-r<.004)continue
   const path=[]
   const steps=1+Math.ceil((t-r)*36)
   for(let i=0;i<=steps;i++){
      let v=r+(t-r)*i/steps,u=m-v*n
      path.push(new V(...web(u,j<0?v:1-v)))
   }
   const curve=new T.CatmullRomCurve3(path,false)
   const tube=new T.TubeGeometry(curve,steps,.0057,4,false)
   pieces.push(bunch(tube,materials[k%3],0,0,0,1,1,1))
 }
 const net=mesh(joinGeometry(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.894}),set)
 net.castShadow=true;net.receiveShadow=true
 for(let v of [0,1])railLine(set,u=>web(u,v),v?.021:.012,0x926438,112)
 for(let u of [0,1])railLine(set,v=>web(u,v),.013,0x926438)
 for(let i=0;i<23;i++){
   const u=(i+.5)/23,p=web(u,1),q=web(u+.009,1)
   const grip=groupAt(set,...p)
   grip.rotation.z=Math.atan2(q[1]-p[1],q[0]-p[0])
   bit(grip,knobShape,i%7===3?0xb13d28:0xcaa66e,0,0,0,.086,.061,.061)
   for(let s of [-1,1])loopAt(grip,.042*s,0,0,.052,.005,0x796340).rotation.z=HALF
   if(i%2===1)bit(set,knobShape,0x695d51,...web(u,0),.033,.036,.038)
 }
 for(let i=0;i<4;i++){
    let [x,y,z]=web(i/3,1)
    board(x,y-.032,(z-3.814)*.5,.092,.106,z+3.995,0x81542d)
    board(x,y-.253,-3.775,.143,.853,.118,0x7b4b25)
    board(x,y-.213,z-.177,.077,.546,.055,0x765137).rotation.x=.879
    const eye=loopAt(set,x,y,z-.012,.066,.009,0xc59055)
    eye.rotation.x=.2
 }
 board(1.23,.882,-3.34,6.146,.079,.863,0x926945)
 for(let a of [-1.65,1.215,4.06]){
   for(let s of [-1,1])board(a,.437,-3.32+.32*s,.119,.877,.091,0x674732)
 }
 block(1.249,-3.338,6.11,1.122);contact(1.247,-3.312,8.14,2.342)
 // A repaired basket against a stack of corks and netting needles.
 for(let i=0;i<3;i++){
    const a=2.22+.769*i
    const creel=basketAt(set,a,.922,-3.268,i===1?0x765235:0x9d6939)
    creel.rotation.y=.63*sin(8.74*i)
    for(let k=0;k<7;k++){
       const x=.124*cos(k*5.24),z=.146*sin(k*5.24)
       bit(creel,knobShape,k%4===1?0x9d3727:0xb79c69,x,.256+.012*k,z,.061,.099,.059)
    }
 }
 for(let x of [-1.109,-.397,.262]){
    for(let i=0;i<7;i++)loopAt(set,x,.939+i*.037,-3.296,.216+.024*sin(i*14.22+x),.021,0xad855e)
 }
 loopOfLine(set,-1.749,2.748,-3.153,.245,1.277,6)
 sheetsOnHorse(set,env,true)
 board(-2.496,2.607,-3.788,2.168,.105,.167)
 for(let j=0;j<3;j++){
    const x=-3.401+.471*j
    board(x,2.618,-3.53,.064,.063,.576)
    loopOfLine(set,x,2.656,-3.444,.191,.962+.284*sin(12.195*j),5,j===2?0x696155:0xb99666)
 }
}


// In the caulker's shop one strake has come away. The ribbands and frames
// run down to the same keel line as the overlapping planks.
function ribbedHull(set,env){
 const {scene,board,block,contact}=env
 const L=6.346,X=-.317,Z=-3.032
 const skiff=groupAt(set,X,.994,Z)
 const station=(u,s,v,inset=0)=>{
    const a=2*u-1,k=1-.844*a*a+.134*a
    const flare=.084+.608*Math.pow(v,.529)
    return [a*L*.5,.711*v+.318*a*a-.093*a,
       s*k*(flare-inset)]
 }
 const pale=paintedPlank(0xc39766),caulk=0x4f3222
 for(let s of [-1,1]){
    for(let j=0;j<9;j++){
       if(s===1&&j>=3&&j<=7)continue
       let h=j/9
       const points=(u,v)=>station(u,s,h+v*.114,-.014*v)
       skin(skiff,points,58,3,pale,1.93,.15)
       // Match the laps almost to the stem.
       railLine(skiff,u=>points(u,.956),.011,caulk,52)
    }
    railLine(skiff,u=>station(u,s,1,-.006),.047,0x815433,64)
    railLine(skiff,u=>station(u,s,.93,-.015),.022,0x764422,64)
    for(let j=1;j<=19;j++){
      const u=j/20
      railLine(skiff,v=>station(u,s,v,.038),.039,j%3?0xb7824b:0xab713c,21)
      for(let v of [.093,.214,.871,.968]){
        bit(skiff,knobShape,ironTone,...station(u,s,v,-.026),.014,.014,.014)
      }
    }
    for(let u of [.004,.996]){
       railLine(skiff,v=>station(u,s,v*1.17,.017),.051,0x604027,16)
    }
 }
 railLine(skiff,u=>station(u,1,0,.084),.087,0x563823,62)
 for(let i=1;i<=3;i++){
   const u=i*.211+.09,[x,h,z]=station(u,1,.833,.024)
   bit(skiff,cube,0x66422f,x,h,0,.214,.052,2*z)
 }
 // The repaired transom.
 skin(skiff,(u,v)=>station(.996,2*u-1,v),4,18,paintedPlank(0x946041),.65,.6)
 block(X,-3.024,L+.13,1.538)
 for(let s of [-1,1]){
    const x=X+1.614*s
    for(let k of [-1,1])board(x,.496,Z+.409*k,.136,1.17,.151,0x644630).rotation.x=-.479*k
    board(x,.917,Z,.166,.222,1.418,0x8e6445)
    board(x,.246,Z,.104,.084,1.151,0x744423)
    contact(x,Z,1.46,2.282)
 }
 board(X,.648,Z,L*.692,.136,.166,0x765437)
 for(let i=0;i<2;i++){
    const u=i?.779:.231,[x,h,z]=station(u,1,1)
    const v=Z+z
    for(let s of [-1,1]){
       threadLine(set,X+x,h+1.016,Z+s*z,X+x,2.936,Z+.187,.022,0x936539)
    }
    board(X+x,3.218,Z+.187,.197,.119,1.919,0x765235)
    lineBrake(set,X+x,3.181,Z+.187,.124,.316)
 }
 // Clamps and an iron caulking pot.
 for(let i=0;i<5;i++){
    const u=.142+.069*i,[x,h,z]=station(u,1,1)
    bit(skiff,cube,ironTone,x,h+.03,z,.049,.029,.261)
    for(let s of [-1,1])bit(skiff,cube,ironTone,x,h-.043,z+.109*s,.032,.172,.041)
    threadLine(skiff,x,h-.115,z+.047,x,h-.115,z+.168,.013,0x6c5941)
 }
 const pitch=vessel([[0,0],[.158,0],[.232,.159],[.233,.218],[.195,.318],[.21,.324],[.205,.351],[.179,.343],[.159,.229],[0,.227]],24)
 bit(set,pitch,ironTone,3.614,0,-2.312,1,1,1)
 bit(set,coinShape,0x151112,3.614,.307,-2.312,.17,.014,.17,{roughness:.219})
 threadLine(set,3.58,.24,-2.267,3.853,.642,-2.4,.027,0x715637)
 contact(3.59,-2.311,1.093,1.11)
 block(3.624,-2.369,.474,.477)
 for(let i=0;i<4;i++){
   board(3.493+i*.297,1.461,-3.339,.237,3.114,.088,i%2?0xb29365:0xa7794e).rotation.set(-.143,0,-.129)
 }
 block(3.974,-3.382,1.33,.91)
 for(let s of [-1,1]){
   const a=s<0?-4.276:3.988
   board(a,2.327,-3.515,.086,.082,.717)
   loopOfLine(set,a,2.371,-3.238,.272,.864+.182*s,7)
 }
 contact(X,-2.871,7.662,2.31)
}

