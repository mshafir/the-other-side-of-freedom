import * as T from "three";
// Read the packed geometry and audio directly into typed arrays. Avoid
// constructing a temporary array element for every byte of each figure.
function payloadBytes(encoded){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(encoded)
  const s=atob(encoded),bytes=new Uint8Array(s.length)
  for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
  return bytes
}
const PI=Math.PI,HALF=PI/2,tau=2*PI
const CAST=MODELS,TEXTURES=TEXTUREFILES,spokenTakes=TAKES,baseAudio=AUDIO;
const shoreMedia=WEB_RELEASE?waterfrontLoader():null
function readRecording(raw){
  if(WEB_RELEASE&&raw.startsWith('./'))return shoreMedia.sound(raw)
  return Promise.resolve(payloadBytes(raw).buffer)
}
const $ = (id) => document.getElementById(id),
  R = new T.WebGLRenderer({ antialias: true }),
  S = new T.Scene(),
  C = new T.PerspectiveCamera(68, 1, 0.045, 420),
  V = T.Vector3,
  canvas = R.domElement;
document.body.append(canvas);
S.add(C);
C.rotation.order = "YXZ";
let quality=2;
function resize() {
  R.setSize(innerWidth, innerHeight);
  R.setPixelRatio(Math.min([1,1.17,1.5,2][quality], [920,1376,1690,2400][quality] / Math.max(innerWidth,innerHeight), devicePixelRatio));
  C.aspect = innerWidth / innerHeight;
  C.updateProjectionMatrix();
}
onresize = resize;
resize();
let seed = 932,
  rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
  j = (n) => (rand() - 0.5) * n,
  clamp = (a, b = 0, c = 1) => Math.min(c, Math.max(b, a)),
  { sin, cos, abs, hypot } = Math;
let time = 0,
  night = 0,
  sea = 0,
  phase = 0,
  started = false,
  paused = true,
  transition = false;
const sun = new T.DirectionalLight(0xffdda0, 2.35),
  amb = new T.HemisphereLight(0xfff7ed, 0x94815a, 1.55);
sun.position.set(-38, 39, -47);
S.add(sun, amb);
S.fog = new T.FogExp2(0xedc48d, 0.0094);
const mesh = (g, m, parent = S) => {
  let a = new T.Mesh(g, m);
  parent.add(a);
  return a;
};
// AIR
const sky = mesh(
  new T.SphereGeometry(350, 48, 32),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { n: { value: 0 }, solar:solarAxis,atSea,airMass,squall,atmosphereColor:skyColour, elapsed:weatherClock },
    vertexShader:
      "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: cloudFragment,
  }),
);
const route = [
  [0, 10],
  [-21, 18],
  [-43, 1],
  [-69, -8],
  [-93, 10],
  [-110, 15],
];
function ford(z) {
  for (let i = 1; i < route.length; i++) {
    let [a, x] = route[i - 1],
      [b, y] = route[i];
    if (z >= b) return x + (y - x) * clamp((a - z) / (a - b));
  }
  return 15;
}
// LAND
// ART
sculpt();
const cube = new T.BoxGeometry(),
  pole = new T.CylinderGeometry(0.7, 1, 1, 7),
  rock = new T.DodecahedronGeometry(1),
  groups = new Map(),
  dummy = new T.Object3D(),
  up = new V(0, 1, 0),
  blocks = [];
function put(g, x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0) {
  dummy.position.set(x, y, z);
  dummy.scale.set(w, h, d);
  if (rx.isVector3) dummy.quaternion.setFromUnitVectors(up, rx);
  else dummy.rotation.set(rx, ry, rz);
  dummy.updateMatrix();
  if (!groups.has(g)) groups.set(g, []);
  groups.get(g).push([dummy.matrix.clone(), new T.Color(col)]);
}
function beam(x, y, z, X, Y, Z, r, c) {
  let v = new V(X - x, Y - y, Z - z);
  put(
    pole,
    (x + X) / 2,
    (y + Y) / 2,
    (z + Z) / 2,
    r,
    v.length(),
    r,
    c,
    v.normalize(),
  );
}
const wood = 0x543826;
// WOODLOT
tree(7, 5, 1.2, true);
tree(19, -114, 1.5, true);
for (let i = 0; i < 1500; i++) {
  let x = j(120),
    z = rand() < 0.5 ? j(9) : -110 + j(9),
    r = 0.04 + rand() ** 4 * 0.46;
  put(rock, x, height(x, z), z, r, r * 0.63, r * 0.84, 0x797360, j(0.8), j(4));
}
// The new wet ledges are fitted separately. Advance the village seed
// by the old three stones per turn so existing trees and paths stay put.
for(let i=0;i<48;i++)rand()
// STREET
let windows = [];
// TOWN
buildStreet()
house(-22,13)
house(-40,23)
house(-14,37)
// A tide stake with cut marks is fitted on the shore in ripple-rock.js.

