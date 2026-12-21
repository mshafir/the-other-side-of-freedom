// Mouth height, transverse offset, anterior limit, brow spacing. Mesh units
// from the scans, not percentages of the viewport. The seated figure faces
// negative Z and has a different origin. Read both into face space.
const faceMeasures={
 agnes:[.686,.005,.072,.041],
 caleb:[.881,.003,.044,.038],mercy:[.877,.001,.041,.039],
 gideon:[.86,.003,.042,.039],
 doyle:[.88,.004,.047,.042],chandler:[.878,-.002,.053,.041],micah:[.854,0,.052,.04],
 kitty:[.882,.001,.052,.038],will:[.877,.003,.046,.037],gaoler:[.885,.004,.059,.039],maggie:[.881,0,.037,.038],
 jonas:[.876,.004,.056,.039],walker:[.877,.001,.055,.039],pieter:[.868,0,.04,.041],cooper:[.882,.003,.037,.041],
 registrar:[.875,-.017,-.011,.037],
 carpenter:[.874,.001,.035,.041],smith:[.895,.005,.021,.041],sailor:[.877,.001,.026,.042],
 watch:[.873,-.004,.032,.038],clerk:[.888,.004,.037,.039],farmer:[.871,.004,.029,.04],
 rider:[.863,.003,.025,.041],hand:[.862,.001,.036,.039],ferryman:[.871,.008,.034,.042],
 officer:[.882,.01,.043,.043],ned:[.874,0,.05,.039],inn:[.877,0,.035,.039],
 baker:[.873,-.004,-.01,.04],market:[.879,.029,-.001,.037],shepherd:[.872,-.009,.021,.038],
 laundry:[.874,.004,.036,.04],dyer:[.871,-.007,.05,.04],welcome:[.867,-.007,.039,.041],
 seam:[.879,.005,.026,.038],miller:[.863,.01,-.002,.042],judith:[.885,.01,.047,.041],
 guest:[.796,-.019,.009,.061],captive:[.710,.019,.740,.066]
}
// Sample a short, slightly anticipated syllable around the audible cursor.
// The same decoded take supplies speech and motion, even after a line skip.
let voicePlaybackStart=0
const voiceShape={a:0,round:0,accent:0}
function followSpeech(dt){
 sampleSpeech(voiceShape,dt,voice&&clips[voiceId],voicePlaybackStart)
}
// A stallholder two tables away should not mouth Boston's words.
function sampleSpeech(shape,dt,clip,when){
 let a=0,round=0
 if(clip){
    const samples=clip.getChannelData(0),r=clip.sampleRate
    const first=Math.max(1,Math.floor((audio.currentTime-when-.013)*r))
    const end=Math.min(samples.length,first+Math.round(.053*r))
    let energy=0,edge=0
    for(let i=first;i<end;i+=4){
      let s=samples[i]
      energy+=s*s
      edge+=abs(s-samples[i-1])
    }
    if(end>first){
      const rms=Math.sqrt(4*energy/(end-first))
      a=clamp((Math.sqrt(rms)-.043)*3.64)
      round=a*clamp(1.29-edge*26/((end-first)*(.0001+rms)))
    }
 }else if(SIMULATION&&voiceId!=null){
    a=.39+.25*sin(21*time);round=.4
 }
 const k=1-Math.exp(-dt*41)
 shape.a+=(a-shape.a)*k
 shape.round+=(round-shape.round)*k
 shape.accent+=(a-shape.accent)*(1-Math.exp(-dt*7))
}
function speechPose(uniform,phase,talking,shape=voiceShape){
 const cycle=2.97+.49*sin(phase*11.15)
 const blink=Math.min((time+phase)%cycle,abs((time+phase)%cycle-cycle))
 uniform.value.set(talking?shape.a:0,talking?shape.round:0,
  1-smooth((blink-.014)/.068),talking?shape.accent:0)
}
function fitFace(s,name,pose,look){
 const dims=faceMeasures[name]
 if(!dims)return
 const seated=name==='captive'
 s.uniforms.maskF={value:new T.Vector4(...dims)}
 s.uniforms.poseF=pose
 const header='uniform vec4 maskF,poseF; varying vec3 faceP;\n'
 s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 modelFace=${seated?'vec3(1.-position.z,position.y,position.x)':'position'};
    faceP=vec3(modelFace.z-maskF.y,modelFace.y-maskF.x,modelFace.x-maskF.z)*${seated?'.63':'1.'};
    vec2 lips=faceP.xy${seated?'':'-.001*lipAt.xy'};
    float forwardZ=${seated?'faceP.z':'faceP.z-.001*lipAt.z+.018'};
    float jaw=smoothstep(-.017,.011,forwardZ)*(1.-smoothstep(.002,.013,lips.y))
             *smoothstep(-.047,-.016,lips.y)*(1.-smoothstep(.013,.043,abs(lips.x)));
    vec2 centre=${seated?'vec2(sign(faceP.x)*.021,.041)':'mix(lidAt.zw,lidAt.xy,step(.5*(lidAt.x+lidAt.z),faceP.x*1000.))*.001'};
    float eyeLid=faceP.y-centre.y;
    float lidWeight=(1.-smoothstep(.005,.014,abs(faceP.x-centre.x)))*(1.-smoothstep(.006,.012,abs(eyeLid)))*smoothstep(-.013,.004,faceP.z);
    transformed.y-=jaw*(.0006+.00683*poseF.x)*smoothstep(-.002,.008,-lips.y)*${seated?'1.63':'1.'};
    transformed.y-=poseF.z*lidWeight*clamp(eyeLid,-.002,.005)*${seated?'.369':'.163'};
    transformed.y+=.0017*poseF.w*smoothstep(.039,.056,faceP.y)*(1.-smoothstep(.057,.082,faceP.y))*smoothstep(-.002,.02,faceP.z);
    transformed.${seated?'x':'z'}-=.13*poseF.y*faceP.x*jaw;
    transformed.${seated?'z':'x'}+=${seated?'-':''}.00265*poseF.y*jaw;
 `)
 s.fragmentShader=header+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 lip=faceP.xy${seated?'':'-.001*lipAt.xy'};
    float cheek=smoothstep(-.002,.014,${seated?'faceP.z':'faceP.z-.001*lipAt.z+.018'});
    float voice=poseF.x,oo=poseF.y;
    float width=.01279+.00298*voice-.00455*oo;
    float span=clamp(lip.x/width,-1.81,1.81),absX=abs(span);
    float arc=pow(max(.0,1.-span*span),.751);
    float cupid=exp(-36.*span*span);
    float rise=(.00059+.00094*poseF.w)*span*span+.00047*span*voice;
    float edge=lip.y-rise;
    float top=arc*(.00022+.00194*voice-.000298*cupid);
    float base=-arc*(.00038+(.00237+.00101*oo)*voice);
    float aperture=max(.00035,top-base);
    float above=(edge-base)/aperture;
    float halfPixel=clamp(.433*fwidth(lip.y),.00036,.00236);
    float mouthOpen=smoothstep(-halfPixel,halfPixel,min(edge-base,top-edge));
    float ends=1.-smoothstep(.681,1.02,absX);
    float gap=mouthOpen*ends*cheek*smoothstep(.04,.411,voice);
    vec3 darkRed=vec3(.018,.0046,.0043);
    float tip=1.-smoothstep(.067,.288,abs(above-.149));
    vec3 palate=mix(darkRed,vec3(.136,.044,.033),tip*(1.-.697*absX));
    float tooth=fract(lip.x*243.);
    float seam=1.-smoothstep(.005,.112,min(tooth,1.-tooth));
    float cut=.662+.079*absX+.038*seam+.052*span+.11*oo;
    float realLight=1.-.652*absX-.219*seam;
    float enamel=smoothstep(cut-.092,cut+.098,above)*(1.-smoothstep(.862,1.12,above));
    enamel*=smoothstep(.184,.651,voice)*(1.-smoothstep(.497,.878,absX));
    palate=mix(palate,vec3(.409,.349,.277)*realLight,enamel);
    float lower=1.-smoothstep(.00013,.00137,abs(edge-base+.00123));
    diffuseColor.rgb+=cheek*ends*lower*voice*(diffuseColor.rgb*.258+vec3(.019,.0056,.004));
    diffuseColor.rgb=mix(diffuseColor.rgb,palate,.859*gap);
    vec2 eyeLine=vec2((abs(faceP.x)-.021)/.011,(faceP.y-${seated?'.041':'maskF.w'})/.0061);
    diffuseColor.rgb*=1.-.32*poseF.z*cheek*(1.-smoothstep(.2,1.,length(eyeLine)));
 `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    // Work clothing is diffuse. Keep the small catchlight in the eye,
    // without treating a cheek or forehead like polished varnish.
    float pupil=(1.-smoothstep(.423,.946,length(eyeLine)))*cheek;
    roughnessFactor=max(roughnessFactor,.591-.236*pupil);
 `).replace('#include <opaque_fragment>',`
   #if NUM_HEMI_LIGHTS > 0
    // Soften the very deep occlusion baked into the head scans in shade.
    float faceLight=(1.-smoothstep(.046,.085,length(vec2(faceP.x,faceP.y-.024))))*smoothstep(-.043,.011,faceP.z);
    vec3 skydome=hemisphereLights[0].skyColor;
    vec3 wrap=diffuseColor.rgb*vec3(1.19,.96,.865)*skydome;
    outgoingLight+=wrap*(.034+.173*faceLight);
    float sheen=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    float lift=.0172*max(.0,normal.y+.12)*faceLight;
    outgoingLight+=skydome*vec3(.967,.846,.827)*(.037*sheen+.79*lift)*faceLight;
   #endif
   #include <opaque_fragment>
 `)
 if(!seated)lookAcross(s,name,look)
}

// Assign fingers and sleeves as connected pieces, including duplicate vertices
// at paint seams. A lateral distance mask alone deforms fingers that curl in
// towards the leg. Where the shirt joins the skirt, keep the original pose.
const armsInUse={shepherd:.527,mercy:.52,caleb:.941,gideon:.755,doyle:.844,chandler:.659,micah:1,will:.88,kitty:.62,maggie:.58,jonas:.89,pieter:.92,cooper:.753,walker:1,carpenter:1,smith:1,farmer:.8,rider:.83,hand:1,ferryman:1,ned:.81,miller:.71,judith:.81}
// Highest clear slice below each armpit. A common slice through the
// whole cast cut straight across the elbow on several rolled shirts.
const armHoles={jonas:.628,caleb:.649,gideon:.603,micah:.632,will:.637,
  cooper:.627,walker:.602,carpenter:.638,smith:.625,farmer:.578,rider:.639,
  hand:.638,ferryman:.623,ned:.584,miller:.557,shepherd:.638,pieter:.539,kitty:.652,
  maggie:.699,judith:.688}
function fitSleeves(g,name){
 if(!armsInUse[name]||!g.index||g.attributes.cuffWeight)return
 if(name==='jonas'||name==='miller'||name==='shepherd')openFingers(g,name)
 const p=g.attributes.position,n=p.count
 const edge=armHoles[name]||.56
 const welded=weldedVertices(g,i=>p.getY(i)<=edge)
 const roots=connectedVertices(g,welded),groups=new Map()
 for(let i=0;i<n;i++)if(roots[i]>=0){
    const root=roots[i]
    if(!groups.has(root))groups.set(root,{y:1,z:1,h:0,size:0})
    const r=groups.get(root)
    r.y=Math.min(p.getY(i),r.y);r.h=Math.max(p.getY(i),r.h)
    r.z=Math.min(abs(p.getZ(i)),r.z);r.size++
 }
 const result=new Uint8Array(n),sides=[false,false],reach=new Float32Array(n)
 for(let i=0;i<n;i++){
   const r=groups.get(roots[i])
   if(r&&r.z>.072&&r.y>.34&&r.y<.472&&r.h>.505&&r.size>87){
      reach[i]=1;sides[+(p.getZ(i)>0)]=true
   }
 }
 if(sides[0]||sides[1])rollShoulder(g,edge,sides,reach)
 for(let i=0;i<n;i++)result[i]=Math.round(255*reach[i])
 g.setAttribute('cuffWeight',new T.BufferAttribute(result,1,true))
}

// Continue the arm influence up the connected surface of the shirt.
// A shoulder rotates with the arm on the outside and stays close to
// the chest in the armpit. Interpolate along the folds, never through
// the air gap to the chest. This also softens normals at paint seams.
function rollShoulder(g,edge,sides,w){
 const p=g.attributes.position,n=p.count,index=g.index.array
 const ids=weldedVertices(g,i=>p.getY(i)>edge-.182&&p.getY(i)<.873)
 const moving=[],list=[],weights=[],total=new Float32Array(n),mean=new Float32Array(n)
 for(let i=0;i<n;i++)if(i===ids[i]){
   const height=p.getY(i),z=abs(p.getZ(i))
   if(!sides[+(p.getZ(i)>0)])continue
   if(height>edge)w[i]=smooth((z-.073)/.071)*(1-smooth((height-.637)/.165))
   if(height<edge-.071||height>.797||z<.058||z>.153&&height<.653)continue
   moving.push(i)
 }
 for(let j=0;j<index.length;j++){
    const a=ids[index[j]],b=ids[index[j%3===2?j-2:j+1]]
    if(a<0||b<0||a===b)continue
    const dx=p.getX(a)-p.getX(b),dy=p.getY(a)-p.getY(b),dz=p.getZ(a)-p.getZ(b)
    const k=1/(.000037+dx*dx+dy*dy+dz*dz)
    list.push(a,b);weights.push(k);total[a]+=k;total[b]+=k
 }
 const pairs=new Uint16Array(list),coeff=new Float32Array(weights)
 for(let pass=0;pass<33;pass++){
    mean.fill(0)
    for(let j=0;j<coeff.length;j++){
       const a=pairs[j*2],b=pairs[j*2+1],k=coeff[j]
       mean[a]+=k*w[b];mean[b]+=k*w[a]
    }
    for(const i of moving)if(total[i]>0)w[i]+=.838*(mean[i]/total[i]-w[i])
 }
 for(let i=0;i<n;i++)if(ids[i]>=0)w[i]=w[ids[i]]
}
