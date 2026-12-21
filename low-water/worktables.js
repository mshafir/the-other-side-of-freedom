
// Tools, counters and marks share room space. Looking closer never replaces the
// room with a menu. A virtual hand lets pointer lock and arrow keys use one ray.
const handPlane=new T.PlaneGeometry(1,1), coinShape=new T.CylinderGeometry(1,1,.999,36)
const knobShape=new T.SphereGeometry(1,20,12)
function vessel(profile,sides=32){
 return new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),sides)
}
function groupAt(parent,a=0,h=0,b=0){
 const o=new T.Group()
 o.position.set(a,h,b);parent.add(o)
 return o
}
function bit(parent,geometry,col,a,h,b,w,l,d,props={}){
 let mat=col?.isMaterial?col:new T.MeshStandardMaterial({color:col,roughness:.68,...props})
 let o=mesh(geometry,mat,parent)
 o.position.set(a,h,b);o.scale.set(w,l,d)
 o.receiveShadow=o.castShadow=true
 return o
}
function nail(parent,a,h,b,r=.018,metal=0x392a1c){
 return bit(parent,coinShape,metal,a,h,b,r,.011,r,{roughness:.32,metalness:.31})
}
function threadLine(parent,a,h,b,u,y,v,r,color){
 const base=new V(a,h,b),tip=new V(u,y,v)
 const o=bit(parent,pole,color,(a+u)/2,(h+y)/2,(b+v)/2,r,tip.distanceTo(base),r)
 o.quaternion.setFromUnitVectors(up,tip.sub(base).normalize())
 return o
}
function softSpot(parent,u,v,w,d,h=.002,opacity=.75){
 const spot=mesh(handPlane,new T.MeshBasicMaterial({map:shadowMap,opacity,transparent:true,depthWrite:false}),parent)
 spot.scale.set(w,d,1);spot.rotation.x=-HALF
 spot.position.set(u,h,v)
 return spot
}
function inkPlate(parent,u,y,v,w,d,draw,pw=1024,ph=Math.round(pw*d/w),extra={}){
 let texture=painted(draw,pw,ph)
 texture.anisotropy=4
 const s=mesh(handPlane,new T.MeshStandardMaterial({map:texture,roughness:.87,...extra}),parent)
 s.rotation.x=-HALF;s.position.set(u,y,v);s.scale.set(w,d,1);s.receiveShadow=true
 s.redraw=cb=>{
   let g=texture.image.getContext('2d')
   g.save();cb(g,pw,ph);g.restore();texture.needsUpdate=true
 }
 return s
}
function fleck(g,w,h,count=1250){
 let seed=1878
 function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<count;i++){
   g.fillStyle=i%3?'#44311016':'#fffbd936';g.fillRect(r()*w,r()*h,r()*4+.8,r()*1+.54)
 }
}
function placard(g,w,h,color='#e5cf9e',rule='#703721'){
 g.fillStyle=color;g.fillRect(0,0,w,h);fleck(g,w,h)
 g.strokeStyle=rule;g.lineWidth=3;g.strokeRect(9,9,w-18,h-18)
 g.lineWidth=1;g.strokeRect(15,15,w-30,h-30)
}
function inscription(g,words,u,v,size=34,color='#382117',style='italic',max){
 g.font=style+' '+size+'px Georgia';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
 g.fillText(words,u,v,max??10000)
}
function loopAt(parent,a,h,b,r,tube,color,arc=tau){
 let hoop=mesh(new T.TorusGeometry(r,tube,7,46,arc),new T.MeshStandardMaterial({color,roughness:.46,metalness:.19}),parent)
 hoop.rotation.x=-HALF;hoop.position.set(a,h,b);hoop.castShadow=hoop.receiveShadow=true
 return hoop
}
function smallRule(parent,u,v,w=1.51){
 const block=bit(parent,cube,0xbd9257,u,.015,v,w,.022,.067)
 inkPlate(parent,u,.027,v,w,.057,(g,a,b)=>{
   g.fillStyle='#bb975c';g.fillRect(0,0,a,b)
   for(let i=0;i<=144;i++){
     g.fillStyle='#482b22';g.fillRect(a*i/144,0,1.68,i%12?i%6?b*.3:b*.46:b*.7)
     if(!(i%12))inscription(g,String(i/12),a*i/144+6,b*.716,16)
   }
 },1200,64)
 return block
}
function spoolAt(parent,u,v,col=0x96543c,scale=1){
 const obj=groupAt(parent,u,0,v)
 for(let y of [.015,.153])bit(obj,coinShape,0xb88851,0,y,0,.073,.021,.073)
 bit(obj,coinShape,col,0,.084,0,.058,.124,.058)
 for(let k=0;k<12;k++){
   let hoop=loopAt(obj,0,.029+k*.01,0,.056,.0054,col)
   hoop.rotation.z=.056*sin(k)
 }
 nail(obj,0,.17,0,.022)
 obj.scale.setScalar(scale)
 return obj
}
// Keep the near plane underneath the ceiling, including the hoist
// and timbers over the mill. Once the eye has room to see both hands,
// widen the lens instead of sending it through the loft on a tall screen.
function tableScale(a,ratio,fov=68,limit=1.146){
 const full=Math.max(1,ratio/C.aspect)
 const d=Math.min(limit,full)
 const angle=full===d?fov:2*Math.atan(Math.tan(fov*PI/360)*full/d)*180/PI
 if(C.fov!==angle){C.fov=angle;C.updateProjectionMatrix()}
 a.view=true
 return d
}
function benchPosition(b){
 if(b.task.camera)return b.task.camera()
 const pos=b.work.position
 const d=tableScale(b.task,1.44)
 C.position.set(pos.x,pos.y+1.328*d,pos.z+.517*d+.025)
 C.rotation.set(-1.206,0,0);C.updateMatrixWorld(true)
}
function benchCursor(e,lock=false){
 const a=activity
 if(!a?.table)return
 const k=a.hand
 if(lock){
   k.x+=e.movementX*2/innerWidth
   k.y-=e.movementY*2/innerHeight
 }else{
   k.x=e.clientX*2/innerWidth-1
   k.y=1-e.clientY*2/innerHeight
 }
 k.x=clamp(k.x,-.994,.994);k.y=clamp(k.y,-.994,.994)
 if(a.onAim)a.onAim()
 else benchHit(a)
 if(holding)a.onPull?.()
}
function benchHit(a){
 const mouse=a.hand,last=a.hover
 a.hover=null;action=null
 let score=1.18
 let p=new V(),v=new V(),eye=C.position
 const ray=new V(mouse.x,mouse.y,.4).unproject(C).sub(eye).normalize()
 const vertical=a.vertical
 if(!vertical&&ray.y>-.1||vertical&&ray.z>-.08)return
 const at=a.board.position
 a.pointer.copy(ray).multiplyScalar(vertical?(at.z+vertical.z-eye.z)/ray.z:(at.y+(a.workY??.07)-eye.y)/ray.y).add(eye).sub(at)
 for(let item of a.parts){
   if(item.when&&!item.when())continue
   if(item.node){
     if(!item.node.visible)continue
     p.set(0,item.up||0,0);item.node.localToWorld(p)
   }else p.copy(item.at).add(at)
   v.copy(ray).multiplyScalar(vertical?(p.z-eye.z)/ray.z:(p.y-eye.y)/ray.y).add(eye).sub(p)
   if(vertical)v.z=v.y
   let diff=item.hit?item.hit(v.x,v.z):item.rect?Math.max(abs(v.x)/item.r,abs(v.z)/item.rect):hypot(v.x,v.z)/item.r
   if(diff<score){
     score=diff;a.hover=item
     action=()=>{
        if(a!==activity||a.endAt)return
        if(a.until>time){a.duringStroke?.(item);return}
        a.lastTouch=time
        item.fn(a.pointer)
        R.shadowMap.needsUpdate=true
     }
   }
 }
 const dot=$("finger")
 dot.hidden=false
 dot.style.left=50+mouse.x*50+'%'
 dot.style.top=50-mouse.y*50+'%'
 dot.className=(a.hover?'contact ':'')+(a.grip?'grip':'')
 if(a.hover!==last)a.newFocus?.(a.hover,last)
}
function beginBench(b){
 const a=b.task
 if(!a||activity)return
 a.t=0;a.hover=null;a.until=0;a.endAt=0
 a.hand.set(0,0)
 a.tick=dt=>{
   benchPosition(b)
   let xx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)
   let yy=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)
   if(xx||yy){
    a.hand.x=clamp(a.hand.x+dt*1.36*xx/C.aspect,-.98,.98)
    a.hand.y=clamp(a.hand.y+dt*1.36*yy,-.98,.98)
   }
   a.update?.(dt)
   if(a!==activity)return
   benchHit(a)
   const txt=typeof a.status==='function'?a.status():a.status||''
   if(!a.endAt)$("stance").textContent=txt
 }
 startActivity(a)
 document.body.classList.add("atbench")
 a.tick(.001)
}
// The final task update may put the props back while a gesture is still
// easing out. No close-view arm or contact shadow can stay on the table
// when the camera returns to the room.
const workHands=new WeakMap()
function workSurface(scene,u,v){
 const work=groupAt(scene,u,.857,v)
 const task={
  table:true,board:work,hand:new T.Vector2(),parts:[],pointer:new V(),
  clearHands(){work.traverse(node=>workHands.get(node)?.())},
  part(name,node,r,fn,when,up=0){
    const part={name,node,r,fn,when,up}
    this.parts.push(part);return part
  },
  area(name,x,h,z,rx,rz,fn,when){
    const part={name,at:new V(x,h,z),r:rx,rect:rz,fn,when}
    this.parts.push(part);return part
  },
  leave(wait=1.1){
    this.endAt=time+wait
    $("stance").textContent=""
  },
  feel(f=290){impact(f,0,.039,.092)}
 }
 return {work,task}
}

