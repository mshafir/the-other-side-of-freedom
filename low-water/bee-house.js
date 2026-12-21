
// The baskets and the bee line are inventions. See the farm note for
// the Middlesex losses, landscape history and Crèvecoeur's Letter II.
function orchardForagers(g,count){
 const sphere=new T.SphereGeometry(1,12,8)
 const bodies=new T.InstancedMesh(sphere,new T.MeshStandardMaterial({roughness:.613}),count*23)
 const fins=new T.InstancedMesh(sphere,new T.MeshStandardMaterial({color:0xf7ecd7,metalness:.16,roughness:.24,opacity:.589,transparent:true,depthWrite:false}),count*2)
 g.add(bodies,fins)
 const parts=[
   [.0,.0,.0051, .005,.0042,.0069,0x523018],
   [0,.00013,.0085,.0049,.0039,.0031,0xc17b21],
   [0,0,.0115,.0039,.0034,.0023,0x2d1e10],
   [0,.00029,.0043,.0052,.0041,.0022,0xe59b36],
   [0,.000081,.0063,.0053,.0045,.0012,0x422514],
   [0,.00067,-.0026,.0054,.0054,.0053,0x684414],
   [0,.00112,-.0082,.0042,.0042,.0032,0x241b18],
   [0,.00347,-.00329,.00387,.0029,.003,0x6a511f],
 ]
 for(let s of [-1,1]){
    parts.push([.00311*s,.0013,-.009,.00159,.0028,.00165,0x1e1514],
       [.00313*s,.0031,-.0113,.00023,.00023,.0031,0x483320,.471,-s*.448])
    for(let j=0;j<3;j++){
       parts.push([.0052*s,-.0025,-.006+j*.0059,.000274,.00376,.00037,0x281d12,.127*(j-1),.15,s*.614])
    }
    parts.push([.0058*s,-.0038,.006,.0018,.00186,.00257,0xeaa112],
       [.0068*s,-.00354,.004,.00048,.0044,.00051,0x150d05,-.833,.126,s*.836])
 }
 const point=new T.Object3D(),body=new T.Object3D(),color=new T.Color()
 for(let n=0;n<count;n++){
    for(let [i,part]of parts.entries())bodies.setColorAt(n*parts.length+i,color.setHex(part[6]))
 }
 bodies.castShadow=true
 bodies.frustumCulled=fins.frustumCulled=false
 bodies.count=fins.count=0
 let copies=0,flaps=0
 function put(x,y,z,yaw,size=1,rest=0,marked=false,pitch=0){
   body.position.set(x,y,z)
   body.rotation.set(pitch,yaw,.089*sin(time*11+copies),'YXZ')
   body.scale.setScalar(size);body.updateMatrix()
   function dot(target,index,x,y,z,w,h,d,i=0,j=0,k=0){
      point.position.set(x,y,z);point.rotation.set(i,j,k)
      point.scale.set(w,h,d);point.updateMatrix()
      target.setMatrixAt(index,point.matrix.premultiply(body.matrix))
   }
   for(let [i,[u,v,b,w,h,d,col,p,q,r]]of parts.entries()){
      if(i===5||i===7){
        bodies.setColorAt(copies,color.setHex(marked?0xf2451d:0x684414))
        if(marked){h*=1.45;w*=1.136;d*=1.052}
      }
      dot(bodies,copies++,u,v,b,w,h,d,p,q,r)
   }
   const wing=(1-rest)*(.49+.464*cos(time*76+copies))
   for(let s of [-1,1]){
     let spread=1.218-.867*rest
     dot(fins,flaps++,s*sin(spread)*.0082*cos(wing),.003+.0061*sin(wing),.0002+.0072*cos(spread),
       .00863,.000281,.0034,.063,s*(spread-HALF),s*wing)
   }
 }
 function finish(){
    bodies.count=copies;fins.count=flaps
    copies=flaps=0
    bodies.instanceMatrix.needsUpdate=fins.instanceMatrix.needsUpdate=bodies.instanceColor.needsUpdate=true
 }
 return {put,finish,bodies,fins}
}
function wovenSkep(parent,u,h,v,n){
 const base=groupAt(parent,u,h,v)
 const straw=painted((g,w,h)=>{
   g.fillStyle='#bb822e';g.fillRect(0,0,w,h)
   for(let n=0;n<6921;n++){
      let x=w*(.5+.5*cos(n*164.133)),y=h*((n*.112933)%1)
      g.lineWidth=1.4+sin(n*3.219)
      g.strokeStyle=['#73522393','#f6dd9282','#ffde9280','#f6e2a177','#5b3616c9'][n%5]
      g.beginPath();g.moveTo(x,y);g.lineTo(x+72+51*sin(7*n),y+3*cos(n));g.stroke()
   }
 },768,384)
 const r=h=>.332*Math.sqrt(1-clamp((h-.273)/.386)**2)
 const bag=Array.from({length:51},(_,j)=>[r(j*.013),j*.013])
 bag.push([.015,.661],[0,.657])
 const mat=new T.MeshStandardMaterial({map:straw,bumpMap:straw,bumpScale:.002,side:T.DoubleSide,roughness:.797})
 bit(base,vessel(bag,54),mat,0,0,0,1,1,1)
 // A continuous coil tied with lengths of split cane. Put the bindings
 // on the pitch of the coil so they follow the curve over its cap.
 const pt=(q,h,rad=r(h))=>new V(rad*sin(q),h,rad*cos(q))
 const coil=new T.CatmullRomCurve3(Array.from({length:989},(_,i)=>{
    let y=.013+.638*i/988
    return pt(i*tau/51,y,r(y)+.006)
 }))
 let stem=new T.TubeGeometry(coil,983, .0213,10,false)
 const uv=stem.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*33.91,uv.getY(j)*.331)
 bit(base,stem,mat,0,0,0,1,1,1)
 const bands=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),new T.MeshStandardMaterial({color:0xd4a556}),69*21)
 const m=new T.Matrix4(),p=new V(),q=new T.Quaternion(),s=new V()
 let k=0
 for(let j=0;j<19;j++){
   let count=j>15?27:j>12?45:63
   for(let i=0;i<count;i++){
     let phi=tau*(i/count+.001*sin(j*7+i*31))
     let y=.013+(j+phi/tau)*.638*51/988
     let a=pt(phi-.021,y-.019,r(y-.019)+.025),b=pt(phi+.02,y+.019,r(y+.019)+.025)
     p.lerpVectors(a,b,.5)
     s.set(.00296,a.distanceTo(b),.00317)
     q.setFromUnitVectors(up,b.sub(a).normalize())
     bands.setMatrixAt(k++,m.compose(p,q,s))
   }
 }
 bands.count=k;bands.receiveShadow=true;base.add(bands)
 bit(base,knobShape,0x1a0f07,0,.048,.353,.069,.034,.024)
 bit(base,cube,surface('weathered_planks',0xa46d3b),0,.014,.407,.254,.031,.213)
 softSpot(base,0,0,1.116,.944,.003,.657)
 base.rotation.y=.068*n
 return base
}

