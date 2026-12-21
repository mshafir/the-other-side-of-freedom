// The yard is a dramatization. The joiner's forecourt is a place to learn
// two trades on the same routes the watch will use when the light goes.
// Each tool shares the position, stroke and state of the thing it changes.
const keepYardSeed=seed
const gideon=actorAt('gideon','gardener','gideon',17.51,54.821,0,1.812,'special')
const ironYard=new T.MeshStandardMaterial({color:0xb8a690,metalness:.573,roughness:.452,map:texture('rock_face_03Diffuse')})
const rubbedYard=workMetal(0xa08767,.45,1)
const yardPine=surface('raw_plank_wall',0xe1c5a4)
const yardOak=surface('old_planks_02',0xfbe2c3)
const yardCedar=paintedPlank(0xe9c995)
const yardStrap=new T.MeshStandardMaterial({color:0x51402f,metalness:.297,roughness:.652})
const yardRope=new T.MeshStandardMaterial({color:0xd8b380,map:texture('rough_linenDiffuse'),roughness:.991})
const yardBrass=workMetal(0xb48847,.614,1)
const yardWoods=[ironYard,rubbedYard,yardPine,yardOak,yardCedar,yardStrap,yardRope,yardBrass]
function joinYard(root,mats=yardWoods){
 for(let m of mats)joinByMaterial(root,m)
}
function toolCrate(root,w,h,d,wood){
 bit(root,cube,wood,0,0,0,w-.074,h-.052,d-.074)
 for(let end of [1,-1]){
    for(let k of [1,-1]){
       bit(root,cube,yardCedar,0,end*(.5*h-.065),k*(.5*d-.02),w,.112,.04)
       bit(root,cube,yardCedar,k*(.5*w-.02),end*(.5*h-.065),0,.04,.112,d-.08)
       bit(root,cube,yardCedar,k*(.5*w-.083),0,end*(.5*d-.02),.116,h-.242,.04)
       bit(root,cube,yardCedar,k*(.5*w-.02),0,end*(.5*d-.092),.04,h-.242,.107)
       bit(root,cube,yardOak,k*(.5*w-.055),end*(.5*h-.016),0,.093,.029,d-.08)
       for(let side of [1,-1]){
          nail(root,side*(.5*w-.071),end*(h*.5-.06),k*(.5*d+.002),.011,ironYard).rotation.x=HALF
          nail(root,side*(.5*w-.071),end*(h*.5-.17),k*(.5*d+.002),.012,ironYard).rotation.x=HALF
       }
    }
    for(let v of [-.067,.067])bit(root,coinShape,ironYard,end*(w*.5-.04),h*.214,v,.035,.043,.035).rotation.z=HALF
    spoolCable(root,[[-.067,.067],[-.027,.083],[.081,.062],[.104,0],[.081,-.062],[-.027,-.083],[-.067,-.067]].map(([u,v])=>[end*(w*.5+.078-abs(u)),h*.214-.089-u,v]),.013,yardRope)
    bit(root,cube,yardOak,0,0,end*(.5*d-.019),.1,Math.hypot(w-.324,h-.312),.041).rotation.z=end*Math.atan2(w-.37,h-.32)
 }
 joinYard(root)
}
function clawHammer(root){
 const haft=vessel([[0,-.116],[.016,-.116],[.02,-.113],[.021,-.106],[.017,-.055],[.018,.035],[.015,.11],[.014,.191],[.017,.251],[.016,.283],[.014,.287],[0,.287]],13)
 const wood=new T.MeshStandardMaterial({color:0xc38c55,roughness:.56,map:texture('old_planks_02Diffuse')})
 const uv=haft.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.37+uv.getY(i)*.316,.529+.053*uv.getX(i))
 bit(root,haft,wood,0,0,0,.854,1,1.2)
 bit(root,coinShape,ironYard,0,.259,0,.023,.044,.033)
 bit(root,cube,rubbedYard,0,.287,0,.004,.002,.021)
 const head=vessel([[0,-.032],[.019,-.032],[.02,-.023],[.022,.02],[.016,.042],[.016,.066],[.021,.074],[.021,.081],[.02,.083],[0,.083]],14)
 bit(root,head,ironYard,0,.26,0,1,1,1).rotation.x=HALF
 bit(root,coinShape,rubbedYard,0,.26,.083,.02,.002,.02).rotation.x=HALF
 for(let k of [-1,1]){
   const strip=skin(root,(a,b)=>{
     const t=a*PI*2
     return [k*(.009+.004*b)+.011*cos(t)*(1-.371*b),.261+.029*b-.007*b*b+sin(t)*(.017-.015*b),-.016-.079*b]
   },9,7,ironYard)
   strip.material.side=T.DoubleSide
 }
 joinYard(root,[ironYard,rubbedYard])
}
function fenceMake(){
 const base=groupAt(S,17.5,1.828,56)
 const crossbar=bit(base,cube,yardOak,0,1.364,-.039,3.073,.14,.127)
 crossbar.rotation.z=.018
 for(let s of [-1,1]){
    bit(base,cube,yardOak,s*1.453,1.044,-.112,.173,2.46,.167)
    // The top stays on even after both nails are out.
    bit(slat,cube,yardPine,s*.996,.574,-.062,.109,1.151,.115)
    bit(slat,cube,yardStrap,s,.544,.085,.06,1.066,.014)
    for(let t of [0,1,2,3])nail(slat,s,.108+t*.26,.096,.015,ironYard).rotation.x=HALF
    for(let t of [-1,1])nail(base,s*1.44,2.18+.036*t,.209,.013,ironYard).rotation.x=HALF
 }
 for(let i=0;i<5;i++){
    const o=bit(slat,cube,i%2?yardOak:yardCedar,.016*sin(i*6.77),.114+i*.228,.038,2.986-.022*sin(i*3.71),.222,.088)
    const uv=o.geometry.clone()
    const tex=uv.attributes.uv
    for(let j=0;j<tex.count;j++)tex.setXY(j,(i+tex.getY(j))*.159,tex.getX(j)*.967)
    o.geometry=uv
    o.rotation.z=.0024*sin(i*2.981)
 }
 for(let k of [-1,1]){
    bit(slat,coinShape,ironYard,k,1.068,.094,.026,.007,.026).rotation.x=HALF
    let root=nailHeads[k===1?1:0]
    bit(root,rigSpar,ironYard,0,0,-.062,.008,.159,.008).rotation.x=HALF
    bit(root,new T.CylinderGeometry(.02,.029,.014,6),rubbedYard,0,0,.012,1,1,1).rotation.x=HALF
    bit(root,new T.CylinderGeometry(.014,.02,.004,5),ironYard,0,0,.021,1,1,1).rotation.x=HALF
    joinYard(root)
    root.rotation.y=k*.094
 }
 // A split in the top plank is the reason Gideon can't just drive the nail in.
 const split=new T.MeshLambertMaterial({color:0x241709})
 for(let s of [-1,1]){
   for(let a of [0,1]){
      const path=[[0,0],[.123,.009],[.187,.005],[.254,.021],[.283,.016],[.376,.018],[.492,.033]]
      skin(slat,(u,v)=>{
         let [ax,ay]=path[Math.round(u*6)]
         return [s*(1+ax),1.059+ay+.012*(1-u)*v+a*(.071-.056*u),.0838]
      },6,1,split)
   }
 }
 split.side=T.DoubleSide;joinByMaterial(slat,split)
 joinYard(slat);joinYard(base)
 const table=groupAt(S,15.219,2.36,56.634)
 toolCrate(table,.926,1.051,.706,yardPine)
 const lip=groupAt(table,-.15,.529,-.116)
 for(let i=0;i<6;i++){
    let o=groupAt(lip,.188*sin(3.375*i),.011+i%2*.006,i*.046)
    o.rotation.y=i*.423+.783
    bit(o,coinShape,ironYard,0,0,0,.004,.127,.004).rotation.z=HALF
    bit(o,coinShape,rubbedYard,-.065,0,0,.009,.008,.009).rotation.z=HALF
 }
 joinYard(lip)
 const groundTool=groupAt(S,15.324,2.918,56.636)
 groundTool.rotation.set(0,-.718,HALF,'YXZ')
 clawHammer(groundTool)
 softSpot(table,.114,.077,.573,.326,.529,.8)
 softSpot(table,-.17,.009,.398,.253,.529,.758)
 const palm=groupAt(S),sleeve=makeFist(palm)
 clawHammer(palm)
 palm.visible=false
 palm.traverse(o=>{o.castShadow=false})
 const elbow=new V(),gripGoal=new V(),swing=new T.Quaternion(),rest=new T.Quaternion(),local=new T.Euler()
 for(let o of [base,table])sceneryTiles.push({o,u:16.31,v:56,r:61})
 movingShadows(slat,...nailHeads)
 return {palm,sleeve,elbow,gripGoal,swing,rest,local,groundTool,reach:0,work:-1,last:0,fault:0,checking:true,resting:0,course:0}
}
const pry=fenceMake()

