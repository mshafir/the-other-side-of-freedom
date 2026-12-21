
// A second place on the waterfront, connected by what comes off a boat.
// The ferryman sees the kegs first. At the long wharf, Jonas is still in
// trouble. A red strip of cloth at a little landing gives a bearing even
// after the sheet of broken water has disappeared behind the bow.
const cutStart=[-121.963,-10.473,1.384],cutEnd=[-155.253,-6.992,PI]
function cutStage(u,v){return abs(u+155.253)<1.264&&v> -3.267&&v<5.739}
function redStage(){
 const o=groupAt(S,cutEnd[0],.78,-3.267)
 for(let i=0;i<31;i++){
    const v=.145+.29*i
    sawn(o,i%4===0?bruisedOak:tarredOak,.013*sin(i*2),-.052+.003*cos(i),v,2.553+.038*cos(i*1.472),.103,.283)
    for(let k of [-1,1])nail(o,.996*k,.002,v+.057*sin(i*32),.014,wharfIron)
 }
 for(let k of [-1,1]){
    sawn(o,tarredOak,.997*k,-.216,4.387,.237,.237,8.944)
    for(let z of [.166,3.407,7.05]){
       const u=1.263*k
       bit(o,lathe,tarredOak,u,-.974,z,.138,2.91,.138)
       bit(o,lathe,wharfIron,u,.354,z,.142,.07,.142)
       bit(o,lathe,bruisedOak,u,.483,z,.121,.006,.121)
       sawn(o,bruisedOak,.111*k,-.372,z,2.26,.166,.224)
       wall(cutEnd[0]+u,z-3.267,.29,.29)
    }
    sawn(o,bruisedOak,k*1.266,.174,3.606,.13,.138,7.121)
    wall(cutEnd[0]+k*1.266,.339,.13,7.121,.244)
 }
 const stick=bit(o,rigSpar,bruisedOak,1.351,1.444,.054,.058,4.299,.054)
 stick.rotation.z=-.013
 lashedRing(o,1.286,.108,.163,.179,8)
 lashedRing(o,1.286,.374,.163,.179,6)
 hank(o,-.777,.008,.784,.324)
 hank(o,-.609,.008,1.248,.206)
 cable(o,[[-.649,.02,.862],[-.852,.044,1.263],[-1.18,.194,1.213],[-1.362,.217,1.142],
     [-1.47,.072,1.112],[-1.484,-.384,1.094],[-1.443,-1.343,1.029]],.016,0x886b4b,40)
 collectBoards(o)
 const mark=clothMark(o,'#cd321d',1.32,.687)
 mark.position.set(1.36,3.017,.072)
 mark.rotation.y=.763
 for(let h of [2.727,3.292])lashedRing(o,1.395,h,.051,.062,6)
 return o
}
function cutCask(group,u,v,w,h,dir){
 const c=cast(group,'cask',u,v,dir,h)
 c.position.y=w
 c.userData.onFit=()=>movingShadows(c)
 return c
}
function buildCut(){
 const pier=redStage(),base=groupAt(S),hull=groupAt(base)
 frameScow(hull,true)
 hull.scale.set(.76,.872,.76)
 for(let side of [-1,1])for(let i=0;i<3;i++){
    const v=.126+.689*i,k=i*3+side
    const high=.76+.068*sin(k*3.178)
    cutCask(base,.671*side,v,.214,high,1.746*k)
    softSpot(base,.671*side,v,1.045,1.128,.217,.67)
    if(i===2||side<0)continue
    const u=side*.661,z=v+.323
    cutCask(base,u,z,1.002,.735,1.732*(k+1))
    softSpot(base,u,z,.994,.878,.996,.53)
 }
 for(let k of [0,1]){
    const z=.427+.694*k
    cable(base,[[-1.078,.217,z-.456],[-.962,.835,z-.312],[-.81,.988,z-.261],
     [-.67,1.042,z-.221],[.51,1.753,z+.062],[.663,1.751,z+.18],
     [.912,1.618,z+.24],[1.066,.924,z+.298],[1.071,.822,z-.141]],.018,0xb18a60,51)
 }
 // The loose barrel is on its side ahead of Boston. A wooden chock
 // shakes free. Port has an opening in the rail for working cargo.
 const keg=groupAt(base,.576,.492,-1.828)
 const c=cutCask(keg,0,-.367,0,.738,.241)
 c.rotation.x=HALF
 const strop=groupAt(keg)
 for(let k of [-1,1])loopAt(strop,0,k*.209,0,.282,.0135,0x4e4235)
 strop.rotation.x=HALF
 const shadow=softSpot(base,.591,-1.828,1.149,1.193,.218,.76)
 const chock=sawn(base,bruisedOak,.3,.26,-1.773,.114,.125,.584)
 sawn(base,bruisedOak,.928,.275,-1.829,.139,.114,.88)
 sawn(base,tarredOak,0,.265,-2.437,2.268,.107,.174)
 hank(base,.788,.296,-2.966,.193)
 const grips=[]
 for(let k of [-1,1]){
    const ring=bit(base,rigSpar,wharfIron,.615*k,.313,3.159,.057,.656,.053)
    ring.rotation.x=HALF
    const guy=playOut(S,.017)
    grips.push({k,guy})
 }
 const staff=groupAt(base)
 for(const v of [-10.13,-7.33])lashedRing(base.parent,-118.011,1.048,v,.169,5)
 bit(staff,rigSpar,bruisedOak,0,-.122,0,.034,4.654,.031)
 bit(staff,lathe,wharfIron,0,-2.397,0,.036,.167,.036)
 const o={base,hull,pier,shadow,keg,chock,grips,staff}
 movingShadows(base)
 seatLighter(o,...cutStart)
 return o
}
function seatLighter(o,u,v,t,run=0,roll=0){
 const y=sea-.051+(.012+.013*run)*sin(time*1.828)+.002*sin(time*7)
 o.base.position.set(u,y,v)
 o.base.rotation.set(.005*cos(time*1.711)-run*.009,t,.007*sin(time*1.45)+roll,'YXZ')
 o.base.updateWorldMatrix(true,false)
}
const boatToUnload=buildCut()
function scowAtRest(){
 const o=boatToUnload
 const docked=journey.ferry>=4
 o.pier.visible=!room&&phase<2&&dist(-155,-3)<189
 if(activity?.kind==='soundings')return
 const on=journey.day===1&&!phase&&!room&&dist(docked?-155:-122,-8)<141
 const idle=on||journey.day===2&&o.pier.visible
 o.base.visible=idle
 const place=docked?cutEnd:cutStart
 for(let {k,guy}of o.grips)guy.line.visible=idle
 if(!idle)return
 seatLighter(o,...place)
 o.staff.visible=false
 let old=journey.shoal
 barrelOver(o,docked||old?.barrel==='caught'?.193:0,0,old?.barrel==='lost')
 for(let {k,guy} of o.grips){
   let A=new V(k*(docked?1.069:.653),docked?.825:.413,docked?-2.818:3.217)
   A.applyMatrix4(o.base.matrixWorld)
   const B=docked?new V(cutEnd[0]-k*1.26,1.012,-3.102):new V(-118.094,1.088,k>0?-10.132:-7.33)
   guy.bend(A,B,docked?.348:k>0?.166:.462)
 }
}
function barrelOver(o,p,lost,absent=false){
 const k=o.keg
 k.visible=!absent
 o.shadow.visible=!absent&&p<1.106
 const dx=1.543*p
 k.rotation.z=dx/.289+.067
 k.position.set(.576-dx,.509+.321*smooth((p-.677)*2.914)-.857*lost,-1.829+.022*p)
 o.shadow.position.x=k.position.x
 o.chock.position.set(.26-p*.479,.276-.054*clamp(p*4),-1.773-.544*clamp(p*2.58))
 o.chock.rotation.y=-.964*clamp(p*2.3)
}

