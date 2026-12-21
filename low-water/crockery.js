// See the fragments on p. 55, fig. 4.17, Rediscovering Raritan Landing.
// A comb pulled across wet brown slip on yellow ground. These are imaginary
// surviving cups, with little differences in the turning and in the firing.
function slipGlaze(){
 const tex=painted((g,w,h)=>{
    const warm=g.createLinearGradient(0,0,0,h)
    for(const [v,c] of [[0,'#96531d'],[.014,'#5e2d0f'],[.036,'#f6c361'],
        [.134,'#ebc260'],[.54,'#ffe695'],[.764,'#edb950'],[.92,'#bc7e2b'],[1,'#683917']])warm.addColorStop(v,c)
    g.fillStyle=warm;g.fillRect(0,0,w,h)
    const lines=[248,285,332,391,464,533,583]
    for(let i=0;i<lines.length;i++){
       // A single pass, with a curl where the drag changed direction.
       for(let k=0;k<3;k++){
          g.strokeStyle=['#f3ac187d','#5a2a0f','#3418089d'][k]
          g.beginPath()
          for(let x=0;x<=w;x++){
             const a=x*tau/w,u=a+.022*sin(a*7)+.028*sin(a*5)
             const d=u*37+.6*cos(i*.53+a*3)
             const push=sin(d)*.748+.271*sin(d*2)+.163*cos(d*3+a*9)
             const width=16+7*sin(u*5+.616*i)+5*cos(a*11)
             const y=lines[i]+17*sin(i*.861+a*3)+5*cos(u*7)+width*push
             g.lineTo(x,y+k*2)
          }
          g.lineWidth=[18,8.7,2.73][k];g.stroke()
       }
    }
    g.globalAlpha=.45
    for(let j=0;j<25981;j++){
       const f=rand()
       g.fillStyle=j%3?'#411e0b6c':'#fff1a0aa';g.beginPath()
       g.ellipse(w*rand(),h*rand(),.56+2*f,.41+1.28*f,0,0,tau);g.fill()
    }
    g.globalAlpha=.321
    for(let j=0;j<419;j++){
       g.fillStyle='#472010'
       g.beginPath();g.arc(w*rand(),h*rand(),.6+Math.pow(rand(),4)*3.71,0,tau);g.fill()
    }
    // Throwing rings and tiny blemishes in the glaze.
    for(let j=0;j<172;j++){
       g.globalAlpha=.138*rand();g.fillStyle=j%2?'#f6eaba':'#987339'
       g.fillRect(0,h*rand(),w,1.6)
    }
 },2048,768)
 tex.wrapS=T.RepeatWrapping;tex.anisotropy=4
 return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.00087,roughness:.291})
}
function formedLoop(parent,points,material,r=.0052,n=40){
 return bit(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),n,r,10),material,0,0,0,1,1,1)
}
function slipCup(parent,idx,glaze){
 const earthen=glaze.clone()
 earthen.color.setHex([0xfffbf1,0xfff5da,0xffeacc][idx])
 const amber=new T.MeshStandardMaterial({color:[0xedb654,0xe5a841,0xf7bb61][idx],roughness:.317})
 const p=groupAt(parent),wall=groupAt(p)
 const form=vessel([[0,.002],[.036,.003],[.039,0],[.045,0],[.047,.003],[.047,.007],[.045,.008],
   [.049,.011],[.059,.016],[.066,.026],[.072,.039],[.075,.053],[.075,.064],[.071,.081],
   [.066,.093],[.064,.105],[.065,.115],[.066,.119],[.066,.122],[.064,.123],[.061,.122],[.06,.12],
   [.059,.103],[.061,.093],[.066,.079],[.07,.062],[.069,.048],[.065,.035],[.059,.026],[.045,.017],[.035,.014],[.025,.012],[0,.011]],80)
 const {uv,position:v}=form.attributes
 for(let i=0;i<v.count;i++){
   const u=uv.getX(i),y=v.getY(i),theta=tau*u
   uv.setX(i,u+.19*idx)
   // No combing inside. Map the well into the pool beneath the lip.
   uv.setY(i,uv.getY(i)>.633?.786+.214*Math.pow(y/.123,3):y/.123)
   const dip=.00131*sin(3*theta+idx*1.47)+.00049*cos(5*theta)
   const d=1+.0047*sin(3*theta+.42*idx)+.0045*sin(8*theta+y*17)
   v.setXYZ(i,v.getX(i)*d,y+dip*(y/.123),v.getZ(i)*d)
 }
 form.computeVertexNormals()
 bit(wall,form,earthen,0,0,0,1,1,1)
 const handle=groupAt(wall)
 handle.rotation.y=[-.48,.218,.41][idx]
 const k=idx===0?-1:1
 const ear=formedLoop(handle,[[.064,.101,.001],[.078,.108,.002],[.099,.105,0],[.103,.084,0],[.093,.063,0],[.08,.051,0],[.071,.043,0]],amber,.006)
 ear.scale.set(k,1,1.39)
 for(const j of [0,1])bit(handle,knobShape,amber,(j?.072:.064)*k,j?.044:.098,0,.007,.011,.011)
 const scar=groupAt(wall)
 const line=0x341909
 const outer=[[.014,.123,.064],[.013,.112,.063],[.009,.099,.065],[.012,.09,.066],
   [.004,.072,.074],[.004,.062,.0753],[.006,.054,.075],[.001,.041,.0728],[-.009,.027,.066],
   [-.008,.021,.062],[-.013,.016,.058]]
 const inner=outer.map(([x,y,z],i)=>[x,y,z-(i<2?.005:.007)])
 inner[0][2]=.059
 inner[1][2]=.058
 formedLoop(scar,inner.reverse().concat(outer),line,.00133,86)
 formedLoop(scar,[[.004,.072,.074],[-.002,.079,.0728],[-.003,.081,.071],[-.017,.09,.065]],line,.00084,22)
 bit(scar,knobShape,0x7a3a14,.014,.122,.061,.0039,.001,.0037)
 bit(scar,knobShape,0x4d1c11,-.012,.018,.058,.002,.0027,.0034)
 const shadow=benchShadow(p,0,0,.0008,.194,.198)
 const water=bit(wall,coinShape,new T.MeshStandardMaterial({color:0xc5d4c5,roughness:.125,transparent:true,opacity:.679,depthWrite:false}),0,.054,0,.061,.002,.061)
 const arc=bit(wall,new T.TorusGeometry(.056,.0016,6,42,4.039),0xf8e8b9,0,.056,0,1,1,1)
 arc.rotation.x=HALF
 function fill(amount){
    water.visible=arc.visible=amount>.016
    if(!water.visible)return
    const h=.012+amount*.099
    const r=h>.075?.06+.007*clamp((.096-h)/.021):.067-.016*clamp((.041-h)/.026)
    water.position.y=h
    water.scale.x=water.scale.z=r
    arc.position.y=h+.0008
    arc.scale.setScalar(r/.056)
    arc.rotation.z=.3*sin(time*2.49)
    water.rotation.x=.018*sin(time*7.87)
 }
 fill(0)
 return {p,wall,scar,fill,shadow,idx,struck:-100}
}
// Cup and pitcher are modeled in the upper leaf's own frame. A local
// hand can keep hold of the ear of the jug as it pitches and empties.
function waterPitcher(root){
 const pot=groupAt(root)
 const burnt=new T.MeshStandardMaterial({color:0x81411c,roughness:.347})
 const band=new T.MeshStandardMaterial({color:0xca823e,roughness:.313})
 const profile=[[0,0],[.042,0],[.053,.004],[.051,.011],[.054,.018],[.074,.039],
    [.08,.069],[.079,.091],[.072,.12],[.053,.145],[.047,.156],[.046,.166],
    [.047,.182],[.049,.188],[.05,.192],[.046,.194],[.042,.19],[.042,.166],[.043,.159],[.051,.136],[.034,.028],[0,.024]]
 const shape=vessel(profile,56)
 const v=shape.attributes.position
 for(let i=0;i<v.count;i++){
    const z=v.getZ(i)
    const k=smooth((v.getY(i)-.163)*40)*Math.exp(-(v.getX(i)**2)/.000275)*clamp(z/.039)
    v.setXYZ(i,v.getX(i),v.getY(i)+.004*k,z+.022*k)
 }
 shape.computeVertexNormals()
 bit(pot,shape,burnt,0,0,0,1,1,1)
 for(let [r,y,d,m] of [[.05,.19,.0031,band],[.048,.158,.0021,burnt],[.048,.162,.0014,band],[.049,.183,.0011,band],[.079,.093,.0017,band],[.079,.09,.0009,band]]){
    bit(pot,new T.TorusGeometry(r,d,6,44),m,0,y,0,1,1,1).rotation.x=HALF
 }
 formedLoop(pot,[[0,.156,-.042],[0,.169,-.071],[0,.159,-.104],[0,.126,-.118],[0,.078,-.102],[0,.067,-.075]],burnt,.0095).scale.x=1.731
 return pot
}

