
// Enter from the south. The two plans in the Christ Church archive show
// the pulpit on the north wall, with the chancel to our right. East-facing
// pews change direction across the aisle. We have removed several bays
// and left the sexton a landing at the foot of his ladder.
function readingDesk(set,env){
 const {scene,board,block,contact}=env
 const blue=0x79928d,trim=0x624029,core=0x85522e,shadow=0x4d3024
 const spindle=vessel([[.024,0],[.024,.053],[.018,.067],[.014,.119],[.028,.184],[.029,.209],[.022,.221],[.021,.242],[.016,.25],[.016,.267],[.022,.284],[.021,.297],[.014,.302],[.012,.389],[.019,.438],[.022,.466],[.021,.485]],12)
 const posted=timberFrame(set,surface('weathered_planks',0xd7c5a9),spindle)
 function baluster(x,y,z,h=1){
    posted.add(x,y,z,1.25,h,1.25)
 }
 // The stair, paneled drum, desk and canopy stand on the same axis.
 const u=-.428,z=-3.249
 block(-.019,-3.175,3.251,1.261);contact(.018,-3.038,4.613,2.19)
 for(let i=0;i<6;i++){
    const x=1.637-i*.256,t=.169*(i+1)
    board(x,.5*t,-3.393,.256,t,.849,core)
    board(x,t,-3.392,.307,.049,.915,trim)
    if(i<5)baluster(x,t,-2.991,1.129)
 }
 const cap=board(1.067,1.148,-2.985,1.524,.079,.089,trim)
 cap.rotation.z=-.598
 board(1.649,.412,-2.992,.107,.833,.115,core)
 bit(set,knobShape,0x805332,1.649,.897,-2.992,.081,.081,.081)
 // A rail projects from the east wall around a plain, cloth-covered table.
 const y=.181
 board(4.133,y*.5,0,1.416,y,2.797,trim)
 for(let s of [-1,1])board(4.087,.635,.643*s,.657,.969,.125,core)
 board(4.094,1.158,0,.861,.107,1.842,0x65412e)
 board(4.08,1.229,0,.942,.031,1.903,0xe6dfca,'worn_plaster_wall')
 const fall=surface('rough_linen',0xe6dbbd);fall.side=T.DoubleSide
 skin(set,(u,v)=>[3.611-.024*sin(tau*7*u)*(1-v),.925+.313*v+.025*(1-v)*cos(21*u),-.946+u*1.895],48,7,fall,1.56,.31)
 for(let s of [-1,1]){
    board(4.157,.848,1.355*s,1.211,.078,.087,trim)
    for(let i=0;i<6;i++)baluster(3.618+i*.186,.178,s*1.352,1.321)
    board(3.51,.558,1.327*s,.112,.86,.113,trim)
    board(3.451,.833,.877*s,.116,.084,.936,trim)
    for(let i=0;i<5;i++)baluster(3.462,.179,s*(.451+.175*i),1.291)
 }
 block(4.184,-.018,1.656,2.868)
 for(let [h,r,d,dye] of [[.074,.611,.146,trim],[.184,.541,.081,core],[.534,.397,.712,core],[.882,.516,.123,core],[.976,.62,.082,trim],[1.109,.693,.185,trim],[1.632,.665,.906,core],[2.047,.714,.122,trim],[2.139,.757,.086,core],[3.49,.877,.079,core],[3.59,.904,.136,shadow],[3.693,.963,.065,core]]){
    bit(set,new T.CylinderGeometry(r,h===.534?r+.147:r,d,8),dye,u,h,z,1,1,1)
      .rotation.y=PI/8
 }
 for(let i=-2;i<=2;i++){
    const frame=groupAt(set,u,0,z)
    frame.rotation.y=i*PI/4
    const panel=(w,h,d,v,tone)=>bit(frame,cube,tone,0,1.587,v,w,h,d)
    panel(.486,.774,.037,.618,0x543426)
    panel(.421,.703,.046,.632,0xab7648)
    panel(.359,.635,.049,.654,0x88552d)
    for(let s of [-1,1]){
       bit(frame,cube,0x60361c,s*.235,1.624,.633,.031,.803,.031)
       bit(frame,cube,0xb18858,0,1.585+.349*s,.645,.465,.032,.023)
    }
    for(let s of [-1,1])bit(frame,knobShape,0xb48343,.234*s,3.434,.746,.038,.084,.038)
 }
 board(u,2.183,z+.534,.841,.099,.516,shadow).rotation.x=-.227
 board(u,2.226,z+.478,.494,.083,.316,0x64422c).rotation.x=-.231
 for(let i of [-1,1])board(u+.229*i,2.262,z+.51,.447,.032,.329,0xe7ca99,'worn_plaster_wall').rotation.set(-.227,0,.113*i)
 for(let s of [-1,1]){
    board(u+.633*s,2.788,-3.746,.117,1.491,.154,trim)
    board(u+.633*s,3.274,-3.523,.097,.684,.097,trim).rotation.x=.875
 }
 // A short reading desk at floor level.
 const fore=-2.484
 board(u,.434,fore,1.154,.832,.438,core)
 board(u,.879,fore,1.244,.117,.539,trim)
 for(let s of [-1,1]){
    board(u+.268*s,.44,fore+.199,.506,.618,.121,shadow)
    board(u+.268*s,.44,fore+.229,.466,.573,.095,core)
 }
 // An upper landing over the ladder. The way up is open between joists.
 board(-4.179,3.231,-2.89,1.258,.14,2.105,trim)
 board(-2.787,3.235,-3.357,1.895,.13,1.125,trim)
 board(-3.183,3.306,-2.706,2.735,.152,.171,blue)
 for(let i=0;i<13;i++)baluster(-4.473+.212*i,3.372,-2.73,1.039)
 board(-3.191,3.883,-2.703,2.769,.069,.111,trim)
 // Leave a cutout over the last rung leading to the tower stair.
 board(-2.901,3.172,-2.473,1.355,.147,.755,core)
 board(-2.91,3.169,-2.161,1.381,.203,.169,trim)
 for(let x of [-3.508,-2.338]){
   board(x,3.521,-2.079,.081,.841,.083,trim)
   board(x,3.91,-2.42,.084,.068,.789,trim)
 }
 board(-2.942,3.983,-2.455,1.194,.072,1.168,0x171710)
 for(let i of [-1,1])board(-2.941+.643*i,3.945,-2.437,.091,.107,1.338,trim)
 board(-2.941,3.942,-1.834,1.316,.116,.111,trim)
 for(let s of [-1,1])board(-2.933+s*.464,3.725,-2.202,.066,.655,.078,core).rotation.x=-.224
 // The two shorter pews and the long, cross-facing ones are not symmetric.
 function pew(a,b,angle,w,d,n){
    const across=angle===0
    const pew=groupAt(set,a,0,b)
    pew.rotation.y=angle
    const box=(u,y,v,dx,dy,dz,col)=>{
       let x=u*cos(angle)+v*sin(angle),z=v*cos(angle)-u*sin(angle)
       return board(a+x,y,b+z,dx,dy,dz,col).rotation.y=angle
    }
    for(let l=0;l<n;l++){
       const q=(l-(n-1)/2)*d
       box(0,.426,q+.106,w,.066,.316,core)
       box(0,.581,q+.246,w,.602,.06,blue)
       box(0,.903,q+.246,w+.087,.067,.107,trim)
       for(let s of [-1,1]){
          box(w*.479*s,.442,q,w*.053,.908,d,blue)
          box(w*.477*s,.919,q,.144,.067,d+.024,trim)
          box(w*.511*s,.475,q,.021,.669,d-.102,0x526661)
          box(w*.52*s,.475,q,.022,.601,d-.161,blue)
          for(let i of [-1,1])bit(pew,knobShape,0xae874c,w*.531*s,.725,q+d*.306*i,.027,.019,.019)
       }
    }
    const deep=d*n
    block(a,b,across?w:deep,across?deep:w)
    contact(a,b,(across?w:deep)*1.426,(across?deep:w)*1.53)
 }
 pew(3.443,2.691,0,2.134,.698,3)
 pew(-3.38,2.646,0,2.127,.69,3)
 pew(3.289,-2.776,HALF,1.526,.558,4)
 pew(-3.983,-.067,-HALF,1.758,.603,2)
 posted.end()
}

