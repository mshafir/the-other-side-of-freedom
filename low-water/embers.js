
// Locally turbulent hot gases, integrated back to front in the volume
// above each burning patch. The independent column of smoke drifts off to
// leeward. Only the four small volumes at the market use this shader.
const emberClock={value:0},burnAir={value:1}
const heatWave=`
  float grain(vec3 k) {
     k=fract(k*vec3(.10318,.11737,.13293));
     k+=dot(k,k.zyx+19.193);
     return fract((k.x+k.z)*k.y);
  }
  float boil(vec3 p){
     vec3 j=floor(p),s=fract(p);
     s=s*s*(3.-2.*s);
     vec2 a=vec2(0.,1.);
     vec4 u=mix(vec4(grain(j),grain(j+a.xyx),grain(j+a.xxy),grain(j+a.xyy)),
       vec4(grain(j+a.yxx),grain(j+a.yyx),grain(j+a.yxy),grain(j+1.)),s.x);
     u.xy=mix(u.xy,u.zw,s.z);
     return mix(u.x,u.y,s.y);
  }
`
function burningStraw(offset){
 return new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{seconds:emberClock,offset:{value:offset},refine:burnAir},
    vertexShader:`
      varying vec3 airEye,entry;
      void main(){
         airEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
         entry=position;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:heatWave+`
     uniform float seconds,offset,refine;
     varying vec3 airEye,entry;
     void main(){
        float t=seconds+offset;
        vec3 ray=normalize(entry-airEye);
        vec3 bound=(sign(ray)*.5-entry)/(ray+1.e-7);
        float len=min(bound.x,min(bound.y,bound.z));
        float n=refine>.5?14.:8.;
        vec3 delta=ray*(len/n);
        vec3 p=entry+delta*(.812*grain(gl_FragCoord.xyx));
        vec4 col=vec4(0.);
        for(int k=0;k<14;k++){
           if(float(k)>=n||col.a>.984)break;
           float h=p.y+.5;
           vec2 d=p.xz;
           d.x+=.05-.18*h+.069*sin(t*4.4-h*6.7)*h;
           d.y+=.068*sin(t*5.89-h*7.4)*h;
           float r=length(d)*2.;
           vec3 q=vec3(d*4.77+offset,h*3.26-3.53*t);
           float m=boil(q);
           float f=m*.67+boil(q*2.1+m)*.26+boil(q*4.213-m)*.07;
           float hot=1.086-r-.889*h+(f-.5)*1.71;
           float density=smoothstep(.036,.483,hot)*smoothstep(.0,.108,h)
             *(1.-smoothstep(.69,.991,h))*(1.-smoothstep(.631,.974,length(p.xz)*2.));
           float op=1.-exp(-len*9.889*density/n);
           vec3 c=mix(vec3(.731,.039,.002),vec3(1.838,.332,.019),smoothstep(.02,.44,hot));
           c=mix(c,vec3(2.13,1.335,.519),smoothstep(.333,.871,hot));
           col+=vec4(c,1.)*op*(1.-col.a);p+=delta;
        }
        if(col.a<.004)discard;
        gl_FragColor=vec4(col.rgb/col.a,col.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
     }`
 })
}
const singes=[
 [-.481,.787,.226,2,'coalGot'],
 [-.181,.82,-.768,2,'coalBehind'],
 [-.128,.693,.711,1,'coalLeft'],
 [-.539,.309,-.244,1,'coalBed']
]
const flashLight=lamp(barrow,-.639,1.026,.065,0)
const amberLight=painted(g=>{
 const fade=g.createRadialGradient(128,128,0,128,128,127)
 for(let [k,c]of [[0,'#fff'],[.172,'#ffebc7d6'],[.414,'#ff986f5f'],[1,'#ff953000']])fade.addColorStop(k,c)
 g.fillStyle=fade;g.fillRect(0,0,256,256)
})
const hotSpots=singes.map(([x,y,z,count,line],j)=>{
 const base=groupAt(barrow,x,y,z)
 const flame=mesh(cube,burningStraw(j*38.0227),base)
 const glow=new T.Sprite(new T.SpriteMaterial({map:amberLight,blending:T.AdditiveBlending,color:0xff9149,opacity:.376,transparent:true,depthWrite:false}))
 base.add(glow)
 base.visible=false
 return {at:new V(barrowX+x,barrowY+y+.17,barrowZ+z),count,line,base,flame,glow}
})
const sootRise={value:new T.Vector3()},vapor={value:new T.Vector3()}
const flue=new T.ShaderMaterial({
 transparent:true,side:T.DoubleSide,depthWrite:false,
 uniforms:{life:emberClock,breeze:sootRise,steam:vapor},
 vertexShader:`
 varying vec2 v;
 varying vec4 mist;
 uniform float life;
 uniform vec3 breeze,steam;
 attribute vec3 puff;
 void main(){
    float phase=fract(puff.x+life*(.142+puff.z*.062));
    float percent=phase*puff.x;
    float vapour=step(.926,puff.y);
    float heat=vapour>.5?steam.y:breeze.y;
    float h=phase*(2.04+4.941*heat)*(1.-.55*vapour);
    float strength=min(1.,heat*4.)*smoothstep(.0,.073,phase)*(1.-smoothstep(.257,.998,phase));
    vec2 drift=vec2(sin(life*.6+h*1.42+puff.y*13.)*.081+.24,puff.z*.209-.148+.042*cos(life*.79-h))*h;
    vec2 origin=vapour>.5?steam.xz:breeze.xz;
    vec2 rim=vec2(sin(puff.z*31.11),cos(puff.x*21.45))*(.053+h*.078);
    vec3 anchor=vec3(origin.x+drift.x+rim.x,.837+h,origin.y+drift.y+rim.y);
    vec4 ground=modelViewMatrix*vec4(anchor,1.);
    float size=(.051+heat*.393+phase*(1.87+heat*2.6))*(.711+puff.y*.61);
    ground.xy+=position.xy*size;
    gl_Position=projectionMatrix*ground;
    v=position.xy*2.;
    mist=vec4(float(gl_VertexID)*.01+puff.y,phase,strength,vapour);
 }`,
 fragmentShader:heatWave+`
 varying vec4 mist;
 varying vec2 v;
 uniform float life;
 void main(){
    float n=boil(vec3(v*1.727-vec2(.0,mist.y),mist.x+life*.29));
    n=n*.8+.2*boil(vec3(v*4.47+n,life*.446+mist.x));
    float f=length(v)+(n-.5)*.643;
    float a=(1.-smoothstep(.24,.88,f))*mist.z;
    vec3 soot=mix(vec3(.047,.031,.024),vec3(.271,.266,.232),n*.67+mist.y*.41);
    soot=mix(soot,vec3(.823,.78,.732),mist.w);
    gl_FragColor=vec4(soot,a*(.133+.172*mist.w));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }`
})
const driftSmoke=(()=>{
 const shape=handPlane.clone(),p=[]
 const sheets=new T.InstancedBufferGeometry()
 sheets.copy(shape)
 sheets.instanceCount=52
 for(let i=0;i<52;i++)p.push((i*31%52)/52,(i*13%53)/52,(i*29%59)/58)
 sheets.setAttribute('puff',new T.InstancedBufferAttribute(new Float32Array(p),3))
 const o=mesh(sheets,flue,barrow)
 o.frustumCulled=false;o.visible=false
 return o
})()
const clothShades=clothSet.map(c=>new T.Color(c))
function smokeOverMarket(active=null){
 const b=active
 let x=0,z=0,level=0
 emberClock.value=time;burnAir.value=quality
 for(let [j,{base,flame,glow}]of hotSpots.entries()){
    const hot=b?.heat?.[j]||0
    base.visible=hot>.04
    if(!base.visible)continue
    level+=hot
    x+=base.position.x*hot;z+=base.position.z*hot
    let height=(.8+.088*sin(time*9+j)+.063*sin(time*6.79+j*1.78))*hot
    const width=(.419+.408*hot)*(j===3?.681:1)
    flame.scale.set(width,.214+height*1.379,width)
    flame.position.y=flame.scale.y*.5-.187
    glow.position.set(-.031,height*.327,.021)
    glow.scale.setScalar(.647+1.28*height)
    glow.material.opacity=.163+height*.362
 }
 flashLight.intensity=Math.min(1,level*.673)*(4.17+1.19*sin(time*13)+1.09*cos(time*6.53))
 const lit=level>.001
 const passive=!journey.brigade&&!b&&!phase&&dist(barrowX,barrowZ)<26
 slowScorch(b,passive)
 const water=b?clamp(1-(time-b.douse)*.531):0
 driftSmoke.visible=lit||water>0||passive
 if(lit)sootRise.value.set(x/level,Math.min(1,level*.556),z/level)
 else sootRise.value.set(-.353,passive?.108:0,.206)
 vapor.value.y=water
 for(let [i,{mat}]of clothShape.entries()){
    let age=b?b.damage[i]:journey.brigade?.ash?.[i]||0
    mat.color.copy(clothShades[i]).multiplyScalar(1-age*.191)
    if(!b&&i===4&&journey.brigade?.saved)mat.color.copy(clothShades[4]).multiplyScalar(.84)
 }
}


// Fire stays on the corners it reached. A bundle put out promptly keeps
// its unburnt colour, and the burn map survives the trip to the next day.
const damageRing={value:new T.Vector4()},hotRim={value:new T.Vector4()}
const fireOffset={value:new V(barrowX,barrowY,barrowZ)}
for(const {mat}of clothShape){
 mat.customProgramCacheKey=()=>'charred.corner'
 mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{damageRing,hotRim,emberClock,fireOffset})
    s.vertexShader='varying vec3 scorch; uniform vec3 fireOffset;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       scorch=(modelMatrix*vec4(transformed,1.)).xyz-fireOffset;
    `)
    s.fragmentShader=heatWave+`
       uniform vec4 damageRing,hotRim;
       uniform float emberClock;
       varying vec3 scorch;
    `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec4 distanceFromEdge=vec4(
          length(scorch-vec3(-.481,.787,.226)),
          length(scorch-vec3(-.181,.82,-.768)),
          length(scorch-vec3(-.128,.693,.711)),
          length((scorch-vec3(-.074,.993,-.617))*vec3(.87,1.35,1.13))
       );
       float brokenEdge=boil(scorch*10.17)*.116+boil(scorch*51.)*.041+.036*boil(scorch*172.);
       vec4 edge=distanceFromEdge-damageRing-vec4(brokenEdge-.096);
       float nearEdge=min(min(edge.x,edge.y),min(edge.z,edge.w));
       float dark=1.-smoothstep(-.124,.027,nearEdge);
       float brown=1.-smoothstep(-.014,.094,nearEdge);
       diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.252,.141),brown);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006+.057*pow(brokenEdge*7.,4.))*.31,dark);
       vec4 bright=hotRim*(1.-smoothstep(vec4(.0),vec4(.047),abs(edge+.061)));
       float coal=dot(bright,vec4(1.))*smoothstep(.087,.147,brokenEdge+.011*sin(emberClock*7.+scorch.y*18.));
    `).replace('#include <opaque_fragment>',`
       outgoingLight+=coal*vec3(1.24,.167,.036);
       #include <opaque_fragment>
    `)
 }
}
// Half of a green bottle is still rolling when the commotion starts.
const shards=(()=>{
 const holder=groupAt(S,129.094,height(129.094,58.903)+.028,58.903)
 holder.visible=false
 const green=new T.MeshStandardMaterial({color:0x516e37,roughness:.177,metalness:.297,transparent:true,opacity:.799,side:T.DoubleSide})
 const bent=groupAt(holder)
 const lip=vessel([[.035,-.071],[.053,-.024],[.023,.012],[.017,.031],[.017,.097],[.023,.098],[.023,.114],[.012,.114],[.012,.082]])
 bit(bent,lip,green.clone(),0,0,0,1,1,1)
 for(let i=0;i<17;i++){
   const a=sin(36.67*i)*.231,b=cos(4.27*i)*.192
   const p=bit(holder,knobShape,green,a,height(129.094+a,58.903+b)-holder.position.y+.014,b,.018+.009*sin(i*4),.003,.029+.024*sin(i*3.93))
   p.rotation.set(.38*sin(i),i*1.638,.227*cos(i), 'YXZ')
 }
 joinByMaterial(holder,green)
 return {holder,bent}
})()
function slowScorch(b,passive){
 let a=b?.damage||journey.brigade?.ash
 const k=a?Math.min(1,a[4]):0
 const power=t=>.53*Math.sqrt(Math.min(t*1.164,1))-.038
 if(a)damageRing.value.set(power(a[0]),power(a[1]),power(a[2]),k<.976?k*.208-.065:.493)
 else damageRing.value.set(.032,-.198,-.198,-.198)
 if(b)hotRim.value.set(b.heat[0],b.heat[1],b.heat[2],b.heat[1]*k)
 else hotRim.value.set(passive?.517:0,0,0,0)
 const {holder,bent}=shards
 holder.visible=!!(a&&barrow.visible)
 if(!holder.visible)return
 const t=b?.t!=null?1-smooth(b.t*.437):0
 bent.rotation.set(1.691,.362+sin(t*8)*t,t*12.6,'YXZ')
 bent.position.set(.129-.372*t,.048,-.07+.163*t)
}