// Each tap excites two close modes and a softer high partial. A split
// damps the ring very quickly and chatters a little after the knock.
function ringCup(idx,bad,pan){
 const hz=[1281,1157,1226][idx]
 impact(bad?361:804,0,.102,.058)
 if(bad){
    impact(534,.045,.089,.062);impact(578,.093,.048,.068)
    note(hz*.714,hz*.673,.263,.049,0,pan)
    rustle(2438,.108,.131,.011,pan)
 }else{
    note(hz,hz*.999,1.79,.064,.002,pan)
    note(hz+5.21,hz+4.62,1.49,.027,.007,pan)
    note(hz*2.63,hz*2.637,.863,.017,0,pan)
    note(hz*3.909,hz*3.89,.63,.007,.005,pan)
 }
}
function leanToLedge(r,h,v,fov,tilt){
 const was=C.position.clone(),q=C.quaternion.clone(),lens=C.fov
 const target=new V(r.b.x,r.b.y+r.sill+h,r.root.position.z-v)
 return function(t){
    const k=smooth(t/(prefs.still?.106:.523))
    C.position.copy(was).lerp(target,k)
    C.rotation.set(tilt,PI,0);C.quaternion.slerp(q,1-k)
    const next=lens+(fov-lens)*k
    if(C.fov!==next){C.fov=next;C.updateProjectionMatrix()}
    C.updateMatrixWorld(true)
    return k
 }
}
function propHand(hand,sleeve,elbow,length=.456){
 elbow.sub(hand.position).applyQuaternion(hand.quaternion.clone().invert()).divide(hand.scale).sub(sleeve.position)
 sleeve.scale.y=clamp((elbow.length()+.127)/length,.823,2.73)
 sleeve.quaternion.setFromUnitVectors(up,elbow.normalize())
}
function listenToCups(r){
 const {g,b,root,sill}=r
 const h=sill+.036,v=.228,dx=.264
 const glaze=slipGlaze(),cups=[0,1,2].map(i=>slipCup(root,i,glaze))
 const ledge=groupAt(root),freeHand=groupAt(root),cuff=makeFist(freeHand,'point')
 const jug=waterPitcher(ledge)
 const light=new T.MeshStandardMaterial({color:0xbbd7dc,roughness:.14,transparent:true,opacity:.661,depthWrite:false})
 const foam=groupAt(ledge),stream=groupAt(ledge),flood=groupAt(ledge)
 const down=pullThread(stream,light,13,.0051)
 const leak=pullThread(flood,light,15,.0044)
 const trail=pullThread(flood,light,11,.0037)
 const spread=bit(flood,knobShape,light,0,0,0,1,.0039,1)
 const pool=softSpot(root,0,.302,.194,.068,h+.001,.651)
 const drops=Array.from({length:21},()=>bit(foam,knobShape,light,0,0,0,.003,.005,.003))
 const flit=Array.from({length:13},()=>bit(flood,knobShape,light,0,0,0,.003,.004,.003))
 freeHand.visible=ledge.visible=pool.visible=false
 const point=new V(.005,.033,-.084)
 const target=new V(),tipped=new V()
 let a=null
 function placed(){
    const turns=journey.comments.cupTries||0
    for(let cup of cups){
       const j=(cup.idx+turns)%3
       cup.p.position.set((j-1)*dx,h,v)
       cup.wall.rotation.set(0,.045*cos(cup.idx*3.351),0)
       cup.scar.visible=cup.idx===0
       cup.fill(0)
    }
 }
 placed()
 function speak(){
    const q=journey.comments
    if(!q.cupCall){
       q.cupCall=true
       sayHere(g,'cupCall','cupWhy','cupRim')
    }else if(q.plateBed&&!q.cupFew){
       sayHere(g,'cupPlate','cupFew','cupFew2','cupFew3','cupFew4','cupOld','cupOld2')
    }else if(q.cupKept&&!q.cupHead&&!q.cupKnow){
       sayHere(g,'cupPlace',q.plateRivet?'cupKnow':'cupHead')
    }else if(tale('clay').stage>=3&&!q.cupPit){
       q.cupPit=true;sayHere(g,'cupPit')
    }else if(q.cupKept&&!q.cupPaid){
       q.cupPaid=true;sayHere(g,'cupMed','cupNote','cupBarter')
    }else if(q.cupWet&&!q.cupEgg){
       q.cupEgg=true;sayHere(g,'cupEgg')
    }else if(squall.value.y>.38)sayHere(g,'cupRain')
    else if(!q.cupTries)sayHere(g,'cupTap')
    else if(!q.cupKept)sayHere(g,'cupAlready')
    else if(!q.cupLittle){
       q.cupLittle=true;sayHere(g,'cupFamily')
    }else if(!q.cupGrain){
       q.cupGrain=true;sayHere(g,'cupGrain')
    }else sayHere(g,'cupTake')
 }
 function contact(){
    if(a)return
    for(let j=0;j<3;j++)reach(b.x-(j-1)*dx,b.y+h+.069,root.position.z-v,.117,()=>pickUp(j))
 }
 function animate(dt,c,d,came){
    if(!a)placed()
    if(came<.283)return
    const lift=smooth((came-.283)*1.531)
    for(let i=0;i<2;i++){
       const u=new V((i?-1:1)*.318,h+.052,.056)
       if(a?.take&&i===a.side)u.copy(a.take)
       if(a?.slide?.[i])u.copy(a.slide[i])
       u.x-=c;u.z-=d
       g.gear.grip(i,u,lift,.423,-.272,i?-.118:.118)
    }
 }
 function pickUp(j=1){
    if(activity||a)return
    const q=journey.comments
    placed()
    const extra=Math.max(0,.951/C.aspect-.718)
    const lean=leanToLedge(r,.486+.474*extra,.854+extra,51,-.489)
    const pointer=new V()
    const entry=q.cupTries||0
    let ready=false,when=0,heard=new Set(),next=0
    let tap=null,hit=0,choice=null,fillAt=0,dry=-100,notice=false,wet=false
    let lastMove=time
    function slot(n){return cups.find(c=>(c.idx+(q.cupTries||0))%3===n)}
    function aim(){
       if(!ready||choice)return
       const u=pointer.set(b.x-dx,b.y+h+.101,root.position.z-v).project(C).x
       const old=a.slot
       a.slot=clamp(1+Math.round(a.hand.x/u),0,2)
       if(old!==a.slot)lastMove=time
    }
    function select(){
       if(when>time||choice||a.t<.362)return
       const cup=slot(a.slot)
       if(heard.size===3){
          choice=cup;a.state='fill';fillAt=time
          wet=choice.scar.visible
          if(!q.cupMark){
             q.cupMark=true;converse('cupMark','cupSure')
          }
       }else{
          tap=cup;hit=time+.162;when=time+.331
       }
    }
    function sound(){
       tap.struck=time
       ringCup(tap.idx,tap.scar.visible,tap.p.position.x*1.463)
       heard.add(tap)
       hit=0
       if(heard.size===3){
          a.state='choose';next=time+.417
       }else if(!listening()&&!notice&&a.t>2.65&&(tap.scar.visible||heard.size===2)){
          notice=true
          converse(tap.scar.visible?'cupHear':'cupRing')
       }
    }
    function aimHand(dt,focus){
       const pl=choice?time-fillAt:-1
       const near=choice||(hit?tap:slot(a.slot))
       const u=near.p.position.x
       const fall=tap?clamp((time-tap.struck)/.295):1
       const draw=hit?smooth(1-(hit-time)/.162):1-smooth(fall)
       const stay=choice?smooth(pl*2.178)*(1-smooth((pl-2.31)*2.61)):0
       // A player's fingertip actually raps the outside wall. When the
       // jug tips, brace the chosen cup and leave the stream in sight.
       const x0=u+.021+.006*sin(time*1.329)+.043*stay
       const y0=h+.053+.044*draw+.0024*cos(time*3.29)+.013*stay
       target.set(x0,y0,.398-.103*draw-.133*stay)
       const bring=clamp(focus*2-.712)
       const put=choice?smooth((pl-2.22)*2.961):0
       target.y+=.012*(1-draw)*(1-stay)-.298*put
       target.z+=.294*(1-bring)+.259*put
       freeHand.rotation.set(-.173+.096*draw,.181-1.09*u+.36*draw+.62*stay,1.288,'YXZ')
       target.sub(tipped.copy(point).applyQuaternion(freeHand.quaternion))
       if(!freeHand.visible)freeHand.position.copy(target)
       freeHand.position.lerp(target,1-Math.exp(-dt*(hit?43:31)))
       freeHand.visible=bring>.001&&put<1
       propHand(freeHand,cuff,new V(.471,h-.031,.813))
    }
    function tipJug(sec){
       const x=choice.p.position.x,side=x>0?1:-1
       a.side=x>0?0:1
       const take=smooth(sec/1.027)*(1-smooth((sec-2.19)/.803))
       const k=smooth((sec-.958)*2.17)*(1-smooth((sec-1.843)*2.41))
       const spout=new V(x+.004*sin(sec*14),h+.249+k*.024,v-.036)
       jug.rotation.x=1.314*k
       jug.rotation.y=-side*.233*(1-take)
       const lip=new V(0,.199,.069)
       jug.position.copy(spout).sub(lip.applyQuaternion(jug.quaternion))
       jug.position.lerp(target.set(.28*side,h+.013,-.287),1-take)
       jug.position.y+=sin(PI*take)*.148
       jug.visible=sec<3.033
       a.take=target.set(0,.119,-.112).applyQuaternion(jug.quaternion).add(jug.position).clone()
       a.take.lerp(tipped.set(.318*side,h+.052,.056),1-smooth(take*3))
       const flow=clamp((sec-1.089)*8.371)*(1-clamp((sec-1.982)*11.63))
       const level=clamp((sec-1.182)*1.391)
       if(!a.sounding&&flow>.012){
          a.sounding=true
          rustle(1223,.816,.109)
          for(let j=0;j<15;j++){
             const n=386+sin(j*1.913)*147+j*18
             note(n,n*1.629,.147,.017,j*.059,x)
          }
       }
       choice.fill(level*(wet?clamp(1-.56*(sec-1.41)):1))
       const land=h+.027+level*.088
       stream.visible=flow>.001
       if(stream.visible){
          const top=spout.y,fh=top+(land-top)*flow
          down([spout.toArray(),[x+.0033*sin(sec*33),top-.039,v-.012],
             [x-.003,.47*top+.53*fh,v-.002],[x+.002*cos(sec*55),fh,v]])
       }
       foam.visible=flow>.81
       if(foam.visible)for(let [i,drop] of drops.entries()){
          const t=(sec*4.88+i*.219)%1
          const w=t*.042+.011
          drop.position.set(x+w*sin(i*2.449),land+t*(1-t)*.118,v+w*cos(i*2.449))
       }
       flood.visible=wet&&sec>1.369&&sec<3.291
       if(flood.visible){
          const m=clamp((sec-1.369)*5.63)*clamp((3.291-sec)*7.64)
          const o=x-.011
          spread.position.set(o,h+.002,.306)
          spread.scale.set(.028*m,.0017,.018*m)
          const bottom=h+.001
          leak([[o,h+.019,v+.059],[o,h+.013,v+.071],[o-.004,h+.004,.309],[o-.007,h+.003,.323]])
          trail([[o-.007,h+.003,.323],[o-.006,h-.011,.329],
             [o,h-.069,.342],[o+.007*cos(sec*24),h-.515*m,.424]])
          for(let [i,drop] of flit.entries()){
             const t=(sec*2.267+.257*i)%1
             drop.position.set(o+.019*t*sin(i*4+sec),h-.009-t*t*.435,.331+.073*t)
          }
          if(!a.sloped){
             a.sloped=true;pool.visible=true;pool.position.x=o
             dry=time;rustle(492,.846,.104)
             for(let j=0;j<8;j++)impact(178+j*24,.318+j*.167,.024,.049)
          }
       }
       if(!a.chosen&&sec>(wet?2.047:2.324)){
          a.chosen=true
          if(wet){
             q.cupWet=true
             if(!q.cupLeak){
                q.cupLeak=true;converse('cupLeak','cupToe','cupRegret','cupNone')
             }else converse('cupNone')
          }else{
             q.cupKept=true
             if(!q.cupLast){
                q.cupLast=true;converse('cupLast','cupRight','cupSick')
             }else converse('cupLast')
          }
       }
    }
    // Sliding a pair past each other on a narrow ledge would knock
    // one off. Lift the two outside cups in turn and carry one behind.
    function reshuffle(t){
       a.state='swap'
       if(!a.sliding){a.sliding=true;rustle(1712,.213,.084)}
       const pick=smooth(t/.317)
       const move=smooth((t-.236)/.936)
       const lower=smooth((t-1.135)/.31)
       const raise=pick-lower
       const middle=slot(1),left=slot(0),right=slot(2)
       right.p.position.set(dx-2*dx*move,h+.229*raise,v-.176*raise)
       left.p.position.set(dx*(move-1),h+.022*raise,v+.019*raise)
       middle.p.position.set(move*dx,h,v)
       a.slide=[right,left].map((c,i)=>{
          const p=c.p.position.clone(),x=i?-.318:.318
          p.x+=(i?-1:1)*.084;p.y+=.078
          p.lerp(new V(x,h+.052,.056),clamp(1-pick+lower))
          return p
       })
       for(const cup of cups){
          cup.shadow.visible=cup.p.position.y<=h+.023
          if(cup!==right)cup.wall.rotation.z=.058*sin(t*12)*raise
       }
       if(t<1.466)return
       a.slide=null
       q.cupTries=(q.cupTries||0)+1
       placed()
       a.state='listen';choice=tap=null;a.sounding=a.sloped=a.chosen=a.sliding=false
       ledge.visible=false
       heard.clear();notice=false;when=time+.437;lastMove=time
       if(!q.cupChange){converse('cupChange','cupYes');q.cupChange=true}
       impact(581,.021,.093,.061)
    }
    function tick(dt){
       const focus=lean(a.t)
       const sx=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
       if(focus>.94&&!ready){
          ready=true
          a.hand.x=pointer.set(b.x-(j-1)*dx,b.y+h+.101,root.position.z-v).project(C).x
       }
       if(!choice&&ready&&sx){
          a.hand.x=clamp(a.hand.x+dt*1.791*sx,-.911,.911)
          aim()
       }
       if(hit&&time>=hit)sound()
       if(a.state==='choose'&&next&&time>next){
          if(!choice)converse('cupFill')
          next=0
       }
       for(let cup of cups){
          const t=time-cup.struck
          const q=sin(t*46)*Math.exp(-t*13)
          cup.wall.rotation.z=.046*q
          cup.wall.position.y=.003*Math.abs(q)
       }
       const sec=time-fillAt
       a.take=null
       ledge.visible=!!choice
       if(choice){
          if(sec<3.35)tipJug(sec)
          if(sec>=3.345){
             jug.visible=flood.visible=stream.visible=foam.visible=false
             if(wet)reshuffle(sec-3.345)
             else{a.state='done';a.endAt=time}
          }
       }
       if(pool.visible)pool.material.opacity=.64*clamp((56-time+dry)/54)
       aimHand(dt,focus)
       a.track=slot(a.slot).p.position.x*.85
       if(!choice&&a.t>6.84&&time-lastMove>6.27&&!listening()&&!a.helped){
          a.helped=true;converse(a.state==='choose'?'cupFill':'cupTap')
       }
       action=select
    }
    a={kind:'cups',table:true,streetAt:g,hand:new T.Vector2(),view:true,from:[x,z,yaw,pitch],low:crouch,
       lower:.811,slot:j,state:'listen',hint:'Tap the rim of each cup. Two ring. One has a split you can see through the lip. Tap a sound cup again for Clem to fill it.',
       onAim:aim,useKey:select,tick,
       onStart(){if(entry&&!listening())converse('cupTake')},
       onEnd(){
          if(a.chosen)q.cupTries=(q.cupTries||0)+1
          a=null
          freeHand.visible=ledge.visible=false
          for(let cup of cups)cup.shadow.visible=true
          placed()
       }}
    startActivity(a)
 }
 return {speak,contact,pickUp,animate,get a(){return a}}
}
