
// The dyer and the smith. Fill a round vessel in its own coordinates.
// Water stays horizontal under gravity. At a steep angle the bottom shows
// at the high end and the liquid runs just up to the lowest part of the lip.
function innerLiquid(body,r,top,bottom,color,taper=.08){
 const height=top-bottom
 const surface=skin(body,(u,v)=>[2*r*(u-.5),top,2*r*(.5-v)],36,13,
   gleamingWater(color),1,1)
 surface.castShadow=false
 surface.frustumCulled=false
 const p=surface.geometry.attributes.position
 const uv=surface.geometry.attributes.uv
 let last=-1,past=-1
 // Integrate slices of the tilted cylinder. Below half full the plane
 // clips its bottom. The last splash needs a much steeper tilt.
 function angle(fraction){
    const f=clamp(fraction,.009,.992)
    if(f>=.5)return Math.atan((1-f)*height/r)
    let lo=.5,hi=5.5
    for(let j=0;j<11;j++){
       const m=.5*(lo+hi)
       let fill=0
       for(let i=0;i<36;i++){
          const x=(i+.5)/18-1
          fill+=Math.sqrt(1-x*x)*Math.max(0,1-m*(1+x))
       }
       if(fill/(9*PI)>f)lo=m
       else hi=m
    }
    return Math.atan(height*(lo+hi)/2/r)
 }
 function water(fraction,theta,swell=0){
    const f=clamp(fraction)
    surface.visible=f>.008
    if(!surface.visible){past=-99;return}
    if(last===f&&past===theta&&swell===0)return
    last=swell===0?f:-1;past=theta
    const slope=Math.tan(theta)
    const fill=Math.min(bottom+height*f,top-r*abs(slope))
    const right=slope>.01?Math.min(r,(fill-bottom)/slope):r
    const left=slope<-.01?Math.max(-r,(fill-bottom)/slope):-r
    for(let i=0;i<p.count;i++){
       const u=uv.getX(i),v=uv.getY(i)
       const x=left+(right-left)*u
       const y=fill-x*slope
       const k=clamp((y-bottom)/height)
       const radius=r*(1-taper*(1-k))
       const z=(1-2*v)*Math.sqrt(Math.max(0,radius*radius-x*x))
       const wave=swell*.009*cos(117*hypot(x,z)-time*21)*sin(PI*u)*sin(PI*v)
       p.setXYZ(i,clamp(x,-radius,radius),y+wave,z)
    }
    p.needsUpdate=true
    surface.geometry.computeVertexNormals()
 }
 return {angle,water,surface}
}
function gleamingWater(color,stream=false){
 const mat=new T.MeshStandardMaterial({color,roughness:.142,metalness:.152,
    side:T.DoubleSide,opacity:stream?.791:.997,transparent:stream,depthWrite:!stream})
 mat.customProgramCacheKey=()=>'pour-windows'
 mat.onBeforeCompile=s=>{
    s.uniforms.pourClock=fireHour
    s.uniforms.waterFlash={value:mat.color.r>mat.color.g*1.7?new T.Color(.438,.238,.093):new T.Color(.873,.846,.794)}
    s.vertexShader='varying vec2 dyeFace;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       dyeFace=uv;
    `)
    s.fragmentShader='varying vec2 dyeFace;uniform float pourClock;uniform vec3 waterFlash;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float wave=.016*sin(31.*dyeFace.x+pourClock*1.881)+.009*sin(33.123*dyeFace.y-2.531*pourClock);
       vec2 u=ray.xz/(.214+abs(ray.y))+.035*ray.xy+wave;
       vec2 spot=abs(u-vec2(.12,-.433));
       float sash=1.-smoothstep(.196,.241,max(spot.x,spot.y*.874));
       float flare=smoothstep(.65,.997,ray.y)*.063+.061;
       float panes=smoothstep(.015,.034,spot.x)*smoothstep(.011,.029,spot.y);
       float glint=.053+.944*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.3);
       outgoingLight+=waterFlash*(flare+glint*(.162+.413*ray.y*ray.y)+sash*(.146+.566*panes));
       #include <opaque_fragment>
    `)
 }
 return mat
}
function runningPour(parent,color,radius=.018){
 const model=skin(parent,(u,v)=>[u*.02,v*.1,0],15,26,gleamingWater(color,true))
 const p=model.geometry.attributes.position,uv=model.geometry.attributes.uv
 const direction=new V(),right=new V(),depth=new V()
 model.frustumCulled=false;model.visible=false
 model.castShadow=false
 function hide(){model.visible=false}
 function show(start,end,progress=1,stop=0,flow=1){
    const top=clamp(stop),base=clamp(progress)
    model.visible=top<base&&flow>.005
    if(!model.visible)return
    direction.subVectors(end,start).normalize()
    if(direction.lengthSq()<.01){hide();return}
    if(abs(direction.z)>.95)right.set(1,0,0)
    else right.set(-direction.y,direction.x,0).normalize()
    depth.crossVectors(right,direction).normalize()
    for(let i=0;i<p.count;i++){
       const a=uv.getX(i)*tau,t=top+(base-top)*uv.getY(i)
       const x=time*19.139
       const r=radius*(.883+.087*sin(t*18-x)+.172*sin(a*3-t*7+x)+.084*sin(a*7+t*17-x*2.54))*flow
       const u=r*cos(a)*(.873+.324*t),v=r*sin(a)*(1.443-.833*t)
       p.setXYZ(i,
           start.x*(1-t)+end.x*t+right.x*u+depth.x*v,
           start.y*(1-t*t)+end.y*t*t+right.y*u+depth.y*v,
           start.z*(1-t)+end.z*t+right.z*u+depth.z*v)
    }
    p.needsUpdate=true
    model.geometry.computeVertexNormals()
 }
 return {hide,show}
}
