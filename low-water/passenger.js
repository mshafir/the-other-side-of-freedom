
// A view over one's own knees. The camera and the worn tread move
// independently as the axle pitches. Keep feet on the tread when braking.
const passengersLegs=(()=>{
 const pair=groupAt(S)
 pair.visible=false
 const breeches=surface('rough_linen',0x624735)
 const bone=surface('rough_linen',0xd0b994)
 const seam=surface('rough_linen',0x3d2a20)
 for(let m of [breeches,bone,seam])m.side=T.DoubleSide
 for(let s of [-1,1]){
   const leg=groupAt(pair,.303,0,-.628)
   // Short breeches, fly fall edge, stockings, three buttons and strap.
   const knee=.132*s
   const thigh=skin(leg,(u,v)=>{
     const a=u*tau,q=sin(v*22+1.74*cos(a)+s)+.49*cos(39*v-2.31*sin(a))
     let r=(.115-.035*v+.0029*q+.00231*sin(a*6+v*4.2))*Math.sqrt(clamp((1-v)*6.17))
     return [s*(.094+.039*v)+cos(a)*r,.615-.028*v+.911*r*sin(a),-.603*v+.075]
   },24,26,breeches,.33,.299)
   const height=t=>.164+t*.411
   const radius=t=>.042+.034*Math.exp(-((t-.579)**2)*13)+.007*t
   skin(leg,(u,v)=>{
      const a=u*tau,r=radius(v)+.0027*sin(a*2+v*28)*Math.exp(-v*3)
      return [knee+r*cos(a),height(v),-.49+.016*v+.015*sin(v*PI)+r*sin(a)]
   },22,16,bone,.234,.362)
   skin(leg,(u,v)=>{
      const a=u*tau,r=.069+v*.023+.0031*cos(23*v+sin(a*3))
      return [knee+r*cos(a),.423+.209*v,-.477+r*sin(a)]
   },23,17,breeches,.263,.194)
   skin(leg,(u,v)=>{
      const a=u*tau
      return [knee+.076*cos(a),.425+v*.0225,-.477+.076*sin(a)]
   },25,2,seam)
   for(let i=0;i<3;i++)bolt(leg,wagonBell,knee+s*(.071+.0042*i),.441+.055*i,-.493,.0096)
   const shoe=groupAt(leg,knee,.135,-.441)
   shoe.rotation.y=PI-s*.163
   travellersShoe(shoe,-s)
   spoolCable(leg,Array.from({length:13},(_,n)=>{
      let q=n/12
      return [s*(.183+.011*q),.667-.043*q,.002-q*.412]
   }),.003,seam,18)
 }
 for(let m of [seam,breeches,bone,wagonBell])joinByMaterial(pair,m)
 // A loose linen shirt falls over the top of the breeches. An open
 // hand braces against the knee on the cart's rougher stretches.
 const linen=surface('rough_linen',0xd6bb8f)
 linen.side=T.DoubleSide
 skin(pair,(s,t)=>{
     const a=s*tau,r=1+.038*cos(13*a-t*3)+.033*sin(19*a+4*t)+.014*Math.cos(t*26+a*3)
     const c=Math.sqrt(Math.max(0,1-t*t*t*t))
     return [.302+.196*r*cos(a)*c,.636+.308*t-.021*cos(a*3)*c-.012*sin(a*6)*c-.056*r*cos(a*2-1.36)*c*c,-.611-.115*t*t+.196*r*sin(a)*c]
 },52,26,linen,.84,.461)
 const left=groupAt(pair,.19,.724,-.966)
 const mirror=groupAt(left)
 mirror.scale.x=-1
 const palm=groupAt(mirror)
 palm.rotation.set(.216,.109,1.37)
 const sleeve=makeFist(palm,'palm')
 sleeve.quaternion.setFromUnitVectors(up,new V(.535,.006,.824).normalize())
 sleeve.scale.y=.735
 left.userData.palm=palm
 pair.userData.left=left
 movingShadows(pair)
 return pair
})()
