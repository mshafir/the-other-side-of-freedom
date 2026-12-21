// The same three cedar boards, their worn paint, the two wrought
// straps and eight individual nail holes go from the jamb to the bed.
// Long axis X, hinge barrels at +Z. A recovered strip can be turned
// over without its grain, chips or rust changing under the hand.
function paleBlueFrame(){
 const m=surface('distressed_painted_planks')
 m.normalScale.set(.473,.512)
 m.customProgramCacheKey=()=> 'prussian-blue-cedar'
 m.onBeforeCompile=s=>{
    const v='varying vec3 slatV; varying vec3 faceV;\n'
    s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      slatV=position;
      faceV=normal;`)
    s.fragmentShader=v+`
     float knotJ(vec2 p) {
       vec3 u=fract(vec3(p.xyx)*.1031);
       u+=dot(u,u.yzx+33.33);
       return fract((u.x+u.y)*u.z);
     }
     float flakeJ(vec2 p) {
       vec2 i=floor(p);
       vec2 a=fract(p);
       a=a*a*(3.-2.*a);
       return mix(mix(knotJ(i),knotJ(i+vec2(1,0)),a.x),mix(knotJ(i+vec2(0,1)),knotJ(i+vec2(1)),a.x),a.y);
     }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=slatV.xz;
      p.x+=faceV.y*1.76;
      float r=flakeJ(p*vec2(5.8,12.6));
      float nib=flakeJ(.3+p*vec2(56.,146.));
      float grit=flakeJ(p*vec2(181.,317.));
      float warp=(.24+.62*r)*cos(p.x*9.5)*.004;
      float fibre=flakeJ(vec2(p.x,p.y+warp)*vec2(12.,419.87));
      float line=(p.y+warp)*1119.53+nib*.64;
      float crack=.32*sin(line)+.47*fibre+.21*sin(line*.51);
      float edge=abs(mod(p.y+.086,.172)-.086)*11.628;
      float oldEdge=smoothstep(.856,1.003,edge);
      float top=smoothstep(.494,.622,abs(slatV.x));
      float wear=smoothstep(.664,.857,.41*r+.209*nib+.163*grit+.177*fibre+.182*oldEdge+.213*top+.219*abs(faceV.x));
      float green=dot(diffuseColor.rgb,vec3(.22,.58,.2));
      float grain=(.656+green*.784+.115*crack+.11*fibre)*(.826+.17*r+.088*nib);
      vec3 tint=mix(vec3(.033,.098,.126),vec3(.153,.284,.347),grain*.87+.217*grit+.237*r-.611);
      vec3 dry=mix(vec3(.371,.153,.067),vec3(.57,.396,.232),grit*.28+fibre*.29+.27*r);
      vec3 outJ=mix(tint,dry,wear);
      float rain=1.-.117*top-.171*oldEdge;
      float nearStrap=smoothstep(.016,.061,abs(abs(slatV.x)-.439));
      float under=faceV.y>.514?nearStrap:1.;
      diffuseColor.rgb=outJ*grain*rain*mix(.54,1.,under)*(1.-.282*abs(faceV.x));
    `)
 }
 return m
}

function weatheredIron(){
 const m=new T.MeshStandardMaterial({color:0x76554a,metalness:.448,roughness:.573})
 m.customProgramCacheKey=()=> 'filed-round'
 m.onBeforeCompile=s=>{
    const a='varying vec3 filedV;\n'
    s.vertexShader=a+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      filedV=position;`)
    s.fragmentShader=a+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=filedV*728.63;
      vec3 q=fract(p.zxy*vec3(.237,.7195,.5267));
      float nick=fract(dot(q,q.yzx+vec3(32.26,83.73,1.376)));
      float ironO=dot(sin(p*.118+p.zxy*.0816),cos(p.zxy*.052+nick))+2.18*(nick-.5);
      float rustO=.467+.136*sin(p.y*.342+p.z*.047)+.164*sin(p.z*.024+p.x*.061+ironO*.55)+.123*ironO;
      float freshO=smoothstep(.663,.939,rustO);
      vec3 rustTint=mix(vec3(.099,.09,.088),vec3(.371,.137,.064),freshO);
      float sideO=1.-abs(vNormal.y);
      diffuseColor.rgb=rustTint*(.902+.117*ironO+.162*rustO+.136*sideO);
    `)
 }
 return m
}

function forgedBand(parent,flax,steel,soot,shine){
 const group=groupAt(parent)
 const barrel=new T.TorusGeometry(.0147,.0054,8,24)
 for(let j=-2;j<=2;j++){
    bit(group,barrel,steel,j*.0092,.066,.302,1,1,1).rotation.y=HALF
 }
 // Bevel the tapered sides of the strap so they pick up the window reflection.
 const outline=new T.Shape()
 outline.moveTo(-.028,.307)
 outline.lineTo(.028,.307)
 outline.lineTo(.027,.241)
 outline.lineTo(.012,-.201)
 outline.absarc(0,-.225,.027,1.116,-4.261,true)
 outline.lineTo(-.027,.241)
 outline.closePath()
 const g=new T.ExtrudeGeometry(outline,{depth:.004,bevelSegments:2,steps:1,curveSegments:9,
    bevelSize:.0021,bevelThickness:.0017})
 bit(group,g,steel,0,.058,0,1,1,1).rotation.x=HALF
 bit(group,cube,steel,0,.054,.292,.048,.009,.028).rotation.x=.24
 for(let z of [.225,.071,-.083,-.225]){
    bit(group,coinShape,soot,0,.061,z,.0071,.003,.0072)
    bit(group,coinShape,flax,0,.057,z,.0099,.003,.0107)
 }
 bit(group,cube,shine,-.019,.059,.091,.0014,.001,.108).rotation.y=-.032
 for(const m of [steel,flax,soot])joinByMaterial(group,m)
 return group
}
function paintedLeaf(root,steel){
 const turn=groupAt(root)
 const board=groupAt(turn)
 const cloth=new T.MeshStandardMaterial({color:0x987550,roughness:.83})
 const wood=paleBlueFrame()
 const soot=new T.MeshStandardMaterial({color:0x342216})
 const shine=new T.MeshStandardMaterial({color:0x98826a,metalness:.41,roughness:.394})
 const endWood=new T.MeshStandardMaterial({color:0x986641,roughness:.87})
 const split=[],tabs=[],heads=[]
 const pads=[]
 for(let i=-1;i<=1;i++){
    const side=groupAt(board)
    const g=new T.BoxGeometry(1.226,.036,.171,63,4,9)
    const {position:p,normal:n,uv}=g.attributes
    for(let j=0;j<p.count;j++){
       const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
       const edge=abs(x)/.613,r=abs(z)/.0855,s=abs(y)/.018
       const lost=.00259*edge**8*(.67+.332*cos(213*z+315*y+2*i))+.00029
       const wear=.00476*r**6*s*s+.002*edge**9
       const along=x*(1-lost*2)
       p.setXYZ(j,along,y-Math.sign(y)*wear+.0017*cos(along*7.24+z*2.26+i*.961),z*(1-.031*s*s*r**3)+i*.172)
       uv.setXY(j,.039+z*.356+i*.071,x*.643+.193*i)
    }
    bit(side,g,wood,0,0,0,1,1,1)
    for(let e of [-1,1]){
       for(let j=0;j<3;j++){
          const tooth=sin(17.45*i+11.322*e+j*46.313)
          const L=.023+.096*abs(tooth)**3
          const u=e*(.612-L*.507)
          const z=i*.172+(j-1)*.043+.026*tooth
          if(tooth>.273)bit(side,cube,j?endWood:soot,u,.0167,z,L,.003,.0011).rotation.y=.059*tooth
          if(tooth<.54)bit(side,cube,endWood,u,-.017,z-.007,L,.002,.002).rotation.y=.108*tooth
       }
       const stop=bit(side,cube,soot,e*.462,-.018,i*.172+.032,.013,.005,.021)
       stop.rotation.y=.041*i
       bit(side,coinShape,endWood,e*.462,-.019,i*.172+.032,.009,.005,.009)
    }
    for(let m of [soot,endWood])joinByMaterial(side,m)
    split.push(side)
 }
 for(let s of [-1,1]){
    const x=s*.439
    const pad=groupAt(board,x,.033,0)
    const cleat=pulledTimber(pad,.104,.034,.498,0x98714b,s+5)
    for(let j of [-1,1]){
       bit(pad,cube,endWood,.041*j,.016,0,.003,.005,.474)
       bit(pad,cube,soot,.05*j,-.014,.008,.008,.009,.482)
    }
    for(let j=-1;j<=1;j++){
       bit(pad,coinShape,soot,.036*s,.018,j*.192,.0046,.0027,.0047)
       bit(pad,coinShape,endWood,.036*s,.019,j*.192,.0027,.003,.0032)
    }
    for(let m of [soot,endWood])joinByMaterial(pad,m)
    pads.push(pad)
    const group=forgedBand(turn,cloth,steel,soot,shine)
    group.position.set(x,0,0)
    const strap={s,x,group}
    tabs.push(strap)
    const nails=[]
    for(let [i,z]of [.225,.071,-.083,-.225].entries()){
       const hole=bit(pad,coinShape,soot,0,.018,z,.008,.003,.009)
       // A dark nail hole stays in the board after the strap comes free.
       const g=groupAt(turn,x,.061,z)
       const head=new T.CylinderGeometry(.0107,.0138,.0067,5)
       bit(g,head,steel,0,.0037,0,1,1,1).rotation.y=.71*i
       bit(g,cube,steel,0,-.031,0,.0064,.066,.0069)
       bit(g,pole,steel,0,-.073,0,.0036,.019,.0036).rotation.x=PI
       bit(g,coinShape,shine,.001,.0075,.002,.0083,.001,.0061)
       joinByMaterial(g,steel)
       const nail={id:heads.length,i,x,z,g,strap}
       heads.push(nail);nails.push(nail)
    }
    strap.nails=nails
 }
 // A ring at the stile, hemp through the eye, a short worn tail.
 const tug=groupAt(board,.045,.034,-.094)
 bit(tug,coinShape,steel,0,-.013,0,.033,.014,.033)
 bit(tug,tarLine,steel,0,0,0,.022,.024,.026).rotation.x=HALF
 const loop=groupAt(tug)
 bit(loop,new T.TorusGeometry(.068,.0093,8,33),oldHemp,-.097,.064,.008,1.616,1.077,1).rotation.x=.191
 for(let i=0;i<4;i++)bit(loop,tarLine,i?oldHemp:cloth,.003-i*.011,.037,.009,.024,.024,.041).rotation.y=HALF
 for(let m of [oldHemp,darkerHemp])joinByMaterial(loop,m)
 return {turn,board,tug,loop,split,pads,tabs,heads,steel,soot,shine,cloth}
}
