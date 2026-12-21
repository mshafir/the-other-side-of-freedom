import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
const figures = {},
  models = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
for (let [name, data] of Object.entries(CAST)) {
  if(WEB_RELEASE)shoreMedia.queue(data,raw=>readFigure(name,raw))
  else readFigure(name,payloadBytes(data).buffer)
}
function readFigure(name,bytes){
  models.parse(
    bytes,
    "",
    (g) => {
      let box = new T.Box3().setFromObject(g.scene),
        sz = box.getSize(new V()),
        ctr = box.getCenter(new V());
      g.scene.position.sub(new V(ctr.x, box.min.y, ctr.z));
      g.scene.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          o.material.roughness = 0.79;
          o.material.metalness = 0;
          // Both seated scans face the stern (+Z) in every level of detail.
          // Rotating a private copy at spawn is lost on the first LOD change.
          if(name==='boatman'||name==='waterman')o.geometry.rotateY(name==='boatman'?Math.PI:-Math.PI/2)
          if(oarsmen[name])cutHandles(o.geometry,name)
          fitSleeves(o.geometry,name)
          underThePalm(o.geometry,name)
          if(name==='dyer')o.geometry.userData.pattern=o.geometry.index.count
          measureLegs(o.geometry,name)
          if(name!=="grip"&&name!=="palm"&&name!=="unclasp")streamModel(o.geometry,name);
        }
      });
      figures[name] = { mesh: g.scene, size: sz };
      firstMaterials(name,g.scene)
      for (let f of pending.filter((f) => f.name === name)) f.load();
      R.shadowMap.needsUpdate = true;
      dirty = true;
    },
    WEB_RELEASE ? shoreMedia.problem : console.warn,
  );
}
const pending = [];
function cast(scene, name, a, b, angle, h) {
  const group = new T.Group();
  scene.add(group);
  group.position.set(a, 0, b);
  group.rotation.y = angle;
  let item = {
    name,
    load() {
      let asset = figures[name];
      group.clear();
      group.add(asset.mesh.clone());
      group.scale.setScalar(h / asset.size.y);
      group.userData.onFit?.()
      group.traverse(o=>{if(o.isMesh)watchDetail(o,name)})
      if (name === "bench") {
        let size = asset.size,
          across = size.x > size.z;
        group.rotation.y = across ? 0 : Math.PI / 2;
        group.scale.set(
          (across ? 3.35 : 1.2) / size.x,
          h / size.y,
          (across ? 1.2 : 3.35) / size.z,
        );
      }
    },
  };
  pending.push(item);
  if (figures[name]) item.load();
  return group;
}
// Light only comes through the openings in the wall. The window beams
// and their shadows fall on people, tools and pottery as well as boards.
// All cached interiors use the same two maps. Only one room is on screen.
let diffuseDepth,paneDepth
function sideLight(scene,key,dark) {
  const axis=lightInShop.value
  const sky=new T.DirectionalLight(dark?0x98bcff:0xffdda8,(dark?.92:10.2)*axis.z)
  sky.target.position.set(0,1.41,0)
  sky.position.set(-14,1.41+axis.y*14,axis.x*14)
  sky.castShadow=true
  if(!paneDepth){
    paneDepth=sky.shadow
    paneDepth.mapSize.set(2048,1536)
    Object.assign(paneDepth.camera,{left:-6.8,right:6.8,bottom:-5,top:5,near:.35,far:34})
    paneDepth.camera.updateProjectionMatrix()
    paneDepth.bias=-.000104
    paneDepth.normalBias=.0105
    paneDepth.radius=2.12
  }else sky.shadow=paneDepth
  diffuseDepth??=key.shadow
  key.shadow=diffuseDepth
  // Treat the sky in the opening as a broad fill source. Keep its
  // penumbra soft enough that it never reads as a second hard sun.
  key.shadow.radius=5.32
  key.shadow.intensity=.318
  scene.add(sky,sky.target)
}
function windowLight(material, dark) {
  material.customProgramCacheKey = () => (dark ? "moonlit" : "daylit");
  material.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 roomPoint;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nroomPoint=(modelMatrix*vec4(transformed,1.)).xyz;",
      );
    s.uniforms.shopRays=lightInShop
    s.fragmentShader =
      "varying vec3 roomPoint; uniform vec4 shopRays;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
 // Integrate the length of the sightline inside each shaft of window light.
 vec3 ray=roomPoint-cameraPosition;
 vec2 axis=shopRays.xy;
 vec2 start=cameraPosition.zy+(cameraPosition.x+4.72)*axis-vec2(0.,1.9);
 vec2 slope=ray.zy+ray.x*axis;
 vec2 inv=1./(slope+vec2(.00003));
 float dustPath=0.;
 for(int i=-1;i<=1;i++){
   vec2 middle=vec2(float(i)*2.8,0.);
   vec2 t1=(middle-vec2(.73,.8)-start)*inv;
   vec2 t2=(middle+vec2(.73,.8)-start)*inv;
   vec2 nearT=min(t1,t2),farT=max(t1,t2);
   float entry=max(0.,max(nearT.x,nearT.y));
   float exitT=min(1.,min(farT.x,farT.y));
   dustPath+=max(0.,exitT-entry);
 }
 vec3 n=inverseTransformDirection(normal,viewMatrix);
 float edge=min(4.88-abs(roomPoint.x),3.9-abs(roomPoint.z));
 float falloff=.59+.41*smoothstep(0.,.59,min(edge,abs(roomPoint.y))+.65*max(n.y,0.)*smoothstep(0.,.7,edge));
 outgoingLight*=falloff;
 outgoingLight+=shopRays.w*dustPath*length(ray)*${dark ? "vec3(.002,.003,.005)" : "vec3(.021,.014,.007)"};
 #include <opaque_fragment>
 `,
      );
  };
  return material;
}
function painted(draw, w = 256, h = 256) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  let map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
const shadowMap = painted((g) => {
  let gradient = g.createRadialGradient(128, 128, 13, 128, 128, 126);
  gradient.addColorStop(0, "#171311");
  gradient.addColorStop(1, "#17131100");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 256, 256);
});
const flameMap = painted((ctx, w, h) => {
  let g = ctx.createRadialGradient(128, 156, 4, 128, 156, 123);
  g.addColorStop(0, "#fff9a9");
  g.addColorStop(0.35, "#ff9a26dc");
  g.addColorStop(1, "#b52a0000");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#ffcf6caa";
  ctx.beginPath();
  ctx.moveTo(120, 234);
  ctx.bezierCurveTo(22, 182, 170, 97, 106, 5);
  ctx.bezierCurveTo(178, 105, 195, 212, 120, 234);
  ctx.fill();
});
const rooms = {},
  matCache = {};
function timber(key, colour, dark) {
  const k = key + colour + dark;
  if (!matCache[k]) {
    let src = surface(key, colour);
    let m = windowLight(
      new T.MeshStandardMaterial({
        color: src.color,
        map: src.map,
        normalMap: src.normalMap,
        roughness: 0.68,
      }),
      dark,
    );
    matCache[k] = m;
  }
  return matCache[k];
}
const glassShape = new T.LatheGeometry(
  [
    [0, 0],
    [0.068, 0],
    [0.078, 0.014],
    [0.079, 0.19],
    [0.073, 0.216],
    [0.036, 0.255],
    [0.029, 0.28],
    [0.027, 0.347],
    [0.035, 0.35],
    [0.035, 0.365],
    [0.026, 0.37],
    [0, 0.37],
  ].map((p) => new T.Vector2(...p)),
  20,
);
const greenGlass = new T.MeshPhysicalMaterial({
  color: 0x253320,
  clearcoat: 1,
  roughness: 0.18,
});
function interior(kind) {
  const plan=tradePlan(kind)
  let scene = new T.Scene(),
    tav = kind === "tavern",
    home = kind === "home",
    shop = kind === "workshop",
    stable = kind === "stable",
    dark = home || phase === 1 || kind === "office" || kind === "circle";
  scene.background = new T.Color(0x30231b);
  scene.fog = new T.FogExp2(0x705038, 0.041);
  let obstacles = [],
    candles = [],
    people = [];
  function block(a, b, w, d) {
    const hit=[a, b, w / 2 + 0.23, d / 2 + 0.23]
    obstacles.push(hit)
    return hit
  }
  function board(
    a,
    h,
    b,
    w,
    l,
    d,
    color = 0xac8056,
    material = "weathered_planks",
  ) {
    let o = mesh(cube, timber(material, color, dark), scene);
    o.userData.stock=material;
    o.position.set(a, h, b);
    o.scale.set(w, l, d);
    o.receiveShadow = true;
    o.castShadow = true;
    return o;
  }
  function pot(a, h, b, r, l, color = 0x9c673e) {
    let p;
    if (l > 0.11 && r > 0.07 && color !== 0x34482f) {
      let path = [
        [0, 0],
        [0.68, 0],
        [0.75, 0.035],
        [0.84, 0.4],
        [0.96, 0.87],
        [1, 0.95],
        [0.98, 1],
        [0.88, 1],
        [0.84, 0.89],
        [0.62, 0.15],
        [0, 0.15],
      ].map(([x, y]) => new T.Vector2(x * r, y * l));
      p = mesh(
        new T.LatheGeometry(path, 28),
        new T.MeshStandardMaterial({
          color,
          roughness: 0.46,
          side: T.DoubleSide,
        }),
        scene,
      );
      p.position.set(a, h, b);
    } else p = part(scene, pole, color, a, h + l / 2, b, r, l, r);
    p.castShadow = true;
    return p;
  }
  function bottle(a, h, b) {
    let glass = mesh(glassShape, greenGlass, scene);
    glass.position.set(a, h, b);
    glass.rotation.y = a * 3;

    pot(a, h + 0.37, b, 0.038, 0.033, wood);
  }
  function candle(a, h, b) {
    const wick=groupAt(scene,a,h,b)
    dressCandle(wick,dark)
    const l = new T.PointLight(0xffa34a, 2.7, 4, 1.6)
    l.position.set(a,h+.343,b)
    l.userData.wick=wick
    scene.add(l);candles.push(l)
  }
  function contact(a, b, w, d) {
    let shadow = mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: shadowMap,
        opacity: 0.57,
        transparent: true,
        depthWrite: false,
      }),
      scene,
    );
    shadow.position.set(a, 0.006, b);
    shadow.rotation.x = -Math.PI / 2;
  }
  function table(a, b, w, d, h = 0.8, design=null) {
    contact(a, b, w * 1.65, d * 2.1);
    const planksAt=scene.children.length
    const thickness=design?.industrial?.132:.105
    let n = design?(design.industrial?3:design.floor==='fine'?6:4):Math.max(2, Math.round(d / 0.28));
    for (let i = 0; i < n; i++)
      board(
        a,
        h - (thickness-.105)*.5,
        b - d / 2 + ((i + 0.5) * d) / n,
        w,
        thickness,
        d / n - 0.004,
        design?.top??(i % 2 ? 0xb3926f : 0xb28c62),
      );
    for (let k of [-1, 1]) {
      board(
        a,
        h - 0.116,
        b + k * (d * 0.5 - 0.12),
        w - 0.26,
        0.155,
        0.068,
        0x88613e,
      );
      for (let j of [-1, 1])
        pot(
          a + j * (w / 2 - 0.12),
          h + 0.052,
          b + k * (d * 0.5 - 0.12),
          0.017,
          0.003,
          0x3e3024,
        );
    }
    block(a, b, w, d);
    for (let i of [-1, 1])
      for (let k of [-1, 1]){
        contact(a+i*(w/2-.12),b+k*(d/2-.12),.457,.41)
        board(
          a + i * (w / 2 - 0.12),
          h * 0.5,
          b + k * (d / 2 - 0.12),
          0.12,
          h,
          0.12,
          wood,
        );
      }
    if(design)dressTradeBench(design,scene,board,w,d,h)
    fitWoodwork(scene,scene.children.slice(planksAt),dark)
  }
  const age=Array.from(kind).reduce((n,c)=>n+c.charCodeAt(0)*27,0)
  const workman=['stable','quay','workshop','mill','smith','cooper','wheel'].includes(kind)
  const plaster=(plan?plan.industrial:workman)?'raw_plank_wall':'worn_plaster_wall'
  const wall=plan?.wall??(workman?0xbb9063:[0xffdfb1,0xefd9bc,0xe4d6b8,0xd0d4bd,0xeac7a8][age%5])
  const skirting=plan?.paint??(workman?0x856345:[0x9f7658,0x728380,0x905e45,0x675a4c,0x957654][age%5])
  if(plan){
    shopFloor(plan,board)
    roomRafters(plan,board)
  }else{
  for (let i = 0; i < 22; i++) {
    board(
      0,
      -0.053,
      -3.85 + i * 0.37,
      10,
      0.1,
      0.365,
      i % 2 ? 0x96775a : 0x947350,
      "old_planks_02",
    );
    if (i % 4 === 0) board(0, 3.11, -3.82 + i * 0.37, 10, 0.27, 0.23, wood);
  }
  board(0, 3.35, 0, 10, 0.14, 8);
  }
  for (let k of [-1, 1]) {
    if(k>0)board(5,1.6,0,.13,3.4,8,wall,plaster)
    else{
      // Leave clear openings behind the three sashes, including the splay
      // between the outside of the wall and the inner lip of the sill.
      board(-5,.433,0,.13,1.06,8,wall,plaster)
      board(-5,3.112,0,.13,.561,8,wall,plaster)
      for(let sign of [-1,1]){
        board(-5,1.894,sign*1.4,.13,1.89,1.073,wall,plaster)
        board(-5,1.894,sign*3.829,.13,1.89,.348,wall,plaster)
      }
    }
    const opening=kind==="circle"&&k===1
    if(!opening)board(0, 1.6, k * 4, 10, 3.4, 0.1, wall,plaster);
    for (let i = 0; i < 6; i++) {
      if(!opening)board(0, 0.09 + i * 0.18, k * 3.9, 10, 0.173, 0.06,skirting);
      board(4.88 * k, 0.09 + i * 0.18, 0, 0.06, 0.173, 8,skirting);
    }
    for(let h of [.072,1.085]){
      if(!opening)board(0,h,k*3.851,10,.081,.103,skirting)
      board(4.826*k,h,0,.122,.081,8,skirting)
    }
    for (let i = -4; i <= 4; i += 2) {
      if(plan?.roof==='panel')continue
      const rise=plan?.rise??0
      if(!opening&&(i||!plan||k>0))board(i,1.58+rise*.5,k*3.84,.16,3.2+rise,.18,wood)
      if((i||k<0||!(shop||home))&&(!plan||i))board(4.8*k,1.58+rise*.5,i,.18,3.2+rise,.16,wood)
    }
    for (let i of [-2.8, 0, 2.8]) {
      let pane = mesh(
        cube,
        paneMaterial(k),
        scene,
      );
      pane.scale.set(0.06, 1.58, 1.48);
      pane.position.set(4.75 * k, 1.9, i);
      if((home||shop)&&k===1&&i===0){
        scene.userData.sash=buildSash(scene,dark)
        continue
      }
      for (let a = -2; a <= 2; a++)
        board(k * 4.69, 1.9 + a * 0.4, i, 0.08, 0.04, 1.56, wood);
      for (let a = -2; a <= 2; a++)
        board(k * 4.68, 1.9, i + 0.37 * a, 0.09, 1.64, 0.045, wood);
      board(k * 4.62, 1.05, i, 0.39, 0.13, 1.87,skirting)
      board(k * 4.6,1.103,i,.431,.042,1.886,skirting)
      board(k * 4.681,2.758,i,.273,.125,1.914,skirting)
      board(k * 4.706,2.827,i,.197,.058,1.941,skirting)
      for(let s of [-1,1]){
        board(k*4.681,1.9,i+s*.816,.148,1.674,.121,skirting)
        board(k*4.6,1.9,i+s*.798,.017,1.667,.022,skirting)
      }
    }
  }
  function door(a, b) {
    if(tav&&b>0)return publicDoor(scene,a,b,board,skirting)
    const inwards=-Math.sign(b)
    for(let k=0;k<7;k++)board(a+(k-3)*.214,1.13,b,.209,2.26,.22,0x7d593c)
    for(let s of [-1,1])board(a+.817*s,1.134,b,.133,2.368,.321,skirting)
    board(a,2.324,b,1.911,.153,.34,skirting)
    board(a,.007,b+inwards*.179,1.62,.036,.568,wood)
    for(let h of [.48,1.75]){
      board(a-.344,h,b+inwards*.179,.786,.055,.024,0x241b16)
      for(let i=0;i<5;i++)bit(scene,knobShape,ironTone,a-.658+i*.147,h,b+inwards*.193,.014,.014,.014)
    }
    bit(scene,cube,ironTone,a+.506,.987,b+inwards*.121,.102,.265,.047)
    bit(scene,knobShape,fireBrass,a+.506,1.041,b+inwards*.195,.052,.054,.052)
    for (let y of [0.48, 1.75])
      board(a, y, b - Math.sign(b) * 0.13, 1.43, 0.11, 0.06, wood);

  }
  if(kind!=="circle")door(0, 3.72);
  if (home) door(2.9, -3.69);
  let fill = new T.HemisphereLight(
    dark ? 0x8899bf : 0xdce6ff,
    0xd6975b,
    dark ? 0.52 : 1.14,
  );
  let key = new T.SpotLight(
    dark ? 0x8cbbff : 0xffd49a,
    dark ? 22 : 102,
    13,
    1.06,
    0.58,
    1.6,
  );
  key.position.set(-4.4, 2.7, -0.2);
  key.target.position.set(1, 0.6, -1.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.021;
  scene.add(fill, key, key.target);
  sideLight(scene,key,dark)

  if(plan)fitShopBack(plan,{scene,board,block,bottle,pot,candle,contact,candles,fill,key},dark)
  else if (!stable && kind !== "landing" && kind!=="church" && kind!=="chapel")
    candles.push(chimneyBreast(kind,scene,board,block,bottle,pot,dark))
  fitWoodwork(scene, scene.children.slice(),dark)
  let counter,paper,cup
  if(kind==="circle"){
    const env={scene,board,table,block,pot,bottle,candle,contact,fill}
    const lobby=buildLanding(env,skirting)
    homeCircle(env,lobby)
  } else if (kind === "office") {
    paper=writingDesk(scene,table,candle,board,block,pot,fill)
  } else if (tav || home) {
    if (home)
      for (let b of [-0.4, 0, 0.4])
        board(1.2, 0.009, b, 3.18, 0.023, 0.29, 0x584535);
    table(-1.72, 0.1, 2.2, 1.12);
    candle(-2.33, 0.86, -0.12);
    if(home)bottle(-2.38, 0.86, 0.46);
    for (let a of home ? [-1.58, -1] : []) {

      pot(a, 0.854, -0.181, 0.076, 0.131, 0x936744);
    }
    table(-1.72,1.14,1.76,.39,.43);
    if(home)scene.userData.household=laySupper(scene,block)
    else{
      block(-1.63, -.721, .851, .845);
    }
    table(2.92, -0.57, 3.05, 0.86, 1.01);
    candle(2.03, 1.07, -0.52);
    if (tav) {
      const ordinary=publicHouse(scene,board,contact)
      scene.userData.ordinary=ordinary
      cup=ordinary.water
    }
    if (tav) block(2.64, -1.63, 0.7, 0.7);
    if (home) {
      board(-3.4, 0.52, -2.34, 1.7, 0.19, 2.4);
      board(-3.4, 0.69, -2.34, 1.62, 0.21, 2.26, 0xad9b70);
      block(-3.4, -2.34, 1.7, 2.4);
    }
  } else if (trades[kind]) {
    counter=fitRoom(kind,{scene,board,table,block,obstacles,people,bottle,pot,candle,contact,fill,key})
    shopLighting(plan,fill,key)
  } else if (shop) {
    if (CAST.bench) {
      // The vise rises 12 cm above the working surface.
      cast(scene, "bench", -1.6, -0.46, 0, 1.077);
      block(-1.6, -0.46, 3.35, 1.2);
      contact(-1.6, -0.46, 4, 1.8);
    } else table(-1.6, -0.46, 3.35, 1.2, 0.89);
    cup=aleMug(scene,2.54,.854,.521,1.062)
    cup.rotation.y=-.122
    bit(cup,coinShape,0x75909a,0,.126,0,.057,.003,.057,{roughness:.12,metalness:.19})
    softSpot(cup,0,0,.217,.256,.001,.741)
    for (let k = 0; k < 9; k++)
      board(2 + 0.23 * k, 1.16, -3.2, 0.19, 2.75, 0.12, 0xc39c64).rotation.x =
        0.22;
    candle(-2.98, 0.96, -0.66);
    // Two-foot rule with quarter-inch divisions.
    board(-2.77,.967,-.432,.057,.022,.610,0xe2bc83)
    for(let i=0;i<=96;i++)
      board(-2.786,.979,-.7368+i*.00635,i%4?(i%2?.009:.015):.026,.002,.001,0x3a231a)
    const man=groupAt(scene,.924,0,-.837)
    const work=animateFigure(man,'carpenter',{room:true,h:1.8})
    man.rotation.y=-.328
    block(.924,-.837,.468,.447)
    Object.assign(scene.userData.sash,{man,work})
    fitJoinersBench(scene,scene.userData.sash)
    for (let i = 0; i < 31; i++) {
      let shaving = mesh(
        new T.TorusGeometry(0.026, 0.005, 4, 10, 4.3),
        timber("weathered_planks", 0xe7b477, false),
        scene,
      );
      shaving.position.set(-1.5 + j(2.8), 0.97, -0.005 + j(0.11));
      shaving.rotation.set(1.1, j(2), j(5));
    }
    table(2.456,.056,1.422,1.219)
    layIn(scene,'bucket',2.712,.856,-.186,.445,.317)
    softSpot(scene,2.712,-.186,.584,.538,.855,.913)
    for (let k = 0; k < 15; k++)
      board(-3.45, 0.45 + k * 0.08, 2, 2, 0.071, 0.5, 0xb08556);
    block(-3.45, 2, 2, 0.5);
  } else {
    for (let i = 0; i < 15; i++)
      board(
        -4.55 + 0.65 * i,
        1.52,
        -3.6,
        0.64,
        3.06,
        0.13,
        i % 2 ? 0x8e6846 : 0x775334,
      );
    for (let k of [-1, 1]) {
      for (let i = 0; i < 4; i++)
        board(k * 2.6, 0.23 + i * 0.198, -1.53, 0.14, 0.185, 4.44, 0x765639);
      board(k * 1.31, 1.42, -3.42, 0.15, 3.71, 0.14, wood).rotation.z =
        k * -0.72;
    }
    let hay = new T.InstancedMesh(
      cube,
      timber("weathered_planks", 0xe4bd71, false),
      2600,
    );
    for (let i = 0; i < hay.count; i++) {
      dummy.position.set(j(5), 0.021 + rand() * 0.024, -1.44 + j(4.2));
      dummy.rotation.set(j(0.14), j(6), j(0.18));
      dummy.scale.set(0.13 + 0.18 * rand(), 0.006, 0.018);
      dummy.updateMatrix();
      hay.setMatrixAt(i, dummy.matrix);
    }
    scene.add(hay);
    for (let i = 0; i < 7; i++)
      board(
        3.6,
        0.13 + i * 0.26,
        -1.86,
        1.67,
        0.25,
        2.56,
        0xb59550,
        "forest_ground_04",
      );
    contact(0, -1.4, 3.5, 1.96);
    people.push(cast(scene, "mare", 0, -1.4, -0.75, 2.02));
    block(0, -1.4, 3.3, 1.12);
    let groom=groupAt(scene,2.027,0,-2.287)
    scene.userData.groom={man:groom,pace:animateFigure(groom,'farmer',{room:true,h:1.8})}
    block(2.027,-2.287,.518,.485)
    contact(2.027,-2.287,1,.71)
    for (let a of [-2.6, 2.6]) {
      board(a, 0.91, -1.54, 0.2, 0.16, 4.5);
      board(a, 0.92, 0.68, 0.2, 1.94, 0.2);
      block(a, -1.54, 0.2, 4.5);
    }
    table(-3.55, 1.97, 1.54, 0.81);
    pot(-3.5, 0.86, 2, 0.3, 0.28);
    candle(-4, 0.86, 2);
  }
  domesticDetails(kind,{scene,board,table,block,pot,bottle,candle,contact},dark)
  const dust = new T.BufferGeometry(),
    points = [];
  for (let i = 0; i < 286; i++) points.push(j(8), rand() * 3, j(7));
  dust.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({
      color: 0xffdfa1,
      size: 0.0061,
      transparent: true,
      opacity: 0.32,
    }),
  );
  motes.material.depthWrite=false
  motes.material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <logdepthbuf_vertex>',`
       gl_PointSize=min(7.,gl_PointSize);
       #include <logdepthbuf_vertex>`)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       diffuseColor.a*=1.-smoothstep(.05,.5,length(gl_PointCoord-.5));
       #include <opaque_fragment>`)
  }
  scene.add(motes);
  return {
    scene,
    counter,
    footfall:plan?.floor==='soil'?'earth':plan?.floor==='tile'?'brick':'floor',
    obstacles,
    candles,
    people,
    motes,
    fill,
    key,
    paper,
    cup,
  };
}
