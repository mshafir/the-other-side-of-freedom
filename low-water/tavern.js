
// The Crooked Crown. Everything on the table stays in room space, whether
// seen from the stairs, the seated player's view, or the other side of the bar.
const pegX=-2.886+.462*2.588*3/5
function publicDoor(scene,a,b,board,skirting){
  // This inn has a shallow outer porch. Set its shadowed threshold back
  // behind the leaf so daylight remains visible as the door turns.
  const hinge=scene.userData.swing=groupAt(scene,a-.747,0,b-.133)
  for(let s of [-1,1])board(a+.817*s,1.134,b,.133,2.368,.321,skirting)
  board(a,2.324,b,1.911,.153,.34,skirting)
  board(a,.007,b-.179,1.62,.036,.568,0x6c4529)
  const wood=timber('weathered_planks',0x886243,false)
  for(let k=0;k<7;k++){
     const o=bit(hinge,cube,wood,.107+k*.214,1.13,.116,.212,2.26,.144)
     o.rotation.z=sin(k)*.00092
  }
  for(let h of [.48,1.75]){
     bit(hinge,cube,wood,.744,h,.031,1.486,.108,.048)
     bit(hinge,cube,ironTone,.415,h,0,.823,.063,.021)
     for(let i=0;i<5;i++)bit(hinge,knobShape,ironTone,.094+i*.15,h,-.014,.013,.012,.012)
  }
  bit(hinge,cube,ironTone,1.299,1.06,.026,.071,.249,.043)
  bit(hinge,knobShape,fireBrass,1.299,1.041,-.012,.051,.053,.047)
  // The opening is bright above the porch rail, dimmer on the boards.
  const view=painted((g,w,h)=>{
     let grad=g.createLinearGradient(0,0,0,h)
     for(let [n,c] of [[0,'#fff7d9'],[.4,'#ffeab3'],[.69,'#ccb581'],[1,'#806348']])grad.addColorStop(n,c)
     g.fillStyle=grad;g.fillRect(0,0,w,h)
     for(let k=0;k<720;k++){
        const x=grainAt(19,k)*w,y=grainAt(18,k)*112+81-43*cos(x*.026)
        g.fillStyle=['#69703440','#c0aa2733','#c8ae633b'][k%3]
        g.beginPath();g.arc(x,y,2+grainAt(14,k)*17,0,tau);g.fill()
     }
     g.fillStyle='#5f473119'
     for(let i=0;i<8;i++)g.fillRect(0,h*.764+i*12,w,2)
     fleck(g,w,h)
  },256,384)
  const plane=new T.MeshBasicMaterial({map:view,side:T.DoubleSide})
  bit(scene,handPlane,plane,a,1.111,b+.027,1.413,2.23,1).castShadow=false
  // The light inside the porch should only rise after the latch lifts.
  const sun=scene.userData.entrance=new T.PointLight(0xffcf94,0,4.4,2)
  sun.position.set(.279,1.22,3.423);scene.add(sun)
}
function tavernWare(parent,profile,color,x,h,z,sizes,glaze=.388){
 const material=windowLight(new T.MeshStandardMaterial({color,roughness:glaze,side:T.DoubleSide}),false)
 return bit(parent,vessel(profile,56),material,x,h,z,...sizes)
}
function aleMug(parent,x,h,z,scale=1){
 const root=groupAt(parent,x,h,z)
 const r=.073*scale,l=.143*scale
 const profile=[[0,.016],[.524,.016],[.642,.002],[.787,0],[.808,.032],[.743,.06],[.756,.123],[.812,.25],[.862,.445],[.901,.874],[.939,.951],[.929,.985],[.887,1],[.814,.989],[.78,.958],[.78,.756],[.742,.385],[.683,.202],[.602,.143],[0,.118]]
 const body=tavernWare(root,profile,0xb07840,0,0,0,[r,l,r],.24)
 const handle=[]
 for(let [a,b] of [[.88,.791],[1.269,.827],[1.419,.709],[1.39,.583],[1.261,.457],[.941,.321],[.788,.191]])handle.push(new V(a*r,b*l,0))
 bit(root,new T.TubeGeometry(new T.CatmullRomCurve3(handle),37,.0081*scale,10),body.material,0,0,0,1,1,1)
 for(let [u,y,th,c]of [[.91,.929,.003,0x481f0e],[.893,.865,.003,0xf7deb1],[.887,.838,.002,0x512714],[.854,.536,.0017,0xfbe6b9],[.836,.511,.0026,0x713217],[.823,.46,.0014,0xf8d58b],[.801,.175,.0031,0x63341a]]){
    loopAt(root,0,y*l,0,u*r,th*scale,c).rotation.x=HALF
 }
 for(let i=0;i<32;i++){
   const a=i*tau/32
   let d=.0072*scale
   const leaf=bit(root,knobShape,i%2?0xdec58a:0x4e220c,.892*r*cos(a),l*.699,r*.892*sin(a),.0014*scale,.0121*scale,d*.443)
   leaf.rotation.set(.42,-a,0,'YXZ')
 }
 return root
}
function waterJug(parent,x,h,z){
 const root=groupAt(parent,x,h,z)
 let p=[[0,.005],[.078,.005],[.087,0],[.09,.009],[.086,.019],[.094,.055],[.101,.123],[.104,.164],[.102,.211],[.09,.244],[.079,.261],[.06,.275],[.05,.288],[.048,.315],[.051,.326],[.049,.334],[.042,.334],[.04,.325],[.041,.29],[.074,.25],[.086,.221],[.088,.14],[.069,.032],[0,.022]]
 let body=tavernWare(root,p,0xa98b68,0,0,0,[1,1,1],.331)
 body.material.bumpMap=texture('rough_linenDiffuse')
 body.material.bumpScale=.00041
 let clay=new T.MeshStandardMaterial({color:0x754520,roughness:.237})
 let handle=[[.045,.305],[.086,.311],[.131,.295],[.151,.262],[.151,.232],[.142,.203],[.118,.162],[.092,.13]].map(([a,b])=>new V(a,b,0))
 bit(root,new T.TubeGeometry(new T.CatmullRomCurve3(handle),32,.0158,12),clay,0,0,0,1,1,.87)
 let head=p.slice(9,18).map(([x,y])=>[x+.00092,y+.0009])
 bit(root,vessel(head,56),clay,0,0,0,1,1,1)
 for(let [y,r] of [[.029,.088],[.043,.0918],[.21,.1022],[.215,.1009],[.23,.096],[.29,.0496],[.303,.0495],[.326,.051]])loopAt(root,0,y,0,r,.0025,y<.235?0x835838:0x4b2719).rotation.x=HALF
 return root
}
function innBottles(scene,board){
 // Handblown cylinders alongside fuller, lower bottles of older patterns.
 const green=[0x161f0b,0x2c321e,0x3e431e,0x493914,0x28341d,0x282110,0x253321]
 const cork=timber('raw_plank_wall',0xc3996a,false)
 function one(a,h,b,n){
   const short=n%5===0,long=n%3===2
   const r=(short?.097:.069)+grainAt(3,n)*.009,k=(short?.225:long?.311:.247)+.042*grainAt(n,30)
   const top=short?.238:long?.27:.304
   const profile=[[0,.09],[.62,.028],[.776,.003],[.849,.007],[.939,.041],[1,short?.203:.112],[.991,short?.3:.486],[.938,short?.375:.562],[.827,short?.446:.613],[.64,short?.515:.645],[.436,.679],[top,.719],[top*.932,.918],[top*1.177,.934],[top*1.154,.973],[top*.884,.986],[.119,.981],[.129,.811],[.285,.655],[.712,.486],[.769,.166],[0,.112]]
   const glass=tavernWare(scene,profile,green[n%green.length],a,h,b,[r,k,r],.19)
   glass.rotation.z=.016*cos(32*n)
   for(let t of [.838,.973])loopAt(scene,a,h+k*t,b,r*top,.00265,green[n%green.length]).rotation.x=HALF
   if(n%11)bit(scene,coinShape,cork,a,h+k*.993,b,.0158,.035,.0158)
   softSpot(scene,a,b,r*3.627,r*3.42,h+.0018,.655)
 }
 for(let i=0;i<6;i++)one(3.333+i*.183,1.063,-.72+sin(i)*.13,12+i)
 for(let k=0;k<3;k++){
   board(3,1.25+.54*k,-3.55,2.96,.08,.45)
   for(let q of [-1,1]){
      board(3+1.197*q,1.13+.54*k,-3.551,.079,.08,.356,0x734923).rotation.x=-.802
      board(3+1.197*q,1.116+.54*k,-3.743,.082,.339,.073,0x62422c)
   }
   for(let i=0;i<10;i++){
      let a=1.833+i*.259+.013*cos(i*2.74+1.782*k)
      if(i===3&&k===0||i===8&&k===1)continue
      if(i===4&&k===2||i===8&&k===0||i<2&&k===1)
         aleMug(scene,a,1.29+.54*k,-3.5,1.007+.077*i).rotation.y=.624*i
      else one(a,1.29+.54*k,-3.53+.068*sin(i*3.58+4.18*k),i+k*13)
   }
 }
}


