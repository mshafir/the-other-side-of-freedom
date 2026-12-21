// In the house the real violin and cup are the invitation. There is no
// separate menu or score display. A listener gets a complete tune too.
function danceAtHome(room,J,P,heels,walk,face,keeps,glass){
 const {a,b,y}=twoFeet
 const kit=mapleFiddle(room),{tinAt}=kit
 const people=redHouseDance(room,kit,J,P,heels,walk,face)
 let warm=false,turned=false
 function strings(){
    if(!audio||warm||SIMULATION)return
    warm=true;warmStrings()
 }
 function find(p,age){
    if(phase||activity||room.parent.visible===false||fieldMap||inSaddle()||challenged||rowTask||journey.rest||!room.visible)return
    const u=x-a,v=z-b
    if(abs(u)>6||abs(v)>5)return
    strings()
    if(abs(u)>2.904||abs(v)>2.613)return
    const waiting=p.resolution&&age>15.147
    const ready=waiting&&p.wood&&!p.fitted
    if(waiting&&!p.played&&!listening()&&!p.words?.play&&
        (!ready||p.bedAsked&&p.looked)&&hypot(u-1.702,v+2)<2.718){
       (p.words??={}).play=true
       converse('pegTurn')
    }
    function pluck(){
       if(waiting)return atTable(p)
       const n=p.pluck||0
       const key=[76,69,64,55][n%4]
       cue('vsP'+key,.791,-.09,.98)
       if(p.resolution&&age>11.89&&!recentlySaid('pegCall',19))converse('pegCall','pegBack')
       else if(!n)converse('pegMine')
       else if(n===1)converse('pegGut')
       else if(p.resolution&&age>8&&!recentlySaid('pegCare',19))converse('pegCare')
       p.pluck=n+1
    }
    function knock(){
       if(waiting&&p.played)return atTable(p,true)
       cue(alternateCue('vsTin',4),.241,.319,.999)
       if(!p.bell){
          p.bell=true
          if(!listening())converse('pegTin')
       }
    }
    if(hypot(u-1.396,v+2.061)<2.159){
       for(let k of [0,.255])reach(a+1.404+k,y+.869,b-1.94+k*.098,.187,pluck)
       reach(a+1.832,y+.821,b-1.769,.118,pluck)
       reach(a+tinAt.x,y+.874,b+tinAt.z,.127,knock)
    }
 }
 function atTable(p,quick=false){
    if(activity||!p.resolution||phase)return
    const eye=C.position.clone(),orientation=C.quaternion.clone()
    const from=[x,z,yaw,pitch]
    const left=new V(a+1.523,y+.832,b-1.831),right=new V(a+tinAt.x,y+.881,b+tinAt.z)
    const to=new V(a+1.247,y+1.251,b-2.54)
    const target=new V(),focus=new T.Quaternion(),tilt=new T.Euler(0,0,0,'YXZ')
    const current={hits:0,metal:0,steps:0,good:0,chain:0,best:0,turns:0,first:0,roll:[],times:[]}
    const env=audio&&!SIMULATION?stringPlayer(audio,fieldClips,effects):null
    const paid=Math.min(2,p.iron||0)
    const encore=!!p.played
    let music=null,mode='intro',notYet=0,part=0,n=0
    let retire=0,done=false
    let lastCup=-48,wood=-48,silver=-48,last=-48,lastBeat=-3,spin=0,wants=0
    let cupOver=turned?-2:0,sample=0,since=0,start=0,lastSpeech=-12,turnsOnStage=0
    const said={}
    const advance=(name,...ids)=>{
       mode=name
       n=0
       if(ids.length)converse(...ids)
    }
    const line=(id,...words)=>{
       if(said[id]||listening()||time-lastSpeech<3.174)return false
       converse(...words)
       lastSpeech=time;said[id]=1;return true
    }
    function strike(cup){
       if(retire||time-last<.058||time<act.started+.52)return
       last=time
       if(cup){silver=time;current.metal++}else wood=time
       env?.hit(cup)
       current.hits++
       if(!current.first)current.first=time
       if(mode==='knock'){
          if(!cup&&!n)n=time
          if(cup&&!sample)sample=time
       }
       if(mode==='count'&&!cup){
          if(current.roll.length&&time-current.roll.at(-1)>1.362)current.roll=[]
          current.roll.push(time)
          if(current.roll.length>4)current.roll.shift()
       }
       if(mode!=='play'||!music)return
       const bar=music.bar,t=music.beat
       if(cup){
          const gap=time-lastCup
          if(part>1&&gap>=.083&&gap<=.568&&!wants&&(!spin||time-spin>1.914)){
             wants=Math.ceil((t+.044)/bar)*bar
             lastCup=-48
          }else lastCup=time
          return
       }
       const beat=Math.round(t/bar)
       const lag=(t-beat*bar)*60/music.pace
       const hit=abs(lag)<(part===3?.192:.231)
       if(beat===lastBeat)return
       lastBeat=beat
       current.steps++
       if(hit){
          current.good++
          current.chain++
          current.best=Math.max(current.best,current.chain)
       }else current.chain=0
       const q=current.times
       if(q.length&&time-q.at(-1)>2.113)q.length=0
       q.push(time)
       if(q.length>5)q.shift()
       if(part>=2&&q.length>=4){
          // Keep playing through a late knock. Follow four even accents
          // on the strong beat. A player may also tap every quarter.
          const pace=(q.at(-1)-q[0])/(q.length-1)
          const steady=q.every((mark,i)=>!i||abs(mark-q[i-1]-pace)<.121)
          if(steady&&pace>.264&&pace<1.29){
             const target=60*(pace<.57?1:2)/pace
             music.steer((2.1*target+music.pace)/3.1)
          }
       }
    }
    const woodBeat=()=>strike(false)
    const cupBeat=()=>strike(true)
    function restNow(){
       if(retire)return
       // Finish a turn already in the hand before getting up. Leave
       // the tin that way for the next tune, even on an early exit.
       if(cupOver>0&&time<cupOver-.236)cupOver=0
       retire=cupOver>0?Math.max(time,cupOver+1.066):time
       if(!done){
          env?.off()
          music=null
          if(time-act.started>2.387)speech('pegStop',current.metal?'pegStop2':null)
          else hush()
       }
    }
    function askNext(which){
       part=which;current.roll=[]
       if(which===2)advance('count',...(current.hits?['pegHeat']:[]),'ranKnow','ranKnow2','ranKnow3','ranLead')
       else advance('count','ranNext','ranNext2','ranNext3','ranDance')
    }
    function begin(which,bpm){
       part=which
       env?.begin()
       music=fiddlePerformance(which,bpm,env)
       current.times=[];current.chain=0;lastBeat=-1;turnsOnStage=0;wants=0;lastCup=-48
       advance('play')
    }
    function finish(){
       done=true
       p.dances=(p.dances||0)+1
       p.spins=Math.max(current.turns,p.spins||0)
       p.rhythm=Math.max(current.best,p.rhythm||0)
       saveWalk()
       if(!paid)advance('leaving','pegToo','pegToo2')
       else if(paid<2)advance('leaving','pegLast')
       else if(current.turns>=2)advance('leaving','ranBest','ranBest2','ranBest3')
       else if(current.good>=9)advance('leaving','pegJoin','pegPurse','pegPurse2')
       else if(!current.hits)advance('leaving','pegMiss','pegMiss2','pegLast2','pegLast3')
       else if(encore)advance('leaving','ranRest','ranRest2')
       else advance('leaving','pegHead','pegHead2','pegEnd')
    }
    function listen(dt){
       env?.clock(music?.elapsed||0,listening())
       music.tick(dt)
       const beat=music.beat
       if(part>=2&&wants&&beat>=wants){
          spin=time
          wants=0
          current.turns++;turnsOnStage++
       }
       if(!music.ready&&!listening()){
          if(part===0&&beat>5.633&&beat<14.181){
             if(current.metal>=6)line('metal','pegSoft')
             else if(current.steps>2&&!current.good)line('hurry','pegSlow')
             else if(!current.good)line('heel','pegLook')
             else if(current.steps&&beat>8)line('count','pegCount')
          }
          if(part===1){
             if(beat>6.617&&beat<16.3)line('same','pegLaugh','pegLaugh2','pegLaugh3','pegLaugh4')
             else if(beat>23.2&&beat<39.5)line('ask','pegSwap','pegSwap2','pegSwap3')
             else if(beat>41.6&&beat<55.1&&current.good>=3)line('beat','pegGood')
             else if(beat>45.164&&beat<61.21&&current.metal>4)line('cup','pegTea')
             else if(beat>52&&beat<64&&!current.hits)line('quiet','pegFoot')
          }else if(part>1&&beat<music.beats-9.165){
             if(spin&&time-spin<1.4){
                const j=current.turns
                if(j===1)line('on','ranTry')
                else if(j===2)line('again','ranTry3')
                else if(j===3)line('three','ranTry4')
                else if(j>3&&turnsOnStage>3)line('four','ranTry5')
             }else if(beat>9&&beat<23&&part===2&&!current.turns){
                if(line('show','ranGive','ranGive2'))sample=time
             }else if(beat>28&&beat<37&&sample&&!current.turns&&!said.demo){
                if(line('demo','ranGive3')){
                   env?.hit(true)
                   if(env)env.hit(true,audio.currentTime+.241)
                }
             }else if(beat>42&&!current.turns&&current.metal>=2)line('twice','ranTwice')
             else if(beat>55&&turnsOnStage>=2&&time-spin<4.735)line('chair','ranTry2')
             else if(beat>13&&part===3&&music.pace>171)line('quick','ranRun','ranRun2')
             else if(beat>23&&music.pace<113)line('slow','ranSlow')
             else if(beat>44&&current.chain>4)line('join','pegFeel')
             else if(beat>52&&beat<87&&!said.shoes&&current.hits)line('shoes','pegFlying')
             else if(beat>88&&music.pace>149)line('call','pegStrong')
          }
       }
       if(!music.ready)return
       music=null
       const old=p.played||0
       p.played=Math.max(old,part+1)
       p.spins=Math.max(current.turns,p.spins||0)
       p.rhythm=Math.max(current.best,p.rhythm||0)
       saveWalk()
       if(part===0){part=1;advance('name','pegHold','pegHold2','pegHold3')}
       else if(quick)finish()
       else if(part===1&&paid>0)askNext(2)
       else if(part===2&&paid===2)askNext(3)
       else finish()
    }
    function story(dt,t){
       if(retire)return
       if(mode==='play')return listen(dt)
       if(mode==='intro'&&t>4.362&&!listening()){
          if(quick||encore){
             cupOver||=time+.263
             part=quick?Math.min(p.played-1,1+paid):0
             if(quick&&part>1)advance('count','ranPlay','ranPlay2','ranDance')
             else advance('warm','pegAgain','pegReady')
          }else advance('pluck','pegString')
       }else if(mode==='pluck'){
          if(!n&&!listening()){
             n=time
             env?.begin()
             for(let [j,key] of [62,69,76].entries()){
                env?.play({kind:'P',at:j*.352,key,length:.701,level:.755})
             }
          }
          if(n&&time-n>1.384)advance('knock','pegListen',paid===2?'pegListen3':'pegListen2','pegTap','pegTap2','pegTap3')
       }else if(mode==='knock'&&!listening()){
          if(!notYet)notYet=time
          if(n||sample||time-notYet>3.519){
             cupOver||=time+.742
             advance('learn','pegCup')
          }
       }else if(mode==='learn'&&!listening()&&time>cupOver+.771){
          advance('warm',current.metal?'pegCup2':'ranTwo','pegBeat')
       }else if(mode==='warm'&&!listening()){
          if(!n)n=time
          if(last>=n-.487||time-n>2.147)
             advance('name',...(part===1?['pegHold3']:current.hits||encore?['pegFirst']:['pegListen4','pegFirst']))
       }else if(mode==='name'&&!listening()){
          if(!n)n=time
          if(time-n>.403)begin(part,part===1?126:119)
       }else if(mode==='count'){
          if(!listening()&&!n)n=time
          const leadHits=current.roll
          if(n&&(leadHits.length===4||time-n>4.835)){
             const pace=leadHits.length===4?(leadHits.at(-1)-leadHits[0])/3:0
             let bpm=pace>0?clamp(60*(pace>.591?2:1)/pace,part===2?104:117,part===2?167:182):part===2?133:158
             since=time+(pace?clamp(pace,.265,.913):.76)
             start=bpm
             if(!pace)converse('ranFoot')
             else if(pace<.339)converse('ranLeap')
             advance('come')
          }
       }else if(mode==='come'&&time>since)begin(part,start)
       else if(mode==='leaving'&&!listening())restNow()
    }
    const act={
       kind:'duet',interact:true,immediate:true,streetAt:true,low:crouch,view:true,from,
       get mode(){return mode},get player(){return current},get music(){return music},get part(){return part},
       get spin(){return spin},get kit(){return kit},
       hint(){
          if(mode==='count')return 'Give Jasper four steady knocks on the wood, or listen and he’ll start.'
          if(part>=2)return 'Tap the cup twice close together for a turn. A for wood, D for the cup. Space to stand up.'
          return 'Tap the wood on the strong beat. A for wood, D for the cup. You can just listen. Space to stand up.'
       },
       onStart(){
          C.fov=73
          C.updateProjectionMatrix()
          if(quick)speech('pegAgain2')
          else if(encore)speech('pegBack')
          else if(!p.wood)speech('pegLoss',paid?'pegKnow':'pegSoon')
          else if(paid===2)speech('pegOwe','pegKnow')
          else speech(paid?'pegShort':'pegSoon')
       },
       useKey(){
          if(action===cupBeat||action===woodBeat)use()
          else woodBeat()
       },
       key(code){
          if(code==='KeyA')woodBeat()
          else if(code==='KeyD')cupBeat()
       },
       undo:cupBeat,putBack:restNow,
       onEnd(){
          env?.off()
          people.home(turned);glass.rest()
       },
       tick(dt){
          const t=this.t
          room.visible=true
          keeps.update(dt,squall.value.y)
          story(dt,t)
          const exit=retire?smooth((time-retire)/1.196):0
          const angle=PI-.299
          const turn=exit+(1-smooth(t/1.415))
          const show=1-clamp(turn)
          const close=prefs.still?Number(!retire):show
          if(!this.posed||t<1.521){
             yaw=angle;pitch=-.195
             this.posed=true
          }else{
             yaw=angle+clamp(normTurn(yaw-angle),-.934,.761)
             pitch=clamp(pitch,-1.131,.455)
          }
          const centre=1.247-.419*sin(PI*show)
          target.copy(to)
          target.x=a+centre
          target.y+=.289*sin(PI*show)
          C.position.lerpVectors(eye,target,close)
          focus.setFromEuler(tilt.set(pitch,yaw,0,'YXZ'))
          C.quaternion.slerpQuaternions(orientation,focus,close)
          if(!prefs.still)C.rotation.z+=.003*sin(1.334*t)*show
          C.updateMatrixWorld(true)
          const ready=smooth((t-3.582)/.847)
          people.play(dt,t,ready,exit,mode==='pluck'?(n?time-n:-1):null,music,spin)
          glass.wave(.04,t)
          const flip=cupOver?smooth((time-cupOver)/.784):0
          // Set one hand beside the cup, then let the other find the
          // beat. Pull back before the chair and eye begin to turn.
          if(flip>=1)turned=true
          const grip=cupOver>0?smooth((time-cupOver+.236)/.236)*(1-smooth((time-cupOver-.784)/.278)):0
          people.table(t,flip,wood,silver,retire?Math.max(0,time-retire):0,grip)
          if(retire&&exit>=.997){endActivity(done);return}
          if(t<1.391||retire)return
          reach(left.x,left.y,left.z,.196,woodBeat)
          reach(right.x,right.y,right.z,.157,cupBeat)
          action=woodBeat
       }
    }
    startActivity(act)
 }
 return {find,atTable,kit}
}
