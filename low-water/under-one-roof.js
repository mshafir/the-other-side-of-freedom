
// The brother will swear to an entry. His sister will swear to what she
// actually saw. They don't need to meet Boston in any particular order.
function winterQuarters(s){
 if(!s.billets){
    s.billets=true
    caseSpeech(s.heardTwelve?'stileOff':null,'stileStraw','stileBoot','stileDad','stileHoles')
 }else if(!s.ribbon){
    s.ribbon=true
    caseSpeech('stileSoldier','stileRun','stileDid','stileNo','stileFather','stileShe')
 }
}
function talkToPhoebe(){
 const s=silverStory()
 if(s.done){
    if(!s.heardBack){
       s.heardBack=true
       caseSpeech(s.where==='phoebe'?'silEnjoy':'silAfter','silRiver','silBowl')
    }else if(!s.river)houseOnce('silRiver','silBowl')
    else caseSpeech('silQuiet','silStay')
 }else if(s.where==='pocket'){
    s.where='phoebe'
    caseSpeech('silGive','silAnswer','silPromise')
 }else if(s.where==='phoebe'){
    if(!s.regret){s.regret=true;caseSpeech('silQuiet','silStay')}
    else caseSpeech('silLeave')
 }else if(s.where==='case'){
    caseSpeech('silPress')
 }else if(s.tested&&s.pried<1){
    if(!s.spoon){caseSpeech('silTap','silTest');s.spoon=true}
    else caseSpeech('silDoor')
 }else if(s.glass===-1){
    houseOnce('stileStair')
 }else if(s.glass===2){
    caseSpeech('silBend','stileHorse','stileBlue')
 }else if(s.glass===1){
    if(!s.seenMirror){caseSpeech(s.empty?'stileWelcome':'stileHad','stileTable');s.seenMirror=true}
    else caseSpeech('stileTable')
 }else if(!s.phoebe){
    s.phoebe=true
    if(s.empty){
       caseSpeech('stileMemory','stilePale','stileHorse','stileBlue','stileKitchen')
    }else if(s.philip){
       caseSpeech('stileAt','stileSold','stileStrange','stileLent','stileShut',
           'stileWho','stileMemory','stilePale','stileHead','stileBehind','stileHinge')
    }else caseSpeech('stileOwn','stileWrong','stileWho','stileMemory','stilePale','stileHead','stileBehind','stileHinge')
 }else if(!s.billets||!s.ribbon){
    winterQuarters(s)
 }else if(!s.dog){
    s.dog=true;caseSpeech('stileHorse','stileBlue','stileWhy','stileName','stileYap')
 }else if(s.empty)caseSpeech('stileStair','stileKitchen')
 else if(indoor.lock.open)caseSpeech('stileThrough')
 else caseSpeech('stileGap')
}
function familyInTheHouse(scene,glass,stock){
 const model='maggie',h=1.652
 const group=groupAt(scene,4.279,caseExtent.up,.469)
 const gear=movementRig(model,h,true)
 const ribbon=savedRibbon(group)
 const keepsake=keptCase(group,stock.silver)
 let holdingCase=false,received=-19,talk=0,showHand=0,attention=0,clothLift=0
 const startCase=[new V(),new V()]
 const lastHold=[new V(),new V()]
 const pinch=[new V(),new V()]
 const pace=animateFigure(group,model,{h,room:true,gear,attire:streetDress(model,'phoebe'),reflecting:true})
 const a=group.position
 const rest=new V(4.279,caseExtent.up,.469)
 const help=new V(3.241,caseExtent.up,2.364)
 const seat=new V(-3.756,0,-.879)
 function atTea(s,h,dt,act){
    a.copy(seat)
    const t=leafVisit()
    const close=x< -1.19&&h.level===1&&h.flight==null
    const talking=roleOf(voiceId)==='phoebe'&&time<until
    const sharing=act?.kind==='teatime'
    const to=sharing?.062:clamp(Math.atan2(x-a.x,z-a.z),-1.379,1.262)
    const look=close&&((!sharing&&!listening())||talking||roleOf(voiceId)==='king')
    group.rotation.y+=clamp(normTurn(clamp(to*.53,-.587,.639)-group.rotation.y),-dt*2.787,dt*2.787)
    gear.fold.value=0
    group.visible=h.level!==0
    if(!group.visible)return
    ribbon.scene.visible=keepsake.visible=false
    const lower=sharing&&act.inspect?.762:look?sharing?.315:.094:.614
    pace(gait,0,look?to-group.rotation.y:.143,talking,.403,null,voiceShape,lower)
    group.updateMatrixWorld(true)
    const showing=sharing&&['leafWhistle','leafDog','leafHere','leafBread','leafRead'].includes(voiceId)
    talk+=(Number(talking)-talk)*(1-Math.exp(-dt*7.39))
    showHand+=(Number(showing&&talking)-showHand)*(1-Math.exp(-dt*5.157))
    for(let i=0;i<2;i++){
       hand.set(i?-.231:.14,.838+.007*sin(time*2.867+i),.361+i*.023)
       if(i===1){
          hand.y+=talk*(.051+.027*cos(4.162*time))+.144*showHand
          hand.z+=.037*showHand
       }
       gear.grip(i,hand,1,.679,.201,-.272)
    }
    if(dt>0&&!act&&close&&dist(seat.x,seat.z)<2.473&&!listening()){
       reachPerson(seat.x,1.281,seat.z,.491,()=>indoor.hostess.sit())
    }
 }
 let gait=1.073,lean=0,lowerRibbon=0
 const target=new V(),hand=new V()
 function reset(s){
    lowerRibbon=0
    if(s.done&&!s.follow){a.copy(seat);group.rotation.y=0;return}
    a.copy(s.glass===2&&!s.tested&&s.where==='wall'?help:rest)
    group.rotation.y=a.x<3.36?.88:-1.112
    lean=0
    holdingCase=false;received=-19
 }
 function tick(s,dt,h,act){
    const eyes=act?.kind==='glass'
    // A visitor who found the case by ear can try the mirror later.
    // Wait until the two rooms are out of sight to bring her upstairs.
    if(s.done){
       if(h.level===2&&h.flight==null&&s.glass===2&&!s.tested&&!s.follow){
          s.follow=true;a.copy(rest);lean=0
       }
       if(h.level===1&&s.follow&&h.flight==null)s.follow=false
       if(!s.follow){atTea(s,h,dt,act);return}
    }
    const ready=s.glass===2&&(eyes||!s.tested&&(s.where==='wall'||s.done))
    const moving=ready?help:rest
    const near=h.flight==null&&h.level===2
    if(h.level===0){group.visible=false;return}
    group.visible=true
    const z0=a.z,x0=a.x
    let gap=moving.distanceTo(a)
    const d=dist(a.x,a.z)
    if(gap>.02){
       let k=dt*1.114/Math.max(.019,gap)
       if(!eyes&&near&&d<.751){
          const reach=(a.x-x)*(moving.x-a.x)+(a.z-z)*(moving.z-a.z)
          if(reach<0)k=0
       }
       a.lerp(moving,clamp(k))
    }
    const towardPlayer=Math.atan2(x-a.x,z-a.z)
    const behind=z<caseExtent.partition
    const speaking=roleOf(voiceId)==='phoebe'&&time<until
    const listen=roleOf(voiceId)==='king'&&time<until
    const toDoor=Math.atan2(caseSight.keyhole.x-a.x,caseSight.keyhole.z-a.z)
    const inFront=near&&!behind&&x>caseExtent.clear
    const steps=hypot(x0-a.x,z0-a.z)
    const afterTile=act?.kind==='earthenware'||act?.kind==='watch'
    const feet=steps>.0008?Math.atan2(a.x-x0,a.z-z0):
      ready?.908:
      afterTile?1.012:
      inFront?towardPlayer:behind?toDoor:-1.047
    const want=ready&&eyes?.9:inFront&&listen?towardPlayer:feet
    const q=group.rotation.y
    const turn=normTurn(feet-q)
    group.rotation.y+=clamp(turn,-3.886*dt,3.886*dt)
    gait+=pace.direct(a.x-x0,a.z-z0,group.rotation.y,dt)
    const nearGlass=ready&&gap<.029&&abs(normTurn(.908-group.rotation.y))<.477
    lean+=((nearGlass?1:0)-lean)*clamp(dt*5.271)
    const showing=s.where==='phoebe'||s.where==='philip'&&s.done&&s.heardBack
    if(showing&&!holdingCase){
       received=lastHold[0].y>0?time:time-.79
       for(let j=0;j<2;j++)startCase[j].copy(lastHold[j])
    }
    holdingCase=showing
    const accepting=smooth((time-received)/.746)
    attention+=(Number(!inFront||!speaking)-attention)*(1-Math.exp(-dt*5.76))
    const looking=holdingCase?clamp(.25+.502*Math.cos((time-received)*.712)+.37*attention):0
    const pt=lean*.36+(afterTile?.428:0)+.521*looking
    const sight=nearGlass?1.011:want
    const gaze=normTurn(sight-group.rotation.y)
    const movingAmount=steps>.0005?clamp(steps/Math.max(.0002,dt),.141,1):0
    // A low screw is below the standing reach. Let her set her
    // weight against the frame instead of pulling on it at arm's length.
    gear.fold.value=.217*lean
    pace(gait,movingAmount,gaze,speaking,.124*lean,null,voiceShape,pt+(nearGlass?0:listen?.095:sin(time*1.78)*.049))
    group.updateMatrixWorld(true)
    if(lean>.002)glass.base.updateMatrixWorld(true)
    const carrying=holdingCase&&lean<.8
    talk+=(Number(speaking)-talk)*(1-Math.exp(-dt*7.27))
    clothLift+=(Number(voiceId==='stileDad'||voiceId==='stileHoles')-clothLift)*(1-Math.exp(-dt*6.31))
    // Boston can check her walk for just a single frame. Brake the
    // spool over several steps instead of bobbing it with every pause.
    const dip=steps>.001?.135*sin(PI*clamp(gap/2.087)):0
    lowerRibbon+=clamp(dip-lowerRibbon,-dt*.346,dt*.441)
    const needle=carrying?pinch:ribbon.pose(time,talk,clothLift,1-lean,lowerRibbon)
    keepsake.visible=carrying
    if(carrying){
       ribbon.scene.visible=false
       const t=time-received
       const X=.045+.046*sin(.782*t)
       const Y=1.151+.183*looking+.037*sin(2.327*t)
       const Z=.386+.058*cos(t*1.437)
       const take=1-accepting
       const curl=.5+.5*sin(t*2.341)
       keepsake.position.set(X,Y+.034,Z+.046)
       keepsake.rotation.set(-2.317-.249*looking+1.192*take,.526*curl,.188*sin(t*1.353)-.189)
       needle[0].set(X+.035,Y,Z+.01+.113*take)
       needle[1].set(X-.069-.069*take,Y-.057-.082*(1-looking),Z-.023)
       keepsake.position.z+=.113*take
       keepsake.position.y+=.011*curl
       // Begin from the ribbon grip. Both hands travel with the
       // little case until her second hand settles underneath.
       const acquire=smooth((t+.014)/.408)
       if(acquire<1){
          const offset=startCase[0].clone().sub(needle[0])
          keepsake.position.addScaledVector(offset,1-acquire)
          for(let i=0;i<2;i++)needle[i].lerp(startCase[i],1-acquire)
       }
    }

    // Ring screw for pitch, the foot of the box for the swivel.
    for(let i of [0,1]){
       if(lean>.002){
          glass.base.localToWorld(target.set(i?.256:.23,i?caseSight.mid:.141,i?-.01:.11))
          hand.copy(target);group.worldToLocal(hand)
          hand.lerp(needle[i],1-lean)
       }else hand.copy(needle[i])
       lastHold[i].copy(hand)
       gear.grip(i,hand,1,carrying?.941:.376+.328*lean,(i?.163:.096)-.398*lean,-.411+.491*lean)
    }
    if(!dt||!near||act||!inFront)return
    if(d<2.876&&!listening())
        reachPerson(a.x,a.y+1.326,a.z,.519,talkToPhoebe)
 }
 return {a,group,tick,reset}
}
function spokenInHouse(h){
 if(listening()||activity)return
 const s=silverStory()
 if(s.done)return
 if(h.flight===1&&(h.eye>2.274)&&!s.hearPhoebe&&!s.phoebe){
    s.hearPhoebe=true;caseSpeech('stileHo')
 }
 if(h.flight!=null){
    if(s.glass===1&&!s.thin&&h.eye<-.482){s.thin=true;caseSpeech('stileGlass')}
    return
 }
 if(h.level===0&&x>3.549&&abs(z)<.827&&!s.belowFire&&inView(5,.026,.72)){
    s.belowFire=true;caseSpeech('stileStove');return
 }
 if(h.level!==2)return
 if(x>1.43&&z>0&&s.glass===1&&!s.seenMirror){
    s.seenMirror=true;caseSpeech(s.empty?'stileWelcome':'stileHad','stileTable')
    return
 }
 if(x<1.472||x>5.683||s.where!=='wall')return
 // She can point out the windows as you inspect the marks, or remember
 // stepping over the men as you come back through the inner door.
 // Keep the help with the glass ahead of the longer recollections.
 if(s.phoebe&&!s.ribbon&&z>.218&&s.glass!==1&&s.glass!==-1){
    const nearSash=x>2.753&&z>1.832
    const cameBack=s.empty&&s.door&&x>2.058&&z<1.049
    if(!s.glass&&(nearSash||cameBack)||s.glass===2&&nearSash&&s.tested&&s.spoon){
       winterQuarters(s);return
    }
 }
 if(s.glass===2&&s.tested&&!s.spoon&&z>.23){
    s.spoon=true
    caseSpeech('silTap','silTest')
    return
 }
 if(z>caseExtent.partition)return
 if(indoor.lock.open&&s.glass!==1&&!s.pulled&&z<-1.32){
    s.pulled=true;caseSpeech('stileThrough')
 }else if(!indoor.lock.open&&s.glass!==1&&!s.lookHere){
    s.lookHere=true;caseSpeech('stileGap')
 }
}



