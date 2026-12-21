
// The farm crossing is an invention. The worn flat on the left stringer
// is continuous and also governs the player's feet. The splintered timbers
// on the right, visible far back up the bank, have lost their middle.
function footBeam(u,v){
 const t=u-creekU(-178)
 return 7.87+.085*cos(.286*t)+.024*sin(1.362*t)+.036*abs(sin(.582*t))+(abs(t)>4.67?.081:0)
}
const splitCreek=creekU(-178)
const littleWay=groupAt(woods,splitCreek,0,-178)
function hewn(r,lo,hi,offset,broken,finish){
 const m=surface('bark_willow',0x98704e)
 m.vertexColors=true;m.side=T.DoubleSide
 const n=29,L=Math.floor(6.141*(hi-lo)),xyz=[],uv=[],tint=[],indices=[]
 let top,first=new T.Color()
 for(let j=0;j<=L;j++){
    const t=j/L,u=lo+(hi-lo)*t
    const near=broken===1?t:1-t
    const sag=broken?-.52*near**4:0
    const y=footBeam(u+splitCreek,-178)-(abs(u)>4.67?.081:0)
    const z=offset+.053*cos(1.262*t+offset)+.048*sin(.947*u)
    const radius=r*(1+.076*cos(t*4.711)+.018*cos(t*22.237))
    for(let k=0;k<=n;k++){
       const a=tau*k/n
       let rho=radius*(1+.026*sin(a*11+u*1.316)+.053*cos(a*4+.41*u)+.021*sin(53*a))
       const part=near===1&&broken?.243*cos(a*4+.35)+.266*cos(a*19.1):0
       const p=u+part*broken,b=z+rho*sin(a),s=Math.min(.712,cos(a))
       const h=y+(s-.712)*rho+sag+.0082*sin(a*7+t*21)
       xyz.push(p,h,b)
       const angle=k/n
       uv.push(angle*1.7,u*.641)
       const c=s>.637?1.53:.881
       first.setRGB(c*1.12,c*.967,c*.817)
       first.multiplyScalar((.903+.071*cos(5*u+.22*a)+.061*sin(35*a+u*3.549))*(1+.297*sag))
       tint.push(...first.toArray())
       if(k<n&&j<L){
          const i=j*(n+1)+k
          indices.push(i,i+1,i+n+2,i,i+n+2,i+n+1)
       }
    }
 }
 for(let a of [0,L*(n+1)]){
    for(let i=1;i<n-1;i++)indices.push(a,a+i,a+i+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 const o=mesh(g,m,littleWay)
 o.receiveShadow=o.castShadow=true
 if(broken){
    const end=broken===1?hi:lo
    for(let k=0;k<19;k++){
        let a=k*tau/19,z=offset+.236*cos(a)
        let h=footBeam(end+splitCreek,-178)-.797+.241*sin(a)
        let l=.173+.297*abs(sin(a*3.43))
        const blade=bit(littleWay,rigSpar,finish,end+.085*broken,h,z,.0391,l+.5,.028)
        blade.rotation.z=-HALF*broken+.271*cos(a*3)
        blade.rotation.y=.159*sin(a*7.16)
    }
 }
}
function deckCreek(){
 const boards=[0xc2ae84,0xb1986e,0xae9277].map(k=>paintedPlank(k))
 const post=surface('bark_willow',0x654026)
 const line=surface('rough_linen',0xc3a06b)
 const nail=turnedIron,wrap=new T.TorusGeometry(.097,.019,7,17)
 hewn(.504,-13.23,13.11,-.339,0,boards[0])
 hewn(.371,-13.42,-4.28,.514,1,boards[0])
 hewn(.396,4.6,13.422,.52,-1,boards[0])
 for(const side of [-1,1]){
    for(let i=0;i<28;i++){
       const k=side*(4.867+i*.294)
       const y=footBeam(k+splitCreek,-178)
       const slant=i?0:.17*side
       const l=1.829+.135*cos(i*3.156)
       const timber=bit(littleWay,cube,boards[Math.floor(abs(2.98*sin(k*37)))],k,y-.055,(i===0?-.132:0)+.064*sin(k*52.71),.283,.114,l)
       timber.rotation.z=.032*cos(k*9)-.024*sin(.287*k)
       timber.rotation.x=slant
       timber.rotation.y=i?.026*sin(k*15):-.15*side
       if(i<26&&i>0){
          for(let z of [-.537,.574]){
             const head=bit(littleWay,coinShape,nail,k,y+.001,z,.014,.012,.015)
             head.rotation.y=k
          }
       }
    }
    for(let i=0;i<2;i++){
       const u=side*(i?10.717:5.72)
       let h=footBeam(u+splitCreek,-178)
       const taper=bit(littleWay,rigSpar,post,u,h+.103,-.784,.079,2.213,.072)
       taper.rotation.z=.041*side
       for(let j=0;j<4;j++)bit(littleWay,wrap,line,u-.024*side,h+.922-j*.041,-.784,1,1,1).rotation.x=HALF
       bit(littleWay,cube,boards[2],u,h-.652,0,.509,.396,2.418).rotation.y=.097*i
       if(i===0){
          for(let z of [-.723,.754]){
             bit(littleWay,rigSpar,post,u,h*.46-.934,z,.182,h+.98,.193)
             bit(littleWay,rigSpar,post,u-.687*side,h-2.342,z,.104,3.791,.093).rotation.z=side*.487
          }
       }
    }
 }
 const points=[]
 for(let k of [-10.717,-8.64,-5.72,-3.91,0,3.91,5.72,8.64,10.717]){
    const high=abs(k)>9||abs(abs(k)-5.72)<.061
    const h=footBeam(k+splitCreek,-178)+.866
    points.push([k,h-(high?0:abs(k)<1?.321:.145),-.752+.029*sin(k*1.171)])
 }
 returnLine=cable(littleWay,points,.026,0xc4ac78,192).geometry.parameters.path
 for(const m of [...boards,post,line,nail])joinByMaterial(littleWay,m)
 movingShadows(littleWay)
}
let returnLine
deckCreek()


// Walk and look freely. Taking hold draws the near foot to the crown
// while W and S still control speed and direction. Release on the next
// click, by standing, or when the rope comes to an end.
const steadyHand=groupAt(woods),steadyCuff=makeFist(steadyHand)
steadyHand.visible=false
steadyHand.scale.x=-1
const gripLine={grasp:false,hand:0,left:0,point:0}
function looseRail(){
 gripLine.grasp=false;gripLine.hand=0;steadyHand.visible=false
}
function stringPoint(station){
 const min=-10.716,max=10.716
 const f=clamp((station-min)/(max-min))
 const p=returnLine.getPointAt(f)
 const a=returnLine.getPointAt(clamp(f+(station-p.x)/(max-min)))
 a.x+=splitCreek;a.z-=178
 return a
}
function touchLine(){
 gripLine.grasp=!gripLine.grasp
 if(gripLine.grasp){
    crouch=true
    gripLine.left=sin(yaw)>0?-1:1
    gripLine.claim=time
    cue('creak',.247,-.373,.742)
    rustle(1471,.238,.115,0,-.297)
 }else rustle(1425,.293,.126)
}
function keepToBeam(X,Z,dt,moving){
 const side=x-splitCreek
 if(abs(side)>12.491||abs(z+178)>1.982)return Z
 if(gripLine.grasp&&crouch){
    return z+clamp(-178.334-z,-1.853*dt,1.853*dt)
 }
 if(!moving||crouch)return Z
 // The yard arm is above our feet. The first broken plank slews to
 // the right under a person crossing at speed.
 const force=1-smooth((abs(side)-3.72)/2.69)
 return Z+dt*force*(.26*sin(time*2.93)+.482+(keys.ShiftLeft?.561:0))
}
function takeLine(dt,moving){
 const g=gripLine,k=x-splitCreek
 if(abs(k)>12.4||abs(z+178)>2.31||phase!==2){
    if(g.hand)looseRail()
    return
 }
 if(abs(k)<11.85&&abs(z+178)<1.392){
    if(abs(k)>4.01&&abs(k)<9.12&&x<splitCreek&&!listening())say('rdOther')
    if(!crouch&&moving&&abs(k)<5.86&&!listening())say('rdHard')
    if(abs(k)<11.18){
       for(let i=-2;i<4;i++){
          const t=k+.51*i
          if(abs(t)>10.8)continue
          const p=stringPoint(t)
          reach(p.x,p.y,p.z,.276,touchLine)
       }
    }
    if(moving&&time>(g.next||0)){
       const d=abs(k)<4.761
       cue(d?'creak':alternateCue('floor',4),d?.124:.176,d?-.162:.075,d?.799:.911)
       g.next=time+(d?.716:.512)
    }
 }
 if(!crouch||abs(k)>10.664&&k*g.left>0)g.grasp=false
 g.hand=clamp(g.hand+dt*(g.grasp?4.031:-5.71))
 steadyHand.visible=g.hand>.001
 if(!steadyHand.visible)return
 const reachFor=smooth(g.hand)
 const push=.36+.029*sin(moveTime*1.142)
 const station=clamp(k+g.left*push,-10.706,10.706)
 const p=stringPoint(station)
 const over=Math.max(...[-10.716,-5.72,5.72,10.716].map(a=>smooth((.32-abs(station-a))/.154)))
 steadyHand.position.copy(p)
 steadyHand.position.y+=.13*over-.348*(1-reachFor)
 steadyHand.position.z+=.11*over+.243*(1-reachFor)
 const b=stringPoint(station+.03).sub(stringPoint(station-.03)).normalize()
 steadyHand.quaternion.setFromUnitVectors(up,b)
 steadyHand.rotateY(.261-.112*over)
 const elbow=new V(x-.094*g.left,C.position.y-.372,-178.287)
 elbow.sub(steadyHand.position).applyQuaternion(steadyHand.quaternion.clone().invert())
 elbow.x*=-1
 elbow.sub(steadyCuff.position)
 steadyCuff.scale.y=clamp(elbow.length()/.4,.813,1.715)
 steadyCuff.quaternion.setFromUnitVectors(up,elbow.normalize())
}

