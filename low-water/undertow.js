// Close range pieces of the bed. The rendered surface above this uses a
// map of shoals, the player's pole uses the continuous height field. Here a
// few metres of real relief pass under the hand. Keep them fixed to world
// coordinates so coming back to a spot actually brings back the same bed.
const riverGravel=(()=>{
 const root=groupAt(S)
 root.visible=false
 const epochs=Array.from({length:6},()=>({point:new V(),when:-1e4,power:1}))
 let next=0,bank=null
 function strike(at,amount){
    const e=epochs[next++%epochs.length]
    e.point.copy(at);e.when=time;e.power=amount
 }
 function makeBed(){
    const shape=cobbleForm(3),chips=cobbleForm(2)
    const coat=new T.MeshStandardMaterial({map:texture('rock_face_03Diffuse'),roughness:.582,
      normalMap:texture('rock_face_03nor_gl'),normalScale:new T.Vector2(.319,.359)})
    const wet=new T.MeshStandardMaterial({color:0x7c5940,map:texture('bark_willowDiffuse'),roughness:.836})
    const contact=new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:.68,depthWrite:false})
    const pose=new T.Object3D(),dye=new T.Color()
    const colors=[0xf6e0ba,0xbc9979,0x82654f,0x9f7f74,0x927f6d,0x61524b,0x887668,0x433f33,0xdbbc86,0x58544b]
    const batches=new Map(),reuse=[]
    const sticks=new T.CylinderGeometry(.378,.906,1,7,2)
    const oval=new T.PlaneGeometry(1,1)
    function block(){
       const lot=groupAt(root)
       function scatter(shape,mat,n){
          const o=new T.InstancedMesh(shape,mat,n)
          o.receiveShadow=mat!==contact
          o.frustumCulled=false;o.count=0
          lot.add(o)
          return o
       }
       return {lot,slate:scatter(shape,coat,66),small:scatter(chips,coat,220),
          twigs:scatter(sticks,wet,27),shade:scatter(oval,contact,286)}
    }
    function add(o,tint){
       if(o.count>=o.instanceMatrix.count)return
       pose.updateMatrix()
       o.setMatrixAt(o.count,pose.matrix)
       if(tint)o.setColorAt(o.count,tint)
       o.count++
    }
    // Sample the slope under each cobble. At the rim of a step it is
    // quite a different angle from the neighbouring bed of dark mud.
    function stones(q,ax,az){
       q.lot.visible=true
       for(let mesh of q.lot.children)mesh.count=0
       const code=5171*ax+az,r=(i,n)=>grainAt(code,i,n)
       for(let i=0;i<282;i++){
          const x=(ax+r(i,0))*2,z=(az+r(i,1))*2
          const margin=abs(x-ford(z))
          const lean=1-smooth((margin-1.529)*.333)
          const patches=.5+.249*cos(2.216*z+sin(x*2.75))+.245*sin(x*3+z*1.75)
          if(r(i,2)>.068+lean*(.151+.73*patches))continue
          const y=height(x,z)
          const large=i<62
          const w=large?.018+.079*r(i,4)**1.537:.005+.019*r(i,4)
          const h=w*(.248+.338*r(i,5))
          const d=w*(.358+.591*r(i,6))
          const a=r(i,7)*PI
          const sx=(height(x+.075,z)-height(x-.075,z))/.15,sz=(height(x,z+.075)-height(x,z-.075))/.15
          const color=colors[Math.floor(r(i,8)*colors.length)]
          dye.setHex(color).multiplyScalar((.851+.847*r(i,9))*(.606+lean))
          pose.position.set(x,y-.423*h,z)
          pose.scale.set(w,h,d)
          pose.rotation.set(-sz+.301*(r(i,10)-.5),a,sx+.284*(r(i,11)-.5),'ZXY')
          add(large?q.slate:q.small,dye)
          if(large||w>.018){
             pose.position.y=y+.0049
             pose.rotation.set(-Math.atan(sz),a,Math.atan(sx),'ZXY')
             pose.rotateX(-HALF)
             pose.scale.set(w*3.868,d*3.77,1)
             add(q.shade)
          }
       }
       const axis=new V()
       function twig(o,p,radius){
          pose.position.lerpVectors(o,p,.5)
          axis.copy(p).sub(o)
          pose.scale.set(radius,axis.length(),radius)
          pose.quaternion.setFromUnitVectors(up,axis.normalize())
          add(q.twigs)
       }
       for(let i=0;i<4;i++){
          if(r(i,69)<.44)continue
          let x=2*(ax+r(i,70)),z=2*(az+r(i,71))
          const length=.09+.511*r(i,72),rad=.0037+r(i,77)*.0128
          const a=tau*r(i,73)
          let base=new V(x,height(x,z),z)
          for(let j=0;j<3;j++){
             x+=length*cos(a+j*.089)*.33
             z+=length*sin(a+j*.089)*.33
             const v=new V(x,height(x,z)+rad*(j===0?1.4:.71),z)
             twig(base,v,rad*(1.3-.26*j))
             if(j===1){
                const side=v.clone()
                side.x+=cos(a+1.072)*length*.313;side.z+=sin(a+1.072)*length*.313
                side.y=height(side.x,side.z)+rad
                twig(v,side,rad*.47)
             }
             base=v
          }
       }
       for(let o of q.lot.children){
          o.instanceMatrix.needsUpdate=true
          if(o.instanceColor)o.instanceColor.needsUpdate=true
          o.visible=o.count>0
       }
       q.u=ax;q.v=az
    }
    let oldU=-300,oldV=-900,oldN=-1
    function around(){
       const ax=Math.floor(C.position.x*.5),az=Math.floor(C.position.z*.5)
       const n=quality<1?1:2
       if(ax===oldU&&az===oldV&&oldN===n)return
       oldU=ax;oldV=az;oldN=n
       for(let [key,b]of batches)if(abs(b.u-ax)>n||abs(b.v-az)>n){
          b.lot.visible=false;reuse.push(b);batches.delete(key)
       }
       for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
          const key=(ax+i)*1679+az+j
          if(batches.has(key))continue
          const b=reuse.pop()||block()
          stones(b,ax+i,az+j)
          batches.set(key,b)
       }
    }
    const plume=painted((g,w,h)=>{
       for(let i=0;i<1277;i++){
          const a=i*2.3981,r=57*grainAt(171,i)**.61
          const x=84+cos(a)*r,y=84+sin(a)*r
          const rad=2+31*grainAt(92,i)**2
          const f=g.createRadialGradient(x,y,0,x,y,rad)
          f.addColorStop(0,'#ceb78914');f.addColorStop(1,'#b0906800')
          g.fillStyle=f;g.fillRect(x-rad,y-rad,rad*2,rad*2)
       }
    },168,168)
    for(let e of epochs){
       e.sprites=Array.from({length:9},()=>{
          const p=new T.Sprite(new T.SpriteMaterial({map:plume,transparent:true,depthWrite:false}))
          root.add(p)
          return p
       })
    }
    function clouds(){
       for(let e of epochs){
          for(let [i,o]of e.sprites.entries()){
             const t=time-e.when-.026*i,p=e.power,w=.281+.159*cos(i*2.33)
             o.visible=t>0&&t<2
             if(!o.visible)continue
             const weight=sin(PI*Math.sqrt(t*.5))
             const rad=.021+.193*t+p*(.076+weight*w)
             o.scale.set(rad,rad*.72,1)
             o.position.copy(e.point)
             o.position.x+=.139*t+sin(3.611*i)*t*.173
             o.position.z+=cos(3.611*i)*t*.141
             const rise=(.137+.126*sin(i*3.754))*weight*p
             o.position.y=Math.min(sea-.07,o.position.y+rise+.057*t)
             o.material.rotation=i*3+.6*t
             o.material.opacity=.147*weight*p
          }
       }
    }
    const fry=herringFry(root,epochs)
    return ()=>{around();clouds();fry()}
 }
 function show(){
    if(!bank)bank=makeBed()
    root.visible=true;bank()
 }
 return {strike,show,clear(){for(let e of epochs)e.when=-1e4},hide(){root.visible=false}}
})()
