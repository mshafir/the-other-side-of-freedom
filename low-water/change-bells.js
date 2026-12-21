
// Ring with a wrist movement. Each leather handle loops back on itself
// through the crown, so it stays hand-sized even on the little treble.
function foundryBell(parent,j,u,v){
 const radius=1.296-.131*j
 const bell=groupAt(parent,u,.014,v)
 const crown=.188*radius
 const bellMetal=workMetal([0xc89457,0xc59147,0xd0ad77,0xaa8351,0xbb8e46][j],.726,1)
 const thin=workMetal(0x946735,.622,1)
 const rim=workMetal(0xd8a666,.741)
 const brass=groupAt(bell)
 brass.scale.setScalar(radius)
 const skirt=vessel([[.113,0],[.121,.003],[.121,.011],[.113,.016],[.11,.022],[.107,.03],
    [.098,.042],[.086,.059],[.079,.073],[.073,.091],[.069,.116],[.065,.149],[.064,.158],
    [.054,.169],[.041,.178],[.018,.186],[.009,.183],[.016,.173],[.049,.158],[.056,.142],
    [.061,.098],[.071,.061],[.086,.031],[.099,.011],[.111,.003],[.113,0]],72)
 bit(brass,skirt,bellMetal,0,0,0,1,1,1)
 for(let [y,r,k]of [[.009,.12,.0023],[.035,.104,.0021],[.039,.101,.0017],[.139,.066,.003],[.152,.065,.0024],[.157,.064,.0018]]){
    rolledBand(brass,0,y,0,r,k,y===.009||y===.152?rim:thin)
 }
 const clapper=groupAt(brass,0,.155,0)
 bit(clapper,coinShape,0x4d3e2b,0,-.06,0,.005,.117,.005)
 bit(clapper,knobShape,0x4d3729,0,-.117,0,.023,.019,.023)
 bit(brass,vessel([[0,0],[.033,.003],[.026,.016],[.022,.023],[.012,.037],[0,.038]]),thin,0,.179,0,1,1,1)
 const loop=groupAt(bell,0,crown+.013)
 loop.rotation.y=.37-.11*j
 const hide=surface('bark_willow',j===0?0x683921:0x875130)
 hide.side=T.DoubleSide
 // A band the width of two fingers. Dark edges are the cut side of the hide.
 for(let side of [-1,1]){
    const strip=(x,q)=>{
      const t=q>.85?(q-.85)*PI/.3:0
      const w=.013+.0135*smooth((q-.103)*3.12)+.0043*sin(q*4.14)
      return [(x-.5)*.068,q>.85?.266+.027*sin(t):q*.313,side*w*cos(t)]
    }
    skin(loop,strip,4,43,hide,.23,.57)
    for(let j of [0,1]){
       const face=skin(loop,(a,b)=>{
          let [x,y,z]=strip(j,b);return [x,y,z-side*.009*a]
       },1,43,surface('bark_willow',0x3e2919),.04,.57)
       face.material.side=T.DoubleSide
    }
 }
 for(let y of [.031,.069]){
    const pin=bit(loop,coinShape,rim,0,y,0,.0089,y===.031?.039:.056,.0089)
    pin.rotation.x=HALF
 }
 const foot=softSpot(parent,u,v,.47*radius,.421*radius,.009,.651)
 const grip=new V(0,crown+.146,0)
 return {bell,foot,grip,clapper,beat:-10,radius}
}
function changeBook(parent){
 const frame=groupAt(parent,0,.003,.503)
 frame.rotation.y=.021
 const cover=bit(frame,new RoundedBoxGeometry(1.035,.034,.36,4,.013),surface('rough_linen',0x772e19),0,.019,0,1,1,1)
 const pages=bit(frame,new RoundedBoxGeometry(.994,.033,.331,4,.009),surface('rough_linen',0xdbbf8d),0,.046,0,1,1,1)
 softSpot(frame,0,0,1.892,.703,.001,.519)
 for(let i of [-1,1]){
    const leaf=bit(frame,new RoundedBoxGeometry(.498,.02,.324,3,.007),0xd5bc93,i*.25,.067,0,1,1,1)
    leaf.rotation.z=-.018*i
 }
 return inkPlate(frame,0,.083,0,.996,.33,()=>{},1382,457)
}
function writeChange(score,index,ids,beats,mark,take=0){
 score.redraw((g,w,h)=>{
    const paper=g.createLinearGradient(0,0,w,0)
    for(let [k,tone] of [[0,'#cfb582'],[.04,'#e0cd9f'],[.391,'#eddeb6'],[.493,'#cbb381'],[.5,'#6c5231'],[.504,'#ac9464'],[.573,'#ebd7ab'],[.97,'#efdcb1'],[1,'#c6a679']])paper.addColorStop(k,tone)
    g.fillStyle=paper;g.fillRect(0,0,w,h);fleck(g,w,h,8756)
    g.lineWidth=2;g.strokeStyle='#684230b5'
    // D4 F4 G4 A4 C5. These pitches aren't five consecutive lines.
    // Put each note on the right line or space in treble clef.
    function stave(u,span){
       for(let j=0;j<5;j++){
          g.beginPath();g.moveTo(u,126+j*34);g.lineTo(u+span,126+j*34+j*.714);g.stroke()
       }
       g.beginPath();g.moveTo(u,126);g.lineTo(u,262);g.moveTo(u+span,126);g.lineTo(u+span,262);g.stroke()
    }
    function strike(x,id,ink='#32231a'){
       const y=262-[-1,1,2,3,5][id]*17
       g.fillStyle=ink
       g.beginPath();g.ellipse(x,y,22,14,-.339,0,tau);g.fill()
       const high=id===4
       g.fillRect(x+(high?-21:17),high?y:y-91,4,91)
       inscription(g,['I','II','III','IV','V'][id],x,362,57,ink,'normal')
    }
    stave(46,566);stave(764,564)
    inscription(g,'The Bells',327,63,74,'#5a321c','italic')
    for(let i=0;i<5;i++)strike(114+i*106,i)
    inscription(g,index<4?'Change '+(index+1):take?'By Ear':'Your Turn',1047,64,66,'#5a321c','italic')
    for(let [i,n]of ids.entries()){
       let x=764+(i+.5)*(564/Math.max(ids.length,index<4?4:6))
       strike(x,n,i===mark?'#c02e13':i<beats?'#883424':'#33231a')
    }
 })
}


