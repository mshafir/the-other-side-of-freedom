// Geometry shared by the rope grip, the open palm, the pointing hand and
// the pinch. Cast a small grid onto the *actual* finger once per gesture.
// In the old version a spheroid could float over the skin or disappear into it.
const fittedNails=new Map()
function bedOfNail(model,index,frame,w,l,shade){
 const key=model+'-'+index
 if(fittedNails.has(key))return fittedNails.get(key)
 let geo
 figures[model].mesh.traverse(o=>{if(o.isMesh)geo=o.geometry})
 const matrix=frame.matrix.clone().invert()
 const pos=geo.attributes.position,count=pos.count,ids=geo.index.array
 const px=new Float32Array(count),py=new Float32Array(count),pz=new Float32Array(count)
 const v=new V()
 for(let i=0;i<count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(matrix)
   px[i]=v.x/w;py[i]=v.y/l;pz[i]=v.z
 }
 const nearby=[]
 for(let i=0;i<ids.length;i+=3){
   const a=ids[i],b=ids[i+1],c=ids[i+2]
   if(Math.min(px[a],px[b],px[c])>1.1||Math.max(px[a],px[b],px[c])< -1.1||
      Math.min(py[a],py[b],py[c])>1.1||Math.max(py[a],py[b],py[c])< -1.1||
      Math.max(pz[a],pz[b],pz[c])<-.0098||Math.min(pz[a],pz[b],pz[c])>.006)continue
   const k=(px[b]-px[a])*(py[c]-py[a])-(px[c]-px[a])*(py[b]-py[a])
   if(k>1e-7)nearby.push([a,b,c,1/k])
 }
 function depth(x,y){
   let best=-1
   for(let j of nearby){
     const [a,b,c,m]=j
     const u=((x-px[a])*(py[c]-py[a])-(y-py[a])*(px[c]-px[a]))*m
     if(u<-.0001||u>1.0001)continue
     const t=((y-py[a])*(px[b]-px[a])-(x-px[a])*(py[b]-py[a]))*m
     if(t<-.0001||u+t>1.0001)continue
     const height=pz[a]*(1-u-t)+pz[b]*u+pz[c]*t
     if(height>best&&height<.0041)best=height
   }
   return best
 }
 const width=22,height=27
 const plate=new T.PlaneGeometry(1,1,width,height),p=plate.attributes.position
 const rgb=[],heights=[]
 for(let j=0;j<=height;j++)for(let k=0;k<=width;k++){
   const i=j*(width+1)+k,a=k/width*2-1,f=1-j/height
   const u=a*(.834+.081*f+.048*sin(f*PI))
   const root=-.885+.228*a*a
   const lip=.875-.093*a*a+.023*sin(k*.49+index)+.012*cos(k*1.79)
   const back=root+(lip-root)*f
   const x=u*(1-.137*Math.pow(abs(2*f-1),6))
   const h=depth(x,back)
   heights.push(h)
   p.setXYZ(i,x*w,back*l,h)
   const c=new T.Color(shade)
   // Thin amber edge, pale half-moon, vertical ridges and a dark line
   // inside the free edge. Their shapes change from finger to finger.
   const rootArc=.229-.158*a*a
   c.lerp(new T.Color(0xb3967c),.42*(1-smooth((f-rootArc)*16)))
   c.lerp(new T.Color(0x846147),.52*smooth((f-.816)*19))
   c.lerp(new T.Color(0xcdbd99),.67*smooth((f-.883+.031*sin(3*u+index))*24))
   c.multiplyScalar((.79+.036*cos(k*1.77+index)+.04*sin(4*f))*(1-.36*a**6-.27*(1-smooth(f*12))))
   rgb.push(...c.toArray())
 }
 const lift=.00035*(index===0?1.25:1)
 for(let i=0;i<p.count;i++){
   const x=i%(width+1),y=Math.floor(i/(width+1))
   let skin=heights[i]
   if(skin<-.009){
     const m=depth(0,0)
     skin=(m>-.008?m:0)-.0065
   }
   let total=0,wt=0
   for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
     if(x+k<0||x+k>width||y+j<0||y+j>height)continue
     const h=heights[i+k+(width+1)*j]
     if(abs(h-skin)<.0011){total+=h;wt++}
   }
   const s=2*x/width-1
   const roll=smooth((abs(s)-.796)*5)+smooth((y/height-.899)*10)+smooth((.03-y/height)*35)*.93
   p.setZ(i,skin*.29+.71*(wt?total/wt:skin)+lift*(1.17-.28*s*s-1.78*roll)+.000025*sin(17*x+index))
 }
 plate.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 plate.computeVertexNormals();plate.computeBoundingSphere()
 fittedNails.set(key,plate)
 return plate
}

