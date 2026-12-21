// Grace's shop. A fine piece of checked linen on a sleeve that has
// almost given out. The darn and the jointed shears stay on the bench
// and move in the same light as the surrounding street.
const onTheBias=(()=>{
 const {at,contact}=shopYards
 const stall=at(235.328,79.97,.523,-1),bench=stall.root,grace=locals.grace
 const base=groupAt(bench,-.269,.016,0)
 const cloth=painted((g,w,h)=>{
    g.fillStyle='#d4c3a7';g.fillRect(0,0,w,h)
    for(let j=0;j<6;j++){
       const a=(j+1)*.813
       g.fillStyle='#93764e11';g.beginPath()
       g.ellipse(w*.416+h*.374*cos(a),h*.552+h*.277*sin(a),h*.353,h*.161,a,0,tau)
       g.fill()
    }
    for(let i=0;i<640;i++){
      g.fillStyle=i%2?'#4c331a1d':'#fff9d321'
      g.fillRect(i*1.6,0,.81,h);g.fillRect(0,i,w,.84)
    }
    fleck(g,w,h,17341)
    for(let [x,z]of [[.568,.27],[.404,.623],[.633,.694],[.694,.281],[.827,.681]]){
       // Frayed warp showing through the weft. Keep an irregular fringe
       // rather than punching out a single round hole.
       let k=1
       for(let j=-15;j<=15;j++){
          k=.84*k+.16*(1+.43*sin(j*13.72))
          const d=28*Math.sqrt(1-j*j/225)*k
          const u=w*x+3.02*sin(j*7.4),v=h*z+j*1.881
          g.fillStyle='#ad967171';g.fillRect(u-d-6,v,2*d+12,2.1)
          g.clearRect(u-d,v,2*d,j%4?1.96:.52)
          g.fillStyle='#eee6d380';g.fillRect(u+d*.932,v,6,1)
       }
    }
    for(let j=0;j<2;j++){
       const z=j?h-10:8
       g.fillStyle='#91674d61';g.fillRect(0,z,w,7)
       g.fillStyle='#fff8e6';g.fillRect(0,z,w,2)
       for(let k=0;k<w;k+=8)g.fillRect(k,z+4,4,1.586)
    }
 },1024,480)
 const faded=washMaterial(cloth,0xffffff,1.4)
 faded.alphaTest=.621
 const check=painted((g,w,h)=>{
    g.fillStyle='#c4c3b3';g.fillRect(0,0,w,h)
    for(let i=0;i<2;i++){
       g.save();if(i){g.translate(w,0);g.rotate(HALF)}
       for(let j=0;j<w;j++){
          const r=j%69
          g.fillStyle=r<5||r>58||r>=16&&r<=36?(j%3?'#133861be':'#173351c3'):(j%2?'#3c577422':'#fff9e844')
          g.fillRect(j,0,1,h)
       }
       g.restore()
    }
    fleck(g,w,h,5131)
    for(let i=0;i<4;i++){
       g.save();g.translate(w*.5,h*.5);g.rotate(i*HALF);g.translate(-w*.5,-h*.5)
       g.fillStyle='#08132965';g.fillRect(0,0,w,6)
       for(let j=4;j<w;j+=21){
          const v=10+sin(j*13+i*6.21)*1.93
          g.fillStyle='#060f25';g.fillRect(j,v,12,5.5)
          g.fillStyle='#f4dfbb';g.fillRect(j+1,v,11,4)
          g.fillStyle='#fdf3e2';g.fillRect(j+1,v,11,1)
       }
       g.restore()
    }
 },512,512)
 check.anisotropy=6
 const good=washMaterial(check,0xffffff,.823)
 const layers=[]
 let lift=0
 const body=groupAt(bench,-.709,.008,.007)
 for(let k=0;k<4;k++)foldedGoods(body,.024*cos(k*4.13),k*.047,-.019*sin(7.8*k),.482-.018*k,.389,.049,2,false,.102*sin(k),k+1)
 softSpot(bench,-.706,.019,.821,.57,.008)
 softSpot(bench,-.149,0,.873,.486,.007)
 function sleeveCut(s,t,high=0){
    const up=lift
    const press=.208*(1-smooth((s-.206)*4.78))
    const gather=smooth((s-.47)*2.571)*(1-smooth((s-.882)*16))
    const m=sin(91*t+1.34*sin(13*s))
    const w=.294-.074*s-.063*smooth((s-.794)*9.54)
    const wave=(.006*sin(19*t+8*s)+.0037*cos(30*t+12*s)+.0027*m*gather)*sin(t*PI)
    const turn=.018*sin(7.49*s+.146)*sin(PI*s)
    const x=s*.793-.455+.0041*sin(s*7+t*14)-up*.132*Math.pow(s,1.114)
    const z=w*(t-.5)+turn+.0011*m*gather+.022*s
    const sag=.057*sin(PI*s)*up
    const y=.016+press+wave+(.011*(1-smooth((s-.874)*26)))*sin(PI*t)+high+.369*up*s-sag
    return [x,y,z,clamp(.933+.09*sin(29*t+7*s)+.032*cos(91*t+3*s)+wave*5)]
 }
 function lay(m,n,mat,coords){
    const geo=fabricForm(m,n,(s,t)=>sleeveCut(...coords(s,t)))
    const o=mesh(geo,mat,base)
    o.frustumCulled=false
    o.castShadow=o.receiveShadow=true
    const {position:p,uv}=geo.attributes
    const pins=Array.from({length:p.count},(_,k)=>coords(uv.getX(k),1-uv.getY(k)))
    layers.push(()=>{
      for(let i=0;i<p.count;i++){
          const [x,y,z]=sleeveCut(...pins[i]);p.setXYZ(i,x,y,z)
      }
      geo.computeVertexNormals();p.needsUpdate=true
    })
 }
 lay(92,76,faded,(s,t)=>[s,t])
 lay(22,16,pieceLinen(2,false,0xded3ba),(s,t)=>[.916+.084*s,t,.0035])
 lay(32,39,good,(s,t)=>[.594+.175*s+.009*t,.283+.498*t+.025*s,.0054])
 const button=groupAt(base)
 bit(button,coinShape,0x836548,0,.002,0,.009,.004,.009)
 loopAt(button,0,.004,0,.008,.0011,0xb6a386)
 for(let j of [-1,1])bit(button,coinShape,0x2c1d12,.002*j,.004,0,.0011,.0012,.0011)
 function show(v){
    if(lift===v&&button.position.y)return
    lift=v
    for(const bend of layers)bend()
    button.position.set(...sleeveCut(.959,.18,.0058).slice(0,3))
    button.rotation.z=.51*lift
 }
 show(0)
 const swatch=groupAt(bench,-.995,.016,.04)
 for(let j=0;j<3;j++){
   const o=mesh(fabricForm(12,18,(s,t)=>{
      let bend=clamp(t*3-1.76)
      return [(s-.5)*.184,.018*j+.013*(1+cos(12*s))-.176*bend*bend,t*.398-.139-bend*.103,.761+.213*sin(s*8)]
   }),[good,pieceLinen(1),pieceLinen(2,false,0x784749)][2-j],swatch)
   o.castShadow=o.receiveShadow=true;o.rotation.y=.051*cos(j*2.19)
 }
 // Two different bows, the long one for fingers and the small round
 // one for a thumb. Blade, shank and bow share one pivot in each half.
 const papers=groupAt(bench,.344,.009,.029)
 for(let k=0;k<3;k++){
    const leaf=inkPlate(papers,0,.002*k,0,.399,.313,(g,w,h)=>{
       g.fillStyle=['#c7a777','#e5c48e','#f2e0b5'][k];g.fillRect(0,0,w,h)
       g.fillStyle='#613f2223';g.fillRect(0,h*.52,w,3)
       g.fillStyle='#fffae5';g.fillRect(0,h*.52+3,w,2)
       fleck(g,w,h,3478)
       g.strokeStyle='#5b382d';g.lineWidth=2
       g.beginPath();g.moveTo(w*.06,h*.16);g.lineTo(w*.72,h*.06);g.lineTo(w*.903,h*.362)
       g.quadraticCurveTo(w*.49,h*.412,w*.911,h*.797)
       g.lineTo(w*.91,h*.926);g.lineTo(w*.048,h*.833);g.closePath();g.stroke()
       for(let j of [12,21,32,47])g.strokeRect(23,89+j*3,11,j*.153)
       inscription(g,'Left',w*.38,h*.432,28,'#5a3625')
    },512)
    leaf.rotation.z=.187*cos(k*7.78)
 }
 const joint=groupAt(bench,.591,.033,.046),halves=[]
 const iron=new T.MeshStandardMaterial({color:0x685441,roughness:.44,metalness:.47,normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.16,.16)})
 const bright=new T.MeshStandardMaterial({color:0xb0aba4,roughness:.322,metalness:.451,
      normalMap:texture('old_planks_02nor_gl'),normalScale:new T.Vector2(.154,.154)})
 for(let q of [-1,1]){
    const half=groupAt(joint,0,.0033*q,0)
    halves.push(half)
    const size=q<0?.023:.029,x=q<0?.091:.112,r=q<0?.023:.044
    const rim=[]
    for(let j=0;j<38;j++){
       let a=tau*j/38
       rim.push([x+r*cos(a),.001*cos(a),(size+.008+size*sin(a))*q])
    }
    spoolCable(half,rim,.0054,iron,44,true)
    spoolCable(half,[[0,0,0],[.032,0,.006*q],[.052,0,.015*q],[.071,0,.028*q]],.0064,iron)
    const blade=new T.Shape()
    blade.moveTo(.013,-.011);blade.lineTo(-.019,-.014)
    blade.quadraticCurveTo(-.125,-.011,-.226,-.001);blade.lineTo(-.227,.001)
    blade.lineTo(-.043,.004);blade.lineTo(.014,.011);blade.closePath()
    const blank=new T.ExtrudeGeometry(blade,{depth:.004,curveSegments:8,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0007,bevelSegments:2})
    const steel=bit(half,blank,bright,0,0,0,1,1,1)
    steel.rotation.x=q*HALF
    threadLine(half,-.214,.002,-.001*q,-.024,.002,-.013*q,.00119,0xeee4d6)
 }
 bit(joint,coinShape,iron,0,0,0,.0149,.017,.0149)
 bit(joint,coinShape,0xc09252,0,.011,0,.0074,.012,.0074,{roughness:.271,metalness:.411})
 bit(joint,cube,0x57331e,0,.017,0,.0012,.002,.012).rotation.y=.652
 const shadow=softSpot(bench,.596,.048,.477,.149,.019,.712)
 const gear=groupAt(bench,.884,.008,-.021)
 const holder=bit(gear,knobShape,surface('rough_linen',0x8f4235),0,.042,-.054,.098,.061,.083)
 for(let j=0;j<19;j++){
    const t=j*2.413,r=.078*Math.sqrt(j/19)
    const p=[sin(t)*r,.142-.026*(r/.078)+.009*cos(j),.894*cos(t)*r-.054]
    threadLine(gear,0,.021,-.054,...p,.00076,0xbdb3a4)
    bit(gear,knobShape,j%3===0?0xe2bc68:0xcac4bd,...p,.0027,.0027,.0027)
 }
 for(let j=0;j<2;j++){
    const a=.101-.117*j
    const o=groupAt(gear,a,.007,.116)
    const thread=surface('rough_linen',j?0x386477:0xa44a30)
    bit(o,coinShape,thread,0,.042,0,.032,.068,.032)
    for(let x of [0,.079])bit(o,coinShape,0xaf7748,0,x,0,.037,.009,.037)
    nail(o,0,.087,0,.009)
 }
 joinGoods(gear)
 softSpot(bench,.889,-.039,.444,.502,.006)
 function snip(v,a){
    halves[0].rotation.y=-.024-a*.169
    halves[1].rotation.y=.023+a*.197
    joint.position.set(.591-.193*v,.033+.106*v,.046+v*.069)
    joint.rotation.set(.037*v,.371-.692*v,.013+.183*v,'YXZ')
    shadow.position.x=joint.position.x;shadow.material.opacity=.712-.541*v
 }
 snip(0,.322)


 function inspect(a){
    const cutting=a.first==='cut'
    const start=cutting?.413:-.23
    a.focus=[start,.084,.021,.389,.586,.146]
    a.hint=cutting?'Try the handles again. Space steps away.':'Try lifting the cuff. Space steps away.'
    let startTime=.556
    a.locked=true
    a.choose=()=>{if(!a.locked){startTime=a.t;a.locked=true}}
    a.spots=()=>[cutting?['cut',localPoint(joint,.083,.01,.01),.493]:['patch',localPoint(base,...sleeveCut(.759,.499).slice(0,3)),.623]]
    a.advance=dt=>{
        const s=a.t-startTime
        const pinch=smooth(s*3.141)*(1-smooth((s-3.201)*3.013))*a.weight
        const take=smooth((s-.315)*1.603)*(1-smooth((s-2.458)*1.456))*a.weight
        if(cutting){
            const wide=smooth((s-.681)*4.3)-smooth((s-1.351)*3.578)
            snip(take,.313+wide*.609)
            const p=localPoint(joint,.099,.011,.011)
            fingertipsAt(a,p,false,pinch,-.219)
            if(s>.325&&!a.said){
               a.said=true
               note(893,636,.094,.047)
               rustle(1761,.173,.092)
            }
            if(s>.751&&!a.laughed){
               a.laughed=true
               a.tell('sleeveSnip','sleeveConfess','sleeveSaved')
            }
            a.focus[0]=start-take*.028
            a.focus[1]=.084+take*.078
        }else{
            show(take)
            if(s>.28&&!a.said){
               a.said=true
               rustle(1073,.362,.067)
               a.tell('sleeveOne','sleeveWhy','sleeveLinen')
            }
            const p=localPoint(base,...sleeveCut(.994,.766,.006).slice(0,3))
            fingertipsAt(a,p,false,pinch,-.129)
            a.focus[0]=start-.052*take
            a.focus[1]=.084+.17*take
            a.focus[4]=.586+.85*take
            a.focus[3]=.389-.104*take
            a.focus[5]=.146-.755*take
        }
        if(s>3.173&&!a.down){
           a.down=true
           if(cutting){
              note(1238,1239,.122,.021)
              impact(264,.016,.067,.037)
           }else rustle(924,.241,.055)
        }
        if(s>3.6){a.locked=false;a.said=a.laughed=a.down=false;startTime=Infinity}
    }
    a.finish=()=>{show(0);snip(0,.322)}
 }
 const tryIt=key=>leanOver(stall,grace,'sleeve',inspect,key)
 for(let u of [-.39,-.032])contact(stall,bench,u,.076,.032,.189,()=>tryIt('patch'))
 for(let u of [.425,.667])contact(stall,bench,u,.056,.072,.18,()=>tryIt('cut'))
 return {joint,base,halves,stall,show:()=>lift}
})()
