
// The seated guest came with his left hand resting on his knee. Separate
// the two at their seam, keep the original clothing and give each triangle
// to a single part. The shirt cuff, hand and crooked fingers can now leave
// the breeches without lifting the entire leg through the table.
function tailorBarlow(source){
 const p=source.attributes.position,uv=source.attributes.uv,n=source.attributes.normal
 const label=[]
 for(let i=0;i<p.count;i++){
    const a=p.getX(i),y=p.getY(i),b=p.getZ(i)
    const wrist=clamp((a-.11)*9),tip=smooth((a-.178)/.114)
    let yes=b>.092+.037*(1-wrist)-.051*tip&&a>-.183&&y<.794&&y>.456-.092*tip
    if(b>.201&&y<.459)yes=false
    if(a<.014&&b<.155&&y<.681)yes=false
    if(a>.165&&b>.183&&y<.446)yes=false
    // Buttons on the waistcoat and the top of the bare knee share Y with
    // the cuff. Keep both on the original seat.
    if(a<.168&&y<.58&&b<.149)yes=false
    if(a>.035&&a<.19&&y<.461)yes=false
    if(a>.15&&a<.236&&y<.433&&b>.12)yes=false
    if(a<.057&&y<.632&&b<.161)yes=false
    if(y<.401&&a<.227)yes=false
    if(a>.229&&b<.06)yes=false
    label.push(+yes)
 }
 const newIndex=[],points=new Map(),edges=new Map(),cloth=[],normal=[],uvs=[],tailored=[]
 function split(i,side,back=false){
    const k=4*i+side+2*back
    if(points.has(k))return points.get(k)
    let index=tailored.length,a=p.getX(i),y=p.getY(i),b=p.getZ(i)
    const cuff=smooth((a-.119)/.111)
    if(side&&a<.199&&y<.536){
       let f=clamp((a+.008)/.219)
       let cy=.546-.06*f,cz=.221-.071*f
       const r=hypot(y-cy,b-cz)
       const cap=.065-.021*f
       const pull=clamp((r-cap)/Math.max(.001,r))
       y+=(cy-y)*pull;b+=(cz-b)*pull
    }
    if(back){
       if(side){
           if(a<-.011){a=a*.859-.011;b=.192;y=.603+.724*(y-.603)}
           else{b=.222-.073*clamp(a/.195)-.038*cuff;y=.539-.06*clamp(a/.201)-.396*Math.max(0,a-.208)}
       }else{b-=.021;y-=.068}
    }
    cloth.push(a,y,b)
    normal.push(n.getX(i),n.getY(i),n.getZ(i))
    uvs.push(uv.getX(i),uv.getY(i))
    tailored.push(side*(1-smooth((y-.623)/.155)))
    points.set(k,index)
    return index
 }
 let input=source.index.array
 // UV seams have separate indices. Match by position as well.
 const raw=new Map(),ids=new Uint32Array(label.length)
 for(let i=0;i<label.length;i++){
    let q=p.getX(i)+','+p.getY(i)+','+p.getZ(i)
    if(!raw.has(q))raw.set(q,raw.size)
    ids[i]=raw.get(q)
 }
 for(let j=0;j<input.length;j+=3){
    const side=+(label[input[j]]+label[input[j+1]]+label[input[j+2]]>1)
    for(let m=0;m<3;m++){
       const a=input[j+m],b=input[j+(m+1)%3]
       newIndex.push(split(a,side))
       if(p.getZ(a)>.014&&p.getY(a)>.29&&p.getY(a)<.803){
          const key=Math.min(ids[a],ids[b])*label.length+Math.max(ids[b],ids[a])
          if(edges.has(key)){
             const old=edges.get(key)
             if(!old.joint){
                if(side===old.side)edges.delete(key)
                else edges.set(key,{joint:true,a:side?a:old.a,b:side?b:old.b})
             }
          }
          else edges.set(key,{a,b,side})
       }
    }
 }
 // A separate lining fills in the surface that was against the knee.
 for(let j=0;j<input.length;j+=3){
    const side=+(label[input[j]]+label[input[j+1]]+label[input[j+2]]>1)
    if(side)newIndex.push(split(input[j],1,true),split(input[j+2],1,true),split(input[j+1],1,true))
 }
 for(const {a,b,joint}of edges.values())if(joint){
    const f=split(a,1),r=split(b,1),i=split(a,1,true),l=split(b,1,true)
    newIndex.push(f,i,r,r,i,l)
 }
 const g=new T.BufferGeometry()
 for(const [key,data,size]of [['position',cloth,3],['normal',normal,3],['uv',uvs,2],['tailored',tailored,1]])
    g.setAttribute(key,new T.Float32BufferAttribute(data,size))
 g.setIndex(newIndex)
 return g
}
function barlowSleeve(){
 const hand=fittedArm([new V(-.108,.707,.156),new V(-.009,.551,.233),new V(.214,.483,.143),new V(.269,.438,.109)],
    new V(.855,-.513,-.42),new V(-.304,-.47,.731))
 hand.key='tavern-sleeve'
 hand.lunge={value:0}
 hand.trim=tailorBarlow
 // Beneath the cuff the source image contains the brown breeches against
 // which it was pressed. Use the coat's blue on this narrow underside.
 hand.lineCoat=s=>{
    s.uniforms.leanOver=hand.lunge
    s.vertexShader='uniform float leanOver;varying float foldB;\n'+s.vertexShader.replace('#include <project_vertex>',`
       foldB=tailored*(1.-smoothstep(.183,.231,position.x));
       #include <project_vertex>
    `)
    s.fragmentShader='varying float foldB;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float plain=clamp((diffuseColor.r-diffuseColor.b)*23.,0.,1.);
       float grain=clamp(diffuseColor.g,.0,.6);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.043,.074)*(.81+.38*grain),plain*foldB);
    `)
 }
 hand.mask=`
    // Pivot at the seat when a die stops on the far side of the tray.
    float takeDie=leanOver*smoothstep(.34,.556,position.y)*smoothstep(-.311,-.063,position.x);
    vec2 sitB=vec2(-.057,.361);
    transformed.xy=sitB+mat2(cos(takeDie),-sin(takeDie),sin(takeDie),cos(takeDie))*(transformed.xy-sitB)+vec2(0.029*takeDie,0.);
    float zone=tailored;
    float lower=smoothstep(-.047,.064,position.x-.73*(position.y-.537));
    float pinch=smoothstep(.162,.218,position.x);
 `
 return hand
}
function barlowHand(a,o,dt){
 const seat=o.guest
 const rest=new V(-.187,.906,.329).applyAxisAngle(up,seat.rotation.y).add(seat.position)
 let weight=0,age=0
 if(a?.anim==='other')weight=smooth((time-a.next+.184)/.429)
 else if(a&&a.other&&(a.anim==='toss'||a.anim==='flight')){
    if(a.anim==='toss'){
       age=time-a.start
       weight=smooth((age+a.gather)/(.245+a.gather))
    }else{
       age=time-a.release
       weight=1-smooth(age/.415)
    }
 }
 const tip=new V(.86,-.466,-.168)
 const point=rest
 point.y+=.003*sin(time*2.7)
 if(weight>.0001){
    const goal=(a.anim==='flight'?a.source:o.die.position).clone().add(o.table.position)
    // The knuckle lies well above the two curled fingertips.
    goal.x-=.005;goal.y+=.1062;goal.z+=.004
    point.lerp(goal,weight)
    point.y+=.069*sin(PI*weight)
 }
 const near=point.clone().sub(seat.position).applyAxisAngle(up,-seat.rotation.y)
 const q=new V(near.z,near.y,-near.x).multiplyScalar(1/1.43)
 const spot=a?.anim==='other'?o.die.position:a?.last
 const far=weight?smooth((spot.z+.062)/.226):0
 const across=weight?smooth((spot.x+.065)/.301):0
 const lean=o.left.lunge.value=weight*(.211+.126*far+.076*across)
 const u=q.x+.057-.029*lean,v=q.y-.361
 q.x=-.057+cos(lean)*u-sin(lean)*v
 q.y=.361+sin(lean)*u+cos(lean)*v
 o.left.pose(q,tip.normalize(),weight*.077)
}

