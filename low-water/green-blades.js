// At ground level the centre of a grass clump is visible. Close to the
// player use separate blades. Match the positions, colour, gusts and steps
// on the longer views. One set of dynamic buffers serves the entire map.
function edgeGrass(){
 const geo=new T.InstancedBufferGeometry()
 const root=[],face=[],index=[]
 for(let i=0;i<14;i++){
   const phase=2.39996*i
   const r=Math.sqrt((i+.5)/14)*.489
   const h=(.721+.316*sin(7.348*i+.32))*(1.167-.581*r)
   const a=cos(phase*1.12+3.41*i)
   const lean=(.113+.541*r)*(.752+.313*a)
   const width=.018+.0095*cos(i*1.381)
   const offset=root.length/3
   for(let j=0;j<3;j++){
     const t=[-.134,.518,1][j]
     const w=[.79,1.07,.047][j]*width
     const b=phase+.57*a,turn=b+.74-.42*t
     for(let s of [-1,1]){
        const side=w*s
        const bend=Math.max(0,t)*t*lean
        root.push(r*cos(phase)+side*sin(turn)+bend*cos(b),h*t,r*sin(phase)-side*cos(turn)+bend*sin(b))
        face.push(.31*cos(b),.917,.31*sin(b))
     }
     const p=offset+j*2
     if(j)index.push(p-2,p,p-1,p-1,p,p+1)
   }
 }
 geo.setIndex(index)
 geo.setAttribute('position',new T.Float32BufferAttribute(root,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(face,3))
 const plots=new T.InstancedBufferAttribute(new Float32Array(7808*4),4).setUsage(T.DynamicDrawUsage)
 const dye=new T.InstancedBufferAttribute(new Float32Array(7808*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('plot',plots);geo.setAttribute('dye',dye)
 geo.instanceCount=0
 const range={value:6.4}
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 mat.customProgramCacheKey=()=>'fresh-grass'
 mat.onBeforeCompile=s=>{
    s.uniforms.walker={value:C.position}
    s.uniforms.windClock=windClock
    s.uniforms.evening=dayWindow
    s.uniforms.range=range
    const extra='varying vec3 bladeInk;\n'
    s.vertexShader=extra+'attribute vec4 plot;attribute vec3 dye;uniform vec3 walker;uniform float range,windClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float yaw=plot.x*9.31+plot.z*8.33;
       float h=plot.w;
       vec2 away=plot.xz-walker.xz;
       float cover=1.-smoothstep(range*.567,range,length(away));
       float gust=.636*sin(plot.x*.92+plot.z*.87+windClock*1.94)+.413*sin(plot.x*.51+windClock*2.18);
       float tip=smoothstep(-.13,.94,position.y);
       float width=min(.878,h*1.618+.056)*(.81+.347*fract(yaw*3.719));
       vec2 q=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*position.xz*width;
       float press=(1.-smoothstep(.138,.713,length(away)))*(1.-smoothstep(1.76,2.263,abs(walker.y-plot.y)));
       vec2 dir=away/max(.081,length(away));
       q+=tip*h*(vec2(.169*cos(yaw*.31)+.15*gust,.169*sin(yaw*.31)+.052*gust)+dir*(.553*press));
       transformed=plot.xyz+vec3(q.x,h*(position.y-.496*tip*press)*cover-.014,q.y);
       bladeInk=dye*vec3(.984,.971,.874)*mix(.143,1.568,tip)*(.88+.216*sin(position.x*13.84+yaw)+.092*gust);
    `)
    s.fragmentShader=extra+'uniform float evening;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal=normalize(viewMatrix[1].xyz+vec3(.057,.092,.134));
    `).replace('#include <map_fragment>','diffuseColor.rgb*=bladeInk;').replace('#include <opaque_fragment>',`
       outgoingLight+=diffuseColor.rgb*(.126-.116*evening);
       #include <opaque_fragment>
    `)
 }
 const o=mesh(geo,mat)
 o.matrixAutoUpdate=false;o.frustumCulled=false;o.receiveShadow=true;o.visible=false
 function fill(glades,u,v){
    range.value=[0,4.7,6.8,8.46][quality]
    if(!quality){o.visible=false;return}
    const r=range.value+3.241,rr=r*r
    let n=0
    for(let cell of glades.values()){
       let p=cell.geo.boundingSphere.center
       if(abs(u-p.x)>8+r||abs(v-p.z)>8+r)continue
       const src=cell.geo.attributes.plot.array,ink=cell.geo.attributes.dye.array
       for(let i=0;i<cell.geo.instanceCount&&n<plots.count;i++){
          const a=i*4,dx=u-src[a],dz=v-src[a+2]
          if(dx*dx+dz*dz>rr)continue
          plots.setXYZW(n,src[a],src[a+1],src[a+2],src[a+3])
          dye.setXYZ(n,ink[3*i],ink[3*i+1],ink[3*i+2])
          n++
       }
    }
    o.visible=n>0;geo.instanceCount=n
    if(n){
       plots.clearUpdateRanges();plots.addUpdateRange(0,n*4);plots.needsUpdate=true
       dye.clearUpdateRanges();dye.addUpdateRange(0,n*3);dye.needsUpdate=true
    }
 }
 return {fill,range}
}
