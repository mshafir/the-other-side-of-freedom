// Proportions from Colonial Williamsburg, accession 2003-82. The
// object is English. Its twelve divisions together fall 3/4 of an
// English inch short. WH and the date are modelled as stamps in the
// wood. No provenance in New Jersey is implied.
const foot=.3048,shortFoot=foot*15/16
function testScale(parent,ground,z){
 const plank=bit(parent,sawpit,paintedPlank(0xdda264),0,ground-.012,z,.359,.024,.043)
 const bronze=workMetal(0xb77b36)
 for(let k of [-1,1]){
    let x=k*(foot*.5+.0032)
    bit(parent,coinShape,bronze,x,ground+.009,z-.006,.00322,.021,.00322)
    bit(parent,knobShape,bronze,x,ground+.019,z-.006,.00361,.00172,.00361)
 }
 const scale=painted((g,w,h)=>{
    g.font='bold 59px Georgia,serif';g.textAlign='center'
    g.fillStyle='#241307'
    for(let i=0;i<=96;i++){
       let x=37+i*(w-74)/96
       g.fillRect(x-1.8,0,i%8?3.35:7,i%8===0?76:i%4===0?48:i%2?21:32)
       if(i&&i%8===0)g.fillText(i/8,x,132)
    }
 },2048,158)
 const ink=bit(parent,handPlane,new T.MeshBasicMaterial({map:scale,transparent:true,depthWrite:false}),
       0,ground+.0002,z+.0114,.3048*2048/1974,.0212,1)
 ink.castShadow=false
 ink.rotation.x=-HALF
 return {plank,ink}
}

function makeBevel(parent){
 const body=groupAt(parent)
 const length=.174625,wide=.0142875,h=.0127
 const eye=length-wide*.5
 const total=.2905125,arm=total-eye
 const blade=groupAt(body,eye,0)
 const wood=surface('raw_plank_wall',0xd08b42)
 const edge=workMetal(0xe09a46,.723,1)
 const metal=workMetal(0xd59436,.902)
 const latten=workMetal(0xbc762e,.749,1)
 const screw=workMetal(0x877865)
 // The slot between the cheeks is deep enough for the blade to close.
 for(let k of [-1,1]){
    const y=h*.5+.00436*k
    bit(body,sawpit,wood,(eye-.014)*.5,y,0,eye-.014,.00422,wide)
    bit(body,sawpit,latten,eye-.007,y,0,.0144,.00432,wide)
    bit(body,coinShape,latten,eye,y,0,wide*.5,.00432,wide*.5)
 }
 bit(body,cube,wood,.019,h*.5,0,.037,.008,wide)
 for(let k of [-1,1])bit(body,cube,edge,.0031,h*.5,k*wide*.493,.0062,h,.00072)
 bit(body,cube,latten,.0031,h*.5,0,.0061,h+.00051,wide)
 const base=groupAt(blade)
 bit(base,cube,metal,arm*.499,.00635,0,arm,.00381,.0136)
 bit(base,coinShape,metal,0,.00635,0,.00689,.00381,.00689)
 const tab=bit(base,knobShape,latten,arm-.00286,.00647,0,.00312,.001887,.00667)
 // A burnished iron pin and its slot are the axis, even on the reverse.
 bit(body,coinShape,edge,eye,h+.00062,0,.0058,.00187,.0058)
 bit(body,coinShape,screw,eye,h+.00182,0,.00374,.00175,.00374)
 bit(body,cube,0x211508,eye,h+.00272,0,.00683,.00022,.00089).rotation.y=-.541
 for(let x of [.0031,.009,.148,.1563,eye-.00643])
    bit(body,coinShape,x<.004?screw:edge,x,h+.0002,.00323,.0008,.00052,.0008)
 function graduations(a,b,lower){
    return painted((g,w,h)=>{
       const x=m=>w*(m-a)/(b-a)
       const dark=lower?'#261400':'#211305'
       // Incised figures have a thin light shoulder.
       for(let k=0;k<2;k++){
         g.fillStyle=k?dark:'#ffe599b1'
         const n=lower?4:8
         for(let j=0;j<=12*n;j++){
           const start=shortFoot*j/(12*n),u=x(start)
           const height=(j%n===0?.429:j%(n*.5)===0?.304:j%2===0?.231:.163)*h
           const dx=j%n===0?.000517:.000238
           g.fillRect(u-(k?0:2),h-height,w*dx/(b-a),height)
           if(!j||j%n)continue
           g.font='bold '+h*.419+'px Georgia,serif';g.textBaseline='middle';g.textAlign='center'
           g.fillText(String(j/n),x(Math.min(total-.00543,start-.00441))-(k?0:2),h*.359)
         }
         g.fillRect(0,h*.889,w,h*.023)
         if(a<.001&&lower){
            g.font='bold '+h*.404+'px Georgia,serif';g.textBaseline='middle';g.textAlign='center'
            g.fillText('W H',x(.013168)-(k?0:2),h*.339)
            g.font='bold '+h*.23+'px Georgia,serif'
            g.fillText('1779',x(.01112)-(k?0:2),h*.664)
         }
       }
       g.globalCompositeOperation='destination-out'
       for(let j=0;j<2876;j++){
          let x=grainAt(j,4.44)*w,y=grainAt(j,1.222)*h
          g.globalAlpha=.583*grainAt(j,4.346)
          g.fillRect(x,y,8,.819+grainAt(j,.638))
       }
    },2048,184)
 }
 function face(root,a,b,base,y,d,back=false){
    const tex=graduations(a,b,back)
    tex.anisotropy=6
    const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
    const o=bit(root,handPlane,m,(a+b)*.5-base,y,0,b-a,d,1)
    o.rotation.x=back?HALF:-HALF
    o.castShadow=o.receiveShadow=false
 }
 face(body,0,eye,0,h+.00051,wide)
 face(blade,eye+.0064,total,eye,.00851,.0136)
 face(body,0,eye,0,-.00046,wide,true)
 face(blade,eye+.0064,total,eye,.00431,.0136,true)
 function arc(t){
   blade.rotation.y=t
 }
 return {body,blade,arc,tab,eye,arm,total,h,wide}
}