// In a change there can be several quick strikes by the same hand.
// Keep both hands on their own side of the book between notes. Only
// leave the table when it is the other person's turn.
function ringHands(table,bed,bells){
 const four=[0,1,2,3].map(i=>{
    const far=i>=2,left=i%2===0,sign=far?-1:1,side=(left?-1:1)*sign
    const palm=tableArm(table,'unclasp',left,far?{pale:true,coat:0x664638}:{})
    return {palm,left,far,side,sign,stamp:-10,bell:-1,ready:0,from:new V(),
       hand:new V(),home:new V(),elbow:new V(.426*side,.222,.808*sign)}
 })
 let previous=-1,last
 function hush(){
   for(let k of four){k.palm.off();k.stamp=-10;k.bell=-1;k.ready=k.hold=0;k.releasing=null}
   for(let o of bells){
      o.beat=-10
      o.bell.position.y=.015;o.bell.rotation.set(0,0,0)
   }
   last=null;previous=-1
 }
 function strike(i,far){
    const left=i===2?previous%2===1:(far?i>2:i<2)
    const n=(far?2:0)+(left?0:1),k=four[n]
    previous=n
    // Capture the last pose before a quick change, including a repeat
    // while the bell is coming down or an answer on the same note.
    k.from.copy(k.hand)
    for(let q of four)if(q.bell===i&&q!==k){
       q.bell=-1
       q.from.copy(q.hand)
       q.releasing=time
    }
    k.stamp=bells[i].beat=time
    bells[i].side=k.sign
    k.bell=i
 }
 function pose(soft,teacher,player){
    const dt=last==null?0:clamp(time-last,0,.112)
    last=time
    for(let o of bells){
       // The bell keeps swinging if the ringer lets go early. On a
       // repeated strike, blend from the current rest angle.
       const age=time-o.beat
       const inUse=age>=0&&age<.409
       const lift=inUse?smooth((age-.127)/.125)*(1-smooth((age-.234)/.165)):0
       const ring=sin(23.5*(age-.141))*lift*(soft?.64:1)
       const blend=age<.136?clamp(dt*19.84):1
       const side=o.side||1
       o.bell.rotation.x+=(-side*ring*.368-o.bell.rotation.x)*blend
       o.bell.rotation.z+=(-side*.183*lift-o.bell.rotation.z)*blend
       o.bell.position.y+=(.015+lift*(soft?.112:.156)-o.bell.position.y)*blend
       o.clapper.rotation.x=.519*lift*cos(age*42.63)
       o.foot.material.opacity=.617-.43*lift
    }
    for(const k of four){
       const {hand,home,sign,side,palm,far}=k
       const age=time-k.stamp
       const playing=k.bell>=0&&age<=.638
       const attend=playing||(far?teacher:player)
       k.ready=clamp(k.ready+(attend?2.916:-2.709)*dt)
       const ride=1-smooth(k.ready)
       home.set(side*(.308+.069*ride),.126+.009*cos(2.418*time+side)+.031*ride,sign*(.188+.437*ride))
       const pickup=smooth(age/.162),give=smooth((age-.382)/.256)
       let pitch=0,tilt=0,touch=0
       if(playing){
          const {bell,grip}=bells[k.bell]
          hand.copy(grip).applyQuaternion(bell.quaternion).add(bell.position).multiplyScalar(bed.size)
          hand.y+=.004
          hand.lerp(k.from,1-pickup).lerp(home,give)
          hand.y+=.041*(sin(PI*pickup)+sin(PI*give))
          touch=smooth((age-.065)/.086)*(1-smooth((age-.378)/.112))
          pitch=bell.rotation.x*sign
          tilt=bell.rotation.z*sign
       }else{
          hand.copy(home)
          if(k.releasing!=null)hand.lerp(k.from,1-smooth((time-k.releasing)/.204))
       }
       if(!k.ready&&!playing){palm.off();continue}
       // A second strike can interrupt the first before the clapper
       // has come to rest. Keep the wrist and fingers in motion.
       const held=k.hold??0
       k.hold=held+clamp(touch-held,-dt*11,dt*13)
       const empty=1-k.hold
       palm.show(hand,pitch-.347*empty,(far?PI:0)-.124*side*empty,tilt-.296*(k.left?-1:1)*empty,k.elbow,null,.32*(k.left?-1:1),dt*8.427)
       palm.hand.userData.release(empty*.927)
    }
 }
 return {strike,pose,hush,...(SIMULATION?{four}:{})}
}