// Hung from a single peg, so the two fronts fall unevenly instead of
// standing out like shoulders on a hanger. The right cuff has a pale darn.
function patchedCoat(scene,cutDown=null){
 const coat=cutDown?.holder??groupAt(scene,pegX,2.206,-3.546)
 const dye=cutDown?.palette??[0x315c88,0x456591,0x1f3e64,0x937653]
 function fabric(c,x,y){
   const map=texture('rough_linenDiffuse').clone(),n=texture('rough_linennor_gl').clone()
   for(let m of [map,n]){
      m.repeat.set(x,y)
      m.wrapS=m.wrapT=T.RepeatWrapping
      m.needsUpdate=true
   }
   return windowLight(new T.MeshStandardMaterial({color:c,map,normalMap:n,side:T.DoubleSide,roughness:.96}),false)
 }
 const wool=fabric(dye[0],1.12,1.13)
 const welt=fabric(dye[1],.62,.187)
 const flap=fabric(dye[2],.26,1.02)
 const lining=fabric(dye[3],.975,.904)
 function cut(surface,mat,nu=38,nv=32){
   const g=new T.PlaneGeometry(1,1,nu,nv)
   const p=g.attributes.position
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      let v=surface(i/nu,j/nv)
      p.setXYZ(j*(nu+1)+i,v.x,v.y,v.z)
   }
   g.computeVertexNormals()
   const m=mesh(g,mat,coat)
   m.receiveShadow=m.castShadow=true
   return surface
 }
 function stitch(f,r,c){
   const points=[]
   for(let i=0;i<=31;i++)points.push(f(i/31))
   const geo=new T.TubeGeometry(new T.CatmullRomCurve3(points),45,r,5,false)
   bit(coat,geo,c,0,0,0,1,1,1)
 }
 function body(u,v,s){
   let a=.069+.119*smooth(v*6.71)+.03*sin(2.451*v)+.028*smooth((v-.552)*4.1)
   let gap=.067*(1-smooth(v*4))+.021*smooth((v-.4)*7)+.167*smooth((v-.438)*1.51)
   const b=gap+(a-gap)*u
   const x=b*s+.021*sin(v*5.5)-.018*smooth(v*2.5)
   const h=-.043-v*1.16-.029*s-.134*u*(1-smooth(v*2.14))+.241*smooth(v*3.3-2.007)*(1-u)**3
   const d=.104+.025*cos(b*52+2.6*v*s)+.02*sin(b*71-2.21*v)+.007*sin(v*33+b*23)-u*u*.076
   return new V(x,h,d)
 }
 cut((u,v)=>new V((u-.481)*(.147+.229*smooth(v*8)+.11*v)+.013*sin(8*v),-.015-v*1.165-.042*cos(3*u)-.183*(2*u-1)**2*(1-smooth(v*5)),-.012+.021*sin(7*v+u*32)),lining)
 for(let s of [-1,1]){
    const front=cut((u,v)=>body(u,v,s),wool)
    stitch(t=>front(0,t),.004,flap)
    const lapel=cut((u,v)=>front(.52*(1-.734*v)*u,.31*v).add(new V(0,-.012*u,.014+sin(PI*u)*.01)),flap,12,19)
    stitch(t=>lapel(1,t),.0026,welt)
    stitch(t=>front(t,1),.004,flap)
    for(let i=0;i<6;i++){
       const p=front(.147,.102+i*.0612);p.z+=.024
       if(cutDown&&s===1)continue
       if(s===1)bit(coat,knobShape,fireBrass,p.x,p.y,p.z,.012,.012,.0056)
       else threadLine(coat,p.x-.022,p.y,p.z,p.x+.017,p.y+.004,p.z,.0028,flap)
    }
    if(cutDown&&s<0){
       cutDown.inner=turnOutLining(coat,dye,front,wool,lining,welt)
    }else{
    const loose=cut((u,v)=>front(.32+.64*u,.469+(.053+.021*sin(3.13*u))*v+.037*u).add(new V(0,0,.029)),welt,24,7)
    stitch(t=>loose(t,1),.0027,flap)
    }
    function sleeve(a,b,r=0){
       const t=a*tau,l=.071-.017*b+.011*sin(9*b)
       const c=l*(1+.115*cos(t*6+4*b)+.05*sin(11*t-8*b))+.007*sin(18*b+4*a)+r
       let x=(.158+.058*sin(PI*b)-.074*b)*s-.008
       if(cutDown)x=(.181+.064*sin(PI*b)+b*(s<0?.076:.004))*s-.004
       let y=-.15-.63*b+.021*sin(PI*3*b)-.037*cos(t-.53*s)*b+.021*s
       let z=.082*(1-smooth(b*6))+.097+.086*b
       return new V(x+c*sin(t),y,z+c*cos(t))
    }
    cut(sleeve,wool)
    // Gather the shoulder at the peg. Each sleeve joins the coat body
    // along the same ring as its head, even where the fabric is pulled.
    cut((u,v)=>{
       const edge=sleeve(u,0),theta=u*tau
       const crease=.013*sin(6*theta+v)+.006*sin(11*theta)
       const neck=new V(s*(.033+.018*sin(theta)),-.031+.047*cos(theta),.058+.06*cos(theta))
       const p=edge.lerp(neck,v)
       p.y+=.031*sin(v*PI)*(1+cos(theta))
       p.x+=s*(.057+crease)*sin(v*PI)
       p.z-=sin(v*PI)*(.115-.036*cos(theta))
       return p
    },wool,38,17)
    stitch(u=>sleeve(u,0,.001),.0022,flap)
    const facing=cut((u,v)=>{
       const q=front(.48*u,.314*v)
       const r=front(0,.321*v)
       const x=(.071+.113*u)*(1-v)+abs(r.x)*v+.014*sin(PI*v)
       return new V(x*s,-.064-.341*v-.069*u*(1-v),Math.max(q.z+.032,.127)+.021*sin(PI*u))
    },welt,17,21)
    stitch(v=>facing(1,v),.0026,flap)
    cut((a,b)=>sleeve(a,.833+b*.167,.008),welt,31,14)
    for(let b of [.837,.986])stitch(t=>sleeve(t,b,.0094),.003,flap)
    if(s===1&&!cutDown){
       let patch=cut((a,b)=>sleeve((a-.5)*.204,.858+.108*b+.012*a,.0116),lining,14,10)
       for(let j=0;j<=6;j++)for(let u of [.081,.952]){
          const p=patch(u,(j+.58)/7.44)
          threadLine(coat,p.x,p.y,p.z+.002,p.x+.006,p.y-.004,p.z+.003,.0016,0xedcb84)
       }
    }
 }
 stitch(t=>new V(.05*cos(t*PI),.016*sin(t*PI)-.029,.019+.074*sin(t*PI)),.006,wool)
 return coat
}
function sums(slate,t){
 const [us,them]=t.scores
 const mark=[us,t.pot,them,t.opp,+!!t.wiping].join('/')
 if(slate.userData.mark===mark)return
 slate.userData.mark=mark
 slate.redraw((g,w,h)=>{
   const shade=g.createLinearGradient(0,0,.8*w,h)
   shade.addColorStop(0,'#25292a');shade.addColorStop(.4,'#343638');shade.addColorStop(1,'#1e2123')
   g.fillStyle=shade;g.fillRect(0,0,w,h)
   for(let i=0;i<226;i++){
      const x=grainAt(93,i)*w,y=grainAt(i,3)*h
      g.strokeStyle=i%2?'#c0cecf06':'#12120e09';g.lineWidth=grainAt(i,7)*22
      g.beginPath();g.moveTo(x,y)
      g.quadraticCurveTo(x+151,y-24,x+329,y-139);g.stroke()
   }
   for(let k=0;k<3;k++){
      let y=h*(.176+.33*k)
      g.save();g.translate(w*.045,y);g.rotate(.036*sin(k*31+6))
      let c=k===1?'#f5d18c':'#e7e5d7'
      g.textBaseline='middle';g.textAlign='left'
      g.font='126px Fell,Georgia'
      g.fillStyle=c
      g.fillText(['King',t.opp?'His':'Pot','Barlow'][k],0,0,w*.593)
      g.textAlign='right';g.font='italic bold 168px Georgia'
      g.fillText([us,t.pot,them][k],w*.881,10)
      if(k!==2){
         g.lineWidth=6;g.strokeStyle='#ddd7b97a'
         g.beginPath();g.moveTo(-2,125);g.lineTo(w*.87,119);g.stroke()
      }
      g.restore()
   }
   fleck(g,w,h,18490)
 })
}
function cupBoard(scene){
 const table=groupAt(scene,ivBoardX,ivHeight,ivBoardZ)
 const oak=timber('raw_plank_wall',0xab7550,false),rim=timber('weathered_planks',0x72492a,false)
 bit(table,cube,oak,0,boardHigh*.5,0,.624,boardHigh,.461)
 softSpot(table,0,.006,.959,.755,.0019,.951)
 const base=inkPlate(table,0,boardHigh+.0008,0,.561,.395,(g,w,h)=>{
    g.fillStyle='#ba8b5e';g.fillRect(0,0,w,h)
    for(let i=0;i<1422;i++){
       const x=grainAt(i,8)*w,y=grainAt(i,17)*h
       g.lineWidth=.717+grainAt(i,11)*2.75
       g.strokeStyle=i%5?'#683f2416':'#ffe8c21a'
       g.beginPath();g.moveTo(x-361,y)
       g.bezierCurveTo(x-60,y+5,x+18,y-15,x+118,y-4)
       g.stroke()
    }
    for(let i=0;i<32;i++){
       g.strokeStyle='#341b0d0d';g.lineWidth=1+i*3;g.strokeRect(0,0,w,h)
    }
    for(let i=0;i<644;i++){
       const x=grainAt(2,i)*w,y=grainAt(1,i)*h
       g.fillStyle=i%5?'#57381c44':'#e9d29c49'
       g.fillRect(x,y,6*grainAt(i,23)+1,4*grainAt(i,7)+1)
    }
    fleck(g,w,h,16277)
 },768,540)
 windowLight(base.material,false)
 const rounded=new RoundedBoxGeometry(1,1,1,2,.056)
 for(let s of [-1,1]){
    bit(table,rounded,rim,.5*(throwX*2+.032)*s,.034,0,.032,.052,.46)
    bit(table,rounded,rim,0,.034,(throwZ+.017)*s,.558,.052,.034)
    for(let k of [-1,1])nail(table,s*.292,.055,k*.174,.006,fireBrass)
 }
 let slateRoot=groupAt(table,-.544,.016,.099)
 slateRoot.rotation.y=.052
 softSpot(slateRoot,0,0,.553,.703,-.013,.839)
 bit(slateRoot,cube,rim,0,0,0,.364,.03,.404)
 const slate=inkPlate(slateRoot,0,.0166,0,.332,.373,()=>{},720,812)
 for(let s of [-1,1]){
    bit(slateRoot,rounded,oak,s*.172,.014,0,.018,.014,.39)
    bit(slateRoot,rounded,oak,0,.014,s*.193,.363,.014,.018)
 }
 const chalk=bit(slateRoot,coinShape,0xd9cfb9,.197,-.004,.091,.009,.081,.011)
 chalk.rotation.set(HALF,.026,-.049)
 const die=oldBone(table)
 const mark=softSpot(table,0,0,.107,.117,boardHigh+.0024,.9)
 const cup=aleMug(table,.433,0,.121)
 const shadow=softSpot(table,.428,.121,.249,.261)
 const wrist=groupAt(table)
 wrist.userData.fine={value:0}
 const sleeve=makeFist(wrist,'pinch')
 const grasp=groupAt(table)
 const cuff=makeFist(grasp,'unclasp')
 grasp.visible=false
 wrist.visible=false
 return {table,die,cup,wrist,sleeve,grasp,cuff,slate,mark,shadow}
}


