
// A swinging timber jib, a double purchase at its head and a fixed drum.
// A crane is attested on a Brunswick wharf in 1730. The timbers, working
// tackle, small scow and positions here are reconstructions.
const handWharf={u:218,v:-.61,reach:4.25,day:-1}
const tarredOak=surface('old_planks_02',0x98795b),bruisedOak=surface('old_planks_02',0xe3b47f)
const wharfIron=new T.MeshStandardMaterial({color:0x493b2d,metalness:.463,roughness:.67,
      normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.243,.254)})
function shaftRing(parent,x,y,z,r,l,col){
 const o=bit(parent,lathe,col,x,y,z,r,l,r)
 o.rotation.z=HALF
 return o
}
function lashedRing(parent,x,y,z,r,n=6,axis=false){
 const o=groupAt(parent,x,y,z)
 let q=[]
 for(let j=0;j<=n*12;j++){
    const a=j*tau/12,l=r+.003*sin(a*3.17)+.002*cos(5*a)
    q.push([l*cos(a),j*.002687,l*sin(a)])
 }
 cable(o,q,.01786,0xc19862,n*23)
 if(axis)o.rotation.x=HALF
 return o
}
function ironSheave(parent,x,y,z,r,stay=-1){
 const body=groupAt(parent,x,y,z)
 shaftRing(body,0,0,0,r,.075,ironYard)
 for(let side of [-1,1]){
   shaftRing(body,side*.038,0,0,r+.009,.017,wharfIron)
   shaftRing(body,side*.061,0,0,r*.954,.034,bruisedOak)
   sawn(body,tarredOak,.081*side,r*.583*stay,0,.04,2.948*r,r*.799)
   shaftRing(body,side*.08,0,0,r*.25,.106,ironYard)
   bolt(body,yardBrass,side*.134,0,0,.023)
   bolt(body,wharfIron,side*.104,stay*r*1.662,0,.019)
 }
 return collectBoards(body)
}
// The operator and the drum use the same throw, wound radius and
// axle. Shorten the lever enough to clear the chest at the top.
const wharfCrank={throw:.219,wound:.212,height:1.067,depth:.748}
function wharfWinch(o){
 const {throw:reach,wound,height,depth}=wharfCrank
 const base=o.base,drum=o.drum=groupAt(base,0,height,depth)
 // Splayed foot, top trunnion, cap, two carrying timbers.
 sawn(base,tarredOak,0,.249,0,.526,.529,.561)
 bit(base,lathe,wheelEdge,0,.55,0,.374,.142,.374)
 bit(base,lathe,tarredOak,0,2.321,0,.204,3.521,.201)
 for(let y of [.678,1.221,3.313,3.712]){
    bit(base,lathe,wharfIron,0,y,0,.221,.093,.226)
    for(let j=0;j<8;j++)bolt(base,ironYard,.22*sin(j*.785),y,.22*cos(j*.785),.013)
 }
 for(let s of [-1,1]){
   sawn(base,tarredOak,s*.716,.121,0,.184,.198,2.353)
   sawn(base,bruisedOak,s*.678,.694,.74,.176,1.349,.216)
   sawn(base,bruisedOak,s*.677,.923,-.349,.16,1.914,.198).rotation.x=.587
   sawn(base,tarredOak,s*.679,.337,-.861,.22,.553,.233).rotation.x=-.309
   sawn(base,yardCedar,s*.687,1.349,.736,.231,.061,.263)
   for(let i=0;i<3;i++){
      sawn(base,wharfIron,s*.679,.328+.452*i,.733,.191,.079,.235)
      bolt(base,ironYard,s*.679,.329+.452*i,.858,.017)
   }
   sawn(base,tarredOak,s*.42,1.007,-.112,.138,1.446,.132).rotation.z=s*.408
   for(let x of [s*.185,s*.637]){
      bolt(base,rubbedEdge,x,.26,-.713,.023)
      bolt(base,wharfIron,x,.279,.642,.026)
   }
   shaftRing(base,s*.731,height,depth,.122,.132,wharfIron)
 }
 for(let z of [-.637,.46])sawn(base,bruisedOak,0,.174,z,1.577,.166,.192)
 shaftRing(drum,.016,0,0,.061,2.131,wharfIron)
 shaftRing(drum,0,0,0,wound-.024,1.238,bruisedOak)
 for(let s of [-1,1]){
    shaftRing(drum,s*.518,0,0,.274,.061,tarredOak)
    shaftRing(drum,s*.559,0,0,.284,.033,wharfIron)
    for(let n=0;n<8;n++){
       const a=.785*n
       bolt(drum,ironYard,s*.577,.238*cos(a),.238*sin(a),.015)
    }
 }
 // The rope is led up the back of the upright and over the eye of
 // rotation. Turning the jib alone does not raise the barrel.
 let spool=[]
 for(let i=0;i<=336;i++){
    const b=i*tau/14,r=wound+.027*clamp((i-302)/15)
    spool.push([.446-i*.002671,.003*cos(i*4)+r*sin(b),r*cos(b)])
 }
 cable(drum,spool,.0216,0xb69368,526)
 cable(base,[[-.386,height,depth-wound-.011],[-.384,1.48,.471],[-.326,2.829,.342],[-.264,3.878,.278],
   [-.241,4.202,.221],[-.185,4.331,.179],[0,4.412,0]],.0193,0xb59261,58)
 // Drum brake and the long two-handed crank.
 shaftRing(drum,-.92,0,0,.385,.126,tarredOak)
 shaftRing(drum,-.924,0,0,.399,.081,rubbedEdge)
 shaftRing(drum,-.999,0,0,.072,.034,wharfIron)
 for(let i=0;i<10;i++){
    const a=i*tau/10
    bolt(drum,wharfIron,-.996,.296*cos(a),.296*sin(a),.016)
    if(i%2===0)sawn(drum,wheelEdge,-.989,.163*cos(a),.163*sin(a),.019,.308,.047).rotation.x=a
 }
 const rocker=o.rocker=groupAt(base,-.912,1.451,.732)
 sawn(rocker,tarredOak,0,.067,.001,.179,.129,.318)
 sawn(rocker,bruisedOak,-.528,.116,.014,1.203,.112,.119)
 sawn(rocker,wharfIron,-1.058,.117,.014,.062,.123,.125)
 bolt(rocker,yardBrass,-.128,.118,.081,.019)
 bit(base,cube,wharfIron,-.831,1.072,.392,.073,.893,.066)
 threadLine(base,-.834,1.506,.396,-.838,1.569,.863,.037,wharfIron)
 shaftRing(drum,.872,0,0,.123,.164,wheelEdge)
 sawn(drum,rubbedEdge,.914,reach*.5,0,.059,reach+.094,.077)
 shaftRing(drum,.911,reach,0,.058,.074,wharfIron)
 shaftRing(drum,1.184,reach,0,.021,.529,rubbedEdge)
 shaftRing(drum,1.187,reach,0,.033,.47,yardCedar)
 for(let u of [.975,1.393])shaftRing(drum,u,reach,0,.037,.025,wharfIron)
 collectBoards(base);collectBoards(rocker);collectBoards(drum)
}
function jibArm(o){
 const base=o.base,jib=o.jib=groupAt(base)
 bit(jib,lathe,bruisedOak,0,4.516,0,.225,1.655,.221)
 for(let b of [3.857,4.12,5.173,5.298])bit(jib,lathe,wharfIron,0,b,0,.241,.079,.237)
 bit(jib,lathe,tarredOak,0,2.054,0,.251,.693,.258)
 for(let y of [1.758,2.328])bit(jib,lathe,ironYard,0,y,0,.269,.092,.277)
 for(let s of [-1,1]){
    sawn(jib,bruisedOak,s*.119,4.21,-2.057,.138,.202,4.681)
    sawn(jib,tarredOak,s*.113,3.052,-1.847,.146,.213,4.558).rotation.x=.523
    sawn(jib,tarredOak,s*.132,3.674,-1.822,.113,1.211,.139)
    for(let k of [0,1,2,3]){
       let z=-.315-k*1.24
       sawn(jib,wharfIron,s*.12,4.203,z,.155,.227,.108)
       bolt(jib,rubbedEdge,.205*s,4.214,z,.019)
    }
    for(let [y,z]of [[2.106,-.209],[3.127,-1.953],[3.762,-3.097]]){
       sawn(jib,ironYard,s*.116,y,z,.154,.232,.102).rotation.x=.523
       bolt(jib,wharfIron,.197*s,y,z,.026)
    }
    cable(jib,[[s*.152,5.119,.188],[s*.255,5.116,0],[s*.219,5.041,-.429],
       [s*.189,4.645,-2.285],[s*.176,4.309,-4.167],[s*.151,4.147,-4.302]],.024,0x715535,68)
 }
 for(let [y,z]of [[3.024,-1.804],[3.861,-3.223]])lashedRing(jib,0,y,z,.235,6,true).rotation.x=HALF+.521
 ironSheave(jib,0,4.407,-4.161,.128)
 ironSheave(jib,0,4.386,-.297,.098)
 cable(jib,[[0,4.418,.015],[0,4.505,-.237],[0,4.518,-.597],[0,4.507,-1.861],
  [0,4.534,-4.133],[0,4.516,-4.238],[0,4.458,-4.279],[0,4.387,-4.302]],.019,0xa98056,49)
 // Shorter dead end of the same fall, coming back to the tip.
 bit(jib,lathe,wharfIron,0,4.123,-4.158,.053,.102,.051)
 collectBoards(jib)
 const hook=o.hook=groupAt(base)
 ironSheave(hook,0,0,0,.084,1).rotation.z=PI
 spoolCable(hook,[[0,-.069,0],[0,-.181,0],[.038,-.211,-.007],[.034,-.269,0],[-.026,-.273,0],[-.058,-.211,.008]],.018,wheelEdge,22)
 collectBoards(hook)
 o.falls=[playOut(base,.0197),playOut(base,.0197)]
}