// Give her something familiar to do while she waits. A length of ribbon
// comes off the small roll and is wound back on with a turn of the wrist.
function savedRibbon(parent){
 const scene=groupAt(parent)
 const silk=new T.MeshStandardMaterial({color:0xb13f21,side:T.DoubleSide,
     map:texture('rough_linenDiffuse'),normalMap:texture('rough_linennor_gl'),roughness:.41})
 const selvage=new T.MeshStandardMaterial({color:0xd69854,side:T.DoubleSide,roughness:.553})
 const spool=groupAt(scene)
 const reel=bit(spool,coinShape,silk,0,0,0,.034,.024,.034)
 bit(spool,coinShape,0xaa7b42,0,0,0,.015,.043,.015)
 bit(spool,coinShape,selvage,0,.011,0,.0347,.003,.0347)
 bit(spool,coinShape,selvage,0,-.011,0,.0347,.003,.0347)
 const N=43
 function length(m){
    const g=new T.PlaneGeometry(.032,1,1,N)
    const o=mesh(g,m,scene)
    o.frustumCulled=false
    o.castShadow=o.receiveShadow=true
    return g
 }
 const strip=length(silk),edge=length(selvage)
 const v=new V(),left=new V(),right=new V()
 const points=[right,left]
 const first=new V(),second=new V()
 function pose(t,talk,rise,show,lower){
    const cycle=(sin(.86*t)+1)*.5
    const presentation=rise+(1-rise)*.061*(1+cos(t*2.32))
    const lift=.106*cycle+.051*sin(t*3.002)+.06*talk+.146*presentation
    const l=.092+.053*cycle+.081*presentation
    right.set(l,1.009+lift-lower,.389+.022*cycle)
    left.set(-l*.878,1.021+.014*cos(t*3.45)+.03*talk+.069*presentation-lower,.382+.027*sin(t*.92))
    scene.visible=show>.06
    if(!scene.visible)return points
    // Let the hands come together around the spool before it goes away.
    left.lerp(right,1-show)
    left.z-=(1-show)*.219
    right.lerp(left,1-show)
    spool.scale.setScalar(.357+.643*show)
    spool.position.copy(left);spool.position.z+=.033
    spool.rotation.set(-1.092,-.115,.123+lift*.894)
    reel.rotation.y=cycle*5
    for(let i=0;i<=N;i++){
       let k=i/N,tail=clamp((k-.648)/.352),b=clamp(k/.648)
       const slack=sin(PI*b)
       const turn=3.86*k+.561*sin(7*k+t*.953)
       v.lerpVectors(left,right,b)
       v.y-=slack*(.101+.143*cycle-.053*presentation)
       v.z+=.032+.032*slack
       v.x+=.046*sin(t*1.509+k*7)*tail
       v.y-=.192*tail*show;v.z+=.029*tail*sin(6*k+time*1.516)
       const y=.011*cos(turn)
       first.set(.009*sin(turn)*tail,y,.011*sin(turn)).add(v)
       second.copy(v).sub(first).add(v)
       strip.attributes.position.setXYZ(i*2,first.x,first.y,first.z)
       strip.attributes.position.setXYZ(i*2+1,second.x,second.y,second.z)
       edge.attributes.position.setXYZ(i*2,first.x,first.y,first.z+.0004)
       first.lerp(second,.11)
       edge.attributes.position.setXYZ(i*2+1,first.x,first.y,first.z+.0004)
    }
    for(let g of [strip,edge]){
       g.attributes.position.needsUpdate=true;g.computeVertexNormals()
    }
    return points
 }
 return {scene,pose}
}