function hiveMotion(stand){
 const hum=orchardForagers(stand,56)
 let speak=0
 function tick(dt,close=0){
   if(!stand.visible||dist(-143,196)>24&&!close){hum.finish();return}
   const slow=dist(-143,196)>7&&!close
   for(let i=0;i<(slow?19:54);i++){
      const n=i%3-1
      const a=time*(.177+.055*cos(i*161))+i*3.286
      const d=a%1,out=d<.482,lift=smooth((out?d:1-d)*2.512)
      const flit=a*26.319,loops=sin(flit)
      const speed=smooth(lift*7)
      const r=clamp(1.18*lift)
      const u=n*1.19+.052*sin(i*197)+(.021+lift)*(.389*loops+.161*sin(flit*1.721))
      const v=.363+lift*(1.321+.244*cos(flit*1.026))+.063*(1-r)
      const y=.758+lift*(.337+.496*abs(cos(flit*.742)))+.037*speed*sin(flit*5.2)
      hum.put(u,y,v,(out?PI:0)+.941*sin(flit),1.284,1-speed,false,out?-.313:.464)
   }
   hum.finish()
   if(dt>0&&time>speak&&(close||dist(-143,196)<4.5)){
     const where=close?.516*sin(time*2.11):soundPlace(-143,196)
     note(177,201,.611,close?.0086:.00381,0,where,'sawtooth')
     note(196,155,.763,close?.0066:.00493,.078,-where,'triangle')
     speak=time+(close?.297:.574)
   }
 }
 return tick
}

