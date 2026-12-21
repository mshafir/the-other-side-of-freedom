
// The skiff has a long bow ahead of the seat and a short run aft. Use
// rounded stations along each hull so the two vessels can slide past.
// Work in local coordinates of the crossing boat. An oar, unlike the bow,
// needn't stop the boat when it passes over a low rail.
const skiffStations=[[-3.102,.433],[-2.654,.599],[-2.172,.789],[-1.474,.914],
    [-.758,.94],[-.145,.917],[.536,.859],[1.126,.702],[1.568,.431]]
const sloopStations=[[-2.601,.46],[-2.024,.738],[-1.311,.955],[-.612,1.058],[0,1.084],
    [.68,1.023],[1.347,.949],[2.074,.818],[2.588,.581]]
function brushWorkboat(r,still=false){
 const bx=ferryScow.position.x,bz=ferryScow.position.z
 if(dist(bx,bz)>11||phase||inPrologue||!ferryScow.visible)return false
 const sailing=r.kind==='trial'
 const phi=ferryScow.rotation.y,c=cos(phi),s=sin(phi)
 const alongZ=cos(r.angle-phi),alongX=sin(r.angle-phi)
 const startX=(x-bx)*c-(z-bz)*s,startZ=(x-bx)*s+(z-bz)*c
 let u=startX,v=startZ,bump=0
 for(let repeat=0;repeat<3;repeat++)for(let [station,R]of sailing?sloopStations:skiffStations){
    const a=u+station*alongX,b=v+station*alongZ
    let da=a-clamp(a,-1.486,1.486),db=b-clamp(b,-4.496,4.496)
    const q=da*da+db*db,rim=R+.139
    if(q>=rim*rim)continue
    if(still)return true
    if(q<.00001){
       // Only possible on resuming overlapping legacy positions.
       const side=1.486-abs(a),end=4.496-abs(b)
       if(side<=end)u+=(a<0?-1:1)*(side+rim)
       else v+=(b<0?-1:1)*(end+rim)
       bump=1
       continue
    }
    const d=Math.sqrt(q),m=(rim+.014-d)/d
    u+=m*da;v+=m*db;bump=Math.max(bump,rim-d)
 }
 if(bump===0)return false
 const ux=u-startX,vz=v-startZ
 x+=ux*c+vz*s;z+=vz*c-ux*s
 const length=Math.max(.001,hypot(ux,vz))
 const into=clamp((ux*alongX+vz*alongZ)/length)
 const approach=clamp(abs(r.v)*.241+passage.moving*.412)
 // The current sweeps a stopped bow round the nearer end. The new
 // heading still belongs to the player after the lines are clear.
 const side=alongX*vz-alongZ*ux
 // Beside the slip there is no way past the shoreward rake.
 // A hand pushing a thwart clear sends the bow out toward open
 // water. The ferryman can fend off faster than the current pins
 // the skiff. No displacement when well clear of the loaded ferry.
 const alongRail=passage.atLanding&&r.kind==='rescue'&&abs(u)>1.712&&abs(v)<5.363
 let turn=alongRail&&into>.032?(u>0?-1:1):Math.sign(Math.abs(side)<.003?(u>0?-1:1):side)
 if(alongRail){
    z-=Math.min(.157,length*(.752+.63*into))
    r.fended=(r.fended||0)+1
    if(r.fended>4&&!r.rail&&murmur('slipBow'))r.rail=true
 }
 const yawSlip=turn*Math.min(.138,length*(alongRail?.873:.626))*(.426+.74*into)
 r.angle+=yawSlip
 if(!sailing)yaw+=yawSlip
 if(into>.166)r.v*=1-(alongRail?.276:.41)*into
 if(time>=(r.skimAt||0)){
    r.skimAt=time+1.824
    const side=soundPlace(bx,bz)
    cue('creak',.139+.147*approach,side,.757)
    if(approach>.34){
       cue('thunk',.129+.174*approach,side,.789,.046)
       cue('splash3',.113,side,1.154,.127)
       if(!r.crowded&&murmur(passage.atLanding?'slipRoom':'slipAcross'))r.crowded=true
    }
    disturb(x-ux*1.121/length,z-vz*1.121/length,.773+approach)
 }
 return true
}
function ferryHasWay(r){
 if(phase||inPrologue||!ferryScow.visible)return
 const boat=ferryScow.position
 const d=dist(boat.x,boat.z)
 if(d>19)return
 if(!r.offered&&passage.moving>.09&&d<13.638&&r.v>1.102){
    const f=sin(r.angle)*(x-boat.x)+cos(r.angle)*(z-boat.z)
    const arrival=clamp(f/r.v,.3,5)
    const sep=hypot((x-boat.x)-r.v*arrival*sin(r.angle),(z-boat.z)-r.v*arrival*cos(r.angle)-
       (passage.returning?1:-1)*arrival*passage.moving*1.642)
    if(f>0&&sep<8.136&&murmur('slipBow'))r.offered=true
 }
 brushWorkboat(r)
}

