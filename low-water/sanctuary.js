// A door in the street rather than a separate interior. Windows really
// admit light, and the same columns interfere with a turn from either end.
const nave=groupAt(S,dutch.u,dutch.y,dutch.v)
const parishWork=groupAt(S,dutch.u,dutch.y,dutch.v)
const parishNear=groupAt(S,dutch.u,dutch.y,dutch.v)
sceneryTiles.push({o:nave,u:dutch.u,v:dutch.v,r:231},{o:parishWork,u:dutch.u,v:dutch.v,r:93},{o:parishNear,u:dutch.u,v:dutch.v,r:46})
const panelsWood=surface('old_planks_02',0xcaa479)
const parish={
  oak:panelsWood,dark:surface('old_planks_02',0x6c442c),pedestal:paintedPlank(0x9b6f48),
  wall:surface('worn_plaster_wall',0xded3bc),linen:surface('rough_linen',0xa3a19a),
  old:paintedPlank(0x654f39),red:surface('distressed_painted_planks',0x784031),
  green:surface('distressed_painted_planks',0x526653),
  cream:paintedPlank(0xd5c6aa),pine:surface('raw_plank_wall',0xb39775),
  brass:new T.MeshStandardMaterial({roughness:.409,metalness:.417,color:0xbe8638}),
  pewter:new T.MeshStandardMaterial({roughness:.469,metalness:.307,color:0x6e6c5e}),
  iron:new T.MeshStandardMaterial({roughness:.519,metalness:.186,color:0x372c29}),
  deep:new T.MeshLambertMaterial({color:0x201910}),
  rope:surface('rough_linen',0xa98858),flag:surface('rock_face_03',0xb39b83),
  slate:surface('roof_slates_02',0x958978),glaze:new T.MeshStandardMaterial({
     color:0x779a9d,roughness:.235,transparent:true,side:T.DoubleSide,
     opacity:.146,depthWrite:false,normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.147,.153)
  })
}
function pressPanels(root){
 for(let m of Object.values(parish)){
    const o=joinByMaterial(root,m)
    if(o&&m===parish.glaze)o.castShadow=false
 }
}
function parishBeam(p,mat,a,b,w,h=w){
 const start=new V(...a),end=new V(...b),c=start.clone().lerp(end,.5)
 const post=bit(p,cube,mat,c.x,c.y,c.z,w,start.distanceTo(end),h)
 post.quaternion.setFromUnitVectors(up,end.sub(start).normalize())
 return post
}
function copperPin(p,mat,a,h,b,r=.017){
 const pin=bit(p,knobShape,mat,a,h,b,r,r,r*.58)
 return pin
}
function copperLoop(p,mat,a,h,b,r=.058,breadth=.009){
 return bit(p,new T.TorusGeometry(r,breadth,7,24),mat,a,h,b,1,1,1)
}
function parishPanel(p,mat,w,h,t,d=.022){
 for(let k of [-1,1]){
   bit(p,cube,mat,0,k*(h-t)*.5,0,w,t,d)
   bit(p,cube,mat,k*(w-t)*.5,0,0,t,h-2*t,d)
 }
}
function windowArch(q){
 const {wall,flag,green,glaze,iron,cream,old}=parish
 const f=groupAt(parishWork,q.a,0,q.b)
 f.rotation.y=q.dir?q.s*HALF:q.s===1?0:PI
 const pane=(mat,u,y,b,w,h,d)=>bit(f,cube,mat,u,y,b,w,h,d)
 for(let s of [-1,1]){
   pane(old,.723*s,3.042,0,.092,3.817,.354)
   pane(cream,.704*s,3.042,-.137,.086,3.743,.108)
   pane(green,.716*s,3.042,.154,.095,3.743,.106)
   pane(wall,.782*s,3.346,-.236,.114,4.565,.088)
   pane(cream,s*.793,3.062,.215,.108,3.773,.101)
 }
 // The plaster beneath the arch is returned to the rebate in the sash.
 function vault(side,material,hollow,r,s,depth){
   const g=new T.Shape()
   for(let i=0;i<=24;i++){
       const a=i*PI/48
       const x1=cos(a)*r*side,y1=sin(a)*r
       if(!i)g.moveTo(x1,y1)
       else g.lineTo(x1,y1)
   }
   if(hollow){
     for(let i=24;i>=0;i--)g.lineTo(cos(i*PI/48)*s*side,sin(i*PI/48)*s)
   }else {g.lineTo(0,.809);g.lineTo(side*.766,.809)}
   g.closePath()
   bit(f,new T.ExtrudeGeometry(g,{depth,bevelEnabled:false}),material,0,4.861,-depth*.5,1,1,1)
 }
 for(let s of [-1,1]){
   vault(s,flag,false,.756,0,.39)
   vault(s,cream,true,.755,.677,.253)
   vault(s,old,true,.694,.649,.175)
 }
 pane(flag,0,1.138,.014,1.892,.14,.683)
 pane(cream,0,1.218,-.026,1.558,.081,.434)
 pane(old,0,1.294,-.016,1.439,.082,.19)
 pane(old,0,4.835,.021,1.42,.103,.209)
 for(let i=-1;i<=1;i++)pane(green,.347*i,3.06,.018,.03,3.586,.081)
 for(let j=1;j<8;j++)pane(green,0,1.29+j*.446,.021,1.409,j===4?.068:.031,j===4?.118:.081)
 for(let k=-2;k<=2;k++){
    const t=k*PI/6
    parishBeam(f,green,[0,4.844,.018],[.657*sin(t),4.844+.675*cos(t),.018],.04,.067)
 }
 const glass=new T.Shape()
 glass.moveTo(-.686,1.29);glass.lineTo(.686,1.29);glass.lineTo(.686,4.842)
 glass.absarc(0,4.842,.686,0,PI)
 glass.lineTo(-.686,1.29);glass.closePath()
 bit(f,new T.ShapeGeometry(glass),glaze,0,0,-.005,1,1,1).castShadow=false
 // Window-seat below, latch, ivory pull and nail heads.
 pane(cream,0,1.086,-.258,1.744,.128,.113)
 for(let s of [-1,1]){
   pane(cream,s*.694,.969,-.279,.089,.219,.132)
   pane(iron,s*.658,3.079,-.132,.064,.151,.058)
   copperPin(f,parish.brass,s*.658,3.12,-.164,.015)
 }
}
function reformedRoof(){
 const {oak,old,red,cream,dark,slate,pine,iron,brass,wall,flag,deep}=parish
 const base=6.853,rise=7.383,hip=8.941
 for(let k=0;k<4;k++){
   const side=groupAt(nave)
   side.rotation.y=HALF*k
   bit(side,cube,cream,0,base-.164,8.316,16.936,.239,.263)
   bit(side,cube,dark,0,base-.017,8.443,17.193,.071,.297)
   bit(side,cube,cream,0,base+.102,8.527,17.231,.171,.332)
   bit(side,cube,oak,0,base+.258,8.482,17.398,.139,.593)
   const roof=skin(side,(s,t)=>[(s*2-1)*hip*(1-t),base+.247+rise*t,hip*(1-t)],4,16,slate)
   const attr=roof.geometry.attributes.uv
   for(let j=0;j<attr.count;j++){
      const v=attr.getY(j)
      attr.setXY(j,(attr.getX(j)-.5)*3.77*(1-v)+1.57,2.263*v)
   }
   parishBeam(side,old,[hip,base+.236,hip],[0,base+.314+rise,0],.146)
   bit(side,cube,cream,0,base-.24,7.918,16.19,.135,.294)
   bit(side,cube,wall,0,base-.642,7.948,16.19,.662,.128)
   for(let j=0;j<15;j++){
      bit(side,cube,flag,8.17,.206+.431*j,8.176,.537+(j%2)*.234,.422,.548+((j+1)%2)*.218)
   }
   for(let j=0;j<41;j++){
      bit(side,cube,cream,(j-20)*.416,base-.308,8.476,.138,.152,.183)
   }
 }
 slate.side=T.DoubleSide
 const roofPeak=base+rise+.05
 const top=groupAt(nave,0,roofPeak,0)
 function round(mat,h,r,y,r2=r,n=8){
   return bit(top,new T.CylinderGeometry(r2,r,h,n),mat,0,y,0,1,1,1)
 }
 round(cream,.664,1.21,0)
 round(old,.144,1.333,.352)
 round(cream,.171,1.239,.46)
 round(deep,1.831,.839,1.432)
 for(let i=0;i<8;i++){
   const f=groupAt(top)
   f.rotation.y=tau*i/8+PI/8
   bit(f,cube,cream,.392,1.451,.962,.132,1.88,.158)
   bit(f,cube,cream,.392,2.193,.963,.22,.274,.224)
   for(let j=0;j<11;j++){
     bit(f,cube,pine,0,.652+j*.147,.916,.693,.061,.195).rotation.x=.383
   }
 }
 round(cream,.204,1.142,2.388)
 round(old,.126,1.326,2.548)
 round(cream,.123,1.32,2.677)
 round(slate,.756,1.313,3.102,.711)
 round(slate,3.546,.711,5.251,.064)
 round(iron,1.39,.037,7.427)
 bit(top,knobShape,brass,0,7.171,0,.152,.183,.152)
 bit(top,cube,brass,.119,7.822,0,1.076,.041,.036)
 bit(top,cube,brass,.503,7.822,0,.324,.268,.05).rotation.z=.478
 const cross=groupAt(parishWork)
 for(let s of [-1,1]){
   bit(cross,cube,dark,s*3.637,6.456,0,.223,.311,16.221)
   for(let i=0;i<7;i++)bit(cross,cube,old,0,6.53,(.67+i*1.141)*s,16.283,.139,.153)
 }
 bit(cross,cube,dark,0,6.342,0,.308,.436,16.28)
 for(let t of [-1.539,1.539])for(let s of [-1,1]){
   parishBeam(cross,oak,[0,5.278,t],[1.397*s,6.407,t],.158)
   parishBeam(cross,dark,[0,5.478,t],[0,6.39,t+1.068*s],.154)
 }
}


