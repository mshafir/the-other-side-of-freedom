// The bell at the Crooked Crown. This public house and the bargain with
// its keeper are invented. A ring calls somebody to an actual opening in
// the brickwork. A second can put two particular lanterns to work.
const houseBell=(()=>{
 const saved=seed
 const b=places.tavern,foot=b.y+.244,sill=b.v+b.d/2,axis=b.x
 const roomSet=groupAt(S,axis,foot,sill)
 const hinge=fitLeaf(b)
 const beams=surface('weathered_brown_planks',0x785036)
 const pine=surface('weathered_planks',0x996441)
 const pale=surface('worn_plaster_wall',0xcaad80)
 const rim=surface('distressed_painted_planks',0x846746)
 const gutter=new T.MeshStandardMaterial({color:0x45352b,roughness:.58,metalness:.45})
 const plank=(mat,...args)=>bit(roomSet,cube,mat,...args)
 plank(beams,0,-.057,-1.96,6.98,.117,4.19)
 plank(pale,0,1.37,-3.459,6.99,2.76,.17)
 plank(beams,0,2.578,-1.77,7.05,.139,3.67)
 for(let s of [-1,1]){
    plank(pale,s*2.845,1.37,-1.76,4.32,2.76,.238)
    plank(pale,s*3.451,1.36,-1.73,.096,2.8,3.49)
    plank(rim,s*.707,1.024,-.047,.106,2.076,.308)
    plank(beams,s*2.091,.373,-3.336,2.733,.735,.102)
    plank(pine,s*2.091,.763,-3.252,2.733,.119,.228)
    for(let p=1;p<=3;p++)plank(beams,s*p*.779,1.201,-3.309,.11,2.413,.131)
 }
 for(let i=-1;i<=1;i++){
    plank(beams,i*.423,2.423,-1.612,.141,.26,3.17)
    plank(pine,0,1.399+i*.384,-3.136,2.92,.087,.326)
    for(let j=-5;j<=5;j++){
      const h=.123+.018*((35+2*j+4*i)%7)
      const glaze=(i+j)%2?0x623421:0x355045
      bit(roomSet,pole,glaze,j*.241,1.438+i*.384+h*.5,-3.124,.082,h,.082)
      bit(roomSet,pole,glaze,j*.241,1.44+i*.384+h+.028,-3.124,.033,.059,.033)
    }
 }
 for(let s of [-1,1]){
   for(let u of [-.81,.81])plank(beams,u,.444,-2.476+s*.222,.096,.886,.096)
   plank(pine,s*.589,.927,-2.477,1.173,.117,.678)
 }
 aleMug(roomSet,.619,.991,-2.324,1.11)
 aleMug(roomSet,-.057,.991,-2.534,.92)
 const warm=lamp(roomSet,.331,1.553,-1.863,13)
 hornBox(warm)
 plank(gutter,.331,2.118,-1.863,.016,.663,.016)
 const near=lamp(roomSet,-.453,1.788,-.134,10.4)
 for(let mat of [beams,pine,pale,rim,gutter])joinByMaterial(roomSet,mat)
 roomSet.traverse(o=>{if(o.isMesh)o.castShadow=false})
 // A barrel running on the bilge touches both skids rather than the earth.
 const y0=Math.max(...[-1,1].map(s=>height(axis+s*.199,65)))+.107
 const y1=foot+.031,start=65,end=sill-.087,travel=start-end
 const rampY=v=>y0+(y1-y0)*clamp((start-v)/travel)
 const incline=Math.atan2(y1-y0,travel)
 const path=groupAt(S),fixtures=groupAt(path)
 for(let s of [-1,1]){
    const u=axis+s*.214
    bit(fixtures,cube,pine,u,(y1+y0)*.5-.047,(start+end)*.5,.152,.094,Math.hypot(travel,y1-y0)+.311).rotation.x=incline
    for(let v of [64.949,63.267,61.632,60.584]){
       bit(fixtures,cube,beams,u,rampY(v)-.189,v,.183,.263,.226)
       bit(fixtures,pole,gutter,u,rampY(v),v,.014,.007,.014)
    }
    bit(fixtures,cube,gutter,u,y1-.025,end+.08,.164,.072,.059).rotation.x=incline
 }
 for(let mat of [pine,beams,gutter])joinByMaterial(fixtures,mat)
 const shadow=softSpot(path,axis,start,1.69,1.6,0,.94)
 const barrel=groupAt(path),roll=groupAt(barrel)
 const length=1.101,radius=.439
 const body=cast(roll,'cask',0,0,1.17,length)
 body.position.y=-length/2
 roll.rotation.z=HALF
 // Marks like those on the crates by the river. The two rebates on the
 // scanned cask have quite different depths. Leave the old chime visible.
 const heads=painted(g=>{
   g.strokeStyle='#2c190e'
   for(let v of [94,207,341,452]){
     g.lineWidth=2.1
     g.beginPath();g.moveTo(0,v);g.lineTo(339,v-1.44);g.lineTo(514,v+.467);g.stroke()
     g.fillStyle='#fede9a65';g.fillRect(0,v+.782,512,.837)
   }
   g.save();g.translate(260,248);g.rotate(-.191)
   g.textAlign='center'
   g.font='bold 97px Georgia,serif'
   g.fillStyle='#281509'
   g.fillText('P R',2,4)
   g.fillRect(-88,19,171,4.416)
   g.font='bold 51px Georgia,serif'
   g.fillText('Nº 8',0,74)
   g.restore()
   g.beginPath();g.arc(256,256,248,0,6.29);g.lineWidth=4.3;g.stroke()
   g.globalCompositeOperation='destination-out'
   for(let i=1;i<=6587;i++){
     g.globalAlpha=.487+grainAt(i,349)*.511
     g.fillRect(512*grainAt(i,11),512*grainAt(i,5),.51+25*grainAt(i,64)**6,.603+grainAt(i,113)*2.687)
   }
 },512,512)
 heads.anisotropy=8
 const brand=new T.MeshLambertMaterial({map:heads,transparent:true,opacity:.815,depthWrite:false})
 for(let s of [-1,1]){
    const r=(s<0?.318:.263)*length
    const head=bit(roll,new T.CircleGeometry(r,48),brand,0,length*(s<0?-.472:.466),0,1,1,1)
    head.rotation.set(-s*HALF,0,-.41,'XYZ')
    head.castShadow=false
 }
 const solidWood=wall(axis,start,length,.862,.972)
 // One spatial entry covers the whole run, the narrow test uses current z.
 spatialRegister(lots,axis,(start+end)/2,1.38,travel/2+1.293,solidWood)
 const lock=groupAt(path,axis,y0+.025,start-.398)
 for(let s of [-1,1])bit(lock,cube,pine,s*.214,.027,0,.136,.114,.24).rotation.x=-.479
 bit(lock,cube,beams,0,.028,.043,.707,.055,.067)
 function loadAt(v){
   barrel.position.set(axis,rampY(v)+radius,v)
   barrel.rotation.x=(v-start)/radius
   solidWood.z=v;solidWood.open=v<sill+.498
   shadow.position.z=v
   shadow.position.y=height(axis,v)+.023
   shadow.material.opacity=.832*clamp((v-sill-1.239)*2)
 }
 function hire(role,model,h,tint){
   const group=groupAt(S),gear=wrists[model]?movementRig(model,h):null
   const pace=animateFigure(group,model,{h,tint,gear,attire:streetDress(model,role),privateCast:true})
   group.visible=false
   return {group,role,gear,h,pace,step:0,x:axis,z:sill,yaw:0,tip:new V()}
 }
 const keep=hire('keeper','inn',1.68,0xffffff)
 const men=[hire('abel','cooper',1.771,0x969c7d),hire('otis','walker',1.717,0xc69e7c)]
 seed=saved
 let kickAt,joined,invitation,hinted
 const watchSpots=[[-11.836,62.061],[-17.267,62.356]]
 let pull,opening,liftAt,moveAt,arrive,stop,shut,finished,rolling,blockedAt,heard,shouted,work,waiting,reply,doorAngle
 function reset(){
   doorAngle=0;pull=-100;opening=liftAt=moveAt=arrive=shut=stop=Infinity
   finished=work=shouted=joined=invitation=hinted=false
   kickAt=Infinity
   waiting=heard=reply=rolling=blockedAt=0
   roomSet.visible=path.visible=false
   hinge.rotation.y=0;hinge.visible=true;lock.rotation.set(0,0,0);lock.position.set(axis,y0+.025,start-.398)
   for(let g of [keep,...men]){
     g.group.visible=false
     g.step=0;g.x=axis;g.z=sill-1.48;g.yaw=0
   }
   warm.intensity=near.intensity=0
   loadAt(start)
 }
 reset()

 function speaker(role,id){
   if(room||time>shut+1.5||dist(axis,sill)>22)return
   if(role==='keeper'&&(/^cask/.test(id)||id===23||id===47||id===32))return keep
   if(role==='abel'||role==='otis')return men[role==='abel'?0:1]
   if(role==='watch'&&/^cask/.test(id))return guards.find(bearing)||guards[0]
 }
 function callHere(...words){
   if(dist(axis,sill+2)>14||room)return
   converse(...words)
 }
 function announce(){
   const t=tale('barlow')
   if(work){
      callHere('caskLight','caskWick')
      return
   }
   if(phase){
     if(finished)callHere('caskLate')
     else if(invited&&time-pull<5)callHere('caskOne')
     else if(waiting>1)callHere('caskRush')
     else callHere(23)
   }else if(waiting>2)callHere('caskBell')
   else if(t.complete&&!t.coatBell){t.coatBell=true;callHere('caskBlue')}
   else if(invited)callHere('caskSame')
   else if(t.cider)callHere('caskYard','caskPlanks','caskEyes')
   else callHere('caskShut')
 }
 function parley(){
   shut=Math.max(shut,time+11)
   const t=tale('barlow')
   if(journey.day===2&&stickOwned&&!journey.watch&&!t.outside){
      t.outside=true
      return callHere('caskInside')
   }
   if(!invited){
     barrelPlan=invited=true
     saveWalk(true)
     return callHere(47)
   }
   if(t.cider&&!t.nails){t.nails=true;return callHere('caskNails')}
   if(nails<2&&!t.orchard){t.orchard=true;return callHere(32)}
   callHere('caskSame')
 }
 function bearing(g){
   return work&&g.mode==='search'&&g.goal===watchSpots[g.index]
 }
 function send(g){
   // The watch can abandon the light to follow a stone or a fugitive.
   // Once engaged in pursuit they won't come running for a publican.
   if(g.mode==='chase'||g.alert>.6||hypot(g.x-axis,g.z-sill)>25)return
   const place=watchSpots[g.index]
   investigate(g,...place,33)
   g.goal=place
   g.alert=0
 }
 function freeLights(){
    for(let g of guards.slice(0,2))if(bearing(g)){
       g.mode='walk';g.goal=null;g.timer=0;g.trail=[];g.wait=.842+g.index*.62
    }
 }
 function ring(){
   const second=invited&&phase===1&&!finished&&time-pull<8
   lastBell=pull=time
   toll(630,.068,0,soundPlace(-18,61.4))
   if(!second){
      ++waiting
      opening=time+.367;shut=time+(phase?8.69:11.56);heard=0
      if(phase&&!invited){
         // A nuisance ring brings a single watchman to the post.
         const g=guards.slice(0,2).sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0]
         if(g.mode==='walk')investigate(g,-18.371,61.841,7.78)
      }
      return
   }
   invited=false;work=true
   for(let g of guards.slice(0,2))send(g)
   queue=queue.filter(i=>i!=='caskOne')
   liftAt=time;shut=Infinity;heard=0
   moveAt=liftAt+8.209
   kickAt=liftAt+5.46
   fx(false)
 }
 function face(g,dt,u,h,v,heading,power=0){
   const walk=hypot(g.x-u,g.z-v)
   if(g.group.visible&&walk<.328){
      const was=g.step
      g.step+=walk*g.pace.metres(walk/Math.max(.001,dt))
      if(Math.floor(was/PI)!==Math.floor(g.step/PI)&&dist(u,v)<10.86){
         cue(alternateCue(v<sill+1?'floor':'tread',4),.182*(1-dist(u,v)/12),soundPlace(u,v),.991+g.step%1*.089)
      }
   }
   g.group.visible=true
   g.group.position.set(u,h,v)
   g.x=u;g.z=v;g.yaw=heading;g.group.rotation.y=heading
   const speaking=g===activeFace
   const glance=g===keep?normTurn(Math.atan2((work?axis:x)-u,(work?barrel.position.z:z)-v)-heading):.084*sin(time*.917)
   g.pace(g.step,clamp(walk/(dt*1.1+.00001)),glance,speaking,power)
 }
 // Two men step round the load, then turn in and push at the upper hoops.
 // Their palms follow the two contact points as the bilge climbs the skids.
 function porters(dt){
   let now=time-liftAt
   if(now<.996)return
   if(time>moveAt&&rolling<travel+1.377){
      const b=barrel.position.z
      const jam=abs(x-axis)<.877&&z>b-1.463&&z<b+.572
      if(jam&&b>sill+.376){
        blockedAt+=dt
        if(blockedAt>.095&&!shouted){shouted=true;callHere('caskLook')}
        if(blockedAt>2.653&&reply<2){reply=2;callHere('caskStuck')}
        // Don't push a player through a wall or leave both lanterns
        // off the beat indefinitely if Boston insists on staying put.
        if(blockedAt>4.767)freeLights()
      }else{
        const stopAt=travel+1.377
        const before=rolling
        const rate=.832+.113*cos(time*4.2)
        rolling=Math.min(stopAt,rolling+dt*rate*clamp((time-moveAt)*1.77,.067,1)*clamp((stopAt-rolling)*2,.291,1))
        loadAt(start-rolling)
        if(Math.floor(before*3.3)<Math.floor(rolling*3.3)&&dist(axis,b)<13){
           const side=soundPlace(axis,b)
           cue(alternateCue('floor',5),.319*(1-dist(axis,b)/14),side,.58+.15*rate)
           impact(102+13*cos(13*rolling),.027,.031,.089)
        }
        if(rolling>travel-2.46&&stop===Infinity){
           stop=time;callHere('caskPush')
        }
        if(rolling>=stopAt){
           arrive=time;shut=time+5.537
           impact(148,.008,.055,.29)
           callHere('caskSit')
        }
      }
   }
   // If Boston comes over to help there is time to knock out the
   // chock himself. Otherwise the man passing the near skid does it.
   if(time<kickAt&&now>1.26&&dist(axis,start-.398)<2.403&&z<start-.347){
     if(!invitation){
        invitation=true
        kickAt=liftAt+12.71
        moveAt=kickAt+.472
        callHere('caskBlock')
     }
     reach(axis,y0+.05,start-.398,.384,()=>{
        joined=true
        kickAt=time
        moveAt=Math.max(liftAt+8.209,time+.614)
        callHere('caskKick')
     })
   }
   const arc=smooth((time-kickAt)/.461)
   if(arc>0&&lock.rotation.x===0&&dist(axis,start)<11){
      cue('thunk',.484,soundPlace(axis,start),1.187)
      cue(alternateCue('floor',4),.348,soundPlace(axis,start),.943,.15)
   }
   lock.rotation.x=arc*1.419
   lock.rotation.y=arc*(joined?1.8:-.88)
   lock.position.z=start-.398-.158*arc
   lock.position.x=axis+(joined&&x<axis?1:-1)*.998*arc
   lock.position.y=y0+.025-.064*arc+.076*sin(PI*arc)
   for(let [i,g]of men.entries()){
     const s=i?1:-1,t=now-1.012-i*.713
     if(t<0)continue
     let u,h,v,theta
     const touch=Math.max(0,start-rolling)
     if(t<5.075){
       const a=clamp(t/5.075),q=1-(1-a)**1.12
       v=sill-1.231+q*(start+1.231-sill)
       const spread=smooth((v-sill+.27)/2.014)
       u=axis+s*(.268+.611*spread)
       theta=s*(.413*sin(spread*PI))
     }else{
       const q=smooth((t-5.075)/1.461)
       theta=-s*q*PI
       u=axis+s*(.879-.592*q)
       v=touch+.838*sin(q*HALF)
     }
     const load=smooth((t-6.545)/.596)*(1-smooth((time-arrive)/.68))
     const onRamp=smooth((t-5.8)/2.094)
     const stairs=clamp((sill+1.401-v)/1.44)
     const ground=height(u,v)
     h=ground+(foot-ground)*stairs
     h+=(rampY(v)-h)*onRamp
     face(g,dt,u,h,v,theta,load*(.887+.074*sin(time*4.114)))
     for(let k=0;k<2;k++){
       const p=g.tip
       p.set((k?1:-1)*.137,.023+barrel.position.y-h+.296+.021*sin(time*3.682+k),.505+.031*sin(time*3.3+i))
       g.gear.grip(k,p,load,.666,-.647,.096)
     }
   }
   if(time-arrive>.896&&reply<3){
      reply=3;callHere('caskEnough')
   }
 }

 function frame(dt){
   const d=dist(axis,sill+2)
   hinge.visible=d<152
   path.visible=phase<2&&d<76
   if(!path.visible&&time<opening)return
   if(time>=opening+.38&&!heard){
      heard=1
      announce()
   }
   if(work&&time>liftAt+4.96&&heard===1){
      heard=2
      if(guards.some(bearing)&&!invitation)callHere('caskLast','caskTaste','caskWho')
   }
   if(time>shut&&time-shut<1&&!phase&&dist(axis,sill)<3.86&&activeFace===keep)shut=time+.548
   const angle=smooth((time-opening)/.748)*(1-smooth((time-shut)/.913))
   if(doorAngle<=0&&angle>0&&d<14)cue('latch',.328,soundPlace(axis,sill),.953)
   if(doorAngle>0&&angle===0&&d<14)cue('shut',.361,soundPlace(axis,sill),1.07)
   doorAngle=angle;hinge.rotation.y=1.554*angle
   roomSet.visible=angle>0&&d<63&&phase<2
   near.intensity=angle*(.952+6.25*night)
   if(work){
      porters(dt)
      if(!hinted&&time>moveAt+1.39&&time<moveAt+5.19&&x< -18&&z>60&&dist(-18,61.4)<4.81&&!listening()&&guards.slice(0,2).every(bearing)){
         hinted=true;callHere('caskStand')
      }
      if(d>15.5)queue=queue.filter(id=>!String(id).startsWith('cask'))
   }
   if(roomSet.visible){
      // Walk up to the opening. Make room for the men to pass single file.
      const greeting=smooth((time-opening-.052)/1.021)
      const outside=work?smooth((time-liftAt)/1.554)*(1-smooth((time-arrive-1.992)/2.41)):0
      const retreat=1-smooth((time-shut+.919)/.88)
      const u=axis+.266+1.129*outside
      const h=foot-(foot-height(u,sill+.671))*.926*outside
      const v=sill-1.42+1.311*greeting*retreat+.896*outside
      face(keep,dt,u,h,v,-.446-.367*outside)
      if(!phase&&dist(u,v)<3.61&&greeting>.891&&retreat>.77&&!listening()){
         reachPerson(u,h+1.447,v,.39,parley)
      }
   }else{
      if(work&&time>shut){
         freeLights()
         finished=true;work=false;opening=shut=Infinity
      }
      keep.group.visible=false
      for(let g of men)g.group.visible=false
   }
   if(d>10.7||phase>1)return
   if(!phase&&dist(axis,start)<2.531&&time-pull>1.5&&!listening()){
      const b=barrel.position
      reach(b.x,b.y+.041,b.z,.535,()=>{
          const t=tale('barlow')
          impact(112,0,.098,.21);impact(104,.211,.085,.17)
          if(!t.cider){t.cider=true;speech('caskTap')}
          else if(time<shut)callHere('caskNails')
          else if(invited)speech('caskQuiet')
          else speech('caskTap')
      })
   }
   if(!work&&dist(-18,61.4)<3.151&&
      (time-pull>12.471||invited&&phase===1&&time-pull>.466&&time-pull<8)){
     const d=bellTongue.localToWorld(new V(0,-1.154,0))
     reach(d.x,d.y,d.z,.352,ring)
     reach(-18,3.354,61.4,.492,ring)
   }
 }
 function present(g){
   if(!bearing(g))return false
   // Standing in the little working party is explicable. Running out of
   // it, throwing a stone, and moving right up to a watchman aren't.
   if(keys.ShiftLeft||challenged||time-liftAt>(joined?25.291:17.1)||dist(g.x,g.z)<1.038)return false
   if(x< -19.44||x> -10||z<59.57||z>67.9)return false
   if(!reply&&(!crouch||joined)&&dist(g.x,g.z)<(joined?4.31:2.641)&&time-liftAt>2.84&&time-liftAt<9){
      reply=1;callHere('caskPass','caskName')
   }
   return true
 }
 function focus(g,dt){
   if(!bearing(g))return false
   const u=axis+.051,v=time-liftAt<4.162?sill:barrel.position.z
   const goal=Math.atan2(u-g.x,v-g.z)
   g.yaw+=clamp(normTurn(goal-g.yaw),-dt*4,dt*4)
   return true
 }
 return {reset,frame,speaker,present,focus,bearing,men,keep,
   state:()=>({angle:doorAngle,waiting,work,finished,rolling,barrel:barrel.position.z,blockedAt,invitation,joined})}
})()
