// The shaft is also the lever on the bank. Its origin is in the palm so the
// fingers don't slide off it when Boston reaches out. The branches were cut
// flush except for the small fork, which points away from the face.
function riverStaff(parent){
 const geo=new T.CylinderGeometry(1,1,1,26,83,true)
 const p=geo.attributes.position,tex=geo.attributes.uv
 const color=[]
 function radius(a,u){
   const k=clamp(abs(u)*6-.33)
   let ring=1-.123*u+.057*sin(42*u)*k+.036*cos(24*u)*k
   let knot=.27*Math.exp(-864*(u-.146)**2)+.218*Math.exp(-690*(u+.288)**2)
   let angle=.011*sin(5*a+17*u)+.022*cos(9*a-7*u)+.008*sin(14*a+6*u)
   return .01741*ring*(1+knot+angle)
 }
 function joint(u){
   let k=clamp(abs(u)*6-.37)
   return new V(-.023*u+.0058*sin(u*9.18)*k+.0086*u*sin(6*u),u,.0061*sin(u*7.33)*k+.0048*sin(5*u)*u)
 }
 for(let i=0;i<p.count;i++){
   let u=p.getY(i)*2.783-.996
   let a=Math.atan2(p.getX(i),p.getZ(i))
   const r=radius(a,u)
   const t=joint(u)
   p.setXYZ(i,t.x+r*sin(a),u,t.z+r*cos(a))
   color.push(...new T.Color(0x926744).multiplyScalar(.841+.092*cos(a*14+u*7.81)+.169*cos(a+u*16)).toArray())
   tex.setXY(i,.34+tex.getX(i)*.184,.137+u*.875)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.computeVertexNormals()
 const bark=new T.MeshStandardMaterial({map:texture('bark_willowDiffuse'),normalMap:texture('bark_willownor_gl'),
   vertexColors:true,roughness:.756,normalScale:new T.Vector2(.814,.883)})
 parent.userData.contour={radius,joint}
 let rod=mesh(geo,bark,parent)
 const broken=new T.MeshStandardMaterial({color:0xd1ac77,map:texture('old_planks_02Diffuse'),roughness:.79})
 function scar(a,u,w,len){
   let t=joint(u)
   let p=groupAt(parent,t.x,t.y,t.z)
   p.rotation.y=a
   const b=bit(p,new T.CylinderGeometry(w*.73,w,len,12),new T.MeshStandardMaterial({
      map:texture('bark_willowDiffuse'),color:0x825f3e,roughness:.793}),0,len*.387,.014+.377*len,1,1,1)
   b.rotation.x=.79
   bit(b,coinShape,broken,0,.499*len,0,w*.71,.00072,w*.71)
 }
 for(let [a,u,r,l] of [[2,.144,.011,.047],[-1.417,-.281,.014,.024],[-2.02,.281,.008,.019],[.822,-.791,.009,.032],[.612,-1.714,.013,.022]])scar(a,u,r,l)
 for(let s of [-1,1]){
   let u=2.783*.5*s-.996,t=joint(u),r=radius(0,u)
   bit(parent,coinShape,broken,t.x,u,t.z,r,.0019,r)
   for(let k=0;k<3;k++)loopAt(parent,t.x,u+s*.001,t.z,r*(.406+k*.21),.00031,0x96724a)
 }
 parent.traverse(o=>{if(o.isMesh){o.castShadow=parent===branch;o.receiveShadow=true}})
 return rod
}
const testHands=SIMULATION?[]:null
// One cut of cloth, tailored per pose in the vertex shader. Share the
// weave, gathered seam and cuff pattern among all the first-person grips.
let sleevePattern
function linenPattern(){
 if(sleevePattern)return sleevePattern
 const g=new T.CylinderGeometry(1,1,1,73,132,true)
 const p=g.attributes.position,uv=g.attributes.uv
 const colors=[],rgb=new T.Color(),grain=new T.Color(0xe3d2b1)
 const pinch=(a,width)=>Math.exp(-a*a/(width*width))
 for(let i=0;i<p.count;i++){
   const v=p.getY(i)+.5,h=v*.487,a=Math.atan2(p.getX(i),p.getZ(i))
   const base=smooth((h-.04)/.033)
   const gather=pinch(h-.081,.073),elbow=pinch(h-.257,.083)
   // Short pleats come out of the cuff. Longer folds run obliquely
   // round the forearm, flattening on the outside of the elbow.
   const thread=11*a+6*v+.751*sin(5*a-9*v)+.39*sin(2*a+6*v)
   const flat=sin(thread)
   const pleats=(.028+.072*gather)*flat+.023*sin(19*a+.521*sin(thread)+8*v)*gather
   const draw=sin(6*a-10*v+.42*sin(11*v+a*4))
   const roll=47*v+2.624*cos(2*a-7*v)+.817*sin(5*a+10*v)
   const fold=Math.cos(roll)
   const ridge=(.018+.031*elbow)*fold-.034*pinch(fold+.89,.252)
   const under=sin(83*v-2.271*sin(3*a-9*v)+1.203*sin(2*a+16*v))
   const slack=.021*under*(elbow+.686*gather)
   const seam=normTurn(a+1.264-.117*sin(6*v)-.062*v)
   const edge=pinch(seam,.064)
   const tuck=.017*edge-.019*pinch(seam+.071,.049)
   const radius=.042+.0118*base+.0117*smooth((h-.046)/.192)+.0133*smooth((h-.283)/.176)
   const r=radius*(1+base*(pleats+ridge+slack+tuck+.043*draw))
   p.setXYZ(i,r*sin(a)-.004*v*v,h,-r*cos(a))
   uv.setXY(i,uv.getX(i)*1.132,v*1.57)
   const valley=Math.max(0,-fold)*.064+Math.max(0,-flat)*(.051+.052*gather)
   const wear=.139*gather+.076*elbow+.035*sin(a*9+v*3)
   const light=.925+.071*draw+.23*ridge-.134*edge-.069*pinch(h-.046,.005)
   rgb.copy(grain).multiplyScalar(light-base*valley)
   rgb.g*=1-.101*wear;rgb.b*=1-.264*wear
   colors.push(...rgb.toArray())
 }
 const index=g.index.array
 for(let i=0;i<index.length;i+=3)[index[i],index[i+2]]=[index[i+2],index[i]]
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 // Keep the two UV borders of the cylinder on one continuous fold.
 const n=g.attributes.normal,average=new V(),other=new V()
 for(let i=0;i<n.count;i+=74){
    average.fromBufferAttribute(n,i).add(other.fromBufferAttribute(n,i+73)).normalize()
    n.setXYZ(i,average.x,average.y,average.z)
    n.setXYZ(i+73,average.x,average.y,average.z)
 }
 return sleevePattern=g
}
function rightSleeve(hand,mount,model){
 const cuff=groupAt(mount,.049,-.011,.092)
 const geo=linenPattern()
 const linen=new T.MeshStandardMaterial({map:texture('rough_linenDiffuse'),normalMap:texture('rough_linennor_gl'),
    roughness:.962,vertexColors:true,side:T.DoubleSide,normalScale:new T.Vector2(.971,.995)})
 mesh(geo,linen,cuff).receiveShadow=true
 const hem=new T.MeshStandardMaterial({color:0xd5bf98,map:texture('rough_linenDiffuse'),side:T.DoubleSide,
    normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.84,.817),roughness:.945})
 bit(cuff,coinShape,hem,0,.022,0,.045,.046,.045)
 for(let v of [.001,.005,.041,.046])loopAt(cuff,0,v,0,.045,.0012,0x91846b)
 const stud=bit(cuff,coinShape,0x70533d,-.041,.017,.021,.0062,.004,.0062)
 stud.rotation.set(0,.481,HALF)
 cuff.quaternion.copy(toWrist)
 fittedShirt(hand,mount,cuff,cuff.children[0],model)
 return cuff
}
function makeFist(parent,model='grip'){
 const mount=groupAt(parent)
 const joints=[]
 const relaxing=model==='palm'&&parent.userData.resting
 const articulated=model==='unclasp'||relaxing
 if(articulated)parent.userData.release=value=>{
    for(const m of joints)m.morphTargetInfluences[0]=value
 }
 const grip=new T.Group()
 mount.add(grip)
 function fit(){
   grip.clear()
   const hand=figures[model].mesh.clone()
   // The loader centres all props for placing on a map. Undo that for the
   // authored wrist pivot. glTF node transforms remain on the children.
   hand.position.set(0,0,0)
   hand.traverse(o=>{
     if(!o.isMesh)return
     o.castShadow=false
     if(articulated){
        partFingers(o,null,relaxing?relaxPalm:releaseKnuckles)
        joints.push(o)
     }
     const skin=o.material=o.material.clone()
     skin.roughness=.597
     if(parent.userData.skinTone)skin.color.multiply(parent.userData.skinTone)
     skin.customProgramCacheKey=()=>relaxing?'easy-palm':parent.userData.curl?'sailor-point':parent.userData.tuck?'turn-a-piece':parent.userData.fine?'fine-pinch':'ordinary-grip'
     skin.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 epidermis;\n'+s.vertexShader.replace('#include <begin_vertex>',
           `#include <begin_vertex>
           // The cast includes a short length of forearm for an exposed
           // wrist. Gather it under the turning cuff, around the same pivot.
           vec3 endOfWrist=vec3(.049,-.011,.092);
           vec3 wristAxis=normalize(vec3(.34,-.137,.941));
           vec3 forearm=transformed-endOfWrist;
           float underSleeve=dot(forearm,wristAxis);
           transformed=mix(transformed,endOfWrist+.002*wristAxis,smoothstep(-.009,.025,underSleeve));
           epidermis=transformed;`)
       if(articulated){
          // Gather the wrist after moving the fingers. Applying an
          // absolute morph later brings the hidden forearm back out.
          s.vertexShader=s.vertexShader.replace('#include <morphtarget_vertex>','')
            .replace('#include <begin_vertex>',`#include <begin_vertex>
              #include <morphtarget_vertex>`)
       }
       if(parent.userData.curl)indexBones(s,parent.userData.curl,parent.userData.forearm)
       if(parent.userData.fine){
          // The bread pose leaves room for a slice nearly an inch thick.
          // Lower the pad of the thumb to the end of the first finger.
          s.uniforms.pressed=parent.userData.fine
          s.vertexShader='uniform float pressed;\n'+s.vertexShader.replace('epidermis=transformed;',`
             float pad=(1.-smoothstep(.004,.019,position.x))*smoothstep(.023,.038,position.y)
                  *(1.-smoothstep(-.024,.028,position.z));
             transformed+=vec3(.0,-.0187,-.013)*pad*pressed;
             epidermis=transformed;`)
       }
       if(parent.userData.tuck){
          s.uniforms.tuck=parent.userData.tuck
          s.vertexShader='uniform float tuck;\n'+s.vertexShader.replace('epidermis=transformed;',`
             float thumb=(1.-smoothstep(-.017,.001,position.x))*smoothstep(.014,.037,position.y);
             float bend=thumb*(1.-smoothstep(-.016,.04,position.z));
             transformed+=vec3(.006,-.016,-.025)*bend*tuck;
             epidermis=transformed;`)
       }
       s.fragmentShader=`
       varying vec3 epidermis;
       float tiny(vec3 y){y=fract(y*.1031);y+=dot(y,y.yxz+32.92);return fract((y.x+y.y)*y.z);}
       `+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 p=epidermis*1000.;
        float freckles=.527*tiny(floor(p*1.97))+.473*tiny(floor(p*1.051));
        float crease=sin(2.75*p.x+sin(p.y*.367)-1.884*p.y+.039*p.z);
        float joint=1.-smoothstep(1.9,7.,length(p.xy-vec2(-16.,25.)));
        diffuseColor.rgb*=.871+.173*freckles-.125*joint*crease;
       `)
     }
   })
   grip.add(hand)
 }
 if(figures[model])fit();else pending.push({name:model,load:fit})
 let digit=0
 function nailAt(x,y,z,normal,direction,r,w,len,shade){
   const n=new V(...normal).normalize(),t=new V(...direction).normalize()
   const across=new V().crossVectors(t,n).normalize(),back=new V().crossVectors(n,across)
   const obj=groupAt(mount,x,y,z)
   obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(across,back,n))
   const i=digit++
   obj.updateMatrix()
   const plate=()=>{
     const k=new T.MeshStandardMaterial({vertexColors:true,roughness:.493,side:T.DoubleSide})
     const m=mesh(bedOfNail(model,i,obj,w,len,shade),k,obj)
     m.receiveShadow=true;m.castShadow=false
     if(articulated){
        partFingers(m,obj.matrix,relaxing?relaxPalm:releaseKnuckles)
        joints.push(m)
     }
     if(parent.userData.skinTone)k.color.multiply(parent.userData.skinTone)
   }
   if(figures[model])plate()
   else pending.push({name:model,load:plate})
   return obj
 }
 if(model==='pinch'){
    parent.userData.thumbnail=nailAt(-.0032,.06033,-.0481,[.058,.962,-.15],[.029,-.153,-.986],.00194,.00735,.0081,0xb67655)
    nailAt(-.0004,.011,-.073,[.43,-.076,-.847],[-.842,-.067,-.484],.00174,.0066,.00726,0x9d5f40)
    nailAt(-.0145,-.0068,-.0671,[.213,-.137,-.967],[-.955,-.049,-.219],.00171,.0058,.0063,0xb0715a)
    for(let i=0;i<2;i++)nailAt(-.0238+i*.0031,-.015-.018*i,-.018+.0075*i,[-.985,0,.17],[.172,.082,.975],.00135,.0052,.0062,0x9d6048)
    return rightSleeve(parent,mount,model)
 }
 if(model==='point'){
    parent.userData.thumbnail=nailAt(-.02,.037,-.009,[-.03,.918,-.397],[-.23,-.473,-.872],.00175,.00605,.00759,0xa3654a)
    parent.userData.indexNail=nailAt(.0162,.033,-.082,[.838,.048,-.538],[-.557,.024,-.786],.00181,.00616,.00696,0xc07b59)
    for(let j=1;j<4;j++){
       const radius=j===3?.865:1
       nailAt(-.032+j*.0021,.030-.021*j,-.015+.009*(j-1),[-.989,.013,.165],[.181,.053,.966],.00146,.00565*radius,.00661*radius,0xa06048)
    }
    return rightSleeve(parent,mount,model)
 }
 if(model==='palm'){
    parent.userData.thumbnail=nailAt(-.0195,.0518,-.0125,[.31,.91,-.19],[-.48,-.04,-.84],.00186,.00746,.0082,0xb47356)
    for(let [i,z]of [.068,.077,.073,.058].entries()){
       nailAt(.0111,.030-.021*i,-z-.0047,[.733,.044,-.689],[-.662,-.063,-.749],.00173,.00652,.0072,0xad674a)
    }
    return rightSleeve(parent,mount,model)
 }
 nailAt(-.0353,.0139,model==='unclasp'?.0352:.0308,[-.655,.034,.733],[-.681,-.576,-.439],.00189,.00688,.0084,0xaa6851)
 for(let [i,y] of [.033,.008,-.015,-.0374].entries()){
   let r=i===3?.844:1
   nailAt(-.0325+(1-r)*.019,y-.00047,model==='unclasp'?i<2?.00644:.00829:.00985,[-.911,-.013,.403],[.353,.044,.911],.00154,.00639*r,.00742*r,0xa26550)
 }
 return rightSleeve(parent,mount,model)
}
function fittedGrip(){
 const shaft=staff.userData.wood=groupAt(staff)
 riverStaff(shaft)
 staff.userData.contour=shaft.userData.contour
 staff.userData.bind=fittedTape(shaft)
 staff.userData.cuff=makeFist(staff,'unclasp')
 staff.traverse(o=>o.castShadow=false)
 riverStaff(branch)
 branch.rotation.set(0,.029,1.581)
 let ground=height(8.5,3.655)
 branch.position.set(7.505,ground+.028,3.655)
 const slope=(height(9.89,3.655)-height(7.11,3.655))/2.78
 branch.rotation.z=HALF+Math.atan(slope)
 for(let i=0;i<17;i++){
   const a=7.107+i*.174
   branch.position.y=Math.max(branch.position.y,height(a,3.655)+.026-slope*(a-7.505))
 }
}
function feelAhead(amount){
 const s=Math.max(0,sin(PI*amount))**1.61
 const motion=prefs.still?0:1
 const bob=motion*(.024*sin(moveTime)+.007*cos(time*2.15))
 const side=motion*(.011*cos(moveTime*.49)+.004*sin(time*1.622))
 staff.userData.bind(s)
 const angle=.204+s*.744-.011*sin(moveTime)*motion
 const xoff=Math.min(.326,.224*C.aspect)
 staff.position.set(xoff+side-.161*s,-.194-.051*s+bob*.45,-.537-.207*s)
 staff.rotation.set(angle,.094+.047*sin(time*.826)*motion,-.081-s*.072,'ZYX')
 // Let the wrist turn with the pole, but keep the cloth towards the elbow.
 const cuff=staff.userData.cuff
 const target=new V(.346,-.378,.113).sub(staff.position)
 target.applyQuaternion(staff.quaternion.clone().invert()).sub(cuff.position)
 cuff.quaternion.setFromUnitVectors(up,target.normalize())
}
