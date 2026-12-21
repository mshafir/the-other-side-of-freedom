// A full winnowing basket, handles bent up to spare the wrists. Each
// stake is carried over the lip. The rods and the weft have different
// pitches, so the light catches the alternating faces of the weave.
function cornFan(parent){
 const basket=groupAt(parent)
 const straw=painted((g,w,h)=>{
    g.fillStyle='#56321d';g.fillRect(0,0,w,h)
    const m=38,n=18,dx=w/m,dy=h/n
    for(let i=0;i<n;i++)for(let k=0;k<m;k++){
       const x=k*dx,y=i*dy,over=(k+i)%2
       const grad=over?g.createLinearGradient(x,y,x+dx,y):g.createLinearGradient(x,y,x,y+dy)
       grad.addColorStop(0,'#734124');grad.addColorStop(.12,'#b48143')
       grad.addColorStop(.38,over?'#d6a45d':'#e1b37e')
       grad.addColorStop(.76,'#b87f48');grad.addColorStop(1,'#643916')
       g.fillStyle=grad
       g.fillRect(x+(over?.816:0),y+(over?0:.787),dx-(over?1.84:0),dy-(over?0:1.73))
       for(let i=0;i<8;i++){
          g.fillStyle=i%3?'#54261826':'#ffe89838'
          const a=grainAt(k+1,i,.718)
          g.fillRect(x+(over?a*dx:0),y+(over?0:a*dy),over?.913:dx,over?dy:.946)
       }
    }
    fleck(g,w,h,8271)
 },1024,512)
 straw.wrapT=straw.wrapS=T.RepeatWrapping;straw.repeat.set(2.73,2.01)
 const w=.286,d=.245
 const rush=surface('rough_linen',0xc48b48)
 const colour=0xb98c51
 const linen=new T.MeshStandardMaterial({map:straw,color:0xffeccf,side:T.DoubleSide,roughness:.7})
 // A flat field under the seed and a deeper lip across the back.
 skin(basket,(s,t)=>{
    const h=t**5,r=t*(1-.048*h),a=tau*s
    return [w*r*sin(a),.007+h*(.124-.054*cos(a)),d*r*cos(a)]
 },98,32,linen,1,.616)
 const bottom=bit(basket,new T.CircleGeometry(.199,51),linen,0,.019,0,1.147,1,1)
 bottom.rotation.x=-HALF
 const cords=[]
 function braid(p,r,col,n){
    const hose=new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new V(...a)),true),n,r,5,true)
    const uv=hose.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+col,uv.getY(i))
    cords.push(hose)
 }
 for(let i=0;i<4;i++){
    braid(Array.from({length:146},(_,k)=>{
       const a=tau*k/146,r=.948-.034*i
       const weave=.0016*cos(a*54)
       return [w*r*sin(a),(.13-.054*cos(a))*(1-.112*i)+weave,d*r*cos(a)]
    }),i?.0065:.009,i*.173,223)
 }
 bit(basket,joinGeometry(cords),rush,0,0,0,1,1,1)
 for(let s of [-1,1]){
    spoolCable(basket,[[s*.235,.114,-.113],[s*.291,.15,-.105],[s*.319,.18,-.072],
      [s*.318,.179,.04],[s*.303,.164,.089],[s*.238,.083,.103]],.0148,colour,39)
    for(let k of [-1,1])for(let i=0;i<3;i++){
       const band=bit(basket,new T.TorusGeometry(.023,.0039,5,22),0x895938,.242*s-.003*k*i,.114-.024*k,.098*k+.0063*i,1,1.462,1)
       band.rotation.y=-s*.42
    }
 }
 return basket
}


