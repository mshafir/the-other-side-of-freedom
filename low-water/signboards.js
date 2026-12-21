// Twin faces on an oak board suspended from ironwork. Each picture reads
// along the street. Keep the lettering above an actual door for head-on use.
// Pictorial trade boards and the names of the inns are inventions for play.
const ironArms=[],signLettering=document.fonts.load('59px Fell').catch(()=>[])
const liveries={
  tavern:['The Crooked Crown','crown','#14332e'],stable:['Livery','horse','#534133'],
  workshop:['Joiner','plane','#593925'],smith:['Farrier','shoe','#293d48'],
  wheel:['Wheelwright','wheel','#632f21'],cook:['Bakehouse','bread','#4e3132'],
  herbs:['Apothecary','mortar','#22474a'],innEast:['The Cross Keys','keys','#5c2d22'],
  rope:['Cordage','coil','#3c342a'],book:['Bookbinder','book','#632824'],
  potter:['Salt Glaze','pitcher','#162f42'],boat:['Boat Yard','boat','#29404a'],
  sailmaker:['Sail Loft','boat','#413055'],mill:['Grist & Meal','wheel','#583123'],
  post:['Change of Horses','horse','#2d3935'],fish:['Net House','fish','#28404e'],
  ferryHouse:['Ferryman','scow','#443327'],tailor:['Tailor','scissors','#283135'],
  cooper:['Cooper','cask','#542f24'],dairy:['Milk & Cream','pitcher','#2b4237'],
  store:['Dry Goods','scales','#3d3421'],orchard:['Cider','apple','#1d3534']
}
function gild(g,type){
 // Work at a 256x220 paint scale about the panel centre.
 const gold='#d39b43',light='#efd992',red='#972b1f',shadow='#42291a',brown='#9c5931',silver='#d7d2b8',blue='#709c99'
 const p=(d,c=light,o=shadow,w=2.6)=>{
  const path=new Path2D(d)
  if(c){g.fillStyle=c;g.fill(path)}
  if(o){g.lineWidth=w;g.strokeStyle=o;g.stroke(path)}
 }
 function spot(x,y,r,a,b,ry=r,t=0,w=2.2){
   g.beginPath();g.ellipse(x,y,r,ry,t,0,tau)
   if(a){g.fillStyle=a;g.fill()}
   if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}
 }
 function both(fn){for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}}
 const line=(d,c=shadow,w=2)=>p(d,null,c,w)
 g.lineJoin=g.lineCap='round'
 if(type==='crown'){
    g.rotate(-.147)
    p('M-74 53 Q-134 -35 -72 -59 Q-52 -83 0 -57 Q46 -91 79 -56 Q136 -29 74 52 Z',red)
    p('M-64 25 Q-94 -18 -75 -41 Q-44 -76 -18 -43 L-33 26 M17 22 Q37 -86 74 -53 Q32 -50 40 30', '#ba4727',null)
    both(()=>{
       p('M-82 41 Q-142 -46 -77 -74 Q-18 -97 1 -45 L1 -38 Q-27 -83 -76 -66 Q-119 -46 -72 28 L-35 26 Q-91 -39 -25 -70 Q-74 -25 -20 19 L-8 -24 L0 -50 L0 43',gold)
       for(let k=0;k<8;k++)spot(-104*cos(k*.217),-12-61*sin(k*.217),3.3,light,shadow,3.3,0,1)
       line('M-102 -12 Q-104 -57 -71 -68 M-72 31 L-108 4 M-28 22 Q-53 -13 -42 -49',light,3.2)
    })
    p('M-86 28 Q0 7 86 28 L77 65 Q0 44 -77 65Z',gold)
    line('M-82 36 Q0 15 82 36 M-77 57 Q0 36 77 57',light,4)
    for(let i=-2;i<=2;i++)spot(i*31,35+2.21*i*i,8.6,i%2?'#823032':blue,shadow,6.1)
    spot(0,-57,13,gold,shadow,12)
    line('M0 -77 V-98 M-9 -88 H9',light,7)
 }else if(type==='keys'){
   both(()=>{
      g.rotate(.762)
      line('M0 -41 L0 104',shadow,17);line('M0 -41 V104',gold,12);line('M-3 -39 V101',light,3)
      p('M2 93 H29 V82 H20 V74 H31 V58 H21 V65 H15 V58 H4',gold)
      for(let i of [-37,-29,48])line('M-9 '+i+'h18',light,5)
      spot(0,-62,27,null,shadow,27,0,17);spot(0,-62,27,null,gold,27,0,11)
      spot(0,-62,8,gold,shadow)
      for(let k=0;k<4;k++){g.save();g.translate(0,-62);g.rotate(k*HALF);line('M8 0H26',gold,6);g.restore()}
   })
 }else if(type==='plane'){
    p('M-99 -8 L-106 57 L62 68 L112 38 L112 -18 L-58 -27Z',brown)
    p('M-99 -8 L-58 -27 L112 -18 L69 -1Z',gold)
    p('M69 0 L112 -18 L112 37 L66 63Z','#b46d2e')
    p('M-8 -3 L-52 -76 L-27 -84 L13 -9 L48 -8 L28 10 L10 21 L1 64 L-20 63 L-27 11Z','#614033')
    p('M-6 -2 L-26 -59 L-6 -68 L11 -6Z',silver)
    line('M-94 49 L-31 53 M14 55 L61 58 M74 53 L108 31',gold,4)
    line('M-82 22 L-37 25 M-76 30 L-63 32 M23 23 L59 25 M35 20 L47 20',shadow,1.6)
    line('M-23 -6 C-82 -27 -47 -52 -87 -53 C-133 -56 -105 -105 -79 -84 C-55 -63 -98 -54 -94 -71',light,5)
 }else if(type==='horse'){
    p('M-101 76 Q-56 15 -56 -35 L-64 -87 L-46 -79 L-29 -55 L-9 -101 L4 -82 L6 -57 Q43 -48 50 -26 L108 12 Q121 30 93 45 L69 41 L42 24 Q1 28 -2 6 Q-7 49 32 77 Q-24 108 -101 76Z',gold)
    p('M-102 79 Q-71 67 -69 24 C-75 8 -95 -3 -103 14 Q-93 -23 -70 -21 L-92 -37 Q-72 -46 -53 -39 C-57 -10 -27 21 -102 79Z','#b56d39',light)
    p('M12 -34 C33 -26 60 5 97 11 L110 27 Q88 52 66 33 L48 16 L25 11 Q51 12 73 19 Q21 -8 12 -34 Z',silver,null)
    spot(26,-25,6,shadow,light);spot(25,-27,1.6,light)
    spot(95,19,5,shadow,null,2,.66)
    line('M12 -56 Q67 -45 70 -24 Q55 -31 44 -25 M52 21 Q23 29 12 5 M-52 53 Q-32 17 -45 -19',shadow,3)
    line('M-14 32 Q-12 63 8 78 M-67 50 Q-34 24 -48 -19',silver,5)
    line('M4 -48 Q-16 -24 -7 12 M72 28 Q79 12 84 -2 M-6 4 L78 23 Q62 55 -30 69',red,5)
    spot(-5,3,6,gold,shadow)
 }else if(type==='shoe'){
    line('M-76 71 C-183 -153 177 -155 77 71',shadow,54)
    line('M-76 71 C-183 -153 177 -155 77 71',gold,48)
    line('M-64 67 C-161 -133 161 -133 61 68',light,5)
    line('M-85 62 C-132 -22 -48 -88 0 -86 Q104 -78 95 24',light,3)
    both(()=>{
       p('M-106 61L-58 44L-39 77L-94 92Z',gold)
       for(let [u,v]of [[-39,-70],[-76,-39],[-89,-2],[-84,32]])spot(u,v,5.8,shadow,light,8,.35)
    })
 }else if(type==='wheel'){
    for(let i=0;i<12;i++){
       g.rotate(PI/6)
       p('M-8 0L-4 86H4L8 0Z',gold)
    }
    spot(0,0,88,null,shadow,88,0,29);spot(0,0,88,null,gold,88,0,19);spot(0,0,98,null,light,98,0,4)
    for(let i=0;i<24;i++){g.rotate(PI/12);spot(88,0,2.8,shadow)}
    spot(0,0,22,brown,light);spot(0,0,9,shadow,gold)
 }else if(type==='mortar'){
    p('M-13 1 Q19 -65 73 -98 Q98 -98 92 -74 L10 21 Z',silver)
    p('M-85 -36 H80 Q64 47 24 55 L22 69 L62 81 V95 H-66 V81 L-24 69 V55 Q-74 39 -85 -36',gold)
    spot(-2,-36,92,shadow,gold,13,0,7)
    line('M-72 -1 H66 M-66 11 H60 M-46 35 H44 M-24 55 H24 M-62 83 H58',brown,6)
    line('M-61 -16 Q-54 25 -29 35 M-31 42 L-16 47',light,6)
 }else if(type==='apple'){
    p('M0 -39 C-82 -98 -120 2 -65 68 Q-32 104 -2 78 C58 114 107 20 77 -32 Q49 -82 0 -39Z','#aa3925',gold,4)
    line('M-58 6 Q-54 -34 -22 -28','#e5a455',9)
    line('M0 -27 Q-3 -72 -26 -94',brown,8)
    p('M-9 -68 Q34 -112 80 -88 Q18 -49 -9 -68Z','#67804c',light)
    line('M-5 -68 L51 -83',light)
 }else if(type==='bread'){
    for(let i=0;i<3;i++){
       let a=i?i===1?53:-49:0,b=i?45:-32
       spot(a,b,64,brown,light,45,-.1*i)
       spot(a-6,b-7,54,gold,null,32,-.1*i)
       for(let k of [-1,0,1])line('M'+(a-19+24*k)+' '+(b+7)+'q6 -22 21 -37',brown,6)
    }
 }else if(type==='boat'||type==='scow'){
   p('M-108 40 Q2 65 109 31 L87 64 L-88 77Z',brown,light,4)
   line('M-94 54 L-84 66 L75 59 L98 41',light,3)
   if(type==='boat'){
     line('M12 -86 V57 M-92 -54 L13 -91 M9 42 L-86 24 M9 -85 L110 32',gold,5)
     p('M6 -83 Q-11 -23 6 34 L-88 20 Q-108 -5 -88 -51Z',silver,shadow)
     p('M20 -65 Q67 10 96 26 L26 39 Q12 -6 20 -65Z',light,shadow)
     for(let i=0;i<4;i++)line('M'+(-85+i*24)+' '+(-50-i*8)+'q-12 37 1 '+(68+i*12),'#988456',1.4)
     p('M9 -93 L-44 -89 L-33 -83 L-49 -77 L12 -80',red,light,1)
   }else{
     p('M-64 40 L-64 -11 L-52 -25 L35 -25 L50 35Z',gold)
     line('M-74 -16H47 M-38 -25 V42 M-32 -25 V42',shadow,4)
     line('M-112 76 L86 -33',light,7)
   }
   for(let i=0;i<4;i++)line('M'+(-97+i*52)+' 88 Q-80 75 -57 91'.replace(/(-80|-57)/g,v=>Number(v)+52*i),blue,5)
 }
 else if(type==='fish'){
    p('M-111 -1 Q-83 -75 44 -32 L74 -13 L111 -41 L107 0 L111 43 L69 18 Q-57 97 -111 -1Z',silver,shadow)
    line('M-106 -2 Q-64 -67 56 -17 M-82 -6 L51 -3','#64725d',9)
    line('M-98 7 L-69 14 M-55 -22 Q-36 -8 -46 36 M-62 -22 Q-42 -7 -54 32',shadow,2.4)
    for(let i=0;i<9;i++)for(let j=0;j<4;j++)line('M'+(-37+i*11)+' '+(-27+j*13)+'q14 3 1 11',blue,2)
    spot(-77,-11,8,shadow,light)
    p('M-48 -44 L6 -78 L19 -42 M-20 53 L12 71 L26 40 M14 7 L34 26 L26 7Z',gold)
 }else if(type==='scissors'){
   both(()=>{
      spot(-51,-62,26,null,gold,31,.462,9)
      line('M-41 -34 L-1 2',light,12)
      p('M-6 -4 L24 14 L83 98 Q35 59 -6 -4Z',silver)
   })
   spot(0,0,11,gold,shadow);line('M-6 4 L6 -4',shadow,3)
 }else if(type==='pitcher'){
   line('M36 -30 C141 -85 123 48 54 49',gold,17)
   p('M-74 -68 L-30 -53 L-34 -21 Q-123 41 -47 84 L46 84 Q105 28 38 -18 L38 -58 L15 -74 L-53 -74Z',silver)
   line('M-33 -25 H37 M-33 -17 H40 M-49 73 H53 M-51 80 H47','#385b6d',5)
   for(let k of [-36,26]){
     line('M'+k+' 44 q38 -25 6 -33 q-17 -5 -8 13 q12 7 14 0 M'+k+' 44 q-35 -16 -13 -28','#284c68',4)
   }
   line('M-57 4 Q-70 43 -47 57',light,7)
 }else if(type==='coil'){
    for(let j=0;j<6;j++){
       spot(0,9+j,76-j*7,null,shadow,88-j*6,.591,13)
       spot(0,9+j,76-j*7,null,gold,88-j*6,.591,8)
    }
    line('M-36 -12 C-2 -31 73 52 109 -43 Q111 -62 89 -68',shadow,14)
    line('M-36 -12 C-2 -31 73 52 109 -43 Q111 -62 89 -68',light,8)
    for(let i=0;i<3;i++)line('M'+(-40+i*12)+' -76 l20 49',brown,9)
 }else if(type==='cask'){
    p('M-61 -78 Q-88 -8 -61 76 Q-27 98 62 76 Q88 -13 62 -78 Z',brown,light)
    for(let i=-2;i<=2;i++)line('M'+(i*19)+' -71 q'+(i*11)+' 75 0 152',gold,5)
    spot(0,-75,62,shadow,light,14)
    for(let i of [-56,-24,36,66]){
       let l=i>55||i< -40?62:72
       line('M'+(-l)+' '+i+'q'+l+' 18 '+(2*l)+' 0',silver,7)
    }
    spot(16,14,7,shadow,light)
 }else if(type==='scales'){
   line('M0 -72 V84 M-49 84 H49 M-92 -42 H92',gold,11)
   spot(0,-45,16,brown,light);spot(0,-78,9,gold,light)
   both(()=>{
      line('M34 33 L76 -44 L114 33 M76 -44 V36',silver,3)
      p('M29 35 H117 Q80 83 29 35Z',gold,light)
   })
 }else if(type==='book'){
    p('M-108 -58 Q-29 -74 0 -46 Q41 -82 108 -54 L112 72 Q41 52 0 84 Q-31 53 -111 72 Z',brown,gold,6)
    both(()=>{
       p('M-2 -43 Q-47 -86 -99 -63 L-101 57 Q-23 44 -2 74Z',silver)
       for(let k=0;k<11;k++)line('M-83 '+(-51+9*k)+'q40 -5 61 10',shadow,1.6)
    })
 }
}
function paintBoard(g,w,h,caption,type,tint,index){
 g.save();g.scale(w/336,h/414)
 const blend=g.createLinearGradient(0,0,116,441)
 blend.addColorStop(0,'#362d25');blend.addColorStop(.258,tint)
 blend.addColorStop(.96,tint);blend.addColorStop(1,'#251d15')
 g.fillStyle=blend
 g.fillRect(0,0,336,414)
 g.strokeStyle='#d9b574';g.lineWidth=5
 g.strokeRect(16,19,304,375)
 g.lineWidth=1.7;g.strokeRect(24,25,289,360)
 g.save()
 g.translate(168,161);g.rotate(.013*sin(index*5))
 g.scale(.998,.996)
 let bg=g.createRadialGradient(0,0,21,0,0,136)
 bg.addColorStop(.01,'#f1d69842');bg.addColorStop(.92,'#e7a93e00')
 g.fillStyle=bg;g.fillRect(-139,-126,278,251)
 gild(g,type)
 g.restore()
 g.textAlign='center';g.textBaseline='middle'
 g.font='49px Fell, Georgia, serif'
 g.fillStyle='#080a06';g.fillText(caption,168,315,261)
 g.fillStyle='#f6d597';g.fillText(caption,168,312,261)
 for(let k of [-1,1]){
    g.save();g.translate(168,352);g.scale(k,1)
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(42,8,107,-18,111,-1)
    g.bezierCurveTo(84,-8,14,21,0,0)
    g.fill()
    g.restore()
 }
 // The gold has mostly worn away at the nail holes and exposed grain.
 let power=1709*index+71,unit=()=>(power=Math.imul(214013,power)+2531011>>>0)/4294967296
 for(let k=0;k<5677;k++){
   g.fillStyle=k%2?'#ddc89a18':'#150d0a34'
   g.fillRect(unit()*336,unit()*414,unit()*12,unit()*1.54)
 }
 for(let y of [134,247,336]){
   g.fillStyle='#0e0a0596';g.fillRect(0,y,w,1.77)
   g.fillStyle='#ece1c946';g.fillRect(0,y+1.796,w,.917)
 }
 for(let i=0;i<7;i++){
    g.fillStyle='#e3d4aa39';g.fillRect(8+unit()*308,unit()*385,3,3+unit()*31)
 }
 g.restore()
}
function hangIrons(){
 const ferric=new T.MeshStandardMaterial({color:0x37302b,roughness:.519,metalness:.41})
 const oak=paintedPlank(0x6f4733)
 for(const [i,[key,[caption,type,tone]]] of Object.entries(liveries).entries()){
   const house=places[key]
   const {u,z,y,front,porch}=house
   // Project from beside the lintel or from the end of the porch beam.
   const a=u+(porch?3.916:key==='stable'?-2.635:key==='tavern'?1.579:1.522)*front
   const b=z+front*(porch?1.876:.082)
   const w=key==='tavern'||key==='innEast'?1.127:.916
   const h=w*1.219
   const root=groupAt(S,a,y+2.023+h+.298,b)
   root.rotation.y=front===1?0:PI
   const n=.29+w*.52
   const arm=groupAt(root)
   bit(arm,cube,ferric,0,0,(2*n-.076)*.5,.049,.049,2*n+.094)
   bit(arm,knobShape,ferric,0,0,2*n,.063,.063,.081)
   bit(arm,cube,ferric,0,-.396,-.079,.093,.956,.06)
   // Return the load to the wall below the projecting bracket.
   spoolCable(arm,[[0,-.713,-.074],[0,-.66,.056],[0,-.19,.399],[0,-.023,.62]],.027,ferric,18)
   spoolCable(arm,[[0,-.432,.276],[0,-.256,.298],[0,-.165,.205],[0,-.211,.096],[0,-.26,.181]],.016,ferric,22)
   const hanging=groupAt(root,0,0,n)
   hanging.rotation.y=HALF
   const sign=groupAt(hanging,0,-.191-h/2,0)
   bit(sign,cube,oak,0,0,0,w,h,.069)
   for(let k of [-1,1]){
      const r=k*w*.358
      for(let j=0;j<3;j++){
        const ring=bit(hanging,new T.TorusGeometry(.041,.0089,6,14),ferric,r,-.034-j*.063,0,1,1.241,1)
        ring.rotation.y=j===1?HALF:0
      }
      bit(sign,cube,oak,0,h*k*.5,0,w+.089,.054,.138)
      bit(sign,cube,oak,w*.5*k,.006,0,.063,h+.106,.103)
   }
   const board=(g,width,height)=>paintBoard(g,width,height,caption,type,tone,i)
   const map=painted(board,340,416)
   map.anisotropy=8
   signLettering.then(()=>{board(map.image.getContext('2d'),340,416);map.needsUpdate=true})
   const finish=new T.MeshStandardMaterial({map,roughness:.856,normalMap:texture('weathered_planksnor_gl'),normalScale:new T.Vector2(.386,.522)})
   for(let k of [-1,1]){
      bit(sign,handPlane,finish,0,0,.036*k,w,h,1).rotation.y=k===1?0:PI
      for(let e of [-1,1])for(let t of [-1,1])
         bit(sign,knobShape,ferric,e*w*.43,t*h*.458,.036*k,.014,.014,.009)
   }
   // Merge fixed-colour pieces for each moving panel. One set of near
   // shadows follows the wind, without printing the chain onto the wall.
   for(const [p,materials]of [[arm,[ferric]],[hanging,[ferric,oak,finish]]])for(const mat of materials)joinByMaterial(p,mat)
   sceneryTiles.push({o:root,u:a,v:b,r:66})
   ironArms.push({hanging,root,a,b,i})
   movingShadows(hanging)
 }
}
function joinByMaterial(parent,material){
 const pack=[],drop=[]
 parent.updateWorldMatrix(true,true)
 const basis=parent.matrixWorld.clone().invert()
 parent.traverse(o=>{
   if(!o.isMesh||o.material!==material)return
   const g=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(basis,o.matrixWorld))
   const u=g.index?g.toNonIndexed():g
   if(u.attributes.tangent)u.deleteAttribute('tangent')
   if(u.attributes.color)u.deleteAttribute('color')
   pack.push(u);drop.push(o)
 })
 if(!pack.length)return
 let panel=mesh(joinGeometry(pack),material,parent)
 for(let o of drop)o.removeFromParent()
 panel.receiveShadow=panel.castShadow=true
 return panel
}
function fretWind(t){
 for(let {hanging,root,a,b,i}of ironArms){
   if(!root.visible)continue
   const breeze=.36+.359*sin(t*.34+a*.048+b*.037)
   hanging.rotation.x=.041*sin(2.191*t+i*17.01)*breeze+.034*sin(t*.861+i*.923)+.02
 }
}
hangIrons()
