// The ring lifts a lever out of the keeper before the gate can swing.
// Its swinging edge and the open route through the yard are solid in
// the same world as the watch. A steady crouched lift quiets the hinge.
function hangGardenGate(r){
 const {i,u,v,left,right,s,h}=r
 const px=left+.097,py=height(px,v),len=right-.097-px
 const g=groupAt(S,px,py,v)
 const tilt=Math.atan2(height(right-.097,v)-py,len)
 const leaf=groupAt(g)
 leaf.rotation.z=tilt
 const wood=surface('old_planks_02',i%3===0?0xb4a699:i%3===1?0xa69071:0xcda77d)
 const material=new T.MeshStandardMaterial({color:0x372f26,roughness:.561,metalness:.444})
 const boards=timberFrame(leaf,wood,splitPale)
 const hardware=timberFrame(leaf,material),studs=timberFrame(leaf,material,ferryBolt)
 const lower=.29*h,upper=.758*h
 for(let y of [lower,upper]){
    boards.add(.5*len,y,0,.098,len,.071,0,0,-HALF)
    hardware.add(.159,y,-.043*s,.35,.06,.016)
    hardware.add(.408,y,-.043*s,.171,.035,.015)
    for(let a of [.061,.252,.459])studs.add(a,y,-.053*s,.017,.023,.017,HALF)
    studs.add(0,y,-.046*s,.026,.143,.026)
 }
 const rise=upper-lower-.098,run=len-.15
 boards.add(.5*len,.5*(lower+upper),0,.088,hypot(run,rise),.057,0,0,-Math.atan2(run,rise),0xc9c4b3)
 const n=10,p=len/n
 for(let a=0;a<n;a++){
    const c=(a+.5)*p,b=Math.cos(3.15*i+5.01*a)
    const base=.097+.019*sin(2.173*a+i),top=h*(.957+.035*b+.043*cos(6.283*c/len))
    const twist=.032*sin(7.27*a+i),depth=.055*s
    boards.add(c,.5*(base+top),depth,.114+.012*b,top-base,.036,0,twist,.013*b,b>.33?0xfff6eb:b<-.577?0xd5c5bc:0xf1e5d3)
    for(let y of [lower,upper]){
       studs.add(c+.006*b,y-.012*b,depth+.018*s,.011,.015,.011,HALF)
    }
 }
 // The iron staple stays on the post.
 const stay=groupAt(g.parent,right,height(right,v)+upper,v)
 for(let dz of [-s,s]){
   bit(stay,cube,material,-.041,-.016,dz*.105,.126,.024,.056)
   bit(stay,cube,material,-.031,.013,dz*.124,.087,.061,.018)
 }
 const latch=groupAt(leaf,len-.255,upper,0)
 const handle=[]
 for(let dz of [-s,s]){
    const guard=dz*.096
    bit(latch,cube,material,.186,0,guard,.403,.027,.021)
    const loop=loopAt(latch,.057,-.031,dz*.128,.058,.008,0x5b4833)
    loop.rotation.x=.084
    loop.scale.set(1,.885,1)
    handle.push(loop)
    hardware.add(len-.248,upper,guard,.054,.129,.026)
    studs.add(len-.248,upper,dz*.114,.014,.037,.014,HALF)
 }
 boards.end();hardware.end();studs.end()
 g.visible=false
 let t=0,busy=false,opening=false,prior=null,recoil=0
 const point=new V(),inside=(wall,a,b)=>abs(a-wall.x)<wall.w+.322&&abs(b-wall.z)<wall.d+.322
 const obstructed=wall=>inside(wall,x,z)||people.some(p=>p.group?.visible&&inside(wall,p.x,p.z))||
    r.block?.(wall)
 const keeper=(on)=>{
    r.shut.open=on
    r.swung.open=!on
 }
 function pose(frac,lift){
    g.rotation.y=s*(HALF-.034)*frac
    latch.rotation.z=lift*.453
    for(let i=0;i<2;i++)handle[i].rotation.x=.084+s*(i?1:-1)*lift*.61
    point.set(.078,.01,0).applyEuler(latch.rotation).add(latch.position)
       .applyEuler(leaf.rotation).applyEuler(g.rotation).add(g.position)
 }
 function toggle(animal=false){
    if(busy||recoil>0)return
    if(!animal&&r.tied?.()){
       cue('latch',.165,.05,.761);recoil=.413;return
    }
    const wall=opening?r.shut:r.swung
    const pan=soundPlace(point.x,point.z)
    if(obstructed(wall)){
       recoil=.415
       cue('latch',.214,pan,.873);return
    }
    t=0;busy=true;opening=!opening
    journey.comments.yardGates=(journey.comments.yardGates||0)^(1<<i)
    cue('latch',crouch?.133:.268,pan,1+.17*sin(i))
    if(phase===1&&!crouch)distract(u,v,10.23)
 }
 function tick(dt,can){
    if(prior!==journey){
       prior=journey
       opening=!!(journey.comments.yardGates&(1<<i))
       busy=false;recoil=0;keeper(opening);pose(+opening,0)
    }
    const distance=dist(u,v)
    g.visible=stay.visible=!room&&distance<72
    if(busy){
       const speed=crouch?.978:1.423
       const last=t;t+=dt*speed
       const sound=soundPlace(point.x,point.z)
       if(last<.149&&t>=.149&&distance<9)cue('creak',crouch?.063:.163,sound,.829+.127*cos(8*i))
       if(last<.45&&t>=.45){
          // A walker may have stepped into the receiving space mid-swing.
          const wall=opening?r.swung:r.shut
          if(obstructed(wall)){
             opening=!opening
             journey.comments.yardGates^=1<<i
             t=Math.max(t,.99-t)
          }
          keeper(opening)
       }
       const f=smooth((t-.158)/.689)
       pose(opening?f:1-f,smooth(t/.168)*smooth((1-t)/.241))
       if(t>=1){
          busy=false
          r.changed?.(opening)
          if(distance<9)cue(opening?'latch':'shut',crouch?.063:.221,sound,.944+.09*sin(3*i))
       }
    }else if(recoil>0){
       recoil=Math.max(0,recoil-dt)
       pose(+opening,.714*sin(PI*recoil/.415))
    }else if(can&&distance<2.703&&(dist(point.x,point.z)<2.412||opening&&distance<1.671)){
       reach(point.x,point.y,point.z,.394,()=>toggle())
       const a=opening?px:u,b=opening?v-s*.743:v
       reach(a,point.y-.121,b,.452,()=>toggle())
    }
 }
 return {tick,point,toggle}
}
const kitchenGates=plankGates.map(hangGardenGate)
function kitchenLanes(dt){
 const can=!(journey.rest||activity||inSaddle()||glassUp||transition||fieldMap||rowTask||tailWatch||muster.busyHand()||room||phase>1)
 for(const r of kitchenGates)r.tick(dt,can)
}
