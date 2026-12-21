// One Salt Glaze jar seen at arm's length. Orange peel, dark flecks,
// cobalt bleed and a potter's thumb under a handle. The impression is
// invented. It is not a tracing of anyone's fingerprint.
function clayAndSalt(jar){
 const coat=jar.children[0]
 const dye=painted((g,w,h)=>{
   g.drawImage(firedClayMap.image,0,0,w,h)
   const glow=g.createLinearGradient(0,0,0,h)
   for(let [u,col]of [[0,'#91510c88'],[.17,'#e3d0ae28'],[.46,'#eef7ff13'],[.68,'#9f713338'],[1,'#3d1f09aa']])glow.addColorStop(u,col)
   g.fillStyle=glow;g.fillRect(0,0,w,h)
   for(let j=0;j<7173;j++){
     let r=Math.pow(rand(),4)*1.7+.063
     g.fillStyle=j%11?'#41200263':'#31160495'
     g.beginPath();g.arc(w*rand(),h*rand(),r,0,tau);g.fill()
   }
   // A glaze pool under the left ear and the fine arcs of a thumb.
   g.save();g.translate(w*(1-1.228/tau),h*(1-.257/.491));g.rotate(.34)
   const press=g.createRadialGradient(0,0,0,5,-6,41)
   press.addColorStop(0,'#381c033d');press.addColorStop(.653,'#6f30072e')
   press.addColorStop(.791,'#fbca7f82');press.addColorStop(1,'#f9efd500')
   g.scale(.781,1.19);g.fillStyle=press;g.fillRect(-49,-57,90,119)
   for(let i=1;i<=8;i++){
      g.strokeStyle=i%3?'#5d2e0be9':'#682f0bcd'
      g.lineWidth=1.633+.381*sin(i*4)
      g.beginPath();g.ellipse(0,0,i*3.744,i*4.275,.236,-.54,PI+.747+1.381*sin(i*.21));g.stroke()
   }
   g.restore()
 },2048,1098)
 const grain=painted((g,w,h)=>{
   g.fillStyle='#908a81';g.fillRect(0,0,w,h)
   for(let i=0;i<12743;i++){
      let u=w*rand(),v=h*rand(),r=1.07+2.076*rand()
      g.fillStyle='#e9e3d477';g.beginPath();g.arc(u,v,r,0,tau);g.fill()
      g.fillStyle='#302c2084';g.beginPath();g.arc(u+.64,v+.493,r*.841,0,tau);g.fill()
   }
   fleck(g,w,h,26823)
 },689,442)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2.27,1.46)
 const mat=coat.material
 mat.map=dye;mat.bumpMap=grain;mat.roughness=.271;mat.bumpScale=.00091
 const lathe=handThrown.flatMap((p,k)=>!k||k>10?[p]:[.2,.4,.6,.8,1].map(q=>p.map((m,i)=>m*q+handThrown[k-1][i]*(1-q))))
 const geo=vessel(lathe,137)
 const {position:p,uv}=geo.attributes
 for(let i=0;i<p.count;i++){
    let x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(x,z)
    const dent=smooth(1-hypot((a+1.228)*6.01,(y-.257)*22.138))
    const d=1+.0035*sin(a*3+.31)*sin(y*11)-.031*dent+.0014*sin(y*281)
    p.setXYZ(i,x*d,y+.00144*sin(a*4+y*.71),z*d)
    uv.setY(i,y/.491)
 }
 geo.computeVertexNormals()
 coat.geometry=geo
}
const glazeSeed=seed
clayAndSalt(locals.maggie.daily.jar)
seed=glazeSeed
function touchCobalt(a,f,g){
 let twist=0,clicked=false,point=0,over=0,finger=0,donor=false
 a.focus=[0,1.065,.486,.438,.361]
 a.hint='Hold E or the mouse on the blue scroll. Draw it sideways. Look by the handle. Space steps back.'
 const locate=(theta,y=.246)=>localPoint(f.jar,.238*sin(theta),y,.238*cos(theta))
 a.spots=()=>[[-1,locate(-.434),.263],[1,locate(.434),.263],...(twist>.52?[[2,locate(-1.228,.257),.17]]:[])]
 a.begin=()=>a.tell(journey.seen.delta?'potMark2':'potHeavy',...(journey.seen.delta?[]:['potFinger']))
 function read(){
   if(!donor&&!journey.seen.printFound){
      donor=true;journey.seen.printFound=true
      a.tell(...(recentlySaid('potMark2')?[]:['potMark2']),'potAunt','potWish')
   }
 }
 a.choose=k=>{
   if(k===2){read();return}
   if(a.grip)return
   a.grip={start:a.hand.x,base:twist,k}
   point=k
   if(!clicked)rustle(1926,.181,.137)
   clicked=true
 }
 a.advance=dt=>{
   const held=(holding||keys.KeyE)&&!a.back
   if(a.grip&&!held)a.grip=null
   if(a.grip){
      const m=a.grip
      twist=clamp(m.base+(a.hand.x-m.start)*C.aspect*1.518,-.922,.971)
      over+=dt
      if(!journey.seen.delta&&over>.457){
        journey.seen.delta=true
        a.tell('potSalt','potKiln')
      }
      if(!a.said&&over>2.715&&!donor&&!recentlySaid('potMark2')){
         a.said=true;a.tell('potMark2')
      }
   }
   if(twist>.739&&journey.seen.delta)read()
   f.turn=twist*a.weight;f.task(false,dt,1.28)
   finger+=((a.grip?1:0)-finger)*clamp(dt*12.4)
   const w=point*.434+.112*sin(over*7.154),h=.254+.029*sin(over*8.45)
   fingertipsAt(a,locate(w,h),point<0,finger*a.weight,.162)
 }
 a.finish=()=>{f.turn=0}
}
offerAt('maggie',[0,-.055,.137],.273,touchCobalt)

