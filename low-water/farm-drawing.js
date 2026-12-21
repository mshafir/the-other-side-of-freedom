
// Neither this sketch nor its maker survives in the record. The counts
// come from Standly's retrospective claim in the Middlesex B volume, p.153.
function anOrchardInInk(g,w,h){
 const ochre='#714020',ink='#382518',light='#4f341cd9',faint='#90614b8c'
 let s=217
 const unit=()=>(s=Math.imul(s,16807)>>>0)/4294967296,j=u=>(unit()-.5)*u
 g.save()
 g.fillStyle='#e7d2a6';g.fillRect(0,0,w,h)
 for(let n=0;n<194;n++){
    let r=11+116*unit(),x=unit()*w,y=unit()*h
    let t=g.createRadialGradient(x,y,1,x,y,r)
    t.addColorStop(0,n%2?'#b875331d':'#ffefcd35');t.addColorStop(1,'#f7da9200')
    g.fillStyle=t;g.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let y=0;y<h;y+=8){
    g.fillStyle='#6a452712';g.fillRect(0,y+j(1),w,1.45)
 }
 function line(pts,d=2.66,col=ink,tremor=1.68){
    g.strokeStyle=col;g.lineWidth=d*(1+j(.3))
    g.beginPath();let [x,y]=pts[0]
    g.moveTo(x+j(tremor),y+j(tremor))
    for(let i=1;i<pts.length;i++){
       let [a,b]=pts[i],m=Math.ceil(hypot(a-x,b-y)/8)
       for(let n=1;n<=m;n++)g.lineTo(x+(a-x)*n/m+j(tremor),y+(b-y)*n/m+j(tremor))
       x=a;y=b
    }
    g.stroke()
 }
 function sheet(pts,col,pen=0){
    g.fillStyle=col;g.beginPath()
    for(let p of pts)g.lineTo(...p)
    g.closePath();g.fill()
    if(pen)line([...pts,pts[0]],pen)
 }
 function sketch(pts){line(pts,1.2,faint,6);line(pts)}
 function ground(x,y,w,dir=1){
    g.fillStyle='#4c40251e';g.beginPath();g.ellipse(x,y,w,.146*w,0,0,tau);g.fill()
    for(let k=0;k<w*.511;k++){
       let a=x+j(1.738*w),b=y+j(.18*w)
       line([[a,b],[a+dir*(6+unit()*12),b-3]],1.3,light)
    }
 }
 function script(word,x,y,size,color=ink,align='center'){
    g.fillStyle=color;g.font=size+'px Pinyon,Georgia';g.textAlign=align;g.textBaseline='alphabetic'
    g.fillText(word,x,y)
 }
 g.lineCap='round';g.lineJoin='round'
 for(let i of [.008,.993,.994,.011,.335,.657]){
    let x=i*w,y=44,last=h-44
    if(i===.335||i===.657){
       const d=g.createLinearGradient(x-22,0,x+21,0)
       for(let [a,c]of [[0,'#54230700'],[.314,'#623b1541'],[.49,'#3d200a76'],[.61,'#fff3b299'],[.7,'#fffbec43'],[1,'#fff1d900']])d.addColorStop(a,c)
       g.fillStyle=d;g.fillRect(x-22,0,43,h);y=0;last=h
    }
    line([[x+j(5),y],[x,last]],1.12,i>.02&&i<.98?faint:light)
 }
 for(let y of [41,48,h-45,h-41])line([[17,y],[w-21,y-j(9)]],1.46,faint)
 for(let k of [0,1,2]){
    const x=338+k*633
    line([[x-248,158],[x-33,158+j(8)],[x+233,155]],2.46,light)
    line([[x-176,164],[x+161,160]],1.336,faint)
    script(['The Hives','New Brunswick','The young Trees'][k],x,136,77)
 }
 function hive(x,y,r,bees=false){
    g.save();g.translate(x,y);g.scale(r,r);g.rotate(j(.059))
    ground(-2,3,99)
    sheet([[-81,1],[-82,-71],[-65,-108],[-36,-127],[0,-137],[42,-122],[63,-109],[76,-88],[86,-12],[78,4]],'#ce9b4e72')
    for(let n=0;n<13;n++){
       const lip=81*Math.sqrt(1-((Math.max(0,n-3))/10)**2)
       const p=-n*10
       g.fillStyle=n%3?'#7b471939':'#f8d88b48'
       g.strokeStyle='#422a1ae5';g.lineWidth=2.76+j(.58)
       g.beginPath();g.ellipse(j(4),p-5,lip+j(2),9,j(.041),0,tau);g.fill();g.stroke()
       g.beginPath();g.moveTo(-lip+23,p-5);g.lineTo(lip-9,p-6);g.lineWidth=1.2;g.stroke()
       for(let k=-3;k<4;k++)line([[k*lip*.266+j(5),p-11],[k*lip*.266-4+j(5),p-3]],1.451,light)
       for(let k=0;k<7;k++)line([[lip-12*(k*.5+1),p-12],[lip-10*k*.6-6,p]],2.23,light)
    }
    sheet([[-16,2],[-16,-12],[-7,-18],[11,-15],[16,-12],[16,1]],ink)
    for(let i=0;i<2;i++)line([[-97,1+i*7],[93,1+i*7]],5-i,ink)
    if(bees){
       for(let n=0;n<17;n++){
          let a=.46+unit()*PI*.728,x=unit()*63+77
          const u=cos(a)*x,v=sin(a)*(-.86*x)-92
          g.beginPath();g.ellipse(u,v,5.7,3.4,n,0,tau);g.fillStyle=ink;g.fill()
          for(let s of [-1,1])line([[u,v],[u+s*4,v-8]],1.56,light)
       }
    }
    g.restore()
 }
 for(let x of [204,475])hive(x,465,1.143,true)
 for(let n=0;n<13;n++){
    let i=n%4,jj=Math.floor(n/4)
    hive(114+i*146+j(6),653+jj*147+j(18),.653+unit()*.064)
 }
 script('13',445,1105,74,light)
 script('empty',465,1154,53,light)


 function house(cx,cy,l,b,storey,tag,which){
   g.save()
   g.translate(cx,cy);g.rotate(j(.046))
   const scale=7.1,x=-l*scale*.5,z=b*scale*.586,right=-x,L=-storey*scale
   const top=L-z*.586
   const barn=which===2,kitchen=which===1
   ground(z*.41,6,right+.54*z)
   const wall=[[x,0],[right,0],[right,L],[x,L]]
   const end=[[right,0],[right+z,-z*.286],[right+z,L-.286*z],[right+z/2,top-z*.133],[right,L]]
   sheet(wall,'#d0a06838',2.521);sheet(end,'#76401c61',2.881)
   for(let y=L+5;y<1;y+=7)line([[x,y],[right,y]],1.461,light,.98)
   for(let n=6;n<z;n+=7)line([[right+n,-n*.286],[right+n,L-n*.286-Math.min(n,z-n)*1.13]],1.965,light)
   sheet([[x-12,L+2],[right+8,L+2],[right+z/2+8,top-z*.133],[x+z/2-13,top-z*.133]],'#84512f9c',2.79)
   for(let n=x;n<right+11;n+=5)line([[n,L],[n+z/2,top-z*.133]],1.43,n%3<.7?faint:ink)
   sketch([[x-14,L+6],[right+6,L+6],[right+z/2+8,top-z*.133],[right+z+7,L-z*.286]])
   if(!barn){
      const u=x+z*.5+15
      sheet([[u,top-3],[u+18,top-4],[u+19,top-40],[u-1,top-42]],'#905e3b',2)
      for(let n=0;n<2;n++)line([[u-4,top-41+n*6],[u+21,top-41+n*6]],3)
   }
   let door=barn?40:18,ht=barn?75:46
   sheet([[-door,-ht],[-door,1],[door+2,0],[door,-ht]],barn?'#906e45':'#422819',3)
   if(barn)for(let s of [-1,1])sketch([[0,0],[door*s,-ht],[0,-ht],[0,0],[door*s,0],[0,-ht]])
   else{
     for(let sign of [-1,1]){
       if(sign===1&&kitchen)continue
       let d=right*.64*sign
       for(let q=0;q<(which===0?2:1);q++){
         let p=-42-43*q
         sheet([[d-11,p],[d+11,p],[d+10,p+28],[d-10,p+28]],'#e2d0a4',2.442)
         line([[d-1,p],[d,p+28]],2)
         for(let n=1;n<3;n++)line([[d-11,p+n*9],[d+10,p+n*9]],1.8)
       }
     }
   }
   script(tag,x-40,-12,47,ink,'right')
   script(l+' by '+b,right+z+43,7,37)
   g.restore()
 }
 house(941,372,20,12,13,'House',0)
 house(934,573,16,12,9,'Kitchen',1)
 house(939,849,36,24,13,'Barn',2)
 house(941,1103,25,19,11,'Shop',3)
 // The rows count easily, but no two grafts are quite alike.
 for(let i=0;i<70;i++){
    const u=1343+(i%7)*83+j(12),v=265+Math.floor(i/7)*97+j(11)
    g.save();g.translate(u,v);g.rotate(j(.237))
    const crown=-58-j(8)
    ground(-2,3,21)
    for(let n=0;n<7;n++){
       let a=PI*n/7
       g.fillStyle=n%3?'#63753256':'#ac944665'
       g.beginPath();g.ellipse(13*cos(a*2),crown+9*sin(a*2),14,10,a,0,tau);g.fill()
    }
    for(let j=0;j<4;j++){
       let s=j%2?-1:1
       line([[1,0],[0,-31],[s*(j<2?13:5),-46],[s*(j<2?21:11),crown-6]],2.9,ink)
    }
    for(let n=0;n<9;n++){
       let a=tau*n/9,u=cos(a)*23,v=crown+sin(a)*18
       g.strokeStyle=n%2?light:ink;g.lineWidth=1.839
       g.beginPath();g.arc(u,v,4+unit()*6,a-1.671,a+1.77);g.stroke()
    }
    line([[5,-3],[7,-37]],1.73,light)
    for(let k of [-25,-22,-19])line([[-6,k],[8,k+2]],2.19,ink)
    g.restore()
 }
 for(let i=0;i<102;i++){
    let u=unit()*w,v=unit()*h
    g.fillStyle='#8f603338';g.beginPath();g.ellipse(u,v,unit()*5,unit()*3,i,0,tau);g.fill()
 }
 fleck(g,w,h,29241)
 g.restore()
}

