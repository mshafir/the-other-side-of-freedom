// Optional daylight exercise within Brunswick. The livery is an invention.
// Reins, neck and bridle use the same small angular displacement about the
// withers. Turn the horse with the reins while looking freely with the mouse.
const ridingHorse=groupAt(S),saddleHorse=groupAt(ridingHorse)
const saddleNod={value:new T.Vector2()},ridePace=animateFigure(saddleHorse,'mare',{h:1.922,bridle:saddleNod})
saddleHorse.rotation.y=PI
ridingHorse.visible=false
const stirrupLeather=harnessHide(0x584934,.37,.839)
const saddleHide=harnessHide(0x724336,.732,.973)
saddleHide.side=T.DoubleSide
const bridleRoot=groupAt(ridingHorse,0,1.327,-.362)
const linesToBit=[]
function rein(parent,coordinates,r=.009,finish=stirrupLeather){
 let curve=new T.CatmullRomCurve3(coordinates.map(p=>new V(...p)))
 const shape=new T.TubeGeometry(curve,coordinates.length*4,r,7,false)
 const o=mesh(shape,finish,parent)
 o.castShadow=false;o.receiveShadow=true
 return o
}
// The scan already wears a rope halter. Use its real bit positions. The
// head turns slightly to one side so the two anchors are asymmetrical.
const ridingArms=groupAt(ridingHorse),reined=[]
ridingArms.visible=false
function tack(){
 const seam=new T.MeshStandardMaterial({color:0xb89159,roughness:.76})
 const oxblood=new T.MeshStandardMaterial({color:0x682721,map:texture('rough_linenDiffuse'),roughness:.93})
 const edge=new T.MeshStandardMaterial({color:0xe2a459,map:texture('rough_linenDiffuse'),roughness:.907})
 const fasten=harnessHide(0x3b251c,.446,.83)
 const gear=groupAt(ridingHorse)
 function panel(length,depth,lip,colour,offset,fold){
   const g=new T.PlaneGeometry(1,1,32,44),p=g.attributes.position,uv=g.attributes.uv
   const colors=[]
   const round=(t)=>clamp((abs(t)-.724)/.276)**2
   for(let j=0;j<p.count;j++){
     const a=p.getX(j)*2,b=p.getY(j)*2
     const r=a*depth*(1-.108*round(b)),t=b*length*(1-.13*round(a))
     const drop=clamp(abs(r)/1.85)
     let off=.105+t+.029*drop*sin(a*2.7)+.013*cos(6*a)
     let width=.301-.056*clamp(abs(off)/.37)**2
     let x=(width+lip)*sin(r)*(1+.021*drop*cos(27*t+1.42*a))
     let h=1.069+(.383+lip+.036*off)*cos(r)+.045*round(b)*(1-.74*drop)+offset
     h+=fold*(.072*round(b)*(1-drop)+.041*(b>.0?b*b:.361*b*b)*sin(abs(r))+.016*drop*sin(7*b+4*a))
     p.setXYZ(j,x,h,off)
     uv.setXY(j,a*2.12,b*1.64)
     colors.push(...new T.Color(0xffffff).multiplyScalar(.918+.053*cos(b*29+6*a)+.107*sin(a*7+b)).toArray())
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
   const m=fold?colour:colour.clone();m.side=T.DoubleSide
   if(!fold)m.vertexColors=true
   else{
      g.deleteAttribute('color')
      for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+2.12)/4.24,(uv.getY(i)+1.64)/3.28)
   }
   const part=mesh(g,m,gear)
   const lines=[[],[]]
   for(let i=0;i<=44;i++){
     for(let side=0;side<=1;side++){
       const j=33*i+side*32
       lines[side].push([p.getX(j),p.getY(j),p.getZ(j)])
     }
   }
   for(let side=0;side<=1;side++){
     rein(gear,lines[side],.005,fold?fasten:edge)
     if(fold)saddleStitch(gear,lines[side].map(([x,h,v])=>[x+Math.sign(x)*.008,h+.009,v]),seam,47)
     let border=[]
     for(let i=0;i<=32;i++){
       let j=i+33*44*side
       border.push([p.getX(j),p.getY(j),p.getZ(j)])
     }
     rein(gear,border,.005,fold?fasten:edge)
     if(fold){
        const rolled=border.slice(4,-4).map(([x,h,v],i)=>[x,h-.011,v-(side?1:-1)*.007])
        rein(gear,rolled,side?.026:.022,saddleHide)
        saddleStitch(gear,rolled.map(([x,h,v])=>[x,h+.015,v+(side?1:-1)*.017]),seam,52)
     }
     if(fold)saddleStitch(gear,border.map(([x,h,v])=>[x+Math.sign(x)*.012,h+.007,v+(side?-1:1)*.014]),seam,66)
   }
 }
 panel(.373,1.57,.031,oxblood,.002,false)
 panel(.296,1.386,.048,saddleHide,.004,true)
 // Cantle, pommel and quilted edge.
 for(let k of [-1,1]){
   let from=[k*.132,1.465,-.033]
   saddleBand(gear,stirrupLeather,[from,[k*.291,1.335,-.018],[k*.337,1.1,-.006],[k*.288,.932,.037],[k*.113,.824,.041],[0,.813,.041]],.069,k,.0068)
   const z=-.113
   const strap=[[k*.138,1.488,z],[k*.317,1.325,z],[k*.374,1.16,z],[k*.361,.712,z-.027]]
   saddleBand(gear,stirrupLeather,strap,.036,k)
   saddleBand(gear,fasten,strap.map(([u,h,v])=>[u-.011*k,h,v+.005]),.034,k)
   const iron=bit(gear,new T.TorusGeometry(.072,.007,6,23),ironTone,k*.361,.624,z-.029,.864,1.286,1)
   iron.rotation.y=k*.266
   bit(gear,cube,ironTone,k*.36,.539,z-.029,.111,.016,.073)
   bit(gear,knobShape,fireBrass,k*.287,1.36,z+.036,.012,.014,.014)
   saddleFasten(gear,k,z,stirrupLeather,fasten)
   const u=groupAt(bridleRoot,0,-1.327,.362)
   const hook=k===1?.145:-.035
   const metal=bit(u,new T.TorusGeometry(.031,.004,6,22),fireBrass,hook,1.355,-1.161,.97,1,1)
   metal.rotation.y=HALF
   const points=[[hook,1.355,-1.15],[k*.164+.054,1.402,-.937],[k*.22+.031,1.492,-.687],
     [k*.201,1.589,-.465],[k*.176,1.706,-.341],[k*.176,1.608,-.271],[k*.123,1.548,-.048],[0,1.536,.061]]
   const line=rein(ridingHorse,points,.0088,stirrupLeather)
   const p=line.geometry.attributes.position
   linesToBit.push({p,attr:new Float32Array(p.array),k})
   const root=groupAt(ridingArms)
   root.scale.x=k
   const fist=groupAt(root,.176,1.657,-.318)
   fist.rotation.set(-.357,-.213,-.294)
   const cuff=makeFist(fist)
   cuff.quaternion.setFromUnitVectors(up,new V(.323,.066,.941).normalize())
   reined.push({fist,k})
 }
 // One draw per finish. No individual shadow pass for each short seam.
 const surfaces=new Map()
 gear.updateMatrixWorld(true)
 gear.traverse(o=>{
   if(!o.isMesh)return
   if(!surfaces.has(o.material))surfaces.set(o.material,[])
   const cut=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   surfaces.get(o.material).push(cut.applyMatrix4(o.matrixWorld))
 })
 for(let [m,cuts]of surfaces){
   const o=mesh(joinGeometry(cuts),m,ridingHorse)
   o.receiveShadow=true
   for(let g of cuts)g.dispose()
 }
 ridingHorse.remove(gear)
 ridingHorse.traverse(o=>{if(o.isMesh)o.castShadow=false})
}
tack()
const mount={u:10.25,v:77.47,yaw:HALF,stage:0,gait:0,path:null,call:-10,hoof:0,next:0,cue:-5}
function inSaddle(){return activity?.kind==='ride'}
function onFarRoad(u,v){
 return v>4.84&&v<bounds.south-1&&free(u,v)&&!solid(u,v,.497)&&
   !nearLot(trunks,u,v).some(([a,b,r])=>(u-a)**2+(v-b)**2<(r+.228)**2)
}
function hoofClear(a,b,angle){
 return onFarRoad(a,b)&&onFarRoad(a-.97*sin(angle),b-.97*cos(angle))&&onFarRoad(a+.78*sin(angle),b+.78*cos(angle))
}
function positionMare(s,distance,lean=0){
 const {u,v,yaw:q,gait}=s
 if(distance)tread.steps(s,u,v,'horse',abs(distance))
 const h=height(u,v),a=sin(q),b=cos(q)
 const grade=Math.atan2(height(u-.71*a,v-.71*b)-height(u+.71*a,v+.71*b),1.42)
 const amount=clamp(Math.abs(distance)/5.13)
 ridingHorse.position.set(u,h-.017+.022*amount*sin(gait*2),v)
 ridingHorse.rotation.set(grade,q,lean*.023,'YXZ')
 const feeding=1-clamp((time-(s.fedAt??-10)-1.3)*1.5)
 const chew=feeding*smooth((time-(s.fedAt??-10))*2.36)
 const scratched=clamp(1-(time-(s.scratch??-4))*.623)
 const bob=-.127*scratched-.245*chew+.027*chew*sin(time*14.6)+.037*amount*cos(gait*2+.37)+.0097*sin(time*2.76)
 const head=.067*lean+.154*scratched*(s.side||1)+.009*sin(time*1.477)
 saddleNod.value.set(bob,head)
 bridleRoot.rotation.set(bob,head,0)
 const tug=inSaddle()?smooth((activity.t-.221)*2.106):0
 ridingArms.visible=tug>.46
 for(let {fist,k} of reined){
   fist.position.z=-.318-k*.078*lean
   fist.position.y=1.657-.098*(1-tug)+.11*bob+.013*k*lean
 }
 for(let {p,attr,k} of linesToBit){
   for(let i=0;i<p.count;i++){
     const [xx,yy,z]=[attr[i*3],attr[i*3+1],attr[i*3+2]]
     const f=smooth((-z-.377)/.68),g=Math.exp(-((z+.33)**2)*33)
     const r=z+.362,t=yy-1.327
     const x0=xx*cos(head)+r*sin(head),z0=r*cos(head)-xx*sin(head)
     const y1=t*cos(bob)-z0*sin(bob),z1=t*sin(bob)+z0*cos(bob)
     p.setXYZ(i,xx+(x0-xx)*f,yy+(y1-t)*f+.11*bob*g+.013*g*k*lean-.168*(1-tug)*g-
      .013*sin(time*2.161+z*4)*f*(1-f),z+(z1-r)*f-k*.078*lean*g)
   }
   p.needsUpdate=true
 }
 ridePace(gait,amount,0,0)
 keepCurry(s,distance)
 if(time>s.hoof&&amount>.071&&dist(u,v)<36){
    const near=1-clamp(dist(u,v)/40)
    clop(soundPlace(u,v),(.087+.108*amount)*near)
    s.hoof=time+clamp(1.55/(1+abs(distance)),.267,.787)
 }
}
function tieUp(){
 journey.mountAt=[mount.u,mount.v,mount.yaw]
 mount.path=null
}
function saddleReady(){
 const [u,v,q]=journey.mountAt||[10.25,77.47,HALF]
 mount.u=u;mount.v=v;mount.yaw=q;mount.path=mount.offRoad=null
}
function callMare(){
 if(!befriended||phase||room||rowTask||activity||tailWatch||escortActive()||inYard||time<mount.call+1)return
 mount.call=time
 if(z<4.8){
   if(!listening())murmur('mountNo')
   label("She’ll only come up to the road.")
   return
 }
 for(let [hz,at] of [[1009,0],[1213,.163]]){
    note(hz*1.27,hz,.24,.092,at,.006)
    rustle(hz,.22,.061,at)
 }
 const d=dist(mount.u,mount.v)
 if(d<3.61){cue('snort',.26);return}
 let from=[mount.u,mount.v]
 // If the previous yard is out of sight, let her arrive from the road at
 // the edge of earshot. Never pop her into view beside the player.
 if(d>52){
   let best=-Infinity
   for(let i=0;i<32;i++){
     const r=23.43+7.18*sin(i*6.62),a=yaw+i*.23
     let u=x+r*sin(a),v=z+r*cos(a)
     if(!onFarRoad(u,v)||inView(u,v,.086)&&!blocked(u,v,x,z))continue
     const score=Math.min(1,-roadAt(u,v)[0])*.74+cos(a-yaw)
     if(score>best){best=score;from=[u,v]}
   }
 }
 let path=footPath(...from,x,z,7100,onFarRoad,5,true)
 if(path.length>1){
    mount.path=path;mount.u=from[0];mount.v=from[1]
    mount.yaw=Math.atan2(mount.u-path[1][0],mount.v-path[1][1])
    mount.wait=time+.638
    cue('whinny',.193,soundPlace(...from),.872,.221)
 }else label("Whistle from the open road.")
}
function exerciseMare(dt){
 const s=mount
 ridingHorse.visible=!!(befriended&&!phase&&dist(s.u,s.v)<93)
 offerFruit(dt,s)
 if(!ridingHorse.visible||s.offRoad)return
 let d=dist(s.u,s.v),speed=0
 if(s.path&&s.wait<time){
   while(s.path.length&&hypot(s.u-s.path[0][0],s.v-s.path[0][1])<.246)s.path.shift()
   if(!s.path.length||d<2.385){
     tieUp()
     if(d<4.36)murmur('mountHere')
     cue('snort',.233,soundPlace(s.u,s.v))
   }else{
     let [a,b]=s.path[0],angle=Math.atan2(s.u-a,s.v-b)
     s.yaw+=clamp(normTurn(angle-s.yaw),-4.76*dt,4.76*dt)
     let stride=Math.min(hypot(s.u-a,s.v-b),dt*clamp(d*.67,1.8,6.15))
     if(!roomForMare(s.u-stride*sin(angle),s.v-stride*cos(angle),s.yaw)){
       s.wait=time+.419
     }else if(onFarRoad(s.u-stride*sin(angle),s.v-stride*cos(angle))){
       s.u-=stride*sin(angle);s.v-=stride*cos(angle);s.gait+=stride*3.14
       speed=stride/(dt||.05)
     }else tieUp()
   }
 }
 positionMare(s,speed)
 if(d<3.064&&!tailWatch&&!inYard&&!escortActive()&&!blocked(s.u,s.v,x,z))
   {
     reach(s.u,height(s.u,s.v)+1.36,s.v,.654,()=>mountMare())
     coatContact(s)
   }
}
function dismountAt(s){
 for(let i of [1,-1,1.5,-1.5,2,-2,.63,-.63,0]){
   const theta=s.yaw+HALF*i
   const reach=i===1||i===-1?1.383:1.894
   const u=s.u+reach*sin(theta),v=s.v+reach*cos(theta)
   if(v>=2&&free(u,v)&&!nearWheels(u,v)&&!blocked(u,v,s.u,s.v)&&!townsfolk.some(g=>hypot(g.x-u,g.z-v)<.542))return [u,v]
 }
 return [s.u,s.v]
}