// A miller's palmful. Turn dry grain under a thumb and let the chaff
// separate in the breeze. No task list or inventory entry for the gesture.
function makeMeal(){
 const hull=groupAt(S),parts=[]
 const coat=[0xdfac59,0xd7b36d,0xb87932,0xffe1a4].map(color=>new T.MeshStandardMaterial({color,map:fruitBump,roughness:.868}))
 for(let i=0;i<38;i++){
   let whole=bit(hull,knobShape,coat[i%4],0,0,0,.0027,.0051,.00214)
   const chaff=bit(hull,rock,coat[3],0,0,0,.0027,.0022,.0042)
   for(const o of [whole,chaff])o.castShadow=false
   parts.push({whole,chaff,k:i})
 }
 hull.visible=false
 return {hull,parts}
}
const littleMill=makeMeal()
function rubSamples(a,f,g){
 const {hull,parts}=littleMill
 let passage=0,swipe=0,pressure=0,last=0,picked=false,slip=0
 const pot=()=>localPoint(f.goods,0,.117,.183)
 a.focus=[-.115,1.187,.527,.434,.463]
 a.hint='Hold E or the mouse on the grain. Rub left and right. Space sets it down.'
 a.spots=()=>[[0,pot(),.426]]
 a.begin=()=>{a.tell(journey.seen.scoop?'grHens':'grRub');hull.visible=false}
 a.finish=()=>{hull.visible=false}
 a.choose=()=>{
    if(!a.grip&&!picked){
       a.grip=true
       rustle(1652,.173,.096)
       last=a.hand.x
    }
 }
 a.advance=dt=>{
    if(a.grip&&!picked&&!(keys.KeyE||holding))a.grip=false
    if(!a.grip&&!picked&&pressure<.001)return
    pressure=clamp(pressure+(a.grip?1:-1)*dt*3.65)
    if(pressure>=1&&!picked){
       picked=true;hull.visible=true
       cue('creak',.026,-.315,2.11)
    }
    if(picked){
       let dx=(a.hand.x-last)*C.aspect
       passage=clamp(passage+dt*2.118)
       if(passage>.74&&!a.loose){
         swipe=clamp(swipe+abs(dx)*.732)
         if(abs(dx)>.004&&time>(a.remember||0)){
            a.remember=time+.122
            rustle(1871+731*swipe,.161,.061,.013)
         }
         if(!keys.KeyE&&!holding||swipe>=.983){
            a.loose=true;a.grip=false
            if(swipe>.549&&!journey.seen.scoop){
               journey.seen.scoop=true
               a.tell('grPalm','grHard')
            }
            rustle(3154,.314,.118)
         }
       }
       if(a.loose){
          slip=clamp(slip+dt*1.31)
          if(slip>=1)a.putBack()
       }
    }
    last=a.hand.x
    const center=pot().lerp(fromEyes(.018,-.073,-.267),smooth(passage))
    const turn=clamp(a.hand.x*C.aspect,-.357,.472)
    center.x+=sin(time*3.13)*.0023*passage
    const roll=C.quaternion.clone()
    const w=pressure*a.weight
    fingertipsAt(a,center.clone().add(new V(.009+.012*turn*passage,.011*passage,.002).applyQuaternion(roll)),false,w,.213*swipe)
    fingertipsAt(a,center.clone().add(new V(-.013,-.005,.003).applyQuaternion(roll)),true,w*smooth(passage*2.18),-.095-.231*swipe)
    for(const {whole,chaff,k} of parts){
       const a=k*2.4,r=Math.sqrt(k/39)*.017
       const t=clamp((slip+(k<23?swipe*.74:0)-k*.016)*1.964)
       const m=new V(cos(a)*r+turn*.008+.13*sin(a)*t,sin(a*6.41)*.007+.013*t-.52*t*t,
          sin(a)*r-.044+(1-passage)*.042-.071*t).applyQuaternion(roll).add(center)
       whole.position.copy(m)
       whole.rotation.set(a+t*9.91,k+t*12.392,k*2+swipe)
       chaff.visible=swipe>.124&&t>0
       if(chaff.visible){
          chaff.position.copy(m).add(new V(-.053*t,.173*t,.036*t*sin(a)).applyQuaternion(roll))
          chaff.rotation.set(t*9.717,k*2.7+t*14.622,k+t*6.911)
       }
    }
 }
}
offerAt('hugh',[0,.086,.166],.233,rubSamples)
