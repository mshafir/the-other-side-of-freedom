// Lay the deck in fore-and-aft strakes. Clip each board to the change of
// beam at each station. Fine dark reveals are the caulking, not drawn lines.
function plankDeck(parent,L,B,station,deckAt,open){
 const pieces=[],fixings=[],half=.493*L
 const width=B>2.9?.216:.173
 const span=Math.ceil(.5*B/width)
 const plugs=new T.CylinderGeometry(1,1,1,7,1)
 const tint=new T.Color(),pin=new T.Color()
 const hull=u=>station(u,.756)[0]
 skin(parent,(u,v)=>[(v*2-1)*hull(u),deckAt(u)-.006,half*(u*2-1)],74,5,new T.MeshLambertMaterial({color:0x342619,side:T.DoubleSide}))
 for(let i=-span;i<=span;i++){
   let along=0
   for(let j=0;j<6&&along<1;j++){
     const end=Math.min(1,along+(j?.413+.157*sin(i*5.81+j*7.9):.27+.169*sin(i*8.48+.31)))
     const start=along+.002/half
     along=end
     if(end<start)continue
     const m=Math.max(4,Math.ceil(L*8.8*(end-start))),n=5
     const g=new T.PlaneGeometry(1,1,m,n),p=g.attributes.position,uv=g.attributes.uv
     const band=(i*47+77+j*11+70)%7
     const fade=.971+.061*sin(i*37+j)+.067*cos(i*31+j*9.76)
     const colors=[]
     const top=open?0xe0bf8c:0xfbdab1
     const knot=sin(i*5.604+j*9.61)
     for(let k=0;k<p.count;k++){
        const r=uv.getX(k),f=uv.getY(k)
        const u=start+r*(end-start),z=half*(u*2-1)
        const beam=hull(u)-.003
        const x=clamp((i+f-.5)*width+.0017*(1-2*f),-beam,beam)
        const back=Math.min(r,1-r),outer=Math.min(f,1-f)
        const seam=outer<.101||back<.002
        const wet=Math.min(.4,Math.max(0,1.13-2.97*(beam-abs(x))))
        const mark=seam?.738:1
        const high=.003+.0024*knot+.001*cos(z*1.73+i*5.571)+.0005*sin(i+z*23)
        const y=deckAt(u)+high-(seam?.0023:0)
        p.setXYZ(k,x,y,z)
        tint.set(top).multiplyScalar(fade*mark*(1-.77*wet))
        colors.push(tint.r,tint.g,tint.b)
        uv.setXY(k,(band+.17+.766*f)/7,.581*knot+z*(knot<0?-.47:.41))
     }
     // Normal is upward, even on the narrow boards at the stem.
     g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
     pieces.push(g)
     for(let r of [0,1]){
       const b=(r?end:start)+(r?-1:1)*.046/(half*2)
       if(b>=1||b<=0)continue
       const z=half*(b*2-1)
       for(let side of [-1,1]){
          const x=width*(i+side*.312)
          if(abs(x)+.013>hull(b))continue
          pin.set((i+side+j)%5?0x563925:0x916941)
          fixings.push(bunch(plugs,pin,x,deckAt(b)+.0028+.0025*knot,z,.0081,.0045,.0081))
       }
     }
   }
 }
 const wood=new T.MeshStandardMaterial({
    map:texture('old_planks_02Diffuse'),normalMap:texture('old_planks_02nor_gl'),
    normalScale:new T.Vector2(.72,.72),roughness:.614,vertexColors:true,side:T.DoubleSide
 })
 wood.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 lineOfDeck;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlineOfDeck=position.xz;')
   s.fragmentShader='varying vec2 lineOfDeck;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec2 d=lineOfDeck;
      float drop=sin(23.3*d.x+4.*sin(d.y*4.))+cos(7.287*d.y+1.7*sin(12.*d.x));
      drop+=.213*sin(111.*d.x-23.*d.y)+.337*cos(27.*d.y+13.*d.x);
      float wet=smoothstep(1.136,1.573,drop);
      roughnessFactor=mix(roughnessFactor,.27,wet);
      diffuseColor.rgb*=1.-.23*wet;
      vec3 v=normalize(vViewPosition);
      vec3 axis=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
      float sheen=pow(1.-abs(dot(v,axis)),2.);
      diffuseColor.rgb+=vec3(.269,.347,.42)*sheen*wet;
   `)
 }
 const deck=mesh(joinGeometry(pieces),wood,parent)
 deck.castShadow=false;deck.receiveShadow=true
 const bolts=mesh(joinGeometry(fixings),new T.MeshStandardMaterial({vertexColors:true,roughness:.611}),parent)
 bolts.receiveShadow=true
}
// A continuous helical lay along the Frenet frame. Calculate the strands in
// object space once. Use their local construction to turn the small fibres.
let hempMat
function cable(parent,points,r=.019,col=0xb99561,segments=72,close=false){
 const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)),close)
 const len=path.getLength(),sides=12
 const g=new T.TubeGeometry(path,segments,r,sides,close)
 const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,colors=[]
 const dye=new T.Color(col)
 const turns=close?Math.ceil(len/(r*12)):len/(r*12)
 for(let i=0;i<p.count;i++){
   const u=uv.getX(i),v=uv.getY(i),turn=(turns*u-v)*tau
   const lay=cos(turn*3)
   const w=(.948+.061*lay+.025*sin(3.73*u))*r-r
   p.setXYZ(i,p.getX(i)+n.getX(i)*w,p.getY(i)+n.getY(i)*w,p.getZ(i)+n.getZ(i)*w)
   const t=.939+.149*lay+.066*sin(42*turn)+.137*sin(u*8.141)
   colors.push(dye.r*t,dye.g*t,dye.b*t)
   uv.setXY(i,turn/(Math.PI*2),u*turns)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 if(!hempMat){
   hempMat=new T.MeshStandardMaterial({roughness:.881,vertexColors:true})
   hempMat.onBeforeCompile=s=>{
     s.vertexShader='varying vec2 twistUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntwistUV=uv;')
     s.fragmentShader='varying vec2 twistUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float yarn=18.84955592*twistUV.x;
       float thread=.64+.36*smoothstep(-.848,-.33,cos(yarn));
       thread+=.082*sin(yarn*8.+31.416*twistUV.y)+.046*sin(19.*yarn-6.283*twistUV.y);
       diffuseColor.rgb*=mix(thread,.94,smoothstep(.81,2.634,fwidth(yarn)));
     `)
   }
 }
 const o=mesh(g,hempMat,parent)
 o.receiveShadow=o.castShadow=true
 return o
}
function hank(parent,x,y,z,r=.239){
 const line=groupAt(parent,x,y,z)
 let pts=[]
 for(let i=0;i<=220;i++){
    let t=i/220,a=t*tau*9.41
    let rad=r*(.918-.326*sin(PI*t)+.037*sin(2*a+.1))
    pts.push([rad*cos(a)+.036*sin(9*t),.018+.087*t-.024*cos(a*2.1)*t,(1.071+.127*cos(t*7))*rad*sin(a)])
 }
 cable(line,pts,r*.073,0xd1ad71,519)
 cable(line,[pts.at(-1),[-r*.788,.117,-r*.562],[0,.128,-r*.59],[r*.773,.134,-r*.794],[r*.963,.03,-r*.571],[r*.76,.017,-r*.292],[r*.21,.018,-r*.31],[r*.16,.107,-r*.96],[r*.203,.171,-r*1.21]],r*.071,0xc19d65,86)
 return line
}

