// Cut ends, apple peel, a bruised patch of skin. One strip curves
// outward, narrower at the tip, a paler edge below the rind.
function parings(){
 const g=new T.SphereGeometry(1,13,9)
 const p=g.attributes.position,ink=new Float32Array(3*p.count)
 for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    let k=1+.163*sin(z*5.3)+.077*cos(x*3-y*1.178)
    p.setXYZ(i,x*k+.464*z,y*.53-1.041*z*z+sin(z*6)*.157,z)
    const tone=y<0?.761+.344*y:1+.25*y
    ink.set(y>.424?[tone,tone*.921,tone*.813]:[tone,tone,tone],i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(ink,3))
 g.computeVertexNormals()
 return g
}
// A feeding trough with a sloping pair of boards. Bits of apple skin
// and bread crust in the kitchen pail run from its lip into the trough.
function strawFold(p){
 const root=groupAt(S)
 const x=p.trough,z=p.water,h=height(x,z)
 root.visible=false
 const bed=stillLife(root)
 const hay=[0xbf9f52,0x967536,0xa3844c,0x8d6a41,0xcda659,0xd1b678]
 let state=760214
 const rng=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296
 for(let n=0;n<4857;n++){
    const angle=rng()*tau,length=.089+rng()*.351,r=Math.sqrt(rng()),m=rng()*tau
    const u=-214.806+r*1.067*cos(m),v=43.27+r*2.131*sin(m),base=height(u,v)
    const thick=.0039+rng()*.0073
    const y=base+.009+(.012+.061*(1-r))*rng()
    const tone=hay[Math.floor(rng()*6)],s=sin(angle),c=cos(angle)
    const dx=length*s,dz=length*c
    const a=[u-dx*.5,y,v-dz*.5],b=[a[0]+thick*c,y-.004,a[2]-thick*s]
    const e=[u+dx*.5,y+.017*rng(),v+dz*.5]
    bed.tri(a,b,e,tone,.816+.513*rng())
    bed.tri(b,e,[e[0]+thick*.44*c,e[1]+.01*rng(),e[2]-thick*.44*s],tone,.833)
 }
 bed.end()
 const tub=groupAt(root,x,h,z)
 const wood=surface('weathered_planks',0xbb9a71),iron=new T.MeshStandardMaterial({color:0x423328,roughness:.566,metalness:.472})
 const sides=timberFrame(tub,wood)
 for(let s of [-1,1]){
    sides.add(.174*s,.216,0,.035,.294,1.514,0,0,-.429*s)
    sides.add(0,.189,.761*s,.479,.339,.042)
    sides.add(0,.045,.564*s,.506,.114,.144)
    for(let sign of [-1,1])sides.add(sign*.243,.203,.587*s,.065,.426,.083,0,0,-.411*sign,0xd7c6b4)
 }
 sides.add(0,.107,0,.274,.053,1.56)
 sides.end()
 const mash=groupAt(tub,0,.166,0)
 const peel=[0x887137,0x966c33,0xa56a36,0xc5ab7d,0x866643,0x61683e,0x763928,0x838051]
 const filling=stillLife(mash)
 for(let i=0;i<174;i++){
    const v=rng()*1.389-.709,u=rng()*.239-.119
    const a=.5+.478*rng()
    filling.bud(u,.046*rng(),v,.052*a,.032*a,.041*a,peel[i%8],6)
 }
 filling.end()
 bit(mash,cube,0x825329,0,-.011,0,.234,.056,1.471)
 const pivot=groupAt(tub,.472,1.146,-.064)
 bit(pivot,cube,wood,.009,-.41,0,.14,1.21,.135)
 bit(pivot,cube,iron,-.111,.024,0,.228,.031,.034)
 bit(pivot,cube,iron,-.218,.059,0,.024,.063,.034)
 const wire=groupAt(pivot,-.182,.054,0),bucket=groupAt(wire,0,-.35,0)
 const outer=surface('old_planks_02',0xbd9a6c)
 outer.side=T.DoubleSide
 bit(bucket,vessel([[.001,.014],[.109,.012],[.123,.018],[.148,.253],[.161,.298],[.145,.301],[.11,.044],[.01,.043]],17),outer,0,0,0,1,1,1)
 for(let i=0;i<14;i++){
    let a=i*tau/14
    threadLine(bucket,.113*cos(a),.041,.113*sin(a),.154*cos(a),.298,.154*sin(a),.0023,0x3e2718)
 }
 for(let t of [.061,.24]){
    const r=.125+t*.122
    bit(bucket,vessel([[r-.01,0],[r,0],[r,.027],[r-.009,.029]],29),iron,0,t-.008,0,1,1,1)
 }
 for(let s of [-1,1]){
    threadLine(bucket,0,.239,.154*s,0,.345,.087*s,.011,iron)
    bit(bucket,knobShape,iron,0,.239,.154*s,.013,.015,.01)
 }
 bit(bucket,pole,wood,0,.347,0,.021,.181,.021).rotation.x=HALF
 const remains=groupAt(bucket,0,.245,0)
 const bits=stillLife(remains)
 for(let n=0;n<64;n++){
    const t=6.283*rng(),r=Math.sqrt(rng())*.095
    bits.bud(cos(t)*r,.016*rng(),r*sin(t),.035,.039,.049,peel[n%8],5)
 }
 bits.end()
 const hand=groupAt(S),arm=makeFist(hand)
 hand.visible=false
 const point=new V(x+.29,h+.986,z-.064),target=new V()
 const scraps=new T.InstancedMesh(parings(),new T.MeshStandardMaterial({roughness:.916,vertexColors:true}),46)
 for(let i=0;i<46;i++)scraps.setColorAt(i,new T.Color(peel[i%8]))
 tub.add(scraps)
 scraps.frustumCulled=false
 scraps.castShadow=true
 scraps.visible=mash.visible=false
 let poured=-1e4
 const pouredAt=()=>time-poured
 function settle(tip=0,f=0,shake=0){
    wire.position.set(-.182-.278*f,.054+.131*f+.053*shake,0)
    bucket.rotation.z=-1.791*tip
    bucket.position.x=-.347*sin(1.791*tip)
    bucket.position.y=-.35*cos(1.791*tip)
    remains.scale.y=Math.max(.035,1-smooth(tip))
    remains.position.y=.245-.142*smooth(tip)
    remains.visible=tip<.92&&pouredAt()>4.5
 }
 function tipIn(accepted){
    const approach=C.position.clone(),look=C.quaternion.clone()
    const front=C.position.x>x+.51
    const dest=new V(x+(front?.643:-.273),h+(crouch?1.299:1.493),z+.665)
    const yaw=front?.649:-.513
    const lookAt=new T.Quaternion().setFromEuler(new T.Euler(crouch?-.414:-.574,yaw,.009,'YXZ'))
    const a={kind:'mash',streetAt:locals.silas,poured:false,
       onStart(){cue('thunk',.094,.176,1.157)},
       onEnd(){
          scraps.visible=hand.visible=false
          settle()
          C.position.copy(approach)
          C.quaternion.copy(look)
       },
       tick(dt){
          const t=a.t,focus=smooth(Math.min(t,2.945-t)/.486)
          const reach=smooth((t-.133)*3.03)*smooth((2.707-t)*2.903)
          const lift=smooth((t-.554)*2.46)*smooth((2.351-t)*2.183)
          const tip=smooth((t-.728)*1.763)*smooth((2.157-t)*2.87)
          const jiggle=sin(27*t)*smooth((t-.792)*7)*smooth((1.747-t)*4.44)
          C.position.lerpVectors(approach,dest,focus)
          C.position.x-=.187*lift
          C.position.z-=.089*lift
          C.position.y+=.024*lift
          C.quaternion.copy(look).slerp(lookAt,focus);C.updateMatrixWorld()
          settle(tip,lift,jiggle)
          if(!a.hook&&t>.431){a.hook=true;cue('latch',.163,.204,1.074)}
          if(!a.poured&&t>1.127){
             a.poured=true;poured=time
             accepted()
             cue('shellBed',.125,-.124,.699);impact(117,.21,.121,.191)
          }
          if(!a.put&&t>2.292){a.put=true;cue('latch',.211,.092,.976)}
          if(reach>.018){
             hand.visible=true
             target.set(.264,-.518,-.419).applyQuaternion(C.quaternion).add(C.position)
             hand.position.set(.016,.025,-.017).applyQuaternion(wire.quaternion).add(wire.position).add(pivot.position).add(tub.position)
             hand.position.lerp(target,1-reach)
             hand.rotation.set(.304+.193*tip,yaw-.814,-.145+.577*tip,'YXZ')
             hand.updateMatrixWorld()
             target.set(.313,-.393,.032).applyQuaternion(C.quaternion).add(C.position)
             hand.worldToLocal(target);target.sub(arm.position)
             arm.quaternion.setFromUnitVectors(up,target.clone().normalize())
             arm.scale.y=Math.max(.606,target.length()/.463)
          }else hand.visible=false
          scraps.visible=t>1&&t<2.027
          if(scraps.visible){
             for(let i=0;i<46;i++){
                const age=clamp((t-1.067-i*.009)*2.645)
                dummy.position.set(.093-.115*age+.071*cos(2.36*i),1.36-1.211*age*age,-.061+(.078+.331*age)*sin(4.257*i))
                dummy.rotation.set((7.71+3.13*cos(i))*age+i,11.43*i,7*age+.65*i)
                dummy.scale.set(.019+.011*cos(i*1.32),.011+.009*sin(i*2.15),.034+.013*cos(i*9.2)).multiplyScalar(smooth(age*5.1)*smooth((1-age)*14.23))
                dummy.updateMatrix()
                scraps.setMatrixAt(i,dummy.matrix)
             }
             scraps.instanceMatrix.needsUpdate=true
          }
          if(t>2.944)endActivity(true)
       }}
    startActivity(a)
 }
 return {root,tub,mash,point,pouredAt,tipIn,pivot,bucket,wire,reset(){poured=-1e4},
   show(d,can,fn){
      root.visible=!room&&d<51
      if(!root.visible)return
      const since=pouredAt()
      mash.visible=since>.234&&since<35
      mash.position.y=.165+.062*smooth((since-.18)*4.7)*smooth((32-since)/20)
      if(activity?.kind!=='mash')settle()
      if(since>4.5&&dist(point.x,point.z)<2.487&&can)reach(point.x,point.y,point.z,.332,fn)
   }}
}
