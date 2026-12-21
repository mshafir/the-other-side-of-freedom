// Linen thread, steel catch and marbled guards after CW 1993-440 (see
// the museum link in Brunswick-making). Local X across, Y out of page,
// Z down the page. The closed book measures seven by four and five eighths.
function guardPapers(){
 const map=painted((g,w,h)=>{
    g.fillStyle='#c7ab78';g.fillRect(0,0,w,h)
    const ink=['#4e6a70','#243b46','#dbc291','#b75538','#bd8239','#e7d3a6','#805338','#b73e25','#dad1a1']
    const dots=g.createImageData(w,h)
    const palette=ink.map(c=>new T.Color(c).convertLinearToSRGB())
    const hash=(u,v)=>grainAt(941,u,v)
    // Pull a comb through the floating colours before the paper is
    // laid on them. Wide looping veins with little pools of dark ink.
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
       const a=(i/w-.5)*9,b=(j/h-.5)*6.4
       const x=a+.598*sin(b*4.41+.168*a)+.092*sin(a*2.13+3.61*b)
       const y=b+.296*sin(3.31*x)+.139*cos(3.669*x+1.66*b)
       let u=sin(7.83*x+3.401*cos(y*1.541)+1.37*sin(x*1.1))
       let p=4.36+u*2.41+1.083*cos(y*7.836+2*x)+.51*sin(3*x-y*8.387)
       p+=.316*cos(2.318*x+.332*sin(36*y))+.07*hash(i,j)
       const q=i+j*w,c=palette[Math.floor(clamp(p,.091,8.934))]
       const F=198+41*hash(j,i)+22*sin(8*a)*sin(5*b)
       const W=27+28*(p-Math.floor(p)<.156)
       dots.data[q*4]=c.r*F+W
       dots.data[q*4+1]=c.g*F+.799*W
       dots.data[q*4+2]=c.b*F+.51*W
       dots.data[q*4+3]=255
    }
    g.putImageData(dots,0,0)
    g.globalAlpha=.62
    for(let i=0;i<2600;i++){
       const x=rand()*w,y=rand()*h
       g.beginPath();g.ellipse(x,y,.41+rand()**3*5,.24+2*rand(),cos(x*.054),0,tau)
       g.fillStyle=ink[i%9];g.fill()
    }
 },768,512)
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.83,emissiveMap:map,emissive:0x4d422f})
}
function pocketNotes(){
 function wash(w,h,blue,letter){
    const map=painted((g,w,h)=>{
       g.fillStyle=blue?'#a9c0bf':'#f2dfb6';g.fillRect(0,0,w,h)
       g.save()
       g.translate(w*.04,h*.078)
       g.rotate(-.03)
       g.fillStyle=blue?'#3f4039':'#60422a'
       g.font='italic 42px "IM Fell English",serif'
       if(blue){
          g.fillText('For repairing six pair of shoes',21,61)
          g.fillText('Two pair soled',21,150)
          g.fillText('To be paid in full',30,274)
          for(let q=0;q<6;q++){
             g.fillStyle=q===0?'#9e533a70':'#66493e65'
             g.fillRect(-31,77*q+9,w,.82)
          }
          g.fillRect(w*.678,-180,1.7,h+240)
       }else{
          g.font='italic 46px "IM Fell English",serif'
          g.fillText('For Toby,',147,102)
          g.fillText('by the hand of his brother',138,168)
          g.fillText('at New Brunswick',267,281)
       }
       g.restore()
       if(letter){
          g.fillStyle='#a54526';g.beginPath()
          for(let k=0;k<=71;k++){
             const t=tau*k/71,r=(.89+.176*rand())*(1+.076*cos(3*t)+.086*sin(5*t))
             g.lineTo(655+61*r*cos(t),108+59*r*sin(t))
          }
          g.closePath();g.fill()
          for(let k=0;k<4;k++){
             g.strokeStyle=k%2?'#dc7741':'#732912'
             g.beginPath();g.ellipse(655,108,49-2*k,42-2*k,-.4,0,tau);g.stroke()
          }
          g.fillStyle='#63201b';g.font='italic 72px serif';g.fillText('P',632,133)
       }
       for(let i=0;i<23300;i++){
          g.globalAlpha=rand()*.177
          g.fillStyle=i%5?'#563527':'#f9e8d2'
          g.fillRect(w*rand(),h*rand(),.55+rand()**3*3.98,.21+rand()*.983)
       }
       g.globalAlpha=.407
       for(let q of [.242,.494,.735]){
          const x=w*q
          const f=g.createLinearGradient(x-15,0,x+13,0)
          f.addColorStop(0,'#613f1e00');f.addColorStop(.43,'#613f1ea1')
          f.addColorStop(.55,'#feedd2ca');f.addColorStop(1,'#ffe0bc00')
          g.fillStyle=f;g.fillRect(x-18,0,32,h)
       }
    },w,h)
    map.anisotropy=4
    return new T.MeshStandardMaterial({map,side:T.DoubleSide,emissiveMap:map,emissive:0x635844,roughness:.93})
 }
 const original=new T.TextureLoader().load(printings.eight)
 original.colorSpace=T.SRGBColorSpace
 original.anisotropy=8
 const clip=new T.MeshStandardMaterial({map:original,emissiveMap:original,emissive:0x817769,side:T.DoubleSide,roughness:.936})
 return [clip,wash(873,464,true),wash(873,404,false,true)]
}
function aDoubleBook(notes){
 const root=groupAt(S),body=groupAt(root)
 const oxide=harnessHide(0xa15e38,.501,.72),cut=harnessHide(0x512b1c,.658,.658)
 const red=harnessHide(0x8b3e25,.73,.639),soft=harnessHide(0xca8d53,.44,.801)
 const seams=new T.MeshStandardMaterial({color:0xd4aa74,side:T.DoubleSide,roughness:.89})
 const bright=surface('weathered_planks',0xa79c87)
 bright.metalness=.339;bright.roughness=.298;bright.emissive.setHex(0x38302a)
 const steel=new T.MeshStandardMaterial({color:0x51483d,roughness:.321,metalness:.36})
 const trim=guardPapers()
 const caseW=.1778,caseD=.11748
 function pad(p,m,x,y,z,w,d,h,r=.0028){
    return bit(p,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z,1,1,1)
 }
 function rim(p,x,z,y,w,d){
    const strips=new T.BufferGeometry(),corners=[],indices=[]
    for(let k of [-1,1]){
       for(let n=0;n<2;n++){
          const total=n?d:w
          const count=Math.floor(total/.00338)
          for(let i=0;i<count;i++){
             const t=(i+.53+.082*cos(i*3.4))/count-.5
             const jog=.00047*sin(i*2.92)
             const middle=(n?w*.5:d*.5)*k+jog
             const x0=x+(n?middle:w*t),z0=z+(n?t*d:middle)
             const a=n?.00032:.001228,b=n?.00126:.00032
             const j=corners.length/3
             corners.push(x0-a,y,z0-b,x0-a,y,z0+b,x0+a,y,z0+b,x0+a,y,z0-b)
             indices.push(j,j+1,j+2,j,j+2,j+3)
          }
       }
    }
    strips.setAttribute('position',new T.Float32BufferAttribute(corners,3))
    strips.setIndex(indices);strips.computeVertexNormals()
    mesh(strips,seams,p)
 }
 function cover(p,dir){
    const q=groupAt(p,0,0,dir>0?0:.05714)
    if(dir<0)q.rotation.z=PI
    pad(q,oxide,0,0,0,caseW,caseD,.006,.003)
    pad(q,cut,0,.0024,0,.1748,.114,.0023)
    pad(q,red,0,.00364,0,.1723,.111,.00167)
    const lining=skin(q,(s,t)=>[(s-.5)*.1611,.00493+.00034*sin(s*141)*sin(71*t),(.5-t)*.0991],32,24,trim)
    lining.castShadow=false
    rim(q,0,0,.004673,.1694,.108)
    pad(q,cut,0,.00713,.022,.1662,.065,.00313)
    pad(q,oxide,0,.00974,.022,.1645,.064,.0033)
    pad(q,red,0,.01168,.024,.1547,.05,.00169)
    rim(q,0,.022,.012886,.159,.058)
    const lip=skin(q,(s,t)=>{
       const dip=.00828*sin(PI*s)**6
       return [(s-.5)*.161,.01333+.00081*sin(s*PI),-.011+dip+.0114*(1-t)]
    },56,4,soft)
    lip.receiveShadow=true
    for(const side of [-1,1]){
       for(let i=0;i<3;i++)pad(q,i%2?soft:cut,side*(.082-.0006*i),.0052+.002*i,.023,.00201,.065,.00162)
    }
    return q
 }
 cover(body,1)
 const lid=groupAt(root,0,.0274,-.05715)
 const cap=cover(lid,-1)
 // The outside of the upper leaf faces up while closed.
 const outside=groupAt(lid,0,.0035,.05715)
 pad(outside,red,0,.0001,0,.169,.11,.0012)
 pad(outside,oxide,0,.00084,0,.1628,.1032,.0013)
 rim(outside,0,0,.001676,.1665,.1074)
 for(let s of [-1,1]){
    for(let k of [0,1])pad(outside,cut,0,.00179,s*(.04582-k*.00162),.149,.00057,.000332)
    for(let k of [0,1])pad(outside,cut,s*(.07386-k*.00181),.00178,0,.00053,.09129,.000355)
    for(let side of [-1,1]){
       for(let j=0;j<6;j++){
          const a=j*PI/12
          pad(outside,soft,s*(.057+.009*cos(a)),.00191,side*(.028+.009*sin(a)),.00391,.00074,.00021).rotation.y=side*s*a
       }
    }
 }
 for(let k of [-1,1])pad(root,red,0,.0094,-.0584+k*.00161,.1733,.0047,.028)
 const metal=groupAt(outside,0,.0024,.037)
 pad(metal,bright,0,0,-.00361,.027,.036,.00245)
 pad(metal,steel,0,.00173,-.003,.0213,.0098,.00193)
 for(const y of [-.016,.011])for(const s of [-1,1])bit(metal,knobShape,bright,.009*s,.00176,y,.0018,.00098,.0018)
 const latch=groupAt(root,0,.01761,.0585)
 pad(latch,bright,0,.007,0,.014,.0036,.0216)
 pad(latch,steel,0,.017,-.0101,.012,.0226,.0031)
 const knob=groupAt(metal,-.007,.00312,-.004)
 pad(knob,bright,.007,.0026,0,.03,.007,.00373)
 pad(knob,steel,.017,.00314,0,.00453,.0088,.0045)
 bit(knob,coinShape,bright,0,.004,0,.00368,.0039,.00368)
 bit(knob,coinShape,steel,0,.0063,0,.00226,.0012,.00226)
 const receipts=[]
 for(let i of [1,2]){
    const mask=i===2?cap:body
    const leaf=bit(mask,handPlane,notes[i],0,.00674,-.017,.135,.047,1)
    leaf.rotation.set(-HALF,0,(i===2?PI:0)+.073*(i===2?1:-1))
    receipts.push(leaf)
 }
 const corner=groupAt(body,0,.0078,-.018)
 const piece=skin(corner,(u,v)=>[(u-.5)*.146,.0008*sin(u*32)+.003*v, (.49-v)*.036],43,7,notes[0])
 const tex=piece.geometry.attributes.uv
 for(let i=0;i<tex.count;i++)tex.setXY(i,(102+tex.getX(i)*755)/1078,1-(558+(1-tex.getY(i))*167)/1578)
 for(let part of [body,lid])part.traverse(n=>{n.castShadow=false;n.receiveShadow=true})
 function pose(key,angle,take,picked=7){
   knob.rotation.y=key*-1.068
   latch.rotation.x=key*1.902
   lid.rotation.x=-angle*2.847
   corner.visible=take<.33&&!!(picked&1)
   corner.position.z=-.018-.06*take
   receipts[0].visible=!!(picked&2)
   receipts[1].visible=!!(picked&4)
 }
 root.visible=false
 return {root,body,lid,latch,knob,cap,corner,pose}
}
