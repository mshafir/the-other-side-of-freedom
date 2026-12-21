// All bearings beyond the ferry are a staged compression of King's journey.
const islandX=1147,launchX=1098
const islandLand=islandShore(islandX)-13.4
const creekU=v=>166+Math.sin((v+209)*.067)*3.4
function routeLevel(a,list=oldRoad){
 for(let i=1;i<list.length;i++){
   const [u,v]=list[i-1],[x,z]=list[i]
   if(a<x)return v+(z-v)*clamp((a-u)/(x-u))
 }
 return list[list.length-1][1]
}
function swampLine(u){return -179+9*sin(u*.023)+7*cos(u*.036)}
function bridgeLevel(u,v){
 if(abs(u-creekU(v))>12.31)return -100
 if(abs(v+207)<2.25)return 9.39
 if(abs(v+178+.276)<.633||abs(v+178)<.937&&abs(u-creekU(-178))>4.63)return footBeam(u,v)
 return -100
}
const daylightHide=[475,-227],trailRest=[[15,-114,0],[128,-183,-1.05],[202,-193,-1.92],[337,-231,-1.23],[431,-242,-1.7]]
// A mown lane. Its hummocks lead across the ends of the ditches.
// The quiet route farther out goes around their wider mouths.
const saltRest=[[771,-157,-1.63],[881,-140,-1.55],[998,-144,-1.68],[1081,-96,-2.3]]
const cutBank=[[747,-158],[779,-157],[795,-151],[805,-152],[821,-151],[831,-154],[836,-154],[852,-146],[873,-144],
 [888,-138],[913,-137],[933,-140],[947,-134],[957,-135],[972,-146],[980,-155],[989,-154],
 [997,-145],[1003,-143],[1026,-143],[1040,-134],[1045,-128],[1056,-124],[1074,-102],[1083,-100],[1100,-96],[1111,-93]]
