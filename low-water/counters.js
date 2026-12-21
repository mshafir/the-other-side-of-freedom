// A seated version of the chalk-square lottery in Juvenile Sports and
// Pastimes (1776). Our two players bank points. No money changes hands.
// Three releases per side and the option to displace a piece are house rules.
const counterRadius=.0226, chalkHalf=.0042, boardHalf=.594, boardEnd=.831, dumpCell=.118
function stakeAt(p){
 if(p.lost||p.y>.006)return 0
 let a=abs(p.x)/dumpCell,b=abs(p.z)/dumpCell
 const row=Math.max(a,b)
 if(row>=4.5)return 0
 const gap=Math.min(abs(a%1-.5),abs(b%1-.5))
 if(gap*dumpCell<counterRadius+chalkHalf)return 0
 return [6,-2,3,2,1][Math.floor(row+.5)]
}
function counterScores(list){
 let out=[0,0]
 for(let p of list)out[p.side]+=stakeAt(p)
 return out
}
function makeCast(side,aim,force,roll=0){
 // The release takes place a hand's width inside the edge of the table.
 // Compensate for the small lateral movement while a spinning piece slips.
 const s=side?-1:1,vel=1.135+force*1.743
 return {x:.121*s,z:.731*s,y:.094,vx:vel*sin(aim),vz:-s*vel*cos(aim),vy:.46,
   side,spin:s*(5.2+roll*7.6),angle:roll*2.683,rock:.454,pitchSide:s}
}
function moveCounter(p,dt){
 if(p.lost)return 0
 let landed=false
 p.x+=dt*p.vx;p.z+=dt*p.vz
 p.angle+=dt*p.spin
 if(abs(p.x)>boardHalf||abs(p.z)>boardEnd)p.over=true
 if(p.over||p.y>0||p.vy){
    p.y+=dt*(p.vy-4.905*dt)
    p.vy-=9.81*dt
    if(p.over){
      p.rock+=dt*5.3*p.pitchSide
      if(p.y<-.74)p.lost=true
    }else{
      p.rock+=(-p.rock*8.2+p.spin*.056)*dt
      if(p.y<=0){
        const rebound=abs(p.vy)
        p.vy=rebound>.56?.203*rebound:0
        const absorb=rebound>.9?.748:.924
        p.spin*=.776
        p.vx*=absorb;p.vz*=absorb
        p.rock*= -.611
        p.y=p.vy?.0002:0
        landed=rebound
      }
    }
 }else{
   const speed=hypot(p.vx,p.vz)
   if(speed){
     const f=Math.max(0,1-dt*3.236/speed)
     const wobble=p.spin*dt*.011
     p.vx=(p.vx-p.vz*wobble)*f;p.vz=(p.vz+p.vx*wobble)*f
   }
   p.rock*=1-16.3*dt
   p.spin-=clamp(p.spin,-dt*9.1,dt*9.1)
 }
 return landed||0
}
function stepPieces(list,onDrop,onStrike,dt=1/240){
 let moving=false
 for(let i=0;i<list.length;i++){
   let p=list[i]
   if(p.lost)continue
   const bounce=moveCounter(p,dt)
   if(bounce>.18)onDrop?.(p,bounce)
   if(p.over||p.y>.009){moving=true;continue}
   for(let j=0;j<i;j++){
      let q=list[j]
      if(q.over||q.lost||q.y>.009)continue
      const dx=p.x-q.x,dz=p.z-q.z
      if(abs(dx)>counterRadius*2||abs(dz)>counterRadius*2)continue
      let d=Math.max(.000001,hypot(dx,dz)),overlap=counterRadius*2-d
      if(overlap<=0)continue
      const a=dx/d,b=dz/d
      p.x+=a*overlap*.501;p.z+=b*overlap*.501
      q.x-=a*overlap*.501;q.z-=b*overlap*.501
      const closing=(q.vx-p.vx)*a+(q.vz-p.vz)*b
      if(closing<=0)continue
      const power=.811*closing
      p.vx+=a*power;p.vz+=b*power;q.vx-=a*power;q.vz-=b*power
      p.spin+=closing*.573;q.spin-=closing*2.22
      moving=true
      if(power>.045)onStrike?.(p,q,power)
   }
   if(abs(p.vx)+abs(p.vz)+abs(p.vy)>.002||p.y>0||abs(p.spin)>.034)moving=true
 }
 return moving
}
function previewPitch(list,aim,power,side=1){
 const copy=list.map(p=>({...p}))
 const current=makeCast(side,aim,power,.512)
 copy.push(current)
 for(let i=0;i<552&&stepPieces(copy);i++){}
 return {current,copy,score:counterScores(copy)}
}
function tossToward(u,v,side=1){
 const s=side?-1:1,x=u-s*.121,z=.731-s*v
 const angle=Math.atan2(x,z)
 const d=hypot(x,z)
 // Invert the first flight, short bounce and decelerating slide.
 let a=1,b=0
 for(let k=0;k<10;k++){
   const c=(a+b)*.5
   const p=previewPitch([],angle,c,side).current
   if(hypot(p.x-s*.121,p.z-s*.731)<d)b=c
   else a=c
 }
 return [angle,(a+b)*.5]
}
function martinPlay(t,list){
 const n=Math.min(2,t.wins||0)
 const spread=n>1?.016:n?.025:.037
 let k=0
 const noise=()=>grainAt(384.76+n+(t.games||0)*.231,1.583*list.length+2.114,++k)
 const spots=[[0,0],[0,-2],[2,1],[-2,1],[1,-3],[-1,2],[-3,-3],[2,-2],[3,0]]
 // He considers a nudge if Boston has something to lose. He has to make
 // the same throw as the human player. The result is never moved afterward.
 let best=-1e9,plan
 for(let c of list)if(!c.side&&stakeAt(c)>1)
   spots.push([c.x/dumpCell,c.z/dumpCell+.821])
 for(let [i,[a,b]]of spots.entries()){
   if(!n&&i===0&&list.length===0)continue
   const v=spread*(noise()+noise()-1),u=spread*(noise()+noise()-1)
   const [angle,force]=tossToward(dumpCell*a+u,dumpCell*b+v)
   let chance=0
   for(let j=0;j<5;j++){
     const p=previewPitch(list,angle+(noise()-.5)*.095,force+(noise()-.5)*.104)
     chance+=p.score[1]-p.score[0]
   }
   const worth=chance*.2+noise()*(n?.727:1.884)
   if(worth>best){
     best=worth;plan=[angle+(noise()-.5)*spread*1.826,clamp(force+(noise()-.5)*spread*2.094)]
   }
 }
 return plan
}
