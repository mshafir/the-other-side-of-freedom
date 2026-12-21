
// A private inventory on a SECOND sheet. The horse, the unnamed man, the
// fence, the boat and their values follow Jane Blair's 1782 damage claim
// (Middlesex 4, p.133). This is a different household. Do not put Blair's
// name on this paper, or assign a known fate to the man in the archive.
function theSecondPage(p){
 const width=.347,height=.421
 function stock(g,w,h,verso){
    g.fillStyle=verso?'#e1cfa9':'#e2cfa4';g.fillRect(0,0,w,h)
    fleck(g,w,h,12817)
    for(let i=0;i<246;i++){
       g.fillStyle=['#ffdf921a','#ffffff1c','#83694b0c','#91744909'][i%4]
       g.fillRect((i*71.96)%w,h*(i*17.11%1),1.894,134)
    }
    function line(x,z,u,v,hue,t){
       g.beginPath();g.moveTo(x*w,z*h);g.lineTo(u*w,v*h)
       g.strokeStyle=hue;g.lineWidth=t;g.stroke()
    }
    const crease='#7649284f',bright='#ffecd362'
    for(let y of [.312,.871]){
       line(0,y,1,y+.003,crease,1.48);line(0,y+.003,1,y+.006,bright,3)
    }
    line(.702,0,.697,1,crease,5);line(.707,0,.705,1,bright,5.6)
    g.lineCap='round'
    if(verso){
       g.save()
       g.translate(w*.634,h*.33);g.rotate(-.12);g.scale(-1,1)
       g.fillStyle='#50392829';g.font='52px Pinyon,serif';g.fillText('a Brass Kettle',0,0)
       g.restore()
       return
    }
    const rule='#6c4d34'
    for(let x of [.121,.786,.882,.929])line(x,.089,x-.012,.739,rule,1.56)
    for(let z of [.16,.166,.73])line(.054,z,.963,z+.005,rule,1.78)
    function ink(text,x,z,size,length,clear=false){
       g.save();g.translate(x*w,z*h);g.rotate(-.017*cos(x+z*30))
       g.font=clear?'italic '+size*.658*h+'px Georgia':size*h+'px Pinyon,serif'
       g.textAlign='left';g.textBaseline='middle'
       g.lineWidth=clear?.38:1.378
       g.strokeStyle=g.fillStyle='#352218'
       g.fillText(text,0,0,length*w);g.strokeText(text,0,0,length*w)
       g.restore()
    }
    ink('Brunswick',.274,.086,.084,.361)
    ink('A further Account',.188,.134,.043,.55,true)
    ink('£     s     d',.789,.139,.043,.169,true)
    const entries=[
       ['1','Iron Pot   &    1 brass Kettle',1,7],
       ['2','Hogs    &    one Milch Cow',8,'—'],
       ['1','Horse   60s',103,'—'],
       ['1','Garden Fence,   and  2 plates',2,8],
       ['15','Cord of Wood',10,10],
       ['1','Large Scow for Flour',24,'—'],
       ['2','Door Locks',1,5],
       ['1','Woolen Petticoat',0,14]
    ]
    for(let [i,[qty,name,lb,s]]of entries.entries()){
       const y=.221+.064*i
       ink(qty,.061,y,.057,.054)
       ink(name,.142,y,.052,i===2?.258:.603)
       if(i===2)ink('1 Negro Man £100',.445,y,.046,.314)
       ink(String(lb),.793,y,.053,.079)
       ink(String(s),.882,y,.049,.044)
       ink('–',.936,y,.047,.023)
    }
    ink('I saw the greater part of these losses.',.088,.794,.036,.818,true)
    ink('Phoebe',.473,.911,.089,.394)
    g.strokeStyle='#492a19';g.lineWidth=2.274
    g.beginPath();g.moveTo(.351*w,h*.949);g.bezierCurveTo(w*.436,h*.893,w*.707,h*.984,w*.917,h*.914);g.stroke()
 }
 const recto=painted((g,w,h)=>stock(g,w,h),920,1116)
 const verso=painted((g,w,h)=>stock(g,w,h,true),460,558)
 scriptReady.then(()=>{
    for(let tex of [recto,verso]){
       const c=tex.image
       stock(c.getContext('2d'),c.width,c.height,tex===verso)
       tex.anisotropy=4;tex.needsUpdate=true
    }
 })
 const group=groupAt(p,.473,.006,.136)
 group.rotation.y=.112
 const both=[recto,verso].map((map,i)=>{
    const m=new T.MeshStandardMaterial({map,side:i?T.BackSide:T.FrontSide,emissiveMap:map,emissive:0x3e3628,roughness:.716})
    const geometry=new T.PlaneGeometry(1,1,60,16)
    const sheet=mesh(geometry,m,group)
    sheet.castShadow=sheet.receiveShadow=true
    sheet.frustumCulled=false
    return geometry
 })
 const check=new V()
 const shadow=softSpot(group,-.031,.021,.538,.658,-.0029,.556)
 function shape(target,u,v,t,open,lean,stilled=false){
    let a=u-.7,b=.5-v
    let part=clamp(a/.3)
    const f=smooth(.53*part+open*1.53-.498)
    const angle=PI*(1-f)
    const edge=clamp((abs(b)-.278)/.222)
    const wave=sin(t*3.234+u*3+b*2.834)
    let wind=(stilled?0:1)*.013*part*(.511+.509*wave)*(1-lean)
    const fold=Math.max(0,a)
    const worn=.0019*sin(u*23.333-b*6)+.002*cos(7.122*v)
    const x=(.2+Math.min(0,a)+fold*cos(angle))*width
    const y=worn+.003*edge+wind+.004*part+.034*lean*(1-u)+fold*width*sin(angle)+
       .032*sin(open*PI)*part+.001*(1-abs(b)*2)
    target.set(x,y,b*height)
 }
 function pose(t,open,lean){
    for(let [j,g]of both.entries()){
       let uv=g.attributes.uv,at=g.attributes.position
       for(let i=0;i<uv.count;i++){
          shape(check,uv.getX(i),uv.getY(i),t,open,lean,prefs.still)
          at.setXYZ(i,check.x,check.y,check.z)
       }
       at.needsUpdate=true;g.computeVertexNormals()
    }
    group.rotation.x=.076*lean
    group.rotation.y=.112-.163*lean
    shadow.scale.x=.475+.091*open
 }
 return {group,shape,pose,width,height}
}


