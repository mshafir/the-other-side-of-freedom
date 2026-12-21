lines.push(...SCRIPT.map((row,i) => DUBBING[37+i]?.[1]||row[1]));
let befriended = false,
  coatWon = false,
  barrelPlan = false,
  met = false,
  room = "",
  indoor,
  returnSpot,
  fitted = false,
  waterCup = false,
  helped = false,
  horse = false,
  trained = false,
  bribe = false,
  invited = false,
  supper = false,
  quiet = false,
  noiseLevel = 0,
  excusedUntil = 0,
  asked = false,
  win = false,
  weight = 0,
  boatTrip = false,
  landingTime = 0;
// Preserve the street seed after moving the three painted signs to house().
for(let i=0;i<15300;i++)rand()
const gateWeights = [2,3,5,7]
const hoist = gateWeights.map((_,i)=>groupAt(S,7.492,2.928,56.694+i*.462))
function enter(which,opened=false) {
  $("tools").classList.toggle("finale", phase >= 2);
  returnSpot = [x, z];
  if(!opened)cue('latch',.315,.24,.89+Math.random()*.122)
  else cue('shut',.163,-.17,.912,.298)
  room = which;
  enterLight(room)
  supper = false;
  const address=room==="landing"?"circle":room
  indoor = rooms[address] ??= address==='lease'?theInnerRoom():interior(address);
  x = 0;
  z = 2.05;
  yaw = room === "workshop" ? -.732 : 0;
  pitch = -0.17;
  // The thumb latch can finish during tick(). The renderer draws this
  // room immediately, before indoors() first has a chance to move us.
  C.position.set(x,1.54,z)
  C.rotation.set(pitch,yaw,0)
  C.updateMatrixWorld(true)
  keys = {};
  crouch = false;
  chart = false;
  showChart();
  action = null;
  $("cue").textContent = "";
  $("stance").textContent = "";
  $("label").style.opacity = 0;
  clearTimeout(label.timer);
  $("label").textContent = "";
  $("aim").hidden = true;
  $("warning").textContent = "";
  staff.visible = false;
  R.shadowMap.needsUpdate = true;
  if(room==="workshop")visitJoiner()
  if (room === "tavern") {
    arriveCrown()
  }
  if (room === "home") {
    quiet = false;
    noiseLevel = 0;
    setSupper()
  }
  if (room === "stable") {
    ridingHorse.visible=false
    if(!befriended)speech("mountIntro",55)
    else speech('mountCall')
  }
  if(room==='lease')enterLease()
  inspectInside();displayPot()
}
function leave() {
  const face=places[room]?.front||-1
  cue('shut',.253,-.28,.862+Math.random()*.161)
  let oldRoom=room
  if(oldRoom==='lease'&&silverStory().glass===1){
     // Loaned to Boston for a few minutes. Leave it inside the door.
     silverStory().glass=-1
     cue('mallet',.052,-.278,.873)
  }
  underRoof.removeFromParent()
  room = "";
  $("stance").textContent = "";
  crouch = false;
  [x, z] = returnSpot;
  eye = height(x, z) + 1.6;
  yaw = face===1?PI:0;
  pitch = -0.08;
  C.position.set(x,eye,z)
  C.rotation.set(pitch,yaw,0)
  C.updateMatrixWorld(true)
  action = null;
  R.shadowMap.needsUpdate = true;
  if (!phase && !supper) {
    labelOnce("out", "M · Village map    H · Hint");
    if(oldRoom==="stable"&&befriended) {
      journey.mountAt=null;saddleReady()
      labelOnce("outForRide","Look at the saddle to ride   ·   F whistles for her on the road")
    }
    if(oldRoom==="workshop"&&!journey.day&&!journey.jail&&!spoken.has("outside")){spoken.add("outside");speech("lead","street")}
  }
}
function escapeHome(side) {
  leave();
  beginNight();
  asked = false;
  excusedUntil = 0;
  if (side) {
    x = 6;
    z = 85;
    yaw = 0;
    lastDry = [x, z];
    label("The window · The livery is ahead on your right.");
  }
  speech(6, 51);
}
function roomLight(sleeping=false){
  const {candles,people,motes}=indoor
  shadowInRoom()
  // Re-light the room as the keeper turns or the player moves a tool.
  if(!(indoor.nextShadow>time&&indoor.nextShadow-time<.12)){
    R.shadowMap.needsUpdate=true
    indoor.nextShadow=time+(quality<2?.083:.032)
  }
  fireHour.value=time
  indoor.scene.userData.shopMotion?.(time,indoor.counter)
  motes.position.y = 0.08 * sin(time);
  motes.position.x = 0.24 * sin(time * 0.28);
  candles.forEach(
    (l, i) =>
      (l.intensity =
        (sleeping ? 0.18 : 1) *
        (l.userData.power ?? (l.userData.heat ? 8 : 2.16)) *
        (0.92 + 0.08 * sin(19 * time + i) + 0.06 * sin(7 * time))),
  );
  for(let light of candles){
    let tip=light.userData.wick?.userData.head
    if(!tip)continue
    tip.visible=!sleeping
    tip.rotation.z=.107*sin(time*9.553+light.position.x)
    tip.scale.y=.922+.092*cos(time*13.419+light.position.z)
    if(sleeping)light.intensity=0
  }
  people.forEach((o, i) => {
    o.visible = !sleeping;
    o.rotation.z = 0.009 * sin(time * 1.7 + i);
  });
}
function indoors(dt) {
  if(room==='lease')return walkCase(dt)
  const { obstacles } = indoor;
  let sleeping = room === "home" && supper;
  fireLow.value=sleeping?.265:1
  if (room === "home") indoor.fill.intensity = sleeping ? 0.25 : 0.67;
  let a =
      Number(!!(keys.KeyW || keys.ArrowUp)) -
      Number(!!(keys.KeyS || keys.ArrowDown)),
    b = Number(!!keys.KeyD) - Number(!!keys.KeyA);
  ;[a,b]=handsOnPad.movement(a,b)
  if(room==='circle'&&(indoor.scene.userData.reunion.reach||journey.coda>=4))a=b=0
  if(room==='office'&&reply===2)a=b=0
  yaw += dt * 1.48 * ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0));
  let speed = (dt * (crouch ? 1.07 : 2.26)) / Math.max(1, hypot(a, b));
  let nx = x + speed * (b * cos(yaw) - a * sin(yaw)),
    nz = z - speed * (a * cos(yaw) + b * sin(yaw));
  function ok(u, v) {
    return (
      abs(u) < 4.37 &&
      clearHall(u,v) &&
      !obstacles.some(([i, j, w, d]) => abs(u - i) < w && abs(v - j) < d)
    );
  }
  if (ok(nx, z)) x = nx;
  if (ok(x, nz)) z = nz;
  if (a || b) {
    moveTime += dt * 8;
    if (time > stepAt) {
      soundStep(indoor.footfall||'floor')
      stepAt = time + 0.51;
    }
  }
  C.position.set(x, (crouch ? 1.01 : 1.54) + 0.02 * sin(moveTime), z);
  C.rotation.set(pitch, yaw, 0);
  $("cue").textContent = "";
  action = null;
  roomLight(sleeping)
  if (phase === 4) return returnHome(dt);
  if(room==="home")return mealTick(dt)
  if (dist(0, 3.4) < 2.1) reach(0, 1.24, 3.57, 0.85, leave);
  if(indoor.counter)return offerCounter(dt)
  if (room === "workshop") {
    workshopTick(dt)
  } else if (room === "tavern") {
    commonRoom(dt)
  } else if (room === "stable") {
    let {man,pace}=indoor.scene.userData.groom
    const talking=listening()&&roleOf(voiceId)==='groom'
    const look=Math.atan2(x-man.position.x,z-man.position.z)
    man.rotation.y=look
    pace(0,0,.08*sin(time*1.45),talking)
    if(dist(2.027,-2.287)<3.85)reachPerson(2.027,1.386,-2.287,.41,()=>{
      if(befriended)speech('mountTwo','mountCall')
      else speech(trained?'mountLow':'mountIntro')
    })
    let mare = indoor.people[0],
      near = dist(0, -1.4) < 2.8,
      calm = horse || (trained && crouch);
    mare.rotation.y +=
      ((near ? (calm ? -1.48 : -0.26) : -0.75) - mare.rotation.y) *
      Math.min(1, dt * 2);
    mare.position.z +=
      ((near ? (calm ? -0.98 : -1.99) : -1.4) - mare.position.z) *
      Math.min(1, dt * 1.8);
    if (!trained && dist(-3.5, 2) < 1.65)
      reach(-3.5, 1.13, 2, 0.48, () => {
        trained = true;
        fx(false);
      });
    if (!horse && dist(0, -1.4) < 2.7)
      reach(0, 1.21, mare.position.z, 1.04, () => {
        if (trained && crouch) {
          befriended = horse = true;
          cue('snort',.19)
          speech('mountOne','mountTwo','mountCall')
          fx(false);
        } else label("She shies away. Bring oats and lower yourself.");
      });
  }
}
function balance() {
 return gateWeights.reduce((sum,n,i)=>sum+(weight>>i&1?n:0),0)
}
function chapterPrompt() {
  if (phase === 1 && x > 13 && z < 64 && z > 44)
    labelOnce(
      "lookout",
      "Listen for the watch in the orchard. Q throws a stone.",
    );
  if (!phase) {
    if (dist(-14, 60.7) < 2.38)
      reach(-14, 3.15, 59.8, 0.9, () => enter("tavern"));
    if (dist(13, 75.4) < 2.26)
      reach(13, 3.15, 74.8, 0.9, () => enter("stable"));
    if (dist(1, 84.5) < 2.26)
      reach(1, 3.15, 83.8, 0.9, () => enter("workshop"));
  }
  if (phase === 1 && horse && dist(13, 75) < 3)
    reach(13, 3.15, 74.8, 0.9, () => {
      investigate(guards[0], 13, 76, 24);
      investigate(guards[4], 6, 50, 32);
      guards[4].trail = detour(guards[4], 6, 50);
      mareOutside.visible = true;
      horse = false;
      excusedUntil = time + 6;
      label("The watch is coming. Get clear of the yard.");
    });
}
const mareOutside = cast(S, "mare", 12, 76, -1.4, 1.85);
mareOutside.position.y = height(12, 76);
mareOutside.visible = false;
// Cross the marsh during breaks in the passing light, then steer by alternating strokes.
const farLamp = new T.PointLight(0xff983b, 0, 14);
S.add(farLamp);
let farGlow = mesh(rock, new T.MeshBasicMaterial({ color: 0xffce6f }));
farGlow.scale.setScalar(0.13);
const bow = new T.Group();
S.add(bow);
bow.visible = farGlow.visible = false;
let exposure=0
// A short, player-paced coda. Keep Violet on the other side of the door until it opens.
let reply = 0;
function arrived() {
  phase = 4;reply=0;
  bow.visible = false;hideGround();
  enter("office");freshPass()
  x = 0;
  z = 1.5;
  pitch = -0.3;
  yaw = 0;
  speech(journey.ashore?'ckAsk':"officer");
}
function returnHome(dt){
  if(room==='office')return issuePass(dt)
  if(room==='circle')return meetAgain(dt)
  waitOnStairs(dt)
}
if (CAST.cask) {
  for (let [u,v] of yardBarrels){
    if(u===-14&&v===65)continue // comes indoors on the second bell
    let barrel = cast(S, "cask", u, v, u, 1.02);
    barrel.position.y = height(u, v);
    sceneryTiles.push({o:barrel,u,v,r:63})
  }
}
