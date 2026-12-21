
// A return, not a new assignment. Agnes arrives while Boston is away.
// No jump cut reveals the seating change. Her sight line is set by the
// player's choice and by whether Boston is facing her when he speaks.
function restingDress(geometry){
 const g=geometry.clone(),p=g.attributes.position
 // The cloth falls off the knee rather than following the legs. Follow
 // both sides of each sleeve round the elbow onto the top of the apron.
 const origin=[new V(.012,.758,.124),new V(.031,.652,.222),new V(.072,.606,.315),new V(.085,.569,.355)]
 const aim=[new V(.012,.758,.125),new V(.044,.623,.141),new V(.165,.577,.078),new V(.209,.568,.045)]
 const links=aim.slice(1).map((end,i)=>{
    const v0=origin[i],v1=origin[i+1].clone().sub(v0).normalize(),dir=end.clone().sub(aim[i]).normalize()
    return new T.Matrix4().makeTranslation(...aim[i].toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(v1,dir))).multiply(new T.Matrix4().makeTranslation(-v0.x,-v0.y,-v0.z))
 })
 const src=new V(),next=new V(),turn=new V(),wrist=new V()
 for(let i=0;i<p.count;i++){
   src.fromBufferAttribute(p,i)
   const side=src.z>0?1:-1
   const u=src.x,h=src.y,b=abs(src.z)
   const fall=smooth((.552-h)*6.621)
   const full=smooth((.467-h)*5.23)
   const bend=smooth((h-.051)*2.579)
   const front=smooth((u+.107)*4.167)
   next.set(u*(1-.477*full)+.222*fall+.024*bend*full,
      h-.182*bend+.079*smooth((h-.165)*4.88)*fall*front,
      b*(1+.027*full)+.029*full*bend)
   if(h>.517&&b>.091){
      const arm=smooth((b-.087)*16.162)*Math.max(smooth((b-.177)*21),smooth((h-.531)*15.2))
      src.z=b
      turn.copy(src).applyMatrix4(links[0])
      turn.lerp(wrist.copy(src).applyMatrix4(links[1]),smooth((b-.189)*14.023))
      turn.lerp(wrist.copy(src).applyMatrix4(links[2]),smooth((b-.286)*14.554))
      turn.y-=.182-.032*(side>0?1:0)*smooth((b-.214)*8.16)
      next.lerp(turn,arm)
   }
   p.setXYZ(i,next.x,next.y,next.z*side)
 }
 // The export stores normalized 8-bit normals. Accumulate the new face
 // areas into floats before normalizing the vertex normals.
 g.deleteAttribute('normal');g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 return g
}
const seatSeed=seed
const agnes=actorAt('agnes','agnes','agnes',dutch.u,dutch.v,0,1.647,'special',{resting:true})
agnes.hidden=true
seed=seatSeed
function atBenchLater(t){
 if(!t.complete)return false
 if(!t.occupied&&(journey.day!==t.completeDay||dist(dutch.u,dutch.v)>17.4)){
    t.occupied=true
    saveWalk(true)
 }
 return !!t.occupied
}
function speakToAgnes(t){
 if(!t.hello){
   t.hello=1
   if(!t.seenSeat){speech('pewSee','pewFace');t.seenSeat=true}
   else if(voiceId==='pewSee'||voiceId==='pewWhere'){
      queue=queue.filter(k=>k!=='pewWhere')
      converse('pewFace')
   }else speech('pewFace')
   converse('pewShare','pewLaugh','pewPart','pewTry','pewAsk','pewWhy','pewWeeks','pewSay')
 }else if(t.hello===1){
   if(t.underRoof&&hypot(x-dutch.u,z-dutch.v-5.502)<1.743)callToBench(t)
   else speech('pewSignal')
 }else if(t.hello===2){
   t.hello=4
   speech('pewWife','pewSoft','pewHear','pewEnough')
   converse('pewBlossom','pewLost','pewViolet','pewNever','pewHome','pewThank')
 }else if(t.hello===3){
   t.hello=4
   speech('pewBlossom','pewLost','pewViolet','pewNever','pewHome','pewThank')
 }else if(t.hello===4){
   t.hello=5
   speech('pewLess','pewQuiet')
 }else speech('pewFinal')
 saveWalk(true)
}
function callToBench(t){
 if(!t.hello)return speakToAgnes(t)
 if(t.hello!==1)return
 t.underRoof=true
 if(!inView(agnes.x,agnes.z,.633)){say('pewTurn');return}
 t.hello=t.front?3:2
 speech('pewHim',...(t.front?['pewHer','pewHear','pewEnough','pewShout']:['pewDistant','pewHint','pewHush','pewLouder']))
 saveWalk(true)
}
function churchReturn(t,dt,moving){
 if(!atBenchLater(t)){
    agnes.hidden=true;agnes.group.visible=false
    return
 }
 const [a,b]=t.front?frontSeat:easySeat
 agnes.hidden=false;agnes.group.visible=dist(dutch.u,dutch.v)<56
 agnes.x=dutch.u+a+(t.front?-.598:.603)
 agnes.z=dutch.v+b+.169
 const g=agnes
 const toward=Math.atan2(x-g.x,z-g.z)
 const focus=activeFace===g||dist(g.x,g.z)<4.74||t.hello===1
 const d=t.front?.116:-.369
 g.yaw=d
 g.group.position.set(g.x,dutch.y+.005,g.z);g.group.rotation.y=g.yaw
 g.pace(0,0,focus?clamp(normTurn(toward-d),-.622,.622):.031,activeFace===g,.05)
 if(!t.front){
   mercy.x=dutch.u+3.774;mercy.z=dutch.v-6.584;mercy.angle=.678
   faceVisitor(mercy,dt,dist(mercy.x,mercy.z))
 }
 const far=dist(g.x,g.z)
 if(far<5&&moving&&!t.seenSeat&&!listening()&&inMeeting(x,z)&&!blocked(x,z,g.x,g.z)){
   t.seenSeat=true;converse('pewSee','pewWhere')
 }
 if(far<3.056&&!blocked(x,z,g.x,g.z))reachPerson(g.x,dutch.y+1.148,g.z,.459,()=>speakToAgnes(t))
 const space=hypot(x-dutch.u,z-dutch.v-5.502)
 if(t.hello===1&&space<1.721&&inMeeting(x,z)){
   if(!t.underRoof&&space<1.389&&!listening()){
      t.underRoof=true;converse('pewTurn')
   }
   if(inView(g.x,g.z,.711))reachPerson(g.x,dutch.y+1.165,g.z,clamp(.186*far,.557,1.389),()=>callToBench(t))
 }
}


