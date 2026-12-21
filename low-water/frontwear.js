// Keep the trade in a character's hands as they cross the yard. All the
// working points are measured in the moving frame of the worker's chest.
const porchSeed=seed
function passingGoods(id,pose){
 const g=locals[id],f=g.daily
 const bundle=f.goods=groupAt(g.group),tmp=new V()
 let high=0,walk=0,gestureTime=0,last
 function hold(i,o,a,h,b,tip=.806,drop=-.281,side=.274){
    tmp.set(a,h,b).applyQuaternion(o.quaternion).add(o.position)
    g.gear.grip(i,tmp,1,tip,drop,side)
 }
 function one(i,a,h,b,tip=.767,drop=-.546,side=.121){
    g.gear.grip(i,tmp.set(a,h,b),1,tip,drop,side)
 }
 const task=pose(bundle,hold,one,g,f)
 bundle.traverse(o=>{if(o.isMesh)o.castShadow=false})
 f.task=(walking,dt,d)=>{
    walk+=((walking?1:0)-walk)*clamp(dt*7.6)
    const pause=!walking&&d<2.825&&!inSaddle()||g===activeFace
    const active=!walking&&(pause||f.focus>.3&&g.gaze<=time||f.look>3.7&&f.look<5.75)
    high+=((active?1:0)-high)*clamp(dt*4.6)
    if(d>=47){bundle.visible=false;return}
    bundle.visible=!f.borrow
    // Time can pass inside a shop while the outdoor pose is frozen.
    // Continue the gesture from the last displayed frame on the way out.
    gestureTime+=last==null?time:clamp(time-last,0,.074)
    last=time
    task(high,walk*(.5-.5*cos(g.step*2)),walk*sin(g.step),sin(gestureTime*2.18+g.z),d,gestureTime)
 }
}
function laidCord(parent,m,pts,t=.011,steps=36,closed=false){
 const path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)),closed)
 return bit(parent,new T.TubeGeometry(path,steps,t,7,closed),m,0,0,0,1,1,1)
}
function handCoil(group){
 const hemp=surface('rough_linen',0xbd9259),other=surface('rough_linen',0x98713e)
 const textureEnds=(part,r)=>{
    const uv=part.geometry.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,r*uv.getX(i),.75*uv.getY(i))
 }
 const line=[hemp,other]
 for(let j=0;j<6;j++){
    const points=[]
    const w=.109+.006*sin(j*1.93),u=.0135*(j-2.5)
    const h=.169+.009*cos(j*5.722)
    for(let i=0;i<22;i++){
       const t=tau*i/22
       points.push([w*sin(t)+.007*cos(t*2+j),h*(cos(t)-1)-.004*sin(t*3+j),u+.008*sin(t*2+j*.4)])
    }
    textureEnds(laidCord(group,line[j===1||j===5?1:0],points,.0093,82,true),3.667)
 }
 // Bind the long turns below the hand.
 for(let j=0;j<4;j++){
   const o=loopAt(group,0,-.072-j*.013,0,.103,.0076,0xb59260)
   o.scale.y=.485
   o.material=j===2?other:hemp
   textureEnds(o,2.167)
 }
 laidCord(group,hemp,[[.093,-.105,.027],[.061,-.113,.041],[.039,-.126,.056],[.024,-.116,.058]],.0096,46)
 return line.map(mat=>joinByMaterial(group,mat))
}
passingGoods('kitty',(p,hold,one,g,f)=>{
 f.turns=handCoil(p)
 return (q,b,s,w)=>{
   const lift=f.show??q
   p.position.set(.312-.212*lift,1.004+.234*lift+.019*b+.008*w,.276+.174*lift+.059*s)
   p.rotation.set(-.078-.046*w-.225*s,.52*(1-lift)+.051+.082*s,.066*w+.078*s)
   hold(0,p,.037,-.015,.008,.792,-.472,.485)
 }
})
passingGoods('maggie',(p,hold,one,g,f)=>{
 const jar=f.jar=stoneJar(p,0,-.211,0,firedClayMap,.67)
 jar.children[0].material.color.setHex(0xffebd4)
 jar.children.at(-1).visible=false
 return (q,b,s,w,d,now)=>{
    p.position.set(.006+.012*s,.953+.151*q+.023*b+.006*w,.284+.135*q)
    p.rotation.set(.021+.065*q+.038*s,(f.turn||0)+.043*sin(now*1.031),.024*w+.021*s)
    for(let i=0;i<2;i++)hold(i,p,(i?-1:1)*.167,.024,.01,.87,-.232,.497)
 }
})
passingGoods('elias',(p,hold,one,g,f)=>{
 const set=[1,0].map((k,i)=>{
   const o=groupAt(p)
   bit(o,appleShape,pipMat[k],0,0,0,.534,.534,.534)
   threadLine(o,0,.043,0,.011,.069,0,.004,0x412915)
   return o
 })
 f.samples=set
 return (q,b,s,w,d,now)=>{
   if(d>18&&f.given)f.given=0
   for(let i=0;i<2;i++){
      const side=i?-1:1,r=sin(now*2.03+2*i),up=q*(.835+.161*r)
      const o=set[i]
      o.position.set(side*(.318-.127*up),.959+.209*up+.026*b+.009*r,.295+.14*up+.107*s*side)
      o.rotation.set(.198*r,.133*w,.188*r)
      o.visible=f.taken!==i&&!(f.given&1<<i)
      if(o.visible)hold(i,o,side*.031,-.02,-.033,.925,.319,.238)
      else g.gear.grip(i,null,0)
   }
 }
})
passingGoods('daniel',(p,hold,one,g,f)=>{
 // Wood-backed brush with a leather hand loop.
 const board=surface('weathered_planks',0x985d32),leather=harnessHide(0x7f4c39)
 bit(p,smallWares,board,0,-.042,0,.127,.029,.207)
 const brown=[0x523923,0x754c26,0x40291b].map(color=>new T.MeshStandardMaterial({color}))
 for(let i=0;i<7;i++)for(let j=0;j<12;j++){
    let t=i/6-.5,v=j/11-.5
    if(abs(t)+abs(v)>.981)continue
    let h=.041+.006*sin(i+72*j)
    bit(p,pole,brown[(i+j+2*i*j)%3],t*.099,-.055-h*.5,v*.179,.0092,h,.0092).rotation.set(-.175*v,.011,.119*t)
 }
 for(let m of brown)joinByMaterial(p,m)
 for(let s of [-1,1]){
   bit(p,smallWares,leather,s*.057,.001,0,.01,.091,.052).rotation.z=s*.185
   bit(p,coinShape,edgeOfSteel,s*.064,-.038,0,.006,.01,.006).rotation.z=HALF
 }
 bit(p,smallWares,leather,0,.043,0,.107,.008,.054)
 joinByMaterial(p,leather)
 return (q,b,s,w)=>{
   if(journey.seen.brush){p.visible=false;g.gear.grip(1,null,0);return}
   p.position.set(-.326+.187*q,1.012+.15*q+.026*b+.017*w,.275+.123*q-.085*s)
   p.rotation.set(.233+.107*w,.08,.68*(1-q)+.176+.142*w)
   hold(1,p,.002,.001,.015,.87,-.29,.123)
 }
})
passingGoods('hugh',(p,hold,one,g,f)=>{
 const wood=surface('weathered_planks',0xbe864d)
 const scoop=vessel([[0,0],[.065,.009],[.096,.043],[.104,.106],[.092,.106],[.073,.051],[.059,.034],[0,.032]],32)
 bit(p,scoop,wood,0,0,.172,1,1,1)
 threadLine(p,0,.051,-.109,0,.013,.116,.039,wood)
 const grain=stillLife(p)
 for(let i=0;i<144;i++){
    const r=.083*Math.sqrt(i/144),a=2.4*i,h=.129-r*.56+.004*cos(i*19)
    grain.bud(r*sin(a),h,.172+r*cos(a),.0131,.006,.011,[0xddae59,0xe8be75,0xa47a38,0xbb9147][i%4])
 }
 grain.end()
 return (q,b,s,w,d,now)=>{
    p.position.set(-.337+.19*q,.917+.22*q+.02*b+.013*w,.209+.158*q-.054*s)
    p.rotation.set(.072*w-.116-.089*q,.073+.132*sin(now*1.4),-.061+.034*w)
    hold(1,p,0,.033,.001,.891,-.425,.452)
 }
})
seed=porchSeed