// Gideon's route, including his stops, is independent of what the player
// is looking at. Boots and the turn of his shoulders give the same warning.
function speakAcross(){
 if(listening())return
 if(nails===2){
    if(journey.hammer)return sayHere(gideon,'patchAgain')
    if(!journey.appleWages)return lostWages()
    return sayHere(gideon,'patchWalk')
 }
 if(!journey.offered){
    journey.offered=true
    sayHere(gideon,'patchAsk','patchHelp','patchBox')
 }else if(!journey.appleWages)lostWages()
 else if(tale('apple').trees&&!journey.favours)knowsOrchard()
 else sayHere(gideon,journey.hammer?'patchHear':'patchThere')
 saveWalk(true)
}
function knowsOrchard(){
 journey.favours=true
 sayHere(gideon,'patchTree','patchSay','patchSame','patchHome')
 pry.resting=0;pry.course=0;pry.checking=false
}
function lostWages(){
 journey.appleWages=true
 sayHere(gideon,'patchWhy','patchCost','patchBread','patchHeads')
}
function handleTool(){
 const o=journey
 cue('latch',.37,-.17,o.hammer?.876:1.258)
 if(o.hammer){
    o.hammer=false;pry.work=-1
    if(nails===2&&!o.lent){
       o.lent=true
       converse('patchGive','patchLoan','patchFather','patchUse','patchTimber')
       pry.resting=time+14
    }
 }else{
    o.hammer=true
    if(!o.offered){o.offered=true;converse('patchAsk','patchHelp')}
    else say('patchThere')
    if(tale('apple').trees&&!o.favours){
       o.favours=true
       converse('patchTree','patchSay','patchSame','patchHome')
    }else if(!o.favours)say('patchSteps')
    pry.resting=time+5.3;pry.checking=!o.favours;pry.course=0;pry.reach=0
 }
 saveWalk(true)
}
function watchOrchard(dt){
 const g=gideon
 if(!g.group.visible||phase||dist(17,56)>36)return
 const d=dist(g.x,g.z),favoured=journey.favours||journey.pryWarnings>=3
 let walk=false
 const watching=voiceId==='patchStop'||voiceId==='patchNear'||voiceId==='patchCost'||voiceId==='patchUse'
 if(journey.hammer&&nails<2&&!watching){
    const patrol=favoured?[[10.172,53.964],[11.82,53.93]]:
       [[12.17,54.073],[19.921,54.11],[17.46,54.781],[19.73,54.162],[13.613,54.122],[17.26,54.875]]
    const [a,b]=patrol[pry.course%patrol.length]
    if(time>=pry.resting){
       walk=movePerson(g,a,b,1.49,dt)
       if(!walk){
         pry.resting=time+(favoured?7:2.43+.68*cos(g.step))
         pry.course++
         if(!favoured&&nails===1&&pry.course%6===3&&d<6)say('patchLook')
       }
    }
    if(walk)footfall(g,d)
    if(!pry.checking&&!walk&&!favoured)pry.warned=time
    pry.checking=!walk&&!favoured
    if(!walk&&!favoured)g.gaze=time+.2
 }else{
    if(!watching)walk=movePerson(g,17.51,54.821,1.68,dt)
    if(walk)footfall(g,d)
    pry.checking=!favoured
 }
 if(favoured&&journey.hammer&&nails<2&&!walk){
    g.yaw+=clamp(normTurn(PI-.31-g.yaw),-2.88*dt,2.88*dt)
    g.group.rotation.y=g.yaw
    g.pace(g.step,0,0,false,.361+.231*sin(time*1.41))
 }else faceVisitor(g,dt,d,walk)
 if(d<3.87&&(!walk||!journey.hammer)&&(!blocked(g.x,g.z,x,z)||x>15&&x<20.46&&z<59))
    reachPerson(g.x,g.group.position.y+1.562,g.z,.391,speakAcross)
 if(d<6.94&&x>12&&!journey.offered&&nails<2&&z>55&&!listening())say('patchCall')
 if(d<4.8&&nails<2&&journey.offered&&tale('apple').trees&&!journey.favours&&!listening())knowsOrchard()
}
function takeNail(i){
 if(!journey.hammer){
    if(!journey.offered){journey.offered=true;converse('patchAsk','patchHelp','patchBox')}
    else if(!listening())converse('patchThere')
    return
 }
 if(pry.retry>time||pry.work!==-1)return
 pry.work=pry.last=i
 pry.fault=0
 pry.caughtAt=time
 pry.swingAt=time+.229
 cue('latch',.27,soundPlace(16.5+2*i,56),1.17)
}
function pullBoard(){
 if(!phase){
     if(!listening())say('patchGo')
     return
 }
 journey.boardDown=lowBoard.open=true
 cue('creak',.23,-.15,1.26)
 cue('thunk',.191,.034,.832,.571)
 say('patchNight','patchDown')
 saveWalk(true)
}
function atFence(dt){
 const p=pry
 const progress=journey.pulled??=[0,0]
 const near=dist(17.5,56)
 if(near<5&&z>56&&nails<2&&phase&&inView(17.5,56))say('patchCold')
 if(!phase&&dist(15.276,56.652)<2.39&&(z>56||x>15.849)&&(nails<2||journey.hammer))
    reach(15.272,2.94,56.666,.266,handleTool)
 if(near>=4.8||z<56||inSaddle()||phase){
   p.work=-1;p.fault=0
 }else if(nails<2){
   for(let [i,o] of nailHeads.entries()){
      if(!o.visible||dist(o.position.x,56)>(journey.hammer?1.96:2.611))continue
      if(p.work<0)reach(o.position.x,2.896,o.position.z+.013,.196,()=>takeNail(i))
   }
   if(p.work>=0){
      let i=p.work,o=nailHeads[i],d=dist(o.position.x,o.position.z)
      if(!journey.hammer||(!holding&&!keys.KeyE&&time>p.caughtAt+.177)||d>2.389||!inView(o.position.x,o.position.z,.686)){
          if(time-p.caughtAt<.227&&progress[i]<.15)labelOnce('easeNail','Hold on to the nail. Release when the steps stop.')
          p.work=-1;p.fault=0
      }else{
         let ready=time-p.caughtAt>.23
         p.fault=ready&&p.checking?p.fault+dt:0
         if(p.fault>.682){
            p.work=-1;p.fault=0;p.retry=time+1.235
            journey.pryWarnings=(journey.pryWarnings||0)+1
            progress[i]=Math.max(0,progress[i]-.061)
            sayHere(gideon,'patchStop',journey.pryWarnings===1?'patchPretend':null,journey.pryWarnings>=3?'patchHush':'patchNear',journey.pryWarnings===1?'patchListen':null)
            p.resting=time+2.35
            cue('thunk',.321,0,.94)
            return
         }
         if(ready){
            if(time>p.swingAt){
               cue('creak',.175,.08,.971+.617*progress[i]);p.swingAt=time+.871
            }
            progress[i]=clamp(progress[i]+dt*.378)
            if(progress[i]===1){
               p.work=-1
               o.visible=false
               ++nails
               cue('iron',.124,.21,.881);impact(515,.163,.033,.28)
               if(nails===2){converse('patchHold');p.resting=time+3}
               else say('patchLeave')
               saveWalk(true)
            }
         }
      }
   }
 }
 if(nails===2&&near<2.847&&z>=56&&!journey.boardDown){
    for(let a of [16.6,17.5,18.4])reach(a,2.513,56.111,.625,pullBoard)
 }
 if(journey.boardDown&&near<2.84&&!crouch)$('cue').textContent='C  ·  Duck under the fence'
}
function fenceTick(dt,ease){
 const p=pry
 if(!journey.hammer||phase||room||activity||dist(16.8,56)>6.141||glassUp||z<55.75){
    p.palm.visible=false
    p.work=-1
 }else{
    staff.visible=false;p.palm.visible=true
 }
 p.groundTool.visible=dist(15,57)<47&&(!journey.hammer||!!phase)
 if(dist(17,56)>48)return
 const progress=journey.pulled||[0,0]
 for(let i=0;i<2;i++)nailHeads[i].position.z=56.122+.127*progress[i]
 const tilt=journey.boardDown?1:0
 p.lowered=(p.lowered||0)+(tilt-(p.lowered||0))*ease*.764
 slat.position.y=1.828+.064*sin(p.lowered*PI)+.049*p.lowered
 slat.rotation.x=-1.561*p.lowered
 if(!p.palm.visible)return
 const i=p.last||0,n=progress[i],tap=sin(PI*(n*3%1))
 p.reach=clamp(p.reach+dt*(p.work>=0?4.561:-3.65))
 const t=smooth(p.reach)
 const extension=nailHeads[i].position.distanceTo(C.position)
 if(!prefs.still)C.position.lerp(nailHeads[i].position,t*clamp(1-.744/extension,0,.58))
 const wave=prefs.still?0:.023*sin(moveTime)+.003*sin(time*3)
 const wing=Math.min(.303,C.aspect*.226)
 p.palm.position.set(wing,-.267+wave,-.494)
 p.palm.position.applyQuaternion(C.quaternion).add(C.position)
 const angle=-.097-.587*(n*3%1)-.189*n
 p.swing.setFromEuler(p.local.set(angle,-.016,-.101+.11*tap,'XYZ'))
 p.gripGoal.set(0,.282,-.087).applyQuaternion(p.swing).negate().add(nailHeads[i].position)
 p.palm.position.lerp(p.gripGoal,t)
 p.palm.position.y+=.16*sin(PI*t)
 p.rest.setFromEuler(p.local.set(.18,-.68,-.187,'YXZ'))
 p.palm.quaternion.copy(C.quaternion).multiply(p.rest).slerp(p.swing,t)
 p.elbow.set(wing+.09,-.448,.08).applyQuaternion(C.quaternion).add(C.position)
 p.elbow.sub(p.palm.position).applyQuaternion(p.rest.copy(p.palm.quaternion).invert()).sub(p.sleeve.position)
 p.sleeve.scale.y=clamp(p.elbow.length()/.47,.823,4.08)
 p.sleeve.quaternion.setFromUnitVectors(up,p.elbow.normalize())
}

