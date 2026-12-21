// The sketch is an aid for players, not a claim that King made or kept a map.
// Place every mark from the playable geography. Keep the hand and the pointer
// in the same units as a step on the street. The river is along the top.
const sheetWidth=736,sheetHeight=330,paperMarks=[]
const regions=[
 // Label, writing position, kind of ink, entry in the notebook or place.
 ['To the Landing',-250,8,2,[-302,18,'Road to the Landing']],
 ['R a r i t a n    R i v e r',58,-30,4],
 ['Downriver',309,-35,2,[348,13,'Water Street']],
 ['Press house',-253,211,1,'apple'],['Mill',-272,112,1,'grist'],
 ['Potter',-260,47,1,'clay'],['Sail loft',-143,36,1,'sail'],
 ['Long wharf',-120,-24,1,[-117,4,'Long wharf']],
 ['Smith',-71,111,1,'forge'],['Change of horses',-77,44,1,'post'],
 ['Ferry',-23,-13,1,[-21,6,'Ferry landing']],['Split tree',18,-6,1,[8,5,'The forked tree']],
 ['The Crown',-31,67,1,'barlow'],['Stable',20,79,1,'stable'],
 ['Joiner',-14,91,1,'workshop'],['Turner',-29,136,1,'skittles'],['Martin',6,118,1,'pitch'],
 ['Christ Church',60,94,1,'bell'],['Watch',44,37.8,1,'watchhouse'],
 ['Baker',78,58,1,'bread'],['Market',115,41,1,'scales'],['Well',135,61,0,'brigade'],
 ['Dutch church',188,62.4,1,'aisle'],['Apothecary',125,98,1,'herb'],['Books',111,139,1,'news'],
 ['Upper road',63,117,0,[64,111,'Upper road']],['King Street',-192,41,0,[-192,49,'King Street']],
 ['Queen Street',239,39,0,[239,37,'Queen Street']],['Jail',185,136,1,'gaol'],
 ['Well',182,100,0,[181,103,'Well on the upper road']],['Wharf',216,-12,1,'cargo'],
 ['Cooper',190,30,1,'cooper'],['Tailor',237,75,1,'stitch'],
 ['Boat yard',296,41,1,'boat'],['Wash house',308,112,1,'wash'],
 ['Net house',352,49,1,'brother'],['Pieter',346,-8,1,'fish'],
 ['Cross Keys',299,153,1,'board'],['Sheep',18,218,1,'sheep'],['Open barn',-42,215,1,'gable'],
 ['Old farm',-130,209,1,'homeFarm'],['Water Street',102,13,0,[100,8,'Water Street']],
 ['Dairy',-194,96,1,'dairy'],['Wheelwright',-141,109,1,'wheel'],
 ['Cordage',-72,22,0,'rope'],['Dry goods',161,42,0,'store']
]
function basemap(){
 const c=document.createElement('canvas');c.width=2208;c.height=990
 const g=c.getContext('2d')
 g.scale(3,3);g.translate(332,57)
 let p=187702
 function dye(){return (p=Math.imul(1664525,p)+1013904223>>>0)/4294967296}
 function j(n){return (dye()-.5)*n}
 function pen(d,color,width){
   g.beginPath();g.strokeStyle=color;g.lineWidth=width
   for(let [u,v]of d)g.lineTo(u,v)
   g.stroke()
 }
 function smear(u,v,r,col){
    const wash=g.createRadialGradient(u,v,.22*r,u,v,r)
    wash.addColorStop(0,col);wash.addColorStop(1,col.slice(0,7)+'00')
    g.fillStyle=wash;g.fillRect(u-r,v-r,r*2,r*2)
 }
 const paper='#e7d4a4'
 g.fillStyle=paper;g.fillRect(-333,-58,739,334)
 g.lineJoin='round';g.lineCap='round'
 // Broad brush washes show the higher ground. Find the slope where the
 // terrain was built, rather than sketching a second landscape under it.
 for(let u=-327;u<402;u+=11){
    for(let v=23;v<266;v+=13){
       const h=height(u,v)
       if(h<4.24&&v<149)continue
       const lift=h-height(u,v-21)
       if(lift>.241&&dye()<.61)smear(u+j(11),v+j(7),17+dye()*19,'#705e3b12')
       if(lift>1.33||v>220&&dye()<.68){
          const n=4+Math.floor(dye()*6)
          for(let i=0;i<n;i++){
             const a=u+i*1.57+j(.89),b=v+j(3)
             pen([[a,b],[a+1+j(2),b-3.7+j(3)]],'#46351c39',.288+j(.17))
          }
       }
    }
 }
 // A pale channel with a darker tint at the bank, as on contemporary
 // manuscript plans. No ferry bridge is assumed for the game date.
 const water=g.createLinearGradient(0,-50,0,2.9)
 water.addColorStop(0,'#bdc5b1');water.addColorStop(.539,'#bdd1c5');water.addColorStop(.935,'#93b3a9');water.addColorStop(1,'#748f80')
 g.fillStyle=water;g.fillRect(-332,-57,736,58)
 for(let i=0;i<1097;i++){
    let u=34+j(736),v=-28+j(54)
    pen([[u,v],[u+3,v+j(.927)],[u+6+dye()*7,v+j(.448)]],i%4?'#eae3b04a':'#48645534',.353)
 }
 for(let s=0;s<6;s++)pen(Array.from({length:375},(_,k)=>[k*2-334,.569+j(.876)-s*.7+.68*sin(k*.17)+.14*cos(k*.737)]),s?'#4a514037':'#3d3a2c',s?.34:.874)
 for(let u=-323;u<399;u+=3){
   if(dye()>.481)continue
   pen([[u,-2],[u+1.3+j(.8),-4+j(1.8)]],'#6465488b',.31)
 }
 function oak(u,v,r){
   g.fillStyle='#4f412f35';g.beginPath();g.ellipse(u+.71*r,v+.25*r,1.2*r,r*.627,-.3,0,tau);g.fill()
   g.beginPath()
   for(let i=0;i<13;i++){
      let a=i*tau/13,w=r*(.884+j(.426))
      g.lineTo(u+w*cos(a),v-.794*r+w*sin(a))
   }
   g.closePath();g.fillStyle=['#828746a2','#51613fb3','#7b663fb2','#687547b0'][Math.floor(dye()*4)]
   g.fill();g.lineWidth=.37;g.strokeStyle='#494222ad';g.stroke()
   pen([[u+.156*r,v+.815*r],[u-.1*r,v-.354*r],[u+.468*r,v-.857*r]],'#372b19c3',.408)
   pen([[u-.1*r,v-.354*r],[u-.486*r,v-.84*r]],'#372b197d',.34)
   pen([[u-.6*r,v-1.2*r],[u-.16*r,v-1.547*r]],'#efeca7cb',.328)
 }
 for(let [u,v,w]of blocks){
    if(v<0||v>274)continue
    oak(u,v,clamp(w*3.3,.794,2.927))
 }
 for(let [u,v,w,d]of redBeds){
   g.fillStyle='#6779312f';g.fillRect(u-w*.5,v-d*.5,w,d)
   for(let i=-w*.5;i<w*.5;i+=1.36)pen([[u+i,v-d*.5],[u+i+j(.54),v+d*.5]],'#57662e85',.447)
 }
 for(let [w,...points]of roads){
    pen(points,'#7f603c81',w*1.639)
    pen(points,'#fbebbf',w*1.357)
    for(let i=1;i<points.length;i++){
       const [a,b]=points[i-1],[u,v]=points[i],len=hypot(u-a,v-b)
       for(let side of [-1,1]){
          let d=[]
          for(let k=0;k<len;k+=3.73){
             let t=k/len,o=w*(side*.687+j(.119))
             d.push([a+(u-a)*t+o*(v-b)/len,b+(v-b)*t-o*(u-a)/len])
          }
          pen(d,'#5d4327a6',.383)
       }
    }
 }
 for(let r of walls)if(r.h>.93&&r.w*r.d<3.97&&r.z>2&&r.z<251){
   const w=Math.max(r.w,.207),d=Math.max(r.d,.207)
   g.fillStyle='#53391b9e';g.fillRect(r.x-w,r.z-d,w*2,d*2)
 }
 for(let [u,w,len]of docks){
    g.fillStyle='#7c7150';g.fillRect(u-w*.5,-len,w,len+2)
    for(let i=0;i<len;i+=1.47)pen([[u-w/2,-i],[u+w/2,-i+j(.775)]],'#f6ddac99',.478)
    g.strokeStyle='#392c1b';g.lineWidth=.474;g.strokeRect(u-w*.5,-len,w,len+2)
 }
 // Houses, farm buildings, spires, market and open frame.
 function house(u,v,w,d,kind,warm,spine=true){
    const x=u-w/2,y=v-d/2
    const join=[[x,y],[x+w+.071,y+j(.45)],[x+w+j(.42),y+d],[x,y+d+j(.33)],[x,y]]
    g.fillStyle='#503f2e4b';g.fillRect(x+1.103,y+1.61,w,d)
    pen(join,'#473223',.833)
    g.fillStyle=kind==='barn'||kind==='shed'?'#847157':warm?'#ad4933':dye()<.31?'#90624a':'#ad7655'
    g.fill()
    g.fillStyle=warm?'#ef9673':'#efc086bc'
    g.fillRect(x+.135,y+.171,w-.37,d*.464)
    pen([[x+.09,v],[x+w,v+j(.421)]],'#3d2a209c',.543)
    if(kind==='barracks'){
       g.fillStyle='#e4c996db';g.fillRect(x+2.23,y+1.63,w-4.46,d-3.26)
       for(let i=0;i<10;i++)pen([[x+2.67+i*2.688,y],[x+2.676+i*2.688,y+2.6]],'#4e271b',.307)
    }
    if(kind==='church'&&spine){
       const a=x+2.813
       pen([[a-2,v],[a+.277,v-10.993],[a+2.4,v]],'#433524',1.041)
       g.closePath();g.fillStyle='#473a20';g.fill()
       g.fillStyle='#fce6b3';g.fillRect(a-.265,v-5,.528,3.67)
    }
 }
 for(let b of buildings)if(b.v>1&&b.u<410)house(b.u,b.v,b.w,b.d,b.style,!!b.key||b.style==='church')
 for(let v of bentRows)pen([[farmX-6.547,farmZ+v],[farmX+6.547,farmZ+v]],'#48311b',.713)
 g.strokeStyle='#60442a';g.lineWidth=.591;g.strokeRect(farmX-6.547,farmZ-5.77,13.094,11.54)
 for(let h of [-3.278,3.278])pen([[farmX+h,farmZ-5.83],[farmX+h,farmZ+5.83]],'#513421',.82)
 // The ferry course and two small pen studies of working boats.
 g.setLineDash([1.15,2.28]);pen([[-16,-6],[-14,-28],[-7,-56]],'#4d4e3dbc',.823);g.setLineDash([])
 function craft(u,v,scale,direction){
    g.save();g.translate(u,v);g.scale(scale*direction,scale)
    function wash(d,col,w=.65){
      pen(d,'#473c2a',w);g.closePath();g.fillStyle=col;g.fill()
    }
    for(let i=0;i<12;i++){
      const x=j(31),z=1+dye()*3
      pen([[x,z],[x+5+j(8),z+j(.7)]],'#41473794',.447)
    }
    wash([[-16,-3.534],[-8,-2.55],[6,-2.317],[17,-3.45],[12,.56],[4,1],[-13,.413],[-16,-3.534]],'#745036')
    pen([[-14,-1.6],[13,-.784]],'#ecc274',.57)
    pen([[2,-3],[2,-24],[-5,-24]],'#473926',1)
    wash([[-13,-4],[.472,-4.939],[.737,-20],[-10.414,-17.94],[-13.234,-10],[-13,-4]],'#f4e6c8')
    for(let i=1;i<=5;i++)pen([[.48-i*2.13,-4.35],[1.361-i*2.067,-19+.372*i]],'#69532b74',.219)
    wash([[3,-19],[3,-4],[17,-5.8],[3,-19]],'#f4e6c8')
    pen([[1.94,-22],[21.66,-3.376],[14.72,-2.281]],'#503c2e',.521)
    pen([[2,-23],[-14,-3]],'#503c2e',.481)
    wash([[2,-23],[-5,-23],[-6,-20],[2,-20],[2,-23]],'#96392c')
    g.restore()
 }
 craft(-196,-14,1.181,1);craft(165,-18,.797,-1)
 // Draw an actual 100 yard interval in the game world's metres.
 const sx=267.25,sy=242.553
 g.fillStyle='#ecdcadcd';g.fillRect(sx-7,sy-13,105.44,22.68)
 for(let i=0;i<4;i++){
   const u=sx+i*22.86
   g.fillStyle=i%2?'#f2e7bf':'#423a2a';g.fillRect(u,sy,22.86,2.39)
   g.lineWidth=.423;g.strokeStyle='#423529';g.strokeRect(u,sy,22.86,2.39)
 }
 g.font='8.92px Georgia';g.fillStyle='#302a1d';g.textAlign='center'
 g.fillText('100 Yards',sx+45.72,sy-2.863)
 // Tide stains, scattered flecks and three fold lines do not move under
 // a new route. Rasterize all of this only once per session.
 for(let i=0;i<617;i++)smear(34+j(744),108+j(352),1.2+dye()**2*19,i%3?'#9a644512':'#fff5c320')
 for(let i=0;i<16257;i++){
   g.fillStyle=i%3?'#57371730':'#fff9dd6e'
   g.fillRect(34+j(736),108+j(330),.067+dye()**3*1.12,.094+dye()*.473)
 }
 const patina=g.getImageData(0,0,c.width,c.height)
 for(let i=0,data=patina.data;i<data.length;i+=4){
   const fleck=(dye()+dye()+dye()-1.5)*10.34-.35
   data[i]+=fleck;data[i+1]+=fleck*.951;data[i+2]+=fleck*.891
 }
 g.putImageData(patina,0,0)
 for(let a of [-146,36,221]){
   const fog=g.createLinearGradient(a-11,0,a+10,0)
   fog.addColorStop(0,'#63310200');fog.addColorStop(.47,'#65401c17');fog.addColorStop(.51,'#fff5c146');fog.addColorStop(1,'#fff5c100')
   g.fillStyle=fog;g.fillRect(a-11,-57,21,330)
   pen([[a,-52],[a+.44,82],[a-.42,263]],'#876c4531',.414)
 }
 paperMarks.length=0
 for(let [name,a,b,kind,target] of regions){
   const water=b<0
   const size=[8.915,10.636,11.14,11,15.745][kind]
   g.font=(kind===1?'':'italic ')+size+'px Fell, Georgia'
   const width=g.measureText(name).width
   if(target)paperMarks.push({target,a,b,width,size,name})
   g.textAlign='center';g.textBaseline='middle'
   g.lineWidth=kind===4?1.019:2.991
   g.fillStyle=kind===4?'#304640':water?'#243f3a':'#352618'
   g.strokeStyle=water?'#c3d3c7dd':'#eedcadf6'
   g.strokeText(name,a,b+.728);g.fillText(name,a,b+.728)
 }
 g.strokeStyle='#473f2a';g.lineWidth=1.059
 g.strokeRect(-326,-51,724,318);g.lineWidth=.33;g.strokeRect(-323,-48,718,312)
 return c
}