import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js"
// Quarter-inch round-over. Short timbers and the box lid each take their
// grain from one region of a scan, not the entire plank wall.
let cutsAtSea=0
function edgeBoard(parent,x,y,z,w,h,d,tone=0xb38456){
 const radius=Math.min(.0085,.184*Math.min(w,h,d))
 const g=new RoundedBoxGeometry(w,h,d,2,radius)
 const p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal
 const k=++cutsAtSea,band=(k*4)%7
 for(let i=0;i<p.count;i++){
    let a=p.getX(i),b=p.getZ(i),c=p.getY(i)
    let dx=Math.abs(n.getX(i)),dy=Math.abs(n.getY(i)),dz=Math.abs(n.getZ(i))
    let along=w>d&&w>h?a:d>h?b:c
    let across=dy>.62?w>d?b:a:dz>dx?w>h?c:a:d>h?c:b
    uv.setXY(i,(band+.61+clamp(across*1.263,-.458,.451))/7,.714*sin(3*k)+along*.592)
 }
 const wood=new T.MeshStandardMaterial({color:tone,map:texture('old_planks_02Diffuse'),normalMap:texture('old_planks_02nor_gl'),
    normalScale:new T.Vector2(.611,.614),roughness:.732})
 return bit(parent,g,wood,x,y,z,1,1,1)
}
function telescope(parent){
 const glass=groupAt(parent,.051,.893,-4.11)
 edgeBoard(parent,.004,.871,-4.117,1.046,.067,.329,0xb48654)
 const brass=new T.MeshStandardMaterial({color:0xe1b861,metalness:.386,roughness:.333,
    roughnessMap:texture('old_planks_02Diffuse'),normalMap:texture('worn_plaster_wallnor_gl'),normalScale:new T.Vector2(.061,.061)})
 const collar=new T.MeshStandardMaterial({color:0xd7a747,metalness:.276,roughness:.352})
 const sleeve=new T.MeshStandardMaterial({color:0x713b26,map:texture('old_planks_02Diffuse'),normalMap:texture('rough_linennor_gl'),
    normalScale:new T.Vector2(.446,.446),roughness:.641})
 function tube(x,w,r,m){
   return bit(glass,coinShape,m,x,.068,0,r,w,r).rotation.z=HALF
 }
 tube(-.164,.385,.0555,sleeve)
 tube(-.346,.067,.061,brass)
 tube(.085,.151,.043,brass)
 tube(.224,.165,.033,brass)
 tube(.315,.026,.041,0x613f25)
 tube(.34,.025,.038,collar)
 for(let [x,r]of [[.156,.045],[.184,.041],[.286,.037],[.342,.041],[-.375,.067],[-.308,.062],[-.264,.061],[-.031,.057],[.023,.062],[.048,.054]]){
    tube(x,.016,r,collar)
    tube(x+.008,.004,r+.002,brass)
 }
 for(let j of [-.378,.354]){
    const r=j<0?.057:.0278
    tube(j,.011,r,0x392a20)
    bit(glass,knobShape,0x384747,j+Math.sign(j)*.007,.068,0,.006,r*.87,r*.86,{roughness:.129,metalness:.481})
    bit(glass,knobShape,0xd3e3f1,j+Math.sign(j)*.011,.068+r*.419,-r*.16,.0031,.047*r,.282*r,{roughness:.11})
 }
 for(let x of [-.214,.204]){
    const support=edgeBoard(parent,x,.932,-4.113,.045,.056,.191)
    for(let i of [-1,1])edgeBoard(parent,x,.965,-4.113+i*.081,.047,.076,.047).rotation.x=i*.317
 }
 return glass
}
function flourCloth(box){
 const sack=groupAt(box,0,.163,.007)
 const rig=patchSkin(1)
 for(let layer=0;layer<7;layer++){
   const fold=skin(sack,(u,v)=>{
      const y=.012*sin(14*u+2.32*v+layer*.39)+.014*sin(u*11+v*4)+.009*cos(21*v+u*9.718)+.004*sin(42*u+v*4)
      return [(.621+.021*sin(7*v+layer))*(u-.5)+.01*sin(13*v+layer),layer*.024+y+.023*sin(u*PI),
              (v-.5)*.392+.014*cos(8*u+layer)]
   },47,27,rig)
   fold.rotation.y=PI+.13*sin(layer*2.07)
 }
 return sack
}
function ropeBail(parent,x,y,z,side){
 const peg=new T.MeshStandardMaterial({color:0x43362b,roughness:.51,metalness:.348})
 const l=groupAt(parent,x,y,z)
 for(let d of [-1,1]){
   const washer=bit(l,coinShape,peg,0,0,d*.117,.045,.01,.045)
   washer.rotation.z=HALF
   const ring=loopAt(l,.016*side,0,d*.117,.033,.006,0x352f23)
   ring.rotation.x=0
 }
 cable(l,[[0,.016,-.112],[.058*side,-.008,-.107],[.072*side,-.087,-.103],[.071*side,-.142,.007],[.043*side,-.09,.105],[.035*side,-.016,.112],[0,.016,.111]],.0177,0xb99968,62)
}
function shipBox(pilot){
 const black=new T.MeshStandardMaterial({color:0x43362c,metalness:.258,roughness:.714,map:texture('rock_face_03Diffuse')})
 const foot=groupAt(pilot,.778,.37,2.61)
 foot.rotation.set(-.057,-.154,0)
 for(let i of [-1,1])edgeBoard(foot,i*.281,.042,0,.061,.089,.599)
 const hamper=groupAt(foot,0,.045,0)
 edgeBoard(hamper,0,.064,0,.79,.047,.537)
 for(let i of [-1,1]){
   for(let j=0;j<3;j++){
     const tone=[0xc39356,0xac7943,0xbc874d][(j+(i===1?1:0))%3]
     edgeBoard(hamper,i*.382,.141+.133*j,0,.039,.136,.524,tone)
     edgeBoard(hamper,0,.141+.133*j,i*.283,.804,.136,.043,tone)
   }
   ropeBail(hamper,i*.402,.341,0,i)
 }
 const cover=groupAt(hamper,0,.508,-.309)
 for(let i=0;i<3;i++)edgeBoard(cover,0,0,.106+.213*i,.842,.062,.214,0xc58e51)
 for(let i of [-1,1]){
   bit(cover,cube,black,i*.287,.032,.316,.047,.009,.633)
   for(let d of [.047,.22,.444,.583])nail(cover,i*.287,.038,d,.009,0x7c705b)
   bit(hamper,cube,black,i*.287,.283,.306,.047,.432,.012)
   for(let y of [.124,.275,.417]){
      nail(hamper,i*.287,y,.314,.009,0x7c705b).rotation.x=HALF
      nail(hamper,i*.369,y+.016,.308,.0065,0x695b42).rotation.x=HALF
   }
   bit(hamper,coinShape,black,i*.286,.492,-.309,.021,.089,.021).rotation.z=HALF
   edgeBoard(cover,i*.342,-.042,.296,.032,.038,.491)
 }
 bit(cover,cube,black,0,-.067,.636,.084,.186,.011)
 const bail=loopAt(cover,0,-.127,.657,.043,.009,0xbd8b45)
 bail.rotation.x=-.27
 cover.userData.pull=bail
 bit(cover,knobShape,0xc08e42,0,-.098,.654,.027,.023,.036,{roughness:.34,metalness:.17})
 for(let i=0;i<37;i++)bit(hamper,rock,0xc18d49,.336*sin(36*i),.094,.232*cos(i*2),.005,.003,.006)
 return {hamper,cover,sack:flourCloth(hamper)}
}

