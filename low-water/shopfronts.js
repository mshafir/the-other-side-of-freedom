const printPalette=[0x8b433d,0xa67447,0xd6c09c,0x485b74,0x81505c,0xb28954,0x648482,0x546139,0x946c57,0xd2b990,0x4a3850]
function calico(pattern){
   const tex=painted((g,w,h)=>{
     g.fillStyle='#ede5d9';g.fillRect(0,0,w,h)
     if(pattern===1){
       for(let i=0;i<4;i++){
         g.fillStyle='#261c2360';g.fillRect(i*64,0,19,h);g.fillRect(0,i*64,w,16)
         g.fillStyle='#fffdf5b3';g.fillRect(i*64+26,0,3,h);g.fillRect(0,i*64+25,w,3)
         g.fillStyle='#37292d77';g.fillRect(i*64+31,0,3,h);g.fillRect(0,i*64+31,w,3)
       }
     }else if(pattern===2){
       for(let i=0;i<16;i++){
         g.fillStyle='#41281761';g.fillRect(i*16,0,5,h)
         g.fillStyle='#fff8de9a';g.fillRect(i*16+6,0,4,h)
       }
     }else if(pattern===3){
       // Counterpanes of small self-coloured flowers on a fitted repeat.
       for(let i=0;i<4;i++)for(let j=0;j<4;j++){
         g.save();g.translate(i*64+32,j*64+32);g.rotate((i+j)*.88)
         g.strokeStyle='#171722af';g.lineWidth=3
         g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-14,13,4,26);g.stroke()
         for(let k=0;k<6;k++){
           g.fillStyle=k%2?'#845a4dd1':'#292332b2'
           g.beginPath();g.ellipse(0,-9,4,9,.32,0,tau);g.fill()
           g.rotate(PI/3)
         }
         g.restore()
       }
     }else if(pattern===4){
       for(let i=0;i<5;i++){
         g.fillStyle='#342b33b5';g.fillRect(i*51.2,0,11,h)
         g.fillStyle='#221a2394';g.fillRect(i*51.2+16,0,3,h)
       }
     }
     for(let i=0;i<128;i++){
       g.fillStyle=i%4?'#4237302c':'#5647383e';g.fillRect(i*2,0,1,h)
       g.fillStyle='#fffcf339';g.fillRect(0,i*2,w,1)
     }
     fleck(g,w,h,1887)
   },256,256)
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=6
   return tex
}
function clothBolt(w,l,d,which){
   const c=new T.Color(printPalette[which%printPalette.length])
   const pos=[],rgb=[],uv=[],idx=[]
   function row(z,rad,cap,shade){
     const start=pos.length/3
     for(let j=0;j<=32;j++){
       const a=j/32*tau
       const x=Math.sign(cos(a))*Math.pow(abs(cos(a)),.567)
       const y=Math.sign(sin(a))*Math.pow(abs(sin(a)),.541)
       const wrinkle=.0082*cos(2*a+z*11+which)+.003*sin(7*a+z*18)
       const loose=x*.008*sin(a+3.82*z)+.002*sin(5.3*a+19*z)
       pos.push(w*.5*(rad*x+wrinkle),l*.5*(rad*y-.12*x*x+.063*sin(x*6.41+which+3*z))+l*.492,z+(cap?loose:0))
       rgb.push(...c.clone().multiplyScalar((.82+.14*y+.05*x)*shade*(1+.107*sin(4*a+z*19+which))).toArray())
       uv.push(j/32*(w+l)*12,z*4.21+cap*(1-rad)*.64)
       if(start&&j){
         const k=start+j
         idx.push(k-34,k-1,k-33,k-33,k-1,k)
       }
     }
   }
   row(-d*.5,.005,1,.52)
   for(let k=0;k<=6;k++)row(d*(-.5+k/6),1-(k===6||k===0?.025:0),k===0||k===6?1:0,1)
   for(let k=1;k<=14;k++)row(.496*d+(k%2?.0014:-.0025),1-k*.069,1,k%2?.76:1.113)
   row(.493*d,.001,1,.348)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx)
   return g
}