// Timber high enough that the hexagonal canopy catches the sun.
// The two columns and the pulpit are all concentric turnings.
function centreAisle(){
 const {pine,oak,green,red,pedestal,cream,wall,old,dark,rope,brass}=parish
 const floor=skin(nave,(s,t)=>[16.54*(s-.5),.001,16.54*(.5-t)],2,2,pine,7.6,6.3)
 const ciel=skin(nave,(s,t)=>[16.52*(s-.5),6.578,16.52*(t-.5)],2,2,wall,4.89,4.89)
 for(let b of [-1.539,1.539]){
   const q=groupAt(parishWork,.018,0,b)
   bit(q,cube,dark,0,.051,0,.581,.102,.581)
   bit(q,cube,pedestal,0,.418,0,.468,.726,.468)
   bit(q,cube,dark,0,.77,0,.537,.098,.537)
   bit(q,vessel([[.205,.811],[.243,.835],[.247,.879],[.229,.915],[.212,.919],[.217,.941],[.214,.97],[.179,.979],[.176,1.059],[.164,2.761],[.146,5.161],[.187,5.174],[.189,5.21],[.175,5.229],[.155,5.277],[.194,5.384],[.22,5.407],[.258,5.526],[.247,5.553],[.255,5.606],[.281,5.612]],20),cream,0,0,0,1,1,1)
   bit(q,cube,cream,0,5.651,0,.596,.089,.596)
   bit(q,cube,pedestal,0,5.946,0,.312,.534,.312)
   for(let j=0;j<4;j++){
     const c=groupAt(parishNear,.018,0,b)
     c.rotation.y=j*HALF
     const f=groupAt(c,0,.439,.242)
     parishPanel(f,oak,.324,.51,.027)
     for(let k of [-1,1])copperPin(c,brass,.202*k,.655,.241,.012)
   }
   softSpot(S,dutch.u+.018,dutch.v+b,1.936,1.649,dutch.y+.006,.78)
 }
 const line=(pts,r=.023)=>bit(parishNear,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),Math.max(18,pts.length*2),r,7),rope,0,0,0,1,1,1)
 let spiral=[[0,6.551,-.709],[.057,4.789,-.792],[.116,2.07,-1.27]]
 for(let i=0;i<72;i++){
   const d=i*tau/13
   spiral.push([.018+sin(d)*.206,1.792-i*.0049,-1.539+cos(d)*.206])
 }
 spiral.push([-.143,1.336,-1.849],[-.185,1.071,-1.859],[-.232,.935,-1.808],[-.266,.884,-1.72],[-.294,.886,-1.602],[-.24,.956,-1.512],[-.18,1.446,-1.585])
 line(spiral)
 for(let s of [-1,1]){
    bit(parishWork,cube,old,s*7.943,.092,0,.08,.184,15.98)
    bit(parishWork,cube,cream,s*7.943,.197,1.837,.107,.046,12.27)
    for(let k=0;k<2;k++)bit(parishWork,cube,old,s*4.546,.097,k?7.932:-7.932,6.94,.194,.094)
 }
}
function churchPews(){
 const {dark,old,oak,red,cream,pedestal,pine,green,brass,iron}=parish
 function run(a,b,len,dir,seat,n,box){
   const root=groupAt(parishWork,a,0,b),fine=groupAt(parishNear,a,0,b)
   root.rotation.y=fine.rotation.y=dir
   for(let s of [-1,1]){
      const end=groupAt(root,s*(len/2-.041),0,.002)
      end.rotation.y=s*HALF
      bit(end,cube,seat,0,.456,0,.511,.88,.077)
      bit(end,cube,dark,0,.041,0,.562,.082,.104)
      bit(end,cube,dark,.003,.876,0,.574,.047,.121)
      bit(end,cube,oak,0,.91,0,.539,.026,.109)
      const raised=groupAt(end,0,.474,.044)
      parishPanel(raised,oak,.389,.646,.031,.015)
      for(let k of [-1,1]){
         bit(end,cube,dark,k*.227,.454,0,.047,.792,.089)
         copperPin(end,brass,k*.215,.768,.058,.013)
      }
   }
   bit(root,cube,seat,0,.466,.04,len-.094,.063,.432)
   bit(root,cube,pedestal,0,.426,.237,len-.049,.101,.031)
   bit(root,cube,seat,0,.57,-.18,len-.126,.719,.064).rotation.x=-.081
   bit(root,cube,dark,0,.928,-.208,len+.032,.042,.128)
   bit(root,cube,oak,0,.967,-.208,len+.024,.037,.11)
   for(let j=0;j<n;j++){
     const x=(j-(n-1)*.5)*(len-.119)/n
     const stile=groupAt(fine,x,.667,-.237)
     stile.rotation.x=-.081
     parishPanel(stile,oak,(len-.12)/n-.077,.384,.032)
     if(j>0){
       const end=(j/n-.5)*(len-.156)
       bit(root,cube,old,end,.25,.04,.059,.457,.33)
       bit(root,cube,old,end,.692,-.224,.047,.435,.061)
     }
   }
   if(box){
     bit(root,cube,green,0,.335,.438,len-.021,.671,.052)
     bit(root,cube,dark,0,.664,.436,len+.034,.052,.09)
     for(let j=0;j<n;j++){
       const u=groupAt(fine,(j-(n-1)/2)*len/n,.354,.467)
       parishPanel(u,old,len/n-.06,.442,.027)
       for(let s of [-1,1])copperPin(u,brass,.391*s,.122,.015,.013)
     }
   }
   for(let k=0;k<3;k++){
     const scar=groupAt(fine,(k-1)*1.235,.506,.182),angle=.067+.012*k
     parishBeam(scar,old,[-.015,0,-angle],[.031,0,.015],.008)
   }
   const sm=softSpot(S,dutch.u+a,dutch.v+b,len+.975,1.383,dutch.y+.003,.746)
   sm.rotation.order='YXZ';sm.rotation.y=dir
 }
 for(let s of [-1,1]){
   for(let k=0;k<6;k++)run(s*3.857,-3.246+.993*k,4.641,0,k===0?green:pedestal,4,false)
   run(7.374*s,.974,6.982,-s*HALF,s===1?red:oak,6,true)
 }
 for(let r of dutch.hazards.filter(q=>q.kind==='stool')){
   const q=groupAt(parishNear,r.x-dutch.u,0,r.z-dutch.v)
   q.rotation.y=.127*sin(r.z)
   bit(q,cube,old,0,r.h-.026,0,r.w*2,.052,r.d*2)
   bit(q,cube,oak,0,r.h-.048,0,r.w*1.99,.028,r.d*2+.012)
   bit(q,cube,pedestal,0,.119,0,.551,.071,.037)
   for(let k of [-1,1]){
     bit(q,cube,old,r.w*.712*k,r.h*.452,0,.052,r.h-.041,r.d*1.66).rotation.z=.187*k
     for(let s of [-1,1]){
       copperPin(q,iron,r.w*.649*k,r.h+.001,r.d*s*.653,.012).rotation.x=HALF
     }
   }
   softSpot(S,r.x,r.z,1.052,.803,dutch.y+.007,.793)
 }
}
function highPulpit(){
 const {dark,pedestal,old,oak,green,cream,brass,red,deep,linen}=parish
 const p=groupAt(parishWork,0,0,6.953)
 const upper=groupAt(parishNear,0,0,6.953)
 bit(p,cube,old,0,.087,.041,5.311,.168,2.073)
 bit(p,cube,dark,0,.184,.041,5.237,.067,2.062)
 bit(p,cube,pedestal,0,.266,.144,5.023,.124,1.787)
 bit(p,vessel([[.68,.309],[.619,.335],[.561,.407],[.399,.465],[.353,.695],[.39,.723],[.376,.783],[.311,.861],[.307,1.022],[.483,1.148],[.886,1.295],[.898,1.421],[.996,1.452],[1.009,1.513]],24),pedestal,0,0,-.077,1,1,1)
 // Octagonal rails and scalloped edge around a round, open-backed preaching desk.
 for(let k=0;k<12;k++){
   const f=groupAt(p,0,0,-.077),g=groupAt(upper,0,0,-.077)
   f.rotation.y=g.rotation.y=k*tau/12
   if(k!==3&&k!==2){
     bit(f,cube,old,0,2.012,.896,.501,1.037,.096)
     bit(f,cube,dark,0,2.537,.911,.557,.065,.206)
     bit(f,cube,pedestal,0,2.603,.922,.581,.081,.232)
     const inset=groupAt(f,0,2.016,.943)
     parishPanel(inset,oak,.417,.861,.032,.029)
     const rail=groupAt(g,0,2.012,.95)
     parishPanel(rail,dark,.326,.727,.018,.026)
     bit(g,cube,green,0,2.012,.956,.244,.588,.017)
     bit(g,cube,pedestal,0,2.021,.975,.169,.169,.017).rotation.z=PI/4
     copperPin(g,brass,0,2.021,.991,.03)
   }
   bit(f,cube,cream,0,4.346,1.299,.735,.18,.193)
   bit(f,cube,old,0,4.449,1.389,.804,.114,.161)
   bit(f,cube,dark,0,4.514,1.437,.816,.048,.094)
   bit(f,cube,oak,0,4.268,1.206,.691,.071,.138)
   bit(f,cube,pedestal,0,4.523,1.325,.786,.053,.24)
   for(let j=0;j<4;j++)bit(g,cube,brass,(j-1.5)*.157,4.28,1.403,.061,.066,.045)
 }
 bit(p,coinShape,oak,0,4.364,-.077,1.333,.163,1.333)
 bit(p,coinShape,cream,0,4.276,-.077,.889,.056,.889)
 bit(p,coinShape,brass,0,4.225,-.077,.2,.074,.2)
 bit(p,cube,red,0,4.112,.829,.659,4.18,.146)
 for(let s of [-1,1]){
   bit(p,cube,cream,s*.364,4.106,.852,.098,4.107,.224)
   parishBeam(p,old,[s*.116,5.904,.807],[s*1.156,4.514,-.439],.073)
   parishBeam(p,old,[s*.074,4.251,.653],[s*.073,4.177,-.051],.059)
   bit(p,cube,cream,s*.193,2.728,-.994,.39,.063,.48).rotation.z=-.061*s
   bit(p,cube,dark,s*.197,2.672,-.994,.407,.059,.5).rotation.z=-.061*s
 }
 bit(p,cube,green,0,2.364,-1.104,.88,.711,.039)
 bit(upper,cube,brass,0,2.065,-1.134,.878,.021,.006)
 // Dog-leg staircase, balusters following the rise.
 for(let k=0;k<=7;k++){
    const y=.193*(k+1),z=-1.261+k*.328
    bit(p,cube,pedestal,3.071,y*.5,z,.837,y,.348)
    bit(p,cube,oak,3.071,y,z,.914,.059,.378)
    for(let s of [-1,1]){
       const a=3.071+s*.396
       bit(p,vessel([[.046,0],[.045,.151],[.029,.181],[.041,.269],[.039,.32],[.017,.462],[.025,.501],[.035,.533],[.037,.724]],8),old,a,y,z,1,1,1)
    }
 }
 for(let s of [-1,1]){
   const a=3.071+s*.396
   parishBeam(p,old,[a,.893,-1.331],[a,2.295,1.069],.11)
   bit(p,cube,old,a,.479,-1.413,.131,.991,.132)
   bit(p,knobShape,pedestal,a,1.044,-1.413,.094,.108,.094)
 }
 bit(p,cube,old,1.845,1.475,.521,1.749,.148,.879)
 bit(p,cube,pedestal,1.689,1.658,.898,2.097,1.263,.078)
 bit(p,cube,dark,1.746,2.319,.89,2.222,.094,.13)
 softSpot(S,dutch.u,dutch.v+6.441,7.818,4.107,dutch.y+.005,.832)
}