const tiedSkiffs=[],unfinishedHulls=[]
function boat(x,z){
 // Collect the moorings while the terrain is laid out. The curved hulls
 // share a single set of strakes and thwarts with Boston’s skiff.
 tiedSkiffs.push([x+2.518,z])
}
boat(-17, -4);
buildBrunswick()
layBackRoad()
layCutMeadow()
dress()
enrichStreets()
furnishFronts()
growVillage()
finishHedges()
layApron()
coarseBanks()
oldMarketHouse()
standMeetingHouse()
settleStoops()
frameYard()
kernelBed()
stackFirewood()
waterStreet()
waterLots()
freightDoors()
noFloorAbove()
soilPrint()
for(let item of blocks)spatialRegister(trunks,item[0],item[1],item[2],item[2],item)
assembleWalls()
setRooflines()
dressLanding()
bakeVillage()
for(let building of [...outFront,...households,places.lease])building.shopHinge=fitLeaf(building)
R.shadowMap.enabled = true;
R.shadowMap.autoUpdate = false;
R.shadowMap.needsUpdate = true;
sun.castShadow = true;
sun.shadow.mapSize.set(3072, 3072);
sun.position.set(-78, 84, -110);
sun.target.position.set(0, 0, 40);
S.add(sun.target);
Object.assign(sun.shadow.camera, {
  left: -95,
  right: 95,
  bottom: -95,
  top: 95,
  far: 350,
});
sun.shadow.normalBias = 0.052;
sun.shadow.bias=-.000024;
sun.shadow.camera.updateProjectionMatrix();
const mirror = new T.PerspectiveCamera(),
  target = new T.WebGLRenderTarget(800,450,{type:R.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType}),
  water = mesh(
    horizonMesh(),
    new T.ShaderMaterial({
      transparent: true,
      uniforms: {
        pulse: {value:waveSeeds},lampStreak,riverWake,secondWake,riverBed:{value:gravelMap()},oysterMap:{value:null},
        swell:seaBandValues,whaleboat:whalerWake,solar:solarAxis,
        reflection: { value: target.texture },
        ocean:{value:0},squall,
        atmosphereColor:skyColour, fogFalloff:{value:.0094},
        mirrorView,mirrorReady,
        t: { value: 0 },
        n: { value: 0 },
      },
      vertexShader: waveSurface,
      fragmentShader: reflectingWater,
    }),
  );
water.rotation.x = -Math.PI / 2;
water.position.z = -55;
// Preserve the original layout stream after moving the shoal crests to
// the water surface. The old 680 display marks each drew five numbers.
for(let i=0;i<3400;i++)rand()
const person = new T.Group();
S.add(person);
function part(parent, g, c, x, y, z, w, h, d) {
  let m = mesh(g, new T.MeshLambertMaterial({ color: c }), parent);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  return m;
}
const staff=new T.Group()
staff.visible=false
C.add(staff)
let x = -29,
  z = 41,
  yaw = -0.63,
  pitch = -0.09,
  eye = 3.6,
  walker = 0,
  stickOwned = false,
  probing = 0,
  seen = false,
  spoken = new Set(),
  keys = {},
  drag = null,
  action,
  moveTime = 0,
  stepAt = 0,
  deep = 0,
  landed = 0;
const dist = (a, b) => hypot(x - a, z - b);
let audio,
  master, mix,
  muted = false,
  voice,
  until = 0,
  queue = [],
  noise;
function initSound() {
  if (audio) {
    audio.resume();
    return;
  }
  audio = new AudioContext();
  master = audio.createGain();
  mix = audio.createGain();mix.gain.value=prefs.volume/100;
  master.connect(mix).connect(audio.destination);
  master.gain.value = muted ? 0 : 1;
  noise = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
  let f = noise.getChannelData(0);
  for (let i = 0; i < f.length; i++) f[i] = Math.random()*2-1;
  startField()
  warmVoices()
}
const clips = [],
  lines = [
    "King! That’s enough for today. Go on, there’s still some light.",
    "Violet thinks I’m lost at sea. And here I am, close enough to walk home. If I could get across.",
    "You’ll miss the ferry!",
    "Keep your penny. Look, they’re walking.",
    "He took his shoes off. Right there, by that split tree.",
    "All this time I’ve been watching the boats.",
    "Lord, if you’re listening … let me get home to my wife.",
    "I’m sure I saw a man cross the river.",
    "There’s no such thing.",
    "Thank you, Lord.",
    "Daylight soon. I’ll lie low here.",
    "Staten Island. Just one more river.",
    "Too deep. I can feel it pulling me.",
    "A branch like that would reach the bottom.",
    "I could wait here until it’s dark.",
    "Come on. Last boat till morning.",
    "A boat. And nobody in it.",
    "I can see it now. The water breaks where it’s shallow.",
  ];
