// Street layout in world metres. The same solid rectangles drive movement and visibility.
const walls = [],
  lamps = [],
  people = [],
  guards = [],
  stacks = [];
let crouch = false,
  gateOpen = false,
  lastBell = -30,
  tossTime = -30,
  caught = 0,
  pursuits = 0,
  safe = false,
  routeName = "",
  pebble = null,
  talkUntil = 0,
  silent = false;
const lots=new Map(),emptyLot=[],trunks=new Map()
function spatialRegister(map,u,v,w,d,item){
 for(let i=Math.floor((u-w)*.125);i<=Math.floor((u+w)*.125);i++)for(let k=Math.floor((v-d)*.125);k<=Math.floor((v+d)*.125);k++){
  let key=4096*i+k
  if(!map.has(key))map.set(key,[])
  map.get(key).push(item)
 }
}
function nearLot(map,u,v){return map.get(Math.floor(u*.125)*4096+Math.floor(v*.125))||emptyLot}
function wall(x, z, w, d, h = 2.5) {
  const r = { x, z, w: w / 2, d: d / 2, h };
  spatialRegister(lots,x,z,r.w+.91,r.d+.91,r)
  walls.push(r);
  return r;
}
function solid(u, v, pad = 0.29, low = false) {
  return (pad>.9?walls:nearLot(lots,u,v)).some(
    (r) =>
      !r.open &&
      !(low && r.gap) &&
      abs(u - r.x) < r.w + pad &&
      abs(v - r.z) < r.d + pad,
  );
}
function blocked(a, b, x, z, low = false) {
  // Segment versus the horizontal footprint of each opaque obstacle.
  for (let r of walls) {
    if (r.open || r.h < (low ? 1 : 1.55)) continue;
    let t0 = 0,
      t1 = 1;
    for (let [s, d, h] of [
      [a - r.x, x - a, r.w],
      [b - r.z, z - b, r.d],
    ]) {
      if (abs(d) < 0.0001) {
        if (abs(s) > h) t1 = -1;
        continue;
      }
      let m = (-h - s) / d,
        n = (h - s) / d;
      t0 = Math.max(t0, Math.min(m, n));
      t1 = Math.min(t1, Math.max(m, n));
    }
    if (t0 <= t1) return true;
  }
  return false;
}
function slats(a, b, z, h = 2.55, base = 0) {
  const r = wall((a + b) / 2, z, b - a, 0.23, h);
  r.gap = !!base;
  for (let u = a; u < b; u += 0.27) {
    let y = height(u, z) - 0.13;
    const bottom=base?2.243:base
    put(
      cube,
      u,
      y + (h + bottom) / 2,
      z,
      0.26,
      h - bottom + j(0.18),
      0.15,
      rand() < 0.5 ? 0x775439 : 0x634230,
    );
  }
  for (let k of base?[h-.458]:[h-.4,.42])
    put(cube, (a + b) / 2, 1.89 + k, z + 0.13, b - a, 0.14, 0.14, wood);
  return r;
}
function stack(u, v, h = 1.36, w = 1.65) {
  let y = height(u, v);
  wall(u, v, w, 1.5, h).cargo=true;
  if(!storeGoods(u,v,h,w))packingCases(u,y,v,h,w)
  stacks.push([u,v])
}
// Changing the number of active lights made WebGL recompile dozens of
// materials each time a sentry went out of sight. Lanterns keep individual
// flame, glow and gameplay positions, sharing a constant set of light slots.
const lampPool = Array.from({length:5},()=>{
  const lamp=new T.PointLight(0xff9d45,0,9,1.65)
  S.add(lamp)
  return lamp
})
const lampViews=[]
function lightLanterns(cam){
  let used=0
  for(let [l] of lamps){
     if(!(l.intensity>.002))continue
     let parent=l.parent
     while(parent&&parent!==S&&parent.visible)parent=parent.parent
     if(parent!==S)continue
     const o=lampViews[used]??={where:new V(),score:0}
     l.getWorldPosition(o.where)
     let d=cam.position.distanceToSquared(o.where)
     if(d>7289)continue
     o.light=l;o.intensity=l.intensity;o.score=d/(l.intensity+.57)
     used++
  }
  for(let lamp of lampPool){
     lamp.intensity=0
     if(!used)continue
     let k=0
     for(let j=1;j<used;j++)if(lampViews[j].score<lampViews[k].score)k=j
     let focus=lampViews[k]
     lamp.intensity=focus.intensity
     lamp.color.setHex(focus.light.userData.tint??0xff9d45)
     lamp.distance=focus.light.userData.throw??9
     lamp.userData.from=focus.light
     lamp.position.copy(focus.where)
     lampViews[k]=lampViews[--used];lampViews[used]=focus
  }
}
function lamp(parent,u,y,v,power){
 const holder=new T.Group()
 holder.position.set(u,y,v)
 parent.add(holder)
 holder.intensity=0
 lamps.push([holder,power])
 return holder
}
function actor(path,guard=false,color=0xffffff){
 const group=new T.Group()
 S.add(group)
 const npc={group,path,guard,color}
 if(guard){
    npc.bail=new T.Group()
    group.add(npc.bail)
    npc.light=lamp(npc.bail,0,-.324,0,11)
 }
 people.push(npc)
 if(guard)guards.push(npc)
 resetActor(npc)
}
function resetActor(g) {
  let [[x, z], [u, v]] = g.path;
  Object.assign(g, {
    x,
    z,
    i: 1,
    yaw: Math.atan2(u - x, v - z),
    alert: 0,
    mode: "walk",
    goal: null,
    timer: 0,
    wait: 0,
    stride: 0,
    doubt:0, lastGlimpse:-10, boot:0,nextFoot:0,
    foolAt:null,
    trail: [],
  });
  g.group.position.set(x, height(x, z), z);
  g.group.rotation.y = g.yaw;
}
function buildStreet() {
  for (let [u, v] of [
    [-22, 13],
    [-40, 23],
    [-14, 37],

  ])
    wall(u, v, 7.25, 5.3, 4);
  for (let [u, v] of [
    [-14, 57],
    [-25, 66],
    [-23, 42],
    [-14, 78],
    [1, 81],
    [13, 72],
    [0, 39],
    [-27, 30],
    [5, 23],
    [11, 43],
    [-6, 93],
  ]) {
    house(u, v);
    wall(u, v, 7.25, 5.3, 4);
  }
  // Tavern, cart road, loading shed and the break in the orchard fence.
  slats(-34, -21, 56);
  slats(-17, -10, 56);
  slats(-3, 4, 56);
  slats(8, 16, 56);
  slats(16, 19, 56, 2.6, 1.28);
  slats(19, 26, 56);
  for (let u of [4, 8]) {
    wall(u, 56, 0.2, 9, 3);
  }
  slats(4, 5, 56);
  slats(7, 8, 56);
  shutterWall = wall(6, 56, 2, 0.25, 2.6);
  shutter=groupAt(S,6,3.31,56)
  box=groupAt(S,6,2.689,57.3)
  wall(15.219,56.634,.932,.744,1.05)
  wall(14.509,57.793,.1,.1,1.34)
  boxWall = wall(6, 57.3, 1.55, 1.43, 1.32);
  for (let a of [-32, 24]) {
    wall(a, 65, 0.4, 52);
    for (let v = 39; v < 91; v += 0.52)
      put(cube, a, 3, v, 0.24, 2.8 + j(0.3), 0.5, wood);
  }
  slats(-32,24,90.8);
  for (let i = 0; i < 36; i++) {
    let a = rand() < 0.5 ? rand() * 5 + 19 : -31 + rand() * 4;
    tree(a, 40 + rand() * 48, 0.65 + rand() * 0.5);
  }
  for (let v = 43; v <= 79; v += 6) tree(15 + j(1), v, 1.05);
  for (let u = -31; u <= 22; u += 4) tree(u, 89 + j(2), 1.3);
  for (let p of [
    [-9, 75],
    [-7.3, 75],
    [-10, 74, 2.15],
    [-3, 70, 1.25, 3],
    [-12, 66, 2],
    [-16, 64],
    [-21, 61],
    [-4, 61],
    [-8, 52],
    [-18, 48],
    [-6, 41],
    [3, 65, 1.9],
    [9, 63],
    [12, 51],
    [1, 29],
    [-8, 18],
    [-1, 11],
    [5.274, 10.366, 1.288, 1.811],
    [6, 71],
    [11, 28],
    [-17, 29.01],
  ])
    stack(...p);
  for (let [u, v] of [
    [-18, 61],
    [4.5, 61],
    [14.509, 57.793],
    [-8, 33],
  ]) {
    put(pole, u, 3.14, v, 0.12, 3.3, 0.12, wood);
    lamp(S, u, 4, v + 0.22, 16);
  }
  actor(
    [
      [-7, 64],
      [-7, 71],
      [-18, 71],
      [-18, 62],
      [-7, 62],
    ],
    true,
    0x723f2f,
  );
  actor(
    [
      [-19, 52],
      [-19, 60],
      [-19, 49],
      [-2, 49],
      [-2, 52],
    ],
    true,
    0x304156,
  );
  actor(
    [
      [8, 30],
      [8, 13],
      [-5, 13],
      [-5, 30],
    ],
    true,
    0x644532,
  );
  actor(
    [
      [-5, 6],
      [5, 6],
      [5, 3],
      [-17, 3],
      [-17, 6],
    ],
    true,
    0x364454,
  );
  actor(
    [
      [20, 39],
      [20, 52],
      [15, 52],
      [15, 39],
    ],
    true,
    0x493728,
  );
  actor(
    [
      [-12.1, 60.7],
      [-8.7, 60.7],
      [-8.7, 62.8],
      [-12.1, 62.8],
    ],
    false,
    0xb88256,
  );
  actor(
    [
      [-23, 70],
      [-19, 70],
      [-19, 78],
      [-23, 78],
    ],
    false,
    0x897447,
  );
  actor(
    [
      [2, 55],
      [2, 42],
      [-3, 42],
      [-3, 55],
    ],
    false,
    0x766042,
  );
}
let box,
  boxWall,
  shutter,
  shutterWall,
  boxMoved = false;
