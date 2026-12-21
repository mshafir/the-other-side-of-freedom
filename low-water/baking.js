
// At the edge of the oven. The scorched end of the peel goes into
// the chamber. Its handle and the baker's hands stay clear of the coals.
function bakerPeel(holder){
 const peel=groupAt(holder)
 const face=new T.PlaneGeometry(.235,.252,21,23)
 const base=face.attributes.position,tone=[]
 for(let i=0;i<base.count;i++){
    const q=(base.getY(i)+.126)/.252,a=base.getX(i)/.1175
    // Broad flat lip, two clipped shoulders where it meets the pole.
    const w=(1-.647*smooth((q-.731)*3.31))*(1-.114*smooth((.17-q)*7))
    const u=.929-.387*smooth((.3-q)*4.041)*(1+.48*cos(a*19.95+q*15))
    tone.push(u,u*.923,u*.86)
    base.setXYZ(i,.1175*a*w,.009+q*.006+q*q*.002,a*a*.034*(1-q)+.252*(q-.5))
 }
 const ix=face.index
 for(let i=0;i<ix.count;i+=3){
   const a=ix.getX(i)
   ix.setX(i,ix.getX(i+1));ix.setX(i+1,a)
 }
 face.setAttribute('color',new T.Float32BufferAttribute(tone,3));face.computeVertexNormals()
 const wood=surface('old_planks_02',0xc6955e)
 wood.side=T.DoubleSide;wood.vertexColors=true
 bit(peel,face,wood,0,0,0,1,1,1)
 bit(peel,new RoundedBoxGeometry(.214,.009,.174,2,.004),paintedPlank(0x6c4224),0,.004,-.008,1,1,1)
 bit(peel,new RoundedBoxGeometry(.051,.026,.254,3,.009),paintedPlank(0x8c5f38),0,.006,.142,1,1,1)
 for(let i=0;i<2;i++)nail(peel,0,.018,.067+i*.055,.0048,0x544335)
 const pole=bit(peel,vessel([[0,0],[.018,.002],[.016,.036],[.0138,.352],[.018,.81],[.016,1.131],[0,1.134]],22),
    surface('weathered_planks',0xc19b66),0,.006,.164,1,1,1)
 pole.rotation.x=HALF
 return peel
}

