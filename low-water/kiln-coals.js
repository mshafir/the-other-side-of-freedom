
// Carbon under ash. Stick the fractures to each piece of wood. Only
// brightness changes with a draught, never the position of the grain.
function charcoalSkin(strength=1){
 const m=new T.MeshLambertMaterial({color:0x635144})
 m.customProgramCacheKey=()=>'clinker'
 m.onBeforeCompile=s=>{
    s.uniforms.coalHeat={value:strength}
    s.uniforms.coalTime=fireHour
    s.vertexShader='varying vec3 splitPoint; varying vec2 emberTone;\n'+s.vertexShader
     .replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 logSeed=instanceMatrix[3].xyz;
     splitPoint=position+logSeed*12.527;
     emberTone=vec2(position.y,fract(27.33*sin(dot(logSeed,vec3(76.14,29.11,-18.51)))));
     `)
    s.fragmentShader=`
        varying vec3 splitPoint;
        varying vec2 emberTone;
        uniform float coalTime,coalHeat;
        float cinder(vec3 p){
           vec3 q=fract(p*.1031);
           q+=dot(q,q.yzx+33.33);
           return fract((q.x+q.y)*q.z);
        }
        float charPowder(vec3 p){
           vec3 i=floor(p),q=fract(p);
           q=q*q*(3.-2.*q);
           vec2 o=vec2(0.,1.);
           return mix(mix(mix(cinder(i+o.xxx),cinder(i+o.yxx),q.x),mix(cinder(i+o.xyx),cinder(i+o.yyx),q.x),q.y),
                      mix(mix(cinder(i+o.xxy),cinder(i+o.yxy),q.x),mix(cinder(i+o.xyy),cinder(i+o.yyy),q.x),q.y),q.z);
        }
    `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 wood=splitPoint*vec3(1.63,2.27,2.32);
       float soot=charPowder(wood);
       float ash=charPowder(wood*4.11);
       float speck=cinder(floor(wood*41.24));
       float cell=soot+.268*(ash-.5)+.038*speck;
       float split=1.-smoothstep(.011,.073,abs(cell-.56));
       float scale=.08+.39*cell+.34*ash+.27*speck;
       diffuseColor.rgb*=scale*scale;
       diffuseColor.rgb+=vec3(.17,.163,.149)*smoothstep(.674,.891,cell)*ash;
       float draft=.899+.091*sin(coalTime*4.27+emberTone.y*15.76)+.032*cos(coalTime*14.311+emberTone.y*4.35112);
       float bed=smoothstep(.47,1.,1.-emberTone.x*.63-.384*ash);
       float core=draft*coalHeat*(split*.92+bed*.893+(1.-smoothstep(.051,.316,soot))*.82)*(.36+emberTone.y*.96);
       totalEmissiveRadiance+=vec3(core*1.9, core*core*.21, core*core*core*.013);
    `)
 }
 return m
}
let chunkShape
function firewoodShape(){
 if(chunkShape)return chunkShape
 const shape=chunkShape=new T.DodecahedronGeometry(1,1)
 const p=shape.attributes.position
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const s=1+.137*cos(x*9.34+y*5-z*4.1)+.064*sin(z*7.364-y*17)
    p.setXYZ(i,x*s,(y+.167*cos(x*11+z*7))*s,z*s)
 }
 shape.computeVertexNormals()
 return shape
}
function bankedEmbers(parent){
 const bank=timberFrame(parent,charcoalSkin(.684),firewoodShape())
 const cinders=timberFrame(parent,surface('bark_willow',0x615242),firewoodShape())
 for(let k=0;k<233;k++){
    const u=(k+.5)/233
    const x=u*1.884-.942
    const z=-.543+j(.126+u*.05)
    const t=.014+rand()**1.3*.053
    const y=(1-abs(z+.543)*5.9)*(.018+u*u*.086)
    if(k%4&&rand()<.3+u*.573)
       bank.add(x,y,z,t*1.19,t*.61,t*.879,k,u,k*4)
    else cinders.add(x,y*.56+.004,z,t*1.559,t*.49,t*1.336,k*3,u,k*4)
 }
 bank.end();cinders.end()
}

