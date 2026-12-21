
// The silver case. The mirror is a small, moving window on the space behind
// the observer. Keep it correct off axis, in an open room or at a lock hole.
// The hinges, the size of the sights and the separation of the two riders all
// matter. An ordinary view from the centre of the mirror won't do.
const caseSight={
 table:new V(3.864,caseExtent.up+.776,2.783),
 keyhole:new V(3.122,caseExtent.up+1.172,caseExtent.partition),
 mid:.418,wide:.366,tall:.456
}
function lockEye(){
 const p=caseSight.table.clone()
 p.y+=caseSight.mid
 return caseSight.keyhole.clone().lerp(p,-.0496)
}
function beadLight(gold){
 // Tarnish and a cold strike of reflected light from the windows.
 const m=new T.MeshStandardMaterial({
   color:gold?0xbb813c:0xac9b84,metalness:.52,roughness:.426,
   emissive:gold?0x8f531d:0x676675,emissiveIntensity:.327
 })
 m.onBeforeCompile=g=>{
    g.fragmentShader=g.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v=reflect(-normalize(vViewPosition),normal);
       float h=abs(v.y-.184+.256*v.x);
       float warm=smoothstep(.169,1.,v.y+.244);
       float band=pow(1.-min(1.,h),12.);
       vec3 tint=mix(vec3(.258,.121,.039),vec3(.381,.403,.48),warm);
       vec3 env=(.313+.56*warm+band*.768)*tint;
       env+=vec3(1.13,1.335,1.572)*(.134+.923*pow(abs(v.x),6.))*band;
       env*=.772-.317*sin(v.y*24.121+v.x*2.815);
       outgoingLight+=env*(.365+.825*diffuseColor.rgb);
       #include <opaque_fragment>`)
 }
 return m
}
function makeCabinetStock(){
 let stock={}
 for(let [id,col,type] of [
    ['walnut',0x945a32,'old_planks_02'],['inlay',0xe2c299,'weathered_brown_planks'],
    ['edge',0x783e20,'old_planks_02'],['deep',0x542e20,'weathered_brown_planks'],
    ['door',0xaf815a,'distressed_painted_planks'],['raised',0x94623f,'distressed_painted_planks'],
    ['iron',0x564539,'rock_face_03'],['oak',0xa37747,'raw_plank_wall'],
    ['ash',0xd6c8b2,'raw_plank_wall'],['chest',0x487275,'distressed_painted_planks']
 ]){
    const m=new T.MeshStandardMaterial({color:col,map:texture(type+'Diffuse'),normalMap:texture(type+'nor_gl'),
       roughness:id==='iron'?.528:.543,normalScale:new T.Vector2(.38,.38),
       emissive:col,emissiveMap:texture(type+'Diffuse'),emissiveIntensity:.158})
    m.userData.across=type==='distressed_painted_planks'||type==='old_planks_02'
    stock[id]=m
 }
 stock.brass=beadLight(true);stock.silver=beadLight(false)
 // Scale the grain to the size of the part instead of stretching a
 // whole board across a piece of moulding.
 let count=0
 function rail(p,m,x,y,z,w,h,d,shape=cube){
    let g=shape.clone()
    let uv=g.attributes.uv
    const a=++count,b=a*.589
    for(let i=0;i<uv.count;i++){
       const u=uv.getX(i),v=uv.getY(i)
       const along=(h>w?v*h:u*w)*.588+b,across=(h>w?u*w:v*h)*.411+b*.103
       uv.setXY(i,m.userData.across?across:along,m.userData.across?along:across)
    }
    return bit(p,g,m,x,y,z,w,h,d)
 }
 return {stock,rail,pack(parent,...pieces){
     for(let m of pieces)joinByMaterial(parent,m)
 }}
}
function mirrorSurface(scene,glass){
 const {wide:w,tall:h}=caseSight
 const size=584
 const target=new T.WebGLRenderTarget(size,Math.round(size*h/w),{
   type:R.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType
 })
 const material=new T.ShaderMaterial({
   uniforms:{around:{value:target.texture}},
   vertexShader:`
     varying vec2 pane;
     void main(){
       pane=uv;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 pane;
     uniform sampler2D around;
     float grain(vec2 p){
        vec3 t=fract(p.xyx*.0937);t+=dot(t.zyx,t+31.99);
        return fract((t.x+t.z)*t.y);
     }
     float evenGrain(vec2 p){
        vec2 a=floor(p),q=fract(p);q=q*q*(3.-2.*q);
        return mix(mix(grain(a),grain(a+vec2(1,0)),q.x),
                   mix(grain(a+vec2(0,1)),grain(a+vec2(1)),q.x),q.y);
     }
     void main(){
       vec2 t=vec2(1.-pane.x,pane.y);
       vec2 lip=min(t,1.-t)*vec2(.8,1.);
       float d=min(lip.x,lip.y);
       float edge=1.-smoothstep(.002,.026,d);
       float spot=evenGrain(t*232.)+.451*evenGrain(t*31.)+.28*evenGrain(t*8.);
       float dust=grain(floor(t*556.));
       float stain=smoothstep(1.47,1.573,spot+.24*dust-.114+edge*.498);
       vec2 uv=t+.0013*vec2(sin(t.x*12.+t.y*3.),sin(t.y*11.));
       uv+=.006*edge*(t-.5);
       vec3 image=texture2D(around,uv).rgb;
       float line=pow(1.-abs(sin(3.13*t.x-1.29*t.y+.305)),35.);
       image*=vec3(.887,.903,.881);
       image+=vec3(.681,.83,.929)*(.0045+.00163*dust+.0028*spot+.009*line);
       vec3 bevel=vec3(.309,.275,.113)*(.017+edge*.08+.067*dust);
       image=mix(image,bevel,stain*.931);
       image+=vec3(.074,.078,.088)*(1.-smoothstep(.0245,.025,d))*(1.-edge)
          *(.534+.335*sin(t.y*4.1-t.x*8.));
       gl_FragColor=vec4(image,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const plate=mesh(handPlane,material,glass)
 plate.scale.set(w,h,1)
 const view=new T.PerspectiveCamera()
 const flipped=new T.Quaternion().setFromAxisAngle(new V(0,1,0),PI)
 const basis=new T.Quaternion(),P=new V(),line=new V(),normal=new V()
 const clip=new T.Frustum(),M=new T.Matrix4()
 const boston=groupAt(scene)
 const gesture=animateFigure(boston,'ned',{h:1.745,reflecting:true})
 boston.visible=false
 function draw(){
    if(!glass.parent.visible||!glass.visible||!glass.parent.parent?.visible)return
    plate.updateWorldMatrix(true,false)
    if(!clip.setFromProjectionMatrix(M.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse)).intersectsObject(plate))return
    plate.matrixWorld.decompose(P,basis,line)
    normal.set(0,0,1).applyQuaternion(basis)
    line.copy(C.position).sub(P)
    const d=line.dot(normal)
    if(d<.015)return
    view.position.copy(C.position).addScaledVector(normal,-2*d)
    view.quaternion.copy(basis).multiply(flipped)
    line.applyQuaternion(basis.invert())
    view.near=d+.00015; view.far=d+23
    view.projectionMatrix.makePerspective(line.x-w/2,line.x+w/2,h/2-line.y,-h/2-line.y,view.near,view.far)
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
    view.updateMatrixWorld(true)
    // Keep a real body in the reflected image only. Its depth proxy already
    // supplies the shadow in the house. Keep the same stance for both.
    boston.position.copy(underRoof.position)
    boston.quaternion.copy(underRoof.quaternion)
    boston.scale.copy(underRoof.scale)
    boston.visible=true
    const chest=activity?.kind==='chest'
    gesture(moveTime,!activity&&(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD)?1:0,0,
      roleOf(voiceId)==='king'&&time<until,chest?.423:crouch?.438:.024,null,voiceShape,chest?1.54:clamp(-pitch))
    const dest=R.getRenderTarget(),auto=R.shadowMap.autoUpdate,refresh=R.shadowMap.needsUpdate
    // Never sample our own render target. The regular scene refreshes the
    // light map. A first draw may also require it here.
    plate.visible=false
    R.shadowMap.autoUpdate=false
    R.shadowMap.needsUpdate=!indoor.lighting.windows.shadow.map
    R.setRenderTarget(target)
    R.render(scene,view)
    R.setRenderTarget(dest)
    R.shadowMap.autoUpdate=auto;R.shadowMap.needsUpdate=refresh
    boston.visible=false;plate.visible=true
 }
 return {draw,plate}
}


function dressingGlass(scene,tiles,wood){
 const {stock:s,rail,pack}=wood
 const {edge,deep,walnut,oak,inlay,brass}=s
 const {table,mid,wide:w,tall:h}=caseSight
 const base=groupAt(scene)
 const plate=groupAt(base,0,mid)
 // Beneath the glass, a veneered drawer and two ring screws.
 const turn=new T.TorusGeometry(.009,.0018,7,22)
 rail(base,edge,0,.078,0,.504,.081,.21)
 rail(base,walnut,0,.121,0,.511,.011,.219)
 rail(base,deep,0,.131,0,.503,.009,.215)
 rail(base,walnut,0,.136,0,.512,.007,.222)
 for(let j=0;j<4;j++){
    rail(base,j===2?edge:walnut,0,.029+.006*j,0,.513+j*.004,.008,.212+j*.005)
 }
 rail(base,deep,0,.081,.106,.491,.064,.006)
 rail(base,walnut,0,.081,.109,.48,.056,.007)
 rail(base,edge,0,.081,.112,.459,.044,.003)
 rail(base,walnut,0,.081,.113,.448,.042,.004)
 for(let i=0;i<3;i++){
    rail(base,deep,(i-1)*.154,.082,.114,.141,.041,.003)
    rail(base,walnut,(i-1)*.154,.082,.115,.134,.038,.004)
    let at=(i-1)*.154
    bit(base,coinShape,brass,at,.084,.119,.009,.004,.01).rotation.x=HALF
    bit(base,knobShape,brass,at,.089,.123,.0046,.0046,.0046)
    bit(base,turn,brass,at,.082,.124,1,1.04,1)
 }
 const foot=vessel([[0,0],[.013,0],[.013,.003],[.016,.005],[.019,.011],[.018,.013],[.015,.018],[.012,.022],[.019,.026],[.021,.03],[0,.03]])
 const acorn=vessel([[0,0],[.014,0],[.012,.007],[.007,.01],[.009,.018],[.014,.024],[.011,.039],[0,.05]])
 for(let i of [-1,1]){
    for(let j of [-1,1])bit(base,foot,edge,i*.227,0,j*.079,1,1,1)
    const a=i*.232
    rail(base,edge,a,.344,-.01,.027,.458,.029)
    rail(base,walnut,a,.34,.004,.017,.446,.006)
    rail(base,inlay,a,.326,.007,.002,.425,.001)
    rail(base,edge,a,.162,-.01,.043,.04,.047)
    rail(base,walnut,a,.177,-.01,.047,.009,.05)
    rail(base,deep,a,.183,-.01,.041,.009,.044)
    rail(base,walnut,a,.541,0,.034,.014,.041)
    rail(base,edge,a,.562,0,.038,.023,.041)
    rail(base,walnut,a,.573,0,.041,.007,.042)
    bit(base,acorn,brass,a,.577,0,1,1,1)
    const screw=groupAt(base,a,mid,-.009)
    screw.rotation.z=-i*HALF
    bit(screw,coinShape,brass,0,-.002,0,.006,.069,.006)
    bit(screw,coinShape,brass,0,.018,0,.019,.006,.019)
    bit(screw,knobShape,brass,0,.021,0,.012,.005,.012)
    bit(screw,turn,brass,0,.035,0,1.48,1.64,1.42).rotation.y=-i*.328
    // The reflected aperture is the inside of the narrowest strip.
    for(let [a,b,z,g] of [
        [0,.003,.003,brass],[.003,.004,.006,inlay],[.007,.003,.008,deep],
        [.010,.008,.01,walnut],[.018,.007,.006,edge],[.025,.004,.008,walnut],[.029,.002,.004,deep]
    ]){
        rail(plate,g,(w/2+a+b/2)*i,0,z-.009,b,h+2*(a+b),.019)
        rail(plate,g,0,(h/2+a+b/2)*i,z-.009,w+2*a,b,.019)
    }
 }
 rail(plate,edge,0,0,-.021,w+.055,h+.054,.018)
 rail(plate,oak,0,0,-.03,w+.042,h+.04,.007)
 for(let s of [-1,1])rail(plate,walnut,s*(w*.5+.013),0,-.035,.013,h+.052,.011)
 // A shaped crest cut in one piece.
 const crest=new T.Shape()
 crest.moveTo(-.199,0)
 crest.bezierCurveTo(-.159,.027,-.116,-.022,-.078,.024)
 crest.bezierCurveTo(-.045,.063,.045,.063,.078,.024)
 crest.bezierCurveTo(.116,-.022,.159,.027,.199,0)
 crest.lineTo(.199,-.021);crest.lineTo(-.199,-.021);crest.closePath()
 const cut=new T.ExtrudeGeometry(crest,{depth:.018,bevelSegments:2,bevelSize:.002,bevelThickness:.002})
 bit(plate,cut,edge,0,h/2+.029,-.018,1,1,1)
 bit(plate,cut,walnut,0,h/2+.031,-.015,.91,.767,1)
 bit(plate,knobShape,brass,0,h/2+.051,.004,.011,.008,.0024)
 const all=[deep,walnut,edge,brass,inlay,oak]
 plate.removeFromParent()
 pack(base,...all);pack(plate,...all);base.add(plate)
 const silver=mirrorSurface(scene,plate)
 function byWindow(angle,tilt){
    base.position.copy(table)
    base.rotation.set(0,angle,0)
    plate.rotation.x=tilt
 }
 function angleFor(hand){
    const point=tiles.find(t=>t.hand===hand).world
    const midAt=table.clone();midAt.y+=mid
    const bisect=point.clone().sub(midAt).normalize().add(lockEye().sub(midAt).normalize()).normalize()
    return [Math.atan2(bisect.x,bisect.z),-Math.asin(bisect.y)]
 }
 byWindow(...angleFor(1))
 return {base,pivot:plate,...silver,byWindow,angleFor}
}

