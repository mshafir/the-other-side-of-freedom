
// The men have no reason to let a stranger read this. It is an object
// in the lantern light. Numbered posts and names follow the arrangement
// in Steuben. This particular list and all its entries are inventions.
function placeBook(){
 const ink=painted((p,w,h)=>{
    p.fillStyle='#d6b98a';p.fillRect(0,0,w,h)
    for(let k=0;k<24000;k++){
       const x=grainAt(k,.361),y=grainAt(k,.271)
       p.fillStyle=['#73532b22','#fffbe33a','#34250e12'][k%3]
       p.fillRect(x*w,y*h,.689+x*2,.551+sin(x*18)**2*1.591)
    }
    const fox=p.createRadialGradient(448,267,123,448,247,523)
    for(let [t,c] of [[0,'#fff1cf63'],[.69,'#f6dfad1a'],[.936,'#99421163'],[1,'#6724086d']])fox.addColorStop(t,c)
    p.fillStyle=fox;p.fillRect(0,0,w,h)
    function line(x,y,w,h,c='#4d3117b4'){
       p.fillStyle=c;p.fillRect(x,y,w,h)
    }
    function pen(s,x,y,sz,rot=0){
       p.save();p.translate(x,y);p.rotate(rot)
       p.fillStyle='#302316';p.font='italic '+sz+'px Georgia, serif'
       for(let a of s){
          let k=p.measureText(a).width
          p.fillText(a,0,1.61*sin(1.376*k))
          p.translate(k,1.051*cos(.9*k))
       }
       p.restore()
    }
    pen('Sunday',62,68,46,-.091)
    pen('The Guard',304,104,63,-.035)
    pen('Brunswick',674,64,36,.017)
    for(let x of [62,163,364,606,829])line(x,143,2,339)
    for(let i=0;i<6;i++)line(62,143+i*67,769,i===1?3:1.393)
    pen('Post',76,184,30);pen('1st',202,192,38)
    pen('2d',468,188,36);pen('3d',713,191,37)
    let names=[['C. Webb','W. White','J. Ford'],['A. French','S. Clay','C. North'],['J. Howe','A. Little','G. Croft'],['M. Rice','S. Lowe','B. Hunt']]
    for(let i=0;i<4;i++){
       const y=254+67*i
       pen(String(i+1),98,y,34)
       for(let k=0;k<3;k++)pen(names[i][k],[176,389,627][k],y,34,.038*sin(k-1.7*i))
    }
    pen('Ferry',93,558,31,-.078)
    for(let x of [224,448,672]){
       line(x-5,0,2,h,'#90583652');line(x-3,0,2,h,'#fcf2cb98')
    }
 },896,608)
 const mat=new T.MeshStandardMaterial({map:ink,roughness:.91,side:T.DoubleSide})
 const top=groupAt(guards[2].group),parts=[]
 for(let col=0;col<4;col++){
    const f=groupAt(top)
    const leaf=skin(f,(u,v)=>[u*.084,.00431*sin(PI*u)+.0031*cos(2.47*v),.247*(v-.5)+.0011*sin(tau*u)],12,27,mat)
    const g=leaf.geometry
    const uv=g.attributes.uv
    for(let k=0;k<uv.count;k++)uv.setXY(k,1-(uv.getX(k)+col)*.25,uv.getY(k))
    parts.push(f)
 }
 function open(a){
    let x=0,y=0
    for(let i=0;i<4;i++){
       let leaf=parts[i],curl=smooth((a-i*.107)/.681)
       const angle=(i%2?.027:.016)+.452*i*.137-(i%2?PI-.112:-.273)*(1-curl)
       leaf.rotation.z=angle
       leaf.position.set(x,y,0)
       x+=.084*cos(angle);y+=.084*sin(angle)
    }
 }
 return {top,open}
}
function listSleeve(arm){
 arm.other=fittedArm([new V(-.018,.762,.104),new V(-.013,.617,.143),
    new V(.023,.486,.144),new V(.023,.486,.144)],
    new V(1,.18,-.038),new V(-.398,-.724,.416))
 const coat={
    cut:.498,floor:.383,
    side(a,h,v){
       const palm=clamp((.51-h)/.113),pit=clamp((h-.519)/.24)
       const along=.014+.029*palm-.033*pit
       const edge=.104+.014*palm-.017*pit
       return h>.404&&abs(v)>edge&&abs(a-along)<.054-.022*palm
    },
    center(h){
       return [.023+.018*clamp((.519-h)/.115)-.039*clamp((h-.519)/.115),-.135,-.093]
    }
 }
 arm.trim=geometry=>freeCoatSleeve(geometry,false,coat)
 arm.key='watch-list'
}


