
// New-Jersey Gazette, 7 November 1781, p.3. Two clippings from the real page,
// redrawn border, masthead & stains. No meeting with the three men is implied.
const toastScan=texture("gazetteOct"),noticeScan=texture("gazetteCharges")
episode("news","Two columns","wood",{
 others:['cooper','hyde','porter'],
 wants:(t,k)=>t.stage===3&&k==='cooper'||t.stage===4&&(k==='hyde'||k==='porter'),
 where:t=>[null,"book","book","cooper","hyde"][t.stage],
 note:t=>[
   "The bookbinder on the upper road has a piece about a ship. He keeps asking if I can read.",
   "At the bookbinder’s. Match the torn edges, then look for a line of type that runs all the way across.",
   t.seen===3?'Two notices. One jailer. I’ll look for Enos in both.':"The binder can read the two columns to me. I’ll point to each on the mended page.",
   "Three men picked up near Brunswick say they sailed on the Congress. I’ll ask the cooper by the big wharf.",
   "Who should carry their names to the sailors? The woman at the wash house will be discreet. The driver by the scow knows more people."
 ][t.stage],
 say(t,k){
   const captain=!!(t.shipReport&1)
   if(k==='cooper')return nextBeat('news',4,['sheetBarrel',
     ...(captain?['rollWhich','rollUnclear']:[]),
     'sheetHold','sheetRoute','sheetRoute2','sheetWorry','sheetRumor'])
   if(k==='hyde'||k==='porter')t.to=k
   if(k==='hyde')return resolve('news',"I left three names with Mrs. Hyde. I never learned what became of the men.","word","sheetQuiet",...(t.names===3?["glassBoth","glassBill"]:[]),...(captain?["rollCarry","rollLeave"]:[]),"sheetWarn")
   if(k==='porter')return resolve('news',"The driver took three names down to the bay. The newspaper gives no ending to their story.","word","sheetPass","sheetLoud",...(t.names===3?["glassBoth","glassCargo","glassClothes"]:[]),...(captain?["rollCarry","rollAsk"]:[]))
   if(t.stage===0)return nextBeat("news",1,['sheetAsk','sheetWhat','sheetSave'],'The bookbinder’s table')
   speech(...[['sheetAsk'],['sheetHelp'],['sheetColumns'],['sheetReturn'],['sheetRumor']][t.stage])
 },
 again:['sheetAgain']
})
function namesAtLanding(){
 const echo={
   page:['inkPoint','inkRoom','inkOne'],
   face:['inkSpoke','inkPut','inkSea'],
   quiet:['inkLeave','inkTry','inkLet']
 }
 if(echo[journey.entry])return [...echo[journey.entry],'inkAsk']
 return journey.witness?['upInkLater']:[]
}
function newspaper(a,parent,t){
 const press=closeReading(a,parent,t)
 const pieces=[],width=1.924,depth=1.117,cols=4,rows=4
 const left=-width/2,right=width/2,top=-depth/2
 t.order??=[6,2,14,8,11,9,1,4,10,3,15,5,12,0,7,13]
 function original(){
  let plate=painted((g,w,h)=>{
   let wash=g.createLinearGradient(0,0,w,h)
   wash.addColorStop(0,'#c8a47b');wash.addColorStop(.41,'#f4dbaf');wash.addColorStop(1,'#cbae80')
   g.fillStyle=wash;g.fillRect(0,0,w,h)
   for(let x of [14,19,w-19,w-14]){g.fillStyle='#624328';g.fillRect(x,18,2,h-36)}
   inscription(g,'NEW-JERSEY   GAZETTE',w*.499,54,69,'#3c251c','normal')
   inscription(g,'Page  3',w*.067,60,27)
   inscription(g,'7 Nov. 1781',w*.914,58,33)
   for(let y of [95,101,h-22,h-27])g.fillRect(14,y,w-28,2.83)
   g.fillRect(w*.5,113,3,h-151)
   if(toastScan.image?.complete)g.drawImage(toastScan.image,39,113,690,821)
   if(noticeScan.image?.complete)g.drawImage(noticeScan.image,771,114,690,543)
   for(let i=0;i<16;i++){
    g.fillStyle=i===0?'#694629':'#75553c8f';g.fillRect(773,680+14*i,i%5===0?610:677,i?3:6)
   }
   // A coffee ring and a torn margin supply non-verbal registration marks.
   for(let [x,y,r]of [[316,701,181],[1211,415,157],[733,354,192]]){
     for(let i=0;i<7;i++){
       g.strokeStyle='#6d391328';g.lineWidth=i*1.17+.73
       g.beginPath();g.arc(x+sin(i)*6,y+cos(i)*5,r+i*.57,.23,5.84);g.stroke()
     }
   }
   fleck(g,w,h,25883)
  },1500,960)
  return plate.image
 }
 const paper=original()
 const W=width/cols,D=depth/rows
 const spot=(i)=>[left+W*(i%cols+.5),top+D*(Math.floor(i/cols)+.5)]
 const tint=0xad8250
 bit(parent,cube,tint,0,.022,0,width+.124,.043,depth+.11)
 for(let m of [-1,1])for(let n of [-1,1])nail(parent,m*(right+.033),.049,n*(depth/2+.022))
 let chosen=-1,last=-1
 const pad=.023
 function contour(g,k,l){
  const w=396,h=266
  function edge(i,j,rev=false,swap=false){
    for(let p=0;p<=18;p++){
     let v=rev?18-p:p,x=(swap?240:375)*v/18
     let d=v===0||v===18?0:sin(321.13*(v+(i+4*j)*18))*(3+cos(v*49)+4)
     if(i===0&&swap||j===0&&!swap||i===4&&swap||j===4&&!swap)d=0
     g.lineTo(swap?(i-k)*375+d:x,swap?x:(j-l)*240+d)
    }
  }
  g.beginPath();edge(k,l);edge(k+1,l,false,true);edge(k,l+1,true);edge(k,l,true,true)
  g.closePath()
 }
 for(let i=0;i<rows*cols;i++){
   let k=i%4,l=Math.floor(i/4)
   let obj=groupAt(parent)
   let sheet=inkPlate(obj,0,.003,0,W*401/375,D*266/240,(g,w,h)=>{
     g.translate(13,13);contour(g,k,l);g.save();g.clip()
     g.drawImage(paper,-k*375,-l*240);g.restore()
     g.lineWidth=1;g.strokeStyle='#7c59299b';g.stroke()
   },401,266,{alphaTest:.351})
   const s=softSpot(obj,0,0,W*1.21,D*1.37,-.002)
   pieces.push(obj)
   const accept=()=>pick(i)
   const p=a.part('scrap'+i,obj,W*.53,accept,()=>t.stage<=1)
   p.rect=D*.49
 }
 function pick(i){
   rustle(1930,.29,.136)
   if(t.stage>1)return
   if(chosen<0){chosen=i;return}
   if(chosen!==i){
     let m=t.order.indexOf(chosen),n=t.order.indexOf(i)
     t.order[m]=i;t.order[n]=chosen
     t.attempts++
     if(m===i||n===chosen)a.feel(683)
     if(t.attempts===2)say('sheetDate')
   }
   chosen=-1
   if(t.order.every((v,i)=>v===i)){
     t.seen=0
     nextBeat('news',2,['sheetColumns'])
   }
 }
 function read(side){
   if(t.stage<2)return
   last=side
   const words=side===0?['sheetToast','sheetTwelve','sheetWord','sheetCompany']:['sheetRight','sheetWhose','sheetVoice','sheetShip','sheetKeep','inkThree']
   if(t.stage===2){
     t.seen|=(1<<side)
     if(t.seen===3){
        queue=queue.filter(w=>w!=='sheetOther')
        converse(...words)
        press.setOut()
        return
     }
     saveWalk(true)
     words.push('sheetOther')
   }
   converse(...words)
 }
 for(let k of [0,1])a.area('column'+k,(k-.5)*width*.5,.054,0,width*.244,depth*.491,()=>read(k),()=>t.stage>=2&&!press.open())
 a.onEnd=press.putBack
 a.onStart=()=>{press.start();if(t.stage===1&&t.attempts===0)converse('sheetHelp')}
 a.status=()=>press.open()?press.status():t.stage===1?"Match the torn page    ·    Lift and exchange scraps":t.stage===2?"Listen to each column":'7 November 1781    ·    Hear either column again'
 a.hint=()=>press.open()?press.hint():t.stage===1?'The date belongs at the top right. The column rule runs down the middle. Match the brown rings.':optionalCopy('news')
 a.undo=()=>{if(t.names===3)press.foldUp();else chosen=-1}
 a.update=(dt)=>{
   a.grip=chosen>=0
   press.page(dt)
   let mix=dt?1-Math.exp(-15*dt):1
   for(let i=0;i<16;i++){
     let p=pieces[i],m=t.order.indexOf(i),[u,v]=spot(m),lift=i===chosen
     let ideal=t.stage>1||i===m
     let high=lift?.115:a.hover?.node===p?.023:0
     p.position.lerp(new V(u,.047+.00013*i+high,v),mix)
     p.rotation.y+=((ideal?0:.044*sin(i*31.8))-p.rotation.y)*mix
     p.children[1].visible=!ideal
   }
 }
}
registerRoom('book','news','wood',newspaper,'paper',{read:true,intro(t){
 if(t.stage===0)nextBeat('news',1,['sheetAsk','sheetWhat','sheetHelp'])
 else if(t.stage===2)speech(t.seen===3?'glassReturn':'sheetColumns')
 else if(t.stage>=3)speech('sheetAgain')
}})

