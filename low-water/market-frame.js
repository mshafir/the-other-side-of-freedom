// Country sellers outside the market house. The size of the house comes
// from a much earlier subscription. No description of these pitches survives.
// The tables and their trestles can be knocked down. Only the chandler and
// one country trader have built themselves a nailed plank roof.
const marketFrames=[
 // roof, front and back heights at the rails, ridge, footing, cloth colour, band, panel count
 ['tilt',2.373,2.271,2.927,.114,0xdac197,0x79503a,7],
 ['lean',2.452,2.196,2.713,.084,0xb4ab8d,0x47524d,6],
 ['rack',1.977,2.086,2.227,.068,0xb3885a,0x60311f,7],
 ['shed',2.322,2.051,3.114,.131,0x715240,0x604330,8],
 ['tilt',2.22,2.236,2.916,.101,0xc5bfa6,0x41484a,9],
 ['rack',1.846,2.166,2.23,.092,0x987446,0xb56a40,8],
 ['lean',2.394,2.243,2.662,.107,0xbab5a3,0x384f57,9],
 ['tilt',2.269,2.227,2.673,.091,0xab9a7c,0x793d26,7],
 ['shed',2.479,2.126,3.273,.132,0x886e4c,0x573f32,7]
]
const matting=[
 [1,0,1],[0,1,1],[1,1,1],[0,0,1],[0,0,0],
 [1,0,1],[0,0,0],[1,1,0],[0,1,0]
]
function coveredStall(u,v,w=4.9,tone=0xab6545,wares='apples'){
 const y=height(u,v)
 const n=stallStock.length
 const frame=marketFrames[n]
 const [kind,front,back,ridge,foot]=frame
 const open=kind==='rack',shed=kind==='shed'
 const oak=0x60432e,split=0xa17b52,ash=0x8a694b,join=0x523c2b,trim=0x463224
 const saved=seed;seed=708771+n*963
 const end=w*.5-.13
 const part=(geom,a,h,b,l,t,d,c,rx=0,ry=0,rz=0)=>put(geom,u+a,y+h,v+b,l,t,d,c,rx,ry,rz)
 const bar=(x,h,z,l,k,b,r,d,c,geom=cube)=>{
    const line=new V(l-x,k-h,b-z)
    part(geom,(l+x)/2,(h+k)/2,(z+b)/2,r,line.length(),d,c,line.normalize())
 }
 const peg=(a,h,b,r=.013)=>part(finepost,a,h,b,r,.025,r,0x433831,HALF)
 const shaded=(col,amt=.3)=>new T.Color(col).multiplyScalar(.917+j(amt))
 // The posts are also the ends of the stall. Keep the aisle between
 // rows clear for an apple customer's elbows, the barrow and the bucket line.
 for(let s of [-1,1]){
   const a=end*s
   for(let t of [-1,1]){
      const b=t*1.05,k=t>0?front:back
      const low=open&&t>0
      const top=low?.985:k+(open?.127:.021)+j(.037)
      const width=low?.092:foot
      part(open?pole:cube,a,top*.5-.063,b,(open?.62:1)*width,top+.15,(open?.623:1)*width,shaded(oak),j(.015),j(.12),j(.016))
      wall(u+a,v+b,.13,.13,low?.98:top)
      if(!low){
        peg(a,k-.036,b+t*.056,.019)
        if(!open){
          bar(a-s*.548,k-.023,b+.026,a,k-.531,b+.026,.071,.068,shaded(oak))
          part(cube,a,k+.026,b,.241,.078,.118,join,0,.03*t,0)
        }
      }
   }
   if(open)continue
   const m=(front+back)*.5
   bar(a,front-.092,1.121,a,back-.092,-1.121,.102,.123,shaded(oak))
   part(cube,a,(ridge+m)*.5-.032,0,foot,ridge-m+.113,foot,shaded(oak))
   for(const [b,h] of [[1.13,front],[-1.13,back]])bar(a,ridge-.018,0,a,h-.057,b,.071,.082,shaded(ash))
   peg(a,ridge-.13,.069)
 }
 if(!open){
   for(const [b,h] of [[1.05,front],[-1.05,back],[0,ridge]])part(cube,0,h,b,w+.356,.095,.096,shaded(ash),0,j(.014))
 }else{
   const a=back
   part(cube,0,a,-1.05,w+.27,.086,.062,oak)
   for(let s of [-1,1]){
       for(let k=0;k<3;k++)part(cube,s*1.622,a-.139-k*.147,-1.087,1.591,.114,.038,shaded(ash),0,j(.008),j(.014))
       part(cube,s*.864,a-.271,-1.126,.069,.639,.052,shaded(ash))
       wall(u+s*1.612,v-1.034,1.431,.161,1.1)
    }
 }
 if(shed){
    for(let k=-3;k<=3;k++){
       const a=k*.701
       bar(a,ridge,0,a,back-.094,-1.176,.09,.081,shaded(ash))
       bar(a,ridge,0,a,front-.141,1.208,.09,.081,shaded(ash))
    }
    for(let k of [-1,1]){
       const fall=k>0?ridge-front:ridge-back
       for(let i=0;i<26;i++){
          const a=(i-12.5)*.209
          const d=1.416+j(.126)
          bar(a,ridge+.094+j(.012),0,a+j(.047),ridge+.088-fall*d/1.05,d*k,.205,.062,shaded(frame[5],.537))
          if(i%4===0)part(cube,a,ridge+.142-.147*fall,.157*k,.024,.06,.024,shaded(join))
       }
       part(cube,0,ridge+.123,k*.044,w+.561,.128,.076,shaded(oak),k*.177)
    }
 }
 // Slab top over two through-wedged trestles. The ends vary in length.
 for(let k=-2;k<=2;k++)part(cube,j(.063),.741+j(.009),.486+k*.221,w+.222+j(.152),.076,.217,shaded(k===2?split:ash,.376),j(.013),j(.009))
 for(let s of [-1,1]){
   const a=s*(w*.5-.503+j(.124))
   part(cube,a,.646,.495,.152,.129,1.235,shaded(oak),0,j(.018))
   for(let t of [-1,1]){
     bar(a,.662,.49+t*.277,a+s*.055,-.059,.49+t*.497,.136,.125,shaded(ash))
     peg(a,.658,.494+.627)
     bar(a-s*.493,.7,.49+t*.311,a,.31,.49+t*.36,.066,.061,shaded(ash))
   }
   part(cube,a,.26,.49,.083,.103,.901,shaded(ash))
   part(cube,a+s*.113,.339,.486,.034,.144,.037,join,0,0,.049*s)
 }
 part(cube,0,.336,.487,w-.455,.096,.113,shaded(ash))
 // Rough-sawn boxes, with horizontal seams and entirely visible nail heads,
 // or a split-wood basket built separately around this same heap.
 const openwork=matting[n]
 for(let k=-1;k<=1;k++){
   const a=k*w*.306
   if(openwork[k+1])continue
   const edge=(i)=>a+.692*i
   for(let t of [-1,1]){
      const c=t===1?.895:.077
      for(let h=0;h<2;h++){
         const col=shaded(iTone(k,h,n),.271)
         part(cube,a,.857+h*.108+j(.01),c,1.419,.104,.031,col,0,j(.016),j(.012))
         for(let i of [-1,1])peg(edge(i)-i*.047,.857+h*.108,c+t*.013,.009)
      }
      for(let i of [-1,1])part(cube,edge(t)-t*.042,.916,.49+i*.362,.055,.244,.051,join)
      part(cube,edge(t),.902,.478,.034,.199,.791,shaded(split))
      for(let i of [-1,1])part(cube,edge(t),1.012,.479+i*.234,.039,.034,.326,shaded(split))
      part(cube,edge(t),1.043,.479,.041,.028,.774,shaded(ash))
   }
 }
 function iTone(i,h,n){return [0x977352,0x77563a,0xb69268,0x775641][(i+h+n+1)%4]}
 wall(u,v+.49,w,1.08,.838)
 covered.push([u,v])
 stallStock.push({u,v,w,y:y-.152,tone,wares,frame,openwork,index:n})
 seed=saved
 for(let i=0;i<252;i++)rand()
}
