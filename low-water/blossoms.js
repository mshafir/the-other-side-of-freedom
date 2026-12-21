// The colour garden behind Mrs. Van Dyke's is visible from the road in
// the bundles hanging from her eaves. One of these heads is the pattern
// for what she asks Boston to find when talking to her.
const pickingBlooms=(()=>{
 const {at,contact,sayOnce}=shopYards
 const stall=at(116.26,80.77,.523,-1),bench=stall.root,mrs=locals.mrs
 const rack=at(124.4,79.59,.998,-1),line=rack.root
 const ochre=[0xb64c09,0xf56f04,0xffa217,0xffc629,0xe97105,0xffbd34]
 const sap=[0x5e7030,0x658431,0x556833,0x7d8b42,0x839338]
 function blossom(){
    const flower=groupAt(bench)
    const {bud,end}=stillLife(flower)
    function pt(angle,d,h,w){
      return [sin(angle)*d+cos(angle)*w,h,cos(angle)*d-sin(angle)*w]
    }
    // Separate ruffled ray florets. The ribs darken on the way in to the
    // calyx. Share the indexed mesh between picked and unpicked heads.
    const petals=new T.BufferGeometry(),position=[],color=[],idx=[],tone=new T.Color(),tipColor=new T.Color(0xffd259)
    for(let k=0;k<95;k++){
       const a=k*2.39996,f=Math.sqrt(k/95),n=6
       const h=.032-.014*f*f+.004*sin(a*8)
       const r=.039*f,w=.0038+.0044*f
       for(let j=0;j<5;j++)for(let i=0;i<=n;i++){
           const u=i/n,t=j/4,v=2*u-1,fold=sin(PI*u*3)
           const breadth=.62+.38*sin(PI*t*.76)
           const b=.44*t+.56*t*t
           const l=r*(.31+.69*b)+.0022*b*(1-v*v)+.0015*t*fold
           const m=w*v*breadth+.0027*sin(a*3)*t
           const elevation=h*t-.008*(1-t)+.0031*sin(t*PI)+.0041*v*v*t+.0019*fold*b
           const off=position.length/3
           position.push(...pt(a,l,elevation,m))
           tone.setHex(ochre[1+(k%4)]).lerp(tipColor,.028+.217*t*t)
           const shade=.287+.814*t+.093*fold+.067*cos(3*a)
           color.push(tone.r*shade,tone.g*shade,tone.b*shade)
           if(i&&j)idx.push(off-1,off-n-1,off,off-n-2,off-n-1,off-1)
       }
    }
    petals.setIndex(idx)
    petals.setAttribute('position',new T.Float32BufferAttribute(position,3))
    petals.setAttribute('color',new T.Float32BufferAttribute(color,3))
    petals.computeVertexNormals()
    const core=mesh(petals,new T.MeshStandardMaterial({vertexColors:true,roughness:.834,side:T.DoubleSide}),flower)
    core.receiveShadow=true
    bud(0,-.002,0,.0157,.018,.0157,0x7e8515,8)
    end()
    return flower
 }
 const bloom=blossom()
 bench.remove(bloom)
 const findHead=(parent,u,h,v,k)=>{
    const obj=bloom.clone()
    parent.add(obj)
    obj.position.set(u,h,v)
    obj.rotation.set(.28+.351*cos(k),k,.259*sin(k*4),'YXZ')
    obj.scale.setScalar(.882+.106*sin(k*1.13))
    return obj
 }
 const sprigs=groupAt(bench,-.584,.032,.011)
 const carry=[]
 const leaves=stillLife(sprigs)
 // Taper of each blade and the little teeth down the edge.
 function leaflets(p,a,r,col,light){
    const u=sin(a),v=cos(a)
    const pts=(d,w,y)=>[p[0]+d*u+w*v,p[1]+y,p[2]+d*v-w*u]
    function half(i,s){
       const t=i/13
       const y=(.028-.011*v)*sin(t*PI)-.005*t
       return pts(t*r,.0094*s*Math.pow(Math.max(.0001,sin((t+.017)*PI)),.666)*(i%2?.861:1.149),
               y-(.003*abs(s)-s*.003*u)*sin(t*PI))
    }
    for(let i=0;i<13;i++)for(let sign of [-1,1]){
       const m=half(i,0),d=half(i,sign),l=half(i+1,0),n=half(i+1,sign)
       const shade=light*(.853+.18*sign+.21*i/13+.023*sin(a*32.77+i*.81))
       leaves.tri(m,l,d,col,shade);leaves.tri(l,n,d,col,shade*.933)
    }
 }
 for(let k=0;k<16;k++){
    const angle=k*2.399,dx=.092*Math.sqrt(k/16)*cos(angle),dz=.153*Math.sqrt(k/16)*sin(angle)
    const start=[-.347+dx*.411,.025+.026*cos(15*k),dz*.281]
    const h=.076+.048*sin(k*1.7),tip=[.159+dx,h,dz]
    threadLine(sprigs,...start,...tip,.0027,sap[k%4])
    for(let i=0;i<17;i++){
       const t=i/21
       const p=start.map((n,b)=>n+t*(tip[b]-n))
       leaflets(p,k*2.316+i*2.43,.096-t*.042,sap[(i+k)%5],.68+t*.681)
    }
    const obj=findHead(sprigs,...tip,k)
    carry.push(obj)
 }
 leaves.end()
 for(let j=0;j<3;j++)loopAt(sprigs,-.194+j*.006,.047,.004,.062,.0034,0x9d7245).rotation.z=HALF
 joinGoods(sprigs)
 softSpot(bench,-.637,0,.979,.621,.009)
 const parts=groupAt(bench)
 // Small blue-edged bowls, stoneware mortar, worn wooden pestle.
 const cream=new T.MeshStandardMaterial({map:texture('worn_plaster_wallDiffuse'),color:0xe5dfc5,roughness:.373,side:T.DoubleSide})
 const blue=new T.MeshStandardMaterial({color:0x284565,roughness:.287,side:T.DoubleSide})
 const bowl=vessel([[0,0],[.057,0],[.06,.01],[.06,.019],[.087,.026],[.112,.068],[.124,.107],[.115,.108],[.103,.066],[.089,.047],[.046,.027],[0,.027]],47)
 const border=new T.CylinderGeometry(1,.995,1,40,1,true)
 const bowls=groupAt(bench,.381,.011,.048)
 for(let k=0;k<3;k++){
    const item=groupAt(bowls,.007*sin(k),k*.037,.004*cos(k))
    bit(item,bowl,cream,0,0,0,1,1,1)
    bit(item,border,blue,0,.107,0,.125,.006,.125)
    for(let sz of [.115,.1])loopAt(item,0,sz===.1?.059:.105,0,sz,.0028,0x2d466b)
    item.rotation.x=.062*cos(k*3.122)
 }
 softSpot(bench,.38,.035,.38,.35,.009)
 const mortar=groupAt(bench,-.012,.012,-.021)
 const ware=vessel([[0,0],[.111,0],[.128,.006],[.129,.027],[.107,.042],[.099,.056],[.111,.099],[.137,.178],[.151,.188],[.151,.207],[.138,.211],[.126,.205],[.101,.121],[.071,.076],[.037,.062],[0,.061]],57)
 bit(mortar,ware,cream,0,0,0,1,1,1)
 for(let x of [-1,1]){
    bit(mortar,knobShape,cream,x*.127,.143,0,.043,.036,.059)
 }
 for(let y of [.032,.168,.158,.094])loopAt(mortar,0,y,0,y<.04?.122:y<.1?.109:y>.16?.133:.13,.0029,0x375676)
 const pestle=groupAt(mortar,.061,.104,0)
 const wood=paintedPlank(0xbb8c56)
 bit(pestle,vessel([[0,-.05],[.032,-.035],[.046,-.009],[.043,.037],[.031,.089],[.022,.163],[.019,.212],[.024,.306],[.029,.311],[.026,.33],[0,.334]]),wood,0,0,0,1,1,1)
 pestle.rotation.z=-.384
 softSpot(bench,-.01,0,.445,.434,.006)
 for(let j=0;j<4;j++)findHead(mortar,.037*cos(j*2.391),.098+.019*sin(2*j),.044*sin(j*2.391),j)
 const neck=vessel([[0,.002],[.047,0],[.057,.009],[.059,.025],[.058,.154],[.055,.176],[.032,.195],[.021,.219],[.021,.252],[.026,.257],[.025,.269],[.013,.272],[0,.271]],29)
 for(let k=0;k<7;k++){
    const o=groupAt(parts,.791+.154*cos(k*2.42),.012,.154*sin(k*2.42))
    if(k===0)o.position.set(.799,.012,0)
    o.scale.setScalar(.763+.172*cos(k*5)+.129*(k===2))
    bit(o,neck,[0x274a3f,0x553616,0x28545a][k%3],0,0,0,1,1,1,{roughness:.172,metalness:.219,normalMap:texture('old_planks_02nor_gl'),normalScale:new T.Vector2(.037,.037)})
    bit(o,coinShape,0x906638,0,.284,0,.019,.043,.019)
    loopAt(o,0,.259,0,.021,.007,0x745636)
    softSpot(o,0,0,.215,.19,-.005)
 }
 // Tie the drying stalks at the smaller end. The string crosses high
 // overhead so it leaves the window and the entrance free.
 const bunches=[]
 const branch=groupAt(line,0,0,0)
 const total=()=>journey.seen.sprigs===journey.day+1
 const wantsHelp=()=>!total()&&(squall.value.y>.04||squall.value.z>.112||squall.value.w>23&&squall.value.w<43)
 const high=new V(1.755,.836,-1.592)
 const near=new V()
 const rest=()=>branch.position.copy(total()?high:near)
 function bunch(base,u,h,v,type,k,r){
    const spray=groupAt(base,u,h,v)
    const plants=leavesByType[type].clone()
    spray.add(plants)
    plants.rotation.z=PI
    plants.scale.set(r,r*1.276,r)
    for(let j=1;j<4;j++)loopAt(spray,0,-.002*j,0,.067*r,.006,0x885135)
    spoolCable(spray,[[.065*r,0,0],[.095*r,.038,0],[0,.068,0],[0,base===branch?.176:.231+.105*cos(k*51),0]],.005,bindingHemp)
    bunches.push(spray)
    return spray
 }
 for(let k=0;k<4;k++){
   const u=-.753+.498*k
   bunch(branch,u,.025,.107,['sun','gold','sun','scarlet'][k],k,.573)
 }
 for(let k=0;k<4;k++){
    const u=-.888+.474*k
    const l=bunch(bench,u,1.731+.125*sin(k*2.2),-.018,k%2?'sun':'gold',k,.584)
    threadLine(bench,u,l.position.y+.21,-.017,u,2.722,-.017,.0031,0x947248)
 }
 // Garden cuttings can all go in at once with the hazel rod.
 const poleM=paintedPlank(0xab7544)
 const iron=new T.MeshStandardMaterial({color:0x785134,roughness:.63,metalness:.354})
 threadLine(branch,-.967,.212,.107,.967,.212,.107,.021,poleM)
 for(let s of [-1,1]){
    const a=s*.89
    spoolCable(line,[[a,-.07,.031],[a,.049,.031],[a,.23,.031],[a,.216,.074],[a,.171,.081],[a,.17,.124],[a,.195,.16],[a,.262,.16]],.014,iron)
    bit(line,coinShape,iron,a,.123,.01,.019,.268,.019)
    for(let i=0;i<3;i++)loopAt(branch,s*(.957-.013*i),.212,.107,.021,.005,0x72532d).rotation.z=HALF
    const b=a+high.x,f=high.z+.107,h=high.y+.212
    const suspend=groupAt(line,b,h,f)
    threadLine(suspend,0,.213,-.12,0,1.358,-.12,.015,bindingHemp)
    bit(suspend,cube,poleM,0,1.355,-.12,.136,.111,.174)
    spoolCable(suspend,[[0,.328,-.12],[0,.181,-.12],[0,.046,-.091],[0,-.026,-.048],[0,-.036,.016],[0,-.012,.067],[0,.09,.078]],.014,iron)
    for(let k=0;k<8;k++)loopAt(suspend,0,.18+.013*k,-.12,.019,.007,0xa58a56)
    loopAt(suspend,0,.315,-.12,.028,.008,iron).rotation.z=HALF
 }
 threadLine(line,high.x-.966,high.y+1.565,high.z-.014,high.x+.966,high.y+1.565,high.z-.014,.037,poleM)
 let tap=-20
 const touch=()=>{
    tap=time
    note(1453,1391,.163,.048)
    note(2282,2249,.094,.029,.021)
    sayOnce('leafBlue',mrs,['leafBlue'])
 }
 rack.tick=()=>{
   if(activity?.kind!=='gather')rest()
 }
 stall.tick=()=>{
   const t=time-tap,w=smooth(1-t)
   bowls.rotation.z=sin(22*t)*.051*w
   pestle.rotation.z=-.384+.066*w*sin(t*13.5)
   for(const [k,b]of bunches.entries()){
      b.rotation.x=(.036+.091*squall.value.y)*sin(time*1.694+k*1.33)
      b.rotation.z=.031*cos(time*1.734+k*.833)
   }
 }
 contact(stall,bowls,0,.149,.021,.196,touch)
 contact(stall,mortar,0,.219,.041,.217,touch)
 function flowers(a){
    const ready=carry.map((o,k)=>({o,k,p:o.position.clone(),q:o.quaternion.clone(),h:o.position.y}))
    const pick=ready.sort((x,y)=>y.h-x.h).slice(0,3)
    let one=null,when=-2
    a.focus=[-.351,.131,.037,.366,.557,.061]
    a.hint='Pick one of the bright heads. Space steps away.'
    a.begin=()=>a.tell('leafLine')
    a.spots=()=>pick.filter(h=>!h.done).map(h=>[h.k,localPoint(h.o,0,.021,0),.219])
    a.choose=k=>{
       if(one||a.back)return
       one=pick.find(m=>m.k===k)
       if(!one)return
       a.locked=true
       when=time;rustle(1134,.273,.118)
    }
    a.advance=dt=>{
       if(!one)return
       const t=time-when,s=smooth((t-.283)*1.946),back=smooth((t-1.694)*1.579)
       const v=smooth(t*3.3)*(1-smooth((t-2.26)*2.773))*a.weight
       const p=localPoint(sprigs,...one.p.toArray())
       const near=fromEyes(-.043+.008*sin(t*3.03),-.021-.009*sin(t*6),-.212)
       const pot=localPoint(mortar,-.037,.314,.012)
       const glance=(smooth((t-1.215)*1.468)-smooth((t-2.257)*2.1))
       a.focus[0]=-.351+.216*glance;a.focus[3]=.366+.131*glance
       const q=p.lerp(near,s).lerp(pot,back)
       q.y+=.078*sin(PI*s)+.047*sin(PI*back)
       if(s>0){
          if(!one.done){
            one.done=true
            rustle(1574,.152,.145)
            if(!journey.comments.leafSmell)a.tell('leafSmell','leafPick')
          }
          const held=q.clone()
          const drop=clamp((t-2.284)*4.81)
          held.y-=drop*drop*(.169-.013*one.n)
          one.o.position.copy(sprigs.worldToLocal(held))
          one.o.rotation.z=.373*sin(s*PI)-.76*s-.227*smooth((t-.8)*1.16)
          one.o.rotation.x=(.367*cos(t*5.7)+.336)*s
       }
       const stem=new V(.011,.031,.008).applyQuaternion(C.quaternion)
       fingertipsAt(a,q.addScaledVector(stem,-s),true,v,.17*s)
       if(t>2.763){
          leftPull.visible=false
          if(pick.every(e=>e.done))a.putBack()
          one=null;a.locked=false
       }
    }
    a.finish=()=>{for(const item of ready){item.o.position.copy(item.p);item.o.quaternion.copy(item.q)}}
    pick.forEach((m,n)=>m.n=n)
 }
 const pick=()=>leanOver(stall,mrs,'florets',flowers)
 contact(stall,sprigs,.111,.103,.04,.219,pick)
 contact(stall,sprigs,-.183,.08,.027,.176,pick)
 const grips=[-1,1].map(sign=>{
    const fist=groupAt(branch)
    fist.scale.x=sign;fist.visible=false
    return {sign,fist,cuff:makeFist(fist)}
 })
 function carryLine(a){
    let start=-1,placed=-1,nearSide=0,brush=false
    const ready=new V(1.796,.95,.27)
    const highAt=s=>localPoint(line,high.x+s,high.y+.268,high.z+.102)
    const post=highAt(0)
    const slant=new T.Vector3()
    a.focus=[.014,.152,.069,.831,.885,.007]
    a.hint='Lift the rod of flowers. Hang it on either hook under the eaves.'
    a.begin=()=>a.tell('sagHook')
    a.spots=()=>start<0?[-.721,0,.721].flatMap(k=>[
       ['lift',localPoint(branch,k*.903,.213,.092),.346],
       ['lift',localPoint(branch,k,-.083,.049),.294]
    ]):[-.89,0,.89].map((k,i)=>[i,highAt(k),.269])
    a.choose=k=>{
       if(a.back||a.locked)return
       if(start<0){
          start=time
          rustle(1471,.249,.158,.28)
       }else{
          nearSide=k-1;placed=time
          rustle(925,.228,.117,.08)
       }
       a.locked=true
    }
    a.advance=dt=>{
       if(start<0)return
       const t=time-start
       const at=placed<0?-1:time-placed
       const hold=smooth(t/.384)*(1-smooth((at-.691)/.32))*a.weight
       if(!brush&&t>.665){
          brush=true
          note(241,156,.127,.052)
          if(!listening())a.tell('sagRight')
       }
       const pull=smooth((t-.319)/.509),pass=smooth((t-.58)/1.361)
       branch.position.copy(ready).multiplyScalar(pass)
       const rise=.328*pull*(1-pass)
       branch.position.y+=rise+.244*sin(pass*PI)
       branch.position.z+=.46*pull*(1-pass)+.266*sin(pass*PI)
       const putting=smooth(at/.753)
       const twist=sin(pass*PI)*(1-putting)
       const q=slant.copy(post).project(C)
       const lean=clamp((a.hand.x-q.x)*1.574,-1,1)*pass*(1-putting)
       branch.position.x+=.294*lean
       branch.position.y+=.17*pass*(1-putting)*a.hand.y+.136*sin(putting*PI)
       branch.position.lerp(high,putting)
       branch.rotation.y=-.21*twist+.183*lean+.166*nearSide*sin(PI*putting)
       branch.rotation.z=.041*twist-.108*lean+.085*nearSide*sin(putting*PI)
       const U=branch.position
       const swing=.19*sin(3.68*PI*pass)+.133*sin(4*PI*putting)
       for(let [i,b]of bunches.slice(0,4).entries()){
          b.rotation.z+=swing*(.887+.171*cos(i*4))
          b.rotation.x+=twist*.237
       }
       const release=smooth((at-.728)/.58)
       a.focus[0]=.014+(1.755-.014)*pass
       a.focus[1]=.152+rise+.188*sin(pass*PI)+.982*pass-.225*putting
       a.focus[2]=U.z+.069-.117*pass
       a.focus[3]=.831-.483*pass+.292*release
       a.focus[4]=.885+1.711*pass-.625*release
       if(pass===1&&at<0&&!a.back){
          a.locked=false
          if(t>5.6&&!listening())a.tell('sagOut')
       }
       for(const {sign:s,fist,cuff} of grips){
          if(!(fist.visible=hold>.006))continue
          const out=branch.worldToLocal(fromEyes(.417*s,-.467,-.162))
          const elbow=branch.worldToLocal(fromEyes(.386*s,-.336,.027))
          fist.position.lerpVectors(out,new V(s*.418,.212,.107),hold)
          fist.rotation.set(-.438+.223*pass-.437*putting,0,-s*HALF,'XYZ')
          const axis=elbow.sub(fist.position).applyQuaternion(fist.quaternion.clone().invert())
          axis.x*=s
          axis.sub(cuff.position)
          cuff.quaternion.setFromUnitVectors(up,axis.clone().normalize())
          cuff.scale.y=clamp((axis.length()+.058)/.488,.713,3.46)
       }
       if(placed>=0){
          if(at>.632&&!a.ring){
             a.ring=true
             note(387,264,.164,.04)
             note(1137,1388,.146,.031,.077)
             rustle(1122,.579,.174)
             journey.seen.sprigs=journey.day+1
             if(!a.tell('sagDone','sagWho','sagSon'))a.tell('sagTake')
          }
          if(at>1.392)a.putBack()
       }
    }
    a.finish=()=>{
       for(const g of grips)g.fist.visible=false
       branch.rotation.set(0,0,0)
       rest()
    }
 }
 function harvest(){
    rustle(1261,.317,.13)
    if(wantsHelp()&&dist(mrs.x,mrs.z)<13.242)return leanOver(rack,mrs,'gather',carryLine)
    if(total())sayOnce('sagTake',mrs,['sagTake'])
    else if(!sayOnce('leafLine',mrs,['leafLine']))sayOnce('sagLie',mrs,['sagLie'])
 }
 for(let side of [-1,0,1])contact(rack,branch,side*.642,-.054,.092,.423,harvest,2.877)
 return {stall,bench,sprigs,carry,mortar,bowls,line,branch,high,bunches,wantsHelp,total}
})()
