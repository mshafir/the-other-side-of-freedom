
// A length of worn wool with two different ways to identify it. Boston
// reads the stitches at Grace's. Martha knows the damage without reading.
// Neither the owner nor the blanket is identified in King's account.
let hydeWool
function hemTextile(){
 if(hydeWool)return hydeWool
 const old=seed
 const map=painted((g,w,h)=>{
    g.fillStyle='#af9468';g.fillRect(0,0,w,h)
    for(let x=-15;x<w;x+=6){
       g.fillStyle=x%4?'#ffd89944':'#55351e32';g.fillRect(x,0,3,h)
    }
    for(let i=0;i<128;i++){
       const y=4*i
       g.fillStyle=i%3?'#6e4a2e41':'#fff1ba56'
       g.fillRect(0,y,w,2+rand())
    }
    for(let y of [22,35,479,492]){
       g.fillStyle='#713323';g.fillRect(0,y,w,6)
       g.fillStyle='#2b3541';g.fillRect(0,y+8,w,3)
    }
    g.lineCap='round'
    function stitch(x,y,dx,dy,c){
       for(let [weight,color,ofs]of [[8,'#2715126e',3],[5,c,0],[1.4,'#ffcda779',-1]]){
         g.lineWidth=weight;g.strokeStyle=color
         g.beginPath();g.moveTo(x,y+ofs);g.lineTo(x+dx,y+dy+ofs);g.stroke()
       }
    }
    for(let j=0;j<2;j++)for(let i=0;i<85;i++){
       const edge=11+488*j
       stitch(i*13,edge,10,4*rand()-2,'#f3d095')
    }
    // Small letters close to one corner. A second, interrupted row of
    // flowers matches the stitched border at Grace's frame.
    for(let i=0;i<15;i++){
       const x=35+i*74,y=408+sin(.59*i)*4
       for(let j=0;j<5;j++){
         const a=tau*j/5+.46*i
         stitch(x,y,13*sin(a),13*cos(a),i%3?'#68341e':'#3c3c3a')
       }
       stitch(x+8,y+13,17,8,'#4a5033')
       stitch(x+11,y+14,14,-4,'#4a5033')
       if(i<14)stitch(x+26,y+20,36,-4,'#5a341c')
    }
    for(let x=9;x<399;x+=16){
       stitch(x,89,13,15,'#923822')
       stitch(x,104,13,-15,'#564329')
       stitch(x,268,13,15,'#6a4025')
       stitch(x,283,13,-15,'#594935')
    }
    g.save();g.translate(405,79);g.scale(.48,.48)
    const letters=[
       [65,99,85,73,65,65,65,65,65,65,65],
       [0,0,0,0,0,0,0,0,0,3,3],
       [65,65,65,65,65,127,65,65,65,65,65],
       [65,65,65,34,34,20,8,8,8,8,8],
       [124,66,65,65,65,65,65,65,65,66,124],
       [127,64,64,64,64,124,64,64,64,64,127]
    ]
    for(let [k,rows] of letters.entries()){
       for(let j=0;j<rows.length;j++)for(let i=0;i<7;i++)if(rows[j]&(64>>i)){
          const x=[91,154,319,452,585,718][k]+i*14.31+1.69*rand()
          const y=156+j*15.17+1.9*rand()+sin(k*4.13)*3
          const c=rand()<.7?'#531d1b':'#6f2d1c'
          stitch(x,y,12,14,c);stitch(x+12,y,-12,14,c)
       }
    }
    for(let j=0;j<54;j++){
       let y0=354+sin(j*PI/3)*9
       stitch(93+j*13,y0,13,8*cos((j+.5)*PI/3),'#3e4852')
    }
    g.restore()
    // A crescent scorched deep brown with the remains of an old darn.
    g.save();g.translate(929,139);g.rotate(.428);g.scale(.68,.713)
    let mark=g.createRadialGradient(0,0,4,0,0,102)
    for(let [t,c]of [[0,'#1a120eff'],[.38,'#2d201b'],[.62,'#764326'],[1,'#6b2f0700']])mark.addColorStop(t,c)
    g.fillStyle=mark;g.fillRect(-110,-110,220,220)
    for(let i=0;i<427;i++){
       const a=rand()*tau,r=rand()**1.61*93
       g.fillStyle=['#110c08a1','#3a2412','#461f0b48'][i%3]
       g.fillRect(r*sin(a),r*cos(a),2+rand()*5,2+rand()*4)
    }
    for(let j=-4;j<5;j++)stitch(-47+4*sin(j*.869),j*8+15,92+4*rand(),1+4*cos(5*j),'#8d6441')
    for(let j=-3;j<4;j++)stitch(j*12,-37,3*rand(),110,'#c49763')
    g.restore()
    fleck(g,w,h,12600)
 },1120,512)
 seed=old
 map.anisotropy=8
 hydeWool=new T.MeshStandardMaterial({map,normalMap:texture('rough_linennor_gl'),
     side:T.DoubleSide,normalScale:new T.Vector2(.644,.708),roughness:.938})
 return hydeWool
}
function hydeBorder(parent,whole=false){
 const face=new T.PlaneGeometry(.56,.256,48,24)
 const marked=mesh(face,hemTextile(),parent)
 const uvs=face.attributes.uv,vertices=face.attributes.position
 const under=[]
 if(whole){
   for(let k of [0,1]){
      const cloth=new T.PlaneGeometry(.59,.57,48,24)
      const m=surface('rough_linen',k?0xa08151:0xa68855)
      m.side=T.DoubleSide;m.vertexColors=true
      const lining=mesh(cloth,m,parent)
      lining.castShadow=lining.receiveShadow=true
      lining.frustumCulled=false
      const uvs=cloth.attributes.uv
      const shades=[]
      for(let j=0;j<uvs.count;j++){
         const t=1-uvs.getY(j)
         const stripe=k?0x732e1c:0x394044
         const tone=new T.Color(t>.956?stripe:t>.914?0xf4dbbb:t>.881?0xb32f18:0xffffff)
         const l=.619+.368*smooth((t-.241)*2.184)
         shades.push(tone.r*l,tone.g*l,tone.b*l)
      }
      cloth.setAttribute('color',new T.Float32BufferAttribute(shades,3))
      under.push(lining)
   }
 }

 marked.receiveShadow=marked.castShadow=true
 marked.frustumCulled=false
 function fit(line){
   const v=new V()
   for(let i=0;i<vertices.count;i++){
      let u=uvs.getX(i),t=1-uvs.getY(i)
      // A turned-in hem along the long edges casts a thin shadow.
      const roll=.00428*cos(2*PI*(t-.017))*Math.pow(abs(cos(t*PI)),43)
      const w=.0022*sin(u*42+2*t)*sin(u*12-7*t)+.00127*cos(u*28+11*t)+roll
      line(u,t,w,v)
      vertices.setXYZ(i,v.x,v.y,v.z)
   }
   vertices.needsUpdate=true
   face.computeVertexNormals()
   for(let [k,m]of under.entries()){
      const geometry=m.geometry,pos=geometry.attributes.position
      for(let i=0;i<pos.count;i++){
        const u=uvs.getX(i),t=1-uvs.getY(i)
        const q=sin(9*PI*u+.289*k+1.92*t)*.025+sin(15*PI*u+4.41*t)*.006
        line(u,Math.min(.965,t*2.41),-.012,v)
        const next=Math.max(0,t-.381)
        const hanging=smooth((t-.285)*3.72)
        v.x-=.004*k+.061*next*(1.68-u)+.046*t*(1-u)+q*.435
        v.y-=.025+.032*k+(.729-.512*u+.095*k)*next+.019*sin(u*24+3.51*t)*t
        v.z-=.018+.037*k-.006*hanging
        v.z+=q*(.346+.86*hanging)-.047*next
        pos.setXYZ(i,v.x,v.y,v.z)
      }
      pos.needsUpdate=true
      geometry.computeVertexNormals()
   }
 }
 function display(show){
    marked.visible=show
    for(let piece of under)piece.visible=show
 }
 return {marked,fit,display,under}
}
// Turn the last flap back. The row of tiny crosses is still visible
// when the player comes back and examines the frame a second time.
function openTheHem(table,pickup){
 const face=hydeBorder(table)
 let settled=false
 // Continue with the hand that made the last stitch. Let it settle at
 // the edge of the cloth before the old hem starts to move.
 const {hand:palm,at:start}=pickup
 const point=new V()
 function lift(u,t,h,v,f){
   const fade=smooth(f*1.36)
   const phi=(1-smooth((f-.11*u-.08*t)*1.271))*2.1
   const radius=.254*t
   const bend=.021*sin(u*PI)*sin(PI*f)
   v.set((u-.5)*.56,.028+sin(phi)*radius+fade*h+bend,-.131+cos(phi)*radius)
 }
 return {
  show(f,reach=1){
    if(settled)return
    face.fit((u,t,h,v)=>lift(u,t,h,v,f))
    lift(.85,.89,.001,point,f)
    point.y+=.01
    if(reach<1){
       point.lerp(start,1-reach)
       point.y+=.036*sin(PI*reach)
    }
    palm.show(point,1-smooth((f-.712)*3.61),.74,.164,.021)
    if(f===1){settled=true;palm.off()}
  },
  off:palm.off
 }
}