function templeGates(){
 const {old,pedestal,iron,cream,dark,oak,green,flag,brass,pewter}=parish
 for(let isSide of [false,true]){
   const a=isSide?8.178:0,b=isSide?-5.007:-8.178,dir=isSide?-HALF:0
   const h=isSide?2.696:2.944,w=isSide?1.409:2.016
   const f=groupAt(parishWork,a,0,b),g=groupAt(parishNear,a,0,b)
   f.rotation.y=g.rotation.y=dir
   bit(f,cube,flag,0,-.135,-.428,w+.49,.296,1.252)
   bit(f,cube,dark,0,.025,-.127,w+.107,.047,.558)
   bit(f,cube,old,0,h-.026,0,w+.122,.059,.456)
   bit(f,cube,cream,0,h+.07,-.292,w+.716,.299,.183)
   bit(f,cube,dark,0,h+.194,-.331,w+.739,.065,.271)
   bit(f,cube,cream,0,h+.236,-.366,w+.871,.048,.295)
   bit(f,cube,cream,0,h+.314,-.381,w+.97,.126,.325)
   for(let s of [-1,1]){
     const ex=s*(w*.5+.124)
     bit(f,cube,old,s*(w*.5-.018),h*.5,-.029,.064,h,.42)
     bit(f,cube,cream,s*(w*.5+.054),h*.5,.237,.187,h,.08)
     bit(f,cube,cream,ex,h/2,-.294,.269,h,.173)
     bit(f,cube,cream,ex,.159,-.3,.334,.287,.223)
     bit(f,cube,pedestal,ex,.315,-.305,.358,.039,.258)
     for(let k=0;k<3;k++){
        bit(f,cube,cream,ex,h-.231+k*.064,-.326,.284+.031*k,.047,.2+.032*k)
     }
     for(let j=0;j<5;j++)bit(g,cube,cream,ex+(j-2)*.043,h*.512,-.378,.025,h-.707,.026)
     if(isSide&&s===1)continue
     const latched=!isSide&&s===1
     const length=isSide?w-.083:w*.5-.055-.112*s
     const p=groupAt(latched?S:f,latched?dutch.u+.97:s*(w*.5-.042),latched?dutch.y:0,latched?dutch.v+b-.456:-.467)
     if(latched)dutch.gate=p
     else p.rotation.y=.985*PI
     const leaf=groupAt(p,-s*length/2,0,0)
     bit(leaf,cube,green,0,h*.49,0,length,h-.098,.088)
     for(let k of [-1,1]){
       const q=groupAt(leaf)
       q.rotation.y=k<0?PI:0
       for(let j=0;j<3;j++){
         const dy=h*.305
         const r=groupAt(q,0,.146+(j+.5)*dy,.046)
         parishPanel(r,old,length-.172,dy-.097,.042,.032)
         parishPanel(r,green,length-.273,dy-.199,.034,.039)
         bit(r,cube,green,0,0,.014,length-.347,dy-.279,.047)
       }
       for(let yh of [.291,h-.369]){
         bit(q,cube,iron,s*k*length*.324,yh,.075,length*.376,.05,.039)
         for(let j=0;j<3;j++)copperPin(q,pewter,s*k*length*(.175+j*.134),yh,.092,.016)
       }
       const pull=-s*k*(length*.5-.114)
       bit(q,cube,iron,pull,1.064,.071,.107,.202,.042)
       copperPin(q,brass,pull,1.108,.116,.048)
       copperLoop(q,iron,pull,1.051,.129,.068,.014)
       if(latched){
         for(let l of [.141,.29,.51]){
           bit(q,cube,iron,pull,l,.107,.169,.039,.049)
           copperPin(q,brass,pull-.059,l,.14,.014)
           copperPin(q,brass,pull+.059,l,.14,.014)
         }
         const latch=groupAt(q,pull,0,.109)
         bit(latch,cube,pewter,0,.301,-.002,.047,.582,.041)
         bit(latch,cube,brass,0,.342,.037,.062,.055,.103)
         copperLoop(latch,brass,0,.298,.1,.067,.016)
         copperPin(latch,brass,0,.59,.003,.036)
         ;(dutch.bolts??=[]).push(latch)
       }
     }
     if(latched)pressPanels(p)
   }
   bit(f,cube,cream,0,h+.033,.242,w+.316,.162,.078)
   if(!isSide)for(let s of [-1,1]){
     const d=w/2+.438
     parishBeam(f,cream,[d*s,h+.454,-.352],[0,h+1.062,-.352],.156,.303)
     parishBeam(g,old,[d*s,h+.524,-.359],[0,h+1.132,-.359],.067,.343)
     for(let j=0;j<8;j++){
      bit(g,cube,cream,s*(j+.5)*d/8,h+.416+.241*(1-j/8),-.293,d/8+.01,.514*(1-j/8),.118)
     }
   }
 }
}

