// Rain on the grass. Anyone watching sees Martha come for the three
// pieces of linen. Take one end to fold with her or let her gather it all
// herself. A sheet with fresh mud on it still needs the rag first.
const carryingWash=(()=>{
 const {stampPanes:linen,lawn,init,surface}=greenWash
 const {pile}=washPorch,g=locals.hyde
 const pileAt=localPoint(pile,0,.326,0)
 const load=groupAt(washPorch.bench)
 const saved=seed
 const folds=linen.map((s,i)=>{
    const h=.069
    const pad=foldedGoods(load,.019*cos(i*17),0,.024*sin(i*3.3),.542,.361,h,[0,2,1][i],i===0,.067*sin(i*3.9),i)
    return {pad,h}
 })
 seed=saved
 load.position.copy(washPorch.bench.worldToLocal(pileAt.clone()));load.visible=false
 const flat=({sheet,shadow,rest})=>{
    sheet.geometry.attributes.position.array.set(rest)
    sheet.geometry.attributes.position.needsUpdate=true
    sheet.geometry.computeVertexNormals()
    shadow.material.opacity=.266
 }
 let slot=null,owner=null
 function cancel(w){
   if(!w)return
   flat(w.bed)
   g.gear.fold.value=0
   g.gear.power.value.set(0,0)
   g.daily.dip=0
   slot=null
 }
 function store(d){
    if(owner!==d){
       cancel(slot)
       owner=d
    }
    let height=0
    for(let [i,q]of linen.entries()){
       const stowed=!!(d.away&(1<<i))
       q.sheet.visible=q.shadow.visible=!stowed
       const f=folds[i]
       f.pad.visible=stowed
       if(stowed){f.pad.position.y=height;height+=f.h}
    }
    load.visible=height>0
    return height
 }
 function trip(u,v){
    if(quietRun(g.x,g.z,u,v))return [[u,v]]
    const road=footPath(g.x,g.z,u,v,1024,free,1,true)
    const stops=[[g.x,g.z],...road,[u,v]]
    const route=[]
    for(let i=0;i<stops.length-1;){
       let k=stops.length-1
       while(k>i&&!quietRun(...stops[i],...stops[k]))k--
       if(k===i)return []
       route.push(stops[k])
       i=k
    }
    return route
 }
 const busy=()=>slot&&owner===journey.lawn
 const raised=i=>busy()&&slot.i===i&&slot.life>.82
 const muddy=(i,d)=>d.boots.some(b=>b[0]===i)
 const loose=(i,d)=>!(d.away&(1<<i))&&!muddy(i,d)
 function ground(dt,d){
    const size=store(d),age=squall.value.w
    if(room||phase||inPrologue)return
    const here=dist(297,108)
    if(here>32)return
    if(!slot&&age>24&&age<100&&journey.day<2&&!d.rain&&!g.daily.errand&&
       !transition&&!activity&&!tailWatch&&!inSaddle()){
       d.rain=true
       journey.comments.washSky=true
    }
    if(!d.rain||g.daily.errand)return
    if(d.away===7){
       if(!listening()&&here<5.47&&time>ambientDue&&!transition&&!activity&&!inSaddle()&&dist(g.x,g.z)<7.76){
          if(!d.salute){
             if(d.together)call('lawnLast','lawnNews')
             else call('roofHold')
             d.salute=true
          }
       }
       return
    }
    if(!slot&&!activity&&age<224){
       const i=[2,0,1].find(n=>loose(n,d))
       if(i!=null)start(i,size)
    }
    if(!slot||activity||inSaddle()||transition||tailWatch||here>11)return
    const w=slot
    if(w.scene==='walk'||w.scene==='reach'&&w.life<1.81){
       if(!d.told&&here<9.12&&!listening()){
           call('roofCotton',d.boots.length?'lawnMud':'lawnFar')
           d.told=true
       }
       if(muddy(w.i,d))return
       const end=w.end
       if((x-end.x)*w.fx+(z-end.z)*w.fz<-.223)return
       for(let i of [.17,.5,.83]){
          const p=surface(w.i,i,.873)
          if(dist(p.x,p.z)<2.67)reach(p.x,p.y,p.z,.388,()=>offer(w))
       }
    }
 }
 function call(...ids){
    if(!g.group.visible||dist(g.x,g.z)>12.13||transition)return false
    if(listening())converse(...ids)
    else sayHere(g,...ids)
    ambientDue=time+8.3
    return true
 }
 function start(i,size){
   const [u,v,width,len,angle]=bleachPlots[i]
   const fx=sin(angle),fz=cos(angle)
   const start=surface(i,.5,0),end=surface(i,.5,1)
   const route=trip(start.x-.32*fx,start.z-.32*fz)
   if(!route.length)return
   slot={i,bed:linen[i],width,len,angle,fx,fz,start,end,size,
     life:0,wait:0,assist:0,held:0,scene:'walk',route,age:0,
     a:start.clone(),b:end.clone(),hand:new V(),walking:false}
 }
 function go(w,dt){
    if(!w.route.length)return false
    const [u,v]=w.route[0],d=hypot(u-g.x,v-g.z)
    if(d<.069){w.route.shift();return false}
    const angle=Math.atan2(u-g.x,v-g.z)
    const scale=Math.min(1,.606/d)
    if(dist(g.x+(u-g.x)*scale,g.z+(v-g.z)*scale)<.474&&w.wait<1.47){w.wait+=dt;return false}
    const r=normTurn(angle-g.yaw)
    g.angle=angle
    // Once she steps out, movePerson already steers her. Never spend
    // the same frame turning twice at the end of the clothesline.
    if(abs(r)>.617){
       g.yaw+=clamp(r,-3.73*dt,3.73*dt)
       return false
    }
    const step=movePerson(g,u,v,w.scene==='walk'?1.396:1.273,dt)
    if(!step&&d>.132&&w.wait>1.66){
       w.route.length=0;cancel(w);return false
    }
    if(!step)w.wait+=dt
    return step
 }
 function turn(g,dt,d){
    if(!busy()){
       if(slot)cancel(slot)
       return
    }
    const w=slot,now=w.scene
    if((w.scene==='walk'||w.scene==='reach'&&w.life<.819)&&muddy(w.i,owner)){
       cancel(w)
       return
    }
    w.age+=dt
    w.walking=false
    if(w.route.length){
       w.walking=go(w,dt)
       if(!slot)return
    }else{
       const aim=now==='walk'||now==='reach'?w.angle:PI
       const turn=normTurn(aim-g.yaw)
       g.yaw+=clamp(turn,-dt*4.21,dt*4.21);g.angle=aim
       if(abs(turn)<.095){
          if(now==='walk')w.scene='reach'
          else if(now==='reach'){
             if(!w.aid||w.life<1.064||w.assist>=1)w.life+=dt
             if(w.life>4.06){
                w.route=trip(pileAt.x,pileAt.z+.441)
                w.wait=0;w.scene='carry'
             }
          }else if(now==='carry')w.scene='place'
          else w.wait+=dt
       }
    }
    const layer=smooth((w.life-.173)*1.44)
    const lift=smooth((w.life-1.183)/1.124)
    const tuck=smooth((w.life-2.174)/1.622)
    const set=smooth((w.wait-.163)/1.18)*(now==='place'?1:0)
    const away=smooth((w.wait-1.364)/.719)*(now==='place'?1:0)
    const grab=smooth((layer-.581)/.419)*(1-smooth(away*1.621))
    // Let the knees bend before her palms take weight. In a shallower
    // bend her left fingertips stopped above the cloth on the slope.
    const fold=(1.091*smooth(layer*1.174)*(1-lift)+.111*tuck+.187*set)*(1-away)
    const stand=smooth((w.life-.791)*4.162)
    g.gear.fold.value=fold
    const pace=(w.walking?1:0)
    // Keep her eyes on the far edge, with the neck in line with the
    // back as she squats. The torso is already leaning into the reach.
    const down=(layer-.447*tuck)*.161-.788*fold
    g.group.position.set(g.x,g.pace.floorHeight(g,dt,w.walking)-.016,g.z)
    g.group.rotation.y=g.yaw
    g.pace(g.step,pace,0,activeFace===g,0,null,voiceShape,down)
    const y0=w.start.y-g.group.position.y
    const ground=y0+.031
    const high=1.011+.022*Math.abs(cos(g.step))*pace+.009*sin(time*1.976)
    const rise=sin(lift*HALF)
    const take=ground*(1-rise)+high*rise
    const height=take+set*(pileAt.y+sizeTop(w)-g.group.position.y-take)
    const span=.299-.112*tuck-.028*set
    const reach=.316+.076*lift-.047*tuck+.057*set
    for(let i=0;i<2;i++){
       // The bleaching green falls across the width of the sheet.
       // Take the actual height of each corner before lifting it clear.
       const end=w.bed.rest[3*(i?10:54)+1]
       const start=(end-w.start.y+.006)*(1-rise)
       w.hand.set((i?-1:1)*span,height+start,reach)
       g.gear.grip(i,w.hand,grab,.819,-.517-.27*fold,.173)
    }
    if(w.scene==='walk'&&w.aid){shape(w,0,0,0,0,span)}
    if(w.scene!=='walk'){
       w.a.set(reach*sin(g.yaw)+g.x,height+g.group.position.y-.017,reach*cos(g.yaw)+g.z)
       shape(w,stand,lift,tuck,set,span)
       if(w.life>.8&&!w.rustled){
          w.rustled=true
          clothSound(.202)
       }
       if(tuck>.082&&!w.roll){
          w.roll=true;clothSound(.239)
       }
       if(w.scene==='place'&&w.wait>1.263&&!w.arrived){
          w.arrived=true
          clothSound(.337)
          owner.away=(owner.away||0)|(1<<w.i)
          if(w.got)owner.together=(owner.together||0)|(1<<w.i)
          store(owner)
          if(owner.away===7&&w.got&&!listening()){
             call('lawnUs','lawnCatch')
             owner.salute=true
          }
       }
       if(w.scene==='place'&&w.wait>2.14){
          cancel(w)
          g.daily.stop=g.daily.next=2;g.daily.clock=.1
       }
    }
    return w
 }
 function sizeTop(w){return w.size+.047}
 function clothSound(loud){
    if(dist(g.x,g.z)<13)rustle(1042,.389,loud/(1+.068*dist(g.x,g.z)**2),soundPlace(g.x,g.z))
 }

 // Pin the two hems to the people taking them. The centre trails on the
 // lawn, billows between two pairs of hands, then hangs over the forearms.
 // The edge keeps the same two points between her fingers as she
 // gathers the cloth. Pull the first folds with them, leaving the
 // other person's end free. Weight in at the end of the reach.
 const gripShift=[new V(),new V()],holdPoint=new V()
 function keepHem(p,rest,weight){
    if(weight<=.001)return
    const roll=g.gear.fold.value
    const a=.202*sin(.696*roll)-.224*sin(1.247*roll)
    const b=.039+.202*cos(.696*roll)+.224*cos(1.247*roll)
    for(let i=0;i<2;i++){
       const corner=i?10:54
       const offset=gripShift[i].copy(g.gear.hands[i].dest)
       offset.y-=.465
       offset.applyAxisAngle(frontG,-1.255*roll)
       offset.set(-offset.z,b+offset.y,a+offset.x).multiplyScalar(g.h)
       g.group.localToWorld(offset)
       offset.y=Math.max(rest[3*corner+1]+.012,offset.y-.009)
       offset.sub(holdPoint.fromBufferAttribute(p,corner))
    }
    const [right,left]=gripShift
    for(let row=0;row<24;row++){
       const tug=weight*(1-smooth(row/24))
       for(let j=0;j<=64;j++){
          const k=65*row+j,near=clamp((j-10)/44)
          holdPoint.fromBufferAttribute(p,k)
          holdPoint.addScaledVector(right,tug*near)
          holdPoint.addScaledVector(left,tug*(1-near))
          p.setXYZ(k,holdPoint.x,Math.max(rest[3*k+1]+.012*tug,holdPoint.y),holdPoint.z)
       }
    }
 }
 // Keep the original pieces of cloth, right down to the woven borders.
 function shape(w,stand,lift,tuck,set,span){
    const {sheet,rest,shadow}=w.bed
    const geo=sheet.geometry,{position:p}=geo.attributes
    const fx=sin(g.yaw),fz=cos(g.yaw),edge=w.a,other=w.b
    const both=w.aid||w.got?1:0
    const far=both?Math.max(w.assist,lift):0
    const ahead=.019+.029*tuck
    const slack=.26*tuck*(1-set)
    const tip=lift*both
    const sweep=both?tip*.315:.668*lift
    const grip=clamp(tuck+.03*lift)
    other.set(w.end.x-w.fx*(sweep*w.len+.046),w.end.y+far*(1.158+.081*sin(lift*PI)),w.end.z-w.fz*(sweep*w.len+.046))
    other.x+=(edge.x+fx*ahead-other.x)*tuck
    other.z+=(edge.z+fz*ahead-other.z)*tuck
    other.y+=(edge.y-.041-other.y)*tuck
    const limit=.5*w.width,pressed=stand*(1-set)
    w.span=span;w.widthB=(1-tuck)*(.388+(.5*w.width-.388)*(1-far))+.31*tuck
    const arc=both?.34-.148*sin(lift*3.142):.397
    const rise=arc*(1-tuck)+.566*tuck*(1-set)
    const sway=sin(g.step+.482)*.091*(w.walking?1:0)
    const ripple=.079*sin(time*4.39)*stand
    const billow=(lift*(1-tuck)*.233+.22*grip+abs(sway)+.029)*(1-set)
    // Angle and the fold depth are fixed along a row.
    for(let row=0,k=0;row<=86;row++){
       const v=row/86,arch=sin(v*PI)
       const tug=stand*(1-smooth((v-.155)/.71))
       const b=tug+(1-tug)*Math.max(far,lift)
       if(b<.0005){
          p.array.set(rest.subarray(k*3,(k+65)*3),k*3);k+=65
          continue
       }
       const r=v*v*(3-2*v)
       const half=(span+.134-.12*tuck)*(1-r)+w.widthB*r
       const xx=edge.x+(other.x-edge.x)*v,zz=edge.z+(other.z-edge.z)*v
       const center=edge.y+(other.y-edge.y)*v-arch*rise
       const drag=arch*(.153+billow*.47)*(1-set)
       const angle=arch*(sway+ripple)
       for(let j=0;j<=64;j++,k++){
          const u=(j-32)/32
          const wisp=(.5+.5*cos(27*u+4.11*v+ripple))*.091*(1-.615*arch)
          const fold=.044*sin(u*15+4.76*v+time*.48)+.031*cos(u*31-2.48*v)
          const crimp=arch*.04*cos(7.163*u+4*v-.74)
          const off=u*half+angle+crimp
          const back=drag+(fold+wisp)*(.07+slack*3.12)-.102*grip+sin(v*2*PI)*.117*tuck
          const rx=xx+off*fz+back*fx,rz=zz-off*fx+back*fz
          const ry=center+fold*(.091+arch)+.094*set*arch-.071*pressed*u*u*u*u+.043*tuck
          const k3=k*3,soil=rest[k3+1]
          const wanted=Math.max(ry,soil+.034*b)
          p.setXYZ(k,rest[k3]+b*(rx-rest[k3]),soil+b*(wanted-soil),rest[k3+2]+b*(rz-rest[k3+2]))
       }
    }
    keepHem(p,rest,stand)
    p.needsUpdate=true
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    shadow.material.opacity=.266*(1-.74*lift-.26*tuck)
 }
 function offer(w){
    if(activity||slot!==w||w.aid||raised(w.i)&&w.life>1.787||muddy(w.i,owner))return
    const first=C.position.clone(),turn=C.quaternion.clone(),head=new T.Quaternion(),eye=new V()
    const at=new V(),frame=new T.Matrix4()
    const end=w.end
    const a={
       kind:'twoEnds',table:true,streetAt:true,hand:new T.Vector2(),from:[x,z,yaw,pitch],low:crouch,
       hint:'Hold the near edge with E or the mouse until the cloth is up. Step away with Space.',
       putBack(){this.back??=time},
       undo(){this.putBack()},
       onStart(){
          w.aid=this
          if(w.life>1.05)w.life=1.05
          looseEnds.visible=true;leftPull.visible=rightPull.visible=false
          document.body.classList.add('atbench')
          $('finger').hidden=true
          if(!journey.comments.lawnGo){
             call('lawnGo')
             journey.comments.lawnGo=true
          }
       },
       onEnd(){
          looseEnds.visible=false
          if(!w.got){
             w.assist=0
             if(w.life>=1.064)w.life=1.064
          }
          w.aid=null
          C.position.copy(first)
          C.quaternion.copy(turn)
          C.updateMatrixWorld(true)
       },
       tick(dt){
          if(w!==slot)return endActivity()
          const part=this.back==null?0:time-this.back
          if(part>.54)return endActivity(true)
          const strength=smooth(this.t*1.731)*(1-smooth(1.89*part))
          const loom=smooth((w.life-1.093)*1.187)
          const move=smooth((w.life-2.17)/1.622)
          const hold=!this.back&&this.t>.361&&(keys.KeyE||holding)
          if(!w.got){
             if(hold){
                if(!w.assist)clothSound(.221)
                w.assist=clamp(w.assist+dt*.853)
             }else w.assist=clamp(w.assist-dt*.731)
             if(w.assist>=1){
                w.got=true
                if(!journey.comments.lawnFirst){
                   call('lawnFirst')
                   journey.comments.lawnFirst=true
                }
             }
          }
          const s=smooth(w.assist)
          const b=w.b
          const step=w.b
          const factor=smooth((w.assist-.097)*2.233)
          const height=.735+.857*s+.038*loom-.123*move
          const near=.522+.211*move
          eye.set(step.x+w.fx*near,end.y+height,step.z+w.fz*near)
          at.copy(step)
          at.x-=w.fx*(.302+.332*s)
          at.z-=w.fz*(.302+.332*s)
          at.y=end.y+.17+.867*s+.11*loom
          C.position.lerpVectors(first,eye,strength)
          C.quaternion.slerpQuaternions(turn,head.setFromRotationMatrix(frame.lookAt(eye,at,up)),strength)
          C.updateMatrixWorld(true)
          const pull=clamp(.471*smooth((this.t-.179)*2.76)+.774*factor)*strength*(1-smooth((move-.791)/.196))
          for(let sign of [-1,1]){
             const n=32+sign*Math.round(32*(.776+.079*s))
             const hand=new V().fromBufferAttribute(w.bed.sheet.geometry.attributes.position,65*86+n)
             hand.y+=.007
             fingertipsAt(a,hand,sign<0,pull,.173*sign)
          }
          const both=w.got&&move>.37
          if(both&&!w.took){
             w.took=true
             clothSound(.286)
             if(!journey.comments.lawnGive&&owner.together){
                call('lawnGive')
                journey.comments.lawnGive=true
             }
          }
          if(move>.927)this.putBack()
          if(!w.got&&!journey.comments.lawnOnly&&this.t>6.68&&!listening()){
             call('lawnOnly');journey.comments.lawnOnly=true
          }
       }
    }
    const key=!!keys.KeyE,button=holding
    startActivity(a)
    // A hand already holding the hem should keep its grip as we kneel.
    if(activity===a){keys.KeyE=key;holding=button}
 }
 return {turn,busy,ground,store,raised,load,job:()=>slot}
})()
