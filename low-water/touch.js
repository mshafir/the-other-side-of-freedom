// Use the same view ray for mouse, keyboard and touch. The marker follows the actual contact point.
let contacts = [],
  challenged = null,
  deadline = 0;
function reach(a, h, b, r, fn) {
  contacts.push({ p: new V(a, h, b), r, fn });
}
function reachPerson(a,h,b,r,fn){
 contacts.push({p:new V(a,h,b),r,fn,person:true})
}
function update(dt) {
  if (SIMULATION) recordPlayStep(dt)
  contacts.length = 0;
  directHand.begin()
  const key = $("contact");
  key.hidden = true;
  tick(dt);
  ironwork.pose()
  carryWater()
  wellWorks.update(dt)
  secondSun.update(dt)
  pocket.tick(dt)
  onionThrow.contacts(dt)
  setBothFeet()
  if(activity||rowTask||room||phase){offering.visible=false;marketGift.visible=false}
  if(activity&&!activity.interact)return
  if (!room&&!activity) mechanisms(dt);
  if (transition || boatTrip) return;
  if (challenged) {
    let g = challenged;
    if (time > deadline || dist(g.x, g.z) > 13) {
      challenged = null;
    } else
      reachPerson(g.x, g.group.position.y + 1.35, g.z, 0.82, () => {
        challenged = null;
        const boy=g===guards[3]
        g.alert = 0;
        g.mode = "walk";
        g.trail = [];
        g.goal = null;
        g.wait = 2;
        if(journey.kits.recognized){
          excusedUntil=time+17
          converse('coalPass2',boy?'listWellYes':'coalPass3')
        }else if(journey.ward&&!journey.vouched){
          excusedUntil=time+16
          speech(boy?'listHart':'liveWard6')
        }else if (journey.vouched) {
          excusedUntil=time+19;
          speech('postWord',boy?'listMare':'postPass2')
        }else if (bribe) {
          bribe = false;
          excusedUntil = time + 14;
          speech('ivSay', boy?'listCoat':'ivPass');
        } else {
          excusedUntil = time + 9;
          investigate(g, 17, 65, 9);
          speech(80);
        }
      });
  }
  if (!contacts.length) return;
  C.updateMatrixWorld(true);
  const point=directHand.position()
  const aimed=point&&contactAt(point)
  if(aimed)directHand.underPointer()
  const chosen=aimed||contactAt()
  if(!chosen)return
  const {p,fn,person,bearing}=chosen
  const pin=p.clone().project(C)
  action=fn
  key.hidden=!!(person&&listening()&&activity?.kind!=='landing'||inPrologue&&activity?.pulling)
  key.classList.toggle('human',!!person)
  if(bearing)pin.x=clamp(pin.x+58/innerWidth,-.93,.94)
  if(person){
     // Look at an actor's face, keep the key off it.
     const chest=p.clone()
     chest.y-=.193
     const mark=chest.project(C)
     pin.y=clamp(mark.y,-.81,.91)
  }
  $("cue").textContent=""
  key.style.left=50+pin.x*50+"%"
  key.style.top=50-pin.y*50+"%"
  if(!key.hidden&&pin.y<-.33&&abs(pin.x)<.863&&voiceId!=null&&prefs.captions&&!activity?.table)
     $('sub').classList.add('aboveHands')
}

// Only objects the current scene already offers can be used. At a free
// cursor use the ray through the pointer and a narrower grip. A bearing,
// a distant boat or a mark in the river still requires aiming the view.
function contactAt(point=null){
  let best=Infinity,hit=null
  const projection=C.projectionMatrix.elements
  for(const item of contacts){
    const {p,r,person,bearing}=item
    const local=p.clone().applyMatrix4(C.matrixWorldInverse)
    const depth=-local.z
    if(depth<.04||point&&(bearing||depth>4.2))continue
    const pin=p.clone().project(C)
    if(abs(pin.x)>.98||abs(pin.y)>.98)continue
    let d=hypot(local.x,local.y),radius=r+.018*depth
    if(point){
       const dx=(pin.x-point.x)*depth/projection[0]
       const dy=(pin.y-point.y)*depth/projection[5]
       // Preserve the grip on the little E just above the object.
       const cap=depth/projection[5]
       const rise=person?-.193:Math.min(.24,cap*48/innerHeight)
       d=hypot(dx,dy-clamp(dy,-Math.max(rise,0),-Math.min(rise,0)))
       radius=Math.min(radius,Math.max(.157,cap*.204),person?.375:.439)
    }
    const error=d/radius
    if(error<=1.12&&error<best){best=error;hit=item}
  }
  return hit
}

