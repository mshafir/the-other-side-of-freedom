
// The load is part of the conversation. The spoke pin, notches, spoon
// and the free end of the lash all stay under the same world-space ray.
const wagonBell=new T.MeshStandardMaterial({color:0xdac18f,metalness:.568,roughness:.357})
function ledgersOnWood(pack,n,o,r,length,trim){
 const board=groupAt(pack,...o)
 board.rotation.set(...r)
 const pale=paintedPlank(0xe0b37f),dark=paintedPlank(0x55341f)
 bit(board,cube,pale,0,0,0,length,.016,.084)
 for(let i=0;i<n;i++){
   const cross=i%5===4
   const u=-length*.444+(i+(cross?-2.57:0))*length*.87/n
   const l=cross?.102:.047+.021*abs(sin(i*7.46))
   const a=cross?1.182:.093*cos(2.916*i)
   bit(board,cube,trim,u+.002,.0087,.006,.0058,.0027,l).rotation.y=a
   bit(board,cube,dark,u,.0089,.005,.0042,.003,l).rotation.y=a
 }
 for(let s of [-1,1]){
    bolt(board,wheelEdge,s*(length*.5-.013),.01,0,.007)
 }
 for(let m of [trim,pale,dark,wheelEdge])joinByMaterial(board,m)
 return board
}
function flourLoad(dray,freight){
 const {trim}=dray
 ledgersOnWood(freight,8,[.649,.594,-.732],[0,HALF-.013,0],.483,trim)
 ledgersOnWood(freight,23,[.452,.187,.245],[0,-HALF+.017,0],.947,trim)
 const produce=hamper(freight)
 produce.position.set(-.304,.711,-.057);produce.rotation.y=.113
 produce.scale.setScalar(1.32)
 for(let [i,[u,h,v]] of [[.039,.046,-.043],[-.02,.043,.051],[.014,.12,.018]].entries()){
    const loaf=layIn(produce,'loaf',u,h,v,.081,i===2?.494:-.062)
    loaf.userData.onFit=()=>movingShadows(loaf)
 }
 const stuff=new T.MeshStandardMaterial({color:0xad8968,roughness:.94,
   map:texture('rough_linenDiffuse'),normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.4,.48)})
 const stitch=new T.MeshStandardMaterial({color:0x914035,roughness:.777})
 for(let [i,[u,y,v,a]]of [
     [-.286,.403,.722,1.38],[-.279,.419,.308,1.536],[-.31,.426,-.074,1.655],
     [.071,.41,.663,1.366],[.007,.391,.139,1.419],[.034,.818,.544,1.537],
 ].entries()){
    const holder=i===5?dray.loose:freight,child=groupAt(holder,u,y,v)
    child.rotation.set(sin(i*7.91)*.09,.146*cos(i*8.376),a,'YXZ')
    const body=bit(child,flourSack,stuff,0,0,0,.467,.573,.429)
    bit(child,new T.TorusGeometry(.066,.009,5,18),darkerHemp,0,.219,0,1,1,1).rotation.x=HALF
    // Distinctive painted stripes mark the top sack.
    if(i===5)for(let k of [-1,1]){
        const g=skin(child,(s,t)=>{
          const phi=s*tau,y=.018*k+.006*t
          const u=(s-.5)*.812
          const r=.96+.089*sin(phi*9+y*4)+.041*cos(phi*3-y*5)+.043*sin(phi*7+5*y)
          return [cos(phi)*.243*r,y,sin(phi)*.221*r]
        },39,1,stitch)
    }
 }
 for(let o of [freight,dray.loose])for(let m of [stuff,stitch,darkerHemp])joinByMaterial(o,m)
}
function cooperLoad(dray,freight){
 // One personal object is incongruous on a wagon. Its scraped pewter
 // edge catches the eye over the little board in front of the passenger.
 let plate=bit(freight,cube,dray.trim, .659,.585,-.769,.176,.042,.498)
 const pewter=new T.MeshStandardMaterial({roughness:.397,color:0xc7bcb1,metalness:.33,side:T.DoubleSide,
    normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.019,.014)})
 const keepsake=groupAt(freight,.683,.609,-.763)
 keepsake.rotation.y=1.617
 const bowl=skin(keepsake,(u,v)=>{
   const a=tau*u,r=v
   return [-.093+sin(a)*.054*r,.001+.024*r*r,cos(a)*.04*r]
 },27,12,pewter)
 skin(keepsake,(u,v)=>{
    const m=.01+.005*cos(5*u)+.008*Math.exp(-(((u-.89)*11)**2))
    return [-.049+.223*u,.012+.015*Math.exp(-u*8)+.007*cos(u*6)+.002*cos(PI*v),m*(2*v-1)*Math.min(1,Math.sqrt(1-u)*5)]
 },31,5,pewter)
 spoolCable(keepsake,[[.044,.024,-.017],[.044,.024,.016],[.044,-.002,.017]],.0028,rubbedEdge,7)
 for(let x of [-.063,.145])bolt(keepsake,wheelEdge,x,.017,0,.006)
 for(let [i,[u,h,v,l]]of [[-.312,.151,-.072,.645],[-.273,.151,.641,.786],[.185,.149,.671,.731],[.213,.15,-.047,.706]].entries()){
    const c=layIn(freight,'cask',u,h,v,l,i*2.369)
    c.userData.onFit=()=>movingShadows(c)
 }
 const empty=layIn(dray.loose,'cask',-.249,1.022,.307,.541,0)
 empty.rotation.z=-HALF
 empty.userData.onFit=()=>movingShadows(empty)
 const m=new T.MeshStandardMaterial({color:0x56301f,map:texture('bark_willowDiffuse'),roughness:.793,side:T.DoubleSide})
 {
    const roll=groupAt(freight,.033,.938,-.076)
    roll.rotation.y=.091
    roll.rotation.z=-HALF
    skin(roll,(s,t)=>{
       const a=s*tau*2.5,r=.049+.043*s
       return [r*sin(a),t*.337+.011*sin(a*3.316+t*2.45),r*cos(a)]
    },66,6,m,1.41,.742)
    for(let y of [.067,.276]){
       for(let h of [y,y+.012])bit(roll,new T.TorusGeometry(.092,.006,6,23),wagonLine,0,h,0,1,1,1).rotation.x=HALF
       bit(roll,knobShape,wagonLine,-.092,y+.006,0,.009,.013,.014)
    }
 }
 joinByMaterial(freight,m)
}
// Three strands with a narrow dark groove and fine yarn running against
// the lay. The longitudinal UV wraps once per turn of the cord.
const wagonLine=(()=>{
 const n=128,texels=new Uint8Array(4*n*n),normals=new Uint8Array(texels.length)
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const u=i/n,v=j/n,k=4*(i+n*j)
    const a=3*tau*(v-u),b=tau*(v*31+u*4)+sin(a)*2
    const c=Math.pow(.5+.5*cos(a),.35)
    const grit=.043*sin(b)*cos(2*b+cos(a))+.039*sin(b*3)
    const h=.44+.49*c+.046*sin(b)+grit+.034*cos(a+b)
    const slope=.7*sin(a)*(1.399-c)+.146*cos(b)+grit
    texels.set([245*h,198*h,135*h,255],k)
    normals.set([127-76*slope,127+91*slope,247,255],k)
 }
 const map=buf=>{
    const t=new T.DataTexture(buf,n,n,T.RGBAFormat)
    t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
    t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t
 }
 const color=map(texels);color.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map:color,roughness:.829,normalMap:map(normals),normalScale:new T.Vector2(.7,.73)})
})()
function ropeMarks(dray){
 const freight=groupAt(dray.shaft)
 dray.loose=groupAt(dray.shaft)
 if(dray.west)flourLoad(dray,freight);else cooperLoad(dray,freight)
 const m=wagonLine
 // A loose bight on the near cleat is long enough to throw back over
 // the load. Wind both ends with the same twist.
 const high=dray.west?1.069:1.222
 const loop=spoolCable(dray.shaft,[[-.662,.516,.415],[-.67,.526,.343],[-.667,.592,.262],[-.468,high-.101,.281],
     [-.219,high-.014,.351],[.067,high-.011,.437],[.281,high-.054,.462],[.527,high-.224,.321],[.631,.663,.188],
     [.636,.561,.23],[.609,.592,.229],[.553,.794,.281],[.471,.908,.303],[.433,.906,.253],
     [.471,.858,.201],[.541,.796,.164],[.543,.761,.013],[.533,.774,-.161],[.522,.859,-.183],
     [.49,.887,-.109],[.524,.876,-.007],[.512,.861,-.073]],.015,m,104)
 const p=loop.geometry.attributes.position
 dray.lash={base:new Float32Array(p.array),p,loop}
 const uv=loop.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*37,uv.getY(i))
 let cleat=groupAt(freight,.602,.686,.169)
 bit(cleat,cube,wheelEdge,0,-.044,0,.046,.139,.059)
 bit(cleat,cube,dray.rim,0,.027,0,.046,.037,.202)
 bolt(cleat,wagonBell,0,.044,0,.012)
 for(let s of [-1,1]){
    const point=bit(cleat,cube,dray.trim,0,.049,s*.089,.042,.022,.054)
    point.rotation.x=-s*.506
 }
 softSpot(freight,0,.317,1.556,1.69,.177,.837)
 movingShadows(freight,dray.loose,loop)
}
function shiftLoad(dray,rolling,tip,tug){
 const {loose,west,lash}=dray
 const {p,base}=lash
 const k=rolling+(west?.009:.012)*sin(dray.gait*.73)*clamp(dray.speed/3)
 const angle=k*(west?.093:2.721)
 const cy=west?.818:1.022,cz=west?.544:.307
 if(!dray.fell){
   // Rotate the cask around its centre of mass, not the axle.
   loose.position.set(k*(west?.189:.068),cy*(1-cos(angle))+cz*sin(angle)-.029*tug+tip*.037,
    k*(west?.237:.463)+cz*(1-cos(angle))-cy*sin(angle))
   loose.rotation.x=angle
   loose.rotation.z=tip*-.106
 }
 for(let i=0;i<p.count;i++){
    let a=base[3*i],h=base[3*i+1],b=base[3*i+2]
    let f=i/p.count,end=smooth((f-.635)/.36)
    let crest=smooth((h-.526)*2.277)
    let wrap=smooth((f-.684)*7.8)*tug
    let helix=clamp((f-.69)*3.189)*tau*1.934
    const gone=dray.fell?clamp((time-dray.fell.start)*2.7):0
    const span=crest*(1-end)
    const drop=gone*span*(west?.332:.226)
    const shift=dray.fell?0:loose.position.x*.61
    p.setXYZ(i,(a+span*shift+span*.034*gone)*(1-wrap)+(.602+.045*cos(helix))*wrap,
        (h+span*(tip*.034-.033*tug)+end*(rolling*.084+.029*sin(time*5.5)*k)-drop)*(1-wrap)+(.629+.041*end)*wrap,
        (b+span*(west?.231:.439)*k+end*k*.043)*(1-wrap)+(.17+.061*sin(helix))*wrap)
 }
 p.needsUpdate=true
}