// The little ring and the pencilled route are shared by the unfolded sheet
// and the copy in Boston's hand. A pin in a garden goes on the walking side
// of its fence. A pin on a house goes to its steps.
let previousLine=null,hoverMark=null
const pointOfPen={x:0,y:0,live:false}
function streetLabel(id,name){
 if(Array.isArray(id))return id
 const fixed={gaol:[177,115,'Jail'],watchhouse:[43,45,'Watch house']}
 if(fixed[id])return fixed[id]
 if(places[id])return address(id,name)
 return null
}
function leafOrigin(){
 return room&&returnSpot?returnSpot:[x,z]
}
function takeBearing(target=mapTarget(),trace=true){
 if(!target)return null
 const [u,v]=leafOrigin(),[a,b,where]=target
 const prev=previousLine
 const same=prev&&prev.u===u&&prev.v===v&&prev.a===a&&prev.b===b&&prev.where===where
 if(same&&(prev.trace||!trace))return prev
 const path=trace?plottedWalk(u,v,a,b,138000):[]
 let metres=0,last=[u,v]
 for(let t of path){metres+=hypot(t[0]-last[0],t[1]-last[1]);last=t}
 if(!path.length)metres=hypot(a-u,b-v)
 return previousLine={u,v,a,b,where,trace,path,metres}
}
function pencilRing(g,a,b,r=1){
 g.save();g.translate(a,b);g.scale(r,r)
 g.lineCap='round'
 g.beginPath();g.ellipse(.449,.491,8.934,7.621,-.258,-.2,tau)
 g.strokeStyle='#fbe2b6a8';g.lineWidth=1.831;g.stroke()
 for(let k=0;k<2;k++){
    g.beginPath();g.ellipse(.513*k,-.621*k,8.7+k*1.26,7.279+k,-.37+k*.21,.476*k,tau-.374*k)
    g.lineWidth=k?.632:1.311;g.strokeStyle='#902e18';g.stroke()
 }
 g.fillStyle='#91351f';g.beginPath();g.arc(0,0,.872,0,tau);g.fill()
 g.restore()
}
function pencilRoute(g,l,zoom=1){
 if(!l||!l.path.length)return
 g.save();g.lineJoin='round';g.lineCap='round'
 g.beginPath();g.moveTo(l.u,l.v)
 const road=l.path
 for(let i=1;i<road.length;i+=4){
    // Smooth the ink but don't move the path under a building.
    const [a,b]=road[i],q=road[Math.min(road.length-1,i+2)]
    g.quadraticCurveTo(a,b,(a+q[0])*.5,(b+q[1])*.5)
 }
 g.lineTo(...road[road.length-1])
 g.strokeStyle='#f7dda1c7';g.lineWidth=2.37*zoom;g.stroke()
 g.strokeStyle='#8f2b1e';g.lineWidth=1.29*zoom;g.setLineDash([2.72*zoom,2.44*zoom]);g.stroke()
 g.restore()
}
function compassNib(g,u,v,k=1){
 g.save();g.translate(u,v);g.rotate(-yaw);g.scale(k,k)
 g.beginPath()
 g.moveTo(-4.73,5.23);g.lineTo(0,-8);g.lineTo(4.73,5.23);g.lineTo(0,3.38);g.closePath()
 g.fillStyle='#0a3942';g.strokeStyle='#fff0c5';g.lineWidth=1.49;g.stroke();g.fill()
 g.beginPath();g.moveTo(0,-6.13);g.lineTo(0,2.73);g.lineTo(3.556,4)
 g.fillStyle='#33737c';g.fill()
 g.restore()
}
function closestLeaf(){
 const [a,b]=leafOrigin()
 const order=[]
 for(let [i,e]of episodeIndex.entries()){
   const t=tale(e.id)
   if(t.complete)continue
   const goal=optionalPoint(e.id)
   if(!goal)continue
   order.push([i+1,hypot(a-goal[0],b-goal[1])])
 }
 order.sort((a,b)=>a[1]-b[1])
 return order
}
function sketchReset(){
 journey.tack=null
 previousLine=null;inkRoute=false
}
function selectedEntry(i,show=false){
 sketchReset();pageIndex=i;inkRoute=show
}
function seekNearby(){
 const entries=closestLeaf()
 if(!entries.length)return selectedEntry(0)
 const i=entries.findIndex(n=>n[0]===pageIndex)
 selectedEntry(entries[(i+1)%entries.length][0],true)
}
function pageMark(u,v){
 let cost=13,hit
 for(let mark of paperMarks){
   const {width,size,a,b}=mark
   const dx=abs(u-a),dy=abs(v-b)
   if(dx>width*.5+2||dy>size*.634)continue
   const d=dy+dx/width
   if(d<cost){cost=d;hit=mark}
 }
 if(hit)return hit
 // Let a player select the building itself, as well as its handwritten name.
 for(let m of paperMarks){
    let key=m.target
    const pt=stories[key]?optionalPoint(key):streetLabel(key,m.name)
    if(!pt)continue
    const d=hypot(pt[0]-u,pt[1]-v)
    if(d<Math.min(cost,8.6)){cost=d;hit=m}
 }
 if(hit)return hit
 const b=buildings.find(p=>abs(p.u-u)<p.w/2+1.1&&abs(p.v-v)<p.d/2+1.1)
 if(b){
   const n={potter:'clay',sailmaker:'sail',smith:'forge',mill:'grist',church:'bell',innEast:'board',pasture:'sheep',
     bows:'skittles',bowls:'skittles',tavern:'barlow',herbs:'herb',tailor:'stitch',book:'news',fish:'brother',wash:'wash',cook:'bread',orchard:'apple'}[b.key]||b.key
   return paperMarks.find(m=>m.target===n)||
      {target:[b.u,b.z+b.front*.971,b.name||'Front step'],name:b.name||'Front step'}
 }
 return null
}
function markFoot(u,v){
 let best=Infinity,pt
 u=clamp(u,bounds.west+1,bounds.east-1);v=clamp(v,-15,bounds.south-1)
 for(let r=0;r<=18;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   if(abs(i)!==r&&abs(j)!==r||r>best)continue
   const a=Math.round(u)+i,b=Math.round(v)+j
   if(a<=bounds.west||a>=bounds.east||b>=bounds.south||b<0&&!deck(a,b)||!free(a,b)||benchGap(a,b)<.516)continue
   const d=hypot(a-u,b-v)
   if(d<best){pt=[a,b,'A mark on the sketch'];best=d}
 }
 return pt
}
function markPaper(u,v){
 if(phase)return
 const m=pageMark(u,v)
 if(m&&stories[m.target]){
   selectedEntry(episodeIndex.indexOf(stories[m.target])+1,true)
 }else{
   const pt=(m&&streetLabel(m.target,m.name))||markFoot(u,v)
   if(!pt)return
   selectedEntry(0,true)
   journey.tack=pt
 }
 drawBook()
}
function penUnder(e){
 const box=$('parchment').getBoundingClientRect(),nib=$('penTip'),p=pointOfPen
 const lock=e.stick||document.pointerLockElement===canvas
 if(lock){
    if(!p.live){p.x=box.left+box.width*.5;p.y=box.top+box.height*.49}
    p.x=clamp(p.x+(e.movementX||0),box.left,box.right);p.y=clamp(p.y+(e.movementY||0),box.top,box.bottom)
 }else{p.x=e.clientX;p.y=e.clientY}
 const inside=p.x>=box.left&&p.x<=box.right&&p.y>=box.top&&p.y<=box.bottom
 p.live=true
 nib.hidden=!lock||!inside||phase>0
 if(!nib.hidden){nib.style.left=p.x+'px';nib.style.top=p.y+'px'}
 if(!inside||phase)return null
 return [(p.x-box.left)/box.width*sheetWidth-332,(p.y-box.top)/box.height*sheetHeight-57]
}
function penMove(e){
 const q=penUnder(e),mark=q&&pageMark(...q)
 if(hoverMark!==mark){
   hoverMark=mark
   $('parchment').style.cursor=mark?'pointer':'crosshair'
   $('penTip').classList.toggle('press',!!mark)
   const name=mark?stories[mark.target]?.title||mark.name:''
   $('place').textContent=name||currentPlace()
   $('place').classList.toggle('traced',!!name)
 }
}
function penIn(e){
 if(!fieldMap)return
 e.preventDefault()
 const q=penUnder(e)
 if(e.button===2){mapKey('KeyR');return}
 if(e.button!==0)return
 if(q)markPaper(...q)
 else openBook()
}
function lowerNib(){
 pointOfPen.live=false;hoverMark=null
 $('penTip').hidden=true;$('place').classList.remove('traced')
 $('parchment').style.cursor='crosshair'
}
function wheelInBook(e){
 if(!fieldMap)return
 e.preventDefault()
 if(abs(e.deltaY)<.1)return
 if(wheelInBook.last&&e.timeStamp-wheelInBook.last<116)return
 wheelInBook.last=e.timeStamp
 mapKey(e.deltaY<0?'ArrowLeft':'ArrowRight')
}
