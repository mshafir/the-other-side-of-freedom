
// Horse ferry. Hamilton found the Brunswick ferry scow aground in 1744.
// The timetables, people, two poles and arrangement of the slips are our
// reconstruction. Nothing here fixes King's ford to a particular wharf.
const nearSlip=-5.36,farSlip=-104.64,slipX=-22.616
const passage={
 day:-1,clock:0,cycle:0,clockStep:0,hand:0,lastHoof:-10,sides:[],people:[],
 atLanding:true,board:false,stationary:false,next:0
}
function betweenTimes(t,a,b){return smooth((t-a)/(b-a))}
function buildStage(parent,sign){
 const plank=groupAt(parent,slipX,.494,sign===1?.167:-110.167)
 const board=groupAt(plank)
 const oak=paintedPlank(0xb0916e),dark=paintedPlank(0x744720),mud=paintedPlank(0x8f7152)
 // End-loading gangways. Cleats across the grain help a hoof to grip.
 for(let i=-4;i<=4;i++){
   const x=i*.206
   const wood=bit(board,cube,i%3?oak:mud,x,.001*cos(27*i),0,.202,.077,2.471+.014*cos(15*i))
   for(let s of [-1,0,1])bolt(board,wheelEdge,x+.042,.042,.886*s,.0127)
 }
 for(let j=-3;j<=3;j++)bit(board,cube,dark,0,.058,.348*j,1.857,.03,.074)
 for(let s of [-1,1]){
    bit(board,cube,dark,s*.738,-.074,0,.146,.107,2.399)
    bit(board,cube,wheelEdge,s*.937,.026,0,.041,.117,2.44)
 }
 for(let m of [oak,mud,dark,wheelEdge])joinByMaterial(board,m)
 movingShadows(board)
 return plank
}
function makeFerryWorld(){
 const saved=seed;seed=35966
 const p=passage
 const world=p.world=groupAt(S)
 p.ramps=[buildStage(world,1),buildStage(world,-1)]
 for(let s of [-1,1]){
    for(let side of [-1,1]){
       const post=groupAt(world,slipX+1.758*s,0,side===1?-1.396:-108.604)
       bit(post,driftPile,paintedPlank(0x856346),0,-.421,0,.131,3.27,.136)
       for(let i=0;i<4;i++)loopAt(post,0,.774+i*.034,0,.142,.017,0xb4915f)
       if(side===1)wall(post.position.x,post.position.z,.269,.29,1.12)
    }
 }
 const beam=p.gate=groupAt(world,slipX-1.114,1.413,1.439)
 for(let s of [-1,1]){
    const peg=groupAt(world,slipX+1.114*s,.909,1.439)
    bit(peg,cube,paintedPlank(0x795133),0,-.162,0,.122,1.691,.135)
    bit(peg,cube,wheelEdge,0,.512,0,.17,.119,.17)
    bit(peg,coinShape,wagonBell,.03,.513,.08,.021,.019,.021).rotation.x=HALF
    wall(peg.position.x,peg.position.z,.134,.134,1.14)
 }
 // The watchman has only to swing this rail aside to let a horse by.
 spoolCable(beam,[[.047,0,.087],[.482,-.301,.097],[1.125,-.336,.071],[1.845,-.286,.112],[2.209,0,.1]],.018,darkerHemp,33)
 bit(beam,cube,paintedPlank(0x853d24),1.126,0,.126,2.455,.091,.063)
 const mat=paintedPlank(0xe0c094)
 for(let i=0;i<5;i++)bit(beam,cube,mat,.133+.468*i,0,.126,.119,.095,.066)
 for(let i of [0,.113,.32,2.237]){
   bit(beam,cube,wheelEdge,i,0,.124,.039,.11,.079)
   bolt(beam,rubbedEdge,i,0,.166,.012)
 }
 for(let m of [mat,wheelEdge,rubbedEdge])joinByMaterial(beam,m)
 movingShadows(beam)
 const pusher=(s,role,model,h,dye)=>{
   const rig=movementRig(model,h)
   const worker=actorAt('pole'+s,role,model,slipX+s,nearSlip,0,h,'passage',{tint:dye,gear:rig})
   const handle=groupAt(world)
   const timber=paintedPlank(0xc7a16c)
   const spar=bit(handle,rigSpar,timber,0,2.774,0,.039,5.548,.039)
   const socket=bit(handle,lathe,wheelEdge,0,.155,0,.04,.311,.04)
   for(let y of [.29,.324])bit(handle,lathe,rubbedEdge,0,y,0,.042,.026,.042)
   const grip=bit(handle,lathe,darkerHemp,0,4.122,0,.036,.437,.036)
   for(let m of [rubbedEdge])joinByMaterial(handle,m)
   movingShadows(handle)
   p.sides.push({s,worker,handle})
   p.people.push(worker)
 }
 pusher(1,'passage','micah',1.765,0x6b8694)
 pusher(-1,'passage','walker',1.714,0xb3986f)
 const man=p.man=actorAt('drover','drover','farmer',slipX+.65,4.278,PI,1.826,'passage',{gear:movementRig('farmer',1.826),tint:0x98916f})
 p.alice=actorAt('alice','alice','maggie',-24.523,4.27,1.17,1.712,'passage',{gear:movementRig('maggie',1.712),tint:0x5a8292})
 carryGoods(p.alice,'linen')
 // The small oilskin folder is bound under the strap. No item menu.
 for(let s of [0,1]){
   const sheet=bit(p.alice.load,cube,s?0xbe8a4a:0xe7c796,-.074,.112+.003*s,.041,.21,.003,.102)
   sheet.rotation.y=.21*s
 }
 const watch=p.watch=actorAt('sentinel','sentinel','watch',-21.193,2.007,-.95,1.814,'passage',{tint:0x6984b3})
 p.horse=groupAt(world)
 p.nod={value:new T.Vector2()}
 p.walk=animateFigure(p.horse,'mare',{bridle:p.nod,h:1.982,tint:0xa87d62})
 p.shade=softSpot(p.horse,0,-.076,1.21,2.716,.016,.851)
 p.lead=playOut(world,.0117)
 p.people.push(man,p.alice,watch)
 p.crossGear=groupAt(world)
 const flag=groupAt(p.crossGear,-20.721,0,1.262)
 bit(flag,rigSpar,paintedPlank(0x835736),0,1.362,0,.048,3.702,.049)
 bolt(flag,wagonBell,0,3.269,0,.082)
 for(let i=0;i<2;i++)spoolCable(flag,[[.028,.983,0],[.046,2.674,.073],[.031,3.167,.043],[-.036,3.178,0],[-.068,.976,.116]],.0055,darkerHemp)
 clothMark(flag,'#9c4536',.612,.381).position.set(.01,2.997,.013)
 p.here=flag
 // A waiting place on the far bank, visible through the glass.
 const far=groupAt(p.crossGear,slipX-2,0,-111.83)
 for(let s of [-1,1]){
    bit(far,driftPile,paintedPlank(0x926e49),s*1.037,.428,0,.183,1.434,.171)
    loopAt(far,s*1.037,.876,0,.193,.024,0xb69762)
 }
 bit(far,cube,paintedPlank(0xaa8864),0,.827,.034,2.706,.177,.141)
 seed=saved
 world.visible=false
}
makeFerryWorld()
function timeAtFerry(dt){
 const p=passage
 if(p.day!==journey.day){
   p.day=journey.day;p.clock=0;p.cycle=0;p.hold=0;p.lastHoof=-5
   p.elapsed=0;p.done=false
 }
 const d=dist(slipX,.75)
 if(!p.elapsed&&d>59)return
 const onBoat=p.alice.z< -1.35
 const focused=(!onBoat&&d<12&&p.alice.group.visible&&(time<p.alice.gaze||listening()&&currentTalker===p.alice))||
   (d<12&&time<p.man.gaze)
 const stop=focused&&p.day===0&&p.clock<16.13
 const leading=(p.day===0&&p.clock>16&&p.clock<28.32)
 const returning=(p.day===0&&p.clock>266&&p.clock<292||p.day===1&&p.clock>22&&p.clock<47)
 const heading=p.horse.rotation.y
 const horse=p.horse.position
 // Don't walk an animal through a stationary player waiting to talk.
 const cross=(x-horse.x)*cos(heading)-(z-horse.z)*sin(heading)
 const to=(x-horse.x)*sin(heading)+(z-horse.z)*cos(heading)
 const inFront=(leading||returning)&&to<2.19&&to>0&&abs(cross)<.981
 const wait=(!p.day&&d<9&&p.clock>=16&&p.clock<18.4&&
     (abs(x-slipX)<.917&&z<4.24||dist(p.alice.x,p.alice.z)<.686))
 let step=stop||wait||inFront?0:dt
 p.elapsed+=dt;p.clock+=step;p.clockStep=step
 if(!p.day&&p.clock>=319){
    p.cycle++;p.clock-=319
 }
}
function landingFrame(){
 const {day,clock:t}=passage
 let s=0,gangway=1,back=false,forward=0
 if(day===0){
    // About 75 seconds pole to pole. Ease off on both approaches.
    const out=betweenTimes(t,49,128),home=betweenTimes(t,183,262)
    s=out-home
    gangway=1-betweenTimes(t,44,47)+betweenTimes(t,263,266)
    back=t>154.67
    forward=back?home:out
 }else if(day===1){
    s=.237*(1-betweenTimes(t,.3,18.51));back=true
    gangway=betweenTimes(t,19,22)
    forward=1-s
 }
 const atHome=s<.001,tied=atHome&&gangway>.978
 const up=day===0?betweenTimes(t,13,15.8)-betweenTimes(t,37.2,40.03)+betweenTimes(t,263,266)-betweenTimes(t,280.2,283):
     day===1?betweenTimes(t,21,23)-betweenTimes(t,33.6,36):0
 passage.gate.rotation.z=1.563*up
 passage.board=up>.927
 const q=clamp(Math.min(forward,1-forward)*29)
 passage.returning=back;passage.near=atHome;passage.atLanding=tied;passage.moving=q
 const side=(back?1:-1)*sin(s*PI)*1.297
 const v=nearSlip+s*(farSlip-nearSlip),u=slipX+side
 // She grounds on Sunday. With the tide under her, let the two loaded
 // corners sit lower. Once in the mud, all the roll comes out of her.
 const buoy=clamp((sea+.027)*5),nightStay=phase!==0
 const sway=buoy*(nightStay?.249:1)
 ferryScow.position.set(u,Math.max(.018,sea-.078)+.015*sway*sin(time*1.726),v)
 ferryScow.rotation.set(.008*sway*cos(time*1.131),
      q*.037*(back?-1:1)*cos(PI*s),.019*sway*sin(time*1.66),'YXZ')
 const farOpen=day===0?betweenTimes(t,129,132)-betweenTimes(t,178,181):0
 for(let [j,ramp]of passage.ramps.entries()){
    const open=j===0?gangway:farOpen,sign=j?-1:1
    const angle=Math.atan2(ferryScow.position.y+.436-.442,2.456)
    const rise=angle*open+1.297*(1-open)
    ramp.rotation.x=sign*rise
    ramp.position.set(slipX,.407+1.226*sin(rise),(j?-111.36:1.36)-sign*1.224*cos(rise))
 }
}