function yards(dt){
 if(!phase)watchOrchard(dt)
 atFence(dt)
 atGate(dt)
}
function yardMechanisms(dt,ease){
 fenceTick(dt,ease)
 doorTick(dt,ease)
}
function restoreYard(){
 pry.lowered=Number(!!journey.boardDown)
 if(journey.hammer&&nails<2)pry.resting=time+1.65
 if(boxMoved)box.position.x=4.87
 if(gateOpen){
    shutterWall.open=!journey.lowGate
    shutterWall.gap=!!journey.lowGate
    shutterGoal=journey.lowGate?4.517:5.304
    shutter.position.y=shutterGoal
 }else shutter.position.y=shutterGoal=3.31
 yardMechanisms(.01,1)
}
function yardHint(){
 let copy
 if(dist(-16,62)<6.98){
    const plan=houseBell.state()
    if(!phase){
       if(plan.angle>.81)copy='Speak to her on the step when she finishes. The open doorway leads into the Crown.'
       else if(!invited)copy='The keeper can hear the brass bell at the corner of the house.'
       else copy='At night, ring twice. The keeper said she needs men to bring in the barrel.'
    }else if(plan.work){
       if(plan.invitation&&!plan.joined&&dist(-14,64.51)<2.5&&plan.rolling<.041)copy='The block on the planks keeps the barrel still. Give it a kick or stand clear.'
       else copy='Keep the lamps behind you. Slip through the gap along the left wall of the tavern.'
    }else if(invited)copy=time-lastBell<8?'Pull the rope a second time.':'Crouch by the post. Give the bell two pulls in quick succession.'
    else copy='Use the alley between the Crown and the house on the left. Wait for the second man to turn.'
 }else if(dist(17.5,56)<4.91){
    copy=journey.boardDown?'C to crouch. Keep low until you clear the top rail.':
        nails===2?phase?'Lift the loose wood on the yard side, then crouch to get through.':'Both nails are out. Leave the board in place until dark.':
        phase?'Still nailed fast. N lets you return to the afternoon.':
        z<56?'The nail heads face the yard on the other side.':
        journey.hammer?'Hold E or the mouse on a nail while he walks. Release as he turns. You keep the progress.':'Have a word with the man at the gap. Look for a hammer on the box to his left.'
 }else if(dist(6,57.3)<4.42&&x>4&&x<8&&z>56)copy=gateHint()
 if(!copy)return false
 label(copy);return true
}


