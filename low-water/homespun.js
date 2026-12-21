// Cut on a single width, with one long felled seam, the mouth gathered
// under cord. At this range the folds ought to interrupt the silhouette.
// The centre of the knot and the base stay in the old cargo footprint.
function fullBag(){
 const rings=[
    [0,-.471],[.239,-.483],[.353,-.479],[.401,-.464],[.448,-.422],[.46,-.389],
    [.478,-.347],[.491,-.319],[.492,-.289],[.5,-.248],[.499,-.208],[.5,-.176],
    [.493,-.133],[.495,-.092],[.486,-.051],[.48,-.023],[.471,.018],[.474,.051],
    [.46,.089],[.449,.123],[.427,.153],[.405,.18],[.363,.213],[.328,.237],
    [.286,.259],[.264,.276],[.219,.305],[.176,.324],[.152,.342],
    [.116,.357],[.109,.367],[.114,.406],[.122,.424],[.147,.442],
    [.172,.465],[.183,.486],[.189,.497],[.183,.504],[.17,.503],[.163,.496],
    [.142,.474],[.123,.451],[.101,.433],[.074,.405],[0,.386]
 ]
 const slices=68,span=rings.length
 const g=new T.LatheGeometry(rings.map(p=>new T.Vector2(...p)),slices)
 const {position:p,uv}=g.attributes
 function line(d,b){return Math.exp(-b*d*d)}
 for(let i=0;i<=slices;i++){
    const a=tau*i/slices,u=sin(a),v=cos(a)
    for(let j=0;j<span;j++){
       const [radius,y]=rings[j],k=i*span+j
       // The fine pleats converge as the cloth runs up to the drawstring.
       const neck=smooth((y-.021)*2.986)
       const lip=clamp((y-.408)*11.281)
       const belly=1-smooth((y+.401)*.838)
       const corner=line(v,6.273)*line(y+.405,46.13)
       const warp=a+.117*sin(2*a+y*5)+.278*y+.087*sin(5*a-y)
       let pucker=.037*sin(11*warp+3.9*y)+.016*cos(5*warp-.721)+.052*sin(7*warp+2)
       pucker+=.053*sin(15*warp-1.26)+.042*cos(14*warp-3.52)
       const longFold=.087*line(sin(4*a+2*y+.374*cos(3*a)),14)
       const angled=y+.14-.213*sin(a+.67)-.036*cos(a*2)
       const cross=.016*line(angled,411)-.034*line(angled+.044,494)+.013*line(angled+.089,212)
       const low=y+.338+.075*sin(5*a+y*1.67)+.097*cos(3*a)
       const twist=.024*line(low-.016,331)-.037*line(low+.035,594)
       const squash=(u**4+v**4)**(-.074*belly)
       const frail=.025*sin(7*warp+y*7)+.009*sin(17*a-5*y)+.008*sin(18*a-14*y)
       const pinch=Math.max(.26,1-.702*line(y-.379,1594))
       let r=radius*squash*(1+.173*corner+.046*cos(2*a-.622)+
           pucker*(.36+1.252*neck+lip)*pinch+frail-longFold*(.28+neck*.85))
       r+=(cross*line(cos(a+.645),1.48)+twist)*smooth(radius*3.37)
       const side=1-neck*.681
       const x=u*r+.071*y+.019*side*sin(8*y+.458)
       const z=v*r+.061*y-.012*side*cos(7*y+.769)
       const h=y+smooth(13*radius)*((.016*sin(3*a+2.773)+.015*cos(7*a)+.016*cos(a))*lip
         -.043*corner+.0115*sin(7*a+2.371*y)*side+.006*side*sin(4*a+11*y))
       p.setXYZ(k,x,h,z)
       uv.setXY(k,i/slices,clamp(.483+y+.002*cos(13*a+y*6)))
    }
 }
 g.computeVertexNormals()
 // Share the normal across the cut. A bag has only one longitudinal seam.
 const n=g.attributes.normal
 for(let k=0;k<span;k++){
    const j=slices*span+k
    const sum=new V().fromBufferAttribute(n,k).add(new V().fromBufferAttribute(n,j)).normalize()
    n.setXYZ(k,sum.x,sum.y,sum.z)
    n.setXYZ(j,sum.x,sum.y,sum.z)
 }
 return g
}


