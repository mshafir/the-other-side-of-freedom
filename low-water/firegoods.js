
// Painted leather fire buckets, with the owner's mark on both faces.
// A band is stitched through the collar and the returning waterline is
// independent of the marks and of the handle's rotation.
const stitchedHide=new T.MeshStandardMaterial({color:0x371d16,roughness:.486})
const loopMetal=new T.MeshStandardMaterial({color:0x584638,roughness:.575,metalness:.38})
const leatherProfiles=new Map()
function firePail(id){
 if(!leatherProfiles.has(id)){
   const hide=painted((ctx,w,h)=>{
     const colour=['#6a2c18','#462421','#442c18','#592316','#56301e'][id]
     ctx.fillStyle=colour;ctx.fillRect(0,0,w,h)
     const shadow=ctx.createLinearGradient(0,0,0,h)
     for(let [f,c]of [[0,'#05000052'],[.12,'#966e491e'],[.66,'#d58d4f14'],[1,'#2409079f']])shadow.addColorStop(f,c)
     ctx.fillStyle=shadow;ctx.fillRect(0,0,w,h)
     ctx.lineWidth=4
     for(let n=0;n<4;n++){
       ctx.strokeStyle=n%2?'#190b0a':'#b28f57'
       ctx.beginPath()
       ctx.moveTo(0,25+n*7);ctx.lineTo(w,25+n*7)
       ctx.moveTo(0,h-25-n*7);ctx.lineTo(w,h-25-n*7);ctx.stroke()
     }
     for(let x0 of [w/4,w*.75]){
       ctx.strokeStyle='#c09353';ctx.lineWidth=3
       ctx.beginPath();ctx.ellipse(x0,h*.473,112,96,.042,0,tau);ctx.stroke()
       ctx.fillStyle='#cda365'
       if(id===0||id===4){
          // Hannah’s second bucket. On the reverse a child left one ray unpainted.
          for(let j=0;j<16;j++){
             if(id===4&&x0===w/4&&j===13)continue
             ctx.save();ctx.translate(x0,h*.47)
             ctx.rotate(j*PI/8+(id===4?.036*sin(23*j):0))
             ctx.beginPath();ctx.moveTo(-6,38);ctx.lineTo(-1,79);ctx.lineTo(7,38);ctx.fill()
             ctx.restore()
          }
          ctx.beginPath();ctx.arc(x0,h*.47,32,0,tau);ctx.fill()
          inscription(ctx,id===4?'H   B     No.  2':'H   B',x0,h*.795,37,'#e4b771','bold')
       }else{
          inscription(ctx,['','I · P','H · M','G.'][id],x0,h*.456,57,'#dcb274','bold italic')
          inscription(ctx,['','No. 1','No. 2','No. 1'][id],x0,h*.793,41,'#d1a061')
       }
     }
     for(let i=1;i<126;i++)for(let y of [17,52,h-54,h-18]){
       ctx.fillStyle='#dbb872';ctx.fillRect(8*i+sin(i*34)*1.2,y+sin(i*2),3.7,2.31)
     }
     fleck(ctx,w,h,28385)
   },1024,400)
   hide.anisotropy=6
   const body=new T.MeshStandardMaterial({map:hide,side:T.DoubleSide,roughness:.517,
      normalMap:texture('bark_willownor_gl'),normalScale:new T.Vector2(.074,.049)})
   const kit=new T.Group()
   const profile=skin(kit,(u,t)=>{
      const a=tau*u+HALF,r=.108+.045*t+.011*sin(PI*t)
      return [r*sin(a),-.474+.292*t,r*.953*cos(a)]
   },41,8,body)
   // A painted outside and an unpainted lining are both visible when empty.
   skin(kit,(u,t)=>{
      const a=HALF-tau*u,r=.103+.045*t+.011*sin(PI*t)
      return [r*sin(a),-.471+.289*t,r*.953*cos(a)]
   },41,8,stitchedHide)
   const inner=vessel([[0,-.474],[.109,-.474],[.114,-.459],[.104,-.434],[0,-.435]])
   bit(kit,inner,stitchedHide,0,0,0,1,1,1)
   for(let [y,r]of [[-.47,.11],[-.451,.112],[-.184,.154],[-.209,.154]]){
       bit(kit,new T.TorusGeometry(r,.008,6,36),stitchedHide,0,y,0,1,.952,1).rotation.x=HALF
   }
   for(let s of [-1,1]){
      bit(kit,cube,stitchedHide,s*.154,-.227,0,.016,.087,.044)
      const ring=new T.TorusGeometry(.021,.0048,8,16)
      bit(kit,ring,loopMetal,s*.158,-.177,0,1,1,1).rotation.y=HALF
      for(let y of [-.216,-.253])bit(kit,knobShape,loopMetal,s*.163,y,0,.007,.008,.008)
   }
   spoolCable(kit,[[-.161,-.187,0],[-.169,-.126,0],[-.132,-.057,0],[-.068,-.014,0],
     [0,0,0],[.068,-.014,0],[.132,-.057,0],[.169,-.126,0],[.161,-.187,0]],.013,stitchedHide,30)
   for(let m of [loopMetal,stitchedHide])joinByMaterial(kit,m)
   leatherProfiles.set(id,kit)
 }
 const holder=leatherProfiles.get(id).clone()
 const full=bit(holder,coinShape,new T.ShaderMaterial({
   uniforms:{seconds:windClock},
   vertexShader:`
     varying vec3 at,eyeDir;
     void main(){
        at=position;
        vec3 p=(modelMatrix*vec4(at,1.)).xyz;
        eyeDir=cameraPosition-p;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     uniform float seconds;
     varying vec3 at,eyeDir;
     void main(){
       vec3 v=normalize(eyeDir);
       vec2 p=at.xz;
       float r=length(p);
       float tick=sin(p.y*8.+seconds*7.)+.51*sin(13.*p.x-seconds*5.);
       float crest=cos(12.*r-seconds*4.+.37*tick);
       vec3 n=normalize(vec3(.06*tick+.019*crest,1.,.048*crest+.03*tick));
       float sky=pow(max(.0,1.-dot(v,n)),2.35);
       vec3 tone=mix(vec3(.032,.063,.047),vec3(.39,.457,.54),sky);
       tone+=.028*(1.+crest)*smoothstep(.263,.93,r);
       float wave=sin(21.*p.x+17.*p.y+2.481*tick+crest*1.31);
       float wave2=cos(17.*r-2.1*seconds-.485*wave);
       tone+=.084*pow(max(.01,wave*.45+wave2*.55),8.);
       tone+=.013*wave+.012*wave2;
       tone*=mix(1.,.41,smoothstep(.774,1.,r));
       gl_FragColor=vec4(tone,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 }),0,-.213,0,.148,.014,.139)
 full.castShadow=false
 holder.water=full
 movingShadows(holder)
 return holder
}
const barrowX=130.34,barrowZ=60.449,barrowY=height(barrowX,barrowZ)
const barrow=groupAt(S,barrowX,barrowY,barrowZ)
const clothPack=groupAt(barrow)
const clothShape=[]
const clothSet=[0xaaa381,0xb34a3a,0x98a895,0xbaa684,0x6381a2]
function supplyBarrow(){
 const oak=paintedPlank(0xb28057),rail=paintedPlank(0x805936),ash=paintedPlank(0xcdab6f)
 const plate=new T.MeshStandardMaterial({color:0x493e31,metalness:.389,roughness:.573})
 const cut=new T.CylinderGeometry(.039,.032,1,13)
 for(let s of [-1,1]){
   bit(barrow,cube,rail,s*.397,.462,.296,.089,.093,2.632).rotation.y=.047*s
   bit(barrow,cut,oak,s*.45,.459,1.588,1,.356,1).rotation.x=HALF
   bit(barrow,cube,rail,s*.437,.25,.673,.079,.52,.087).rotation.z=s*.057
   bit(barrow,cube,oak,s*.54,.596,-.103,.047,.184,1.562)
   for(let k of [-1,1]){
      bit(barrow,cube,ash,s*.555,.62,k*.621-.099,.033,.311,.082)
      bit(barrow,knobShape,plate,s*.572,.607,k*.621-.099,.021,.013,.014)
   }
   bit(barrow,cube,rail,0,.604,s*.783-.094,1.164,.194,.051)
 }
 for(let k=0;k<8;k++)bit(barrow,cube,k%3?oak:ash,0,.519,-.805+.193*k,1.184,.067,.182)
 const wheel=groupAt(barrow,0,.346,-1.14)
 for(let k=0;k<10;k++){
    const spoke=bit(wheel,cube,k%3?rail:oak,0,0,0,.03,.657,.036)
    spoke.rotation.x=k*PI*.1
 }
 for(let [r,d,m]of [[.315,.039,oak],[.348,.011,plate]]){
   const hoop=bit(wheel,new T.TorusGeometry(r,d,8,42),m,0,0,0,1,1,1)
   hoop.rotation.y=HALF
 }
 bit(wheel,coinShape,plate,0,0,0,.051,.927,.055).rotation.z=HALF
 bit(wheel,coinShape,oak,0,0,0,.088,.361,.087).rotation.z=HALF
 for(let m of [ash,oak,rail,plate])joinByMaterial(barrow,m)
 const straw=stillLife(barrow)
 for(let i=0;i<218;i++){
    const a=.47*sin(i*6.084),b=.69*sin(i*1.51)-.139
    const h=.607+.043*sin(i*.113)
    const tip=[a+.14*sin(i*1.18),h+.056+.071*sin(i),b+.25*cos(i*3.66)]
    straw.line([a,.537,b],tip,.0072,i%3?0x977344:0xc1a26a)
    straw.leaf(tip,i*2,.041,.12,.0093,0xc6b77c,.836)
 }
 // A worn skirt of loose matting hangs down the near rail.
 for(let i=0;i<69;i++){
    const x=-.53+.041*sin(i*4.33)
    const p=[x,.662+.028*cos(14.72*i),-.261+.19*sin(i)]
    const q=[x-.072,.221+.213*Math.abs(cos(i*1.22)),p[2]-.087*sin(i*1.738)]
    const a=[p[0]+.008,p[1],p[2]+.027]
    straw.tri(p,q,a,i%3?0xa7824d:0x8b5e2f)
    straw.line(q,[q[0]-.049,.159,q[2]+.057*sin(i)],.005,0xb09451)
 }
 straw.end()
 // The tallest bundle sits behind the others and can still be saved if
 // the fire is contained before the glowing seam reaches it.
 for(let [i,[u,y,v,w,d]] of [
   [.199,.733,-.371,.582,.78],[-.243,.712,-.372,.349,.613],
   [-.224,.739,.241,.466,.554],[.229,.746,.28,.411,.43],[.199,.984,-.341,.596,.72]
 ].entries()){
    const mat=surface('rough_linen',clothSet[i])
    const parcel=groupAt(clothPack,u,y,v)
    parcel.rotation.y=.129*cos(i*1.86)
    const shape=bit(parcel,baleSkin,mat,0,0,0,w,.292,d)
    for(let s of [-1,1]){
       bit(parcel,tiedBand,darkerHemp,s*.284*w,0,0,.376,.293,d)
       bit(parcel,tiedBand,oldHemp,s*.284*w+.009,0,0,.391,.293,d)
    }
    const cloth=skin(parcel,(a,b)=>{
       const y=.163+.007*sin(11*a+4*b)+.004*cos(41*b)-.124*smooth((abs(b-.5)-.398)*9.073)
       return [(a-.5)*w*.79,y,(b-.5)*d*1.286]
    },12,43,mat,1,.82)
    clothShape.push({shape,mat,parcel,cloth})
 }
 for(let m of [oldHemp,darkerHemp])joinByMaterial(clothPack,m)
 softSpot(barrow,0,0,3.074,3.646,.076,.859)
 for(let s of [-1,1])softSpot(barrow,s*.446,.669,.491,.416,.061,.791)
 // The wheel and handles block feet, and stay low enough to see across.
 wall(barrowX,barrowZ-.117,1.21,1.87,1.18)
 wall(barrowX,barrowZ+.95,1.01,1.416,.546)
 wall(barrowX,barrowZ-1.14,.196,.778,.626)
 barrow.visible=false
}
supplyBarrow()

