
// In the stone house one landing leads down under the other flight.
// Use the entering side, not a y threshold, to choose a flight. You
// can turn around on any step, including in a saved game.
function stairHeight(h,x0=x,z0=z){
 const {up,down,steps,stairA,stairB}=caseExtent
 if(h.flight==null)return [down,0,up][h.level]
 const d=clamp((stairB-z0)/(stairB-stairA))
 const rise=h.flight?up:-down
 const t=d*steps
 const step=Math.floor(t)+smooth((t%1)*1.382)
 return (h.flight?0:down)+rise*step/steps
}
function floorMove(h,roomData,xx,zz){
 const {landing:L,stepWidth:W,stairA:A,stairB:B,right:X,back:Z}=caseExtent
 const y=h.flight
 const inSlot=xx>L+.223&&xx<L+W-.202
 if(abs(xx)>X-.282||abs(zz)>Z-.291)return false
 const along=zz>A&&zz<B
 if(y!=null){
    if(!inSlot)return false
    if(!along){
       h.level=zz<=A?y+1:y
       h.flight=null
    }
    return true
 }
 if(h.level===1&&hasRunner()&&(xx+3.756)**2+(zz+.879)**2<.39**2&&dist(-3.756,-.879)>hypot(xx+3.756,zz+.879))return false
 if(h.level===2){
    if(roomData.lock.blocks(xx,zz))return false
    const p=roomData.phoebe.a
    const d=(xx-p.x)**2+(zz-p.z)**2
    if(d<.388**2&&d<dist(p.x,p.z)**2)return false
 }
 if(roomData.stops.some(o=>o.level===h.level&&abs(xx-o.x)<o.w&&abs(zz-o.z)<o.d))return false
 if(xx>L-.179&&xx<L+W+.146&&zz>A-.163&&zz<B+.183){
    if(!inSlot)return false
    if(zz>B-.177&&h.level===2||zz<A+.182&&!h.level)return false
    if(along){
       if(z>=B&&h.level<2)h.flight=h.level
       else if(z<=A&&h.level>0)h.flight=h.level-1
       else return false
    }
 }
 return true
}
function enterLease(h){
 x=-.369;z=2.627
 yaw=.069;pitch=-.098
 const place=indoor.place={level:1,flight:null,eye:0}
 if(Array.isArray(h)&&h.length===6&&h.every(Number.isFinite)&&h[0]>=0&&h[0]<=2&&Number.isInteger(h[0])&&
   [-1,0,1].includes(h[1])&&abs(h[2])<caseExtent.right&&abs(h[3])<caseExtent.back){
    Object.assign(place,{level:h[0],flight:h[1]===-1?null:h[1]})
    x=h[2];z=h[3];yaw=h[4];pitch=h[5]
 }
 const q=silverStory()
 indoor.lock.reset(q.door)
 if(place.level===2&&place.flight==null&&indoor.lock.blocks(x,z)){
    indoor.lock.reset(!q.door);indoor.lock.open=q.door
 }
 indoor.phoebe.reset(q)
 indoor.hostess.reset(q)
 indoor.chest.reset(q)
 indoor.glass.exchange=null
 indoor.recess.bind()
 place.eye=stairHeight(place)
 C.position.set(x,place.eye+1.56,z);C.rotation.set(pitch,yaw,0)
 C.updateMatrixWorld()
 placeDressingGlass()
 // On a return visit she may have come downstairs for tea. Pose her
 // before the first frame so she isn't still holding the mirror.
 indoor.phoebe.tick(q,0,place,null)
}
function caseHint(){
 if(activity?.hint)return label(activity.hint())
 const h=indoor.place,s=silverStory(),lock=indoor.lock
 const home=s.done||s.where==='philip'||s.where==='phoebe'||s.where==='pocket'
 if(s.glass===-1)return label('The looking glass is just inside the green street door. Look down on the left.')
 const loose=s.pried>0||s.where==='case'
 const need=!loose&&!home&&!s.glass&&s.empty
 if(h.flight!=null)return label(need||home&&!s.done?'Walk down toward the street. You can turn on either landing.':'Climb toward the river. You can turn on either landing.')
 if(!h.level){
    if(!s.glass&&!home&&!loose){
       if(x>1.236)return label(s.opened?'The glass is lying on its back in the green chest.':'Against the river wall, opposite the wash table. Look under the pile of boards.')
       return label('Walk around the foot of the stairs. Find the room with the big kitchen fireplace.')
    }
    return label('Go to the street side of the hall for the stairs up. The two flights start at the same end.')
 }
 if(h.level===1){
    if(s.done&&!leafVisit().seen)return label('In the front room to the left of the staircase. Try the things on the tea table.')
    if(s.done&&x< -1.19&&leafVisit().heard<8)return label('You can return to the paper on the tea table or go your own way.')
    if(home&&!s.done||s.done&&s.heardBack)return label('The green door is at the street end of the stair hall. Philip has a table beside the steps.')
    if(need)return label('Walk to the river end of the hall. Turn around and take the flight under the stairs.')
    if(!s.phoebe&&!s.glass&&!s.done&&x<1.17&&x> -1.17)return label('Phoebe is upstairs. Start up near the green street door. Follow the light to the river window.')
    return label('The flight up starts at the street door. The one under it goes down to the kitchen.')
 }
 if(x< -1.19&&s.glass!==1&&z<-.244)return label('Use the stool or the brass lift. There’s a good view of the bank here.')
 if(need||s.where==='phoebe'&&!s.done||s.signing)
   return label(need?'Go to the river end of the landing. Down a flight, back along the hall and down again.':'Start down at the river end of the landing. Go out the green door to find Philip.')
 if(s.done&&s.heardBack)return label(s.river?'The flight down starts at the river end of the landing.':'Try the window over the little stool. It’s across the hall in the other back bedroom.')
 if(x<caseExtent.clear)return label('With your back to the river, walk along the landing. Take the door on your left.')
 if(s.where==='pocket')return label('You can leave the case with Phoebe or carry it down to Philip beside the steps.')
 if(s.done&&!s.follow)return label('Phoebe is downstairs by the tea tray. Take the stairs by the river window.')
 if(loose)return label(s.where==='case'?'Look by the right-hand rider again to open the case.':'Return to the loose blue tile by the fire.')
 if(s.glass===1)return label('Set the looking glass on the four pale marks. The little table between the street windows.')
 if(s.tested)return label('Try the painted tiles at the hearth. A reflection can put the dog on the wrong side.')
 if(z<caseExtent.partition)return label(lock.open?'Turn around and use the ring to pull the door shut. Step back from its swing.':'Look through the hole above the iron. Get close enough to put your eye to the wood.')
 if(!s.phoebe&&!s.glass)return label('Speak to the woman winding ribbon between the fire and the bedroom door.')
 return label(lock.open?'Go into the little bedroom, then pull the door shut with the iron ring.':'Use the iron ring and walk through. Pull the door shut behind you.')

}
function walkCase(dt){
 const h=indoor.place
 let a=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))
 let b=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 ;[a,b]=handsOnPad.movement(a,b)
 yaw+=1.62*dt*(Number(!!keys.ArrowLeft)-Number(!!keys.ArrowRight))
 // Short steps while the weight is in both hands. Keep free look.
 const passing=indoor.glass.exchange
 const pace=passing?.128+.872*smooth((time-passing.at-.91)/.562):1
 const speed=pace*(crouch?.846:h.flight!=null?1.312:keys.ShiftLeft?2.556:1.951)*dt/Math.max(1,hypot(a,b))
 const beforeX=x,beforeZ=z
 const steps=Math.max(1,Math.ceil(speed/.046))
 const dx=speed*(b*cos(yaw)-a*sin(yaw))/steps,dz=-speed*(a*cos(yaw)+b*sin(yaw))/steps
 for(let i=0;i<steps;i++){
   if(floorMove(h,indoor,x+dx,z))x+=dx
   if(floorMove(h,indoor,x,z+dz))z+=dz
 }
 const walked=hypot(x-beforeX,z-beforeZ)
 if(walked>.0001){
    moveTime+=walked*5.126
    h.distance=(h.distance||0)+walked
    const half=h.flight!=null?.423:crouch?.499:.608
    if(h.distance>half){
       h.distance%=half
       soundStep(!h.level&&h.flight==null?'earth':'floor',0,crouch?.66:.92)
    }
 }
 const y=stairHeight(h)
 h.eye+=(y-h.eye)*(1-Math.exp(-dt*21.56))
 const sway=prefs.still?0:.011*sin(moveTime)
 C.position.set(x,h.eye+(crouch?1.047:1.579)+sway,z)
 C.rotation.set(pitch,yaw,0)
 action=null;$('cue').textContent=''
 roomLight(false)
 caseLife(dt)
 placeDressingGlass()
 caseOffers(h)
 if(!passing&&h.flight==null&&h.level===1&&z>1.49&&abs(x)<1.08)reach(.171,1.136,3.184,.734,leave)
}