function kneadingSlab(holder){
 const board=groupAt(holder,-.272,0,.382)
 bit(board,new RoundedBoxGeometry(.576,.052,.406,3,.009),surface('weathered_planks',0x9c704e),0,.028,0,1,1,1)
 const ground=inkPlate(board,0,.055,0,.566,.392,(g,w,h)=>{
    const old=seed;seed=74811
    const dust=g.createRadialGradient(427,302,13,410,303,381)
    dust.addColorStop(0,'#ffeacef3');dust.addColorStop(.44,'#f5e8c8bc');dust.addColorStop(1,'#ecdcc400')
    g.fillStyle=dust;g.fillRect(0,0,w,h)
    for(let n=0;n<17911;n++){
      let t=rand()*tau,r=rand()**.524
      g.fillStyle=n%4?'#fff4d7a6':'#74523337'
      const s=rand()**4*8.4+1.04
      g.fillRect(w*(.49+.42*cos(t)*r)+j(88),h*(.5+.386*sin(t)*r)+j(36),s,s*.887)
    }
    g.globalCompositeOperation='destination-out'
    for(let i=0;i<6;i++){
       g.strokeStyle='#4830195a';g.lineWidth=6+rand()*26
       g.beginPath();g.arc(314,82+i*39,136+13*i,.391,2.241);g.stroke()
    }
    seed=old
 },840,582,{transparent:true,depthWrite:false})
 ground.material.side=T.DoubleSide
}
function doughLump(holder,u,h,v,r,flat=false){
 const shape=new T.SphereGeometry(1,61,36)
 const p=shape.attributes.position
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),v=p.getY(i),z=p.getZ(i)
    const rise=smooth((v+.441)*1.481)
    const y=v+.0576*cos(7*x+z*4)*rise+.0324*sin(13*z-6*x)*rise
    const slit=.194*Math.exp(-87*(z+.127+x*.772+.091*sin(x*4))**2)*rise
    const slip=.0326*sin(4.171*z+y*3)+.014*cos(17.2*x+z*12.4)
    p.setXYZ(i,x*(1+slip)-.068*y*y,Math.max(-.834,y-slit+.032*slip),z*(1+slip)+.056*y)
 }
 shape.computeVertexNormals()
 const flour=new T.MeshStandardMaterial({map:doughBase,color:0xfff7df,roughness:.964,bumpMap:doughBase,bumpScale:.0025})
 return bit(holder,shape,flour,u,h,v,r,r*(flat?.442:.508),r*(flat?.926:.736))
}
function bakeOrders(bill,t,tray){
 bill.redraw((g,w,h)=>{
    const sheet=g.createLinearGradient(0,h,w,0)
    sheet.addColorStop(0,'#c19e6b');sheet.addColorStop(.336,'#ebd6ad');sheet.addColorStop(.77,'#e5ca9d');sheet.addColorStop(1,'#d5b580')
    g.fillStyle=sheet;g.fillRect(0,0,w,h)
    fleck(g,w,h,8201)
    g.strokeStyle='#5437208c';g.lineWidth=2
    for(let y of [.328,.617,.923]){
      g.beginPath();g.moveTo(.057*w,y*h);g.lineTo(.962*w,y*h+2);g.stroke()
    }
    g.fillStyle='#472a1c';g.textAlign='center';g.textBaseline='middle'
    g.font='118px Pinyon,serif';g.fillText('Bread',w*.482,108)
    for(let i=0;i<2;i++){
       const v=294+181*i
       g.font='italic 81px Fell,Georgia';g.fillText(i?'Warm':'Cool',.231*w,v)
       for(let k=0;k<4;k++){
          const x=419+91*k
          g.lineWidth=9;g.strokeStyle=k<(i?tray:t.baked)?'#44261c':'#a2815c97'
          g.beginPath();g.moveTo(x,v-47+6*sin(x));g.lineTo(x-17+sin(v+x)*9,v+47+14*cos(i+3*k));g.stroke()
          if(k<(i?tray:t.baked)){
             g.lineWidth=6;g.beginPath();g.moveTo(x-37,v+26);g.lineTo(x+16,v-19);g.stroke()
          }
       }
    }
 })
}

