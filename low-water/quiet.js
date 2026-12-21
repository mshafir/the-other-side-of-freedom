
// A ferry crew on the night shift. The lamp, the dipping blades and the sound
// follow one clock. The first light can be missed if we followed the watch.
function fitOars(ferry,index){
 const men=[-1.04,1.53].map((u,k)=>{
  // Rowing puts the pulled blade towards the stern. Keep the pin,
  // the hands and the body in the same frame, facing aft.
  const thwart=groupAt(ferry,u)
  thwart.rotation.y=PI
  let o=groupAt(thwart,0,.167,.01)
  o.rotation.y=HALF
  const aim=new T.Vector4()
  let pace=animateFigure(o,k?'waterman':'boatman',{rower:true,h:1.233,oar:aim,tint:[0xffffff,k?0xc8ad83:0x886652,k?0x9caead:0x818280][index]})
  bit(ferry,cube,0xa27751,u,.461,0,.37,.062,k?1.28:1.795)
  let side=k?1:-1
  let row=groupAt(thwart,.348,.704,side*(k?.784:.729))
  aim.pin=-(row.position.z-o.position.z)/1.233
  bit(thwart,cube,0x794427,.348,.577,row.position.z,.204,.188,.085)
  for(let a of [-1,1])bit(thwart,pole,0x825036,.348+a*.059,.686,row.position.z,.024,.146,.024)
  bit(row,carveOar(1.143,2.656),0xa6835c,0,0,0,1,1,1).rotation.x=HALF*side
  bit(row,cube,0x7b5735,0,0,side*2.61,.195,.053,.936)
  return {row,pace,side,aim,distance:row.position.z-o.position.z,group:o,role:k?'watch':'sentinel',tag:k?'Man in the bow':'Man at the stern'}
 })
 function stroke(age,k,stuck=0,searching=0){
   for(let g of men){
     const effort=stuck*(g.side>0?1:.617)
     const tug=.063*sin(age*7.99)+.051*cos(age*4.09)
     const q=-(age*(1-effort)+(.492+tug)*effort)*tau
     g.row.rotation.y=g.side*(.23*sin(q)+effort*.074)
     g.row.rotation.x=g.side*(.213-.086*cos(q)+effort*(g.side>0?.046:-.068))
     dipped(g.row,g.side,k*100+Math.floor(age),stuck?.48:age%1)
     const height=Math.tan(g.row.rotation.x)
     const tip=-Math.tan(g.row.rotation.y)/cos(g.row.rotation.x)
     g.aim.set((.537+g.distance*height)/1.233,(.348+g.distance*tip)/1.233,height,tip)
     const turned=(g===activeFace?1:0)*g.side*.472
     g.pace(-q,.79,turned+searching*.917+effort*.294,g===activeFace)
   }
 }
 if(SIMULATION)stroke.crew=men
 stroke.speaker=(role,id)=>{
    if(!ferry.visible||role!=='sentinel'&&role!=='watch'||!/^(?:sh[A-Z]|boat[A-Z]|ford[A-Z])/.test(id))return
    return men[role==='watch'?1:0]
 }
 return stroke
}
const patrolOars=patrolBoats[0].pace=fitOars(ferry,0)
{
 const before=seed
 for(let i of [1,2])patrolBoats[i].pace=fitOars(patrolBoats[i].boat,i)
 seed=before
}
// The daytime hiding place. The searches are fictional. Look through either
// gap before shifting weight. Each interruption saves its own retry point.
const hideView=groupAt(woods,...[daylightHide[0],leafRoof.position.y,daylightHide[1]])
const brushScreen=groupAt(hideView,0,0,-.994)
const trailRed=groupAt(hideView,-.92,.937,-1.272)
{
 const rag=new T.PlaneGeometry(.104,.482,19,38)
 const p=rag.attributes.position
 for(let n=0;n<p.count;n++){
   const x=p.getX(n),z=p.getY(n)-.24
   p.setXYZ(n,x-.044*sin(z*9),z-.016*cos(73*x),.021*cos(z*26)+.011*sin(98*x+z*7)+x*.71*sin(z*22))
 }
 rag.computeVertexNormals()
 let m=painted((g,w,h)=>{
    g.fillStyle='#982c1c';g.fillRect(0,0,w,h)
    for(let n=0;n<16;n++){
      g.fillStyle=n%2?'#e5c3974f':'#5922057f'
      g.fillRect(0,64*n,w,2);g.fillRect(n*16,0,2,h)
    }
    for(let i of [7,13,w-12,w-8]){g.fillStyle='#f0ad88';g.fillRect(i,0,2,h)}
    fleck(g,w,h,3500)
 },256,1024)
 bit(trailRed,rag,0xfffaf4,0,0,0,1,1,1,{map:m,side:T.DoubleSide})
 bit(trailRed,knobShape,0xba452f,0,0,0,.061,.046,.048)

}
const hillside=groupAt(woods)
const hiddenRider=groupAt(hillside)
const farmDog=groupAt(hillside),dogPace=animateFigure(farmDog,'dog',{h:.72})
hillside.visible=false
let shelter,hideHour=0
