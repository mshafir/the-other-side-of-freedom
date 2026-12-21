// Compare the same 16 walkers on the fall and camber of ten actual
// roads. Use the nearest contact on each step, including the change from
// heel to toe. This samples the rig, independently of the mesh and camera.
window.measureRoadContact=(hz=60)=>{
 const before=time,dt=1/hz
 const names='walk2 bess walk24 ned jacob hester joiner hyde maggie walk8 jailWatch kitty daniel dinah walk25 toby'.split(' ')
 const legs=['walking','running'].map(()=>({poses:0,road:0,down:0,slip:0,skid:0,deep:0}))
 const old=Array.from({length:6},()=>new V())
 const routes=[
    [-7,34,-5,65,1.21],[280,110,333,116,0],
    [15,111,132,111,1.47],[168,12,166,121,1.325],[-8,62,-6,100,1.275],
    [-104,112,-158,132,1.37],[146,111,188,111,2.38],[75,110,188,111,4.34],
    [-266,125,-280,168,1.38],[-7,70,-7,9,1.07]
 ]
 for(const name of names){
    const h=locals[name],{feet,opts}=testFigures.find(f=>f.group===h.group)
    const shoes=standingLegs.get(h.model),scale=opts.h
    for(const [u,v,to,end,pace] of routes){
       const speed=pace||h.walkingSpeed||1.109
       const yaw=Math.atan2(to-u,end-v),sn=sin(yaw),cs=cos(yaw)
       const g={x:u,z:v,yaw}
       const result=legs[+(speed>1.69)]
       const len=hypot(to-u,end-v),step=speed*dt
       let phase=0
       time+=1
       for(let d=-.85;d<len;d+=step){
          g.x=u+sn*d;g.z=v+cs*d
          const base=feet.floorHeight(g,dt,true)
          phase+=h.pace.travel(sn*step,cs*step,yaw,dt)
          h.pace(phase,1,0,false)
          let best=Infinity,slide=0
          for(let i=0;i<2;i++){
             const link=feet.links[3*i+2],{ankle,heel,toe}=shoes[i]
             const across=(ankle.z+feet.width.getComponent(i)+feet.lane.getComponent(2*i)+feet.walk.z*.057)*scale
             for(let n=0;n<3;n++){
                const foot=ankle.x+(n===0?-heel:n===2?toe:0)
                const along=(link.x*foot+link.z)*scale
                const floor=base-.016+scale*(link.y*foot+link.w+feet.lane.getComponent(2*i+1))
                const at=old[i*3+n],x=g.x+sn*along-cs*across,z=g.z+cs*along+sn*across
                const gap=floor-underfoot(x,z)
                if(gap<best){
                   best=gap
                   slide=hypot(x-at.x,z-at.z)
                }
                at.set(x,floor,z)
             }
          }
          if(!Number.isFinite(best+slide))throw Error('Non-finite shoe for '+name)
          if(d>0){
             result.poses++
             result.road+=step
             result.deep=Math.max(result.deep,-best)
             if(best<.011){
                result.down+=step
                result.slip+=slide
                if(slide>step*.48)result.skid+=step
             }
          }
          time+=dt
       }
    }
 }
 time=before
 return {people:names.length,walking:legs[0],running:legs[1]}
}
