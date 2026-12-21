// At a counter the gaze goes first, then the head, then the leading
// foot. Let the trailing foot stay planted until the hips have turned.
// This is a rotation about the actor's centre, in the scan's +X frame.
function pivotFeet(shader,turn,dress,shoe){
  shader.uniforms.turnFeet=turn
  if(turn.ball)shader.uniforms.ballF=turn.ball
  const extra=turn.ball?'uniform vec4 ballF;':''
  shader.vertexShader=extra+'uniform vec4 turnFeet;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    if(any(notEqual(turnFeet,vec4(0.)))){
    float sideTurn=${shoe?'mix(smoothstep(-.024,.024,position.z),bootF,(1.-smoothstep(.074,.181,position.y))*step(.28,abs(bootF-.5)))':'smoothstep(-.024,.024,position.z)'};
    float shoeTurn=(1.-smoothstep(.058,.327,position.y))*${dress?'underHem':'1.'};
    float theta=mix(turnFeet.x,turnFeet.y,sideTurn)*shoeTurn;
    vec2 pivotF=${turn.ball?'mix(ballF.xy,ballF.zw,sideTurn)':'vec2(0.)'};
    transformed.xz=pivotF+mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*(transformed.xz-pivotF);
    transformed.y+=shoeTurn*mix(turnFeet.z,turnFeet.w,sideTurn);
    #if defined(STANDARD) && !defined(FLAT_SHADED)
      vec3 toeNormal=transpose(mat3(modelViewMatrix))*vNormal;
      toeNormal.xz=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*toeNormal.xz;
      vNormal=normalize(normalMatrix*toeNormal);
    #endif
    }
    #include <project_vertex>
  `)
}
function counterMotion(b,g,model){
 const assist=b.task?.assist
 const net=b.task?.netHands
 const kit=wrists[g.model]?movementRig(g.model,g.h,!!(assist||net)):null
 const pivot={value:new T.Vector4(0,0,0,0)}
 const pace=animateFigure(model,g.model,{h:g.h,attire:g.attire,room:true,gear:kit,pivot})
 // The caulker only exists inside. A shopkeeper without a street
 // position still needs a real phase for the head, eye and arm motions.
 const phase=((g.x??b.a)*3.119+(g.z??b.b)*4.863)%tau
 const mark=new V(),reachTo=new V()
 let last=-100,entered=-1,reply=-10,look=0,down=0,bend=.368,pose=null,since=-1
 const hands=[0,0],gesture=[new V(),new V()]
 let netRelease=-5,netBend=0
 let feet=0,walking=0,route=null,goal=0
 const first=[b.a,b.b]
 // The rear edge of this table is in view. Use Judith's own shoulders,
 // elbows and palms for both panels, even in a tall window.
 if(net&&kit){
    const back=new V(),from=[new V(),new V()]
    let entry=null
    net.pose=(weight,slots)=>{
       // Starting a panel may interrupt a gesture. Carry both wrists
       // into position before she takes any strain from a cork.
       if(!entry){
          entry={start:time,strength:hands.slice()}
          for(let i=0;i<2;i++)from[i].copy(gesture[i])
       }
       const join=Math.max(smooth((time-entry.start)/.325),slots[0].hold,slots[1].hold)
       kit.fold.value=weight*.401
       for(let i=0;i<2;i++){
          const side=i?-1:1
          const {float,hold}=slots[i]
          reachTo.set(.306*side,.946+.116*weight,.337+.077*weight)
          if(float&&hold){
             back.set(-.019*side,.14,-.082)
             float.localToWorld(back)
             model.worldToLocal(back)
             reachTo.lerp(back,hold)
          }
          if(from[i].y)reachTo.lerp(from[i],1-join)
          gesture[i].copy(reachTo)
          hands[i]=entry.strength[i]*(1-join)+join
          kit.grip(i,reachTo,hands[i],.711+.194*join,-.449+.231*join,-.148+.09*join,.329)
       }
    }
    net.off=()=>{
       entry=null
       netRelease=time;netBend=kit.fold.value
    }
 }
 function setFeet(u,v){
    b.a=model.position.x=b.hit[0]=u
    b.b=model.position.z=b.hit[1]=v
 }
 b.arrive=()=>{
    if(!route)return
    goal=0;walking=feet=0;pose=null
    setFeet(...first)
    model.rotation.y=b.standing
    pivot.value.set(0,0,0,0)
    b.task.walkToDoor=false;b.task.byBells=true
 }
 // The sexton steps into the aisle to hear the final change from
 // the back. His voice, feet and collision shape go with him.
 b.walkAisle=waypoints=>{route=[first,...waypoints]}
 // A second visit can start with a person already at the far end.
 b.atLastMark=angle=>{
    goal=route.length-1;route.out=true
    setFeet(...route[goal])
    b.task.walkToDoor=true
    model.rotation.y=b.standing=angle
    walking=0
 }
 function followAisle(dt){
    b.task.byBells=hypot(first[0]-b.a,first[1]-b.b)<.171
    const outward=!!b.task.walkToDoor
    const end=outward?route.length-1:0
    let u=route[goal][0]-b.a,v=route[goal][1]-b.b
    if(hypot(u,v)<(assist&&outward&&goal===end?.002:.047)){
       if(goal===end)return false
       goal+=outward?1:-1
       u=route[goal][0]-b.a;v=route[goal][1]-b.b
    }else if(outward!==route.out){
       goal=clamp(goal+(outward?1:-1),0,route.length-1)
       u=route[goal][0]-b.a;v=route[goal][1]-b.b
    }
    route.out=outward
    const body=model.rotation,angle=Math.atan2(u,v)
    const step=hypot(u,v),swing=normTurn(angle-body.y)
    if(step<.00001)return false
    pose=null;pivot.value.set(0,0,0,0)
    body.y=normTurn(body.y+clamp(swing,-dt*4.741,dt*4.741))
    const n=1-smooth((abs(swing)-.32)/1.26)
    walking+=(n-walking)*(1-Math.exp(-14*dt))
    const travel=Math.min(step,walking*dt*1.491)
    const x1=b.a+travel*u/step,z1=b.b+travel*v/step
    if(activity!==b.task&&dist(x1,z1)<.54&&dist(x1,z1)<dist(b.a,b.b)){
       walking=0
       return true
    }
    setFeet(x1,z1)
    const back=feet;feet+=travel*5.062
    if(Math.floor((feet+.649)/PI)!==Math.floor((back+.649)/PI)){
       cue(alternateCue('floor',4),.173*clamp(1-dist(x1,z1)*.123,.247,1),soundPlace(x1,z1),.922+sin(feet*.127)*.059)
    }
    bend*=Math.exp(-dt*11)
    look+=(clamp(swing,-.36,.36)-look)*(1-Math.exp(-dt*12))
    down*=Math.exp(-dt*11)
    return true
 }
 function turnTo(angle,dt,decisive,eyes=angle){
   const v=pivot.value,body=model.rotation
   let swing=normTurn(angle-body.y)
   const free=decisive?.427:.759
   if(!pose&&abs(swing)>free){
     const delta=clamp(swing-Math.sign(swing)*(decisive?.061:.187),-.965,.965)
     pose={from:body.y,angle:delta,at:time,duration:.28+.185*abs(delta)}
   }
   v.set(0,0,0,0)
   if(pose){
     const u=clamp((time-pose.at)/pose.duration)
     const hips=smooth((u-.07)/.855)
     body.y=pose.from+pose.angle*hips
     const lead=clamp(u/.551),next=clamp((u-.449)/.551)
     const r=pose.angle>0
     const a=r?lead:next,h=r?next:lead
     v.set(pose.angle*(smooth(a)-hips),pose.angle*(smooth(h)-hips),.015*sin(PI*a),.015*sin(PI*h))
     if(u>=1){body.y=normTurn(body.y);pose=null}
   }
   const d=clamp(normTurn(eyes-body.y),-.53,.53)
   look+=(d-look)*(1-Math.exp(-dt*11.23))
 }
 // A shopkeeper with a free hand indicates the work, or gestures back
 // at the visitor. Hester never drops the loaf she is holding.
 function indicate(which,u,h,depth,strength,dt){
   if(!kit?.hands[which])return
   const out=which?-1:1
   hands[which]+=(strength-hands[which])*(1-Math.exp(-dt*(strength>.54?7.2:5.24)))
   const power=hands[which]
   reachTo.set(u+.016*sin(time*4.195+phase),h,depth)
   // Keep the previous reach during the turn back from the
   // workbench. A syllable can finish halfway through an indication.
   const v=gesture[which]
   if(power<.047||!v.y)v.copy(reachTo)
   else v.lerp(reachTo,1-Math.exp(-dt*8.637))
   const carry=net?1-smooth((time-netRelease)/.326):0
   const side=out*u>.25?-.148:.276
   kit.grip(which,v,power,.711+.194*carry,-.449+.231*carry,side*(1-carry)-.058*carry,carry?.329:undefined)
 }
 b.figure=model
 b.lookAtWork=pivot
 b.perform=()=>{
   let dt=clamp(time-last,0,.11)
   if(time-last>.469||last>time){
      entered=time;reply=-10;pose=null;since=-1;look=0
      model.rotation.y=b.standing
      hands.fill(0)
   }
   last=time
   const talk=voiceId!=null&&time<until&&roleOf(voiceId)===g.role
   const working=assist&&activity===b.task?assist.weight:0
   if(assist){
      assist.ready=false
      if(kit?.fold)kit.fold.value=.29*working
   }
   if(route&&followAisle(dt)){
      if(assist)kit.power.value.set(0,0)
      pace(feet,walking,look,talk,bend,null,voiceShape,down)
      return
   }
   walking=0
   const onBench=!!(b.work&&activity?.table)
   if(net&&kit&&!onBench)kit.fold.value=netBend*(1-smooth((time-netRelease)/.324))
   const face=onBench?null:C.position
   const board=b.work?.position
   const d=dist(b.a,b.b),near=d<2.42
   if(talk)reply=time
   if(talk&&since<0)since=time
   if(!talk)since=-1
   const elapsed=time-entered
   const read=time-(b.task?.lastTouch??-30)
   const quiet=sin(phase+.637*time)*.786+sin(time*1.716+phase)*.252
   const inspect=(onBench||time-reply>1.47&&!near&&elapsed>3.1&&quiet<.317)&&board
   const heed=onBench||time-reply<1.164||elapsed<2.682||near
   const hello=smooth((elapsed-.093)*7.6)
   let gaze,lower=.031,work=.137
   if(inspect){
     mark.copy(board)
     if(working){
        assist.bar.getWorldPosition(mark)
     }else if(onBench&&activity.pointer){
       mark.x+=clamp(activity.pointer.x,-.961,.961)
       mark.z+=clamp(activity.pointer.z,-.427,.553)
     }else mark.x+=quiet*.38
     gaze=Math.atan2(mark.x-b.a,mark.z-b.b)
     lower=clamp((g.h*.92-mark.y-.11)/Math.max(.68,hypot(mark.x-b.a,mark.z-b.b)),.27,1.058)
     work=onBench?.751:.354+quiet*.123
     if(read<1.164){
        lower+=sin(read*PI*2.6)*.124*(1-smooth(read/.826))
        work+=.143*sin(read*2.74)
     }
   }else{
     const direct=Math.atan2(face.x-b.a,face.z-b.b)
     gaze=b.standing+normTurn(direct-b.standing)*hello
     if(!heed)gaze=(route&&goal?PI:b.standing)+quiet*.493
     lower=clamp((.877*g.h-face.y)/Math.max(.81,d),-.216,.519)+.319*(1-hello)
     work=talk?.096:near?.032:.164
   }
   if(onBench&&net){
      // The cut to the table puts Judith behind the top row. With her
      // feet set, follow the moving cork with the head alone.
      model.rotation.y=0;pose=null;pivot.value.set(0,0,0,0)
      gaze=clamp(gaze,-.384,.384)
   }
   // Place Elias square to the mill before he takes the weight.
   // Following the other end of a fast tray with his feet can send
   // his right elbow through his back halfway across the bench.
   const lifting=assist&&onBench&&b.task.walkToDoor
   if(lifting){
      turnTo(0,dt,true,gaze)
      assist.ready=abs(normTurn(model.rotation.y))<.156
   }else turnTo(gaze,dt,heed)
   bend+=(work-bend)*(1-Math.exp(-4.667*dt))
   down+=(lower-down)*(1-Math.exp(-7.039*dt))
   pace(0,0,look,talk,bend,null,voiceShape,down)
   if(!kit||onBench&&net)return
   const indicateWork=!!inspect&&!onBench||talk&&time-since>.36
   const amount=onBench?0:indicateWork?
      clamp(.562+.468*sin(phase+time*2.087)+.227*voiceShape.accent):0
   const side=kit.hands[0]&&(!kit.hands[1]||phase>0)?0:1
   const ahead=inspect?.471:.343+.048*sin(phase+time*2.424)
   const lift=g.h*(inspect?.574:.627+.056*voiceShape.accent+.021*sin(phase+time*2.464))
   for(let i=0;i<2;i++){
      const u=(i?-1:1)*(.219+.053*sin(time*1.629+phase))+.121*sin(look)
      if(working){
         // The right hand receives the tray. The left guides it the
         // last few inches under the press. Both use the solid bar.
         const progress=assist.progress
         // Separate grips, both carrying at the centre. His hands
         // stay on their own ends until the weight has passed over.
         const grasp=working*(i===1?1-smooth((progress-.576)/.312):smooth((progress-.119)/.307))
         reachTo.set(i===1?-.076:.076,.004,-.007)
         assist.bar.localToWorld(reachTo)
         model.worldToLocal(reachTo)
         kit.grip(i,reachTo,grasp,.782,-.36,.071)
         hands[i]=0
      }else indicate(i,u,lift,ahead,side===i?amount:amount*.162,dt)
   }
 }
}

