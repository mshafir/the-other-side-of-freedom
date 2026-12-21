// A bench on the narrow strip beside the river. The open chest has
// room for a foot-wide tray. One end is sloped to clear a knee. Model
// the shoulder, both spoiled boards, a blank, the saw cut and its offcut.
function joinersChest(parent){
 const brass=workMetal(0xe09d36,.68),iron=workMetal(0x867868,.53)
 const fir=paintedPlank(0xc79758)
 const oak=paintedPlank(0x94572f)
 const oiled=surface('raw_plank_wall',0x904929)
 const paint=surface('weathered_brown_planks',0x3c5f5a)
 const edge=surface('weathered_planks',0xeec180)
 const soot=new T.MeshLambertMaterial({color:0x271912})
 const pale=surface('old_planks_02',0xbb844e)
 const frame=groupAt(parent)
 function board(g,a,h,b,w,l,d,c=oak){
    return bit(g,sawpit,c,a,h,b,w,l,d)
 }
 // Pins, stringers and trestles stand up out of the earth. Keep the
 // legs long on the down slope.
 for(let i of [-1,1]){
    const ends=i*.834
    for(let k of [-1,1]){
       board(frame,ends,-.678,k*.388,.104,1.166,.079).rotation.x=-k*.124
       board(frame,ends+i*.015,-.179,k*.32,.161,.061,.134,pale)
       board(frame,0,-.478,k*.403,1.871,.109,.071,oak)
    }
    board(frame,ends,-.138,0,.096,.137,1.039,pale)
    board(frame,ends,-.622,0,.123,.097,1.023,oak)
    board(frame,ends*.58,-.289,0,.882,.117,.106).rotation.z=i*.448
 }
 for(let j=0;j<7;j++){
    const z=(j-3)*.1475
    board(frame,.016*cos(j*2),-.041,z,2.19,.079,.1458,j===2||j===5?pale:oak)
    for(let s of [-1,1])nail(frame,.834*s,-.002,z+.017*sin(j),.009,iron)
 }
 board(frame,0,-.081,.519,2.212,.143,.026,paint)
 board(frame,0,-.081,-.519,2.212,.143,.026,paint)

 const x=foot*.5,lean=.0346,back=-.167,lip=-.065,span=lip-back
 const pitch=HALF+Math.atan(lean/span),angle=pitch-HALF
 const top=.0325
 // End grain on a tapered piece. Coordinates follow the grain, not the
 // line of the mitre. Both offcuts are made from the same sawn surface.
 function stock(shape,y,h,mat=oak,where=parent){
    const path=new T.Shape()
    for(let i=0;i<shape.length;i++){
       const [u,v]=shape[i]
       if(!i)path.moveTo(u,-v)
       else path.lineTo(u,-v)
    }
    path.closePath()
    const cut=new T.ExtrudeGeometry(path,{depth:h-.0006,bevelThickness:.00031,bevelSize:.00031,bevelSegments:1})
    const p=cut.attributes.position,uv=cut.attributes.uv
    for(let i=0;i<p.count;i++)
       uv.setXY(i,.416+p.getX(i)*.726+p.getZ(i),.334+p.getY(i)*.314+.126*p.getZ(i))
    // Every movable part keeps its own cut depth when it slides to a
    // new position. Put the stock on its support before translating it.
    cut.translate(0,0,y+.000312)
    const o=bit(where,cut,mat,0,0,0,1,1,1)
    o.rotation.x=-HALF
    return o
 }
 const chest=groupAt(frame)
 const floor=.0173
 board(chest,0,.0073,-.117,.354,.0149,.142,paint)
 board(chest,-.1645,.026,-.116,.0223,.049,.134,fir)
 board(chest,0,.0293,back-.009,.352,.051,.017,pale)
 board(chest,0,.0197,lip+.007,.352,.0314,.0129,pale)
 board(chest,0,.019,-.116,.306,.012,.104,soot)
 board(chest,.1638,.022,-.116,.0218,.0429,.104,paint)
 stock([[x+.0006,lip],[x+.0167,lip],[x+.0167,back],[x-lean+.0004,back]],.024,.027,oak,chest)
 stock([[x+.0005,lip],[x+.004,lip],[x-lean+.004,back],[x-lean+.0005,back]],.051,.0009,fir,chest)
 for(let u of [-.164,.146]){
    for(let z of [lip-.01,back+.014])nail(chest,u+(u>0&&z>back+.04?.015:0),.047,z,.00341,iron)
 }
 // Lid and keeper, with the witness marks of the two hinges.
 const lid=groupAt(frame,0,.038,back-.024)
 lid.rotation.x=1.034
 for(let i=0;i<3;i++)
    board(lid,0,0,-.023-.047*i,.352,.011,.04658,paint)
 for(let i of [-1,1]){
    board(lid,i*.134,.007,-.072,.022,.005,.137,pale)
    board(lid,i*.118,.011,-.034,.015,.003,.065,iron)
    for(let j=0;j<3;j++)
       nail(lid,i*.118,.009,-.014-.0199*j,.00231,brass)
    const hinge=bit(chest,coinShape,iron,i*.118,.048,back-.019,.0047,.031,.0047)
    hinge.rotation.z=HALF
 }
 // Two wrong cuts. A green patch of wood underneath shows through
 // the opening at the right of the short board.
 const bottom=[[ -x+.0006,lip-.0006],[x-.0006,lip-.0006],
   [x-lean-.0006,back+.0006],[-x+.0006,back+.0006]]
 const short=bottom.map(([u,b])=>[u>0?u-(foot-shortFoot):u,b])
 const tall=.0136
 const small=stock(short,.025,tall,fir)
 const first=stock(short,.006,tall,fir)
 first.position.set(.421,.002,.115);first.rotation.y=-.353
 const spare=stock(bottom,.025,tall,edge)
 const blank=stock([bottom[0],[x+.038,lip],[x+.038,back],bottom[3]],.025,tall,edge)
 const waste=stock([[x+.001,lip],[x+.038,lip],[x+.038,back],[x-lean+.001,back]],.025,tall,edge)
 const guide=groupAt(frame,0,.0391,0)
 const scratch=board(guide,x-lean*.5,0,back+span*.5,.00133,.00068,hypot(lean,span),soot)
 scratch.rotation.y=angle
 const pins=testScale(frame,top,.141)
 board(frame,0,.017,.088,.439,.028,.123,fir)
 board(frame,.004,.013,.191,.438,.024,.061,pale)
 // Gauge is centred in the open strip between the tray and the pins.
 board(frame,0,.015,.017,.45,.0295,.101,oak)
 for(const s of [-1,1])for(let k=0;k<5;k++){
    const x=s*.193,z=.064+.025*k
    nail(frame,x,.026,z,.0034,iron)
 }
 const planeBlade=groupAt(frame)
 board(planeBlade,0,.029,0,.052,.054,.218,pale)
 board(planeBlade,0,.033,.023,.041,.098,.008,iron).rotation.x=.649
 board(planeBlade,0,.038,.035,.042,.076,.016,fir).rotation.x=.621
 for(let k of [-1,1])board(planeBlade,k*.024,.061,.037,.007,.024,.073,pale)
 planeBlade.position.set(-.481,.006,-.187);planeBlade.rotation.y=.738
 const knife=groupAt(frame)
 const tip=bit(knife,new T.CylinderGeometry(.00367,.00039,.05,9),iron,0,.025,0,1,1,1)
 bit(knife,vessel([[0,.05],[.008,.05],[.009,.065],[.012,.078],[.014,.116],[.011,.135],[0,.138]]),oiled,0,0,0,1,1,1)
 bit(knife,coinShape,brass,0,.055,0,.0094,.0114,.0094)
 for(let q of [.068,.073,.122])bit(knife,coinShape,brass,0,q,0,q<.1?.0116:.0139,.00129,.0116)
 const pencil=groupAt(frame)
 bit(pencil,new T.CylinderGeometry(.0058,.0036,.082,9),0x29190d,0,.041,0,1,1,1)
 bit(pencil,knobShape,0x403734,0,.002,0,.004,.011,.0038)
 const bevel=makeBevel(parent)
 const paper=chestPaper(parent)
 const mark=smallHandbill(parent)
 const place=groupAt(frame)
 const long=groupAt(frame)
 for(let [k,p] of [[0,place],[1,long]]){
    p.position.set(-.324-.043*k,.026,.137-.097*k);p.rotation.y=.133+k*.121
    for(let h=0;h<3;h++)board(p,0,.012*h,0,.221,.011,.061,k?fir:oak)
 }
 return {frame,small,spare,blank,waste,first,pins,bevel,knife,tip,pencil,guide,scratch,mark,paper,lid,x,lean,lip,back,pitch,span,top}
}

