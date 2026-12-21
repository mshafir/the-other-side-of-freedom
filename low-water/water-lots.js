// The narrow lots between Water Street and the river. Airing canvas,
// washing a seine, sorting spars and taking in seed have very different
// shapes. Keep the ferry, the ford sightlines and the ends of piers clear.
const loftCanvas=new T.PlaneGeometry(1,1,51,31)
const dryingMesh=new T.PlaneGeometry(1,1,73,21)
const doubleFall=new T.CylinderGeometry(1,1,1,7)
for(const cloth of [loftCanvas,dryingMesh]){
 const p=cloth.attributes.position,net=cloth===dryingMesh
 for(let i=0;i<p.count;i++){
    const u=p.getX(i),b=.5-p.getY(i),v=1-4*u*u
    const crease=cos(u*38-1.9*b)*sin(PI*b)+.66*sin(u*28+3*b)+.26*cos(u*62+.8*b)
    const draw=net?.043:.103
    p.setXYZ(i,u*(1-draw*b*2)+.016*sin(4*b)*v,
      .5-b-.126*v-.024*v*sin(21*u+.45)-draw*.7*v*b+.107*b*sin(u*8+1.25),
      .21*v*sin(2.96*b)+.043*crease*b+.139*v*b-.093*b*cos(13*u))
 }
 cloth.computeVertexNormals()
}
function airingMaterial(net){
 const m=surface('rough_linen')
 m.side=T.DoubleSide
 m.normalScale.set(.423,.423)
 if(net){
   // Thread on both diagonals, each crossing a small overhand knot.
   // The same alpha map cuts holes in the daylight shadow.
   const sheet=document.createElement('canvas')
   sheet.width=sheet.height=256
   const g=sheet.getContext('2d')
   g.fillStyle='#000';g.fillRect(0,0,256,256)
   g.translate(128,128)
   g.strokeStyle=g.fillStyle='#fff';g.lineWidth=7
   for(let u=-192;u<=192;u+=64)for(let h=-192;h<=192;h+=64){
     g.beginPath()
     g.moveTo(u-32,h-32);g.lineTo(u+32,h+32)
     g.moveTo(u+32,h-32);g.lineTo(u-32,h+32)
     g.stroke()
     g.beginPath();g.ellipse(u,h,6,9,-.578,0,tau);g.fill()
   }
   m.alphaMap=new T.CanvasTexture(sheet)
   m.alphaMap.wrapS=m.alphaMap.wrapT=T.RepeatWrapping
   m.alphaMap.repeat.set(12,4)
   // Retain the coverage of fine thread below one pixel per diamond.
   // A hard cut-off makes long stretches of seine disappear end-on.
   m.transparent=true;m.forceSinglePass=true
   m.alphaTest=.034;m.depthWrite=false
 }
 m.customProgramCacheKey=()=>net?'haul':'bolt'
 m.onBeforeCompile=s=>{
    s.uniforms.wTime=windClock;s.uniforms.wRain=squall
    s.vertexShader='uniform float wTime;uniform vec4 wRain;varying vec2 reef;\n'+s.vertexShader
    s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      reef=uv;
      vMapUv=uv*vec2(2.73,1.35)+.41*instanceMatrix[3].xz;
      vNormalMapUv=vMapUv;
      float p=wTime*2.8+instanceMatrix[3].x;
      float curl=sin(p-4.3*uv.x+.835*uv.y)+.44*cos(1.831*p-9.*uv.x+3.*uv.y);
      float flap=(1.-uv.y)*(.294+.7*sin(uv.x*3.1416));
      transformed.z+=(.086+.254*wRain.y)*flap*curl;
      transformed.y+=.046*curl*flap*flap;
    `)
    s.fragmentShader='varying vec2 reef;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 f=abs(reef-.5);
      float edge=max(f.x*2.,f.y*2.);
      float layer=abs(fract(reef.x*8.)-.5);
      float edgeFold=smoothstep(.969,.994,edge);
      float seam=smoothstep(.459,.475,layer)*(1.-smoothstep(.476,.49,layer));
      float mould=texture2D(map,reef*1.314+.19).r;
      float washed=smoothstep(.032,.367,reef.y+.243*(mould-.5));
      diffuseColor.rgb*=(.93+.423*mould)*(1.-.28*seam-.34*edgeFold);
      diffuseColor.rgb*=mix(vec3(.432,.351,.215),vec3(1.),washed);
      diffuseColor.rgb*=mix(1.,.371,smoothstep(.81,1.,abs(reef.x*1.89-1.))*(1.-washed));
    `)
 }
 return m
}