lines.push(
  ...[
    "The split tree. If I can get past the tavern, I'll see it.",
    "You hear that?",
    "Who's there?",
    "Stop! Come back here!",
    "Must've been the wind.",
    "Another round? Come in, then. You're letting the cold in.",
    "I'll take the road. You watch the landing.",
    "I could get through there if I moved that box.",
    "There's a gap underneath.",
    "There. The water breaks over the sand.",
    "Did you leave that shutter open?",
    "Violet. I\u2019m coming home.",
    "Take the empty barrels round the back, will you?",
    "Just a minute. I'll come with you.",
  ],
);
for (const [id, line] of [
  [7, "I\u2019m sure I saw a man cross the river."],
  [8, "There\u2019s no such thing."],
  [6, "Lord, if you\u2019re listening... let me get home to my wife."],
  [
    1,
    "Violet must think I drowned. And here I am... close enough to walk home.",
  ],
  [
    32,
    "King, that bottom board\u2019s loose again. Out past the loading shed, by the orchard. Mind the nails.",
  ],
  [33, "Pull the nails now... I can slip right underneath tonight."],
  [34, "Watch his feet, son. See where he turns? The sand runs crooked."],
  [35, "That\u2019s it. Line the rocks up with the trees."],
  [36, "Hold on. What\u2019s that in the water?"],
  [9, "Thank you, Lord."],
  [18, "The split tree. Get past the tavern and I\u2019ll see it."],
  [21, "Stop! Come back here!"],
  [19, "You hear that?"],
  [20, "Who\u2019s there?"],
  [22, "Must\u2019ve been the wind."],
  [
    0,
    "King! That\u2019s enough for today. Go on, there\u2019s still some light.",
  ],
  [4, "He took his shoes off. Right there, by that split tree."],
  [5, "All this time I\u2019ve been watching the boats."],
])
  lines[id] = line;
