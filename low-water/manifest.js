// A bill of lading and the cargo it travelled with could go astray
// independently. The four marks are fictional. Each has a number, so
// split loads are recognisable on the quay, in the yard and upriver.
const cargoMark=new T.PlaneGeometry()
function impressedLetters(){
 const c=document.createElement('canvas');c.width=768;c.height=448
 const g=c.getContext('2d')
 g.textAlign='center'
 function stroke(...pairs){
   g.beginPath();g.moveTo(...pairs[0])
   for(let i=1;i<pairs.length;i++)g.lineTo(...pairs[i])
   g.stroke()
 }
 for(let k=0;k<4;k++){
   g.save()
   g.translate((k%2+.5)*384,(1.5-Math.floor(k/2))*224)
   g.rotate([.037,-.01,-.03,.01][k])
   g.font='bold 116px Georgia,serif';g.fillText(['S W','P R','B  D','A  L'][k],0,21)
   g.lineWidth=8
   if(k===1||k===3)stroke([-146,28],[136,28])
   if(k===2)stroke([-131,69],[-131,-86],[131,-86],[131,69])
   if(k===0){
     stroke([9,-83],[8,22])
     stroke([-7,-80],[9,-97],[24,-81])
   }
   g.font='bold 58px Georgia,serif';g.fillText(['Nº 27','Nº 8','Nº 42','Nº 17'][k],2,81)
   g.restore()
 }
 // Paint skips grain on wood, individual warp threads on linen.
 g.globalCompositeOperation='destination-out'
 for(let i=0;i<12494;i++){
   const a=grainAt(i,.211),b=grainAt(i,9.669)
   g.globalAlpha=.257+.742*grainAt(i,.181)
   g.fillRect(a*c.width,b*c.height,1+12*grainAt(i,7.36)**9,.795+grainAt(i,2.176)*2.6)
 }
 const m=new T.CanvasTexture(c)
 m.anisotropy=4
 return m
}
const baleInk=impressedLetters()
function freightBoard(){
 const m=new T.MeshLambertMaterial({map:baleInk,alphaTest:.37,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 m.onBeforeCompile=s=>{
   s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    float k=floor(mod(abs(2.21*instanceMatrix[3].x+4.6*instanceMatrix[3].z),4.));
    vMapUv=.5*(vMapUv+vec2(mod(k,2.),floor(k*.5)));
   `)
 }
 return m
}
function packingCases(u,ground,v,h,w,depth=1.496){
 const rolled=grainAt(u,v,116)
 const high=h>1.454||rolled>.438?2:1
 const doubled=rolled<.354
 const bond=rolled>.636
 const order=dummy.rotation.order
 dummy.rotation.order='YXZ'
 let bottom=ground
 for(let i=0;i<high;i++){
   const spans=doubled&&i===0?2:1
   for(let q=0;q<spans;q++){
     const roll=grainAt(u-i,v+q,36)
     const board=(j)=>grainAt(u+q*13,v-i,j)
     const W=w*(i?.878+.109*roll:1)/spans-(doubled?.02:0)
     const H=h/high-.004,D=depth*(i?.949:1)
     const dir=i?(roll-.5)*.127:.028*(roll-.5)
     const x=u+(i?.12*(.5-board(978)):0)+(spans===1?0:(q-.5)*w*.503),z=v+(i?(board(987)-.5)*.117:0)
     const C=cos(dir),S=sin(dir)
     const place=(g,a,r,b,w,h,d,t,k=0,turn=0)=>
       put(g,x+a*C+b*S,bottom+r,z+b*C-a*S,w,h,d,t,0,dir+turn,k)
     const edge=[0x956437,0xb28658,0x71432d,0xa88264,0x9b7048][Math.floor(board(8)*5)]
     const iron=0x412c20
     const base=new T.Color([0x815331,0x926747,0xac7c4f,0x927357][Math.floor(board(11)*4)])
     // The dark backer closes small gaps between boards.
     place(cube,0,H*.5,0,W-.102,H-.094,D-.088,0x412a1d)
     const n=Math.max(3,Math.round((H-.078)/.248)),dy=(H-.078)/n
     for(let a=0;a<n;a++){
       const tone=base.clone().multiplyScalar(.753+.453*board(a+5.965))
       for(let j of [-1,1]){
          const y=.039+dy*(a+.5)
          place(cube,0,y,j*(D*.5-.048),W-.063,dy-.006,.038,tone)
          place(cube,j*(W*.5-.054),y,0,.054,dy-.005,D-.125,tone)
       }
     }
     const lid=Math.ceil(D/.259)
     for(let a=0;a<lid;a++)place(cube,0,H-.024,D*((a+.5)/lid-.5),W-.041,.046,D/lid-.005,
           base.clone().multiplyScalar(.952+.32*board(982+a)))
     for(let sign of [-1,1]){
       place(sawpit,0,.029,(D-.397)*.5*sign,W,.089,.131,0x745137)
       for(let k of [-1,1]){
         let a=sign*(W*.5-.118),b=k*(D*.5-.119)
         place(cube,a,H*.5,k*(D*.5-.014),.136,H-.067,.069,edge,.007*sign)
         place(cube,sign*(W*.5-.014),H*.5,b,.066,H-.066,.133,edge)
         for(let row=0;row<n;row++){
           const r=.036+dy*(row+.524)
           place(metalwork,a+.02*sin(4*row),r,k*(D*.5+.026),.016,.019,.019,iron,.739)
           place(metalwork,sign*(W*.5+.021),r,b+.016*sin(4*row+1),.018,.02,.018,iron,.824)
         }
         const t=k<0?.069:H-.078
         place(cube,0,t,sign*(D*.5+.033),W-.026,.092,.041,edge)
         place(cube,sign*(W*.5+.026),t,0,.034,.095,D,edge)
         for(let h of [-1,1]){
           place(metalwork,h*(W*.5-.119),t,sign*(D*.5+.059),.027,.024,.02,iron,.419*h)
           place(metalwork,sign*(W*.5+.047),t,h*(D*.5-.122),.018,.026,.024,iron,.891)
         }
       }
       if(bond){
         place(metalwork,sign*W*.288,H*.5,0,.046,.017,D+.066,iron)
         place(metalwork,sign*W*.288,H+.004,0,.046,.014,D+.086,iron)
         for(let a of [-1,1])place(metalwork,sign*W*.288,H*.5,a*(D*.5+.061),.046,H,.015,iron)
       }
       let span=Math.min(H*.57,W*.4)
       place(cargoMark,0,H*.486,sign*(D*.5-.026),span,span*.538,1,sign===1?0x462c1a:0x3e2511,.018*sign,sign<0?PI:0)
     }
   }
   bottom+=h/high+.002
 }
 dummy.rotation.order=order
}

const whiteRoute=[[161.9,5.49],[186.6,5.89],[215.64,4.6],[234.98,5.72],[264.54,5.12],[288.14,6.28],[316.36,5.59],[339.28,5.44]]
const netPosts=[...whiteRoute,[347.24,20.16],[351.91,40.857]]

// Keep the aisles, heights and collision of the eight places Ned stops.
// The public face of the load gets the same boards as its reverse. The
// driver's box has a row of five bright nail heads at the end of one batten.
const driverBox=new V(213.751,0,6.562)
function dressLanding(){
 const saved=seed
 for(let i=1;i<9;i++){
    const [u,b]=netPosts[i],v=b+1.962
    const ground=height(u,v)-.044
    for(let l=-1;l<=1;l++){
       const h=1.463+.216*cos(l+i)
       const x=u+l*1.289
       if((i+l*3)%4===0){
          const tint=[0xe7d6b1,0xb6b2a3,0xc6b89a]
          let step=h<1.36?2:3
          for(let k=0;k<step;k++)
             bundle(x,ground+h/step*k,v,1.221-k*.039,h/step,.986-k*.014,tint[k])
       }else packingCases(x,ground,v,h,1.209,.941)
    }
    if(i===2){
       driverBox.y=ground+1.031
       // Five freshly driven nail heads let the player find the end again.
       put(sawpit,213.727,driverBox.y,v,.034,.146,.847,0x95643a)
       for(let q of [-.291,-.106,-.034,.038,.269])
          put(metalwork,213.706,driverBox.y+.008*cos(31*q),v+q,.031,.034,.03,0xcea97a,.716)
    }
 }
 seed=saved
}
