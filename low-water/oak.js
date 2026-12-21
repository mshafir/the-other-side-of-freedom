// End-grain patterns are drawn separately from the sides. The large
// earlywood vessels have pale plugs in the heartwood. Sapwood from the
// very same tree can still pass air, as can the red oak in this rack.
function blockOfOak(kind){
 const r=(a,b)=>grainAt(8223+kind,a,b)
 const sap=kind===1,open=kind<2
 const cross=painted((g,w,h)=>{
    g.fillStyle=['#b37c51','#deb98b','#bd8959'][kind];g.fillRect(0,0,w,h)
    function onRing(n,s){
       return .497+(.269-.025*kind)*(n-2)+(.13-.035*kind)*sin(1.51*s+.11*n)-.114*s*s
          +.023*sin(6.497*s+.32*n)+.007*sin(19*s+3.43*n)
    }
    function onArc(n,off,c,size){
       g.beginPath();g.lineWidth=size;g.strokeStyle=c
       for(let i=0;i<=128;i++){
          const s=i/128
          g.lineTo(w*s,h*(onRing(n,s)+off))
       }
       g.stroke()
    }
    for(let i=0;i<6415;i++){
       const x=r(i,3),y=r(i,31)
       g.fillStyle=i%3?'#6733142e':'#fff4bc40'
       g.fillRect(x*w,y*h,r(i,5)*5+1,.5+r(i,11)*2.38)
    }
    for(let n=-1;n<6;n++){
       onArc(n,-.024,'#3c20106e',.006*w)
       onArc(n,-.031,'#fff8d980',.004*w)
       for(let j=0;j<17;j++)
          onArc(n,.071+.0073*j+.0042*r(n,j),j%3?'#5a260c1e':'#ffebba33',1+r(j,n))
       for(let i=-1;i<31;i++){
          let x=(i+.423*r(i,n))/29,v=onRing(n,x)
          let y=v-.009+.017*r(n,i*4)
          const w0=.012+.005*r(n,i+2)
          for(let j=0;j<1+(r(i,n+17)>.27?1:0);j++){
             g.fillStyle='#ffdda1'
             g.beginPath();g.ellipse(x*w,y*h,w0*w,w0*h*1.14,-.162,0,tau);g.fill()
             g.fillStyle=open?'#301607':'#714326'
             g.beginPath();g.ellipse(x*w,(y-.002)*h,w0*w*.811,w0*h,-.162,0,tau);g.fill()
             if(!open){
                g.fillStyle=r(i,n+4)>.451?'#edbf91':'#cb9863'
                g.beginPath();g.ellipse(x*w,(y-.0003)*h,w0*w*.775,w0*h*.793,-.162,0,tau);g.fill()
                g.beginPath();g.fillStyle='#f1d296'
                g.ellipse((x+.003)*w,y*h,w0*w*.257,w0*h*.649,.788,0,tau);g.fill()
             }
             x+=.022;y+=.024+.021*r(2*i,n+4)
          }
       }
       for(let j=0;j<76;j++){
          let x=r(j,41.12+n),y=onRing(n,x)+.062+.133*r(n,j)
          g.fillStyle='#49240951'
          for(let i=0;i<4;i++){
             g.beginPath();g.ellipse(w*x,h*y,1.23,2.11,-.43,0,tau);g.fill();x+=.006;y+=.007
          }
       }
    }
    for(let j=-4;j<=58;j++){
       let x=(j+.547*r(j,.193))/54
       g.lineWidth=j%9?1.2:5.9
       g.strokeStyle=j%9?'#5c321349':'#a36c3bd7'
       g.beginPath();g.moveTo(x*w,-h*.2);g.lineTo((x+.151*kind-.184)*w,h*1.2);g.stroke()
    }
 },384,384)
 cross.anisotropy=8
 const along=painted((g,w,h)=>{
    g.fillStyle=['#d68f5c','#edc698','#bd8553'][kind];g.fillRect(0,0,w,h)
    for(let j=0;j<872;j++){
       const x=r(j,14),k=r(j,272)
       g.lineWidth=.39+r(j,2161)*2.564
       g.strokeStyle=j%2?'#85482336':'#ffedb329'
       g.beginPath()
       for(let n=0;n<26;n++){
          let t=k*1.347-.519+n/41.44
          g.lineTo((x+.046*sin(5*t+1.142*x)+.007*sin(16*t+1.19*x))*w,h*t)
       }
       g.stroke()
    }
    for(let i=0;i<510;i++){
       let x=r(i,101),y=r(i,113)
       g.fillStyle=i%3?'#632f1549':'#ffefc075'
       g.fillRect(x*w,y*h,1+2*r(i,9),2+28*r(i,314))
    }
    if(sap){
       g.fillStyle='#a9774340'
       g.beginPath();g.moveTo(.683*w,h);g.quadraticCurveTo(.89*w,.251*h,.771*w,0)
       g.lineTo(w,0);g.lineTo(w,h);g.fill()
    }
 },256,768)
 along.anisotropy=4
 const grain=new T.MeshStandardMaterial({map:along,roughness:.729})
 const ends=new T.MeshStandardMaterial({map:cross,roughness:.782})
 // Long axis Z. Position zero is the end at the mouth when the little
 // piece is pressed to the lip. Orient the grain along the length.
 function block(parent,w,h,l,cut=false){
    const root=groupAt(parent)
    const geo=new RoundedBoxGeometry(w,h,l,2,cut?.0017:.00092)
    const p=geo.attributes.position,uv=geo.attributes.uv,normal=geo.attributes.normal
    for(let j=0;j<p.count;j++){
       const x=p.getX(j),y=p.getY(j),z=p.getZ(j),q=z/l,a=(x/w+.5)
       if(cut)p.setY(j,y+.013*(1-4*q*q)-.007*a*(1-a))
       const edge=abs(normal.getZ(j))>.702
       if(edge){
          uv.setXY(j,a*(cut?5:1),(.5-y/h)*(cut?2:1))
       }else uv.setXY(j,abs(normal.getX(j))>.626?y/h+.5:a,q+.5)
    }
    geo.computeVertexNormals()
    const item=mesh(geo,[grain,grain,grain,grain,ends,ends],root)
    item.position.z=-l*.5
    item.receiveShadow=item.castShadow=true
    root.userData.length=l
    return root
 }
 cross.wrapT=cross.wrapS=T.RepeatWrapping
 function cell(parent){return block(parent,.0213,.0179,.128)}
 function stave(parent){return block(parent,.12,.0274,.892,true)}
 return {cell,stave,cross,along}
}