function greetRider(s){
 const q=journey.comments
 // This warning has a response window. Give it the first chance to play
 // before a nearby pedestrian starts a line, and remember a fast approach
 // for the length of a short utterance already in progress.
 const distance=dist(121,48.58)
 if(distance<11.441&&abs(s.speed)>5)s.atStall=time+3.71
 if(listening())return
 if(distance<12.28&&time<s.atStall&&!q.mountMarket){
   q.mountMarket=true;s.next=time+11.3
   ambientDue=time+9
   return sayHere(locals.dinah,'mountMarket')
 }
 const courteous=dist(121,48.58)<8.2&&abs(s.speed)<2.4&&q.mountMarket&&!q.mountGood&&journey.choices.scales!=='word'
 if(courteous){
   q.mountGood=true;s.next=time+9
   return speech('mountGood')
 }
 if(time<s.next)return
 function call(id){
   if(q[id])return false
   if(!murmur(id))return false
   q[id]=true;s.next=time+11.3
   return true
 }
 const pace=abs(s.speed)
 if(distance<11.441)return
 if(dist(183,120)<11.2)call('mountGate')
 else if(dist(81,44)<10.8)call(pace>3?'mountPoultry':'mountBread')
 else if(dist(-68.2,61.75)<13)call(pace>4.588?'mountHoof':'mountStone')
 else if(dist(-266.91,122.8)<15.46)call('mountWest')
 else if(dist(296,130.4)<13.984)call('mountEast')
 else if(dist(15.8,211.66)<15.822)call('mountSheep')
 else if(z<10.6&&dist(-118.58,6.28)<14)call('mountDown')
 else if(pace>6.526&&townsfolk.some(g=>g.group.visible&&g.kind==='walk'&&dist(g.x,g.z)<9.4))call('mountFast')
 else if(pace<2.1&&townsfolk.some(g=>g.group.visible&&g.role==='buyer'&&dist(g.x,g.z)<6.219))call('mountSlow')
}
function mountMare(){
 if(activity||phase||!befriended||room||tailWatch||inYard||escortActive())return
 const s=mount
 const from=C.position.clone(),heading=yaw
 const act={kind:'ride',hint:'W to walk, Shift for a canter, A and D turn and S reins her in. Look with the mouse. Space to get down. F whistles for her on foot.'}
 act.onStart=()=>{
   s.speed=s.lean=0;s.path=s.offRoad=null
   tieUp();ridingHorse.visible=true
   cue('snort',.211,-.07,1.17);cue('creak',.17,.31,1.08)
   yaw=s.yaw;pitch=-.207
   x=s.u;z=s.v
   if(!journey.ridden)label('W A S D  ·  Reins      Shift  ·  Canter      Space  ·  Get down')
   if(!journey.ridden)speech('mountNow')
   journey.ridden=true
 }
 act.onEnd=()=>{
   s.speed=0;tieUp()
   const [u,v]=dismountAt(s)
   travelTo(u,v,s.yaw,-.082)
   cue('creak',.166,-.19,.883);soundStep('earth')
   if(!listening()&&!spoken.has('mountHang'))say('mountHang')
   if(journey.comments.mountGood&&!journey.appleFed)label(journey.appleInHand?'Give her the apple at her muzzle.':'Dinah’s red apple is on the front of her stall.')
   else labelOnce('mareGuide','F  ·  Whistle from the road to call her back')
   staff.visible=stickOwned
 }
 act.undo=()=>endActivity()
 act.key=k=>{
   if(k==='KeyM')openBook()
   if(k==='KeyF')cue('snort',.36,.22,.716)
 }
 act.tick=dt=>{
   let advance=!!(keys.KeyW||keys.ArrowUp),brake=!!(keys.KeyS||keys.ArrowDown)
   const fast=keys.ShiftLeft||keys.ShiftRight
   const turn=Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight))
   const edge=roadAt(x,z)[0]
   const longStride=fast?(edge<1?10.92:8.21):5.168
   const forward=new V(-sin(s.yaw),0,-cos(s.yaw))
   let target=advance?longStride:brake&&s.speed<.33?-1.296:0
   let crossing=false
   // People stop and turn. Check the horse before she gets to them.
   for(const g of townsfolk){
     if(!g.group.visible||g.kind==='animal'&&g.model!=='mare')continue
     const a=g.x-x,b=g.z-z
     const front=a*forward.x+b*forward.z
     const across=abs(a*forward.z-b*forward.x)
     if(front<0||front>Math.max(6,s.speed*1.24)||across>2.4)continue
     if(g.kind!=='animal')g.gaze=time+.491
     if(across<1.21){
       target=Math.min(target,Math.max(0,(front-1.97)*1.82))
       crossing=front<4.26
     }
   }
   const caution=roomAhead(s,target)
   if(abs(caution)<abs(target)){crossing=true;target=caution}
   if(act.t<.564)target=0
   if(brake&&s.speed>.33)target=0
   const old=s.speed
   s.speed+=clamp(target-s.speed,-dt*(crossing?17:brake?14.569:5.79),dt*4.731)
   s.lean+=(turn-s.lean)*clamp(dt*7.83)
   const yawBefore=s.yaw
   let step=s.lean*dt*(2.027-.98*clamp(s.speed/9.42))
   s.yaw+=step
   if(!roomForMare(s.u,s.v,s.yaw)||!hoofClear(s.u,s.v,s.yaw)&&hoofClear(s.u,s.v,yawBefore))s.yaw=yawBefore
   const distance=s.speed*dt
   const nx=s.u-sin(s.yaw)*distance,nz=s.v-cos(s.yaw)*distance
   if(!roomForMare(nx,nz,s.yaw)||!hoofClear(nx,nz,s.yaw)){
      if(old>4.332&&time-s.cue>4.32){
        s.cue=time;cue('snort',.39,-.13,.872)
        if(!listening()&&time>s.next){s.next=time+12;speech(nz<5.92?'mountNo':'mountWhoa')}
      }
      // A narrow spot always allows a turn on the spot or dismount.
      s.speed=0
   }else{
     x=s.u=nx;z=s.v=nz
     s.gait+=distance*(3.82-1.996*clamp(abs(s.speed)/10))
   }
   positionMare(s,s.speed,s.lean)
   if(abs(s.speed)>.222)tieUp()
   const f=smooth(act.t/.744),motion=prefs.still?0:1
   let angle=clamp(normTurn(yaw-yawBefore),-1.74,1.74)
   if(abs(s.speed)>.62)angle*=Math.exp(-dt*.466)
   yaw=s.yaw+angle
   pitch=clamp(pitch,-1.146,.684)
   const wobble=clamp(abs(s.speed)/7)*motion
   eye=height(x,z)+2.209+.041*wobble*sin(s.gait*2-.41)+.01*sin(s.gait+.5)*motion
   C.position.set(x+.061*sin(s.yaw),eye,z+.061*cos(s.yaw)).lerp(from,1-f)
   C.position.y+=.134*sin(PI*f)
   C.rotation.set(pitch,yaw+normTurn(heading-yaw)*(1-f),-.046*wobble*s.lean)
   marketGift.visible=false
   const feet=abs(s.speed)>.753
   greetRider(s)
   updatesInTown(dt,feet);greenWash.tick(dt);scratchAbout(dt)
   // Keep street life running on horseback. Disable reach prompts until the
   // player is on foot. A ride never grants secret access or a quest item.
   street(dt,false)
   for(let g of [locals.jailWatch,locals.rounds])if(g.group.visible)faceVisitor(g,dt,dist(g.x,g.z),false)
   for(let story of streetEvents){
     if(['apple','clay','bell','grist','sheep','fish','sail','bread','market','thread','forge'].includes(story.id))
       story.tick(tale(story.id),dt,feet)
   }
   contacts.length=0;action=null
   $('stance').textContent=crossing?'Easy past the crowd':''
   $('cue').textContent=''
 }
 startActivity(act)
}

