// Plank walls, shaped gable ends and brick street fronts. In October
// 1748 Kalm saw timber buildings which only showed brick to the street.
// The proportions, individual addresses and condition here are imagined.
const wallTiles=new Map(),wallSheets=[],wallProfiles=[],glassSites=[]
const paneCols=42,paneRows=51
function registerPane(s,axis=false,clear=false){
 const item=groups.get(clear?clearBox:paneBox).at(-1)
 const p=item[0].elements,k=glassSites.length/6
 if(k>=paneCols*paneRows)throw Error('Window atlas is full')
 item[1].setRGB((k%paneCols+.5)/paneCols,(Math.floor(k/paneCols)+.5)/paneRows,.5)
 glassSites.push(p[12],p[13],p[14],axis?s:0,0,axis?0:s)
}
const claddingSpan=66
function frameHouse(b,finish,wallCol,run,rise,bands){
 const {u,v,w,d,y,H,front,key,style}=b
 b.sleepWindow=(u===196&&v===90)
 const hold=seed
 seed=Math.imul(36491*u,7187)^Math.imul(1889*v,63781)
 const half=w*.5,side=d*.5
 const barn=style==='barn'||style==='shed',large=style==='church'||style==='barracks'
 if(barn)finish='boards'
 if(!large&&!key&&!b.lease&&(finish==='stone'||finish==='plaster'))finish=rand()<.56?'wood':'brick'
 const allBrick=finish==='brick'&&(key==='tavern'||key==='book'||!key&&rand()<.156)
 const flemish=allBrick||rand()<.61
 const pigment=pick([0xae6348,0xab644b,0xbb7048,0x974f35,0x944732,0x934f39])
 const oldHouse=!large&&!barn&&(!key||key==='tailor'||key==='potter')&&rand()<.27
 const back=finish==='brick'&&!allBrick?'wood':finish
 const pale=finish==='brick'&&!allBrick?pick([0xd1bea3,0xb0af9e,0xb4a898,0xd8c8ab,0xd0c6a9]):wallCol
 const boardH=.14+rand()*.062
 const shakes=oldHouse&&rand()<.57
 b.siding={finish,pigment,back,allBrick,flemish,oldHouse}
 // The offline bounce bake and lamp depth pass use full-height hulls.
 function hull(kind,X,Y,Z,sx,sy,sz){
   const id=kind==='brick'?2:kind==='stone'?3:kind==='plaster'?5:1
   const tone=new T.Color(id===2?pigment:id===3?0xb89377:pale).multiplyScalar(1.48)
   wallProfiles.push({id,tone,X,Y,Z,sx,sy,sz})
 }
 hull(back,u,y+H*.5,v,w,H,d)
 if(back!==finish)hull(finish,u,y+H*.5,v+front*side,w,H,.285)
 for(let [a,c,e,f] of bands){
   const diff=(f-e)*rise,n=Math.ceil(diff/.3)
   for(let i=0;i<n;i++)hull(back,u,y+H+e*rise+diff*(i+.5)/n,v,w,diff/n,Math.min(d,2*run*(1-a-(c-a)*(i+.5)/n)))
 }
 for(const axis of [0,1])for(const s of [-1,1]){
   const len=axis?side:half
   const face=!axis&&s===front,kind=face?finish:back
   const tone=kind==='brick'?pigment:kind==='stone'?0xbe9983:face?wallCol:pale
   const tileX=Math.floor(u/claddingSpan),tileZ=Math.floor(v/claddingSpan)
   const ox=axis?u+s*half:u,oz=axis?v:v+s*side
   // Local horizontal points to the right as seen from the street.
   const right=axis?0:s,across=axis?-s:0,nx=-across,nz=right
   const orientation={ox,oz,right,across,nx,nz,len,y,H,max:H+(axis?rise:0)}
   wallSheets.push(orientation)
   const variation=rand()*9,styleKey=flemish?1:0
   const col=new T.Color(tone).multiplyScalar(kind==='brick'?1.23:kind==='stone'?1.48:kind==='plaster'?1.72:barn?2.28:2.61)
   function geom(material){
     const id=tileX+':'+tileZ+':'+material
     if(!wallTiles.has(id))wallTiles.set(id,{tileX,tileZ,material,pos:[],uv:[],shade:[],profile:[],ids:[],color:[]})
     return wallTiles.get(id)
   }
   const base=geom(kind)
   const cap=axis?H+rise:H
   function limit(h){
     if(!axis||h<=H)return len
     const a=(h-H)/rise
     for(const [start,end,p,q] of bands)if(a<=q)return Math.min(len,Math.max(.0001,run*(1-start-(end-start)*(a-p)/(q-p))))
     return .0001
   }
   function topAt(x){
     if(!axis)return H
     const a=1-abs(x)/run
     for(const [start,end,p,q] of bands)if(a<=end)return H+rise*(p+(q-p)*(a-start)/(end-start))
     return H+rise
   }
   const coord=rand()*5
   function strip(data,h0,h1,y0,y1,toneA,toneB,offset0,offset1,scale,shift=0,constant=0){
     // Keep texture coordinates and light-map addresses continuous around
     // both the open kitchen sash and the moving door of the public house.
     const door=face&&(key==='tavern'||b.frontGlass)
     const hatch=face&&b.upper
     const opening=hatch||door||axis&&s===1&&b.sleepWindow
     const lo=hatch?hatch.height*.491:door?0:.915
     const hi=hatch?hatch.height:door?2.26:2.361
     const clear=hatch?hatch.width*.5:door?.663:.461
     const display=face&&b.frontGlass
     if(opening||display){
       const heights=[]
       if(opening)heights.push(lo,hi)
       if(display)heights.push(.871,2.348)
       for(let h of heights){
         if(h0>=h||h>=h1)continue
         const t=(h-h0)/(h1-h0),m=y0+(y1-y0)*t,k=toneA+(toneB-toneA)*t,f=offset0+(offset1-offset0)*t
         strip(data,h0,h,y0,m,toneA,k,offset0,f,scale,shift,constant)
         strip(data,h,h1,m,y1,k,toneB,f,offset1,scale,shift,constant)
         return
       }
     }
     const endA=limit(h0),endB=limit(h1)
     function point(x,h,t,off,tone,k){
       data.pos.push(ox+right*x+nx*t,y+h,oz+across*x+nz*t)
       data.uv.push(x*scale+variation+shift,off)
       data.profile.push(x+len,h,coord,constant)
       data.shade.push(wallSheets.length-1,x+len,h)
       const edge=clamp((topAt(x)-h)*1.16)
       let shade=(.855+.145*edge)*k
       data.color.push(col.r*tone*shade,col.g*tone*shade,col.b*tone*shade)
     }
     function quad(a,b,c,d){
       const i=data.pos.length/3
       point(a,h0,y0,offset0,toneA,1);point(b,h0,y0,offset0,toneA,1)
       point(c,h1,y1,offset1,toneB,1);point(d,h1,y1,offset1,toneB,1)
       data.ids.push(i,i+1,i+2,i,i+2,i+3)
     }
     const doorGap=opening&&h0>=lo&&h1<=hi
     if(display&&h0>=.871&&h1<=2.348){
        let start=-endA
        for(let centre of display){
           if(start<0&&centre>0&&doorGap){quad(start,-clear,-clear,start);start=clear}
           quad(start,centre-.471,centre-.471,start)
           start=centre+.471
        }
        quad(start,endA,endB,start)
     }else if(doorGap){
        quad(-endA,-clear,-clear,-endB)
        quad(clear,endA,endB,clear)
     }else quad(-endA,endA,endB,-endB)
   }
   const lift=axis?H+.36*(rise*bands[0][3])/(run*bands[0][1]):H
   const edges=[0,H]
   if(axis)edges.push(lift,...bands.map(a=>H+a[3]*rise))
   if(kind==='wood'){
     const top=shakes&&axis?H:cap
     let level=.17
     // A sloped face and a turned lip on each course. Vary the cut
     // between boards. Specular highlights can catch the actual edges.
     while(level<top-.0001){
        const h1=Math.min(top,level+boardH+j(.009))
        const sheet=Math.floor(rand()*12)
        const shift=rand(),lum=.963+j(.153),lip=.021+j(.004)
        const bottom=(sheet+.1333)/13,high=(sheet+.866)/13
        const t=Math.min(h1,level+.005)
        if(t>level)strip(base,level,t,.002,lip,lum*.4,lum*.92,bottom,bottom+.003,.335,shift,-1)
        if(h1>t){
          let a=t
          for(let h of [...edges,h1])if(h>a&&h<=h1){
             const f=(a-t)/(h1-t),g=(h-t)/(h1-t)
             const slant=t=>lip+(.002-lip)*t
             strip(base,a,h,slant(f),slant(g),lum*(1.03-.235*f),lum*(1.03-.235*g),bottom+(high-bottom)*f,bottom+(high-bottom)*g,.335,shift,level)
             a=h
          }
        }
        level=h1
     }
     if(axis&&shakes){
       const end=geom('endShakes')
       for(let i=2;i<edges.length;i++)strip(end,edges[i-1],edges[i],.007,.007,.99,.99,edges[i-1]-H,edges[i]-H,1,0,H)
     }
   }else{
     const scale=kind==='plaster'?.262:kind==='brick'?.678:kind==='boards'?.352:.435
     for(let i=1;i<edges.length;i++){
        const a=edges[i-1],c=edges[i]
        strip(base,a,c,.002,.002,1,1,a*scale+coord,c*scale+coord,scale,0,styleKey)
     }
   }
 }
 seed=hold
}


