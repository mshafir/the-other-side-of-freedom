// "Some benches on both sides" – Kalm, October 1748. Seats sit across
// from one another so a visitor can still go through the front door.
const stoops=[],frontPorches=new Map()
function walkUp(u,v,y){
 const pod=frontPorches.get(Math.floor(u*.125)*4096+Math.floor(v*.125))
 if(!pod)return y
 for(let s of pod){
   let across=abs(u-s.x),d=(v-s.z)*s.turn
   if(d<-.11||d>s.len+.35*s.steps+.08||across>s.width)continue
   const h=s.level-s.drop*Math.ceil(Math.max(0,(d-s.len-.04)/.35))
   if(across<s.lip||d<s.len)return Math.max(h,y)
 }
 return y
}
function settleStoops(){
 const admit=['ferryHouse','mill','homeFarm','chapel','bowls','potter','orchard','rope','boat','wheel','post','tailor','wash','innEast','fish','dairy']
 for(const b of buildings){
    if(!b.siding||b.style!=='house'||b.v<7||b.v>232||b.u>378||b.key&&!admit.includes(b.key))continue
    const {u:x,z,y,front:turn,w,v}=b
    // Leave the workshop yard, gates, well, boarding points and hiding lanes clear.
    if(x<29&&x> -46&&v<100&&b.key!=='ferryHouse')continue
    const noise=k=>grainAt(x*1.36,v*1.17,k)
    const len=1.315+.328*noise(1)
    const level=y+.185+.071*noise(2)
    const width=Math.min(1.664,w*.167+.108,1.491+.134*noise(3))
    const foot=z+turn*(len+.573)
    const delta=level-height(x,foot)
    if(delta<.099||delta>1.076)continue
    const lift=Math.max(2,Math.ceil(delta/.189)),steps=lift-1,drop=delta/lift
    const lip=width-.492
    let free=true
    for(let i=0;i<=6&&free;i++)for(let k=0;k<=7&&free;k++){
       const a=x+(i/3-1)*(width-.088),c=z+turn*(.212+k*(len+steps*.35)/7)
       if(solid(a,c,.166)||roadAt(a,c)[0]<-.23||height(a,c)>level-.006)free=false
       if(blocks.some(([u,v,r])=>hypot(u-a,v-c)<r+.152))free=false
    }
    if(!free)continue
    // Reserve a clear central tread for passing, even while the two
    // people seated at the house are in conversation.
    let oak=[0x916f54,0x8a684b,0x997b59,0xa48661,0x988068][Math.floor(noise(6)*5)]
    let pale=[0x97816b,0xa89370,0x5d564b,0x684333,0x53635a][Math.floor(noise(7)*5)]
    const fixture=(g,a,h,d,w,r,b,c,roll=0,swivel=0)=>put(g,x+a,level+h,z+turn*d,w,r,b,c,roll,swivel)
    const n=Math.ceil(len/.203),grain=(len+.096)/n
    const step={x,z,turn,width,lip,len,steps,drop,level,b,seats:[]}
    for(let j=0;j<n;j++){
       let d=len-(j+.5)*grain
       fixture(cube,0,-.029,d,width*2+.041,.058,grain-.009,oak)
       for(let a of [-1,1])fixture(metalwork,(width-.093)*a,.002,d,.017,.009,.021,0x513e31)
    }
    fixture(cube,0,-.148,len-.06,width*2,.18,.095,0x6a4932)
    fixture(cube,0,-.091,len+.006,width*2+.036,.056,.046,0x896242)
    if(delta>.3)fixture(cube,0,-.237,len-.148,width*2,.147,.158,wood)
    for(let k of [-1,1]){
       let edge=k*(width-.073),seat=k*(width-.288)
       fixture(cube,edge,-.139,len*.5,.143,.166,len,wood)
       let line=[.165,len-.124]
       for(let d of line){
          let gap=Math.max(.23,level-height(x+edge,z+turn*d)+.12)
          fixture(masonry,edge,-.5*gap-.106,d,.23,gap,.239,0xab9583)
          fixture(cube,edge,.491,d,.111,1.051,.126,pale)
          fixture(cube,edge,1.031,d,.148,.063,.156,pale)
          if(noise(9)>.65){
             fixture(finepost,edge,1.089,d,.031,.127,.031,0x534030)
             fixture(rock,edge,1.146,d,.065,.091,.061,0x957256)
          }
          fixture(cube,seat,.386,d,.491,.091,.117,0x705138)
          fixture(cube,k*(width-.489),.186,d,.087,.402,.086,0x6e4c32)
       }
       for(let i=0;i<3;i++){
          fixture(cube,seat+(i-1)*.136,.467,len*.5+.013,.127,.069,len-.036,oak)
          for(let d of line)fixture(metalwork,seat+(i-1)*.136,.508,d,.022,.012,.022,0x49392d)
       }
       for(const l of [.685,.848,.947])fixture(cube,edge,.009+l,len*.5,.071,l>.7?.089:.102,len,pale)
       fixture(cube,edge,.997,len*.5,.141,.038,len+.041,pale)
       wall(x+seat,z+turn*(len*.5+.025),.544,len+.075,1.016)
       step.seats.push([x+seat,z+turn*(len*.5+.026),-k*HALF])
    }
    for(let i=0;i<steps;i++){
       const d=len+.35*(i+.5)
       // Philip's tread and its supports are separate moving pieces.
       if(!i&&b.lease)continue
       fixture(cube,0,-(i+1)*drop-.038,d,lip*2+.064,.076,.361,oak)
       fixture(cube,0,-(i+1)*drop-.112,d+.129,lip*2-.021,.161,.056,0x725036)
       for(let k of [-1,1]){
          fixture(metalwork,k*(lip-.113),-(i+1)*drop,d+.071,.019,.007,.018,0x463426)
          const rise=(steps-i)*drop
          fixture(cube,k*(lip-.109),-(i+1)*drop-rise*.5-.088,d,.126,rise+.125,.327,wood)
       }
    }
    b.stoop=step;stoops.push(step)
    spatialRegister(frontPorches,x,z,width+.17,len+steps*.35+.14,step)
 }
}