// A pair of glazed openings on the street wall. These are ordinary small
// sash lights. There were no plate-glass fronts in these rooms. A calico
// and a watch seen in contemporary New York papers informed the view in.
const clearBox=new T.BoxGeometry()
const showShops=new Set(['store','potter','cook','herbs','tailor','book','innEast','wash','cooper','sailmaker','fish','boat','wheel','smith','quay','orchard','mill','homeFarm'])
const outFront=[]
const shelfOrders={loaves:[],apples:[]}
// Reuse the measured scans from the market. A customer sees the same
// kind of loaf here, in Hester's oven and at the prison grating.
function setOutFood(type,g,scan){
 const list=shelfOrders[type]
 if(!list.length)return
 const size=g.boundingBox.getSize(new V())
 const mid=g.boundingBox.getCenter(new V())
 const m=daylightMaterial(type)
 m.map=scan.map;m.normalMap=scan.normalMap;m.normalScale.setScalar(.612)
 const frame=new T.InstancedMesh(g,m,list.length)
 const fruit=type==='apples'
 for(let [i,{x,y,z,w,h,d,angle}] of list.entries()){
    const o=new T.Object3D()
    o.scale.set(w/size.x,h/size.y,d/size.z)
    o.rotation.y=angle
    o.position.set(x,y+h*.476,z).sub(mid.clone().multiply(o.scale).applyQuaternion(o.quaternion))
    o.updateMatrix()
    frame.setMatrixAt(i,o.matrix)
    const c=new T.Color(fruit?[0xf95a22,0xefa744,0xe5b158][i%3]:[0xffd297,0xffca84,0xffe1a1][i%3])
    c.multiplyScalar(fruit?1.384:1.618)
    frame.setColorAt(i,c)
 }
 frame.castShadow=frame.receiveShadow=true
 frame.computeBoundingSphere()
 list[0].root.add(frame)
}
function frontOffsets(w){
 const pairs=w>20?4:w>11?2:1
 const result=[]
 for(let i=0;i<pairs;i++)for(let l of [-1,1])result.push(l*((w*.5-.39)/(pairs+.42))*(i+1))
 return result
}
function frontDisplay(b){
 if(!showShops.has(b.key))return null
 // The two nearest panes flank the door. Keep the positions symmetric
 // so both wall orientations have the same cut list in façade space.
 outFront.push(b)
 return frontOffsets(b.w).slice(0,2)
}
function blownGlass(){
 const opposite=texture('sashes')
 opposite.flipY=false
 opposite.anisotropy=1
 return new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{pavement:{value:opposite},late:dayWindow,axis:solarAxis},
   vertexShader:`
     varying vec2 p,address;
     varying vec3 ray,face;
     void main(){
       vec4 place=instanceMatrix*vec4(position,1.);
       vec3 r=place.xyz-cameraPosition;
       vec3 n=normalize(mat3(instanceMatrix)*normal);
       ray=vec3(dot(vec3(n.z,0.,-n.x),r),r.y,dot(-n,r));
       face=n;address=instanceColor.xy;p=uv;
       gl_Position=projectionMatrix*viewMatrix*place;
     }`,
   fragmentShader:`
     varying vec2 p,address;
     varying vec3 ray,face;
     uniform sampler2D pavement;
     uniform float late;
     uniform vec3 axis;
     float grit(vec2 st){
       vec3 d=fract(st.xyx*.1031);
       d+=dot(d,d.yzx+33.33);
       return fract((d.x+d.y)*d.z);
     }
     void main(){
       vec2 grid=p*vec2(3.,4.);
       vec2 frac=fract(grid)-.5;
       float roll=grit(floor(grid)+address*3.115);
       vec3 w=normalize(ray);
       float dirt=grit(floor(p*vec2(649.,922.)));
       float curl=grit(floor(p*vec2(88.,123.)));
       float wave=.007*sin(p.x*28.+p.y*5.)*sin(p.y*21.)+.058*(roll-.5)+.004*sin(p.y*83.+roll);
       vec2 tilt=vec2(.011*sin(12.*p.x-18.*p.y)+(.5-roll)*.032,wave)+frac*vec2(.041,.048);
       vec2 pointing=vec2(atan(w.x,max(.001,w.z)),asin(clamp(w.y,-.999,.999)));
       vec2 cell=address+clamp((pointing+tilt)/3.141593,vec2(-.48),vec2(.48))/40.;
       vec3 street=textureLod(pavement,cell,.32).rgb;
       street*=street*(1.-.947*late);
       street*=mix(vec3(.864,.941,1.),vec3(.571,.717,1.1),late)*(.87+.203*roll);
       float dirtLine=smoothstep(.362,.494,max(abs(frac.x),abs(frac.y))+.03*(dirt+curl-1.));
       float f=pow(1.-clamp(w.z,0.,1.),4.);
       vec3 angle=vec3(face.z,0.,-face.x)*w.x+vec3(0.,w.y,0.)+face*w.z;
       float gloss=dot(angle,axis);
       float lean=smoothstep(1.17,5.2,length(ray));
       float a=.026+.038*lean+.017*roll+.582*f+dirtLine*.061+.004*curl;
       vec3 haze=vec3(.049,.043,.04)*(dirt*.14+.746*dirtLine+.146*curl)*(1.-.922*late);
       float shine=pow(clamp(gloss+.021*wave,0.,1.),377.)*(1.-late)*smoothstep(.07,.49,street.r);
       gl_FragColor=vec4(street*.83+haze+vec3(.757,.667,.47)*shine/a,clamp(a,0.,.986));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
}


function daylightMaterial(name){
 const timber=name==='timber',glaze=name==='glaze',woven=name==='cloth'
 const m=surface(timber?'weathered_brown_planks':woven?'rough_linen':glaze?'worn_plaster_wall':'rock_face_03')
 if(name.startsWith('print')){
   m.map=calico(Number(name.at(-1)))
   m.side=T.DoubleSide
   m.normalMap=null
 }
 m.vertexColors=true
 if(m.normalScale)m.normalScale.setScalar(glaze?.061:woven?.252:.431)
 m.roughness=glaze?.307:woven?.871:.764
 m.customProgramCacheKey=()=>name+' morning stock'
 m.onBeforeCompile=s=>{
   s.uniforms.late=dayWindow
   s.uniforms.hour=windClock
   s.vertexShader='varying vec3 counter;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     counter=position;
     #ifdef USE_INSTANCING
       counter=(instanceMatrix*vec4(position,1.)).xyz;
     #endif
   `)
   s.fragmentShader='varying vec3 counter; uniform float late, hour;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     // A small pool of reflected light just inside the opening, dropping
     // off quickly in the unlit corners at the back of the room.
     float setback=max(0.,-counter.z);
     float daylight=1./(1.08+1.336*setback+.34*setback*setback);
     float candle=sin(hour*11.483)+.815*sin(hour*13.671+2.);
     vec3 distLight=counter-vec3(.478,1.341,-1.3);
     float glow=1./(.787+dot(distLight,distLight)*.831);
     float up=clamp(normal.y*.411+.837,.41,1.111);
     vec3 ochre=vec3(.941,.367,.082)*(.742+.028*candle)*glow*late;
     vec3 falloff=mix(vec3(.041,.038,.032),vec3(.277,.265,.234),daylight)*up;
     outgoingLight*=mix(.173,1.284,daylight);
     outgoingLight+=diffuseColor.rgb*(falloff*(1.-late*.928)+ochre);
     #include <opaque_fragment>
   `)
 }
 return m
}
function furnishFronts(){
 const materials={}
 for(let material of ['timber','glaze','cloth','iron'])materials[material]=daylightMaterial(material)
 const saved=seed
 seed=21341
 for(let b of outFront){
    const {u,v,w,front,d,key,y,frontGlass}=b
    const root=new T.Group()
    S.add(root)
    root.rotation.y=front<0?PI:0
    root.position.set(u,y,v+front*d*.5)
    const stores={timber:benchwork(),glaze:benchwork(),cloth:benchwork(),iron:benchwork()}
    const {board,fit}=stores.timber
    const timber=0x977450,oak=0x604430,lintel=0x765535
    const plaster=key==='herbs'||key==='store'?0xdbc494:0xb8a282
    const width=w-.4
    board(plaster,0,1.501,-3.24,width,3.1,.128)
    board(oak,0,2.931,-1.639,width,.1,3.31)
    board(0x594131,0,.207,-1.623,width,.084,3.25)
    for(let x=-width/2+.26;x<width/2;x+=.739)board(lintel,x,2.744,-1.61,.128,.297,3.16)
    for(let x=-width/2+.24;x<width/2;x+=1.74)board(oak,x,1.456,-3.146,.142,2.92,.167)
    for(let k of [-1,1]){
       board(plaster,k*width*.5,1.461,-1.679,.12,2.94,3.37)
       board(timber,k*width*.5,1.154,-1.679,.18,.089,3.37)
    }
    for(let s of [-1,1]){
       const space=(width-1.32)*.5
       board(0x6c4b32,s*(space*.5+.66),.461,-.066,space,.825,.09)
       board(0x705038,s*.697,1.128,-.108,.091,2.264,.318)
    }
    board(0x865a38,0,2.641,-.062,width,.732,.126)
    const light=frontGlass[1]
    for(let [l,r]of [[-width*.5,-light-.462],[-light+.462,-.652],[.652,light-.462],[light+.462,width*.5]]){
       board(0x785439,(l+r)/2,1.605,-.069,r-l,1.531,.073)
    }
    // Window seats and a long, deep counter a little below the sill.
    for(let x of frontGlass){
       board(0xac8853,x,.863,-.327,1.451,.071,.886)
       board(oak,x,.788,-.697,1.391,.133,.077)
       for(let s of [-1,1]){
         board(timber,x+s*.567,.428,-.676,.079,.854,.073)
         board(lintel,x+s*.567,.434,-.185,.073,.863,.082)
       }
    }
    const back=Math.min(width-1.,7.84)
    for(let j=0;j<4;j++){
      board(timber,0,.672+j*.491,-2.914,back,.071,.534)
      board(oak,0,.625+j*.491,-2.666,back,.041,.066)
    }
    for(let i=-2;i<=2;i++)board(lintel,i*back*.243,1.167,-2.899,.087,2.298,.573)
    board(0x694529,.119,1.024,-2.04,3.749,.111,.828)
    board(0x553824,.119,.625,-1.694,3.561,.842,.057)
    for(let i=-3;i<=3;i++)board(oak,i*.586+.14,.622,-1.656,.041,.857,.053)
    // Run a back shelf across the floor, so looking around the jamb
    // reveals the rest of the shop, not the next house.
    shopStock(b,stores,back,root)
    for(let [name,stock] of Object.entries(stores)){
       if(!materials[name])materials[name]=daylightMaterial(name)
       const geo=stock.finish()
       if(!geo.attributes.position.count)continue
       const obj=new T.Mesh(geo,materials[name])
       obj.receiveShadow=true;obj.castShadow=true
       root.add(obj)
    }
    sceneryTiles.push({o:root,u,v,r:64})
 }
 seed=saved
}

function shopStock(b,sets,back,root){
 const {key,frontGlass:[lo,hi]}=b
 const {timber,cloth,glaze,iron}=sets
 const oak=0x604430,pewter=0x8d8b74,cream=0xddd4b2,glass=0x295044,ink=0x253449,red=0xaa5539,straw=0xd8af67
 const pots=[0x7e3823,0xa7814a,0x6b543d,0x928574,0xd2b97d,0x496056]
 const rot=(u,v,c=0)=>grainAt(u,v,c)-.5
 const bottle=[[0,0],[.091,0],[.114,.024],[.106,.23],[.091,.255],[.045,.277],[.039,.302],[.039,.366],[.049,.369],[.047,.389],[.031,.392],[0,.392]]
 const jug=[[0,0],[.117,0],[.119,.018],[.151,.147],[.153,.205],[.137,.245],[.083,.28],[.079,.327],[.089,.332],[.088,.345],[.068,.345],[.062,.237],[.036,.211],[0,.202]]
 const crock=[[0,0],[.122,.002],[.124,.015],[.139,.188],[.124,.229],[.137,.239],[.137,.257],[.12,.257],[.123,.204],[.115,.128],[0,.089]]
 const bowl=[[0,0],[.083,0],[.089,.025],[.14,.057],[.184,.125],[.188,.143],[.174,.145],[.136,.079],[.077,.068],[0,.066]]
 const crate=new T.BoxGeometry()
 const shapes=new Map()
 function form(list,n=21){
   if(!shapes.has(list))shapes.set(list,new T.LatheGeometry(list.map(([x,h])=>new T.Vector2(x,h)),n))
   return shapes.get(list)
 }
 const ring=new T.TorusGeometry(1,.044,5,25)
 const cork=new T.CylinderGeometry(.88,1,1,11)
 const dimple=new T.SphereGeometry(1,16,9)
 function dish(x,y,z,k,col,pattern=1,scale=1,turn=-.21){
   const list=[jug,crock,bowl,bottle][k]
   const r=scale
   glaze.fit(form(list),col,x,y,z,r,r,r,0,turn)
   if(k===0){
      const pts=[[.071,.313],[.167,.318],[.198,.263],[.199,.198],[.164,.155],[.127,.131]]
      glaze.cord(col,r*.017,pts.map(([d,h])=>[x+d*r*cos(turn),y+h*r,z-d*r*sin(turn)]))
   }else if(k===3){
      timber.fit(cork,0xad8556,x,y+.402*r,z,.031*r,.046*r,.031*r)
      if(pattern)glaze.fit(ring,pattern===2?straw:0x141b1a,x,y+.22*r,z,.108*r,.108*r,.112*r,HALF)
      return
   }
   if(pattern===0)return
   const trim=pattern===1?ink:pattern===2?straw:0x7e3823
   for(let [R,h] of [
     [[.151,.151],[.153,.179],[.084,.336]],[[.137,.174],[.14,.193],[.14,.251]],[[.183,.122],[.185,.14]]
   ][k])glaze.fit(ring,trim,x,y+h*r,z,r*R,r*R,r*R,HALF)
 }
 function book(x,y,z,h,w,c){
   timber.board(c,x,y+h*.5,z,w,h,.185)
   timber.board(cream,x,y+h-.005,z-.011,w-.015,.009,.148)
   for(let a of [.134,.64,.855])timber.board(0xb18b46,x,y+h*a,z+.093,w,.008,.007)
 }
 function cutCloth(x,y,z,w,d,t,c,style=0,slant=0){
   const bolt=clothBolt(w,t,d,c)
   bolt.computeVertexNormals()
   const bin=sets['print'+style]??=benchwork()
   bin.fit(bolt,0xffffff,x,y,z,1,1,1,0,slant)
 }
 // Secondary stock at the back of the shop. Only the nearer work
 // has handles, spouts or folded edges.
 const trade=['tailor','store','wash','sailmaker','boat','fish','quay','wheel','mill','smith','cooper','orchard'].includes(key)
 for(let j=0;j<3;j++){
   for(let i=-6;i<=6;i++){
     const x=(i+.47*rot(i,23,j))*back/14,y=.708+j*.491,z=-2.874
     if(abs(i)%3===0||rot(i,j,back)<-.417)continue
     const a=pots[Math.floor(rand()*pots.length)]
     if(trade){
        timber.fit(crate,a,x,y+.153,z,.332,.306,.34,0,.458*rot(i,j))
        timber.board(oak,x,y+.293,z+.152,.353,.056,.051)
     }else if(key==='book'){
        for(let k=0;k<4;k++)book(x+(k-1.5)*.077,y,z,.282+rand()*.157,.078,pots[(j+k+8+i)%6])
     }else{
        const k=key==='herbs'?3:Math.floor(rand()*4)
        const size=.91+rand()*.18
        glaze.fit(form([jug,crock,bowl,bottle][k]),k===3?glass:a,x,y,z,size,size,size)
     }
   }
 }
 const gold=0xcf9b4f,ironTone=0x3b3831
 function ledge(x,y,z=-.23,width=1.04){
    timber.board(0xac7854,x,y-.033,z,width,.067,.427)
    timber.board(oak,x,y-.049,z+.217,width+.021,.057,.028)
    for(let d of [-1,1]){
       let u=x+width*.409*d
       timber.board(oak,u,y-.146,z+.081,.063,.222,.079)
       timber.board(0x845626,u,y-.14,z-.084,.061,.301,.065,-.846)
    }
 }
 function finishBook(x,y,z,s,tone){
    timber.board(tone,x,y+.028,z,.347*s,.054,.224)
    timber.board(cream,x,y+.028,z+.009,.331*s,.038,.215)
    timber.board(tone,x,y+.03,z+.115,.349*s,.049,.021)
    for(let n of [-.13,.107,.123])glaze.board(gold,x+s*n,y+.031,z+.129,.005,.038,.006)
 }
 function pull(x,y,z,r=.016){
   iron.fit(dimple,gold,x,y,z,r,r*.921,r*.781)
   iron.fit(dimple,0x64432f,x,y,z-.011,r*1.27,r*1.19,r*.356)
 }
 function drawers(x,y,z,n,rows,d=.213,l=.104){
    timber.board(0x56351f,x,y+rows*l*.5,z,n*d,rows*l,.26)
    for(let k=0;k<rows;k++)for(let i=0;i<n;i++){
       const m=x+(i+.5-n*.5)*d,h=y+(k+.5)*l
       timber.board((i+k)%3?0x8e5d32:0x775335,m,h,z+.131,d-.007,l-.008,.043)
       timber.board(0xaf7643,m,h,z+.158,d-.028,l-.033,.013)
       pull(m,h,z+.177,.0134)
    }
 }
 function bottleRow(x,y,n=4,step=.214){
   for(let k=0;k<n;k++){
      const a=x+(k-(n-1)*.5)*step
      const r=.682+rand()*.209
      const u=-.171+rot(k,x)*.088
      dish(a,y,u,3,[0x514430,0x285650,0x634015,0x233d3a][(k+2)%4],1,r)
      const h=y+.129*r
      glaze.board(cream,a,h,u+.108*r,.113*r,.116*r,.009)
      for(let t of [-.041,-.019,-.006,.013,.021,.048])
        glaze.board(t===.048||t===-.041?red:0x634329,a,h+t*r,u+.115*r,r*(t>.037?.091:.041+rand()*.041),t===.013?.011:.004,.004)
   }
 }
 function bun(x,y,z,r=.169,h=.101){
   shelfOrders.loaves.push({root,x,y,z,w:r*1.928,h:h*1.591,d:r*1.479,angle:rot(x,y)*.714})
 }
 function vesselGroup(x,j){
    dish(x-.248,.901,-.242,0,0xd8cab3,1,1.213,.42)
    dish(x+.175,.902,-.205,1,j===0?0xc49154:0x8e5745,2,1.12)
    dish(x+.219,.901,-.56,3,glass,0,1.31)
    ledge(x,1.533)
    for(let i=0;i<3;i++)dish(x+(i-1)*.243,1.536,-.214,2,i===1?ink:cream,3,.593)
 }
 function spokes(x,y,z,r){
    for(let i=0;i<12;i++){
      const a=tau*i/12
      timber.board(0x9a6a3c,x+.478*r*sin(a),y+.491*r*cos(a),z,.033,r,.04,0,0,-a)
      timber.board(0x784922,x+r*sin(a),y+r*cos(a),z,r*.534,.061,.054,0,0,-a)
      iron.board(ironTone,x+(r+.036)*sin(a),y+(r+.036)*cos(a),z,r*.572,.021,.042,0,0,-a)
    }
    timber.fit(cork,0xb37e49,x,y,z,.085,.156,.085,HALF)
    iron.fit(cork,ironTone,x,y,z+.075,.04,.046,.04,HALF)
    for(let i=0;i<6;i++)pull(x+.056*sin(i*1.047),y+.056*cos(i*1.047),z+.081,.009)
 }
 function tub(x,y,z,r){
    const n=14
    for(let i=0;i<n;i++){
      let a=i*tau/n
      timber.board([0xbb8652,0x96754f,0x855b33,0x936739][i%4],
        x+r*sin(a),y+r*.87,z+r*cos(a),.461*r,1.78*r,.132*r,-.047*cos(a),a,.049*sin(a))
    }
    for(let k of [.226,1.229,1.531])iron.fit(ring,ironTone,x,y+r*k,z,r*1.079,r*1.079,r*2.121,HALF)
    timber.fit(cork,0x67422d,x,y+.027,z,r,.064,r)
 }
 function twine(x,y,z,r,n=6,c=0xa37a44){
   for(let i=0;i<n;i++){
      const d=r*(1+.062*sin(i*1.64))
      cloth.fit(ring,c,x+.012*cos(i),y+r*(.08+i*.143),z,d,d,r*1.668,HALF+.005*i)
   }
   for(let i of [-1,1]){
      cloth.cord(ink,.007,
        [[x+i*r,y,z-.009],[x+i*r*1.163,y+n*r*.063,z],[x+i*r,y+r*.147*n,z+.012],[x+i*r*.82,y+r*n*.073,z]],true)
   }
 }
 function net(x,y,z){
    const p=(i,j)=>[x+i*.069+.026*sin(j*.64),y+j*.082-.153*cos(i*.226),z+.061*cos(j*.333+i*.3)]
    for(let k=-6;k<=6;k++)for(let s of [-1,1]){
       const corners=[]
       for(let j=0;j<=12;j++)corners.push(p(k+s*(j%2)*.5,j))
       cloth.cord(k===0?0x695441:0xb39862,.0032,corners)
    }
    for(let j of [0,12]){
       const pts=[]
       for(let i=-6;i<=6;i++){
          const pos=p(i,j)
          if(!(i%2))timber.fit(dimple,j?0x99673c:ironTone,...pos,.035,.058,.029)
          pts.push(pos)
       }
       cloth.cord(straw,.0077,pts)
    }
 }
 function peg(x,y,z){
    timber.fit(cork,0xad7749,x,y,z,.019,.117,.019,HALF)
    timber.fit(dimple,oak,x,y,z+.045,.028,.029,.014)
 }
 function shoe(x,y,z,l){
    const r=.105*l
    for(let k=0;k<10;k++){
       const a=PI*k/8-.083-PI*.0625,u=x-r*cos(a),h=y-r*sin(a)
       iron.board(0x3e413f,u,h,z,r*.416,.036,.026,0,0,a-HALF)
       if(k%3)iron.fit(dimple,0x171619,u,h,z+.012,.007,.007,.005)
    }
    peg(x,y-.072,z-.01)
 }
 function hanging(x,y,z,colour){
    const clothShape=new T.PlaneGeometry(1,1,18,10)
    const p=clothShape.attributes.position
    for(let k=0;k<p.count;k++){
       const u=p.getX(k),h=p.getY(k)
       const s=.017*sin(17*u+h*2)+.009*sin(44*u+h*.782)
       p.setXYZ(k,u*(.449-.121*h),h*.711+s,z+s*2)
    }
    clothShape.computeVertexNormals()
    cloth.fit(clothShape,colour,x,y,0)
    for(let i of [-1,1])peg(x+i*.133,y+.328,z)
 }
 function corn(x,y,z,s,pale){
    cloth.fit(flourSack,pale?0xd8bea1:0x9f8764,x,y+s*.485,z,s*.735,s,s*.715,0,x)
    for(let i=0;i<3;i++)iron.fit(ring,oak,x+s*.027*cos(x)+s*.021*sin(x),y+s*(.86+i*.011),z-s*.027*sin(x)+s*.021*cos(x),s*.094,s*.094,s*.165,HALF)
 }
 for(let [i,x] of [lo,hi].entries()){
   const y=.901,j=i?1:-1
   if(key==='store'||key==='tailor'){
      const tailor=key==='tailor'
      const count=i===0?4:2
      for(let k=0;k<count;k++)cutCloth(x+rot(x,k)*.061,y+k*.113,-.284,.685-.044*k,.444,.111,tailor?(i*4+k+3)%10:(4*k+i*3+2)%11,
       (k+3*i+(tailor?1:0))%5,rot(k,x,i)*.251)
      if(!i){
        // A third bolt is folded over the upper rail.
        ledge(x,1.643)
        cutCloth(x+.113,1.644,-.223,.554,.301,.121,tailor?4:0,3,.14)
        cutCloth(x+.126,1.764,-.2,.481,.32,.101,tailor?3:6,1,-.08)
      }else{
        timber.board(oak,x,1.138,-.25,.774,.036,.654)
        drawers(x,1.158,-.501,3,3,.268,.122)
        for(let k=0;k<5;k++){
           const u=x+(k-2)*.149,l=.093+.099*rand(),h=1.179
           timber.fit(cork,0x966844,u,h+l*.5,-.082,.043,l+.039,.043)
           cloth.fit(cork,[straw,ink,red,cream,glass][k],u,h+l*.5,-.082,.058,l,.058)
           for(let d of [-1,1])timber.fit(cork,0x9a7953,u,h+l*.5+d*l*.516,-.082,.072,.018,.072)
        }
      }
   }else if(key==='potter'){
      vesselGroup(x,i)
      if(i)dish(x-.171,1.536,-.447,0,red,2,1.412,.854)
   }else if(key==='book'){
      let u=x-.403
      for(let k=0;k<9;k++){
        const w=.045+rand()*.044
        book(u+w*.5,y,-.087,.264+rand()*.091,w,[ink,red,oak,0x515039,0x7a352a][k%5])
        u+=w+.004
      }
      ledge(x,1.338)
      for(let k=0;k<(i?3:5);k++)finishBook(x-.158,1.339+k*.055,-.196,1-.037*k,k%2?ink:red)
      if(i)drawers(x+.199,1.338,-.231,2,4,.193)
      else{
        for(let k of [-1,0,1])book(x+.229+k*.092,1.339,-.123,.433+.036*k,.09,0x452e23)
      }
   }else if(key==='herbs'){
      if(i)drawers(x,y,-.463,4,4,.214,.105)
      if(!i){
        for(let k=0;k<3;k++)dish(x+.259*(k-1),y,-.141,1,k===0?0xab9a7b:cream,1,.821)
      }else bottleRow(x,y,5,.171)
      ledge(x,1.375)
      if(!i)bottleRow(x,1.377)
      else{
        dish(x+.13,1.376,-.197,0,0xcbbfa3,1,1.137,-.553)
        dish(x-.194,1.376,-.167,3,glass,1,.787)
      }
      if(!i){
        ledge(x,1.87)
        for(let k of [-1,0,1])dish(x+k*.279,1.873,-.16,1,k===0?0x736148:0xb78f47,2,.956)
      }
   }else if(key==='cook'){
      for(let line=0;line<2;line++){
         const level=line?1.374:y
         if(line)ledge(x,level)
         timber.board(0xae7346,x,level+.018,-.199,.798,.039,.411)
         for(let k of [-1,1])bun(x+.173*k,level+.048,-.152,.169,.117)
         if(!line)bun(x-.018,level+.217,-.214,.157,.104)
         else{
            for(let k of [-1,0,1])bun(x+.207*k,level+.048,-.383,.106,.096)
         }
      }
   }else if(key==='innEast'||key==='homeFarm'||key==='orchard'){
      if(i){
         dish(x-.206,y,-.203,0,key==='orchard'?red:cream,1,1.23,.138)
         dish(x+.188,y,-.182,2,straw,1,.938)
         if(key==='orchard')for(let k=0;k<7;k++){
           const a=k*PI/3
           shelfOrders.apples.push({root,x:x+.186+(k<6?.094*cos(a):0),y:y+(k<6?.077:.136),z:-.181+(k<6?.094*sin(a):0),w:.093,h:.09,d:.088,angle:a})
         }
      }else{
         bottleRow(x,y,3,.249)
         ledge(x,1.46)
         dish(x,1.46,-.199,1,0xab9467,1,1.36)
      }
   }else if(key==='cooper'||key==='mill'||key==='quay'){
      const cooper=key==='cooper'
      if(cooper||i)tub(x-.144,y,-.28,cooper?.236:.183)
      else corn(x-.173,y,-.266,1.063,true)
      if(cooper){
         tub(x+.237,y,-.186,.12)
         if(i)twine(x-.14,y+.03,-.276,.163)
         else{
           timber.board(0x875731,x-.157,y+.436,-.273,.39,.039,.171)
           dish(x-.213,y+.453,-.277,3,glass,0,.967)
         }
      }else if(key==='quay')twine(x+.187,y,-.103,.167,11)
      else corn(x+.192,y,-.196,.578,false)
      if(key==='quay'&&i)net(x,1.307,-.491)
   }else if(key==='wheel'||key==='smith'){
      const smith=key==='smith'
      if(!i||!smith){
        const r=i?.231:.352
        spokes(x,y+r+.041,-.168,r)
        if(smith){
           timber.board(0x845431,x,1.926,-.422,1.23,.196,.057)
           shoe(x-.087,1.946,-.368,1.1)
        }
      }else{
         timber.board(0x794529,x,1.691,-.221,1.18,.328,.085)
         for(let i of [-1,0,1])shoe(x+.273*i,1.675,-.145,1.05+.088*i)
         tub(x+.074,y,-.218,.191)
         for(let q=-2;q<=2;q++){
           const u=x+.052*q+.068
           iron.board(ironTone,u,1.233,-.231,.027,.442,.021,0,0,-q*.179)
           iron.fit(ring,ironTone,u+.038*q,1.452,-.231,.027,.051,.134)
         }
      }
   }else if(key==='wash'){
      if(!i){
         tub(x-.149,y,-.247,.184)
         dish(x+.219,y,-.173,0,0x6f4a29,2,.991,-.672)
         hanging(x+.154,1.733,-.346,0x969b9c)
      }else{
         for(let k=0;k<6;k++)cutCloth(x+rot(x,k)*.061,y+k*.081,-.284,.601-.018*k,.406,.079,k%2?2:9,0,rot(k,x,i)*.253)
         hanging(x-.14,1.717,-.439,0xdfd1b7)
      }
   }else if(key==='fish'||key==='boat'||key==='sailmaker'){
      if(!i||key==='fish')net(x,1.22,-.514)
      else hanging(x,1.682,-.393,0xbdab8d)
      if(!i&&key==='fish')tub(x-.162,y,-.221,.164)
      else twine(x-.156,y,-.187,.183,7,0xd0b671)
      if(key!=='sailmaker')dish(x+.219,y,-.129,3,0x574635,0,1.091)
      else twine(x+.224,y,-.126,.133,5,0xb4814c)
   }
 }
}

// Keep the original fastenings attached to a single leaf, pivoted on
// the iron work irrespective of which way the frontage faces.
function fitLeaf(b){
 const pivot=groupAt(S,b.x-(b.upper?.width*.5||.665),b.y,b.v+b.front*(b.d*.5+(b.upper?.001:.089)))
 const shift=new T.Matrix4().makeTranslation(-pivot.position.x,-pivot.position.y,-pivot.position.z)
 for(let [shape,parts]of b.leaf){
   const batch=new T.InstancedMesh(shape,staticMats.get(shape),parts.length)
   parts.forEach(([m,c],i)=>{
      batch.setMatrixAt(i,m.premultiply(shift))
      batch.setColorAt(i,c.multiplyScalar(shape===cube?2.04:shape===shutters?1.76:1))
   })
   batch.castShadow=b.key!=='tavern';batch.receiveShadow=true
   pivot.add(batch)
 }
 b.leaf.clear()
 if(b.key!=='tavern')sceneryTiles.push({o:pivot,u:b.x,v:b.z,r:136})
 return pivot
}
function moveLeaf(b,t){
 const r=b.shopHinge
 const a=clamp(t)*b.front*(b.upper?1.756:1.54)
 if(a===r.rotation.y)return
 r.rotation.y=a
 if(abs((r.userData.shadow||0)-a)>.185||t<=0||t>=1){
   R.shadowMap.needsUpdate=true;r.userData.shadow=a
 }
}

