// The cup may be slid beneath a ball, but once it leaves the hand it
// gets no guidance. The rim uses the moving cup's own reference frame.
// The short approach to a toss is a rehearsed motion of the wrist.
function cupAndBall(r){
 const {g,b,root,sill}=r
 const stem=groupAt(root)
 const rim=groupAt(stem,0,.115)
 const form=vessel([[0,-.222],[.011,-.222],[.023,-.216],[.024,-.208],
    [.017,-.201],[.014,-.181],[.014,-.162],[.017,-.115],[.018,-.106],[.019,-.071],
    [.024,-.064],[.024,-.059],[.019,-.057],[.018,-.053],[.022,-.049],
    [.038,-.044],[.053,-.033],[.061,-.022],[.065,-.012],[.067,-.003],
    [.065,.001],[.059,.001],[.052,-.007],[.047,-.017],[.034,-.029],[.019,-.035],[0,-.036]],46)
 const m=surface('raw_plank_wall',0xc4773d)
 bit(rim,form,m,0,0,0,1,1,1)
 const p=form.attributes.position,uv=form.attributes.uv
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*3+p.getZ(i)*1.17,p.getY(i)*2.181)
 for(let [h,w,d,paint]of [[-.012,.065,.0013,0x94432e],[-.009,.066,.001,0xe9bd6f],[-.018,.063,.0009,0x472312],[-.06,.023,.0011,0x64341b],[-.211,.023,.001,0x523021]]){
    bit(rim,new T.TorusGeometry(w,d,7,44),paint,0,h,0,1,1,1).rotation.x=HALF
 }
 const red=groupAt(root)
 bit(red,new T.SphereGeometry(.024,30,21),surface('raw_plank_wall',0xe94625),0,0,0,1,1,1)
 bit(red,new T.TorusGeometry(.0238,.00174,6,34),0xeac47d,0,0,0,1,1,1)
 const gripHand=groupAt(stem),wrist=makeFist(gripHand)
 const string=pullThread(root,surface('rough_linen',0xf9e2ab),28,.00194)
 const mouth=new V(),pivot=new V(),vel=new V(),delta=new V()
 const centre=new V(),aim=new V(),now=new V()
 const cord=.284,prize=5,pegY=1.417,rest=sill+.221
 let a=null
 function speak(){
   const c=journey.comments
   if(!c.toyCome){c.toyCome=true;sayHere(g,'toyCome','toyWork','toyNo')}
   else if(c.toyRecord&&c.toyDay<journey.day&&!c.toyLater){
      c.toyLater=true;sayHere(g,c.toyRecord>=prize?'toyDay':'toyOneDay')
   }else if(c.toyRecord>=prize&&!c.toyTomorrow){
      sayHere(g,'toyTomorrow','toyTell')
   }else if(c.toyTries&&!c.toyWood){
      c.toyWood=true;sayHere(g,'toyWood','toyChild')
   }else if(tale('forge').stage>=3&&!c.toyChips){
      c.toyChips=true;sayHere(g,'toyChips')
   }else if(c.toyTries&&!c.toyHear){
      c.toyHear=true
      cue('creak',.17,.358,1.27)
      for(let i=0;i<4;i++)cue(alternateCue('floor',5),.187,.411-i*.264,1.179,.126+i*.258)
      sayHere(g,'toyHear')
   }else if(!c.toyCrowd){
      c.toyCrowd=true;sayHere(g,'toyCrowd')
   }else if(c.toyTries&&!listening())sayHere(g,c.toyTries>4?'toyLater':'toyBack')
   else if(!listening())sayHere(g,'toyHandle','toyTrousers')
 }
 function cordTo(u){
    // In flight the slack falls between the ball and the staple. Put
    // the free bight on the far side of the cup so the hand stays clear.
    const len=pivot.distanceTo(u),sag=.49*Math.sqrt(Math.max(0,cord*cord-len*len))
    string([pivot.toArray(),[pivot.x,pivot.y-.016,pivot.z-.013],
       [pivot.x*.73+u.x*.27,pivot.y*.73+u.y*.27-sag*.853,pivot.z*.73+u.z*.27-.012-sag*.327],
       [(pivot.x+u.x)*.5,(pivot.y+u.y)*.5-sag,(pivot.z+u.z)*.5-.011-sag*.42],
       [pivot.x*.21+u.x*.79,pivot.y*.21+u.y*.79-sag*.77,pivot.z*.21+u.z*.79-.009-sag*.43],
       u.toArray()])
 }
 function pose(drag){
    stem.position.set(mouth.x+.115*sin(drag),mouth.y-.115*cos(drag),mouth.z)
    stem.rotation.z=drag
    pivot.set(mouth.x+.014*sin(drag),mouth.y-.014*cos(drag),mouth.z-.064)
 }
 function animate(dt,c,d,came){
    if(a){
       const tap=Math.max(0,1-(time-a.when)*1.43)
       const lift=a.good&&a.state==='kept'?Math.sin(PI*tap)*.079:0
       g.gear.grip(0,new V(.295-c,sill+.079+lift,.388+lift),1,.418,-.56,.048)
       g.gear.grip(1,new V(-.219-c,sill+.076+.006*cos(time*3),.441),1,.422,-.224,.111)
       return
    }
    const p=time+b.x
    const shake=.017*sin(1.35*p)+.012*sin(4*p)
    const open=clamp(came)
    mouth.set(.088+.052*sin(p*.429),rest+shake*.46-.103*(1-open),d+.485)
    pose(.12+.042*cos(p))
    red.position.copy(mouth)
    red.position.y-=.014
    red.rotation.set(p*.003,.481,.722)
    gripHand.visible=false
    cordTo(red.position)
    if(came>.224){
       const lift=smooth((came-.224)*1.3)
       g.gear.grip(0,new V(stem.position.x-c,stem.position.y,.503),lift,.347,.151,.618)
       g.gear.grip(1,new V(-.291-c,sill+.071,.409),lift,.422,-.893,.132)
    }
 }
 function contact(){
    if(a)return
    reach(b.x-mouth.x,b.y+mouth.y-.077,root.position.z-mouth.z,.203,pickUp)
 }
 function pickUp(){
    if(a||activity)return
    const from=C.position.clone(),look=C.quaternion.clone()
    const alongZ=1.42+Math.max(0,.64/C.aspect-.714)
    const c=journey.comments
    const high=new V(b.x,b.y+1.513,root.position.z-alongZ)
    const pitchTo=-.193
    const heldAt=.681
    const entry=mouth.clone()
    let theta=0,draw=0,hands=0,tilted=0,moved=false
    function hold(){
       if(a.t<.374||!['rest','kept'].includes(a.state))return
       a.origin=mouth.x
       a.state='drawing'
       a.heldAt=time
       a.hand.x=clamp(mouth.x/.308,-1,1)
       draw=.001
    }
    function cast(){
       const t=draw*.414
       const power=smooth((t-.081)/.274)
       a.state='air'
       a.air=0
       a.origin=mouth.x
       a.low=power<.624
       a.hit=false;a.lip=false
       // The lift uses a curved path on the outside of the rim.
       // Inherit only part of the previous swing's lateral speed.
       vel.set(.177*cos(theta)+.17*a.vx,1.537+1.823*power,.378)
       a.rise=power
       a.charge=smooth(t/.381)
       a.shots++
       c.toyTries=(c.toyTries||0)+1
       c.toyDay=journey.day
       rustle(1385,.106,.106)
    }
    function strike(win){
       if(a.hit)return
       a.hit=true
       const q=journey.comments
       const old=a.good
       if(win){
          impact(518,.003,.169,.057)
          impact(851,.038,.086,.073)
          note(1215,1086,.128,.023)
          a.state='kept';a.when=time;a.good++;a.catches++
          q.toyRecord=Math.max(q.toyRecord||0,a.good)
          q.toyHits=(q.toyHits||0)+1
          q.toyDay=journey.day
          if(a.good<=5&&a.good>a.called){
             a.called=a.good
             converse(...[['toyOne'],['toyTwo'],['toyThree'],['toyFour','toyFour2'],['toyFive']][a.good-1])
          }else if(a.good<=3&&!listening()&&time>a.tipAt){
             converse('toyGo');a.tipAt=time+10.7
          }
          else if(a.good===8)converse('toyWin')
       }else{
          const dx=centre.x-mouth.x
          const chatter=!listening()
          a.good=0
          a.when=time;a.state='miss';a.again=time+4.75
          if(old>=3)converse('toyLose')
          else if(chatter&&abs(centre.x)>.327&&!q.toyWall){q.toyWall=true;converse('toyWall')}
          else if(!a.lip&&a.low&&chatter)converse('toyLow')
          else if(a.lip&&!q.toyEdge&&chatter){
             q.toyEdge=true;converse('toyNear','toyEdge')
          }else if(a.lip&&!q.toyOut&&chatter){
             q.toyOut=true;converse('toyBounce','toyOut')
          }else if(chatter&&a.shots===5&&!a.catches)converse('toyMiss','toyTime')
          else if(chatter&&a.catches<2&&time>a.tipAt){
             a.tipAt=time+5.61
             converse(a.shots%3===1?'toyAim':!moved?'toySlide':dx<0?'toyLeft':'toyRight')
          }
       }
    }
    function swing(dt){
       const dy=centre.y-mouth.y
       a.air+=dt
       vel.y-=9.807*dt
       centre.addScaledVector(vel,dt)
       delta.copy(centre).sub(pivot)
       if(delta.lengthSq()>cord*cord){
          delta.normalize()
          centre.copy(pivot).addScaledVector(delta,cord)
          now.set(a.vx,0,0)
          const speed=aim.copy(vel).sub(now).dot(delta)
          if(speed>0)vel.addScaledVector(delta,-speed*1.094)
       }
       if(a.hit||a.air<.11)return
       const h=centre.y-mouth.y
       if(vel.y<=0&&h<=.021&&dy>.021&&!a.lip){
          const dx=centre.x-mouth.x,dz=centre.z-mouth.z,d=hypot(dx,dz)
          const rush=abs(vel.x-a.vx)
          const good=d<.043+(a.catches<1?.006:0)&&rush<1.68
          if(good){strike(true);return}
          if(d<.092){
             // Bounce off the lip only once, then let the cord take over.
             const n=dx<0?-1:1
             vel.y=.533+abs(vel.y)*.163
             vel.x=(.636+.207*abs(vel.x))*n
             vel.z-=.018
             a.lip=true
             impact(1328,0,.12,.047)
          }else strike(false)
       }else if(h<-.095&&vel.y<0||a.air>.976)strike(false)
    }
    function advanceToy(dt){
       let t=a.t
       if(a.state==='drawing'&&!(holding||keys.KeyE))cast()
       const drawing=a.state==='drawing'
       const gather=drawing?Math.min(1,(time-a.heldAt)/.381):0
       const enter=smooth(t/(prefs.still?.106:.46))
       // Avoid turning the look input into a full-speed move between
       // the two stops. Slide the turned handle through the air.
       const h=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
       if(h){a.arrows=true;a.hand.x=clamp(a.hand.x+h*dt*2.683,-.99,.99)}
       const oldU=mouth.x
       const to=a.hand.x*.308
       const pull=clamp((to-oldU)*19,-1.229,1.229)
       a.vx+=(pull-a.vx)*clamp(dt*29)
       const u=clamp(oldU+a.vx*dt,-.307,.307)
       if(Math.abs(u-a.origin)>.076)moved=true
       const air=a.state==='air'
       const slipped=a.state==='miss'
       const seated=a.state==='kept'
       const drag=clamp((time-a.when)/.48)
       const charge=drawing?smooth(gather):0
       let y=pegY,z=heldAt
       if(drawing){
          draw=clamp((time-a.heldAt)/.414)
          theta=(time-a.heldAt)*5.967+.347+1.924*((a.shots+1)%4)
          y-=charge*.143;z-=charge*.067
       }else if(air){
          y+=-.143*a.charge+(.143*a.charge+.105*a.rise)*smooth(a.air/.094)-.105*a.rise*smooth((a.air-.094)/.242)
          z+=-.067*a.charge+(.067*a.charge+.069*a.rise)*smooth(a.air/.091)-.069*a.rise*smooth((a.air-.091)/.213)
       }
       if(t<.65)mouth.copy(entry).lerp(aim.set(u,y,z),enter)
       else mouth.set(u,y,z)
       tilted+=(-.163*a.vx+(air?.041*sin(a.air*21):.026)-tilted)*clamp(dt*19)
       pose(tilted)
       if(air){
          const m=Math.ceil(dt*192)
          for(let i=0;i<m&&a.state==='air';i++)swing(dt/m)
       }else if(slipped){
          const m=Math.ceil(dt*192)
          for(let i=0;i<m;i++)swing(dt/m)
          if(drag>=1){a.state='rest';a.when=time;a.ready=false}
       }else if(seated||enter<1&&t<.381){
          centre.copy(mouth);centre.y-=.011
          if(seated)centre.y+=.02*Math.max(0,sin((time-a.when)*48))*Math.exp(-13*(time-a.when))
       }else{
          const turn=drawing?theta:time*5.864
          const ease=drawing?smooth(draw*2.776):smooth((time-a.when)*4.17)
          const amp=drawing?.103:.027
          const heel=sin(turn)*amp
          const long=cord*.911
          const grav=Math.sqrt(long*long-heel*heel)
          const low=aim.copy(pivot).add(delta.set(heel,-grav,-.024))
          if(drawing&&charge>0)low.y+=.078*charge
          if(drawing)low.z-=.051*charge
          centre.lerp(low,clamp(ease*dt*95))
       }
       if(t>.362&&enter>=1&&!a.ready&&a.state==='rest'){a.ready=true;a.when=time}
       if(t>.82&&drawing&&time-a.heldAt>2.964&&!listening()&&time>=a.tipAt){
          converse(a.shots?'toyOff':'toyMove')
          a.tipAt=time+9.4
       }
       if(a.state==='rest'&&time>a.again&&!listening()&&!a.asked){
          a.asked=true;converse('toyTry')
       }
       red.position.copy(centre)
       red.rotation.y+=dt*(air?9.44:1)
       red.rotation.x+=dt*(air?7.91:.753)
       gripHand.visible=enter>.19
       const back=new V(.416,-.419,.884)
       back.x-=mouth.x
       back.y+=pegY-mouth.y;back.z+=heldAt-mouth.z
       back.applyQuaternion(stem.quaternion.clone().invert()).sub(wrist.position)
       wrist.quaternion.setFromUnitVectors(up,back.clone().normalize())
       wrist.scale.y=clamp(back.length()/.463,.97,2.59)
       cordTo(centre)
       a.track=clamp(centre.x/(centre.z+.278),-.42,.42)
       a.lower=clamp((1.633-centre.y)*1.512,-.369,.674)
       action=hold
       C.position.copy(from).lerp(high,enter)
       C.rotation.set(pitchTo,PI,0);C.quaternion.slerp(look,1-enter)
       $('stance').textContent=!a.shots&&a.t>5.4&&a.t<11?'Hold E   ·   Release to toss      A / D   ·   Slide':''
    }
    a={kind:'bilbo',table:true,streetAt:g,view:false,hand:new T.Vector2(),from:[x,z,yaw,pitch],low:crouch,
       state:'rest',when:time+.31,ready:false,called:0,good:0,catches:0,shots:0,tipAt:0,origin:0,vx:0,
       hint:'Hold E to give the ball a swing. Release. Slide the cup under it with the mouse or A and D. Matthew’s best is three in a row.',
       useKey:hold,onAim(){a.arrows=false},
       onStart(){if(!c.toyTries)converse('toyHot','toyMove','toySlide')},
       onEnd(){
          a=null;gripHand.visible=false
          if(!c.toyTomorrow&&c.toyRecord>=prize)converse('toyTomorrow','toyTell')
          else if(!listening())converse('toyLeave')
          animate(0,0,-.277,1)
       },
       show:()=>({centre:centre.toArray(),mouth:mouth.toArray(),angle:theta,draw,v:vel.toArray()}),
       tick:advanceToy}
    startActivity(a)
 }
 return {speak,contact,pickUp,animate,get point(){return mouth},get a(){return a}}
}

