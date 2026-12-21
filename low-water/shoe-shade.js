// The low winter light and cloud cover can leave a gap under boots,
// especially outside the small area with a crisp moving sun shadow.
// Draw one batch of soft contacts on the near ground. Weight the ball
// and the heel independently so the contact travels along the sole.
const streetSoles=[]
const shoeShade=(()=>{
 const max=4*72,geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(max*12),3).setUsage(T.DynamicDrawUsage)
 const tint=new T.BufferAttribute(new Float32Array(max*16).fill(1),4).setUsage(T.DynamicDrawUsage)
 const uv=new T.BufferAttribute(new Float32Array(max*8),2)
 const indices=new Uint16Array(max*6)
 for(let i=0;i<max;i++){
    const j=4*i
    indices.set([j,j+1,j+2,j,j+2,j+3],i*6)
    uv.array.set([0,0,0,1,1,1,1,0],i*8)
 }
 geo.setAttribute('position',pos)
 geo.setAttribute('color',tint)
 geo.setAttribute('uv',uv)
 geo.setIndex(new T.BufferAttribute(indices,1))
 const sheet=mesh(geo,new T.MeshBasicMaterial({map:shadowMap,vertexColors:true,transparent:true,depthWrite:false}))
 sheet.frustumCulled=false
 sheet.matrixAutoUpdate=false
 sheet.visible=false
 // Fade out where a tread ends or a boat lifts clear of the shore.
 // Do not span a step riser or follow it up into a floating black stripe.
 let count=0
 function contact(x,y,z,sn,cs,len,width,fade){
    const ground=underfoot(x,z)
    const gap=y-ground
    const k=clamp((gap-.013)/.156)
    const opacity=fade*(1-smooth(k))*(1-smooth((-gap-.038)/.085))
    if(opacity<.018||count>=max)return
    const half=len*(1+.61*k),side=width*(1+.72*k)
    const a=sn*half,b=cs*half,c=cs*side,d=-sn*side
    for(let j=0;j<4;j++){
       const m=j===1||j===2?1:-1,n=j>=2?1:-1
       const u=x+m*a+n*c,v=z+m*b+n*d
       const dy=underfoot(u,v)-ground
       const alpha=opacity*(1-smooth((abs(dy)-.057)/.055))
       pos.setXYZ(count*4+j,u,ground+.014+clamp(dy,-.055,.055),v)
       tint.setW(count*4+j,alpha)
    }
    count++
 }
 function draw(){
    count=0
    for(const {group,name,feet,opts} of streetSoles){
       if(!group.visible||group.parent!==S)continue
       const p=group.position
       const dx=p.x-C.position.x,dz=p.z-C.position.z
       const d=dx*dx+dz*dz
       if(d>179||abs(p.y-C.position.y)>5.5)continue
       const legs=standingLegs.get(name)
       if(!legs)continue
       const fade=1-smooth((d-52)/127)
       const turn=opts.pivot?.value,amt=Math.min(1,feet.walk.x)
       const h=opts.h||1.72
       for(let i=0;i<2;i++){
          const link=feet.links[3*i+2],{ankle,angle=0,roll,heel,toe}=legs[i]
          const yaw=group.rotation.y+(turn?turn.getComponent(i):0)
          const r=amt*link.y
          const side=(ankle.z+amt*(feet.width.getComponent(i)+feet.lane.getComponent(2*i)+feet.walk.z*.057))*h
          const along=(ankle.x+amt*(ankle.x*(link.x-1)+link.z))*h
          const floor=p.y+h*((turn?turn.getComponent(i+2):0)+amt*(link.y*ankle.x+link.w+feet.lane.getComponent(2*i+1)))
          const x=p.x+along*sin(yaw)-side*cos(yaw)
          const z=p.z+along*cos(yaw)+side*sin(yaw)
          const az=yaw-angle-(roll?amt*roll.w:0)
          const sn=sin(az),cs=cos(az)
          const scale=1-amt*(1-link.x)
          const hind=h*heel*.35,front=h*toe*.672
          contact(x-sn*hind*scale,floor-hind*r,z-cs*hind*scale,sn,cs,.09*h,.067*h,fade*.733)
          contact(x+sn*front*scale,floor+front*r,z+cs*front*scale,sn,cs,.095*h,.073*h,fade*.821)
       }
    }
    sheet.visible=!!count
    if(!count)return
    geo.setDrawRange(0,count*6)
    pos.needsUpdate=tint.needsUpdate=true
 }
 return draw
})()
