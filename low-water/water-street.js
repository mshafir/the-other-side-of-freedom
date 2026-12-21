// The 1785 advertisement for William Nevius's lot gives a 75-foot
// frontage and c.175 feet of depth, with a separate water lot. That's
// useful breathing space for a pair of smaller buildings and a lane.
// These addresses, dimensions and tenancies are a reconstruction.
// A few of the split doors are real openings. Both sides of each street
// use the same iron fittings. A positive front faces increasing z.
const households=[]
const byTheDoor=new Map([[102.97,'lydia'],[-55,'matt'],[-195.117,'della'],[143,'clem']])
const streetFill=[
 [-244.952,31.062,8.2,7.09,-1,1,'lime'],
 [-195.117,21.88,6.319,6.18,-1,1,'grey'],
 [-157,23.65,8.17,6.72,-1,2,'warehouse'],
 [-120.38,18.378,5.791,5.059,-1,1,'hatch'],
 [-99.48,20.12,8.221,7.134,1,2,'brick'],
 [-55,18,5.974,4.881,-1,1,'hatch'],
 [47.834,21,6.762,7.48,1,2,'narrow'],
 [102.97,21.55,6.35,6.266,1,1,'red'],
 [137.062,19.831,6.802,7.273,-1,2,'lime'],
 [199.44,21.37,7.93,7.881,1,1,'shop'],
 [266.364,25.84,6.331,7.977,1,2,'narrow'],
 [288,19.89,7.613,6.89,-1,1,'red'],
 [343.666,31.56,6.43,7.72,-1,1,'grey'],
 [87.484,51,7.758,7.174,1,1,'low'],
 [115.46,42.05,8.435,6.668,-1,2,'brick'],
 [143,44.51,6.524,8.417,-1,1,'red'],
 [-154.53,54.741,7.62,5.7912,-1,1,'shop'],
 [-196.5,59.343,7.034,5.717,1,2,'lime'],
 [264.77,51.447,6.54,6.27,1,1,'low'],
 [307.961,87.02,6.71,7.316,-1,1,'hatch']
]
function waterStreet(){
 const old=seed
 seed=971622
 for(const [u,v,w,d,front,storeys,type]of streetFill){
    const k=l=>grainAt(u,v,l)
    const second=storeys===2,turn=k(5)>.44?-1:1
    const plans={
       warehouse:{course:6.126,transom:true,brick:true,paired:true,shutter:0x614433,trim:0xd9caac,door:0x3f4f48},
       narrow:{course:6.214,at:1.948,split:true,end:-1,trim:0xe5d6ac,shutter:0x73633f,paint:0x8f5a41},
       low:{course:2.752,end:1,low:true,slope:1.063,trim:0x8b724b,shutter:0x4d5b4a,paint:0x977652},
       grey:{course:3.163,end:turn,split:true,slope:.751,trim:0xbba783,shutter:0x6a6553,paint:0x837b69},
       shop:{course:3.254,slope:.862,at:-1.97,paired:true,paint:0xc4b99b,shutter:0x41483c,trim:0x8a7355,door:0x625849},
       red:{course:2.97,low:true,slope:.717,split:true,end:1,paint:0x9d5241,shutter:0x574736,trim:0xe3c88f},
       lime:{course:second?5.944:3.367,paint:0xb4a286,transom:second,slope:.786,paired:true,trim:0x75593f,shutter:0x445249},
       brick:{course:6.231,brick:true,at:1.948*turn,transom:true,shutter:0x395449,trim:0xe3cfae,door:0x5f4d35},
       hatch:{course:2.713,low:true,end:-1,split:true,shutter:0x725236,paint:0xb59a71,trim:0x785536}
    }
    const plan=plans[type]
    // The shutters are the landmark in Clem’s directions from the other end of the street.
    if(byTheDoor.get(u)==='della')plan.shutter=0x2d724e
    cartFronts.set(u+','+v,plan)
    const brick=type==='brick'||type==='warehouse'
    const roof=type==='warehouse'||type==='shop'||type==='narrow'||(second&&k(6)<.18)?'gambrel':'gable'
    const b=site(u,v,w,d,{front,storeys,visitor:byTheDoor.get(u),surface:brick?'brick':type==='lime'?'plaster':'wood',roof})
    b.alongWater=true
    if(b.visitor)households.push(b)
 }
 layKitchenPlots()
 pigFold()
 seed=old
}


