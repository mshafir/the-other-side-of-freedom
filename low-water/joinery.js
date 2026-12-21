// Local variations on the same joinery. Keep the distribution independent
// of the PRNG used to place trees, timetables and paths.
function grainAt(a,b,k=0){
 const q=Math.sin(173.391*a+433.2659*b+17.8*k)*2745.199
 return q-Math.floor(q)
}
const lintelStones=new T.BoxGeometry()
function wedgeBlock(){
 // A single slightly tapered voussoir. Local X is the length of
 // the header. Offset the upper corners before transforming.
 const g=new T.BoxGeometry(),p=g.attributes.position
 for(let i=0;i<p.count;i++){
   if(p.getY(i)>.1)p.setX(i,p.getX(i)*1.22)
 }
 g.computeVertexNormals()
 return g
}
const cutBrick=wedgeBlock()
function wallTrim(b,horizontal,base,s,axis,scale,tall,framing,trim){
 const {u,v,y,w,d,H,siding,style}=b
 if(style==='shed'||style==='barn')return
 const face=!axis&&s===b.front
 const kind=face?siding.finish:siding.back
 const pos=(t,r,h,out,width,height,depth,col,roll=0)=>{
   let local=horizontal+r
   put(t,u+(axis?s*(w*.5+out):local),y+base+h,v+(axis?local:s*(d*.5+out)),axis?depth:width,height,axis?width:depth,col,axis?-roll:0,0,axis?0:roll)
 }
 // The raised putty bead hides the edge of the pane at grazing angles.
 for(let a of [-1,1]){
   pos(cube,a*(scale*.5+.002),0,.178,.04,tall+.057,.056,trim)
   pos(cube,0,a*(tall*.5+.004),.178,scale,.041,.047,trim)
 }
 pos(cube,0,-tall*.5-.177,.074,scale+.103,.07,.125,trim)
 pos(cube,0,tall*.5+.152,.105,scale+.38,.044,.249,trim)
 if(kind==='brick'&&base+tall*.5+.396<H){
   const count=scale>1.2?21:17,dx=(scale+.234)/count,dy=.203
   pos(lintelStones,0,tall*.5+.272,.012,scale+.242,dy,.064,0xbfa991)
   for(let i=0;i<count;i++){
     let a=(i-(count-1)*.5)*dx
     let tone=[0x814330,0xaa6440,0xbf6b47,0x9f553b,0x954a33][Math.floor(grainAt(u+i,base+s,horizontal)*5)]
     pos(cutBrick,a*1.041,tall*.5+.272,.036,dx*.899,dy+.002,.047,tone,-a*.326)
   }
 }else if(kind==='stone'&&style!=='barracks'){
   pos(lintelStones,0,tall*.5+.239,.018,scale+.435,.205,.19,0xd7b491)
   for(let i of [-1,1])pos(lintelStones,i*(scale*.5+.115),tall*.5+.036,.011,.205,.18,.169,0xc6aa8a)
 }else if(face&&framing&&siding.oldHouse){
   for(let side of [-1,1])pos(cube,side*(scale*.5+.087),-.022,.112,.049,tall+.155,.047,trim)
 }
}
function shutterWing(b,offset,base,s,scale,tall,a,paint){
 const {u,v,w,d,y,H,front,style}=b
 let side=d*.5
 const choice=grainAt(u+offset,v+s,a*4.77+base)
 const dark=(new T.Color(paint)).multiplyScalar(.749)
 const tint=(new T.Color(paint)).multiplyScalar(1.162)
 let half=.499*scale
 // A pair can be dogged open, hooked against the wind or partly closed.
 let rot=.008+choice*.061
 if(!b.key||base>3){
   if(choice>.819)rot=.22+(choice-.819)*3.2
   if(choice>.91)rot=2.483+(choice-.91)*5.72
 }
 if(offset*a<0&&abs(offset)<1.926&&rot>.194&&rot<1)rot=.114
 let depth=rot>.467?.234:.097
 const pivot=offset+a*(scale*.5+.129)
 function leaf(t,x,h,q,sx,sy,sz,col){
   const X=u+pivot+a*(x*cos(rot)-q*sin(rot))
   const Z=v+s*(side+depth+x*sin(rot)+q*cos(rot))
   put(t,X,y+base+h,Z,sx,sy,sz,col,0,-a*s*rot)
 }
 const rail=tall+.082
 leaf(shutters,half*.5,0,0,half,rail,.049,paint)
 for(let k of [-1,1]){
   leaf(cube,half*.5+k*(half*.5-.034),0,.036,.071,rail,.031,tint)
   leaf(cube,half*.5,k*(rail*.5-.047),.031,half-.074,.099,.029,tint)
   leaf(cube,half*.5,k*rail*.238,.025,half-.201,rail*.365,.027,dark)
   leaf(metalwork,.143,k*tall*.377,.057,.272,.031,.018,0x372e27)
   leaf(metalwork,.052,k*tall*.377,.067,.018,.017,.015,0x796654)
 }
 leaf(cube,half*.5,-.042,.04,half-.074,.072,.032,paint)
 if(rot<.179){
   leaf(metalwork,half*.691,-rail*.5-.034,.058,.027,.253,.022,0x392c22)
   leaf(metalwork,half*.691,-rail*.5-.102,-.019,.027,.025,.164,0x33271e)
 }
}
function strapHinges(b,s,doorW,doorH){
 const {x:u,v,y,d}=b
 const side=d*.5
 const hinge=doorW*.5
 const metal=0x312b23
 const bolt=0x76604c
 const piece=(t,a,h,q,w,l,e,col,roll=0)=>put(t,u+a,y+h,v+s*(side+q),w,l,e,col,0,0,roll)
 for(let hand of doorW<2?[-1]:[-1,1]){
   for(let dy of [.135,.866]){
     const z=doorH*dy
     piece(metalwork,hand*(hinge+.015),z,.203,.053,.139,.061,metal)
     piece(metalwork,hand*(hinge-.179),z,.2,.394,.052,.022,metal)
     piece(metalwork,hand*(hinge-.347),z,.195,.164,.033,.028,metal)
     piece(metalwork,hand*(hinge-.427),z,.204,.056,.054,.022,metal,.785)
     for(let dot of [.064,.195,.326])piece(metalwork,hand*(hinge-dot),z,.216,.017,.019,.015,bolt,.578)
   }
 }
 const x=doorW<2?doorW*.375:-.096
 // Wrought thumb latch, keeper and hand grip.
 piece(metalwork,x,1.087,.197,.079,.356,.021,metal)
 piece(metalwork,x,1.139,.24,.03,.169,.043,0x554c39)
 for(let i of [-1,1]){
   const h=1.133+i*.091
   piece(metalwork,x,h,.231,.026,.029,.077,metal)
   piece(metalwork,x,h+i*.036,.205,.059,.059,.022,metal,.785)
   piece(metalwork,x,h,.274,.021,.021,.018,bolt)
 }
 piece(metalwork,x,1.012,.27,.066,.019,.113,0x75634a)
 piece(metalwork,x,.883,.181,.071,.071,.021,metal,.785)
 piece(metalwork,x,.886,.201,.016,.032,.022,0x120d0c)
}

