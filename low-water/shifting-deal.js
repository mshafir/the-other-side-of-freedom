// Loose pieces have the board grain on the two long faces. Knock the
// sharp corners off the deal. The exposed marks belong to the same
// board if you turn it end for end.
function pulledTimber(scene,w,h,d,col=0xb77f56,band=1){
 const g=new T.BoxGeometry(w,h,d,7,4,21)
 const {position:p,normal:n,uv:t}=g.attributes
 const long=d>w
 for(let i=0;i<p.count;i++){
    const u=p.getX(i),y=p.getY(i),v=p.getZ(i)
    const side=p.getComponent(i,long?0:2)
    const a=long?v:u,b=long?u:v
    const half=(long?w:d)*.5
    const end=abs(a)/Math.max(w,d)*2
    const across=abs(b)/half
    const seam=abs(y)/h*2
    const thin=(.00375+.0009*cos(31*a)+.00071*sin(23*a+33*b))
    p.setComponent(i,long?0:2,side-Math.sign(b)*thin*across**3*Math.max(end,seam))
    p.setY(i,y-Math.sign(y)*thin*seam*across**2+.0011*sin(4*a+b))
    const c=abs(n.getY(i))>.3?b:y+.011
    t.setXY(i,.018+.0641*band+.083*c/Math.max(.473,2*half),a*.337+.162*band)
 }
 const m=surface('old_planks_02',col)
 m.normalScale.setScalar(.437)
 m.color.multiplyScalar(2.231)
 const timber=mesh(g,m,scene)
 timber.receiveShadow=timber.castShadow=true
 return timber
}

function gapTimbers(root){
 const deal=groupAt(root)
 const scar=new T.MeshStandardMaterial({color:0x382015,roughness:.64})
 const pale=new T.MeshStandardMaterial({color:0xa77846,roughness:.809})
 const rust=new T.MeshStandardMaterial({color:0x503527,metalness:.29,roughness:.59})
 const seat=pulledTimber(deal,.40,.072,2.918,0xebb474,4)
 const lip=groupAt(deal)
 for(let i of [-1,1]){
    const end=i*1.343
    for(let j of [-1,1]){
       const a=j*.126
       bit(lip,coinShape,pale,a,.036,end,.021,.003,.023)
       bit(lip,coinShape,scar,a,.037,end,.012,.004,.013)
       bit(lip,cube,rust,a,.036,end,.0081,.004,.007)
       bit(lip,cube,pale,a-.012,.036,end-.054,.0018,.003,.081).rotation.y=.062*sin(i*j)
    }
    for(let j=-1;j<=1;j++){
       bit(lip,cube,scar,i*.028+j*.052,.036,end*.883,.005,.003,j===0?.068:.043).rotation.y=-.29
    }
    const edge=bit(lip,cube,scar,.201*i,.029,end*.51,.0034,.009,.168)
    edge.rotation.x=.022
 }
 const fall=groupAt(root)
 const t=oldFlight.tread,r=wornRise
 // The intact return, with a wide batten linking the two cheeks,
 // is just the right size. Each step is fitted in a housing.
 for(let i of [-1,1]){
    const a=i*.595
    const stringer=pulledTimber(fall,.096,.163,hypot(5*t,5*r)+.063,0xb87c4e,8)
    stringer.rotation.x=Math.atan2(r,t)
    stringer.position.set(a,-.073,0)
    for(let j of [-1,1]){
       const v=-j*t*2.36
       bit(fall,cube,rust,a,j*r*2.36-.119,v,.132,.269,.081).rotation.x=stringer.rotation.x
    }
 }
 for(let i=0;i<5;i++){
    const v=(2-i)*t
    const tread=pulledTimber(fall,1.262,.052,t+.025,0xe6a466,1+i)
    tread.position.set(0,(i-1.5)*r-.026,v)
    if(i!==2){
       const riser=pulledTimber(fall,1.05,.142,.026,0xb58d68,8)
       riser.position.set(0,(i-1.5)*r-.12,v-.106)
    }
    for(let end of [-1,1])bit(fall,cube,rust,.56*end,(i-1.5)*r-.002,v,.024,.013,.019)
 }
 const yoke=pulledTimber(fall,1.222,.128,.104,0xb88c54,3)
 yoke.position.set(0,-.069,.103)
 joinByMaterial(lip,scar);joinByMaterial(lip,pale);joinByMaterial(lip,rust)
 joinByMaterial(fall,rust)
 return {deal,fall}
}