// The stitch just made stays put while the free end unwinds from it.
// Only a few inches of loose yarn can trail the needle. Drawing it
// to another hole does not lay thread across an occupied one.
function blanketNeedle(a,table,size){
 const hand=handOnTable(table,{fromBelow:true})
 const set=groupAt(table)
 const tool=groupAt(set)
 const steel=new T.MeshStandardMaterial({color:0xe4dbca,metalness:.35,roughness:.286})
 bit(tool,new T.CylinderGeometry(.00176,.00031,.064,12),steel,0,.032,0,1,1,1)
 const eye=bit(tool,new T.TorusGeometry(.00229,.00088,7,17),steel,0,.0674,0,1,1.97,1)
 const yarn=surface('rough_linen',0x862117)
 const fill=pullThread(set,yarn,29,.00221)
 const tip=new V(),to=new V(),base=new V(),toward=new V(),at=new V(),tail=new V()
 let anchored=-1,entered=-1,touch=-11,last=-11,lastYarn=-1,ready=false
 set.visible=false
 function off(){set.visible=false;hand.off();anchored=-1;ready=false}
 function through(active,pegs,t,dt){
   if(a!==activity)return off()
   if(active<0){
     if(ready){
        set.visible=false
        hand.show(at,1-smooth((time-last)/.298),.672)
        if(time-last>.3)off()
     }
     return
   }
   const i=t.paths?.[active]?.at(-1),peg=pegs[i]
   if(!peg)return off()
   if(touch>time)touch=time
   base.set(peg.u*size,.022,peg.v*size)
   const first=!ready
   if(first||anchored!==i||lastYarn!==active){
      if(first)entered=time
      anchored=i;lastYarn=active;touch=time
      yarn.color.setHex(spindles[active])
   }
   set.visible=true;last=time
   const ray=toward.set(a.hand.x,a.hand.y,.3).unproject(C).sub(C.position).normalize()
   to.copy(C.position).addScaledVector(ray,(table.position.y+.015-C.position.y)/ray.y).sub(table.position)
   to.x=clamp(to.x,-.71*size,.71*size)
   to.z=clamp(to.z,-.494*size,.494*size)
   to.y=.036+.00127*sin(time*3.947)
   const loose=smooth((time-touch-.041)*8.441)
   to.lerp(base,1-loose)
   if(first)tip.copy(base)
   tip.add(to.sub(tip).multiplyScalar(1-Math.exp(-dt*24)).clampLength(0,dt*2.74))
   tool.position.copy(tip)
   tool.rotation.set(.775+.114*loose,.573+tip.x*.91,-.23,'YXZ')
   tail.set(0,eye.position.y,0).applyQuaternion(tool.quaternion).add(tip)
   at.set(0,.0506,0).applyQuaternion(tool.quaternion).add(tip)
   const distance=hypot(base.x-tail.x,base.z-tail.z)
   const belly=clamp(.097-distance*.33,.003,.077)
   fill([base.toArray(),[base.x+.063*(tail.x-base.x),.028,base.z+.011],
     [.47*base.x+.53*tail.x+belly*.58,.024+distance*.024,.47*base.z+.53*tail.z+belly],
     [tail.x-.014,.91*tail.y,tail.z-.018],tail.toArray(),[tail.x+.012,tail.y-.013,tail.z+.014]])
   hand.show(at,smooth((time-entered)/.287),.932,.079,.012,-.12,.06)
   ready=true
 }
 return {through,off,finish(){set.visible=false;return {hand,at}}}
}


