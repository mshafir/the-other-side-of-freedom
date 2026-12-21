// Radiating fans grow out of the actual forks. Keep their axes and
// silhouettes when changing detail, especially on a ride through town.
function sprayGeometry(n){
 const uvs=[],xyz=[],indices=[],level=[],arms=15
 const columns=n===4?2:1,rows=n===4?3:n===3?2:1
 const pole=new V(0,1,0)
 for(let j=0;j<arms;j++){
   const th=2.399963*j
   const h=-.917+1.834*j/(arms-1),u=Math.sqrt(1-h*h)
   const axis=new V(cos(th)*u,h,sin(th)*u)
   const right=new V().crossVectors(pole,axis).normalize()
   right.applyAxisAngle(axis,.793*cos(24.349*j))
   const norm=new V().crossVectors(axis,right)
   const l=.51+.069*sin(j*23.91),r=.181+.031*cos(j*8.09)
   const bend=.042+.118*cos(j*16.137)
   const first=xyz.length/3
   for(let m=0;m<=rows;m++){
     const t=m/rows
     const p=axis.clone().multiplyScalar(t*l).addScaledVector(norm,bend*t*t)
     for(let k=0;k<=columns;k++){
       const x=(k/columns-.5)*2
       const leaf=p.clone().addScaledVector(right,x*r)
                         .addScaledVector(norm,.068*x*x+.059*x*t*sin(9.31*j))
       xyz.push(leaf.x,leaf.y,leaf.z*1.573)
       uvs.push(((j%2)+.002+.996*k/columns)*.5,((j>>1)%2+.002+.996*t)*.5)
       level.push(t,j)
       if(!m||!k)continue
       const a=first+(columns+1)*m+k
       indices.push(a-columns-2,a-columns-1,a-1,a-1,a-columns-1,a)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 g.setAttribute('terminal',new T.Float32BufferAttribute(level,2))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
const crown=sprayGeometry(4)
const dayWindow={value:0},windClock={value:0}
const shoots=leafTip(2),brushDetails=[leafTip(1),leafTip(0)]
// Four transparent sprays. Narrow tapering wood holds an alternating
// pattern of side shoots. Each blade has two differently lit faces,
// a centre vein and small serrations along its margin.
function twigSheet(){
 const c=document.createElement('canvas')
 c.width=c.height=1152
 const q=c.getContext('2d')
 let seed=52441
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const vary=(n=1)=>(rnd()-.5)*n
 const color=(v,t=1)=>'rgb('+Math.min(255,Math.round(t*v*237))+' '+Math.min(255,Math.round(v*244))+' '+Math.min(255,Math.round(v*232/t))+')'
 for(let k=0;k<4;k++){
   q.save()
   q.translate(k%2*576,1152-(k>>1)*576)
   q.scale(1,-1)
   q.beginPath();q.rect(.5,.5,575,575);q.clip()
   const sprigs=[]
   function push(a,b,c,d,w0,w1){
      const x=d-b,y=a-c,s=1/Math.max(.001,hypot(x,y))
      q.fillStyle=color(.328+.217*rnd(),1.169)
      q.beginPath()
      q.moveTo(a-w0*x*s,b-w0*y*s);q.lineTo(a+w0*x*s,b+w0*y*s)
      q.lineTo(c+w1*x*s,d+w1*y*s);q.lineTo(c-w1*x*s,d-w1*y*s)
      q.closePath();q.fill()
   }
   let X=288,Y=-2
   const arc=vary(107)
   for(let i=0;i<11;i++){
     let v=(i+1)/11
     let X1=288+arc*v+vary(16),Y1=485*v+vary(14)
     push(X,Y,X1,Y1,4.276-3.071*v,3.996-3.191*v)
     if(i)for(let side of [-1,1]){
       if(rnd()<.175)continue
       let a=X+(X1-X)*(.086+rnd()*.617),b=Y+vary(9)
       let length=(253-108*v)*(i===1?.716:1)*(.688+.381*rnd())
       if(side*(a-288)>0)length*=.784
       let tip=a+length*side,to=b+Math.min(530-b,length*(.334+rnd()*.728))
       for(let t=1;t<=4;t++){
          const g=t/4
          const xx=X+g*(tip-X)+vary(13),yy=Y+(to-Y)*g+vary(21)
          push(a,b,xx,yy,1.683-g*.813,1.416-g*1.089)
          const dir=Math.atan2(yy-b,xx-a)
          for(let j=0;j<2;j++){
             let f=(j+rnd()*.715)*.5
             sprigs.push([a+(xx-a)*f,b+(yy-b)*f,dir+(j?1:-1)*(.547+rnd()*.716),38+rnd()*34,v])
          }
          if(t===4)sprigs.push([xx,yy,dir+vary(.611),37+32*rnd(),v])
          a=xx;b=yy
       }
     }
     X=X1;Y=Y1
   }
   for(let j=0;j<8;j++)sprigs.push([X+vary(45),Y+vary(29),PI/2+vary(2.217),39+rnd()*41,1])
   for(let [x,y,th,L,t]of sprigs){
      const w=L*(.141+.193*rnd())
      const tilt=vary(w*.66)
      const tint=.49+(.207+.308*rnd())*t+rnd()*.19
      const warm=.918+.196*rnd()
      const shape=(s,edge=false)=>{
        const d=s*L
        return tilt*s*s+edge*sin(Math.PI*s)**.786*(.774+.158*sin(s*6.24))*(1+(k===3?.184:.056)*sin(s*30.51))*w
      }
      q.save();q.translate(x,y);q.rotate(th)
      push(0,0,L*.166,0,.847,.626)
      q.translate(L*.135,0)
      for(let side of [1,-1]){
         q.beginPath();q.moveTo(0,0)
         for(let n=1;n<=18;n++)q.lineTo(L*n/18,shape(n/18,side))
         q.quadraticCurveTo(L*.49,tilt*.061,0,0)
         q.closePath()
         let fill=q.createLinearGradient(.117*L,-w,L*.634,0)
         fill.addColorStop(0,color(tint*(side<0?.688:.911),warm))
         fill.addColorStop(.64,color(tint*(side<0?.813:1.14),warm))
         fill.addColorStop(1,color(tint*(side<0?.937:1.035),warm))
         q.fillStyle=fill;q.fill()
         q.strokeStyle='rgba(209,211,186,.32)';q.lineWidth=.571
         for(let i=1;i<5;i++){
           const s=i*.137
           q.beginPath();q.moveTo(L*s,shape(s));q.lineTo(L*(s+.143),shape(s+.143,side*.871));q.stroke()
         }
      }
      q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(.43*L,tilt*.121,.88*L,tilt*.706)
      q.lineWidth=.907;q.strokeStyle='rgba(207,211,184,.53)';q.stroke()
      q.restore()
   }
   q.restore()
 }
 const texture=new T.CanvasTexture(c)
 texture.anisotropy=4
 return texture
}
function leaves(){
 const m=new T.MeshLambertMaterial({map:twigSheet(),side:T.DoubleSide,alphaTest:.304,alphaToCoverage:true})
 m.onBeforeCompile=s=>{
   s.uniforms.windClock=windClock
   s.uniforms.evening=dayWindow
   s.uniforms.skyDir=solarAxis
   const shared='varying vec3 twigTone;varying float tip;\n'
   s.vertexShader=shared+'uniform float windClock;attribute vec2 terminal;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 here=instanceMatrix[3].xyz;
    float sw=sin(windClock*1.613+here.x*.616+here.z*.261);
    float flutter=sin(.947*here.z+terminal.y*2.13+windClock*4.713+sw);
    tip=terminal.x;
    float amplitude=tip*tip*.021+tip*.0087;
    transformed.x+=amplitude*(sw+.339*flutter);
    transformed.y+=amplitude*(.677*flutter+.418*sin(here.x+sw*3.76+windClock));
    transformed.z+=.021*sin(windClock*1.731+sw-.58*here.z)*tip;
    float sunward=normalize(mat3(instanceMatrix)*(position+vec3(.004))).y;
    twigTone=mix(vec3(.654,.725,.741),vec3(1.318,1.289,1.138),tip);
    twigTone*=.962+.229*sunward+.181*cos(here.x+here.z*5.+terminal.y*3.17);
   `)
   s.fragmentShader=shared+'uniform float evening; uniform vec3 skyDir;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     diffuseColor.a*=1.+smoothstep(28.,154.,vViewPosition.z)*.681;
   `).replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     normal=normalize(normal*.488+viewMatrix[1].xyz*.874);
   `).replace('#include <opaque_fragment>',`
     vec3 eye=normalize(vViewPosition);
     vec3 sunbeams=(viewMatrix*vec4(skyDir,0.)).xyz;
     float through=pow(max(.0,dot(-eye,sunbeams)),6.);
     float light=(.72+.458*tip+.61*through)*(.169-.156*evening);
     vec3 transmitted=vec3(1.13,1.161,.735)*diffuseColor.rgb*light;
     outgoingLight=(outgoingLight*.957+transmitted)*twigTone;
     #include <opaque_fragment>`)
 }
 return m
}