function free(u, v, low = false) {
  if (u < bounds.west||u>bounds.east||v>bounds.south)return false;
  return (
    !solid(u, v, 0.26, low) &&
    !nearLot(trunks,u,v).some(([a,b,r]) => (u-a)**2+(v-b)**2<r*r)
  );
}
// Short detours round cargo and buildings. Search ends at the last known location.
function detour(g, u, v) {
  const open = [[Math.round(g.x), Math.round(g.z), []]],
    known = new Set();
  for (let i = 0; i < open.length && i < 1600; i++) {
    let [a, b, path] = open[i];
    if (hypot(a - u, b - v) < 1.25) return path;
    for (let [m, n] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      let p = a + m,
        q = b + n,
        k = p * 4096 + q;
      if (known.has(k) || q < 0 || q > bounds.south) continue;
      known.add(k);
      if (free(p, q)) open.push([p, q, path.concat([[p, q]])]);
    }
  }
  return [];
}
function bark(i, g) {
  if (SIMULATION || time < talkUntil || !audio) return;
  talkUntil = time + 2.3;
  let a = audio.createBufferSource(),
    p = audio.createStereoPanner();
  if (clips[i]) {
    a.buffer = clips[i];
    p.pan.value = clamp(
      ((g.x - x) * cos(yaw) - (g.z - z) * sin(yaw)) / 8,
      -1,
      1,
    );
    a.connect(p).connect(voiceBus);
    a.start();
  }
  $("warning").textContent = lines[i];
}
function investigate(g, u, v, seconds = 6) {
  g.mode = "search";
  g.timer = seconds;
  g.goal = [u, v];
  g.trail = [];
  g.wait = 0;
}
function distract(u, v, r = 13) {
  for (let g of guards)
    if (hypot(g.x - u, g.z - v) < r && g.mode !== "chase") {
      investigate(g, u, v);
      bark(19, g);
    }
}
function resetStreet() {
  listenRound.clear()
  changingWatch.reset()
  challenged = null;
  asked = false;
  excusedUntil = 0;
  mareOutside.visible = false;
  horse = befriended;
  bribe = coatWon;
  invited = barrelPlan;
  lastBell = -100;
  houseBell.reset()
  tossTime = -100;
  x = -6;
  z = 83;
  yaw = 0;
  pitch = -0.08;
  eye = 3.55;
  lastDry = [x, z];
  keys = {};
  crouch = false;
  safe = false;
  routeName = "";
  atCover=0;watchThought=-30;
  restPebble();
  for (let g of people) resetActor(g);
  staff.visible = false;
  queue = [];
  talkUntil = 0;
  $("warning").textContent = "";
  $("shade").style.boxShadow = "";
}
function beginNight() {
  resetFord();
  phase = 1;
  night = 1;
  light();
  resetStreet();
  say(18);
  label("Sunday night   ·   Back at the workshop");
}
function advanceActor(g, dt, moving) {
  let d = dist(g.x, g.z),
    dx = x - g.x,
    dz = z - g.z,
    watch = g.guard && phase === 1 && !safe && z > -4 && time > excusedUntil && !houseBell.present(g);
  if (watch) {
    let lit = lamps
      .slice(0, 4)
      .some(([l]) => dist(l.position.x, l.position.z) < 4);
    let range = (lit ? 18 : 14) * (crouch ? 0.64 : 1);
    let visible =
      d < range && changingWatch.watching(g,d,dx,dz,.51) &&
      !blocked(g.x, g.z, x, z, crouch);
    const glimpse=!visible&&listenRound.recognise(g,dt)
    let heard = moving && d < (crouch ? 1.2 : keys.ShiftLeft ? 10 : 3.4)*(journey.kits.rag?.67:1);
    if (visible||glimpse) {
      const canAnswer = !asked && (bribe || horse || journey.vouched || journey.ward || journey.kits.recognized);
      if (g.alert === 0) {
        changingWatch.cutShort()
        if(glimpse&&!canAnswer&&!listening()){
           let id=time-(g.seenPeek??-100)<14?(g===guards[3]?'listHat':'listCare'):
              g===guards[3]?'listComes':'listCome'
           watchWords(g,id);g.seenPeek=time
        }else if (canAnswer) watchWords(g,(g===guards[3]?['listHey','listWait','listOi']:['yardHey','yardWait','yardThere'])[(g.index+Math.floor(time/7))%3],1.32);
        else watchCalls(g,20);
      }
      g.alert = clamp(g.alert + dt * (glimpse?(d<3?.871:.334):d < 3 ? 1.6 : crouch ? 0.38 : 0.72));
      if (g.alert > 0.66 && canAnswer) {
        challenge(g);
        return;
      }
      if (g.alert >= 1 || g.mode === "chase") {
        if (g.mode !== "chase") {
          pursuits++;
          talkUntil = 0;
          if(g===guards[3]){
             currentTalker=g
             speech(d<2?'listCaught':moving?'listRunning':'listFound')
             talkUntil=time+2.45
          }else bark(21, g);
        }
        g.mode = "chase";
        g.goal = [x, z];
        g.timer = 4;
        g.wait = 0;
        g.trail = [];
      } else investigate(g, x, z, 4);
    } else {
      g.alert = clamp(g.alert - dt * 0.46);
      if (heard && g.mode === "walk") {
        investigate(g, x, z);
        watchCalls(g,19);
      }
      if (g.mode === "chase" && g.timer < 3.3) g.mode = "search";
    }
    if (d < 1.25 && (visible||glimpse) && g.mode === "chase" && !transition) {
      caught++;
      fade("Back at the workshop   ·   Try a different opening", resetStreet);
      return;
    }
  } else g.alert = g.doubt = 0;
  if (g.guard&&changingWatch.walk(g,dt))return
  if (g.mode !== "walk" && (g.timer -= dt) <= 0) {
    if (watch && d < 14) watchCalls(g,22);
    g.mode = "walk";
    g.goal = null;
    g.trail = [];
    g.wait = 0;
  }
  let target = g.goal || g.path[g.i];
  if (g.trail.length && hypot(g.trail[0][0] - g.x, g.trail[0][1] - g.z) < 0.22)
    g.trail.shift();
  let [u, v] = g.trail[0] || target,
    dis = hypot(u - g.x, v - g.z);
  if (dis < 0.36 && !g.trail.length) {
    if (g.mode === "walk") {
      g.i = (g.i + 1) % g.path.length;
      g.wait = g.guard ? 1.8 : 3;
    } else if(!houseBell.focus(g,dt))g.yaw += dt * 1.35;
  }
  let walking = dis > 0.2 && (g.wait -= dt) <= 0;
  if (walking) {
    if (g.guard) footfall(g, d);
    let speed =
      (g.mode === "chase"
        ? 4.85
        : g.mode === "search"
          ? 2.45
          : g.guard
            ? 1.43
            : 1.09) * dt;
    let angle = Math.atan2(u - g.x, v - g.z);
    g.yaw += clamp(
      Math.atan2(sin(angle - g.yaw), cos(angle - g.yaw)),
      -dt * 5,
      dt * 5,
    );
    let a = g.x + sin(angle) * speed,
      b = g.z + cos(angle) * speed;
    if (free(a, b)) {
      g.stride += g.pace?.travel ? g.pace.travel(a-g.x,b-g.z,g.yaw,dt) : speed*5;
      g.x = a;
      g.z = b;
    } else {
      walking = false;
      if (!g.retry || time > g.retry) {
        g.retry = time + 0.8;
        g.trail = detour(g, ...target);
        if (!g.trail.length && g.mode === "walk") g.i = (g.i + 1) % g.path.length;
      }
    }
  }
  const base=g.pace.floorHeight(g,dt,walking)
  if(g.guard)watchBearer(g,walking,dt)
  else g.pace(g.stride,walking?1:0,0,false)
  g.group.rotation.y = g.yaw
  g.group.position.set(g.x,base-.011,g.z)
}
function street(dt, moving) {
  if (time > talkUntil) $("warning").textContent = "";
  acrossYard()
  risksAtNight(dt,moving)
  if (phase === 1 && !safe && z < -4 && !deck(x,z)) {
    safe = true;
    crouch = false;
    changingWatch.cutShort()
    say(journey.watch===3?'gateWater':changingWatch.stage==='gone'?'listMove':27);
    if(stickOwned)bankPickup.unsling();
  }
  if (phase === 1 && !routeName && z < 55)
    routeName =
      x < -10
        ? "Tavern yard"
        : x < 0
          ? "Cart road"
          : x < 11
            ? "Loading shed"
            : "Orchard";
  lightWatch()
  houseBell.frame(dt)
  changingWatch.tick(dt,moving)
  for (let g of people) {
    g.group.visible = phase < 2 && dist(g.x, g.z) < 57 && (g.guard || !phase);
    if(phase===1&&changingWatch.hidden(g))g.group.visible=false
    if (g.group.visible) advanceActor(g, dt, moving);
  }
  const urgency = Math.max(...guards.map((g) => g.alert));
  $("shade").style.boxShadow = urgency
    ? "inset 0 0 100px rgba(205,72,22," + urgency * 0.74 + ")"
    : "";
  $("stance").textContent =
    phase === 1 && !safe
      ? (crouch ? "Crouched" : "") +
        (time - tossTime < 2.5 ? (crouch?"  ·  ":"")+"Finding a stone" : "")
      : "";
  if (phase > 1 || z < 0) return;
  yards(dt)
  if (phase === 1 && !safe) {
    if (dist(-6, 68) < 9 && guards.some(g=>g.group.visible&&g.mode==='walk'&&dist(g.x,g.z)<8.5)&&!listening())say(24);
    if (z < 22) labelOnce("ford", "The forked tree marks the crossing.");
  } else if (!phase) {
    const joiner=locals.joiner
    if(journey.day===1&&joiner?.group.visible&&!listening()&&dist(joiner.x,joiner.z)<3.8&&!blocked(joiner.x,joiner.z,x,z))say(30)
  }
}
function footfall(g, d) {
  if(g.guard&&d<17)tread.steps(g,g.x,g.z)
  if(SIMULATION||!audio||muted||d>18||time<(g.nextFoot||0))return
  if(!phase||!guards.includes(g)){
     // The orchard and jail also use these recordings. Their walkers have
     // no lamp and use the daylight gait, not a patrol index.
     if(d>13)return
     g.nextFoot=time+.53
     const near=1-d/14,side=soundPlace(g.x,g.z)
     cue(alternateCue('tread',4),near*.545,side,.847+Math.random()*.119)
     cue(alternateCue('earth',5),near*.313,side,.931+Math.random()*.092,.019)
     return
  }
  const listen=listenRound.weight
  const run=g.mode==='chase',feeling=g.mode==='search'
  g.nextFoot=time+(run?.263:feeling?.368:.486)+.018*Math.sin(g.stride)+.012*(g.index-2)
  // Move the listener to the actual exposed ear. A low wall masks the
  // sharp heel but the lower thud still carries through. A small clink
  // comes on the return stroke of the lamp in his hand.
  const {pan,behind,away,r}=listenRound.ear(g)
  const near=clamp(1-r/(14+4*listen))*(1+.422*listen)*(1-.183*behind)
  const pace=.805+g.index*.042+Math.random()*.079
  const thin=away?1130:19300-14500*behind
  const side=clamp(.874*pan+.093*sin(g.stride),-1,1)
  cue(alternateCue('tread',4),near*(away?.292:.565),side,pace,0,false,thin)
  cue(alternateCue('earth',5),near*(away?.262:.318),side,pace*1.104,.018,false,thin*1.193)
  if((g.boot=1-(g.boot||0))&&d<12)
     cue('iron',near*(away?.022:.05),side*.91,1.21+g.index*.11,.107,false,thin)
}