function kneadingWork(a,table,raw,turns,bake,brown,size,dz,frontZ){
 const rig=groupAt(table)
 const cook=tableArm(rig)
 const left=tableArm(rig,'palm',true),right=tableArm(rig,'palm')
 const peel=bakerPeel(rig)
 const taken=bake(peel,0,.052,0,.931)
 taken.scale.setScalar(size)
 const landing=softSpot(rig,0,0,.234,.172,.033,.44)
 const flourish=groupAt(rig)
 const dust=new T.InstancedMesh(rock,new T.MeshLambertMaterial({color:0xffefce}),104)
 dust.frustumCulled=false;flourish.add(dust)
 const steam=turns.map(({u})=>roomVapor(table,u*size,.123,dz-.14*size,.08,.229,6))
 const hand=new V(),elbow=new V(),contact=new V(-.011,.004,-.017)
 let move,lastFling=-1
 // Inputs can come faster than the peel can cross the hearth. Keep
 // each loaf on its own stone until the blade is under it. The cooking
 // deadline uses the moment of the player's action, not the animation.
 const jobs=[]
 const parked=-.036,restX=.06
 // A full stroke of the peel is nearly a metre. Ease at both ends
 // and keep an even pace in between, like pushing a loaded shovel.
 function glide(t){
    t=clamp(t)
    const ramp=.183,k=1/(1-ramp)
    if(t<ramp)return k*.5*t*t/ramp
    if(t>1-ramp)return 1-k*.5*(1-t)*(1-t)/ramp
    return k*(t-.5*ramp)
 }
 let guide=null,previous=-10,showHands=0
 const contactAt=[new V(),new V()],shelter=new V()
 const rake={x:restX,z:parked}
 const waitForPeel=()=>jobs.length?Math.max(0,jobs[jobs.length-1].end-time):0
 function paddle(kind,id,color,from=null){
    // A drag behind a pending order never moved the peel. Repeated
    // passes must leave from the same place they came to rest.
    if(jobs.length)from=null
    const load=kind==='load',put=kind==='back'
    const length=load&&!from?.934:put||from?.664:.778
    const at=time+waitForPeel()
    const task={kind,id,color,at,end:at+length,from}
    jobs.push(task)
    return task
 }
 function lift(kind,id=-1,color=0){
    if(kind==='out'||kind==='load'){
       paddle(kind,id,color,guide&&{x:rake.x,z:rake.z})
       move=null;guide=null
    }else{
       move={kind,id,color,began:time}
       if(kind==='fold')lastFling=time+.087
    }
 }
 function press(k,u,v,h,tilt,dist,tip,dt){
    const arm=k<0?left:right
    const target=contactAt[k<0?0:1]
    const pose=arm.hand
    hand.set(u,h,v)
    // Fold and release with both palms. If a second input interrupts
    // an unfinished reach, travel from the last grip, not the bowl.
    belowFrame(rig,shelter,k,.163)
    hand.lerp(shelter,1-smooth(showHands))
    const gap=hand.distanceTo(target)
    if(!pose.visible||gap<dt*3.438||dt>.141)target.copy(hand)
    else if(gap>0)target.lerp(hand,3.438*dt/gap)
    elbow.set(k*.316+target.x*.256,.176,.23)
    const angle=clamp((k*.235-target.x)*1.46,-.596,.627)
    const s=.051*sin(time*15)
    const q=thumb.setFromEuler(turn.set(tilt,angle+tip,k*(HALF+dist+s),'YXZ'))
    if(pose.visible){
       swing.copy(pose.quaternion).rotateTowards(q,dt*8.168)
       q.copy(swing)
    }
    arm.show(target,q,0,0,elbow,contact)
 }
 const thumb=new T.Quaternion(),swing=new T.Quaternion(),turn=new T.Euler()
 function hands(stroke,want,dt){
    const age=move?time-move.began:10
    const bowl=move?.kind==='bowl'
    const working=!!(want&&move&&(age<.867||stroke))
    showHands=clamp(showHands+dt*(working?5.614:-6.024))
    if(showHands===0){left.off();right.off();return}
    const held=working&&stroke
    let q=bowl?smooth((age-.252)/.218):1
    if(held&&bowl)q=Math.min(q,stroke.carry)
    const push=bowl?smooth((age-.063)/.121):smooth(age/.169)
    const up=bowl?.462:.229
    const release=held?0:smooth((age-up)/.206)
    const weight=working?push*(1-release):0
    const arc=sin(PI*q)
    const dx=(-.267-.527*(1-q))*size+(held&&!bowl?stroke.dx:0)
    const z=frontZ-.016*(1-q)+(held&&!bowl?stroke.dz:0)
    const y=bowl?.127+.147*(1-q)*smooth((age-.21)/.081)+.102*arc:.114
    if(working){
       raw.position.x=dx/size;raw.position.z=.385+(z-frontZ)/size
       if(bowl)raw.position.y=y
    }
    for(let k of [-1,1]){
       const span=k*(bowl?.061:.051)
       const offset=bowl?0:.013*k*sin(14.93*age)
       const fold=weight*(bowl?-1.067:-.231)
       // The heel of the hand presses the dough. The fingers lift
       // clear of it at rest and the wrists settle to either side.
       press(k,dx+span+k*(1-weight)*.091,z+.118*(1-weight)+offset,
         .128+weight*((bowl?y*size-.009:.062)-.128),
         -.487+.367*weight-.066*k,fold-.081,-.118*k,dt)
    }
 }
 function dustUp(){
    const t=time-lastFling
    flourish.visible=t>=0&&t<.476
    if(!flourish.visible)return
    for(let i=0;i<dust.count;i++){
       const life=.19+.283*abs(cos(i*.7812)),k=clamp(t/life)
       const radius=.055+k*(.063+.059*cos(i*6.8116))
       dummy.position.set(-.267*size+radius*cos(i*3.436),.032+(.047+.036*cos(i*7.817))*sin(k*PI),frontZ+radius*.741*sin(i*3.436))
       dummy.scale.setScalar(Math.max(.00001,(1-k)*(.00271+.00173*cos(i*2.13))))
       dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix)
    }
    dust.instanceMatrix.needsUpdate=true
 }
 function tick(stroke,stock){
    const dt=clamp(time-previous,0,.178)
    previous=time
    for(let i=0;i<4;i++){
       const f=turns[i].stage
       const hot=f<.85?0:f>1.125?1.391:f<.938?.842:.412
       steam[i](time+i*1.613,hot)
    }
    rig.visible=activity===a
    if(!rig.visible)return
    dustUp()
    // The long pole passes out of the bottom of the view on its
    // way back. It cannot jump from a full extension to a new stone.
    while(jobs.length&&time>=jobs[0].end)jobs.shift()
    if(stroke?.peel&&!guide)guide={at:time}
    const use=guide&&stroke?.peel
    const work=jobs[0]
    if(!work&&!use){
       hands(stroke,stock,dt)
       peel.visible=landing.visible=false;cook.off()
       rake.x=restX;rake.z=parked
       return
    }
    const front=-.267*size
    const back=dz-.14*size
    for(const j of jobs){
       const pending=turns[j.id]
       if(!pending||j===work)continue
       pending.obj.visible=j.kind==='out'
       if(pending.obj.visible)brown(pending.obj,j.color)
    }
    const advance=(x,z)=>{rake.x=x;rake.z=z}
    let rise=0,loaded=false,baked=false,color=.07
    if(!work){
       const snap=smooth((time-guide.at)/.162)
       const x=front+(stroke.px-front)*snap
       const z=frontZ+(stroke.pz-frontZ)*snap
       const step=clamp(4.01*dt/Math.max(.0001,hypot(x-rake.x,z-rake.z)))
       advance(rake.x+(x-rake.x)*step,rake.z+(z-rake.z)*step)
       rise=.626*snap
       loaded=rake.z<=frontZ+.09
       raw.visible=!loaded
    }else{
       const {kind,id,from}=work
       const t=time-work.at,target=turns[id],to=target?target.u*size:front
       baked=kind==='out'
       const backToBoard=kind==='back'
       const shift=backToBoard?frontZ:back
       const settle=from?.272:baked?.381:.544
       const take=from||baked?0:.208
       const pick=glide(t/Math.max(.01,take))
       const push=glide((t-take)/(settle-take)),give=glide((t-settle)/(work.end-work.at-settle))
       const x0=from?from.x:baked?restX:restX+(front-restX)*pick
       const z0=from?from.z:baked?parked:parked+(frontZ-parked)*pick
       // Advance under the loaf. Retract along the same bearing.
       const tipped=sin(PI*push)+sin(PI*give)
       advance(x0+(to-x0)*push+(restX-to)*give,
               z0+(shift-z0)*push+(parked-shift)*give)
       rise=clamp(.199+.709*tipped)
       if(baked){
          loaded=t>=settle
          color=work.color
          target.obj.visible=!loaded
          if(!loaded)brown(target.obj,color)
       }else{
          loaded=t>=take&&t<settle
          if(target)target.obj.visible=t>=settle
          if(backToBoard)raw.visible=t>=settle
          else if(t<take)raw.visible=true
       }
    }
    const q=rake.x,z=rake.z
    const feed=smooth((-z-.431)/.617)
    // Single right hand. Clear the palm before taking the handle,
    // even on an immediate drag across the floured board.
    const returning=work&&time>work.end-.203
    const preparing=returning&&stock&&move&&z>-.261
    hands(stroke,!!preparing,dt)
    peel.visible=true
    peel.position.set(q,.032+.047*rise+.059*smooth((z+.432)/.557),z)
    const angle=clamp(.254-q*.94,-.314,.477)
    peel.rotation.set(-.176+.068*rise,angle,0,'YXZ')
    taken.visible=loaded
    taken.scale.y=size*(baked?1.067:.76)
    taken.position.y=.013+.083*taken.scale.y
    brown(taken,color)
    landing.visible=loaded&&z<-.239
    if(landing.visible)landing.position.set(q,.041,z)
    hand.set(0,.006,.351+.331*feed).applyQuaternion(peel.quaternion).add(peel.position)
    if(right.hand.visible){cook.off();return}
    elbow.set(.407+.049*feed,.176,.087)
    cook.show(hand,-HALF-.176+.068*rise,angle,0,elbow,null,1.214)
 }
 function released(stroke,loaded){
    if(stroke.peel){
       if(!loaded&&guide)paddle('back',-1,0,{x:rake.x,z:rake.z})
       guide=null
       return
    }
    if(!move)return
    if(move.kind==='bowl')move.began=Math.max(move.began,time-.252-.218*stroke.carry)
    else if(move.kind==='fold')move.began=Math.max(move.began,time-.185)
 }
 function off(){
    rig.visible=false;move=null;lastFling=-1;previous=-10;showHands=0
    jobs.length=0;guide=null;rake.x=restX;rake.z=parked
    left.off();right.off();cook.off();peel.visible=landing.visible=false
    raw.visible=false
    for(let k of turns)k.obj.visible=false
    for(let s of steam)s(time,0)
 }
 off()
 return {tick,lift,released,off,waitForPeel,...(SIMULATION?{cook,peel,left,right,jobs,taken}:{})}
}


