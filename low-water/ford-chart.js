// The pocket map is an aid to memory. Only ink a stretch of the ford
// when Boston has actually seen the turn. Cache both the paper and the ink.
//
// A separate needle keeps the grain in the sketch still when we move.
const fordSheets=[]
const fordWidth=188,fordHeight=239
function fordInk(u,v){return [81.27+2.74*u,210+1.644*v]}
function fordChart(m){
 const total=studied===4?6:studied+1
 const seen=!!journey.comments.silver?.gravel
 const sheet=fordSheets[total+(seen?7:0)]??=drawFord(total,seen)
 if(m.firstChild!==sheet){
    const needle=document.createElement('i')
    m.replaceChildren(sheet,needle)
 }
 const [a,b]=fordInk(x,z)
 const mark=m.lastChild.style
 mark.left=100*clamp(a/fordWidth,.046,.966)+'%'
 mark.top=100*clamp(b/fordHeight,.035,.947)+'%'
 mark.setProperty('--face',-yaw+'rad')
}
function drawFord(total,seen=false){
 const paper=document.createElement('canvas'),w=fordWidth,h=fordHeight
 paper.width=3*w;paper.height=3*h
 paper.setAttribute('aria-label','Raritan crossing, '+Math.min(total-1,4)+' of four bends seen'+(seen?', shallow gravel in the near reach':''))
 const g=paper.getContext('2d')
 g.scale(3,3);g.lineCap='round';g.lineJoin='round'
 let k=7475511
 function dice(){return (k=Math.imul(k,1664525)+1013904223>>>0)/4294967296}
 function j(n){return n*(dice()-.5)}
 const brown='#4d3928',blue='#333d3e',red='#8f341f'
 function pen(points,width=.58,c=brown,fill=null){
    g.beginPath()
    for(let [x,y]of points)g.lineTo(x,y)
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(!width)return
    g.lineWidth=width;g.strokeStyle=c;g.stroke()
 }
 function circle(x,y,r,c,fill=null,ratio=1,weight=.56){
    let d=[]
    for(let n=0;n<=13;n++){
       const a=n/13*tau,rd=r*(1+j(.19))
       d.push([x+rd*cos(a),y+rd*ratio*sin(a)])
    }
    pen(d,weight,c,fill)
 }
 function script(t,x,y,size=11,c=brown,turn=-.041){
    g.save();g.translate(x,y);g.rotate(turn)
    g.textAlign='center';g.font='italic '+size+'px Georgia,serif'
    g.fillStyle=c;g.fillText(t,0,0);g.restore()
 }
 const tint=g.createLinearGradient(5,5,w-20,h)
 ;['#e0c291','#eedcb3','#e2c997','#e6d1a4','#dabc84'].forEach((c,n)=>tint.addColorStop(n*.25,c))
 g.beginPath()
 for(let [u,v,a,b] of [[0,0,w,0],[w,0,w,h],[w,h,0,h],[0,h,0,0]]){
    for(let i=0;i<45;i++)g.lineTo(u+(a-u)*i/45+j(1.4),v+(b-v)*i/45+j(1.5))
 }
 g.closePath();g.clip()
 g.fillStyle=tint;g.fillRect(0,0,w,h)
 const coast=(x,side)=>side?210+2.66*sin(.039*x)-1.81*cos(.077*x):29-1.74*sin(.042*x)+1.54*cos(.069*x)
 const banks=[0,1].map(f=>Array.from({length:70},(_,a)=>[a*w/69,coast(a*w/69,f)+j(.966)]))
 pen([...banks[0],...banks[1].slice().reverse()],0,null,'#75949648')
 for(let i=0;i<1230;i++){
    const x=dice()*w,y=33+dice()*171
    const water=dice()>.199
    pen([[x,y],[x+2+j(3.18),y-.18+j(.63)],[x+4+j(6.4),y+j(.5)]],.54+j(.68),water?'#3e66572c':'#fff3cc80')
 }
 for(let side of [0,1]){
    let s=side?-1:1
    pen(banks[side],.986)
    for(let n of [2.64,5.75])pen(banks[side].map(([a,b])=>[a,b+s*(n+j(1.462))]),.416,'#41362995')
    for(let i=0;i<90;i++){
       const x=dice()*w,y=coast(x,side)-s*dice()*3.1
       pen([[x,y],[x+1.24+j(1),y-s*(2.1+j(2.5))]],.48,'#453023a9')
    }
 }
 function tree(x,y,r){
    g.save();g.translate(x,y);g.scale(r,r)
    for(let s of [-1,1]){
       pen([[0,0],[s*.33,-7],[s*3,-10],[s*4,-13.5]],1.31)
       pen([[s*2.6,-9.3],[s*5.76,-11],[s*7,-10.6]],.77)
       pen([[s*4.7,-10.73],[s*5.9,-13.17]],.76)
       pen([[s*.29,-7.7],[-s*1,-12],[s*.465,-13.95]],.588)
       pen([[0,-3],[s*.8,-.46],[s*3,.27]],.962)
       circle(s*3,-12.7,4.8,'#5a5935a7','#5a59355a',.72,.295)
    }
    g.restore()
 }
 for(let i=0;i<5;i++)tree(8+9*i,26+j(1.4),.68+j(.51))
 tree(133,27.5,1.24)
 tree(100.45,211.7,1.446)
 // Houses and the ferry slip on the town bank.
 for(let x of [12,36,47,64,151,166]){
    const v=217+j(1.84),r=3.8+j(2)
    pen([[x-r,v],[x,v-4],[x+r,v],[x+r,v+5],[x-r,v+5]],.571,brown,'#b98966af')
    pen([[x-r-1.33,v+.31],[x,v-4],[x+r+1,v+.41]],.973)
    pen([[x-1,v+4.5],[x-1,v+1.5]],1.248)
 }
 pen([[20,212],[19.647,194],[26,194],[26,213]],1,brown,'#ccb08a')
 for(let i=0;i<10;i++)pen([[20,194+1.65*i],[26,194+1.65*i+j(1)]],.421)
 script('R a r i t a n',22,122,14,'#385055',-HALF)
 script('Far bank',87,20,13)
 script('B r u n s w i c k',92,234,13)
 if(seen){
    // No bearing, distance or claim that this stretch is passable. A few
    // strokes of pencil against the wash of the first gravel only.
    const replay=k
    for(let i=0;i<119;i++){
       const z=-2-dice()*17.24,u=ford(z)+j(7.81)
       const [x,y]=fordInk(u,z)
       pen([[x-1.247,y-.11],[x+.346,y+j(.927)],[x+.861+dice()*2,y+j(1.242)]],.61+j(.366),i%3?'#57462d94':'#fff1c3b0')
    }
    k=replay
 }
 // Lay a second, slightly wider trail under the ink to keep the path
 // readable over the dark water. Leave unseen bearings off the paper.
 const path=route.slice(0,total).map(([z,x])=>fordInk(x,z))
 if(path.length>1){
   pen(path,4.154,'#fff1b392')
   g.setLineDash([3.308,3.439])
   pen(path,2.074,red)
   g.setLineDash([])
 }
 path.forEach(([x,y],i)=>{
    if(!i||i===5)return
    const stones=ledgeStones[i-1]
    let a=x+10.6
    for(let j=0;j<5;j++){
       pen([[a-7,y+3+j],[a+3,y+3.89+j*.73],[a+12,y+2.3+j*.618]],.419,'#3d433f91')
    }
    for(let [n,stone] of stones.entries()){
       const b=a+3.8*n
       circle(b,y+j(4),stone.a*3.51,blue,'#78705a',.803)
       pen([[b-1.534,y-.516],[b+.17,y-1.48]],.81,'#fbebbeac')
    }
    if(i===3){
       pen([[a+4,y],[a+1,y-11.7],[a-3,y-16.2]],1.66)
       pen([[a+2,y-5.9],[a+7,y-11.2],[a+7.244,y-16]],1.473)
       pen([[a+5.68,y-10],[a+10.62,y-11.428]],.864)
    }
    circle(x,y,3.08,red,'#fce5a0',1,1.34)
    script(['','I','II','III','IV'][i],x+(i===2?-15:-12),y+3.58,12,red)
 })
 for(let i=0;i<14785;i++){
    const x=dice()*w,y=dice()*h
    g.fillStyle=dice()<.69?'#412c1723':'#fff8d656'
    g.fillRect(x,y,.649+j(.75),.42+j(.38))
 }
 for(let [x,c]of [[92,'#764c2612'],[94,'#ffedc447'],[95,'#49280d13']])pen([[x,0],[x+.662,h]],1.597,c)
 for(let i of [3,4.92])pen([[i,i],[w-i,i],[w-i,h-i],[i,h-i],[i,i]],i===3?.648:.371,'#45250188')
 return paper
}