// An undyed, alternating warp and weft. The coarse linen at Colonial
// Williamsburg, 1955-453, has 22 and 20 threads per inch. This tile spans
// four inches. The small normal map and the yarn colour share its mip chain.
let towMaps
function linenForBags(){
 if(towMaps)return towMaps
 const w=440,n=w*w,heights=new Float32Array(n)
 const light=new Uint8Array(n*4),relief=new Uint8Array(n*4)
 let state=498731
 const pr=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)*2.3283064365386963e-10)-.5
 const wrap=Array.from({length:88},pr),across=Array.from({length:80},pr)
 for(let y=0;y<w;y++){
    const row=y*80/w
    const shift=.041*cos(tau*4*y/w)+.023*sin(tau*17*y/w)
    for(let x=0;x<w;x++){
       const i=y*w+x,a=x/5+.5+shift+pr()*.073,b=row+.491+.057*cos(tau*3*x/w)+.046*pr()
       const u=Math.floor(a),v=Math.floor(b),warp=wrap[u%88],weft=across[v%80]
       const da=2*abs(a-u-.5),db=2*abs(b-v-.5)
       const up=Math.max(0,1-da*da*(.98+.24*warp)),acrossFace=Math.max(0,1-db*db*(.967+.226*weft))
       const high=(u+v)%2
       const top=high?up:acrossFace,low=high?acrossFace:up
       const rise=top*.66+low*(.36-.206*top)
       const fuzz=pr(),dyed=high?warp:weft
       heights[i]=rise+dyed*.153+fuzz*.074
       const p=clamp(.374+rise*.74+dyed*.162+fuzz*.213)
       light[4*i]=Math.round(255*p);light[4*i+1]=Math.round(250*p);light[4*i+2]=Math.round(238*p);light[4*i+3]=255
    }
 }
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
    const i=y*w+x
    const dx=heights[y*w+(x+w-1)%w]-heights[y*w+(x+1)%w]
    const dy=heights[(y+w-1)%w*w+x]-heights[(y+1)%w*w+x]
    const l=127/Math.sqrt(dx*dx+dy*dy+.58*.58)
    relief[i*4]=128+dx*l;relief[i*4+1]=128+dy*l
    relief[i*4+2]=128+.58*l;relief[i*4+3]=255
 }
 function tile(bytes){
    const t=new T.DataTexture(bytes,w,w)
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
    t.generateMipmaps=true;t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=4;t.needsUpdate=true
    return t
 }
 const face=tile(light),bump=tile(relief)
 face.repeat.set(15,7.8);bump.repeat.copy(face.repeat)
 return towMaps={map:face,normalMap:bump,stitches:sackMending()}
}


