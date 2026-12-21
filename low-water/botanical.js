// A rosette of dock leaves and divided ferns for the low banks. Use the
// contours of real leaves inside bent strips, with midribs curling away from
// the root. Only the closest few yards need actual botanical geometry.
const edgeFlora=[]
function rootLeaf(fern){
 if(edgeFlora[+fern])return edgeFlora[+fern]
 const positions=[],shade=[],coords=[],idx=[]
 let count=fern?6:7
 for(let i=0;i<count;i++){
   const span=fern?6:4
   const offset=positions.length/3
   const angle=i*2.4,hi=i/count,reach=.211+.098*cos(i*1.6)-.108*hi
   const center=fern?[[.091,.796],[.413,.68],[.799,.676]][i%3]:null
   for(let k=0;k<=span;k++){
     let s=k/span,d=.068*s+reach*s*(1.46-(fern?.232:.536)*hi)
     let h=(fern?.014:.027)+s*((fern?.397:.327)+hi*.236)-(fern?.303:.252)*s*s
     h+=.017*sin(k*.54+angle)
     const width=(fern?.119:.093)*(1-.31*hi)
     for(let l=-1;l<=1;l++){
       let r=l*width
       const bend=.043*s*sin(s*1.91+angle)
       positions.push(d*cos(angle)+(r+bend)*sin(angle),h+abs(l)*(.019+.018*s*cos(s*6+i))*sin(s*2.61),d*sin(angle)-(r+bend)*cos(angle))
       let br=(.5+.49*s+.194*hi)*(l>0?.874:1)
       shade.push(br,br,br*.95)
       if(fern)coords.push(center[0]+l*.087,.064+s*center[1])
       else coords.push(.695-.569*s,.36+l*.153+s*.061)
       if(l===1||k===span)continue
       let n=offset+k*3+l+1
       idx.push(n,n+1,n+4,n,n+4,n+3)
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 geo.setIndex(idx)
 geo.computeVertexNormals()
 const scan=fern?'fern_02':'weed_plant_02'
 const mat=new T.MeshLambertMaterial({map:texture(scan+'Diffuse'),alphaMap:texture(scan+'Alpha'),
    vertexColors:true,side:T.DoubleSide,alphaTest:.43,alphaToCoverage:true})
 mat.onBeforeCompile=s=>{
    s.uniforms.windClock=windClock
    s.vertexShader="uniform float windClock;\n"+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=.096*position.y*sin(instanceMatrix[3].x*.9+windClock*1.72+instanceMatrix[3].z);
      transformed.y+=.0062*sin(windClock*2.33+instanceMatrix[3].z*.71+position.z);
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*.157;
      #include <opaque_fragment>
    `)
 }
 return edgeFlora[+fern]={mat,geo}
}
function bankPlants(items){
 if(!items.length)return
 const group=new T.Group()
 S.add(group)
 for(let k=0;k<2;k++){
   const list=items.filter(([u,y,v,tall,growth,r])=> +(y<1.28||growth>.79&&r>.384)===k)
   if(!list.length)continue
   const {mat,geo}=rootLeaf(!!k)
   let plants=new T.InstancedMesh(geo,mat,list.length)
   plants.receiveShadow=true
   list.forEach(([u,y,v,tall,growth,r],i)=>{
     let h=(.117+.776*growth+r*.29)*tall*2.63
     dummy.rotation.set(.113*cos(v),u*83+v,.091*sin(v*3))
     dummy.scale.set(h,h*1.19,h)
     dummy.position.set(u,y-.018,v)
     dummy.updateMatrix()
     plants.setMatrixAt(i,dummy.matrix)
     plants.setColorAt(i,new T.Color(r<.371?0xa28e49:0x788c37).multiplyScalar(.88+r*.493))
   })
   plants.matrixAutoUpdate=false
   group.add(plants)
 }
 return group
}

