// The 1777 clothing act was temporary. Martha's particular blanket is a fiction.
// The three patches form a one-thread puzzle on cloth. Each pair has the same
// stitched mark and knot colour. All holes must be used. Alternate paths work.
const samples=[
 [5,3,[[10,11,12,7],[6,5,0,1,2,3,4,9,14],[8,13]]],
 [6,4,[[0,6,12,18,19,20,21,22,23,17],[13,14,8,9,3,4],[5,11,10,16,15],[2,1,7]]],
 [7,5,[[28,29,30,31,32,25,26],[33,34,27,20],[0,7,14,21,22,23,24,17,18,19,12,13,6],[5,4,11,10,9,16,15],[8,1,2,3]]]
]
const spindles=[0xc23823,0x15589b,0x347141,0xffb02d,0x722262]
function mending(a,table,t){
 const size=.413
 const parent=groupAt(table)
 parent.scale.setScalar(size)
 const needle=blanketNeedle(a,table,size)
 let hem,turning=-4
 a.camera=()=>{
   const d=tableScale(a,1.548,68,1.569)
   C.position.copy(table.position).add(new V(0,.553*d,.211*d))
   C.rotation.set(-1.214,0,0);C.updateMatrixWorld(true)
 }
 a.onEnd=()=>{active=-1;needle.off();if(hem)hem.show(1)}

 t.seam??=0
 let active=-1,items=[],grid,level=-1,pairs,lines,n,m,cells,pegs,demo,guide=0
 const cloth=inkPlate(parent,0,.023,0,1.754,1.26,(g,w,h)=>{
   g.fillStyle='#be9e66';g.fillRect(0,0,w,h)
   let border=g.createLinearGradient(0,0,0,h)
   border.addColorStop(0,'#7f4825af');border.addColorStop(.163,'#ffebbd33')
   border.addColorStop(.614,'#fff0c843');border.addColorStop(.959,'#7836217c')
   g.fillStyle=border;g.fillRect(0,0,w,h)
   for(let v=0;v<h;v+=5){
     g.fillStyle='#fffefa24';g.fillRect(0,v,w,2)
     g.fillStyle='#28251c22';g.fillRect(0,v+3,w,1)
   }
   for(let v=0;v<w;v+=5){
     g.fillStyle='#fffefa32';g.fillRect(v,0,2,h)
     g.fillStyle='#28251c23';g.fillRect(v+3,0,1,h)
   }
   g.setLineDash([9,6])
   for(let d of [12,18,31,33]){
     g.lineWidth=3;g.strokeStyle=d<30?'#90301e':'#244249';g.strokeRect(d,d,w-d*2,h-d*2)
   }
   fleck(g,w,h,6701)
 },1210)
 cloth.material.normalMap=texture('rough_linennor_gl')
 cloth.material.normalScale.set(.667,.638)
 const wool=surface('rough_linen',0x825e41)
 bit(parent,cube,wool,0,.007,0,1.792,.026,1.244)
 for(let i=0;i<2;i++){
    const fold=skin(parent,(u,v)=>[(u-.5)*1.671+.01*sin(8*u+v*3),.014-v*.004+.007*cos(13*u)*v,(i?1:-1)*(.544+v*.159)],48,17,wool)
    fold.material.side=T.DoubleSide
 }
 for(let s of [-1,1]){
  bit(parent,cube,paintedPlank(0xaa8053),s*.917,.032,0,.084,.094,1.347)
  bit(parent,cube,paintedPlank(0xbc9868),0,.042,s*.648,1.978,.079,.052)
  for(let j of [-1,1])nail(parent,s*.917,.083,j*.65)
 }
 for(let j=0;j<5;j++)spoolAt(parent,j%2?1.094:-1.103,j%2?-.22+j*.165:-.153+j*.151,spindles[j],.952)
 function refresh(){
   if(level===t.seam)return
   if(grid)grid.visible=false
   if(cells)cells.visible=false
   level=t.seam
   if(level>=3){
     hem=openTheHem(table,needle.finish())
     turning=activity===a?time:-4
     return
     return
   }
   ;[n,m,pairs]=samples[level]
   t.paths??=pairs.map(()=>[])
   grid=groupAt(parent)
   cells=groupAt(parent)
   active=-1;pegs=[];lines=[];items=[]
   const dx=1.312/(n-1), dz=.884/(m-1)
   const shapes=['I','II','III','IV','V']
   // A softly twisted yarn. Highlights follow the ribs rather than the
   // extrusion axis of a straight cylinder.
   const yarn=new T.CylinderGeometry(.013,.013,1,12,44,true)
   const p=yarn.attributes.position
   const colors=[]
   for(let j=0;j<p.count;j++){
     const x=p.getX(j),z=p.getZ(j),y=p.getY(j),q=cos(3*Math.atan2(x,z)+y*61)
     p.setXYZ(j,x*(1+.13*q),y,z*(1+.13*q))
     const c=.88+.19*q
     colors.push(c,c,c)
   }
   yarn.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   yarn.computeVertexNormals()
   for(let i=0;i<n*m;i++){
     let u=(i%n-(n-1)/2)*dx,v=(Math.floor(i/n)-(m-1)/2)*dz
     const peg=groupAt(grid,u,.034,v)
     const p=pairs.findIndex(pair=>pair[0]===i||pair.at(-1)===i)
     const pin=bit(peg,coinShape,0x4c2d19,0,-.004,0,.023,.009,.023)
     const rim=loopAt(peg,0,.002,0,.029,.0036,0xe3c386)
     rim.material.metalness=0
     rim.material.roughness=.796
     if(p>=0){
       bit(peg,knobShape,surface('rough_linen',spindles[p]),0,.028,0,.068,.037,.063)
       for(let j of [-1,1]){
         const knot=loopAt(peg,j*.026,.031,0,.042,.0093,spindles[p])
         knot.scale.set(.764,1.116,.83)
         knot.rotation.set(-HALF+.32*j,.33*j,-.344*j)
       }
       inkPlate(peg,0,.065,0,.108,.063,(g,w,h)=>{
         inscription(g,shapes[p],w*.5,h*.538,51,p===3?'#2c170f':'#fff9df','bold')
       },104,69,{alphaTest:.45})
     }
     pegs.push({u,v,p,pin,rim,peg})
     let which=level
     let part=a.part('lace'+which+'-'+i,peg,.094*size,()=>sew(i),()=>which===level,.021*size)
     items.push(part)
     let line=bit(cells,yarn,0x98392d,0,0,0,1,.26,1,{vertexColors:true,roughness:.81})
     line.visible=false;lines.push(line)
   }
 }
 const indexOf=i=>t.paths.findIndex(p=>p.includes(i))
 const different=(i,j)=>abs(i%n-j%n)+abs(Math.floor(i/n)-Math.floor(j/n))
 const live=(k)=>t.paths[k].length>1&&pegs[t.paths[k].at(-1)]?.p===k
 function sew(i,drag=false){
   if(level>=3||a.until>time)return
   let k=pegs[i].p,occupied=indexOf(i)
   if(active>=0){
     let p=t.paths[active],prev=p.at(-1)
     if(prev===i){
       if(!drag){p.pop();if(!p.length)active=-1}
       return
     }
     if(p.length>=2&&p.at(-2)===i){p.pop();return}
     if(occupied<0&&(k===-1||k===active)){
       let len=different(i,prev)
       let dir=(i-prev)/len
       if((abs(dir)!==n&&abs(dir)!==1)||prev%n!==i%n&&Math.floor(prev/n)!==Math.floor(i/n)){
         if(!drag)say('thLoop')
         return
       }
       for(let step=1;step<len;step++)if(pegs[prev+step*dir].p>=0||indexOf(prev+step*dir)>=0)return
       for(let step=1;step<=len;step++)p.push(prev+step*dir)
       rustle(1614,.093,.071)
       if(k===active){
         a.feel(545+k*42);active=-1
         if(pairs.every((_,k)=>live(k))){
           if(t.paths.flat().length!==n*m){t.attempts++;say('thBack');return}
           t.seam++;delete t.paths
           if(t.seam===3){
             nextBeat('stitch',2,['thName','thReason','thBought','thQuiet'])
             a.leave(2.54)
           }else{
             speech(t.seam===1?'thSmall':'thEdge');saveWalk(true)
           }
           a.until=time+.7
         }
       }
       return
     }
   }
   if(drag)return
   if(k>=0){
      t.paths[k]=[i];active=k;a.feel(436+k*103)
   }else if(occupied>=0){
      active=occupied;t.paths[active].splice(t.paths[active].indexOf(i)+1)
   }
 }
 a.newFocus=item=>{
  if(!item||!(keys.KeyE||holding)||active<0||a.until>time)return
  const p=items.indexOf(item)
  if(p>=0&&different(p,t.paths[active].at(-1))===1)sew(p,true)
 }
 a.onStart=()=>{if(!t.stage)nextBeat("stitch",1,["thAsk","thClue","thPair","thWhole"]);else if(t.stage===1&&!listening())speech('thPair','thWhole')}
 a.hint=()=>{
   if(level>2||!t.paths)return 'The letters are M. Hyde.'
   let p=active>=0?active:pairs.findIndex((_,i)=>!live(i))
   if(p<0)p=pairs.findIndex((p,k)=>p.length!==t.paths[k].length)
   if(p<0||level>=3)return 'Every knot must reach its twin. Leave no empty holes.'
   guide=p+1;demo=time+6.5
   return 'A chalk line shows one possible seam. C takes out your last stitch.'
 }
 a.undo=()=>{
   if(level>2||!t.paths)return
   if(active>=0){t.paths[active].pop();if(!t.paths[active].length)active=-1}
   else{let i=t.paths.findLastIndex(p=>p.length);if(i>=0){active=i;t.paths[i].pop();if(!t.paths[i].length)active=-1}}
 }
 a.status=()=>level>2?'Martha Hyde':(level+1)+' / 3   ·   '+(active<0?'Pick up a thread by the knot':'Stitch to the matching knot')+'   ·   '+(n*m-t.paths.flat().length)+' open'
 a.update=dt=>{
   refresh()
   if(level>2){
      const elapsed=time-turning
      hem.show(clamp((elapsed-.429)/.956),smooth(elapsed/.429))
      return
   }
   needle.through(active,pegs,t,dt)
   let l=0
   for(let k=0;k<t.paths.length;k++)for(let j=1;j<t.paths[k].length;j++){
     let u=pegs[t.paths[k][j-1]],v=pegs[t.paths[k][j]]
     let line=lines[l++]
     line.position.set((u.u+v.u)*.5,.046,(u.v+v.v)*.5)
     line.visible=true;line.material.color.setHex(spindles[k])
     line.rotation.set(u.v===v.v?0:HALF,0,u.u===v.u?0:HALF)
     line.scale.y=hypot(u.u-v.u,u.v-v.v)
   }
   for(;l<lines.length;l++)lines[l].visible=false
   for(let [i,o]of pegs.entries()){
      let p=indexOf(i),current=active!==-1&&t.paths[active]?.at(-1)===i
      const cl=guide&&time<demo?pairs[guide-1].indexOf(i):-1
      o.rim.scale.setScalar(current||cl>=0?1.84:1)
      o.pin.material.color.setHex(p>=0?spindles[p]:0x533318)
      o.peg.position.y=.034+(a.hover===items[i]||current?.007:0)
      o.rim.material.emissive.setRGB(1,.76,.33).multiplyScalar(cl>=0?.61+.48*sin(time*7.6-cl*.9):current?.676:0)
   }
 }
}
episode('stitch','A spare blanket','grace',{
 others:['hyde'],
 wants:(t,k)=>t.stage===2&&k==='hyde',
 where:t=>[null,'tailor','hyde','grace'][t.stage],
 note:t=>['Grace, the tailor, has a small job for someone with good eyes.',
  'Inside the tailor’s shop. Join matching knots across the blanket. Each hole takes one thread. H shows a possible seam.',
  'The mark belongs to Martha Hyde. I’ll show her the blanket. The wash house lies east of here.',
  'Martha wants her name on the coats. I’ll carry the word back to Grace.'][t.stage],
 say(t,k){
    if(!t.stage)return nextBeat('stitch',1,['thAsk','thTurn','thMan','thClue'])
    if(k==='hyde')return nextBeat('stitch',3,['thHold','thKept','thSold','thFair','thTwo','thYes','thCut'])
    if(t.stage===3)return resolve('stitch','The soldier’s boys will have their coats. The dark wrap Grace gave me makes me harder to spot when I crouch on the far shore.','shawl','thReply','thReply2','thPay')
    speech(t.stage===2?'thNext':'thPair')
 },
 again:['thAgain']
})
registerRoom('tailor','stitch','grace',mending,'linen',{furnish:findPass,
 intro(t){
  let f=tale('forge')
  if(f.stage===7)return optionalTalk(locals.grace)
  if(f.stage===8){if(!recentlySaid('postLint',36))speech('postLint');return}
  if(t.stage===0||t.stage===3)return optionalTalk(locals.grace)
  if(t.stage===2)speech('thNext')
 },
 onReturn(){
   if(tale('forge').stage===7)return optionalTalk(locals.grace)
   if(tale('forge').stage===8&&!recentlySaid('postLint'))speech('postLint')
 }
})
