// Just one nearby voice over the rain. The speaker has to be there, with
// an unobstructed line of sight. These are passing comments. Talking to
// anyone or taking up work always has precedence.
const rainLife=(()=>{
 let player,day,under=0,fromDry=-99,heard=false
 const seen=(g,d)=>g?.group.visible&&!g.hidden&&dist(g.x,g.z)<d&&!blocked(x,z,g.x,g.z,false)
 function call(id,g=null){
   if(journey.comments[id]||!murmur(id))return false
   currentTalker=g
   journey.comments[id]=true
   if(g)g.gaze=time+1.37
   ambientDue=time+10.5
   return true
 }
 // Step clear of the shop door to let Boston in under the awning.
 function takeShelter(g,dt){
    const t=squall.value.w
    const inside=t>29&&t<107
    const [u,v]=inside?[173.542,46.171]:g.anchor
    const d=hypot(u-g.x,v-g.z)
    if(d<.055){
       g.angle=PI-(inside?.223:0)
       return false
    }
    if(g===activeFace||time<g.gaze||dist(u,v)<.573)return false
    g.angle=Math.atan2(u-g.x,v-g.z)
    const gap=Math.min(.566,d)/d
    if(dist(g.x+(u-g.x)*gap,g.z+(v-g.z)*gap)<.539)return false
    const r=normTurn(g.angle-g.yaw)
    if(abs(r)>.482){g.yaw+=clamp(r,-3.41*dt,3.41*dt);return true}
    return movePerson(g,u,v,1.36,dt)
 }
 function weather(dt,moving){
    if(!journey||phase||inPrologue||room)return
    if(player!==journey||day!==journey.day){
       player=journey;day=player.day;under=0;fromDry=-99;heard=false
    }
    const {w:t,y:fall}=squall.value
    if(t<33||t>129)return
    const away=transition||fieldMap||inYard||rowTask||watching||tailWatch||escortActive()||activity
    const down=fall>.387
    if(down){
       if(passingShower.roofs.under(x,z,-.085)){
          fromDry=-99;under+=dt
       }else{
          if(under>2.81)fromDry=time
          under=0
       }
       heard=true
    }
    if(away||listening()||time<talkUntil||time<ambientDue||inSaddle()||crouch)return
    if(dist(203,89)<9.17||dist(-14,56)<7.84||dist(7,5)<16)return
    const {keeper,jailWatch,cook,hester,mrs,wood,daniel,turner,cooper,rover,jacob}=locals
    if(!down){
       if(t>100&&heard&&z>16&&dist(183,121)>23&&call('roofBird')){
          cue('sparrow',.139,.49,1.011)
          cue('robin',.128,-.64,.951,.39)
       }
       return
    }
    if(dist(183,121)<19){
       if(journey.jail>=2&&journey.jail<5)return
       if(z>=119.831&&z<=120.721&&seen(keeper,7.63)&&call('roofStand',keeper))return
       if(jailWatch.z<=120.748&&seen(jailWatch,5.763))call('roofKeys',jailWatch)
       return
    }
    if(seen(hester,5.652)&&call('roofBuns',hester))return
    if(dist(172,45.613)<6.287&&seen(cook,6.036)&&passingShower.roofs.under(cook.x,cook.z)&&call('roofShop',cook))return
    if(seen(turner,6.562)&&call('roofDrum',turner))return
    if(seen(mrs,9.81)&&dist(124.4,79.59)<3.465&&pickingBlooms.wantsHelp()&&call('roofGlass',mrs))return
    if(seen(wood,6.651)&&threads.news?.stage>=3&&!threads.news.complete&&call('roofPrint',wood))return
    if(seen(daniel,6.31)&&ridingHorse.visible&&hypot(daniel.x-mount.u,daniel.z-mount.v)<9.92&&
       !passingShower.roofs.under(mount.u,mount.v)&&call('roofOats',daniel))return
    if(seen(cooper,5.276)&&call('roofCask',cooper))return
    if(seen(rover,5.572)&&call('roofHead',rover))return
    if(seen(jacob,5.741)&&moving&&(keys.ShiftLeft||keys.ShiftRight)&&call('roofLane',jacob))return
    if(time-fromDry>.67&&time-fromDry<3.87&&fall>.613)call('roofPost')
 }
 return {weather,takeShelter}
})()
