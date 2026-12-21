// An approximately palmful sample. Wind has much more time to catch the
// husk as it falls than the heavier seed. Stop tracking each husk once it
// clears the cloth or settles. The seed on the cloth determines her wages.
function fanGrain(parent){
 const seedColour=new T.MeshStandardMaterial({roughness:.445,metalness:.037})
 const seed=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),seedColour,672)
 const straw=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({roughness:.85}),84)
 for(const o of [seed,straw]){
   o.instanceMatrix.setUsage(T.DynamicDrawUsage)
   o.castShadow=o.receiveShadow=true;o.frustumCulled=false
   parent.add(o)
 }
 const pos=new T.Object3D()
 const loose=[]
 for(const o of [seed,straw])for(let i=0;i<o.count;i++){
    const dust=o===straw
    const ran=n=>grainAt(i*1.3022,dust?6.6:3.161,n+1.284)
    const colour=dust?[0xd6994d,0xffdea7,0xe8ae52,0xb58043,0xffcf80]:
       [0x55220b,0xa65218,0x833110,0x622410,0x63290c,0x60230b,0x461e0e]
    const length=dust?.013+.021*ran(22):.0042+.0039*ran(6)
    const spread=Math.sqrt(ran(24)),theta=ran(9)*tau
    const widen=dust?.0017+ran(25)*.004:.0026+ran(45)*.0021
    // Some broken capsules stay buried in the lower layer at first.
    loose.push({o,i,dust,
       size:[length,dust?widen*.83:.00186,widen],theta,spread,slope:ran(6),roll:ran(2),
       depth:dust?1+Math.floor(ran(17)*3):1,
       mass:dust?3.182+4.719*ran(3):.417+.361*ran(5),
       turn:(ran(7)-.5)*22,dir:ran(19)-.5})
    o.setColorAt(i,new T.Color(colour[Math.floor(ran(21)*colour.length)]))
 }
 let turn=0,blow=0,brown=0,stems=0,left=0,last=0,rating=0
 function scatter(x,h,z,tilt=0){
    const c=cos(tilt),s=sin(tilt)
    for(let g of loose)if(!g.state){
       const a=g.theta+.883*turn,r=(g.dust?.173:.137)*g.spread
       const u=r*sin(a),high=.024+.019*(1-g.spread)+.009*g.roll+(g.dust?.014:0)
       const v=.892*r*cos(a)
       g.x=x+u
       g.y=h+c*high-s*v
       g.z=z+s*high+c*v
       g.rx=tilt+.178*g.dir;g.ry=a+g.roll*3;g.rz=g.slope*.368-.186
    }
 }
 function reset(){
    turn=blow=brown=last=rating=0
    stems=straw.count;left=seed.count
    for(let g of loose)g.state=0
 }
 function toss(speed){
    last=brown;turn++
    if(speed>.272)rating++
    blow=0
    for(let g of loose){
       if(g.state)continue
       if(g.dust&&g.depth>rating)continue
       g.vy=(.938+g.slope*(g.dust?.296:.197))*(.957+speed*1.847)
       g.vx=.135*g.dir;g.vz=.093*(g.roll-.5);g.state=1
       g.age=0
    }
 }
 function move(dt,breeze,x,h,z){
    let flying=0
    for(let g of loose){
       if(g.state!==1)continue
       g.age+=dt
       const drag=g.mass
       g.vx+=dt*drag*(breeze-g.vx)
       g.vy-=dt*(9.81+g.vy*drag*.431)
       g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt
       g.rx+=g.turn*dt;g.ry+=dt*12
       if(g.vy<0&&g.y-h<.081){
          const r=((g.x-x)/.256)**2+((g.z-z)/.2)**2
          if(g.y-h>.016&&r<1){
             g.state=0;continue
          }
          if(g.y<.041){
             g.rx=g.rz=0;g.y=.037+.008*g.slope;g.state=2
             if(g.dust){stems--;if(abs(g.x)>1.076||abs(g.z)>.57)g.state=4}
             else{brown++;left--;blow+=g.x-x;g.x=clamp(g.x,-.504-.039*g.roll,.504+.039*g.roll)}
          }
       }
       if(g.state===1)flying++
    }
    return flying
 }
 // Instead of moving the whole pile at once, start at the leading lip.
 function empty(t,x,y,z,r){
    const R=clamp((t-.145)/.651)
    scatter(x,y,z,r)
    for(let g of loose)if(!g.state||g.state===3){
       const f=(R-g.roll*.429-g.slope*.071)*2
       if(f<=0)continue
       if(f>=1){
          g.state=3;continue
       }
       const d=smooth(f)
       g.x+=( -.837+.146*g.dir-g.x)*d
       g.z+=( -.192+.136*(g.spread-.4)-g.z)*d
       g.y+=(.257-g.y)*f*f+.117*sin(f*PI)
       g.rz+=f*6;g.rx=f*g.turn
    }
 }
 const placing=new V()
 let swept=[]
 function remember(amount){
    swept=[]
    let valid=amount===brown&&amount>0
    for(let g of loose){
       const part=g.dust?g.i%7===0:g.i<amount
       if(valid?(g.state===2&&abs(g.x)<.567&&abs(g.z)<.296):part){
          const u=valid?g.x/1.154+.5:.5+g.slope*.448*cos(g.theta)
          const v=valid?(g.z+.325)/.835:.41+.276*g.spread*sin(g.theta)
          swept.push({g,u,v})
          g.state=2
       }else g.state=4
    }
 }
 function pourSheet(fold,flow,bag){
    for(let {g,u,v} of swept){
       const push=clamp((flow-.359*g.roll-.146*g.slope)*2.04)
       const narrow=smooth(.353*flow+push*.967)
       fold.layout(.5+(u-.5)*(1-narrow),v*(1-push),placing)
       placing.y+=.0064+.009*g.roll
       if(push>.782){
          const t=smooth((push-.782)/.218)
          placing.lerp(bag,t)
          placing.x+=.049*t*sin(g.theta)
          placing.z+=.046*t*cos(g.theta)
       }
       g.x=placing.x;g.y=placing.y;g.z=placing.z
       g.rx=-flow*.36-.074*g.roll
       g.ry=g.theta;g.rz=.14*g.slope
       g.state=push>.996?4:2
    }
    paint()
 }
 function paint(){
    for(let g of loose){
       pos.position.set(g.x,g.y,g.z)
       pos.scale.set(...g.size)
       if(g.state>2)pos.scale.setScalar(0)
       pos.rotation.set(g.rx,g.ry,g.rz)
       pos.updateMatrix()
       g.o.setMatrixAt(g.i,pos.matrix)
    }
    straw.instanceMatrix.needsUpdate=seed.instanceMatrix.needsUpdate=true
 }
 reset()
 return {reset,move,scatter,toss,paint,empty,seed,straw,remember,pourSheet,
   tally:()=>({seed:left,spill:brown,husk:stems,turn,lost:brown-last,side:Math.sign(blow),rating})}
}

