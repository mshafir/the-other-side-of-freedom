const loader = new T.TextureLoader(),
  maps = {};
function texture(name) {
  if (!maps[name]) {
    if(!TEXTURES[name])throw Error('Missing local texture: '+name)
    const updated=()=>{
      dirty = true;
      R.shadowMap.needsUpdate = true;
    }
    let m
    if(WEB_RELEASE){
      m=new T.Texture()
      shoreMedia.image(TEXTURES[name],m,updated)
    }else m=loader.load(TEXTURES[name],updated)
    m.wrapS = m.wrapT = T.RepeatWrapping;
    m.anisotropy = 4;
    maps[name] = m;
  }
  return maps[name];
}
function surface(name, col = 0xffffff) {
  const opt = { map: texture(name + "Diffuse"), color: col };
  if (TEXTURES[name + "nor_gl"]) {
    opt.normalMap = texture(name + "nor_gl");
    opt.normalScale = new T.Vector2(0.68, 0.68);
  }
  return new T.MeshLambertMaterial(opt);
}
// World-space network of paths, disturbed earth, meadow and the wet strand.
// The vertex attribute is a coverage mask. Break its edges with scanned litter.
function earth(){
 const m=surface('red_dirt_mud_01')
 const textures={
   turf:'leafy_grassDiffuse', sparse:'sparse_grassDiffuse',
   silt:'dirt_floorDiffuse', roughTrack:'stony_dirt_pathDiffuse',stones:'stony_dirt_pathnor_gl',
   rootMap:'forest_ground_04Diffuse',soilVar:'dirt_aerial_02Diffuse',dryGrass:'grass_path_2Diffuse'
 }
 const sampled=Object.fromEntries(Object.entries(textures).map(([id,f])=>[id,{value:texture(f)}]))
 m.vertexColors=true
 m.normalScale.set(.81,.81)
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,sampled,{foothold:soilMask,dusk:dayWindow,airMass,squall,impression:tread.field,treadOrigin:tread.corner})
  s.fragmentShader=showerRings+`
    uniform sampler2D turf,sparse,silt,roughTrack,stones,rootMap,soilVar,dryGrass,foothold;
    uniform sampler2D impression;
    uniform vec2 treadOrigin;
    uniform float dusk;
    uniform vec4 airMass;
    float mistHash(vec2 co){
      vec3 p=fract(vec3(co.xyx)*.1031);
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float rattle(vec2 co){
      vec2 g=floor(co),p=fract(co);p=p*p*(3.-2.*p);
      return mix(mix(mistHash(g),mistHash(g+vec2(1.,0.)),p.x),mix(mistHash(g+vec2(0.,1.)),mistHash(g+1.),p.x),p.y);
    }
  `+s.fragmentShader.replace("#include <map_fragment>",`
   vec2 tc=vMapUv;
   vec2 land=tc*vec2(3.1,-3.1);
   vec2 spot=(land+vec2(352.,24.))/vec2(768.,320.);
   vec3 mask=texture2D(foothold,spot).rgb*step(0.,min(spot.x,spot.y))*step(max(spot.x,spot.y),1.);
   vec2 bearingUv=vec2(tc.x*.53+tc.y*.847,tc.x*-.847+tc.y*.53);
   vec3 largeScale=texture2D(soilVar,bearingUv*.133).rgb;
   float patches=rattle(land*.484);
   float pock=.61*rattle(land*1.924)+.34*patches;
   float grit=rattle(land*9.27);
   vec3 sand=texture2D(silt,tc*.684).rgb;
   vec3 path=texture2D(dryGrass,bearingUv*.847).rgb;
   vec3 gravel=texture2D(roughTrack,tc*1.14).rgb;
   float streak=largeScale.r*.657+sand.g*.31+pock*.424+patches*.181-.757;
   
   // Traffic wears more than one groove. The high side of a wheel
   // breaks the lip of a puddle and pushes a trace of mud outwards.
   vec2 rutCell=vec2(1./3072.,1./1280.);
   float useTrack=step(0.,min(spot.x,spot.y))*step(max(spot.x,spot.y),1.);
   vec2 change=vec2(texture2D(foothold,spot+vec2(rutCell.x,0.)).g-texture2D(foothold,spot-vec2(rutCell.x,0.)).g,
                    texture2D(foothold,spot+vec2(0.,rutCell.y)).g-texture2D(foothold,spot-vec2(0.,rutCell.y)).g)*useTrack;
   float brokenEdge=clamp(.717+.47*(patches-.5)+.527*(pock-.5)+.397*(grit-.5),.164,1.);
   float groove=mask.g*(1.358*brokenEdge+.25);
   float ridge=clamp(1.82*length(change)-1.22*groove,0.,1.);
   float hollow=clamp(groove+vColor.g*.101-.049+.067*(grit-.5),0.,1.);
   vec2 markAt=(land-treadOrigin)*.0625;
   float closeUp=1.-smoothstep(.342,.484,max(abs(markAt.x),abs(markAt.y)));
   vec3 pressure=vec3(0.);
   vec2 footprintSlope=vec2(0.);
   if(closeUp>0.){
     const vec2 stepUv=vec2(1./1024.,0.);
     vec2 nearUv=markAt+.5;
     pressure=texture2D(impression,nearUv).rgb*closeUp;
     vec3 dx=texture2D(impression,nearUv+stepUv).rgb-texture2D(impression,nearUv-stepUv).rgb;
     vec3 dz=texture2D(impression,nearUv+stepUv.yx).rgb-texture2D(impression,nearUv-stepUv.yx).rgb;
     const vec3 profile=vec3(.47,.084,-.162);
     footprintSlope=vec2(dot(dx,profile),-dot(dz,profile))*closeUp;
   }
   float roughnessEdge=smoothstep(.075,.84,(vColor.r-mask.r)*1.31-.19+streak*.58+(pock-.5)*.66+path.g*.54);
   float aggregate=smoothstep(.012,.62,streak+.026+hollow*.397+roughnessEdge*.37);
   vec3 clay=texture2D(map,tc*.917).rgb;
   vec3 mud=mix(clay*vec3(1.14,1.222,1.297),sand*vec3(.863,.811,.728),.49+streak*.398);
   mud=mix(mud,gravel*vec3(1.236,1.273,1.376),.146+aggregate*.615);
   mud=pow(mud,vec3(1.812));
   mud*=1.13+.84*streak+.355*(patches-.5);
   vec3 broom=texture2D(turf,tc*.76).rgb;
   vec3 straw=texture2D(sparse,bearingUv*.827).rgb;
   vec3 wood=texture2D(rootMap,tc*.754).rgb;
   vec3 grass=mix(broom*vec3(.812,.983,.719),straw*vec3(.965,1.377,.962),.48+streak*.47);
   grass=mix(grass,wood*vec3(.87,.893,.69),smoothstep(.43,1.15,pock+streak)*.87);
   grass=pow(grass,vec3(1.78))*(1.+.823*(patches-.5)+streak*.311);
   vec3 coverage=mix(mud,grass,roughnessEdge);
   float verge=4.*roughnessEdge*(1.-roughnessEdge);
   coverage=mix(coverage,pow(path,vec3(1.84))*vec3(.714,.684,.637),verge*(.31+.36*(1.-path.r)));
   // Broken dark rims along the wheel ruts. Small hollows pick up sky color.
   float damp=clamp(hollow*.38+smoothstep(.58,.71,pock+hollow*.126-.102)*.708*(1.-roughnessEdge)+.8*(1.-vColor.b),0.,1.);
   float drainage=smoothstep(.356,.702,pock+.14*patches+.086*streak);
   float pooling=rattle(land*.237);
   float puddle=mask.g*.393+pock*.523+grit*.109+vColor.g*.072+pooling*.102-ridge*.074;
   float pool=smoothstep(.746,.861,puddle)*(1.-roughnessEdge)*drainage*airMass.z;
   float compression=(1.-roughnessEdge*.874)*(.87+.293*grit);
   float printWet=pressure.g*compression*(.35+.65*airMass.z);
   float lip=pressure.b*compression;
   if(squall.z>.0001){
      float basin=(.363*pooling+.66*pock+.112*grit+.051*streak-.095*ridge);
      float seam=smoothstep(.465,.679,puddle+.061*pressure.r-.051*pock-.082*lip);
      float low=max(seam,smoothstep(.696,.778,basin));
      pool=max(pool,squall.z*low*(1.-roughnessEdge)*(.46+.54*drainage));
      coverage*=1.-squall.z*(.126+.206*(1.-roughnessEdge));
   }
   pool*=1.-.88*lip;
   pool=clamp(pool+.242*printWet,.0,1.);
   damp*=.43+.57*airMass.z;
   coverage*=(1.-.421*damp)*(1.-mask.b*.76)*(1.-.357*hollow+.148*ridge);
   coverage*=1.+(grit-.48)*.143;
   coverage*=1.-(.426+.312*drainage)*compression*pressure.r-.124*printWet+.132*lip;
   diffuseColor.rgb=coverage*mix(vec3(.36,.4,.43),vec3(1.),vColor.b);
  `).replace("#include <color_fragment>","").replace('#include <normal_fragment_maps>',`
    vec3 nMud=texture2D(normalMap,tc*.917).xyz*2.-1.;
    vec3 nGravel=texture2D(stones,tc*1.14).xyz*2.-1.;
    vec2 nSlope=mix(nMud.xy,nGravel.xy,.211+aggregate*.37+roughnessEdge*.29);
    float viewerRange=length(vViewPosition);
    nSlope*=1.19-.963*pool;
    nSlope+=change*vec2(.327,-.327)*(1.-smoothstep(.05,.93,pool))*(1.-smoothstep(10.,31.,viewerRange));
    if(squall.y>.002&&pool>.02&&viewerRange<12.){
       nSlope+=smallRings(land*3.373,2.142)*.32*squall.y*pool*(1.-smoothstep(5.,12.,viewerRange));
    }
    nSlope+=footprintSlope*compression;
    normal=normalize(tbn*vec3(nSlope,.985));
  `).replace('#include <opaque_fragment>',`
    float edgeLight=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
    float glaze=pool*(.016+.139*edgeLight)+damp*(.005+.037*edgeLight)+printWet*(.008+.052*edgeLight);
    float broken=.47+.51*smoothstep(.085,.38,outgoingLight.r+pock*.29);
    if(squall.z>.001){
       float brine=pool*(.054+.473*edgeLight)+printWet*.122*edgeLight;
       float smoothSkin=smoothstep(.461,.793,puddle-.039*grit);
       glaze+=brine*mix(.477,1.,smoothSkin)*squall.z;
       broken=mix(broken,(1.-mask.b*.85)*(.874+.122*rattle(land*vec2(.7,.224))),squall.z);
    }
    outgoingLight=mix(outgoingLight,vec3(.512,.662,.814)*(1.-dusk*.891),glaze*broken);
    #include <opaque_fragment>
    // Float targets have room above opaque. Motion from the moving
    // cast occupies the other side of 1.0 and remains independent.
    gl_FragColor.a=1.+clamp(1.186*pool*broken,0.,1.);
  `)
 }
 return m
}
// Distinct geometries, even on flat wall sections, let us batch by surface.
const masonry=new T.BoxGeometry(), lime=new T.BoxGeometry(), brick=new T.BoxGeometry(),
 clapboard=new T.BoxGeometry(), shingle=new T.BoxGeometry(), shutters=new T.BoxGeometry(),
 paneBox=new T.BoxGeometry(), metalwork=new T.BoxGeometry(),
 lathe=new T.CylinderGeometry(1,1,1,12), finepost=new T.CylinderGeometry(1,1,1,6)
