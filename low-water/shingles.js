
// Riven, dressed shingles vary most in width and how the wood ages.
// The course really overlaps. Only the joints within each run are shaded.
// The lower course has individual butts visible against the sky.
const roofStrips=new Map(),roofTileSize=58
function layShingles(x,h,z,fx,fz,angle,width,length,depth,oak,drip=true){
 const i=Math.floor(x/roofTileSize),k=Math.floor(z/roofTileSize),key=i*1e3+k
 if(!roofStrips.has(key))roofStrips.set(key,{i,k,position:[],uv:[],color:[],index:[],sill:[]})
 const t=roofStrips.get(key)
 const c=cos(angle),s=sin(angle)
 const old=new T.Color(oak).multiplyScalar(2.17)
 old.lerp(new T.Color(.253,.245,.221),.166)
 const noise=j=>grainAt(x+z*.351+fx,h*.977+length+fz*7.613,j)
 const n=Math.max(1,Math.round(length/(.139+.031*noise(1))))
 const w=width+.034
 let num=0
 const salt=noise(2)*47
 const start=drip?-.034:-.005
 const step=(length-start+.008)/n
 const l=depth*.5+.008,lap=.009+.005*noise(3)
 function pt(u,v,d,a,b,burn){
    const off=(length*.5-v)*c+d*s
    t.position.push(x+fx*off+fz*u,h+(v-length*.5)*s+d*c,z+fz*off-fx*u)
    t.uv.push(v*.416+salt,u*.476+.061*a)
    t.sill.push(u,v,a,b)
    t.color.push(old.r*burn,old.g*burn,old.b*burn)
 }
 function quad(){
    const j=t.position.length/3-4
    t.index.push(j,j+1,j+2,j,j+2,j+3)
 }
 for(let edge of [-1,1]){
    // A strip along the rake closes the profile under the last course.
    let u=edge*(w*.5-.001),a=edge<0?length+.008:start,b=edge<0?start:length+.008
    pt(u,a,l-.046,salt,-.01,.581);pt(u,b,l-.046,salt,-.01,.592)
    pt(u,b,l+.002,salt,0,.617);pt(u,a,l+.002,salt,0,.796)
    quad()
    // Show the underside where the shingles extend beyond the fascia.
    let m=u-edge*.061
    pt(u,a,l-.045,salt,.44,.531);pt(m,a,l-.045,salt,.42,.631)
    pt(m,b,l-.045,salt,.44,.641);pt(u,b,l-.045,salt,.47,.642)
    quad()
 }
 if(drip){
    pt(w*.5,start,l-.026,salt,-.01,.56);pt(-w*.5,start,l-.026,salt,-.01,.604)
    pt(-w*.5,start+.097,l-.026,salt,-.01,.581);pt(w*.5,start+.097,l-.026,salt,-.01,.64)
    quad()
 }
 function course(u,v,beg,end,lip,tag,r,f=1){
    pt(u,beg,l+lip,tag,0,.985*f);pt(v,beg,l+lip,tag,0,1.036*f)
    pt(v,end,l,tag,1,.857*f);pt(u,end,l,tag,1,.792*f)
    quad()
    // Chamfer at the lower edge and a narrow shaded butt underneath it.
    const e=r===0?-.027:-.004
    pt(u,beg+.001,l+e,tag,-.06,.607*f);pt(v,beg+.001,l+e,tag,-.06,.613*f)
    pt(v,beg,l+lip,tag,0,.792*f);pt(u,beg,l+lip,tag,0,.765*f)
    quad()
    for(let edge of [-1,1]){
       if(edge<0?u>-w*.5+.002:v<w*.5-.004)continue
       const x=edge>0?v:u,y=edge>0?beg:end,z=edge>0?end:beg
       pt(x,y,l-.001,tag,0,.668*f);pt(x,z,l-.001,tag,0,.679*f)
       pt(x,z,l+(edge>0?.0003:lip),tag,0,.766*f);pt(x,y,l+(edge>0?lip:.0003),tag,0,.766*f)
       quad()
    }
 }
 for(let r=0;r<n;r++){
   const tag=salt+13.459*r,lip=lap*(.85+.32*noise(17+r))
   const beg=start+r*step,end=beg+step+.002
   if(!r&&drip){
     let u=-w*.5
     while(u<w*.5-.002){
        let v=u+.103+.142*noise(++num+75)
        if(v>w*.5-.082)v=w*.5
        const d=beg+.011*(noise(406+num)-.5)
        course(u,v-.0021,d,end,lip*(.823+.274*noise(num+201)),tag,r,.906+.195*noise(num+357))
        u=v
     }
   }else course(-w*.5,w*.5,beg,end,lip,tag,r)
 }
}
function splitOak(){
 const mat=surface('weathered_brown_planks')
 mat.vertexColors=true;mat.normalScale.set(.426,.281)
 mat.polygonOffset=true;mat.polygonOffsetFactor=-.32;mat.polygonOffsetUnits=-1
 mat.onBeforeCompile=s=>{
   const prefix='varying vec4 roofCourse;\n'
   s.vertexShader=prefix+'attribute vec4 cut;\n'+s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    roofCourse=cut;
   `)
   s.fragmentShader=prefix+`
      float shakes(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.1235,.1937));
        h+=dot(h,h.yxz+33.33);
        return fract((h.x+h.y)*h.z);
      }
   `+s.fragmentShader.replace('#include <map_fragment>',`
     vec2 span=roofCourse.xy;
     float tag=roofCourse.z;
     float w=max(.00013,max(fwidth(span.x),fwidth(span.y)));
     float close=1.-smoothstep(.008,.061,w);
     float face=roofCourse.w;
     // A row follows the split, with slight differences from edge to edge.
     float raw=span.x+.183*fract(tag*1.367)+.0028*face*sin(tag*211.);
     float lane=floor(raw/.386);
     float left=raw-.386*lane;
     float size=.111+.152*shakes(vec2(lane,tag));
     float next=step(size,left);
     float id=lane*2.+next;
     float grain=shakes(vec2(tag,id));
     float salt=shakes(vec2(id+77.,tag));
     float sx=left-size*next;
     float end=mix(size,.386-size,next);
     vec3 board=texture2D(map,vMapUv).rgb;
     vec3 saw=texture2D(map,vMapUv*.36+vec2(.461,.126)).rgb;
     float edge=min(sx,end-sx)+.003*(board.g-.39);
     float wood=.49*board.r+.35*board.g+.16*board.b;
     float dry=.217+.642*wood+.208*saw.r;
     // Worn to silver away from the next overlap. A little color
     // survives at the sheltered edges and on more recent repairs.
     vec3 timber=mix(vec3(dry),board*.826+vec3(.122),.336);
     timber*=mix(vec3(1.13,1.012,.977),vec3(.902,1.022,1.334),salt);
     float split=1.-smoothstep(.00075-w*.46,.0024+w*.522,edge);
     float checks=abs(sx-end*(.158+.651*salt)+.0013*sin(173.*span.y+tag));
     float crack=(1.-smoothstep(.0007,.0024+w*.472,checks))*step(.74,grain)*(1.-smoothstep(.055,.583,face));
     float scar=(1.-.612*split)*(1.-.623*crack);
     float bevel=exp(-213.*abs(edge-.0043));
     float faded=(.668+.647*grain+.129*(saw.r-.48))*scar+.081*bevel;
     float streak=sin(.45*span.y+1.82*span.x+tag*.14);
     float drip=smoothstep(.522,.706,saw.g*.863+.062*streak+.283*(1.-smoothstep(.015,.751,span.y)));
     float lip=mix(1.,.764,smoothstep(.783,.994,face));
     timber*=mix(.966,faded,close)*mix(.941,lip,close);
     timber*=mix(vec3(1.),vec3(.538,.691,.493),.843*drip);
     diffuseColor.rgb*=timber;
   `).replace('#include <color_fragment>',`
     #include <color_fragment>
     if(roofCourse.w<0.)totalEmissiveRadiance+=diffuseColor.rgb*mix(.175,.049,smoothstep(.01,.043,fwidth(roofCourse.x)));
   `)
 }
 return mat
}
function setRooflines(){
 const oak=splitOak()
 for(const {i,k,position,uv,sill,color,index}of roofStrips.values()){
   const g=new T.BufferGeometry()
   for(let [id,list,d] of [['position',position,3],['uv',uv,2],['cut',sill,4],['color',color,3]])
      g.setAttribute(id,new T.Float32BufferAttribute(list,d))
   g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
   const strips=mesh(g,oak)
   strips.castShadow=false;strips.receiveShadow=true
   strips.matrixAutoUpdate=false
   sceneryTiles.push({o:strips,u:(i+.5)*roofTileSize,v:(k+.5)*roofTileSize,r:roofTileSize*.78+92,roof:true})
 }
 roofStrips.clear()
}

// Look up from the street. Even on a low eave the row of exposed ends
// is as conspicuous as the surface of the roof itself.
function dripEdge(b,s,run,slope,trim){
 const {u,v,w,H,y}=b
 const h=y+H,at=v+s*run
 const c=cos(slope),f=sin(slope)
 const open=b.style==='barn'||b.style==='shed'||b.siding?.oldHouse
 const oak=open?0x826044:trim
 const count=Math.ceil(w/(open?.681:.481))
 // framing tails are trimmed off plumb
 for(let j=0;j<=count;j++){
    const x=u+(j/count-.5)*(w+.152)
    let stagger=.013*grainAt(x,v)
    let d=.221+stagger
    put(cube,x,h-.115/c+d*f,at-d*c*s,.106,.151,.471-.04*f,oak,s*slope)
    if(!open)put(cube,x,h-.162,at-s*.043,.121,.126,.142,trim)
 }
 put(cube,u,h-.059,at+s*.087,w+.671,.194,.052,open?0x674d3a:trim)
 put(cube,u,h+.022,at+s*.112,w+.723,.041,.051,0x705138)
 if(!open)put(cube,u,h-.146,at+s*.118,w+.691,.031,.069,trim)
}
function dressDormer(x,h,z,s,roofCol,trim){
 for(let l of [-1,1]){
    const a=x+l*.425
    put(shingle,a,h+.92,z,1.06,.126,1.89,roofCol,0,0,-l*.45)
    layShingles(a,h+.92,z,l,0,.45,1.89,1.06,.126,roofCol)
    put(cube,a,h+.871,z+s*.894,1.077,.109,.102,trim,0,0,-l*.45)
    put(cube,x+l*.832,h+.643,z,.084,.16,1.883,trim)
    put(cube,x+.646*l,h,z+s*.733,.097,1.376,.107,trim)
 }
 // Close the triangle over the sash with three rows of weatherboards.
 for(let i=0;i<4;i++){
    put(cube,x,h+.759+i*.099,z+.691*s,1.371-.332*i,.111,.348,0x9d7959)
 }
 put(cube,x,h+1.162,z,.158,.144,1.959,0x6d503d)
 put(cube,x,h+.517,z+.801*s,.93,.114,.079,trim)
 put(cube,x,h-.523,z+.806*s,.969,.087,.201,trim)
}
