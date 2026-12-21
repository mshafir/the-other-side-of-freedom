// A bird between sponged trees, after the Bristol "farmyard" type.
// See Brunswick-making.md. The brush drawing is new. The bird is a clue.
function paintFarmyard(g){
 const indigo='#154476',russet='#b54622',umber='#43253a',ochre='#e1a448',blue='#285785'
 g.save()
 g.translate(504,510);g.scale(.937,.937)
 g.lineJoin='round';g.lineCap='round'
 const ink=(s,c=indigo,w=4.5,tint=null)=>{
    const p=new Path2D(s)
    g.strokeStyle=c;g.lineWidth=w
    if(tint){g.fillStyle=tint;g.fill(p)}
    g.stroke(p)
 }
 function brush(x,y,a,b,c,t=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,t,0,tau);g.fill()
 }
 // A cobalt double file on the brim. A little wobble where the brush
 // was reloaded and followed the spinning foot.
 for(let j of [0,1]){
    g.beginPath()
    for(let k=0;k<=780;k++){
       const a=tau*k/780,r=501+j*11+2.76*sin(2*a+.19*j)+.83*cos(7*a)
       g.lineTo(r*cos(a),r*sin(a))
    }
    g.lineWidth=j?4:8;g.strokeStyle=j?blue:'#224f84e1';g.stroke()
 }
 g.globalAlpha=.91
 for(let side of [1,-1]){
    g.save();g.scale(side,1)
    g.translate(side===1?-21:2,side===1?4:12)
    g.rotate(side*.052)
    ink('M222 203 Q303 184 311 47 Q339 -24 321 -193 Q310 -115 305 -78 L274 -145 Q325 -35 293 21 Q306 -48 237 -76 Q292 -26 285 43 Q267 144 222 203 M311 49 Q362 10 385 -90 Q363 -37 321 -10',umber,4,'#7551449e')
    ink('M243 178 Q292 139 315 -9 M326 8 Q365 -38 370 -63 M319 -18 Q337 -142 319 -176',blue,3.2)
    for(let i=0;i<65;i++){
       const phi=rand()*tau,w=rand()*95
       const u=322+cos(phi)*w-18*rand(),v=-145+sin(phi)*w*1.266-17
       for(let j=0;j<14;j++){
          g.globalAlpha=.185+.42*rand()
          brush(u+30*rand()-15,v+30*rand()-15,7*rand()+2,8*rand()+3,j<10?'#664053':'#384d79',tau*rand())
       }
    }
    g.globalAlpha=.78
    for(let i=0;i<23;i++){
       const u=201+i*8,v=197+.035*(u-226)+11*cos(i)-.201*(u-275)
       brush(u,v,10,3,i%4?indigo:umber,1.35+rand())
    }
    g.restore()
 }
 g.globalAlpha=.94
 ink('M-358 157 Q-123 220 87 183 Q298 149 342 176 M-333 204 Q-229 208 -147 207 M-166 224 Q-136 238 87 211 M129 207 Q171 208 204 205 M-281 239 Q-145 279 -65 250 M64 231 Q153 243 255 214',blue,5)
 // Paired toes and spurs.
 for(let [x,y,s]of [[44,177,-1],[-53,192,1]]){
    g.save();g.translate(x,y);g.scale(s,1)
    ink('M -16 -111 L 7 -67 L 11 -38 L 34 -58 L 23 -23 L 17 -10 L 53 1 L 12 -3 L -38 18 L -2 -6 L -50 0 L -3 -15 L -17 -77 Z',umber,4,ochre)
    g.restore()
 }
 // The feather tips are drawn back towards the shoulder.
 const tail=[
    'M62 5 Q137 -187 193 -178 C252 -170 264 -74 213 -99 Q200 -107 212 -119 Q227 -117 227 -109 Q230 -149 192 -151 Q127 -132 101 -4',
    'M32 42 C142 -159 262 -151 250 -43 Q243 15 225 -3 Q210 -19 221 -31 Q227 -38 233 -18 Q249 -110 175 -80 Q113 -31 97 29',
    'M78 28 Q211 -99 213 6 Q205 98 180 86 Q162 77 181 63 Q195 54 189 69 Q227 -57 135 18 L92 60',
    'M65 42 Q226 -23 153 98 Q114 125 133 88 Q147 105 156 59 Q157 17 117 48 L83 79'
 ]
 for(let i=0;i<tail.length;i++)ink(tail[i],indigo,6.3,i===1||i===3?'#3978a6cc':'#adc1c5c7')
 // Wattle and comb. The eye is the last dot of undiluted pigment.
 ink('M-188 -179 L-232 -166 L-181 -157 Z',umber,3.8,ochre)
 ink('M-188 -143 C-267 -55 -145 -54 -157 -118 Q-118 -117 -116 -157 Z',umber,4.5,russet)
 ink('M-184 -187 C-205 -206 -192 -245 -183 -252 Q-165 -218 -159 -251 Q-133 -217 -127 -258 Q-108 -221 -94 -255 Q-88 -212 -58 -236 Q-74 -174 -125 -178 Z',umber,4.2,russet)
 ink('M-177 -149 C-207 -182 -155 -227 -103 -185 C-60 -149 -42 -39 97 -27 Q139 -42 162 -85 Q177 -39 129 3 Q145 72 72 96 L57 122 L4 105 L-47 126 L-80 98 Q-184 94 -148 -43 Q-123 -111 -177 -149 Z',indigo,5.61,'#d8913b')
 ink('M-104 -147 C-73 -80 -21 -41 32 -21 Q141 -3 101 61 Q36 100 -62 86 Q-113 54 -114 3 Z',indigo,4.2,'#b43920eb')
 ink('M-103 -64 Q-27 -60 32 -19 Q69 1 124 16 Q71 80 -11 55 C-50 46 -98 27 -103 -64 Z',indigo,5.6,'#376c90')
 ink('M-88 -51 Q-22 38 87 20 M-82 -28 Q-34 44 52 40 M-61 -28 Q-27 6 47 10 M-45 -18 Q-21 0 8 -1','#f1dfb5',4.2)
 for(let i=0;i<8;i++){
    g.save()
    g.translate(-127+i*6,-156+i*7);g.rotate(-.063*i)
    ink('M0 0 Q-2 43 -24 85 Q-3 73 14 72 Q4 28 0 0',i%3?umber:russet,3,'#e4af4a')
    g.restore()
 }
 for(let i=0;i<11;i++)brush(-131+4*i,-30+i*9,3.7,9,umber,-.375)
 brush(-161,-172,17,14,'#eedeb9')
 brush(-162,-172,8,9,umber);brush(-165,-176,2,3,'#ebe5cd')
 g.restore()
}
function tinGlaze(){
 const skin=painted((g,w,h)=>{
    for(let k of [0,1]){
       g.save();g.translate(k*1024,0)
       g.beginPath();g.rect(0,0,1024,1024);g.clip()
       const tint=g.createRadialGradient(512,512,15,512,512,493)
       for(let [v,c]of [[0,'#e9e6d9'],[.47,'#e1e5de'],[.50,k?'#b7ac93':'#dfe6e1'],
          [.538,k?'#d7c9ae':'#e1e6de'],[.601,'#cfdbd7'],[.681,'#ede7d6'],[.965,'#efeee0'],[1,'#baa685']])tint.addColorStop(v,c)
       g.fillStyle=tint;g.fillRect(0,0,1024,1024)
       if(!k)paintFarmyard(g)
       g.save();g.translate(512,512)
       for(let i=0;i<18534;i++){
          g.fillStyle=i%2?'#52411a32':'#f8eedb5a'
          const x=rand()*1024-512,y=rand()*1024-512,r=.27+Math.pow(rand(),8)*1.62
          g.beginPath();g.arc(x,y,r,0,tau);g.fill()
       }
       // Hairline crazing. A single group of stain rings from before
       // the repair crosses the head of the darker tree.
       for(let i=0;i<396;i++){
          g.strokeStyle=i%5?'#aa926634':'#99705065'
          g.beginPath()
          let x=rand()*976-488,y=rand()*976-488
          g.moveTo(x,y)
          let a=rand()*tau
          for(let j=0;j<6;j++){
             a+=(rand()-.53)*1.63
             x+=cos(a)*12.7;y+=sin(a)*12.7
             g.lineTo(x,y)
          }
          g.lineWidth=.87;g.stroke()
       }
       if(!k)for(let i=0;i<19;i++){
          g.strokeStyle=i%3?'#823f0c0c':'#562e0a17';g.lineWidth=3*rand()+1
          g.beginPath();g.arc(192+6*rand(),-123+5*rand(),136+i*1.35,-1+rand(),1.742+2*rand());g.stroke()
       }
       for(let i=0;i<75;i++){
          const a=rand()*tau
          g.fillStyle=i%3?'#86522ac1':'#b48953'
          const m=.027+rand()*.019
          g.beginPath();g.ellipse(485*cos(a),485*sin(a),2+Math.pow(rand(),3)*9,m*181,a,0,tau);g.fill()
       }
       g.restore();g.restore()
    }
 },2048,1024)
 skin.anisotropy=8
 return new T.MeshStandardMaterial({map:skin,roughness:.258,bumpMap:skin,bumpScale:.000244})
}