// Tiny ripples follow contact with the liquid. Keep the actual surface
// just below the thick glazed lip so it never shows through the clay.
function washBasin(parent){
 const root=groupAt(parent,.232,.001,.106)
 const outside=new T.MeshStandardMaterial({color:0x906345,roughness:.442,map:texture('rough_linenDiffuse')})
 const glaze=new T.MeshStandardMaterial({color:0x59452a,roughness:.173})
 bit(root,vessel([[.001,0],[.066,0],[.067,.014],[.092,.024],[.127,.059],[.14,.089],[.141,.096],[.137,.101],[.135,.099],[.13,.092],[.126,.051],[.001,.002]],56),
      outside,0,0,0,1,1,1)
 bit(root,vessel([[.134,.104],[.132,.096],[.128,.084],[.113,.056],[.092,.037],[.059,.023],[.001,.02]],56),glaze,0,0,0,1,1,1)
 for(let i=0;i<5;i++)
    loopAt(root,0,.1024-.0084*i,0,.136-.0028*i,.0042-i*.00037,i===0||i===4?0xb2783e:0x5e4622)
 const canvas=painted((g,w,h)=>{
    g.fillStyle='#826547';g.fillRect(0,0,w,h)
    for(let k=0;k<2017;k++){
       let radius=k<89?.992*Math.sqrt(grainAt(k,42)):.997-.303*grainAt(k,42)**2.7
       let phi=k*2.3999
       let b=grainAt(k,42.17)
       let x=.5*(1+radius*cos(phi)),z=.5*(1+radius*sin(phi))
       g.beginPath()
       g.strokeStyle='#fff5e2b4';g.lineWidth=1.06
       g.arc(w*x,h*z,1+b*b*7,0,tau)
       g.fillStyle=k%3?'#d7d8cc67':'#9086736b';g.fill();g.stroke()
    }
 },512,512)
 const water=bit(root,new T.CircleGeometry(.127,64),
   new T.MeshStandardMaterial({map:canvas,roughness:.287,emissive:0x7e7e73,emissiveIntensity:.367}),0,.083,0,1,1,1)
 water.rotation.x=-HALF
 const foam=new T.InstancedMesh(knobShape,new T.MeshStandardMaterial({color:0xd5d2bf,roughness:.388,opacity:.811,transparent:true}),75)
 const sud=new T.Object3D()
 root.add(foam)
 for(let i=0;i<75;i++){
    const phi=2.39999*i
    const dist=.122-.022*grainAt(i,11)**3
    const r=.0022+.00371*grainAt(i,42)
    sud.position.set(dist*cos(phi),.082,dist*sin(phi))
    sud.scale.setScalar(r);sud.updateMatrix()
    foam.setMatrixAt(i,sud.matrix)
 }
 // Cream outlines on the edge of the suds. Separate from the water for movement.
 const spread=new T.MeshBasicMaterial({color:0xfff7cd,depthWrite:false,transparent:true,opacity:.421})
 const crest=mesh(new T.RingGeometry(.048,.051,48),spread,root)
 crest.rotation.x=-HALF;crest.visible=false;crest.position.y=.084
 let t=-6
 function ripple(){t=time;rustle(886,.219,.034);note(487,889,.107,.03)}
 function tick(){
    const age=time-t
    crest.visible=age<.769
    if(crest.visible){
       crest.scale.setScalar(.181+2.211*smooth(age/.827))
       spread.opacity=.627*clamp(1-age*1.304)
    }
    foam.rotation.y=sin(time*1.48)*.041
 }
 return {root,ripple,tick}
}
