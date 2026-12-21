// Disturbances too small for the terrain mesh. Red marks worn footways, green
// holds the two wheel grooves and blue holds contact shade at foundations.
const soilMask={value:null}
const ranges=[[79.64,46.09,4],[-202.98,93.04,5],[-123.56,204.2,3],[86.48,146.67,3],[317.89,132.41,4]]
let worn
// A fan of short paths at the cut. Leave the edges of the bank tall so
// that the last few yards still have places to approach under cover.
function wornRushes(u,v){
 if(u>747&&u<1113&&v< -83&&v> -174)return Math.min(swathWear(u,v),rushBase(u,v))
 return rushBase(u,v)
}
function rushBase(u,v){
 if(v>123&&v<181&&u>1118&&u<1164){
   const slip=abs(u-islandX)
   const near=Math.min(islandPath(u,v)-.76,v<150?abs(slip-pierHalf)-1.323:100)
   return .043+.957*smooth((near+.162*cos(u*2.22+v*.59)+.162*sin(u*.63-v))/1.421)
 }
 if(u<1073||u>1123||v< -127||v> -49)return 1
 const foot=v+71,a=u-1098.5,b=u-1101.3
 const path=abs(a+.18*foot-.89*sin(foot*.31))
 const fan=Math.min(hypot((a-.62)*.66,foot*.616),hypot((b-2.3)*.91,(foot-2)*.74))
 const dust=.173*cos(u*2.19-v)+.143*sin(v*2.11+u)
 const near=smooth((path-1.041+dust)/1.627)
 const far=smooth((fan-2.019+dust)/2.419)
 const winch=smooth((abs(b+.94*foot-2.31)-1.74+dust)*.77)
 return .123+.877*(1-(1-Math.min(near,far,winch))*smooth((foot+47)*.076))
}
// Edges of the green beside Martha's. The cloth rests on flattened
// grass. Its own little folds sit above the uneven ground.
const bleachPlots=[
  [297.33,107.513,1.813,2.563,.066],
  [295.162,107.92,1.677,2.374,-.119],
  [299.686,108.475,1.45,2.219,.181]
]
function clothSpace([x,z,w,l,a],u,v){
  const h=(u-x)*cos(a)-(v-z)*sin(a),t=(u-x)*sin(a)+(v-z)*cos(a)
  return [h/w+.5,t/l+.5]
}
function grassStrength(u,v){
 if(u>25.71&&u<35.271&&v>38&&v<59){
    const a=Math.max(abs(u-30.183)-3.23,abs(v-44.263)-5.35)
    const b=Math.max(abs(u-30.293)-3.163,abs(v-55.531)-2.824)
    return smooth((Math.min(a,b)-.042)/.572)
 }
 if(u>69.37&&u<76.639&&v>25.49&&v<30.42){
    const d=Math.min(Math.max(abs(u-72.3)-1.644,abs(v-27.58)-1.732),
                     Math.max(abs(u-74.826)-.834,abs(v-27.48)-1.341))
    const edge=smooth((d+.123*sin(9.2*u+v*2.6))/.737)
    return .025+.975*edge
 }
 // Pickers keep a strip close under each bough clear for the ladder and
 // the skid. The basket must be visible in the fixed harvest view too.
 if(u>-241&&u< -185&&v>180&&v<216){
    for(const [x,z] of orchardTrees){
       const d=Math.max((abs(x-u)-2.339)*.851,abs(z+2.047-v)-.983)
       if(d<.716)return .078+.922*smooth((d+.093*cos(u*6.71+v))/.716)
    }
 }
 if(u>293&&u<301.3&&v>105.2&&v<110.14){
   for(let b of bleachPlots){
      const [i,j]=clothSpace(b,u,v)
      if(i>-.078&&i<1.078&&j>-.062&&j<1.062)return 0
   }
 }
 if(u>670)return wornRushes(u,v)
 if(v< -109)return wetWalk(u,v)
 if(abs(u+22.616)<2.186&&bank(v)<5.81)return 0
 if(abs(u-193.4)<8.62&&abs(v-52.2)<8.448)return 0
 if(!worn||u< -352||u>=416||v< -24||v>=296)return 1
 return 1-worn[Math.floor((v+24)*4)*3072+Math.floor((u+352)*4)]/255
}
function soilPrint(){
 const c=document.createElement("canvas"),g=c.getContext("2d")
 c.width=3072;c.height=1280
 g.fillStyle="#000";g.fillRect(0,0,c.width,c.height)
 g.globalCompositeOperation="lighter"
 g.scale(4,4);g.translate(352,24)
 g.lineCap=g.lineJoin='round'
 function line(points,w,col){
   g.strokeStyle=col;g.lineWidth=w;g.beginPath()
   for(const [u,v]of points)g.lineTo(u,v)
   g.stroke()
 }
 line([[-22.616,-1.12],[-22.616,3.36],[-21,6.52]],3.34,'#ec4200')
 wheelWear(line)
 for(const {u,v,w,d,front,z,x,bare} of buildings){
   if(v<0)continue
   for(let i=1;i<6;i++){
     let h=.1+i*.23
     g.fillStyle=i<3?"#030021":"#00000d"
     g.fillRect(u-w*.5-h,v-d*.5-h,w+2*h,d+2*h)
   }
   if(bare){
      const ends=[[u-w*.5-1.883,v+.372],[u-w*.5,v],[u+w*.5,v],[u+w*.5+2.75,v],[38.8,v+.479]]
      for(let w of [1.23,1.74,2.31,3.12,4.27])line(ends,w,'#4e0000')
      continue
   }
   let ends=[[x,z-.53*front],[x+j(.19),z+2.5*front],[u+j(1.6),z+6*front],[u+j(2.2),z+10*front]]
   for(let w of [1.23,1.74,2.31,3.12,4.27])line(ends,w,'#390000')
 }
 riverWear(line)
 padBed(line)
 // The working space immediately under a tool stays bare even if there
 // is a little grass between the two paths to the door.
 for(let [u,v,a,b] of [[-73.13,104.43,-75,102],[-128.191,105.176,-131,103.4],[186.108,25.746,188,23.94]]){
    for(let w of [1.219,1.744,2.218,2.823,3.72]){
       line([[a,b],[u-.423,v-.216],[u-.661,v+.791],[u+.728,v+.693],[u+.624,v-.346]],w,'#470000')
       if(w<2.56)line([[u-.732,v+.114],[u+.691,v+.476]],w,'#13001d')
    }
 }
 // Two sets of ruts between the loading doors, feet at the bench and the counting yard.
 for(let w of [2.3,2.96,3.71,4.092])line([[5.31,66.7],[6,60.14],[6,51.3],[4.86,46.4]],w,'#4c0012')
 for(let side of [-1,1]){
    const u=6+side*.817
    line([[u-.394,63.01],[u,60.14],[u,51.3],[u-.415,48.24]],.345,'#004000')
 }
 for(let w of [.892,1.62,2.616,3.742]){
    line([[14.6,56.7],[15.3,57.24],[16.58,57.48],[18.18,56.991]],w,'#390000')
    line([[8.82,53.446],[16.28,53.872],[19.68,54.1]],w,'#290000')
 }
 // The stalls and the two approaches to the hall have seen generations of feet.
 for(let [u,v] of [[132,31],[111,35],[96,52],[150,60],[132,68],[112,71],[123,68],[151,42]]){
   for(let w of [4.26,6.42,8.55])
      line([[u,v],[(u+122)/2+sin(v),v<50?44:59],[122,54]],w,"#3a0000")
 }
 for(let w of [3.25,5.88,8.21])line([[106,49],[109,59],[136,57],[136,52],[113,52]],w,"#420000")
 for(let [a,b] of covered){
   for(let i=1;i<=3;i++){
     line([[a-2.46,b+1.96],[a+2.68,b+2]],i*1.42,'#490000')
     line([[a-2.4,b],[a+2.4,b]],i*.75,'#000031')
   }
 }
 yardFootways(line)
 for(let r of [1.863,3.609,4.117,4.317])line([[-214.419,42.018],[-213.602,43.834],[-213.925,44.62]],r,'#510000')
 for(let r of [.741,1.849,2.325])line([[-213.936,43.917],[-213.629,45.912],[-213.621,49.44]],r,'#670000')
 for(let [u,v,w,d,s]of smallBeds){
    for(let r of [.742,1.291,1.733])line([[u-.145,v-s*d*.53],[u,v],[u,v+s*(d*.5+1.918)]],r,'#470000')
 }
 for(let [u,v,w,d]of redBeds){
    for(let r of [.11,.371,.586,1.073]){
      g.fillStyle=r<.18?'#a90018':'#39000e'
      g.fillRect(u-w*.5-r,v-d*.5-r,w+r*2,d+2*r)
    }
 }
 for(let w of [1.43,2.46,3.218,4.121]){
   line([[88.26,192.34],[89.792,196.672],[89.892,199.448],[89,202.23]],w,"#30000a")
   line([[86.45,202.14],[91.772,202.165]],w+.662,"#490023")
 }
 for(let hill of hills)if(hill.b>0){
    const gash=g.createRadialGradient(hill.a,hill.b,.182,hill.a,hill.b,1.197)
    gash.addColorStop(0,'#fc003d');gash.addColorStop(.41,'#ae0023');gash.addColorStop(1,'#000000')
    g.fillStyle=gash;g.fillRect(hill.a-1.25,hill.b-1.25,2.5,2.5)
 }
 for(let [u,v,k]of yardTurf)line([[u-.808,v-.53],[u+.534,v+k],[u+1.521,v+.419]],1.2,'#1b0011')
 for(let [,u,v,w] of stonesAtChurch){
    for(let r of [.443,.623,.816,1.069])line([[u-w*.5,v],[u+w*.5,v]],r,'#4f001a')
 }
 for(let {x:u,z:v,w,d} of walls){
   if(v<0||w>3&&d>3)continue
   for(let i=1;i<=3;i++){
    let h=.14*i
    g.fillStyle="#000021"
    g.fillRect(u-w-h,v-d-h,w*2+h*2,d*2+h*2)
   }
 }
 for(let [u,v]of blocks){
  if(v<0)continue
  let r=1.23+rand()*1.83
  const q=g.createRadialGradient(u,v,0,u,v,r)
  q.addColorStop(0,'#880095');q.addColorStop(1,'#000000')
  g.fillStyle=q;g.fillRect(u-r,v-r,r*2,r*2)
 }
 for(let [u,v] of stacks){
   line([[u-1,v],[u+1,v]],2.41,"#51002c")
   line([[u-.436,v],[u+.436,v]],1.677,"#00006e")
 }
 for(let [u,v] of yardBarrels){
   if(u===-14&&v===65)continue
   const shade=g.createRadialGradient(u,v,.25,u,v,.843)
   shade.addColorStop(0,'#0000f2');shade.addColorStop(.37,'#000094');shade.addColorStop(1,'#000000')
   g.fillStyle=shade;g.fillRect(u-.897,v-.897,1.794,1.794)
 }
 // From the lower cart road to the yard and around the threshing floor.
 for(let w of [2.78,4.74,6.631,8.243]){
    line([[-22,218],[-25,212],[-26,206],[-26,195],[-24,191]],w,'#4f0000')
    line([[-44,200],[-38,202],[-31,204],[-26,204]],w*.692,'#340000')
    line([[-9,191],[-18,193],[-19,197],[-20,206]],w*.573,'#2b0000')
 }
 // Tracks lead to the actual doors. Sparse blades at the verge and a
 // different shade of ground give a player a way to spot a familiar entrance.
 for(let [u,v,r] of [...ranges,[183,121,6],[182,102,4],[121,52,6],[7.85,5.27,3.2]]){
    const p=v-1.52
    const mask=g.createRadialGradient(u,p,.3,u,p,r+.8)
    mask.addColorStop(0,'#ff0000')
    mask.addColorStop(.48,'#dc0000')
    mask.addColorStop(.87,'#4b0000')
    mask.addColorStop(1,'#000')
    g.fillStyle=mask;g.fillRect(u-r-1,p-r-1,2*r+2,2*r+2)
 }
 const px=g.getImageData(0,0,c.width,c.height).data
 worn=new Uint8Array(c.width*c.height)
 for(let i=0;i<worn.length;i++)worn[i]=px[i*4]
 let t=new T.CanvasTexture(c)
 t.flipY=false
 soilMask.value=t
}
const streetDebris=new T.PlaneGeometry(1,1)
function enrichStreets(){
 const leaveSeed=seed
 seed=658454
 for(let [width,...ps]of roads){
  for(let i=1;i<ps.length;i++){
   const [a,b]=ps[i-1],[u,v]=ps[i],d=hypot(u-a,v-b)
   for(let k=0;k<d;k+=.242){
     const r=rand(),trackNoise=.14*sin(k*.36)+.16*sin(k*.17)
     const offset=r<.55?(rand()>.5?-1:1)*(width+j(1.48)):j(width*1.94)+trackNoise
     const x=a+k*(u-a)/d+offset*(v-b)/d,z=b+k*(v-b)/d-offset*(u-a)/d
     const size=.018+rand()**4*(r<.5?.134:.062)
     const h=streetHeight(x,z)
     if(rand()<.61){
       put(rock,x,h-.23*size,z,size*1.23,size*.567,size,pick([0x94856e,0x695641,0x584330,0xaa9078,0x837760]),j(.17),j(6))
     }else{
       put(cube,x,h+.003,z,.092+j(.069),.012,.031+j(.019),pick([0xb79245,0x604532,0x79702d,0xb5874b,0xa66c35]),j(.4),j(tau),j(.25))
     }
   }
  }
 }
 for(let [u,v]of [[-25,45],[-19,84],[17,21],[-28,38],[27,14],[66,45],[124,42],[132,59],[147,89],[201,40],[234,48],[283,52],[242,100],[173.88,113.82],[163,98],[199,122],[102,43],[73,98],[111,106],[32,61],[23,117],[51,105],[-28,106],[-90,97],[-58,93],[-159,67],[-196,41],[-115,28],[-52,23],[-126,80],[-11,16],[66.48,12.96],[129,15],[140,38],[158,21],[258,59],[180,33],[218,29],[307,54],[318,81]]){
   if(solid(u,v,1.33))continue
   tree(u,v,1.03+rand()*.69)
 }
 // Door clearances, a bench for a neighbour, stacks of cordwood, stoop rails and window boxes.
 for(let b of buildings){
   if(b.v<0||b.style==='barracks'||b.style==='church'||b.v>220||b.u<25&&b.u> -32&&b.v>28)continue
   const {front:s,u,w,z,v}=b
   const a=u-w*.34, q=z+s*1.12
   if(rand()<.67&&!solid(a,q,.52)){
     let h=height(a,q)
     for(let k=0;k<3;k++)put(cube,a,h+.473,q+(k-1)*.161,2.19,.099,.151,0x8e684b)
     for(let l of [-1,1]){
       put(cube,a+l*.825,h+.19,q,.127,.49,.446,wood)
       put(metalwork,a+l*.825,h+.53,q,.046,.012,.045,0x332522)
     }
     wall(a,q,2.16,.5,.5)
   }
   if(rand()<.69){
     let h=height(u+w*.315,z)
     let spot=u+w*.335
     if(!solid(spot,z+s*.531,.351)){
       for(let t=0;t<5;t++)for(let k=0;k<7-t;k++){
         const x=spot+k*.182-.545+t*.078
         const n=grainAt(x,z,t)
         put(firewood[n<.31?2:0],x,h+.082+t*.146,z+s*(.415+rand()*.091),.181,.166,.813,
             n<.317?0xb78b67:0xa78965,.120*(n-.5),.146*cos(t+n),n*6.281)
       }
       wall(spot,z+s*.44,1.36,.83,.96)
     }
   }
   if(rand()<.65){
    let T=u+w*.4,v=z+s*2.3,y=height(T,v)
    for(let l of [-1,1])put(cube,T+l*.85,y+.47,v,.133,1.125,.142,wood)
    put(cube,T,y+.927,v,2.13,.143,.164,wood)
    wall(T,v,2.11,.137,.98)
   }
 }
 for(let u of [101,141,178,216,254,-58,-126,-154]){
  for(let i=0;i<8;i++){
    let v=13-i*.46
    put(cube,u,height(u,v)+.043,v,3.68,.1,.445,0x856348,0,j(.028))
  }
 }
 for(const [u,v] of hayCarts){
   let h=height(u,v)
   wall(u,v,3.26,1.64,1.6)
   for(let l of [-1,1]){
    const a=u+l*1.62,b=v+2.52
    put(pole,a,h+.58,b,.097,1.39,.093,wood)
    put(metalwork,a,h+1.08,b,.195,.089,.186,0x4c3b34)
    wall(a,b,.24,.24)
   }
   put(cube,u,h+1.13,v+2.52,3.37,.157,.164,wood)
   wall(u,v+2.52,3.21,.159,1.05)
 }
 for(let [u,v]of [[-63,40],[31,30.4],[144,37],[220,44],[196,73],[111,18],[309,68],[219,12],[68,38.63],[-89,44],[108,62],[123,37.68],[142,22],[154,53],[175,96],[58,107.25],[185,114]]){
   const h=height(u,v)
   put(pole,u,h+1.162,v,.092,2.66,.093,wood)
   put(cube,u+.392,h+2.39,v,1.16,.086,.067,wood)
   put(cube,u+.73,h+1.99,v,.302,.412,.29,0x856853)
   for(let l of [-1,1])put(metalwork,u+.73,h+1.99+l*.245,v,.36,.087,.341,0x2e2824)
   wall(u,v,.16,.16)
 }
 // The stock at the riverside is staged to leave sightlines to the merchant signs.
 for(let [i,[u,v]] of [[281,24],[259,13],[121,14],[113,31],[144,14],[177,20],[180,20],[-121,14],[223,31],[205,3],[-63,63],[264,68]].entries())roadGoods(u,underfoot(u,v),v,i)
 seed=leaveSeed
}