function returnHint(){
 const t=tale('aisle')
 if(!t.occupied||t.hello>=4)return false
 if(!t.hello)label('Mercy and her mother came to try the bench.')
 else if(t.hello===1)label('Stand between the sounding board and the bench. Turn around to face Agnes and speak.')
 else label('Go back to the bench and speak to Agnes.')
 return true
}
function foldPrayerCloth(){
 // A cambric handkerchief across the palms.
 const group=groupAt(agnes.group,.017,.61,.337)
 const m=surface('rough_linen',0xcfc2a8)
 m.side=T.DoubleSide
 const threads=surface('rough_linen',0x593d3a)
 threads.side=T.DoubleSide
 function point(u,v,decal=0){
    const a=u-.55,b=v-.5
    const fold=sin(a*22+.947*v)+.664*sin(a*34.2-.78*v)
    const tip=smooth((v-.417)*1.824)
    return [a*.213+.027*sin(12*v)*tip,.029+fold*.014+.054*a-.137*tip+decal,b*.236+.013*sin(11*u)+.052*sin(4.265*v)]
 }
 skin(group,(u,v)=>point(u,v),25,21,m)
 for(let k of [.037,.067,.919,.946])skin(group,(u,v)=>point(k+.012*u,v,.0018),1,21,threads)
}
foldPrayerCloth()

