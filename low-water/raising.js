// The timbers hang in a sling over a temporary crosspiece. The ratchet
// holds at each tooth. Turn as long as you want or take it a tooth at a time.
function ropeLength(root,radius=.014,dye=oldHemp){
 const o=bit(root,new T.CylinderGeometry(1,1,1,9),dye,0,0,0,radius,1,radius)
 const a=new V()
 return (start,end)=>{
    a.copy(end).sub(start)
    o.scale.y=a.length()
    o.quaternion.setFromUnitVectors(up,a.normalize())
    o.position.addVectors(start,end).multiplyScalar(.5)
    return o
 }
}

function stairPurchase(root,fall){
 const support=groupAt(root)
 const red=paintedPlank(0xd29358),down=paintedPlank(0x956334)
 const black=new T.MeshStandardMaterial({color:0x543627,metalness:.32,roughness:.61})
 const iron=new T.MeshStandardMaterial({color:0x755340,metalness:.592,roughness:.493})
 const boss=new T.MeshStandardMaterial({color:0xae9270,metalness:.407,roughness:.416})
 const tan=paintedPlank(0xe6b776)
 const H=1.081,v=.138,R=.202
 const axis=-1.272
 const barrel=groupAt(root,axis,H,v)
 const xroll=(holder,shape,mat,x,y,z,r,w=r,d=r)=>{
   const child=bit(holder,shape,mat,x,y,z,r,w,d)
   child.rotation.z=HALF
   return child
 }
 bit(support,cube,down,-1.381,1.978,v,.124,3.961,.172)
 bit(support,cube,red,-1.154,.673,v,.068,1.346,.146)
 bit(support,cube,down,-1.23,.068,v,.541,.123,.63)
 for(let s of [-1,1]){
   threadLine(support,-1.154,.518,v,-1.154,.07,v+s*.281,.041,down)
   bit(support,cube,red,-1.081,.947,v+s*.128,.193,.085,.071)
   bit(support,cube,iron,-1.146,1.108,v+s*.119,.043,.338,.037)
   xroll(support,coinShape,black,-1.091,H+.054+s*.124,v,.016,.098)
 }
 // Pin and rotating drum. The sheave is clear of the top tread.
 xroll(barrel,coinShape,black,.024,0,0,.039,.512)
 xroll(barrel,coinShape,red,.006,0,0,.067,.127)
 const fibre=new T.TorusGeometry(.072,.0092,7,31)
 for(let j=-3;j<=3;j++)bit(barrel,fibre,j%3?oldHemp:darkerHemp,.004+.0181*j,0,0,1,1,1).rotation.y=HALF
 for(let s of [-1,1]){
   xroll(barrel,coinShape,down,.004+.074*s,0,0,.122,.019)
   xroll(barrel,coinShape,black,.004+.086*s,0,0,.083,.015)
 }
 xroll(barrel,coinShape,iron,.181,0,0,.124,.049)
 for(let i=0;i<14;i++){
   const theta=i*tau/14
   const u=cos(theta),w=sin(theta)
   bit(barrel,cube,black,.181,.123*u,.123*w,.047,.037,.041).rotation.x=theta+.397
   if(i%2===0)xroll(barrel,coinShape,boss,.202,.103*u,.103*w,.009,.012)
 }
 xroll(barrel,coinShape,black,.222,0,0,.048,.048)
 bit(barrel,cube,iron,.254,R*.456,0,.024,.263,.047)
 bit(barrel,cube,boss,.254,R*.456,-.022,.021,.176,.005)
 xroll(barrel,coinShape,black,.26,0,0,.021,.041)
 xroll(barrel,coinShape,iron,.349,R,0,.016,.179)
 xroll(barrel,coinShape,tan,.353,R,0,.029,.119)
 for(let p of [.286,.423])xroll(barrel,coinShape,black,p,R,0,.036,.016)
 const pawl=groupAt(root,axis+.182,H+.196,v-.122)
 bit(pawl,cube,black,0,-.039,.038,.041,.034,.132).rotation.x=.714
 xroll(pawl,coinShape,boss,0,0,0,.013,.052)
 xroll(support,coinShape,iron,axis+.133,H+.196,v-.122,.019,.101)
 // Both cheeks are lifted at once. Hauling the centre would leave
 // the rope across his face when he went up the steps.
 const lift=3.747
 bit(support,cube,down,-2.888,lift+.019,v,.102,.381,.162)
 bit(support,cube,red,-2.011,lift+.184,v,2.169,.136,.183)
 for(let x of [-2.888,-1.935,-1.381]){
    bit(support,cube,black,x,lift+.171,v,.054,.171,.194)
    for(let i of [0,1])bit(support,cube,boss,x,lift+.14+.078*i,v+.099,.022,.018,.013)
 }
 const ropes=[]
 const roller=new T.TorusGeometry(.074,.011,7,18,HALF)
 for(let i of [-1,1]){
    const end=i===1?-1.537:-2.631,z=v+i*.046
    const axisX=-1.188
    for(let u of [axisX,end]){
       for(let s of [-1,1]){
          bit(support,cube,down,u,lift+.087,z+s*.029,.079,.263,.019)
          bit(support,coinShape,red,u,lift,z+s*.029,.077,.019,.077).rotation.x=HALF
       }
       bit(support,coinShape,iron,u,lift,z,.065,.081,.065).rotation.x=HALF
       bit(support,coinShape,boss,u,lift,z,.015,.091,.015).rotation.x=HALF
       bit(support,roller,oldHemp,u,lift,z,1,1,1).rotation.z=u===axisX?0:HALF
    }
    threadLine(support,axisX,lift+.074,z,end,lift+.074,z,.011,oldHemp)
    threadLine(support,axisX+.074,lift,z,-1.271,H+.038*i,v+.063,.012,oldHemp)
    ropes.push({side:i,start:new V(end-.074,lift,z),line:ropeLength(root,.012)})
 }
 const tether=new V()
 for(let s of [-1,1]){
    for(let j=0;j<3;j++){
       bit(fall,tarLine,j===1?darkerHemp:oldHemp,s*(.514+j*.019),.015,.117,.198,.113,.144).rotation.y=HALF
    }
 }
 for(let g of [support,barrel])for(let m of [red,down,black,iron,boss,tan,darkerHemp,oldHemp])joinByMaterial(g,m)
 const hand=groupAt(root),cuff=makeFist(hand)
 hand.visible=false
 const grip=new V(),elbow=new V(),tip=new V()
 let under=false,pullUntil=0,last=-1,lastCreak=0,arm=0
 const winding=()=>arm>.036
 const reset=()=>{under=false;arm=0;last=-1;pullUntil=0;hand.visible=false}
 const closeTo=()=>hypot(x-bareHouse.a+1.062,z-bareHouse.b-v)<1.687&&x-bareHouse.a> -1.5
 function turn(p){
    if(!closeTo()||p.turn===2)return
    p.turn=1
    under=true;pullUntil=time+.394
 }
 function pose(dt,p,active){
    let n=p.turn===2?1:p.taken||0
    if(under&&(!active||!closeTo()||n===1))under=false
    const crank=under&&(time<pullUntil||keys.KeyE||holding)
    if(!crank)under=false
    if(crank){
       // Take up the handle before applying force to the drum.
       n=p.taken=clamp(n+dt*.296*smooth((arm-.38)/.57))
       const tooth=Math.floor(n*33)
       if(tooth!==last){
          cue('iron',.035+.022*(tooth%4===0),.185,.732+.063*(tooth%3))
          last=tooth
       }
       if(time>lastCreak){
          lastCreak=time+.713
          cue('creak',.101,-.127,.681+.11*sin(n*11))
       }
    }
    arm=clamp(arm+dt*(crank?3.332:-3.169))
    const angle=.716+n*tau*(33/14)
    barrel.rotation.x=angle
    pawl.rotation.x=crank?-.336*(n*33%1):0
    hand.visible=arm>.006
    if(hand.visible){
       const lean=smooth(arm/.921)
       const position=C.position
       position.x+=(bareHouse.a+axis+.812-position.x)*lean
       position.y+=(bareHouse.y+H+.342-position.y)*lean
       position.z+=(bareHouse.b+v+.115-position.z)*lean
       grip.set(axis+.355,H+R*cos(angle),v+R*sin(angle))
       hand.position.set(.19,-.465,-.19).applyAxisAngle(up,yaw).add(C.position).sub(root.position).lerp(grip,smooth(arm))
       hand.rotation.set(.134,.083,-1.462+.141*sin(angle-.24))
       elbow.set(.312,-.62,.161).applyAxisAngle(up,yaw).add(C.position).sub(root.position)
       propHand(hand,cuff,elbow,.462)
    }
    return n
 }
 function sling(){
    for(const {side,start,line} of ropes){
       tether.set(.532*side,.133,.117).applyQuaternion(fall.quaternion).add(fall.position)
       line(start,tether)
    }
 }
 function offer(p){
    if(!closeTo())return
    const use=()=>turn(p)
    reach(bareHouse.a+axis+.282,bareHouse.y+H,bareHouse.b+v,.253,use)
    tip.set(0,R,0).applyQuaternion(barrel.quaternion).add(barrel.position)
    reach(bareHouse.a+axis+.375,bareHouse.y+tip.y,bareHouse.b+tip.z,.126,use)
 }
 return {sling,pose,offer,winding,reset}
}