const oakLot={x:-196.164,z:6.794}
const waterWork=[]
function riverWear(line){
  const [, ...points]=roads[0]
  for(const {box:{x:u,z:v,w,d},use}of waterWork){
    const i=points.findIndex(([x])=>x>u)
    const [x,z]=points[i-1],[b,a]=points[i],street=z+(a-z)*(u-x)/(b-x)
    const s=street>v?1:-1
    const here=v+s*(d+.413),side=u+Math.min(2.376,w)*cos(u*.571)
    const path=[[side,v],[side-.183,here],[side+.46*sin(v+u),.41*here+.59*street],[side-1.815*cos(v),street]]
    const airing=use==='airing'
    for(let i=0;i<5;i++){
       line(path,.746+.67*i,airing?'#1c0000':'#2e0000')
       line([[u-w,v],[u+w,v]],d*1.651+.676*i,airing?'#270000':'#41000b')
       line([[u-w+.086,here-.179],[side,here+.32],[u+w,here]],.728+.446*i,airing?'#170000':'#220000')
    }
    if(use==='spars')for(let k of [-1,1]){
       let x=u+.51*w*k
       line([[x,v],[x+.13,here],[x+.55,street]],.493,'#274200')
    }
  }
  for(const [u,w] of docks){
     if(abs(u)<30)continue
     const half=w*.264
     const dest=u< -210?14:u>312?17:10
     for(let i=0;i<5;i++)line([[u,2.32],[u-.05,4.75],[u+.158,dest]],w*.482+i*.692,'#3c0006')
     for(let s of [-1,1])line([[u+half*s,3.46],[u+half*s+.14,5.2],[u+half*s,dest]],.33,'#005400')
  }
}
function waterLots(){
 const saved=seed
 seed=372011
 const oak=0x805738,iron=0x4a3f34,tow=0xb2996b
 // Join two ends in world coordinates. All the spars and wraps share
 // geometry and a material with the harbour fittings.
 function rod(geo,ax,ay,az,bx,by,bz,r,tint){
   const d=new V(bx-ax,by-ay,bz-az),l=d.length()
   put(geo,(bx+ax)*.5,(by+ay)*.5,(bz+az)*.5,r,l,r,tint,d.normalize())
 }
 const fall=(...p)=>rod(doubleFall,...p)
 const stake=(...p)=>rod(driftPile,...p)
 function heel(u,v,top,rad=.091,col=oak){
    stake(u,height(u,v)-.35,v,u,top,v,rad,col)
 }
 function turn(u,y,v,r,t=.132,col=tow,n=4){
    for(let i=0;i<n;i++)put(tarLine,u,y+i*.019,v,r,r,t,col,HALF)
 }
 function footing(u,v,w,d,h,use){
   const box=wall(u,v,w,d,h)
   waterWork.push({box,use})
 }
 function floor(u,v,w,d,h,want=0){
   // The ground drops sharply towards the river. Knee-high under the
   // seaward edge of a staging, nearly level on the road side.
   const y=height(u,v+d*.5)+.143+want
   footing(u,v,w,d,h+want,'dunnage')
   for(let k of [-1,1]){
     for(let b of [-1,1])heel(u+k*w*.445,v+b*d*.403,y-.046,.09)
     put(quayPlank,u,y-.129,v+k*d*.393,w+.013,.127,.128,oak)
   }
   const n=Math.ceil(d/.25),dd=d/n
   for(let i=0;i<n;i++)
      put(quayPlank,u+j(.04),y-.035,v+(i+.5)*dd-d*.5,w,.07,dd-.006,
             pick([0x987350,0x976d4d,0xaa835d,0x856348]))
   return y
 }
 function air(u,v,w,h,net=false,colour=0xdec99c){
    const y=height(u,v),top=y+h+1.019
    footing(u,v,w+.28,.788,net?1.154:h+1,'airing')
    for(let k of [-1,1]){
       const x=u+k*w*.526
       heel(x,v,top+.18+j(.164),.081,k<0?0x6b5138:0x785636)
       turn(x,top-.072,v,.088)
       // The corner eye above the head rope and two ties on the post.
       const a=u+k*w*.5
       fall(x,top,v,a,top,v,.014,tow)
       put(tarLine,a,top-.026,v,.042,.052,.076,0xbba373)
       const d=a-k*.448
       stake(x,top-.643,v,d,top-.021,v,.045,oak)
    }
    // Follow the varying height of the line above the fabric.
    const p=net?dryingMesh.attributes.position:loftCanvas.attributes.position
    const n=net?73:51
    const knot=i=>[u+w*p.getX(i),top+h*(p.getY(i)-.5),v+1.07*p.getZ(i)]
    for(let i=0;i<n;i+=3){
       const a=knot(i),b=knot(Math.min(n,i+3))
       fall(...a,...b,net?.012:.018,tow)
       if(net&&i%6===0)put(rock,a[0],a[1],a[2],.099,.053,.062,0xb98c52,0,0,-.34)
    }
    put(net?dryingMesh:loftCanvas,u,top-h*.5,v,w,h,1.07,colour)
 }

 function lines(u,v,n=4){
   const y=floor(u,v,n*.798+.14,1.38,1.263)
   for(let i=0;i<n;i++){
     const a=u+.796*(i-(n-1)*.5),b=v+j(.179)
     const m=7+Math.floor(16*rand())
     for(let k=0;k<m;k++){
        const level=y+.023+.046*k,r=.325+j(.033)+.011*cos(2.79*k)
        const col=k<3?0x503422:i===1?0x866234:i===0?0x59351d:0xb89555
        for(let s of [-1,1]){
           const radius=r+s*.022
           put(tarLine,a+.014*sin(k),level,b+.015*cos(k),radius,radius-.018,.328,col,HALF+j(.042),.029)
           if(k===0||k===m-1)put(tarLine,a+.01*sin(k),level,b,radius-.092,radius-.107,.257,col,HALF+j(.04),.026)
        }
     }
     const high=y+.046*m-.016
     for(let k=0;k<3;k++){
        const x=a-.063+.034*k
        fall(x,y+.018,b+.379,x,high,b+.374,.015,0xa7844f)
        fall(x,high,b+.374,x,high+.03,b+.167,.015,0xc39f68)
        fall(x,high+.03,b+.167,x,y+.018,b+.17,.015,0x9d7042)
     }
     const root=new V(a,high,b-.318)
     for(let k=1;k<=27;k++){
        const theta=k*.189
        const r=.319-.126*k/27
        const x=a+sin(theta)*r,z=b-cos(theta)*r
        const h=high+.024+.022*sin(theta*.868)
        fall(root.x,root.y,root.z,x,h,z,.022,0x926340)
        root.set(x,h,z)
     }
     fall(root.x,root.y,root.z,a-.158,y+.024,b-.024,.022,0x79532e)
   }
 }
 function casks(u,v,n,tiers=1,lift=.976){
    const a=.761*lift
    const y=floor(u,v,n*a+.18,lift+.097,tiers*lift+.185)
    for(let m=0;m<tiers;m++)for(let k=0;k<n-m;k++){
       const x=u+(k-(n-1-m)*.5)*a+j(.031)
       packageRig.push(['cask',x,v+j(.047),lift,rand()*tau,y+m*lift-.007])
    }
 }
 function packs(u,v,tag=0){
   const w=tag===1?2.076:tag===2?2.975:3.12
   const y=floor(u,v,w,1.294,tag===0?1.417:1.016)
   if(tag===2){
      packingCases(u,y,v,.876,w,1.221)
      return
   }
   if(tag===1){
      for(let i=-1;i<=1;i++)for(let k of [-1,1])
         flourBag(u+i*.676+j(.093),y,v+k*.308,.846+j(.19),k>0,j(.157))
      return
   }
   for(let i of [-1,1])for(let k=0;k<(i<0?2:1);k++){
      bundle(u+.769*i+j(.09),y+k*.649,v+j(.053),1.415,.682,1.21,k?0xd5b790:i>0?0xc7ac86:0xaa8760)
   }
   packageRig.push(['basket',u+.643,v+.1,.462,.4,y+.663])
 }
 function sparBed(u,v,w,n,m){
   // Short stout supports under the roundwood. Bark on the poles,
   // exposed end grain at both ends and cut stubs left by the adze.
   const d=n*.364+.074,y=height(u,v+d*.5)+.149
   footing(u,v,w,d,.315*m+.37,'spars')
   for(let s of [-1,1]){
      let x=u+s*w*.35
      for(let a of [-1,1])heel(x,v+a*d*.5,y+m*.322+.138+j(.13))
      put(quayPlank,x,y-.087,v,d+.239,.183,.223,oak,0,HALF)
      const y2=height(x,v)
      put(sawpit,x,y2-.034,v,.173,(y-y2)*2,d,0x79543b)
   }
   for(let k=0;k<m;k++)for(let i=0;i<n-k;i++){
      const x=u+j(.403),b=v+.358*(i-(n-1-k)*.5),
         h=y+.157+k*.295,r=.177+j(.019),l=w-.34+j(.411)
      const up=.03+j(.052)
      stake(x-l*.5,h-up,b,x+l*.5,h+up,b,r,pick([0x70472f,0x815837,0x966739]))
      for(let s of [-1,1])put(ironRing,x+s*l*.5,h+up*s,b,r*(s<0?.959:.795),.023,r*(s<0?.959:.795),0xd19e65,0,0,HALF+2*up/l)
   }
 }
 function staveBonds(u,v,hoops=false){
   const y=floor(u,v,3.672,1.241,1.389)
   for(let i=-1;i<=1;i++){
      const a=u+1.197*i,b=v+j(.08)
      if(hoops&&(i===-1||i===1)){
         for(let m=0;m<(i===1?11:6);m++)
           put(tarLine,a+j(.078),y+.028+m*.057,b+j(.061),.472,.469,.257,m<4?0x372d24:0x664128,HALF+j(.046))
      }else{
         const r=.381+.057*i,height=1.173+j(.079)
         for(let k=0;k<24;k++){
           const s=tau*(k/24+.005*rand()),radius=r+j(.023),l=height+j(.147)
           put(sawpit,a+radius*sin(s),y+l*.5,b+radius*cos(s),.221*radius,l,.052,
             pick([0xa57347,0x855332,0xb18456,0xbc8861]),0,s)
         }
         for(let m of [-1,1])turn(a,y+height*.48+m*.318,b,r+.039,.175,0x715436)
      }
   }
 }
 function sheers(u,v,shade=false){
   // Legs cross just above the ridge. Hang spare blocks and a runner
   // from the head. The ring is low enough to inspect from the ground.
   const y=height(u,v),top=y+4.771
   footing(u,v,1.496,2.612,3.216,'sheers')
   for(let k of [-1,1]){
      const b=v+1.226*k,dx=.127*k
      stake(u+dx,height(u,b)-.186,b,u+dx,top+.582,v-.148*k,.121,0x926340)
   }
   put(quayPlank,u+.554,top+.101,v,2.749,.17,.177,oak)
   for(let i=-1;i<2;i++)turn(u,top+.083*i,v,.212,.321,0x704421)
   stake(u,y+3.132,v+.478,u+1.47,top+.117,v,.071,oak)
   const end=u+1.594
   const h=top-3.015
   for(let sign of [-1,1]){
      const a=sign<0?top-.263:h
      put(rock,end,a,v,.152,.212,.119,0x956034)
      put(tarLine,end,a,v,.148,.211,.236,iron)
      put(ferryBolt,end,a,v,.038,.281,.038,iron,HALF)
      fall(end+.079*sign,top-.211,v,end+.079*sign,h,v,.02,tow)
   }
   turn(end,top+.031,v,.116,.149,0xb18c56)
   fall(end,top-.162,v,end,top+.101,v,.036,iron)
   put(tarLine,end,h-.262,v,.103,.14,.184,iron)
   fall(end-.142,top-.28,v,u+.16,y+1.149,v+.812,.018,tow)
   turn(u+.121,y+1.147,v+.869,.169,.169,0xb0915c,6)
   if(shade){
      casks(u+2.026,v,3,1,.852)
      wall(end,v,.36,.31,1.79)
   }
 }

 // West of the ferry. Sounding marks and the public way between
 // the ferryman and the slip must remain clear when viewed from town.
 sparBed(-278,9,9.49,6,4)
 air(-263,9.35,6.17,1.632,true,0xa78764)
 casks(-249.1,7.779,4,1,.877)
 sheers(-245,7.11,true)
 packs(-232.03,9.263,0)
 packs(-225,19.036,2)
 sparBed(-215,6.572,12.2,5,4)
 staveBonds(-200.731,7.13,true)
 footing(oakLot.x,oakLot.z,2.123,1.072,.973,'staves')
 footing(oakLot.x+.929,oakLot.z+.829,.557,.572,.942,'raising')
 footing(oakLot.x-1.922,oakLot.z-.743,.138,.149,1.64,'cap')
 casks(-185,6.829,5,2,.801)
 air(-177.521,5.653,5.429,1.793,false,0xcba66a)
 packs(-162.483,5.326,1)
 footing(-158.643,5.552,2.198,1.232,.916,'seed')
 packs(-160.52,17.312,0)
 casks(-154.04,17.664,3,1,.995)
 lines(-145.378,4.891)
 air(-134.42,14.997,5.438,2.04)
 air(-125.466,5.366,5.278,1.471,false,0xcaa683)
 lines(-108.97,4.56,3)
 casks(-101.879,14.78,3,2,.845)
 packs(-94.72,14.673,0)
 sheers(-89.255,3.15,true)
 packs(-78.124,3.21,2)
 lines(-70.247,13.374,5)
 air(-64.731,3.15,5.939,1.113,true,0x8e6439)
 packs(-45.389,12.06,1)

 // Below the ferry. More finished goods, then the cooper and yard,
 // and curing racks where a net is taken up from the water.
 casks(34.672,3.317,4,1,.766)
 packs(46.531,14.621,0)
 footing(52.148,3.806,2.19,1.046,.926,'chest')
 footing(50.839,4.24,.173,.171,1.99,'board')
 lines(56.732,3.39)
 air(72.461,3.827,4.944,1.44,true,0x8d6646)
 packs(89.328,3.23,2)
 packs(102.743,14.689,1)
 sheers(113.79,3.317,true)
 casks(133.969,14.311,3,2,.808)
 staveBonds(165.711,14.762,false)
 staveBonds(179,14.072,true)
 casks(195.67,4.15,4,2,.846)
 packs(200.09,13.813,1)
 lines(230,2.41,3)
 air(251.767,4.377,6.036,2.21,false,0xa28962)
 casks(281.938,5.78,4,1,.915)
 sparBed(304,5.061,11.85,6,4)
 sheers(322,6.184,true)
 air(346.122,10.528,6.811,1.393,true,0x8c7646)
 air(354.892,10.988,6.816,1.827,true,0x5f4a2b)
 lines(362.423,10.177,4)
 seed=saved
}

