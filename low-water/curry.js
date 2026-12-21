// Real shoulder and tack in the street. A stroke erases the dust where the
// bristles actually travel. Each side of the mare has its own patch of coat.
const currySeed=seed,curryWorks=(()=>{
 const finish=painted((g,w,h)=>{
    g.clearRect(0,0,w,h)
    for(let k=0;k<2;k++){
       const left=k*256
       for(let i=0;i<9;i++){
         const x=left+117+44*cos(i*4.261+k)+rand()*33,y=106+48*sin(i*4.261+k)+rand()*33,r=20+rand()*37
         let spot=g.createRadialGradient(x,y,0,x,y,r)
         spot.addColorStop(0,'#bca27de2')
         spot.addColorStop(.43,'#a39065a3')
         spot.addColorStop(1,'#83643f00')
         g.fillStyle=spot;g.fillRect(x-r,y-r,r*2,r*2)
       }
       for(let i=0;i<1878;i++){
          const x=left+139+84*cos(i*3.133)*rand(),y=135+86*sin(i*3.142+1.714)*rand()
          g.fillStyle=i%7?'#7146227a':'#ccb382ae'
          g.beginPath();g.arc(x,y,.23+1.64*rand(),0,tau);g.fill()
       }
       for(let i=0;i<3756;i++){
          const x=left+127+75*sin(i*.772)*rand(),y=127+86*cos(i*4.4981)*rand()
          g.strokeStyle=i%4?'#301c092a':'#fae9b956'
          g.lineWidth=.71
          g.beginPath();g.moveTo(x,y);g.lineTo(x+3.8,y+9.1);g.stroke()
       }
    }
 },512,256)
 const dust=finish.image,g=dust.getContext('2d'),clean=g.getImageData(0,0,512,256)
 const brush=locals.daniel.daily.goods.clone()
 S.add(brush);brush.visible=false
 const hand=groupAt(S),cuff=makeFist(hand,'palm')
 hand.visible=false;hand.traverse(o=>o.castShadow=false)
 let last=0,stamp=null
 function coat(force=false){
    if(!force&&stamp===journey.seen&&last===journey.day)return
    stamp=journey.seen;last=journey.day
    g.putImageData(clean,0,0)
    for(let side of [1,-1])if(did(side))g.clearRect(side>0?256:0,0,256,256)
    finish.needsUpdate=true
 }
 const did=side=>journey.seen[side>0?'groomR':'groomL']===journey.day+1
 const mark=side=>journey.seen[side>0?'groomR':'groomL']=journey.day+1
 function rub(side,t,u){
    const at=b=>[256*((b.z+.82)/.621+(side>0?1:0)),256*(1-(b.y-.741)/.659)]
    const prev=at(t),now=at(u)
    g.save()
    g.globalCompositeOperation='destination-out';g.lineCap='round'
    for(const [w,strength]of [[72,.34],[58,.65],[48,.964]]){
       g.strokeStyle='rgba(0,0,0,'+strength+')'
       g.lineWidth=w
       g.beginPath();g.moveTo(...prev);g.lineTo(...now);g.stroke()
    }
    g.restore()
    finish.needsUpdate=true
 }
 return {finish,coat,rub,mark,did,brush,hand,cuff}
})()
seed=currySeed
function roadSplashes(s){
 const name='varying vec3 carryDust;'
 s.uniforms.coatMap={value:curryWorks.finish}
 s.vertexShader=name+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   carryDust=vec3(-position.x,position.y,position.z)*2.71419135;
 `)
 s.fragmentShader=name+'uniform sampler2D coatMap;'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 grit=vec2((carryDust.x+.82)/.621,(carryDust.y-.741)/.659);
    vec4 clods=texture2D(coatMap,vec2(.5*(grit.x+step(0.,carryDust.z)),grit.y));
    float mask=smoothstep(0.,.17,min(min(grit.x,1.-grit.x),min(grit.y,1.-grit.y)));
    float hair=sin(dot(carryDust.xy,vec2(1883.,794.))+17.*sin(41.*carryDust.x+7.*carryDust.z));
    diffuseColor.rgb=mix(diffuseColor.rgb,clods.rgb*.61,mask*clods.a*.95);
    diffuseColor.rgb*=1.+hair*.093*(1.-smoothstep(.8,1.8,vViewPosition.z))*mask;
 `)
}
function brushInHand(pos,q){
 const {brush,hand,cuff}=curryWorks
 brush.position.copy(pos);brush.quaternion.copy(q)
 hand.visible=brush.visible=true
 hand.position.copy(pos)
 hand.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(.147,-.19,-HALF,'YXZ')))
 const elbow=fromEyes(.285,-.347,.064)
 hand.worldToLocal(elbow).sub(cuff.position)
 cuff.scale.y=clamp(elbow.length()/.445,.813,2.485)
 cuff.quaternion.setFromUnitVectors(up,elbow.normalize())
}
function borrowBrush(){
 if(tailWatch||activity||journey.seen.brush)return
 const {brush,hand}=curryWorks,dan=locals.daniel,f=dan.daily
 const p=f.goods.getWorldPosition(new V()),q=f.goods.getWorldQuaternion(new T.Quaternion())
 const rot=C.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(.526,.063,-.41)))
 const pos=new V(),turn=new T.Quaternion()
 startActivity({
   kind:'groom',streetAt:dan,zoom:true,
   hint:'Brush the mare by reaching for the mud on her shoulder.',
   onStart(){
      sayHere(dan,'combPass','combBack')
      f.borrow=true;f.goods.visible=false
   },
   tick(dt){
      const t=this.t,lift=smooth(t*1.877),drop=smooth((t-1.153)*1.76)
      faceVisitor(dan,dt,1.541)
      pos.lerpVectors(p,fromEyes(.074,-.065-.521*drop,-.346),lift)
      turn.slerpQuaternions(q,rot,lift)
      brushInHand(pos,turn)
      hand.visible=t>.123
      dan.gear.grip(1,dan.group.worldToLocal(p.clone()),1-lift,.87,-.29,.123)
      if(t>.287&&!this.rustled){this.rustled=true;rustle(892,.281,.147)}
      if(t>1.692)endActivity(true)
   },
   onEnd(){
      journey.seen.brush=1;f.borrow=false
      brush.visible=hand.visible=false
      dan.gear.grip(1,null,0)
   }
 })
}
locals.daniel.daily.touch=d=>{
 if(d>2.43||activity||journey.seen.brush||!befriended||tailWatch||escortActive())return
 const p=localPoint(locals.daniel.daily.goods)
 reach(p.x,p.y,p.z,.217,borrowBrush)
}
function keepCurry(s,distance){
 curryWorks.coat()
 if(!distance)return
 if(shoreDistance(s.u,s.v)<13.6)journey.seen.riverRide=journey.day+1
}
function coatContact(s){
 if(activity||s.path||!journey.seen.brush||journey.appleInHand)return
 const q=ridingHorse.worldToLocal(new V(x,eye,z))
 if(abs(q.x)<.238)return
 const side=Math.sign(q.x),p=localPoint(ridingHorse,.24*side,1.113,-.503)
 reach(p.x,p.y,p.z,.241,()=>groomShoulder(s,side))
}
function groomShoulder(s,side){
 if(activity||tailWatch||!ridingHorse.visible)return
 const {brush,hand}=curryWorks
 const origin=C.position.clone(),turn=C.quaternion.clone()
 const target=localPoint(ridingHorse,.23*side,1.126,-.507)
 const frame=new T.Matrix4()
 const ray=new T.Raycaster()
 const grip=new T.Quaternion(),start=new T.Quaternion(),at=new V(),be=new V()
 const tag=new V(),prev=new V()
 let hit,off=-5,grab=0,drag=false,beneath=0,noise=0,travel=0
 const covered=new Set(),progress=curryWorks.did(side)
 let cleaned=progress
 function surface(a){
    saddleHorse.updateWorldMatrix(true,true)
    ray.setFromCamera(a.hand,C)
    const p=ray.intersectObject(saddleHorse.children[0],true)[0]
    if(!p)return
    const spot=ridingHorse.worldToLocal(p.point.clone())
    if(spot.z<-.786||spot.z>-.307||spot.y<.837||spot.y>1.372||side*spot.x<.065)return
    const n=p.face.normal.clone().transformDirection(p.object.matrixWorld)
    if(n.dot(ray.ray.direction)>0)n.negate()
    return {p,spot,n}
 }
 function contact(touch,a){
    const pos=touch.spot
    const down=prev.y-pos.y,along=pos.z-prev.z
    const dist=hypot(down,along)
    if(!drag||dist>.149){drag=true;prev.copy(pos);return}
    if(dist<.002)return
    if(down+.42*along>0){
       curryWorks.rub(side,prev,pos)
       if(time>noise){
          noise=time+.109
          rustle(743+dist*6303,.121,.134)
          rustle(3423,.178,.049,.016)
       }
       travel+=dist
       if(!cleaned){
          covered.add(Math.round(pos.y*11)*70+Math.round(pos.z*10))
          if(travel>.149&&beneath===0){
             beneath=1;s.scratch=time;s.side=side
             cue('snort',.23,side*.258,.83)
             if(!listening())converse(journey.seen.brushed?'combSpot':'combItch')
          }
          if(travel>.82&&covered.size>=8){
              curryWorks.mark(side);journey.seen.brushed=1;cleaned=true
              journey.seen.groomTrip=journey.day+1
              s.scratch=time;s.side=side
              cue('snort',.13,side*.438,1.121,.211)
              if(!progress&&!recentlySaid('combBoast',112))converse('combBoast')
          }
       }else if(!beneath&&travel>.232){s.scratch=time;s.side=side;beneath=1;cue('snort',.148,0,.91)}
    }
    prev.copy(pos)
 }
 const a={kind:'curry',streetAt:true,hand:new T.Vector2(),table:true,from:[x,z,yaw,pitch],low:crouch,
   progress:()=>[side,travel,covered.size,grab,hit?.spot.toArray()],
   hint:'Hold E or the mouse and stroke down from neck to shoulder. Space steps away.',
   putBack(){this.back??=time},
   undo(){this.putBack()},
   onStart(){
     document.body.classList.add('atbench')
     tieUp()
   },
   onAim(){
     const dot=$('finger')
     hit=surface(a)
     dot.hidden=!!(a.back||a.t<.432||a.grip&&hit)
     dot.style.left=50+50*a.hand.x+'%'
     dot.style.top=50-50*a.hand.y+'%'
     dot.className=hit?'contact':''
   },
   tick(dt){
      const leave=this.back==null?0:time-this.back
      if(leave>.493){endActivity(true);return}
      const w=smooth(a.t*2.154)*(1-smooth(leave*2.084))
      const eye=localPoint(ridingHorse,side*(.246+.661*Math.max(1,.79/C.aspect)),1.275,-.517)
      C.position.lerpVectors(origin,eye,w)
      C.quaternion.slerpQuaternions(turn,start.setFromRotationMatrix(frame.lookAt(eye,target,up)),w)
      C.updateMatrixWorld(true);positionMare(s,0)
      moveOver(a,dt);a.onAim()
      a.grip=!!((holding||keys.KeyE)&&hit&&!a.back&&a.t>.427)
      grab+=((a.grip?1:0)-grab)*clamp(13.8*dt)
      if(a.grip)contact(hit,a)
      else drag=false
      if(hit){
         const {p,n}=hit
         tag.copy(n)
         const front=new V(0,-1,.347).applyQuaternion(ridingHorse.quaternion)
         front.addScaledVector(n,-n.dot(front)).normalize()
         frame.makeBasis(new V().crossVectors(n,front).normalize(),n,front)
         grip.setFromRotationMatrix(frame)
         at.copy(p.point)
      }
      const d=hit?1:0
      off=off<0?d:off+(d-off)*clamp(dt*9.763)
      const home=fromEyes(.282,-.233-.358*(1-w),-.471)
      const press=be.copy(at).addScaledVector(tag,.088+.047*(1-grab))
      const idle=C.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(.95,-.11,-.344)))
      brushInHand(home.lerp(press,w*off),idle.slerp(grip,w*off))
   },
   onEnd(){
     if(!progress&&cleaned)curryWorks.coat(true)
     brush.visible=hand.visible=false
     C.position.copy(origin);C.quaternion.copy(turn);C.updateMatrixWorld(true)
   }
 }
 startActivity(a)
}
