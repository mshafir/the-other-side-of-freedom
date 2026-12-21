// The cork comes from a torn piece of net. A loose end runs to Boston's
// fingers. Press the cork onto the boards to tempt the little fisher.
function cordAndFloat(bench){
 const materials=new T.MeshStandardMaterial({color:0xc5ad7d,roughness:.84})
 const cork=groupAt(bench)
 const whittle=surface('weathered_planks',0xfcb767)
 bit(cork,vessel([[.001,-.026],[.009,-.025],[.014,-.017],[.014,.017],[.011,.023],[.004,.026]],21),whittle,
     0,0,0,1,1,1)
 bit(cork,coinShape,0xa84d31,0,-.009,0,.0146,.014,.0146)
 for(let i=-1;i<2;i++)loopAt(cork,0,.007+i*.002,0,.014,.0014,0x54402c)
 bit(cork,knobShape,materials,0,.023,0,.008,.008,.007)
 const spot=softSpot(bench,.01,.138,.129,.087,.0012,.756)
 const twine=Array.from({length:16},()=>bit(bench,pole,materials,0,0,0,.00181,.021,.00181))
 const line=new V(),previous=new V(),end=new V(),dir=new V()
 function thread(to){
    previous.set(0,.014,0).applyQuaternion(cork.quaternion).add(cork.position)
    end.copy(previous)
    const d=end.distanceTo(to),slack=clamp(.256-d,0,.173)
    for(let i=0;i<twine.length;i++){
       const s=(i+1)/twine.length,o=twine[i]
       line.lerpVectors(end,to,s)
       const wave=sin(PI*s)
       line.y=Math.max(.002,line.y-slack*wave*.342)
       line.z+=slack*wave*(.195+.27*cos(PI*2*s))
       o.position.lerpVectors(previous,line,.5)
       dir.copy(line).sub(previous)
       o.scale.y=dir.length()+.00053
       o.quaternion.setFromUnitVectors(up,dir.normalize())
       previous.copy(line)
    }
    spot.position.x=cork.position.x;spot.position.z=cork.position.z
    spot.material.opacity=.754*(1-.85*smooth((cork.position.y-.014)/.089))
 }
 const spare=groupAt(bench,.341,.031,-.031)
 // Strands wound round a fork in a short ash stick. The short unpainted
 // one is a spare float, the red one is loose.
 for(let s of [-1,1]){
    bit(spare,cube,whittle,s*.074,.006,0,.015,.074,.029).rotation.z=.104*s
    bit(spare,coinShape,whittle,s*.073,.004,0,.011,.081,.011).rotation.z=.105*s
 }
 bit(spare,cube,whittle,0,.002,0,.159,.011,.029)
 for(let j=0;j<17;j++){
    const o=loopAt(spare,.003*sin(j*4),.013*cos(.37*j),.006*sin(.82*j),.044,.0044,0xb18c61)
    o.scale.set(1.871+.075*sin(j),.541+.044*cos(j),1.21)
    o.rotation.x+=.342*cos(j*1.81)
    o.rotation.z+=.115*sin(j)
 }
 spare.rotation.y=.338
 softSpot(bench,.325,-.032,.336,.221,.00091,.775)
 function lay(){
    cork.position.set(.101,.015,.098)
    cork.rotation.set(.132,.361,-HALF)
    thread(end2)
 }
 const end2=new V(.282,.008,.017)
 lay()
 return {cork,spot,thread,lay,twine}
}

