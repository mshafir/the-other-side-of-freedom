// Small objects which are too irregular to instance board by board. One
// vertex-coloured batch at each address. Keep an independent grain sequence.
function benchwork(){
 const points=[],normal=[],inks=[],uv=[],index=[]
 const point=new V(),rot=new T.Euler(),face=new V(),q=new T.Quaternion(),dye=new T.Color()
 function fit(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
   const {position:p,normal:n,uv:t,color:tint}=g.attributes
   const begin=points.length/3
   if(rx?.isQuaternion)q.copy(rx);else q.setFromEuler(rot.set(rx,ry,rz))
   dye.set(c)
   const off=tint?0:(begin*.07538)%1
   for(let i=0;i<p.count;i++){
     point.set(p.getX(i)*w,p.getY(i)*h,p.getZ(i)*d).applyQuaternion(q)
     points.push(point.x+x,point.y+y,point.z+z)
     face.set(n.getX(i)/w,n.getY(i)/h,n.getZ(i)/d).normalize().applyQuaternion(q)
     normal.push(face.x,face.y,face.z)
     const world=g===cube,along=world?(abs(n.getX(i))>.5?d:w):1,high=world?(abs(n.getY(i))>.5?d:h):1
     uv.push(t.getX(i)*along+off,t.getY(i)*high+off*.83)
     const ao=.88+.12*face.y
     if(tint)inks.push(dye.r*tint.getX(i),dye.g*tint.getY(i),dye.b*tint.getZ(i))
     else inks.push(dye.r*ao,dye.g*ao,dye.b*ao)
   }
   const ids=g.index
   if(ids){for(let i=0;i<ids.count;i++)index.push(begin+ids.getX(i))}
   else for(let i=0;i<p.count;i++)index.push(begin+i)
 }
 function board(...args){fit(cube,...args)}
 function cord(c,r,points,round=false,n=6){
   let curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)),round)
   fit(new T.TubeGeometry(curve,points.length*3,r,n,round),c,0,0,0)
 }
 function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('color',new T.Float32BufferAttribute(inks,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(index)
   return g
 }
 return {fit,board,cord,finish}
}

