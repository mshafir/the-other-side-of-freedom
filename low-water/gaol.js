// The cell is a reconstruction, not a floor plan. Evidence for this reuse
// of the barracks is discussed in review/Brunswick-evidence.md. The middle
// opening sits under the gallery and has a low hatch for passing a cup.
function buildBay(){
 const set=groupAt(barred)
 const dark=surface('old_planks_02',0x745436),oak=paintedPlank(0x997955)
 const rubbed=surface('raw_plank_wall',0x9b714b)
 const red=surface('distressed_painted_planks',0x7c3723)
 const hardware=new T.MeshStandardMaterial({color:0x493931,roughness:.52,metalness:.27,
   normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.124,.124)})
 const bronze=new T.MeshStandardMaterial({color:0x986639,roughness:.49,metalness:.29,map:texture('rock_face_03Diffuse')})
 const ash=surface('worn_plaster_wall',0x8a7b65),chalk=surface('rock_face_03',0xcfb595)
 const black=new T.MeshLambertMaterial({color:0x1d150d})
 const materials=[dark,oak,rubbed,red,hardware,bronze,ash,chalk,black]
 const cut=(mat,a,h,b,w,d,l)=>bit(set,cube,mat,a,h,b,w,d,l)
 const peg=(u,h,v,r=.014,mat=hardware)=>bit(set,knobShape,mat,u,h,v,r,r,.008)
 const round=(mat,u,h,v,r,d)=>bit(set,rigSpar,mat,u,h,v,r,d,r)
 const hoop=(mat,u,h,v,r,t)=>bit(set,new T.TorusGeometry(r,t,7,27),mat,u,h,v,1,1,1)
 // Slate and wooden planks meet along a worn front arris.
 const span=1.782
 for(let i=-7;i<=7;i++){
   const a=.244*i
   cut(i%4?oak:rubbed,a,-.062+.003*sin(i),.917,.242,.162,3.783)
   cut(dark,a,2.663,.875,.242,.147,3.844)
   for(let v of [-.827,.124,2.38])round(hardware,a-.066,.02,v,.008,.009)
 }
 for(let i=-4;i<=4;i++){
   cut(chalk,i*.472,-.146,-1.247,.463,.327+.016*sin(i*3.824),.686+.124*sin(i*3.116))
 }
 cut(ash,0,1.287,2.618,3.743,2.804,.24)
 for(let x0 of [-1.719,-.864,0,.864,1.719]){
   cut(dark,x0,2.572,.817,.128,.164,3.672)
 }
 cut(black,0,1.867,2.427,1.348,.833,.15)
 for(let b of [-1,1]){
   cut(dark,.738*b,1.863,2.419,.137,.993,.198)
   cut(oak,0,1.863+b*.447,2.414,1.603,.113,.245)
   cut(dark,b*span,1.291,.81,.173,2.682,3.163)
   cut(ash,b*1.833,1.24,.805,.075,2.713,3.671)
   cut(oak,b*1.774,.275,.808,.047,.49,3.667)
   cut(dark,0,b*.298+1.864,2.271,1.445,.041,.068)
 }
 for(let i=-4;i<=4;i++)round(hardware,i*.146,1.867,2.295,.022,.84)
 // A heavy frame around the door. A shoulder-width grille for visiting.
 for(let s of [-1,1]){
   const u=s*.982
   cut(dark,u,1.158,-.944,.23,2.442,.234)
   cut(oak,u,1.196,-1.07,.226,2.301,.034)
   cut(hardware,u,.141,-1.086,.248,.192,.029)
   cut(rubbed,s*.788,1.213,-.918,.127,2.278,.171)
   for(let i=0;i<3;i++){
      const h=.273+i*.847
      const off=s*(i===1?.719:.78)
      cut(hardware,off,h,-1.034,.508,.069,.026)
      round(hardware,s*.875,h,-1.092,.019,.159)
      for(let d of [0,.089,-.093])peg(off+d,h,-1.054)
      peg(u,h+.152,-1.09,.018)
   }
   for(let k=0;k<8;k++){
     cut(chalk,s*(1.177+(k%2?.136:.229)),k*.322+.136,-.994,k%2?.538:.733,.309,.143+.041*sin(k*3.43))
     cut(chalk,s*1.749,k*.319+.138,-.984,.228,.312,.14)
   }
   cut(oak,0,s*.491+1.796,-.938,1.62,.114,.168)
 }
 cut(dark,0,2.391,-1.003,2.484,.157,.29)
 cut(oak,0,2.344,-1.073,2.499,.046,.223)
 for(let k=-5;k<=5;k++)round(hardware,k*.126,1.786,-.944,.021,.96)
 for(let l of [-1,1]){
   cut(hardware,0,1.794+l*.281,-.963,1.566,.051,.041)
   for(let k=-5;k<=5;k++)peg(k*.126,1.794+l*.281,-.988,.012)
 }
 cut(oak,0,.166,-.948,1.642,.231,.13)
 cut(black,0,.261,-.948,1.635,.025,.156)
 cut(rubbed,0,.291,-.948,1.642,.057,.147)
 for(let k of [-1,1]){
    for(let i=0;i<2;i++)round(hardware,k*((k<0?.559:.529)+i*(k<0?.087:.117)),.793,-.972,.022,.985)
 }
 // The hatch aligns with the ledge on the player's right.
 cut(hardware,-.544,.373,-1.008,.432,.058,.039)
 round(hardware,-.279,.781,-.956,.017,.966)
 cut(hardware,-.476,.751,-1.008,.449,.043,.047)
 round(hardware,-.412,.998,-.952,.019,.545)
 cut(hardware,.786,.951,-1.074,.546,.117,.026)
 for(let h of [.902,.956,1.003])peg(.943,h,-1.087)
 cut(bronze,.739,.753,-1.144,.097,.105,.058)
 hoop(hardware,.739,.834,-1.148,.041,.0085)
 hoop(bronze,.739,.765,-1.176,.022,.005)
 cut(black,.739,.764,-1.179,.011,.039,.006)
 peg(.739,.777,-1.18,.01,black)
 // The water in the basin catches the light from the grille.
 for(let [u,v,r]of [[1.237,1.591,.239],[-1.358,1.611,.182]]){
    const bucket=vessel([[0,.02],[r*.86,.018],[r,.302],[r-.017,.305],[r-.063,.042],[0,.043]],14)
    bit(set,bucket,rubbed,u,.022,v,1,1,1)
    for(let h of [.071,.258])round(hardware,u,.018+h,v,r*(.905+.39*h),.033)
    round(black,u,.145,v,r*.911,.018)
    softSpot(barred,u,v,1,1,.024,.91)
 }
 softSpot(barred,.045,.29,2.911,2.266,.025,.94)
 softSpot(barred,-.528,-.317,1.386,.866,.03,.87)
 for(let v of [-.936,1.81])softSpot(barred,0,v,4.907,.74,.023,.744)
 // Short diagonal braces between the wall and the gallery beam.
 for(let a of [-10,-4,4,10])for(let s of [-1,1]){
   cut(oak,a+.416*s,2.357,-1.891,.127,1.237,.174).rotation.z=-s*.796
   peg(a+.717*s,2.689,-1.982,.024)
   cut(hardware,a,1.916,-1.974,.203,.118,.038)
   peg(a,1.913,-1.993,.021)
 }
 for(let [i,mat]of [red,dark].entries()){
    const u=i?-14:14
    for(let j=-4;j<=4;j++)cut(mat,u+j*.179,1.174,2.695,.177,2.371,.094)
    for(let h of [.171,1.199,2.209]){
       cut(hardware,u,h,2.612,1.701,.062,.043)
       for(let d=-3;d<=3;d++)peg(u+.235*d,h,2.585,.019)
    }
    hoop(hardware,u-.456,1.064,2.597,.071,.009)
    cut(black,u,1.651,2.613,.561,.286,.05)
    for(let n=-2;n<=2;n++)round(hardware,u+n*.112,1.646,2.56,.012,.269)
 }
 for(let m of materials)joinByMaterial(set,m)
}
buildBay()


