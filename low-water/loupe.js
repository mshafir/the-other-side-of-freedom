// Two advertisements signed by the same gaoler on the same date. Keep
// the lettering as photographed. The mounts and lens are our own work.
const firstPrint=texture('gazetteOctober24'),secondPrint=texture('gazetteNovember7')
const pressWidth=1.941,pressDepth=1.125
const specimens=[
  {image:firstPrint,x:-.469,z:-.077,w:.849,d:.849*458/1084,year:'24 Oct.',enos:[.445,.398]},
  {image:secondPrint,x:.466,z:.034,w:.848,d:.848*915/1104,year:'7 Nov.',enos:[.572,.509]}
]
function pairSheet(g,w,h){
 const mapX=v=>Math.round(w*(.5+v/pressWidth))
 const mapZ=v=>Math.round(h*(.5+v/pressDepth))
 let light=g.createLinearGradient(0,0,w,h)
 light.addColorStop(0,'#bf9666');light.addColorStop(.235,'#dfc397');light.addColorStop(.497,'#edd8b4')
 light.addColorStop(.531,'#ccb28b');light.addColorStop(.69,'#eedab2');light.addColorStop(1,'#AD8861')
 g.fillStyle=light;g.fillRect(0,0,w,h)
 // Laid paper slivers and the chain lines in the backing.
 g.fillStyle='#a8754a13'
 for(let k=0;k<h;k+=6.32)g.fillRect(0,k,w,1.54)
 for(let k=14;k<w;k+=86.7)g.fillRect(k,0,2.6,h)
 fleck(g,w,h,40655)
 for(let s of [-1,1])for(let i=0;i<3;i++){
    g.fillStyle=i===1?'#603e2479':'#fff2d463'
    g.fillRect(w/2+s*(7+3*i),0,2,h)
 }
 for(let p of specimens){
    const x=mapX(p.x-p.w/2),y=mapZ(p.z-p.d/2)
    const dx=Math.round(p.w*w/pressWidth),dy=Math.round(p.d*h/pressDepth)
    g.save();g.translate(x,y)
    // Minute irregularities on the edges of the two slips.
    g.beginPath()
    for(let n=0;n<4;n++){
       let a=n===1||n===2?1:0,b=n>1?1:0
       let i=[1,0,-1,0][n],j=[0,1,0,-1][n]
       for(let k=0;k<196;k++){
          let r=1.18+2.65*cos(14.291*k+n*85.65)+1.19*sin(k*2.76131*n)
          g.lineTo((a+i*k/196)*dx-j*r,(b+j*k/196)*dy+i*r)
       }
    }
    g.closePath()
    g.save();g.shadowColor='#180f099f';g.shadowOffsetX=1;g.shadowOffsetY=6;g.shadowBlur=13
    g.fillStyle='#ceb388';g.fill();g.restore()
    g.lineWidth=3;g.strokeStyle='#fff3d6';g.stroke()
    g.clip()
    // No overlay, substituted letters, circles or clues on the print.
    if(p.image.image?.complete)g.drawImage(p.image.image,-1,-1,dx+2,dy+2)
    g.restore()
    g.save();g.translate(x+dx*.51,y-72);g.rotate(-.042)
    inscription(g,p.year,0,0,69,'#462919')
    g.lineWidth=1.6;g.strokeStyle='#704c2e'
    g.beginPath();g.moveTo(-131,37);g.quadraticCurveTo(-55,29,116,44);g.stroke()
    g.restore()
 }
 // Sewing thread on the fold of the mount.
 for(let k=0;k<8;k++){
    let y=h*(.076+.12*k)
    g.fillStyle='#372818';g.beginPath();g.ellipse(w/2,y,5.1,8.44,-.33,0,tau);g.fill()
    if(k%2===0){
       for(let c of ['#5c3926','#ab7350','#ebc689']){
          g.strokeStyle=c;g.lineWidth=c==='#5c3926'?8:2.2
          g.beginPath();g.moveTo(w/2,y);g.quadraticCurveTo(w/2-6.8,y+h*.055,w/2,y+h*.12);g.stroke()
       }
    }
 }
}
function makeReader(parent,print){
 const mount=groupAt(parent),rim=groupAt(mount)
 const handle=groupAt(mount)
 const surface=.066,r=.218
 const brass=new T.MeshStandardMaterial({color:0xae8450,roughness:.374,metalness:.527})
 const dark=new T.MeshStandardMaterial({color:0x462415,roughness:.457})
 const edge=new T.MeshStandardMaterial({color:0xecd89f,roughness:.312,metalness:.297})
 const shadow=softSpot(parent,.008,.043,r*2.994,r*2.752,surface+.002,.709)
 const ring=bit(rim,vessel([[r-.004,.016],[r-.004,-.018],[r+.013,-.018],[r+.015,-.014],[r+.015,.013],[r+.011,.018],[r-.004,.016]],104),brass,0,0,0,1,1,1)
 ring.castShadow=false
 for(let [i,m]of [[r-.004,edge],[r+.009,brass]]){
    const band=mesh(new T.TorusGeometry(i,.0038,10,106),m,rim)
    band.position.y=.018;band.rotation.x=-HALF
 }
 const shaft=bit(handle,vessel([[0,.211],[.024,.217],[.025,.24],[.032,.25],[.032,.262],
     [.024,.269],[.024,.284],[.029,.296],[.028,.313],[0,.313]],36),brass,0,0,0,1,1,1)
 const wood=bit(handle,vessel([[0,.293],[.031,.297],[.034,.315],[.034,.326],[.025,.344],[.024,.388],[.039,.513],
     [.048,.546],[.051,.569],[.049,.581],[.039,.59],[.032,.591],[.035,.606],[.037,.615],[.025,.627],[0,.634]],48),dark,0,0,0,1,1,1)
 const bead=bit(handle,vessel([[.032,.3],[.033,.3],[.033,.306],[.032,.306]],32),edge,0,0,0,1,1,1)
 for(let o of [shaft,wood,bead])o.rotation.x=HALF
 const hand=groupAt(handle,0,0,.426),cuff=makeFist(hand)
 hand.rotation.set(-HALF,1.307,0,'XYZ')
 hand.scale.setScalar(1.78)
 const elbow=new V()
 const lens=new T.ShaderMaterial({
   uniforms:{source:{value:print},where:{value:new T.Vector2()},size:{value:new T.Vector2(r*2/pressWidth,r*2/pressDepth)},light:{value:.94},focus:{value:0}},
   vertexShader:`varying vec2 xy;
      void main(){ xy=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
   fragmentShader:`uniform sampler2D source;
     uniform vec2 where,size;
     uniform float light, focus;
     varying vec2 xy;
     void main(){
       // A little barrel distortion and the reflected sash in the top bevel.
       float q=dot(xy,xy)*4.;
       vec2 sampleAt=where+size*xy*(.406+.342*focus+.038*q*q);
       vec3 c=texture2D(source,clamp(sampleAt,0.,1.)).rgb;
       c=max(c-vec3(.033,.027,.016),vec3(.007))*vec3(1.29,1.26,1.25);
       float edge=smoothstep(.698,1.,q);
       c*=light*(1.-.23*edge);
       vec2 v=xy*vec2(1.,1.27)+vec2(.165,-.45);
       float pane=(1.-smoothstep(.067,.117,abs(v.x)))*(1.-smoothstep(.053,.115,abs(v.y)))*smoothstep(.002,.013,abs(v.x))*smoothstep(.001,.012,abs(v.y));
       c+=vec3(.68,.83,.91)*(.012+pane*.139+.16*edge*max(0.,xy.y-xy.x));
       gl_FragColor=vec4(c,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const globe=mesh(new T.CircleGeometry(r-.0037,108),lens,rim)
 globe.position.y=.008;globe.rotation.x=-HALF
 const plate=new V(),sight=new V(),origin=new V()
 let px=0,pz=0,last=-1
 const held=new V()
 return (a,press,opening,lock,focus)=>{
   // Cast to the paper, then bring the glass back along the same ray.
   // A point on the edge of the screen stays in the middle of the lens.
   origin.copy(C.position).sub(a.board.position)
   sight.set(a.hand.x,a.hand.y,.33).unproject(C).sub(C.position)
   plate.copy(origin).addScaledVector(sight,(surface-origin.y)/sight.y)
   px=clamp(plate.x,-.892,.892);pz=clamp(plate.z,-.48,.461)
   if(lock){
      const p=specimens[lock.side]
      px+=focus*(p.x+(p.enos[0]-.5)*p.w-px)
      pz+=focus*(p.z+(p.enos[1]-.5)*p.d-pz)
   }
   // Follow the ray with the entire loupe, including its image. A
   // quick mouse jump between columns should not teleport the hand.
   const dt=time-last
   last=time
   plate.set(px,0,pz)
   if(dt>.139||dt<0||opening<.01)held.copy(plate)
   else if(dt>0){
      const d=plate.sub(held).multiplyScalar(1-Math.exp(-dt*23.1))
      held.add(d.clampLength(0,dt*3.571))
   }
   px=held.x;pz=held.z
   const hover=.113-.025*press-.016*focus
   mount.position.set(px,surface,pz).lerp(origin,hover/(origin.y-surface))
   const u=clamp(opening)
   mount.position.z+=.693*(1-u)
   lens.uniforms.where.value.set(.5+px/pressWidth,.5-pz/pressDepth)
   lens.uniforms.light.value=.793+press*.254
   lens.uniforms.focus.value=focus
   handle.rotation.y=-.25+.247*px
   elbow.set(1.088+.32*px,.168,.798)
   elbow.sub(mount.position).applyQuaternion(handle.quaternion.clone().invert())
   elbow.sub(hand.position).applyQuaternion(hand.quaternion.clone().invert()).divide(hand.scale).sub(cuff.position)
   cuff.scale.y=clamp(elbow.length()/.468,.821,2.6)
   cuff.quaternion.setFromUnitVectors(up,elbow.normalize())
   shadow.position.x=px+.013;shadow.position.z=pz+.037;shadow.material.opacity=.662*u
   mount.visible=u>.011;shadow.visible=mount.visible
 }
}

function closeReading(a,parent,t){
 const face=groupAt(parent),W=pressWidth,D=pressDepth
 const stage=inkPlate(face,0,.066,0,W,D,pairSheet,2560,1484)
 stage.material.color.setHex(0xdfdedc)
 const magnify=makeReader(face,stage.material.map)
 let lock=null,open=false,laid=-99,touch=-99,fold=false,tipped=null,lastCall=-100
 bit(face,vessel([[0,0],[.027,0],[.034,.005],[.037,.018],[.028,.022],[.01,.03],[0,.035]],46),
   0x84502a,-.911,.069,.503,1,1,1,{metalness:.381,roughness:.316})
 // A sewn tab at the outer corner to lift the two clippings together.
 const pull=groupAt(parent,.882,.074,.52)
 inkPlate(pull,0,0,0,.139,.186,(g,w,h)=>{
    g.fillStyle='#713225';g.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=3){
       g.fillStyle=i>20&&i<w-20?'#ffffff13':'#d59855'
       g.fillRect(i,0,1.487,h)
    }
    fleck(g,w,h,515)
 },156,209)
 const tabs=specimens.map(p=>{
    const flag=groupAt(face,p.x-p.w/2-.012,.07,p.z+p.d*(p.enos[1]-.5))
    bit(flag,cube,0xa74c33,0,0,0,.061,.002,.03)
    threadLine(flag,-.008,.002,.004,.016,.002,.004,.0018,0xf6c37b)
    return flag
 })
 function reveal(){
    if(open)return
    fold=false;open=true
    laid=time
    rustle(1720,.31,.22)
    document.body.classList.add('twoNotices')
 }
 function putBack(){
    lock=null;fold=false;open=false
    document.body.classList.remove('twoNotices')
    face.visible=false
 }
 function inspecting(){
    return t.stage===2&&t.seen===3
 }
 function mark(side){
    lock={side,at:a.hand.clone()}
    const id=side?'glassNew':'glassOld'
    if(t.stage!==2||t.names&(1<<side)){
       converse(id)
       if(t.stage===2)converse(side?'glassBefore':'glassAfter')
       return
    }
    t.names=(t.names||0)|(1<<side)
    a.feel(464);saveWalk(true)
    // Never cut across a reading if Boston moves to the other clipping
    // before the binder has finished the surname.
    if(t.names===3){
       queue=queue.filter(w=>!['glassOnce','glassBefore','glassAfter','glassReturn'].includes(w))
       t.stage=3
       remember('news')
       converse(id,'glassWhich','glassNo','glassAsk',...namesAtLanding(),'sheetWharf')
       saveWalk(true)
    }else converse(id,'glassOnce')
 }
 function inspect(p){
    const side=p.x>0?1:0
    const end=specimens[side]
    const u=(p.x-end.x)/end.w+.5,v=(p.z-end.z)/end.d+.5
    lock=null;touch=time
    if(abs(v-end.enos[1])<(side?.061:.089)&&abs(u-end.enos[0])<(side?.288:.319)){
       mark(side)
       return
    }
    // The gaoler's qualification is absent from the earlier notice.
    // Let someone who is curious compare the actual words in any order.
    const claim=side?(v>.696&&v<.776||v>.651&&v<.707&&u>.774):
       (v>.452&&v<.577||v>.37&&v<.477&&u>.84)
    if(claim){
       if(side&&!t.qualification){
          t.qualification=true
          converse('glassMaster2','glassWait','glassAny','glassWhy')
          saveWalk(true)
       }else converse(side?'glassMaster2':'glassMaster')
       return
    }
    if(time-lastCall<.327)return
    lastCall=time
    let what=v<0||v>1?(side?'glassAfter':'glassBefore'):v>.855?'glassTail':
      v>(side?.76:.582)?'glassThreat':side&&v>.588?'glassShip':
      v>(side?.241:.18)?'glassClose':'glassHead'
    const help=inspecting()
    if(help){
       t.looks=(t.looks||0)+1
       if(t.looks%3===0)what=(t.names&1)?'glassAfter':'glassBefore'
    }else if(!['glassShip','glassThreat'].includes(what))return
    if(!listening()||queue.length<1)converse(what)
 }
 function foldUp(){
    if(open){putBack();rustle(2030,.38,.167)}
    else if(inspecting()||t.names===3)reveal()
 }
 a.area('compare',0,.066,0,W*.493,D*.487,inspect,()=>open&&time-laid>.43)
 a.part('ribbon',pull,.098,foldUp,()=>t.names===3&&!fold).hit=(u,v)=>abs(u)<.081&&abs(v)<.097?0:8
 const eye=()=>a.board.position
 a.camera=()=>{
    const u=smooth((time-laid)/.721)*(open?1:0)
    const where=eye()
    const d=tableScale(a,1.44+(.137*u))
    const close=1.086*d
    C.position.set(where.x,where.y+1.328*d+u*(close-1.328*d),where.z+(.517*d+.025)*(1-u)+.043*u)
    C.rotation.set(-1.206-u*.338,0,0);C.updateMatrixWorld(true)
 }
 // Return an ordinary view of the paper every time someone comes back.
 // If they left mid-comparison their marker and the current task survive.
 function start(){
    putBack();tipped=null
    if(inspecting()){reveal();converse('glassReturn')}
 }
 function setOut(){
    fold=true;tipped=null
    t.names=0
    converse('glassFold','glassHere','glassMan','glassTake')
    saveWalk(true)
 }
 function page(dt){
    if(fold&&(voiceId?.toString().startsWith('glass')||!listening())){
       reveal()
    }
    face.visible=open
    pull.visible=t.names===3&&!fold
    if(!open)return
    const moment=time-laid,age=time-touch
    const arrive=prefs.still?1:smooth(moment/.575)
    face.position.x=-(1-arrive)*1.123
    face.position.y=.073*sin(PI*arrive)
    face.rotation.y=.179*(1-arrive)
    const press=age>=.57?0:Math.sin(age*PI/.57)**2
    if(lock&&lock.at.distanceTo(a.hand)>.026)lock=null
    const focus=lock?smooth(age/.229):0
    magnify(a,press,prefs.still?1:smooth((moment-.4)/.57),lock,focus)
    tabs.forEach((flag,i)=>flag.visible=(t.names&(1<<i))!==0)
    if(inspecting()&&moment>18.6&&!listening()&&time-(tipped??-99)>21.6){
       tipped=time;converse((t.names&1)?'glassAfter':'glassBefore')
    }
 }
 return {
    start,page,setOut,putBack,open:()=>open||fold,inspecting,foldUp,
    hint:()=>inspecting()?[(t.names&1)?'':'October is on the left. Look halfway along the fourth line. ',
             (t.names&2)?'':'In November, look just below Jack’s claret jacket.'].join('').trim():optionalCopy('news'),
    status:()=>inspecting()?'Find Enos in both notices':open?'C   ·   Turn back the page':''
 }
}