// Food, paper, speech and memory are separate. Someone can be refused a
// name and still be offered tea. There's no obligation to finish a cup,
// accept the bread, hear her out, or come back.
function leafVisit(){
 return silverStory().afternoon??={
    seen:false,open:false,heard:0,served:[0,.312],inPot:1.627,drop:0,
    drank:false,bread:false,witness:false
 }
}
function hasRunner(){
 const s=silverStory()
 return s.done&&!s.follow
}
function teaSpeech(...ids){
 if(listening()){
    const talking=time<until?voiceId:queue[0]
    if(/^(?:stile|sil[A-Z]|leaf[A-Z])/.test(String(talking))){
       if(ids[0]==='leafPages'||ids[0]==='leafOther')queue=queue.filter(k=>!['leafServe','leafReady','leafHigh','leafWind','leafLow','leafWhere','leafSpoil','leafHome'].includes(k))
       converse(...ids);return
    }
 }
 speech(...ids)
}
function secondLeaf(source,wood){
 const {board,root:pot,bread,first,leave:guest}=source
 const paper=theSecondPage(board)
 const shadow=source.shadow
 const brown=new T.MeshStandardMaterial({color:0x6f3014,metalness:.183,roughness:.176,
    emissive:0x441904,emissiveIntensity:.379})
 const glint=new T.MeshStandardMaterial({color:0xbc7443,roughness:.188,metalness:.271})
 const steam=new T.MeshStandardMaterial({color:0xebc087,transparent:true,opacity:.462,depthWrite:false,roughness:.183})
 const bowls=[first,guest]
 const center=bowls.map(o=>o.position.clone().add(o.parent.position))
 const cups=bowls.map(q=>{
    const surface=groupAt(q)
    bit(surface,coinShape,brown,0,0,0,.061,.0041,.061).castShadow=false
    bit(surface,new T.TorusGeometry(.061,.0009,6,29),glint,0,0,0,1,1,1).rotation.x=HALF
    const ripple=bit(surface,new T.TorusGeometry(.059,.00166,6,33),glint,0,.0024,0,1,1,1)
    return {surface,ripple}
 })
 function liquid(q,i,level,pouring){
    const {surface,ripple}=cups[i]
    surface.visible=level>.005
    surface.position.y=.011+.0464*level
    const r=Math.sqrt(level*.88+.24)
    surface.scale.set(r,1,r)
    ripple.visible=pouring
    ripple.rotation.x=-HALF;ripple.scale.setScalar(.161+(time*3.578)%1*.778)
 }
 // A stream exits the spout and falls on whichever surface is actually
 // underneath it. A miss stains the runner or the unfinished tabletop.
 const spout=groupAt(pot,.165,.134,0)
 const silver=keptCase(board,wood.stock.silver)
 silver.position.set(.439,.009,-.158)
 silver.rotation.set(-HALF,0,.612)
 const pour=groupAt(board)
 const drop=bit(pour,pole,brown,0,0,0,.005,.201,.005)
 const beads=[]
 for(let i=0;i<13;i++)beads.push(bit(pour,knobShape,i%2?glint:steam,0,0,0,.0024,.0031,.0025))
 const ring=bit(board,handPlane,new T.MeshBasicMaterial({color:0x4e1d09,map:shadowMap,
    transparent:true,depthWrite:false,opacity:.531}),0,.015,0,.11,.11,1)
 ring.rotation.x=-HALF;ring.castShadow=ring.receiveShadow=false
 const spot=new V(),target=new V(),sink=new V(),back=new V()
 const resting=pot.position.clone();resting.y=.011
 const rt=pot.rotation.clone(),tray=bread.position.clone(),way=bread.rotation.clone()
 const arm=tableArm(board,'grip')
 const pinch=tableArm(board,'pinch'),thumb=tableArm(board,'pinch',true)
 const left=tableArm(board,'grip',true)
 const hands=[arm,pinch,thumb,left]
 const piece=new V(),elbow=new V()
 const m1=new V(.003,.019,-.048),m2=new V(.002,.03,-.019)
 const base=new V(),origin=new V(),support=new V()
 const circle=new T.Sphere()
 const pagePlane=new T.Plane(),lineOfSight=new T.Ray()
 const inv=new T.Matrix4()
 let act=null
 function setPaper(a,t){
    const q=a?.fold??Number(t.open)
    const lift=a?.lean||0
    const wind=a?.flipped?0:time
    paper.pose(wind,q,lift)
    paper.group.position.set(.473-.019*lift,.006+.046*lift,.136-.062*lift)
    paper.group.updateMatrix()
    pagePlane.set(new V(0,1,0),-.008)
 }
 function level(t,i,pouring=false){
    liquid(bowls[i],i,t.served[i],pouring)
 }
 function reset(s){
    const t=leafVisit()
    for(let i=0;i<2;i++){
       const cup=bowls[i];cup.position.set(0,.011,0);cup.rotation.set(0,0,0)
       level(t,i)
    }
    bread.position.copy(tray);bread.rotation.copy(way)
    bread.visible=!t.bread
    pot.position.copy(resting);pot.rotation.copy(rt)
    pour.visible=false
    ring.visible=t.drop>0
    if(ring.visible){
       ring.scale.set(.05+.11*t.drop,.04+.096*t.drop,1)
       ring.position.set(t.a,t.h,t.b)
    }
    paper.group.visible=s.done
    silver.visible=s.done
    if(s.done)setPaper(null,t)
    for(let h of hands)h.off()
 }
 function outside(h,dt){
    if(h.level!==1||h.flight!=null||activity||!hasRunner())return
    const t=leafVisit()
    if(x< -1.211){
       paper.pose(time,+t.open,0)
       if(x< -1.864&&dist(-3.87,-.116)<2.16&&!listening()){
          if(!t.called&&time>1){t.called=true;teaSpeech('leafHello')}
          else if(!t.caught&&t.seen&&t.heard>0&&t.heard<7){t.caught=true;houseOnce('leafMorning')}
       }
       if(dist(-3.825,-.219)<2.665){
          const seat=()=>sit()
          reach(-3.847,.897,-.066,.38,seat)
          reach(-3.391,.823,.073,.256,()=>sit('paper'))
          reach(-4.184,.853,.175,.151,()=>sit('cup'))
       }
    }
 }


 // Distinct pauses after the valuation and two answers. The line over
 // the fold isn't read until the player has actually uncovered it.
 const dialogue=[
    null,
    ['leafOther','leafRead','leafPigs','leafHorse','leafWait','leafFinger'],
    ['leafWho','leafWord','leafWord2','leafCalled','leafName'],
    ['leafHand','leafGo','leafPlace','leafSide','leafLeave','leafLook'],
    ['leafNext','leafWhy','leafLast'],
    ['leafAgain','leafDark','leafWhistle','leafBack','leafDog'],
    ['leafSign','leafAsked','leafDid'],
    ['leafOne','leafDay','leafPrice','leafBrother'],
    ['leafLess','leafKnow'],
    ['leafEat','leafRest']
 ]
 function follow(t,a,dt){
    if(listening()){a.pause=0;return}
    if(a.next){
       t.heard=a.next
       if(t.heard===8)t.witness=true
       a.next=0;a.pause=0
    }
    const next=t.heard+1
    a.pause+=dt
    const continueAt=[0,.18,.84,1.42,.88,1.234,.662,1.052,1.798,2.227][next]
    if(t.reading&&a.pause>continueAt&&dialogue[next]&&(next===1||t.open)){
       a.next=next
       if(next===9&&t.bread){t.heard=9;a.next=0;return}
       teaSpeech(...dialogue[next])
       return
    }
    if(t.witness||t.reading)return
    // A sip or a crumb can bring her back to the paper. There is
    // no bad order and the player can leave it folded indefinitely.
    if(!a.invited&&a.t>14.126&&!t.bread&&a.pause>.583){
       houseOnce('leafSpoil')
       a.invited=true
    }else if(!a.told&&a.t>23.861&&a.pause>1.156){
       a.told=true
       teaSpeech(t.drop?'leafInk':null,'leafPages','leafUpstairs','leafAside')
    }
 }
 function over(a,at,r){
    circle.center.copy(at);circle.radius=r
    return lineOfSight.intersectsSphere(circle)
 }
 function forward(o,dest){
    return dest.applyQuaternion(o.quaternion).add(o.position)
 }
 function inHand(a){
    inv.copy(board.matrixWorld).invert()
    lineOfSight.copy(a.ray.ray).applyMatrix4(inv)
 }
 function tipTo(a,key){
    const aim=key==='paper'?origin.set(.467,.038,.112):key==='bread'?bread.position:
       key==='cup'?center[0]:pot.position
    spot.copy(aim);spot.y+=key==='pot'?.076:.031
    spot.applyMatrix4(board.matrixWorld).project(C)
    a.hand.set(clamp(spot.x,-.968,.968),clamp(spot.y,-.967,.967))
 }
 function rustles(){
    cue('rattle0',.051,.27,1.371)
    rustle(2241,.173,.039,0,.31)
 }
 function examine(a,t){
    rustles()
    t.reading=true
    if(!t.firstLook){
       t.firstLook=true
       if(!recentlySaid('leafPages',82))teaSpeech('leafPages','leafUpstairs','leafAside')
    }
    if(a.viewPaper>.715){
       if(!t.open&&!a.unfolding){
          a.unfolding=true
          a.slide=time
       }else if(t.open)a.inspect=false
    }else a.inspect=true
    a.pause=0
 }
 function putCup(a,t){
    if(t.served[0]<.021){
       if(t.inPot<=.016){houseOnce('leafNew');return}
       beginPot(a,t,0);return
    }
    a.sip=time;a.myShare=t.served[0]
    a.grasp=true
    cue('latch',.037,-.182,1.749)
 }
 function beginPot(a,t,to=-1){
    if(a.sip||a.take)return
    if(t.inPot<.006){houseOnce('leafNew');return}
    a.intend=to
    a.pouring=time;a.grasp=true;a.before=a.hand.clone()
    a.guide=to===-1?0:to
    if(!t.served[0]&&to===0&&!t.firstFill&&!t.reading)houseOnce('leafPour')
    a.near=0;a.lift=0;a.finish=0
    a.sourceAnswer=false
    cue('creak',.039,-.077,1.884)
 }
 function aim(a,t){
    inHand(a)
    if(a.unfolding||a.pouring||a.sip||a.take||!a.inspect&&a.viewPaper>.04)return
    const pick=(k,fn)=>a.hit(k,fn)
    const on=lineOfSight.intersectPlane(pagePlane,origin)
    const sheet=on&&origin.x>.266&&origin.x<.689&&origin.z>-.171&&origin.z<.388
    if(sheet||a.inspect){
       pick('paper',()=>examine(a,t));return
    }
    if(over(a,base.copy(pot.position).add(support.set(.014,.077,0)),.149)){
       pick('pot',()=>beginPot(a,t));return
    }
    for(let i=0;i<2;i++){
       if(over(a,base.copy(center[i]).add(support.set(0,.038,0)),.103)){
          pick(i?'hers':'cup',()=>i?beginPot(a,t,1):putCup(a,t))
          return
       }
    }
    if(!t.bread&&over(a,bread.position,.108)){
       pick('bread',()=>{a.take=time;a.grasp=true;rustles()})
    }
 }


 function kettle(a,t,dt){
    const elapsed=time-a.pouring
    if(!a.finish&&!stoneUse()){
       a.finish=time
       a.pourUntil=elapsed<.353?a.pouring+1.621:time
    }
    const to=a.guide,handle=to===1?1:0
    const downBy=a.finish?smooth((time-a.pourUntil)/.792):0
    const hold=smooth(elapsed/.337)*(1-smooth((downBy-.673)/.327))
    const tip=clamp(smooth((elapsed-.769)/.506)*(1-smooth(3.179*downBy)))
    const lift=smooth((elapsed-.163)/.579)*(1-downBy)
    const move=smooth((elapsed-.325)/.427)*(1-smooth((downBy-.174)/.805))
    if(!a.fine&&a.intend<0&&a.before.distanceTo(a.hand)>.124)a.fine=true
    if(a.fine){
       inHand(a)
       pagePlane.constant=-.064
       if(lineOfSight.intersectPlane(pagePlane,origin)){
          const adjust=clamp(dt*10.649)
          const u=clamp(origin.x,-.543,-.189),v=clamp(origin.z,-.312,.341)
          a.stream.x+=adjust*(u-a.stream.x);a.stream.z+=adjust*(v-a.stream.z)
       }
       pagePlane.constant=-.008
    }else a.stream.copy(center[handle])
    target.copy(a.stream)
    pot.rotation.set(.043*tip,-2.925+.226*move,-tip*.846,'YXZ')
    // Solve the horizontal placement for the spout, above the chosen cup.
    base.copy(spout.position).applyQuaternion(pot.quaternion)
    pot.position.set(resting.x*(1-move)+(target.x-base.x)*move,resting.y+.183*lift+.113*sin(PI*lift),
       resting.z*(1-move)+(target.z-base.z)*move)
    base.add(pot.position)
    shadow.position.x=pot.position.x;shadow.position.z=pot.position.z
    shadow.material.opacity=.547-.453*lift
    piece.set(-.143,.106,.028)
    forward(pot,piece)
    arm.show(piece,.192,.952,1.039,elbow.set(.394,.23,.721),m2)
    arm.hand.position.z+=(1-hold)*.681
    if(tip>.463&&t.inPot>.001){
       const speed=.81*clamp((tip-.437)*2.4)
       const n=Math.min(t.inPot,dt*speed)
       t.inPot-=n
       const i=center.findIndex(q=>hypot(q.x-base.x,q.z-base.z)<.061)
       const d=i>=0?t.served[i]:0
       const wet=i<0||d+n>1
       pour.visible=true
       let floor=abs(base.x)<.265?.022:.005
       if(i>=0){
          t.served[i]=clamp(d+n)
          level(t,i,true)
          floor=.022+.047*t.served[i]
          if(i===1&&!t.mine&&d>.526){t.mine=true;houseOnce('leafMine')}
          if(i===0&&t.served[i]>.23)t.firstFill=true
       }
       sink.set(base.x,floor,base.z)
       drop.scale.set(.00431*tip,Math.max(.001,base.y-floor),.0047*tip)
       drop.position.lerpVectors(base,sink,.5)
       for(let j=0;j<beads.length;j++){
          const f=(time*6.144+j*.613)%1
          const l=.018*f*sin(j+f),v=.019*f*cos(j+f)
          beads[j].position.set(base.x+l,floor+.011*sin(f*PI),base.z+v)
       }
       if(!a.drip||time>a.drip){
          const note=.84+.427*d+.064*cos(51*time)
          cue(alternateCue('drip',5),.034+.037*tip,-.228,note)
          rustle(911+312*d,.166,.012,0,-.219)
          a.drip=time+.104
       }
       if(wet){
          if(t.drop<.013){
             t.a=i===-1?sink.x:base.x+.051
             t.b=i===-1?sink.z:base.z+.058
             t.h=abs(t.a)<.264?.016:.003
          }
          t.drop=clamp(t.drop+n)
          ring.visible=true
          ring.position.set(t.a,t.h,t.b)
          ring.scale.set(.054+.141*t.drop,.045+.128*t.drop,1)
          if(!a.sourceAnswer&&t.drop>.112&&!t.reading){
             a.sourceAnswer=true
             houseOnce(i<0?'leafMess':'leafFull',i<0?'leafCloth':null)
          }
       }
       if(t.inPot<.003){a.finish=a.pourUntil=time;t.inPot=0}
    }else pour.visible=false
    if(downBy===1){
       cue('latch',.061,-.021,1.391)
       pot.position.copy(resting);pot.rotation.copy(rt)
       arm.off();a.pouring=0;a.grasp=false
       for(let i=0;i<2;i++)level(t,i)
       if(!t.reading&&t.served[1]>.475&&abs(t.served[0]-t.served[1])<.122)houseOnce('leafEach')
    }
 }


 function sip(a,t){
    const k=time-a.sip
    const firstHalf=smooth((k-.21)/.857)
    const p=firstHalf*(1-smooth((k-1.937)/.772))
    const tip=smooth((k-1.064)/.364)*(1-smooth((k-1.732)/.298))
    const hand=(1-smooth(k/.311))+smooth((k-2.679)/.301)
    first.position.set(.437*p,.011+.559*p+.041*sin(p*PI),.35*p+.011*tip)
    first.rotation.x=.301*p+.566*tip
    first.rotation.z=.059*sin(p*PI)
    piece.set(-.05,.026,.013)
    forward(first,piece).add(first.parent.position)
    piece.z+=.611*hand
    left.show(piece,.271,-.44,.862,elbow.set(-.413,.074+.18*p,.882),m1)
    if(k>1.287&&k<2.689&&!a.didSip){
       a.didSip=true
       cue('drip2',.073,.024,.896)
       cue('drip3',.091,.033,1.148,.321)
    }
    t.served[0]=Math.max(0,a.myShare-.55*smooth((k-1.197)/.521))
    level(t,0)
    if(k>2.695&&a.didSip){
       if(!t.drank&&!t.reading){
          if(a.myShare<.171)houseOnce('leafFew','leafNew')
          else houseOnce('leafStrong','leafWake')
       }
       a.didSip=false;t.drank=true
       cue('latch',.061,-.194,1.635)
    }
    if(k>2.984){a.sip=0;a.grasp=false;left.off()}
 }
 function take(a,t){
    const k=time-a.take,m=smooth((k-.261)/1.363)
    const lift=sin(PI*m)
    bread.position.set(tray.x+.179*m,tray.y+.324*lift-.136*m,tray.z+.401*m)
    bread.rotation.set(-.223*lift,way.y+.311*m,.198*lift)
    piece.set(.08,.032,.011)
    forward(bread,piece)
    piece.z+=.544*(1-smooth(k/.34))
    arm.show(piece,.196,.525,.976,elbow.set(.42,.197,.891),m1)
    if(m===1){
       t.bread=true;bread.visible=false;arm.off()
       rustle(2411,.313,.037)
       if(!t.reading||t.witness)houseOnce('leafTrip')
       a.take=0;a.grasp=false
    }
 }
 function smoothTheFold(a,t,dt){
    const lift=smooth(a.viewPaper)
    if(a.unfolding){
       a.fold=clamp((time-a.slide)*.867)
       const n=smooth(a.fold)
       if(a.fold===1){
          t.open=true
          a.unfolding=false
          a.pause=0
          rustles()
       }
    }else a.fold=+t.open
    a.lean=lift
    setPaper(a,t)
    if(a.inspect||lift>0){
       const touch=smooth(lift/.689)
       const open=smooth(a.fold)
       const k=1-touch
       a.grasp=touch>0
       const dx=.007,dy=.032,p=.432,y=1.208,r=.481,z0=.344
       paper.shape(piece,.006,.27,time,a.fold,lift)
       piece.applyMatrix4(paper.group.matrix)
       piece.x-=dx;piece.y+=dy;piece.z+=.46*k
       thumb.show(piece,p+.22,-y+.262,-r-.226,elbow.set(-.159,.139,.758),new V(.005,.035,-.061))
       paper.shape(piece,.997,z0,time,a.fold,lift)
       piece.applyMatrix4(paper.group.matrix);piece.x+=dx
       piece.z+=.469*k;piece.y+=dy
       pinch.show(piece,p,y,r,elbow.set(.746,.137,.62),new V(.005,.035,-.061))
       if(!a.inspect&&lift<.055){pinch.off();thumb.off();a.grasp=false}
    }else if(!a.take&&!a.pouring&&!a.sip){
       a.grasp=false;pinch.off();thumb.off()
    }
 }
 function restart(t,s){
    if(t.seen){
       if(t.witness){
          if(!t.after){
             t.after=true;teaSpeech('leafThere','leafLatch')
          }else if(!s.river)houseOnce('leafHill')
          else if(t.drank)houseOnce('leafThanks')
          else houseOnce('leafThirst')
       }else if(!t.reading)houseOnce(t.served[0]?'leafThirst':'leafLow')
       return
    }
    t.seen=s.heardBack=true
    if(!s.laughed){
       s.laughed=true
       teaSpeech('leafTin','leafHour','leafLaugh')
    }
    teaSpeech(s.where==='philip'?'leafGlass':'silEnjoy','leafServe')
 }
 const eye=new V(),look=new V()
 function sit(from='seat'){
    if(act||activity)return
    const t=leafVisit(),s=silverStory()
    const old=C.quaternion.clone(),was=C.position.clone()
    let spoke=1
    return caseAction('teatime',{
       inspect:false,fold:+t.open,viewPaper:0,lean:0,pause:0,stream:new V(),next:0,
       init(){
          act=this
          board.updateWorldMatrix(true,true)
          if(!t.seen){
             cue('creak',.119,-.342,1.184)
             cue('shut',.071,-.366,1.447,.282)
          }
          restart(t,s)
       },
       body(g){g.visible=false},
       test(){if(this.t>.476)aim(this,t)},
       move(dt){
          const a=this
          a.viewPaper=clamp(a.viewPaper+dt*(a.inspect?1.414:-1.571))
          const f=smooth(a.viewPaper)
          const near=smooth(a.t/.689)
          const listeningToHer=roleOf(voiceId)==='phoebe'&&time<until
          const up=Number((t.heard>=2&&t.heard<=7||a.next>2||listeningToHer)&&!a.inspect&&!a.pouring&&!a.take&&!a.sip)
          spoke=clamp(spoke+dt*(up?.897:-1.316))
          const see=smooth(spoke)
          // Lean across the runner while taking the pot. The saucer and
          // handle stay in the same places as Phoebe carries on talking.
          const pour=a.pouring?smooth((time-a.pouring)/.312)*(a.finish?1-smooth((time-a.pourUntil-.51)/.318):1):0
          const bite=a.take?smooth((time-a.take)/.243)*(1-smooth((time-a.take-.611)/.852)):0
          const reach=Math.max(pour,bite)
          eye.set(.081-.091*pour,.701-.112*reach,.765+.173*see-(.222+.173*see)*reach-.146*pour)
          eye.lerp(base.set(.436,.497,.436),f)
          look.set(.04-.092*reach,.194+.238*see-.083*reach,-.031+.119*reach)
          look.lerp(base.set(.447,.076,.049),f)
          eye.applyMatrix4(board.matrixWorld);look.applyMatrix4(board.matrixWorld)
          a.look(eye.lerp(was,1-near),look,61.716-14.569*f+17.184*reach+8.6*pour,1.364)
          C.quaternion.slerp(old,1-near);C.updateMatrixWorld(true)
          if(a.t>=.689&&!a.touch){
             tipTo(a,from==='seat'?'pot':from)
             a.touch=true
             if(from==='paper'&&!t.open)examine(a,t)
          }
          if(a.pouring)kettle(a,t,dt)
          else if(a.sip)sip(a,t)
          else if(a.take)take(a,t)
          smoothTheFold(a,t,dt)
          follow(t,a,dt)
       },
       hint(){
          if(this.inspect)return t.open?'Click to lay the sheet down. The conversation continues either way.':'Lift the folded edge of the page to finish the line.'
          if(this.pouring)return 'Hold and move over the bowls to aim the spout. Release to set the pot down.'
          return 'Try the red pot, either cup, the bread or the folded paper. Space stands up.'
       },
       closing(){
          act=null;reset(s)
          if(t.heard>1&&t.witness&&!s.river&&!s.offeredView&&!listening()){
             s.offeredView=true
             teaSpeech('leafHill')
          }
       }
    })
 }
 return {board,reset,outside,sit,tipTo,paper,pot,center,bread}
}

