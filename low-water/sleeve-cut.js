// The palm and the skirt are a single surface on the standing scan.
// Duplicate the two contact seams and add the inside of each hand and the
// missing apron behind it. The shoulders stay continuous. Only the washer's
// mesh gets this cut. The original is also worn by someone else in town.
function cutForWash(src){
 const take=atob(CUTTING)
 const tri=src.index.array
 const {position,normal,uv}=src.attributes
 if(take.length!==Math.ceil((src.userData.pattern||tri.length)/24))throw Error('The cut for the washer no longer fits')
 const stocking=src.attributes.underHem,hem=[]
 const index=[],pts=[],lights=[],tex=[],parts=[],arm=[],corners=new Map()
 // Della and the washer share a scan. Copy the original dye channels
 // to both sides of each new seam before we replace the index.
 const weights=src.attributes.dyeWeight?.array,colours=[]
 const outer=new Map(),inner=new Map(),touch=new Map()
 const dir=new V(),read=(i)=>dir.fromBufferAttribute(position,i)
 const cloth=(i)=>read(i).toArray().map(v=>Math.round(v*65536)).join('/')
 function add(p,n,u,v,move,inside=0,from=-1){
    const i=arm.length
    if(stocking)hem.push(from<0?0:stocking.getX(from))
    if(weights)for(let channel=0;channel<4;channel++)colours.push(from<0?0:weights[from*4+channel])
    pts.push(...p.toArray());lights.push(...n.toArray());tex.push(u,v)
    const s=Math.sign(p.z),f=p.x*.977+p.z*.213,t=abs(p.z*.977-.213*p.x),h=p.y-.011*s
    const shoulder=smooth((t-.091)/.074)*(1-smooth((h-.712)/.094))
    const blend=smooth((h-.684)/.025)
    arm.push(move*(1-blend)+shoulder*blend)
    // The hands start above the waist. Near the wrists a vertical
    // coordinate alone would also rotate a substantial part of the elbow.
    parts.push(1-smooth((h-.631)/.064),1-smooth((t-.094-f*.181)/.058),inside)
    return i
 }
 function corner(i,held){
    const key=i*2+held
    if(!corners.has(key))corners.set(key,add(read(i),new V().fromBufferAttribute(normal,i),uv.getX(i),uv.getY(i),held,0,i))
    return corners.get(key)
 }
 for(let k=0;k<tri.length;k+=3){
    const which=k/3,held=(take.charCodeAt(which>>3)>>(which&7))&1
    const face=[tri[k],tri[k+1],tri[k+2]]
    index.push(...face.map(i=>corner(i,held)))
    if(!held)continue
    for(let a=0;a<3;a++){
       const i=face[a],j=face[(a+1)%3]
       if(position.getY(i)>.665||position.getY(j)>.665)continue
       const l=cloth(i),r=cloth(j),edge=l<r?l+';'+r:r+';'+l
       if(touch.has(edge))touch.delete(edge)
       else touch.set(edge,[i,j])
    }
 }
 for(const [i,j]of touch.values()){
    const side=Math.sign(position.getZ(i))
    const p=read(i).clone(),q=read(j).clone()
    for(let h=0;h<=1;h++){
       const order=h?inner:outer
       const toward=new V(.491,.082,.777*side)
       if(h)toward.multiplyScalar(-1)
       const normal=toward.clone().normalize()
       const center=new V(side>0?.026:.062,side>0?.614:.596,side>0?.091:-.071)
       center.addScaledVector(normal,h?.013:.001)
       function cover(o){return add(o,normal,o.x*4+o.z*2,o.y*2,h,h?1:-1)}
       if(!order.has(side))order.set(side,cover(center))
       const middle=order.get(side),a=cover(p),b=cover(q)
       if(h)index.push(b,a,middle)
       else index.push(a,b,middle)
    }
 }
 const geo=new T.BufferGeometry()
 for(let [name,array,n]of [['position',pts,3],['normal',lights,3],['uv',tex,2],['cuffWeight',arm,1],['palmG',parts,3]])
   geo.setAttribute(name,new T.Float32BufferAttribute(array,n))
 if(weights)geo.setAttribute('dyeWeight',new T.BufferAttribute(new Uint8Array(colours),4,true))
 if(stocking)geo.setAttribute('underHem',new T.Float32BufferAttribute(hem,1))
 geo.setIndex(index)
 geo.boundingSphere=src.boundingSphere
 return geo
}
function washJoint(side){
 const p=side>0?[
   [-.029,.777,.122],[-.078,.682,.189],[-.016,.619,.127],[.022,.621,.101]
 ]:[
   [.016,.769,-.118],[.013,.651,-.191],[.035,.583,-.109],[.061,.597,-.077]
 ]
 const a=p.map(v=>new V(...v))
 return fittedArm(a,a[3].clone().sub(a[2]),new V(-.71,-.827,side*.662))
}
function washSkin(shader){
 shader.vertexShader='attribute vec3 palmG;varying float edgeG;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    edgeG=palmG.z;`)
 shader.fragmentShader='varying float edgeG;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    if(abs(edgeG)>.5){
       float grainG=fract(52.982*fract(dot(floor(vMapUv*1193.),vec2(.06711056,.00583715))));
       diffuseColor.rgb=(edgeG>.0?vec3(.419,.204,.136):vec3(.086,.105,.127))*(.874+.221*grainG);
    }
 `)
}