// Stow a lashed canvas roll low along a gunwale. Pleats tighten under the
// cord and relax at the ends. Keep the clear part of the deck walkable.
function seaRoll(parent,x,y,z,len,r,angle,col){
 const g=groupAt(parent,x,y,z);g.rotation.y=angle
 const cloth=new T.MeshStandardMaterial({map:texture('rough_linenDiffuse'),color:col,roughness:.934,
   normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.73,.64),side:T.DoubleSide,vertexColors:true})
 const shape=new T.CylinderGeometry(1,1,1,57,57,false)
 const p=shape.attributes.position,uv=shape.attributes.uv,tone=[]
 for(let i=0;i<p.count;i++){
   const a=Math.atan2(p.getX(i),p.getZ(i)),v=p.getY(i),d=Math.min(abs(v-.286),abs(v+.281))
   const b=1+.033*sin(a*14+v*4)+.051*sin(7*a+v*5.3)+.022*cos(a*25-v*14)
   const squeeze=1-.124*Math.exp(-d*d*1683)
   const folds=sin(a*16+v*2.7)*.006+cos(5*a)*.008
   const color=(.86+.056*sin(3*a+v*7.12)+.11*cos(10*a)+.066*sin(21*a+v*5))*squeeze
   tone.push(color,color,color)
   const rad=r*b*squeeze*(1+.047*cos(v*14.272))
   p.setXYZ(i,p.getX(i)*rad,p.getZ(i)*rad*.919+.014*sin(v*7),v*len+folds)
   uv.setXY(i,uv.getX(i)*1.657,uv.getY(i)*2.113)
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(tone,3))
 shape.computeVertexNormals()
 const o=mesh(shape,cloth,g)
 o.receiveShadow=o.castShadow=true
 for(let sign of [-1,1]){
   let path=[]
   for(let k=0;k<=58;k++){
     const u=k/58,a=tau*u*2.68
     path.push([r*.965*cos(a),r*.899*sin(a),sign*len*.286+.046*(u-.5)])
   }
   cable(g,path,.0107,0x845c37,98)
   for(let k=1;k<=4;k++){
      const band=loopAt(g,.004,.009,sign*(len*.5+.004),.199*k*r,.0049,col)
      band.rotation.x=0
   }
 }
 return g
}
function deadeye(parent,x,y,z,s){
 const g=groupAt(parent,x,y,z)
 g.rotation.x=-.176
 g.rotation.z=s*.256
 let iron=new T.MeshStandardMaterial({color:0x524334,metalness:.31,roughness:.48})
 for(let k of [0,1]){
   const h=k*.326
   const o=bit(g,coinShape,paintedPlank(0x76522b),0,h,0,.092,.102,.091)
   o.rotation.z=HALF
   const edge=loopAt(g,0,h,0,.087,.016,0x443223)
   edge.rotation.set(0,HALF,0)
   for(let d of [-1,0,1])bit(g,coinShape,iron,0,h+(d===0?.03:-.019)*(k?1:-1),.047*d,.018,.106,.018).rotation.z=HALF
 }
 let points=[]
 for(let k=0;k<3;k++){
   const w=(k-1)*.048
   for(let p of [[.041,-.016],[-.047,-.016],[-.067,.017],[-.064,.285],[-.045,.328],[.039,.328],[.071,.286],[.067,.028]])points.push([p[0],p[1],w])
 }
 cable(g,points,.0122,0xc8aa71,117)
}
function belayingPins(braces){
 const body=groupAt(braces,-.231,1.069,.062)
 const timber=paintedPlank(0xd9b178)
 edgeBoard(body,0,0,0,.617,.074,.121)
 const handle=vessel([[.016,-.14],[.015,.027],[.022,.064],[.017,.081],[.026,.139],[.01,.161],[.001,.161]],14)
 for(let i=0;i<4;i++){
   const peg=groupAt(body,-.229+.145*i,0,.022)
   bit(peg,handle,timber,0,0,0,1,1,1)
   if(i===2)continue
   const pts=[]
   for(let j=0;j<=187;j++){
      const u=j/187,t=u*6.18*tau
      pts.push([.069*sin(t)+.025*sin(u*7.6),-.146+.253*cos(t)+.018*cos(u*11.1),.07-.062*cos(t)+u*.074])
   }
   cable(peg,pts,.0121,i===0?0xcba462:i===1?0x997249:0x805c37,339)
 }
 for(let i of [0,1,3]){
    let dx=-.229+.145*i
    cable(body,[[dx,.039,.066],[dx-.046,.141,.027],[dx-.032,2.194,.039],[.109,6.918-.16*i,-.036]],.0123,0x9a7854,101)
 }
 return body
}
function pilotTrappings(sail){
 const boat=sail.hull
 seaRoll(boat,1.303,.501,-1.181,1.128,.17,.122,0xab916e)
 seaRoll(boat,1.182,.524,-1.147,1.038,.117,.131,0x7a7d78)
 seaRoll(boat,-.539,.576,-3.54,1.021,.149,-.368,0x836e55)
 const oak=paintedPlank(0x87552f)
 for(let s of [-1,1]){
   const [x,y,z]=sail.station(.516,1)
   deadeye(boat,(x-.021)*s,y+.112,z-.251,s)
   cable(boat,[[s*(x-.023),y+.413,z-.298],[s*1.308,2.613,-.696],[s*.779,5.036,-1.147],[.062*s,7.667,-2.061]],.0155,0x473729,83)
   for(let d=0;d<3;d++){
     const u=.578+s*.0041+.053*d
     const [a,b,c]=sail.station(u,.861)
     bit(boat,rigSpar,oak,s*(a-.081),b,c,.027,.51,.027).rotation.x=.117
     bit(boat,coinShape,0x433a2c,s*(a-.081),b+.154,c+.019,.032,.048,.032)
   }
 }
 // The cask is secured against the rolling sea.
 for(let d of [-1,1]){
   cable(boat,[[-1.408,.363,-.75+d*.22],[-1.279,.951,-.751+d*.212],[-1.182,1.098,-.75+d*.222],[-.854,1.114,-.75+d*.119],
      [-.672,1.053,-.75+d*.094],[-.57,.901,-.75+d*.153],[-.481,.314,-.75+d*.237]],.0162,0xb7925e,66)
 }
 const brace=groupAt(boat,.842,.376,-2.089)
 edgeBoard(brace,0,0,0,.534,.052,.41)
 const tub=cast(brace,'bucket',.031,.016,.462,.318)
 tub.position.y=.024
 // A lead line, its sounding weight and coloured markers. These are
 // background tools. In Brunswick the player has only a branch.
 const lead=groupAt(boat,.913,.407,.119)
 hank(lead,0,-.088,0,.188)
 const plummet=vessel([[.052,0],[.056,.028],[.021,.226],[.013,.251]],9)
 bit(lead,plummet,0x665d53,.22,-.056,.114,1,1,1,{metalness:.24}).rotation.x=HALF
 const row=[[.22,-.061,.361],[.251,-.067,.388],[.242,-.071,.431],[.112,-.078,.452],[-.141,-.074,.338],[-.146,-.042,.109]]
 cable(lead,row,.0095,0xac834d,64)
 for(let i of [-1,0,1])bit(lead,coinShape,i===0?0x7d2c27:0xdbccb1,.13+i*.031,-.076,.448,.014,.034,.014).rotation.z=HALF
}


