// The cooper and his young helper carry on whether or not anyone stops.
// Davy is the one who plays with soap. Adrian decides what can go into
// the keg. The hand holding out a button is the player's.
const cooperYard=(()=>{
 const stash=seed;seed=17620201
 const {x:u,z:v}=oakLot,y=height(u,v+.526)+.827
 const {work:root,task}=workSurface(S,u,v)
 root.position.y=y;root.visible=false
 const a=stavesInYard(root)
 const {wood,short,test,shell,stump,hammer,driver,loose,button,trough}=a
 const soap=soapWorks(root)
 const g=actorAt('adrian','adrian','smith',u+1.531,v+.757,-1.511,1.79,'coop',{gear:movementRig('smith',1.79)})
 const davy=actorAt('davy','davy','will',u-.799,v-.846,.37,1.669,'special',{gear:movementRig('will',1.669)})
 g.tag='Adrian';davy.tag='Davy'
 g.atWindow=davy.atWindow=true
 const point=new V(),pos=new V(),grasp=new V(),move=new V(),fling=new V()
 const quill=new V(),bend=new V()
 const bottom=underfoot(u+.929,v+.829)-y
 stump.position.y=bottom
 const cap=a.cap.getWorldPosition(new V()).sub(root.position)
 const handleAt=new V(.038,.13,.013)
 let lastState=null,active=null,baseMask=0,hammerBeat=-1
 let refusal=0,rest=0,beat=0,sweep=0,showing=0,old=null,braced=false,showMe=false
 const c=()=>journey.comments
 const order=()=>journey.day===1?[2,1,0]:journey.day===2?[1,0,2]:[0,2,1]
 const place=i=>-.528+i*.189
 const slot=i=>place(order().indexOf(i))
 function offcut(i,dest){
    return dest.set(slot(i),.083,.358)
 }
 function returned(i,dest){
    return dest.set(slot(i),.0581,.471)
 }
 function display(){
    for(let i=0;i<3;i++){
      offcut(i,short[i].position)
      short[i].rotation.set(-.026,.034*cos(i+.248),0,'YXZ')
      returned(i,wood[i].position)
      wood[i].rotation.set(0,0,0)
      wood[i].visible=short[i].visible=true
    }
    test.visible=false;button.visible=false
    lastState=c();baseMask=journey.day
 }
 function say(...ids){
    if(!ids.length)return
    if((currentTalker===g||currentTalker===davy)&&listening())converse(...ids)
    else sayHere(g,...ids)
    ambientDue=time+14
 }
 function meet(who){
    if(activity||active||phase||room||currentTalker===g&&listening())return
    const s=c()
    who.gaze=time+3.773
    if(s.kegDone){
       if(s.kegVisit<journey.day&&s.kegPaid&&!s.kegButton){
           s.kegButton=true;say('oaTrade','oaTrade2');return
       }
       if(who===g){
          if(!s.kegOrder){
             s.kegOrder=true
             say('oaLetter','oaLetter2','oaLetter3','oaLetter4','oaLetter5','oaLetter6')
          }else if(!s.kegRum){
             s.kegRum=true
             say('oaStory','oaStory2','oaStory3','oaStory4','oaStory5','oaStory6','oaStory7')
          }else if(s.kegWager&&!s.kegHelper){
             s.kegHelper=true;say('oaNoise','oaNoise2')
          }else if(s.ruleAt===12&&!s.kegRule){
             s.kegRule=true;say('oaDry','oaDry2','oaRule','oaRule2','oaRule3')
          }else if(!s.kegMark){
             s.kegMark=true;say('oaWord','oaWord2','oaWord3')
          }else say(s.kegPaid?'oaTuck':'oaLend')
       }else if(s.seedRounds&&!s.kegSeed){
          s.kegSeed=true;say('oaPeg','oaPeg2','oaPeg3')
       }else if(s.kegFly&&!s.kegSmile){
          s.kegSmile=true;say('oaLaugh','oaAgain')
       }else if(journey.day>s.kegVisit&&!s.kegLater){
          s.kegLater=true;say('oaPocket','oaDavy','oaThere')
       }else if(!s.kegFly&&!s.kegDemo&&journey.day<2){
          s.kegDemo=true;showMe=true;say('oaWait')
       }else say(s.kegFly?'oaStay':'oaDavy')
       return
    }
    if(s.kegPick){say(s.kegPaid?'oaTuck':'oaSet');return}
    if(s.kegTrials===7){say('oaJob','oaJob3','oaClose');return}
    if(s.kegSaid&&s.kegAdrian){say(who===g?'oaStill':'oaPlay');return}
    if(who===davy){
       s.kegSaid=true
       say('oaGood','oaHold','oaSolid','oaTold','oaCut','oaAir')
    }else if(s.kegAdrian){
       s.kegSaid=true;say('oaCut','oaAir')
    }else{
       s.kegAdrian=true;say('oaCask','oaWho')
    }
 }
 function touch(){
    if(active||activity||phase||room||transition||journey.rest||inSaddle()||tailWatch)return
    for(const q of [g,davy]){
       if(dist(q.x,q.z)<3.26)reachPerson(q.x,q.group.position.y+q.h*.771,q.z,.482,()=>meet(q))
    }
    if(dist(u,v)<3.021&&!blocked(x,z,u,v)){
       reach(u-.331,y+.106,v+.041,.521,enter)
       reach(u+.238,y+.103,v+.108,.193,enter)
       reach(u-.846,y+.12,v-.211,.136,()=>{
          if(listening()&&currentTalker===g)return
          if(c().kegPlane)enter()
          else{c().kegPlane=true;say('oaPlane','oaPlane2')}
       })
    }
 }
 function expose(on,d){
    root.visible=d<44&&!room
    if(!root.visible)return
    const close=d<16.36
    if(braced!==close||lastState!==c()||baseMask!==journey.day){
       if(!active)display()
       braced=close
       for(let q of [...wood,...short,trough.root])q.visible=braced
    }
    if(!on){
       hammer.visible=driver.visible=test.visible=false
       soap.clear()
    }
 }
 function atHand(actor,i,p,k=1,tilt=.52,drop=-.42,side=.117){
    actor.group.worldToLocal(grasp.copy(p).add(root.position))
    actor.gear.grip(i,grasp,k,tilt,drop,side)
 }
 function body(actor,dt,turn,gaze,hand){
    const step=clamp(normTurn(turn-actor.yaw),-dt*2.51,dt*2.51)
    actor.yaw+=step;actor.group.rotation.y=actor.yaw
    actor.pace(0,0,clamp(gaze,-.66,.66),activeFace===actor,0,null,voiceShape,hand)
 }
 function truss(dt,d){
    // The block follows the upper hoop a little way around between series.
    // The blow lands on the top of the driver and stops when Boston
    // addresses him. Don't substitute a hammer sound on each idle loop.
    const talk=currentTalker===g&&listening()||active
    const look=Math.atan2(x-g.x,z-g.z)
    refusal+=clamp((active?.refuse||0)-refusal,-dt*5.566,dt*5.510)
    const warn=refusal
    const check=activeFace===g&&/^oa(Pay[246]|Load|Half3)/.test(voiceId)
    const no=check?.162*sin((time-voiceStart)*7.53):0
    const turn=talk?clamp(normTurn(look+1.577),-.3,.49)-.083*warn:.047*sin(time*.821)
    body(g,dt,-1.582+turn,talk?normTurn(look-g.yaw)+no:.012,.086)
    const rate=dt*1.417
    rest=clamp(rest+(talk?rate*2.36:-rate))
    const speed=1-rest
    beat+=dt*speed
    const part=smooth((beat%4.972-2.644)/1.934)
    const j=beat%4.972/.739
    const up=j<3.72?1-smooth((j%1-.521)*2.09)+smooth((j%1-.104)*1.92)-1:0
    const swing=Math.max(0,up)*(1-rest)*(1-smooth((j-3.346)/.372))
    const phi=.784+Math.floor(beat/4.972)*.516+part*.516
    shell.rotation.y=phi
    loose.position.y=.721+.009*sin(phi)
    const x0=.929+.184,z0=.829-.082
    const h=bottom+.184+loose.position.y+.068+.019*sin(part*PI)
    driver.position.set(x0,h,z0)
    driver.rotation.set(-.124,.383,-.168)
    point.set(0,.173,0).applyQuaternion(driver.quaternion).add(driver.position)
    hammer.rotation.set(.253,-.337,1.416-.61*swing-.246*rest,'YXZ')
    pos.set(-.114,.283,0).applyQuaternion(hammer.quaternion)
    hammer.position.copy(point).sub(pos);hammer.position.y+=.061*rest+.334*swing+.089*warn
    if(warn)hammer.position.z+=.154*warn
    const hit=j<3.79?Math.floor(j+.023):4
    if(hit!==hammerBeat){
       if(d<13&&hit>0&&hit<4&&speed>.798){
          const pan=(g.x-x)*cos(yaw)-(g.z-z)*sin(yaw)
          const volume=clamp(1-d/13)*(listening()?.024:.067)
          note(184+hit*6,121,.117,volume,0,clamp(pan/4,-.77,.77))
          rustle(566,.112,volume*1.624)
          note(716+hit*9,650,.163,volume*.433)
       }
       hammerBeat=hit
    }
    point.copy(handleAt).applyQuaternion(hammer.quaternion).add(hammer.position)
    atHand(g,0,point,1,.753,-.515,.095)
    point.set(0,.066,0).applyQuaternion(driver.quaternion).add(driver.position)
    atHand(g,1,point,1,.609,-.861,.067)
    hammer.visible=driver.visible=true
 }
 function helper(dt,d){
    if(!davy.group.visible)return
    const engaged=!!active||currentTalker===g&&listening()
    const want=Math.atan2(x-davy.x,z-davy.z)
    const free=!engaged&&d<18&&!journey.rest&&journey.day<2
    if(showMe&&free){showMe=false;sweep=0}
    const ux=davy.x-u,vz=davy.z-v
    const side=active?.catching||0
    const t=free?sweep+=dt:sweep
    const loop=t%8.3
    const playing=free&&loop<4.336
    const k=clamp((loop-1.324)/1.114)
    showing=clamp(showing+(playing?dt*2.631:-dt*2.117))
    const aiming=normTurn(want-davy.yaw)
    body(davy,dt,playing?.543:clamp(want,-.506,1.24),aiming,.096)
    const h=davy.group.position.y-y
    const mouth=point.set(.006,1.457,.111)
    davy.group.localToWorld(mouth)
    mouth.sub(root.position)
    const high=smooth((loop-.417)*1.296)*(1-smooth((loop-3.276)*1.34))
    test.visible=showing>.003
    if(test.visible){
       test.position.set(ux+.161,h+1.037,vz+.281)
       test.position.lerp(mouth,high)
       test.rotation.set(-.391+.704*high,davy.yaw+PI,0,'YXZ')
       quill.set(0,0,-.128).applyQuaternion(test.quaternion).add(test.position)
       if(playing&&k>0&&k<1){
          if(!old){
             old=soap.shoot(quill,fling.set(0,0,0),.018)
             old.kept=true
          }
          const radius=.011+.082*Math.sqrt(k)
          old.p.copy(quill)
          old.p.addScaledVector(move.set(0,0,-1).applyQuaternion(test.quaternion),radius*.929)
          old.mesh.scale.setScalar(old.r=radius)
       }else if(old){
          if(free&&k>=1){
             old.v.set(.467+.267*sin(time),.074,.846);old.kept=false;old.decay=4.328
          }else soap.pop(old,false)
          old=null
       }
    }else if(old){soap.pop(old,false);old=null}
    for(let i=0;i<2;i++){
       pos.set(ux+(i?-.027:.294),.167+.283*sin(time*.678+i)**2,vz+.369)
       if(i===0&&test.visible)pos.lerp(bend.set(.01,-.013,-.091).applyQuaternion(test.quaternion).add(test.position),showing)
       if(side)pos.lerp(active.caught,side)
       atHand(davy,i,pos,i?.628*side:Math.max(side,showing),.735,.241)
    }
    if(playing&&loop>2.5&&loop<3.973&&d<6.756&&!activity&&!listening()&&time>ambientDue&&!c().kegCall&&
           !c().kegSaid&&!c().kegAdrian&&!tailWatch&&!inSaddle()&&!transition&&!blocked(x,z,davy.x,davy.z)){
       c().kegCall=true
       say('oaGust','oaTurn')
    }
 }
 function work(dt,d){
    if(!root.visible||!g.group.visible)return
    truss(dt,d);helper(dt,d)
    if(d<18)trough.tick()
    soap.tick(dt,wind(),active?.testHit)
 }
 const wind=()=>.547*sin(time*1.372)+.263*cos(time*.564)
 function enter(){
    if(active||phase||room||activity||transition||inSaddle()||tailWatch||journey.rest)return
    showMe=false
    active=tryStaves({u,y,v,g,davy,task,root,c:c(),display,say,atHand,work,wind,a,soap,cap,
       order:order(),place,offcut,returned,finish(){active=null;display()}})
    startActivity(active)
 }
 const job={expose,work,touch,speak:()=>meet(g),g}
 outsideWork.set(g,job)
 display()
 seed=stash
 return {root,g,davy,job,display,soap,work,enter,cap,a,u,v,y,get activity(){return active}}
})()
