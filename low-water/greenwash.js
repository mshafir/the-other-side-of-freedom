// Laundry on the grass. A hoof or a shoe leaves its own mark, at the
// actual place and angle of contact. Only the player and the player's mare
// can dirty it, and no choice here can block Martha's dispute.
const greenWash=(()=>{
 const lawn=groupAt(S),stampPanes=[]
 const markN=768
 const holder=groupAt(S)
 const cuff=makeFist(holder,'palm')
 holder.visible=false
 let cleanGrace=0,dirt=null,lastDab=0,line=null,lastTread=-40,owner=null,voiceAt=0
 function corner(plot,u,v){
    const [x,z,w,l,a]=plot
    const p=w*(u-.5),q=l*(v-.5)
    return [x+cos(a)*p+sin(a)*q,z+cos(a)*q-sin(a)*p]
 }
 function lump(i,u,v){
   const phase=u*15+v*13.81+i
   const wrinkle=.0033*cos(phase*3+sin(phase))+.0051*sin(49*u-24*v+i)+.00271*cos(142*u+.346+v*13)
   const drape=.019*cos(17*u+i+sin(v*3))+.0047*cos(13.54*v-5*u)
   const crease=Math.exp(-1631*(v-.67+.133*u-.057*cos(4*u+i))**2)
   const edge=Math.max(abs(u-.5),abs(v-.5))
   const fold=.021*smooth((edge-.455)/.044)*(.712+.69*cos(27*u-14*v+i))
   return .049+drape*.846+wrinkle-.0125*crease+fold-.008*smooth((edge-.439)/.059)
 }
 function surface(i,u,v){
   const [x,z]=corner(bleachPlots[i],u,v)
   return new V(x,streetHeight(x,z)+lump(i,u,v),z)
 }
 for(const [i,plot]of bleachPlots.entries()){
    const fresh=blueEdge([0,2,1][i],i===0)
    const map=painted(g=>g.drawImage(fresh.image,0,0),markN,markN)
    map.anisotropy=6
    const geo=fabricForm(64,86,(u,v)=>{
      const p=surface(i,u,v)
      return [...p.toArray(),clamp(.77+3.14*lump(i,u,v)+.032*cos(u*74+v*15+i),.71,1.095)]
    })
    const sheet=mesh(geo,washMaterial(map),lawn)
    sheet.receiveShadow=true;sheet.castShadow=true
    stampPanes.push({map,fresh: fresh.image,plot,sheet,rest:geo.attributes.position.array.slice()})
    // A soft cut under the edge, without suppressing the grass around it.
    const base=fabricForm(17,25,(u,v)=>{
       const [x,z]=corner(plot,u*1.061-.0305,v*1.053-.0265)
       return [x,streetHeight(x,z)+.012,z,1]
    })
    const shadow=mesh(base,new T.MeshBasicMaterial({color:0x181802,transparent:true,opacity:.266,depthWrite:false,side:T.DoubleSide}),lawn)
    shadow.renderOrder=-1
    stampPanes[i].shadow=shadow
 }
 lawn.visible=false
 // A wadded piece of wet rag under the fingers.
 const rag=fabricForm(27,27,(u,v)=>{
    const x=u-.5,z=v-.5,h=.017*sin(x*14.181+z*10.45)+.011*cos(32*z+4*x)+.007*sin(35*x-3*z)
    const radius=1-.345*(x*x+z*z)
    return [x*.166*radius,.017-.034*radius+h*.69,z*.174*radius,.864+h*5.88]
 })
 const cloth=mesh(rag,pieceLinen(2,false,0xbab6a8))
 cloth.receiveShadow=true;cloth.visible=false
 function state(){
    if(dirt&&dirt===journey.lawn&&owner===journey&&dirt.day===journey.day)return dirt
    owner=journey
    dirt=(journey.lawn?.day===journey.day?journey.lawn:null)||
       (journey.lawn={day:journey.day,boots:[],miss:0,helps:0})
    line=null;lastTread=-40;voiceAt=cleanGrace=0
    redraw()
    return dirt
 }
 function paint(g,b,w,d){
    const [,u,v,a,kind,strength]=b
    g.save()
    g.scale(markN/w,markN/d)
    g.translate(w*u,d*v)
    g.rotate(-a)
    // Irregular islands of silt on the leather or in the open shoe.
    const path=new Path2D(kind?
      'M -54 -22 Q -69 18 -42 46 Q 0 81 42 46 Q 69 18 54 -22 L 36 -48 L 31 -34 Q 59 37 4 40 Q -59 37 -31 -34 L -36 -48 Z':
      'M -31 -64 Q -31 -43 -48 19 Q -72 114 -22 143 Q 17 161 46 134 Q 66 91 47 23 Q 32 -17 30 -64 Z M -34 -70 L -34 -122 Q -26 -154 26 -139 Q 40 -136 34 -70 Z')
    g.scale(.001,.001)
    g.save()
    g.fillStyle='#4c2d16';g.globalAlpha=.493*strength
    g.fill(path)
    g.clip(path)
    for(let k=0;k<286;k++){
       const x=56.83*sin(k*35.321+a),z=(kind?59:144)*cos(k*6.1377+a*3)
       const r=1+6.51*(1+sin(4.6*k+u))
       g.fillStyle=k%4===1?'#927756':k%4===0?'#523217':'#302213'
       g.globalAlpha=(.159+.303*abs(sin(k*5.173)))*strength
       g.fillRect(x-r,z-r,r*1.89,r*1.935)
    }
    g.restore()
    for(let k=0;k<104;k++){
       const phi=k*1.371,rad=.86+.468*abs(sin(k*7.228+u))
       g.globalAlpha=abs(sin(k*.48))*.588*strength
       g.fillStyle='#4c320f'
       g.fillRect(cos(phi)*61*rad,sin(phi)*(kind?62:127)*rad,1.71+k%5,1.73+k%3)
    }
    g.restore()
 }
 function redraw(only=-1){
    for(const [i,{map,fresh,plot}]of stampPanes.entries()){
      if(only>=0&&i!==only)continue
      const g=map.image.getContext('2d')
      g.drawImage(fresh,0,0)
      for(const b of dirt.boots)if(i===b[0])paint(g,b,plot[2],plot[3])
      map.needsUpdate=true
    }
 }
 function mark(stamp){
   if(stamp.owner===tread.boston&&time<cleanGrace)return
   for(const [i,b]of bleachPlots.entries()){
      const [u,v]=clothSpace(b,stamp.u,stamp.v)
      if(u<0||u>1||v<0||v>1)continue
      const d=state(),horse=stamp.shape===2
      if((d.away||0)&(1<<i)||carryingWash.raised(i)||d.boots.length>=17)return
      const height=horse?.861:.75
      const theta=Math.atan2(stamp.x,stamp.z)-b[4]
      d.boots.push([i,u,v,theta,+horse,height])
      redraw(i)
      rustle(604,.14,.081,soundPlace(stamp.u,stamp.v),0)
      if(time-lastTread>3.59&&!line&&dist(locals.hyde.x,locals.hyde.z)<11.86){
        d.miss++
        if(horse&&!d.hoof){line=['lawnHoof'];d.hoof=true}
        else if(!horse&&!d.boot){line=['lawnBoot','lawnSorry'];d.boot=true}
        else if(d.miss===2)line=['lawnMore']
        else if(horse&&d.miss===3)line=['lawnToo']
        voiceAt=time+.197
      }
      lastTread=time
      break
   }
 }
 function call(words){
    const g=locals.hyde
    if(listening())converse(...words)
    else sayHere(g,...words)
    g.gaze=time+4
    ambientDue=time+7
 }
 function tick(dt){
    if(!(lawn.visible=phase===0&&!room&&dist(297,108)<47))return
    const d=state()
    carryingWash.ground(dt,d)
    if(dist(297,108)>12.9){line=null;return}
    if(!listening()&&line&&time>voiceAt&&!transition&&!fieldMap){
       call(line);line=null
    }
    if(activity||tailWatch||transition||watching||!d.boots.length)return
    for(const b of d.boots){
       const [i,u,v]=b,spot=surface(i,u,v)
       if(dist(spot.x,spot.z)<2.86)reach(spot.x,spot.y,spot.z,.274,()=>clean(b))
    }
 }

 function clean(focus){
    if(activity||tailWatch||phase||room)return
    const [i,u,v]=focus
    const [,,width,len,gamma]=bleachPlots[i]
    const centre=surface(i,u,v)
    const look=yaw
    const upRoad=new V(-sin(look),0,-cos(look)),right=new V(-upRoad.z,0,upRoad.x)
    const high=.733*Math.max(1,.691/C.aspect)
    const start=C.position.clone(),turn=C.quaternion.clone()
    const eye=centre.clone().addScaledVector(upRoad,-.264)
    eye.y+=high
    const target=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,centre,up))
    const ray=new T.Ray(),table=new T.Plane(up,-centre.y),p=new V(),previous=new V()
    let contact=false,washed=0,seedAt=0
    const a={
      kind:'green',table:true,streetAt:true,from:[x,z,yaw,pitch],low:crouch,hand:new T.Vector2(),
      hint:'Hold the cloth against a muddy print and rub with the mouse, arrows or WASD.',
      onStart(){
         document.body.classList.add('atbench')
         $('finger').hidden=true
         if(!journey.comments.lawnDamp){call(['lawnDamp']);journey.comments.lawnDamp=true}
         else if(dirt.boots.length>2&&!journey.comments.lawnMore2){
             call(['lawnMore2']);journey.comments.lawnMore2=true
         }
         line=null
      },
      onEnd(){
          if(washed)cleanGrace=time+3.5
          holder.visible=cloth.visible=false
          if(!washed&&!journey.comments.lawnLeave){call(['lawnLeave']);journey.comments.lawnLeave=true}
      },
      onAim(){},
      undo(){this.putBack()},
      putBack(){this.back??=time},
      tick(dt){
         moveOver(a,dt)
         const leave=this.back==null?0:time-this.back
         if(leave>.546)return endActivity(true)
         const weight=smooth(this.t*1.92)*(1-smooth(leave*1.881))
         C.position.lerpVectors(start,eye,weight)
         C.quaternion.slerpQuaternions(turn,target,weight)
         C.updateMatrixWorld(true)
         holder.visible=cloth.visible=weight>.442
         if(!holder.visible)return
         ray.origin.copy(C.position)
         ray.direction.set(a.hand.x,a.hand.y,.41).unproject(C).sub(C.position).normalize()
         if(!ray.intersectPlane(table,p))return
         const [du,dv]=clothSpace(bleachPlots[i],p.x,p.z)
         const uu=clamp(du,.018,.982),vv=clamp(dv,.016,.984)
         const actual=surface(i,uu,vv)
         const press=weight>.986&&!this.back&&(keys.KeyE||holding)
         const step=clamp(actual.distanceTo(previous),0,.073)
         const water=press?.014:.072
         cloth.position.copy(actual);cloth.position.y+=water+.007
         const roll=.053*sin(time*8.87)
         cloth.rotation.set(.027,look+.341+roll,.031,'YXZ')
         holder.position.copy(cloth.position).addScaledVector(right,.055).addScaledVector(upRoad,-.03)
         holder.position.y+=.063+.0052*sin(9.38*time)
         holder.rotation.set(-.284+.091*roll,look+.323+roll,1.745,'YXZ')
         curArm(holder,cuff,right,upRoad)
         if(press&&contact&&step>.0007){
            if(time>lastDab){
               rustle(1001+633*step,.149,.056+step*1.17,.05,.022)
               lastDab=time+.107
            }
            let change=false
            for(const b of dirt.boots){
               if(b[0]!==i||!b[5])continue
               const dx=(uu-b[1])*width,dz=(vv-b[2])*len
               const distance=hypot(dx,dz)
               if(distance>.224)continue
               const f=.114+smooth((.224-distance)/.153)
               b[5]=Math.max(0,b[5]-step*f*1.317)
               change=true
               if(!b[5]){
                  washed++;seedAt=time;dirt.helps++
                  if(dirt.boots.some(e=>e[5]>.01)&&!focus[4]&&!journey.comments.lawnHeel&&dirt.boots.length>1){
                     if(!listening()){call(['lawnHeel']);journey.comments.lawnHeel=true}
                  }
               }
            }
            if(change){
               dirt.boots=dirt.boots.filter(b=>b[5]>0)
               redraw(i)
               if(!dirt.boots.length){
                  call(['lawnBetter'])
                  journey.seen.helpedHyde=journey.day+1
               }
            }
         }
         contact=!!press;previous.copy(actual)
         if(washed&&time-seedAt>.651){
            const any=dirt.boots.some(b=>b[0]===i&&hypot(width*(b[1]-u),len*(b[2]-v))<.372)
            if(!any)this.putBack()
         }
      }
    }
    startActivity(a)
 }
 return {tick,mark,clean,surface,lawn,cloth,init:state,stampPanes}
})()