// Assemble a rigid object from individual boards and fasteners. Preserve the
// UVs cut for each board, but submit all wood or all hardware in one draw.
function collectBoards(parent) {
 const groups=new Map()
 for(const o of parent.children.slice()){
   if(!o.isMesh||!o.geometry.attributes.uv||o.material.transparent||o.material.vertexColors)continue
   const m=o.material, key=[m.type,m.map?.uuid,m.normalMap?.uuid,m.side,m.metalness>.2].join('/')
   if(!groups.has(key))groups.set(key,{m,parts:[]})
   const {parts}=groups.get(key)
   const g=o.geometry.clone()
   o.updateMatrix()
   g.applyMatrix4(o.matrix)
   const rgba=new Float32Array(g.attributes.position.count*3)
   const c=m.color
   for(let j=0;j<rgba.length;j+=3)c.toArray(rgba,j)
   g.setAttribute('color',new T.BufferAttribute(rgba,3))
   if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
   parts.push(g);o.removeFromParent()
 }
 for(const {m,parts} of groups.values()){
   const mat=m.clone()
   mat.vertexColors=true
   mat.color.setHex(0xffffff)
   const o=mesh(joinGeometry(parts),mat,parent)
   o.castShadow=o.receiveShadow=true
 }
 return parent
}