function workingCask(o,i){
 const load=groupAt(o.base)
 const c=cast(load,'cask',0,0,1.395*i,.814)
 c.userData.onFit=()=>movingShadows(c)
 const yoke=groupAt(load)
 const slack=groupAt(load,0,.618,0)
 for(let s of [-1,1]){
   // A tucked bight below the belly, a second turn under the top hoop.
   const start=[s*.294,.62,.108]
   cable(yoke,[start,[s*.342,.364,.024],[s*.312,.136,-.081],[s*.287,.064,-.154],
    [s*.244,.064,-.221],[s*.176,.059,-.247],[s*.045,.052,-.281],[-s*.131,.057,-.276],
    [-s*.256,.061,-.172],[-s*.299,.068,0]],.0154,0xbe965e,68)
   cable(slack,[[.294*s,0,.108],[s*.238,.178,.079],[s*.095,.399,.043],
    [.047*s,.467,.037],[s*.029,.492,.039],[0,.504,0],[-.041*s,.484,-.014],
    [-.15*s,.302,-.036],[-.24*s,.156,-.065],[-.312*s,-.021,-.069]],.014,0xd2a96d,41)
 }
 for(let k=0;k<2;k++)loopAt(yoke,0,.604+k*.026,0,.331,.015,0xc39761)
 collectBoards(yoke)
 const spot=softSpot(o.base,0,0,1.584,1.1,.013,.65)
 return {load,yoke,slack,spot,i}
}
function flourScow(o){
 const barge=o.barge=groupAt(o.base,0,-.611,-4.844)
 const shell=groupAt(barge);shell.rotation.y=HALF
 frameScow(shell,true)
 for(let i=-3;i<=3;i++)for(let k of [-1,0,1]){
   if(k>0&&abs(i)<2||k<0&&abs(i)<3||!k&&abs(i)<2)continue
   const c=cast(barge,'cask',i*.826+.022*cos(2*i+k),.803*k+.021*i,i*8.167+k,.78+.067*sin(k*2+i))
   c.position.y=.244
   c.userData.onFit=()=>movingShadows(c)
   softSpot(barge,i*.826,k*.829,1.377,1.223,.248)
 }
 for(let m of [-.661,.572]){
    cable(barge,[[-2.946,.244,m-.21],[-2.894,.706,m-.011],[-2.643,1.043,m+.04],[-2.316,1.108,m+.05],[-1.896,1.044,m+.081],
      [-1.417,1.063,m+.081],[-1.285,.886,m+.076],[-1.201,.422,m+.069],[-1.176,.267,m+.07]],.017,0x987346)
 }
 o.warps=[-1,1].map(s=>({s,tie:playOut(o.base,.0198)}))
 o.load=Array.from({length:3},(_,i)=>workingCask(o,i))
 o.mark=wharfSoot(o)
}
function wharfSoot(o,lip=.779){
 // Flour lifted by a hard landing. A few clumps settle on the boards.
 const n=325,a=new T.BufferGeometry(),points=new Float32Array(n*3)
 a.setAttribute('position',new T.BufferAttribute(points,3))
 const p=painted((g,w,h)=>{
    let r=g.createRadialGradient(24,24,2,24,24,24)
    r.addColorStop(0,'#fffde1ac');r.addColorStop(.45,'#fffde173');r.addColorStop(1,'#fff4ce00')
    g.fillStyle=r;g.fillRect(0,0,w,h)
 },48,48)
 const poof=new T.Points(a,new T.PointsMaterial({size:.125,map:p,depthWrite:false,transparent:true,opacity:.67}))
 poof.frustumCulled=false
 poof.visible=false
 o.base.add(poof)
 return (t,barrel)=>{
   poof.visible=t<2.532&&t>=0
   if(!poof.visible)return
   poof.position.copy(barrel.load.position)
   poof.material.size=.159+.117*t
   poof.material.opacity=(1-smooth(t/2.583))*.107
   for(let i=0;i<n;i++){
     let q=t*(1+.533*cos(2.361*i))
     let y=lip+.052*sin(3.561*i)+q*.666-q*q*(i%5?.176:1.614)
     points[3*i]=-(.16+.287*q)*cos(i*7.98)-.163*q*q
     points[3*i+1]=Math.max(.046,y)
     points[3*i+2]=.183+sin(2.781*i)*(.182+.286*q)+.149*q
   }
   a.attributes.position.needsUpdate=true
 }
}
function brakeCord(o){
 const rag=o.rag=groupAt(o.base)
 rag.scale.setScalar(.718)
 const tie=surface('rough_linen',0xed2613)
 tie.side=T.DoubleSide
 for(let j=0;j<4;j++)bit(rag,lathe,tie,0,-.014+j*.016,0,.032,.029,.031).rotation.x=-.168*cos(j)
 bit(rag,knobShape,tie,.022,.017,.023,.054,.067,.039)
 for(let s of [-1,1])skin(rag,(u,v)=>{
   const ripple=.028*sin(9.5*u+1.36*v)*v
   return [s*(.029+v*.169)+ripple+.029*sin(4*v),.017-(s>0?.221:.33)*v+.072*u+.035*sin(11*v+u),
     .029+(.098*u-.057)*v+.061*v+.123*v*v+.026*u+.017*cos(8*v+3*u)]
 },6,17,tie,.4,.51)
 const toggle=o.toggle=groupAt(o.base)
 toggle.scale.set(1,.744,1)
 const timber=surface('raw_plank_wall',0xce9254)
 const handle=vessel([[0,-.182],[.016,-.18],[.022,-.173],[.022,-.158],[.018,-.147],[.016,-.086],[.018,-.041],[.017,.011],
      [.016,.071],[.018,.106],[.023,.12],[.029,.129],[.029,.136],[.025,.144],[.021,.151],[0,.155]],24)
 const uv=handle.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.31+uv.getX(i)*.086,.076+uv.getY(i)*.243)
 bit(toggle,handle,timber,0,-.034,0,1,1,1)
 for(let j=0;j<5;j++)bit(toggle,lathe,darkerHemp,0,.096-j*.01,0,.03,.014,.03).rotation.x=-.22
 const hand=o.hand=groupAt(o.base)
 o.sleeve=makeFist(hand)
 o.blind=playOut(o.base,.0117)
 const m=o.blind.line.material
 m.color.setHex(0x967145)
 m.roughness=.914
 m.customProgramCacheKey=()=>'tarred-hemp'
 m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 coil=vMapUv;
     float strand=18.849556*(coil.x-.6923*coil.y);
     float wisps=sin(17.*strand+coil.y*82.49+sin(strand));
     float light=.91+.284*cos(strand)+.081*wisps;
     float visibility=1.-smoothstep(.163,1.748,fwidth(strand));
     diffuseColor.rgb*=mix(1.,light,visibility);
    `)
 }
 collectBoards(toggle);collectBoards(rag)
 hand.visible=false
}
function setWharf(){
 const old=seed;seed=391350
 const o=handWharf
 const base=o.base=groupAt(S,o.u,.78,o.v)
 wharfWinch(o);jibArm(o);flourScow(o);brakeCord(o)
 // The man who asked Boston to take the sweep works the scow. His
 // neighbor from the second thwart is cranking on the wharf above.
 const h=1.743
 o.gear=actorAt('wharfWind','bow','micah',o.u+1.153,o.v+1.172,PI,h,'wharf',{gear:movementRig('micah',h,true),tint:0x647f92})
 const hold=o.guide=wharfCup({}).arm
 o.cox=actorAt('wharfBoat','cox','sailor',o.u-1.16,-5.129,0,1.813,'wharf',{sleeve:hold,tint:0xb3a78c})
 o.guy=playOut(o.base,.011)
 o.end=playOut(o.base,.0125)
 base.visible=false
 movingShadows(o.drum,o.rocker,o.jib,o.hook,o.barge,o.toggle,o.rag,...o.load.map(b=>b.yoke))
 seed=old
}
setWharf()
