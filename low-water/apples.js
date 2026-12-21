
// Middlesex loss schedules, volume 4, manuscript p.153. The record is a
// retrospective sworn claim. The orchard, conversations, sketch and harvest
// here are fictional, not a claim that the surviving orchard was his.
const pipColour=[0xbc3721,0xe3ad34,0x422920]
function ripeApple(){
 const shape=vessel([[0,.085],[.027,.104],[.055,.094],[.092,.056],[.095,.024],[.074,-.047],[.042,-.071],[0,-.057]],19)
 const p=shape.attributes.position
 for(let i=0;i<p.count;i++){
   let a=sin(5*Math.atan2(p.getX(i),p.getZ(i)))
   p.setXYZ(i,p.getX(i)*(1+.046*a),p.getY(i)+.004*a,p.getZ(i)*(1+.043*a))
 }
 shape.computeVertexNormals();return shape
}
const appleShape=ripeApple(),fruitBump=painted((g,w,h)=>{
 g.fillStyle='#ffe1be';g.fillRect(0,0,w,h)
 for(let i=0;i<670;i++){g.fillStyle=i%3?'#99331718':'#f4dda069';g.fillRect(rand()*w,rand()*h,1.9,rand()*17)}
 fleck(g,w,h,617)
})
const pipMat=pipColour.map(c=>new T.MeshStandardMaterial({map:fruitBump,color:c,emissive:new T.Color(c).multiplyScalar(.058),roughness:.458,side:T.DoubleSide}))
function bushel(parent,u,y,v,r=.457){
 const g=groupAt(parent,u,y,v)
 const meshCol=painted((g,w,h)=>{
   for(let k=0;k<34;k++)for(let j=0;j<9;j++){
     let x=k*w/34,y=j*h/9
     g.fillStyle=(k+j)%2?'#af7b4b':'#c29860';g.fillRect(x,y,w/34,h/9)
     g.fillStyle='#4826144a';g.fillRect(x,y,2.41,h/9);g.fillRect(x,y,w/34,2.09)
     if((j+k)%2){g.fillStyle='#f8d98442';g.fillRect(x+4,y,w/34-6,h/9)}
   }
   fleck(g,w,h,5000)
 },512,176)
 let body=bit(g,vessel([[0,0],[.61,0],[.648,.042],[.928,.523],[1,.792],[1,.851],[.904,.838],[.864,.539],[.575,.123],[0,.123]],36),0xffedc7,0,0,0,r,r,r,{side:T.DoubleSide,map:meshCol})
 for(let k=0;k<10;k++)loopAt(g,0,(.083*k+.057)*r,0,r*(.669+.053*k-.0017*k*k),.013,k%3?0xbb8e49:0xaa6f3c)
 for(let s of [-1,1]){
   let h=loopAt(g,r*.92*s,r*.751,0,r*.264,.0211,0x9e6838,PI)
   h.rotation.set(0,HALF,0)
 }
 g.userData.shadow=softSpot(g,0,0,r*2.68,r*2.33,.018,.717)
 return g
}
const appleBoughs=groupAt(S),pluck=[]
const treeNumbers=[2,9,16]
for(let [i,idx]of treeNumbers.entries()){
 let [u,v]=orchardTrees[idx],h=height(u,v)
 const branch=groupAt(appleBoughs,u,h,v)
 const twine=groupAt(branch)
 const trunk=orchardSpurs.find(t=>t.x===u&&t.z===v)
 const offset=(y,a,b)=>(a-b)*y/trunk.arm
 for(let k=0;k<8;k++){
    let y=.571+k*.027
    let band=loopAt(twine,offset(y,trunk.topU,u),y,offset(y,trunk.topV,v),trunk.width*.916+.006*sin(k),.016,k%2?0xbe8746:0xe4b057)
    band.rotation.z=.023*sin(k*11)
 }
 spoolCable(twine,[[offset(.66,trunk.topU,u),.66,offset(.66,trunk.topV,v)+trunk.width*.89],[.327,1.811,.847],[.784,2.625,1.062],[1.171,3.014,1.038]],.018,0xc79649)
 const stem=groupAt(branch,.032,3.067,.97)
 threadLine(stem,-2.361,.048,.046,2.339,-.078,-.041,.071,0x75533a)
 const foliage=stillLife(stem)
 for(let n=0;n<16;n++){
   let x=-2.2+.288*n
   for(let k=0;k<9;k++)foliage.leaf([x,0,.032],k*.83,.17+.226*sin(k+x*4),.346,.081,[0x61723e,0x475f31,0x758637][k%3])
 }
 foliage.end()
 const fruit=[]
 for(let k=0;k<6;k++){
   let u=(k-2.5)*.712+.071*sin(8*k),h=-.291+.081*sin(17*k)-.057*cos(5*k)
   let b=groupAt(stem,u,h,.12)
   let o=bit(b,appleShape,pipMat[pipShade(i,k)],0,0,0,.692,.697,.706)
   // The fruit breaks free at the stalk. Leave the twig in the tree.
   const spur=groupAt(stem,u,h,.12)
   bit(spur,pole,0x403121,0,-h*.5,.008,.0047,-h,.0047)
   let l=stillLife(spur)
   for(let i=0;i<3;i++)l.leaf([0,-h-.074,.019],i*2.094+k,.021*sin(k)+.04,.172,.057,0x7a9146)
   l.end()
   fruit.push({b,o,spur,u,h})
 }
 pluck.push({branch,stem,twine,fruit,i,u,v,h})
}
appleBoughs.visible=false
const carrier=groupAt(appleBoughs)
const catching=bushel(carrier,0,0,0)
const bushelHands=[tableArm(carrier,'grip',true),tableArm(carrier,'unclasp')]
const bushelShade=softSpot(appleBoughs,0,0,1.706,1.637,.012,.391)
bushelShade.visible=false
function pipShade(i,k){return i!==2?(k===3?2:i):k===1?2:k%2}
carrier.visible=false
const basketPips=Array.from({length:4},(_,i)=>{
 const slot=i*HALF+.14,x=.169*sin(slot),z=.169*cos(slot)
 const pip=bit(catching,appleShape,pipMat[i%2],x,.113,z,.77,.797,.786)
 pip.rotation.set(.093*sin(i*16),i*1.8,.132*cos(i*11))
 pip.userData.shade=softSpot(catching,x,z,.211,.201,.058,.779)
 return pip
})
const rotten=bit(carrier,appleShape,pipMat[2],0,0,0,.616,.635,.627)
rotten.visible=false
function catchFruit(t,tree){
 let a={kind:'picking',from:[x,z,yaw,pitch],basket:0,earned:0,shift:0,wind:0,track:null}
 let {u,v,h,twine,stem,fruit,i}=tree
 let wave=0,wait=0,ready=false,shakeAt=-10,round=0
 let sway=0,pace=0,lastFall=-12,lean=0,spotted=false,settling=null,velocity=0
 const forward=1.852
 const rope=groupAt(appleBoughs,u,h,v)
 const line=bit(rope,pole,0xbc914d,0,0,0,.018,1,.018)
 const branchEnd=new V(),knotEnd=new V(.327,1.811,.847)
 const at=new V(),elbow=new V(),drops=[]
 a.view=true
 a.pointOut=(e)=>{
    const target=e.clientX*2/innerWidth-1
    if(ready||a.reject||a.endAt||!Number.isFinite(target))return
    // A turn of the head changes the ray to the branch. Project it back
    // to the branch, so the user may point directly at a shaking stem.
    at.set(target,1-e.clientY*2/innerHeight,.2).unproject(C).sub(C.position)
    const side=C.position.x-u+(v+1.09-C.position.z)*at.x/Math.min(-.01,at.z)
    a.follow=clamp(side,-2.135,2.135)
 }
 const order=[[2,5,3,0,1,4],[1,3,5,2,0,4],[5,1,4,2,3,0]][i]
 const legal=(k)=>i===0?k===0:i===1?k===1:k!==2
 const required=4
 function display(){
   for(let [k,pip]of basketPips.entries())pip.visible=pip.userData.shade.visible=k<a.earned
 }
 // The first warning is Elias's. A player who is quick on the
 // handle can save the last good apple before the bad one rolls in.
 const slot=new V(0,.095,.01),start=new V(),fruitAt=new V(),tossAt=new V()
 const releaseAt=new V(-.069,.528,.017)
 // The wrist swings through the release. Include the basket's own
 // rotation as the left hand levels it, so the trajectory is continuous.
 const swing=new V(-1.694,.763,-1.321)
 const right=bushelHands[1],cup=new V()
 function beginSpill(source,late=false){
    const from=carrier.worldToLocal(source.getWorldPosition(new V()))
    const rest=late?from.clone():a.earned?new V(.049,.173,.047):slot
    rotten.material=late?source.material:pipMat[2]
    rotten.position.copy(from);rotten.visible=true
    a.reject={from,rest,at:time,late,take:late?time:null}
    a.follow=null
 }
 function sendOver(q){
    const f=rotten.clone()
    const spot=rotten.getWorldPosition(new V())
    f.position.copy(spot)
    appleBoughs.add(f)
    const vx=swing.x,vz=-1.378,vy=.967
    const target=height(spot.x-1.09,spot.z-.874)+.059
    const flight=(vy+Math.sqrt(vy*vy+19.62*Math.max(.027,spot.y-target)))/9.81
    drops.push({f,from:spot,x:spot.x+flight*vx,y:target,at:time+flight,dir:-.645,vx,vy,vz,flight})
    q.gone=true;rotten.visible=false
    rustle(1186,.27,.087,.27)
 }
 function sortFruit(dt,still){
    const q=a.reject
    const away=time-q.at,save=q.take!=null
    const t=save?time-q.take:0
    const hand=smooth(t/.484)
    const back=smooth((t-.937)/.376)
    const turn=hand*(1-back)
    fruitAt.lerpVectors(q.from,q.rest,1-(1-clamp(away/.282))**3)
    if(!save){
       const wobble=sin(10*away)*(smooth(away/.3)-smooth((away-.3)/.72))
       fruitAt.x+=.013*wobble
       if(away>.083)action=()=>{q.take=time;q.rescued=true}
       // Let the farmer finish the warning. If the player leaves it
       // alone, dispose of the spoiled pair and resume the same branch.
       if((away>4.7&&voiceId!=='apBlack'&&voiceId!=='apRotten'||away>7.2)
           &&!queue.includes('apBlack')&&!queue.includes('apRotten'))q.take=time
    }
    // One hand stays on the bow. Lift the apple clear of the rim,
    // then open the fingers before bringing the hand back.
    const u=clamp((t-.49)/.359),coast=clamp((t-.849)/.075)
    tossAt.lerpVectors(fruitAt,releaseAt,smooth(u))
    tossAt.addScaledVector(swing,.359*u*u*(u-1)+.075*coast*(1-.5*coast))
    if(!q.gone){
       rotten.position.copy(tossAt)
       if(u===1)sendOver(q)
    }
    if(!still){
       start.set(.336,.332,.077)
       at.lerpVectors(start,tossAt,turn)
       at.y+=.155*sin(hand*PI)+.064*sin(back*PI)
       // Lift the elbow before going down inside the rim, and keep it
       // up until the wrist and the apple have cleared the near side.
       const raised=smooth(t/.296)*(1-smooth((t-.579)/.331))
       elbow.set(.415+.039*turn,.166+.278*turn+.284*raised,.851-.239*raised)
       // Oppose the thumb and fingertips across the fruit. The offset
       // tracks the changing radius of its shoulder as the hand turns.
       const rise=smooth((t-.49)/.339)
       const curve=smooth((rise-.052)/.842)
       // The scanned apples are centred differently from the hand-built
       // stand-in that can still be on screen while the model downloads.
       if(stockShapes.apples)cup.set(-.08873-.00092*rise*rise,0,.01789)
       else cup.set(-.0963+.0071*curve,0,.003+.0036*curve)
       cup.multiplyScalar(turn)
       const closed=smooth((t-.346)/.129)*(1-smooth((t-.814)/.081))
       right.hand.userData.release((1-.084*closed)*smooth(t/.129)*(1-smooth((t-1.16)/.149)))
       right.show(at,-.636+turn*(.1+.232*rise),.06-turn*(.374-.035*rise),
          -.031+turn*(.843-.549*rise),elbow,cup,.13,dt*7.37)
    }
    if(back===1){
       a.reject=null;wait=time+.273
       if(!q.late&&!q.rescued&&a.earned){
          beginSpill(basketPips[--a.earned],true)
          display()
       }
    }
 }
 function set(){
   for(let [k,{b,o,spur,u,h}]of fruit.entries()){
     spur.position.set(u,h,.12);b.position.copy(spur.position);b.visible=true;b.rotation.set(0,0,0)
     const shade=pipShade(i,k)
     o.material=pipMat[shade];b.userData.shade=shade
   }
   ready=true;wave=0
 }
 a.onStart=()=>{
   carrier.visible=bushelShade.visible=appleBoughs.visible=true
   yaw=0;pitch=-.034
   travelTo(u,v+4.103,0,-.032)
   display();set()
   speech(['apRed','apGreen','apBoth'][i],t.picked?null:'apSpoil')
   if(i===2)converse('apBrown','apBrown2','apBrown3','apBrown4')
 }
 a.onEnd=()=>{
   carrier.visible=bushelShade.visible=false;twine.rotation.z=0;stem.position.y=3.067
   if(settling)settling.pip.position.copy(settling.to)
   rotten.visible=false;right.hand.userData.release(0)
   for(const hand of bushelHands)hand.off()
   appleBoughs.remove(rope)
   for(const fallen of drops){
      appleBoughs.remove(fallen.f)
      if(fallen.shade){appleBoughs.remove(fallen.shade);fallen.shade.material.dispose()}
   }
   stem.rotation.z=0
   if(!(t.picked&1<<i))set()
   else for(let {b}of fruit)b.visible=false
 }
 a.hint=()=>a.reject?(a.reject.take==null?'E or click to throw out the bad apple before it spoils another.':a.reject.late?'It spoiled a second apple.':'Keep an eye on the next branch.'):ready?'Give the rope a tug with E or a click. Watch the stems and move with A and D. Leave the dark ones.':'Watch for the stem to shake. Move the basket with A and D. Keep the black ones out.'
 a.tick=dt=>{
   let side=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
   if(side||abs(yaw)>.006)a.follow=null
   const wanted=side?side*4.5*dt:a.follow!=null?a.follow-a.basket:-3.84*yaw
   const prev=a.basket
   // Let his weight catch up to the change of direction. Do not keep
   // walking in place if he has run to the end of the branch.
   const desired=clamp(wanted/Math.max(.00001,dt),-4.66,4.66)
   velocity+=clamp(desired-velocity,-52*dt,52*dt)
   let travel=velocity*dt
   if(!side&&abs(travel)>abs(wanted)&&travel*wanted>0)travel=wanted
   if(!a.endAt&&!a.reject)a.basket=clamp(prev+travel,-2.136,2.136)
   const step=a.basket-prev
   if(!step)velocity=0
   yaw=0;pitch=0
   sway+=(step/Math.max(.00001,dt)-sway)*Math.min(1,dt*13.487)
   lean+=(a.basket-lean)*Math.min(1,dt*16.731)
   pace+=abs(step)*8.157
   const bob=.032*sin(pace)*clamp(abs(sway)/3)
   const age=time-lastFall
   // A little give under the weight, followed by a slower recovery.
   const drop=.053*smooth(age/.094)*(1-smooth((age-.094)/.276))
   const dip=sin(PI*clamp((time-shakeAt)/.324))
   const still=prefs.still||C.aspect<1.061
   const fov=still?Math.max(68,2*Math.atan(.83/C.aspect)*180/PI):
      Math.max(87,2*Math.atan(1.53/C.aspect)*180/PI)
   if(C.fov!==fov){C.fov=fov;C.updateProjectionMatrix()}
   const stride=still?0:lean*.972
   const sort=a.reject?.take==null?0:time-a.reject.take
   const shift=still?0:smooth(sort/.294)*(1-smooth((sort-.875)/.42))
   C.position.set(u+stride+.037*shift,h+(still?1.595:1.496+bob*.368-.036*shift),v+(still?4.67:2.577-.076*shift))
   const look=a.reject?smooth((time-a.reject.at)/.451)*(1-smooth((time-(a.reject.take??Infinity)-.495)/.756)):0
   C.rotation.set(still?-.081:.097+.012*dip-.221*look,still?0:.172*lean,0,'YXZ');C.updateMatrixWorld(true)
   const rest=height(u+a.basket,v+forward)
   carrier.position.set(u+a.basket,still?rest+.013:h+.945+.034*dip+bob-drop,v+forward)
   carrier.rotation.z=-sway*.0115
   // The left hand tips the near rim down for the reaching sleeve.
   const tip=smooth(sort/.361)*(1-smooth((sort-.508)/.364))
   carrier.rotation.x=still?0:.142+.037*sin(pace)*Math.min(1,abs(sway)*.213)+.368*tip
   catching.scale.setScalar(.798)
   catching.userData.shadow.visible=false
   for(let j=0;j<2;j++){
      const s=j?1:-1
      if(still)bushelHands[j].off()
      else if(!(a.reject&&j))bushelHands[j].show(at.set(s*.336,.332,.077),-.636,.06*s,-.031*s,
          elbow.set(.415*s-.041*sway,.166,.851),null,s*.13)
   }
   bushelShade.position.set(carrier.position.x,rest+.018,v+forward)
   if(settling){
      const {pip,from,to}=settling
      const f=clamp(age/.246)
      pip.position.lerpVectors(from,to,1-(1-f)**3)
      pip.position.y+=.029*sin(f*PI*2)**2*(1-f)
      if(f===1)settling=null
   }
   for(let m of drops){
      if(m.from){
         const s=Math.min(m.flight,m.flight+time-m.at)
         m.f.position.set(m.from.x+s*m.vx,m.from.y+m.vy*s-4.905*s*s,m.from.z+s*m.vz)
         m.f.rotation.z+=dt*10
         if(time<m.at)continue
         m.from=null;impact(112,0,.055)
      }
      const d=clamp((time-m.at)*1.782)
      m.f.position.y=m.y+.146*abs(sin(d*PI*2.4))*(1-d)
      m.f.position.x=m.x+d*.481*m.dir;m.f.rotation.z+=dt*4*(1-d)
      if(!m.shade)m.shade=softSpot(appleBoughs,0,0,.216,.209,.008,.68)
      if(d<1||m.shade.position.x===0){
         const y=height(m.f.position.x,m.f.position.z)
         m.f.position.y+=y+.051-m.y
         m.shade.position.set(m.f.position.x,y+.012,m.f.position.z)
      }else m.f.position.y=m.shade.position.y+.039
   }
   if(a.endAt)return
   if(a.reject){$('stance').textContent='';sortFruit(dt,still);return}
   if(ready&&!listening()&&!a.waiting&&a.t>7.191){a.waiting=true;speech('apBranch')}
   stem.position.y=3.067-.121*dip-.267*smooth(a.t*1.562)
   branchEnd.set(1.164,stem.position.y,1.022)
   line.position.lerpVectors(branchEnd,knotEnd,.5)
   branchEnd.sub(knotEnd)
   line.scale.y=branchEnd.length()
   line.quaternion.setFromUnitVectors(up,branchEnd.normalize())
   twine.rotation.z=.114*dip
   if(ready){
     action=()=>{
       ready=false;wave=0;wait=time+.17;round++
       shakeAt=time;impact(88)
       rustle(1475,.631,.263)
     }
     $('stance').textContent='E    ·    Shake the branch'
   }else{
     if(!a.track&&time>=wait){
        if(wave===6){set();if(!listening())say('apFew');return}
        let index=order[wave++],f=fruit[index]
        a.track={index,fall:time+(i===0?.841:i===1?.611:.536),u:f.u,shade:f.b.userData.shade}
        rustle(1870,.46,.218,0,f.u/2.54)
     }
     if(a.track){
        let p=a.track,d=time-p.fall,{b}=fruit[p.index]
        stem.rotation.z=.026*sin(d*18)*Math.max(0,1-abs(d+.373)*1.65)
        if(d<0){
          b.rotation.z=.7*sin(29*d);b.position.x=p.u+.068*sin(29*d);b.position.y=fruit[p.index].h+.092*sin(23*d)
          fruit[p.index].spur.position.copy(b.position)
        }
        else{
           b.position.x=p.u;b.position.y=fruit[p.index].h-4.89*d*d
           b.position.z=.12+(forward-1.09)*smooth(d/.495)
           if(abs(a.basket-p.u)<.489)b.position.x+=clamp(a.basket-p.u,-.21,.21)*smooth((d-.409)/.161)
           b.rotation.z+=dt*5
           const high=b.position.y+stem.position.y-carrier.position.y+h
           if(high<.354&&high>-.05&&abs(a.basket-p.u)<.489){
              lastFall=time
              if(legal(p.shade)){
                impact(169,0,.152)
                const pip=basketPips[a.earned]
                const from=catching.worldToLocal(b.getWorldPosition(new V()))
                settling={pip,from,to:pip.position.clone()}
                pip.material=pipMat[p.shade];pip.position.copy(from)
                a.earned++;note(207+49*a.earned,193+42*a.earned,.481)
                if(a.earned===2&&!listening()){
                   const k=i?'apFour':'apGood'
                   if(!recentlySaid(k))say(k)
                }
              }else{
                beginSpill(b);impact(89)
                if(!listening())speech(spotted?'apRotten':'apBlack')
                spotted=true
              }
              b.visible=false;display()
           }else if(b.position.y+stem.position.y<0){
              impact(98)
              const f=fruit[p.index].o.clone()
              const dx=u+p.u,dy=height(dx,v+forward)+.074
              f.position.set(dx,dy,v+forward);appleBoughs.add(f)
              drops.push({f,x:dx,y:dy,at:time,dir:cos(wave*17)})
              if(legal(p.shade)&&!listening()){
                 const word=abs(a.basket-p.u)<.856?'apClose':'apOuch'
                 if(!recentlySaid(word))say(word)
              }
              b.visible=false
           }
           if(!b.visible){
             a.track=null;wait=time+.095+(i===0?.62:i===1?(wave%2?.04:.71):.38)
             if(a.earned>=required){
               t.picked=(t.picked||0)|1<<i
               const all=t.picked===7
               if(all&&listening())converse('apOut')
               nextBeat('apple',all?2:1,all&&!listening()?['apOut']:[],all?'Into the press house':'Find the next rope')
               a.endAt=time+.947
             }
           }
        }
     }
     if(!a.endAt)$('stance').textContent=round===1&&wave<3?'A / D    ·    '+['Red','Yellow','Both colors'][i]:''
   }
 }
 startActivity(a)
}
const apiary=groupAt(S,-143,height(-143,196),196)
for(let i=-1;i<2;i++)wovenSkep(apiary,i*1.19,.717,0,i)
bit(apiary,cube,surface('weathered_planks',0x856b48),0,.664,0,3.98,.106,.881)
wall(-143,196,3.997,.976,1.59)
for(let s of [-1,1]){
 bit(apiary,cube,0x665032,s*1.863,.249,0,.145,.947,.371)
 bit(apiary,cube,0x826a4b,s*1.966,.971,0,.144,2.346,.143)
}
bit(apiary,cube,surface('weathered_planks',0x9e7851),0,2.154,0,4.38,.106,1.662).rotation.x=.242
apiary.visible=false
actorAt('honey','orchardwife','shepherd',-142.16,197.52,-1.118,1.615,'chat',{tint:0x875e54})
const beeGrove=followTheBees(apiary)
episode('apple','Seventy trees','elias',{
 others:['honey'],accept:(t,k)=>k==='honey',
 where:t=>{
   if(t.stage===1){
      let tree=pluck.find(q=>!(t.picked&1<<q.i))
      if(tree)return [tree.u,tree.v+1.8,'Tree with a straw rope']
   }
   return [null,null,'orchard','honey','homeFarm'][t.stage]
 },
 note:t=>['Elias wants a spare pair of hands up at the orchard in the west.',
    'Out in the orchard three branches are tied with straw. Put the basket under each branch that moves. Leave the dark fruit for the wasps.',
    'Work the small mill on the table in the press house across from the orchard, then take the juice off slowly.',
    'A jug of cider for the woman at the old farm. She keeps straw beehives to the west of the house.',
    'Look for her drawing inside the farmhouse. There’s a stone on the board to hold it down.'
 ][t.stage],
 say(t,k){
   if(k==='honey'){
     if(t.stage===3)return nextBeat('apple',4,['apLetter','apRound','apCount','apPoint'],'Inside the old farmhouse')
     return speech(t.stage===4?'apGo':'apLeft')
   }
   if(!t.stage)return nextBeat('apple',1,['apCall','apTalk','apWind','apWay','apCatch'],'The orchard   ·   Ropes on three trees')
   if(t.stage===2)return speech(['apHands','apRollHere','apCrush','apSet'][t.load||0])
   speech(t.stage===1?'apWay':'apGate')
 },
 return(t,k){
   if(beeGrove.report(t,k))return
   if(k==='honey'){
      if(!t.askedYears){t.askedYears=true;return speech('apYears','apYears2')}
      return speech('apExtra')
   }
   if(!t.jug){t.jug=true;return speech('apNorth','apNorth2','apNorth3')}
   speech('apTry')
 },
 tick(t,dt){
   beeGrove.tick(t,dt)
   appleBoughs.visible=dist(-230,197)<55
   if(!appleBoughs.visible)return
   for(let tree of pluck){
      const {twine,stem,u,v,i,h,fruit}=tree
      let done=t.picked&1<<i
      twine.visible=!done
      if(done)for(let {b}of fruit)b.visible=false
      if(done||t.stage!==1||dist(u,v)>3.26)continue
      reach(u,h+.951,v+.279,.671,()=>catchFruit(t,tree))
   }
 }
})
registerRoom('orchard','apple','elias',screwPressStand,'corn',{intro(t){
 if(!t.stage)stories.apple.say(t,'elias')
 else if(t.stage===1)speech('apWay')
 else if(t.stage===3)speech('apGate')
}})
registerRoom('homeFarm','apple','honey',oldList,'herbs',{read:true,intro(t){
 if(t.stage===3)stories.apple.say(t,'honey')
 else speech(t.stage===4?'apGo':'apLeft')
}})

