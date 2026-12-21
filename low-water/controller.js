// Standard browser gamepads. All edges use the same controls as a physical
// key, including releasing a held rope, the flight of a stone, and Back.
// Face positions are standard button indices 0 bottom, 1 right, 2 left,
// 3 top. Nonstandard pads and disconnected, untouched pads are ignored.
const handsOnPad=(()=>{
 const drivers=new Set(),physical=new Set()
 let prior=0,using=false,index=-1,waiting=false,panel=null,wasMap=false
 let left=[0,0],right=[0,0],aimX=0,aimY=0,deviceCheck=0
 let menuTarget=null,nextRepeat=0,vertical=0,classic=false,entered=null
 const templates=new Map()
 function identity(data){
    const known=String(data.id||'')
    classic=/054c|dualshock|dualsense|playstation|sony interactive/i.test(known)
 }
 function button(k){
    return (classic?['×','○','□','△','L1','R1','L2','R2','Touch pad','Options','L3','R3']:['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS'])[k]
 }
 function releaseCode(k,quiet=false){
    drivers.delete(k)
    if(physical.has(k))return
    if(quiet){keys[k]=false;if(k==='KeyQ')restPebble()}
    else releaseGameKey(k)
 }
 function liftAll(){
    for(let k of drivers)releaseCode(k,true)
    aimX=aimY=0;left=right=[0,0]
 }
 function release(){
    physical.clear();liftAll()
    waiting=true;prior=0;menuTarget=null
 }
 function change(use){
    if(using===use)return
    using=use
    document.body.classList.toggle('onPad',use)
    $('contact').textContent=use?button(0):'E'
    $('back').querySelector('span').textContent=(use?button(1):'Space')+' · '
    if(!use){
       for(let [el,t]of templates)if(el.textContent===t.label)el.textContent=t.base
       templates.clear()
    }
 }
 function pointer(){
    if(!using)return
    change(false)
 }
 // Simultaneous inputs must not cancel a held key from the other source.
 function keyboard(code,down){
    if(down){physical.add(code);pointer()}else physical.delete(code)
 }
 function movement(a,b){
    if(!using||!left[0]&&!left[1])return [a,b]
    if(physical.has('KeyA')||physical.has('KeyD')||physical.has('KeyW')||physical.has('KeyS')||physical.has('ArrowUp')||physical.has('ArrowDown'))return [a,b]
    return [-left[1],left[0]]
 }
 function stick(data,k,dead){
    const x=data.axes[k]||0,y=data.axes[k+1]||0
    const len=hypot(x,y)
    if(!Number.isFinite(len)||len<=dead)return [0,0]
    const amt=clamp((len-dead)/(.96-dead))/len
    return [x*amt,y*amt]
 }
 function highlight(node){
    if(!node)return
    node.focus({preventScroll:true})
    node.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function menuEdges(hit,mask,t,dt){
    const root=$('overlay')
    const first=root.firstElementChild
    if(!first||!paused)return
    const focus=document.activeElement
    let up=hit(12),down=hit(13),prev=hit(14),next=hit(15)
    const direction=mask&(15<<12)?mask>>12&15:left[1]<-.473?1:left[1]>.473?2:left[0]<-.473?4:left[0]>.473?8:0
    const fresh=vertical!==direction
    if(direction&&(fresh||t>=nextRepeat)){
       up||=!!(direction&1);down||=!!(direction&2);prev||=!!(direction&4);next||=!!(direction&8)
       nextRepeat=t+(fresh?399:134)
    }
    vertical=direction
    if(first!==panel){
       panel=first
       menuTarget=focus===document.body||!root.contains(focus)?$('go')||$('closePage')||root.querySelector('button'):focus
       highlight(menuTarget)
    }
    if(hit(1)||hit(9)){
       if($('closePage'))$('closePage').click()
       else if(started&&!finished)$('go')?.click()
       else if(hit(9))$('go')?.click()
       return
    }
    if(hit(0)||hit(7)){
       const target=root.contains(document.activeElement)?document.activeElement:menuTarget
       if(target?.matches('button,a,input[type=checkbox]'))target.click()
       return
    }
    const paper=$('underGlass')
    if(paper){
       if(hit(4)||hit(5))$(hit(4)?'beforeLeaf':'afterLeaf')?.click()
       if(hit(2)||hit(3))$(hit(2)?'smallerLeaf':'biggerLeaf')?.click()
       if(hit(11))$('fitPaper')?.click()
       if(right[0]||right[1]){
          paper.focus({preventScroll:true})
          const selector=[right[0],right[1]]
          if(t>(paper.nudge||0)){
             selector.forEach((val,i)=>{
                if(abs(val)>.2)paper.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:i?(val<0?'ArrowUp':'ArrowDown'):(val<0?'ArrowLeft':'ArrowRight')}))
             })
             paper.nudge=t+99
          }
       }
    }else{
       const page=root.querySelector('.paper,.drawer,.chapterBook')||root
       if(right[1]){
          const elem=page.scrollHeight>page.clientHeight+2?page:root
          elem.scrollTop+=right[1]*dt*729
       }
       const scroll=hit(4)?-1:hit(5)?1:0
       if(scroll)root.scrollTop+=scroll*innerHeight*.7
    }
    if(!(prev||next||up||down))return
    const nodes=[...root.querySelectorAll('button:not(:disabled),a[href],select,input:not([type=file]):not(:disabled)')].filter(el=>el.getClientRects().length)
    if(!nodes.length)return
    const current=document.activeElement,step=prev||up?-1:1
    if((prev||next)&&(current?.tagName==='SELECT'||current?.type==='range')){
       if(current.tagName==='SELECT')current.selectedIndex=clamp(current.selectedIndex+step,0,current.options.length-1)
       else step>0?current.stepUp():current.stepDown()
       current.dispatchEvent(new Event('input',{bubbles:true}))
       current.dispatchEvent(new Event('change',{bubbles:true}))
       return
    }
    let old=nodes.indexOf(current)
    // Every menu item reachable by a single axis, including dense rows
    // that wrap differently on a phone or a narrow browser window.
    const target=nodes[old<0?0:(old+nodes.length+step)%nodes.length]
    highlight(target)
    menuTarget=target
 }


 function mapEdges(hit,mask,dt){
    if(hit(1)||hit(3)||hit(8)||hit(9))return openBook()
    if(hit(14)||hit(4))mapKey('ArrowLeft')
    if(hit(15)||hit(5))mapKey('ArrowRight')
    if(hit(13))mapKey('Tab')
    if(hit(2))mapKey('KeyR')
    if(hit(12))mapKey('KeyH')
    const speed=Math.min(innerHeight,innerWidth*1.18)*dt*(mask&64?.191:.891)
    const hand=(right[0]||right[1])?right:left
    if(!phase&&(!pointOfPen.live||hand[0]||hand[1]))penMove({stick:true,movementX:hand[0]*speed,movementY:hand[1]*speed})
    if(hit(0)||hit(7)){
       if(phase)openBook()
       else penIn({stick:true,button:0,movementX:0,movementY:0,preventDefault(){}})
    }
 }
 function blade(k){
    return k*(.277+.723*Math.abs(k))
 }
 function wheel(dt,fine){
    const table=activity?.table&&activity.hand
    const axis=table&&!right[0]&&!right[1]&&!activity?.grinding?.().running?left:right
    const sx=blade(axis[0]),sy=blade(axis[1])
    const zoom=focusing||activity?.zoom
    const speed=(fine?.253:1)*prefs.sensitivity*.01
    if(table){
       aimX=aimY=0
       if(!sx&&!sy)return
       const rate=innerHeight*dt*.961*speed
       benchCursor({movementX:sx*rate,movementY:sy*rate},true)
       return
    }
    let lerp=clamp(dt*21)
    aimX=sx?aimX+(sx-aimX)*lerp:0
    aimY=sy?aimY+(sy-aimY)*lerp:0
    if(aimX||aimY){
       const scale=dt*speed*(zoom?.616:2.689)
       yaw-=aimX*scale
       pitch=clamp(pitch-aimY*scale*.754,-1.32,1.32)
    }
 }
 function press(code){
    pressGameKey({code,repeat:false,preventDefault(){}})
 }
 const groups=new Map()
 function moveKeys(hit,mask,dt){
    // A button held through a scene change has a matching key-up and
    // never starts another action in the new scene.
    const want=new Set()
    const encode=(which,k)=>{
       if(hit(which))groups.set(which,k)
       if(!(mask&(1<<which)))groups.delete(which)
       const key=groups.get(which)
       if(key)want.add(key)
    }
    const work=!!activity&& !inSaddle()
    const table=activity?.table&&activity.hand
    encode(1,activity?'Space':'KeyC')
    encode(2,'ShiftLeft');encode(10,'ShiftLeft')
    encode(4,rowTask?'KeyA':work?'KeyC':'KeyG')
    encode(5,rowTask?'KeyD':'KeyQ')
    encode(6,work?'AltLeft':'KeyZ')
    encode(0,'KeyE');encode(7,'KeyE')
    if(!table||activity.steer||activity.grinding?.().running){
       if(left[1]<-.133)want.add('KeyW')
       if(left[1]>.133)want.add('KeyS')
       if(left[0]<-.152)want.add('KeyA')
       if(left[0]>.152)want.add('KeyD')
    }
    for(let k of drivers)if(!want.has(k))releaseCode(k)
    wheel(dt,!!(mask&64))
    for(let k of want)if(!drivers.has(k)){
       drivers.add(k)
       if(!physical.has(k))press(k)
    }
    if(hit(11))press(work?'KeyR':'KeyF')
    if(hit(12))press('KeyH')
    if(hit(13)&&!activity&&!rowTask)press('KeyN')
    if(hit(14))press('Backspace')
    if(hit(15))press('Enter')
    if(hit(3)||hit(8))press('KeyM')
    if(hit(9))press('KeyP')
 }
 function reading(data,t,dt){
    if(!data){
       if(index<0)return
       if(using&&!paused&&started&&!finished)pause()
       liftAll();groups.clear();change(false)
       prior=0;index=-1;panel=null;entered=null;waiting=false
       return
    }
    if(data.index!==index){
       identity(data);index=data.index
       if(using){change(false);change(true)}
    }
    let mask=0
    for(let k=0;k<16;k++){
       const b=data.buttons[k]
       if(b&&(b.pressed||b.value>(k===6||k===7?.35:.596)))mask|=1<<k
    }
    const changed=mask&~prior
    prior=mask
    const aim=stick(data,2,.141),motion=stick(data,0,.168)
    const fresh=changed||Math.max(abs(motion[0]),abs(motion[1]),abs(aim[0]),abs(aim[1]))>.096
    if(waiting){
       // On return to the tab, pause at rest until buttons are released.
       if(!mask&&!fresh)waiting=false
       return
    }
    if(fresh&&!using)change(true)
    if(!using&&!drivers.size)return
    const hit=k=>!!(changed&(1<<k))
    if(paused!==entered||wasMap!==fieldMap||transition){
       liftAll();groups.clear();vertical=0
       if(paused)panel=null
       entered=paused;wasMap=fieldMap
    }
    if(transition)return
    left=motion;right=aim
    if(paused)menuEdges(hit,mask,t,dt)
    else if(fieldMap)mapEdges(hit,mask,dt)
    else moveKeys(hit,mask,dt)
 }
 function frame(t,dt){
    if(document.hidden||t<deviceCheck)return
    if(!navigator.getGamepads){deviceCheck=Infinity;return}
    let chosen=null
    try{
       for(const next of navigator.getGamepads()){
          if(!next||next.connected===false||next.mapping!=='standard')continue
          if(next.index===index){chosen=next;break}
          if(!chosen||next.buttons.some(b=>b.pressed))chosen=next
       }
    }catch{
       deviceCheck=t+5e3
    }
    if(!chosen)deviceCheck=t+347
    reading(chosen,t,dt)
 }


 function words(original){
    const tips={E:button(0),C:activity?button(4):button(1),Q:button(5),F:button(11),M:button(3),H:'↑',G:button(4),
       Z:button(6),P:button(9),R:button(11),N:'↓',Space:button(1),Shift:button(2),Enter:'→',Backspace:'←',
       W:'Stick ↑',S:'Stick ↓',D:'Stick →'}
    const oars=rowTask&&/oar|stroke/i.test(original)
    return original.replace(/\bE or (?:the )?(?:mouse(?: button)?|click(?: and hold)?)\b/gi,'E')
      .replace(/\bthe (?:click|mouse(?: button)?) or E\b/gi,'E')
      .replace(/\b(?:the |your )?(?:Mouse or J L|Mouse or J and L|Mouse or arrows|Mouse|J L|I J K L)\b/gi,'Right stick')
      .replace(/\bholding (?:the )?Right stick\b/gi,'holding E')
      .replace(/\bW ?A ?S ?D\b/g,'Left stick')
      .replace(/\bA *(?:\/|and|or) *D\b/g,oars?button(4)+' / '+button(5):'Stick ← →')
      .replace(/\bA(?= *[·/] | {2,})/g,'Stick ←')
      .replace(/\b(?:E|C|Q|F|M|H|G|Z|P|R|N|W|S|D|Space|Shift|Enter|Backspace)\b/g,k=>tips[k])
      .replace(/\bclick\b/gi,s=>(s[0]==='C'?'Press ':'press ')+button(0))
 }
 function prompts(){
    if(!using||paused)return
    for(let id of (fieldMap?['bookFoot','markHint']:['cue','label','stance','warning','cycle','map','help'])){
       const obj=$(id)
       if(!obj||obj.childElementCount)continue
       let s=obj.textContent
       if(!s)continue
       const pair=templates.get(obj)
       if(pair?.label===s)continue
       const label=id==='help'?'↑ · Hint':id==='bookFoot'?(!phase?'← →   stories    ↓   nearby    '+button(2)+'   main    ':'')+'↑   '+(inkRoute?'hide':'trace')+' route    '+button(3)+'   fold':
          id==='markHint'&&!phase?'Point with stick   ·   '+button(0)+'   mark   ·   Hold '+button(4)+' on the road':words(s)
       if(s===label)continue
       templates.set(obj,{base:s,label})
       obj.textContent=label
    }
 }
 return {frame,keyboard,movement,pointer,release,button,prompts,words,reading,held:k=>drivers.has(k),get using(){return using},get dragging(){return using&&groups.get(7)==='KeyE'&&drivers.has('KeyE')}}
})()
addEventListener('gamepaddisconnected',()=>{if(handsOnPad.using)handsOnPad.frame(performance.now(),0)})
addEventListener('pointerdown',()=>handsOnPad.pointer(),{capture:true})