// Each plank has its own scale and cut. Grain follows the long axis. Build
// these before joining by material so a row of battens costs one draw call.
function sawn(root,mat,u,y,v,w,h,d,along=0){
 const a=[w,h,d]
 if(!along)along=a.indexOf(Math.max(...a))+1
 const size=a[along-1],across=Math.max(.11,...a.filter((_,i)=>i!==along-1))
 const slab=cube.clone(),uv=slab.attributes.uv,p=slab.attributes.position
 const ox=.086+.739*rand(),oy=.049+rand()*.407
 for(let i=0;i<p.count;i++){
    let t=along===1?p.getX(i):along===2?p.getY(i):p.getZ(i)
    // A narrow longitudinal slice prevents a six-foot plank from
    // appearing to be made out of an entire wall of tiny boards.
    let s=(along===2?p.getX(i):p.getY(i))+.18*(along===3?p.getX(i):p.getZ(i))
    uv.setXY(i,ox+s*across*.41,oy+t*.326*size)
 }
 return bit(root,slab,mat,u,y,v,w,h,d)
}
function wheelBlock(root,u,y,v,r,axis=0){
 let block=groupAt(root,u,y,v)
 block.rotation.y=axis
 bit(block,coinShape,yardOak,0,0,0,r,.08,r).rotation.z=HALF
 for(let side of [-1,1]){
   bit(block,coinShape,ironYard,side*.041,0,0,r*1.127,.016,r*1.127).rotation.z=HALF
   bit(block,coinShape,yardBrass,side*.079,0,0,r*.342,.091,r*.342).rotation.z=HALF
   sawn(block,yardCedar,side*.071,r*.58,0,.031,r*2.268,r*.419)
 }
}
function pulleyHouse(){
 const root=groupAt(S,6,2,56)
 const roof=surface('roof_slates_02',0x928571)
 const uprights=surface('old_planks_02',0x956941)
 for(let k of [-1,1]){
   for(let j=-2;j<=2;j++){
      sawn(root,uprights,k*2,1.749,j*2.195,.219,3.938,.224)
      sawn(root,yardPine,k*1.961,3.212,j*2.195-.455*k,.163,1.498,.133).rotation.x=-k*.867
      if(j%2===0)sawn(root,yardPine,k*1.491,3.731,j*2.195,.179,1.721,.129).rotation.z=k*.653
   }
   for(let row=0;row<=13;row++){
      const y=.021+.227*row
      for(let i of [-1,1]){
        if(row>6&&row<11&&k===1&&i>0){
           // Louvered opening above the balance. Sun reaches the fittings.
           sawn(root,yardCedar,k*2.01,y-.066,i*2.37,.051,.081,4.374).rotation.z=-.258
           continue
        }
        if(k===-1&&row>7&&row<=10&&i<0)continue
        sawn(root,row%4===0?yardPine:yardOak,k*2.023,y,i*2.275,.08,.222+j(.002),4.541).rotation.z=-k*.063
      }
   }
   for(let y of [.135,1.375,3.102,3.702])sawn(root,uprights,k*1.944,y,0,.17,.153,9.196)
   sawn(root,yardPine,k*1.942,3.373,0,.063,.108,9.181)
   sawn(root,yardPine,k*1.995,3.596,0,.041,.204,9.147)
   for(let t=0;t<20;t++){
      const u=k*(.089+t*.132)
      const y=5.884-abs(u)*1.068
      sawn(root,roof,u,y,0,.205,.077,10.11).rotation.z=-k*.958
   }
   for(let j=-7;j<=7;j++){
      let v=j*.662
      sawn(root,uprights,k*1.272,4.353,v,.109,3.785,.119).rotation.z=k*.76
   }
   for(let end of [-1,1]){
      sawn(root,yardCedar,k*1.267,4.473,4.79*end,.22,3.94,.179).rotation.z=k*.761
      sawn(root,yardCedar,k*1.058,3.91,4.414*end,.149,2.218,.15).rotation.z=k*.743
      for(let i=1;i<=10;i++){
         const u=.194*i,h=2.178-(Math.max(0,i-1)*.193)
         sawn(root,yardPine,k*u,3.624+h*.5,end*4.467,.186,h,.052)
      }
   }
 }
 sawn(root,uprights,0,5.853,0,.148,.211,9.908)
 for(let k of [-1,1]){
    sawn(root,yardPine,0,3.534,k*4.402,4.549,.256,.186)
    sawn(root,yardCedar,0,4.754,k*4.458,.239,2.345,.107)
 }
 // The winding barrel has to clear the top edge of the raised door.
 for(let k of [-1,1]){
    sawn(root,uprights,k*1.04,2.371,.201,.186,4.938,.188)
    sawn(root,uprights,k*1.04,2.371,-.206,.197,4.938,.171)
    for(let y of [.38,2.085,3.651,4.634]){
       bit(root,cube,yardStrap,k*1.04,y,.198,.202,.077,.221)
       nail(root,k*1.045,y,.322,.019,rubbedYard).rotation.x=HALF
    }
    wheelBlock(root,k*.774,4.827,.266,.157)
    sawn(root,yardCedar,k*1.37,4.921,.021,.094,1.474,.072).rotation.z=-k*.812
    const ring=bit(root,new T.TorusGeometry(.084,.014,6,23),ironYard,k*.856,2.67,.3,1,1,1)
    ring.rotation.y=HALF
 }
 sawn(root,yardOak,0,5.069,0,2.787,.258,.568)
 bit(root,coinShape,yardStrap,0,4.827,.266,.067,2.721,.067).rotation.z=HALF
 // Clutches redirect the four lines off the drum onto the side rack.
 sawn(root,yardCedar,1.57,2.736,1.242,.251,.172,2.961)
 sawn(root,yardCedar,1.782,2.748,1.248,.468,.135,.147)
 for(let j=0;j<4;j++){
    const v=.694+j*.462
    wheelBlock(root,1.646,2.552,v,.127,HALF)
    spoolCable(root,[[1.498,2.516,v],[1.54,2.661,v],[1.676,2.696,v],[1.768,2.741,v],[1.717,3.579,v-.15],[1.29,4.41,v*.357],[1.207,4.806,.366]],.013,yardRope,26)
 }
 const coiled=[]
 for(let k=0;k<=121;k++){
    let t=k*.378
    coiled.push([-1.787+.011*cos(t)-.0043*t,1.845+.311*cos(t),-1.273+.154*sin(t)+.064*cos(.21*t)])
 }
 cable(root,coiled,.014)
 sawn(root,yardOak,-1.774,2.182,-1.273,.375,.052,.048)
 for(let q=0;q<11;q++){
   const h=.114+q*.083
   sawn(root,yardOak,-1.651,h,-2.431,.228,.069,3.811).rotation.y=.015*sin(q*3.27)
 }
 for(let end of [-1,1]){
    for(let i=0;i<=3;i++)sawn(root,yardOak,end*(1.875-.057*i),.931,3.095+i*.308,.034,2.118+.232*sin(i*4.484),.291).rotation.z=end*(.053+.066*i)
 }
 wall(4.323,53.58,.392,3.791,1.031)
 wall(4.231,59.576,.469,1.332,1.413)
 wall(7.764,59.576,.455,1.332,1.413)
 joinYard(root,[...yardWoods,uprights,roof])
 sceneryTiles.push({o:root,u:6,v:56,r:93})
 return root
}
function shutterSlab(){
 const boards=surface('old_planks_02',0xd39a66)
 for(let i=0;i<9;i++){
    sawn(shutter,i%3===0?yardPine:boards,(i-4)*.218,.009*sin(i*6.13),0,.215,2.624,.131)
 }
 for(let k of [-1,1]){
    for(let y of [-1.169,.097,1.169]){
       sawn(shutter,yardCedar,0,y,k*.09,1.96,.173,.056)
       for(let j=-4;j<=4;j+=2)
          nail(shutter,j*.218,y+.033*sin(5*j+3*y),k*.124,.014,ironYard).rotation.x=HALF
    }
    for(let y of [-.545,.637]){
       sawn(shutter,boards,0,y,k*.09,.146,1.974,.053).rotation.z=-1.065*k
    }
    bit(shutter,cube,ironYard,k*.774,.196,.131,.085,.358,.019)
    bit(shutter,new T.TorusGeometry(.062,.014,7,23),ironYard,k*.774,.301,.185,1,1,1).rotation.y=HALF
    for(let y of [.078,.291])nail(shutter,k*.774,y,.144,.021,rubbedYard).rotation.x=HALF
 }
 joinYard(shutter,[...yardWoods,boards])
 movingShadows(shutter)
 toolCrate(box,1.54,1.308,1.412,yardOak)
 const label=inkPlate(box,.339,.172,.678,.448,.392,(g,w,h)=>{
    g.strokeStyle=g.fillStyle='#251400d8';g.lineWidth=9
    g.beginPath();g.arc(w/2,h/2,h*.389,0,tau);g.stroke()
    g.beginPath();g.moveTo(w*.291,h*.203);g.lineTo(w*.596,h*.779)
    g.lineTo(w*.596,h*.225);g.lineTo(w*.425,h*.225);g.stroke()
    g.textAlign='center';g.font='bold 64px Georgia';g.fillText('B',w*.377,h*.684);g.fillText('R',w*.695,h*.551)
    g.globalCompositeOperation='destination-out';fleck(g,w,h,11070)
 },312,312,{transparent:true,depthWrite:false})
 label.rotation.set(0,.015,-.023);label.castShadow=false
 movingShadows(box)
 const chain=[]
 for(let i of [-1,1]){
   const cord=cable(S,[[0,0,0],[0,.54,.014],[0,1,.029]],.017,0xdab880,36)
   cord.position.set(6+i*.774,3.651,56.205)
   chain.push(cord)
 }
 const shade=softSpot(box,0,0,2.36,2.021,-.561,.76)
 movingShadows(...chain)
 return {chain,shade}
}