function birdPlate(parent){
 const dish=groupAt(parent)
 const bottom=[[0,.0074],[.035,.0073],[.043,.0067],[.045,.0061],[.046,.003],[.047,.0004],[.048,0],[.05,.0001],
       [.051,.0007],[.052,.0055],[.054,.0062],[.059,.0075],[.063,.011],[.068,.0176],[.071,.0203],
       [.077,.0225],[.088,.0241],[.096,.026],[.101,.027],[.1025,.0288]]
 const top=[[0,.0134],[.027,.013],[.048,.013],[.058,.014],[.061,.016],[.064,.019],[.067,.023],
       [.071,.0261],[.077,.0282],[.088,.0297],[.096,.0316],[.099,.0321],[.101,.0321],[.1023,.031]]
 const width=bottom.length+top.length
 function height(r,profile){
    for(let j=1;j<profile.length;j++){
       const [v,h]=profile[j],[t,g]=profile[j-1]
       if(r<=v)return g+(h-g)*(r-t)/(v-t)
    }
    return profile.at(-1)[1]
 }
 const form=vessel(bottom.concat([...top].reverse()),128)
 const {uv,position:v}=form.attributes
 for(let i=0;i<v.count;i++){
    const u=v.getX(i),z=v.getZ(i)
    uv.setXY(i,(i%width>=bottom.length?.25:.75)+u/.426, .5-z/.213)
 }
 bit(dish,form,tinGlaze(),0,0,0,1,1,1)
 // Use the actual profiles, including both vertical surfaces at the
 // unglazed foot. A flat line would hover above the glaze.
 const tarnish=new T.MeshStandardMaterial({color:0x5b462e,metalness:.479,roughness:.41})
 const silver=new T.MeshStandardMaterial({color:0x967449,metalness:.323,roughness:.391})
 const crack=new T.MeshStandardMaterial({color:0x4b3725,roughness:.848})
 const fault=z=>.0132+.0181*sin(z*22.74)+.006*cos(z*73)+.0017*sin(339*z)+.00118*sin(698*z)
 function seam(surface,shift){
    const trace=[]
    for(let j=-241;j<=241;j++){
       const z=j*.000431,x=fault(z),radius=hypot(x,z)
       if(radius>.10249)continue
       const h=height(radius,surface)
       trace.push([x,h+shift,z])
    }
    formedLoop(dish,trace,crack,.000539,trace.length*2)
    return trace
 }
 const f=seam(top,.000071),m=seam(bottom,-.000074)
 for(let j of [0,f.length-1]){
    const a=f[j],u=m[j]
    const v=a[2]<0?-.00029:.00029
    formedLoop(dish,[a,[u[0],.03,u[2]+v],u],crack,.00057,8)
 }
 const stitches=[.078,.006,-.081].map((z,j)=>{
    const x=fault(z),centre=height(hypot(x,z),bottom)
    const holes=[]
    for(let i of [-1,1]){
       const u=x+i*.0119,d=z-i*.0014
       const radius=hypot(u,d)
       const high=height(radius,top),low=height(radius,bottom)
       for(let face of [-1,1]){
          const y=face>0?high:low
          bit(dish,knobShape,0x62432d,u,y,d,.00336,.00089,.00312)
          bit(dish,knobShape,0x211607,u,y+face*.00057,d,.00231,.00094,.00237)
       }
       holes.push({u,d,high,low})
    }
    const [a,b]=holes
    const t=height(hypot(x,z),top)
    formedLoop(dish,[[a.u,a.low,a.d],[a.u,a.high+.00041,a.d],[a.u+.0024,a.high+.00139,a.d],
      [x,t+.00129,z],[b.u-.0027,b.high+.00135,b.d],[b.u,b.high,b.d],[b.u,b.low,b.d]],tarnish,.000991)
    const bar=groupAt(dish,x,centre,z)
    for(let i of [0,1]){
       const o=holes[i],d=i?1:-1,k=j===2?1.63:1
       const path=[[o.u-x,o.low-centre,o.d-z],[o.u-x-.0011*d,o.low-centre-.00155,o.d-z],
          [d*.004,-k*.0032,-d*.00048],[d*.0004,-k*.0036,-d*.00079]]
       for(let n=0;n<15;n++){
          const a=n*.594+.007
          path.push([d*.001*sin(a),-k*.00385-n*.00032,-d*.001*cos(a)])
       }
       path.push([.004*d,-k*.0081,.0016*d])
       formedLoop(bar,path,i?tarnish:silver,.000854,53)
    }
    return bar
 })
 return {dish,stitches}
}