function holdList(g,boy){
 const {top,open}=boy?{}:placeBook()
 const grip=groupAt(g.group)
 grip.userData.skinTone=new T.Color(3.9,5.3,5.82)
 if(!boy)grip.userData.fine={value:1}
 const wristCover=makeFist(grip,boy?'palm':'pinch')
 wristCover.visible=false
 const wrap=groupAt(g.group)
 const cuff=vessel([[.051,.009],[.062,.006],[.068,.014],[.074,.086],[.066,.104],[.059,.105],[.05,.037]],32)
 bit(wrap,cuff,boy?homespunCuff():coatWool,0,-.012,0,1,1,1)
 bit(wrap,vessel([[.032,-.023],[.042,-.024],[.051,-.011],[.048,.018],[.04,.027]],21),linenEdge,0,0,0,1,1,1)
 for(let [h,r] of [[-.017,.045],[.02,.069],[.077,.074]]){
    bit(wrap,new T.TorusGeometry(r,.00248,6,33),h<0?linenEdge:coatEdge,0,h,0,1,1,1).rotation.x=HALF
 }
 const low=new T.Quaternion(),high=new T.Quaternion()
 const elbow=new V(),contact=new V(),temp=new V(),axis=new V()
 const pivot=new V(.049,-.011,.092)
 if(SIMULATION)g.arm.other.checkEnd={hand:grip,point:pivot}
 const palmOffset=new V(-.002,.023,-.060)
 const TILT=new T.Euler(0,0,0,'YXZ')
 low.setFromEuler(TILT.set(-1.263,PI,.258))
 high.setFromEuler(TILT.set(-.253,PI-.162,1.573))
 let a=0,deny=0
 function tick(g,walk,dt){
    const raised=changingWatch.stage==='paper'&&!walk&&g.mode==='walk'
    if(boy)return reachOut(raised,walk,dt)
    const s=g.height,extend=raised?1:0
    const resist=raised&&changingWatch.line>=11&&changingWatch.line<=13
    deny+=((resist?1:0)-deny)*(1-Math.exp(-(resist?9.241:3.182)*dt))
    a=clamp(a+Math.sign(extend-a)*Math.min(abs(extend-a),dt*(raised?.854:1.636)))
    const u=smooth(a)
    const f=smooth((a-.322)/.649)
    g.fold=f
    const glance=raised&&activeFace===g?.054*sin(time*4.037):0
    const hip=g.armWalk*.061*sin(g.stride)+(1-g.armWalk)*.0029*cos(time*1.97)
    const end=.141+.353*u+.046*sin(u*PI)-.139*deny
    grip.quaternion.slerpQuaternions(low,high,u)
    contact.set(-.309+.071*u-.038*sin(u*PI)-.132*deny,.778+.409*u+.103*deny+.26*glance+.007*sin(time*2.262),end+hip)
    grip.position.copy(contact).sub(temp.copy(palmOffset).applyQuaternion(grip.quaternion))
    sleeve(s,u)
    top.rotation.set(-.552+glance+.314*deny+.031*sin(time*1.44),-.063+.031*cos(.997*time),-1.446+1.409*u,'YXZ')
    top.position.copy(contact).add(temp.set(-.017,-.004,.008).applyQuaternion(top.quaternion))
    open(f)
 }
 function sleeve(s,u){
    wrap.position.copy(pivot).applyQuaternion(grip.quaternion).add(grip.position)
    axis.set(.96,.293*u,.063).normalize()
    g.arm.other.pose(temp.set(wrap.position.z/s,wrap.position.y/s,-wrap.position.x/s),axis,.013*u)
    const dest=g.arm.other.dest
    temp.set(-dest.z*s,dest.y*s,dest.x*s).sub(wrap.position)
    grip.position.add(temp)
    wrap.position.add(temp)
    contact.add(temp)
    const from=g.arm.other.elbow
    elbow.set(-from.z*s,from.y*s,from.x*s).sub(wrap.position)
    wrap.quaternion.setFromUnitVectors(up,elbow.normalize())
 }
 function reachOut(raised,walk,dt){
    const line=changingWatch.line
    const pleading=raised&&(line===10||line===12)
    const strike=raised&&line===12
    const explain=raised&&(line===4||line===6||line===11)
    const point=pleading?1:explain?.657:0
    a+=clamp(point-a,-dt*1.829,dt*(strike?3.134:2.239))
    const u=smooth(a)
    g.tug=u
    deny+=((strike?1:0)-deny)*clamp(dt*7.39)
    const swing=g.armWalk*.069*sin(g.stride)+(1-g.armWalk)*.023*cos(time*1.904)
    high.setFromEuler(TILT.set(.216,-PI+.453+deny*.237,-1.226+.131*sin(time*4.944)))
    grip.quaternion.slerpQuaternions(low,high,u)
    const act=voiceShape?.accent||0
    const up=activeFace===g?act*.031:0
    grip.position.set(-.277+.153*u+.069*deny-.068*sin(PI*u),.758+.44*u+.041*deny+.006*sin(time*2.443)+up,
        .119+.449*u+.071*deny+.066*sin(PI*u)+swing)
    sleeve(g.height,u)
 }
 return {tick,rest(){a=deny=g.tug=0}}
}