function winnowBench(parent){
 const root=groupAt(parent),cloth=groupAt(parent)
 const size=2.193,deep=1.205
 const plank=paintedPlank(0x8b5837)
 for(let i=0;i<6;i++)bit(root,quayPlank,plank,0,-.057,(i-2.5)*deep/6,size,.091,deep/6-.006)
 for(let i of [-1,1]){
    bit(root,sawpit,plank,i*.858,-.119,0,.093,.104,deep)
    for(let k of [-1,1]){
       bit(root,sawpit,plank,i*.858,-.73,k*.471,.099,1.249,.103)
       nail(root,i*.858,k*.471,-.008,.014)
    }
    bit(root,sawpit,plank,0,-.55,i*.47,size-.137,.128,.098)
 }
 const rag=surface('rough_linen',0xdbc9a4)
 rag.side=T.DoubleSide
 const sheet=skin(cloth,(s,t)=>{
    const x=(s-.5)*2.282,v=(t-.5)*1.723
    const a=clamp((abs(v)-.62)/.194)
    const xfold=clamp((abs(x)-1.066)*14)
    return [x-.039*Math.sign(x)*xfold,.006+a*.003*cos(x*11)-.188*a-.071*xfold+.004*sin(24*x+16*v)+.004*sin(13*v),
        clamp(v,-.618,.618)+Math.sign(v)*a*(.067+.042*sin(12*x+.831*sin(34*x))+.011*cos(PI*1.5*t))]
 },101,52,rag,2,1.581)
 sheet.position.y=.008
 function sack(x,v,scale,full){
    const o=groupAt(root,x,.018,v)
    const linen=surface('rough_linen',full?0xd6b88f:0xc0a275)
    const shape=vessel([[.009,0],[.139,0],[.186,.11],[.181,.184],[.164,.263],[.172,.319],
        [.182,.318],[.16,.291],[.153,.266],[.156,.173],[.159,.125],[.124,.103],[0,.102]],57)
    const p=shape.attributes.position
    for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
       const a=Math.atan2(x,z)
       const curl=.051*sin(a*9+5*y)+.061*sin(a*6-2*y)
       const k=1+curl*(.57+.43*sin(6*y))
       p.setXYZ(i,k*x,y*(1+.059*sin(a*4)+.022*cos(13*a)),k*z)
    }
    shape.computeVertexNormals()
    bit(o,shape,linen,0,0,0,1,1,1)
    const fill=bit(o,knobShape,full?0x69371e:0x362019,0,.145,0,.143,.028,.141)
    softSpot(o,0,0,.537,.497,.008,.739)
    o.scale.setScalar(scale)
    return {o,fill}
 }
 const big=sack(-.843,-.198,1.21,false),purse=sack(.856,.013,.644,true)
 spoolCable(purse.o,[[0,.251,.165],[.158,.255,.066],[.1,.251,-.135],[-.085,.253,-.156],[-.167,.251,.065],[-.043,.242,.171],[.048,.259,.177],[.057,.198,.184],[.026,.158,.195],[-.016,.221,.162],[-.124,.021,.187]],.008,0x94653b,76)
 const weather=groupAt(parent)
 const cover=skin(weather,(s,t)=>{
    const u=(s-.5)*2.595,v=(t-.5)*1.669
    const q=smooth((abs(u)-.98)*3),r=smooth((abs(v)-.391)*4)
    const a=Math.exp(-12*((u+.835)**2+(v+.209)**2))
    const b=Math.exp(-13*((u-.836)**2+(v-.035)**2))
    return [u*(1-.094*q),.054+.508*a+.285*b+.182*Math.max(0,1.-.73*u*u)-.497*r-.377*q+.019*cos(u*21+v*4)+.012*cos(34*v),
      clamp(v,-.651,.651)+.027*r*sin(11*u+.136)]
 },76,47,paintedPlank(0xa86a3b),2,1)
 cover.material=surface('rough_linen',0xb38662)
 cover.material.side=T.DoubleSide
 const marker=groupAt(parent,.793,0,-.61)
 bit(marker,driftPile,surface('bark_willow',0xac744d),0,.261,0,.028,1.527,.028)
 for(let k=0;k<6;k++)
    bit(marker,new T.TorusGeometry(.029,.0043,5,18),0xa08a62,0,.898+.008*k,0,1,1,1).rotation.x=HALF
 const flag=skin(marker,(s,t)=>[t*.09,1-(s-.5)*.04,0],4,26,surface('rough_linen',0xb23f23))
 flag.material.side=T.DoubleSide;flag.frustumCulled=false
 const pos=flag.geometry.attributes.position,uv=flag.geometry.attributes.uv
 function showWind(w){
    const side=w<0?-1:1,draw=Math.min(1.315,abs(w)*.69)
    for(let i=0;i<pos.count;i++){
       const s=uv.getX(i)-.5,t=uv.getY(i)
       const a=(draw+.28*t*sin(time*6-t*8.5))*side
       pos.setXYZ(i,t*.384*sin(a)+.039*s*cos(a),.934-t*.392*cos(a)+s*.039*sin(a),
         .012+t*(.039*sin(4*t-time*5.5)+.021*cos(8.1*time-7.51*t)+s*.019*sin(11*t)))
    }
    pos.needsUpdate=true
    flag.geometry.computeVertexNormals()
 }
 return {weather,showWind,sheet,big,purse}
}