// The freight scow is broad, shallow and open at both ends. Leave a clear
// track through the middle where a horse or cart could be led across.
function frameScow(g,loading=false){
 const newWood=0xbba687,oldWood=0x93704b
 for(let i=-14;i<=14;i++){
    let v=i*.317
    let lift=Math.max(0,abs(v)-3.312)
    let h=.189+lift*.145+.0049*cos(i*9.37)
    let slope=lift>0?-.144*Math.sign(v):0
    edgeBoard(g,0,h,v,2.974, .104,.311,i%5===1?0xa98a68:i%3?0xa78b63:0xb69c81).rotation.x=slope
    for(let s of [-1,1]){
       for(let d of [-1,1]){
          if(d===-1&&i%7===0)continue
          const z=v+d*.091
          const n=bit(g,ferryBolt,i%5?0x533724:0x38271d,s*1.214+.021*cos(2*i),h+.053-slope*d*.091,z,.014,.007,.014)
          n.rotation.x=slope
       }
    }
 }
 for(let s of [-1,1]){
    for(let j=0;j<5;j++){
       const h=-.182+j*.167
       edgeBoard(g,s*(1.442+.017*j),h,0,.112,.166,9.218,j===4?oldWood:j===3?0x72492f:0x4b3828)
    }
    edgeBoard(g,0,.071,4.573*s,3.133,.562,.074,oldWood)
    edgeBoard(g,0,.358,4.61*s,3.155,.074,.116,newWood)
    for(let p=-3;p<=3;p++){
       let v=1.236*p
       if(!loading||s>0||Math.abs(p)>1)edgeBoard(g,s*1.415,.647,v,.093,.891,.131,oldWood)
       edgeBoard(g,s*1.569,.214,v,.034,.518,.106,0x423528)
       for(let i of [0,1,2,3]){
         const n=bit(g,ferryBolt,i%2?0x48301f:0x654129,s*1.59,.041+i*.124,v,.019,.017,.019)
         n.rotation.z=HALF
       }
       if(abs(p)===3)edgeBoard(g,s*1.407,.976,v,.111,.092,.14,0x47372b)
    }
    if(loading&&s<0){
       for(let end of [-1,1])edgeBoard(g,-1.427,1.074,end*3.109,.138,.094,1.515,newWood)
    }else edgeBoard(g,1.427*s,1.074,0,.138,.094,7.732,newWood)
    edgeBoard(g,1.507*s,.554,0,.163,.073,9.198,newWood)
    edgeBoard(g,1.592*s,.19,0,.093,.119,9.21,0x865239)
    // A second rake, post braces, short eyes and a line wrapped over the rail.
    for(let k of [-1,1]){
       edgeBoard(g,s*1.368,.748,3.303*k,.049,.087,.991,oldWood).rotation.x=-.644*k
       for(let j=0;j<6;j++){
          const ring=bit(g,new T.TorusGeometry(.093,.016,6,20),0xc39860,1.427*s,1.058,3.684*k+.033*j,1,1,1)
          ring.rotation.z=.043*cos(j);ring.rotation.y=.03*sin(j)
       }
       const hoop=bit(g,new T.TorusGeometry(.079,.016,6,20),0x423227,1.607*s,.422,3.702*k,1,1,1.11)
       hoop.rotation.y=HALF
    }
 }
 if(!loading){
 const spar=bit(g,rigSpar,paintedPlank(0xb59467),-1.39, .763,-.537,.053,6.852,.051)
 spar.rotation.x=HALF
 threadLine(g,-1.414,.74,-3.601,-1.431,.763,-3.85,.052,0x3f332b)
 for(let i of [-1,1]){
    spoolCable(g,[[-1.422,.915,i*2.44],[-1.327,.791,i*2.44],[-1.393,.678,i*2.441],[-1.458,.741,i*2.47],[-1.341,.761,i*2.492],[-1.356,.638,i*2.471]],.017,0xb2885b)
 }
 }
 collectBoards(g)
 hank(g,1.074,.252,2.881,.296)
 hank(g,-1.082,.252,-2.765,.222)
}


