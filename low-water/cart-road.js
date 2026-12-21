// These are invented addresses. The 5.21 m gable, end hearth and side
// entrance at the turn echo a find at Raritan Landing, not an
// identification of an excavated house on King's route.
const cartFronts=new Map([
 ['0,39',{course:2.81,slope:1.024,end:-1,low:true,at:-1.47,paired:true,
   paint:0xd2b989,trim:0xcaac84,door:0x6f4230,shutter:0x814a33,split:true}],
 ['-14,37',{course:3.71,slope:.876,brick:true,at:2.153,paired:true,
   transom:true,trim:0xe1d0b0,door:0x485342,shutter:0x42534c,fret:1}],
 ['11,43',{course:3.14,slope:.659,paint:0xd6c6a9,trim:0xa8875d,
   door:0x613e29,split:true,end:-1,shutter:0x7f653d}],
 ['-22,13',{course:2.88,slope:.967,paint:0x9e8a73,trim:0x957054,
   door:0x89704b,shutter:0x714232,end:1,low:true}],
 ['-40,23',{course:3.56,slope:.844,brick:true,transom:true,shutter:0x5c4936,
   trim:0xc8aa81,door:0x76442b,paired:true,split:true}],
 ['5,23',{course:5.99,slope:.82,at:2.138,transom:true,paint:0xd3caa4,trim:0xf0dbbb,
   door:0x35463a,shutter:0x4b5856,paired:true}],
 ['-25,66',{course:3.42,slope:.713,at:2.123,transom:true,paint:0x9d5944,trim:0xd9b48e,
   door:0x514c3f,shutter:0x49483d}],
 ['-14,78',{course:2.738,slope:.918,low:true,paired:true,paint:0xb6a588,trim:0xa88c6d,
   door:0x465445,split:true,end:1,shutter:0x505847}],
 ['-6,93',{course:3.45,slope:.973,at:-2.091,transom:true,brick:true,
   door:0x614633,paired:true,shutter:0x70513b}],
 ['-27,30',{course:6.51,slope:.724,brick:true,shutter:0x374438,
   trim:0xe3d2ab,door:0x2f493d,paired:true,transom:true,fret:1}],
 ['-23,42',{course:3.28,paint:0xd2c8b1,shutter:0x616b67,
   trim:0xdcd0b1,door:0x684132,split:true,paired:true}],
])
function setFrontage(u,v,style,key){
 if(style!=='house'||key)return {}
 const lane=cartFronts.get(u+','+v)
 if(lane)return lane
 const old=grainAt(u,v,865)
 return {split:old<.161,transom:old>.81,fret:old>.943}
}
// The lower leaf has its own latch, two straps and a sill. A fine
// projecting lip bridges the gap where rain would get in.
function halfDoor(b,face,span,tall,paint){
 const x=b.x,h=b.y,z=b.v+face*b.d*.5
 const pie=(g,dx,dy,q,w,H,d,col)=>put(g,x+dx,h+dy,z+face*q,w,H,d,col)
 const black=0x392d24,oak=0x705235
 const dark=new T.Color(paint).multiplyScalar(.71)
 const high=new T.Color(paint).multiplyScalar(1.18)
 const fold=tall*.491
 for(let n=0;n<2;n++){
   const y=n?fold:0,len=n?tall-fold:fold
   const movable=n&&b.upper
   const start=movable&&[shutters,cube,metalwork].map(g=>[g,groups.get(g)?.length||0])
   if(movable)pie(shutters,0,y+len*.5,.075,span-.003,len-.007,.139,paint)
   for(let i=0;i<5;i++){
     const l=span*.2
     pie(shutters,(i-2)*l,y+len*.5,.152,l-.006,len-.009,.036,i%2?high:paint)
   }
   for(let j of [-1,1]){
     pie(cube,j*(span*.5-.063),y+len*.5,.178,.127,len-.019,.045,paint)
     pie(cube,0,y+len*.5+j*(len*.5-.083),.178,span-.247,.148,.047,paint)
   }
   for(let k of [.123,len-.102]){
     pie(metalwork,-span*.5+.166,y+k,.219,.401,.038,.027,black)
     pie(metalwork,-span*.5+.346,y+k,.224,.095,.058,.021,black)
     pie(metalwork,-span*.5-.01,y+k,.219,.052,.123,.053,black)
     for(let a of [.068,.214,.362])pie(metalwork,-span*.5+a,y+k,.238,.016,.018,.012,0x846b4d)
   }
   pie(metalwork,span*.5-.081,y+len-.16,.216,.07,.204,.031,black)
   pie(metalwork,span*.5-.081,y+len-.123,.236,.17,.035,.043,black)
   pie(metalwork,span*.5-.081,y+len-.182,.266,.032,.116,.032,0x614e39)
   if(movable){
      // The latch is operated from outside. A smaller iron pull inside
      // lets the resident draw the upper leaf in without reaching over it.
      const handhold=fold+.364
      for(let dy of [-.072,.072]){
         pie(metalwork,span*.5-.151,handhold+dy,-.041,.019,.019,.098,black)
         pie(metalwork,span*.5-.151,handhold+dy,-.006,.066,.049,.019,black)
      }
      pie(metalwork,span*.5-.151,handhold,-.084,.022,.162,.021,black)
      b.leaf=new Map(start.map(([g,i])=>[g,groups.get(g).splice(i)]))
      for(let dir of [-1,1]){
         pie(cube,dir*(span*.5+.085),tall*.737,-.08,.173,tall*.546,.423,0x705735)
         pie(cube,0,(dir<0?fold:tall)+dir*.062,-.08,span+.196,.128,.357,0x5d462e)
      }
   }
 }
 pie(cube,0,fold,.196,span+.008,.071,.199,dark)
 pie(cube,0,fold+.015,.227,span+.022,.041,.194,high)
 pie(cube,0,.032,.205,span+.031,.067,.208,oak)
}
function doorLight(b,face,span,tall,trim){
 const x=b.x,h=b.y+tall+.274,z=b.v+face*b.d*.5
 const rail=(g,dx,dy,q,w,t,d,c)=>put(g,x+dx,h+dy,z+face*q,w,t,d,c)
 rail(cube,0,0,.084,span+.052,.309,.125,0x2b2017)
 rail(paneBox,0,0,.15,span,.267,.032,0xffffff)
 registerPane(face)
 for(let i=-2;i<=2;i++){
   rail(cube,i*span*.25,0,.175,.029,.279,.065,trim)
 }
 for(let k of [-1,1]){
   rail(cube,k*(span*.5+.064),.01,.132,.13,.361,.162,trim)
   rail(cube,0,k*.148,.182,span+.034,.029,.075,trim)
 }
 rail(cube,0,.213,.133,span+.312,.114,.217,trim)
 rail(cube,0,.279,.169,span+.427,.047,.276,trim)
 if(b.plan.fret){
   for(let q=0;q<15;q++)rail(cube,(q/14-.5)*(span+.253),.209,.25,.055,.08,.083,trim)
 }
}
function atticLouvre(b,side,x,h,trim,paint,wide=false){
 const u=b.u+side*b.w*.5,v=b.v+x,y=b.y+h
 const w=wide?.766:.431,a=wide?.737:.543
 const fen=(g,l,H,q,width,t,d,c,turn=0)=>put(g,u+side*q,y+H,v+l,d,t,width,c,0,0,turn*side)
 fen(cube,0,0,.036,w,a,.123,0x211911)
 for(let i of [-1,1]){
   fen(cube,i*(w*.5+.023),0,.078,.069,a+.108,.134,trim)
   fen(cube,0,i*(a*.5+.023),.097,w+.201,.064,.179,trim)
 }
 const n=wide?7:5
 for(let i=0;i<n;i++)fen(cube,0,(i+.5)*a/n-a*.5,.116,w-.007,.031,.122,paint,-.573)
}
function garret(b,rise,windowAt,trim,paint){
 const {u,v,H,style,plan}=b
 if(style!=='house'||b.sleepWindow||b.key&&b.key!=='workshop')return
 if(plan.end){
   const s=plan.end
   // Small unheated sleeping loft under the steep gable, a shutter at
   // the hearth end and a sash over the lane.
   windowAt(0,H+.766,s,true,.698,.926,false)
   atticLouvre(b,-s,.86,H+.54,trim,paint)
 }else for(let s of [-1,1]){
   if(grainAt(u,v,78*s)>.625&&!plan.paired)continue
   if(plan.paired&&rise>2.45){
     for(let k of [-1,1])atticLouvre(b,s,k*.856,H+.521,trim,paint)
   }else atticLouvre(b,s,0,H+Math.min(.9,rise*.332),trim,paint,rise>2.14)
 }
}
