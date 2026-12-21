
// An imposing row of corks on land starts with a bit of cord and
// a knife. The tiny red and umber marks help distinguish the corks
// if a player sets one down and comes back to it.
function floatedCork(){
 const map=painted((g,w,h)=>{
    const saved=seed;seed=293164
    const bark=g.createLinearGradient(0,0,0,h)
    bark.addColorStop(0,'#efd0a2');bark.addColorStop(.28,'#c68b53')
    bark.addColorStop(.63,'#be823f');bark.addColorStop(.78,'#d69e67');bark.addColorStop(1,'#845331')
    g.fillStyle=bark;g.fillRect(0,0,w,h)
    for(let i=0;i<1438;i++){
       const x=w*rand(),y=h*rand(),length=1+rand()**4*23
       g.fillStyle=i%4?'#56351896':'#5f3116de'
       g.beginPath()
       g.ellipse(x,y,length,rand()*1.87+.52,sin(i*4.05)*.08,0,tau)
       g.fill()
       g.fillStyle='#f7d1976c';g.fillRect(x-length,y-1,length*2,.97+rand())
    }
    fleck(g,w,h,17151);seed=saved
 },684,262)
 map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.828,bumpMap:map,bumpScale:.00127,side:T.DoubleSide})
}
function cutAFloat(parent,number,material){
 const bob=groupAt(parent)
 const profile=[[.044,.005],[.091,.005],[.107,.021],[.107,.041],[.092,.048],[.107,.058],
       [.104,.077],[.089,.092],[.055,.094],[.041,.089],[.039,.03],[.044,.005]]
 const shape=vessel(profile,39)
 const {position:p}=shape.attributes
 for(let i=0;i<p.count;i++){
    let x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z)
    const k=.98+.041*cos(a*7.0+number*1.12)+.005*sin(a*19)
    p.setXYZ(i,x*k,p.getY(i)+.0027*sin(a*11+number*3),z*k)
 }
 shape.computeVertexNormals()
 bit(bob,shape,material,0,0,0,1,1,1)
 const points=[]
 for(let j=0;j<32;j++){
   const a=j*tau/32
   points.push([.102*sin(a),.048+.003*sin(9*a),.102*cos(a)])
 }
 woundLine(bob,points,.0097,35,true)
 const pigment=number%3===1?0x422d24:number%3===0?0x8e341f:0xeed8a5
 const scrap=bit(bob,new T.TorusGeometry(.065,.008,6,22,1.82),pigment,0,.094,0,1,1,.26)
 scrap.rotation.set(HALF,0,.084,'XYZ')
 for(let k=0;k<=Math.floor(number/3);k++){
   const a=2.69+.323*k
   bit(bob,knobShape,pigment,.066*cos(a),.094,.066*sin(a),.008,.0028,.008)
 }
 return bob
}
function rubbedCord(parent){
 // The scarlet thread is a sign to the player. Keep the fibres at
 // the crossings even while the middle of the line is red.
 const tone=(lineLay??=hempLay()).clone()
 tone.vertexColors=true
 const steps=32,side=7
 const cord=bentLine(parent,.0149,steps,side,tone)
 const paint=new T.BufferAttribute(new Float32Array((steps+1)*(side+1)*3),3)
 cord.obj.geometry.setAttribute('color',paint)
 const a=new V(),b=new V(),d=new V()
 function shade(at){
    for(let j=0;j<=steps;j++){
       let local=0
       if(at)for(let f of at)local=Math.max(local,smooth(1-abs(f-j/steps)*3.8))
       const redness=at?.557+.443*local:0
       let k=(steps-j)*(side+1)
       for(let s=0;s<=side;s++)paint.setXYZ(k+s,1.333+.467*redness,1.216-1.178*redness,.948-.923*redness)
    }
    paint.needsUpdate=true
 }
 function draw(from,to,w,crossed){
    a.copy(from.position);b.copy(to.position)
    d.subVectors(b,a)
    d.y=0
    let len=d.length()
    d.normalize()
    a.addScaledVector(d,.09);b.addScaledVector(d,-.09)
    a.y+=.05;b.y+=.05
    const bow=.046*clamp((1.91-len)*.61)*w
    cord.through((p,t)=>{
       p.lerpVectors(a,b,t)
       const f=sin(PI*t)
       p.x+=d.z*f*bow
       p.z-=d.x*f*bow
       p.y=Math.max(.087,p.y-f*.031*clamp((1.934-len)*.654))
       if(f>.025){
          // A strand can lie directly across a free peg or over a cork.
          // Lift it clear of the top without spoiling the lay of the cord.
          for(let [x,z]of netPegs){
             let d=(x-p.x)**2+(z-p.z)**2
             if(d<.0396)p.y=Math.max(p.y,.087+.127*smooth(1-d/.0396))
          }
          p.y+=f*(crossed?.021*(w+.46):.004*w)
       }
    })
 }
 return {cord,draw,shade}
}
// Twine on a flat netting needle, with an open crown at one end.
function nettingNeedle(parent){
 const tool=groupAt(parent,-1.256,.092,.074)
 const pear=surface('weathered_planks',0xa9632e)
 const tongue=bit(tool,cube,pear,0,0,-.053,.042,.028,.59)
 for(let s of [-1,1]){
    bit(tool,cube,pear,s*.064,0,.089,.032,.034,.619)
    bit(tool,cube,pear,s*.047,0,-.312,.029,.036,.191).rotation.y=.231*s
 }
 bit(tool,cube,pear,0,0,.21,.142,.031,.164)
 bit(tool,cube,pear,0,0,-.068,.144,.033,.091)
 for(let i=0;i<12;i++){
    const z=-.061+.017*i
    woundLine(tool,[[-.087,0,z],[-.061,.021,z],[.055,.022,z],[.091,0,z+.007],[.071,-.021,z],[-.063,-.022,z]],.0083,16,true)
 }
 softSpot(parent,-1.256,.087,.41,1.192,.006)
 tool.rotation.y=.113
 return tool
}
