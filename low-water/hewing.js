// What one Middlesex family called a large Dutch barn. They said only
// the frame remained. Dimensions here refer to a Bergen County comparison.
// Axes are metres left and right, up, and along the threshing floor.
const bentRows=[5.76,1.92,-1.92,-5.76],spanH=3.2786,plateH=5.147
const plankTop=3.394,ladderAt=1.568
const atRail=h=>6.173+.261*(plankTop-h)
const longOak=splitStick('pale')
const dryPeg=new T.CylinderGeometry(.994,1,1,12)
const cutTimber=new T.BoxGeometry()
function timberTone(){
 const m=surface('weathered_brown_planks')
 m.normalScale.set(.873,1.029)
 m.customProgramCacheKey=()=>'hewn-oak'
 m.onBeforeCompile=shader=>{
   const part='varying vec3 timberUv;varying vec4 tLocal;\n'
   shader.vertexShader=part+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 base=instanceMatrix[3].xyz;
      float k=fract(base.x*13.256+base.y*11.13+base.z*7.6951);
      float side=abs(normal.x)>.61?position.z:position.x;
      float lengthwise=position.y*length(instanceMatrix[1].xyz);
      float section=abs(normal.x)>.61?length(instanceMatrix[2].xyz):length(instanceMatrix[0].xyz);
      float pattern=side*section*.211+.071+floor(k*6.)/6.;
      float sliver=fract((k+side*.147)*7.813);
      vMapUv=vec2(lengthwise*.267+k*6.45,pattern+.0027*cos(lengthwise*2.518+k*14.72));
      vNormalMapUv=vMapUv;
      timberUv=vec3(side,lengthwise,k);
      tLocal=vec4(position,abs(normal.y));
   `)
   shader.fragmentShader=part+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float k=timberUv.z,t=timberUv.y,a=timberUv.x;
      vec3 old=texture2D(map,vMapUv*vec2(.591,.471)).rgb;
      float edge=1.-smoothstep(.006,.183,.5-abs(a));
      float open=texture2D(map,vMapUv.yx*.684).r;
      float grain=texture2D(map,vMapUv*vec2(.438,2.114)).g;
      float cut=fract(t*9.127+sin(t*21.136)*.153+k*5.+a*.48);
      float adze=smoothstep(.72,.939,cut)*smoothstep(.271,.629,grain);
      float tint=.813+.57*old.r+.248*(grain-.41)+.246*adze;
      vec2 end=tLocal.xz+vec2(k-.614,.437-k);
      float split=sin(atan(end.y,end.x)*5.+k*12.+open*1.452);
      float ring=sin(length(end)*107.+grain*6.7);
      vec3 chip=vec3(.23,.163,.093)*(.464+grain+.18*ring)*(1.-.61*(1.-smoothstep(.02,.134,abs(split))));
      vec3 body=diffuseColor.rgb*tint*(1.+.34*edge);
      body=mix(body,vec3(.172,.147,.111)*(.55+grain),.281*old.r+.143);
      diffuseColor.rgb=mix(body,chip,smoothstep(.73,.968,tLocal.w));
   `)
 }
 return m
}
function frameYard(){
 const saved=seed;seed=37821
 const U=farmX,Z=farmZ,Y=farmH
 const oak=[0xad876a,0x9c7551,0xb78c64,0x996f50,0x92745a,0xab8a68]
 const peg=[0xe1b280,0xce9d6a,0x7e5534]
 function stick(x,h,z,u,k,v,w=.19,d=.19,color=pick(oak),g=longOak){
   const dir=new V(u-x,k-h,v-z)
   put(g,U+(x+u)*.5,Y+(h+k)*.5,Z+(z+v)*.5,w,dir.length(),d,color,dir.normalize())
 }
 function pin(x,h,z,axis=0,r=.016,len=.303){
    put(dryPeg,U+x,Y+h,Z+z,r,len,r,pick(peg),HALF,axis)
 }
 function mark(x,h,z,n){
    // Paired marriage marks, scored on the face with a race knife.
    for(let i=0;i<n;i++){
       const a=x+i*.024-.012*(n-1)
       stick(a-.007,h-.041,z,a+.006,h+.041,z,.0056,.0037,0x45372c,cutTimber)
    }
 }
 function roughFoot(u,v,w){
   for(let [j,h]of [[0,.159],[1,.111]]){
     const a=U+u,b=Z+v
     put(rock,a+j*.028,Y+.053+j*.135,b,w*(1.43-.37*j),h,w*(1.214-.31*j),pick([0x918878,0x786c5e,0x6b5c4a]),.011,j*.316)
   }
 }
 // The centre was boarded. Most of the outer animal aisles are bare.
 let l=-3.167
 while(l<3.141){
   let w=Math.min(3.17-l,.34+j(.115))
   const seam=-4.731+rand()*9
   for(let [a,b]of [[-5.86,seam],[seam,5.86]]){
      put(quayPlank,U+l+w*.5,Y+.072+j(.004),Z+(a+b)/2,b-a-.012,.079,w-.011,
         pick([0x85715e,0xa88c6e,0x968270,0x957962,0xb3a082]),0,HALF)
      for(let s of [-1,1])for(let t of [a+.073,b-.073])put(ferryBolt,U+l+w*.5+s*w*.332,Y+.113,Z+t,.009,.007,.009,0x4d4134)
   }
   l+=w
 }
 for(let e of [-1,1]){
    stick(-3.14,.032,5.89*e,3.14,.032,5.89*e,.126,.16)
    stick(6.626*e,.156,-6.06,6.626*e,.156,-2.14,.181,.172)
    stick(6.626*e,.156,1.89,6.626*e,.156,5.896,.181,.172)
    for(let q of [-4.14,4.23])wall(U+e*6.626,Z+q,.16,3.637,.23)
 }
 for(let [i,z]of bentRows.entries()){
    const tenon=spanH+.337
    // The shoulders bear on the columns. Only the narrow ends emerge.
    stick(-3.208,3.172,z,3.208,3.172,z,.2921,.2413,0xab896c)
    stick(-tenon,3.172,z,tenon,3.172,z,.2913,.0762,0x916b47)
    for(let side of [-1,1]){
       let x=side*spanH,a=side*6.626
       roughFoot(x,z,.36);roughFoot(a,z,.267)
       stick(x,.209,z,x,plateH,z,.193,.241)
       stick(a,.139,z,a,2.417,z,.174,.172)
       wall(U+x,Z+z,.197,.241,plateH)
       wall(U+a,Z+z,.176,.18,2.455)
       // Wedged ends and through pins. No exterior metal straps.
       for(let s of [-1,1]){
         stick(x+side*.141,2.896,z+s*.018,x+side*.173,3.406,z+s*.018,.051,.029,pick(peg))
         pin(x,3.17+s*.063,z)
         pin(x,2.178+s*.038,z,.0,.014)
       }
       mark(x,3.536,z+.122,i+1)
       mark(x-side*.253,3.174,z+.122,i+1)
       // Inside knee and short outer gunstock. Free headroom down the aisle.
       const a1=side*2.102
       stick(x,2.09,z,a1,3.146,z,.15,.146)
       pin(a1+side*.124,3.105,z)
       stick(x,2.036,z,a-side*.033,2.036,z,.164,.14)
       stick(a,1.364,z,a-side*.81,2.016,z,.138,.134)
       wall(U+a-side*.422,Z+z,.846,.14,1.826)
       pin(a,2.049,z,0,.015,.228)
       pin(a,1.466,z,0,.012,.224)
       for(let end of [-1,1]){
          if(i===0&&end===1||i===3&&end===-1)continue
          stick(x,3.798,z,x,plateH,z+end*1.538,.144,.149)
          pin(x,3.867,z,HALF,.014,.242)
          pin(x,plateH,z+end*1.486,HALF,.016,.26)
       }
    }
 }
 for(let s of [-1,1]){
   stick(s*spanH,plateH,-6.04,s*spanH,plateH,6.19,.23,.23)
   stick(s*6.626,2.332,-5.98,s*6.626,2.332,5.995,.159,.205)
   for(let i=0;i<3;i++){
      const hi=3.737+.287*sin(s*8.35+i*7.54)
      stick(s*spanH,hi,bentRows[i]-.074,s*spanH,hi,bentRows[i+1]+.074,.139,.158)
      if(i===1||(s===1&&i===0))continue
      stick(s*6.626,1.176,bentRows[i]+.041,s*6.626,1.209,bentRows[i+1]+.026,.125,.126)
      wall(U+s*6.626,Z+(bentRows[i]+bentRows[i+1])*.5,.126,3.783,1.25)
   }
 }
 // Replacing the gable. A staging on the *outside* of the last
 // pair of posts gives a view along the road past the animal aisle.
 for(let u of [-4.553,-3.928,-2.64,-1.542,-.514]){
    stick(u,3.235,-7.074,u,3.235,-5.323,.134,.163)
    if(u===-4.553||u===-.514)stick(u,3.245,-6.828,-3.278,2.015,-5.76,.125,.106)
 }
 stick(-4.674,3.091,-5.712,-3.267,3.091,-5.712,.167,.126)
 for(let k=0;k<3;k++){
   put(quayPlank,U-2.521,Y+plankTop-.037-k*.0006,Z-6.352-k*.285,4.533,.074,.277,
      [0xb69168,0xc3966c,0xc3a17d][k])
   for(let u of [-4.553,-2.64,-.514])put(ferryBolt,U+u,Y+plankTop-k*.0006,Z-6.351-k*.285,.012,.006,.012,0x423123)
 }
 // A handful of rafters are still pegged. Pair each at the ridge.
 for(let i of [-6,-5,-4,-2,1,2,4,5,6]){
    const v=i*.96+.038*sin(i*63)
    for(let s of [-1,1]){
       stick(s*7.031,2.256,v,-.054*s,8.108,v,.144,.157)
       pin(s*spanH,5.276,v,.1,.012,.216)
       if(s===1)stick(-.176,7.932,v,.176,7.932,v,.112,.136)
    }
    pin(0,7.998,v,0,.018,.224)
 }
 // Temporary walkboards sit across the anchor beams. The middle
 // crossing is still raised by a line tied off on the second bent.
 for(let [i,v]of bentRows.entries()){
   const half=i===0?2.451:2.829
   for(let j=0;j<3;j++){
     const a=v+(j-1)*.298
     put(quayPlank,U,Y+plankTop-.037+j*.0003,Z+a,2*half,.074,.292,pick([0xae916f,0xd6ac7c,0xca9f72,0xbfa184]))
     for(let x of [-half+.09,half-.09]){
        put(ferryBolt,U+x,Y+plankTop+.001,Z+a,.012,.007,.011,0x574134)
     }
   }
   for(let s of [-1,1])stick(s*(half-.119),3.192,v-.51,s*(half-.119),3.192,v+.494,.124,.118)
 }
 for(let [i,u,width]of [[0,-1.529,.544],[2,-.852,.419]]){
    const high=bentRows[i]-.448,low=bentRows[i+1]+.448
    put(quayPlank,U+u,Y+plankTop-.038,Z+(high+low)/2,high-low,.077,width,0xe0b785,0,HALF)
    for(let v of [low+.071,high-.071]){
       stick(u-.368,3.266,v,u+.368,3.266,v,.148,.225)
       for(let s of [-1,1])put(ferryBolt,U+u+s*width*.295,Y+plankTop,Z+v,.014,.008,.014,0x543422)
    }
 }
 // The brace on the final walk forces a duck, without hitting the
 // sight line over the lower lane from the end of the walk.
 stick(-3.265,5.073,-3.84,2.008,4.274,-3.84,.181,.152)
 stick(1.958,3.318,-3.84,1.958,4.371,-3.84,.177,.154)
 stick(1.958,3.34,-3.84,1.958,3.34,-1.89,.175,.151)
 // Stiles and rungs. Their positions are used again by Boston's hands.
 for(let s of [-1,1]){
    let a=ladderAt+.338*s
    stick(a,-.058,atRail(-.058),a,4.061,atRail(4.061),.098,.094,0xca9b6c)
    for(let i=0;i<4;i++)put(tarLine,U+a,Y+3.127+i*.037,Z+atRail(3.127+i*.037),.081,.037,.078,0xa9895d,-.255)
 }
 for(let i=1;i<=12;i++){
   let y=i*.304
   stick(ladderAt-.411,y,atRail(y),ladderAt+.411,y,atRail(y),.026,.027,0xb59371,dryPeg)
 }
 wall(U+ladderAt,Z+6.65,.763,1.038,3.6)
 // Torn cladding, a parting wedge and enough fragments for the next repair.
 for(let [s,v,qty]of [[-1,-4.81,6],[1,5.039,5],[1,-5.08,4]]){
    for(let k=0;k<qty;k++){
       let a=v+(k-(qty-1)*.5)*.258
       let h=1.218+rand()*.611
       stick(6.741*s,.194,a,6.741*s,h,a,.038,.254,0x9a775a+j(3))
       if(k%2===0){
          stick(6.741*s,h-.134,a-.075,6.756*s,h+.263,a-.139,.024,.082,pick(oak))
          stick(6.741*s,h-.024,a+.077,6.746*s,h+.134,a+.139,.013,.045,pick(oak))
       }
    }
 }
 for(let i=0;i<67;i++){
   let a=pick([-1,1])*(4.921+j(1.28)),v=j(5.9)
   if(abs(v)<1.56||a>6)continue
   if(i%5===0)put(hayWisp,U+a,Y+.028,Z+v,.723,.681,.812,0xa2824c,0,j(2.91))
   else{
      put(quayPlank,U+a,Y+.046+j(.01),Z+v,.36+rand()*.931,.043,.024+rand()*.103,pick(oak),j(.093),j(2),j(.034))
   }
 }
 // This rick screens part of the lane as seen from the staging.
 const L=screenRick,s=height(L.x,L.z)-.236
 for(let g of [stackBody,rakeTeeth])put(g,L.x,s,L.z,L.w,L.h,L.d,g===stackBody?0xffdc8a:0xba9137,0,0)
 wall(L.x,L.z,L.w*1.871,L.d*1.736,L.h-.26)
 beam(L.x,s+L.h*.89,L.z,L.x+.07,s+L.h+.529,L.z,.061,0x937452)
 for(let i=0;i<28;i++){
    let t=rand()*tau,a=L.x+1.912*cos(t),b=L.z+2.146*sin(t)
    put(hayWisp,a,height(a,b)+.042,b,.955,.871,1.211,0xb09863,0,-t+HALF+j(.92))
 }
 seed=saved
}
const screenRick={x:-37.532,z:195.416,w:1.836,d:2.028,h:4.452}


function roundWood(){
 const m=surface('weathered_brown_planks')
 m.normalScale.set(.768,.627)
 m.customProgramCacheKey=()=>'rungs-and-trunnels'
 m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       vec3 place=instanceMatrix[3].xyz;
       float shift=fract(dot(place,vec3(.792,1.762,.527)));
       float width=length(instanceMatrix[0].xyz)*6.283;
       float size=length(instanceMatrix[1].xyz);
       float side=abs(normal.y)>.5?position.x:.081*position.y;
       vMapUv=vec2(uv.y*size*.842+shift+.119*side,uv.x*width*.83+shift*6.37);
       vNormalMapUv=vMapUv;
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 grain=texture2D(map,vMapUv*vec2(.731,3.387)).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.315,.231,.137),.18)*(.836+.331*grain);
    `)
 }
 return m
}
