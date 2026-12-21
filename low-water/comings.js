// A shopkeeper's thumb latch, from either side of the street. Use the
// outside doorway for the approach. Once over the threshold we can use
// the detailed interactive room and its own lights, walls and props.
const thumbLatch=(()=>{
 const fist=groupAt(S),cuff=makeFist(fist)
 fist.visible=false
 function open(kind){
   const b=places[kind],s=b.front
   if(!b.shopHinge||prefs.still)return enter(kind)
   const initial=C.position.clone(),look=C.quaternion.clone()
   const side=s
   const stop=b.v+s*b.d*.5
   const t0=clamp(initial.distanceTo(new V(b.x,b.y+1.7,stop))*.123,.13,.394)
   const front=new V(b.x+.226,b.y+1.595,stop+s*.581)
   const next=b.lease?new V(b.x-.063,b.y+1.758,stop+.136):new V(b.x+.116,b.y+1.783,stop-s*.264)
   const square=s>0?0:PI
   const start=new T.Quaternion().setFromEuler(new T.Euler(-.494,square-side*.231,0,'YXZ'))
   const end=new T.Quaternion().setFromEuler(new T.Euler(b.lease?-.098:-.159,b.lease?.069:square,0,'YXZ'))
   const latch=new V(),target=new V()
   const a={
     kind:'thumb',place:kind,
     hint:'Space   ·   Step away from the door',
     onStart(){
       fist.visible=true
       fist.scale.set(side,1,1)
     },
     onEnd(done){
       fist.visible=false
       if(!goingIn||b!==netHouse)moveLeaf(b,0)
       if(done)enter(kind,true)
       else{
          C.position.copy(initial);C.quaternion.copy(look)
          if(this.released)cue('shut',.163,side*.266,.961)
       }
     },
     tick(dt){
       const clock=a.t-t0
       const approach=smooth(a.t/t0)
       const reach=smooth((clock+.109)*3.901),letGo=smooth((clock-.251)*4.627)
       const using=reach*(1-letGo)
       const push=smooth((clock-.161)*1.858)
       const step=smooth((clock-.219)*1.624)
       const daylight=smooth((clock-.152)*1.867)
       const rest=b===netHouse&&goingIn!=null
       if(!rest)moveLeaf(b,push)
       C.position.lerpVectors(initial,front,approach).lerp(next,step)
       C.position.y-=.014*sin(step*PI*2)+.011*sin(approach*PI)
       C.quaternion.copy(look).slerp(start,approach).slerp(end,daylight)
       C.updateMatrixWorld()
       // The iron and the hand travel on the same arc until release.
       b.shopHinge.localToWorld(latch.set(1.16,1.127,s*.172))
       target.set(.254*side,-.424,-.246).applyQuaternion(C.quaternion).add(C.position)
       fist.position.lerpVectors(target,latch,using)
       fist.position.z+=s*(.019+.029*(1-reach))
       fist.rotation.set(.073+.129*sin(using*PI),square+side*(push*.481-.121),side*(.131-using*.202),'YXZ')
       fist.updateMatrixWorld()
       target.set(.262*side,-.373,.067).applyQuaternion(C.quaternion).add(C.position)
       fist.worldToLocal(target)
       target.sub(cuff.position)
       cuff.quaternion.setFromUnitVectors(up,target.clone().normalize())
       cuff.scale.y=clamp(target.length()/.47,.741,1.553)
       fist.visible=using>.055
       if(!a.released&&clock>.106){
          a.released=true
          cue('latch',.284,side*.332,.965)
          cue('creak',.176,-side*.359,1.22,.134)
       }
       if(clock>.493&&!a.foot){
          a.foot=true;cue('thunk',.101,-side*.312,.743)
       }
       updatesInTown(dt,false)
       if(rest)bringNedInside(dt)
       if(step>=1)endActivity(true)
     }
   }
   startActivity(a)
   return a
 }
 return {open}
})()


