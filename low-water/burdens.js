
// Measurements of the palms and cuffs in the cast files. Left of screen
// maps to positive Z in scan space. The hand target is supplied in metres
// relative to the person and shared by all pieces of a burden.
const wrists={
  watch:[[.029,.448,.142,.018,.153],[.025,.445,.141,.008,.155]],
  jonas:[[.034,.44,.139,.021,.142],[.044,.44,.138,.031,.14]],
  caleb:[[.046,.451,.139,.033,.142],[.036,.445,.136,.018,.142]],
  gideon:[[.048,.448,.148,.035,.148],[.019,.436,.159,.002,.161]],
  micah:[[.029,.429,.167,.013,.169],[.037,.424,.166,.015,.168]],
  will:[[.049,.444,.145,.025,.158],[.048,.434,.144,.027,.161]],
  kitty:[[.042,.439,.146,.023,.151],null],
  shepherd:[[.032,.449,.143,.022,.137],[.052,.449,.139,.043,.135]],
  maggie:[[.028,.458,.209,.025,.196],[.035,.455,.207,.029,.194]],
  cooper:[[.059,.452,.182,.04,.18],[.063,.449,.176,.04,.179]],
  walker:[[.031,.435,.147,.006,.153],[.031,.434,.145,.009,.15]],
  carpenter:[[.045,.449,.164,.031,.167],[.047,.443,.158,.031,.166]],
  smith:[[.044,.449,.177,.031,.178],[.043,.449,.179,.03,.177]],
  farmer:[[.056,.448,.146,.025,.153],[.056,.45,.152,.027,.154]],
  rider:[[.041,.434,.145,.023,.151],[.04,.434,.145,.021,.151]],
  hand:[[.027,.422,.154,.018,.159],[.032,.422,.155,.018,.16]],
  ferryman:[[.023,.444,.176,.011,.178],[.032,.441,.176,.014,.178]],
  ned:[[.046,.452,.148,.036,.148],[.035,.445,.147,.02,.152]],
  judith:[[.036,.448,.169,.028,.166],[.088,.442,.168,.072,.17]],
  miller:[[.011,.444,.18,-.011,.188],[-.013,.446,.187,-.039,.192]]
}
const frontG=new V(0,0,1)
function movementRig(name,height,bend=false){
 const power={value:new T.Vector2()}
 const wash=name==='dyer'
 const fold=name==='smith'||wash||bend?{value:0}:null
 const hinge={value:new T.Vector2()}
 const bones={value:Array.from({length:6},()=>new T.Matrix4())}
 const hands=(wash?[1,1]:wrists[name]).map((m,i)=>{
   if(wash){
     const arm=washJoint(i?1:-1)
     for(let k=0;k<3;k++)bones.value[i*3+k]=arm.matrices.value[k]
     return arm
   }
   if(!m)return
   const [a,h,b,c,d]=m,s=i?1:-1
   // The sailor wears rolled sleeves. His wrist is at the base of
   // the visible palm, and his shoulder joint sits above the seam.
   const rolled=name==='hand'
   const hand=new V(a,h,b*s),wrist=new V(c,rolled?.468:h+.045,d*s)
   const elbow=new V(c-.033,.607,(d-.009)*s)
   const shoulder=new V(c-.038,.778,(d-.044)*s)
   const arm=fittedArm([shoulder,elbow,wrist,hand],hand.clone().sub(wrist),new V(-.44,-.93,.571*s))
   for(let k=0;k<3;k++)bones.value[i*3+k]=arm.matrices.value[k]
   hinge.value.setComponent(i,h)
   return arm
 })
 const at=new V(),axis=new V()
 function intoChest(at,axis){
   // Solve in the moving frame of the shoulders while the knees bend.
   if(fold?.value){
      const w=fold.value
      const bx=.202*sin(.696*w)-.224*sin(1.247*w)
      const by=.039+.202*cos(.696*w)+.224*cos(1.247*w)
      at.x-=bx;at.y-=by
      at.applyAxisAngle(frontG,1.255*w)
      at.y+=.465
      axis.applyAxisAngle(frontG,1.255*w)
   }
 }
 function grip(i,p,amount=1,tip=.056,sag=-.731,side=.18,wristLimit){
   const arm=hands[i]
   if(!arm)return
   power.value.setComponent(i,amount)
   if(amount<=.001)return
   at.set(p.z,p.y,-p.x).multiplyScalar(1/height)
   axis.set(tip,sag,side*(i?-1:1)).normalize()
   intoChest(at,axis)
   arm.pose(at,axis,.018,null,false,wristLimit)
 }
 function runArms(phase,weight){
   for(let i=0;i<2;i++){
      if(!hands[i])continue
      const s=i?1:-1
      power.value.setComponent(i,weight)
      if(weight>.001)hands[i].swing(s*sin(phase+.347),s)
   }
 }
 return {power,hinge,bones,grip,hands,fold,wash,intoChest,runArms}
}
function dressLoad(shader,gear,seated=false,boost=false,skirt=false){
 if(gear.wash)washSkin(shader)
 Object.assign(shader.uniforms,{handsG:gear.power,hingeG:gear.hinge,armsG:gear.bones})
 shader.vertexShader='uniform vec2 handsG,hingeG;uniform mat4 armsG[6];\n'+shader.vertexShader.replace('#include <project_vertex>',`
   float halfG=step(.0,position.z);
   float linkG=mix(handsG.x,handsG.y,halfG)*sleeve;
   if(linkG>.001){
     float lowerG=1.-smoothstep(.537,.64,position.y);
     float wristG=1.-smoothstep(mix(hingeG.x,hingeG.y,halfG)+.016,.514,position.y);
     ${gear.wash?'lowerG=palmG.x;wristG=palmG.y;':''}
     mat4 boneG=mix(1.,.0,lowerG)*armsG[0]+lowerG*armsG[1];
     if(halfG>.5)boneG=(1.-lowerG)*armsG[3]+lowerG*armsG[4];
     boneG=(1.-wristG)*boneG+wristG*(halfG>.5?armsG[5]:armsG[2]);
     transformed=mix(transformed,(boneG*vec4(position,1.)).xyz${skirt?'-vec3(.0,.167,.0)':seated?'-vec3(.0,.199,.0)':boost?'-vec3(.0,.199*boostF.x,.0)':''},linkG);
     #if defined(STANDARD) && !defined(FLAT_SHADED)
        vNormal=normalize(mix(vNormal,normalMatrix*mat3(boneG)*normal,linkG));
     #endif
   }
   #include <project_vertex>
 `)
 if(gear.indicate){
    // The index is a separate articulated hand. Close the old fingertips
    // inside the palm, leaving the original bare forearm at the joint.
    wristColour(shader)
    shader.uniforms.armStemG=gear.indicate.stem
    shader.uniforms.handJointG=gear.indicate.joint
    shader.vertexShader='uniform vec3 handJointG,armStemG;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       // Make the two wrist surfaces meet on the same cross section.
       // The inside of the original bend extends beyond the joint even
       // above the measured wrist. Close that part inside the new hand.
       joinSkin=(1.-smoothstep(.491,.537,position.y))*linkG*(1.-halfG);
       if(joinSkin>.001){
         vec3 localG=transformed-handJointG;
         float alongG=dot(localG,armStemG);
         vec3 axisG=normalize(localG-alongG*armStemG+1.e-7);
         float openG=smoothstep(.001,.014,alongG)*smoothstep(.461,.481,position.y);
         float sizeG=.01712+.00152*smoothstep(.014,.052,alongG);
         vec3 ringG=handJointG+max(.006,alongG)*armStemG+openG*sizeG*axisG;
         transformed=mix(transformed,ringG,joinSkin);
         #if defined(STANDARD) && !defined(FLAT_SHADED)
           vNormal=normalize(mix(vNormal,normalMatrix*axisG,joinSkin));
         #endif
       }
       #include <project_vertex>
    `)
 }
 if(gear.ends){
   shader.uniforms.wristEndG=gear.ends
   shader.vertexShader='uniform vec3 wristEndG[2];\n'+shader.vertexShader.replace('#include <project_vertex>',`
     // Taper each scanned hand *inside* the posed cuff. Nan holds two
     // things at once and turns the blade independently of her forearm.
     float narrowG=${gear.wash?'smoothstep(.045,.574,palmG.y)*smoothstep(.038,.481,palmG.x)':'(1.-smoothstep(.477,.496,position.y))'}*linkG;
     transformed=mix(transformed,halfG>.5?wristEndG[1]:wristEndG[0],narrowG);
     #include <project_vertex>
   `)
 }
 if(!gear.fold)return
 shader.uniforms.bendG=gear.fold
 shader.vertexShader='uniform float bendG;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    if(bendG>.001){
       // The feet stay planted. Three hinges at ankle, knee, hip, with
       // the apron following the nearer thigh. The hands follow the chest.
       float sa=sin(.696*bendG),ca=cos(.696*bendG);
       float sb=sin(1.247*bendG),cb=cos(1.247*bendG);
       float sc=sin(1.255*bendG),cc=cos(1.255*bendG);
       vec2 ankle=vec2(.0,.039);
       vec2 knee=ankle+.202*vec2(sa,ca);
       vec2 hips=knee+.224*vec2(-sb,cb);
       mat2 lower=mat2(ca,-sa,sa,ca),upperG=mat2(cb,sb,-sb,cb),torsoG=mat2(cc,-sc,sc,cc);
       vec2 shinG=ankle+lower*(transformed.xy-ankle);
       vec2 thighG=knee+upperG*(transformed.xy-vec2(.0,.241));
       vec2 spineG=hips+torsoG*(transformed.xy-vec2(.0,.465));
       float bendHip=max(smoothstep(.378,.533,position.y),sleeve);
       float bendKnee=smoothstep(.181,.29,position.y);
       transformed.xy=mix(mix(shinG,thighG,bendKnee),spineG,bendHip);
       #if defined(STANDARD) && !defined(FLAT_SHADED)
         vec3 nnG=transpose(mat3(modelViewMatrix))*vNormal;
         nnG.xy=mix(mix(lower*nnG.xy,upperG*nnG.xy,bendKnee),torsoG*nnG.xy,bendHip);
         vNormal=normalize(normalMatrix*nnG);
       #endif
    }
    #include <project_vertex>
 `)
}

