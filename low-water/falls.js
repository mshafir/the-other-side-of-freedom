// The two ends of a parbuckle. Each is a continuous piece of rope from
// its fastening on the quay, round the belly of a rolling cask and out
// through a fist. Straight lengths end at tangent points on the barrel.
// Stretch these spans while retaining the actual pitch of the strands.
// Unroll a three-strand lay. Tiny variations belong to individual fibres,
 // not the screen, so the pitch passes through Boston's grip as he pays out.
function hempLay(){
 const surface=painted((g,w,h)=>{
    const image=g.createImageData(w,h),p=image.data
    for(let i=0;i<w*h;i++){
       const x=i%w,y=Math.floor(i/w)
       const t=x/w,v=y/h
       const twist=t*3+v*2
       const f=twist-Math.floor(twist)
       const edge=Math.max(0,1-4*(f-.5)**2)
       const wash=.291+.779*edge**.538+.106*cos(tau*(9*f-v))+.071*sin(tau*(17*f+t))
       const tone=wash*(.856+.252*grainAt(x,y)+.105*sin(tau*(t*9+v*5)))
       p.set([188*tone,148*tone,97*tone,255],i*4)
    }
    g.putImageData(image,0,0)
 },144,128)
 surface.wrapS=surface.wrapT=T.RepeatWrapping
 surface.anisotropy=4
 return new T.MeshStandardMaterial({map:surface,roughness:.859,side:T.DoubleSide})
}
function aFall(parent,s){
 const f=groupAt(parent)
 const arm=groupAt(parent)
 if(s<0)arm.scale.x=-1
 const wrist=makeFist(arm)
 arm.traverse(o=>o.castShadow=false)
 const length=56,ring=15
 const geo=new T.CylinderGeometry(1,1,1,ring,length,true)
 const line=lineLay??=hempLay()
 const bone=mesh(geo,line,f)
 bone.frustumCulled=false;bone.receiveShadow=true
 const where=geo.attributes.position,map=geo.attributes.uv
 const path=Array.from({length:length+1},()=>new V())
 const seizing=groupAt(f)
 for(let j=-2;j<=2;j++)bit(seizing,coinShape,j==0?0x3a2818:0xa75b31,0,j*.011,0,.019,.013,.019)
 collectBoards(seizing)
 const curve=new V(),axle=new V(),ahead=new V(),centre=new V(),at=new V(),hand=new V(),across=new V()
 const upright=new V(),back=new V(),stretch=new V(),axis=new V()
 const inv=new T.Quaternion(),spin=new T.Quaternion()
 const {y,z,hinge}=scaleLanding
 function layCurve(stage){
    let run=0
    const r=.0129
    for(let j=0;j<=length;j++){
       const p=path[j]
       const a=path[Math.max(0,j-1)],b=path[Math.min(length,j+1)]
       if(j)run+=p.distanceTo(a)
       axis.subVectors(b,a).normalize()
       if(j===0)across.copy(axle)
       upright.crossVectors(axis,across).normalize()
       across.crossVectors(upright,axis).normalize()
       for(let k=0;k<=ring;k++){
          const l=(ring+1)*j+k
          const a=tau*k/ring
          const rough=r*(.95+.064*cos(a*3-71.362*run))
          const bend=Math.cos(a)*rough,drop=Math.sin(a)*rough
          stretch.copy(p).addScaledVector(across,bend).addScaledVector(upright,drop)
          where.setXYZ(l,stretch.x,stretch.y,stretch.z)
          map.setXY(l,k/ring,-run*5.678)
       }
    }
    geo.computeVertexNormals()
    where.needsUpdate=map.needsUpdate=true
    // A dark whipping near the hand moves with the rope, giving the
    // eye a way to compare the lower lines as the cask turns away.
    let target=1.843+.697*stage
    seizing.visible=false
    run=0
    for(let j=1;j<length;j++){
       const a=path[j-1],b=path[j]
       const d=a.distanceTo(b)
       if(run+d>target){
          seizing.visible=j>28
          seizing.position.lerpVectors(a,b,(target-run)/Math.max(.0001,d))
          seizing.quaternion.setFromUnitVectors(up,axis.subVectors(b,a).normalize())
          break
       }
       run+=d
    }
 }
 function move(a,n,gamma,body,slant,fade){
    const {roll}=flourSizes[a.item.i],r=roll+.0078
    ahead.set(cos(slant)*cos(gamma),-sin(slant)*cos(gamma),-sin(gamma))
    axle.set(cos(slant)*sin(gamma),-sin(slant)*sin(gamma),cos(gamma))
    centre.copy(body.position).addScaledVector(axle,.183*s)
    const i=s>0?1:0,brake=a.grab[i]
    const travel=clamp(a.v[i]*1.733)
    const spring=.014*sin(a.s[i]*38+i*3.714)*travel
    const recoil=Math.max(0,1-time+a.lastBump)
    const move=(1-fade)*.604
    hand.set(152.796-.113*brake+spring-.073*recoil-move,
      2.307+.091*brake+spring*.51-.413*move,
      z+s*(.252+.066*brake+.19*move)+.083*gamma)
    const rel=back.copy(hand).sub(centre)
    const fwd=-rel.dot(ahead),high=rel.dot(n)
    const turn=PI+Math.asin(clamp(r/Math.max(.01,hypot(fwd,high)),-.997,.997))-Math.atan2(high,fwd)
    const hook=at.set(hinge-.021,y-.016,z+s*.216)
    for(let k=0;k<=22;k++){
       const b=k*turn/22
       path[k+7].copy(centre).addScaledVector(ahead,r*sin(b)).addScaledVector(n,-r*cos(b))
    }
    for(let j=0;j<7;j++)path[j].lerpVectors(hook,path[7],j/7)
    for(let j=1;j<=13;j++){
       const t=j/13
       const p=path[29+j].lerpVectors(path[29],hand,t)
       p.y-=sin(t*PI)*(.008+.055*(1-brake)*travel)
    }
    // Palm points up the descending strand. The free end comes out
    // between the wrist and the camera, away from the linen.
    curve.subVectors(path[39],hand).normalize()
    for(let j=43;j<=length;j++){
       const q=(j-42)/(length-42)
       const p=path[j].copy(hand).addScaledVector(curve,-.16*(1-Math.exp(-4*q)))
       p.y-=q*q*(1.91-.136*q)
       p.z-=s*q*(.07+.046*sin(a.t*3.68)*travel)
       // Slack trails back outside the ledge, then falls below Boston's eye.
       p.x-=.473*q*q
    }
    arm.position.copy(hand)
    const direction=Math.atan2(-curve.x,-curve.z)
    arm.rotation.set(HALF+Math.asin(curve.y),direction,0,'YXZ')
    arm.quaternion.multiply(spin.setFromAxisAngle(up,s*(.706+.119*brake)))
    back.set(152.14,2.192,z+.411*s).sub(hand).applyQuaternion(inv.copy(arm.quaternion).invert())
    if(s<0)back.x*=-1
    back.sub(wrist.position)
    wrist.scale.y=clamp((back.length()+.148)/.487,1,2.25)
    wrist.quaternion.setFromUnitVectors(up,back.normalize())
    layCurve(a.s[i])
 }
 return {move}
}