function oldPlate(r){
 const {g,b,root,sill}=r
 const h=sill+.0364,back=.209
 const held=groupAt(root)
 const {dish,stitches}=birdPlate(held)
 const shade=benchShadow(root,0,back,h+.0006,.247,.211)
 const hands=[1,-1].map(sign=>{
    const hand=groupAt(root)
    hand.scale.x=sign
    hand.userData.fine={value:0}
    const sleeve=makeFist(hand,'pinch')
    hand.visible=false
    return {hand,sleeve,sign}
 })
 // The scan has the palms pressed into the apron. Let her unfold
 // them onto the ledge, matching the two existing sleeves at the wrists.
 const rests=[-1,1].map((sign,i)=>{
    const hand=groupAt(root)
    hand.scale.set(sign*.866,.866,.866)
    hand.userData.skinTone=new T.Color(2.678,3.036,3.011)
    makeFist(hand,i?'palm':'point').visible=false
    const seam=bit(hand,knobShape,0xbd8665,.049,-.011,.092,.036,.032,.056)
    seam.rotation.set(.136,.338,.026)
    const cuff=bit(hand,coinShape,surface('rough_linen',0xddbd92),.055,-.017,.119,.042,.044,.041)
    cuff.quaternion.setFromUnitVectors(up,new V(.331,-.144,.928).normalize())
    return hand
 })
 if(SIMULATION)g.gear.checkEnds=rests.map(hand=>({hand,point:new V(.054,-.013,.117)}))
 let a=null,indicating=0,lastIndication=-100
 function offer(){
    dish.position.y=-.0294
    held.position.set(0,h+.0294,back)
    held.rotation.set(0,0,0)
    shade.visible=true
    for(let m of stitches)m.rotation.x=0
 }
 offer()
 function speak(){
    const q=journey.comments
    if(!q.plateIntro){
       q.plateIntro=true
       if(q.cupHead)sayHere(g,'plateSent','plateOther','plateRed','plateHearing')
       else{
          const seen=q.pigTied||q.pigLoose||q.pigBait
          sayHere(g,'plateComing','plateWhy',seen?'plateShut':'plateEarly',seen?null:'plateLaugh')
       }
    }else if(q.plateMoved&&!q.plateBed){
       sayHere(g,'plateBreak','plateBed','plateRepeat','plateDare',q.cupHead?'plateWhere':null)
    }else if(q.cupFew&&!q.plateRooster){
       sayHere(g,'plateCat','plateName','plateNo','plateDeny','plateHow','plateBroom','plateWing',q.pigTied?null:'plateGate')
    }else if(!q.plateSeen&&!q.plateTea){
       q.plateTea=true;sayHere(g,'plateTea')
    }else if(!q.plateBed&&!q.plateHandle){
       q.plateHandle=true;sayHere(g,'plateGold','plateHandle')
    }else if(q.plateBed&&!q.plateCook){
       q.plateCook=true
       sayHere(g,'plateBits','plateCook','platePot','plateBoil')
    }else if(squall.value.y>.311)sayHere(g,'plateCold')
    else if(!q.plateBed)sayHere(g,'plateClose')
    else sayHere(g,q.pigTied?'plateTea':'plateGate')
 }
 function contact(){
    if(a)return
    reach(b.x,b.y+h+.038,root.position.z-back,.168,pickUp)
 }
 function animate(dt,c,d,came){
    const power=smooth((came-.059)*1.18)
    const drawn=a?.lifting||0
    // She lays the hand on the sill, indicates the stain and
    // withdraws before Boston turns the plate. The start and end
    // of the spoken line must never snap the wrist to a new pose.
    if(time-lastIndication>.24||time<lastIndication)indicating=0
    lastIndication=time
    const speaking=voiceId==='plateTea'&&!a&&came>.85
    indicating=clamp(indicating+dt*(speaking?2.842:-2.717))
    const point=smooth(indicating)*(.938+.061*cos((time-voiceStart)*4.58))
    for(let i of [0,1]){
       const sign=i?-1:1
       const u=sign*((i?.209:.189)+(i?.019:.13)*drawn-.079*point*(1-i))
       const y=h+(i?.038:.041)+.0021*sin(time*1.88+i)+.036*point*(1-i)
       const z=(i?.176:.221)-(i?.041:.122)*drawn
       const hand=rests[i]
       hand.position.set(u*power+(c+sign*.191)*(1-power),y+.009+.114*sin(power*PI)-.066*(1-power),d+.336+(z-.059)*power)
       if(sign===r.s&&r.pull){
           hand.position.lerp(new V(c+r.iron.x,r.iron.y-.018,d+r.iron.z-.022),r.pull)
       }
       hand.rotation.set(.117-.182*point+sin(power*PI)*.771,PI+sign*(.348+.326*drawn+point*.471),-sign*1.384,'YXZ')
       const toFrame=p=>{
          const pos=g.group.worldToLocal(hand.localToWorld(p))
          return pos.set(pos.z,pos.y,-pos.x).multiplyScalar(1/g.h)
       }
       const at=toFrame(new V(.054,-.013,.117))
       const along=toFrame(new V()).sub(at).normalize()
       g.gear.ends.value[i].copy(at)
       const arm=g.gear.hands[i]
       arm.pose(at.addScaledVector(along,arm.palm),along,.01,null,true)
       g.gear.power.value.setComponent(i,1)
    }
 }
 function pickUp(){
    if(a||activity)return
    const q=journey.comments
    const extra=Math.max(0,.454/C.aspect-.428)
    const alpha=.894
    const lean=leanToLedge(r,.539+.627*extra,.842+.779*extra,40,alpha-HALF)
    const guide=new V(),start=new V(),direction=new V()
    let touched=null,at=-117,spin=0,velocity=0,tilt=0,request=0
    let hover=1,thumb=0,free=false,lastPress=0,wrist=0
    function aim(){
       if(a.stage==='back'&&!touched){
          hover=clamp(1-Math.round(a.hand.y/.494),0,2)
          a.stitch=hover
       }
    }
    function turn(end){
       if(a.returning||touched||request===end)return
       request=end
       a.stage='turn'
       rustle(1491,.393,.071)
    }
    function use(){
       if(a.t<.46||a.returning||touched||a.stage==='turn')return
       if(a.stage==='front')turn(1)
       else if(a.stage==='back'){
          touched=stitches[hover];at=time;lastPress=0
          a.stitch=hover
       }
    }
    function handhold(p,angle,k,dt){
       const {hand,sleeve,sign}=p
       const edge=new V(sign*.097,.001,.021).applyQuaternion(held.quaternion).add(held.position)
       const feeling=sign>0?thumb:0
       if(feeling>.001){
          const mark=touched||stitches[hover]
          direction.copy(mark.position)
          direction.y-=.0294+.01
          direction.applyQuaternion(held.quaternion).add(held.position)
          direction.x+=.034*(1-lastPress)
          direction.y+=.012
          direction.z+=.027*(1-lastPress)
          edge.lerp(direction,feeling)
       }
       // The thumb rides on top of the brim. It slides in as soon as
       // the left hand has taken the weight.
       const press=hand.userData.fine.value=clamp(k*(.839+feeling*.157))
       hand.userData.thumbnail.position.set(-.0032,.06033-.0187*press,-.0481-.013*press)
       const yaw=sign*(1.221-.373*feeling)
       hand.rotation.set(angle-.106-.147*feeling,yaw,-sign*(.113+.825*feeling))
       start.set(-.002*sign,.022,-.061).applyQuaternion(hand.quaternion)
       edge.x+=sign*(1-k)*.173
       edge.y+=(1-k)*.073
       edge.z+=.487*(1-k)
       edge.sub(start)
       if(!hand.visible)hand.position.copy(edge)
       hand.position.lerp(edge,1-Math.exp(-dt*61))
       hand.visible=k>.008
       direction.set(.375*sign,h-.167,.844)
       direction.sub(hand.position).applyQuaternion(hand.quaternion.clone().invert())
       direction.x*=sign
       direction.sub(sleeve.position)
       sleeve.scale.y=clamp((direction.length()+.116)/.491,.824,1.893)
       sleeve.quaternion.setFromUnitVectors(up,direction.normalize())
    }
    function inspect(){
       a.stage='back'
       a.hand.y=0;aim()
       if(!q.plateRivet){
          converse('plateRivet','plateSide','plateTight','plateTouch')
       }else if(!q.plateBed&&!recentlySaid('plateTouch',12))converse('plateTouch')
    }
    function feel(t){
       const push=smooth(t/.218)-smooth((t-.375)/.258)
       lastPress=push
       if(t>.151&&!free){
          free=true
          if(hover===2){
             impact(1053,.007,.067,.059)
             rustle(2477,.189,.076)
             velocity=8.497
          }else{
             impact(649,.011,.041,.036)
             if(!listening())converse('plateClose')
          }
       }
       if(t>.669){
          free=false;touched=null
          if(hover===2){
             a.stage='held'
             if(!q.plateBed){
                q.plateMoved=true
                converse('plateCount','plateSaw','plateBreak','plateBed','plateRepeat','plateDare',
                   q.cupHead?'plateWhere':null)
             }else if(!listening())converse('plateCount')
             a.leave=time+2.271
          }
       }
    }
    function tick(dt){
       lean(a.t)
       if(a.leave&&time>=a.leave)putBack()
       const put=a.returning?time-a.returning:-1
       const pick=smooth((a.t-.311)/.614)
       const elevate=a.lifting=pick*(1-smooth((put-.385)/.517))
       const handsOn=smooth(a.t/.342)*(1-smooth((put-.865)/.279))
       if(!touched&&!a.returning&&a.stage!=='held'){
          if((keys.KeyD||keys.ArrowRight)&&a.t>.455)turn(1)
          if(keys.KeyA||keys.ArrowLeft)turn(0)
          if(a.stage==='back'){
             const dy=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))
             if(dy){
                a.hand.y=clamp(a.hand.y+dt*dy*1.536,-.69,.69)
                aim()
             }
          }
       }
       if(elevate>.82||a.returning){
          tilt=clamp(tilt+clamp(request-tilt,-dt*(a.returning?2.759:1.623),dt*1.623))
          if(a.stage==='turn'&&tilt===request){
             if(tilt)inspect()
             else a.stage='front'
          }
       }
       if(touched)feel(time-at)
       // Free end of the third twist springs back most of the way.
       const steps=Math.max(1,Math.ceil(dt*100))
       for(let j=0;j<steps;j++){
          const step=dt/steps
          velocity-=step*(velocity*6.24+spin*57.1)
          spin+=velocity*step
       }
       stitches[2].rotation.x=spin
       const read=a.stage==='back'||a.stage==='held'
       thumb+=(Number(read&&!a.returning)-thumb)*(1-Math.exp(-dt*13))
       wrist+=(clamp(.24*a.hand.x,-.111,.111)-wrist)*(1-Math.exp(-dt*10))
       const angle=elevate*(alpha+.018*sin(time*1.93))
       const flip=smooth(tilt)
       held.rotation.set(angle+PI*flip,wrist*elevate,.019*cos(time*.882)*elevate,'YXZ')
       held.position.set(.0041*sin(time*1.148)*elevate,
          h+.0294+(.222+.0026*sin(time*2.581))*elevate,
          back+.299*elevate+.009*sin(PI*flip))
       shade.visible=elevate<.66
       shade.material.opacity=.731*(1-elevate)
       for(let p of hands)handhold(p,angle+.19*sin(2*PI*flip),handsOn,dt)
       if(!a.turnHint&&a.t>6&&a.stage==='front'&&!listening()){
          a.turnHint=true;converse('plateTurn')
       }
       action=use
       if(put>1.164)endActivity(true)
    }
    function putBack(){
       if(a.returning)return
       request=0;a.returning=time
       rustle(1324,.201,.047)
       impact(512,.845,.072,.092)
    }
    a={kind:'dish',stage:'front',lower:.574,view:true,table:true,from:[x,z,yaw,pitch],low:crouch,hand:new T.Vector2(),streetAt:g,
       hint:'Turn the plate over with E or D. Move your hand down with the mouse or S and press the third stitch. A shows the front again.',
       useKey:use,putBack,onAim:aim,tick,
       onStart(){
          q.plateSeen=true
          if(!q.plateRivet)converse('plateUnder')
       },
       onEnd(){
          a=null;offer()
          for(let p of hands)p.hand.visible=false
       }}
    startActivity(a)
 }
 return {speak,contact,animate,pickUp,get a(){return a}}
}
