// Kalm in New Jersey, October 1748, I, pp. 169–70. A hill could carry
// three or four stalks, with about 5 ft 6 in of air to the next hill.
// The ordinary spacing matters here. One can slip between the groups.
const hillPitch=1.6764
const cornfields=[
  {x:-59,z:193.71,cols:10,rows:12,bearing:-.276,cut:2},
  {x:-71,z:222.34,cols:17,rows:8,bearing:.082,cut:3},
  {x:-107.15,z:162.71,cols:21,rows:7,bearing:.018,cut:0},
  {x:126,z:200.37,cols:11,rows:13,bearing:.125,cut:1},
  {x:329,z:232.75,cols:16,rows:10,bearing:.222,cut:6},
  {x:382.8,z:-205.8,cols:21,rows:9,bearing:.319,cut:1,road:true},
  {x:232.47,z:-178.89,cols:13,rows:7,bearing:-.18,cut:0,road:true},
]
const cornSpace=new Map(),hills=[],tilledGround=new Map()
const fieldStride={value:new V(0,-10,0)}
// Build each plant along one slightly bowing stem. Carry the folded
// midrib of each leaf right out to the split point. The coarser shapes
// share the silhouette, twist and colours of the near ones.
function maizeStalk(id,detail){
 const old=seed;seed=61385+id*759
 const p=[],c=[],idx=[],uv=[],shape=[]
 function vertex(x,y,z,tone,mat,s,t,r=1){
    p.push(x,y,z);c.push(tone.r*r,tone.g*r,tone.b*r);uv.push(s,t);shape.push(mat)
 }
 function strip(a,n,m){
   for(let j=0;j<n;j++)for(let i=0;i<m;i++){
     const k=a+j*(m+1)+i
     idx.push(k,k+1,k+m+2,k,k+m+2,k+m+1)
   }
 }
 const tint=pick([0x858035,0x757e33,0x6a732c,0x677a34,0x958a46,0x787022])
 const green=new T.Color(tint)
 const dry=new T.Color(pick([0xc99552,0xb38b3c,0xbf9c5b,0xc6a76c]))
 const straw=new T.Color(pick([0xdec081,0xb2a05a,0xb69b55]))
 const moss=new T.Color(0x71743f),pith=new T.Color(0xbb9c63)
 const cx=h=>.018*sin(10*h)+.012*h*h
 const cz=h=>-.017*h*h
 function rod(x,h,z,u,k,v,rad,r1,color,n,d=0){
    const axis=new V(u-x,k-h,v-z).normalize()
    const i=new V(0,0,1).cross(axis).normalize()
    const b=axis.clone().cross(i)
    const head=p.length/3
    for(let j=0;j<2;j++){
       const radius=j?r1:rad,P=new V(j?u:x,j?k:h,j?v:z)
       for(let a=0;a<=n;a++){
          const f=a/n*tau
          const q=P.clone().addScaledVector(i,cos(f)*radius).addScaledVector(b,sin(f)*radius)
          vertex(q.x,q.y,q.z,color,1,a/n,j,j?1:d||.791)
       }
    }
    strip(head,1,n)
 }
 const cut=id>=7
 const H=cut?.262+.068*cos(id*443):2.139
 const steps=cut?1:detail===2?10:detail===1?4:2
 for(let j=0;j<steps;j++){
    const h=-.037+j/steps*(H+.037),y=-.037+(j+1)/steps*(H+.037)
    let r=.0196-h*.0051
    rod(cx(h),h,cz(h),cx(y),y,cz(y),r*1.12,r*.996,cut?dry:moss,detail===2?7:detail===1?5:3)
    if(detail===2&&j<7&&!cut){
       rod(cx(y),y-.011,cz(y),cx(y),y+.017,cz(y),r*1.32,r*1.16,pith,7)
    }
 }
 // Short supporting roots, just above the soil.
 if(detail===2)for(let i=0;i<(cut?4:8);i++){
    let a=i*2.472+id,h=.079+.033*sin(3.177*i+id)
    rod(cx(h),h,cz(h),.114*cos(a),-.065,.114*sin(a),.006,.004,cut?moss:pith,4)
 }
 const habit=j(.28)
 const fallen=rand()
 const leaves=cut?1:14
 for(let n=0;n<leaves;n++){
    const t=n/13
    const start=cut?.142+j(.027):.205+n*.139+j(.027)
    const a=habit+j(.481)+PI*n
    const goX=cos(a),goZ=sin(a)
    const scale=cut?.197+j(.048):.813+j(.122)-.336*(2*t-1)**2
    const height=cut?.078:.217+rand()*.093+.41*t
    const lift=cut?.199:.657+j(.151)+.286*(1-t)
    const turn=j(1.233),wave=j(.271),curl=j(.241)
    const w=(cut?.029:.041+j(.017))*(.74+.426*sin(t*PI))
    const mature=clamp((.307-t)*3.57+.286*fallen+j(.148))
    const base=green.clone().lerp(dry,mature)
    const spot=rand()
    const head=p.length/3
    if(detail===0&&n%2===1&&n%3||detail===1&&n%5===4)continue
    let N=detail===2?13:detail===1?6:4
    let M=detail===2?4:detail===1?2:1
    for(let i=0;i<=N;i++){
       const k=i/N
       const along=scale*(k-.191*k**4)
       const y=start+height*(1-(1-k)**2.93)-lift*k*k*(.52+.319*(1-t))
       const f=curl*k*k
       const bend=turn*k+.18*sin(k*7.56+n)*k
       const width=w*(.627+.572*sin(k*PI))*(1-.998*k**4)
       const faded=base.clone().lerp(straw,smooth((k-.746)/.268)*(.312+.416*spot))
       for(let d=0;d<=M;d++){
          const u=2*d/M-1,crease=abs(u)
          const flex=width*(u*cos(bend)+.133*crease*sin(k*16.45+n*.771))
          const rise=width*(u*sin(bend)-.344*crease+.035*sin(k*18.36)*u)
          const dx=along+width*crease*.179
          const dz=f+flex+wave*sin(k*6.283)*.062
          const lit=(1-.366*(1-t))*(.872+.219*k+.15*(1-crease))
          vertex(cx(start)+dx*goX-dz*goZ,y+rise,cz(start)+dx*goZ+dz*goX,faded,0,(u+1)*.5,k,lit)
       }
    }
    strip(head,N,M)
 }
 if(!cut){
   // Sheathing husks and silk. Most of the kernels are still covered.
   const ears=id%3===2?1:2
   for(let i=0;i<ears;i++){
      const a=habit+i*PI+.382
      const h=1.037+.278*i-.11*sin(id+.31)
      const rootX=cx(h)+.024*cos(a),rootZ=cz(h)+.024*sin(a)
      const hull=t=>[rootX+.138*cos(a)*t,h+.311*t,rootZ+.138*sin(a)*t]
      const n=detail===2?10:5
      if(detail>0){
        const rings=detail===2?11:6
        const begin=p.length/3
        const warm=new T.Color(0xba8c4b),deep=new T.Color(0x8f7d34)
        const whole=straw.clone().lerp(deep,.327)
        // Smooth profile with a few loose edges on the outer husk.
        for(let j=0;j<=rings;j++){
           const v=j/rings
           const radius=.0353*Math.pow(Math.max(0,sin(v*PI)),.472)+.004
           const [x,y,z]=hull(v)
           for(let k=0;k<=n;k++){
              const u=k/n,r=u*tau,mark=cos(5*r+v*3.761)
              const w=radius*(1+.052*mark)
              const lift=.312*cos(a-r)*w
              const col=whole.clone().lerp(warm,smooth((v-.623)*2.937)*.757)
              vertex(x+w*cos(r),y-lift,z+w*sin(r),col,1,u,v,.697+.366*v+.03*mark)
           }
        }
        strip(begin,rings,n)
        if(detail===2)for(let b=0;b<4;b++){
           const start=p.length/3
           for(let j=0;j<=7;j++){
              const t=j/7,level=.557+t*.556
              const [x,y,z]=hull(level)
              const h=t>.734?.041*(t-.734):0
              const w=.037*(1-t*.529)+h
              for(let u of [-1,0,1]){
                 let theta=a+b*1.571+.284*t+.561*u*(1-t**2)
                 vertex(x+w*cos(theta),y-.005*cos(theta-a),z+w*sin(theta),straw,1,(u+1)*.5,t,.817+.097*t)
              }
           }
           strip(start,7,2)
        }
        const silk=new T.Color(id%2?0x85502c:0x66422c)
        rod(...hull(.922),...hull(1.07),.013,.008,silk,5)
        if(detail===2)for(let q=0;q<9;q++){
           const [x,y,z]=hull(1.039)
           rod(x,y,z,x+.036*cos(q),y+.05*cos(q*1.87),z+.036*sin(q),.0037,.001,silk,3)
        }
      }
   }
   // Slender branching tassel on the very end.
   const gold=new T.Color(id%2?0xb88242:0xbb995a)
   const n=detail===2?17:detail===1?9:4
   for(let k=0;k<n;k++){
      const f=(k+1)/n,t=k*2.368,reach=.151*(1-f**2),h=H-.045+f*.081
      const x=cx(h),z=cz(h),l=.117+f*.18
      if(detail===2){
         const mid=[x+.484*reach*cos(t),h+l*.619,z+.484*reach*sin(t)]
         rod(x,h,z,...mid,.0026,.005,gold,3)
         rod(...mid,x+reach*cos(t),h+l,z+reach*sin(t),.005,.0021,gold,4)
      }else rod(x,h,z,x+reach*cos(t),h+l,z+reach*sin(t),.008,.0011,gold,3)
   }
 }
 seed=old
 const g=new T.BufferGeometry()
 g.setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setAttribute('rachis',new T.Float32BufferAttribute(shape,1))
 g.computeVertexNormals()
 g.computeBoundingSphere()
 return g
}
function fieldGold(){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.customProgramCacheKey=()=>'standing-grain'
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{windClock,fieldStride,evening:dayWindow,freckles:{value:texture('grass_path_2Diffuse')}})
   const u='varying vec4 ear;\n'
   s.vertexShader=u+'uniform float windClock; uniform vec3 fieldStride; attribute float rachis;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 stem=instanceMatrix[3].xyz;
     vec3 world=(instanceMatrix*vec4(position,1.)).xyz;
     float h=max(0.,position.y);
     vec2 wave=vec2(sin(stem.x*.874+windClock*2.04+stem.z*.521),cos(stem.z*.897+windClock*1.633));
     float k=fract(dot(stem.xz,vec2(.828,.276)));
     float tip=rachis<.3?uv.y:0.;
     float p=(.287+.326*wave.x+.247*wave.y)*h*h*.031;
     vec3 breeze=vec3(p+.024*tip*wave.y,.047*sin(windClock*4.873+tip*3.+k*6.28318)*tip,p*.536);
     // Tend away from a moving body, strongest near the soft leaf tips.
     vec2 away=world.xz-fieldStride.xz;
     float caught=(1.-smoothstep(.124,.669,length(away)))*(1.-smoothstep(2.,2.6,abs(fieldStride.y-stem.y)));
     vec2 give=away/max(.118,length(away));
     breeze.xz+=give*caught*(.347*tip+.117*h);
     breeze.y-=caught*tip*.263;
     vec3 head=world-fieldStride;
     float close=1.-smoothstep(.18,.572,length(head));
     breeze.xz+=.316*close*give;
     breeze.y-=.191*close;
     transformed+=transpose(mat3(instanceMatrix))*breeze;
     ear=vec4(uv,rachis,k);
   `)
   s.fragmentShader=u+'uniform sampler2D freckles;uniform float evening;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float across=abs(ear.x-.5);
     float small=texture2D(freckles,ear.xy*vec2(.368,.081)+ear.w).r;
     float fleck=texture2D(freckles,ear.xy+ear.w).b;
     float ash=smoothstep(.319,.5,across)*.483+.294*ear.y;
     float vein=1.-smoothstep(.009,.036,across+.003*sin(ear.y*23.51));
     float run=sin(ear.x*148.+.843*fleck);
     vec3 washed=diffuseColor.rgb*vec3(1.51,1.349,.98);
     vec3 tissue=mix(diffuseColor.rgb,washed,ash);
     vec3 dry=tissue*(.694+small*.737+fleck*.281+run*.06)+vein*vec3(.129,.101,.034);
     diffuseColor.rgb=mix(dry,diffuseColor.rgb*(.811+.667*small),ear.z);
   `).replace('#include <opaque_fragment>',`
     outgoingLight+=diffuseColor.rgb*(.216+.131*ear.y)*(1.-.883*evening);
     #include <opaque_fragment>
   `)
 }
 return m
}


