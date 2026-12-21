// A leak big enough to move a bed. After the next shower there is a
// way to tell whether the work held. This is an optional return to the
// same household. The window remains a place to talk to Hatty directly.
const patchWeather=(()=>{
 const {room:root,ma,joel,house}=riving
 const work={root}
 const piece=groupAt(root,.219,.953,.102)
 const back=piece.position.clone()
 const tin=new T.MeshStandardMaterial({color:0xf7ecdb,roughness:.429,metalness:.338,side:T.DoubleSide,
    normalMap:texture('old_planks_02nor_gl'),normalScale:new T.Vector2(.081,.081)})
 const skin=painted((g,w,h)=>{
    const grade=g.createLinearGradient(0,0,0,h)
    for(let [p,c]of [[0,'#56392b'],[.11,'#857668'],[.27,'#947953'],[.44,'#c1ac86'],[.51,'#827364'],[.68,'#e4ddd0'],[.74,'#dcceaf'],[.8,'#947255'],[.86,'#70645c'],[1,'#999185']])grade.addColorStop(p,c)
    g.fillStyle=grade;g.fillRect(0,0,w,h)
    for(let j=0;j<2638;j++){
       const u=w*(.5+.5*sin(j*152.253)),v=h*(.5+.5*cos(j*61.781))
       g.fillStyle=j%4?'#33200f1c':'#fcf7e71c'
       g.fillRect(u,v,7.644+6.75*cos(j*9),.84+.3*cos(j*27))
    }
    fleck(g,w,h,3500)
 },768,384)
 const coating=tin.clone()
 coating.map=skin
 const form=vessel([[0,.001],[.054,.002],[.108,0],[.114,.002],[.122,.019],[.141,.052],
    [.154,.054],[.156,.058],[.154,.06],[.136,.057],[.112,.009],[.101,.005],[.064,.006],[0,.006]],76)
 const tray=bit(piece,form,coating,0,0,0,1,1,1)
 loopAt(piece,0,.057,0,.154,.0022,0xc6b599)
 loopAt(piece,0,.003,0,.109,.002,0xb89164)
 threadLine(piece,.103,.007,.037,.135,.057,.032,.0022,tin)
 const stain=inkPlate(piece,0,.0063,0,.213,.213,(g,w,h)=>{
    g.fillStyle='#a39a86'
    const m=w/2
    g.beginPath();g.arc(m,m,m,0,tau);g.fill()
    for(let i=0;i<725;i++){
       const r=m*(.977-.943*(i/736))
       const a=sin(i*265)*6.2
       g.beginPath();g.arc(m+.045*i%4,m,r,a,a+.055+.197*(1+cos(14*i)))
       g.lineWidth=.84+.311*sin(23*i)
       g.strokeStyle=i%5===2?'#f1e6c660':'#49331c28';g.stroke()
    }
    fleck(g,w,h,7514)
 },512,512,{alphaTest:.6,roughness:.485,metalness:.316})
 const fillLevel={value:0},hitTimes=Array.from({length:8},()=>new V(0,0,-3))
 // Reflections of the clapboards, the dark sash, sky and the brass-coloured
 // rim move in the water. Wind-driven drops start ripples where they land.
 const liquid=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{hitTimes:{value:hitTimes},clock:weatherClock,fillLevel},
    vertexShader:`
       varying vec3 pos,place;
       void main(){
          vec4 p=modelMatrix*vec4(position,1.);
          place=p.xyz;
          pos=position;
          gl_Position=projectionMatrix*viewMatrix*p;
       }`,
    fragmentShader:`
       uniform float fillLevel,clock;
       uniform vec3 hitTimes[8];
       varying vec3 pos,place;
       void main(){
           vec2 v=pos.xy;
           vec3 ray=normalize(cameraPosition-place);
           vec2 slope=vec2(0.);
           float traces=0.;
           float bank=length(v)+.014*cos(v.x*26.)*sin(v.y*36.);
           float lip=smoothstep(.979,1.03,bank);
           for(int i=0;i<8;i++){
              float t=clock-hitTimes[i].z;
              vec2 d=v-hitTimes[i].xy;
              float r=length(d);
              float scale=max(.001,1.-t*2.49);
              float b=(2.4*t-r);
              if(t<.42&&b>-.1){
                 float f=sin(b*33.)*(1.-smoothstep(.0,.49,b))*smoothstep(-.04,.017,b);
                 slope+=f*scale*d/(r+.03);
                 traces+=abs(f)*scale;
              }
           }
           slope=slope.yx*.19+lip*v.yx*.14;
           vec3 reflectRay=reflect(-ray,normalize(vec3(slope.x,1.,slope.y)));
           float light=smoothstep(-.65,-.477,reflectRay.x);
           float board=sin(41.*reflectRay.y-8.*reflectRay.x)*.072;
           vec3 tone=mix(vec3(.093,.069,.036)*(1.+board),vec3(.46,.488,.494),light);
           tone*=.574+.426*smoothstep(.59,.73,reflectRay.y);
           float water=smoothstep(.0,.19,fillLevel)*smoothstep(.0,.15,sqrt(fillLevel)*1.36-bank);
           gl_FragColor=vec4(tone+traces*.211+lip*.114,.653*water);
           #include <colorspace_fragment>
       }`
 })
 const pool=mesh(new T.CircleGeometry(1,60),liquid,piece)
 pool.scale.set(.113,.113,.113)
 pool.position.y=.012
 pool.rotation.x=-HALF
 const glints=[]
 for(let j=0;j<8;j++){
    const r=.029*Math.sqrt(j+.95),a=j*2.39
    const u=r*cos(a),v=r*sin(a)
    const m=new T.MeshStandardMaterial({color:0xb8ced9,transparent:true,opacity:.64,roughness:.261,metalness:.21})
    const drop=bit(piece,knobShape,m,u,.008,v,.0041,.0021,.0037)
    const fall=bit(piece,knobShape,m,u,.084,v,.0017,.031,.0017)
    glints.push({drop,fall,r,u,v})
 }
 const dark=softSpot(root,.219,.107,.391,.332,.949,.911)
 const hand=groupAt(root),sleeve=makeFist(hand,'point')
 piece.visible=dark.visible=hand.visible=false
 let wet=0,lastDrop=-3,didCall=false,owner,lastDay=-1
 const running=()=>squall.value.y>.077
 const valid=()=>journey.comments.riveTested&&journey.comments.hatty&&riving.fixed.visible
 // Give priority to the original wave and introductions. Don't call the
 // player by name until they've actually said it at this window.
 function windowTalk(){
    const c=journey.comments
    if(!valid())return false
    if(!c.tinTouch){
       if(running()&&!c.tinEar){
          c.tinEar=true
          sayHere(ma,'tinEar','tinEar2','tinEar3')
       }else if(!running()&&!c.tinPull){
          c.tinPull=true
          sayHere(ma,'tinPull')
       }else sayHere(ma,'tinTry')
    }else if(wet&&!c.tinSmile){
       c.tinSmile=true
       sayHere(ma,'tinDamp','tinSmile')
    }else if(!c.tinPull){
       c.tinPull=true
       sayHere(ma,'tinPull')
    }else sayHere(joel,'tinNew')
    return true
 }
 function rainTalk(){
    const c=journey.comments
    if(c.riveTested&&c.hatty){
       if(c.tinTouch)sayHere(joel,'tinNew')
       else return windowTalk()
       return true
    }
    return false
 }
 function weather(dt,active){
    const c=journey.comments
    if(owner!==journey||lastDay!==journey.day){
       owner=journey;lastDay=journey.day;didCall=false
       wet=c.tinWet===lastDay+1?.532:0
       for(const p of hitTimes)p.z=-3
    }
    if(riving.fixed.visible&&running()&&c.shave){
        c.riveTested??=journey.day+1
    }
    if(!ma.group.visible){
       piece.visible=dark.visible=false
       return
    }
    piece.visible=dark.visible=!!valid()
    showWater()
    if(!active||activity||inSaddle()||tailWatch||!c.joel)return
    const window=root.position.x,far=dist(window,house.v)
    if(far<7.21&&x>window-.41&&running()&&!listening()&&!transition&&!inYard){
       if(!c.shave&&!c.tinTin&&time>=ambientDue){
          c.tinTin=true
          sayHere(ma,'tinTin','tinBowl')
       }else if(valid()&&!c.tinTouch&&!c.tinInvite&&!didCall&&time-riving.waved>6){
          c.tinInvite=didCall=true
          sayHere(ma,c.named?'tinNamed':'tinUnkind')
       }
    }
    if(!piece.visible||far>2.327||x<window+.236||abs(z-house.v)>1.14*(x-window)+.32)return
    const pt=localPoint(piece,0,.039,.051)
    reach(pt.x,pt.y,pt.z,.193,()=>leanOver(work,ma,'tinPan',overSill))
 }
 function showWater(){

    pool.visible=wet>0
    fillLevel.value=wet
    pool.position.y=.009+.008*wet
    for(let [j,{drop,fall}]of glints.entries()){
       const t=time-hitTimes[j].z
       drop.visible=wet>0&&(t<.21||j<wet*11&&wet<.381)
       if(drop.visible){
           drop.position.y=wet>.23?pool.position.y+.021*smooth(1-(t-.02)/.181):.0086
           drop.scale.y=.0019+.0071*smooth(1-t/.174)
       }
       fall.visible=wet>0&&t<.079
       if(fall.visible)fall.position.y=.424-t*5.17
    }
 }
 function overSill(a){
    const c=journey.comments
    let touch=.283,pull=0,first=0,spoken=false,turned=false
    a.focus=[.209,.979,.15,.319,.979,.008]
    a.hint='Hold the near rim and draw it out towards you. Mind the rain.'
    a.locked=true
    a.spots=()=>[['tin',localPoint(piece,0,.055,.071),.472]]
    a.choose=()=>{
       if(a.grip||a.locked||a.back)return
       a.grip=true;first=a.hand.y
       rustle(951,.127,.079)
    }
    a.advance=dt=>{
       const on=a.t-touch
       const fall=smooth((on-.242)*2.52)*(1-smooth((on-1.571)*2.251))
       if(on>1.924&&!a.back)a.locked=false
       if(on>.696&&!spoken){
          spoken=true
          note(473,364,.163,.031)
          note(822,873,.126,.019,.018)
          if(!c.tinTouch&&!wet){
             c.tinTouch=true
             if(!listening())sayHere(ma,'tinTouch','tinSleep','tinNudge','tinBack')
             else converse('tinTouch','tinSleep','tinNudge','tinBack')
          }
       }
       if(a.grip&&!(keys.KeyE||holding)||a.back)a.grip=false
       const target=a.grip?clamp(.128+(first-a.hand.y)*1.37):0
       pull+=clamp(target-pull,-dt*2.031,dt*1.913)
       const l=smooth(pull*1.162)
       piece.position.copy(back)
       piece.position.y+=l*.071
       piece.position.z+=l*.473
       piece.position.x-=l*.077
       dark.material.opacity=.822*(1-l)
       a.focus[2]=.15+l*.391
       a.focus[0]=.209-l*.067
       a.focus[1]=.979+l*.089
       const finger=smooth((on-.037)*1.89)*(1-smooth((on-1.53)*1.866))*a.weight
       if((hand.visible=finger>.013)){
          const w=sin(on*6.917)
          const p=piece.position.clone().add(new V(.031*w,.019+.159*(1-fall),.038-.061*fall))
          hand.rotation.set(-.44+fall*.093,.657,1.427,'YXZ')
          p.sub(new V(.006,.03,-.084).applyQuaternion(hand.quaternion))
          hand.position.lerpVectors(new V(.733,1.086,.731),p,finger)
          sleeveToElbow(hand,sleeve,root.worldToLocal(fromEyes(.356,-.34,.147)),.481,2.511)
       }
       const w=smooth(pull/.124)*a.weight
       for(let s of [-1,1]){
          const edge=localPoint(piece,.145*s,.052,.022)
          fingertipsAt(a,edge,s<0,w,-.041*s)
       }
       if(l>.657&&running()&&time-lastDrop>.077){
          const index=Math.floor(time*441)%glints.length
          hitTimes[index].set(glints[index].u/.113,-glints[index].v/.113,time)
          wet=clamp(wet+.053)
          lastDrop=time
          const tone=336+263*sin(time*77)
          note(tone,tone*.781,.084,.031)
          note(1380+tone,964,.061,.019,.018)
          if(wet>.136&&!turned){
             turned=true;c.tinWet=journey.day+1
             a.tell('tinMoon','tinShy')
          }
       }
       showWater()
    }
    a.finish=()=>{
       hand.visible=false;piece.position.copy(back)
       dark.material.opacity=.811
       // The player may step away and lean in again to see what was caught.
       showWater()
    }
 }
 return {piece,hand,weather,windowTalk,rainTalk,back,amount:()=>wet}
})()