function pocketBearing(parent){
 const root=groupAt(parent),base=groupAt(root)
 const brass=new T.MeshStandardMaterial({color:0xce9a43,roughness:.349,metalness:.353})
 const lower=surface('raw_plank_wall',0xae6d3e)
 bit(base,cube,lower,0,-.0167,0,.14,.029,.144)
 for(let j of [-1,1]){
    bit(base,cube,brass,0,-.024,.064*j,.143,.009,.014)
    bit(base,cube,brass,j*.068,-.024,.001,.005,.009,.138)
    for(let s of [-1,1]){
      nail(base,j*.061,.001,s*.061,.0038,0xa36d2d)
      bit(base,cube,lower,s*.067,-.007,0,.007,.011,.126)
    }
 }
 const paper=inkPlate(base,0,.001,0,.123,.123,(g,w,h)=>{
   g.fillStyle='#e3c991';g.beginPath();g.arc(w/2,h/2,w*.489,0,tau);g.fill()
   g.translate(w/2,h/2)
   for(let i=0;i<128;i++){
      if(i%4===0){
         let large=!(i%32),half=!(i%16)
         let r=large?221:half?186:i%8?106:149
         for(let j of [-1,1]){
            g.fillStyle=j===1?(large?'#70361c':'#45311c'):'#af8a4e'
            g.beginPath();g.moveTo(0,-25);g.lineTo((large?24:11)*j,-87);g.lineTo(0,-r);g.fill()
         }
      }
      const l=i%8?i%4?17:32:48
      g.fillStyle='#412717';g.fillRect(-1,-332,2.31,l);g.rotate(tau/128)
   }
   for(let r of [256,271,334]){
      g.lineWidth=3.16;g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle='#4a2c1d';g.stroke()
   }
   // The card turns with the box. The blued end points north.
   for(let letter of ['N','E','S','W']){
     inscription(g,letter,0,-241,58,letter==='N'?'#863215':'#321908','normal')
     g.rotate(HALF)
   }
   fleck(g,w,h,2511)
 },704,704,{transparent:true,alphaTest:.49})
 paper.material.depthWrite=true
 for(let r of [.058,.062])loopAt(base,0,.003,0,r,.0023,0xb67c35)
 const pointer=groupAt(base,0,.007,0)
 for(let s of [-1,1]){
    const half=bit(pointer,new T.ConeGeometry(.0056,.055,5),s<0?0x193243:0xab6b35,0,0,s*.0275,1,1,1)
    half.rotation.x=HALF*s
 }
 bit(base,coinShape,brass,0,.009,0,.005,.007,.005)
 bit(base,knobShape,0x996024,0,.015,0,.004,.003,.004)
 const sight=groupAt(base,0,.002,-.068)
 for(let s of [-1,1]){
    bit(sight,cube,brass,s*.006,.012,-.002,.002,.035,.003)
    bit(sight,cube,brass,s*.024,.011,-.002,.003,.012,.003)
    bit(sight,cube,brass,s*.016,.001,-.002,.031,.004,.003)
 }
 bit(sight,cube,0x68231a,0,.011,-.002,.001,.023,.001)
 loopAt(base,0,-.014,.086,.016,.00243,0xc88c44)
 const cap=groupAt(base,-.071,.018,0)
 bit(cap,cube,lower,.069,0,0,.139,.011,.147)
 for(let s of [-1,1]){
    bit(cap,coinShape,brass,-.001,-.001,s*.046,.004,.029,.004).rotation.x=HALF
    bit(cap,cube,brass,.0093,.001,.046*s,.014,.0119,.021)
    bit(cap,cube,lower,.071,-.007,s*.064,.143,.006,.014)
 }
 bit(cap,cube,lower,.126,-.006,0,.017,.007,.134)
 bit(cap,coinShape,brass,.082,-.008,0,.015,.009,.015)
 root.userData.point=(heading,open=1)=>{pointer.rotation.y=-heading;cap.rotation.z=1.874+.83*open}
 return root
}