// A short press is a tap. Motion before a grip is a camera turn. Do not
// queue a callback on a prop that may move, be put away or change hands.
const directHand=(()=>{
  let point=null,pending=null,touched=false,grip=null,keyGrip=null,hovered=false
  function position(){
     if(document.pointerLockElement||handsOnPad.using||paused||transition||fieldMap||
        activity?.table||activity?.zoom||rowTask||boatTrip||dive||focusing)return null
     return point
  }
  function locate(e){
     point={x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight}
  }
  function cancel(){
     if(pending)clearTimeout(pending.timer)
     pending=null
  }
  function clear(){
     cancel();point=grip=keyGrip=null;hovered=false
     if(touched){canvas.style.cursor='';touched=false}
  }
  function commit(){
     const down=pending
     cancel()
     if(!down||!position()||room!==down.room||phase!==down.phase||activity!==down.act)return
     const hit=contactAt(point)
     if(!hit||hit.p.distanceToSquared(down.p)>.34)return
     action=hit.fn
     grip=hit.p
     drag=null;pressAt=null;holding=true
     use()
  }
  function press(e){
     if(e.button!==0||document.pointerLockElement||activity?.table)return false
     locate(e)
     if(!position()||!contacts.length||activity&&!activity.interact)return false
     const target=contactAt(point)
     const centered=action&&contacts.find(t=>t.fn===action)
     if(!target&&!centered)return false
     const distant=!target&&(centered.bearing||centered.p.distanceTo(C.position)>4.2)
     // Dragging empty space must not operate the object in the centre.
     drag=[e.clientX,e.clientY]
     holding=false;pressAt=distant?drag:null
     canvas.setPointerCapture(e.pointerId)
     cancel()
     if(target&&activity?.immediate){
        drag=null;pressAt=null
        action=target.fn
        use()
        return true
     }
     if(target){
        pending={id:e.pointerId,room,phase,act:activity,p:target.p.clone(),timer:setTimeout(commit,130)}
     }else point=null
     return true
  }
  function motion(e){
     if(!drag){
        if(!grip&&e.target===canvas&&e.pointerType!=='touch')locate(e)
        return true
     }
     if(pending&&hypot(e.clientX-drag[0],e.clientY-drag[1])<6)return true
     cancel();point=null
     return false
  }
  function release(e){
     if(pending?.id===e.pointerId){
        if(drag&&hypot(e.clientX-drag[0],e.clientY-drag[1])<6)commit()
        else cancel()
     }
     if(e.pointerType==='touch')point=null
     grip=null
  }
  return {position,press,motion,release,clear,
     key(down){
        if(!down){keyGrip=null;return}
        const target=position()&&contactAt(point)
        keyGrip=target&&target.fn===action?target.p.clone():null
     },
     gripped:p=>!!(grip&&p.distanceToSquared(grip)<.34||keyGrip&&p.distanceToSquared(keyGrip)<.34),
     underPointer(){
        hovered=true
        if(!touched){canvas.style.cursor='pointer';touched=true}
     },
     begin(){
        if(touched&&!hovered){canvas.style.cursor='';touched=false}
        hovered=false
     }
  }
})()

function challenge(g) {
  asked = true;
  currentTalker = g;
  challenged = g;
  deadline = time + 5;
  excusedUntil = deadline;
  g.wait = 5;
  g.alert = 0;
  const boy=g===guards[3]
  speech(journey.kits.recognized?(boy?'listWell':'coalPass'):
     journey.ward&&!journey.vouched?'liveWardNight':boy?'listKing':52);
  currentTalker=g
}
// Short impacts tied to the moving part, scheduled on the audio clock.
function impact(freq, delay = 0, volume = 0.08, decay = 0.08) {
  if (!audio||SIMULATION) return;
  let start = audio.currentTime + delay;
  for (let mult of [1, 1.58, 2.36]) {
    const src = audio.createOscillator(),
      gain = audio.createGain();
    src.frequency.value = freq * mult;
    gain.gain.setValueAtTime(volume / mult, start);
    gain.gain.exponentialRampToValueAtTime(0.00001, start + decay / mult);
    src.connect(gain).connect(effects);
    src.start(start);
    src.stop(start + decay);
  }
}
let shutterGoal = 3.31
const bellMount = new T.Group();
S.add(bellMount);
bellMount.position.set(-18, 3.87, 61.4);
let bellBody = mesh(
  new T.LatheGeometry(
    [
      [0.03, 0],
      [0.133, -0.024],
      [0.169, -0.09],
      [0.183, -0.23],
      [0.221, -0.284],
      [0.25, -0.301],
      [0.253, -0.325],
      [0.22, -0.325],
      [0.176, -0.265],
      [0.136, -0.1],
      [0.03, -0.03],
    ].map((p) => new T.Vector2(...p)),
    28,
  ),
  new T.MeshStandardMaterial({
    color: 0xbe8943,
    roughness: 0.44,
    metalness: 0.36,
    side: T.DoubleSide,
  }),
  bellMount,
);
function mechanisms(dt) {
  const ease = 1 - Math.exp(-dt * 8);
  let t = time - lastBell;
  bellMount.rotation.z = sin(t * 10) * Math.exp(-t * 1.8) * 0.83;
  bellTongue.rotation.z = .28*sin(t*12.12-.12)*Math.exp(-t*1.51)+.01*sin(time*2)
  box.position.x += ((boxMoved ? 4.87 : 6) - box.position.x) * ease;
  yardMechanisms(dt,ease)
}
