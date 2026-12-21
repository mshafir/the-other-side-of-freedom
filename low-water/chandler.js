// Optional open-air stop at the chandler. A physical reference strand and a
// backstop give the player a length to copy. Cuts already made survive a save.
const cottonDesk=workSurface(S,139.21,60.514)
const cordLengths=[.816,.617,.427]
function trimWicks(b){
 const {work,task:a}=b
 const waxColor=0xf3dca8
 const h=height(work.position.x,work.position.z)+.921
 work.position.y=h
 work.visible=false
 const plank=timber('old_planks_02',0xb8916a,false)
 const legs=timber('weathered_planks',0x8c6741,false)
 for(let k of [-1,1]){
   bit(work,cube,plank,0,-.056,k*.217,1.313,.112,.433)
   for(let m of [-1,1])bit(work,cube,legs,m*.525,-.559,k*.336,.092,1.04,.098)
   bit(work,cube,legs,0,.027,k*.404,1.272,.062,.027)
   softSpot(work,0,k*.19,1.946,1.393,.008,.59)
 }
 wall(work.position.x,work.position.z,1.362,.876,1.071)
 const spool=spoolAt(work,-.507,.194,0xe9d7a3,1.123)
 const nippers=groupAt(work,-.347,.067,.15)
 const handles=[]
 bit(work,cube,ironTone,-.346,.046,.127,.031,.089,.024)
 nail(work,-.346,.103,.127,.023)
 for(let k of [-1,1]){
    const arm=groupAt(nippers,0,.009*k,0)
    handles.push(arm)
    bit(arm,cube,ironTone,0,.015,0,.028,.012,.302).rotation.y=k*.236
    bit(arm,coinShape,ironTone,0,.012,-.02,.024,.018,.021)
    const handle=bit(arm,new T.TorusGeometry(.036,.006,6,19),fireBrass,k*.041,.014,.161,1,1.317,1)
    handle.rotation.set(HALF,0,-k*.234)
    bit(arm,cube,fireBrass,k*.025,.017,.103,.011,.008,.084).rotation.y=k*.241
 }
 bit(work,coinShape,fireBrass,-.346,.113,.126,.009,.013,.009)
 bit(work,cube,0x412414,.082,.017,.06,.932,.013,.021)
 for(let i=0;i<3;i++){
   const v=-.302+.086*i,d=cordLengths[i]
   for(let u of [-.35,-.35+d]){
     nail(work,u,.041,v,.013,0x423b28)
   }
   bit(work,coinShape,0xc23720,-.35+d*.5,.045,v,.0067,d,.0067).rotation.z=HALF
   bit(work,cube,0x491f14,-.35+d,.016,v+.028,.006,.009,.039)
 }
 let finished=[0,1,2].map(i=>{
   const v=-.284+i*.086,d=cordLengths[i]
   let cut=bit(work,coinShape,waxColor,-.35+d*.5,.04,v,.008,d,.008)
   cut.rotation.z=HALF
   return cut
 })
 const line=bit(work,coinShape,0xfff0ca,0,.071,.062,.008,1,.008)
 line.rotation.z=HALF
 const end=bit(work,knobShape,0xe4cbae,-.321,.063,.062,.014,.015,.012)
 const mark=groupAt(work)
 bit(mark,cube,0xa33d26,0,.034,.102,.028,.022,.154)
 for(let k of [-1,1])nail(mark,0,.049,.1+.057*k,.009)
 const offcuts=groupAt(work,.418,0,.317)
 for(let i=0;i<6;i++){
   const rod=bit(offcuts,coinShape,i%2?0xcbaa69:0xf3d990,.12*sin(4*i),.033+.026*(i%3),-.049*(i%2),.023,.109+.044*sin(i*14),.023)
   rod.rotation.set(1.47,.55*i,-.531)
 }
 let transitionAt=-9
 a.drawn=.028;a.name='wick';a.kind='cotton'
 a.camera=()=>{
    let d=tableScale(a,1.52,68,1.53)
    const pos=work.position
    C.position.set(pos.x,pos.y+.698*d,pos.z+.419*d)
    C.rotation.set(-1.073,0,0);C.updateMatrixWorld(true)
 }
 a.hint='Hold E or the mouse on the cream thread. Let go when the end reaches the red strip. C rewinds the spool.'
 a.area('thread',-.022,.083,.08,.649,.28,()=>{
    if(journey.wicks>2||time-transitionAt<.68)return
    a.cutting=true;a.grip=true
 },()=>!a.cutting)
 a.part('wick',spool,.106,()=>{a.cutting=a.grip=true},()=>!a.cutting&&time-transitionAt>.68)
 a.onStart=()=>{
   a.from=[x,z,yaw,pitch]
   a.undo()
   a.round=journey.wicks||0
   if(!a.round&&!journey.comments.wickSpool){journey.comments.wickSpool=true;speech('wickDouble','wickRod','wickHold')}
   else speech(a.round?'wickTry':'wickHold')
 }
 a.undo=()=>{a.cutting=false;a.drawn=.028;a.grip=false}
 a.update=dt=>{
    let length=cordLengths[a.round]
    if(a.cutting&&length){
       const speed=[.211,.261,.241][a.round]
       a.drawn+=dt*speed*(1+.119*sin(time*3.72+a.round))
       spool.rotation.y+=dt*3.85
       if(!keys.KeyE&&!holding||a.drawn>.926){
         const diff=a.drawn-length
         transitionAt=time
         a.grip=a.cutting=false
         impact(631,0,.082,.116);cue('latch',.145,0,1.413)
         if(diff<-.051)speech('wickShort')
         else if(diff>.049)speech('wickLong')
         else{
            journey.wicks=++a.round
            if(a.round===3){
              journey.kits.fat=true
              speech('wickOil','wickSqueak','wickSecret','wickNext')
              a.leave(1.18)
            }else speech(a.round===1?'wickA':'wickB')
            saveWalk(true)
         }
       }
    }else if(time-transitionAt>.678)a.drawn=.028
    const snap=Math.max(0,1-abs(time-transitionAt-.117)*6.421)
    handles.forEach((handle,i)=>handle.rotation.y=(i?1:-1)*(.216-.438*snap))
    finished.forEach((cut,i)=>cut.visible=i<a.round)
    offcuts.visible=!journey.kits.fat
    mark.visible=!!length;mark.position.x=(length||0)-.346
    line.scale.y=a.drawn+.063;line.position.x=-.379+a.drawn*.5
    end.position.x=-.346+a.drawn
 }
 a.onEnd=()=>{
   if(journey.kits.fat)label("Tallow to quiet the door bolts")
   a.undo()
 }
 finished.forEach(o=>o.visible=false)
 a.round=0;a.update(0)
}
trimWicks(cottonDesk)
function presentWick(u,v){
 const b=cottonDesk
 if(journey.kits.fat)return
 const p=b.work.position
 if(dist(p.x,p.z)<2.5)reach(p.x,p.y+.12,p.z,.555,()=>beginBench(b))
}
// A second way to find the October 24 notice. Seeing the cutting in the
// street doesn't substitute for the cooper's two different court documents.
const billAtMarket=mesh(new T.PlaneGeometry(.876,.466,32,16),new T.MeshLambertMaterial({
 map:hareCuts[1],emissiveMap:hareCuts[1],emissive:0x998672,emissiveIntensity:.396,side:T.DoubleSide
}))
billAtMarket.position.copy(marketSheet)
{
 billAtMarket.material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        diffuseColor.rgb=pow(max(vec3(.0),diffuseColor.rgb),vec3(1.57))*1.337;
    `).replace('#include <emissivemap_fragment>',`
        totalEmissiveRadiance*=diffuseColor.rgb;
    `)
 }
 let p=billAtMarket.geometry.attributes.position
 for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i)
   p.setXYZ(i,a,b+.009*a,.011-.004*cos(a*35+cos(b*21))+.064*Math.max(0,.055-b)**1.2)
 }
 billAtMarket.geometry.computeVertexNormals()
 billAtMarket.receiveShadow=true
 sceneryTiles.push({o:billAtMarket,u:marketSheet.x,v:marketSheet.z,r:65})
}
function readBill(){
 const old=C.position.clone(),q=C.quaternion.clone(),p=marketSheet
 const goal=new V(p.x+.005,p.y+.017,p.z+Math.max(.486,.777/C.aspect))
 const act={kind:"bill",from:[x,z,yaw,pitch],hint:"The advertisement says the sale was to be here. It doesn’t name the Black captives. Space to step back."}
 act.onStart=()=>{
   rustle(613,.26,.11)
   if(tale('brother').looked&2)say('hallAfter')
   else if(!journey.noticedSale)speech('hallFirst','hallSecond','hallThird')
   journey.noticedSale=true
 }
 act.tick=dt=>{
    const f=smooth(act.t/.765)
    C.position.copy(old).lerp(goal,f)
    C.quaternion.copy(q).slerp(new T.Quaternion(),f)
    action=()=>endActivity()
 }
 startActivity(act)
}
function seeMarketNotice(){
 let {x:a,y:h,z:b}=marketSheet
 if(z>b&&dist(a,b)<3.02)reach(a,h,b,.463,readBill)
}