function surveyStone(parent,u,v,i){
 const p=groupAt(parent,u,height(u,v),v)
 const y=i?.678:.847
 const stump=bit(p,vessel([[.398,-.295],[.389,.047],[.328,.236],[.312,y-.14],[.32,y],[.19,y],[0,y]],41),surface('bark_willow',0x98795e),0,0,0,1,1,1)
 const ring=inkPlate(p,0,y+.006,0,.621,.621,(g,w,h)=>{
    const r=w*.485
    g.translate(w*.5,h*.5)
    for(let k=0;k<112;k++){
       g.beginPath()
       const radius=r*(1-k/113)
       for(let j=0;j<113;j++){
          let f=tau*j/113
          g.lineTo(cos(f)*radius*(1+.021*cos(f*13+1.061*k*.03))+.29*k,sin(f)*radius*(1+.019*sin(f*7+.12*k)))
       }
       g.closePath()
       g.fillStyle=['#9c703f','#d5a567','#c4975a','#c18f4e','#d2a367'][k%5];g.fill()
    }
    g.fillStyle='#523821b7'
    for(let a of [.71,2.18]){
       g.rotate(a);g.beginPath();g.moveTo(0,249);g.lineTo(8,246);g.lineTo(29,65);g.closePath();g.fill()
    }
    g.translate(-w*.5,-h*.5);fleck(g,w,h,14835)
 },512,512,{alphaTest:.8})
 for(let k=0;k<4;k++){
    let a=1.412*k
    threadLine(p,.18*cos(a),.404,.18*sin(a),.432*cos(a),-.057,.432*sin(a),.112,surface('bark_willow',0xa4805e))
 }
 const stone=bit(p,rock,surface('rock_face_03',0x99735b),-.027,y+.038,.041,.227,.061,.171)
 const honey=new T.MeshStandardMaterial({color:0xcd6e14,roughness:.182,emissive:0x442305})
 for(let j=0;j<6;j++){
    let r=j?.018+cos(j)*.009:.047
    bit(p,knobShape,honey,.091*sin(j*8-.1),y+.092-.018*!!j,.051+.063*sin(j),r,.011,r*.97)
 }
 const swatch=new T.MeshStandardMaterial({map:texture('rough_linenDiffuse'),color:0xc65527,roughness:.636,side:T.DoubleSide})
 bit(p,cube,swatch,-.077,y+.012,.18,.16,.008,.081).rotation.y=.61
 for(let j=0;j<6;j++)bit(p,cube,swatch,-.085+j*.012,y+.022,.186,.022,.004,.064).rotation.y=.48
 softSpot(p,0,0,1.453,1.398,.04,.736)
 wall(u,v,.638,.621,y)
 return {p,u,v,y,top:p.position.y+y+.093,point:new V(u,p.position.y+y+.094,v+.042)}
}

function flightRag(parent,u,y,v,long=false){
 const root=groupAt(parent,u,y,v)
 const pole=surface('weathered_planks',0x997551)
 if(long)bit(root,coinShape,pole,0,-1.139,0,.044,2.587,.045)
 const w=long?.466:.17,d=long?.936:.389
 const cloth=new T.PlaneGeometry(w,d,14,33)
 const material=new T.MeshStandardMaterial({color:long?0xf6e8c8:0xc85e32,map:texture('rough_linenDiffuse'),
    side:T.DoubleSide,roughness:.961,normalMap:texture('rough_linennor_gl')})
 const tie=bit(root,cloth,material,0,0,0,1,1,1)
 const ring=loopAt(root,0,-.03,0,long?.063:.037,.021,long?0xebdebf:0xcd622c)
 const p=cloth.attributes.position,uv=cloth.attributes.uv
 function move(power){
    for(let i=0;i<p.count;i++){
       const f=1-uv.getY(i),q=uv.getX(i)-.5
       const bend=(1-.82*power)*f*f
       const r=15*f-time*4.6
       const x=w*q*(.314+smooth(f*4)*.757)
       p.setXYZ(i,x+.137*w*sin(r)*f+w*.337*bend,
           -d*(f*.933+.043*sin(8*q+time*1.38)*f)+.026*cos(time*1.36)*bend,
           .022+.038*sin(q*17+.69*sin(r))*f+.028*cos(f*9)+d*.316*bend)
    }
    p.needsUpdate=true;cloth.computeVertexNormals()
 }
 move(0)
 return {root,move,ring,tie}
}

function lineOnTheFarm(g,zoom=1){
 const b=tale('apple').flight
 if(!b?.lines||phase)return
 g.save();g.lineWidth=1.68*zoom;g.strokeStyle='#492416e6'
 g.lineCap='round'
 for(let i=0;i<2;i++){
    const l=b.lines[i]
    if(!l)continue
    let [x,y,u,v]=l
    g.fillStyle='#733823'
    g.beginPath();g.ellipse(x,y,1.874,2.118,.042,0,tau);g.fill()
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 if(b.lines[0]&&!b.lines[1]){
   let {u,v}=beeGrove.spots[1]
   g.fillStyle='#f9f1cb';g.strokeStyle='#5f3827'
   g.lineWidth=1
   g.beginPath();g.moveTo(u,v);g.lineTo(u,v-7);g.lineTo(u+8,v-7);g.lineTo(u+6,v-3);g.lineTo(u,v-3)
   g.fill();g.stroke()
 }
 g.restore()
}

