
// Salvaged fence boards, a few split at the nails. There is no numbered
// order. Work out which boards touch by separating their oriented boxes.
const chestAt=new V(3.696,caseExtent.down+.719,-2.276)
function laidAcross(a,b){
 const x=a.u-b.u,z=a.v-b.v
 const ax=cos(a.turn),az=-sin(a.turn),bx=cos(b.turn),bz=-sin(b.turn)
 const c=abs(ax*bx+az*bz),s=abs(ax*bz-az*bx)
 return abs(x*ax+z*az)*2<a.w+c*b.w+s*b.d-.002&&
        abs(x*az-z*ax)*2<a.d+c*b.d+s*b.w-.002&&
        abs(x*bx+z*bz)*2<b.w+c*a.w+s*a.d-.002&&
        abs(x*bz-z*bx)*2<b.d+c*a.d+s*a.w-.002
}
function greenChest(scene,block,wood){
 const {stock:s,rail,pack}=wood
 const {chest:blue,deep,oak,brass,iron,walnut}=s
 const p=chestAt
 const set=groupAt(scene,p.x,p.y,p.z)
 const stand=groupAt(set),lid=groupAt(set,0,-.048,-.452)
 block(0,p.x,p.z,1.42,.947)
 for(let a of [-1,1]){
    rail(stand,blue,.674*a,-.339,0,.047,.561,.882)
    for(let j=0;j<3;j++)rail(stand,blue,0,-.154-j*.177,.434*a,1.379,.176,.052)
    rail(stand,deep,0,-.071,.455*a,1.401,.034,.023)
    for(let b of [-1,1]){
       rail(stand,blue,.638*a,-.646,.406*b,.104,.139,.096)
       rail(stand,iron,.661*a,-.347,.464*b,.041,.552,.017)
       for(let y of [-.113,-.31,-.513])bit(stand,knobShape,brass,.661*a,y,.475*b,.0089,.0089,.0089)
    }
    rail(stand,oak,0,-.608,.467*a,1.402,.06,.03)
    rail(stand,iron,.394*a,-.254,-.406,.064,.374,.023)
    rail(lid,iron,.394*a,-.014,.167,.066,.021,.364)
    rail(lid,walnut,.495*a,-.017,.462,.08,.03,.801)
 }
 rail(stand,deep,0,-.566,0,1.332,.051,.806)
 rail(stand,brass,0,-.212,.466,.12,.097,.011)
 bit(stand,knobShape,iron,0,-.204,.475,.011,.011,.005)
 rail(stand,iron,0,-.214,.476,.012,.024,.006)
 for(let j=0;j<5;j++)rail(lid,blue,0,.021,j*.182+.089,1.41,.046,.181)
 rail(lid,oak,0,.019,.902,1.425,.048,.034)
 for(let a of [-1,1])rail(lid,deep,a*.698,.024,.451,.039,.047,.922)
 rail(lid,brass,0,-.032,.921,.068,.127,.014)
 bit(lid,knobShape,brass,0,-.072,.936,.014,.014,.018)
 bit(lid,new T.TorusGeometry(.052,.007,8,32),brass,0,-.109,.955,1,.811,1).rotation.x=-.389
 // The glass lies on its back with cloth around it.
 const towel=stripedBedcloth('#b5916b')
 for(let side of [-1,1]){
    const linen=groupAt(set,.458*side,-.342,.013)
    bit(linen,knobShape,towel,0,-.044,0,.166,.109,.373)
    bedclothes(linen,0,.079,0,.398,.823,.616,.218,side===1?'#896c54':'#b5916b',side*.055)
 }
 bit(set,smallWares,towel,0,-.466,.006,.691,.147,.795)
 pack(stand,blue,iron,walnut,oak,brass,deep)
 pack(lid,blue,iron,walnut,oak,brass,deep)
 const loose=groupAt(set)
 const boards=[]
 const paint=[
   [0,-.321,1.396,.109,.019],[-.039,-.013,1.398,.129,.024],[.012,.309,1.31,.097,-.043],
   [-.483,-.069,.936,.105,1.869],[.012,.026,.991,.118,1.345],[.464,.049,.93,.101,1.846],
   [-.084,-.216,1.327,.103,-.129],[.088,.186,1.293,.123,-.206],
   [-.321,.031,1.001,.102,1.173],[.237,.014,1.093,.127,1.868],
   [.115,.004,1.335,.114,-.512],[-.084,.097,1.154,.104,.397]
 ]
 for(let i=0;i<paint.length;i++){
    const [u,v,w,d,turn]=paint[i]
    const piece=groupAt(loose)
    const q={u,v,w,d,turn,piece,i,bit:1<<i,over:[],under:[],y:.022}
    for(const b of boards){
       if(!laidAcross(q,b))continue
       q.y=Math.max(q.y,b.y+.042)
       q.under.push(b);b.over.push(q)
    }
    const shade=[s.ash,oak,s.walnut,s.raised,s.door,s.chest][(i*5+2)%6].clone()
    shade.color.set([0x827763,0xa58055,0xc9a775,0x6b6351,0x507068,0x997c60][i%6])
    shade.emissiveIntensity=.058
    const grain=i%3===1?'old_planks_02':i%3?'weathered_brown_planks':'weathered_planks'
    shade.map=texture(grain+'Diffuse')
    shade.normalMap=texture(grain+'nor_gl')
    shade.normalScale.set(.69,.69)
    shade.vertexColors=true
    const plank=new RoundedBoxGeometry(w,.039,d,4,.00238)
    const attr=plank.attributes,tint=[]
    for(let k=0;k<attr.position.count;k++){
        const x=attr.position.getX(k),y=attr.position.getY(k),z=attr.position.getZ(k)
        const rough=smooth((abs(x)-w/2+.007)*163)
        const frayed=sin(583*z+12.87*i)+.45*cos(z*1725+i)
        const end=(x>0?.013:.008)*frayed
        attr.position.setX(k,x+end*rough)
        const U=.195*x+i*.2829,V=.371*z+.076*y+.317+i*.183
        attr.uv.setXY(k,grain==='weathered_brown_planks'?U:V,grain==='weathered_brown_planks'?V:U)
        let tone=1-.432*rough-.109*(sin(z*12.85+128*i)+cos(57*y))
        tint.push(tone,tone,tone)
    }
    plank.computeVertexNormals()
    plank.setAttribute('color',new T.Float32BufferAttribute(tint,3))
    q.plank=mesh(plank,shade,piece)
    q.plank.castShadow=q.plank.receiveShadow=true
    // Old square nails and torn fibres mark the end grain. The knot
    // order is unrelated to colour or kind of wood.
    for(let j of [-1,1]){
       for(let k of [-1,1]){
          const t=j*(w*.5-.059)+.017*sin(j+k*i)
          const dist=k*d*.243
          if(sin(i*41+k-j*22)>.37){
             const n=rail(piece,iron,t,.024,dist,.006,.039,.005)
             n.rotation.z=.437*j
             rail(piece,iron,t-.007*j,.041,dist,.012,.006,.011).rotation.z=.421*j
          }else bit(piece,coinShape,deep,t,.02,dist,.0045,.001,.0045)
       }
       for(let k=0;k<4;k++){
          const dX=.023+.0083*sin(i*43+k*41)
          const X=.5*w-dX*.5
          rail(piece,k===0?deep:oak,j*X,.0197,(k-2)*.022,dX*1.57,.0016,.002+k*.0003).rotation.y=.094*j*sin(i*k*57.23)
       }
    }
    pack(piece,deep,iron,oak)
    piece.position.set(u,q.y,v)
    piece.rotation.y=turn
    boards.push(q)
 }
 const restAt=new V(.266,.196,.764)
 const palm=handOnTable(set,{behind:.857,reach:.324,rest:restAt})
 const across=groupAt(set);across.scale.x=-1
 const left=handOnTable(across,{behind:.857,reach:.317,rest:restAt})
 const hands=[1,-1].map(i=>tableArm(set,'palm',i<0))
 const full=(1<<boards.length)-1
 const sight=new V(p.x,p.y+.139,p.z)
 function rest(q,taken,stack=0){
    // Removed wood goes on the floor against the left-hand wall.
    if(taken){
       q.piece.position.set(-1.057,-.692+.041*stack,.11*sin(q.i*41))
       q.piece.rotation.set(0,HALF+.057*sin(q.i*8.37),0)
    }else{
       q.piece.position.set(q.u,q.y,q.v);q.piece.rotation.set(0,q.turn,0)
    }
 }
 function reset(q){
    for(let b of boards)rest(b,q.boards&b.bit,Math.max(0,q.stack?.indexOf(b.i)??0))
    lid.rotation.x=q.opened?-1.687:0
    palm.off();left.off()
    for(let arm of hands)arm.off()
 }
 return {set,lid,sight,loose,boards,full,palm,left,hands,rest,reset}
}


