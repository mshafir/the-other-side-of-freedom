// Tools left on porch benches and things hung over a rail. These sit on the
// surfaces already in the street and introduce the work inside. The actor
// and the object respond separately. Reaching through a wall is excluded.
const shopYards=(()=>{
 const stalls=[]
 function at(u,v,h=.523,s=1){
    const root=groupAt(S,u,height(u,v)+h,v)
    root.rotation.y=s>0?0:PI
    root.visible=false
    const stall={root,u,v,work:[],tick:null,close:38}
    stalls.push(stall)
    return stall
 }
 function handle(stall,p,radius,doit,near=2.457,available=()=>true){
   stall.work.push({p,radius,doit,near,available})
 }
 function contact(stall,obj,a,h,b,r,doit,near=2.457,available=()=>true){
    handle(stall,()=>localPoint(obj,a,h,b),r,doit,near,available)
 }
 function sayOnce(key,person,words,mayWait=false){
    if(journey.comments[key]||!person||person.hidden||listening()&&mayWait)return false
    const g=person
    if(!g.group.visible||dist(g.x,g.z)>13.243)return false
    if(listening())converse(...words)
    else sayHere(g,...words)
    g.gaze=time+3.421
    journey.comments[key]=true
    ambientDue=time+7
    return true
 }
 function tick(dt){
    const offer=!phase&&!room&&!activity&&!fieldMap&&!rowTask&&!tailWatch&&!escortActive()&&!transition&&!inYard
    for(let s of stalls){
       const d=dist(s.u,s.v)
       const view=!room&&phase<2&&d<61
       if(!(s.root.visible=view))continue
       if(d<s.close)s.tick?.(dt,d,offer)
       if(!offer||d>6)continue
       for(const {p,radius,doit,near,available}of s.work){
          if(!available())continue
          const hit=p()
          if(dist(hit.x,hit.z)>near||blocked(x,z,hit.x,hit.z,crouch))continue
          reach(hit.x,hit.y,hit.z,radius,doit)
       }
    }
 }
 return {at,handle,contact,sayOnce,tick,stalls}
})()
// A caller can ask someone to come to a piece of work nearby. Leave their
// usual round untouched. Take them back to the point they left before
// resuming it, even when the player walks off or skips the demonstration.
function goToRail(g,u,v,face,reach,wait=8.2){
 const f=g?.daily
 if(!f||f.errand)return false
 const path=[ [g.x,g.z],...footPath(g.x,g.z,u,v,1024,free,1,true),[u,v] ]
 const stops=[path[0]]
 for(let n=0;n+1<path.length;){
    let k=path.length-1
    while(k>n&&!quietRun(...path[n],...path[k]))k--
    if(k===n)return false
    stops.push(path[k])
    n=k
 }
 f.errand={session:journey,day:journey.day,stops,n:1,reach,face,wait,start:time,blocked:0}
 return true
}
function byRail(g,dt){
 const f=g.daily,a=f.errand
 if(journey!==a.session||journey.day!==a.day){
    f.errand=null
    g.x=a.stops[0][0];g.z=a.stops[0][1]
    return false
 }
 if(a.there){
    g.gaze=time+.372;g.angle=a.face
    if((a.wait-=dt)>0&&dist(g.x,g.z)<13)return false
    a.there=false;a.back=true;a.n--
 }
 const [u,v]=a.stops[a.n],d=hypot(u-g.x,v-g.z)
 const step=Math.min(1,.684/Math.max(.001,d))
 if(d<.074){
    if(!a.back&&a.n===a.stops.length-1){
       a.there=true
       a.reach?.(a)
       return false
    }
    if(a.back&&a.n===0){f.errand=null;return false}
    a.n+=a.back?-1:1
    return false
 }
 g.angle=Math.atan2(u-g.x,v-g.z)
 if(dist(g.x+(u-g.x)*step,g.z+(v-g.z)*step)<.526){
    if((a.blocked+=dt)>1.83&&!a.back){a.back=true;a.n--}
    return false
 }
 a.blocked=0
 if(!movePerson(g,u,v,1.38,dt)&&!a.back){a.back=true;a.n--;return false}
 return true
}
// Dry goods are rendered in outdoor light and use the regular contact
// shadow pass. Keep unanimated parts in a couple of geometry batches.
function joinGoods(group,material,skip=()=>false){
 const things=[],geo=[]
 group.updateWorldMatrix(true,true)
 const back=new T.Matrix4().copy(group.matrixWorld).invert()
 group.traverse(o=>{
    if(!o.isMesh||o.material.map||o.material.transparent||o.material.vertexColors||skip(o))return
    const p=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    if(!p.attributes.uv)p.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.attributes.position.count*2),2))
    p.applyMatrix4(new T.Matrix4().multiplyMatrices(back,o.matrixWorld))
    const tone=o.material.color,n=p.attributes.position.count,color=new Float32Array(n*3)
    for(let k=0;k<n;k++)tone.toArray(color,k*3)
    p.setAttribute('color',new T.BufferAttribute(color,3))
    geo.push(p);things.push(o)
 })
 if(!geo.length)return
 const out=mesh(joinGeometry(geo),material||osier,group)
 out.receiveShadow=out.castShadow=true
 for(const o of things)o.removeFromParent()
 return out
}

// At arm's length. Look down at the same bench as the one you reached
// from the lane. The objects always live here, including their contact
// shadows. Keep the hands and camera in this local frame.
function leanOver(stall,person,kind,movement,first){
 if(activity||tailWatch||transition||inSaddle()||escortActive())return
 const start=C.position.clone(),turn=C.quaternion.clone(),head=new T.Quaternion(),look=new T.Matrix4()
 const a={
    kind,table:true,streetAt:person,hand:new T.Vector2(),low:crouch,from:[x,z,yaw,pitch],first,
    near(...point){return localPoint(stall.root,...point)},
    tell(key,...rest){return shopYards.sayOnce(key,person,[key,...rest])},
    onAim(){shownAt(this,this.spots())},
    onStart(){
       looseEnds.visible=true;leftPull.visible=rightPull.visible=false
       document.body.classList.add('atbench')
       this.begin?.()
    },
    putBack(){this.back??=time},
    undo(){this.putBack()},
    onEnd(){
       looseEnds.visible=false
       C.position.copy(start);C.quaternion.copy(turn);C.updateMatrixWorld(true)
       this.finish?.()
       person.gaze=time+1.1
    },
    tick(dt){
       if(this.back!=null&&time-this.back>.537)return endActivity(true)
       this.weight=smooth(this.t*1.88)*(1-smooth(this.back==null?0:(time-this.back)*1.933))
       const [u,h,v,r,ratio,aa=0]=this.focus
       const k=r*Math.max(1,1.168/C.aspect)
       const eye=localPoint(stall.root,u+k*aa,h+k,v+ratio*k),centre=localPoint(stall.root,u,h,v)
       C.position.lerpVectors(start,eye,this.weight)
       C.quaternion.slerpQuaternions(turn,head.setFromRotationMatrix(look.lookAt(eye,centre,up)),this.weight)
       C.updateMatrixWorld(true)
       person.gaze=time+1.33
       faceVisitor(person,dt,1.38)
       moveOver(this,dt)
       this.advance(dt)
       this.onAim()
    }
 }
 movement(a)
 startActivity(a)
}