// A hand to the glass. The window, earlier choices and who is within
// earshot determine what you hear. A glance from the street stays quiet.
function atCasement(key,i){
 const offer=[],direct=trades[key]
 if(!direct)return []
 const chapter=tale(direct.id),done=chapter.complete,stage=chapter.stage
 const line=(...ids)=>offer.push(ids)
 const pair=(a,b)=>line(i?b:a)
 switch(key){
  case 'cook':
    if(done)line('paneDay')
    if(i)line('paneOrder')
    else line('paneFlour','paneFlour2','paneFlour3')
    break
  case 'potter':
    if(done)line('paneJar')
    if(i)line('paneHandle','paneHandle2','paneHandle3')
    else line('paneClay')
    break
  case 'herbs':
    if(done)line('paneTwo')
    pair('paneSecond','paneBottle')
    break
  case 'store':
    if(journey.blueTape&&stickOwned)line('paneTape2')
    else if(!journey.blueTape&&(done||chapter.yardTried))line('paneMeasure')
    if(stage>=2)line('paneBalance')
    pair('paneTape','paneGold')
    break
  case 'tailor':
    if(tale('forge').stage===8)line('paneArm')
    if(done)line('paneWrap')
    pair('paneThread','paneMiddle')
    break
  case 'book':
    if(done)line('paneNames')
    if(i)line('panePaper')
    else line('panePrint','panePrint2','panePrint3')
    break
  case 'wash':
    if(done)line('paneAnchor')
    pair('paneWash','paneLinen')
    break
  case 'cooper':
    if(tale('cargo').complete)line('paneBarrel')
    if(i&&!tale('cargo').complete)line('paneHold')
    else line('paneCask')
    break
  case 'wheel':
    if(stage>=6)line('paneOn')
    if(i)line('paneThin')
    else line('paneGlance','paneName')
    break
  case 'smith':
    if(stage>=6)line('paneRing')
    if(stage===3)line('paneFire')
    line('paneForge')
    break
  case 'mill':
    if(done)line('paneQuiet')
    line(stage>=2?'paneMill':'paneHugh')
    break
  case 'orchard':
    if(done)line('paneSweet','paneKept')
    pair('panePip','paneJuice')
    break
  case 'homeFarm':
    if(done)line('paneTrees')
    if(stage===3)line('paneHoney')
    line('paneSwarm')
    break
  case 'sailmaker':
    if(done)line('paneBend')
    if(!stage)line('paneLoft')
    line('paneSack')
    break
  case 'fish':
    if(done){
      if(chapter.public)line('paneNo')
      else if(chapter.when===journey.day)line('paneSupper')
    }else if(stage<4)pair('paneFloat','panePeep')
    break
  case 'quay':
    line(done?'paneWager':stage?'paneYard':'paneCargo')
    break
  case 'boat':
    line(done?'panePairs':stage===3?'paneSix':'paneRag')
    break
  case 'innEast':
    if(done)line('paneClose')
    pair('paneMerry','paneEast')
    break
 }
 return offer.find(ids=>!journey.comments[ids[0]])||[]
}
function answerPane(b,i){
 const lines=atCasement(b.key,i)
 if(!lines.length)return
 const person=locals[trades[b.key].keeper]
 const neighbour=lines.some(id=>roleOf(id)!=='king')
 if(neighbour){
   if(!person?.group?.visible||dist(person.x,person.z)>12.813)return
   person.gaze=time+5.276
 }
 journey.comments[lines[0]]=true
 if(!listening()&&neighbour)sayHere(person,...lines)
 else converse(...lines)
 ambientDue=Math.max(ambientDue,time+11)
 saveWalk(true)
}
function atShopWindow(){
 if(room||phase||activity||inSaddle()||inYard||tailWatch||escortActive()||fieldMap||rowTask||transition)return
 for(let b of outFront){
    const s=b.front,along=s*(z-b.z)
    if(along<=.064||along>2.496||abs(x-b.u)>5.4)continue
    if(b===netHouse&&tale('brother').stage>=4&&!tale('brother').complete)continue
    for(let i of [0,1]){
       const u=b.u+s*b.frontGlass[i],v=b.v+s*(b.d*.5+.198)
       if(dist(u,v)>2.351||abs(x-u)>1.524||blocked(x,z,u,v))continue
       if(b===netHouse&&!i&&shedWindow.rotation.y>-.712)continue
       const lines=atCasement(b.key,i)
       if(!lines.length)continue
       reach(u,b.y+1.605,v,.458,()=>{
          if(prefs.still){impact(322,.023,.079,.096);return answerPane(b,i)}
          rapWall(new V(u,b.y+1.605,v),true,{
            normal:new V(0,0,s),glass:true,reply:()=>answerPane(b,i)
          })
       })
    }
 }
}

