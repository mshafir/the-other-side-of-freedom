// Each counter has a maker's mark and, on the reverse, the profile he
// incised in his mould. The pale pewter belongs to the visitor.
const castPieces=[],chipPaint=[]
function medallion(head=false){
 const face=painted((g,w,h)=>{
   g.fillStyle='#383838';g.fillRect(0,0,w,h)
   g.translate(w*.5,h*.5);g.scale(w/500,h/500)
   function stroke(d,c,l,f){
      let p=new Path2D(d)
      if(f){g.fillStyle=f;g.fill(p)}
      g.strokeStyle=c;g.lineJoin='round';g.lineCap='round';g.lineWidth=l;g.stroke(p)
   }
   for(let r of [232,204]){
     g.beginPath();g.arc(0,0,r,0,tau)
     g.strokeStyle=r===232?'#878787':'#696969';g.lineWidth=r===232?9:4;g.stroke()
   }
   for(let n=0;n<63;n++){
     let t=n*tau/63
     g.beginPath();g.arc(cos(t)*218,sin(t)*218,4+1.513*sin(17*n),0,tau)
     g.fillStyle='#969696';g.fill()
   }
   if(head){
     // A cap, the loose fold across the breast and a hand-cut profile.
     stroke('M58 -102 Q85 -95 85 -67 L81 -45 L117 -7 Q120 1 105 2 L93 4 L96 18 L90 22 L93 28 L86 34 Q99 59 78 61 L39 61 L37 89 L124 136 Q28 195 -112 146 L-68 97 L-70 39 L-93 -21 Q-110 -143 58 -102Z','#aeaeae',5,'#858585')
     stroke('M-67 94L23 132L41 82 M23 132L48 155 L62 155 M26 126 L4 165 M-61 116 L-23 140','#bcbcbc',8)
     stroke('M49 -43 Q65 -52 78 -42 Q65 -39 56 -33 M62 -32 L69 -37 M73 -10L82 -8 M80 19 L95 21 M73 29 L85 30','#353535',5)
     stroke('M-101 73 L-90 41 Q-116 31 -101 10 C-196 -73 -93 -189 -44 -152 C-32 -173 21 -166 29 -144 Q78 -144 76 -84 Q5 -106 -30 -27 Q-21 32 -91 77Z','#aeaeae',5,'#7e7e7e')
     stroke('M77 -91 Q9 -113 -37 -31 C-47 -9 -29 29 -89 61 M58 -109 Q5 -136 -52 -66 Q-71 -37 -70 -14 M-87 -99 Q-61 -122 -27 -116 M-102 -50 L-86 -64 M-99 -24 L-81 -31 M-87 27 L-59 5','#bdbdbd',7)
     stroke('M-13 -14 Q-31 -32 -35 -2 Q-32 22 -16 20 M-24 7L-19 -3 M-86 80 Q-61 65 -49 68 M-105 101 L-64 79','#454545',6)
   }else{
     for(let j=0;j<8;j++){
       stroke('M0 -173 L18 -59 L0 -34 L-18 -59 Z','#cacaca',6,'#818181')
       g.rotate(PI/4)
     }
     g.beginPath();g.arc(0,0,23,0,tau);g.fillStyle='#b9b9b9';g.fill()
   }
   g.setTransform(1,0,0,1,0,0);fleck(g,w,h,4983)
 },512,512)
 face.colorSpace=T.NoColorSpace;face.anisotropy=8
 return face
}
const stampFaces=[medallion(),medallion(true)]
const edgeMetal=[0xd8d5bd,0xa65736].map((color,i)=>new T.MeshStandardMaterial({
 color,metalness:.439,roughness:.477,emissive:i?0x2b0b04:0x141414
}))
const bevelCoin=vessel([[.00001,-.00299],[.0207,-.00299],[.0226,-.00117],[.0226,.00135],[.0212,.003],[.00001,.003]],48)
const chipTop=new T.CircleGeometry(.02116,64)
function chalkChip(parent,side){
 const body=groupAt(parent)
 bit(body,bevelCoin,edgeMetal[side],0,0,0,1,1,1)
 if(!chipPaint[side])chipPaint[side]=stampFaces.map(stamp=>{
   const m=edgeMetal[side].clone()
   m.normalScale=new T.Vector2(.34,.34)
   m.map=m.bumpMap=stamp
   m.bumpScale=.00193
   m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       float etched=texture2D(map,vMapUv).r;
       float r=length(vMapUv-.5);
       float patina=1.-.48*pow(clamp(r*2.,0.,1.),3.);
       float edge=texture2D(map,vMapUv+vec2(-.003,-.004)).r;
       float scar=clamp(edge-etched,-.22,.23);
       diffuseColor.rgb*=.343+etched*1.598;
       diffuseColor.rgb*=(.745+.255*smoothstep(.198,.33,etched))*patina;
       diffuseColor.rgb*=1.-1.99*scar;
     `)
   }
   return m
 })
 for(let k=0;k<2;k++){
    const sg=k?-1:1
    const coin=bit(body,chipTop,chipPaint[side][k],0,.00307*sg,0,1,1,1)
    coin.rotation.x=-sg*HALF
    if(k)coin.rotation.z=PI
    coin.castShadow=false
 }
 return body
}
function pitchSurface(g,w,h){
 g.fillStyle='#413931'
 g.fillRect(0,0,w,h)
 const x=w/2,y=h/2,size=w*.944/9
 let seed=918711
 const f=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(let n=0;n<460;n++){
   let a=f()*w,b=f()*h
   let m=g.createRadialGradient(a,b,0,a,b,w*.16)
   m.addColorStop(0,n%2?'#d1c6960d':'#14060418');m.addColorStop(1,'#08000900')
   g.fillStyle=m;g.fillRect(a-w*.17,b-w*.17,w*.34,w*.34)
 }
 fleck(g,w,h,36142)
 g.save()
 g.translate(x,y)
 g.scale(size,size)
 g.fillStyle='#141113'
 g.fillRect(-1.5,-1.5,3,3)
 g.fillStyle='#8b462b'
 g.fillRect(-.49,-.49,.98,.98)
 function mark(a,b,c,d,width=.048){
   for(let i=0;i<3;i++){
     g.lineWidth=width*(.576+f()*.43)
     g.strokeStyle=i===0?'#f6f1d294':'#dcd5b961'
     g.beginPath();g.moveTo(a-.044*f(),b-.061*f())
     const n=34
     for(let j=1;j<=n;j++){
        const r=j/n
        g.lineTo(a+(c-a)*r+.032*(f()-.5),b+(d-b)*r+.032*(f()-.5))
     }
     g.stroke()
   }
 }
 function dot(a,b,n){
    for(let i=0;i<n;i++){
      const p=a+(n===6?(i<3?-.178:.178):0)
      const q=b+((i%3)-(Math.min(n,3)-1)*.5)*.185
      g.beginPath();g.ellipse(p+.015*f(),q+.02*f(),n===6?.079:.068,.064,f(),0,tau)
      g.fillStyle='#fcf1c4cc';g.fill()
    }
 }
 for(let i=0;i<=9;i++){
   mark(-4.5,i-4.5,4.553,i-4.5);mark(i-4.5,-4.5,i-4.5,4.514)
 }
 for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
   let n=[6,-2,3,2,1][Math.max(abs(i),abs(j))]
   if(n>0)dot(i,j,n)
   else{
     mark(i-.27,j-.26,i+.24,j+.27,.052)
     mark(i-.23,j+.27,i+.25,j-.23,.06)
   }
 }
 g.restore()
 for(let n=0;n<25000;n++){
    g.fillStyle=n%4?'#251a134f':'#ccbea627'
    g.fillRect(f()*w,f()*h,f()*4.53,f()*2.15)
 }
}
function scoreTile(parent,side){
 const s=side?-1:1
 const base=groupAt(parent,-.315,.012,s*.676)
 // Scratch the score into two little slates when pieces come to rest.
 const wood=paintedPlank(0x8f6343)
 bit(base,cube,wood,0,0,0,.405,.016,.169)
 const p=inkPlate(base,0,.009,0,.382,.144,()=>{},473,179)
 let mark=-2324
 return (value,turns)=>{
   let keep=value*10+turns
   if(keep===mark)return
   mark=keep
   p.redraw((g,w,h)=>{
     g.fillStyle='#242626';g.fillRect(0,0,w,h)
     fleck(g,w,h,2856)
     g.strokeStyle='#bba789';g.beginPath()
     g.moveTo(274,21);g.lineTo(276,159);g.lineWidth=3;g.stroke()
     g.textAlign='left';g.textBaseline='middle';g.font='69px Fell,Georgia,serif'
     g.fillStyle=side?'#ed9764':'#efe5c9'
     g.fillText(side?'Martin':'Boston',17,h*.385,235)
     for(let k=0;k<turns;k++){
        g.beginPath();g.arc(48+k*63,132,14,0,tau);g.fill()
     }
     inscription(g,String(value).replace('-','−'),368,h*.557,121,'#efe1c4','normal',148)
   })
 }
}
function squareTable(landing){
 const bed=groupAt(S,landing.x,landing.level+.681,landing.z+.914*landing.turn)
 bed.rotation.y=HALF
 const oak=paintedPlank(0x825331),cut=paintedPlank(0x72513c),pine=paintedPlank(0xc39765)
 for(let i=-3;i<=3;i++){
    bit(bed,cube,i%2?oak:cut,i*.17,-.037,0,.169,.067,1.672)
 }
 for(let s of [-1,1]){
    bit(bed,cube,oak,s*.562,-.084,0,.067,.164,1.665)
    bit(bed,cube,pine,0,-.074,s*.795,1.183,.132,.071)
    for(let k of [-1,1]){
       bit(bed,cube,oak,k*.487,-.398,s*.55,.086,.56,.093)
       nail(bed,k*.555,-.001,s*.797,.012)
    }
 }
 const pitch=inkPlate(bed,0,.0002,0,1.125,1.125,pitchSurface,1344,1344,{
    normalMap:texture('weathered_brown_planksnor_gl'),normalScale:new T.Vector2(.274,.378)
 })
 pitch.material.map.anisotropy=8
 const chain=groupAt(bed),stacks=[]
 const scores=[0,1].map(i=>scoreTile(bed,i))
 for(let i=0;i<6;i++){
    const p=chalkChip(chain,1-i%2)
    const drop=softSpot(chain,0,0,.072,.073,.0012)
    castPieces.push({p,drop})
 }
 for(let i=0;i<6;i++){
    const side=i%2?-1:1
    // Lay each player's three castings on the narrow strip of bare
    // wood in front of the score slate, beside their throwing hand.
    const a=chalkChip(bed,i%2)
    a.position.set((.148+.072*Math.floor(i/2))*side,.00394,.799*side)
    stacks.push(a)
 }
 bit(bed,coinShape,0xece2c5,.373,.011,-.63,.009,.074,.01).rotation.set(.943,.29,HALF)
 for(let t of [oak,cut,pine])joinByMaterial(bed,t)
 wall(landing.x,landing.z+.914*landing.turn,1.72,1.249,.69)
 const palm=groupAt(bed)
 palm.userData.tuck={value:0}
 makeFist(palm,'palm')
 palm.traverse(o=>o.castShadow=false)
 const penumbra=softSpot(bed,0,0,.147,.282,.0012,.46)
 const painting=chalkChip(bed,0)
 const spare=chalkChip(bed,0)
 spare.position.set(-.051,.004,.693)
 const contact=softSpot(bed,0,0,.068,.066,.001,.616)
 function tuckThumb(v){
    palm.userData.tuck.value=v
    palm.userData.thumbnail.position.set(-.0195+.006*v,.0518-.016*v,-.0125-.025*v)
 }
 function clear(){
    for(let {p,drop}of castPieces)p.visible=drop.visible=false
    palm.visible=painting.visible=penumbra.visible=contact.visible=false
    for(let a of stacks)a.visible=true
    tuckThumb(0)
    for(let f of scores)f(0,0)
 }
 clear();spare.visible=false
 return {bed,palm,penumbra,scores,spare,painting,contact,clear,tuckThumb,stacks}
}