// Only the hands which actually let go have a slit between the thumb
// and the four curled fingertips. Do the same joint rotations for the
// skin and each fitted nail, in the coordinate frame of the handle.
function releaseKnuckles(point){
   const {x,y,z}=point
   const web=smooth((x+.013)/.023)
   const ridge=.0175+.065*(y-.020)+.137*(x+.027)-.019*web
   const blend=.00101+.016*web
   const pad=smooth((x+.011)/.033)
   const thumb=smooth(.5+.5*(z-ridge)/blend)*smooth((y+.0055+.019*pad)/(.0035+.033*pad))
   const digits=(1-thumb)*(1-.18*smooth((-.002-y)/.046))
   const tip=smooth((z+.026)/.024)*smooth((-x-.002)/.012)
   const middle=smooth((.014-x)/.028)
   const base=1-smooth((z+.026)/.048)*smooth((x+.001)/.026)
   function turn(u,v,theta){
      const a=point.x-u,b=point.z-v
      point.x=u+cos(theta)*a-sin(theta)*b
      point.z=v+sin(theta)*a+cos(theta)*b
   }
   turn(-.026,-.012,.37*digits*tip)
   turn(-.004,-.028,.617*digits*middle)
   turn(.032,-.006,.286*digits*base)
   const lift=thumb*smooth((.025-x)/.058)
   turn(.016,.033,-.39*lift)
   point.y+=lift*.013
   return point
}
// A supporting hand opens to the full width of the palm. At rest the
// smaller fingers close more than the index finger, with most of the
// difference at the middle joint. Fold the thumb in toward the index.
function relaxPalm(point){
   const {x,y,z}=point
   const edge=smooth((.028-y)/.059)
   const thumb=(1-smooth((x+.006)/.018))*smooth((y-.008)/.018)*smooth((z+.051)/.022)
   const curl=(1-thumb)*(.73+.48*edge)
   const shorter=.012*smooth((-y-.016)/.024)+.005*smooth((y-.012)/.027)
   function turn(u,v,bend){
      const a=point.x-u,b=point.z-v
      const angle=-bend*curl*smooth(.5+(v-z)/.026)
      point.x=u+cos(angle)*a-sin(angle)*b
      point.z=v+sin(angle)*a+cos(angle)*b
   }
   turn(.015,-.062+shorter,.15)
   turn(.024,-.039+shorter,.45)
   turn(.032,-.006+.5*shorter,.188)
   const pad=thumb*smooth((.048-z)/.052)
   const angle=.303*pad,under=-.204*pad
   const a=point.x+.002,b=point.z-.027,c=point.y-.029
   point.x=-.002+a*cos(angle)-b*sin(angle)
   const m=a*sin(angle)+b*cos(angle)
   point.y=.029+c*cos(under)-m*sin(under)
   point.z=.027+c*sin(under)+m*cos(under)
   return point
}

function partFingers(mesh,frame,bend=releaseKnuckles){
   // The other palm instances need their rigid shapes, including
   // the nail beds shared by every copy of the same hand.
   if(bend===relaxPalm)mesh.geometry=mesh.geometry.clone()
   const g=mesh.geometry
   if(!g.morphAttributes.position){
      const pose=g.attributes.position.clone(),v=new V()
      const back=frame?.clone().invert()
      for(let i=0;i<pose.count;i++){
         v.fromBufferAttribute(pose,i)
         if(frame)v.applyMatrix4(frame)
         bend(v)
         if(back)v.applyMatrix4(back)
         pose.setXYZ(i,v.x,v.y,v.z)
      }
      const bent=new T.BufferGeometry()
      bent.setAttribute('position',pose)
      bent.setIndex(g.index)
      bent.computeVertexNormals()
      g.morphAttributes.position=[pose]
      g.morphAttributes.normal=[bent.attributes.normal]
      g.computeBoundingSphere()
   }
   mesh.updateMorphTargets()
}