function offerDrink(){
 gaolView.sip=time
}


const gripAtRest=cupSleeve.quaternion.clone()
const cupRotation=new T.Quaternion(),cupCoord=new V(),jugAim=new V(),sleeveEnd=new V()
// Lower lip on the seated figure, in the original sculpt's units.
// The collar, the bend from the hips and the breath apply before the
// model's scale. Follow these in the same order as the skin shader.
const lipAnchor=new V(.019,.706,.166),chinPoint=new V(.02,.649,.318)
const tipHead=new T.Euler(0,0,0,'YXZ'),lipTurn=new T.Quaternion()
function lowerLip(out){
 const a=visitorMotion.value,tuck=gaolView.tuck.value
 const bend=gaolView.reach.value
 lipTurn.setFromEuler(tipHead.set(-a.y,-a.x,0))
 out.copy(lipAnchor).sub(chinPoint).applyQuaternion(lipTurn).add(chinPoint)
 out.x+=.012*tuck-.014*bend-.037*a.w
 out.y+=.005*a.z-.021*a.w-.108*bend+.021*tuck
 out.z-=.004*a.z+.076*a.w+.31*bend
 return (prisoner.children[0]||prisoner).localToWorld(out)
}
function reachingThrough(){
 const age=time-gaolView.sip
 cupSleeve.scale.y=1;cupSleeve.quaternion.copy(gripAtRest)
 if(age<0||age>3.61||time-gaolView.drop<3)return
 const sip=gaolView.tuck.value
 const reach=smooth((age-.306)/.837)-smooth((age-2.309)/.927)
 const close=smooth((2.12-dist(183,122.086))/.757)*smooth((1.21-abs(x-183))/.504)
 if(!close)return
 const lean=reach*close
 // Come up to the opening before extending the pot. Wait for the
 // prisoner to give it back before withdrawing the shoulder. In
 // reduced motion keep the same eye height and heading throughout.
 const bow=close*(smooth(age/.879)-smooth((age-2.733)/.877))
 C.position.x+=(183.004-C.position.x)*bow
 if(!prefs.still)C.position.y+=(gaolFloor+1.004-C.position.y)*bow
 C.position.z+=(122.009-C.position.z)*bow
 // In world space the far rim should remain at the mouth as the cup
 // tilts. Aim the linen sleeve at the player's elbow, even mid-turn.
 const inv=C.quaternion.clone().invert()
 cupRotation.setFromEuler(new T.Euler(-.012-.265*sip,PI-.023,.012*sin(age*8),'YXZ'))
 cupCoord.set(.001,.179,-.081).applyQuaternion(cupRotation)
 lowerLip(jugAim)
 jugAim.sub(cupCoord)
 cupCoord.copy(cupHeld.position).applyQuaternion(cupRotation)
 jugAim.sub(cupCoord).sub(C.position).applyQuaternion(inv)
 handCup.position.lerp(jugAim,lean)
 cupRotation.premultiply(inv)
 handCup.quaternion.slerp(cupRotation,lean)
 handWater.position.y=.156-.019*sip-.018*smooth((age-1.582)/.631)
 followCupSleeve(lean)
}
function followCupSleeve(lean){
 sleeveEnd.set(.133,-.328,.047)
 sleeveEnd.sub(handCup.position).applyQuaternion(cupRotation.copy(handCup.quaternion).invert()).sub(cupSleeve.position)
 cupSleeve.scale.y+=lean*(clamp(sleeveEnd.length()/.47,.965,2.841)-1)
 cupSleeve.quaternion.slerp(cupRotation.setFromUnitVectors(up,sleeveEnd.normalize()),lean)
}