function say(...ids) {
  for (let id of ids)
    if (!spoken.has(id)) {
      spoken.add(id);
      queue.push(id);loadTake(id);
    }
}
function fx(wet) {
  if(SIMULATION||!audio||muted)return
  if(wet)cue(alternateCue('drip',5),.365,.06,.82+Math.random()*.21)
  else cue('thunk',.192,.087,.795+Math.random()*.22)
}
function label(s) {
  $("label").classList.toggle('invited',!!label.request)
  $("label").textContent = s;
  $("label").style.opacity = 1;
  clearTimeout(label.timer);
  label.timer = setTimeout(() => ($("label").style.opacity = 0), 4500);
}
function fade(txt, fn, brief=false) {
  transition = true;
  action = null;
  $("cue").textContent = "";
  if(SIMULATION){window.poseCut?.();transition=false;fn();return}
  $("black").style.transitionDuration=brief?".235s":""
  $("black").textContent = txt;
  $("black").style.opacity = 1;
  setTimeout(() => {
    fn();
    setTimeout(() => {
      $("black").style.opacity = 0;
      transition = false;
      if(pauseAfterFade){pauseAfterFade=false;pause()}
    }, brief?93:1400);
    // The screen is already black and the return timer is running.
    // Prepare the street view here, while no gestures are on screen.
    if(!brief&&inPrologue)behindGreenDoor(true)
  }, brief?278:1250);
}
function use() {
  if (!paused && !transition && !fieldMap) {
    if (bankPickup.busy||onionThrow.use())return
    if (keys.KeyG&&wayfarer.ask())return
    if (action) {
      const f = action;
      action = null;
      f();
    } else if (stickOwned && !activity && !room && !rowTask) {
      if(dive){bedGrip.use();return}
      probing = 1;
      fx(bank(z) < 0);
    }
  }
}
function light() {
  sky.material.uniforms.n.value = night;
  water.material.uniforms.n.value = night;
  sun.color.set(0xffdea9).lerp(new T.Color(0x94c6ff), night);
  sun.intensity = 4.36 - night * 3.41;
  amb.intensity = 1.36 - night * 0.54;
  amb.color.set(0xd4e5f6).lerp(new T.Color(0x7196d3), night);
  amb.groundColor.set(0x918467).lerp(new T.Color(0x3d5677), night);
  S.fog.density=.00665+night*.00113;
  S.fog.color.set(0xe6d3b8).lerp(new T.Color(0x345574), night);
  timeOfWalk()
  windows.forEach((w) =>
    w.material.color.set(night > 0.6 ? 0xffbc5e : 0x8f9c9c),
  );
}
function hint(){
  label.request=true
  try{return giveHint()}finally{label.request=false}
}
function giveHint() {
  if(shutterYard.hint())return
  if(room==='lease')return caseHint()
  if(wayfarer.ask()||eightDollars.hint())return
  if(!phase&&!room&&!activity&&inMeeting(x,z)&&returnHint())return
  if(!room&&!activity&&phase<2&&yardHint())return
  if(optionalHint())return
  if(journey.rest)return shelterHint()
  if(room==="circle")return homeHint()
  if(phase>=2&&phase<4)return trailHint()
  if(dailyHint())return
  if (phase === 4)
    return label(
      room === "office"
        ? reply===2?'Release to put the pass in your pocket.':reply?'Take the paper. Keep holding to read it.':'Give the officer your name.'
        : messageAtDoor(),
    );
  if (room)
    return label(
      {
        workshop:workshopHint(),
        stable: "Take oats on the left, then crouch near the mare.",
        tavern:
          crownHint(),
        home: houseHint(),
      }[room],
    );
  if (boatTrip)
    return label(
      "Alternate A and D. A turns right, D turns left. Aim between the lights.",
    );

  if (!phase)
    return label(
      z > 40
        ? "Tavern on the left. Look for the loose boards past the shed on the right."
        : "At the split tree, watch where the traveler turns. E records each bearing.",
    );
  if (phase === 1 && safe)
    return label(
      stoneGrip.held()?"You can breathe here. Let the lantern pass before you let go.":
      z< -103?"Make for the gap in the trees.":oarWatch?.bump?"Let them free the oar before you dive.":
      dive?"C to surface. On firm ground, hold E to steady the pole with both hands. Listen for the oars.":"M for your sketch. C to dive. Or face a wet rock up close and hold E to get down behind it.",
    );

  if(phase===1&&!safe&&!challenged&&z<27&&z>1&&dist(1,10)<26&&journey.watch!==3){
    const stage=changingWatch.stage
    if(stage==='away')return label('They’re looking for you. Change hiding places before they come back.')
    if(stage==='leaving'||stage==='gone')return label('They’re going uphill. Keep the forked tree on your left as you pass it.')
    if(stage==='paper'){
       const [man,lad]=changingWatch.pair
       const down=changingWatch.headsDown(man)>.379&&changingWatch.headsDown(lad)>.379
       if(!listening())say(down?(z<13?'listShadow':'listStraight2'):'listQuiet2')
       return label('Watch their heads over the cargo. Pass behind them while they’re reading or wait for them to leave.')
    }
    if(stage==='meeting')return label('Let them pass. Look over a load with Z and W. Drop back down if they turn.')
    if(crouch)return label('Hold Z while you’re hidden near the landing. You can hear footsteps from behind the cargo.')
  }
  if(phase===1&&!safe&&crouch&&z>21&&!challenged)
    return label('Hold Z to listen. Use A or D to lean out or W to look over cover. Pull back if he turns.')
  if (phase === 1 && !safe)
    return label(
      z > 56
        ? "Left to the bell, straight down the cart road, or right to the shed and orchard."
        : z > 18
          ? "Downhill to the river. Keep the tavern behind you."
          : "Cross at the bare forked tree. Follow the broken water.",
    );
  label(
    [
      !seen
        ? "Follow the track downhill, then walk along the river to the bare forked tree."
        : !stickOwned
          ? "Look for a fallen branch at the forked tree."
          : "Walk back up to the forked tree and wait for dark.",
      "Follow the foam and keep the rocks on your right. Probe ahead with E.",
      "Look into the reeds on the far bank to hide.",
      "Follow the water’s edge to the empty skiff.",
    ][phase] || "",
  );
}
const branch=new T.Group()
S.add(branch)
x = -6;
z = 83;
let lastDry = [x, z],
  lastProbe = "",
  current = 0,
  cut = 0;