function foldedBreadCloth(parent){
 const pad=groupAt(parent,.822,.005,.386)
 pad.rotation.y=-.0497
 // Lay one fold of indigo linen over the other. The turned hem gradually
 // flattens where the bread rests. Blue and white stripes follow its ripples.
 function sheet(u,v,layer){
    const x=(u-.5)*.441,y=(.5-v)*.386
    const t=layer*.051
    const f=.0033*sin(15*v+8*u+t)+.0045*sin(17.31*u+4.13*v)
    const s=.013*smooth(8*u-6.22)*cos(v*14.319+3.14)
    return [x+.013*sin(v*5.96+u*1.37+t)+.009*layer,.012+layer*.024+f+s+.0068*cos(18*y-6*x),y+.013*cos(4.64*u+3.41*v+t)-.005*layer]
 }
 const shared=surface('rough_linen',0x265a80)
 shared.side=T.DoubleSide
 const light=surface('rough_linen',0xbec8bc)
 light.side=T.DoubleSide
 for(let i of [0,1]){
   skin(pad,(u,v)=>sheet(u,v,i),40,40,shared,.48,.48)
   skin(pad,(u,v)=>{
     const [x,h,z]=sheet(u,0,i)
     return [x,h-.013+.012*sin((v-.5)*PI),z+.013*sin(v*PI)]
   },44,10,shared,.48,.031)
   for(let s of [.056,.091,.941]){
      skin(pad,(u,v)=>{
        const [x,h,z]=sheet(s+u*(s===.091?.006:.012),v,i)
        return [x,h+.0017,z]
      },1,40,light,.01,.53)
   }
 }
 softSpot(parent,.828,.378,.45,.382,.058,.656)
}