function cutSwath(u){
 return routeLevel(u,cutBank)+.72*sin(u*.261)+.272*cos(u*.448)
}
function saltCauseway(u,v,h){
 if(u<742||u>1116||v< -179||v> -82)return h
 const d=abs(v-cutSwath(u))
 if(d>8)return h
 const w=2.43+.53*sin(u*.23+.612)
 const t=smooth((w+2.764-d)/3.26)*smooth((u-742)/19)*smooth((1116-u)/21)
 const ridge=.618+.043*sin(u*.514)+.068*sin(u*.275+v*.21)+.031*sin(u*1.126+v*.643)
 return h+t*(ridge-h)
}
function swathWear(u,v){
 const d=abs(v-cutSwath(u))
 const dust=.123*cos(u*2.19-v)+.098*sin(v*2.11+u)
 const w=.744+.24*cos(u*.373)+.371*sin(u*.233)
 const foot=.456+.544*smooth((d-w+dust)/1.267)
 const fall=.67+.33*smooth((d-1.75-.45*sin(u*.561)+dust)/2.64)
 return 1-(1-foot*fall)*smooth((u-748)/15)*smooth((1113-u)/21)
}
const willowBreaks=[[835,-139],[917,-113],[981,-139],[1042,-111]]
function lowSpots(u,v){
 let a=0
 for(let [i,[x,z]]of willowBreaks.entries()){
   const dy=v-z,dx=u-x-5*sin(dy*.074)
   const depth=1.21*(1-smooth((abs(dx)-4)/8))*(1-smooth((abs(dy)-18)/12))
   if(depth>a)a=depth
 }
 return a
}
function routeGround(u,v,base){
 if(u<140||u>193||v> -114)return base
 const d=abs(u-creekU(v))
 if(abs(v+207)<5)base+=(9.37-base)*(1-smooth((d-12)/7))*smooth((5-abs(v+207))*.45)
 if(abs(v+178)<4)base+=(7.78-base)*(1-smooth((d-12)/7))*smooth((4-abs(v+178))*.45)
 const f=smooth((d-4)/9)
 return base*f+(1-f)*(-1.37+.126*d)
}
function layBackRoad(){
 const bridgeCenter=creekU(-207)
 for(let i=0;i<52;i++){
   let a=bridgeCenter-13+i*.51
   put(cube,a,9.26,-207,.489,.243,4.72,0x978165,0,j(.012))
 }
 for(let s of [-1,1]){
   put(cube,bridgeCenter,8.945,-207+s*1.76,27,.544,.41,wood)
   for(let i=0;i<7;i++){
    let a=bridgeCenter-12+i*4
    put(pole,a,4.91,-207+s*2.19,.191,11.2,.199,wood)
    put(cube,a,10.36,-207+s*2.19,.27,.168,.291,0x543627)
   }
   put(cube,bridgeCenter,10.23,-207+s*2.19,26.4,.147,.14,0x76553b)
 }
 for(let end of [-1,1]){
   const a=bridgeCenter+end*14
   const y=height(a,-207)
   put(masonry,a,Math.min(y,8.58)*.5-1,-207,4.96,Math.min(y,8.58)+1.48,4.77,0x847360)
 }
 // Timber trestles and braces, pegged across the span.
 for(let j of [-1,1]){
   const a=bridgeCenter+j*4.46
   for(let e of [-1,1]){
      put(cedarStake,a,3.952,-207+e*1.54,.387,10.314,.408,0x886447)
      for(let n of [-1,1])put(cedarStake,a+n*1.362,7.126,-207+e*1.581,.261,4.042,.216,0x846143,0,0,-n*.813)
   }
   for(let n of [-1,1])put(cedarStake,a+.238*n,4.991,-207,.216,6.763,.217,0x75583f,n*.564)
   put(cedarStake,a,8.55,-207,.413,4.55,.437,0x946048,HALF)
 }
 for(let dz of [-.778,0,.778])put(cedarStake,bridgeCenter,8.867,-207+dz,.358,26.411,.321,0x755641,0,0,HALF)
 for(let k of [-1,1]){
    for(let i=0;i<12;i++){
       const a=bridgeCenter-12.2+2.217*i
       put(cube,a,9.156,-207+k*2.134,.76,.254,.287,0x71533a,0,.015*sin(k*81+i*13))
       for(let n of [-1,1])put(metalwork,a+.294*n,9.4,-207+k*1.808,.039,.018,.042,0x664833,0,n*.393)
    }
 }
 for(let i=0;i<72;i++){
  let b=-320+rand()*198,a=creekU(b)+(i%2?1:-1)*(5+rand()*3)
  if(abs(b+207)<4||abs(b+178)<2)continue
  let r=rand()*.94+.56
  put(rock,a,height(a,b)+.351,b,r,r*.89,r*.98,0x6d6354,0,j(3.15))
 }
 // Farm track, abandoned wheel, fragments of a split-rail field, places to take cover.
 for(let [u,v,n]of [[8,-144,3],[84,-155,7],[103,-184,8],[181,-215,9],[188,-188,5],[261,-236,6],[296,-240,5],[302,-194,6],[357,-202,8],[401,-216,5],[439,-267,6],[467,-213,5],[808,-173,5],[955,-198,6],[1043,-161,6],[1052,-183,8]]){
   railing(u,v,u+2.34*n,v,1.161)
 }
 for(let [u,v] of [[76,-171],[112,-211],[216,-209],[266,-213],[313,-212],[301,-231],[416,-237],[490,-235],[850,-180],[931,-197],[1016,-163],[1101,-149]]){
   const y=height(u,v)
   for(let i=0;i<3;i++){
     put(rock,u+j(2),y+.94+i*.44,v+j(1.1),3.31-i*.48,1.43,2.48-i*.31,0x69654e,0,j(2.4))
   }
   wall(u,v,4.75,3.67,3.14)
 }
 for(let [u,v]of [[85,-168],[131,-205],[222,-202],[296,-216],[349,-208],[458,-235],[875,-181],[968,-185],[1048,-171]]){
   for(let i=0;i<3;i++)stack(u+i*1.52,v,1.2+rand()*1.1,1.47)
 }
 // Farm boundaries and a handful of private direction boards.
 // No evidence of any particular system of marks in this stretch.
 for(let [i,[u,v,type]]of [[23,-138,0],[93,-168,1],[142,-189,0],[191,-198,0],[268,-209,1],[333,-211,0],[394,-226,0],[449,-235,1],[477,-227,2]].entries()){
   const y=height(u,v)
   let len=type===1?2.442:type===2?2.129:1.232
   const colour=i%2?0x987757:0xad906f
   put(cedarStake,u,y+len*.476,v,.197,len+.212,.213,colour,0,cos(17*i),type?0:.058*sin(31*i))
   if(type===1){
      put(splitPale,u,y+len-.256,v+.129,.221,1.074,.061,0xceb991,.028,0,HALF+.051*sin(i))
      for(let n of [-1,1])put(metalwork,u,y+len-.256+n*.071,v+.167,.019,.019,.021,0x5f4d3d)
   }else if(type===2){
      for(let j of [0,1])put(cube,u,y+len-.225-.186*j,v,.217,.097,.225,0xe6dac3,0,cos(17*i))
   }
 }
 for(let k=0;k<30;k++){
  let a=daylightHide[0]+j(8.5),b=daylightHide[1]+j(6.77)
  if(hypot(a-daylightHide[0],b-daylightHide[1])<2)continue
  if(b<daylightHide[1]&&abs(a-daylightHide[0])<2.86)a=daylightHide[0]+(a<daylightHide[0]?-3.52:3.52)
  scatterBush(a,b,.81+rand()*.62)
 }
 for(let [i,[u,v]]of willowBreaks.entries()){
   for(let k=0;k<16;k++){
     let b=v+j(37),a=u+sin((b-v)*.074)*5+8*(k%2?1:-1)
     scatterBush(a,b,.63+rand()*.57)
   }
 }
 const landingZ=islandShore(islandX)
 site(islandX+11,landingZ+17,12,7.2,{surface:"stone",front:-1,roof:'gambrel'})
 site(islandX-17,landingZ+24,13,8,{storeys:2,front:-1,roof:'gable'})
 for(let k=-2;k<=2;k+=4)for(let i=0;i<14;i++){
   let a=islandX+k+rand(),b=landingZ+9+j(4)
   put(rock,a,height(a,b),b,.832,.36,.711,0x827464)
 }
 layIslandStages()
 for(let p of [[islandX+53,landingZ+14],[islandX-54,landingZ+24],[islandX+36,landingZ+29],[islandX-8,landingZ+51]])tree(...p,1.46)
}