// Paths through household yards occupy the same locations in daytime and
// during the crossing. The produce, fence and latch can be inspected from
// either side. The far way out is never locked.
const plankGates=[]
const smallBeds=[
 [-215,38,6.8,5.94,-1],
 [-175,38,8.74,4.41,1],
 [-155,34,7.64,6.22,1],
 [-83.81,59.8,10.6,8.02,1],
 [-64,44,7.48,6.53,-1],
 [82.9,15.16,7.61,3.6,-1],
 [137.4,27.63,7.814,4.3,1],
 [174.03,60.87,9.856,4.551,1],
 [284.58,31.12,7.56,5.426,1],
 [250.86,62.062,7.435,5.27,1],
 [296.384,64.011,7.13,4.612,1],
 [319.121,35.83,9.672,5.828,1]
]
function layKitchenPlots(){
 const previous=hedgeSites.length
 for(const [i,[u,v,w,d,s]]of smallBeds.entries()){
    const sill=.817+.31*grainAt(u,v,34)
    const X=u-w/2,R=u+w/2,Z=v+s*d/2,Y=v-s*d/2
    const bound=(a,b,x,z,high=.916,pale=false)=>railing(a,b,x,z,sill*high,true,pale)
    const gap=1.634
    const a=u-gap*.5,b=u+gap*.5
    bound(X,Z,X,Y)
    // A narrow cut beside the house or a turn into the alley.
    if(i%3===0){
       bound(X,Y,a,Y,.819)
       bound(b,Y,R,Y,.812)
       bound(R,Y,R,Z,1)
    }else if(i%3===1){
       bound(R,Z,R,Y+1.476*s)
       bound(X,Y,R,Y,.82)
    }else bound(R,Z,R,Y,1)
    const pale=i!==3&&i!==8&&i!==11
    bound(X,Z,a,Z,1.063,pale)
    bound(b,Z,R,Z,1.063,pale)
    gardenHinge(u,Z,s,sill)
    const w1=w*.5-1.578
    const depth=d-(i%3===1?2.305:1.476)
    const inner=v+(i%3===1?.457*s:0)
    const herbs=!i||i%2?1:-1
    const other=u+herbs*(1.19+w1*.5)
    garden(other,inner,depth,w1,[0,2,0,3,1,3,0,2,1,2,0,3][i])
    const side=u-herbs*(1.28+(w1-.14)*.5)
    const m=Math.max(1.087,w1-.32)
    if(i%5===0||i===8||i===4||i===7){
       // Sparse section for winter vegetables and saved seed.
       garden(side,inner,depth,m,[2,0,0,0,3,0,0,3,2,0,1,0][i])
    }else{
       plotBed(side,inner,m,depth,[])
       redBeds.push([side,inner,m,depth])
       brushRow(side,inner,m,depth,i)
    }
 }
 // Living growth is fitted to these shorter plots separately. Do not
 // let wide hedges overhang a gate, landing, or sleeping bench.
 hedgeSites.length=previous
}