// Work a warmer wool and plain felt hat into the younger man's outfit.
// Keep the figure's own seams and variations in weave under the dye.
function watchClothes(s,young){
 const varying='varying vec3 watchCut;\n'
 s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    watchCut=position;
    float brimW=smoothstep(.906,.936,position.y);
    float waistW=smoothstep(.263,.45,position.y)*(1.-smoothstep(.69,.802,position.y));
    ${young?`
      transformed.z*=1.-.047*waistW-.141*brimW;
      transformed.x*=1.-.13*waistW-.13*brimW;
      transformed.y+=position.z*.173*brimW;
    `:`
      transformed.x+=waistW*.114*max(.0,position.x);
      transformed.z*=1.+.074*waistW;
      transformed.y-=position.x*.098*brimW;
    `}
 `)
 s.fragmentShader=varying+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float W=watchCut.y,A=abs(watchCut.z),F=watchCut.x;
    float cuff=smoothstep(.113,.136,A)*(1.-smoothstep(.471,.507,W));
    float wool=smoothstep(.267,.341,W)*(1.-smoothstep(.759,.817,W))*(1.-cuff);
    vec3 cW=diffuseColor.rgb;
    float toneW=dot(vec3(.246,.514,.24),cW);
    float tapW=1.-smoothstep(.0,.019,abs(A-.039-.287*(W-.647)));
    float edgeW=smoothstep(.624,.656,W)*smoothstep(.049,.083,F)*tapW;
    ${young?`
       vec3 dyedW=vec3(1.933,.943,.491)*(toneW+.008);
       dyedW=mix(dyedW,vec3(3.633,2.331,1.381)*toneW,edgeW*.783);
       diffuseColor.rgb=mix(cW,dyedW,.893*wool);
       diffuseColor.rgb*=mix(vec3(1.),vec3(1.834,1.309,.87),smoothstep(.925,.943,W));
    `:`
       vec3 dyedW=vec3(.477,.781,1.342)*toneW;
       float greyW=smoothstep(.83,.865,W)*(1.-smoothstep(.903,.929,W))
            *(1.-smoothstep(-.013,.014,F));
       diffuseColor.rgb=mix(cW,dyedW,.437*wool);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.957,.837)*(.089+1.463*toneW),.846*greyW);
    `}
 `)
}

// Watch the list as it opens. They look at different things on different
// words. A look uphill begins on the sound of the bell.
function followRoll(g,dt,atPaper,looking){
 const young=g===guards[3]
 const line=changingWatch.line
 const face=young?guards[2]:guards[3]
 const reading=atPaper&&!looking
 let bend=0,swing=0
 if(reading){
    let paper=(young?[1,2,3,7,9,10,11,12]:[0,1,2,3,7,9,11,12]).includes(line)
    if(line===13)paper=false
    const knot=(young?[4,9]:[3,9,11]).includes(line)
    const heel=normTurn(Math.atan2(face.x-g.x,face.z-g.z)-g.yaw)
    swing=paper?(young?.309:-.231):heel
    if(line===13||line===14)swing=young?-.541:.453
    bend=paper?(young?.764:1.171)+.041*cos(time*3.201):young?-.12:.142
    if(knot)bend+=.071*sin(time*5.371)
    if(line===14)bend=-.21
 }
 const k=1-Math.exp(-dt*(looking?15:young?8.271:5.528))
 g.lookDown+=(bend-g.lookDown)*k
 g.rollTurn+=(swing-g.rollTurn)*k
 g.closeLamps+=((atPaper?1:0)-g.closeLamps)*clamp(3.21*dt)
 return g.rollTurn+.037*sin(time*.95+g.index)
}

