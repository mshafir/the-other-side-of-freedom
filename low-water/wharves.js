// Trestles, scarfed planks and mooring piles. The crests of the boards
// follow the walkable surface in land.js. Lashings and seams stay on their
// own board in the normal map even when viewed along the grain.
const quayPlank=new T.BoxGeometry(1,1,1,7,2,5)
const driftPile=new T.CylinderGeometry(.863,1,1,17,9)
const tarLine=new T.TorusGeometry(1,.086,7,29)
const ferryBolt=new T.CylinderGeometry(1,1,1,7)
{
 const p=quayPlank.attributes.position
 for(let i=0;i<p.count;i++){
   let a=p.getX(i),b=p.getY(i),d=p.getZ(i)
   let y=b-Math.pow(abs(d)*2,5)*.024-Math.pow(abs(a)*2,7)*.016
   p.setXYZ(i,a+.0022*sin(d*7.47+a*5.36),y+.013*cos(a*6+d*3),d)
 }
 quayPlank.computeVertexNormals()
 const f=driftPile.attributes.position
 for(let i=0;i<f.count;i++){
   let a=f.getX(i),b=f.getY(i),d=f.getZ(i)
   let ang=Math.atan2(a,d)
   let r=1+.056*sin(ang*4+b*7)+.026*cos(ang*7-b*6.3)
   f.setXYZ(i,a*r,b+(b>.49?.003*Math.cos(ang*5)*hypot(a,d):0),d*r)
 }
 driftPile.computeVertexNormals()
}
function landingSurface(part){
 const pile=part===driftPile
 const timber=pile?'bark_willow':'old_planks_02'
 const m=new T.MeshStandardMaterial({
   map:texture(timber+'Diffuse'),normalMap:texture(timber+'nor_gl'),
   roughness:.796,normalScale:new T.Vector2(.84,.84)
 })
 m.customProgramCacheKey=()=>pile?'cut-piles':'quay'
 const vars='varying vec3 boardLocal,worldAtQuay;varying float layPlank;\n'
 m.onBeforeCompile=s=>{
   s.vertexShader=vars+s.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     boardLocal=position;worldAtQuay=(instanceMatrix*vec4(position,1.)).xyz;
     float order=instanceMatrix[3].z*3.12316+instanceMatrix[3].x*1.29;
     layPlank=fract(38.3611*sin(order*4.3145));
     ${pile?`
       vMapUv=uv*vec2(.616,dims.y*.71143)+vec2(layPlank,layPlank*3.);
     `:`
       float which=floor(layPlank*6.998);
       float slice=abs(normal.y)>.5?position.z:position.y;
       vMapUv=vec2((which+.521+slice*.743)/7.,position.x*dims.x*.337+layPlank*2.755+slice*.006);
       if(abs(normal.x)>.5)vMapUv=vec2((which+.5+position.z*.79)/7.,position.y*.067+layPlank);
     `}
     vNormalMapUv=vMapUv;
   `)
   s.fragmentShader=vars+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 p=worldAtQuay;
     float grain=texture2D(map,vMapUv*vec2(.353,1.773)).r;
     float wash=texture2D(map,p.xz*.155+p.y*.164).r;
     ${pile?`
       float algae=1.-smoothstep(.312,.633,p.y+(wash-.44)*.276+grain*.083);
       float bled=1.-smoothstep(.524,.897,p.y-.163*grain);
       diffuseColor.rgb*=mix(vec3(.9,.847,.74),vec3(.139,.197,.117),algae);
       diffuseColor.rgb*=1.-.351*bled;
       float top=step(.486,boardLocal.y);
       float radial=length(boardLocal.xz-vec2(.097,.053));
       float ring=sin(radial*131.24+2.*grain+wash*3.);
       vec3 inside=vec3(.271,.189,.124)*(.63+.94*grain+.089*ring);
       diffuseColor.rgb=mix(diffuseColor.rgb,inside,top*.884);
       float wet=.753*bled;
     `:`
       float gash=smoothstep(.328,.499,abs(boardLocal.x));
       float trace=.28+.82*wash+.341*grain;
       float lip=smoothstep(.416,.505,abs(boardLocal.z));
       float moisture=cos(p.x*1.73+p.z*.567+wash*6.75)+.594*sin(p.z*2.134+grain*2.18);
       float wet=smoothstep(.493,1.34,moisture+.31*gash)*(p.y>4.?.038:1.);
       float seam=max(lip*.451,gash*.276);
       diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(.001)),vec3(1.121))*trace*(1.-seam)*(1.-.284*wet);
       diffuseColor.rgb*=.873+.331*layPlank;
       diffuseColor.rgb*=mix(vec3(.623,.684,.626),vec3(1.),smoothstep(.466,.783,p.y));
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rrr*vec3(.83,.773,.733),.348+.13*wash);
     `}
   `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor=mix(.844,worldAtQuay.x<670.?.342:.524,wet);
   `).replace('#include <opaque_fragment>',`
     float sheen=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.61);
     outgoingLight+=vec3(.181,.238,.299)*sheen*wet*(worldAtQuay.x<670.?1.:.421);
     #include <opaque_fragment>
   `)
 }
 return m
}
function ironHeads(u,w,len){
 // Hand-forged heads in pairs over each carrying timber.
 for(let z=-len;z<5.595;z+=.32){
   for(let along of [-1,1]){
     const x=u+along*w*.36,offset=.011*sin(z*42+u)
     for(let v of [-1,1]){
       const blue=sin(u+z*99+v*along)
       if(blue<-.921)continue
       put(ferryBolt,x+offset,.781,z+.094*v,.013,.006,.014,blue<-.47?0x795231:0x473529,0,blue*7)
     }
   }
 }
}
function quayRope(x,v,r,layers,level=.821){
 for(let i=0;i<layers;i++){
   const a=r+.009*sin(i*3.763)
   put(tarLine,x+.009*cos(i*3),level+i*r*.134,v+.013*sin(i*5),a,a,a, i%3?0xa37c4c:0xb29265,HALF+.051*cos(i),.018*i,.577)
 }
}
const birdPosts=[]
function timberPiling(x,z,w,h,s,n){
  if(n<2)birdPosts.push({u:x,v:z,h:h/2-.169,s,n})
  put(driftPile,x,-.169,z,w,h,w,0x796451,0,5*cos(x+z))
  if(!n||n%4===3){
    const knot=s*sin(z)
    quayRope(x,z,.162,5,1.035+.029*knot)
    if(!n)for(let i=0;i<2;i++)put(tarLine,x,.971+i*.025,z,.162,.162,.157,0x7f6241,HALF+.143*s,.07,1.33)
  }else if(n%3===2){
    const top=h/2-.284
    put(lathe,x,top,z,.147,.064,.147,0x483c2c)
    put(ferryBolt,x+.138*s,top,z,.021,.047,.021,0x392e21,0,0,HALF)
  }
}
function storesOnPier(u,w,len){
 // Batches wait for loading by the shore and leave the gangway open. Keep
 // the narrow ferry steps and the steps onto the stranded lighter unobstructed.
 if(u===-116||u===-19)return
 const seed0=seed;seed=(72478+Math.abs(u*71.81))|0
 for(let a of [-1,1]){
   const run=w>4.3?2:1
   for(let k=0;k<run;k++){
     const v=-len+(.27+1.42+2.8*((Math.abs(u)%2?0:2)+(a===1?1:0)+k*(u===209?1:2)))
     const b=u===209?-5.164+2.8*k+(a>0?.238:0):v
     if(b>2.017||b< -len+.9)continue
     const m=u+a*(w/2-.68)
     const style=u===209?(a>0?1+k:3+k):Math.floor(rand()*6)
     let footprint=[.84,1.41]
     if(style===0){
        for(let i=0;i<3;i++)flourBag(m+.094*sin(i*3.61),.799,b-.43+.43*i,.633+j(.17),i!==2,j(.32))
     }else if(style===1||style===4){
        for(let i=0;i<2;i++){
          const h=.769+j(.264)
          packageRig.push(['cask',m+j(.15),b-.41+i*.83,h,rand()*PI,.762])
        }
     }else if(style===2){
        onScantlings(m,.791,b,.977,1.447)
        bundle(m,.947,b,.913,.67,1.377,0xb7966b)
        if(w>4.1)bundle(m+.067,1.548,b+.118,.76,.486,1.122,0xa79c81)
        footprint[0]=1.003
     }else if(style===3){
        let q=.379
        quayRope(m,b,q,7)
        for(let i=0;i<3;i++)quayRope(m,b,q-.069*i,2,.913)
        packageRig.push(['basket',m+.045,b+.754,.521,1.13,.78])
        footprint=[.724,1.041]
     }else{
        let planks=Math.floor(7+rand()*4)
        for(let i=0;i<planks;i++){
           put(sawpit,m+j(.1),.818+i*.087,b+j(.176),1.84+j(.119),.082,.671, i%3?0x92744f:0xb08869,0,HALF+j(.04))
        }
        for(let v of [-1,1])put(sawpit,m,.857+planks*.087,b+v*.541,1.174,.077,.138,0x765940,0,j(.104))
        footprint=[.987,1.956]
     }
     wall(m,b,footprint[0],footprint[1],.938)
   }
 }
 seed=seed0
}


// Beside the landing wharf a broader apron takes the weight of the crane.
// Three courses of longer joists rest on paired piles at the river edge.
const clearingPegs=[]
function layApron(){
 const saved=seed
 seed=12850
 apronLaid=true
 for(let r of clearingPegs)r.open=true
 for(let i=0;i<30;i++){
    const z=-3.13+.316*i
    const joint=216.2+(i%3)*1.591+j(.64)
    for(let [a,b]of [[211.69,joint],[joint,223.143]]){
       put(quayPlank,(a+b)/2,.677+j(.009),z,b-a-.014,.204,.311+j(.005),pick([0xa38a71,0xaf9b81,0xac9177]),0,j(.00067))
       for(let x of [a+.109,b-.109]){
         put(ferryBolt,x,.782,z+.082,.014,.007,.014,0x392b20)
         put(ferryBolt,x,.782,z-.082,.015,.007,.015,0x564a39)
       }
    }
 }
 for(let i=0;i<5;i++){
    const x=212.422+i*2.568
    put(quayPlank,x,.511,1.278,.226,.24,9.461,0x6f5442)
    for(let z of [-3.056,-1.285,1.224]){
       let top=z===-3.056?1.366+j(.241):.431
       if(top>1&&i!==2){
          timberPiling(x,z,.177,2*(top+.169),i<2?-1:1,3)
          wall(x,z,.335,.355,top-.69)
       }else put(driftPile,x,-.505,z,.213,1.911,.213,0x756048)
    }
    if(i<4)put(sawpit,x+1.285,-.297,-3.271,3.19,.171,.181,0x79604b,0,0,i%2?.539:-.539)
 }
 for(let z of [-3.063,-1.279,1.212])put(quayPlank,217.557,.351,z,11.272,.17,.379,0x7d624b)
 for(let i=0;i<3;i++){
    const z=.117+1.181*i
    put(sawpit,223.225,.587+.039*i,z,.171,.17,1.249,0x5a4531)
 }
 for(let z of [-2.8,-.2,2.4]){
    put(driftPile,223.098,-.211,z,.149,2.652,.164,0x66513c)
    wall(223.098,z,.26,.26,.62)
 }
 // Stack the unshipped hogsheads in pairs behind the handling area.
 for(let i=0;i<3;i++){
   const u=221.15+i*.766
   for(let k=0;k<2;k++)packageRig.push(['cask',u+j(.032),3.53+k*.801+j(.061),.793+j(.052),rand()*6,.779])
 }
 wall(221.919,3.92,2.216,1.424,.817)
 for(let [u,v]of [[214.498,-1.935],[215.265,-2.143]]){
   quayRope(u,v,.316,8)
   wall(u,v,.629,.602,.48)
 }
 // Three pieces of dunnage keep the chimes clear of wet boards.
 for(let i=-1;i<=1;i++){
   let a=1.837+i*.275
   const u=218+4.25*sin(a),v=-.61-4.25*cos(a)
   for(let s of [-1,1])put(quayPlank,u+.216*s,.832,v,.114,.109,.864,0x81613b)
   wall(u,v,.721,.832,.941)
 }
 wall(218,-.23,1.946,1.566,1.379)
 wall(218,-.598,.563,.584,5.43)
 wall(217.059,.041,.336,.631,2.133)
 wall(219.146,.027,.438,.491,1.446)
 // Wheel sleepers and iron dog across the apron.
 for(let x of [217.277,218.704])put(sawpit,x,.822,-.411,.237,.082,2.209,0x805934)
 seed=saved
}