// SDF of a handmade brick. A course can be all stretchers or alternate
// headers and stretchers. Mortar edges, thickness and firing vary per unit.
const clayPattern=`
  vec2 bed=plank.xy;
  float jagged=texture2D(map,vMapUv*2.781).g;
  float detail=texture2D(map,vMapUv*.391).r;
  float rough=sampled.g*.665+sampled.r*.335;
  bed+=vec2(.49*plank.z,.0);
  bed+=vec2(.002,.0017)*sin(bed.yx*vec2(10.,3.8)+1.41*plank.z);
  bed+=vec2(.0131*(jagged-.5),.0117*(rough-.47));
  float bond=plank.w,course=.069+fract(plank.z)*.006;
  float y=floor(bed.y/course);
  float stagger=mod(y,2.)*.5;
  float span=mix(.225,.3375,bond);
  float lane=bed.x+.00181*sin(y*421.1)+span*stagger;
  float x=floor(lane/span);
  float left=lane-span*x;
  float dark=bond*step(.225,left);
  vec2 q=vec2(left-.225*dark,mod(bed.y,course));
  vec2 dims=vec2(.225-dark*.1125,course);
  vec2 key=vec2(x*2.+dark,y)+891.07*plank.z;
  float salt=planHash(key),heat=planHash(key.yx-233.57);
  float glaze=dark*step(.58,salt);
  q.x+=.0023*(heat-.5); q.y+=(.0037*salt-.00185)*q.x/.171;
  vec2 joints=min(q,dims-q);
  float chip=length(max(vec2(0.),.0116-joints));
  float erode=.0028*(rough-.5)+.0027*(jagged-.5)+.0016*(heat-.5);
  float dist=.0116-chip+erode;
  float pixel=clamp(lineSpread,.0008,.025);
  float red=smoothstep(.0038-pixel*.59,.007+pixel*.59,dist);
  float seam=1.-smoothstep(.0,.007+pixel*.8,abs(dist-.0057));
  vec3 fire=mix(vec3(.634,.708,.822),vec3(1.35,1.28,1.05),heat);
  fire*=vec3(.88,.83,.73)+salt*vec3(.209,.314,.496);
  vec3 clay=diffuseColor.rgb*mix(fire,vec3(.216,.459,.658),.843*glaze);
  clay*=.484+.692*rough+.27*jagged+.144*detail;
  vec3 lime=vec3(.365,.295,.21)*(.35+.827*rough+.334*jagged);
  float close=1.-smoothstep(.009,.043,lineSpread);
  vec3 laid=mix(lime,clay,red);
  vec3 block=mix(diffuseColor.rgb*.893,vec3(.36,.302,.233),.162);
  diffuseColor.rgb=mix(block*(.759+.406*detail),laid,close);
  diffuseColor.rgb*=1.-.326*seam*close;
  float relief=.0041*smoothstep(.003,.0098,dist)+.0016*rough+.0016*red*salt;
`
const millPattern=`
  float board=plank.y-plank.w;
  float x=plank.x+plank.z;
  float row=planHash(vec2(plank.z,plank.w));
  float cut=3.207+.412*planHash(vec2(plank.w,1.));
  float j=mod(x+cut*row,cut);
  float nailX=abs(fract(x/.498)-.5)*.498;
  float butt=min(j,cut-j);
  nailX=min(nailX,abs(butt-.024));
  float nail=length(vec2(nailX,board-.033));
  float stain=length(vec2(nailX*2.43,board-.026));
  float close=1.-smoothstep(.006,.029,lineSpread);
  float paint=planHash(vec2(floor((x+cut*row)/cut),plank.w));
  float grain=dot(sampled.rgb,vec3(.47,.42,.11));
  vec3 timber=mix(sampled,vec3(grain),.771)*1.23;
  diffuseColor.rgb*=timber*(.812+.286*paint);
  diffuseColor.rgb*=1.-close*(.438*(1.-smoothstep(.0006,.004+lineSpread*.38,butt))+.68*(1.-smoothstep(.002,.006,nail))+.15*(1.-smoothstep(.001,.032,stain)));
  float relief=-.001*(1.-smoothstep(.001,.004,butt));
`
const shakePattern=`
  vec2 q=vec2(plank.x+plank.z,plank.y-plank.w);
  float row=floor(q.y/.247),rise=mod(q.y,.247),width=.142;
  float fx=q.x+width*.5*mod(row,2.);
  float unit=floor(fx/width);
  float a=planHash(vec2(unit,row));
  float u=mod(fx,width)-width*.5;
  float gap=width*.5-abs(u);
  float roundEnd=rise+sqrt(max(.0,.071*.071-u*u))-.072;
  vec3 rough=texture2D(map,vec2(q.x*.371,q.y*.354)).rgb;
  float cut=min(roundEnd,gap-.0012);
  float f=smoothstep(-.002-lineSpread,.003+lineSpread,cut);
  float t=(.59+.48*a)*(.63+rough.r);
  diffuseColor.rgb*=rough*mix(.582,t,f)*(1.-.31*rise/.247);
  float relief=.004*f;
`
function streetMaterial(type){
 const mapName={wood:'weathered_brown_planks',stone:'rustic_stone_wall',brick:'rock_face_03',plaster:'worn_plaster_wall',boards:'old_planks_02',endShakes:'weathered_planks'}[type]
 const mat=surface(mapName)
 mat.vertexColors=true
 mat.normalScale.setScalar({wood:.335,stone:.721,brick:.383,plaster:.535,endShakes:.364,boards:.729}[type])
 const pattern=type==='brick'?clayPattern:type==='wood'?millPattern:type==='endShakes'?shakePattern:'diffuseColor.rgb*=sampled;'
 const slope=type==='brick'||type==='endShakes'||type==='wood'
 const shadow=TEXTURES.eaves?texture('eaves'):null
 const hasShade=!!shadow
 mat.customProgramCacheKey=()=>'wall:'+type
 mat.onBeforeCompile=s=>{
   const vary='varying vec4 plank; varying vec2 eave;\n'
   s.vertexShader=vary+'attribute vec4 siding;attribute vec2 coverUV;\n'+s.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     plank=siding;
     eave=coverUV;
   `)
   if(hasShade)s.uniforms.arcade={value:shadow}
   s.fragmentShader=vary+`
     uniform sampler2D arcade;
     float planHash(vec2 p){
       vec3 h=fract(p.xyx*vec3(.1031,.1013,.1109));
       h+=dot(h,h.yzx+33.33);
       return fract((h.x+h.y)*h.z);
     }
   `+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 sampled=texture2D(map,vMapUv).rgb;
      float lineSpread=max(.0001,max(fwidth(plank.x),fwidth(plank.y)));
      ${pattern}
      float height=plank.y+.182*(sampled.r-.43);
      diffuseColor.rgb*=mix(vec3(.575,.584,.512),vec3(1.),smoothstep(.19,.725,height));
      ${hasShade?`
        vec3 shade=texture2D(arcade,eave).rgb;
        float run=(shade.g+.86*shade.b)*smoothstep(.11,.57,sampled.g);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.522,.533,.399),clamp(run,0.,1.));
        diffuseColor.rgb*=mix(.265,1.,shade.r);
      `:''}
   `)
   if(slope)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 l=dFdx(-vViewPosition),r=dFdy(-vViewPosition);
      vec3 n=cross(r,normal),s1=cross(normal,l);
      float area=dot(l,n);
      vec3 grad=dFdx(relief)*n+dFdy(relief)*s1;
      normal=normalize(abs(area)*normal-sign(area)*grad*(1.-smoothstep(.006,.019,lineSpread)));
    `)
 }
 return mat
}
const contactGrid=4096,contactScale=20,contactPad=4
function assembleWalls(){
 let tx=0,ty=0,next=0
 const surfaces=new Map()
 const order=wallSheets.slice().sort((a,b)=>b.max-a.max)
 for(const panel of order){
   const w=Math.ceil(panel.len*2*contactScale)+2*contactPad,h=Math.ceil(panel.max*contactScale)+2*contactPad
   if(tx+w>contactGrid){ty=next;tx=0}
   panel.ax=tx+contactPad
   panel.ay=ty+contactPad
   next=Math.max(next,ty+h)
   tx+=w
 }
 if(next>contactGrid)throw Error('Increase size of wall atlas')
 for(const {tileX,tileZ,material,pos,uv,color,ids,profile,shade} of wallTiles.values()){
   if(!ids.length)continue
   if(!surfaces.has(material))surfaces.set(material,streetMaterial(material))
   const g=new T.BufferGeometry()
   const ambient=new Float32Array(pos.length/3*2)
   for(let k=0,n=0;k<shade.length;k+=3){
     const panel=wallSheets[shade[k]]
     ambient[n++]=(panel.ax+shade[k+1]*contactScale)/contactGrid
     ambient[n++]=1-(panel.ay+shade[k+2]*contactScale)/contactGrid
   }
   const attr=(name,data,dim)=>g.setAttribute(name,new T.Float32BufferAttribute(data,dim))
   attr('position',pos,3);attr('color',color,3);attr('uv',uv,2);attr('siding',profile,4);attr('coverUV',ambient,2)
   g.setIndex(ids)
   g.computeVertexNormals()
   g.computeBoundingSphere()
   const o=mesh(g,surfaces.get(material))
   o.castShadow=o.receiveShadow=true
   o.matrixAutoUpdate=false
   const u=(tileX+.5)*claddingSpan,v=(tileZ+.5)*claddingSpan
   sceneryTiles.push({o,u,v,r:194+claddingSpan*.79,facade:true})
 }
 wallTiles.clear()
}

