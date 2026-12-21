
// A lost leather bucket. Its handle is below the ripples but above the stone
// it has snagged on. A metal hook hangs from the loose end of a hemp line.
// Some people will find it with no help from Giles or Hannah.
const secondSun=(()=>{
 const w=wellWorks.units[0]
 const {u,v,y}=w
 const base=new V(u,y,v)
 const root=groupAt(S,u,y,v)
 const old=seed
 seed=264
 const bucket=firePail(4)
 bucket.water.visible=false
 root.add(bucket)
 const hitch=new V(-.301,.452,.414)
 const rope=new T.MeshStandardMaterial({map:texture('rough_linenDiffuse'),color:0xcdab77,roughness:.773})
 const iron=new T.MeshStandardMaterial({color:0xae9373,metalness:.546,roughness:.488})
 const hook=groupAt(root),rig=groupAt(root)
 const coil=groupAt(root,-.466,.968,.768)
 for(let k=0;k<7;k++){
   const r=.081+.018*cos(6.2*k)+k*.006
   const o=bit(coil,new T.TorusGeometry(r,.007,5,34),rope,k*.003,.012*k,.005*sin(k*2),.931,.882,1)
   o.rotation.set(1.592+.041*sin(k*1.55),.125,.039*k)
 }
 // The pale line sits against the dark surface when viewed from the street.
 spoolCable(coil,[[.091,.064,.047],[.143,.028,.092],[.202,.014,.098],[.247,.009,.017],[.259,.013,-.058]],.007,rope,19)
 joinByMaterial(coil,rope)
 const low=new V(-.214,.981,.711)
 spoolCable(hook,[[0,.219,.056],[0,.114,.056],[0,.019,.049],[0,.0,.002],
   [0,.023,-.056],[0,.079,-.082]],.011,iron,24)
 bit(hook,new T.TorusGeometry(.031,.009,9,26),iron,0,.237,.056,1,1,1).rotation.y=HALF
 threadLine(hook,0,.079,-.082,0,.111,-.076,.007,iron)
 for(let i=0;i<4;i++)bit(hook,coinShape,iron,0,.171+.01*i,.056,.014,.005,.014)
 joinByMaterial(hook,iron)
 const fall=bit(rig,coinShape,rope,0,1,0,.007,1,.007)
 const line=groupAt(rig),cuff=makeFist(line)
 for(let i=0;i<3;i++)bit(line,new T.TorusGeometry(.0091,.004,5,18),rope,0,.049+i*.005,0,1,.911,1).rotation.x=HALF
 const tip=bit(rig,coinShape,rope,0,0,0,.008,1,.008)
 const sunken=softSpot(root,0,.01,.235,.256,.493,.762)
 const brass=new T.MeshStandardMaterial({color:0xc8bb97,roughness:.263,metalness:.412})
 spoolCable(bucket,[[-.082,-.021,.001],[-.04,-.006,.001],[.001,.007,0],[.052,-.003,.001],[.084,-.018,.001]],.014,brass)
 const droplets=Array.from({length:26},()=>bit(rig,knobShape,new T.MeshStandardMaterial({color:0x98bbc4,roughness:.1,transparent:true,opacity:.59}),0,0,0,.005,.011,.005))
 const onArm=groupAt(C),right=groupAt(onArm)
 const sleeve=makeFist(right)
 const known=groupAt(onArm)
 const facePail=firePail(4);facePail.water.visible=false
 known.add(facePail)
 const g=streetHands.find(p=>p.key==='hannah')
 const homePail=firePail(4);homePail.water.visible=false
 homePail.position.set(-.286,.091,.021)
 homePail.rotation.set(-.042,.421,-.317)
 g.load.add(homePail)
 onArm.visible=homePail.visible=root.visible=rig.visible=false
 seed=old
 movingShadows(rig,hook,coil)
 function reset(){
    bucket.position.copy(hitch)
    bucket.rotation.set(-.183,.069,.344)
    hook.position.copy(low)
    hook.rotation.set(-HALF,-.72,.18)
    sunken.visible=rig.visible=false
    w.mirror.material.uniforms.stir.value=0
 }
 reset()
 function lineTo(o,a,b){
   const span=b.clone().sub(a)
   o.position.lerpVectors(a,b,.5)
   o.scale.y=span.length()
   o.quaternion.setFromUnitVectors(up,span.normalize())
 }
 function showBucket(n,r=0,give=0){
    onArm.visible=true
    const m=prefs.still?0:sin(moveTime)*.018
    const p=Math.min(.31,C.aspect*.213)
    onArm.position.set(p*(1-n)+Math.min(C.aspect*.217,.242)*n-give*.221,-.233+.42*n+m*(1-n)-.084*give,-.475-.143*n-.341*give)
    onArm.rotation.set(-.208+.221*n,.096*(1-n),.056+.047*sin(time*1.84)*(1-n))
    right.position.set(.007,.012,0)
    right.rotation.set(-.266,.766,-1.47)
    propHand(right,sleeve,new V(.437,-.429,.41))
    right.position.x+=.041*sin(r)
    facePail.rotation.set(.054+.03*sin(time*1.33),r+.1*(1-n),.073*sin(moveTime)*(1-n))
 }
 function drawHook(){
    if(room||activity||phase||inSaddle())return
    const lens=wellWorks.viewer(w)
    const a={
       kind:'ironHook',table:true,streetAt:true,hand:new T.Vector2(.18,-.14),
       from:[x,z,yaw,pitch],low:crouch,
       hint(){return this.got?'A painted sun. Try the people who handled the buckets.':
        'Move over the pale handle with the mouse or W A S D. Hold E or click and hold to sink the hook. Let go to lift it.'},
       end:new V(.193,.728,.483),vel:new V(),goal:new V(.193,.728,.483),
       pull:0,tries:0,stir:0,soundAt:0,release:true,
       onStart(){
          rig.visible=sunken.visible=true
          hook.rotation.set(0,0,0)
          this.button=false
          document.body.classList.add('atbench')
          $('finger').hidden=true
          const c=journey.comments
          if(!c.wdStart){c.wdStart=true;converse('wdStart')}
       },
       onEnd(){
          reset()
          if(this.got){journey.comments.sunRetrieved=true;stateNote('A painted sun')}
       },
       onAim(){
          if(this.t<.389||this.got)return
          const dir=new V(this.hand.x,this.hand.y,.5).unproject(C).sub(C.position)
          const p=C.position.clone().addScaledVector(dir,(w.y+.456-C.position.y)/Math.min(-.151,dir.y)).sub(base)
          this.goal.x=clamp(p.x,-.522,.52)
          this.goal.z=clamp(p.z,.163,.639)
       },
       useKey(){
          if(this.t<.31||this.got)return
          this.button=true
          this.release=false
          this.pull=Math.max(.394,this.pull)
       },
       tick(dt){
          const a=this,t=a.t
          const h=a.goal,p=a.end,vel=a.vel
          const age=a.got?t-a.got:0
          const lensIn=smooth(t/.621)*(1-smooth((age-2.08)/.511))
          const rate=.527
          const wide=Math.max(0,.911/C.aspect-1)
          const proud=smooth((age-.486)/.796)
          const eye=new V(-.06,1.765+wide*.697,.726).lerp(new V(-.167,1.765+wide*.32,1.351),proud)
          const at=new V(-.066,.475,.352).lerp(new V(-.12,1.166,.486),proud)
          lens(eye,at,lensIn)
          action=()=>a.useKey()
          const hold=(a.button&&(keys.KeyE||holding||a.pull>0))
          a.pull=Math.max(0,a.pull-dt)
          const down=!!hold
          if(!a.got){
             const dx=+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)
             const dz=+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp)
             const pace=(keys.ShiftLeft?.229:rate)*dt
             h.x=clamp(h.x+pace*dx,-.521,.521)
             h.z=clamp(h.z+pace*dz,.163,Math.min(.643,Math.sqrt(.436-h.x*h.x)))
             h.y=down?.369:.69
             const before=p.y
             // A little inertia makes the moving shadow useful for judging a drop.
             let n=Math.ceil(Math.max(dt,.001)/.012),s=dt/n
             while(n--){
                vel.addScaledVector(h.clone().sub(p),137*s).multiplyScalar(Math.exp(-s*13.39))
                p.addScaledVector(vel,s)
             }
             const span=Math.hypot(p.x-hitch.x,(p.z-hitch.z)*1.223)
             if(down&&p.y<.428){
                a.touched=true
                if(span<.122){
                   a.caught=true
                   if(span<.107&&a.soundAt<t){
                      cue('iron',.091,-.24,1.792);a.soundAt=t+.934
                   }
                }else if(span>.205)a.caught=false
             }
             if((p.y<.482)!==(before<.482)){
                a.stir=1
                cue(p.y<.482?'splash1':'drip1',.177,p.x,1.317)
             }
             if(!down&&a.touched&&p.y>.437){
                a.touched=a.button=false
                if(a.caught&&span<.202){
                  a.got=t;a.fromEnd=p.clone();journey.comments.sunRetrieved=true
                  cue('creak',.206,-.26,.968)
                  cue('splash4',.177,.126,1.281,.294)
                  if(!listening())converse('wdHold')
                  converse('wdSun')
                }else{
                  a.tries++
                  a.caught=false
                  if(!listening()){
                    const lines=['wdMiss','wdMiss2',p.z<hitch.z-.077?'wdOver':'wdReady']
                    const id=lines[(a.tries-1)%3]
                    if(!journey.comments[id]){converse(id);journey.comments[id]=true}
                  }
                }
             }
             if(a.tries>1&&down&&span<.156)h.lerp(hitch,.067).setY(.369)
             if(!a.said&&!listening()&&a.tries&&span<.106&&t>5&&!down&&abs(vel.x)+abs(vel.z)<.202){
               a.said=true;converse('wdEasy')
             }
          }
          if(a.got){
             const up=smooth(age/1.207)
             p.lerpVectors(a.fromEnd,new V(-.127,1.431,.569),up)
             bucket.position.copy(p).add(new V(.009,.016,.006))
             bucket.rotation.set(.11*sin(age*5)-.072,.147*(1-up),.341*(1-up)+.076*sin(age*7))
          }else{
             bucket.rotation.z=.344+sin(time*5)*.039*a.stir
             bucket.position.y=hitch.y+.014*sin(time*4.31)*a.stir
          }
          // A ring in the water, the bright underside of the bail and the
          // clink of iron are the only aids until the player asks for H.
          a.stir*=Math.max(0,1-dt*2.95)
          w.mirror.material.uniforms.stir.value=a.stir
          sunken.position.x=p.x+.006;sunken.position.z=p.z+.018
          sunken.material.opacity=.68-.49*smooth((p.y-.474)*4.2)
          hook.position.lerpVectors(low,p,smooth(t/.661))
          hook.rotation.x=-HALF*(1-smooth(t/.676))+vel.z*.077
          hook.rotation.z=-vel.x*(1-proud)*.152
          hook.rotation.y=.046*sin(time*2.43)
          const top=new V(0,.254,.052).applyQuaternion(hook.quaternion).add(hook.position)
          line.position.set(a.got?p.x+.056:h.x+.27,Math.max(top.y+.051,1.126+.212*proud),a.got?p.z+.06:h.z+.131)
          line.rotation.set(.109,.037,-.207)
          lineTo(fall,line.position,top)
          lineTo(tip,line.position,new V(line.position.x-.021,line.position.y+.132,line.position.z+.009))
          propHand(line,cuff,new V(.628,1.441,.935))
          for(let j=0;j<droplets.length;j++){
             const drop=droplets[j],q=(age*1.636+23.167*j)%1,r=j*3.68
             drop.visible=!!(a.got&&age>.573&&age<2.187&&j<29*(1-smooth((age-1.36)*1.427)))
             if(!drop.visible)continue
             drop.position.set(p.x+sin(r)*.124,p.y-.404-(p.y-.881)*q*q,p.z+cos(r)*.126)
             drop.scale.y=.005+.023*q
          }
          if(age>2.577)endActivity(true)
       }
    }
    startActivity(a)
 }


 function count(g){
    const c=journey.comments
    const a={
       kind:'sunRays',table:true,streetAt:true,hand:new T.Vector2(),from:[x,z,yaw,pitch],low:crouch,
       heading:0,desired:0,
       hint:'Turn the bucket with E, the mouse or A and D. Look at the two painted suns.',
       onStart(){
          document.body.classList.add('atbench')
          $('finger').hidden=true
          c.wdPoint=true
          sayHere(g,'wdPoint','wdPlace','wdMine','wdSame','wdPaint')
       },
       onAim(){if(!this.flipping&&!this.turned)this.desired=clamp(abs(this.hand.x)*1.362)*PI},
       useKey(){if(!this.turned){this.flipping=true;this.desired=this.heading<-.046?-PI:PI}},
       onEnd(){
          onArm.visible=false
          g.gaze=time+1.236
          if(this.turned&&!c.sunReturned)c.sunReturned=true
          if(!this.turned&&listening()&&currentTalker===g)hush()
       },
       tick(dt){
          g.gaze=time+.81
          if(!this.turned){
             if(!this.flipping){
               const slide=+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)
               this.desired=clamp(this.desired+slide*dt*3.493,-PI,PI)
             }
             this.heading+=clamp(this.desired-this.heading,-4.231*dt,4.231*dt)
             if(abs(this.heading)>2.829){
                this.turned=this.t
                cue('creak',.09,-.314,1.29)
                converse('wdFifteen','wdLast','wdDid','wdNo')
                c.sunReturned=true
             }else if(!this.first&&!listening()){
                this.first=true;converse('wdThumb','wdLittle')
             }
          }else{
             this.heading+=(Math.sign(this.heading)*PI-this.heading)*clamp(dt*3.28)
             if(!listening()&&!this.pass){
                this.pass=this.t
                cue('creak',.13,.326,.862,.214)
             }
          }
          const take=this.pass?smooth((this.t-this.pass)/.713):0
          action=()=>this.useKey()
          showBucket(smooth(this.t/.639),this.heading,take)
          if(take===1)endActivity(true)
       }
    }
    startActivity(a)
 }
 function atMarket(g){
    if(!journey.brigade||activity||phase||room||inSaddle())return false
    const c=journey.comments
    if(g.key==='giles'){
       if(c.sunReturned){
          if(!c.wdLastG)return passRemark(g,['wdLastG','wdLastK','wdLastG2'])
       }else if(c.sunRetrieved){
          if(!c.wdFound){c.wdBack=true;return passRemark(g,['wdFound','wdSeen','wdTruth','wdBack'])}
          if(!c.wdBack)return passRemark(g,['wdBack'])
       }else if(!c.coalLost){
          return passRemark(g,['coalLost','wdOld','wdMore','wdMore2','wdLook'])
       }else if(!c.wdLook)return passRemark(g,['wdLook'])
    }else if(g.key==='hannah'){
       if(c.sunReturned){
          if(c.wdLastG&&!c.wdGrin)return passRemark(g,['wdGrin'])
       }else if(c.sunRetrieved){
          count(g)
          return true
       }else if(!c.wdHelp&&(c.coalLost||c.coalGood||journey.brigade.day!==journey.day)){
          return passRemark(g,['wdHelp'])
       }
    }else if(g.key==='perry'&&c.sunRetrieved&&!c.sunReturned&&!c.wdCarry)return passRemark(g,['wdCarry'])
    return false
 }
 function update(){
    const c=journey.comments
    w.mirror.material.uniforms.under.value=journey.brigade&&(!c.sunRetrieved||activity?.kind==='ironHook')?1:0
    homePail.visible=!!(c.sunReturned&&activity?.kind!=='sunRays'&&!phase)
    if(activity?.kind!=='sunRays')onArm.visible=false
    const active=activity?.kind==='ironHook'
    root.visible=!!(!room&&journey.brigade&&(!c.sunRetrieved||active)&&dist(u,v)<27)
    if(!journey.brigade||room||phase||activity||rowTask||inSaddle())return
    if(!c.sunRetrieved&&dist(u,v)<2.991){
       reach(u+low.x,y+low.y,v+low.z,.269,drawHook)
       reach(u-.46,y+1.025,v+.77,.357,drawHook)
       reach(u+hitch.x,y+hitch.y,v+hitch.z,.196,drawHook)
    }
    if(c.sunRetrieved&&!c.sunReturned&&dist(127,59)<25&&!waterCup&&!journey.appleInHand&&!glassUp&&!transition){
       showBucket(0)
       staff.visible=false
    }
 }
 return {update,atMarket,hitch,hook,homePail}
})()

