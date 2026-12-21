// Jasper and Cilla share the yard. The audience never has to walk
// another route because a villager can see the result from the street.
function workForHinges(root,window){
 const {a,b,y}=bareHouse
 const frontX=a+4.291,frontZ=b+3.874
 const fromBed=twoFeet.b-b,homeX=twoFeet.a-a
 const undo=seed
 const redRoom=groupAt(root,homeX,.001,fromBed)
 const keeps=cillaKeeps(redRoom,root)
 const bed=bedsack(redRoom,-1.797,-1.799)
 const {blanket}=bed
 seed=211886
 const heels=[{value:new T.Vector4(0,0,0,0)},{value:new T.Vector4(0,0,0,0)}]
 for(const heel of heels)heel.ball={value:new T.Vector4(0,0,0,0)}
 const J=actorAt('jasper','jasper','walker',34.512,46.419,-.719,1.757,'special',
                {gear:movementRig('walker',1.757,true),pivot:heels[0]})
 const P=actorAt('cilla','cilla','judith',34.672,50.025,-2.672,1.618,'special',
                {gear:movementRig('judith',1.618),pivot:heels[1]})
 seed=undo
 const site=new T.Quaternion(.5,.5,.5,.5)
 const gripQ=new T.Quaternion()
 const target=new V(),stop=new V(),spot=new V()
 const palm=new V()
 let old=null,hoped=false
 const actors=[J,P]
 const draft=fitBelow(redRoom,window.leaf,bed,keeps,dt=>{
    keeps.update(dt,squall.value.y)
    for(let g of actors)if(g.group.visible){
       g.pace(g.step,0,.02,g===activeFace,.041,null,voiceShape,.46)
    }
 })
 const duet=danceAtHome(redRoom,J,P,heels,walk,face,keeps,draft.glass)
 function keep(...lines){
    if(phase||listening()||!lines.length||recentlySaid(lines[0],39))return false
    converse(...lines)
    return true
 }
 function back(...lines){
    if(!lines.length||phase||recentlySaid(lines[0],12))return
    if(lines[0]==='hingeFall'||lines[0]==='hingePair'){
       if(!listening())return converse(...lines)
       queue=[]
    }
    if(queue.length<=1)converse(...lines)
 }
 function mark(p,id,...lines){
    const seen=p.words??={}
    if(!seen[id]&&keep(...lines)){seen[id]=true;return true}
    return false
 }
 function introduce(p,g){
    const directly=g===J,said=p.words??={}
    let lines=[]
    function say(id,...words){
       if(said[id])return false
       said[id]=true;lines=words
       return true
    }
    if(p.resolution){
       if(directly){
          if(!p.wood)say('bits','windWaste','windWaste2')
          if(!lines.length&&p.wood&&p.iron&&p.fitted)say('mother','windAfter','windAfter2')
          if(!lines.length&&p.fitted)say('watch','windBoot','windBoot2','windBoot3','windBoot4')
          if(!lines.length&&said.origin)say('cover','windUnder','windUnder2','windUnder3')
          if(!lines.length){
          if(p.iron===2)say('pair','hingeKeep','hingePaid')
          else say('short','hingeHard')
          }
          if(!lines.length&&p.wood)say('tools','hingeHands','hingeWhat','hingeMine')
       }else{
          if(!p.wood)say('chips','windWaste3','windWaste4')
          if(!lines.length&&p.fitted)say('shut','windHush','windHush2','windHush3')
          if(!lines.length&&p.fitted)say('colour','windBlue','windBlue2','windBlue3')
          if(!lines.length&&p.wood&&!p.fitted&&journey.session-p.landed>15.618)say('board','windTry','windTry2')
          if(!lines.length)say('origin','windVoice','windVoice2','windVoice3','windVoice4','windVoice5')
          if(!lines.length&&p.wood)say('safe','hingeBare')
          if(!lines.length)say('winter','windFix','windFix2','windFix3','windFix4','windFix5','windFix6','windFix7','windFix8')
       }
    }
    if(!lines.length&&p.played&&directly){
       if(p.iron===2)say('afterJob','ranAfter','ranAfter2','ranAfter3','ranAfter4','ranAfter5','ranAfter6')
       if(!lines.length)say('afterDance','ranPie','ranPie2','ranPie3','ranPie4')
    }
    if(!lines.length&&p.dances&&!directly)say('afterDinner','ranTime','ranTime2')
    if(!lines.length&&directly){
       if(!p.resolution&&!p.across&&say('work','offHi','offJoin','offJoin2','offJoin3','offWant')){}
       else if(!p.resolution&&say('wage','offHour2','offHour3','offHour4','offHair','offHair2','offHair3')){}
       else if(say('wage2','offWages','offWages2','offWages3','offWages4','offWages5',
             'offWages6','offWages7','offWages8','offWages9','offWages10',...(p.played?[]:['offWages11']))){}
       else if(!p.resolution&&say('property','offWho','offWho2','offWho3')){}
       else if(say('lad','hingeDust','hingeDust2','hingeDust3')){}
       else if(!p.resolution&&p.turn<2&&say('time','offHour','offHour2','offHour3','offHour4')){}
       else lines=p.resolution?['windUnder3']:p.across?['offHinges']:
           p.turn!==2?['offHow','offHow2']:['offAcross','offAcross2']
    }else if(!lines.length){
       if(p.openSeen&&!p.fitted&&say('cold','windBed','windBed2')){}
       else if(p.openSeen&&!p.fitted&&say('heat','windRope','windRope2')){}
       else if(!p.resolution&&say('use','offWhy','offWhy2','offWhy3')){}
       else if(!p.resolution&&say('property','offWho','offWho2','offWho3')){}
       else if(!p.resolution&&say('can','offHis','offHis2','offHis3')){}
       else if(say('tune','offLink','offShare')){}
       else if(!p.resolution&&say('sound','offRust','offShot')){}
       else lines=p.resolution?['windHearth']:squall.value.y>.25?['offWet']:p.turn<2?['offStuck']:['offHinges']
    }
    if(!lines.length)return
    for(let actor of actors)actor.gaze=time+7.22
    sayHere(g,...lines)
    saveWalk()
 }
 function action(p,w,stage,carrying,air,drop){
    if(phase||room||activity||fieldMap||transition||inSaddle()||challenged||rowTask||journey.rest)return
    const d=hypot(x-frontX,z-frontZ)
    const written=p.words??={}
    if(!stage){
       for(const g of actors){
          if(!g.group.visible||dist(g.x,g.z)>3.31||blocked(g.x,g.z,x,z))continue
          reachPerson(g.x,g.group.position.y+1.291,g.z,.481,()=>introduce(p,g))
       }
    }
    if(p.resolution)return
    if(d<6.714&&x>a+3.277&&z<b+8.531&&!written.look&&
       (d<3.431||inView(a+3.547,b+3.74,.595))){
       mark(p,'look','offMind','offHigh','offHigh2')
    }
    if(!w)return
    if(air){
       mark(p,'catch','offLost')
       if(air.age>2.237)mark(p,'edge','offGrip')
       hoped=true
       return
    }
    if(drop)return
    if(!stage&&hoped){
       if(mark(p,'down','offGround','offGround2')||written.down)hoped=false
       return
    }
    if(stage===2)hoped=false
    if(!stage&&p.laid===2&&!p.ladder)mark(p,'recall','offReset')
    if(!p.turn&&(x-a<1.77||w.entered>2.6)){
       if(squall.value.y>.368&&mark(p,'rain','offRain'))return
       mark(p,'rope','offHow','offHow2')
    }
    if(p.turn===1&&p.taken>.034&&p.taken<.919&&w.stopped)mark(p,'ratchet','offHalf')
    if(p.turn===2&&stage<2&&!p.laid){
       if(!written.entry)mark(p,'entry',p.words?.ratchet?'offTurn':'offFit','offAcross','offAcross2')
       else if(!stage&&w.entered>11.23)mark(p,'turn','offStart')
    }
    if(stage===2&&!p.across){
       if(!carrying&&!p.laid)mark(p,'here','offSet')
       if(!carrying&&p.laid===1&&!crouch)mark(p,'knees','offCrawl')
       if(carrying&&z-b>-.41&&x-a<.61)mark(p,'across','offLook')
       if(p.laid===2&&z-b>.12&&!carrying)mark(p,'care','offEasy')
    }
    if(stage===2&&p.across&&z-b>2.572){
       if(!p.onSill&&window.doing==null){
          if(!written.sky)mark(p,'sky','offBlue','hingeLoop')
          else if(!written.hook&&w.far>12.57)mark(p,'hook','hingeWind','hingeWatch')
          else if(w.far>31.26)mark(p,'how','offAsleep')
       }
       if(p.onSill&&!window.busy&&w.sill>6.55){
          if(!p.plucked&&!p.tied)mark(p,'try','hingePliers','hingePliers2')
          else if(!p.tied&&window.nails.number(p)===2)mark(p,'line','hingeLate2')
       }
    }
 }
 function walk(g,u,v,speed,dt){
    let dx=u-g.x,dz=v-g.z
    const d=hypot(dx,dz),step=Math.min(d,speed*dt)
    // A following mark moves every frame. A handbreadth dead zone
    // made the pair start and stop every other frame at walking speed.
    if(d<.00025||!dt)return false
    const target=Math.atan2(dx,dz)
    g.yaw+=clamp(normTurn(target-g.yaw),-dt*4.46,dt*4.46)
    g.x+=step*dx/d;g.z+=step*dz/d
    g.step+=abs(normTurn(target-g.yaw))<.26
       ?step*g.pace.metres(step/dt):g.pace.direct(step*dx/d,step*dz/d,g.yaw,dt)
    tread.steps(g,g.x,g.z)
    return true
 }
 function face(g,dt,moving,focus,point,down=0,low=0){
    const angle=Math.atan2(point.x-g.x,point.z-g.z)
    const turn=normTurn(angle-g.yaw)
    if(!moving)g.yaw+=clamp(turn,-dt*2.688,dt*2.688)
    g.group.position.set(g.x,g.pace.floorHeight(g,dt,moving)-.003-low,g.z)
    g.group.rotation.y=g.yaw
    g.pace(g.step,moving?1:0,turn,g===activeFace,0,null,voiceShape,down)
    g.group.rotation.x=0
 }
 function trail(age,offset){
    const t=age-offset
    // The two neighbours walk through the same front door as Boston,
    // separated by three paces. The two payloads clear the jambs.
    const steps=offset?[
       [-2,34.247,46.719],[0,34.933,48.774],[5.22,34.857,55.537],
       [6.46,33.386,55.539],[9.46,30.047,55.513],[10.47,29.716,56.435]
    ]:[
       [0,frontX,frontZ],[6.764,34.465,55.537],[7.861,33.32,55.538],
       [10.366,30.842,55.51],[12.342,30.051,54.143]
    ]
    if(t<steps[0][0])return target.set(steps[0][1],0,steps[0][2])
    for(let k=1;k<steps.length;k++){
       const [end,m,n]=steps[k], [start,u,v]=steps[k-1]
       if(t<=end){
          const f=clamp((t-start)/(end-start))
          return target.set(u+f*(m-u),0,v+f*(n-v))
       }
    }
    const [,m,n]=steps[steps.length-1]
    return target.set(m,0,n)
 }
 function lift(g,amount){
    for(let i=0;i<2;i++){
       palm.set((1-i*2)*.247,.882+.103*(i-.5),.347)
       g.gear.grip(i,palm,amount,.52,-.185,.229)
    }
 }
 function poised(t){
    const dest=spot.set(.006,.835,.361).applyAxisAngle(up,P.yaw)
    return dest.add(P.group.position).sub(root.position)
 }
 function held(p,age){
    if(!p.wood||p.fitted)return
    const {turn}=window
    if(age<12.493){
       turn.position.copy(poised(age))
       turn.quaternion.copy(P.group.quaternion).multiply(site)
    }else{
       const n=smooth((age-12.493)/.988)
       turn.position.copy(poised(age)).lerp(stop.set(homeX-.672,.646,fromBed-1.674),n)
       gripQ.setFromEuler(new T.Euler(.123,-1.307,.111,'YXZ')).multiply(site)
       turn.quaternion.copy(P.group.quaternion).multiply(site).slerp(gripQ,n)
    }
 }
 let entered=0,far=0,sill=0
 function tick(dt,p,active,stage,carrying,air,drop){
    redRoom.visible=abs(x-twoFeet.a)<19.417&&abs(z-twoFeet.b)<21.343
    keeps.update(dt,squall.value.y)
    const evening=phase===1
    const lower=window.doing==='lower'
    const away=window.doing==='break'||window.doing==='pin'
    const night=!!phase
    const age=journey.session-(p.landed||0)-2.451
    const d=hypot(x-frontX,z-frontZ)
    const newStory=old!==p
    if(newStory){
       hoped=false;entered=far=sill=0
       P.x=P.anchor[0];P.z=P.anchor[1];P.yaw=P.angle
       J.x=J.anchor[0];J.z=J.anchor[1];J.yaw=J.angle
       old=p
    }
    const internal=d<21.793&&!room&&!activity
    const has=p.resolution
    if(active){
       entered+=dt
       if(p.across)far+=dt
       if(p.onSill)sill+=dt
    }else entered=0
    const watch=active&&stage===2||d>4.35&&!has&&d<11.617||p.tied||lower
    for(const g of actors){
       g.group.visible=!night&&!room&&d<58.816
       const woman=g===P
       const pal=woman?J:P
       let march=false
       if(has){
          const mark=trail(age,woman?0:4.922)
          if(newStory||hypot(g.x-mark.x,g.z-mark.z)>3.917){
             g.x=mark.x;g.z=mark.z
          }
          march=walk(g,mark.x,mark.z,2.111,dt)
       }else{
          const aim=woman?(away?stop.set(35.369,0,50.232):lower||p.tied?stop.set(frontX,0,frontZ):
              stop.set(34.66,0,watch?49.723:50.034)):stop.set(34.582,0,46.414)
          march=walk(g,aim.x,aim.z,1.284,dt)
       }
       if(!g.group.visible&&(!has||age>15.412))continue
       const ds=dist(g.x,g.z)
       const faceBoston=(!stage||ds<6.371)&&(g===activeFace||ds<2.974||time<g.gaze)
       let lean=0
       if(woman&&(lower||p.tied&&!has||has&&age<.231)){
          spot.set(a+3.329,0,frontZ);lean=has?.197:-.552
       }else if(watch&&!has){
          spot.set(a+3.39,0,b+3.846)
          lean=-.732
       }else if(faceBoston){
          spot.set(x,0,z);lean=crouch?.36:-.037
       }else if(g===activeFace||pal===activeFace||has&&age>11.27){
          spot.set(pal.x,0,pal.z)
       }else{
          spot.set(g.anchor[0]+3*sin(g.angle),0,g.anchor[1]+3*cos(g.angle))
       }
       face(g,dt,march,false,spot,lean)
       if(woman){
          const got=has&&p.wood?1-smooth((age-12.496)/1.044):lower?.826:0
          lift(g,got)
       }
    }
    if(has){
       held(p,age)
       if(!p.ladder&&stage===2&&age>2.66)mark(p,'ladder','offStep')
    }
    draft.update(dt,p,age)
    if(internal&&!stage)duet.find(p,age)
    if(internal)action(p,active?{entered,far,sill,stopped:!keys.KeyE&&!holding}:null,stage,carrying,air,drop)
 }
 return {tick,back,J,P,actors,draft,redRoom,bed,keeps,duet}
}