// Each hand controls the rate at its end of a common rigid barrel.
// A sticky patch on one skid sets up a visible yaw. The corner catches
// on a cheek until the player holds back the end that ran ahead.
function fallStep(a,h,L,R){
 const q=a.s,w=a.v,g=a.grab,total=a.o.run
 const first=a.slow
 const pressure=[+!!L,+!!R]
 for(let i=0;i<2;i++){
    g[i]+=clamp(h*18.1)*(pressure[i]-g[i])
 }
 if(!a.free||a.caught)return
 const average=.5*(q[0]+q[1])
 let facing=q[1]-q[0]
 const pace=clamp(average/total)
 const firstBump=a.pastFirst?0:.763*Math.exp(-(((pace-.269)*18)**2))
 const lip=a.pastLip?0:.742*Math.exp(-(((pace-.632)*14)**2))
 const bias=firstBump-lip
 const steep=sin(a.o.th)
 if(a.hang!=null){
    const j=a.hang
    if(g[j]>.406&&g[1-j]<.39){
       // The stops act as a fulcrum. Take a little rope back on the
       // leading side to let the trailing hoop slip past the cleat.
       w[j]=-.173
       w[1-j]=.295
       if((q[j]-q[1-j])<.038){
          if(pace<.481)a.pastFirst=true
          else a.pastLip=true
          a.hang=null;a.lastFree=time
          a.recover=j
          w[0]=w[1]=.137
          cue('creak',.213,.4*(2*j-1),1.236)
       }
    }else w[0]=w[1]=0
 }else{
    if(a.recover!=null&&(!pressure[a.recover]||time-a.lastFree>.414))a.recover=null
    for(let i=0;i<2;i++){
       const side=i?1:-1
       const drag=.514+.57*Math.sin(13.5*q[i]+i)**2
       const loss=side*(first?1:-1)*bias*2.35
       const linked=side*(1.562*facing+.345*(w[1]-w[0]))
       const friction=a.recover!=null?.5*(g[0]+g[1]):g[i]
       const accel=1.893*steep-loss-linked-3.149*friction-w[i]*drag
       w[i]=clamp(w[i]+accel*h,0,.728)
       if(q[i]>=total)w[i]=0
    }
 }
 for(let i=0;i<2;i++)q[i]=clamp(q[i]+w[i]*h,0,total)
 facing=q[1]-q[0]
 if(a.hang==null&&abs(facing)>.161&&time-a.lastFree>.516){
    a.hang=+(facing>0);a.lastBump=time
    w[0]=w[1]=0;a.snags++
    cue('thunk',.282,a.hang?.45:-.45,.812)
    cue('creak',.167,0,.863,.122)
 }
 for(let i=0;i<2;i++){
    if(q[i]>=total-.004&&a.landed[i]===null){
       a.landed[i]=w[i]
       cue('thunk',.118+w[i]*.297,i?.35:-.35,.881+.091*i)
       if(w[i]>.39)rustle(1364,.573,.096,.013,i?.35:-.35)
    }
 }
 if(a.landed[0]!=null&&a.landed[1]!=null){
    a.caught=time;a.o.drop=time
    a.v.fill(0)
    a.qEnd=Math.max(...a.landed)
 }
}
