// Street footing. The standing scans differ considerably in stance and in
// how far forward each foot starts. Measure once before making the coarser
// meshes. The same rest joints drive every level of detail and the sun pass.
const standingLegs=new Map()
// Last clear ring of stocking below each hem, measured from the sole.
const lowerHem={maggie:.144,inn:.153,laundry:.104,baker:.103,market:.122,
   dyer:.099,judith:.12,kitty:.127,seam:.112,shepherd:.109,mercy:.092,chandler:.099,welcome:.094}
const longCoats=new Set(['watch','clerk','gaoler','sailor','officer','doyle'])
// Label complete shoes, including heels on the other side of the
// centre plane. A coat or apron at the knee is a separate piece.
function shoePieces(g){
 if(g.attributes.bootF)return g.attributes.bootF
 const p=g.attributes.position,n=p.count
 const ids=weldedVertices(g,i=>p.getY(i)<.308)
 const region=connectedVertices(g,ids),soles=new Map()
 for(let i=0;i<n;i++)if(p.getY(i)<.022){
    const tag=region[i]
    soles.set(tag,(soles.get(tag)||0)+p.getZ(i))
 }
 const weights=new Uint8Array(n)
 for(let i=0;i<n;i++){
    const a=soles.get(region[i])
    weights[i]=a===undefined?127:a<0?0:255
 }
 g.setAttribute('bootF',new T.BufferAttribute(weights,1,true))
 return g.attributes.bootF
}
// The long axis of each sole can point well away from the path.
// Keep some of the turn out while narrowing a wide standing stance.
function walkInShoe(p,boot,sign,joint){
 let sx=0,sz=0,xx=0,zz=0,xz=0,n=0
 for(let i=0;i<p.count;i++)if(p.getY(i)<.033&&boot.getX(i)===(sign>0?1:0)){
    const x=p.getX(i),z=p.getZ(i)
    sx+=x;sz+=z;xx+=x*x;zz+=z*z;xz+=x*z;n++
 }
 const angle=n>6?.5*Math.atan2(2*(xz-sx*sz/n),xx-zz-(sx*sx-sz*sz)/n):0
 const heading=clamp(clamp(sign*angle,.068,.191)*sign-angle,-.467,.467)
 const {ankle}=joint
 joint.angle=angle
 joint.roll=new T.Vector4(ankle.x,ankle.z,cos(heading),sin(heading))
 joint.heel=.036;joint.toe=.061
 for(let i=0;i<p.count;i++)if(p.getY(i)<.021&&boot.getX(i)===(sign>0?1:0)){
    const d=cos(heading)*(p.getX(i)-ankle.x)-sin(heading)*(p.getZ(i)-ankle.z)
    joint.heel=Math.max(joint.heel,-d);joint.toe=Math.max(joint.toe,d)
 }
 joint.heel=Math.min(.073,joint.heel);joint.toe=Math.min(.118,joint.toe)
}
function measureLegs(geometry,name){
 if(standingLegs.has(name)||!faceMeasures[name]||['guest','captive','registrar','agnes'].includes(name))return
 const p=geometry.attributes.position
 const boot=lowerHem[name]?null:shoePieces(geometry)
 const sides=[-1,1].map(side=>{
    const joint=(y,h=0.017)=>{
       let sx=[],sz=[]
       for(let i=0;i<p.count;i++)if(abs(p.getY(i)-y)<h&&(boot?boot.getX(i)===(side>0?1:0):side*p.getZ(i)>.009)){
          sx.push(p.getX(i));sz.push(p.getZ(i))
       }
       if(!sx.length)return {x:0,z:side*.067}
       const mid=s=>s.sort((a,b)=>a-b)[s.length>>1]
       return {x:mid(sx),z:mid(sz)}
    }
    const ankle=joint(.067,.019),knee=joint(.255,.016)
    // A few skirts and a long apron cross this slice at the back.
    knee.x=clamp(knee.x,-.074,.067)
    ankle.x=clamp(ankle.x,-.077,.077)
    let heel=.044,toe=.073
    for(let i=0;i<p.count;i++)if(p.getY(i)<.016&&side*p.getZ(i)>.011){
       const d=p.getX(i)-ankle.x
       heel=Math.max(heel,-d)
       toe=Math.max(toe,d)
    }
    return {ankle,knee,heel:Math.min(.068,heel),toe:Math.min(.113,toe)}
 })
 if(boot)for(let i=0;i<2;i++)walkInShoe(p,boot,i?1:-1,sides[i])
 else separateStockings(geometry,name,sides)
 standingLegs.set(name,sides)
}
// xy approximates the front/back and up/down axes in normalized model
// space. A similarity transform sends the two rest joints to their targets.
function segmentFit(r,x,y,u,v,A,B,C,D){
 const a=u-x,b=v-y,c=C-A,d=D-B,det=1/(a*a+b*b)
 const f=(a*c+b*d)*det,g=(a*d-b*c)*det
 r.set(f,g,A-f*x+g*y,B-g*x-f*y)
}
function fitStep(name,h,apron,rate){
 const links=Array.from({length:6},()=>new T.Vector4(1,0,0,0))
 const width=new T.Vector2(),walk=new T.Vector4(0,0,0,0),joint={value:links}
 const ordinary=clamp((apron?.942:1)*PI/(h*rate),.291,.431)
 const lengthen=apron?.51:.736
 // Most walks are straight. For the person walking backwards with
 // Boston, or sidestepping around a barrow axle, measure displacement
 // along both horizontal axes of the body. One full period is two steps.
 const lane=new T.Vector4(0,0,0,0)
 let forward=1,across=0,asked=-100,along=1,sideways=0
 const sideStride=apron?.224:.247
 const paceLength=run=>ordinary*h+lengthen*run
 const rateAt=run=>PI/paceLength(run)
 function direct(dx,dz,face,dt,run=0){
    const d=hypot(dx,dz)
    if(d<.00003||dt<=0||d>.511)return 0
    along=clamp((sin(face)*dx+cos(face)*dz)/d,-1,1)
    sideways=clamp((sin(face)*dz-cos(face)*dx)/d,-1,1)
    const lateral=abs(sideways)
    const per=paceLength(run)*(1-lateral)+sideStride*lateral
    asked=time
    // A turn can swing the end of a long bench quickly. The bearer
    // takes a wide step, rather than racing legs under a steady chest.
    return Math.min(PI*d/per,dt*12.18)
 }
 const shins=apron?{value:[new T.Vector4(),new T.Vector4()]}:null
 // For steps to a tune the destination of each shoe is known. Use
 // it as a constraint for this frame, without changing the approximate
 // distance-driven cycle used to walk about the neighbourhood.
 let planted=null
 function plant(plan){planted=plan}
 let speed=0
 let amount=0,last=null,clock=0
 let roadY,lastGround=-Infinity,directionX=0,directionZ=0,roadX,roadZ,floorAt=0
 // The body transfers its weight over a step, while the leading shoe
 // lands at the new level. Look ahead only along a real, continuous
 // walk. On a new scene or after a time cut, use the actual ground.
 function floorHeight(g,dt,moving){
    const x=g.x,z=g.z,base=underfoot(x,z)
    const past=time-lastGround
    const dx=x-roadX,dz=z-roadZ,d=hypot(dx,dz)
    const continuous=past>=0&&past<.22&&d<.63
    let to=base
    if(moving&&continuous&&d>.001){
       const span=clamp(.192+d/Math.max(.012,dt)*.079,.184,.553)
       const ex=dx*span/d,ez=dz*span/d
       const high=underfoot(x+ex,z+ez),low=underfoot(x-ex,z-ez)
       to+=clamp(.205*(high+low-2*base),-.073,.073)
    }
    if(!continuous||abs(to-roadY)>.592)roadY=base
    else roadY+=clamp(to-roadY,-dt*1.685,dt*1.531)
    directionX=sin(g.yaw);directionZ=cos(g.yaw)
    floorAt=base
    roadX=x;roadZ=z;lastGround=time
    return roadY
 }
 const contacts=[{},{}]
 let yieldH=0
 function advance(phase,moving,run=0){
    const legs=standingLegs.get(name)
    if(!legs)return
    // A checkpoint or a practice start can put the clock behind the
    // previous stride. Do not leave the last street pose on screen.
    if(last!=null&&time<last){
       yieldH=amount=speed=across=0;forward=1
       lane.set(0,0,0,0)
       walk.set(0,0,0,0)
       last=null
    }
    const dt=last==null?.26:clamp(time-last,0,.219)
    last=time
    if(planted){
       spotSteps(planted,legs,walk,width,lane,links,shins)
       planted=null
       yieldH=amount=speed=across=0;forward=1
       return
    }
    if(moving<.002)moving=0
    if(!moving&&amount===0){
       if(walk.x)walk.set(0,0,0,0)
       yieldH=speed=across=0;forward=1;lane.set(0,0,0,0)
       return
    }
    if(moving){
       const rate=amount<.133?2:dt*8.41
       const guided=time===asked
       forward+=clamp((guided?along:1)-forward,-rate,rate)
       across+=clamp((guided?sideways:0)-across,-rate,rate)
    }
    if(moving)clock=phase
    const target=clamp(moving*1.29)
    amount+=clamp(target-amount,-dt*5.411,dt*7.497)
    if(amount<.001){amount=yieldH=0;walk.set(0,0,0,0);return}
    const heel=sin(clock),mid=cos(clock)
    // Both legs are longest at the change of support. The hips descend
    // there, then rise over the planted foot. Shoulder motion opposes it.
    speed+=clamp((moving?run:0)-speed,-dt*4.43,dt*6.723)
    const lateral=abs(across)
    const stride=(paceLength(speed)*(1-lateral)+sideStride*lateral)/h
    const shift=lateral>.00001||forward<.99
    // Keep the shoe moving back at the speed of the ground. At a run
    // the stance is shorter, with flight between opposite footfalls.
    const release=shift?.509:apron?.546-.309*speed:.587-.346*speed
    const flight=sin(2*clock-1.96+PI*.49)
    const walkHeight=-.0037-.0236*heel*heel+.0034*sin(2*clock+.458)
    const lift=1-smooth((abs(heel)-.103)/.846)
    const elevation=walkHeight+speed*(-.057+.021*flight-walkHeight)
       -lateral*.006*(1-.72*lift)
    const sway=-mid*(apron?.019:.016)*(1-.32*speed)
    const grade=lastGround===time&&moving
    let high=.465+elevation
    // First find both footprints. Each end of a sole can be on a
    // different part of the road. Measure the fall across the *sole*,
    // not across the body, and roll from a planted heel to a fixed toe.
    for(let i=0;i<2;i++){
       const leg=legs[i],s=i?1:-1,{ankle,knee,heel:heelLength,toe}=leg
       const site=contacts[i]
       let t=clock/tau+(i?-.25:.25)
       t-=Math.floor(t)
       const f=clamp((t-release)/(1-release))
       // In flight the shoe must already be sweeping back when the heel
       // touches down. Leave time for that change of direction.
       const swing=smooth((f-.042*speed)/(1-.105*speed))
       const travel=(shift?.512:apron?.482-.321*speed:.5-.335*speed)-2*t+2*swing
       const fore=(.169-.078*speed)*(1-smooth(t/.103)+smooth((t-.859)/.141))
       const push=apron?
          (.437+.355*speed)*smooth((t-.391+.234*speed)/.211)*(1-smooth((t-.59+.131*speed)/(.253+.091*speed))):
          (.588+.542*speed)*smooth((t-.391+.234*speed)/.238)*(1-smooth((t-.652+.173*speed)/(.241+.091*speed)))
       const lift=shift?(.157+.843*abs(forward))*(fore-push)*(forward<0?-.68:1):fore-push
       const wave=sin(PI*f)**2
       const ends=smooth(f/(apron?.104:.133))*smooth((1-f)/(apron?.109:.152))
       const away=wave+speed*ends*(apron?.287:.206)*(1-wave)
       const hipX=.019*heel*s*forward
       const out=(s*.474*lateral+travel*across)*stride
       const base=s*(apron?.038:.047)
       const target=travel*stride*forward
       let rake=0,front=0,back=0
       if(grade){
          const m=roadX-directionZ*(base+out)*h,n=roadZ+directionX*(base+out)*h
          const rear=(target-heelLength)*h,ball=(target+toe)*h
          back=clamp(underfoot(m+directionX*rear,n+directionZ*rear)-roadY,-.125,.28)/h
          front=clamp(underfoot(m+directionX*ball,n+directionZ*ball)-roadY,-.125,.28)/h
          rake=clamp((front-back)/(toe+heelLength),-.238,.238)
       }
       const angle=lift+rake
       const co=cos(angle),si=sin(angle)
       const toePivot=lift>0?-heelLength:toe
       const ground=Math.max(front-toe*si,back+heelLength*si)
       let ankleY=.047*co+ground+(.041+(apron?.033:.088)*speed)*away+(apron?.016:.052)*speed*sin(PI*clamp(f*1.63))**2
       if(grade)ankleY+=Math.max(0,(floorAt-roadY)/h-ground)*away
       const thigh=hypot(knee.x,.21),shin=hypot(ankle.x-knee.x,.208)
       const span=thigh+shin-.0018
       let wish=target+(1-co)*toePivot-.047*si-hipX
       if(apron&&speed>0){
          const room=wish<0?.091:.093
          const extra=Math.max(0,abs(wish)-room)
          const free=smooth((t-release-.046)/.161)*smooth((.908-t)/.191)
          wish-=Math.sign(wish)*free*speed*(extra-.051*Math.tanh(extra/.051))
       }
       // Make room in the pelvis before the heel lands. When walking
       // downhill a short shin might otherwise drag the shoe back by
       // several centimetres. Keep the unweighted shoe free to swing.
       const reach=Math.sqrt(Math.max(.006,span*span-wish*wish-out*out))
       const room=ankleY+reach-high
       const lower=room>.011?0:room<-.011?-room:(.011-room)**2/.044
       high-=Math.min(.046,lower)*(1-smooth(away*1.28))
       site.hipX=hipX;site.out=out;site.ankleY=ankleY
       site.thigh=thigh;site.shin=shin;site.span=span;site.wish=wish
       site.co=co;site.si=si
       width.setComponent(i,base-ankle.z+(.392*away-.057)*sway)
    }
    const drop=Math.min(.042,.465+elevation-high)
    yieldH+=clamp(drop-yieldH,-dt*.378,dt*.921)
    const hipY=.465+elevation-yieldH
    walk.set(amount,hipY-.465,sway,heel)
    for(let i=0;i<2;i++){
       const {ankle,knee}=legs[i]
       const {hipX,ankleY:height,out,span,wish,thigh,shin,si,co}=contacts[i]
       const rise=clamp(height-hipY,-Math.sqrt(Math.max(.003,span*span-out*out)),0)
       const b=shift?-hypot(out,rise):rise
       lane.setComponent(i*2,out)
       lane.setComponent(i*2+1,rise-b)
       const ankleY=hipY+b
       const limit=Math.sqrt(Math.max(.00001,span*span-b*b))
       const edge=Math.min(.007,limit*.24),gap=limit-abs(wish)
       const a=gap>edge?wish:Math.sign(wish)*(limit-edge*Math.exp(gap/edge-1))
       const ankleX=hipX+a
       const len=hypot(a,b)
       const along=(len*len+thigh*thigh-shin*shin)/(2*len)
       const bend=Math.sqrt(Math.max(0,thigh*thigh-along*along))
       const kx=hipX+(a*along-b*bend)/len,ky=hipY+(b*along+a*bend)/len
       if(apron)shins.value[i].set(ankleX,hipY+rise,kx,ky)
       const off=3*i
       segmentFit(links[off],0,.465,knee.x,.255,hipX,hipY,kx,ky)
       segmentFit(links[off+1],knee.x,.255,ankle.x,.047,kx,ky,ankleX,ankleY)
       links[off+2].set(co,si,ankleX-co*ankle.x+si*.047,ankleY-si*ankle.x-co*.047)
    }
 }
 function skinSteps(shader){
   Object.assign(shader.uniforms,{legF:joint,swayF:{value:walk},stanceWidth:{value:width},stepOutF:{value:lane}})
   if(apron){
      shader.uniforms.shinsF=shins
      const [front,back]=skirtCuts[name]||[.103,.103]
      shader.uniforms.skirtF={value:new V(front,back,lowerHem[name])}
   }
   if(!apron)shader.uniforms.lastF={value:standingLegs.get(name).map(q=>q.roll)}
   shader.vertexShader=(apron?'attribute float underHem;uniform vec4 shinsF[2];uniform vec3 skirtF;':'attribute float bootF;uniform vec4 lastF[2];')+`
     uniform vec4 legF[6],swayF,stepOutF;
     uniform vec2 stanceWidth;
     vec2 setFoot(vec2 p,vec4 m){
       return vec2(m.x*p.x-m.y*p.y,m.y*p.x+m.x*p.y)+m.zw;
     }
   `+shader.vertexShader
 }
 return {skinSteps,advance,walk,rateAt,floorHeight,sprint:()=>speed,direct,plant,links,width,lane}
}
// Clear width of the front and back panels at the calf. A few
// aprons hang considerably farther back than the centre of the shoe.
const skirtCuts={market:[.054,.125],baker:[.073,.17],kitty:[.083,.092],
 shepherd:[.096,.097],chandler:[.087,.1],maggie:[.102,.105],inn:[.117,.116],
 seam:[.115,.116],laundry:[.103,.112],mercy:[.109,.106],dyer:[.1,.102]}