// A lifting sash in the rear bedroom. Below the meeting rail the lower
// frame moves along the runner. The empty opening uses an untinted view.
function bedroomSash(scene,block,center,wood){
 const {rail,pack,stock:{walnut:wooden,oak,ash,brass,iron}}=wood
 const bottom=caseExtent.up+.835
 const frame=groupAt(scene,center,bottom,-3.459)
 const white=new T.MeshStandardMaterial({color:0xd4c5a4,map:texture('raw_plank_wallDiffuse'),roughness:.503})
 const back=bit(frame,handPlane,paneMaterial(-1),0,.374,-.037,.887,.715,1)
 back.castShadow=back.receiveShadow=false
 const pane=paneMaterial(-1)
 const clear=new T.ShaderMaterial({vertexShader:pane.vertexShader,fragmentShader:pane.fragmentShader,uniforms:pane.uniforms})
 clear.fragmentShader=clear.fragmentShader.replace('if(opening) light=texture2D(yard,box(pixel)).rgb*2.08;',
      'light=1.05*texture2D(yard,box(pixel)).rgb;')
 const windowPlane=mesh(handPlane,clear,scene)
 windowPlane.position.set(center,bottom,-3.498)
 windowPlane.visible=false
 const posts=groupAt(frame)
 for(let p of [-1,1]){
    rail(posts,white,p*.461,.374,0,.071,.775,.071)
    rail(posts,white,p*.154,.374,0,.029,.718,.042)
    rail(posts,brass,p*.315,.056,.046,.085,.016,.058)
    for(let q of [-1,1])bit(posts,knobShape,iron,p*.315+.032*q,.057,.041,.006,.006,.005)
 }
 for(let j=0;j<3;j++)rail(posts,white,0,.037+j*.338,j===1?.013:0,.882,j===1?.027:.056,.054)
 pack(posts,white,iron,brass)
 const stool=groupAt(scene,center-.177,caseExtent.up,-2.773)
 stool.rotation.y=.162
 block(2,stool.position.x,stool.position.z,.416,.323)
 for(let i of [-1,1]){
    rail(stool,oak,0,.425,.085*i,.424,.048,.168)
    rail(stool,wooden,.139*i,.208,0,.054,.421,.303).rotation.z=.172*i
    rail(stool,wooden,0,.357,.139*i,.371,.084,.039)
    for(let k of [-1,1])bit(stool,coinShape,wooden,.146*i,.45,.103*k,.008,.002,.008)
 }
 rail(stool,oak,0,.142,0,.411,.052,.074)
 pack(stool,wooden,oak)
 const arms=[tableArm(frame,'grip',true),tableArm(frame,'grip')]
 const near=new V(),rest=new V(),offset=new V(.008,.034,-.041)
 const show=(open,touch=0)=>{
    const h=.714*open
    windowPlane.visible=h>.004
    windowPlane.position.y=bottom+.496*h
    windowPlane.scale.set(.892,h+.014,1)
    frame.position.y=bottom+h
    for(let i=0;i<2;i++){
       const hand=arms[i],k=i?1:-1
       if(touch<.005){hand.off();continue}
       const d=1-touch
       near.set(k*.311,.049-.145*d,.11+d*.414)
       rest.set(k*.371,-.149-h*.69,.874)
       hand.show(near,.479+.287*open,k*.136,1.342,rest,offset)
    }
 }
 return {frame,stool,show,center,windowPlane}
}
function windowSeat(){
 if(activity)return
 const s=silverStory(),set=indoor.overlook,b=places.lease
 const u=set.center,height=caseExtent.up+1.199
 const begin=C.position.clone(),angle=C.quaternion.clone(),spot=new V(),look=new V()
 const windowLoc=new V(u,height,-2.753)
 const last=new V(u,height,-3.294)
 const viewpoint=new V(),direction=new T.Quaternion()
 let creak=0,called=0
 const a=caseAction('bedroom',{
    finger:false,speed:.706,open:0,
    focus:0,lookAt:0,lower:-.142,turning:0,tilt:-.142,
    body(g){g.visible=false},
    init(){
       cue('creak',.109,-.279,1.431)
       this.hand.set(0,0)
    },
    test(){
       if(this.returning)return
       this.hit('seat',()=>{
           if(!this.onSill||this.t<2.689)return
           this.returning=time;cue('creak',.086,-.172,1.227)
       })
    },
    pointerMoved(){
       const relative=document.pointerLockElement===canvas||handsOnPad.using||
        keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown
       if(!this.onSill){this.hand.set(0,0);return}
       const h=this.hand
       if(relative){
          this.lookAt=clamp(this.lookAt-h.x*2.314*(1-.532*this.focus),-1.451,1.517)
          this.lower=clamp(this.lower+h.y*.999*(1-.532*this.focus),-.859,.348)
          h.set(0,0)
       }else{
          this.lookAt=-h.x*1.523
          this.lower=clamp(h.y*.729-.187,-.859,.348)
       }
    },
    through(){
       viewpoint.copy(C.position);direction.copy(C.quaternion)
       C.position.set(b.u+u,b.y+.211+height,b.v-b.d*.5-.315)
       C.rotation.set(this.tilt,this.turning,0)
       C.updateMatrixWorld(true)
       renderExterior()
       C.position.copy(viewpoint);C.quaternion.copy(direction);C.updateMatrixWorld(true)
    },
    move(dt){
       const a=this
       const k=clamp(dt*5.785)
       a.turning+=(a.lookAt-a.turning)*k
       a.tilt+=(a.lower-a.tilt)*k
       const leaving=a.returning?(time-a.returning)*1.612:0
       const t=a.returning?Math.max(0,2.513-Math.max(0,leaving-.477)):a.t
       const approach=smooth(t/.827)
       a.open=smooth((t-.95)/.791)
       const grasp=smooth((t-.629)/.322)*(1-smooth((t-1.738)/.42))
       const lean=smooth((t-1.807)/.683)
       set.show(a.open,grasp)
       if(a.open>0&&a.open<1&&Math.floor(a.open*6)!==creak){
          creak=Math.floor(a.open*6)
          rustle(757+94*sin(creak*2),.232,.037)
       }
       if(a.open===1&&!a.raised){
          a.raised=true;cue('latch',.103,.179,.789)
       }
       a.onSill=t>=2.49
       if(a.returning){
          a.lookAt=0;a.lower=-.142
          if(!t)a.later(.015)
       }
       if(a.onSill&&!a.returning){
          if(!s.river&&a.t>3.097){
             if(!listening()){s.river=true;caseSpeech('silHear')}
          }
          const ang=Math.atan2(b.u+u-ford(-13),b.v-b.d*.5+13)
          const inner=Math.tan(C.fov*PI/360)
          const watching=abs(a.turning-ang)<Math.min(.268,.769*C.aspect*inner)&&abs(a.tilt+.099)<inner*.681
          called=watching?called+dt:0
          if(called>1.187&&!s.gravel&&s.river&&!listening()){
             s.gravel=true
             if(studied)caseSpeech('sashWater','silLong')
             else if(a.focus>.678)caseSpeech('sashThread','sashRock','sashRidge')
             else caseSpeech('silShort','silLong')
          }
       }
       // Look out under the meeting rail, then use the full-resolution
       // town camera as his head passes beyond the weatherboard.
       spot.copy(begin).lerp(windowLoc,approach).lerp(last,lean)
       spot.y+=.184*sin(approach*PI)-.092*approach+.092*a.open-.043*sin(a.open*PI)
       const pitch=-.319+.143*a.open+.034*lean
       look.set(spot.x,spot.y+Math.tan(pitch),spot.z-1)
       const near=a.onSill&&!a.returning&&(keys.KeyZ||handsOnPad.using&&keys.AltLeft)
       a.focus+=((near?1:0)-a.focus)*clamp(dt*6.808)
       a.look(spot,look,71-24*lean-28*a.focus,1.08)
       C.quaternion.slerp(angle,1-approach)
       if(!a.onSill&&a.returning&&t<1.804&&!a.hitRail){
          a.hitRail=true;cue('creak',.108,.17,.824)
       }
    },
    hint(){
       return 'Look upstream to the left, toward the split tree by the water. Hold Z for a closer look. Use the sill to come back in.'
    },
    closing(){set.show(0);a.onSill=false}
 })
 return a
}