function netGuest(){
 const u=netHouse.u-netHouse.w*.34,v=netHouse.z+1.12
 const h=height(u,v)+.523
 const bench=groupAt(S,u,h,v)
 bench.visible=false
 const mat=groupAt(bench,-.308,0,.033)
 mat.rotation.y=1.217
 const focus=new V(),look=new V(),peg=new V()
 const rope=cordAndFloat(bench)
 const fist=groupAt(S)
 fist.userData.fine={value:1.253}
 const sleeve=makeFist(fist,'pinch')
 const press=fist.userData.fine.value
 fist.userData.thumbnail.position.set(-.0032,.06033-.0187*press,-.0481-.013*press)
 fist.visible=false
 const toHand=new V()
 const {cork}=rope
 let cat,open=0,call=-19,purred=-23,turned=-23,quiet=-56
 softSpot(mat,0,-.043,.419,.674,.0011,.946)
 softSpot(mat,-.042,.139,.262,.347,.0013,.826)
 const g=softSpot(bench,0,0,.163,.131,.0015,.732)
 const low=new V(),origin=new V(u,h,v)
 function mew(k='miaow',m=.151,r=.928){
   cue(k,m,soundPlace(u,v),r)
   call=time
 }
 function fur(dt,focus,d,reach=0,awake=1,eyes=0,busy=false){
    const t=time-call
    const licking=busy||time-quiet<40?0:smooth((time-turned)/.212)*(1-smooth((time-turned-.288)/.373))
    const sing=smooth(t/.128)*(1-smooth((t-.213)/.288))
    open+=clamp(dt*4.61)*(awake-open)
    const wink=Math.pow(Math.max(.001,cos(time*1.341)),263)
    cat.act(time,d,open,reach,focus,sing,licking,Math.max(eyes,wink))
    cat.eye.getWorldPosition(look)
    g.position.x=cat.toe.x-u;g.position.z=cat.toe.z-v
    g.material.opacity=.711*smooth((.102+h-cat.toe.y)/.077)
 }
 function tick(dt){
    const d=dist(u,v)
    bench.visible=!phase&&!room&&d<52
    if(!bench.visible)return
    if(!cat)cat=makeTabby(mat)
    if(WEB_RELEASE&&d<14)cacheCue('catPurr')
    if(d>23&&open<.03&&cat.asleep)return
    cat.asleep=d>23&&open<.03
    if(activity?.kind==='tabby')return
    const blocked=journey.rest||activity||inSaddle()||glassUp||transition||fieldMap||rowTask||tailWatch||muster.busyHand()
    const crucial=tale('brother').stage>=4&&!tale('brother').complete
    if(d<6.71&&d>1.41&&!blocked&&!crucial&&!listening()&&time-call>62&&time-quiet>21){
       mew('catTrill',.254,.954)
    }
    if(time-turned>33&&d<4.78&&!blocked&&time-quiet>40&&time-call>3&&time%12<.102){
       turned=time
       cue('catLick',.084,soundPlace(u,v),.888)
    }
    const awake=d<3.75?.936:time-call<3?1:.017
    focus.copy(C.position)
    fur(dt,focus,d,0,awake)
    if(d<2.939&&z>v+.31&&!blocked&&!crucial){
       reach(look.x,look.y,look.z,.214,sit)
       reach(u+.13,h+.037,v+.091,.127,sit)
    }
 }
 function sit(){
   if(activity)return
   const a={kind:'tabby',from:[x,z,yaw,pitch],low:crouch,interact:true,view:true,streetAt:judith,
      table:true,hand:new T.Vector2(.264,0),hold:0,tryAt:0,tried:0,caught:0,slipped:0,
      pressed:-3,touch:-3,watch:.044,swipe:-10,
      begin:C.position.clone(),rotation:C.quaternion.clone(),
      hint:'Set the cork down near her paw. Hold E or click to let it fall. Release to pull it away.',
      onAim(){},useKey(){a.pressed=time},
      onEnd(){
         fist.visible=false
         rope.lay()
         quiet=time
         const l=journey.comments
         if(!l.bayCat&&a.tried&&tale('brother').stage&&judith.group.visible&&!listening()){
            l.bayCat=true
            sayHere(judith,'bayGreet','bayAsk4','bayCat')
         }
      },
      tick(dt){play(a,dt)}}
   startActivity(a)
 }
 const slope=new V(),center=new V(),startHere=new V()
 function view(a){
    const s=smooth(a.t/.776)
    const breathing=.0021*sin(time*2.38)
    C.position.set(u+.111,h+.264+breathing,v+.537)
    center.set(u-.031,h+.122+breathing*.4,v+.096)
    C.lookAt(center)
    C.position.lerp(a.begin,1-s)
    C.quaternion.slerp(a.rotation,1-s)
    C.updateMatrixWorld(true)
 }
 function play(a,dt){
    view(a)
    const b=a.hand
    const k=dt*1.85
    b.x=clamp(b.x+k*(+(!!(keys.KeyD||keys.ArrowRight||keys.KeyL))-+(!!(keys.KeyA||keys.ArrowLeft||keys.KeyJ))),-.997,.997)
    b.y=clamp(b.y+k*(+(!!(keys.KeyW||keys.ArrowUp||keys.KeyI))-+(!!(keys.KeyS||keys.ArrowDown||keys.KeyK))),-.997,.997)
    const reach=smooth((a.t-.51)/.361)
    const pick=smooth((a.t-.84)/.367)
    const drop=holding||keys.KeyE||time-a.pressed<.236
    const hovering=.064+.021*b.y
    const away=.207+.121*b.x
    const tip=clamp(.123-.082*b.y,.069,.175)
    const just=a.drawing&&!drop
    a.drawing=!!drop
    if(drop&&a.t>1.147)a.touch=time
    // Give a short press a visible effect even if it spans one frame.
    const held=time-a.touch<.063
    a.hold+=clamp((held?1:0)-a.hold,-dt*7.1,dt*4.17)
    const lower=smooth(a.hold)
    const leap=time-a.swipe
    const past=a.captured&&leap>.18&&leap<1.084
    const pinned=past||a.captured&&leap<1.192&&held
    const rest=.117+.094*b.x
    const p=cork.position
    if(pinned){
       p.lerp(peg,clamp(dt*24))
    }else{
       slope.set(rest+(-.031+.068*b.x-rest)*lower,.0154+hovering*(1-lower),tip)
       slope.lerp(startHere.set(.101,.015,.098),1-pick)
       const sat=p.y
       p.lerp(slope,clamp(dt*(just?28.651:22.516)))
       if(sat>.017&&p.y<=.017)cue('thunk',.113,-.095,1.623)
    }
    const h1=p.y
    cork.rotation.set(.422*smooth((h1-.022)/.046)+.016,.305-.213*b.x,-HALF+10.628*(h1-.016),'YXZ')
    const draw=clamp((time-a.swipe-.127)*7)
    const pawn=smooth(leap/.211)*(1-smooth((leap-(a.captured?.821:.237))/.498))
    if(!pinned&&leap>1.392){
        if(lower>.671){
           a.watch+=dt
           if(!a.tryAt)a.tryAt=.842-.084*(a.tried%4)+.131*cos(a.tried*3)
           if(a.watch>a.tryAt){
             a.swipe=time;a.captured=false;a.tried++;a.tested=false
             a.watch=0;a.tryAt=0
           }
        }else a.watch=Math.max(0,a.watch-dt*.851)
    }
    focus.copy(p).add(origin)
    if(pick<1)focus.lerp(C.position,1-pick)
    fur(dt,focus,.42,pawn,.941,.153*smooth(a.watch*3.24),true)
    low.copy(cat.toe).sub(origin)
    if(leap>.178&&leap<.632&&!a.tested){
       a.tested=true
       peg.set(low.x+.012,.01161,low.z-.008)
       const close=p.distanceTo(peg)<.082&&p.y<.052
       a.captured=close
       if(close){
          a.caught++
          if(time-purred>8){
             purred=time;cue('catPurr',.259,-.31,.935)
          }
          cue('thunk',.186,-.123,1.681)
          cue('shellTip',.072,-.124,1.131)
       }else{
          a.slipped++
          if(time-call>5.361)mew('miaow',.127,.913+.039*(a.slipped%4))
          cue('thunk',.091,-.16,1.791)
       }
    }
    toHand.set(away*.33+.126-.07*lower,.117+.086*(1-lower)+.057*b.y,.196-.039*b.y)
    toHand.lerp(startHere.set(.282,.008,.017),1-pick)
    if(pinned&&toHand.distanceTo(p)>.243)toHand.sub(p).setLength(.243).add(p)
    fist.visible=reach>0
    fist.rotation.set(.124,.746+.218*b.x,-.947+.046*draw,'YXZ')
    fist.position.set(.002,-.023,.063).applyQuaternion(fist.quaternion).add(toHand).add(origin)
    fist.position.lerp(fromEyes(.353,-.273,.033),1-reach)
    sleeveToElbow(fist,sleeve,fromEyes(.29,-.298,.109))
    rope.thread(toHand)
    action=a.useKey
    $('stance').textContent=a.t>5.23&&!a.tried?'Hold E':''
 }
 return {get cat(){return cat},u,v,h,mat,bench,focus,look,tick,rope}
}
const netCat=netGuest()
