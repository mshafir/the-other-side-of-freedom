// The colour under a hair comes from the same coordinates as the tip. The
// smooth short coat survives in the distance. Resolve guard hairs only up
// close, where an alert ear should break into light at the edge.
function readSkin(skin,scale=.01){
 const buf=payloadBytes(skin).buffer
 let offset=0
 return ()=>{
   const data=new DataView(buf,offset,8),nv=data.getUint32(0,true),nf=data.getUint32(4,true);offset+=8
   const p=new Int16Array(buf,offset,3*nv);offset+=6*nv
   const f=new Uint16Array(buf,offset,3*nf);offset+=6*nf
   const rgb=new Uint8Array(buf,offset,3*nv);offset+=nv*3+nv%2
   const c=new Float32Array(nv*3)
   const tone=new T.Color()
   for(let i=0;i<c.length;i+=3)tone.setRGB(rgb[i]/255,rgb[i+1]/255,rgb[i+2]/255,T.SRGBColorSpace).toArray(c,i)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,a=>a*scale),3))
   g.setAttribute('color',new T.BufferAttribute(c,3))
   g.setIndex(new T.BufferAttribute(f,1))
   g.computeVertexNormals();g.computeBoundingSphere()
   return g
 }
}
function growCoat(shape,kind,count,random){
 const {position:p,normal:n,color:c}=shape.attributes,faces=shape.index.array
 const u=new V(),v=new V(),w=new V(),center=new V(),root=new V(),dir=new V(),norm=new V(),across=new V(),tint=new V()
 const area=new Float32Array(faces.length/3)
 let total=0
 for(let j=0;j<area.length;j++){
    u.fromBufferAttribute(p,faces[j*3]);v.fromBufferAttribute(p,faces[j*3+1]);w.fromBufferAttribute(p,faces[j*3+2])
    area[j]=total+=v.sub(u).cross(w.sub(u)).length()
 }
 const positions=[],normals=[],colors=[]
 let tri=0
 function add(point,k,bend){
    positions.push(point.x,point.y,point.z)
    normals.push(norm.x+bend*dir.x,norm.y+bend*dir.y,norm.z+bend*dir.z)
    colors.push(tint.x*k,tint.y*k,tint.z*k)
 }
 for(let j=0;j<count;j++){
    const target=total*(j+random())/count
    while(area[tri]<target&&tri<area.length-1)tri++
    const a=faces[tri*3],b=faces[tri*3+1],d=faces[tri*3+2]
    let i=random(),h=random()
    if(i+h>1){i=1-i;h=1-h}
    function at(attr,out){
       out.fromBufferAttribute(attr,a).multiplyScalar(1-i-h)
       out.addScaledVector(v.fromBufferAttribute(attr,b),i)
       out.addScaledVector(w.fromBufferAttribute(attr,d),h)
    }
    at(p,center);at(n,norm);norm.normalize();at(c,tint)
    let {x,y,z}=center
    let len=4+random()*7
    if(kind==='face'){
       if(z>30&&abs(x)<34&&y>-22&&y<19)len*=.16
       else if(z>31||y>21)len*=.462
       else len*=.785
       dir.set(x*.016,y>3?.72:-.516,-.86)
    }else if(kind==='ear'){
       dir.set(-.236,.95,.232)
       len*=norm.z>.17?.79:.398
    }else if(kind==='bristles'){
       let ridge=smooth((y-418)/84)
       if(y<200)len*=.527
       len*=1.317+2.22*ridge
       dir.set(x*.003,-.61+ridge*.93,-.961)
    }else if(kind==='mask'){
       if(z>174||y<-59||abs(y-9)<15&&abs(z-82)<23)continue
       len*=.27+.371*smooth((118-z)/135)
       dir.set(.0057*x,y*.0051,-.739)
    }else if(kind==='tuft'){
       len*=.63
       dir.set(x*.008,.937,-.176)
    }else if(kind==='paw'){
       dir.set(x*.008,-.51,.89)
       len*=.54
    }else if(kind==='body'){
       if(y<5.3)continue
       dir.set(x*.0061,-.698,z>99&&y<58?.56:-.735)
    }else{
       dir.set(x*.022,-.861,-.542)
       len*=.52
    }
    dir.normalize()
    dir.addScaledVector(norm,.54-dir.dot(norm))
    dir.x+=(random()-.5)*.595;dir.z+=(random()-.5)*.496;dir.y+=(random()-.5)*.47
    dir.normalize()
    across.copy(dir).cross(norm).normalize().multiplyScalar((kind==='face'||kind==='ear'?.197:.454)*(.47+1.04*random()))
    tint.multiplyScalar(.58+random()*1.17)
    root.copy(center).addScaledVector(norm,-.031*len)
    add(u.copy(root).sub(across),.75,0)
    add(u.copy(root).add(across),.86,0)
    add(u.copy(root).addScaledVector(dir,len),1.26+random()*.428,.241)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return g
}

function catEye(head,s){
 // Slanted almond with a raised upper lid. The dark little band behind the
 // lid is visible even when it closes, like the rim around an open eye.
 const holder=groupAt(head,20.34*s,3.11,39.17)
 holder.rotation.order='YXZ'
 holder.rotation.y=.299*s
 holder.rotation.z=.211*s
 holder.scale.x=s
 const socket=bit(holder,knobShape,0x6c5136,0,0,-2.98,10.84,8.54,8.21)
 const pupil=new V()
 const iris=new T.MeshStandardMaterial({roughness:.216,metalness:0,side:T.DoubleSide})
 iris.onBeforeCompile=m=>{
    m.uniforms.gazeM={value:pupil}
    m.vertexShader='varying vec2 eyeLoc;\n'+m.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\neyeLoc=position.xy;')
    m.fragmentShader='uniform vec3 gazeM; varying vec2 eyeLoc;\n'+m.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 spot=mat2(.976,.209,-.209,.976)*(eyeLoc-gazeM.xy)*.109;
       float a=atan(spot.y,spot.x),r=length(spot);
       float fibre=.553+.247*sin(a*48.+sin(91.*a)+r*7.1)+.126*cos(37.*a+cos(119.*a)+r*18.2);
       vec3 shade=mix(vec3(.412,.241,.049),vec3(.321,.367,.152),smoothstep(.14,.59,r));
       shade=mix(shade,vec3(.472,.402,.116),smoothstep(.61,.98,r));
       shade*=vec3(.619+fibre*.818)*(.787-.468*spot.y);
       float slit=smoothstep(.89,1.1,length(spot*vec2(gazeM.z,1.131)));
       shade=mix(vec3(.008,.006,.003),shade,slit);
       shade=mix(shade,vec3(.029,.022,.013),smoothstep(.932,1.12,length(eyeLoc*vec2(.085,.096))));
       diffuseColor.rgb=shade;
       totalEmissiveRadiance+=shade*.115;
    `)
 }
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.931,side:T.DoubleSide})
 skin.onBeforeCompile=q=>{
    q.vertexShader='varying vec2 furE;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfurE=position.xy;')
    q.fragmentShader='varying vec2 furE;\n'+q.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 k=vec2(floor(furE.x*3.13),floor((furE.y-.35*furE.x)*8.15));
        float m=fract(381.21*sin(dot(k,vec2(48.14,51.24))));
        diffuseColor.rgb*=.631+.813*m;
    `)
 }
 const n=37,m=13
 function lid(mat,type){
   const g=new T.BufferGeometry(),vb=new Float32Array(3*(n+1)*(m+1)),idx=[]
   const colors=[]
   const fill=new T.Color()
   for(let i=0;i<=n;i++){
      for(let j=0;j<=m;j++){
        const k=i*(m+1)+j
        if(i<n&&j<m)idx.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2)
        fill.setHex(j===0?0x201815:j===1?0x352821:j===2?0x6f543e:type<0?0xe4c697:0xada183)
        fill.multiplyScalar(.87+.389*sin(i*82+j*77)+.174*cos(i*43+j*9))
        colors.push(fill.r,fill.g,fill.b)
      }
   }
   g.setIndex(idx)
   g.setAttribute('position',new T.BufferAttribute(vb,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   const layer=bit(holder,g,mat,0,0,0,1,1,1)
   layer.frustumCulled=false;layer.castShadow=false
   return fraction=>{
     let k=0
     for(let i=0;i<=n;i++){
       let p=2*i/n-1
       const arch=Math.pow(Math.max(.000001,1-p*p),.857)
       const lo=arch*(-2.15-4.803*fraction),hi=arch*(-1.73+6.933*fraction)
       const a=type===1?hi:lo,b=type===-1?-13.66*arch:type===1?13.812*arch:hi
       for(let j=0;j<=m;j++){
          const u=j/m,y=a+(b-a)*u,x=p*(10.214+(type?4.541*u:0))
          vb[k++]=x;vb[k++]=y
          vb[k++]=Math.sqrt(Math.max(1,196-x*x*1.089-y*y*.991))-6.573+(type?.525-.81*sin(PI*u)*smooth(u):0)
       }
     }
     g.attributes.position.needsUpdate=true
     g.computeVertexNormals()
   }
 }
 const center=lid(iris,0),top=lid(skin,1),bottom=lid(skin,-1)
 const gloss=new T.MeshBasicMaterial({color:0xfff5e6,transparent:true,opacity:.842})
 const glint=bit(holder,knobShape,gloss,-2.943*s,1.381,7.061,.727,.575,.4)
 const wet=bit(holder,knobShape,gloss,1.761*s,2.161,7.089,.46,.332,.392)
 glint.castShadow=wet.castShadow=false
 let last=-1
 return (open,lookX,lookY,wide=0)=>{
   pupil.set(s*(1.88*lookX)-.814,-.491+lookY*1.831,4.643-2.12*wide)
   if(abs(last-open)<.007)return
   last=open
   center(open);top(open);bottom(open)
   glint.visible=open>.614;wet.visible=open>.7
 }
}
