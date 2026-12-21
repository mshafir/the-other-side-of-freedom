// Both rowers sit facing +Z. Rest positions were measured on the
// oriented scans. Units are fractions of the seated figure's height.
// A grip on a fixed shaft has one rotational degree of freedom.
const oarsmen={
 boatman:[
   [[-.144,.709,-.132],[-.216,.57,.064],[-.155,.489,.26],[-.158,.436,.311]],
   [[ .148,.709,-.132],[ .212,.57,.056],[ .165,.484,.258],[ .155,.434,.306]]
 ],
 waterman:[
   [[-.183,.692,-.143],[-.297,.532,.011],[-.316,.472,.144],[-.331,.428,.209]],
   [[ .183,.692,-.133],[ .29,.528,.008],[ .308,.468,.127],[ .327,.417,.184]]
 ]
}
// The figures were scanned with scraps of wood in their fists. Remove
// the loose stubs and separate the red cap's hands from the old yoke
// above his knees. Do this before generating the two lighter meshes.
function cutHandles(g,name){
 const wide=name==='waterman',p=g.attributes.position,n=p.count
 const attr=new Uint8Array(n*3),off=new Uint8Array(n)
 const marks=oarsmen[name]
 const a=new V(),d=new V(),s=new V(),h=new V()
 function joint(v,b,c,range){
    d.subVectors(c,b).normalize()
    return s.subVectors(v,b).dot(d)/range
 }
 const arms=marks.map(m=>m.map(v=>new V(...v)))
 const index=g.index.array,keep=[]
 // At the cuff the hands pass close to the stockings. Splitting by
 // position alone also lifts the outside of a knee. Flood along the
 // mesh up to a slice through the sleeves, welding texture seams.
 const label=new Int32Array(n),shared=new Map()
 function root(j){
    while(label[j]!==j){label[j]=label[label[j]];j=label[j]}
    return j
 }
 for(let i=0;i<n;i++){
    const y=p.getY(i),x=abs(p.getX(i)),z=p.getZ(i)
    off[i]=+(wide?x>.269&&x<.286&&y>.359&&y<.452&&z>.04&&z<.197:
                   z>.27&&y<.46&&y>.39&&(x<.095||x>.207))
    label[i]=-1
    if(off[i]||y<.343||y>.571||x<(wide?.14:.032)||z<-.166)continue
    const id=(Math.round(p.getX(i)*48000)*65536+Math.round(y*48000))*65536+Math.round(z*48000)
    label[i]=shared.get(id)??i
    shared.set(id,label[i])
 }
 for(let i=0;i<index.length;i++){
    const j=index[i],k=index[i%3===2?i-2:i+1]
    if(label[j]>=0&&label[k]>=0)label[root(k)]=root(j)
 }
 const bound=new Set()
 for(let i=0;i<n;i++)if(label[i]>=0&&(wide?abs(p.getX(i))>.349:p.getZ(i)>.33))bound.add(root(i))
 for(let i=0;i<n;i++){
    a.fromBufferAttribute(p,i)
    const k=+(a.x>0),x=abs(a.x),y=a.y,z=a.z
    const [top,elbow,wrist,tip]=arms[k]
    const forearm=label[i]>=0&&bound.has(root(i))
    const shoulder=wide?smooth((x-.126)/.106)*smooth((.817-y)/.174):
       Math.max(smooth((x-.065)/.082)*smooth((z+.157)/.123)*smooth((.785-y)/.128),
                smooth((x-.091)/.126)*smooth((.815-y)/.144))
    const take=forearm?1:shoulder*smooth((y-.489)/.076)
    if(!take)continue
    const lower=smooth(.5+joint(a,elbow,h.subVectors(wrist,top).add(elbow),wide?.122:.14))
    const hold=smooth(.5+joint(a,wrist,h.subVectors(tip,elbow).add(wrist),wide?.079:.092))
    attr[i*3]=Math.round(255*take)
    attr[i*3+1]=Math.round(255*lower)
    attr[i*3+2]=Math.round(255*hold)
 }
 for(let i=0;i<index.length;i+=3){
    const l=index[i],m=index[i+1],r=index[i+2]
    if(off[l]||off[m]||off[r])continue
    keep.push(l,m,r)
 }
 g.setIndex(keep)
 g.setAttribute('rowBind',new T.BufferAttribute(attr,3,true))
}
function crewBones(name,axis){
 const wide=name==='waterman'
 const rest=oarsmen[name].map(m=>m.map(v=>new V(...v)))
 const transform=Array.from({length:6},()=>new T.Matrix4())
 const upperAxis=new V(),pole=new V(),tilt=new T.Quaternion(),body=new T.Matrix4()
 const shift=new V(),unit=new V(),n=new V(),q=new T.Quaternion(),basis=new V(),fore=new V()
 const xAxis=new V(1,0,0),pivot=new V(0,.318,-.119)
 const arms=rest.map(([shoulder,bend,cuff,thumb])=>({
    upper:shoulder.distanceTo(bend),lower:bend.distanceTo(cuff),rest:cuff.clone().sub(thumb),
    wrist:new V(),palm:new V(),elbow:new V(),top:new V(),excess:0
 }))
 function pivotTo(m,b,a,r){
    m.makeRotationFromQuaternion(r)
    m.setPosition(shift.copy(b).applyQuaternion(r).negate().add(a))
 }
 function link(m,b,c,a,d){
    pivotTo(m,b,a,q.setFromUnitVectors(n.subVectors(c,b).normalize(),basis.subVectors(d,a).normalize()))
 }
 function update(){
    const y=axis.x,z=axis.y,pin=axis.pin||0
    unit.set(1,axis.z,axis.w).normalize()
    // The inner hand is near the end of the loom. Use fixed stations
    // along the shaft so both palms travel with it through the arc.
    const pivotZ=z+pin*axis.w
    const pivotY=y+pin*axis.z
    const center=pivotZ-pin*unit.z
    const lean=clamp((center-.25)*1.73+(wide?.153:.04),-.248,.546)
    pivotTo(body,pivot,pivot,tilt.setFromAxisAngle(xAxis,lean))
    for(let i=0;i<2;i++){
       const [s,b,w,p]=rest[i],sign=i?1:-1,off=i*3
       const {wrist,palm,top,elbow,upper,lower,rest:toWrist}=arms[i]
       top.copy(s).applyMatrix4(body)
       const spacing=wide?.199:.157
       palm.set(pin,pivotY,pivotZ).addScaledVector(unit,sign*spacing-pin)
       // Aim along the forearm at the catch. Roll around the wood
       // as it comes in, keeping the heel of each hand on the loom.
       upperAxis.subVectors(palm,top)
       const depth=upperAxis.length()
       const block=lower+toWrist.length()
       const alongP=(upper*upper+depth*depth-block*block)/(2*depth)
       const rollP=Math.sqrt(Math.max(.00001,upper*upper-alongP*alongP))
       upperAxis.normalize()
       pole.set(sign*(wide?.488:.56),-.778,-1.067)
       pole.addScaledVector(upperAxis,-upperAxis.dot(pole)).normalize()
       elbow.copy(top).addScaledVector(upperAxis,alongP).addScaledVector(pole,rollP)
       tilt.setFromUnitVectors(xAxis,unit)
       fore.copy(elbow).sub(palm).applyQuaternion(q.copy(tilt).invert())
       const roll=clamp(normTurn(Math.atan2(fore.z,fore.y)-Math.atan2(toWrist.z,toWrist.y))+.172,-1.735,.049)
       tilt.multiply(q.setFromAxisAngle(xAxis,roll))
       wrist.copy(toWrist).applyQuaternion(tilt).add(palm)
       upperAxis.subVectors(wrist,top)
       let distance=upperAxis.length()
       upperAxis.normalize()
       const reach=upper+lower-.0045
       const carry=Math.max(0,distance-reach)
       top.addScaledVector(upperAxis,carry)
       distance-=carry
       arms[i].excess=carry
       // The elbow folds down, outward and behind the pull. Preserve
       // the exact lengths of both links, including at full extension.
       pole.set(sign*(wide?.488:.56),-.778,-1.067)
       pole.addScaledVector(upperAxis,-upperAxis.dot(pole)).normalize()
       const along=(upper*upper+distance*distance-lower*lower)/(2*Math.max(distance,.00001))
       const drop=Math.sqrt(Math.max(.0000001,upper*upper-along*along))
       elbow.copy(top).addScaledVector(upperAxis,along).addScaledVector(pole,drop)
       link(transform[off],s,b,top,elbow)
       link(transform[off+1],b,w,elbow,wrist)
       pivotTo(transform[off+2],p,palm,tilt)
    }
 }
 function dress(shader){
    shader.uniforms.seatF={value:body}
    shader.uniforms.pullF={value:transform}
    shader.vertexShader='attribute vec3 rowBind;uniform mat4 seatF,pullF[6];\n'+shader.vertexShader
 }
 return {update,dress,...(SIMULATION?{rest,arms,transform,body}:{})}
}
// Closed, rounded handle, with a larger section at the leather.
function carveOar(inboard,blade){
 return vessel([[0,-inboard],[.013,-inboard],[.02,-inboard+.007],[.021,-inboard+.017],
   [.023,-.492],[.032,-.376],[.036,-.226],[.039,.11],[.034,blade*.59],
   [.026,blade],[.003,blade+.012],[0,blade+.012]],18)
}
const rowingMotion=`
      float forward=smoothstep(.308,.556,position.y);
      mat4 upper=(1.-forward)*mat4(1.)+forward*seatF;
      mat4 fore=position.x<0.?
         ((1.-rowBind.y)*pullF[0]+rowBind.y*pullF[1]):
         ((1.-rowBind.y)*pullF[3]+rowBind.y*pullF[4]);
      mat4 hand=position.x<0.?pullF[2]:pullF[5];
      mat4 limb=(1.-rowBind.z)*fore+rowBind.z*hand;
      mat4 pull=(1.-rowBind.x)*upper+rowBind.x*limb;
      transformed=(pull*vec4(position,1.)).xyz;
      float shake=head*gestureF.x;
      vec3 crown=(seatF*vec4(0.,.784,-.121,1.)).xyz;
      vec2 neck=transformed.xz-crown.xz;
      transformed.xz+=mat2(cos(shake),-sin(shake),sin(shake),cos(shake))*neck-neck;
      transformed.y+=head*gestureF.y*.105;
      #if defined(STANDARD) && !defined(FLAT_SHADED)
         vNormal=normalize(normalMatrix*mat3(pull)*normal);
      #endif
`