// Two uneven stages leading up to the houses on Staten Island. The pile
// at the end of each stage is tall enough to take the crook for a lantern.
const pierHalf=5.227
const stages=[-1,1].map((s,i)=>({s,x:islandX+s*pierHalf,z:islandLand+(i?-.873:.104),width:2.971}))
const portWalk=[
 [islandX-pierHalf,131.34],[islandX-pierHalf,147.626],
 [islandX-6.44,151.976],[islandX-14.683,156.479],[islandX-17,160.334]
]
function islandPath(u,v){
 let nearest=Infinity
 for(let k=1;k<portWalk.length;k++){
    const [a,b]=portWalk[k-1],dx=portWalk[k][0]-a,dz=portWalk[k][1]-b
    const t=clamp(((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz))
    nearest=Math.min(nearest,(u-a-t*dx)**2+(v-b-t*dz)**2)
 }
 return Math.sqrt(nearest)
}
function islandDeck(u,v){
 for(let q of stages)if(v>=q.z-.38&&v<=q.z+21.41&&abs(u-q.x)<=q.width*.5)return true
 return false
}
function layIslandStages(){
 const old=seed;seed=92893
 for(let {s,x,z,width}of stages){
    const dx=width/2
    for(let i=0;i<69;i++){
       const b=z-.252+i*.315
       put(quayPlank,x,.666+j(.007),b,width+j(.057),.217,.311+j(.004),pick([0xa48b72,0xceae89,0x9e8b77,0xb29a80]),0,j(.003))
       for(let k of [-1,1]){
          for(let d of [-1,1])put(ferryBolt,x+k*1.021+j(.021),.7767,b+d*.082,.013,.009,.013,0x493733)
       }
    }
    for(let k of [-1,1]){
      put(cube,x+k*1.023,.467,z+10.279,.187,.314,21.51,0x774d34)
      for(let i=0;i<=8;i++){
        const top=i===0&&k===s?2.694:i%3===0?1.497:.776+rand()*.489
        const u=x+k*1.334,b=z+i*2.585
        put(driftPile,u,top-1.6,b,.167,3.2,.166,0x81705d,0,j(1.94))
        if(i===0||i===3||i===6)quayRope(u,b,.182,4,1.073)
        if(i===0&&k===s)put(tarLine,u,top-.084,b,.163,.159,.163,0x382e25,HALF)
        if(i===0&&k!==s)put(driftPile,u-.374*k,.346,b,.112,2.31,.116,0x927256,0,-1.423)
        for(let n of [-1,1]){
           put(ferryBolt,u+.162*k,.673+n*.048,b,.024,.04,.024,0x493b2e,0,0,HALF)
        }
        if(k===1)put(cube,x,.418,b,width-.174,.19,.212,0x8c6447)
      }
      if(k===s)for(let d of [0,.123])put(cube,x+k*1.245,.814+d,z+6.402,.068,.084,11.515,0x91714a)
    }
    // A lower step to receive someone from a boat.
    for(let k=0;k<2;k++)for(let i=0;i<5;i++)
        put(quayPlank,x-s*(1.688+.334*k),.571-k*.146,z+2.822+.331*i,.368,.11,.324,0xb3997a)
    for(let k of [-1,1])put(driftPile,x-s*2.155,-.251,z+3.451+k*.787,.116,1.488,.116,0x7b5f41)
 }
 seed=old
}