function padControls(){
 const key=handsOnPad.button
 return `<dl class="guide padKeys">
   <dt>Left stick</dt><dd>Walk. Push a little to ease forward. Hold ${key(2)} to run or canter.</dd>
   <dt>Right stick</dt><dd>Look around. Hold ${key(6)} to slow your aim. In town at night, hold it to listen and use the left stick to lean to either side or look over a load. At a workbench either stick moves the hand.</dd>
   <dt>${key(0)} or ${key(7)}</dt><dd>Talk, take or use. Hold to pull, cast or aim. Hold to shelter behind a rock. Underwater, stop and hold to brace the stick on firm ground.</dd>
   <dt>${key(1)}</dt><dd>Crouch, dive or surface. At work, step away. In the saddle, dismount.</dd>
   <dt>${key(5)}</dt><dd>During the escape, toss a stone. Hold and release to throw over a fence.</dd>
   <dt>${key(3)} or ${key(8)}</dt><dd>Open or fold the sketch. Move either stick to point, ${key(0)} to mark a place. Use ← → to turn pages, ↓ for a nearby story, ↑ to trace a path and ${key(2)} to return to Boston. Near the ford, check your bearings.</dd>
   <dt>${key(4)}</dt><dd>Hold to check your route as you walk. While holding it, use ${key(0)} to ask a passerby for help. At a workbench, undo a move where possible.</dd>
   <dt>↑ and ↓</dt><dd>Up asks for directions or a hint. Down moves on to supper when the day’s work is done. On Sunday night you can return to the afternoon before you cross.</dd>
   <dt>← and →</dt><dd>Repeat the last line, or skip to the next one.</dd>
   <dt>Right stick press</dt><dd>Whistle for the mare. When carrying the church bench, put it back where it started.</dd>
   <dt>In the boat</dt><dd>Push forward to pull both oars or alternate the shoulder buttons ${key(4)} and ${key(5)}. Pull back to slow, back up, or turn in place with one oar. At the long wharf, push forward to pole and pull back to plant the pole.</dd>
   <dt>${key(9)}</dt><dd>Pause or resume. Use ↑ ↓ to move through menus, ← → to change settings. Scroll with the right stick. Press ${key(1)} to go back.</dd>
   <dt>Flour skids</dt><dd>Push the left stick toward the end that’s running ahead. Hold ${key(0)} to slow both ends at once.</dd>
   <dt>Old papers</dt><dd>${key(4)} and ${key(5)} turn pages. Zoom out with ${key(2)}, in with ${key(3)}. Pan with the right stick. Press it to see the page again.</dd>
 </dl>`
}