// The same patch, now held up to the daylight. If rain has caught Martha
// out with both arms full of linen, let her put the laundry down first.
const hydeLines=new Set(['thHold','thKept','thSold','thFair','thTwo','thYes','thCut'])
let theDarn
function handleBlanket(g,dt,d){
 const showing=d<5.62&&time<until&&hydeLines.has(voiceId)
 if(!showing&&!theDarn?.marked.visible)return
 if(!theDarn){
    theDarn=hydeBorder(g.group,true)
    theDarn.display(false)
    movingShadows(theDarn.marked,...theDarn.under)
 }
 const hem=theDarn
 if(showing){
    if(!hem.marked.visible||time<hem.begin||time-hem.saw>1.124){
       hem.begin=time
       hem.lower=0;hem.raised=0
    }
    hem.saw=time
 }
 if(carryingWash.busy()||!showing&&(time<hem.saw||time-hem.saw>.48||d>6.13)){
    hem.display(false)
    g.gear.power.value.set(0,0)
    g.gear.fold.value=0
    return
 }
 const age=time-hem.begin
 const showingNow=smooth(age/.537)*(1-smooth((time-hem.saw)/.466))
 const first=smooth((age-.291)*2.88)*(1-smooth((age-3.56)*1.11))
 const answer=voiceId==='thYes'||voiceId==='thCut'
 const live=activeFace===g||roleOf(voiceId)===g.role&&time<until
 // Speaker changes on a word boundary. Give the cloth time to
 // follow her hands when she looks up from the scorch mark.
 const looking=clamp(first+(answer?.016:!live?.59:.115)+.078*sin(time*1.71))
 hem.raised+=(looking-hem.raised)*(1-Math.exp(-dt*7.47))
 const read=hem.raised
 const to=Math.atan2(x-g.x,z-g.z)
 const turn=normTurn(to-g.yaw)
 g.yaw+=clamp(turn,-dt*3.54,dt*3.54)
 g.group.rotation.y=g.yaw
 g.group.position.set(g.x,underfoot(g.x,g.z)-.015,g.z)
 g.gear.fold.value=.087*read
 hem.lower+=(read-hem.lower)*(1-Math.exp(-dt*5.644))
 const near=smooth((1.824-d)*1.622)
 const height=.786+.282*showingNow+.064*read+.068*near+.007*sin(age*2.94)
 const reach=.231+.166*showingNow-.051*read
 const span=.161+.04*showingNow+.031*near-.042*read
 const rub=first*(.5-.5*cos(4.842*(age-.33)))
 const hand=new V()
 g.pace(g.step,0,clamp(turn,-.331,.331),live,.08,null,voiceShape,.831*hem.lower)
 function surface(u,t,h,p){
    const k=2*u-1
    const pinch=smooth((u-.657)*3.406)
    const arch=sin(PI*u)
    const tremor=.023*sin(4*tau*u+age*2.83)*t+.012*sin(4.514*u+1.69*age)
    p.set(k*span*(1+.072*t)-.057*pinch*rub,
        height-t*.207-arch*(.036+.035*read)+k*(.019*sin(1.95*age)+.038+.054*read)-.048*pinch*rub,
        reach-.094*arch+t*(.051-.048*read)+tremor+h-.039*k*read-.025*(1-u))
 }
 for(let i=0;i<2;i++){
    surface(i?.032:.968,.035,.012,hand)
    hand.z+=.023
    g.gear.grip(i,hand,showingNow,.703,-.38,.164)
 }
 hem.display(true)
 hem.fit(surface)
 return {walking:false}
}

