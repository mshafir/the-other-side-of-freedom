// The scrap over the work cloth comes up with the seed still on it.
// A person can pick up either corner first. As both edges approach,
// the linen becomes a trough over the open bag.
function gatheringCloth(parent){
 const layout=(s,t,p)=>{
    const j=s-.5,edge=Math.abs(j)*2
    const k=t*t*(3-2*t)
    const pinch=(j>0?right:left)*(.31+.69*k)
    const t0=Math.min(right,left),both=t0*(1-drop)
    // Lifting one corner feeds the far selvedge towards it. Both
    // corners must remain within reach, even if the player waits.
    const slack=Math.abs(left-right)*k
    const centre=.099*(left-right)*(1.-t0)*k
    const width=.531*(1-.711*pinch-.608*both*(1-k))-.107*slack
    const run=(.73+.27*k)*both
    const pleats=.0035*sin(s*28+t*4)+.0024*cos(9*t+s*19)
    const u=2*j*width+centre
    const h=.03+edge*edge*pinch*(.136+.175*t)+.249*run+.211*tip*t
       +pleats*(1+edge*pinch*4)+.052*tip-.068*tip*(1-t)**4
    const v=-.325+t*.835-.135*both-.129*tip*t
    return p.set(u,h,v)
 }
 let left=0,right=0,tip=0,drop=0
 const hue=painted((g,w,h)=>{
    g.fillStyle='#dcc39d';g.fillRect(0,0,w,h)
    for(let i=0;i<320;i++){
       g.fillStyle=i%2?'#4b291113':'#eee0b518'
       g.fillRect(i*w/320,0,.994,h)
       g.fillRect(0,i*h/320,w,1.43)
    }
    for(let i of [1,-1]){
       for(let [a,d]of [[.018,.003],[.026,.003],[.038,.007],[.052,.003],[.091,.015]]){
          g.fillStyle=d>.004?'#6b3924ba':'#88442177'
          g.fillRect(w*(i<0?a:1-a-d),0,w*d,h)
       }
    }
    fleck(g,w,h,27681)
 },1024,712)
 const m=surface('rough_linen',0xfbecd4)
 m.map=hue;m.side=T.DoubleSide
 m.normalScale.set(.286,.286)
 const piece=new T.PlaneGeometry(1,1,74,56)
 const pt=new V(),u=piece.attributes.uv,p=piece.attributes.position
 const cloth=bit(parent,piece,m,0,0,0,1,1,1)
 cloth.frustumCulled=false
 p.setUsage(T.DynamicDrawUsage)
 function move(l,r,a,d=0){
   left=l;right=r;tip=a;drop=d
   for(let i=0;i<p.count;i++){
      layout(u.getX(i),u.getY(i),pt)
      p.setXYZ(i,pt.x,pt.y,pt.z)
   }
   p.needsUpdate=true
   piece.computeVertexNormals()
 }
 const hands=[tableArm(parent,'unclasp',true),tableArm(parent,'unclasp')]
 const end=new V(),socket=new V(),rest=new V()
 function hold(index,ease,high){
    const hand=hands[index],s=index?1:-1
    if(ease<=.015)return hand.off()
    layout(index,.995,pt)
    pt.y+=.006
    // A fixed distance back could still leave a fist in the middle of
    // the picture when the camera was following the raised cloth.
    if(ease<1){
       pt.lerp(belowFrame(parent,rest,s,.264),1-ease)
       pt.y+=.061*sin(PI*ease)
    }
    hand.hand.userData.release(.812*(1-smooth((ease-.762)/.237)))
    const angle=s*(.201-.245*high)+.23*s*(1-ease)
    const narrow=clamp(1.321/C.aspect-1.121)
    end.set(s*(.415+narrow*.342),.308+high*.224+narrow*.258,1.075+narrow*.338)
    hand.show(pt,-.291,angle,1.394*s,end,socket.set(.003,.014,.005),s*.08)
 }
 function off(){
    hands.forEach(h=>h.off())
    move(0,0,0)
 }
 off()
 return {cloth,layout,move,hold,off}
}

