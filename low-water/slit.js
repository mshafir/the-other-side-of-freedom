// Another prisoner, two pieces of Hester's loaf. King didn't describe this
// exchange. The plate is meant for the man in the stocks, the hand is open.
function splitScan(scan){
 // Clip each original triangle to the two sides of a ragged break. Keep
 // the photographer's UVs along the crust. Fill the torn faces separately.
 const geo=scan.geometry
 const vertices=geo.attributes.position,normals=geo.attributes.normal
 const tex=geo.attributes.uv,indices=geo.index
 const line=(y,z)=>.021+.0043*sin(77*y+45*z)+.00247*cos(147*z-208*y)+.00155*sin(z*317)
 const read=i=>{
    const a=indices?indices.getX(i):i
    const x=vertices.getX(a),y=vertices.getY(a),z=vertices.getZ(a)
    return [x,y,z,normals.getX(a),normals.getY(a),normals.getZ(a),tex.getX(a),tex.getY(a),x-line(y,z)]
 }
 const pores=painted((g,w,h)=>{
    let s=39481
    const rng=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296
    g.fillStyle='#e4c398';g.fillRect(0,0,w,h)
    for(let k=0;k<5303;k++){
       let a=w*rng(),b=h*rng(),d=.761+rng()**5*(k<706?8.814:2.39)
       g.beginPath();g.ellipse(a,b,d,d*(.404+rng()*.496),rng()*3.12,0,tau)
       g.fillStyle=k<706?'#80411373':k%2?'#b380463e':'#fff4dcb8';g.fill()
       if(k<706){
          g.beginPath();g.ellipse(a,b,d*.882,d*.784,.272,.36,2.914);g.lineWidth=1.55;g.strokeStyle='#ffe7b6ad';g.stroke()
       }
    }
 },416,526)
 const middle=new T.MeshStandardMaterial({color:0xffefce,side:T.DoubleSide,roughness:.98,map:pores,bumpMap:pores,bumpScale:.0029})
 return [-1,1].map(sign=>{
    const out=groupAt(ventGroup)
    const p=[],n=[],uv=[],inner=[],map=[]
    const count=indices?indices.count:vertices.count
    for(let i=0;i<count;i+=3){
       const a=[read(i),read(i+1),read(i+2)]
       const cut=[],join=[]
       for(let j=0;j<3;j++){
          const v=a[j],w=a[(j+1)%3],d=sign*v[8],e=sign*w[8]
          if(d>=0)cut.push(v)
          if((d>=0)!==(e>=0)){
             const ratio=d/(d-e)
             const point=v.map((s,k)=>s+ratio*(w[k]-s))
             cut.push(point);join.push(point)
          }
       }
       for(let j=1;j<cut.length-1;j++)for(let v of [cut[0],cut[j],cut[j+1]]){
          p.push(v[0],v[1],v[2]);n.push(v[3],v[4],v[5]);uv.push(v[6],v[7])
       }
       if(join.length!==2)continue
       function crumb(v,t){
          const y=v[1]*t,z=v[2]*t
          // End each fan at the exact edge of its source triangle.
          inner.push(t===1?v[0]:line(y,z)+sign*.0028*(1-t),y,z)
          map.push(.5+7.01*y,.5+4.758*z)
       }
       for(let k=0;k<12;k++){
          const a=k/12,b=(k+1)/12
          crumb(join[0],a);crumb(join[0],b);crumb(join[1],b)
          if(k){crumb(join[1],b);crumb(join[1],a);crumb(join[0],a)}
       }
    }
    for(let [xyz,coords,mat] of [[p,uv,scan.material],[inner,map,middle]]){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
       g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
       if(xyz===p)g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
       else g.computeVertexNormals()
       const o=bit(out,g,mat,-(.021+.079*sign),.008,0,1,1,1)
       o.castShadow=false
    }
    return out
 })
}
const breadWindow=(()=>{
 const frame=groupAt(ventGroup),base=ventGroup.position
 const dark=surface('old_planks_02',0x64462e),oak=paintedPlank(0xad8966)
 const copper=new T.MeshStandardMaterial({color:0xe0cdaf,roughness:.446,metalness:.32,map:texture('rock_face_03Diffuse')})
 const metal=new T.MeshStandardMaterial({color:0x46392e,roughness:.453,metalness:.33,
    normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.167,.167)})
 bit(frame,cube,0x180f0a,0,0,.139,1.087,.396,.043)
 for(let sign of [-1,1]){
    bit(frame,cube,dark,sign*.519,0,.003,.082,.329,.318)
    bit(frame,cube,oak,0,sign*.188,-.062,1.21,.059,.506)
    bit(frame,cube,dark,0,sign*.226,.013,1.29,.033,.362)
    bit(frame,cube,dark,sign*.387,-.282,.012,.089,.103,.247)
    bit(frame,cube,metal,sign*.519,.001,-.162,.045,.38,.024)
    for(let i of [-1,1]){
       bit(frame,knobShape,copper,sign*.52,i*.121,-.179,.011,.011,.007)
       bit(frame,cube,metal,sign*.43,i*.162,-.123,.207,.022,.058)
    }
    bit(frame,cube,metal,.389*sign,0,-.075,.021,.338,.022).rotation.y=.697
 }
 for(let i of [-1,1])bit(frame,rigSpar,metal,.038*i,0,-.119,.016,.336,.016)
 bit(frame,cube,metal,0,.003,-.116,.099,.072,.051)
 bit(frame,knobShape,copper,0,.004,-.139,.013,.014,.007)
 for(let m of [oak,dark,metal,copper])joinByMaterial(frame,m)
 const plate=groupAt(ventGroup,.217,-.155,.38)
 const pewter=new T.MeshStandardMaterial({color:0xd5c7b0,roughness:.407,metalness:.287,side:T.DoubleSide,
     map:texture('rock_face_03Diffuse'),normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.034,.034)})
 bit(plate,vessel([[.001,.006],[.113,.006],[.128,.009],[.156,.027],[.177,.029],[.181,.031],[.182,.034],[.178,.036],[.164,.033],[.154,.032],[.124,.014],[.118,.014],[0,.013]],48),pewter,0,0,0,.939,1,1)
 const rim=bit(plate,new T.TorusGeometry(.162,.00195,8,61),copper,0,.035,0,1,1,1)
 rim.rotation.x=HALF;rim.scale.set(1,1.051,1)
 const shadow=softSpot(ventGroup,.213,-.12,.493,.316,-.157,.74)
 const open=groupAt(ventGroup,-.231,-.067,.236)
 open.userData.skinTone=new T.Color(2.23,2.07,1.858)
 const other=makeFist(open,'palm')
 // This is the prisoner's sleeve. It ends inside the dark cell.
 other.userData.inWall=true
 other.traverse(o=>{
    if(!o.isMesh)return
    if(o!==other.children[0])o.material=o.material.clone()
    o.material.color.multiply(new T.Color(0x937e68))
 })
 const shade=softSpot(ventGroup,-.206,-.147,.242,.463,-.156,.87)
 const leftLight=softSpot(plate,.064,-.012,.236,.23,.019,.841)
 const rightLight=softSpot(plate,-.076,-.02,.204,.22,.018,.851)
 const pocketBread=groupAt(ventGroup)
 pocketBread.visible=shade.visible=false
 const hands=[-1,1].map(sign=>{
    const o=groupAt(ventGroup)
    const palm=groupAt(o)
    palm.scale.x=sign
    const cuff=makeFist(palm,'pinch')
    o.visible=false
    return {o,palm,cuff,sign}
 })
 const bits=groupAt(ventGroup)
 for(let i=0;i<23;i++){
    const r=.00156+.00264*(i%8)/8
    bit(bits,rock,i%3?0xd09655:0xffdba8,0,0,0,r,r*.809,r*.608).castShadow=false
 }
 bits.visible=plate.visible=shadow.visible=open.visible=false
 let bread,hit=0,present=0,offered=0,raised=0,tear=-41,push=null
 let first=-41,last=-41,donated=-41,scold=-41,back=-41,once=false
 const q=new T.Quaternion()
 const euler=(a,b,c)=>q.setFromEuler(new T.Euler(a,b,c,'YXZ'))
 function clear(){
    const g=locals.jailWatch
    // A guard bent over the far bolt has his back to the opening.
    if(gaolRound.checking())return true
    const dx=base.x-g.x,dz=base.z-g.z
    const angle=abs(normTurn(Math.atan2(dx,dz)-g.yaw))
    return hypot(dx,dz)>8.939||angle>1.611&&abs(dx)>1.8
 }
 function shoo(){
   if(time-scold>4.85){
      speech('bakeSee')
      scold=time;back=time
   }
 }
 function pull(t){
   if(!crouch)return label('C  ·  Down by the sill')
   if(!clear())return shoo()
   if(raised<.497)return
   if(t.loaf)return
   t.loaf=1
   rustle(1260,.312,.146)
   rustle(2234,.283,.14,.123,.199)
   impact(463,.274,.019,.082)
   tear=time
   saveWalk(true)
 }
 function start(t,hand){
   if(push||!t.loaf||t.loaf>2&&!t.complete||t.gave)return
   if(!crouch)return label('C  ·  Down by the sill')
   if(!clear())return shoo()
   if(hand?offered<.39:present<.55)return
   push={id:t.loaf,hand,amount:0,miss:false}
 }
 function pass(t){
   if(!push)return
   const {hand,id}=push
   push=null
   if(id===3){
      t.gave=true;donated=time
      t.coda+=' I went back and gave the man who passed the plate my own roll.'
      journey.choices.bread='gave'
      if(journey.choices.scales!=='feed')delete journey.kits.feed
      converse('slitPush','slitThanks')
      saveWalk(true)
   }else if(id===1){
      t.loaf=2;first=time
      // Keep the second question audible, even for fast players.
      converse('slitPlate','slitHand')
      saveWalk(true)
   }else{
      t.loaf=3;t.shared=hand;last=time
      const words=hand?['slitWarm']:['slitOther','slitSlow']
      nextBeat('bread',3,[],null)
      converse(...words)
      saveWalk(true)
   }
   rustle(1653,.163,.218)
   if(!hand)impact(578,0,.042,.179)
 }
 function reaching(t,want,safe,dt){
   if(!push)return
   if(!want||!safe||!crouch||push.amount>.141&&!(keys.KeyE||holding)){
      if(!safe&&!push.miss)shoo()
      if(!push.miss&&push.amount>.106&&safe&&!listening()&&t.loaf===1)converse('slitKeep')
      push.miss=true
   }
   push.amount+=dt*(push.miss?-2.418:1.193)
   // Answer as the hand starts moving. The prisoner already has his
   // palm out, but cannot feel the warm bread until the pass succeeds.
   if(push.id===2&&push.hand&&!push.miss&&!push.answered&&push.amount>.218){
      push.answered=true
      if(!recentlySaid('slitOne',9))converse('slitOne')
   }
   if(push.amount<=0)push=null
   else if(push.amount>=1)pass(t)
 }
 function animate(t,dt,here,view,safe){
    const eligible=(t.stage===2||t.complete&&!t.gave)&&journey.jail>=5
    const fraction=k=>1-Math.exp(-k*dt)
    const tell=eligible&&here&&view&&crouch
    const after=t.complete
    const stay=after?1-smooth((time-donated-.583)/.88):t.stage===3?1-smooth((time-last-1.51)/.886):0
    const allow=tell&&safe
    const second=t.loaf===2&&time-first>.884&&(!queue.includes('slitHand')||voiceId==='slitHand')
    const old=present
    present+=((after?0:allow?1:stay)-present)*fraction(safe?5.36:12.17)
    offered+=((allow&&(after||second)?1:t.shared||after?stay:0)-offered)*fraction(safe?4.14:10.089)
    raised+=((tell?1:0)-raised)*fraction(7.59)
    if(old<.269&&present>=.269||old>=.96&&present<.96){
       rustle(563,.347,.061)
       impact(624,.156,.024,.182)
    }
    const part=smooth((time-tear-.184)/.439)*(t.loaf?1:0)
    plate.position.z=.298-.489*present
    plate.visible=shadow.visible=present>.04
    leftLight.visible=t.loaf>=2
    rightLight.visible=t.loaf>=3&&!t.shared
    shadow.position.z=plate.position.z+.007
    const dip=sin(time*2.33)
    // Stay entirely behind the dark inner wall at either end. A rough
    // frame should not expose fingertips as soon as the offer begins.
    const through=smooth((offered-.053)/.911)
    open.position.set(-.218+sin(time*2.611)*.009,-.041+.038*through+dip*.004,.282-.528*through)
    open.rotation.set(.065+.113*sin(time*2.345)+.19*smooth((time-last-.5)/.64)*stay,.076+.043*dip,-1.532-.116*sin(time*1.97),'YXZ')
    open.visible=shade.visible=offered>.029
    shade.position.z=open.position.z+.061
    sleeveToElbow(open,other,new V(-.205,-.009,.232))
    if(!bread)return
    // Work relative to the player while tearing, and to the sill as
    // each hand goes forward. Limit the lean to a natural arm's reach.
    if(raised>.008){
       {
          // Keep the torn loaf in view until a piece is being passed.
          // Come down to the stone lip with it, then draw back with the
          // hand. The vanishing eligibility after the second piece must
          // not pull his head back first.
          const lastReach=Math.max(first,last,donated)
          const contact=push?smooth(push.amount):1-smooth((time-lastReach-.036)/.562)
          const lean=Math.max(raised*.961,contact)
          C.position.z+=(base.z-.887+.131*contact-C.position.z)*lean
          C.position.x+=(base.x-.071*contact-C.position.x)*lean
          C.position.y+=(base.y+.23-.038*contact-C.position.y)*lean
       }
       staff.visible=false
    }
    const at=(u,h,d)=>fromEyes(u,h,d).sub(base)
    pocketBread.visible=false
    if(after){
       for(let i of [0,1])bread[i].visible=hands[i].o.visible=false
       if(!t.gave&&!tell&&raised<.019)return
       const {o,palm,cuff}=hands[1]
       const k=t.gave?1:push?smooth(push.amount):0
       // The return visit can begin long after the previous exchange.
       // A release clock starts only once this roll has changed hands.
       const release=t.gave?smooth((time-donated)/.528):0
       const small=pocketBread
       small.visible=t.gave?open.visible:raised>.019
       const palmAt=open.position.clone().add(new V(.008,.063,.003))
       small.position.lerpVectors(at(.151,-.181-.42*(1-raised),-.444),palmAt,k)
       small.position.y+=.148*sin(k*PI)
       small.quaternion.copy(C.quaternion).multiply(euler(.129,.212,-.138)).slerp(euler(.132,PI,-.084),k)
       o.visible=t.gave?release<.998:small.visible
       if(o.visible){
          const shift=new V(.073,-.021,.061+.023*k).applyQuaternion(C.quaternion)
          o.position.lerpVectors(small.position.clone().add(shift),at(.298,-.449,-.117),release)
          o.quaternion.copy(C.quaternion).multiply(euler(.081,.812-.242*k,.103))
          sleeveToElbow(palm,cuff,at(.287,-.316,.066).sub(o.position).applyQuaternion(o.quaternion.clone().invert()))
       }
       return
    }
    const center=at(0,-.153-.091*part-.44*(1-raised),-.474)
    for(let [i,{o,palm,cuff,sign}]of hands.entries()){
       const arrived=t.loaf>=i+2,active=push&&push.id===i+1
       const onHand=i&&((active&&push.hand)||(arrived&&t.shared))
       const pos=onHand?open.position:plate.position
       const give=active?smooth(push.amount):arrived?1:0
       const reset=smooth((time-(i?last:first))/.579)
       const release=arrived?reset:0
       const obj=bread[i]
       obj.visible=arrived?onHand?open.visible:plate.visible:raised>.041
       // Keep the wrist on its way back after the bread is no longer
       // an active target, even if Boston stands up at the same time.
       o.visible=arrived?release<.998:raised>.026
       if(!o.visible&&!obj.visible)continue
       const load=.021+sign*(.079+part*.111-.019*sin(PI*part))
       const resting=center.clone().add(new V(load,part*(i?.012:-.016)+.026*sin(PI*part),.011*part).applyQuaternion(C.quaternion))
       const over=pos.clone().add(onHand?new V(.016,.076,.004):new V(i?-.082:.072,.072,i?.006:-.012))
       const a=sin(PI*give)
       obj.position.lerpVectors(resting,over,give)
       obj.position.y+=.147*a
       obj.quaternion.copy(C.quaternion).multiply(euler(-.041+.246*part,-.241*part*sign,.019+.261*part*sign))
       obj.quaternion.slerp(euler(.036,onHand?-.367:PI+.071*sign,.048*sign),give)
       if(!o.visible)continue
       const here=obj.position.clone()
       // Thumb above, fingertips below. The supporting fingers slip
       // toward the camera as the man inside takes the weight.
       const shift=new V(.079*sign,-.017,.073+.058*give).applyQuaternion(C.quaternion)
       here.add(shift)
       o.position.lerpVectors(here,at(sign*.329,-.442,-.146),release)
       o.quaternion.copy(C.quaternion).multiply(euler(-.188+.317*give-.082*part,.724*sign-.322*give*sign,.154*sign+.188*part*sign))
       const v=at(sign*.311,-.316,.087).sub(o.position).applyQuaternion(o.quaternion.clone().invert())
       v.x*=sign
       sleeveToElbow(palm,cuff,v)
    }
    const fall=(time-tear-.283)
    bits.visible=raised>.37&&fall>0&&fall<.524
    if(bits.visible)for(let [i,bit] of bits.children.entries()){
       const w=sin(i*467.692)
       const l=clamp(fall+(i%5)*.013,0,.67)
       bit.position.copy(center).add(new V(.022+.101*w*l,-.008+.011*(i%8)+l*(.362+.581*w-4.901*l)+.11*part,.072*sin(i)+l*.093*w).applyQuaternion(C.quaternion))
       bit.rotation.set(w,l*i,i-l)
    }
 }
 function tick(t,dt,moving){
    const d=dist(base.x,base.z)
    if(d>7.2||room||t.complete&&(t.shared||t.loaf!==3||t.gave&&time-donated>1.64)||t.stage<2||journey.jail<5){
       if(bread)for(let i of [0,1])bread[i].visible=hands[i].o.visible=false
       bits.visible=plate.visible=shadow.visible=open.visible=shade.visible=pocketBread.visible=false
       raised=present=offered=0;push=null
       return
    }
    if(!bread&&hiddenLoaf.geometry!==knobShape){
       bread=splitScan(hiddenLoaf)
       bit(pocketBread,hiddenLoaf.geometry,hiddenLoaf.material,0,0,0,.608,.711,.692).castShadow=false
    }
    const u=base.x,h=base.y,v=base.z
    const here=d<2.43&&z<v-.076
    const view=abs(normTurn(Math.atan2(x-u,z-v)-yaw))<1.018&&pitch<.57&&pitch>-1.025
    const safe=clear()
    if(t.complete&&here&&view&&!listening()&&!t.gave){
       if(!spoken.has('slitOneMore'))say('slitOneMore')
       else if(crouch&&safe)say('slitMine','slitHim')
    }
    if(here&&view&&t.stage===2){
       if(!once&&!listening()){
          if(!t.loaf)say('slitHere')
          else if(t.loaf===2)converse('slitBack','slitHand')
          once=true
       }
       if(crouch){
          if(!safe){
             if(hit&&!listening())say('slitDuck')
             back=time
          }else if(time-back<.373&&!listening()&&once&&time-scold>2.82)say('slitAway')
          hit=safe
          if(!t.loaf&&safe&&once&&!listening()&&!spoken.has('slitKnow'))say('slitAsk','slitKnow','slitWhole')
          if(t.loaf===1&&time-tear>5.42&&!listening()&&safe)say('slitLeft')
       }
    }else if(d>4.1){once=false;hit=0}
    reaching(t,here&&view,safe,dt)
    animate(t,dt,here,view,safe)
    if(!here||!view||!bread)return
    if(t.complete){
       if(!t.gave&&!push){
          if(!crouch||!safe)reach(u,h,v-.18,.476,()=>start(t,true))
          else if(offered>.402)reach(u-.223,h-.037,v-.245,.241,()=>start(t,true))
       }
       return
    }
    if(t.stage===3){
       if(!listening()&&time-last>2.71)reach(u,h,v-.12,.503,()=>speech('slitGone'))
       return
    }
    if(!crouch||!t.loaf||!safe){
       reach(u,h,v-.18,.533,()=>pull(t))
       return
    }
    if(push||time-tear<.603||t.loaf===2&&offered<.44)return
    reach(u+.213,h-.083,v-.206,.283,()=>start(t,false))
    if(t.loaf===2&&offered>.442)reach(u-.214,h-.064,v-.26,.208,()=>start(t,true))
 }
 return {tick,clear,...(SIMULATION?{small:pocketBread,right:hands[1].o}:{})}
})()