// PLAY
// CHAPTER
// WORLD
fittedGrip()
const bedGrip=steadyPole()
const bankPickup=bankPole()
firstPersonShadow()
let glassUp=false,focusing=false
function tick(dt) {
  time += dt;
  actorFrame(dt)
  if(!activity?.table){
    const speed=(focusing||activity?.zoom?.34:1.49)*dt*(keys.AltLeft?.29:1)
    pitch=clamp(pitch+speed*(+!!(keys.KeyI||keys.PageUp)-!!(keys.KeyK||keys.PageDown)),-1.32,1.32)
    yaw+=speed*(+!!keys.KeyJ-!!keys.KeyL)
  }
  journey.session+=dt;passingShower.tick(dt);playback();followSpeech(dt);locationAudio();stallVoices.tick(dt)
  if(phase)ventGroup.visible=false

  gulls.think(dt)
  nutRuns.tick(dt,!!(keys.KeyW||keys.KeyS||keys.KeyD||keys.KeyA||keys.ArrowUp||keys.ArrowDown))
  workAtCrane(dt)
  dryFreight.update(dt)
  shopYards.tick(dt)
  scowAtRest()
  watchFocus(dt)
  if(activity||room||rowTask||transition||fieldMap||journey.rest){
    if(stoneThrown())restPebble()
    if(bankPickup.busy)bankPickup.clear()
  }
  if(wickerLift.active&&(phase||activity||room||rowTask||transition||tailWatch))wickerLift.clear()
  if(riving.wave.visible&&(activity||room||rowTask))riving.wave.visible=false
  wayfarer.tick()
  marketCustomers.tick(dt)
  oysterPitch.tick(dt)
  netCat.tick(dt)
  kitchenLanes(dt)
  cabbageThief.tick(dt)
  shutterYard.beginFrame(dt)
  if(activity)return activityTick(dt)
  if(journey.rest&&phase===2)return conceal(dt);
  if (rowTask)return rowActivity(dt);
  if(phase===3&&journey.ashore)return ashoreStep(dt)

  if (room) return indoors(dt);
  if (phase===0) {
    if(journey.day===2&&studied<4&&!inSaddle()&&dist(10,4)<9.91&&!seen){
      seen=true;say('shoes','fordHands','fordJoke')
    }
    if(!watching&&!studied)walker=0
    sea=streetTide(dt)
    night=journey.day===2?.16+clamp((walker-6)/36)*.218:journey.day===1?.076:0
  } else sea=.12+.18*sin(time*.075)
  if (Math.abs(night - sky.material.uniforms.n.value) > 0.006) light();
  person.visible = !phase && journey.day===2 && walker<108;
  if(person.visible)singleWader()
  let a =
      (keys.KeyW || keys.ArrowUp ? 1 : 0) -
      (keys.KeyS || keys.ArrowDown ? 1 : 0),
    b = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  yaw += dt * 1.4 * ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0));
  ;[a,b]=handsOnPad.movement(a,b)
  if(listenRound.plant(a,b,dt))a=b=0
  const walkingUp=bankPickup.approach(a,b,dt)
  if(walkingUp)[a,b]=walkingUp
  let moving = a || b,
    inWater = phase===3 ? height(x,z)<sea-.069 : bank(z) < 0 && !deck(x,z),
    depth = sea - height(x, z),
    speed =
      ((inWater
        ? dive
          ? 1.05
          : clamp(2.65 - depth * 0.64, 1.3, 2.25)
        : crouch
          ? 1.68
          : keys.ShiftLeft
            ? 4.65
            : 3.15) *
        dt) /
      Math.max(1, hypot(a, b));
  const oldX=x,oldZ=z
  speed*=shutterYard.speed()
  let X = x + (b * cos(yaw) - a * sin(yaw)) * speed,
    Z = z - (a * cos(yaw) + b * sin(yaw)) * speed;
  if (inWater && phase === 1 && moving)
    X += dt * (0.09 + 0.12 * sin(time * 0.78)) * clamp(depth);
  if (!phase && Z < -2 && !deck(X,Z)) {
    Z = z;X = x;
    if(abs(x+22)<15&&!watching)say("slipWet")
    else say('daylight')
  }

  if(phase===2)Z=keepToBeam(X,Z,dt,moving)
  if(phase===3&&moving&&height(x,z)<.179){
    const pace=journey.kits.feed?.86:.7
    X=x+(X-x)*pace;Z=z+(Z-z)*pace
  }
  if (phase === 1 && sea - underfoot(X, Z) > 1.42) {
    deep += dt;
    if (deep > 0.25) {
      say(12);
      labelOnce(
        "depth",
        "The current is pulling. Back towards the broken water.",
      );
    }
    if (deep > 2.3) {
      [x, z] = lastDry;
      deep = 0;
      fx(true);
      label("You find your footing again.");
    }
  } else {
    deep = 0;
    const clear=(a,b)=>phase>=2?walkTrailOK(a,b,crouch):
       (abs(a-uprightAtBank)>.39||hypot(a-uprightAtBank,b+1)>.322)&&(phase!==1||b>=0||clearOfLedge(a,b))&&free(a,b,crouch)&&shutterYard.clear(a,b)&&!rollingUnderfoot(a,b)&&!cabbageThief.crossedFeet(a,b)&&!horseInWay(a,b)&&!mareUnderfoot(a,b)&&!inWayOfBench(a,b)&&!townsfolk.some(g=>g.group.visible&&g.kind!=="special"&&hypot(g.x-a,g.z-b)<.411&&dist(g.x,g.z)>hypot(g.x-a,g.z));
    if (clear(X,z)) x=phase>=2?X:clamp(X,bounds.west,bounds.east);
    if (clear(x, Z)) z = clamp(Z, -352, bounds.south);
    if (depth < 0.94) lastDry = [x, z];
  }
  shutterYard.step(dt,oldX,oldZ)
  brushedLeaves(dt,moving)
  if (moving) {
    if(!inWater)tread.steps(tread.boston,x,z)
    moveTime += dt * (inWater ? 5.2 : 8);
    if (time > stepAt) {
      footsteps(inWater);
      stepAt = time + (inWater ? (dive?.77:.59) : crouch?.544:keys.ShiftLeft?.318:.413);
    }
  }
  const levelAtEye = dive
    ? Math.max(sea-.263,underfoot(x,z)+.117)
    : Math.max(underfoot(x,z)+shutterYard.lift+(crouch?.9:1.59),sea+.35)
  const rise=time-changeAt, duration=dive?.396:.445
  if(phase===1&&safe&&rise>=0&&rise<duration)
    eye=waterEye+(levelAtEye-waterEye)*smooth(rise/duration)
  else eye+=(levelAtEye-eye)*Math.min(1,dt*8)
  C.position.set(x, stoneGrip.lower(dt,moving,eye)-onionThrow.dip()*(crouch?.263:1) + (prefs.still?0:.036 * sin(moveTime) + .009 * sin(time * 2)), z);
  C.rotation.set(pitch, yaw, 0);
  listenRound.head()
  water.position.y = sea;
  water.material.uniforms.t.value = time;
  action = null;
  $("cue").textContent = "";
  bankPickup.invite()
  probing = Math.max(0, probing - dt * 0.8);
  if (stickOwned && (phase !== 1 || safe)) {
    staff.visible=phase<2&&!glassUp
    if(!dive)feelAhead(probing)
    bedGrip.turning(dt,moving)
    if(!dive){bankPickup.carry();ringPole()}
    if (!action && bank(z) < 3 && !dive && phase < 2) {
      if (probing > 0.45) {
        let d = sea - height(x - 2.7 * sin(yaw), z - 2.7 * cos(yaw));
        lastProbe =
          d < 0.45
            ? "Firm ground ahead"
            : d < 1.1
              ? "Sand underfoot"
              : d < 1.4
                ? "A steep drop"
                : "No bottom within reach";
      }
      $("cue").textContent = probing ? lastProbe : "";
    }
  }
  bankPickup.raise()
  tideMark.dip()
  exerciseMare(dt)
  scratchAbout(dt)
  updatesInTown(dt,moving)
  greenWash.tick(dt)
  keepHouse(dt)
  rainLife.weather(dt,moving)
  street(dt, moving);
  campaignTick(dt,moving);
  optionalTick(dt,moving);
  study(dt);
  chapterPrompt();
  shutterYard.endFrame(dt)
  if (phase) river(dt);
  farWatch.tick(dt,moving)
  if (phase === 1 && z < -110.2) {
    bankPickup.lower()
    phase = 2;
    $("tools").classList.add("finale");
    landed = time;
    trackClear();hideGround();chart=false;showChart();
    $("label").style.opacity=0
    journey.atBank=1;saveWalk(true)
    say('farWait')
  }
  if(phase===2)bankRest.tick(dt,moving)
  if(phase>=2)trailStep(dt,moving)
}
function labelOnce(k, v) {
  if (!spoken.has(k)) {
    spoken.add(k);
    label(v);
  }
}
$("sound").onclick = () => {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 1;
  $("sound").textContent = muted ? "Sound off" : "Sound on";
};
$("help").onclick = hint;
$("menu").onclick = pause;
// An initial controller press may not count as a browser audio gesture.
function resumeOnGesture(e){
  if(e.isTrusted&&!paused&&!fieldMap&&audio?.state==='suspended')audio.resume()
}
addEventListener('keydown',resumeOnGesture,true)
addEventListener('pointerdown',resumeOnGesture,true)
$("act").onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);holding=true;use()}
$("act").onlostpointercapture=()=>{holding=false}
onkeydown=e=>{
  handsOnPad.keyboard(e.code,true)
  pressGameKey(e)
}
function pressGameKey(e){
  if(paused){
    if(e.repeat)return
    if(e.code==='Escape'&&$('closePage'))return $('closePage').click()
    if(e.code==='KeyP'&&started&&!finished&&$('go'))return $('go').click()
    if(e.code==='Enter'&&document.activeElement===document.body)$('go')?.click()
    return
  }
  if(["Tab","Space","Backspace","PageDown","PageUp"].includes(e.code))e.preventDefault()
  if (e.repeat) return;
  if(fieldMap)return mapKey(e.code)
  if(transition)return
  if(['KeyI','KeyJ','KeyK','KeyL','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))directHand.clear()
  if(e.code==='KeyB'&&!e.ctrlKey&&!e.altKey&&!e.metaKey)return notebook.quick()
  if(e.code==='Enter'||e.code==='Backspace')return moveLine(e.code==='Backspace')
  if(e.code==='KeyE')directHand.key(true)
  keys[e.code]=true
  if(shutterYard.intercept(e.code)||activityKey(e.code))return
  if (e.code === "KeyF") callMare();
  if (e.code === "KeyC") toggleDive();
  if (e.code === "KeyN") rehearse();
  if(e.code==="KeyM")openBook()
  if (!room && !boatTrip && !journey.rest && e.code === "KeyQ") liftPebble();
  if (e.code === "KeyE") use();
  if (e.code === "KeyH") hint();
  if (e.code === "KeyP" || e.code === "Escape") {
    pause();
  }
};
function releaseGameKey(code){
  keys[code]=false
  if(code==='KeyE')directHand.key(false)
  if(code==='KeyQ')letFly()
}
onkeyup=e=>{
  handsOnPad.keyboard(e.code,false)
  if(!handsOnPad.held(e.code))releaseGameKey(e.code)
}
onblur = () => {
  directHand.clear()
  handsOnPad.release()
  keys = {};
  holding=false;drag=null;
  if (!paused) pause();
};
let pressAt,holding=false;
canvas.onpointerdown = (e) => {
  handsOnPad.pointer()
  if(fieldMap)return penIn(e)
  if(activity&&e.button===2){if(!inPrologue)endActivity();return}
  if(activity?.table&&!document.pointerLockElement)benchCursor(e)
  if(directHand.press(e))return
  holding=e.button===0;
  const locked=document.pointerLockElement===canvas
  const engaged=holding&&(locked||action||activity?.table||(dive&&stickOwned&&phase===1))
  drag = [e.clientX, e.clientY];
  pressAt=engaged?null:drag
  if(engaged)use()
  if(!locked)canvas.setPointerCapture(e.pointerId);
};
canvas.onpointerup = (e) => {
  directHand.release(e)
  holding=false;drag=null;
  if (
    e.button===0 && !document.pointerLockElement &&
    pressAt &&
    hypot(e.clientX - pressAt[0], e.clientY - pressAt[1]) < 5
  )
    use();
};
canvas.onlostpointercapture=()=>{holding=false;drag=null;pressAt=null;directHand.clear()}
canvas.onpointerleave=()=>{if(!drag&&!holding)directHand.clear()}
document.onpointermove = (e) => {
  if(abs(e.movementX||0)+abs(e.movementY||0)>1)handsOnPad.pointer()
  if(fieldMap)return penMove(e)
  if (paused || transition || fieldMap) return;
  let lock = document.pointerLockElement === canvas;
  if(activity?.pointOut&&!lock)return activity.pointOut(e)
  if(activity?.table)return benchCursor(e,lock)
  if (!lock && directHand.motion(e)) return;
  let dx = lock ? e.movementX : e.clientX - drag[0],
    dy = lock ? e.movementY : e.clientY - drag[1];
  if (!lock) drag = [e.clientX, e.clientY];
  let sensitivity=(activity?.zoom||focusing ? .00078 : .0035)*prefs.sensitivity/100;
  yaw -= dx * sensitivity;
  pitch = clamp(pitch - dy * sensitivity, -1.32, 1.32);
};
$("touch")
  .querySelectorAll("button")
  .forEach((el, i) => {
    let k = ["KeyW", "KeyA", "KeyS", "KeyD"][i];
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      keys[boatTrip ? (i === 1 ? "KeyA" : "KeyD") : k] = true;
    };
    el.onlostpointercapture = () =>
      (keys[boatTrip ? (i === 1 ? "KeyA" : "KeyD") : k] = false);
  });
document.onpointerlockchange = () => {
  directHand.clear()
  if (!document.pointerLockElement && !paused && !transition) pause();
};
function render() {
  dressFingers(room?indoor.scene:S)
  if(room==='lease'&&activity?.onSill)return activity.through()
  if(room)return renderHouse()
  renderExterior()
}
function renderHouse() {
    C.updateMatrixWorld(true);
    refreshWindows()
    if(room==='lease')indoor.glass.draw()
    photograph(indoor.scene);
}
function renderExterior(){
  behindGreenDoor()
  skyColour.value.copy(S.fog.color)
  weatherClock.value=started?time:coverTime
  water.material.uniforms.fogFalloff.value=S.fog.density
  fordSurface.value=sea
  water.position.set(C.position.x,sea,C.position.z);
  tread.draw()
  shoeShade()
  passingShower.show()
  lightDistrict();
  streetShadows(C)
  castLanterns()
  sky.position.copy(C.position);
  mirrorReady.value=0
  cooperYard.soap.pictureAt(journey.day)
  if (!rowTask && !activity?.tower && (z > 40&&x<670 || z< -153&&x<670&&abs(x-166)>31)) {
    photograph(S);
    return;
  }
  if(dive&&C.position.y<sea){
    water.visible=false
    riverGravel.show()
    photograph(S)
    riverGravel.hide()
    water.visible=true
    return
  }
  drawRiver()
  photograph(S);
}
let prev = 0,
  dirty = true;
light();
person.visible = false;
night = 0;
light();
resetStreet();
aura();
street(0, false);
C.position.set(-6, 3.55, 83);
C.rotation.set(-0.08, 0, 0);
openTitle();
canvas.oncontextmenu=e=>e.preventDefault()
$("back").onclick=()=>{if(!inPrologue&&activity)activityKey("Space")}
$("duck").onclick = ()=>activity?activity.undo?.():toggleDive();
$("cycle").onclick = rehearse;
$("map").onclick=openBook
$('folio').onpointerdown=penIn
$('folio').oncontextmenu=e=>e.preventDefault()
addEventListener('wheel',wheelInBook,{passive:false})
addEventListener('pagehide',()=>{if(started&&!finished&&!paused)saveWalk(true)})
$("throw").onpointerdown = e=>{e.currentTarget.setPointerCapture(e.pointerId);liftPebble(true)}
$("throw").onpointerup = letFly
$("throw").onpointercancel = restPebble
// A browser may reclaim a large WebGL context, particularly after a
// background tab has been idle. Don't run down the player's breath, advance
// the patrol or lose a line while the browser is rebuilding the picture.
const interruption=$('interrupted')
let pictureLost=false,reloadAdvice
interruption.oncancel=e=>e.preventDefault()
interruption.onkeydown=e=>e.stopPropagation()
$('tryAgain').onclick=()=>location.reload()
canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  if(pictureLost)return
  pictureLost=true
  recentPlay.discard()
  handsOnPad.release()
  if(!paused)pause()
  audio?.suspend()
  $('delayNote').hidden=true
  interruption.showModal()
  reloadAdvice=setTimeout(()=>{
     if(!pictureLost)return
     $('recoveryAdvice').textContent=journey.skip?'You can keep waiting or reload to leave Practice. Your saved journey will be unchanged.':
        saveOK?'You can wait here or reload the game. Reloading discards unsaved changes and takes you back to the title.':
        'You can wait here. Saves are unavailable in this window. Reloading will lose your progress.'
     $('delayNote').hidden=false
  },6300)
})
canvas.addEventListener('webglcontextrestored',()=>{
  if(!pictureLost)return
  clearTimeout(reloadAdvice)
  // Three restores the buffers. Discard the old exposure and history too.
  steadyView.reset()
  eyeScene=null
  lastWorldX=lastSunX=Infinity
  lastShadowPass=-1
  R.shadowMap.needsUpdate=true
  dirty=true
  pictureLost=false
  interruption.close()
})
function loop(t) {
  if(pictureLost){prev=t;requestAnimationFrame(loop);return}
  let dt = Math.min(0.09, (t - prev) / 1000);
  prev = t;
  if(!SIMULATION)handsOnPad.frame(t,dt)
  if (!paused && !transition && !fieldMap && !SIMULATION) {
    update(dt);
    if(time-lastAuto>12)saveWalk();
    dirty = true;
  }
  if(!started&&paused&&!SIMULATION)driftCover(t)
  if (!SIMULATION&&handsOnPad.using)handsOnPad.prompts()
  if (dirty && !SIMULATION) {
    render();
    if(prefs.motion&&started&&!paused&&!transition&&!fieldMap&&!finished)notebook.sample()
    dirty = false;
  }
  requestAnimationFrame(loop);
}
loop(0);
addEventListener("resize", () => (dirty = true));
