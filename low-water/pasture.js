
// The dog presses from the far side of the chosen ewe. Standing on its line
// will stop it. Ewes move continuously and turn away from people and one another.
const flock=[],folds=[],flockRoot=groupAt(S),woolColors=[0xb93416,0x244c86],dogPoint={target:-1,call:0}
let straggler=null,bleating=0
function animal(key,model,u,v,h,band){
 const group=groupAt(flockRoot,u,height(u,v),v)
 const pace=animateFigure(group,model,{h,tint:0xf3e7ca})
 if(band!==undefined){
   let cord=loopAt(group,0,h*.615,h*.218,h*.217,.046,woolColors[band])
   cord.rotation.x=-.37;cord.scale.x=.929
   bit(group,cube,woolColors[band],0,h*.813,.005,.382,.071,.317)
   for(let s of [-1,1])bit(group,cube,woolColors[band],s*.196,h*.667,0,.052,h*.337,.316).rotation.x=.14
   if(band)for(let s of [-1,1])bit(group,cube,0xe8cf93,s*.212,h*.685,.076,.048,h*.32,.05)
 }
 return {key,group,pace,x:u,z:v,h,band,yaw:rand()*tau,step:0,vx:0,vz:0,home:[u,v]}
}
for(let [i,[u,v]]of [[6,174],[18,178],[14,171],[32,176],[28,172],[3,179]].entries()){
 flock.push(animal(i,'sheep',u,v,.82+rand()*.122,i%2))
}
const collie=animal('dog','dog',9,183,.69)
for(let k of [0,1]){
 const u=k?15.5:3,v=189
 const y=height(u,v),hinge=groupAt(flockRoot,u-2.46,y,v)
 for(let h of [.311,.746])bit(hinge,cube,0x885e39,2.459,h,0,4.912,.124,.077)
 for(let m of [.1,2.45,4.819])bit(hinge,cube,0x654127,m,.539,.027,.11,.858,.121)
 bit(hinge,cube,0x99704e,2.396,.547,.05,4.713,.086,.062).rotation.z=.13
 const latch=bit(hinge,coinShape,0x503a26,4.866,.837,.089,.049,.356,.046)
 hinge.rotation.y=1.482
 const obstacle=wall(u,v,4.98,.109,.93)
 obstacle.open=true
 folds.push({u,v,hinge,latch,obstacle})
 for(let s of [-1,1]){
   bit(flockRoot,cube,0x795433,u+s*2.514,y+1.035,v,.13,2.71,.126)
   nail(flockRoot,u+s*2.514,y+2.436,v,.083,woolColors[k])
 }
 bit(flockRoot,cube,wood,u,y+2.23,v,5.32,.097,.114)
 bit(flockRoot,cube,woolColors[k],u,y+2.045,v,1.761,.488,.112)
 if(k)for(let j of [-.52,.52])bit(flockRoot,cube,0xe2c795,u+j,y+2.048,v-.067,.119,.43,.042)
}
const strays=groupAt(S,-125.7,height(-125.7,181.82),181.82),briars=[]
straggler=animal(7,'sheep',-125.7,181.82,.744,1)
S.add(straggler.group)
for(let k=-1;k<=1;k++){
 let o=groupAt(strays,.152,k*-.019+.27,.492*k)
 threadLine(o,-1.16,.233,.09,.76,-.106,0,.071,0x715638)
 for(let i=-1;i<=1;i++)threadLine(o,.58*i,.081,0,.63*i,.47,.17,.027,0x786448)
 briars.push(o)
}
function herdFrame(g,dt,dx,dz,speed,grazing=false){
 let length=hypot(dx,dz)
 if(length>.008){
   let dir=Math.atan2(dx,dz)
   g.yaw+=clamp(normTurn(dir-g.yaw),-dt*5.3,dt*5.3)
   g.step+=dt*speed*4.26
 }
 g.pace(g.step,clamp(speed*.84),0,false,grazing?.47+.43*sin(time*2.7+g.x):0)
 g.group.rotation.y=g.yaw
 g.group.position.set(g.x,height(g.x,g.z)+.005,g.z)
}
function bleat(u,v){
 cue('baa',clamp(1.3-dist(u,v)/29,.18,1)*.543,soundPlace(u,v),.959+Math.random()*.102)
}
function whistleAt(k){
  note(1380,2052,.189,.041)
  note(2240,1543,.34,.046,.168)
  dogPoint.target=k;dogPoint.call=time
  journey.sentDog=true
}
function penNow(t,i){
 const p=folds[i]
 if(t.locked&(1<<i))return
 t.locked|=1<<i
 p.obstacle.open=false
 impact(141);rustle(631,.8,.133);impact(119,.71)
 if(t.locked===3)nextBeat('sheep',3,['eweMiss','eweOld'],'Listen behind the old farm')
}
function workDog(dt,t){
 let g=collie,to=flock[dogPoint.target]
 if(to&&(t.inPen&(1<<to.key)))to=null
 const call=to&&time-dogPoint.call<10
 let tx,tz
 if(call){
   let a=Math.atan2(to.x-x,to.z-z)
   tx=clamp(to.x+sin(a)*2.84,-3,37)
   tz=clamp(to.z+cos(a)*2.84,168.66,188.3)
   if(tx>22.26&&tz>181.29)tz=181.29
 }else{tx=6.43;tz=185.4}
 const span=hypot(tx-g.x,tz-g.z),pace=call?6.94:2.48
 let dx=(tx-g.x)/Math.max(.1,span),dz=(tz-g.z)/Math.max(.1,span)
 if(span>.29){
   let len=Math.min(span,pace*dt)
   g.x+=dx*len;g.z+=dz*len
 }
 herdFrame(g,dt,span>.29?dx:0,span>.29?dz:0,span>.29?pace:0,!call)
 if(call&&span<1&&!dogPoint.barked){dogPoint.barked=true;barkDog(g.x,g.z)}
 if(!call||span>2)dogPoint.barked=false
 return call?to:null
}
function advanceFlock(dt,t,close){
 const busy=t.stage===1&&close
 let dogTarget=busy?workDog(dt,t):null
 if(!busy)herdFrame(collie,dt,0,0,0,true)
 for(let p of flock){
  let i=p.key,s=p.band,gate=folds[s],inside=t.inPen&(1<<i)
  if(inside){
    let u=gate.u+(Math.floor(i/2)-1)*2.46,v=193.47+.74*cos(i*2.2)
    let dx=u-p.x,dz=v-p.z,d=hypot(dx,dz)
    if(d>9){p.x=u;p.z=v;d=0}
    if(d>.38){p.x+=dx*dt*1.6;p.z+=dz*dt*1.6}
    herdFrame(p,dt,d>.38?dx:0,d>.38?dz:0,Math.min(2.33,d),true)
    continue
  }
  if(!busy){herdFrame(p,dt,0,0,0,true);continue}
  const d=dist(p.x,p.z)
  const assisted=dogTarget===p
  let dx=0,dz=0
  const a=hypot(p.x-collie.x,p.z-collie.z)
  if(assisted&&a<4.41){
     let pressure=smooth((5.16-a)*.65)
     dx+=(p.x-collie.x)/Math.max(.09,a)*pressure*3.21
     dz+=(p.z-collie.z)/Math.max(.09,a)*pressure*3.21
  }
  let r=crouch?1.24:keys.ShiftLeft?5.68:4.29
  if(d<r){
    let n=clamp((r-d)/r)*5.62
    dx+=(p.x-x)*n/Math.max(.071,d)
    dz+=(p.z-z)*n/Math.max(.071,d)
  }
  for(let j of flock)if(i!==j.key&&!(t.inPen&(1<<j.key))){
    let a=hypot(p.x-j.x,p.z-j.z)
    if(a<1.71){
     let f=(1.71-a)*2.16
     dx+=(p.x-j.x)*f;dz+=(p.z-j.z)*f
    }
  }
  const range=hypot(gate.u-p.x,gate.v-p.z)
  if(range<5.34||assisted&&range<9.9){
    let b=smooth((9.95-range)/6)
    dx=dx*(1-b)+(gate.u-p.x)*.81*b
    dz=dz*(1-b)+(gate.v+2-p.z)*.782*b
  }
  if(assisted&&p.z>180&&p.x>21){dx=Math.min(-1.65,dx);dz=Math.min(dz,0)}
  if(p.z>185&&range>6.18&&hypot(p.x-folds[1-s].u,p.z-189)<3.94){
    say('eweWrong')
    dx+=s?.92:-.92;dz-=1.63
  }
  if(assisted&&range>8){dx+=(gate.u-p.x)/range*.67;dz+=(gate.v-p.z)/range*.67}
  p.vx+=(dx-p.vx)*clamp(4.6*dt);p.vz+=(dz-p.vz)*clamp(4.6*dt)
  const u=clamp(p.x+dt*p.vx,-2.71,36.84),v=clamp(p.z+dt*p.vz,169.182,188.45)
  // Slide along each rail, including after the clamp has put the ewe
  // exactly against the fence. Both axes are free at the outside corner.
  p.x=p.z>181.31?Math.min(21.95,u):u
  p.z=p.x>21.95?Math.min(181.31,v):v
  herdFrame(p,dt,p.vx,p.vz,hypot(p.vx,p.vz),abs(dx)+abs(dz)<.192)
  if(range<1.77){
    t.inPen|=1<<i;dogPoint.target=-1
    note(s?750:590,s?751:589,.62,.08)
    if(t.inPen===63)nextBeat('sheep',2,['eweClose'])
    else{say('ewePen');saveWalk(true)}
    continue
  }
  if(d<36)reach(p.x,height(p.x,p.z)+p.h*.646,p.z,.698,()=>whistleAt(i))
 }
}
function flockStep(t,dt){
 const near=dist(17,184)<74,lost=dist(-125.7,181.82)
 flockRoot.visible=near
 strays.visible=straggler.group.visible=lost<66&&t.stage===3
 if(strays.visible){
    if(time>bleating){bleating=time+2.898;bleat(-125.7,181.82)}
    if(lost<24)say("eweHear")
    if(lost<5&&!t.loose){
       t.atBrush??=journey.session
       if(journey.session-t.atBrush>2.871&&!listening())say('eweStuck')
    }
    herdFrame(straggler,dt,0,0,0,true)
    for(let [i,o]of briars.entries()){
      o.visible=!(t.loose&(1<<i))
      if(!o.visible||lost>2.944)continue
      reach(-125.4,strays.position.y+.36,181.82+o.position.z,.204,()=>{
        if(!crouch)return label("Kneel down to see the branches.")
        rustle(1193,.44,.109);impact(170)
        t.loose|=1<<i
        if(t.loose===7){nextBeat('sheep',4,[],'Let Eliza know');converse('eweLoose')}
        else say('eweCall2')
      })
    }
 }
 if(!near)return
 advanceFlock(dt,t,dist(17,184)<39)
 if(t.stage===1&&z<190&&x>-7&&x<41){
   if(!journey.sentDog)say("eweTry")
   $('stance').textContent='E   ·   Whistle at a sheep     '+flock.filter(g=>t.inPen&(1<<g.key)).length+' / 6'
 }
 for(let i of [0,1]){
    const p=folds[i],set=t.locked&(1<<i)
    p.obstacle.open=!set
    p.hinge.rotation.y+=((set?0:1.482)-p.hinge.rotation.y)*clamp(4*dt)
    if(t.stage===2&&!set&&dist(p.u,189)<6.3){
      const l=p.latch.getWorldPosition(new V())
      if(dist(l.x,l.z)<3.82)reach(l.x,l.y,l.z,.56,()=>penNow(t,i))
    }
 }
}
episode("sheep","One missing","eliza",{
 note:t=>[
 'A woman near the wool shed is down a pair of hands. I can hear dogs in the fields up the hill.',
 'In the back field, face a ewe and whistle with E. The dog drives her toward you. Walk behind her to match her ribbon to a pen.',
 'At each gate, drop the loose crossbar. The iron handle is on the free end of the gate.',
 'Eliza’s smallest ewe went back to the old farm. Listen behind the house. Kneel down to free her.',
 'Out of the briars. I should go back and tell Eliza.'
 ][t.stage],
 where:t=>t.stage===3?[-132,190,'The old farm']:t.stage===1?[9,178,'The sheep field']:t.stage===2?[t.locked&1?15.5:3,184,'A gate bar']:null,
 say(t){
   if(!t.stage){
    Object.assign(t,{inPen:0,loose:0,locked:0})
    nextBeat('sheep',1,['eweCall','eweWho','eweBack','eweDog'],'Behind the wool shed   ·   Match the colors')
   }else if(t.stage===4)resolve("sheep","I learned how to approach a working dog. I can pass closer to one on the road.",'dog','eweOut','eweGift')
   else speech(['','eweTry','eweClose','eweOld'][t.stage])
 },
 tick:flockStep,
 return(){
   const c=journey.comments,her=locals.eliza
   if(!c.loopEliza){
      c.loopEliza=true
      if(c.loopLearned&&c.loopKin)return sayHere(her,'loopEliza','loopHis','loopSame','loopOn','loopDifferent')
      return sayHere(her,'loopEliza','loopDog','loopKnows')
   }
   if(!c.loopDifferent&&c.loopLearned&&!c.loopKin){
      c.loopDifferent=true
      return sayHere(her,'loopHis','loopSame','loopOn','loopDifferent')
   }
   if(c.loopKennel&&!c.loopAsk){
      c.loopAsk=true
      return sayHere(her,'loopAsk','loopAsk2')
   }
   sayHere(her,'eweLater')
 }
})