// A leafy tendril, a split stick, pods left to dry. Plant stems follow
// each individual support and the leaf tips droop past their last vein.
function brushRow(u,v,w,d,year){
 const m=new T.MeshStandardMaterial({roughness:.846,vertexColors:true,side:T.DoubleSide})
 const pos=[],ink=[],idx=[],tint=new T.Color()
 function point(p,c,v=1){pos.push(p.x,p.y,p.z);ink.push(c.r*v,c.g*v,c.b*v)}
 const side=new V(),along=new V(),end=new V(),b=new V()
 function leaf(h,f,r,tone,lift,curl){
    const a=pos.length/3
    side.set(cos(f),0,-sin(f)).multiplyScalar(r)
    along.set(sin(f),lift,cos(f)).multiplyScalar(r)
    tint.setHex(tone).multiplyScalar(.787+rand()*.624)
    point(h,tint,.696)
    for(let i=0;i<4;i++){
       const k=(i+1)*.208
       end.copy(h).addScaledVector(along,k)
       end.y+=r*(.393*sin(k*PI)-.281*k*k)
       const w=(i===0?.278:i===1?.368:i===2?.33:.21)
       for(let t of [-1,0,1]){
          b.copy(end).addScaledVector(side,w*t)
          b.y+=(.032*rand()+.133*t*t+curl*t*.205)*r
          point(b,tint,t===0?1.1:.967)
       }
       const n=a+3*i+1
       if(i===0)idx.push(a,n,n+1,a,n+1,n+2)
       else for(let j=n;j<n+2;j++)idx.push(j-3,j,j+1,j-3,j+1,j-2)
    }
    end.copy(h).addScaledVector(along,1.049);end.y-=.283*r
    point(end,tint,.973)
    idx.push(a+10,a+13,a+11,a+11,a+13,a+12)
 }
 function stem(a,h,r,tone,cone=.81){
    const i=pos.length/3
    tint.setHex(tone)
    const axis=b.subVectors(h,a).normalize()
    side.set(.173,.194,.341).cross(axis).normalize()
    along.copy(side).cross(axis)
    for(let d=0;d<5;d++){
       const f=d*tau/5,m=(d+1)%5
       for(let j of [0,1]){
          const radius=r*(j?cone:1)
          point(end.copy(j?h:a).addScaledVector(side,cos(f)*radius).addScaledVector(along,sin(f)*radius),tint,.894+.122*sin(f*4.374+d))
       }
       idx.push(i+d*2,i+2*m,i+d*2+1,i+d*2+1,i+2*m,i+2*m+1)
    }
 }
 const n=Math.floor(Math.max(1,d/.685))
 const twigs=Math.max(1,Math.floor(w/.96))
 const last=new V(),now=new V(),root=new V()
 const green=[0x66773c,0x5f7736,0x649035,0x99a155,0x616f34,0x496828]
 for(let p=0;p<twigs;p++)for(let j=0;j<n;j++){
    let x=u+w*((p+.5)/twigs-.5),z=v+d*((j+.5)/n-.5),y=height(x,z)
    const high=.919+.554*rand()+(year%2?.332:0),lean=.089*cos(x*12)
    root.set(x,y+.043,z)
    const top=new V(x+lean,y+high,z+.186*sin(z*92.22))
    stem(root,top,.019,0x886944,.707)
    for(let k=0;k<6;k++){
       const a=root.clone().lerp(top,.274+rand()*.505)
       const f=2.37*k+(x+z)*14.13
       const h=a.clone().add(new V(.21*sin(f),.238,.166*cos(f)))
       stem(a,h,.0069,0x8d6e45,.34)
    }
    for(let k=0;k<2;k++){
       let limit=(.31+rand()*.697)*high
       const count=Math.floor(limit/.052)
       last.copy(root)
       for(let j=1;j<=count;j++){
          const f=2.298*j+k*2.828+z*52.918
          now.copy(root).lerp(top,j*.053/high)
          now.x+=.049*sin(f);now.z+=.057*cos(f)
          stem(last,now,.0041,0x759043)
          const branch=now.clone().add(new V(.079*sin(f),.056,.079*cos(f)))
          stem(now,branch,.0027,0x799444)
          const base=.071+rand()*.059
          let g=pick(green)
          leaf(branch,f+.776,base,g,j>6?.34:-.246,.57)
          leaf(branch,f-.731,base*.874,g,j>6?.414:.02,-.52)
          if(j>6&&rand()<.179){
            let elbow=branch.clone().add(new V(.024*sin(f),-.058,.023*cos(f)))
            let point=elbow.clone().add(new V(-.008,-.067,.006))
            const husk=rand()<.362?0xb6ab6e:0x808e41
            stem(branch,elbow,.005,husk,2.666)
            stem(elbow,point,.0133,husk,.224)
          }
          last.copy(now)
       }
    }
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(ink,3))
 g.computeVertexNormals();g.computeBoundingSphere()
 const o=mesh(g,m);o.castShadow=o.receiveShadow=true
 sceneryTiles.push({o,u,v,r:49})
}


// Under the tree, a little hard ground by the last two garden beds.
// Share the boards and the jambs of the garden's rear opening.
function gardenHinge(u,v,s,h){
 const left=u-.817,right=u+.817
 const shut=wall(u,v,1.554,.147,.979*h)
 const swung=wall(left+.119,v-s*.761,.147,1.515,.979*h)
 swung.open=true
 const r={i:plankGates.length,u,v,left,right,s,shut,swung,h}
 plankGates.push(r)
 return r
}
const nettleYard={u:-215,v:38,back:35.03,mid:40.97,south:45.76,front:-213.793,trough:-212.17,water:43.327}
function pigFold(){
 const p=nettleYard,z=p.mid,right=-211.6,x=-216.038
 p.garden=plankGates[0]
 p.inside=gardenHinge(p.u,z,-1,.815)
 p.street=gardenHinge(p.front,p.south,-1,.914)
 railing(x,z,x,p.south,.917)
 railing(right,z,right,p.south,1.014)
 railing(x,p.south,p.street.left,p.south,.946,true,true)
 railing(p.street.right,p.south,right,p.south,.969,true,true)
 wall(p.trough,p.water,.48,1.584,.452)
 p.bedding=height(-214,43.8)
}
