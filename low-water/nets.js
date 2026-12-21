
// No names. The family and the encounter are fictional. The two notices come
// directly from the 24 October issue. Neither supplies an identity for Ned.
const hareCuts=[texture('gazetteHare'),texture('gazetteMarshal')]
const netPegs=Array.from({length:15},(_,i)=>[(i%5-2)*.447,(Math.floor(i/5)-1)*.442])
const meshRows=[[0,2,4,10,12,14],[0,2,4,5,7,9,10,12,14]]
const netStart=[[0,14,4,12,2,10],[2,9,12,4,6,0,13,5,7]]
function netPairs(n){
 const pairs=[]
 for(let i=0;i<n;i++){
   if(i%3<2)pairs.push([i,i+1])
   if(i+3<n)pairs.push([i,i+3])
 }
 return pairs
}
function strain(board,wear=null){
 function rub(i,f){if(wear)(wear[i]??=[]).push(f);knots.add(i)}
 let knots=new Set(),pts=board.map(i=>netPegs[i])
 const legs=netPairs(board.length)
 function orient([a,b],[c,d],[f,g]){
    let q=(c-a)*(g-b)-(d-b)*(f-a)
    return abs(q)<.001?0:Math.sign(q)
 }
 for(let i=0;i<legs.length;i++){
   let [p,q]=legs[i],a=pts[p],b=pts[q]
   for(let k=0;k<pts.length;k++){
     if(k===p||k===q)continue
     let c=pts[k]
     if(!orient(a,b,c)&&(a[0]-c[0])*(b[0]-c[0])+(a[1]-c[1])*(b[1]-c[1])<0){
        rub(i,hypot(c[0]-a[0],c[1]-a[1])/hypot(b[0]-a[0],b[1]-a[1]))
        if(wear)wear.across=true
     }
   }
   for(let j=i+1;j<legs.length;j++){
     let [m,n]=legs[j]
     if([p,q].includes(m)||[p,q].includes(n))continue
     let c=pts[m],d=pts[n]
     if(orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0){
       const x=b[0]-a[0],z=b[1]-a[1],u=d[0]-c[0],v=d[1]-c[1]
       const w=x*v-z*u
       rub(i,((c[0]-a[0])*v-(c[1]-a[1])*u)/w)
       rub(j,((c[0]-a[0])*z-(c[1]-a[1])*x)/w)
     }
   }
 }
 return knots
}
function untangleHint(board){
 const target=meshRows[board.length===9?1:0]
 let missing=target.findIndex((k,i)=>!board.includes(k))
 if(missing>=0)return [board[missing],target[missing]]
 let wrong=target.findIndex((k,i)=>k!==board[i])
 if(wrong>=0)return [board[wrong],netPegs.findIndex((_,i)=>!board.includes(i))]
 return []
}
function netTable(a,table,t){
 const bed=closeWork(a,table,.461,{h:.625,z:.34,down:1.063,fov:67,aspect:1.71,limit:1.056})
 const base=bed.parent
 let floats=[],lines=[],pick=-1,coords=[],assist=[],highlightUntil=0
 t.panel??=0
 t.nodes??=netStart[t.panel].slice()
 t.mended??=0
 a.workY=.004+.15*bed.size
 const black=surface("bark_willow",0x563723),chestnut=surface("weathered_planks",0xa47e51)
 const worn=surface("weathered_planks",0x856043)
 const raw=floatedCork()
 const helper=raw.clone();helper.emissive.setHex(0xb67126)
 const wire=workMetal(0xb68144,.551)
 const red=handOnTable(table,{fromBelow:true})
 const helperHands=a.netHands={}
 const otherSide=[{float:null,hold:0},{float:null,hold:0}]
 let preceding=null,exchangeHand=-1,lean=0
 function reaching(i,hold){
    const side=otherSide[i]
    if(hold>0&&side.hold<hold)side.hold=hold
    return side
 }
 function raisePair(k,d,pickup){
    const slot=pickup?k===3?0:k===5?1:-1:k===2?0:k===0?1:-1
    if(slot<0)return
    const grip=pickup?smooth((d-(slot?.647:.039))/.439)*(1-smooth((d-1.634)/.333)):
       smooth((d-.217)/.386)*(1-smooth((d-(slot?1.522:1.061))/.409))
    reaching(slot,grip).float=floats[k]
 }
 const laces=nettingNeedle(base)
 const shadows=[]
 let taking=null,setting=null,trade=null,fold=-15,touch=-15,high=-1,oldhold=0
 let other=-1,met=-1
 let ties,knots,patches,heldKnots,hoverKey=-1
 for(let n=0;n<5;n++){
    const q=new RoundedBoxGeometry(2.238,.079,.262,1,.004)
    bit(base,q,n%2?chestnut:worn,0,.034,(n-2)*.264,1,1,1)
 }
 for(let y of [-.632,.632]){
    bit(base,cube,black,0,.08,y,2.348,.073,.081)
    for(let x of [-1.095,-.639,0,.641,1.096])nail(base,x,.119,y,.012,0x3d2b21)
 }
 const pegs=netPegs.map(([u,v],i)=>{
    const b=bit(base,vessel([[.033,0],[.032,.035],[.024,.042],[.024,.105],[.028,.109],[.02,.122],[.001,.122]],18),black,u,.069,v,1,1,1)
    const peg=bit(base,coinShape,wire,u,.185,v,.022,.009,.022)
    bit(base,coinShape,worn,u,.078,v,.054,.009,.054)
    softSpot(base,u,v,.182,.172,.075,.842)
    bed.area('peg'+i,u,.15,v,.169,.167,()=>grab(i),()=>t.stage===1)
    return {b,peg}
 })
 for(let i=0;i<9;i++){
    const bob=cutAFloat(base,i,raw)
    floats.push(bob);coords.push(new V())
    shadows.push(softSpot(base,0,0,.311,.336,.076,.721))
 }
 // Both pieces exist at once. The waiting coils sit either side of
 // the pegs, with the trailing corks pinned down by the next row.
 const bundles=[6,9].map((n,j)=>{
    const coil=groupAt(base),bob=[],spots=[]
    for(let k=0;k<n;k++){
       const b=cutAFloat(coil,k,raw),u=k%3-1,v=Math.floor(k/3)
       // Judith sets the row she holds closest to her own shoulder.
       // The trailing corks can reach the end of the table. Keep the
       // two she picks up and the two she sets down within arm's reach.
       const row=j?[2,0,1][v]:v
       const x=(j?1:-1)*(1.348+.273*row)+u*.036
       const z=-.704+u*.284+.041*sin(k*8.93)
       b.position.set(x,.0113,z)
       b.rotation.y=sin(k*175)*.311
       bob.push(b);spots.push(b.position)
       softSpot(coil,x,z,.311,.341,.0021,.711)
    }
    for(let [k,m] of netPairs(n)){
       const line=rubbedCord(coil)
       line.shade(null);line.draw(bob[k],bob[m],.488,false)
    }
    return {coil,spots}
 })
 for(let i=0;i<12;i++)lines.push(rubbedCord(base))
 function rethread(){
    patches=[]
    knots=strain(t.nodes,patches)
    ties=netPairs(t.nodes.length)
    a.problem=knots.size;hoverKey=-1;heldKnots=knots
    for(let [i,o] of lines.entries()){
       o.cord.obj.visible=i<ties.length
       if(i<ties.length)o.shade(patches[i])
    }
 }
 rethread()
 // The same arrangement of corks is used for a tap, a drag, or a
 // two-person exchange. The extra length enters from Judith's end.
 // A trial placement changes the colour of the chafing cord in the
 // player's hands. Commit the new arrangement only on the actual release.
 function tryPeg(){
    const peg=pick>=0&&a.hover?.name.startsWith('peg')?+a.hover.name.slice(3):-1
    const f=t.nodes.indexOf(peg)
    const swap=f!==-1&&f!==pick&&other===f
    const preview=peg!==-1&&(f<0||swap)
    const key=preview?peg+16*pick:-1
    if(key===hoverKey)return
    hoverKey=key
    let wear=patches
    heldKnots=knots
    if(preview){
       const proposal=t.nodes.slice()
       if(swap)proposal[f]=proposal[pick]
       proposal[pick]=peg;wear=[]
       heldKnots=strain(proposal,wear)
    }
    for(let i=0;i<ties.length;i++)lines[i].shade(wear[i])
 }
 function letGo(){
    pick=-1;other=-1;taking=null;a.grip=false
    if(hoverKey!==-1)tryPeg()
 }
 function place(i,exchange=-1){
    let k=pick,before=t.nodes[k]
    setting=exchange===-1?{k,at:time}:null
    if(exchange>=0){
       const [u,v]=netPegs[i],[to,z]=netPegs[before]
       trade={k:exchange,u,v,to,z,at:time,id:k}
       t.nodes[exchange]=before;t.traded=true
       a.until=time+.62
    }
    t.nodes[k]=i
    letGo();highlightUntil=0;t.mended++;high=-1
    impact(177);rustle(497,.379,.184)
    rethread();saveWalk(true)
    if(a.problem===0){
       if(!t.panel){
          // Keep the six corks on their pegs until she has a hold on
          // both ends. Save the next length now, so re-entering at any
          // point after this placement always opens the nine-cork net.
          preceding={nodes:t.nodes,pairs:ties}
          t.panel=1;t.nodes=netStart[1].slice()
          a.until=time+4.016;fold=time
          rethread()
          for(let [j,line] of lines.entries()){
             line.cord.obj.visible=j<preceding.pairs.length
             if(line.cord.obj.visible)line.shade(null)
          }
          converse('netEase',t.mended<=5&&time-a.started<26?'reachQuick':null,'netEdge');saveWalk(true)
       }else{
          const tale=['netTide','netLie','netStory','netVessel','netScared','netName','netNever','netCap','netKnock']
          nextBeat('brother',2,[],'The cooper’s papers')
          converse(...tale)
          a.leave(1.245)
       }
    }else if(!listening()){
       const [j,k]=untangleHint(t.nodes)
       if(j!==undefined&&!strain(t.nodes.map(peg=>peg===j?k:peg)).size)say('reachThimble')
       else if(patches.across&&t.mended%4===3)say('reachWide')
    }
 }
 function grab(i){
    const f=t.nodes.indexOf(i)
    if(f!==-1){
       if(f===pick){letGo();impact(194);return}
       pick=f;setting=null
       taking={at:time,origin:a.hand.clone(),held:!!(holding||keys.KeyE),moved:false,
          first:t.nodes[f],swings:0,dx:0}
       other=-1;oldhold=time;high=-1
       a.grip=true;impact(256)
       return
    }
    if(pick<0){if(!listening())speech('netMove');return}
    place(i)
 }
 bed.area('needle',-1.259,.105,.02,.107,.384,()=>{
    if(pick>=0)return
    touch=time;rustle(774,.331,.145)
    if(t.stage!==1)return
    if(!t.string){converse('reachNed','reachTie','reachKnot');t.string=true}
    else if(!recentlySaid('reachEye'))converse('reachEye','reachRest')
 })
 function observe(p){
    const hand=taking
    if(!hand||pick<0)return
    if(hand.origin.distanceToSquared(a.hand)>.0059)hand.moved=true
    let peg=a.hover?.name.slice(0,3)==='peg'?+a.hover.name.slice(3):-1
    const f=t.nodes.indexOf(peg)
    if(hand.held&&hand.moved&&f!==-1&&f!==pick){
       if(other!==f){
          other=f;met=time;hand.swings=0;hand.dx=0
       }
       const sideways=p.x-netPegs[peg][0]
       if(abs(sideways)>.051&&sideways*hand.dx<=0){hand.dx=sideways;hand.swings++}
       if(time>met+.218&&!listening())say('reachPalm')
       if(time-met>.735||hand.swings>=3){place(peg,other);return}
    }else if(other!==-1){
       if(time-met>.191&&!listening())say('reachHold')
       other=-1
    }
    if(hand.held&&!holding&&!keys.KeyE){
       hand.held=false
       if(hand.moved){
         if(f===-1&&peg>=0)place(peg)
         else{
            if(f>=0&&f!==pick&&!listening())say('reachDuck')
            letGo()
         }
         return
       }
    }
    const [x,z]=netPegs[hand.first]
    const wide=abs(x-p.x)>1.531&&hand.moved
    if(wide&&high<0)high=time
    else if(!wide)high=-1
    if(wide&&time-high>.416&&!listening()&&!t.wide){
       t.wide=true
       converse('reachSide','reachMa','reachWhy','reachFar','reachTight','reachRule','reachMan','reachDad')
    }else if(!hand.moved&&time>oldhold+3.321&&!listening())say('reachDrag')
 }
 a.onStart=()=>{
   letGo()
   if(!t.stage)stories.brother.say(t,'judith')
   if(t.stage===1&&!t.began){t.began=true;converse('netHere','netStraight')}
   else if(t.stage===1&&t.mended&&!recentlySaid('reachPut'))converse('reachPut')
 }
 a.undo=()=>{letGo();highlightUntil=0}
 a.hint=()=>{
   if(t.stage!==1)return optionalCopy('brother')
   assist=untangleHint(t.nodes);highlightUntil=time+9
   return 'Move the lit cork to the lit peg. Drag one over another and hold to trade with Judith. C puts it back.'
 }
 a.rig={floats,pegs,lines,get other(){return other},get pick(){return pick},get preview(){return heldKnots.size}}
 a.onEnd=()=>{
    letGo();red.off();trade=setting=null;fold=touch=-15
    preceding=null;exchangeHand=-1;lean=0;rethread()
    helperHands.off?.()
    a.update(0)
 }
 a.update=dt=>{
    const active=a===activity
    const p=bed.cursor()
    if(active){observe(p);tryPeg()}
    for(let [i,{b,peg}]of pegs.entries()){
       const hot=active&&pick>=0&&a.hover?.name==='peg'+i&&!t.nodes.includes(i)
       b.material=time<highlightUntil&&assist[1]===i?helper:black
       peg.material=hot?helper:wire
    }
    const age=time-fold,reset=!!preceding&&age>=2.011
    if(reset){
       preceding=null;rethread()
       cue('creak',.076,.206,.989);rustle(653,.296,.126)
    }
    const stage=preceding?0:t.panel
    bundles[0].coil.visible=!!stage
    bundles[1].coil.visible=!stage
    const changing=age<4.009
    const d=preceding?age:age-2.011
    const take=changing?(preceding?smooth((d-.537)/.405)*(1-smooth((d-1.489)/.41)):
       smooth((d-.289)/.386)*(1-smooth((d-1.319)/.377))):0
    const draw=changing?(preceding?smooth((d-.799)/.827):1-smooth((d-.564)/.825)):0
    const nodes=preceding?preceding.nodes:t.nodes
    for(let hand of otherSide)hand.hold=0
    const pull=trade?smooth((time-trade.at)/.526):1
    const shift=sin(pull*PI)
    if(trade&&time-trade.at>.83)trade=null
    if(setting&&time-setting.at>.574)setting=null
    red.off()
    for(let k=0;k<9;k++){
       let b=floats[k];b.visible=shadows[k].visible=k<nodes.length
       if(!b.visible)continue
       let moving=pick===k&&active
       let [u,v]=netPegs[nodes[k]],y=.076
       if(moving){
         const distance=time-taking.at,fly=smooth((distance-.191)/.164)
         u+=(clamp(p.x,-1.058,1.067)-u)*fly;v+=(clamp(p.z,-.575,.536)-v)*fly
         y+=.238*fly
         if(other>=0){u+=.076;v+=.085;y+=.019}
       }else if(changing&&d>.001&&(!preceding||d>.471)){
         const coil=bundles[stage].spots[k]
         // Lift clear of the pegs, then let the lower row trail
         // behind. Lay the first piece down before lifting the next.
         const lead=sin(PI*draw)
         y+=(coil.y-y)*draw+take*(.319-.073*(v+.442))+.079*lead
         v+=(coil.z-v)*draw+(.082+.143*(v+.442))*lead
         u+=(coil.x-u)*draw
       }else if(trade?.k===k){
         u=trade.u+(trade.to-trade.u)*pull-.112*shift
         v=trade.v+(trade.z-trade.v)*pull-.19*shift
         y+=.28*shift
       }else if(trade?.id===k)y+=.231*(1-pull)
       else if(other===k){
         const f=smooth((time-met)/.34)
         v-=f*.082;u-=f*.054;y+=f*.126
       }
       if(!dt||reset)b.position.set(u,y,v)
       else{
          const pull=coords[k].set(u,y,v).sub(b.position).multiplyScalar(1-Math.exp(-dt*21.35))
          b.position.add(pull.clampLength(0,dt*6.61))
       }
       b.children[0].material=time<highlightUntil&&assist[0]===t.nodes[k]?helper:raw
       b.rotation.z=moving?.112*sin(time*5):0
       b.rotation.y=sin(k*175)*.311
       const spot=shadows[k]
       spot.position.x=b.position.x;spot.position.z=b.position.z
       spot.position.y=.076-.074*smooth((abs(b.position.x)-1.125)/.177)
       spot.material.opacity=clamp(.896-3.2*(b.position.y-.076),.13,.852)
       const q=b.position
       if(moving||trade?.id===k||setting?.k===k){
         const lift=moving?smooth((time-taking.at)/.308):setting?.k===k?1-smooth((time-setting.at-.219)/.355):smooth(1-(time-trade.at-.32)/.347)
         red.show(bed.at(q.x+.059,q.y+.087,q.z+.042),lift,.792,-.337,.047,.373,.106)
       }
       if(other===k||trade?.k===k){
          if(other===k)exchangeHand=q.x>0?0:1
          const w=other===k?smooth((time-met)/.321):smooth((trade.at+.78-time)/.333)
          reaching(Math.max(0,exchangeHand),w).float=b
       }
       if(changing)raisePair(k,d,!preceding)
    }
    if(active){
       const approach=Math.max(otherSide[0].hold,otherSide[1].hold)
       // Let her lean over the table before the weight leaves the pegs.
       const bend=approach+.187*sin(PI*approach)
       lean+=clamp(bend-lean,-3.02*dt,3.651*dt)
       helperHands.pose?.(lean,otherSide)
    }
    for(let [i,[m,n]]of (preceding?.pairs||ties).entries()){
       const o=lines[i],b=floats[m],c=floats[n]
       const wave=.693*cos(i*12.303)+(pick===m||pick===n?.23*sin(time*9):0)
       o.draw(b,c,wave,heldKnots.has(i))
    }
    let inspect=time-touch
    const f=inspect<1.126&&active&&pick<0?smooth(inspect/.232)*smooth((1.126-inspect)/.262):0
    laces.position.y=.092+f*.272
    laces.position.x=-1.256+f*.584
    laces.rotation.set(-.156*f,.113+.86*f,.405*f)
    if(f>0)red.show(bed.at(laces.position.x+.103,laces.position.y+.065,.148),f,.736,-.417,.047,.428,.148)
    if(t.stage===1)a.status=pick!==-1?other>=0?'Keep hold to exchange':'Set the cork down':'Crossed cords   ·   '+a.problem
    else a.status=''
 }
}
function netNotice(a,base,t){
 let papers=[],held=-1
 const clipping=cooperReport(a,base,()=>held<0)
 const amber=surface('weathered_planks',0xc28b56)
 bit(base,cube,amber,-.027,.025,-.021,2.164,.054,1.337)
 for(let i=0;i<2;i++){
   const group=groupAt(base,(i-.5)*.961,.068,0)
   const w=.844,d=i?.454:.773
   softSpot(group,0,0,w*1.48,d*1.538,-.003)
   const image=hareCuts[i].image
   const paper=inkPlate(group,0,.015,0,w,d,(g,b,h)=>{
     g.fillStyle='#ddc494';g.fillRect(0,0,b,h)
     if(image?.complete)g.drawImage(image,0,0,b,h)
     fleck(g,b,h,1571)
   },1172,Math.round(1172*d/w))
   paper.material.emissive.setHex(0x110c07)
   papers.push(group)
   const part=a.part('notice'+i,group,.446,()=>read(i),()=>held<0&&!clipping.busy())
   part.rect=d*.539
 }
 a.area('lower',0,.244,0,2.5,1.57,()=>{held=-1;rustle(1518,.373,.104)},()=>held!==-1)
 function read(i){
   held=i;rustle(1874,.441,.142)
   if(t.stage!==2||t.complete)return
   const flags=t.looked||0
   t.looked=flags|1<<i
   const lines=i?['netOld','netOld2','netRest','netPause','netAny','netNothing','netLater','netUnsure']:['netHear','netHear2',...(flags===2?[]:['netHear3'])]
   if(t.looked===3)nextBeat('brother',3,[...lines,'netWho','netSaw','netTry'],'Upriver   ·   A red patch')
   else{speech(...lines);saveWalk(true)}
 }
 a.onStart=()=>{held=-1;clipping.reset();if(t.stage===2)converse('netDate')}
 a.onEnd=clipping.reset
 a.undo=()=>{if(clipping.busy())clipping.leave();else held=-1}
 a.hint=()=>clipping.busy()?clipping.hint():held<0?'Lift one of the articles. See what each notice says about people taken at sea.':'Look down the column. E to put the page back.'
 a.update=dt=>{
    clipping.tick(dt)
    for(let [i,p]of papers.entries()){
       let s=held===i?(i?2.26:1.499):1-.337*clipping.level()
       const f=dt?clamp(dt*13.5):1
       p.position.x+=((held===i?0:(i-.5)*(.961+.619*clipping.level()))-p.position.x)*f
       p.position.y+=((held===i?.212:.068)-p.position.y)*f
       p.rotation.y+=((held===i?0:i?.055:-.063)-p.rotation.y)*f
       p.rotation.x+=((held===i?.208:0)-p.rotation.x)*f
       p.scale.setScalar(p.scale.x+(s-p.scale.x)*f)
    }
    a.status=clipping.busy()?'':held>=0?'E   ·   Lay down the clipping':t.stage===2?'October    1781':''
 }
}

