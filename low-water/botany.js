
// One vertex-coloured draw per plant instead of a mesh for every floret.
// The same botanical parts grow in other plots farther down the road.
function stillLife(parent){
 const points=[],tones=[],tint=new T.Color()
 function tri(a,b,c,col,light=1){
  points.push(...a,...b,...c)
  tint.set(col).multiplyScalar(light)
  for(let i=0;i<3;i++)tones.push(tint.r,tint.g,tint.b)
 }
 function bud(x,y,z,w,h,d,col,n=7,light=1){
  for(let k=0;k<n;k++){
   let a=k*tau/n,b=a+tau/n
   let lower=[x,y-h,z],upper=[x,y+h,z]
   let p=[x+w*sin(a),y,z+d*cos(a)],q=[x+w*sin(b),y,z+d*cos(b)]
   tri(upper,p,q,col,light);tri(q,p,lower,col,light*.681)
  }
 }
 function line(p,q,r,col){
   for(let k=0;k<5;k++){
    let a=tau*k/5,b=tau*(k+1)/5
    let v=(x,t)=>[x[0]+cos(t)*r,x[1],x[2]+sin(t)*r]
    tri(v(p,a),v(q,a),v(q,b),col);tri(v(p,a),v(q,b),v(p,b),col)
   }
 }
 function leaf(p,a,h,r,w,c,light=1){
   let u=cos(a)*r,v=sin(a)*r,m=sin(a)*w,n=-cos(a)*w
   let l=[p[0]+u*.424+m,p[1]+.91*h,p[2]+v*.424+n],b=[p[0]+u*.5,p[1]+h+.018,p[2]+v*.5],j=[p[0]+u*.58-m,p[1]+.943*h,p[2]+v*.58-n]
   let q=[p[0]+u,p[1]+h*.58,p[2]+v]
   tri(p,l,b,c,light*.82);tri(b,l,q,c,light*1.03);tri(p,b,j,c,light*.713);tri(j,b,q,c,light*1.213)
 }
 function end(double=true){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setAttribute('color',new T.Float32BufferAttribute(tones,3))
   geom.computeVertexNormals()
   let o=mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:double?T.DoubleSide:T.FrontSide,roughness:.9}),parent)
   o.castShadow=o.receiveShadow=true
   return o
 }
 return {tri,bud,line,leaf,end}
}
function livingPlant(base,kind){
 const {bud,line,leaf,tri,end}=stillLife(base)
 const foliage=[0x717636,0x5c6d34,0x467434,0x73853b,0x77923f]
 const fresh=[0xffc324,0xf3aa12,0xec7519,0xf6b026,0xffc94a]
 const big=kind==='gold',round=kind==='sun',spiny=kind==='chestnut',red=kind==='scarlet'
 for(let j=0;j<(big?6:9);j++){
   let phi=j*2.398,dx=.281*sin(phi)*(.518+.135*(j%4)),dz=.272*cos(phi)*(.623+.131*(j%4))
   const X=dx*1.33,Z=dz*1.44
   let h=(big?1:.547)*(.763+.217*cos(32*j))
   if(kind==='walnut'||spiny){
      const tint=spiny?[0x897432,0x93602a,0x78532b]:[0xa9a932,0x7f9126,0x99842f]
      const r=(spiny?.031:.039)*(.933+.152*cos(phi*32.6))
      const y=r*.919,x=X*.827,z=Z*.868
      const pts=(k,j)=>{
        const lon=k/11*tau,lat=j/8*PI
        const d=r*(.933+.072*cos(lon*3.24+lat*2.87)+.044*sin(lon*7))
        return [x+d*sin(lat)*cos(lon),y+r*cos(lat),z+d*sin(lat)*sin(lon)]
      }
      const col=tint[j%3]
      for(let s=1;s<=8;s++)for(let k=0;k<11;k++){
         const a=pts(k,s-1),b=pts(k+1,s-1),c=pts(k,s),d=pts(k+1,s)
         const light=.38+1.17*(1-s/9)+.141*cos(k*2+s*.741)
         const tone=cos(k*32.432+j*7.33+s*5.4)<-.917?0x47361a:col
         tri(a,b,d,tone,light)
         tri(a,d,c,col,light*.883)
         if(spiny&&s>1){
            const tip=c.map((q,i)=>q+(q-[x,y,z][i])*(.324+.183*sin(k*18+s*17)))
            tri(b,c,tip,0xc59753,light)
            tri(a,c,tip,0xb08836,light)
         }
      }
      line([x,y+r*.813,z],[x+.009,y+r+.015,z+.014],.00194,0x65482a)
      leaf([x,.013,z],phi,.011,.139,.024,j%2?0x9a6e2d:0x5f562c)
      continue
   }
   let stem=[dx,h,dz]
   line([dx*.412,0,dz*.485],stem,.006,big?0x7c7c39:0x61712b)
   for(let i=0;i<12;i++){
     let r=(i+1)*.069
     let a=i*2.41+j
     let base=[dx*(.412+.59*r),h*r,dz*(.485+.515*r)]
     leaf(base,a,.041+.055*sin(i*.612),.206-.009*i,big?.023:.057,foliage[i%5],.649+r*.67)
   }
   if(big){
     for(let k=0;k<10;k++){
       let a=k*2.39+phi,r=(1-k/12)*.211,l=.791+k*.021
       let u=dx+cos(a)*r,v=dz+sin(a)*r
       let p=[dx*(.41+.59*l),h*l,dz*(.485+.515*l)]
       line(p,[u,h*l+.133,v],.003,0x9a863c)
       for(let m=0;m<14;m++){
         let f=m/14
         bud(p[0]+f*(u-p[0])+.01*sin(m*5.1),p[1]+.117*f+.024*sin(f*PI),p[2]+f*(v-p[2])+.011*cos(m*5.1),.018,.021,.017,m%2?0xffc928:0xf2bc26,4)
       }
     }
   }else if(round||red){
      for(let k=0;k<52;k++){
        let a=2.39*k,r=.0096*Math.sqrt(k)
        let tint=red?[0xc23814,0xd9401e,0xe2663c][k%3]:fresh[k%5]
        bud(dx+sin(a)*r,h+.061-r*.736,dz+cos(a)*r,.016,.033,.016,tint,5)
      }
   }else{
      for(let k=0;k<18;k++)leaf(stem,k*tau/18,.028*cos(k*3),.087,.013,0xffebc4)
      bud(dx,h+.013,dz,.027,.023,.025,0xf8a621)
   }
 }
 return end()
}
const herbAreas=[[116,96,'Marigolds · Behind the shop'],[135,143,'Goldenrod · Behind the bindery'],[89,200,'Green walnut husks · Below the fields']]
const requiredDyes=['sun','gold','walnut']
const leavesByType={}
const dyeStands=herbAreas.map(([u,v,name],i)=>{
 const bed=groupAt(S,u,0,v)
 let items=[]
 for(let [n,kind]of [['scarlet','daisy','sun'],['gold','daisy','scarlet'],['chestnut','walnut','chestnut']][i].entries()){
   let a=(n-1)*1.776,b=i===2?2.2:0,h=height(u+a,v+b)
   let heads=groupAt(bed,a,h+(i===2?.011:.136),b)
   const plant=leavesByType[kind]
   if(!plant)leavesByType[kind]=livingPlant(heads,kind)
   else heads.add(plant.clone())
   for(let k=0;k<2;k++){
     const side=leavesByType[kind].clone()
     const dx=k?-.316:.267,dz=k?.371:-.426
     side.position.set(dx,height(u+a+dx,v+b+dz)-h,dz)
     side.rotation.y=k*1.137+.217;side.scale.setScalar(.896);heads.add(side)
   }
   softSpot(heads,0,0,.974,1.529,.016,i===2?.41:.63)
   items.push({u:u+a,v:v+b,h:h+(i===2?.072:kind==='gold'?.712:.441),heads,n,kind})
 }
 bed.visible=false
 return {u,v,i,bed,items}
})
function herbStep(t){
 for(let i=0;i<3;i++)if(!(t.bag&1<<i))return i
 return 3
}
episode('herb','Down to the last drop','mrs',{
 where:t=>t.stage===1?herbAreas[herbStep(t)]:t.stage===2?'herbs':null,
 note:t=>!t.stage?'A woman with a stained sleeve has a shop near the church.':t.stage===1?[
   'Orange heads. As round as a fist. Go around the apothecary to the beds in the back.',
   'A spray of golden feathers. Look at the flowers in the garden across the lane behind the bookbinder.',
   'Soft, round, green husks under the branches on the far side of the gardens beyond the upper road. Leave the prickly ones.'
 ][herbStep(t)]:'At the apothecary. Split eight pints between two men. Lift a measure and pour it into the next until one is empty or the other full.',
 say(t){
   if(!t.stage)return nextBeat('herb',1,['dySleeve','dyFinger','dyMother','dyMother2','dyMother3','dyHorn','dyShow'],'In the garden behind the shop')
   speech(t.stage===2?'dyGo':['dyShow','dyRod','dyNut'][herbStep(t)])
 },again:['dyAgain'],
 tick(t,dt){
  for(let {u,v,i,bed,items}of dyeStands){
     bed.visible=dist(u,v)<44
     if(!bed.visible)continue
     for(let {u:a,v:b,h,n,heads,kind}of items){
        if(i<2)heads.rotation.z=.037*sin(time*2.1+n)
        let gone=!!(t.bag&(1<<i))&&kind===requiredDyes[i]
        heads.scale.y+=clamp((gone?.364:1)-heads.scale.y,-dt*3,dt*3)
        if(gone||t.stage!==1||dist(a,b)>2.593)continue
        reach(a,h,b,.443,()=>{
           rustle(1766,.44,.219)
           if(kind!==requiredDyes[i])return speech(kind==='scarlet'?'dyReds':kind==='chestnut'?'dyStick':'dyDaisy')
           t.bag=(t.bag||0)|1<<i
           let need=herbStep(t),what=['dyGood','dyLight','dyKid'][i]
           const next=need<3?herbAreas[need][2]:'The apothecary’s table'
           nextBeat('herb',need<3?1:2,[what,need<3?null:'dyShow2'],next)
        })
     }
  }
 }
})
const aleSizes=[8,5,3]
function jugSolution(q){
 const queue=[[q,null]],visited=new Set()
 while(queue.length){
   let [a,start]=queue.shift()
   if(a[0]===4&&a[1]===4)return start
   if(visited.has(a.toString()))continue
   visited.add(a.toString())
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     if(i===j||!a[i]||a[j]===aleSizes[j])continue
     const r=a.slice(),d=Math.min(a[i],aleSizes[j]-a[j])
     r[i]-=d;r[j]+=d
     queue.push([r,start||[i,j]])
   }
 }
}
function dyeAside(v){
 if(v[1]===2&&v[2]===3)return 'dyBit'
 if(v[0]===7&&v[2]===1)return 'dySee'
 if(v[0]===7&&v[1]===1)return 'jugLeft'
}
function dyes(a,table,t){
 const bed=closeWork(a,table,.499,{h:.706,z:.422,down:.97,fov:57,limit:1.036})
 const base=bed.parent
 const tray=[],aqua=0x57200a
 let held=-1,run=null,grip=null,started=0
 t.levels??=[8,0,0]
 const hand=carryJug(table,bed),stream=runningPour(base,aqua,.021)
 const lip=new V(),end=new V(),basket=tomorrowDye(base)
 function pour(i){
  if(t.stage!==2)return label(optionalCopy('herb'))
  if(run||t.complete)return
  if(held===i){grip=null;held=-1;return}
  if(held<0){
    if(!t.levels[i]){impact(411);if(!listening())say('jugEmpty');return}
    held=i;impact(193);started=time
    grip=holding||keys.KeyE?{here:a.hand.clone(),moved:false}:null
    return
  }
  let from=held,amount=Math.min(t.levels[from],aleSizes[i]-t.levels[i])
  if(!amount){impact(114);return}
  run={from,to:i,amount,start:time,at:tray[from].jug.position.clone()}
  held=-1;grip=null
  rustle(591,1.19,.138,.271)
  for(let i=0;i<8;i++)note(418-i*17,377+i*6,.061,.011,.406+.068*i)
 }
 for(let [i,n]of aleSizes.entries()){
    const o=measureJug(base,i,n)
    tray.push(o)
    bed.area('pour'+i,o.u,o.y*.726,o.v,.237,.249,()=>pour(i))
    bed.area('lift'+i,o.u,o.y*.591,o.v+o.r+.097,.141,.111,()=>pour(i))
 }
 const show=(i,v)=>{
    let b=tray[i],count=Math.round(v)
    if(b.old===count)return
    b.old=count
    b.measure.redraw((g,w,h)=>{
      g.fillStyle='#b48951';g.fillRect(0,0,w,h)
      g.globalCompositeOperation='source-atop'
      for(let l=0;l<h*2;l++){
         const u=sin(l*3.428)*w
         g.fillStyle=l%3?'#f5d89e18':'#60321023'
         g.fillRect(u,l*h*.5/h,221+82*sin(l*19.558),1+cos(l*8.14))
      }
      fleck(g,w,h,3647)
      inscription(g,count+' of '+aleSizes[i],w*.5,h*.328,117,'#392012','italic')
      for(let n=0;n<aleSizes[i];n++){
        g.fillStyle=n<count?'#451b0c':'#f1d19b'
        const tick=(w-204)/aleSizes[i]
        g.fillRect(102+n*tick,h*.722,tick-9,29)
      }
    })
 }
 a.onStart=()=>{
   if(!t.stage)optionalTalk(locals.mrs)
   else if(t.stage===2&&!t.pourHeard){converse('dySoak','dyHalf','dyEven','dyJars');t.pourHeard=true}
   else if(t.stage===1)label(optionalCopy('herb'))
 }
 a.hint=()=>{
   if(t.stage!==2)return optionalCopy('herb')
   let next=jugSolution(t.levels)
   return next?'Try the '+aleSizes[next[0]]+' pint measure into the '+aleSizes[next[1]]+' pint one. C starts over.':'Four pints apiece.'
 }
 function cancel(){run=null;grip=null;held=-1;stream.hide();hand.drop();a.grip=false}
 a.onEnd=()=>{cancel();a.update(0)}
 a.update=dt=>{
    basket(t.bag)
    if(grip){
       if(grip.here.distanceToSquared(a.hand)>.0064)grip.moved=true
       if(!holding&&!keys.KeyE){
          if(grip.moved){
             const name=a.hover?.name||''
             if(/^(pour|lift)/.test(name))pour(+name.slice(-1))
             else held=-1
          }
          grip=null
       }
    }
    let count=t.levels.slice()
    stream.hide();hand.drop()
    for(let o of tray){
       o.jug.position.set(o.u,.018,o.v);o.jug.rotation.z=0
    }
    if(held>=0){
       const jug=tray[held],at=jug.jug.position
       const close=smooth((time-started)/.246)
       const lift=smooth((time-started-.181)/.227)
       at.y+=.104*lift
       if(grip?.moved){
          at.x=clamp(bed.cursor().x,-.86,.86)
          at.y+=.298*lift;at.z=clamp(bed.cursor().z,-.159,.157)
       }
       hand.take(jug,at,close,0,held?0:lift)
    }
    if(run){
       let {from,to,start,amount}=run,q=time-start
       const pour=smooth(q/.415)*(1-smooth((q-1.246)/.412))
       const progress=smooth((q-.388)/.821)
       const src=tray[from],target=tray[to],sign=Math.sign(to-from)
       count[from]-=amount*progress
       count[to]+=amount*progress
       const tilt=src.sap.angle(count[from]/aleSizes[from]*.96)*pour
       const theta=-sign*tilt
       const h=src.y*cos(tilt)-src.r*sin(tilt)
       const reach=src.r*cos(tilt)+src.y*sin(tilt)
       const centerU=target.u-(reach+.092)*sign
       const centerY=target.y+.203-h
       const at=src.jug.position
       at.x=(q<.445?run.at.x:src.u)*(1-pour)+centerU*pour
       at.y=(q<.445?Math.max(.08,run.at.y):.018)*(1-pour)+Math.max(centerY,.213)*pour+.179*sin(pour*PI)
       at.z=(q<.445?run.at.z:src.v)*(1-pour)+target.v*pour
       src.jug.rotation.z=theta
       hand.take(src,at,1-smooth((q-1.443)/.24),theta,from?0:1-smooth((q-1.338)/.281))
       if(q>.361&&q<1.324){
          lip.set(at.x+sign*reach,at.y+h,at.z)
          end.set(target.u,target.y*(.083+.886*count[to]/aleSizes[to])+.018,target.v)
          stream.show(lip,end,(q-.361)/.133,(q-1.174)/.149,.976-.33*smooth((q-1.144)/.157))
       }
       if(q>=1.688){
        t.levels=count;run=null;t.poured=(t.poured||0)+1
        if(count[0]===4&&count[1]===4){
          a.leave(1.51)
          resolve('herb','The men who would not speak to each other each took four pints of dye. Mrs. Van Dyke is still waiting for news of both boys.','word','dySame','dyHim','dyWhy','dyFight','dyYoung','dyLast')
        }else if(!listening()&&t.poured<11){
          const word=dyeAside(count)
          if(word)say(word)
        }
       }
    }
    for(let [i,o]of tray.entries()){
       o.sap.water(.962*count[i]/aleSizes[i],o.jug.rotation.z,run?.to===i?.874:run?.from===i?.18:0)
       o.spot.material.opacity=clamp(.683-o.jug.position.y*1.741,.169,.681)
       show(i,count[i])
    }
    a.status=t.stage!==2||t.complete?'':held>=0?'Choose another measure':'Four pints each    ·    C to refill'
    a.grip=held>=0
 }
 a.undo=()=>{
   if(t.complete)return
   if(!listening()&&t.poured>1&&t.levels[0]!==8)say('jugRestart')
   cancel();t.levels=[8,0,0];impact(227)
 }
}
registerRoom('herbs','herb','mrs',dyes,'herbs',{intro:t=>{
 if(t.stage<2)optionalTalk(locals.mrs)
 else if(!t.pourHeard){t.pourHeard=true;speech('dySoak','dyHalf','dyEven','dyJars')}
 else speech('dyGo')
}})