function finishMaterial(g){
 if(slabShapes.includes(g))return slateMaterial()
 if(g.userData.billet)return splitEnd(g)
 if(g===longOak)return timberTone()
 if(g===dryPeg)return roundWood()
 if(g===cutTimber)return new T.MeshLambertMaterial()
 if(g===stackBody||g===rakeTeeth||g===hayWisp)return cutHaySurface(g)
 if(g===cedarStake||g===chestnutRail||g===splitPale)return rivenWood(g)
 if(g===cutBrick||g===lintelStones){
   const m=surface('rock_face_03')
   m.normalScale.set(.355,.355)
   m.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
         #include <uv_vertex>
         vMapUv=uv*vec2(.194,.339)+instanceMatrix[3].xy*.342;
         vNormalMapUv=vMapUv;
      `)
   }
   return m
 }
 if(g===dryingMesh||g===loftCanvas)return airingMaterial(g===dryingMesh)
 if(g===doubleFall)return new T.MeshLambertMaterial()
 if(g===quayPlank||g===driftPile)return landingSurface(g)
 if(g===ferryBolt)return new T.MeshStandardMaterial({roughness:.651,metalness:.369})
 if(g===tarLine)return surface('rough_linen')
 if(g===framingBeam||g===lapBoard)return oldCedar(g)
 if(g===joinerPegs)return new T.MeshLambertMaterial()
 if(g===windfall)return new T.MeshLambertMaterial()
 if(g===crown)return leaves()
 if(g===shoots)return sprigs(true)
 if(g===baleSkin)return baleCover()
 if(g===flourSack)return mealCloth()
 if(g===cargoMark)return freightBoard()
 if(g===bigHawser){
    const fibre=hempLay()
    fibre.vertexColors=true
    fibre.color.setRGB(2.51,3.47,5.18)
    fibre.side=T.FrontSide
    return fibre
 }
 if(g===wrappingEnd||g===tiedBand||g===looseCord){
    const map=hempLay().map
    map.repeat.set(g===tiedBand?56:g===looseCord?18:9,1)
    return new T.MeshLambertMaterial({map,color:new T.Color(2.22,3.04,4.18)})
 }
 if(g===bole||g===bough||g===wand||g===spur)return woodColour()
 if(g===clearBox)return blownGlass()
 if(g===paneBox){
   // The muntins and sill are solid geometry. Look through each piece of
   // wavy glass into a recessed wall, a curtain or a lit upstairs room.
   const m=new T.MeshLambertMaterial({color:0x8e7765})
   const field=texture('sashes')
   field.flipY=false;field.anisotropy=1
   m.onBeforeCompile=s=>{
     s.uniforms.candle=dayWindow
     s.uniforms.airTime=windClock
     s.uniforms.opposite={value:field}
     s.uniforms.glassSun=solarAxis
     const vars='varying vec3 win; varying vec3 houseRay; varying vec3 winFacing; varying vec2 panelSlot;\n'
     s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec3 point=(instanceMatrix*vec4(position,1.)).xyz;
       panelSlot=instanceColor.xy;
       win=vec3(uv,fract(sin(dot(instanceMatrix[3].xyz,vec3(122.12,117.8,126.9)))*417.343));
       vec3 ray=point-cameraPosition;
       vec3 n=normalize(mat3(instanceMatrix)*normal);
       winFacing=n;
       houseRay=vec3(dot(vec3(n.z,0.,-n.x),ray),ray.y,dot(-n,ray));
     `)
     s.fragmentShader=vars+'uniform float airTime,candle;uniform sampler2D opposite;uniform vec3 glassSun;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=win.xy;
       float id=win.z;
       float time=airTime+id*111.;
       vec2 brick=p*vec2(3.,4.);
       vec2 frame=abs(fract(brick)-.5);
       float grain=fract(sin(dot(floor(brick)+floor(id*128.)*.01,vec2(18.29,21.772)))*237.113);
       vec3 watch=normalize(houseRay);
       float wave=.011*sin(p.x*38.+id)*sin(p.y*24.)+.064*(grain-.5)+.0037*sin(p.y*116.);
       vec2 angle=watch.xy/max(.15,watch.z);
       vec2 front=p+angle*.172;
       vec2 inside=p+angle*.654;
       float width=abs(front.x-.5);
       float curtain=step(.412,fract(id*9.47))*smoothstep(.248,.272,width+.049*sin(front.y*3.+id)+.018*sin(time*.94+front.y*2.));
       curtain*=.598+.272*sin(front.x*82.+front.y*.886+sin(front.y*3.1));
       float above=smoothstep(.05,.064,front.y);
       float recess=(1.-smoothstep(.43,.509,width))*above*(1.-smoothstep(.954,1.04,front.y));
       float shutter=step(.778,fract(id*5.7))*(1.-smoothstep(.34,.381,front.y));
       float timber=.75+.24*step(.072,fract(inside.x*.974+id));
       float shelf=.7*step(.33,fract(id*5.))*step(.627,inside.x)*step(.153,inside.y)*step(inside.y,.55);
       float lit=step(.66,id)*smoothstep(.55,.929,candle);
       float e=length((inside-vec2(.293+.431*fract(id*8.28),.39))*vec2(.753,1.));
       float fire=(.089+1.21/(1.+18.4*e*e))*(.963+.026*sin(time*4.)+.016*sin(time*12.773));
       vec3 shadow=mix(vec3(.017,.014,.011),vec3(.184,.153,.104),curtain)*timber;
       vec3 glow=mix(vec3(1.092,.502,.133)*timber*(1.-shelf),vec3(1.41,.745,.282),curtain);
       vec3 wall=mix(shadow*(1.-candle*.82),glow*fire,lit);
       wall*=mix(.18,1.,recess)*(1.-shutter*.72);
       float rim=smoothstep(.343,.498,max(frame.x,frame.y));
       vec2 tilt=vec2(.011*sin(12.*p.x-18.*p.y)+(.5-grain)*.038,wave);
       vec2 pointing=vec2(atan(watch.x,max(.001,watch.z)),asin(clamp(watch.y,-.999,.999)));
       vec2 pano=panelSlot+clamp((pointing+tilt)/3.141593,vec2(-.48),vec2(.48))/vec2(${paneCols}.,${paneRows}.);
       vec3 street=textureLod(opposite,pano,.27).rgb;
       street*=street*(1.-.934*candle);
       vec3 sky=mix(street,street*vec3(.57,.744,1.31),candle);
       sky*=vec3(.875,.966,1.)*(.866+.228*grain);
       float fresnel=pow(1.-clamp(watch.z,0.,1.),3.7);
       vec3 path=vec3(winFacing.z,0.,-winFacing.x)*watch.x+vec3(0.,watch.y,0.)+winFacing*watch.z;
       float gloss=dot(path,glassSun);
       float silver=.084+.061*id+.602*fresnel;
       vec3 seen=mix(wall,sky,silver);
       seen+=pow(clamp(gloss+.022*wave,0.,1.),366.)*.603*(1.-candle)*smoothstep(.071,.511,street.r);
       outgoingLight=seen*(1.-rim*.26)+.021*outgoingLight;
       #include <opaque_fragment>
     `)
   }
   return m
 }

 if(g===metalwork||g===finepost)return new T.MeshStandardMaterial({roughness:.62,metalness:.19})
 let name=g===brick?"brick_wall_04":g===masonry?"rustic_stone_wall":g===lime?"worn_plaster_wall":
    g===clapboard?"raw_plank_wall":g===shingle?"roof_slates_02":g===shutters?"distressed_painted_planks":
    g===sawpit?"old_planks_02":g===cube?"weathered_brown_planks":g===rock?"rock_face_03":g===pole?"bark_willow":"weathered_planks"
 const m=surface(name)
 if(g===rock)return stoneMortar(m)
 if(g===pole||g===lathe||g===ironRing)return m
 const scale=g===sawpit?.386:g===cube?.34:g===brick?.74:g===masonry?.36:g===lime?.23:g===clapboard?.48:g===shingle?.21:g===shutters?.6:.42
 const align=g===shingle?'abs(normal.y)>.5?dims.xz:dims.xy':null
 m.customProgramCacheKey=()=>name
 m.onBeforeCompile=s=>{
   s.vertexShader="varying float weather;\n"+s.vertexShader.replace("#include <uv_vertex>",`
     #include <uv_vertex>
     vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec2 span=abs(normal.y)>.5?dims.xz:abs(normal.x)>.5?dims.zy:dims.xy;
     vMapUv= ${g===cube?'(span.x>span.y?uv*span:uv.yx*span.yx)':g===sawpit?'(span.x<span.y?uv*span:uv.yx*span.yx)':'uv*span'} * ${scale.toFixed(3)}+instanceMatrix[3].xy*.133;
     vNormalMapUv=vMapUv;
     weather=1.-.32*(1.-smoothstep(0.,.17,position.y+.5))*step(1.35,dims.y);
     weather*=1.-.14*smoothstep(.24,.5,position.y)*step(1.45,dims.y);
    `)
   s.fragmentShader="varying float weather;\n"+s.fragmentShader.replace("#include <map_fragment>",`
      #include <map_fragment>
      diffuseColor.rgb*=weather;
    `)
 }
 return m
}
const sceneryTiles=[],staticMats=new Map()
function bakeVillage(){
 setLimbs()
 woodLevels.set(bigHawser,[riverCable(.067,6),riverCable(.122,3)])
 // Coarse, mid and near geometry stream independently with a generous guard band.
 for(let [g,items] of groups){
   const batches=new Map()
   const material=finishMaterial(g)
   staticMats.set(g,material)
   for(let [m,c] of items){
     const e=m.elements
     const d=Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2], e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10])
     const reach=g===joinerPegs?19:g===framingBeam||g===lapBoard?153:g.userData.billet?(d<.138?18:54):g===cargoMark?22:g===stackBody?135:g===rakeTeeth?49:g===hayWisp?31:g===flourSack||g===baleSkin||g===tiedBand||g===looseCord?38:g===shoots?33:g===rock?(d>.09?69:d>.0081?34:20):g===crown?221:g===bole?222:g===spur?43:g===wand?61:g===bough?(d>5?151:67):d>9?194:d>1.4?116:d>.3?68:38
     const span=g.userData.billet?31:g===crown?31:g===shoots?14:(g===pole||g===finepost||g===shutters||g===paneBox||g===clearBox||g===metalwork||g===lathe)?92:reach>180?87:reach>115?73:g===rock?28:43
     const a=Math.floor(e[12]/span),b=Math.floor(e[14]/span)
     const key=a*1e6+b*1000+reach
     if(!batches.has(key))batches.set(key,{u:(a+.5)*span,v:(b+.5)*span,r:reach+.72*span,list:[],span})
     batches.get(key).list.push([m,c])
   }
   for(const {u,v,r,list,span} of batches.values()){
     const grades=g===rock?sizeCobble(r-.72*span):null
     const shape=grades?grades[0]:g
     const inst=new T.InstancedMesh(shape,material,list.length)
     list.forEach(([m,c],i)=>{
       inst.setMatrixAt(i,m)
       const gain=g===cube?2.04:g===shoots?1.63:g===crown?1.593:g===paneBox||g===metalwork||g===finepost?1:g===clapboard||g===masonry||g===shingle?1.62:1.76
       inst.setColorAt(i,c.multiplyScalar(gain))
     })
     inst.castShadow=g!==cargoMark&&g!==clearBox;inst.receiveShadow=true
     inst.computeBoundingSphere()
     inst.matrixAutoUpdate=false
     S.add(inst)
     sceneryTiles.push({o:inst,u,v,r,shape,wood:grades?grades.slice(1):g===shoots?brushDetails:woodLevels.get(g),span:span*.5})
   }
 }
 groups.clear()
}
let lastWorldX=Infinity,lastWorldZ=Infinity,lastSunX=Infinity,lastSunZ=Infinity,lastWoodScale=0
const sunRight=new V(),sunTop=new V(),sunLanding=new V()
let priorZone=-1,lastDeckLight=0,shadeHour=-1,priorHide=false
function solarTrack(u,v){
 const zone=daylightScheme(),ocean=zone===1||zone===2
 movingWeather(zone)
 const brambles=zone===7&&journey.rest
 const shift=priorZone!==zone||priorHide!==!!brambles||brambles&&(abs(hideHour-shadeHour)>.00157||SIMULATION)
 priorHide=!!brambles
 shadeHour=shift&&brambles?hideHour:shadeHour
 if(ocean&&(SIMULATION||time<lastDeckLight||time-lastDeckLight>=(quality<2?.105:.032))){
   R.shadowMap.needsUpdate=true
   lastDeckLight=time
 }
 if(!shift&&abs(u-lastSunX)+abs(v-lastSunZ)<=27)return
 priorZone=zone
 const span=ocean?17:brambles?18.734:95
 if(shift){
   const cam=sun.shadow.camera
   cam.left=cam.bottom=-span;cam.right=cam.top=span
   cam.updateProjectionMatrix()
   sun.shadow.normalBias=ocean||brambles?.009:.052
   sun.shadow.bias=ocean||brambles?-.000009:-.000024
   solarAxis.value.set(...(brambles?shelterSky():localHours[zone])).normalize()
   strideVector.copy(solarAxis.value).multiplyScalar(62)
   atSea.value=ocean?1:0
 }
 lastSunX=ocean?openSeaX-2:Math.round(u/22)*22
 lastSunZ=ocean?openSeaZ:Math.round(v/22)*22
 // Quantise in the two axes of the shadow camera. Snapping on the ground
 // alone changes the shadow phase on every wall when crossing a tile.
 if(brambles)sunLanding.set(daylightHide[0],leafRoof.position.y,daylightHide[1]-3.776)
 else sunLanding.set(lastSunX,0,lastSunZ)
 sunRight.crossVectors(up,solarAxis.value).normalize()
 sunTop.crossVectors(solarAxis.value,sunRight)
 const texel=2*span/sun.shadow.mapSize.x
 for(let axis of [sunRight,sunTop]){
    const gap=sunLanding.dot(axis)
    sunLanding.addScaledVector(axis,Math.round(gap/texel)*texel-gap)
 }
 sun.target.position.copy(sunLanding)
 sun.position.copy(sunLanding).addScaledVector(solarAxis.value,188.84)
 R.shadowMap.needsUpdate=true
}
function lightDistrict(cam=C){
 const u=cam.position.x,v=cam.position.z
 dayWindow.value=night
 windClock.value=started?time:coverTime
 fretWind(windClock.value)
 smokeVeil.visible=v> -151&&v<302&&u> -399&&u<507
 groundDetails(u,v)
 shopFronts(u,v)
 castVerge(u,v)
 lookThroughFields(cam)
 selectDetail(cam)
 lightLanterns(cam)
 lightRipples()
 raftAtTide(cam)
 gulls.show(cam)
 const scale=[.441,.718,1,1.33][quality]*68/cam.fov
 if(abs(u-lastWorldX)+abs(v-lastWorldZ)>5||scale!==lastWoodScale){
  for(let {u:a,v:b,o,r,shape,wood,span} of sceneryTiles){
    o.visible=(a-u)**2+(b-v)**2<r*r
    if(!o.visible||!wood)continue
    let dx=Math.max(0,abs(u-a)-span),dz=Math.max(0,abs(v-b)-span)
    let near=(dx*dx+dz*dz)/(scale*scale)
    o.geometry=shape===shoots?(near<11**2?shape:near<21**2?wood[0]:wood[1]):near<(shape===crown?24:36)**2?shape:near<(shape===crown?62:91)**2?wood[0]:wood[1]
  }
  lastWoodScale=scale;lastWorldX=u;lastWorldZ=v
 }
 solarTrack(u,v)
}

const ironRing = new T.CylinderGeometry(1, 1, 1, 32);
const yardBarrels=[
    [-10.1, 79.7],
    [-17, 60.8],
    [9, 68],
    [-22, 48],
    [-18, 17],
    [9.15, 24.56],
    [-10, 38],
    [3.577, 77.661],
    [-14, 65],
    [-7, 10],
  ]
function dress() {
  let save = seed;
  for (let [u,v] of yardBarrels){
    let y = height(u, v);
    if (!CAST.cask) {
      for (let n = 0; n < 22; n++) {
        let angle = (n * Math.PI) / 11;
        for (let k of [-1, 1]) {
          put(
            cube,
            u + sin(angle) * 0.362,
            y + 0.495 + k * 0.246,
            v + cos(angle) * 0.362,
            0.106,
            0.508,
            0.037,
            n % 3 ? 0x966b48 : 0x845635,
            -0.124 * k,
            angle,
            0,
          );
          dummy.rotation.set(-0.124 * k, angle, 0, "YXZ");
          dummy.updateMatrix();
          groups.get(cube).at(-1)[0].copy(dummy.matrix);
          dummy.rotation.order = "XYZ";
        }
      }
      for (let k of [-0.422, -0.24, 0, 0.24, 0.422]) {
        let radius = 0.414 - 0.117 * abs(k);
        put(ironRing, u, y + 0.495 + k, v, radius, 0.045, radius, 0x4b4640);
      }
      put(ironRing, u, y + 0.951, v, 0.33, 0.044, 0.33, 0x906a4c);
    }
    for (let i = 0; i < 65; i++) {
      let a = rand() * 6.28,
        r = rand() * 2.2,
        X = u + cos(a) * r,
        Z = v + sin(a) * r;
      put(rock, X, streetHeight(X, Z) - 0.005, Z, 0.079, 0.023, 0.06, 0x96774f, 0, a);
    }
  }
  for (let i = 0; i < 1250; i++) {
    let z = rand() * 86,
      x = trail(z) + j(6);
    put(
      rock,
      x,
      streetHeight(x, z)-.009,
      z,
      0.03 + rand() * 0.08,
      0.03,
      0.06,
      0x9a8264,
      0,
      j(6),
    );
  }
  seed = save;
}
function lampBloom() {
  let c = document.createElement("canvas");
  c.width = c.height = 128;
  let q = c.getContext("2d"),
    r = q.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let [i, a] of [
    [0, 0.96],
    [0.08, 0.55],
    [0.25, 0.17],
    [0.6, 0.05],
    [1, 0],
  ])
    r.addColorStop(i, "rgba(255,168,63," + a + ")");
  q.fillStyle = r;
  q.fillRect(0, 0, 128, 128);
  let t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t
}
const lightBloom=lampBloom()
function aura(){
  const t=lightBloom
  for (let [l] of lamps) {
    let b = new T.Sprite(
      new T.SpriteMaterial({
        map: t,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    b.scale.setScalar(2.9);
    l.add(b);
    l.userData.halo = b;
  }
}
