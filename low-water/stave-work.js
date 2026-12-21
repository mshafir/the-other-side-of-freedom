// The bench is built between two sets of rough poles. The worker is
// raising an open cask on a short stump, close to the road. All the
// loose samples and long pieces lie together until Boston picks one.
function stavesInYard(parent){
 const rack=groupAt(parent),stump=groupAt(parent,.929,-.888,.829)
 const firm=paintedPlank(0x6a462e),pine=paintedPlank(0xba8550)
 const fall=surface('raw_plank_wall',0x795c47)
 const bench=surface('old_planks_02',0x935434)
 const plain=surface('weathered_planks',0x7b4b2d)
 const splits=surface('weathered_planks',0xb98e66)
 const band=workMetal(0x60554a,.477)
 const brass=workMetal(0xd6a44b,.799)
 const ends=[-.832,.835]
 for(let a of ends){
    for(let k of [-1,1]){
       bit(rack,dryPeg,firm,a,-.658,.361*k,.077,1.231,.077).rotation.x=-.111*k
       bit(rack,quayPlank,pine,a,-.14,.361*k,.178,.132,.121).rotation.x=-.111*k
       bit(rack,sawpit,fall,0,-.219,.391*k,1.961,.115,.093)
    }
    bit(rack,quayPlank,plain,a,-.461,0,.101,.134,.957)
    bit(rack,quayPlank,bench,a,-.117,0,.115,.124,1.036)
    bit(rack,quayPlank,pine,a*.654,-.391,0,.838,.119,.081).rotation.z=1.013*Math.sign(a)
 }
 for(let i=0;i<5;i++){
    const z=(i-2)*.211
    bit(rack,quayPlank,i===1||i===3?bench:plain,.017*cos(i),-.043,z,2.107,.083,.21)
    for(let u of ends)nail(rack,u+(i%2?.0112:0),-.0024,z,.007,band)
 }
 bit(rack,quayPlank,firm,0,.018,-.51,2.166,.079,.043)
 bit(rack,quayPlank,firm,-1.034,.017,0,.043,.068,1.077)
 for(let z of [-.303,.307]){
    bit(rack,sawpit,fall,-.34,.022,z,.681,.044,.057)
    for(let i=0;i<4;i++){
       const x=-.621+i*.189
       bit(rack,dryPeg,pine,x,.027,z,.009,.115,.009)
    }
 }
 const stock=[0,1,2].map(i=>blockOfOak(i))
 const wood=stock.map(s=>s.stave(parent))
 const short=stock.map(s=>s.cell(parent))
 const test=stock[0].cell(parent)
 const trough=washBasin(parent)
 const plug=bit(rack,new RoundedBoxGeometry(.101,.054,.083,4,.015),0xbd9f68,.419,.026,.228,1,1,1)
 plug.rotation.y=.256
 const soap=groupAt(parent)
 for(let i=0;i<3;i++){
   bit(soap,new RoundedBoxGeometry(.113,.037,.067,3,.011),i===2?0xf0d299:0xc5a072,.465-.003*i,.026+.036*i,.331,1,1,1).rotation.y=.364+.071*i
 }
 // A spare cuff button on the open hand, with an eye on the back.
 const button=groupAt(parent)
 bit(button,coinShape,brass,0,.001,0,.014,.0027,.014)
 bit(button,knobShape,brass,0,.001,0,.0137,.0047,.0137)
 for(let r of [.0093,.0131])loopAt(button,0,r>.011?.0023:.0046,0,r,.000646,0xeabb73)
 loopAt(button,0,-.004,0,.0039,.0013,0xb27933).rotation.x=.129
 for(let i=0;i<15;i++){
   const q=i*tau/15
   bit(button,knobShape,0x9e6c36,.011*sin(q),.0036,.011*cos(q),.00082,.00069,.00081)
 }
 button.visible=false
 // The other end of the yard. A spare peg, Davy's jaunty cap and the
 // shavings left below the vise.
 const pole=groupAt(parent,-1.922,-.835,-.743)
 bit(pole,dryPeg,pine,0,.626,0,.071,1.957,.071)
 const cap=groupAt(pole)
 cap.position.set(0,1.586,0)
 cap.rotation.set(.039,.473,-.136)
 const felt=surface('rough_linen',0xb2291b)
 bit(cap,vessel([[.084,0],[.116,0],[.124,.043],[.12,.099],[.109,.148],[.083,.184],[.033,.206],[.001,.211]]),felt,0,-.019,0,1,1,.944)
 for(let i=0;i<4;i++)loopAt(cap,0,-.009+i*.0085,0,.123,.0074,i===2?0xb88455:0x7f2114)
 bit(cap,knobShape,felt,.01,.183,.018,.033,.026,.027)
 const curls=new T.MeshLambertMaterial({color:0xdeb471,side:T.DoubleSide})
 for(let i=0;i<13;i++){
    const u=i%3?.651+.28*grainAt(i,3):-.759-.181*grainAt(i,22),v=-.431+.814*grainAt(i,14)
    const curl=skin(rack,(s,t)=>[.049*s+.017*cos(s*7.7*PI),.018-.015*sin(7.7*PI*s),t*.031],29,2,curls)
    curl.position.set(u,.002,v);curl.rotation.y=i*14.073
 }
 // Two handles and a bowed blade. The iron is ground on one face.
 const draw=groupAt(rack,.193,.027,-.335)
 draw.rotation.y=.289
 bit(draw,sawpit,band,0,0,0,.36,.013,.055)
 bit(draw,sawpit,workMetal(0xa69176,.893),0,-.004,.032,.359,.0044,.0113).rotation.x=.396
 for(let k of [-1,1]){
    bit(draw,sawpit,band,.195*k,0,.022,.057,.014,.015).rotation.y=k*-.743
    bit(draw,sawpit,band,.213*k,0,.068,.012,.013,.091)
    bit(draw,vessel([[0,0],[.015,.001],[.0174,.032],[.013,.076],[.019,.121],[.015,.14],[.001,.151]],16),firm,.213*k,0,.088,1,1,1).rotation.x=HALF
    bit(draw,coinShape,brass,.213*k,0,.092,.018,.02,.018).rotation.x=HALF
 }
 const tools=groupAt(parent,-.844,.006,-.211)
 const planeBlade=bit(tools,sawpit,band,.01,.111,0,.069,.166,.012)
 planeBlade.rotation.x=-.52
 bit(tools,sawpit,pine,0,.036,0,.103,.071,.313)
 bit(tools,sawpit,firm,0,.101,.01,.058,.094,.028).rotation.x=-.436
 tools.rotation.y=-.419
 collectBoards(rack)

 const hammer=groupAt(parent)
 bit(hammer,coinShape,firm,0,.114,0,.016,.376,.016)
 bit(hammer,coinShape,splits,0,.039,0,.021,.159,.021)
 bit(hammer,vessel([[.055,-.113],[.062,-.114],[.075,-.057],[.075,.056],[.062,.114],[.055,.113]],20),pine,
   0,.283,0,1,1,1).rotation.z=HALF
 for(let i of [-1,1]){
    bit(hammer,coinShape,firm,.114*i,.283,0,.062,.004,.062).rotation.z=HALF
    bit(hammer,coinShape,band,.078*i,.283,0,.072,.018,.072).rotation.z=HALF
 }
 const driver=groupAt(parent)
 bit(driver,sawpit,firm,0,.074,0,.054,.207,.038)
 bit(driver,sawpit,band,0,-.018,0,.056,.042,.044)
 bit(driver,sawpit,band,0,.145,0,.056,.027,.041)
 // A block, a small open cask and the driving hoop. Repeated facets
 // preserve a shadow between the staves right down into the hollow.
 bit(stump,coinShape,plain,0,.036,0,.263,.284,.263)
 bit(stump,coinShape,splits,0,.177,0,.257,.012,.257)
 const shell=groupAt(stump,0,.184,0)
 const stave=surface('old_planks_02',0xc98b55)
 const rim=surface('weathered_planks',0xdda962)
 const form=[[.179,0],[.182,.019],[.215,.194],[.226,.35],[.226,.417],[.21,.605],[.181,.78],[.18,.813],[.158,.813],[.159,.783],[.188,.61],[.206,.413],[.205,.351],[.196,.191],[.16,.017],[.16,0]]
 for(let i=0;i<22;i++){
   const phase=i*tau/22
   const geo=new T.LatheGeometry(form.map(p=>new T.Vector2(...p)),3,phase,tau/22-.006)
   const uv=geo.attributes.uv
   for(let k=0;k<uv.count;k++)uv.setXY(k,(uv.getX(k)+i%5)*.117,uv.getY(k))
   bit(shell,geo,i%5===0?pine:stave,0,.005*cos(phase*4),0,1,1,1)
 }
 bit(shell,coinShape,firm,0,.035,0,.175,.039,.175)
 for(let [h,r]of [[.065,.193],[.127,.207],[.258,.224],[.519,.222]]){
    const low=h<.41
    const wood=vessel([[r-.005,-.017],[r+.005,-.017],[r+.005,.017],[r-.005,.017],[r-.005,-.017]],51)
    const hoop=bit(shell,wood,rim,0,h,0,1,1,1)
    hoop.rotation.z=-.009*(low?1:-1)
 }
 const loose=bit(shell,vessel([[.187,-.027],[.201,-.027],[.2,.013],[.19,.023],[.182,.023],[.187,-.027]],58),
       band,0,.741,0,1,1,1)
 const line=groupAt(parent)
 for(let i=0;i<3;i++){
   const twine=bit(line,coinShape,pine,.391,.063,-.276,.048,.127,.048)
   twine.position.x=.631+.078*i
   bit(line,coinShape,firm,twine.position.x,.037,-.276,.05,.007,.05)
   bit(line,coinShape,firm,twine.position.x,.151,-.276,.024,.062,.024)
 }
 return {shell,loose,hammer,driver,stump,rack,wood,short,test,cap,pole,button,trough}
}
