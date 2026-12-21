// Small loose freight in the streets. A Pennsylvania flour brand on
// the head, ten split hoops, four nails in the outer ones. See the Gazette
// at History > The river trade. All three sizes have 27-inch staves.
// A turned barrel rolls on local Z. The height, side reach and brand
// all come from one measure, including the one in the porter's barrow.
const flourSizes=[0,18,16.5,15.5].map((diameter,i)=>{
 const rim=diameter*.0127,h=.3429
 return {number:i,rim,h,weight:252-i*28,roll:rim+.055}
})
const cooperPattern=[]
function cooperHead(k){
 const {weight}=flourSizes[k]
 const t=painted((g,w,h)=>{
    const r=(i,j)=>grainAt(97+k,i,j)
    g.translate(.5*w,.5*h)
    const plank=g.createLinearGradient(0,-244,0,246)
    ;['#9d724a','#ceab76','#d2ab79','#cba878','#cfa66e','#936946'].forEach((c,i)=>plank.addColorStop(i/5,c))
    g.fillStyle=plank;g.fillRect(-256,-256,512,512)
    for(let b of [-213,-82,72,194]){
       g.fillStyle='#442719de';g.fillRect(-257,b,515,3)
       g.fillStyle='#fff4be60';g.fillRect(-257,b+3,515,2)
       g.fillStyle='#47270418';g.fillRect(-257,b+2,515,51)
    }
    for(let i=0;i<1367;i++){
       const a=r(i,0)*521-288,v=r(i,1)*512-256
       g.strokeStyle=r(i,2)>.6?'#ffd9aa':'#542907'
       g.lineWidth=.3+1.66*r(i,3);g.globalAlpha=.048+r(i,8)*.198
       g.beginPath();g.moveTo(a,v)
       for(let j=1;j<6;j++)g.lineTo(a+(158*r(i,4)+14)*.18*j,v+2.64*cos(a*.02+j)+j*(r(i,5)-.5)*1.24)
       g.stroke()
    }
    g.globalAlpha=1
    const rim=g.createRadialGradient(0,0,186,0,0,261)
    rim.addColorStop(0,'#5e351900');rim.addColorStop(.751,'#33150529');rim.addColorStop(1,'#291602e9')
    g.fillStyle=rim;g.fillRect(-256,-256,512,512)
    g.rotate([0,-.024,.02,-.032][k])
    g.font='bold 66px Georgia, serif'
    g.textAlign='center'
    g.shadowColor='#472008';g.shadowBlur=7
    g.fillStyle='#502707de'
    g.fillText('M  B',0,-106)
    g.fillRect(-72,-97,144,4)
    g.font='bold 178px Georgia, serif'
    g.fillText(''+k,2,55)
    g.font='bold 71px Georgia, serif'
    g.fillText(''+weight,2,159)
    g.shadowBlur=0
    for(let i=0;i<3901;i++){
       g.fillStyle=i%2?'#cb986a88':'#48261765'
       g.fillRect(r(i,5)*372-186,r(i,7)*429-214,1.4+6.77*r(i,3),.4+1.836*r(i,2))
    }
 },512,512)
 t.anisotropy=4
 return new T.MeshStandardMaterial({map:t,roughness:.871,normalMap:texture('old_planks_02nor_gl'),
    normalScale:new T.Vector2(.28,.31)})
}
function tightCask(k){
 const g=groupAt(new T.Group())
 const {h,rim}=flourSizes[k]
 const end=rim+.013
 const radius=z=>end+.033*(1-(z/h)**2)
 const n=22,turn=tau/n
 const lumber=surface('old_planks_02',0xc6925b)
 const wood=surface('old_planks_02',0xdaa469)
 const band=surface('bark_willow',0xbc915d)
 const edge=surface('old_planks_02',0x886140)
 const nails=new T.MeshStandardMaterial({color:0x554336,roughness:.54,metalness:.379})
 const grain=surface('old_planks_02',0xa57649)
 const head=cooperHead(k)
 // Bend the boards, including the little bevel around each butt.
 for(let j=0;j<n;j++){
    const stave=new T.BoxGeometry(1,1,1,2,1,18)
    const p=stave.attributes.position,uv=stave.attributes.uv
    const d=.0022*grainAt(261,k,j)
    const tone=j%5===1?grain:j%4===1?wood:lumber
    for(let i=0;i<p.count;i++){
       const x=p.getX(i),z=p.getZ(i)*(h+d)*2
       const a=(j+.991*x)*turn
       const r=radius(z)+.021*(p.getY(i)-.5)+.46*d-(abs(x)>.421?.0015:0)
       p.setXYZ(i,r*sin(a),r*cos(a),z)
       uv.setXY(i,.015+.129*(z+h)+.077*j,x*.083+j*.085)
    }
    // The planking is a regular box bent around the centreline. At
    // azimuth zero its outside still faces positive local Y.
    stave.computeVertexNormals()
    bit(g,stave,tone,0,0,0,1,1,1)
 }
 const plate=new T.CircleGeometry(rim+.0015,68)
 for(let s of [-1,1]){
    shaftRingZ(0,s*(h-.033),rim+.003,.024,edge)
    const face=bit(g,plate,head,0,0,s*(h-.018),1,1,1)
    if(s<0)face.rotation.y=PI
    const line=bit(g,new T.TorusGeometry(rim-.0011,.0046,6,54),edge,0,0,s*(h-.0165),1,1,1)
    // Split hoops have a thicker turn and a short scarf, in contrast
    // to the narrow wrought iron tyres on the adjacent barrows.
    for(let [j,a]of [.3295,.302,.241,.114,.077].entries()){
       const z=s*a,r=radius(z)
       const width=j>.5?.024:.023
       const shell=vessel([[r-.005,-width*.5],[r+.008,-width*.5],
          [r+.011,-width*.313],[r+.008,width*.5],[r-.006,width*.5]],55)
       bit(g,shell,j===2||j===3?edge:band,0,0,z,1,1,1).rotation.x=HALF
       const angle=tau*grainAt(k,j,95+s)
       for(let m=0;m<2;m++){
          const b=angle+.05*m
          bit(g,cube,edge,(r+.01)*sin(b),(r+.01)*cos(b),z,.0088,.004,.028).rotation.z=-b
       }
       const nc=j===0?4:j===3?3:0
       for(let i=0;i<nc;i++){
          const b=angle+tau*i/nc-.187
          bit(g,ferryBolt,nails,(r+.011)*sin(b),(r+.011)*cos(b),z,.0057,.0057,.0057).rotation.z=-b
       }
    }
 }
 function shaftRingZ(x,z,r,w,m){
    bit(g,coinShape,m,x,0,z,r,w,r).rotation.x=HALF
 }
 collectBoards(g)
 g.removeFromParent()
 return g
}
function brandedCask(parent,k){
 const o=(cooperPattern[k]??=tightCask(k)).clone(true)
 parent.add(o)
 o.userData.number=k
 movingShadows(o)
 return o
}