function freeGlass(){
 const lerp=T.MathUtils.lerp
 const {chest,glass}=indoor
 const {palm,left,hands,lid,boards,full,set}=chest
 const m=silverStory()
 const handAt=new V(),at=chestAt.clone(),slot=chestAt.clone()
 const from=new V(),to=new V()
 const stops=[]
 const place=new V(),follow=new V()
 let withdraw=0,lean=0
 const shape=new T.Plane(new V(0,1,0),-chestAt.y)
 function shift(q,point){
    stops.length=0
    for(let cost of q.over)if(!(m.boards&cost.bit)&&cost.y-q.y<.063)stops.push(cost)
    const free=!q.over.some(b=>!(m.boards&b.bit))
    // Take the weight near the centre, even when the player selects
    // a torn end. An end grip can put the wrist behind the chest.
    const drag=q.piece.worldToLocal(point.clone())
    drag.y=.022;drag.z=(drag.z>0?1:-1)*q.d*.474
    drag.x=clamp(drag.x,-.105,.105)
    place.copy(drag).applyQuaternion(q.piece.quaternion).add(q.piece.position)
    palm.off();left.off();withdraw=0
    this.lift={q,t:time,free,drag}
    this.grasp=true;this.left=place.x<-.056
    cue(free?'creak':'mallet',free?.122:.196,q.u*.525,free?1.326:1.19,.298)
    if(!free){
        const n=m.catches=(m.catches||0)+1
        if(n===1)houseOnce('stileTop')
        else if(n===3)houseOnce('stileClang')
        else if(n%4===0)houseOnce('stileSave')
        cue('mallet',.077,-.421,1.62,.434)
    }
 }
 function lift(a){
    let {q,t,free,drag}=a.lift
    const age=time-t,reach=clamp(age/.31)
    const k=clamp((age-.31)/(free?.811:.471))
    const raised=smooth(k*4.74)
    const drop=smooth((k-.591)/.409)
    const moving=smooth((k-.124)/.786)
    const side=drag.x>0?1:-1
    if(!free){
       let bump=sin(PI*k),part=bump*(.879+.185*sin(14*k))
       q.piece.position.y=q.y+.031*part
       q.piece.rotation.z=side*.063*part
       for(const other of stops){
          other.piece.position.y=other.y+.028*part
          other.piece.rotation.z=side*.024*part
       }
       a.force=reach*(1-smooth((k-.413)/.587))
    }else{
       const y=-.692+.041*m.stack.length
       q.piece.position.set(lerp(q.u,-1.057,moving),lerp(q.y+.092*raised,y,drop)+.047*sin(k*PI),
          lerp(q.v,.11*sin(q.i*41),moving)+.088*sin(k*PI))
       const dest=HALF+.057*sin(q.i*8.37)
       const d=normTurn(2*(dest-q.turn))*.5
       q.piece.rotation.set(-.061*sin(PI*k),q.turn+d*moving,side*.118*sin(tau*k)*sin(PI*k),'YXZ')
       if(drop>.847&&!a.lift.hit){
          a.lift.hit=true;cue('mallet',.157,-.668,.942+(q.i%5)*.092)
          impact(115+q.i*7,0,.056,.163)
       }
       // Send the piece down onto the pile beside the chest. Once
       // it leaves his hand, the arm needn't follow it to the floor.
       const release=a.left?.426:.347
       a.force=reach*(1-smooth((k-release)/.336))
    }
    if(!free||k<=(a.left?.448:.367)){
       place.copy(drag).applyQuaternion(q.piece.quaternion).add(q.piece.position)
    }
    lean=clamp(-q.v*4)*smooth(reach)*(1-smooth((k-.139)/.824))
    if(k===1){
       if(free){
          chest.rest(q,true,m.stack.length);m.boards|=q.bit;m.stack.push(q.i)
          if(m.boards===full)houseOnce('stileOne')
       }else{
          chest.rest(q,false)
          for(const o of stops)chest.rest(o,false)
       }
       a.lift=null;a.grasp=false
    }
 }
 function swing(){
    if(m.opened)return
    palm.off();left.off();withdraw=0
    this.grasp=true;this.left=false;this.opening=time
    cue('latch',.245,-.132,.831)
    cue('creak',.21,.085,.784,.184)
 }
 function open(a){
    const t=clamp((time-a.opening)*.899)
    a.apart=smooth((t-.209)/.791)
    lid.rotation.x=-1.687*a.apart
    place.set(.108,-.076,.961).applyQuaternion(lid.quaternion).add(lid.position)
    a.force=smooth(t/.217)*(1-smooth((t-.466)/.256))
    if(t===1){
       m.opened=true;a.opening=null;a.grasp=false
       if(!m.found){m.found=true;houseOnce('stileFind')}
    }
 }
 function collect(){
    this.taking=time;this.finger=false
    cue('rattle0',.057,0,1.295)
 }
 return caseAction('chest',{
   lamp:new V(at.x-.554,at.y+.913,at.z+.061),
   candle:3.163,apart:m.opened?1:0,force:0,
   body(g){
      g.position.set(at.x+.104,caseExtent.down,at.z+.925)
      g.rotation.set(.371,PI,0,'YXZ')
   },
   init(){
      set.updateMatrixWorld(true)
      if(!m.boards&&!m.cameToChest){m.cameToChest=true;caseSpeech('stileBelow','stileNails')}
   },
   move(dt){
      this.force=0
      if(this.lift)lift(this)
      if(this.opening!=null)open(this)
      glass.pivot.rotation.x=.451*this.apart
      const distance=1-.156*this.apart
      const d=distance
      const e=this.lift?.free?.067*sin(clamp((time-this.lift.t)*1.123)*PI):0
      // Kneel against the front rail to lift the planks. Make room
      // for the mirror as it comes out, without moving the pick ray.
      const clear=this.taking!=null?smooth((time-this.taking)/1.09):0
      from.copy(at);from.y+=(.741+.239*clear)*d;from.z+=(.397+.254*clear)*d;from.x-=.048+e
      from.y-=.045*lean;from.z-=.139*lean
      to.copy(at);to.y+=.121-.312*this.apart;to.z+=.021;to.x-=.03+e
      this.look(from,to,78-13*clear,1.553)
      if(this.taking!=null){
         let k=clamp((time-this.taking)/1.136)
         let h=smooth(k)
         const o=glass.base
         o.position.copy(at)
         o.position.y+=-.212+.392*h
         o.position.z+=.365+.104*h
         o.rotation.set(-HALF+h*.459,-.193*h,.073*sin(PI*k),'YXZ')
         glass.pivot.rotation.x=.451-.436*h
         if(k===1&&!this.endAt){
            m.glass=1
            this.later(.001)
         }
      }
   },
   test(){
      if(this.lift||this.opening!=null||this.taking!=null)return
      if(m.boards!==full){
         let q,point,near=Infinity
         for(let b of boards){
            if(m.boards&b.bit)continue
            b.piece.updateWorldMatrix(true,true)
            let first=this.ray.intersectObject(b.plank,false)[0]
            if(!first||first.distance>=near)continue
            near=first.distance;q=b;point=first.point
         }
         if(q){
            this.hit(q.i+1,()=>shift.call(this,q,point))
         }
      }else if(this.ray.ray.intersectPlane(shape,slot)){
         handAt.copy(slot).sub(at)
         if(!m.opened&&abs(handAt.x)<.73&&abs(handAt.z)<.482)
            this.hit('lift',()=>swing.call(this))
         if(m.opened&&abs(handAt.x)<.383&&abs(handAt.z)<.414){
            this.hit('take',()=>collect.call(this))
         }
      }
   },
   pose(dt){
      if(this.taking!=null){
         palm.off();left.off()
         const h=smooth(clamp((time-this.taking)/1.136))
         const o=glass.base
         hands.forEach((arm,i)=>{
           const j=i?-1:1
           const a=new V(j*.281,.079,.071).applyQuaternion(o.quaternion)
                         .add(o.position).sub(chestAt)
           const t=smooth((time-this.taking)/.34)
           a.x+=j*(1-t)*.218
           a.z+=.532*(1-t)
           arm.show(a,.618,1.096*j,-1.657*j,new V(.381*j,.239+h*.382,.836))
         })
         return
      }
      const work=this.left?left:palm
      if(!this.grasp||!this.force){
         if(!withdraw)return
         withdraw=Math.max(0,withdraw-dt)
      }else withdraw=.201
      if(!withdraw){work.off();return}
      follow.copy(place)
      if(this.left)follow.x*=-1
      const grip=smooth((this.force-.714)/.286)
      work.show(follow,this.force,.141+.652*grip,.022,Math.min(.002,follow.y-.057),.179,-.229)
   },
   hint(){
      return m.boards!==full?'Lift the boards that have nothing on top. Start with anything that rocks when you pull another piece.':
         m.opened?'Take the glass by the frame.':'Try the front of the lid.'
   },
   closing(){chest.reset(m)},
   after(){placeDressingGlass()}
 })
}

