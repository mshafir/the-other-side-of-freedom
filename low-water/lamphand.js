
// The body scan was made with the backs of the fingers touching the coat.
// A cut along the underarm lets the sleeve swing clear of the flaps. A
// separate left hand closes on the actual wire, not on a point above it.
const coatWool=new T.MeshStandardMaterial({
   map:texture('rough_linenDiffuse'),normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.182,.164),
   color:0x283246,roughness:.915
})
const coatEdge=new T.MeshStandardMaterial({color:0x2c3547,roughness:.934})
const linenEdge=surface('rough_linen',0xc0b6a2)
function workingGrip(parent,left=false,scale=1,tint=[1,1,1]){
 const hand=groupAt(parent)
 hand.scale.set(left?-scale:scale,scale,scale)
 function load(){
    const model=figures.grip.mesh.clone()
    model.position.set(0,0,0)
    model.traverse(o=>{
       if(!o.isMesh)return
       const skin=o.material=o.material.clone()
       skin.roughness=.698
       skin.color.setRGB(...tint)
       movingShadows(o)
    })
    hand.add(model)
 }
 if(figures.grip)load();else pending.push({name:'grip',load})
 return hand
}
let youngCuff
function homespunCuff(){
 if(!youngCuff){
    youngCuff=coatWool.clone()
    youngCuff.color.setHex(0x63422b)
 }
 return youngCuff
}
function watchWrist(g){
 const hand=workingGrip(g.bail,true,1.034,[2.16,2.25,2.61])
 hand.position.y=-.002
 const cuff=groupAt(g.group)
 const blue=vessel([[.051,.008],[.065,.008],[.069,.014],[.072,.078],[.073,.087],[.069,.092],[.057,.094],[.057,.089],[.047,.078],[.045,.016],[.051,.008]],24)
 bit(cuff,blue,g===guards[3]?homespunCuff():coatWool,0,-.009,0,.956,1.044,.954)
 const surface=blue.attributes.position
 for(let i=0;i<surface.count;i++){
   const u=blue.attributes.uv.getX(i)
   const v=blue.attributes.uv.getY(i)
   const gather=1+.021*cos(9*tau*u+v)+.023*cos(tau*3*u+v)
   surface.setXYZ(i,surface.getX(i)*gather,surface.getY(i)+.0027*sin(u*5*tau),surface.getZ(i)*gather)
   blue.attributes.uv.setXY(i,1.23*u,.218*v)
 }
 blue.computeVertexNormals()
 const shirt=vessel([[.024,-.021],[.035,-.031],[.043,-.03],[.045,-.023],[.046,.006],[.031,.031]],24)
 bit(cuff,shirt,linenEdge,0,0,0,1,1,1)
 for(let [y,r,m]of [[-.024,.044,linenEdge],[.007,.066,coatEdge],[.074,.07,coatEdge]]){
    bit(cuff,new T.TorusGeometry(r,.0024,6,26),m,0,y,0,1,1,1).rotation.x=HALF
 }
 for(let b of [0,1]){
   const theta=b*.294-.097
   bit(cuff,knobShape,0x9d7e53,.07*cos(theta),.047,.07*sin(theta),.005,.008,.008,{metalness:.42,roughness:.431})
 }
 joinByMaterial(cuff,linenEdge);joinByMaterial(cuff,coatEdge)
 movingShadows(cuff)
 const wrist=new V(),axis=new V(),fitted=new V()
 if(SIMULATION)g.arm.checkEnd={hand,point:new V(.049,-.011,.092)}
 return ()=>{
   const s=g.height,t=g.lift
   hand.rotation.set(.253-1.087*t,PI,-HALF,'XYZ')
   wrist.set(.049,-.011,.092).multiply(hand.scale).applyQuaternion(hand.quaternion).add(hand.position)
   wrist.applyQuaternion(g.bail.quaternion).add(g.bail.position)
   g.aim.set(wrist.z/s,wrist.y/s,-wrist.x/s)
   g.arm.pose(g.aim,g.axis,.016*t)
   // The lantern (or hook in the hedge) has to travel with its
   // bearer, even during a quick change of direction.
   const end=g.arm.dest
   fitted.set(-end.z*s,end.y*s,end.x*s)
   g.bail.position.add(fitted).sub(wrist)
   wrist.copy(fitted)
   let a=g.arm.elbow
   axis.set(-a.z*s,a.y*s,a.x*s).sub(wrist).normalize()
   cuff.position.copy(wrist)
   cuff.quaternion.setFromUnitVectors(up,axis)
 }
}