function stepMovement(name,apron,braced){
 const coat=longCoats.has(name)
 return `
   float amt=min(1.,swayF.x);
   if(amt>.0001){
     vec3 inStep=position;
     ${apron?`
     float lr=mix(smoothstep(-.045,.045,position.z),step(.0,position.z),underHem);
     `:`
     float boot=(1.-smoothstep(.209,.308,position.y))*step(.27,abs(bootF-.5));
     float lr=mix(smoothstep(-.074,.074,position.z),bootF,boot);
     vec4 last=mix(lastF[0],lastF[1],lr);
     float flatness=boot*(1.-smoothstep(.054,.183,position.y));
     vec2 sole=position.xz-last.xy;
     inStep.xz+=flatness*(mat2(last.z,last.w,-last.w,last.z)*sole-sole);
     `}

     vec4 hipR=mix(legF[0],legF[3],lr);
     vec4 kneeR=mix(legF[1],legF[4],lr);
     vec4 shoeR=mix(legF[2],legF[5],lr);
     float toKnee=1.-smoothstep(.209,.303,position.y);
     float toHeel=1.-smoothstep(.049,.11,position.y);
     vec4 axisLeg=mix(mix(hipR,kneeR,toKnee),shoeR,toHeel);
     float follow=(1.-smoothstep(.36,.498,position.y))*(1.-sleeve);
     float bindS=${apron?'underHem':coat?'mix(1.-.842*smoothstep(.159,.369,position.y),1.,boot)':'1.'};
     vec2 upperPt=position.xy+vec2(0.,swayF.y);
     vec2 lowerPt=setFoot(inStep.xy,axisLeg);
     vec2 bodyPt=mix(upperPt,lowerPt,follow*bindS);
     float hang=1.-smoothstep(.018,.376,position.y);
     ${apron||coat?`
       // The advancing shin pushes the cloth ahead of it. Let the empty
       // side gather in folds without shearing the stocking at the hem.
       float followFold=hang*(1.-bindS);
       float easeOut=sign(position.x)*smoothstep(.017,.124,abs(position.x));
       float glide=lowerPt.x-position.x;
       ${apron?`
       float h=position.y;
       float centre=(skirtF.x-skirtF.y)*.5,width=(skirtF.x+skirtF.y)*.5;
       float dirF=clamp((position.x-centre)/width,-1.,1.);
       // Pin the fold to the shin at the height of the hem. Blend its
       // weight all the way to the waist. Sampling the ankle independently
       // at each row left a hard shelf in the cloth just above the shoe.
       float front=clamp(.5+.582*dirF,0.,1.), back=1.-front;
       vec2 leftBelow=shinsF[0].xy,rightBelow=shinsF[1].xy;
       vec2 leftTop=shinsF[0].zw,rightTop=shinsF[1].zw;
       float slack=1.-smoothstep(.116,.476,h);
       float floorY=.026+skirtF.z+swayF.y;
       float l=mix(leftBelow.x,leftTop.x,clamp((floorY-leftBelow.y)/max(.08,leftTop.y-leftBelow.y),0.,1.));
       float r=mix(rightBelow.x,rightTop.x,clamp((floorY-rightBelow.y)/max(.08,rightTop.y-rightBelow.y),0.,1.));
       // Keep a little more room over the toe on the longer dresses.
       float knee=max(leftTop.x,rightTop.x);
       float boot=1.-smoothstep(.086,.167,floorY);
       float tip=max(max(l,r)+.046+.036*boot,knee+.029);
       float trail=-min(leftBelow.x,rightBelow.x)+.072;
       float bulge=max(0.,tip-skirtF.x);
       float sweep=max(0.,trail-skirtF.y);
       float press=slack*(1.-bindS);
       // Give the panel nearest each leg more of the fold.
       float hemTurn=mix(leftBelow.x,rightBelow.x,lr)-.5*(leftBelow.x+rightBelow.x);
       float ripple=.173*(1.-abs(dirF))*(mix(l,r,lr)-.5*(l+r));
       float turned=smoothstep(.019,.132,abs(position.z));
       bulge*=1.+.21*turned*clamp(hemTurn*8.,-1.,.13);
       sweep*=1.-.21*turned*clamp(hemTurn*8.,-.18,1.);
       float curve=clamp(-swayF.z*5.+(h-.159)*31.,-3.891,6.689);
       ripple+=.004*sin(curve+9.23*position.z);
       bodyPt.x+=press*(front*bulge-back*sweep+ripple);
       bodyPt.y+=press*(.012+.25*bulge*front+.24*sweep*back+.003*strideBack);
       // Direct the top edge of the added stocking inside the hem.
       float inside=bindS*smoothstep(skirtF.z+.021,skirtF.z+.097,h);
       bodyPt.x=mix(bodyPt.x,centre+.45*mix(l,r,lr),inside*.64);
       `:`
       bodyPt.x+=followFold*(glide*.241+easeOut*(.016+.169*abs(glide)));
       bodyPt.y+=followFold*(.012+.017*strideBack+.025*abs(glide));
       `}
     `:''}
     vec2 roomF=mix(stepOutF.xy,stepOutF.zw,lr);
     float steer=clamp((.465+swayF.y-bodyPt.y)/.409,0.,1.);
     bodyPt.y+=roomF.y*steer*bindS;
     transformed.z+=roomF.x*steer*bindS*amt;
     ${apron?`
       // Let the hem follow the knee that opens space to that side.
       float swingF=mix(stepOutF.x,stepOutF.z,smoothstep(-.071,.071,position.z));
       transformed.z+=swingF*amt*(1.-bindS)*(1.-smoothstep(.084,.492,position.y));
     `:''}
     transformed.xy=mix(transformed.xy,bodyPt,amt);
     transformed.z+=amt*(inStep.z-position.z+mix(stanceWidth.x,stanceWidth.y,lr)*hang*bindS+swayF.z*(1.-.943*hang));
     // Turn in the ribcage. A carried object or a braced sleeve shortens
     // the turn so that neither wrist is pulled away from its handhold.
     float turnF=smoothstep(.416,.69,position.y)*(1.-smoothstep(.739,.906,position.y));
     float swivel=swayF.w*amt*turnF*${braced?'.034':'.115'};
     transformed.xz+=vec2(-position.z,position.x)*swivel;
     transformed.x+=amt*smoothstep(.44,.719,position.y)*.009;
     #if defined(STANDARD) && !defined(FLAT_SHADED)
       vec3 legN=transpose(mat3(modelViewMatrix))*vNormal;
       legN.xy=mix(legN.xy,setFoot(legN.xy,vec4(axisLeg.xy,0.,0.)),amt*follow*bindS);
       legN.xz+=vec2(-legN.z,legN.x)*swivel;
       vNormal=normalize(normalMatrix*legN);
     #endif
   }
   transformed.y+=smoothstep(.0,.46,position.y)*breath*.002;
 `
}