function oldList(a,base,t){
 const {parent,area}=closeWork(a,base,1,{h:.541,z:.237,down:1.163,fov:56,aspect:1.593})
 const page=inkPlate(parent,0,.002,0,1,1,anOrchardInInk,1944,1234,{side:T.DoubleSide})
 page.geometry=new T.PlaneGeometry(.726,.461,148,39)
 const p=page.geometry.attributes.position
 for(let i=0;i<p.count;i++){
    let u=p.getX(i),b=p.getY(i)
    const d=abs(abs(u)-.118)
    const fold=.0033*Math.exp(-97*d)
    const ripple=.00038*cos(78*u+b*22)+.0005*cos(39*u+b*52)
    const corner=Math.pow(clamp((abs(u)+abs(b)-.497)*11),2)
    p.setXYZ(i,u+.0009*cos(i*5),b+.00053*sin(i*144),.0018+fold+ripple+.011*corner)
 }
 page.geometry.computeVertexNormals()
 page.castShadow=true
 const board=groupAt(parent)
 const oak=surface('raw_plank_wall',0xd2955c)
 for(let n=0;n<3;n++){
    bit(board,cube,oak,0,0,(n-1)*.163,.777,.021,.164)
 }
 for(let s of [-1,1]){
    bit(board,cube,surface('weathered_planks',0x81513a),.31*s,.016,0,.034,.015,.491)
    for(let k of [-1,0,1])nail(board,.31*s,.021,.186*k,.004)
 }
 const shade=softSpot(parent,0,0,1.233,.78,.001,.742)
 const panelShadow=softSpot(parent,0,0,1.131,.892,0,.686)
 const stone=bit(parent,new T.DodecahedronGeometry(1,2),surface('rock_face_03',0x917356),-.093,.066,.049,.081,.035,.064)
 const points=stone.geometry.attributes.position
 for(let k=0;k<points.count;k++){
    const u=points.getX(k),b=points.getY(k),v=points.getZ(k)
    const s=.941+.063*sin(u*9+v*7)*cos(b*9)+.051*sin(v*16+b*12)
    points.setXYZ(k,u*s,b*s,v*s)
 }
 stone.geometry.computeVertexNormals()
 const deskSpot=softSpot(parent,0,0,.29,.24,.031,.871)
 const jug=pressJug(parent)
 jug.set(1,0,.383,0,0,0)
 jug.jug.rotation.y=.679
 const feather=flightFeather(parent)
 feather.position.set(-.438,.007,-.138);feather.rotation.set(1.488,.341,.582,'YXZ')
 feather.scale.setScalar(.895)
 const ink=groupAt(parent,-.461,.001,-.217)
 bit(ink,vessel([[0,0],[.049,0],[.058,.011],[.048,.057],[.028,.068],[.027,.079],[.03,.089],[.022,.09],[.021,.076],[0,.071]],28),0x4c4533,0,0,0,1,1,1,{roughness:.234})
 bit(ink,coinShape,0x24180f,0,.081,0,.022,.007,.022,{roughness:.101})
 softSpot(ink,0,0,.197,.174,.003,.677)
 const hands=[tableArm(parent,'palm',true),tableArm(parent,'palm')]
 const finger=handOnTable(parent,{point:true})
 const other=handOnTable(parent,{point:true,pale:true,far:true,coat:0x74796d})
 const grasp=tableArm(parent,'palm')
 const tip=new V(),elbow=new V(),local=new V()
 let at=-6,lifted=-7,claim=-1,showing=-7,ourX=0,ourZ=0
 let hovered=-8,staying=false
 a.workY=.006
 area('weight',-.093,.069,.049,.107,.092,()=>{
    if(t.stage!==4)return label(optionalCopy('apple'))
    at=time;t.uncovered=1;a.until=time+.861
    impact(133,.233);impact(119,.679)
 },()=>!t.uncovered)
 area('board',0,.027,0,.383,.242,()=>{
    t.uncovered=2;lifted=time;a.until=time+1.023
    rustle(418,.567,.148,.163);impact(137,.799)
    if(!t.sketch){
       t.sketch=true;converse('apInk','apInk2')
    }
 },()=>t.uncovered===1)
 function sayHere(list){
    const line=list[0]
    if(!recentlySaid(line,14))converse(...list)
 }
 for(let i of [0,1,2])area('claim'+i,(i-1)*.239,.006,0,.119,.222,(p)=>{
    claim=i;showing=time
    ourX=clamp(p.x,(i-1)*.239-.103,(i-1)*.239+.103)
    ourZ=clamp(p.z,-.192,.175)
    rustle(1813,.184,.053)
    if(i===1){
       if(t.askedWall)sayHere(['apKeep'])
       else{t.askedWall=true;sayHere(['apWall','apWall2'])}
       return
    }
    if(!i){
       if(t.bees)return sayHere(['apSwarm','apSwarm2'])
       t.bees=true;sayHere(['apHouse'])
    }else if(t.complete)sayHere(['apYears','apYears2'])
    else if(!t.bees)sayHere(['apSmall','apPoint'])
    else{
       t.trees=true
       resolve('apple','She asked how many years a man has to wait for an apple. I’ll tell Violet about the people whose trees the British destroyed.','feed')
       converse('apTrees','apAsk','apWhom','apReply','apLast')
       a.leave(5.196)
    }
 },()=>t.uncovered===2)
 a.part('jug',jug.jug,.103,()=>sayHere([t.complete?'apExtra':'apClaimStart']),()=>t.stage===4,.096)
 a.onStart=()=>{
    if(t.stage!==4)label(optionalCopy('apple'))
    else if(!t.uncovered&&!recentlySaid('apGo',9))converse('apGo')
 }
 a.onEnd=()=>{
    claim=-1;at=lifted=showing=-8;staying=false
    a.update(0)
 }
 a.newFocus=()=>{hovered=time}
 let cursor=new V()
 a.update=dt=>{
    const rise=t.uncovered?clamp((time-at)/.841):0
    const moved=smooth((rise-.254)/.518)
    const removed=t.uncovered===2?clamp((time-lifted)/.994):0
    const shift=smooth((removed-.244)/.521)
    const lift=Math.pow(sin(PI*shift),1.3)
    stone.position.set(-.093+.647*moved,.066-.03*moved+.13*sin(PI*moved),.049+.207*moved)
    stone.rotation.y=.361*moved
    deskSpot.position.set(stone.position.x,moved<.3?.031:.003,stone.position.z)
    deskSpot.material.opacity=.873*(1-.902*sin(moved*PI))
    board.position.set(.026*shift,.021-.009*shift+.171*lift,-.497*shift)
    board.rotation.x=lift*.339
    panelShadow.position.z=board.position.z
    panelShadow.material.opacity=.693-.481*lift
    shade.material.opacity=.628*shift
    jug.jug.visible=t.stage===4
    jug.jug.position.set(.471,.003,-.094)
    if(rise>0&&rise<1){
       let reach=smooth(rise/.273)*smooth((1-rise)/.254)
       tip.copy(stone.position);tip.y+=.022
       elbow.set(.428,.22,.726)
       tip.lerp(cursor.set(.178,.148,.462),1-reach);tip.y+=.051*sin(PI*reach)
       grasp.show(tip,-.414,.436-.63*moved,1.522,elbow,local.set(.013,.021,-.04))
    }else grasp.off()
    for(let j=0;j<2;j++){
       const s=j?1:-1
       if(removed<=0||removed>=1){hands[j].off();continue}
       const amount=smooth(removed/.248)*smooth((1-removed)/.271)
       tip.set(s*.298,.019,.197).applyQuaternion(board.quaternion).add(board.position)
       elbow.set(s*.451,.212,.793)
       tip.lerp(cursor.set(s*.304,.158,.463-.127*shift),1-amount);tip.y+=.051*sin(amount*PI)
       hands[j].show(tip,-.446+lift*.273,s*.164,1.548*s,elbow,local.set(.009,.016,-.016))
    }
    const age=time-showing
    const touch=age<.863&&claim!==-1
    staying=!!(a===activity&&(abs(a.hand.x)>.044||abs(a.hand.y)>.061)&&a.hover?.name.startsWith('claim')&&time-hovered>.327&&time>a.until&&age>2.193&&!a.endAt)
    const active=touch||staying
    if(active){
       if(touch)cursor.set(ourX,.012,ourZ)
       else cursor.set(clamp(a.pointer.x,-.338,.338),.015,clamp(a.pointer.z,-.208,.208))
    }
    finger.indicate(active?cursor:null)
    if((voiceId==='apInk2'||voiceId==='apWall2'||voiceId==='apTrees'||voiceId==='apSmall'||voiceId==='apSwarm2')&&time<until&&a===activity&&age>1.218&&(!a.endAt||time<a.endAt-.373)){
       const n=voiceId==='apTrees'||voiceId==='apSmall'?2:voiceId==='apSwarm2'?0:1
       other.indicate(tip.set((n-1)*.241+.046*sin(time*3),.021,n===1?.047:-.071+.018*sin(time*3)),.147)
    }else other.indicate(null,.147)
    a.status=''
 }
 a.hint=()=>!t.uncovered?'Lift the stone first.':t.uncovered===1?'Lift the board.':t.bees?'Look at the young trees on the right.':'Look closely at the hives on the left.'
}
