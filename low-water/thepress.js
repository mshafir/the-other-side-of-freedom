// A russet and a kitchen apple. The skin, exposed flesh and marks round
// the bite are on the same surface so it can turn in Boston's hand.
function hedgerowFruit(red,bitten){
 const fruit=new T.SphereGeometry(1,83,61)
 const p=fruit.attributes.position
 const tint=new T.Color(),shell=new T.Color(red?0xab2311:0xecc137),skin=new T.Color(red?0xe6622b:0x98ad31)
 const cut=new T.Color(0xffe4a8),wash=new T.Color(0xf6a943)
 const c=[]
 for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const a=Math.atan2(x,z)
   const r=1+.079*y+.035*sin(5*a)*(1+.49*y)+.009*sin(9*a+2*y)
   let u=x*.046*r,v=y*.045-.015*clamp(y)**17+.009*clamp(-y)**17,w=z*.049*r
   const score=.073*sin(a*14+y*.76+.27*sin(a*19))+.071*sin(a*33+y*.496)+.054*sin(a*93+y*1.45)
   const blush=clamp(.036+.421*sin(a-.426)*sin(3*y+2)+score+.265*y)
   tint.copy(shell).lerp(skin,.78*blush)
   tint.lerp(wash,.47*clamp((y-.372)*1.57)**3)
   const rust=.44*clamp(y)**16+.39*clamp(-y)**17
   tint.multiplyScalar(.924+.055*sin(1133*(u+2*w))+.074*sin(y*196+21*x)-rust)
   if(sin(315*u+sin(785*w)+121*v)>.924&&sin(511*w+273*v)>.973)tint.lerp(cut,.563)
   if(bitten){
      // Upper and lower incisor marks, with a narrow, rough transition
      // to the waxy skin. Project the bitten arc into the cut.
      let h=u+.026,j=v-.041,k=w-.041
      const row=.0318-(.0012+.0021*sin(671*u-433*v+146*w))*(.67+sin(w*683)*.33)
      const d=hypot(h*.923,j*.88,k*1.074)
      if(d<row){
         let depth=row-d
         const ratio=.97*row/d+.06+.026*sin(h*823+j*137)
         u=h*ratio-.026;v=j*ratio+.041;w=k*ratio+.041
         tint.lerp(cut,smooth(depth*2014))
         tint.multiplyScalar(.963+.078*sin(821*u+432*v)+.042*sin(1441*w+537*v))
      }
   }
   p.setXYZ(i,u*1.02,v+.005,w)
   c.push(tint.r,tint.g,tint.b)
 }
 fruit.setAttribute('color',new T.Float32BufferAttribute(c,3))
 fruit.computeVertexNormals()
 return fruit
}
const pressSkin=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.392,bumpMap:fruitBump,bumpScale:.00021})
const twoBites=[0,1].map(i=>{
   const o=locals.elias.daily.samples[i],body=o.children[0],stem=o.children[1]
   body.geometry=hedgerowFruit(i,false);body.material=pressSkin
   body.scale.setScalar(.927)
   stem.position.y-=.011
   return hedgerowFruit(i,true)
})
function eatPip(){
 for(let [t,f,d,v]of [[0,748,.041,.14],[.016,3712,.076,.267],[.031,2622,.055,.247],[.051,1971,.044,.217],[.092,1412,.095,.183],[.109,4831,.092,.087],[.16,874,.129,.108],[.231,3177,.121,.104],[.34,1261,.075,.07],[.483,2731,.135,.071],[.571,1052,.143,.046]])rustle(f,d,v,t,(t-.283)*.363)
 note(374,92,.066,.079,.032)
}
const pipPalm=groupAt(S),pipGrip=groupAt(pipPalm),pipCuff=makeFist(pipGrip,'palm')
pipPalm.visible=false;pipPalm.traverse(o=>o.castShadow=false)
function holdPips(a,f,g){
 const carrier=pipPalm,body=pipGrip,cuff=pipCuff
 a.focus=[0,1.159,.336,.666,.159]
 a.hint='Reach for either apple with E or the mouse.'
 let got,skinned,from,origin,grab=-8,s=1,root
 a.spots=()=>f.samples.map((o,i)=>o.visible?[i,localPoint(o),.281]:null).filter(Boolean)
 a.begin=()=>a.tell(journey.seen.pippins?'pickTwo':'pickChoice')
 a.choose=k=>{
    if(got)return
    got=f.samples[k];root=got.parent
    S.attach(got)
    f.taken=k
    skinned=got.children[0].geometry
    a.locked=true;grab=time;s=k?-1:1
    from=got.position.clone()
    origin=got.quaternion.clone()
    body.scale.x=s
    rustle(1526,.107,.105)
 }
 a.advance=dt=>{
   if(!got)return
   const t=time-grab
   got.visible=true
   const coming=smooth(t*3.12),lift=smooth((t-.277)*2.24)
   const bite=smooth((t-.907)*2.35)*(1-smooth((t-1.437)*2.06))
   const down=smooth((t-2.41)*2.18)
   got.position.lerpVectors(from,fromEyes((.083-.062*bite)*s,-.047-.076*bite-.416*down,-.364+.316*bite),lift)
   got.position.y+=sin(PI*lift)*.057
   const tip=new T.Quaternion().setFromEuler(new T.Euler(.163+.159*bite,-.132+.081*s-.171*smooth((t-1.321)*1.733),-.201-.079*s))
   got.quaternion.slerpQuaternions(origin,C.quaternion.clone().multiply(tip),lift)
   carrier.visible=true
   carrier.position.copy(got.position).add(new V(s*.004,-.032-(1-coming)*.486,.036).applyQuaternion(C.quaternion))
   carrier.quaternion.copy(C.quaternion)
   body.rotation.set(.231+.157*bite,s*.166,-s*(1.512+.237*bite),'YXZ')
   const elbow=fromEyes(s*.287,-.426,.013)
   body.worldToLocal(elbow).sub(cuff.position)
   cuff.scale.y=clamp(elbow.length()/.439,.866,2.616)
   cuff.quaternion.setFromUnitVectors(up,elbow.normalize())
   if(t>1.296&&!a.bit){
      a.bit=true
      got.children[0].geometry=twoBites[f.taken]
      f.given=(f.given||0)|1<<f.taken
      eatPip()
      const count=journey.seen.pippins||0
      if(count===1)a.tell('pickTest')
      if(count<2)a.tell(...(f.taken?['pickRed','pickCider']:['pickYellow','pickLean']))
      journey.seen.pippins=count+1
   }
   if(t>=2.656)a.putBack()
 }
 a.finish=()=>{
    carrier.visible=false
    if(!got)return
    root.add(got)
    got.visible=!a.bit
    got.children[0].geometry=skinned
    f.taken=undefined;f.task(false,0,1.323)
 }
}
offerAt('elias',[0,1.153,.383],.447,holdPips,()=>locals.elias.daily.given!==3)
