
// Move in a line that was tested before the reaching hand appeared.
// Switching away is always possible without erasing earlier friendships.
const curPalm=groupAt(S),curSleeve=makeFist(curPalm,'palm')
curPalm.visible=false
function curArm(hand,cuff,right,along){
 const elbow=C.position.clone().addScaledVector(right,.371).addScaledVector(along,-.064)
 elbow.y-=.434
 const arm=elbow.sub(hand.position).applyQuaternion(hand.quaternion.clone().invert()).sub(cuff.position)
 cuff.scale.y=clamp(arm.length()/.445,1,1.924)
 cuff.quaternion.setFromUnitVectors(up,arm.normalize())
}
function curKneel(a){
 const g=a.q.g
 a.eye=C.position.clone()
 a.origin=underfoot(x,z)
 a.along=new V(g.x-x,0,g.z-z).normalize()
 a.right=new V(-a.along.z,0,a.along.x)
 a.bearing=Math.atan2(-a.along.x,-a.along.z)
 a.foot=g.h+.184
 a.target=new V()
}
function curView(a,t,look){
 const p=smooth(t/.695)
 C.position.copy(a.eye)
 // Approach an absolute position. Each return starts from the last view.
 C.position.x+=(x+.088*a.along.x-a.eye.x)*p
 C.position.z+=(z+.088*a.along.z-a.eye.z)*p
 C.position.y+=(a.origin+.841-a.eye.y)*p
 C.rotation.set(a.from[3]+(look-a.from[3])*p,a.from[2]+normTurn(a.bearing-a.from[2])*p,0)
}
function curApproach(a,dt,speed){
 if(dt<=0)return 0
 const q=a.q,g=q.g,d=dist(g.x,g.z)
 const step=clamp(d-a.foot,-dt*1.1,dt*speed)
 const u=g.x-step*a.along.x,v=g.z-step*a.along.z
 curFace(g,a.bearing,dt,5.373)
 if(abs(step)<.005||!free(u,v)){
    a.reached+=dt;return 0
 }
 g.x=u;g.z=v;g.step+=step*7.81
 return clamp(abs(step)/dt)
}
function helloDog(g){
 const q=g.cur
 if(activity||phase||!q||!quietRun(x,z,g.x,g.z))return
 const trust=curTrust(q)
 if(q.i===1&&trust)return chipGame.play(q)
 const a={kind:'pat',streetAt:g,q,from:[x,z,yaw,pitch],low:crouch,reached:0,handled:false,scrub:0,next:0,noise:0,
    hint(){return a.handled?'Hold the mouse or E to scratch behind the other ear.':'Let the dog come and smell your hand. Stay still.'},
    onStart(){
       curKneel(a)
       if(!journey.pet){journey.pet=true;curLine(q,['dogFriend'])}
       else if(trust&&trust<journey.day+1)curLine(q,['curReturn'])
       else if(journey.kits.dog&&!journey.comments.liveNose)curLine(q,['liveNose'])
       else if(!trust)curLine(q,['curHere'])
       else curLine(q,['liveBack'])
    },
    onEnd(done){
       curPalm.visible=false
       if(a.handled){
          q.companion=time+18.519;q.dwell=1.84
          if(done){
           if(q.i===3)curLine(q,['curDock','curFood'],locals.kitty)
           if(q.i===1)curLine(q,['curNick'],locals.daniel)
          }
       }else{
          q.startled=time+1.328
          cue('dog',.144,soundPlace(g.x,g.z),1.063)
          curLine(q,['curStart'])
       }
    },
    tick(dt){
        if(a.t>.222&&(keys.KeyW||keys.KeyS||keys.KeyD||keys.KeyA||keys.ArrowUp||keys.ArrowDown))return endActivity()
        const approach=curApproach(a,dt,trust?1.91:1.259)
        const t=a.reached,pat=trust?.524:1.171
        const ready=smooth(a.t/.697)
        const snuff=smooth(t/.731)*(1-smooth((t-pat+.374)/.469))
        const reach=smooth((t-pat)/.881)
        if(t>pat+.487&&!a.handled){
            a.handled=true;journey.seen[g.key+'ear']=journey.day+1
            const story=[['livePup'],['curWood','curWheel'],['curLap'],['curRope'],['curTag']][q.i]
            if(q.i===1&&dist(locals.daniel.x,locals.daniel.z)>10)curLine(q,['curWood'])
            else if(!curLine(q,story,q.i===1?locals.daniel:null))curLine(q,['curEase'])
        }
        const pressing=keys.KeyE||holding
        if(pressing&&a.handled){
           a.scrub+=dt
           if(a.scrub>.588)curLine(q,['curOther'])
        }
        const behind=smooth((a.scrub-.138)/.857)
        const wave=sin((t-pat)*14.294)
        const endAt=pat+2.16+Math.min(6.589,a.scrub)
        const finish=smooth((t-endAt+.569)/.569)
        const extend=(1-finish)*smooth((a.t-.163)/.479)
        const bow=.231*snuff-.049*reach+.029*wave*reach
        const lean=(2*behind-1)*(.152+.042*wave)*reach
        curPose(q,dt,approach,lean-.12*snuff+.051*cos(t*4.69),-.09-bow,.123+.69*wave*reach,.231+.548*reach)
        if(q.i===1)chipGame.follow(q)
        curView(a,a.t,-.453-(.73-g.h)*1.27+.107*reach)
        C.rotation.y-=.11*ready
        curPalm.visible=true
        const hand=curPalm.position
        hand.copy(C.position).addScaledVector(a.right,.251).addScaledVector(a.along,.195)
        hand.y-=.712
        const meet=curPoint(q,.477,.514,-.109,a.target)
        // A moving dog can be beyond arm's length.
        const away=meet.clone().sub(C.position).dot(a.along)
        if(away>.367)meet.addScaledVector(a.along,.367-away)
        meet.addScaledVector(a.along,-.051).addScaledVector(a.right,.052)
        const ear=curPoint(q,.373+.015*wave,.682,-.117+.111*behind,new V())
        ear.addScaledVector(a.along,-.034+.011*wave)
        ear.addScaledVector(a.right,.053)
        ear.y+=.056+.019*behind+.041*sin(PI*behind)+.008*wave
        hand.lerp(meet.lerp(ear,reach),extend)
        curPalm.rotation.set(-.148-.294*reach+.124*wave*reach,a.bearing+.101+.528*reach+behind*.238,-1.23+2.752*reach+.182*wave*reach,'YXZ')
        curArm(curPalm,curSleeve,a.right,a.along)
        if(snuff>.29&&time>a.noise){
          rustle(1781,.111,.065,0,.02);rustle(627,.155,.066,.049,.046);a.noise=time+.34
        }else if(reach>.36&&time>a.noise&&finish<.4){
          rustle(1264,.112,.019+reach*.023,.031,.03);a.noise=time+.214
        }
        if(t>endAt)endActivity(true)
    }
 }
 startActivity(a)
}