const pennonCloth=new Map()
function clothMark(parent,color,width,height){
 let mat=pennonCloth.get(color)
 if(!mat){
   const canvas=painted((g,w,h)=>{
      g.fillStyle=color;g.fillRect(0,0,w,h)
      fleck(g,w,h,730)
      g.fillStyle='#fff5d222';g.fillRect(0,0,11,h)
      g.fillStyle='#51250c3a';g.fillRect(0,1,w,4);g.fillRect(0,h-5,w,4);g.fillRect(w-6,0,4,h)
      g.strokeStyle='#fdeac6a9';g.setLineDash([3,3]);g.strokeRect(8,4,w-13,h-7)
   },308,184)
   mat=new T.MeshStandardMaterial({map:canvas,side:T.DoubleSide,roughness:.92,normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.621,.621)})
   mat.onBeforeCompile=shader=>{
      shader.uniforms.waving=windClock
      shader.vertexShader='uniform float waving;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float weight=uv.x*uv.x;
        float wave=uv.x*8.44-waving*4.97+3.31*modelMatrix[3].x+.73*uv.y;
        transformed.z+=uv.x*(.185*sin(wave)+.135*cos(wave*1.46+uv.y*2.24));
        transformed.x-=weight*(.032+.085*sin(wave*.3873));
        transformed.y+=weight*(.115*cos(wave*.577)-.114);
      `)
   }
   pennonCloth.set(color,mat)
 }
 const flag=skin(parent,(u,v)=>[u,v-.5,u*(.046*cos(u*11+v)+.171*sin(u*7.31+2*v))],22,7,mat)
 flag.scale.set(width,height,height)
 return flag
}

