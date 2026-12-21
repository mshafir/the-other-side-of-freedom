
// The stones and shelter belong to the town. These parts turn together.
// Wound length, lift, the angle of the crank and the hand all use the same
// fraction. A short pull advances one tooth, a long one keeps taking up rope.
const wellWorks=(()=>{
 const old=seed
 seed=9124
 const waterLine=.482,axleY=1.789,throwR=.279,turn=6.61
 const iron=new T.MeshStandardMaterial({color:0x5e544b,roughness:.422,metalness:.617})
 const oak=paintedPlank(0xc69868),wear=paintedPlank(0x9f6841),hoop=paintedPlank(0x855f3d)
 const cord=new T.MeshStandardMaterial({color:0xc8ab76,map:texture('rough_linenDiffuse'),roughness:.738})
 const kit=new T.Group()
 function part(root,id,...p){
    const o=groupAt(root,...p);o.name=id;return o
 }
 function band(root,x,y,z,r,h,m=iron){
    const o=bit(root,coinShape,m,x,y,z,r,h,r)
    o.rotation.z=HALF;return o
 }
 const spindle=part(kit,'barrel',0,axleY,0)
 band(spindle,0,0,0,.112,2.421,wear)
 for(let side of [-1,1]){
    for(let d of [.31,.755,1.039])band(spindle,d*side,0,0,.118,.039)
    band(spindle,1.195*side,0,0,.122,.049)
    band(spindle,1.223*side,0,0,.043,.058)
    // Notched timber blocks clamped to the uprights.
    bit(kit,cube,hoop,.918*side,axleY-.137,0,.239,.112,.337)
    for(let end of [-1,1]){
       bit(kit,cube,iron,.918*side,axleY-.024,end*.134,.11,.219,.027)
       bit(kit,cube,iron,.918*side,axleY-.111,end*.174,.041,.04,.012)
       threadLine(kit,.889*side,2.426,end*.04,.899*side,2.869,end*.929,.046,wear)
    }
 }
 // Hemp coil on the windlass. Highlight and shadow strands at each turn.
 for(let t=0;t<14;t++){
    let a=-.196+.0235*t
    const turns=new T.TorusGeometry(.123,.0134,7,39)
    bit(spindle,turns,cord,a,0,0,1,1,1).rotation.y=HALF
 }
 bit(spindle,cube,oak,1.224,-throwR*.45,0,.097,throwR+.175,.096)
 band(spindle,1.286,0,0,.034,.048)
 band(spindle,1.418,-throwR,0,.016,.379)
 band(spindle,1.42,-throwR,0,.019,.246,oak)
 for(let r of [1.283,1.559]){
   band(spindle,r,-throwR,0,.033,.026)
   band(spindle,r,-throwR,0,.037,.009,wear)
 }
 const cable=bit(kit,coinShape,cord,0,0,.118,.013,1,.013)
 cable.name='fall'
 const pail=part(kit,'pail',0,0,.118)
 const tub=part(pail,'cupboard',0,-.299,0)
 const base=.139,top=.182,brim=.301
 const staves=16
 for(let k=0;k<staves;k++){
    const a=k*tau/staves
    const stave=new T.LatheGeometry([[0,-brim],[base,-brim],[top,.0012*cos(7*k)],[top-.017,.0012*cos(7*k)],
       [base-.017,-brim+.016],[0,-brim+.016]].map(p=>new T.Vector2(...p)),2,a,tau/staves-.004)
    const uv=stave.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setX(i,.148*uv.getX(i)+k*.223)
    bit(tub,stave,[hoop,wear,oak,wear][k%4],0,0,0,1,1,1)
 }
 for(let f of [.059,.25,.791,.93]){
    const r=top-(top-base)*f+.005
    bit(tub,vessel([[r-.01,0],[r-.002,0],[r,.019],[r-.013,.019]],32),iron,0,-f*brim-.01,0,1,1,1)
 }
 for(let side of [-1,1]){
    bit(tub,cube,iron,0,-.12,side*.164,.034,.275,.009).rotation.x=side*.142
    band(tub,0,-.007,side*.179,.015,.053)
 }
 spoolCable(pail,[[0,-.304,-.181],[0,-.067,-.169],[0,-.019,-.094],[0,-.018,0],[0,-.019,.094],[0,-.067,.169],[0,-.304,.181]],.009,iron,31)
 bit(pail,new T.TorusGeometry(.025,.007,6,21),iron,0,0,0,1,1,1)
 const liquid=new T.MeshStandardMaterial({roughness:.136,metalness:.293,color:0x648582,transparent:true,opacity:.754})
 const surface=bit(tub,coinShape,drinkingWater(true),0,-.026,0,.16,.003,.16)
 surface.castShadow=false
 surface.name='liquid'
 const wellSurface=bit(kit,coinShape,new T.ShaderMaterial({
    uniforms:{seconds:windClock,stir:{value:0},under:{value:0}},
    vertexShader:`
     varying vec3 local,eyeVector;
     void main(){local=position;vec4 p=modelMatrix*vec4(position,1.);
       eyeVector=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`
     varying vec3 local,eyeVector;
     uniform float seconds,stir,under;
     void main(){
       vec2 p=local.xz;float r=length(p),t=seconds;
       vec2 eye=normalize(eyeVector).xz;
       p.x+=.02*sin(p.y*25.+.461*t)+.07*sin(13.*p.y-7.*p.x+.27*t);
       p.y+=.03*sin(7.*p.x+1.24*t)+.017*cos(16.*p.y+19.*p.x+1.33*t);
       float wave=sin(27.*p.x+14.*p.y+t*2.)+.6*sin(14.*p.y-19.*p.x-t*1.74);
       float ring=sin(49.*length(p-vec2(.0,.22))-t*11.+wave*.317)*stir;
       float glint=abs(eye.x*1.66+p.x*.882+.031*wave+.107*ring);
       float shine=1.-smoothstep(.016,.11,abs(glint-.537));
       vec3 sky=vec3(.328,.469,.55);
       vec3 water=vec3(.014,.033,.031)+sky*(.031+.006*wave+.014*ring);
       water+=sky*(.071*shine+.344*pow(clamp(.292*wave+.486*ring+.062,0.,1.),7.));
       water*=1.-.776*smoothstep(.337,.896,r);
       // Reflect the shaded side of the curb and the upright carrying
       // the windlass. A passing ripple breaks up the straight outline.
       float upright=1.-smoothstep(.031,.116,abs(abs(p.x-.377*eye.x)-.514+.028*ring));
       float timber=1.-smoothstep(.039,.083,abs(p.y-.49*eye.y+.011*wave+.033*ring));
       water=mix(water,vec3(.009,.008,.005),.51*max(upright,timber));
       gl_FragColor=vec4(water,.89-.536*under+.086*ring);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`,transparent:true,depthWrite:false
 }),0,waterLine,0,.85,.01,.85)
 wellSurface.name='mirror'
 wellSurface.castShadow=false
 for(const group of [tub,spindle])for(const m of [iron,hoop,wear,oak,cord]){
    joinByMaterial(group,m)
 }
 const mug=part(kit,'dipper',.43,.947,.756)
 const fresh=potteryCup(mug)
 fresh.name='clear'
 fresh.visible=false
 const arms=groupAt(S),grip=groupAt(arms),sleeve=makeFist(grip,'unclasp')
 // Lift above the staves, enter from the open side of the iron bow,
 // then come up full on the far side of its crown. A straight line from
 // the stones to the water would catch the lip on the rim of the pail.
 const v=(...p)=>new V(...p)
 const approaching=new T.CubicBezierCurve3(v(.43,.947,.756),v(.438,1.324,.729),v(.334,1.316,.126),v(.096,1.299,.12))
 const leaving=new T.CubicBezierCurve3(v(.042,1.304,.12),v(.389,1.306,.12),v(.455,1.342,.437),v(.462,1.345,.701))
 const handle=v(.152,.108,0),handAim=v(),atLip=v(),pullBack=v(),armTarget=v(),worldAxis=new T.Quaternion()
 const held=new T.Group(),tiltRoll=new T.Euler()
 function drawPot(w,lift,carry){
    const cup=w.cup
    const rise=smooth((lift-.677)/.617)
    const toWater=smooth((lift-1.294)/.284)
    const out=smooth((lift-1.702)/.291)
    const draw=smooth((lift-1.993)/.362)
    const tips=smooth((lift-1.279)/.229)-smooth((lift-1.702)/.266)
    const drink=carry?0:smooth((lift-2.341)/.427)-smooth((lift-3.023)/.436)
    const down=carry?0:smooth((lift-3.457)/.369)
    const take=carry?smooth((lift-2.261)/.331):0
    approaching.getPoint(rise,cup.position)
    cup.position.lerp(atLip.set(.057,1.073,.12),toWater)
    if(lift>1.702)cup.position.lerp(atLip.set(.042,1.304,.12),out)
    if(lift>1.993)leaving.getPoint(draw,cup.position)
    cup.rotation.set(0,.211*(1-rise+down)+.094*draw*(1-down),.634*tips)
    if(drink>0){
       // Bring the near rim just below the eye, leaving a view of
       // the well over the cup as Boston takes a second to drink.
       worldAxis.setFromEuler(tiltRoll.set(.615,.157,0,'YXZ'))
       atLip.set(.001,.18,.074).applyQuaternion(worldAxis)
       pullBack.set(.011,-.116,-.159).applyQuaternion(C.quaternion).add(C.position).sub(arms.position).sub(atLip)
       cup.position.lerp(pullBack,drink)
       cup.quaternion.slerp(worldAxis,drink)
    }
    if(down>0)cup.position.lerp(atLip.set(.43,.947,.756),down)
    if(take>0){
       // End on the exact position and orientation of the carried
       // pot. Convert out of the moving view only at the handoff.
       const gaze=tiltRoll.setFromQuaternion(C.quaternion,'YXZ').x
       cupInHand(held,gaze)
       worldAxis.multiplyQuaternions(C.quaternion,held.quaternion)
       pullBack.copy(held.position).applyQuaternion(C.quaternion).add(C.position).sub(arms.position)
       pullBack.sub(atLip.copy(handle).applyQuaternion(worldAxis))
       cup.position.lerp(pullBack,take)
       cup.quaternion.slerp(worldAxis,take)
    }
    const fill=smooth((lift-1.512)/.318)
    w.clear.visible=fill>0
    if(fill)levelPot(cup.quaternion,w.clear,.156*fill-.057*smooth((lift-2.722)/.344),.041*cos(19*lift))
    const touch=smooth((lift-.389)/.258),release=carry?0:smooth((lift-3.816)/.332)
    const free=1-touch+release
    handAim.copy(handle).applyQuaternion(cup.quaternion).add(cup.position)
    handAim.z+=.358*free
    handAim.y-=.143*free
    handAim.x+=.106*free
    grip.position.copy(handAim)
    grip.quaternion.copy(cup.quaternion)
    grip.userData.release(1-smooth((lift-.531)/.165)+(carry?0:smooth((lift-3.765)/.192)))
    grip.visible=lift>.477&&release<.998
    if(take>0){
       armTarget.set(.363,-.452,-.174).applyQuaternion(C.quaternion).add(C.position).sub(arms.position)
    }else armTarget.set(.796-.273*tips,1.396-.125*tips,1.081-.372*tips)
    propHand(grip,sleeve,armTarget,.461)
    return drink
 }
 const beads=Array.from({length:28},()=>bit(arms,knobShape,liquid,0,0,0,.005,.012,.005))
 beads.forEach(p=>p.castShadow=false)
 arms.visible=false
 const units=villageWells.map(([u,v],id)=>{
    const y=height(u,v),body=kit.clone()
    const get=name=>body.getObjectByName(name)
    const m={id,u,v,y,body,cup:get('dipper'),clear:get('clear'),pail:get('pail'),barrel:get('barrel'),line:get('fall'),tub:get('cupboard'),water:get('liquid'),mirror:get('mirror')}
    body.position.set(u,y,v)
    m.mirror.material=wellSurface.material.clone()
    m.mirror.material.uniforms.seconds=windClock
    m.mirror.material.uniforms.stir.value=0
    S.add(body)
    m.shadow=softSpot(body,0,.118,.68,.556,waterLine+.007,.553)
    body.visible=false
    reset(m)
    movingShadows(body)
    return m
 })
 seed=old
 function reset(w){
    w.cup.position.set(.43,.947,.756)
    w.cup.rotation.set(0,.211,0)
    w.clear.visible=false
    setTurn(w,0,0,0)
 }
 function setTurn(w,f,slag,shake){
    const y=.742+.807*f
    const tilt=sin(2*PI*f)*.1*shake
    w.barrel.rotation.x=-turn*f
    w.pail.position.set(.038-.029*f,y,.12+tilt*.14)
    w.pail.rotation.set(tilt,shake*.063*sin(14*f),shake*.065*cos(17*f))
    w.tub.rotation.z=-.743*(1-smooth(f*4))
    w.water.rotation.z=-w.tub.rotation.z+sin(9.2*time)*.048*shake
    w.water.rotation.x=cos(6.12*time)*.038*shake
    w.water.visible=f>.236
    w.line.position.set(w.pail.position.x,(axleY+y)*.5,.122)
    w.line.scale.y=axleY-y
    w.shadow.material.opacity=.512-.314*f
    w.mirror.material.uniforms.stir.value=slag
 }
 function wrist(pose,angles,elbow){
    grip.position.copy(pose)
    grip.rotation.set(...angles)
    propHand(grip,sleeve,elbow,.461)
 }
 function viewer(w){
    const first=C.position.clone(),q=C.quaternion.clone(),frame=new T.Matrix4(),turn=new T.Quaternion(),here=new V(w.u,w.y,w.v)
    return (eye,at,t)=>{
       eye.add(here);at.add(here)
       C.position.lerpVectors(first,eye,t)
       C.quaternion.slerpQuaternions(q,turn.setFromRotationMatrix(frame.lookAt(eye,at,up)),t)
       C.updateMatrixWorld(true)
    }
 }
 function scoop(w){
    if(activity||phase||room||inSaddle())return
    const lens=viewer(w)
    const carry=!waterCup&&!helped
    const a={
       kind:'windlass',from:[x,z,yaw,pitch],hand:new T.Vector2(),table:true,low:crouch,streetAt:true,
       hint:'Hold E or the mouse on the crank to draw water. Short pulls work too. Space steps away.',
       onAim(){},
       useKey(){if(!this.up)this.pulse=Math.max(.375,this.pulse)},
       t:0,f:0,speed:0,pulse:.395,tooth:0,stir:0,
       onStart(){
          if(w.fall){
             this.f=w.fall.f;this.tooth=Math.floor(this.f*8.01)
             w.fall=null
          }
          arms.position.set(w.u,w.y,w.v);arms.visible=true;grip.visible=false
          for(let drop of beads)drop.visible=false
          document.body.classList.add('atbench')
          $('finger').hidden=true
          w.cup.visible=true
       },
       onEnd(){
          arms.visible=false
          reset(w)
          if(this.f>.005)w.fall={start:time,high:this.f,f:this.f,seconds:.23+1.127*Math.sqrt(this.f)}
       },
       tick(dt){
          action=()=>this.useKey()
          const down=!!(keys.KeyE||holding),t=this.t
          if(t>.477&&!this.up){
            const pull=down||this.pulse>0
            this.pulse=Math.max(0,this.pulse-dt)
            this.speed+=(+pull-this.speed)*Math.min(1,dt*11)
            this.f=Math.min(1,this.f+dt*this.speed*.649)
            const tooth=Math.floor(this.f*8.01)
            if(tooth!==this.tooth){
              cue(tooth%3?'thunk':'creak',tooth%3?.072:.189,.32,1.4-.071*tooth)
              if(!this.tooth)cue('splash2',.16,-.379,1.21)
              this.tooth=tooth
            }
            if(!this.once&&t>3.8&&!pull&&this.speed<.17&&!listening()){
              this.once=true
              if(!journey.comments.wdTurn){journey.comments.wdTurn=true;converse('wdTurn')}
            }
            if(this.f===1){
               this.up=t
               cue('latch',.18,.18,.792)
               cue('drip3',.136,-.29,1.126,.338)
            }
          }
          const lift=this.up?t-this.up:-1
          this.stir+=(Math.max(this.speed,this.up?.21:0)-this.stir)*Math.min(1,dt*4)
          if(this.up)this.speed*=1-Math.min(1,dt*8.2)
          setTurn(w,this.f,this.stir,this.speed)
          const side=smooth((lift-.134)/.683)
          const ending=smooth((lift-(carry?2.26:3.932))/(carry?.45:.545))
          const s=smooth(t/.561)*(1-ending)
          const lean=prefs.still?0:smooth((lift-.921)/.545)-smooth((lift-1.963)/.423)
          const close=new V(.438-.136*lean,1.904-.167*lean,.934-.198*lean),aim=new V(.223-.095*lean,1.224,.408-.178*lean)
          const shrink=Math.max(0,1.32/C.aspect-1)
          const eye=new V(1.732+shrink*.56,1.981+.19*shrink,.517+shrink*.29).lerp(close,side)
          if(!prefs.still)eye.y+=sin(this.f*turn)*.027
          lens(eye,new V(1.24,1.681,.004).lerp(aim,side),s)
          const y=cos(turn*this.f),z=sin(turn*this.f)
          const crank=new V(1.448,axleY-throwR*y,throwR*z)
          const here=1-smooth((t-.207)/.282)+smooth((lift-.062)/.318)
          crank.addScaledVector(new V(.259,-.142,.397),here)
          if(side<.61){
             grip.visible=s>.25&&here<.925
             grip.userData.release(1-smooth((t-.349)/.158)+smooth((lift+.026)/.155))
             wrist(crank,[.173-.351*y,.037,-HALF],new V(1.992,1.472,.432))
          }else{
             const drink=drawPot(w,lift,carry)
             if(!this.filled&&lift>1.528){
                this.filled=true;cue('splash0',.173,-.137,1.326);cue('drip1',.176,.217,1.174,.416)
             }
             if(!this.sipped&&drink>.77){
                this.sipped=true;cue('drip3',.136,0,.756)
             }
          }
          for(let i=0;i<beads.length;i++){
            const o=beads[i],p=(time*1.476+i*.823)%1,a=61*i*.368
            o.visible=this.f>.39&&lift<1.53&&i<28*(lift>0?1-smooth(lift*.79):1)
            if(!o.visible)continue
            o.position.set(.022+sin(a)*.147,w.pail.position.y-.575-(w.pail.position.y-1.036)*p*p,.12+cos(a)*.147)
            o.scale.y=.005+.018*p
          }
          if(lift>=(carry?2.717:4.488)){
             if(carry){liftCup();gaolView.taken-=.34;stateNote('A cup of water')}
             if(!carry&&!listening()&&!journey.comments.wdDry){
                journey.comments.wdDry=true;converse(w.id===1?'wdDry':'wdEarly')
             }
             endActivity(true)
          }
       }
    }
    const key=!!keys.KeyE,button=holding
    startActivity(a)
    if(activity===a){keys.KeyE=key;holding=button}
 }
 function update(dt){
    for(const w of units){
       const d=dist(w.u,w.v)
       w.body.visible=!room&&d<97
       if(!w.body.visible||activity?.kind==='windlass'&&w.u===arms.position.x&&w.v===arms.position.z)continue
       if(w.fall){
          const r=w.fall,a=(time-r.start)/r.seconds
          const f=r.f=r.high*(1-smooth(a))
          const shake=r.high*smooth(a*6)*(1-smooth((a-.77)/.68))
          if(a>=1.46)w.fall=null
          else if(a>=.69&&!r.splashed&&d<7){
             r.splashed=true
             cue('splash2',.078*shake,-.13,.926)
          }
          setTurn(w,f,shake*.678,shake)
       }
       w.cup.visible=!waterCup&&(!helped||w.id!==1)
       if(activity?.kind==='buckets'&&w.id===0){
          w.fire=true
          setTurn(w,.413-.413*cos(time*2.33),.768,.76)
       }else if(w.fire){
          w.fall=null
          reset(w);w.fire=false
       }else if(d<2.94&&!inSaddle()&&!activity&&!phase&&!rowTask&&!transition){
          const begin=()=>scoop(w)
          if(w.cup.visible)reach(w.u+.43,w.y+1.051,w.v+.756,.369,begin)
          reach(w.u+1.366,w.y+1.427,w.v,.385,begin)
          reach(w.u,w.y+.633,w.v+.147,.445,begin)
       }
    }
 }
 return {update,units,viewer,waterLine}
})()