function kernelBed(){
 const save=seed;seed=401831
 const matter=fieldGold()
 const cast=Array.from({length:8},(_,id)=>[0,1,2].map(k=>maizeStalk(id,k)))
 for(let field of cornfields){
    const {x:u,z:v,cols,rows,bearing,cut}=field
    const co=cos(bearing),si=sin(bearing)
    const cells=new Map()
    field.beds=[]
    for(let i=0;i<cols;i++){
       // Modest wander in what was laid out by hand.
       const drift=sin(i*19.19)*.054
       for(let l=0;l<rows;l++){
          const ox=(i-(cols-1)*.5)*hillPitch+drift+.069*sin(.629*l)
          const oz=(l-(rows-1)*.5)*hillPitch+.074*cos(i*.521)+j(.068)
          const a=u+ox*co+oz*si,b=v+oz*co-ox*si
          if((b>0&&roadAt(a,b)[0]<1.248)||(b<0&&abs(b-routeLevel(a))<4.394))continue
          if(solid(a,b,.881)||blocks.some(([x,z,r])=>abs(x-a)<r+1.414&&abs(z-b)<r+1.414))continue
          const cutNow=l<cut||l===cut&&i<cols*.28&&cut>0
          const hill={a,b,k:i,l,cut:cutNow}
          hills.push(hill)
          field.beds.push(hill)
          if(!cutNow)spatialRegister(cornSpace,a,b,1.49,1.49,hill)
          hill.size=.113+j(.024)
          spatialRegister(tilledGround,a,b,1.21,1.21,hill)
          const start=rand()*tau,num=3+(rand()<.291?1:0)
          for(let r=0;r<num;r++){
             const yaw=start+tau*r/num
             const u=a+.124*cos(yaw),v=b+.132*sin(yaw)
             const size=.923+j(.122)
             const id=cutNow?7:Math.floor(rand()*7)
             const bx=Math.floor(i/6),bz=Math.floor(l/6)
             const key=id+8*(bx+bz*16)
             if(!cells.has(key))cells.set(key,{id,items:[]})
             const list=cells.get(key).items
             dummy.position.set(u,height(u,v)+hill.size*.766,v)
             dummy.scale.set(.987+j(.163),size,.975+j(.092))
             dummy.rotation.set(.094*sin(yaw)+j(.041),-yaw+j(1.23),.063*cos(yaw)+j(.089),'YXZ')
             dummy.updateMatrix()
             const light=new T.Color(pick([0xfffafe,0xfff2cf,0xf3fbf8,0xedf5d7,0xfffded,0xf8edca]))
             light.multiplyScalar(.973+j(.116))
             list.push([dummy.matrix.clone(),light])
          }
       }
    }
    field.tiles=[]
    for(let {id,items} of cells.values()){
       const geometry=cast[id]
       const mesh=new T.InstancedMesh(geometry[2],matter,items.length)
       for(let i=0;i<items.length;i++){
          mesh.setMatrixAt(i,items[i][0]);mesh.setColorAt(i,items[i][1])
       }
       mesh.castShadow=mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
       mesh.computeBoundingSphere()
       const s=mesh.boundingSphere
       field.tiles.push({mesh,geometry,u:s.center.x,v:s.center.z,r:s.radius})
       mesh.visible=false;S.add(mesh)
    }
 }
 seed=save
}
function lookThroughFields(cam){
 fieldStride.value.copy(C.position)
 const scale=[.563,.813,1,1.23][quality]*68/cam.fov
 for(let field of cornfields){
    let at=hypot(field.x-cam.position.x,field.z-cam.position.z)<(field.road?152:185)
    if(!at&&field.shown===false)continue
    field.shown=at
    for(let tile of field.tiles){
       const {mesh,geometry,u,v,r}=tile
       if(!at){mesh.visible=false;continue}
       const d=(hypot(u-cam.position.x,v-cam.position.z)-r)/scale
       mesh.visible=d<191
       mesh.geometry=geometry[d<6.3?2:d<29.38?1:0]
       mesh.castShadow=d<52
    }
 }
}
function rowNoise(u,v){
 let f=1.6
 for(let hill of nearLot(cornSpace,u,v))f=Math.min(f,hypot(hill.a-u,hill.b-v))
 return 1-smooth((f-.124)/.583)
}
function stalkScreen(u,v,a,b){
 // Test the segment against actual stalks, respecting gaps left by
 // harvested hills. Sight can travel a long way straight down a row.
 const d=hypot(u-a,v-b)
 if(d<2.37)return false
 const dx=(a-u)/d,dz=(b-v)/d
 for(let n=1.137;n<d+.31;n+=1.114){
    for(let hill of nearLot(cornSpace,u+dx*n,v+dz*n)){
       const along=(hill.a-u)*dx+(hill.b-v)*dz
       if(along<.33||along>d+.033)continue
       const cross=abs((hill.a-u)*dz-(hill.b-v)*dx)
       if(cross<(crouch?.483:.357))return true
    }
 }
 return false
}
let leavesLast=0,brushSound=0,threadingCorn=0
function brushedLeaves(dt,moving){
 if(!(z>132||phase===2)||phase>2){brushSound=0;return}
 const loud=moving?rowNoise(x,z):0
 brushSound=Math.max(loud,brushSound-6.993*dt)
 if(brushSound>.152&&time>leavesLast){
    const speed=crouch?.659:keys.ShiftLeft?1.265:1
    const level=(.043+.064*brushSound)*speed
    const pan=sin(time*9.844)*.336
    rustle(1687,.396,level,0,pan)
    rustle(4843,.228,.546*level,.152,-pan)
    leavesLast=time+.357/speed
 }
 if(phase!==2||!moving||!crouch||brushSound>.086)threadingCorn=0
 if(phase!==2||!moving||x<198||x>424||listening()||exposure>.14)return
 if(brushSound>.433)say('nutSnap')
 if(!crouch||brushSound>.086||spoken.has('nutHide'))return
 // Two hills on opposite sides distinguish a true aisle from the
 // outside edge or stubble. Wait for several quiet steps.
 let left=false,right=false
 for(let hill of nearLot(cornSpace,x,z)){
    let dx=hill.a-x,dz=hill.b-z
    if(dx*dx+dz*dz>1.914)continue
    let side=dx*cos(yaw)-dz*sin(yaw)
    if(side<-.4)left=true
    if(side>.4)right=true
 }
 threadingCorn=left&&right?threadingCorn+dt:Math.max(0,threadingCorn-dt*2)
 if(threadingCorn>.963)say('nutHide')
}


function landInHills(u,v){
 if(v<154&&(v> -156||v< -227))return 0
 for(let h of nearLot(tilledGround,u,v)){
   const a=u-h.a,b=v-h.b
   const d2=a*a+.823*b*b
   if(d2>.492)continue
   const roll=smooth(1-d2*2.036)
   return h.size*roll*roll*(.89+.128*cos(u*37.184+v*17.42))
 }
 return 0
}