// The palms belong to the world. Looking away does not move the timber.
// On the joist Boston extends a hand for balance before he slips.
function carryDeal(root){
 const joints=groupAt(root)
 const arms=[-1,1].map(sign=>{
    const palm=groupAt(joints)
    palm.scale.x=sign
    const cuff=makeFist(palm,'palm')
    return {palm,cuff,sign,bracing:new V(),tilt:new T.Quaternion()}
 })
 const elbow=new V(),wrist=new V(),tip=new V()
 const body=new T.Quaternion(),inv=new T.Quaternion(),rot=new T.Quaternion()
 const view=new T.Quaternion()
 let amplitude=0,balancedAt=-1
 function clear(){joints.visible=false;amplitude=0;balancedAt=-1}
 function hideGrips(){for(const g of ladderFists)g.palm.visible=false}
 function set(q,amount=1,base=null){
    const {palm,cuff,sign}=q
    palm.visible=amount>.019
    if(!palm.visible)return
    const grip=palm.quaternion
    if(base)palm.quaternion.premultiply(base)
    const aim=body.setFromAxisAngle(up,yaw)
    elbow.set(.377*sign,crouch?-.617:-.789,.239).applyQuaternion(aim)
       .add(C.position).sub(root.position)
    if(amount<1){
       tip.set(.378*sign,-.479,-.094).applyQuaternion(C.quaternion).add(C.position).sub(root.position)
       palm.position.lerp(tip,1-amount)
    }
    wrist.copy(elbow).sub(palm.position).applyQuaternion(inv.copy(grip).invert())
    wrist.x*=sign
    wrist.sub(cuff.position)
    const span=wrist.length()+.098
    cuff.scale.y=clamp(span/.453,.737,2.401)
    cuff.quaternion.setFromUnitVectors(up,wrist.normalize())
 }
 function carrying(board,a,along){
    hideGrips();joints.visible=true
    for(let q of arms){
       const {sign:s,palm}=q
       const over=.0016*sin(time*3.715+s)
       palm.position.set(s*.209,.009+over,along+.086*s)
       palm.position.applyQuaternion(board.quaternion).add(board.position)
       palm.rotation.set(-.011,-.194*s,.116*s,'YXZ')
       set(q,a,board.quaternion)
    }
 }
 function falling(edge){
    hideGrips();joints.visible=true
    const a=smooth(edge.age/.192)
    const rise=edge.up?smooth((time-edge.up)/.613):0
    const facing=body.setFromAxisAngle(up,edge.angle)
    for(let q of arms){
       const {sign:s,palm}=q
       rot.setFromAxisAngle(up,edge.angle)
       palm.position.set(s*.287,.031+.023*(1-a)+.024*rise+.0021*sin(63*time+s),-.007+.006*sin(time*.98))
          .applyQuaternion(rot).add(edge.point)
       palm.rotation.set(.52-.207*rise,-.105*s,1.47*s,'YXZ')
       set(q,(1-rise)*a,rot)
    }
 }
 // One hand bears weight on a wooden rung while the other swings
 // clear. Sample the deployed timber itself; the top rung is below
 // the boards and the ropes are offset a little from the wall.
 const ladderFists=arms.map(({sign})=>{
    const palm=groupAt(joints)
    palm.visible=false;palm.scale.x=sign
    const cuff=makeFist(palm,'unclasp')
    return {sign,palm,cuff}
 })
 const pointOnRung=new V()
 function ladder(climb,rungs){
    joints.visible=true
    const p=climb.progress
    const distance=4*(1-clamp((p-.153)/.537))
    for(let i=0;i<2;i++){
       arms[i].palm.visible=false
       const q=ladderFists[i],{sign:s,palm}=q
       const hold=smooth((p-.034-i*.019)/.11)*(1-smooth((p-.694+i*.018)/.083))
       const old=i?(distance<1?0:distance<3?1:3):(distance<2?0:2)
       const next=Math.min(4,i?old===0?1:old+2:old+2)
       const turn=i?distance<1?distance:distance<3?distance-2:0:distance<2?distance-1:distance-3
       const f=smooth(turn)
       const open=sin(PI*f)
       const place=(v,j)=>v.set(-s*.169,0,-.004).applyQuaternion(rungs[j].g.quaternion).add(rungs[j].g.position)
       place(palm.position,old).lerp(place(pointOnRung,next),f)
       palm.position.z-=.127*open
       palm.rotation.set(.527+.152*open,0,HALF*s,'YXZ')
       palm.userData.release(clamp(open+1-hold))
       rot.setFromAxisAngle(up,PI)
       set(q,hold,rot)
    }
 }
 function steady(dt,degree,moving){
    hideGrips()
    const target=clamp(degree)*.958
    amplitude+=(target-amplitude)*clamp(dt*(degree>.1?5.93:7.26))
    if(amplitude<.016){clear();return}
    joints.visible=true
    // Free hands can counter a turn or a glance into the gap. Absorb
    // a sudden pitch change at the shoulder. Planted palms on the wood
    // and on the ladder continue to use their precise world contacts.
    const follow=time>balancedAt&&time-balancedAt<.17
    balancedAt=time
    view.copy(C.quaternion).invert()
    rot.setFromAxisAngle(up,yaw).premultiply(view)
    for(let q of arms){
       const {sign:s,palm,bracing,tilt}=q
       const stride=.31*moveTime+.695*s
       palm.position.set((.501-.067*degree)*s,-.576+.272*degree+.033*cos(stride*2.39),-.535-.149*degree+.032*sin(stride))
          .applyQuaternion(rot)
       palm.rotation.set(-.23+.084*sin(stride),-.19*s,s*(1.19+.17*amplitude),'YXZ')
       palm.quaternion.premultiply(rot)
       if(follow){
          const distance=bracing.distanceTo(palm.position)
          bracing.lerp(palm.position,Math.min(1,dt*2.193/Math.max(.001,distance)))
          tilt.rotateTowards(palm.quaternion,dt*6.349)
       }else{
          bracing.copy(palm.position)
          tilt.copy(palm.quaternion)
       }
       palm.position.copy(bracing).applyQuaternion(C.quaternion).add(C.position).sub(root.position)
       palm.quaternion.copy(tilt)
       set(q,amplitude,C.quaternion)
    }
 }
 clear()
 return {clear,steady,falling,carrying,ladder,joints}
}