// Wear on the wood is the scale. One red cut and ten punch marks, with
// the live needle riveted below them. Readable by touch or from the doorway.
function ironWeight(parent,n,i){
 const s=.818+.063*n
 const r=groupAt(parent)
 r.rotation.y=-1.274
 const weightGeo=vessel([[0,-.133],[.118,-.133],[.13,-.127],[.13,-.113],[.124,-.106],[.115,.034],[.119,.037],[.122,.043],[.121,.052],[.106,.062],[.072,.064],[.052,.082],[.052,.093],[.048,.101],[.046,.105],[0,.105]],22)
 const metal=new T.MeshStandardMaterial({color:0x989391,map:texture('rock_face_03Diffuse'),roughness:.5,metalness:.37})
 bit(r,weightGeo,metal,0,0,0,s,s,s)
 bit(r,new T.TorusGeometry(.059,.012,7,16),ironYard,0,.139*s,0,1,1,1)
 for(let y of [-.112,.047])bit(r,new T.TorusGeometry(.122*s,.0052,6,23),yardBrass,0,y*s,0,1,1,1).rotation.x=HALF
 const label=inkPlate(r,0,-.033*s,.122*s,.146*s,.141*s,(g,w,h)=>{
    g.fillStyle='#f3d995';g.textAlign='center';g.font='bold 201px Georgia'
    g.fillText(n,w*.5,h*.733)
    g.globalCompositeOperation='destination-out';fleck(g,w,h,3124)
 },236,224,{transparent:true,depthWrite:false,emissive:0xcfab76,emissiveIntensity:.083})
 label.rotation.set(.071,0,0)
 joinYard(r)
 const rope=cable(S,[[0,0,0],[0,.5,0],[0,1,0]],.013,0xc29c6f,30)
 rope.position.set(parent.position.x,3.103,parent.position.z)
 const knot=groupAt(r,0,.19*s,0)
 for(let k=0;k<4;k++){
   bit(knot,new T.TorusGeometry(.018,.0063,6,13),yardRope,0,k*.012,0,1,1,1).rotation.x=HALF
 }
 spoolCable(knot,[[0,.051,0],[-.019,.031,.01],[-.016,-.026,.026],[0,-.015,-.017],[.008,.064,-.016]],.01,yardRope)
 joinYard(knot)
 movingShadows(parent,rope)
 return {rope,s,rot:r}
}
function gateInstrument(){
 const frame=groupAt(S,6.457,3.587,56.235)
 const wood=surface('weathered_brown_planks',0xffdd95)
 const plate=new RoundedBoxGeometry(.123,.129,.018,3,.006)
 const peg=new T.CylinderGeometry(.012,.013,.012,5)
 function fasten(o,x,y,z,r=1){
    bit(o,coinShape,ironYard,x,y,z,.017*r,.004,.017*r).rotation.x=HALF
    bit(o,peg,rubbedYard,x,y,z+.004,r,1,r).rotation.set(HALF,13*y+x,0)
 }
 const arc=inkPlate(frame,0,.128,.052,.881,.457,(g,w,h)=>{
    const r=.395*w
    g.translate(w/2,h*.979)
    g.lineWidth=8;g.strokeStyle='#ffefbc'
    g.beginPath();g.arc(0,0,r,-PI+.097,-.097);g.stroke()
    g.font='bold 104px Georgia';g.fillStyle='#f1d898';g.textAlign='center'
    for(let i=0;i<=17;i++){
       const red=i===10
       g.save();g.rotate((i-10)*.14)
       g.beginPath();g.moveTo(0,-r+(i%5?24:51));g.lineTo(0,-r-10)
       g.strokeStyle=red?'#f44627':'#ffe0ae'
       g.lineWidth=red?30:i%5?6:12
       g.stroke()
       if(i===5||i===15)g.fillText(i===5?'V':'XV',0,-r+142)
       if(red){
          g.fillStyle='#fe4421'
          g.fillText('X',0,-r+142)
       }
       g.restore()
    }
    g.globalCompositeOperation='destination-out'
    g.translate(-w/2,-h*.979);fleck(g,w,h,34010)
 },896,472,{transparent:true,depthWrite:false,emissive:0xdd9965,emissiveIntensity:.067})
 arc.rotation.x=0
 sawn(frame,wood,0,.113,-.022,.947,.503,.133)
 for(let k of [-1,1]){
    sawn(frame,yardOak,0,.128+k*.234,.05,.982,.041,.041)
    sawn(frame,yardOak,k*.464,.125,.05,.055,.509,.049)
    for(let v of [-1,1])nail(frame,k*.461,.124+v*.226,.076,.014,ironYard).rotation.x=HALF
 }
 joinYard(frame,[...yardWoods,wood])
 const pointer=groupAt(S,6.457,3.495,56.347)
 bit(pointer,coinShape,yardBrass,0,0,0,.064,.057,.064).rotation.x=HALF
 bit(pointer,rigSpar,yardBrass,0,.161,.019,.011,.329,.011)
 for(const r of [.032,.056]){
    bit(pointer,new T.TorusGeometry(r,.0042,7,33),rubbedYard,0,0,.026,1,1,1)
 }
 bit(pointer,coinShape,ironYard,0,0,.032,.027,.009,.027).rotation.x=HALF
 bit(pointer,knobShape,rubbedYard,0,0,.034,.021,.021,.016)
 bit(pointer,new T.ConeGeometry(.023,.056,5),yardBrass,0,.342,.019,1,1,1)
 for(let side of [-1,1]){
    spoolCable(pointer,[[0,.167,.02],[.018*side,.216,.02],[.009*side,.25,.02],[0,.279,.02]],.0043,rubbedYard,14)
 }
 joinYard(pointer);movingShadows(pointer)
 // A red-orange hook moves alongside the post. A tarred band shows how
 // far to raise it before letting go. The bottom notch is half as deep.
 const post=groupAt(S,6.972,2.692,56.442)
 sawn(post,yardCedar,0,.745,-.004,.194,1.941,.165)
 bit(post,cube,ironYard,-.123,.766,.01,.046,1.736,.063)
 const tar=surface('weathered_planks',0x574738)
 tar.emissive.setHex(0x0c0806)
 const paint=paintedPlank(0xffe9b4)
 paint.emissive.setHex(0x392410)
 sawn(post,paint,0,.833,.088,.182,1.196,.018)
 for(const high of [.262,1.402]){
    for(const side of [1,-1])fasten(post,.067*side,high,.099,.624)
 }
 // A sliding iron shoe runs on a round rail. The dark paint edges
 // show where the stop rests on each side of the cut.
 bit(post,coinShape,rubbedYard,-.143,.726,.092,.013,1.34,.013)
 for(const y of [.112,1.376]){
    bit(post,coinShape,ironYard,-.143,y,.092,.026,.054,.026)
    bit(post,cube,ironYard,-.143,y,.046,.052,.054,.103)
    fasten(post,-.143,y,.115,.873)
 }
 bit(post,cube,tar,0,1.131,.112,.204,.203,.031)
 bit(post,cube,tar,0,.835,.112,.203,.078,.031)
 for(let h of [1.128,.834]){
    const r=h>1?.114:.052
    for(let k=0;k<19;k++){
       const width=.008+.007*rand()
       bit(post,cube,tar,(k-9)*.0102,h+rand()*.024-.012,.111,width,2*r+rand()*.043-.031,.029)
    }
    bit(post,cube,rubbedYard,-.108,h-r,.093,.055,.023,.094).rotation.z=-.268
 }
 for(let h of [.186,1.512]){
   bit(post,cube,yardStrap,-.018,h,.034,.225,.043,.137)
   nail(post,0,h,.111,.013,rubbedYard).rotation.x=HALF
 }
 joinYard(post,[...yardWoods,tar,paint])
 const hook=groupAt(S,6.972,2.99,56.442)
 const patina=workMetal(0xe36934,.284,.39)
 patina.emissive.setHex(0xb83f05);patina.emissiveIntensity=.167
 bit(hook,plate,ironYard,-.143,0,.092,.516,.914,3.701)
 for(const h of [-.055,.055]){
    bit(hook,coinShape,yardBrass,-.143,h,.092,.027,.022,.027)
    fasten(hook,-.14,h,.119,.64)
 }
 spoolCable(hook,[[-.144,.081,.017],[-.141,.012,.139],[-.083,.01,.182],[-.03,.001,.191],[.006,-.003,.184],[.026,-.039,.166],[.006,-.062,.179]],.021,patina,24)
 bit(hook,knobShape,yardBrass,-.011,-.014,.187,.028,.028,.026)
 joinYard(hook);movingShadows(hook)
 const handle=groupAt(S,6.419,3.174,56.317)
 for(let k of [-1,1]){
    spoolCable(handle,[[.177*k,0,0],[.177*k,-.071,.05],[.167*k,-.079,.141],[.13*k,-.089,.167]],.018,yardBrass)
    bit(handle,coinShape,ironYard,k*.177,0,.004,.044,.087,.044).rotation.z=HALF
    bit(handle,vessel([[0,-.023],[.024,-.022],[.038,-.011],[.037,.013],[.034,.019],[.026,.021],[0,.021]]),yardBrass,k*.139,-.089,.171,1,1,1).rotation.z=k*HALF
    for(let m=0;m<3;m++)bit(handle,coinShape,m===1?ironYard:rubbedYard,
       k*(.096+m*.006),-.089,.169,.032+m*.001,.006,.032+m*.001).rotation.z=HALF
    bit(handle,knobShape,rubbedYard,k*.163,-.089,.171,.012,.022,.022)
 }
 bit(handle,vessel([[.016,-.134],[.033,-.127],[.031,-.104],[.025,-.095],[.023,.094],[.031,.105],[.032,.128],[.016,.134]]),yardCedar,0,-.089,.169,1,1,1).rotation.z=HALF
 joinYard(handle);movingShadows(handle)
 const pivot=groupAt(S,6.419,3.174,56.188)
 sawn(pivot,yardPine,0,-.038,-.031,.598,.364,.094)
 for(let k of [-1,1]){
    bit(pivot,plate,ironYard,k*.179,0,.029,1.134,2.22,1.194)
    bit(pivot,new RoundedBoxGeometry(.059,.086,.137,3,.011),ironYard,k*.179,0,.088,1,1,1)
    for(let b of [-1,1]){
       fasten(pivot,.214*k,.106*b,.041,.95)
       fasten(pivot,.149*k,.093*b,.041,.778)
    }
    bit(pivot,coinShape,rubbedYard,k*.179,0,.156,.032,.013,.032).rotation.x=HALF
    fasten(pivot,.179*k,0,.164,1.168)
 }
 joinYard(pivot)
 // Everything at this station bolts to the fixed jamb, not the shutter.
 for(let y of [3.17,3.68])sawn(pivot,yardOak,.345,y-3.174,-.042,.652,.189,.074)
 const leaf=groupAt(S,6.925,3.441,56.321)
 for(let o of [pivot,handle,frame,pointer])leaf.attach(o)
 for(let dy of [-.253,.446]){
   bit(leaf,coinShape,ironYard,0,dy,0,.041,.22,.041)
   bit(leaf,cube,yardStrap,-.094,dy,-.013,.204,.044,.022)
   fasten(leaf,-.17,dy,0,.66)
 }
 for(let o of [leaf,hook,post])sceneryTiles.push({o,u:6,v:56,r:42})
 return {handle,pointer,hook,leaf}
}
function setupYardDoor(){
 const outer=pulleyHouse()
 const pieces=shutterSlab()
 const rack=hoist.map((o,i)=>ironWeight(o,gateWeights[i],i))
 const station=gateInstrument()
 const palm=groupAt(S)
 const sleeve=makeFist(palm,'unclasp')
 palm.visible=false
 const objects=[box,shutter,...pieces.chain,...hoist,...rack.map(f=>f.rope)]
 for(let o of objects)sceneryTiles.push({o,u:6,v:56,r:79})
 // No daylight left between the post and the neighbouring wall for a
 // shoulder. Keep the walk in front of the hanging irons.
 wall(7.556,57.337,.486,2.249,.996)
 wall(6.971,56.371,.228,.383,1.737)
 return {outer,...pieces,...station,rack,palm,sleeve,holdPoint:new V(),elbow:new V(),grab:0,needle:0,pulling:false,t:0,next:0,drop:0,jolt:0,jam:0}
}
const lifting=setupYardDoor()
seed=keepYardSeed
function gateHint(){
 return gateOpen?journey.lowGate?"The lower notch is holding. C to duck through.":"It's pinned. Go between the crate and the post.":
   !boxMoved?'Push the crate toward the left wall.':
   !weight?'Draw down the iron weights on the right. The red mark is a Roman ten.':
   balance()!==10?'Ten balances the shutter. A weight hanging lower is pulling. Raise it to let it go.':
   'Hold the brass handle. Release when the hook is on black. The lower band leaves room to crawl.'
}
function atGate(dt){
 const l=lifting
 if(l.pulling){
    if(!holding&&!keys.KeyE||dist(6.424,56.47)>2.561||!inView(6.42,56.47,.44)){
       releaseHandle()
    }else if(time>l.began+.94*l.approach){
       const effort=journey.oiled?.294:.421
       l.t+=dt*effort*(.912+.274*l.t)
       if(l.t>=1)releaseHandle()
       if(l.pulling){
          shutterGoal=3.31+2.224*l.t
          const tooth=Math.floor(17*l.t)
          if(tooth!==l.tooth){
             cue('mallet',journey.oiled?.038:.079,.23,1.446+.093*sin(tooth*5));l.tooth=tooth
          }
       }
    }
    return
 }
 if(dist(6,57.416)>5.451||x<4||x>8||z<56||inSaddle())return
 if(!boxMoved){
    if(inView(6,57.3)&&x>4.038&&x<7.881&&z<61.038)say('shedMove')
    if(dist(6,57.861)<2.483)
       reach(6,2.871,57.999,.862,shiftCrate)
 }else if(!gateOpen&&time>=l.next){
   if(journey.kits.fat&&!journey.oiled&&dist(6.975,56.591)<2.416){
       say('shedLube')
       reach(6.928,2.994,56.627,.184,()=>{
          journey.oiled=true
          rustle(2023,.43,.153,.121,.193)
          converse('shedRub');saveWalk(true)
       })
   }
   hoist.forEach((r,i)=>{
     const {x:a,y:h,z:b}=r.position
     if(dist(a,b)<2.375)reach(a-.12,h,b+.022,.19,()=>onWeight(i))
   })
   if(dist(6.419,56.47)<2.337)reach(6.419,3.098,56.47,.281,tryGate)
 }else if(journey.lowGate&&!crouch&&dist(6,56)<2.46)$('cue').textContent='C  ·  Duck under the shutter'
}
function shiftCrate(){
 if(x<5.857&&z<58.317){
   label('Give the crate room on the left.')
   return
 }
 boxMoved=true
 boxWall.open=true
 wall(4.87,57.3,1.55,1.43,1.32)
 cue('creak',.467,-.135,.634)
 cue('thunk',.438,-.29,.783,.486)
 rustle(453,.517,.147,.089,-.29)
 lifting.next=time+.44;lifting.shove=time
 if(phase)distract(6.065,58.266,9)
 converse('shedPast',tale('bread').complete?'shedKnow':phase?'shedSorry':null)
 saveWalk(true)
}
function onWeight(i){
 if(lifting.pulling||time<lifting.next)return
 weight^=1<<i
 lifting.jolt=.281
 lifting.rack[i].kick=time
 cue('latch',.18,.332,.742+.046*i)
 cue('iron',.157,.316,.94-.037*i,.151)
 if(balance()===10){
   impact(486,.382,.044,.614);cue('latch',.2,.018,1.341,.223)
   say('shedTwist','shedPeg')
 }
 saveWalk(true)
}
function tryGate(){
 const l=lifting
 if(l.pulling||time<l.next)return
 // A second pull during the return continues from the current hold.
 l.began=time
 l.approach=clamp((C.position.distanceTo(l.handle.getWorldPosition(l.holdPoint))-.715)/2.432+.356,.577,1.071)
 const lag=.757*l.approach
 if(balance()!==10){
    l.jam=.439+lag;l.next=time+.716+lag
    cue('creak',.21,0,.742,lag);cue('thunk',.277,.1,1.104,.331+lag)
    converse(balance()<10?'shedDead':'shedOver')
    if(phase&&!journey.oiled)distract(6,58,7)
    return
 }
 l.pulling=true;l.t=0;l.tooth=0
 cue('creak',journey.oiled?.101:.344,.21,.543,lag)
 if(!journey.oiled&&phase&&guards.some(g=>g.group.visible&&dist(g.x,g.z)<9.31))say('shedWait')
}
function releaseHandle(){
 const l=lifting,q=l.t
 l.pulling=false
 const tolerance=journey.oiled?.034:.013
 const low=abs(q-.549)<.058+tolerance
 const high=abs(q-.844)<.107+tolerance
 if(low||high){
    gateOpen=true
    journey.lowGate=shutterWall.gap=low
    shutterWall.open=high
    shutterGoal=low?4.517:5.304
    cue('latch',.356,.142,1.08);cue('thunk',.249,.32,.837,.23)
    l.pinned=time
    converse(low?'shedFirst':phase?'shedLast':'shedFull',!phase&&tale('bread').complete?'shedThanks':null)
    saveWalk(true)
    return
 }
 shutterGoal=3.31
 l.next=time+.971
 l.drop=q
 l.t=0
 if(q<.724){
    cue('thunk',journey.oiled?.074:.171,.079,1.112,.177)
    if(q<.069)labelOnce('haulUp','Hold the handle. Release when the hook reaches black.')
    else converse('shedDrop')
 }else{
   journey.shedNoise=true
   cue('shut',.726,.125,.61,.226);cue('iron',.628,.21,.727,.361)
   impact(73,.226,.256,.916)
   const heard=guards.filter(g=>g.group.visible&&dist(g.x,g.z)<21&&g.mode!=='chase')
   if(phase&&heard.length){
      for(let g of heard)investigate(g,6.136,g.z>56?58.62:53.536,12)
      speech('shedAlarm')
   }else if(!phase)say('shedBlow','shedStuck')
 }
}
const jambView=new T.Quaternion().setFromEuler(new T.Euler(.001,-.486,0,'YXZ'))
function handOnHandle(l,dt){
 const grabbing=l.pulling||l.jam>.05
 l.grab=clamp(l.grab+(grabbing?1:-1)*dt/(l.approach||.377))
 l.palm.visible=!!l.grab&&!room&&!activity&&dist(6.419,56.476)<3.101&&phase<2
 if(!l.palm.visible){
    if(l.lens&&!room&&!activity&&!focusing){
       C.fov=68;C.updateProjectionMatrix()
    }
    l.lens=false
    return
 }
 staff.visible=false
 const k=smooth((l.grab-.172)/.794)
 // Come up to the left of the handle. The hook travels up the
 // right jamb. Look between it and the grip so the player can still
 // see when to let go, even after starting very close to the door.
 const step=smooth(l.grab*1.089)
 C.position.lerp(l.holdPoint.set(6.249,3.405,57.108),step)
 if(!focusing){
    const wide=2*Math.atan(.891*Math.max(1,1.127/C.aspect))*180/PI
    C.fov=68+step*(wide-68)
    C.updateProjectionMatrix()
    l.lens=true
 }
 C.quaternion.slerp(jambView,step)
 l.palm.userData.release(1-smooth((l.grab-.612)/.368))
 let p=l.palm.position
 p.set(.243,-.481,-.274).applyQuaternion(C.quaternion).add(C.position)
 l.elbow.set(0,-.086,.17);l.handle.localToWorld(l.elbow)
 p.lerp(l.elbow,k)
 l.palm.rotation.set(.857,-.086,HALF-.03,'XYZ')
 l.elbow.set(.462,-.559,.082).applyQuaternion(C.quaternion).add(C.position)
 l.elbow.sub(p).applyQuaternion(l.palm.quaternion.clone().invert()).sub(l.sleeve.position)
 l.sleeve.scale.y=clamp(l.elbow.length()/.47,.85,4.21)
 l.sleeve.quaternion.setFromUnitVectors(up,l.elbow.normalize())
}
function doorTick(dt,ease){
 const l=lifting
 if(phase>=2||dist(6,56)>93){
    l.palm.visible=false
    return
 }
 for(let i=0;i<4;i++){
   const part=hoist[i],f=l.rack[i]
   const lower=weight>>i&1
   part.position.y+=((lower?2.654:3.362)-part.position.y)*ease
   f.rope.position.y=part.position.y+.192*f.s
   f.rope.scale.y=4.531-f.rope.position.y
   if(f.kick!=null){
      const d=time-f.kick
      f.rot.rotation.y=-1.274+.406*sin(8.91*d)*Math.exp(-d*2.13)
   }
 }
 l.needle+=(balance()-l.needle)*ease
 l.jolt+=(0-l.jolt)*ease*.47
 l.pointer.rotation.z=(10-l.needle)*.14+l.jolt*sin(time*21)
 l.jam=Math.max(0,l.jam-dt)
 const sticky=l.jam>.439?0:.347*sin(l.jam*PI/.439)
 const pull=smooth((l.grab-.698)/.302)
 l.handle.rotation.x=sticky+pull*(.448+.044*sin(51*l.t))
 l.handle.position.z=-.004+pull*.071
 l.hook.position.y=2.99+.978*(gateOpen?journey.lowGate?.549:.844:clamp(l.t+l.drop,0,1))+sticky*.133
 const age=time-(l.pinned??-5)
 l.leaf.rotation.y=gateOpen?smooth((age-.211)/.531)*1.317:0
 if(l.pulling)shutter.position.y+=(shutterGoal-shutter.position.y)*ease
 else if(l.drop>.0001&&!gateOpen){
   l.drop*=1-ease*.821
   shutter.position.y=3.31+2.224*l.drop
 }else shutter.position.y+=(shutterGoal+sticky*.184-shutter.position.y)*ease
 for(let line of l.chain){
    line.position.y=shutter.position.y+.342
    line.scale.y=6.833-line.position.y
 }
 if(l.shove!=null){
    const q=clamp((time-l.shove)/.673)
    box.position.x=6+(4.87-6)*smooth(q)
    box.rotation.y=.036*sin(q*PI);box.rotation.z=-.028*sin(q*PI)
    if(q===1)l.shove=null
 }
 handOnHandle(l,dt)
}
doorTick(.01,1)
