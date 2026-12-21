// A wide strip from the middle of the third page. One continuous image.
// Keep the two narrow gutters and the intervening stallion advertisement.
// Closing the right-hand fold first leaves the flaxseed notice face up.
function chestPaper(parent){
 const root=groupAt(parent)
 const w=.1187,h=.0491
 const printed=document.createElement('canvas')
 const width=printed.width=2424,height=printed.height=337
 const brush=printed.getContext('2d')
 brush.fillStyle='#d1bb84';brush.fillRect(0,0,width,height)
 const texture=new T.CanvasTexture(printed)
 texture.anisotropy=6;texture.colorSpace=T.SRGBColorSpace
 const source=new Image()
 source.onload=()=>{
    brush.drawImage(source,0,898,width,height,0,0,width,height)
    texture.needsUpdate=true
    dirty=true
 }
 source.src=printings.vendue
 const newspaper=new T.MeshBasicMaterial({color:0xfff6dc,map:texture})
 const back=surface('rough_linen',0xf5d5a2)
 back.side=T.BackSide
 const panels=[]
 const colours=new Float32Array((59+1)*(13+1)*3)
 for(let i=0;i<3;i++){
    const origin=i?panels[i-1].pivot:root
    const pivot=groupAt(origin,i?w:-w*1.5,i?.00067:0,0)
    const geometry=new T.PlaneGeometry(w,h,59,13)
    const uv=geometry.attributes.uv,p=geometry.attributes.position
    for(let k=0;k<p.count;k++){
       const s=uv.getX(k),t=uv.getY(k)
       const q=(s+i)/3
       uv.setXY(k,q,t)
       const torn=smooth((abs(t-.5)-.339)*6.329)
       const edge=Math.min(s,1-s)
       const r=.00076*cos(38*q+.026)*cos(5*t)+.000349*sin(35*t+31*q)
       const lap=.00156*torn*(s*(1-s)*4)*sin(29*q+3*t)
       const notch=.00066*grainAt(k,i,4)*torn+.00165*Math.pow(grainAt(k,i,1),8)*torn
       p.setXYZ(k,w*s,.00042+r*.571+lap+.00043*cos(q*16+3),(.5-t)*h+Math.sign(t-.5)*notch)
       const dark=.786+.186*smooth(edge*23.184)+.027*sin(q*41+1.96*t)
       colours.set([dark,dark,dark],k*3)
    }
    geometry.setAttribute('color',new T.BufferAttribute(colours.slice(),3))
    geometry.computeVertexNormals()
    newspaper.vertexColors=true
    bit(pivot,geometry,newspaper,0,0,0,1,1,1)
    const rear=geometry.clone(),r=rear.attributes.uv
    for(let k=0;k<r.count;k++)r.setXY(k,(r.getX(k)-i/3)*1.217,r.getY(k)*.152)
    bit(pivot,rear,back,0,0,0,1,1,1)
    panels.push({pivot})
 }
 const point=new V()
 function at(i,t=.5,span=0){
    return panels[i].pivot.localToWorld(point.set(w*t,.003,span)).sub(parent.position)
 }
 function open(t,lift=0){
    const turn=PI*(1-t)
    panels[1].pivot.rotation.z=turn
    panels[2].pivot.rotation.z=-turn-.043*sin(t*PI)
    panels[1].pivot.position.y=.0019*(1-t)+.0001
    panels[2].pivot.position.y=-.00181*(1-t)
    root.position.set(w*(1-t),.062+.008*(1-t)+lift,-.007)
 }
 open(0)
 return {root,at,open,w,h}
}


function smallHandbill(parent){
 const root=groupAt(parent)
 const text=painted((g,w,h)=>{
    g.fillStyle='#e2cda5';g.fillRect(0,0,w,h)
    const grad=g.createLinearGradient(0,h*.51-26,0,h*.51+30)
    for(const [s,c]of [[0,'#ae724400'],[.41,'#47341518'],[.5,'#45250e51'],[.549,'#ffedc2c3'],[.9,'#c9812900']])
       grad.addColorStop(s,c)
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    g.fillStyle='#321b0f';g.textAlign='center';g.textBaseline='middle'
    g.font='bold 132px Georgia,serif';g.fillText('F O U N D',w*.482,h*.201)
    g.font='127px Pinyon,Georgia,serif';g.fillText('A folding Rule',w*.507,h*.462)
    g.font='76px Pinyon,Georgia,serif';g.fillText('Enquire within.',w*.52,h*.861)
    fleck(g,w,h,8567)
 },1024,768)
 text.anisotropy=4
 const sheet=skin(root,(s,t)=>[
     (s-.5)*.186+.00061*sin(47*t+21*s),
     -.0004+.00028*sin(8*t+5*s)+.0047*s**17+.0011*t**11,
     (.5-t)*.139+.00037*cos(s*18+.57*t)
 ],47,39,new T.MeshBasicMaterial({map:text,color:0xffe8bd,side:T.DoubleSide}))
 const impression=painted((g,w,h)=>{
    g.fillStyle='#492e2285'
    g.font='bold 155px Georgia,serif'
    g.textAlign='center';g.textBaseline='middle'
    g.fillText('W H',w*.5,h*.5)
    g.fillStyle='#311d16'
    for(let j=0;j<1291;j++){
       let x=(grainAt(j,.21)+grainAt(j,1.76)-.99)*.51*w+.5*w
       let y=grainAt(j,8.761)*h
       g.globalAlpha=.046+.162*grainAt(j,9.89)
       for(let k=1;k<=3;k++)g.fillRect(x,y+k,3+36*grainAt(j,5.91),.792)
    }
 },512,216)
 const smudge=new T.MeshBasicMaterial({map:impression,transparent:true,depthWrite:false})
 const initials=bit(root,handPlane,smudge,0,.001,.024,.0274,.0116,1)
 initials.rotation.x=-HALF;initials.castShadow=false
 const crease=softSpot(root,0,0,.234,.191,-.002,.291)
 return {root,initials,sheet,crease}
}