// A British trunk in Williamsburg, c. 1775–1800 (1951-269), is the
// construction reference for the straps, bail handles and lozenge of tacks.
// The road, owners and baggage here are fictional.
function travelCase(){
 const hide=benchwork(),hardware=benchwork()
 const wood=0x673e2b,leather=0x351d12,brass=0xc69440,blackTin=0x29221f
 const stud=new T.SphereGeometry(1,7,4)
 const nail=(x,y,z,r=.0051)=>hardware.fit(stud,brass,x,y,z,r,r,r)
 const lid=(x0,x1,up,c)=>{
   const b=new T.BoxGeometry(x1-x0,.079,.404,1,1,28)
   const p=b.attributes.position
   for(let i=0;i<p.count;i++){
      const r=p.getZ(i)/.202
      p.setY(i,p.getY(i)+.241+up+(p.getY(i)>0?.053:.002)*(1-r*r))
   }
   b.computeVertexNormals()
   hide.fit(b,c,(x0+x1)*.5,0,0)
 }
 hide.board(wood,0,.101,0,.812,.202,.402)
 lid(-.409,.409,0,wood)
 for(let side of [-1,1]){
   const z=.202*side
   for(let y of [.016,.197,.218,.269]){
     hide.board(leather,0,y,z,.819,.022,.007)
     for(let i=-14;i<=14;i++)nail(.0282*i,y,z+side*.0046)
   }
   for(let x of [-.388,-.23,.23,.388]){
      hide.board(leather,x,.139,z,.036,.262,.012)
      for(let i=1;i<=8;i++)nail(x,.023+i*.028,z+side*.007)
      if(side===1){
         lid(x-.018,x+.018,.004,leather)
         for(let j=-6;j<=6;j++)nail(x,.286+.053*(1-j*j/52),j*.028)
      }
   }
   hardware.board(blackTin,0,.225,z,.105,.098,.02)
   hardware.board(blackTin,0,.148,z,.073,.083,.022)
   hardware.board(0x645238,0,.206,z+side*.012,.032,.119,.009)
   hardware.fit(stud,blackTin,0,.164,z+side*.014,.022,.017,.012)
   hardware.fit(stud,brass,0,.159,z+side*.023,.009,.008,.008)
   for(let l of [-1,1]){
     nail(.043*l,.263,z+side*.011)
     nail(.027*l,.119,z+side*.011)
     for(let k=0;k<14;k++){
       const a=tau*k/14,x=(.117+.073*Math.sign(cos(a))*cos(a)**2)*l
       nail(x,.103+.062*Math.sign(sin(a))*sin(a)**2,z+side*.001)
     }
   }
   const x=side*.414
   for(let y of [.016,.201])hide.board(leather,x-.006*side,y,0,.013,.024,.41)
   hardware.board(blackTin,x,.179,0,.008,.069,.178)
   for(let l of [-1,1]){
      for(let j=1;j<7;j++)nail(x,.036+j*.028,.189*l)
      hardware.fit(stud,blackTin,x,.185,.079*l,.019,.018,.019)
   }
   hardware.cord(blackTin,.0079,[-1,-.971,-.86,-.63,0,.63,.86,.971,1].map(t=>
     [x+side*(.009+.013*(1-t*t)),.117+.066*t**8,.078*t]))
   for(let k=0;k<15;k++){
     const a=PI*k/7.5
     nail(side*.147*Math.sign(cos(a))*cos(a)**2,.334+.053*(-(.101*sin(a)**2/.202)*(.101*sin(a)**2/.202)),.101*Math.sign(sin(a))*sin(a)**2,.0064)
   }
 }
 let hideSkin=surface('rock_face_03')
 hideSkin.vertexColors=true
 hideSkin.normalScale.setScalar(.174)
 hideSkin.roughness=.82
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.411,metalness:.386})
 return [new T.Mesh(hide.finish(),hideSkin),new T.Mesh(hardware.finish(),m)]
}
let firstCase
function passengersTrunk(u,y,v,size,angle,id){
 firstCase??=travelCase()
 const root=new T.Group()
 root.position.set(u,y,v);root.rotation.y=angle;root.scale.setScalar(size)
 for(let type of firstCase){
    const c=type.clone()
    if(id&&type===firstCase[0]){
       c.material=c.material.clone()
       c.material.color.setRGB(.458,.549,.591)
    }
    c.receiveShadow=c.castShadow=true
    root.add(c)
 }
 S.add(root)
 sceneryTiles.push({o:root,u,v,r:46})
}

function roadGoods(u,h,v,i){
 // Tally on the short side, and dry boards under the packages. The
 // earlier block at each site still sets the extent for paths and cover.
 const leave=seed
 onScantlings(u,h,v,1.78,1.238)
 const y=h+.166
 if(u===-63||u===264){
    bundle(u-.32,y,v+.011,.937,.39,1.16,0xaf916c)
    passengersTrunk(u-.286,y+.373,v+.304,1.092,-.058,false)
    passengersTrunk(u-.429,y+.367,v-.224,.728,.156,true)
    flourBag(u+.545,y,v-.279,.734,true,-.148)
    flourBag(u+.478,y,v+.196,.614,false,.276)
 }else if(i%4===1){
    bundle(u+.43,y,v,.857,.694,1.174,0xc3aa7f)
    flourBag(u-.479,y,v-.223,.772,true,.163)
    flourBag(u-.444,y,v+.233,.689,i%3!==0,-.076)
 }else if(i%4===2){
    bundle(u,y,v,1.741,.421,1.149,0x977456)
    bundle(u-.29,y+.401,v+.106,1.118,.334,.888,0xb1997e)
    for(let k=0;k<6;k++)put(looseCord,u+.504,y+.431+k*.046,v-.015,.269,.269,.292,0xc09f69,HALF)
 }else{
    const wool=[0x967a5d,0xc1ad8e,0xa99c86,0xa48670]
    for(let s of [-1,1])for(let k=0;k<2;k++)
       bundle(u+.057*sin(i+k),y+.366*k,v+s*.306,1.714,.386,.602,wool[(k+i+(s>0?2:0))%4])
 }
 seed=leave
 wall(u,v,1.78,1.29,.93)
}