function publicHouse(scene,board,contact){
 innBottles(scene,board)
 const jug=waterJug(scene,2.916,1.063,-.51)
 const jugShade=softSpot(scene,2.92,-.51,.437,.41,1.065)
 const water=aleMug(scene,2.548,1.063,-.318,1.077)
 const emptyMark=softSpot(scene,2.548,-.318,.304,.285,1.065)
 const waterTop=new T.MeshPhysicalMaterial({color:0x514129,roughness:.034,reflectivity:.83,clearcoat:1})
 const liquid=bit(water,coinShape,waterTop,0,.039,0,.057,.004,.057)
 liquid.visible=false
 const pour=bit(scene,pole,new T.MeshStandardMaterial({color:0xaaaa91,roughness:.127,metalness:.53,transparent:true,opacity:.762}),0,0,0,.009,.1,.009)
 pour.visible=false
 const hand=groupAt(scene),sleeveW=makeFist(hand,'grip')
 hand.visible=false
 const guest=groupAt(scene,-1.63,0,-.599)
 const keep=groupAt(scene,2.64,0,-1.63)
 const left=barlowSleeve()
 const pace=animateFigure(guest,'guest',{room:true,h:1.43,sleeve:left})
 const serve=animateFigure(keep,'inn',{room:true,h:1.68})
 guest.rotation.y=.244
 keep.rotation.y=-.475
 contact(2.64,-1.63,1.12,.854)
 const stranger=groupAt(scene,.189,0,3.51)
 const gear=movementRig('rider',1.786)
 const move=animateFigure(stranger,'rider',{room:true,h:1.786,gear,tint:0xb09769})
 const stick=groupAt(stranger)
 const mahogany=timber('weathered_planks',0x563222,false)
 const shaft=vessel([[0,-.921],[.011,-.921],[.019,-.067],[.021,-.033],[.018,-.016],[.018,0],[0,0]],18)
 bit(stick,shaft,mahogany,0,0,0,1,1,1)
 bit(stick,coinShape,fireBrass,0,-.03,0,.022,.021,.022)
 bit(stick,knobShape,fireBrass,0,.015,0,.032,.028,.035)
 bit(stick,coinShape,ironTone,0,-.913,0,.0112,.035,.0112)
 stranger.visible=false
 const coat=patchedCoat(scene)
 const boardSet=cupBoard(scene)
 return {...boardSet,left,coat,guest,keep,pace,serve,hand,sleeveW,water,liquid,pour,jug,jugShade,emptyMark,stranger,move,gear,stick,hinge:scene.userData.swing,doorLamp:scene.userData.entrance}
}
function putSleeve(hand,sleeve,tip){
 const pivot=tip.sub(hand.position).applyQuaternion(hand.quaternion.clone().invert()).sub(sleeve.position)
 // This forearm passes through the edge of the camera frame. Extend only
 // the pleats behind the cuff. Keep the stud and the actual wrist life size.
 sleeve.scale.y=clamp(pivot.length()/.475,1,3.37)
 sleeve.quaternion.setFromUnitVectors(up,pivot.normalize())
}