function sackMending(){
 // A mended tear, two rows of running stitch on a flat seam and a few
 // double-cross initials. All markings here belong to invented customers.
 const ink=painted((c,w,h)=>{
    let state=6124
    function j(d){return d*((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296-.5)}
    c.fillStyle='#fff';c.fillRect(0,0,w,h)
    c.lineCap='round';c.lineJoin='round'
    function stroke(a,b,x,y,r,col){
       c.beginPath();c.moveTo(a,b);c.lineTo(x,y)
       c.strokeStyle=col;c.lineWidth=r;c.stroke()
    }
    function stitch(x,y,a,b,col='#e5d3b8'){
       stroke(x-.5,y+.52,a,b+.625,2.63,'#2e2013c0')
       stroke(x,y,a,b,1.627,col)
       stroke(x,y+.13,a,b,.66,'#ffedbf85')
    }
    const X=1186
    const offset=y=>1.785*sin(y*.039)+2.66*sin(y*.014)+.419*sin(y*.16)
    for(let i=0;i<h;i++){
       const x=X+offset(i)
       const a=c.createLinearGradient(x-14,0,x+19,0)
       for(const [v,k] of [[0,'#fff'],[.102,'#cbc5b9'],[.142,'#7b6d62'],[.176,'#fff'],[.27,'#fbfbfd'],[.68,'#eee9d4'],[.736,'#ad9c86'],[.779,'#e3e1dc'],[1,'#fff']])a.addColorStop(v,k)
       c.fillStyle=a;c.fillRect(x-14,i,34,1)
    }
    for(let i of [-7.12,7.171]){
       for(let y=10;y<h;y+=5.11+j(1.372)){
          let a=X+i+offset(y)+j(.76)
          stitch(a,y,a+j(1.247),y+3.917+j(.865))
       }
    }
    for(let x=1;x<w;x+=5.35){
       const y=11.125+j(2.716)
       stitch(x,y,x+3.272,y+j(1.643))
    }
    function eye(x,y){
       c.beginPath();c.arc(x,y,7.464,0,tau)
       c.fillStyle='#201e14';c.fill()
       for(let i=0;i<23;i++){
          const a=i*tau/23+j(.026),r=8.811+j(1.847)
          stitch(x+cos(a)*4.911,y+sin(a)*4.911,x+cos(a)*r,y+sin(a)*r)
       }
    }
    eye(X-21,80);eye(X+23,83)
    const alphabet={
      B:['11110','10001','10001','11110','10001','10001','11110'],
      W:['10001','10001','10001','10101','10101','10101','01010'],
      S:['01111','10000','10000','01110','00001','00001','11110'],
      M:['10001','11011','10101','10101','10001','10001','10001'],
      T:['11111','10101','00100','00100','00100','00100','01110']
    }
    function name(text,x,y){
       for(let letter of text){
          let grid=alphabet[letter]
          for(let i=0;i<grid.length;i++)for(let k=0;k<grid[i].length;k++)if(grid[i][k]==='1'){
             let a=x+k*4.345+j(.784),b=y+i*4.325+j(.631)
             if(j(1)>.486)continue
             let q='#bf822c'
             stroke(a,b,a+4+j(1),b+4,2.32,q);stroke(a+4,b,a,b+4+j(.98),1.75,'#dba345')
             if(j(1)>.034)stroke(a+2,b,a+2,b+4,1.39,'#975e27')
          }
          x+=31+j(2)
       }
    }
    name('SW',345,344)
    name('MTB',400,514)
    const t=694
    stroke(t,581,t+1,596,4,'#54402f')
    stroke(t+1,596,t-5,601,4,'#54402f')
    stroke(t-5,601,t+5,626,3,'#54402f')
    for(let i=-2;i<17;i++){
       let x=t-3-4.43*sin(i*.239),y=579+i*3.174
       stitch(x-3+j(4),y+j(1.382),x+9+j(4.635),y+1+j(1.6),'#978466')
    }
    for(let i=0;i<35;i++){
       let x=t+j(60),y=602+j(78)
       stroke(x,y,x+.1,y+j(5),1.44,'#9c67555c')
    }
 },1536,792)
 ink.wrapS=T.RepeatWrapping
 ink.anisotropy=4
 return ink
}


function mealCloth(){
 const {map,normalMap,stitches}=linenForBags()
 const m=new T.MeshLambertMaterial({color:0xfff4e2,map,normalMap,side:T.DoubleSide})
 m.normalScale.set(.759,.759)
 m.customProgramCacheKey=()=>'mealSack'
 m.onBeforeCompile=s=>{
    s.uniforms.mendMap={value:stitches}
    s.uniforms.soiled={value:texture('dirt_floorDiffuse')}
    const between='varying vec4 sack;varying float bales;\n'
    s.vertexShader=between+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       bales=.81;
       #ifdef USE_INSTANCING
          bales=fract(dot(abs(instanceMatrix[3].xz),vec2(7.17154,9.3213)));
          float drape=(bales-.5)*.196*position.y*(.31-position.y);
          float outward=sin(6.2831853*uv.x+36.*bales)*sin(position.y*24.-bales*14.3+uv.x*12.566371);
          transformed.xz*=1.+outward*.039*(1.-smoothstep(.061,.46,position.y));
          transformed+=vec3(drape*sin(23.*position.y),0.,.85*drape);
       #endif
       sack=vec4(uv,position.y,dot(normal,vec3(position.x,0.,position.z)));
    `)
    s.fragmentShader=between+'uniform sampler2D mendMap,soiled;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 uvS=sack.xy;
       vec2 dirtUV=vec2(uvS.x*3.017,uvS.y*1.7)+bales*.6151;
       float small=texture2D(soiled,dirtUV).r;
       float oil=texture2D(soiled,vec2(1.866,.729)*uvS+vec2(.732,.916)*bales).r;
       float low=1.-smoothstep(-.478,-.159,sack.z+oil*.17);
       float foot=1.-smoothstep(-.492,-.416,sack.z);
       float gathered=smoothstep(.285,.393,sack.z)*(1.-smoothstep(.398,.484,sack.z));
       float turn=smoothstep(.316,.462,sack.z)*(1.-smoothstep(-.033,.162,sack.w));
       float dip=1.-smoothstep(.003,.04,abs(sack.z-.377));
       float high=1.-smoothstep(.001,.012,abs(sack.z-.49));
       vec3 seam=texture2D(mendMap,uvS).rgb;
       float useSeam=uvS.x>.19&&uvS.x<.35?(uvS.y<.45?step(.53,bales):1.-step(.48,bales)):1.;
       float spread=1.-smoothstep(.02,.121,abs(uvS.y-.619+.089*bales));
       float mottle=.964+.817*(oil-.41)+.822*(small-.39);
       mottle=clamp(mottle,.565,1.193);
       vec3 dust=mix(vec3(1.),vec3(.59,.453,.362),low*.69+.168*spread*(1.-oil));
       dust*=mottle*(1.-.186*low-.261*foot);
       dust*=(1.-.47*gathered)*(1.-.418*turn)*(1.-.471*dip)*(1.-.236*high);
       diffuseColor.rgb*=dust*mix(vec3(1.),seam,useSeam*(uvS.x>.74?.714:1.));
    `)
 }
 return m
}

