
// A small bit of trade without an inventory, prices or a shop screen.
// The held piece comes out of one instance in the chosen tray. There is
// no invisible exchange. Every exit, including skip and pause, returns it.
const unwrapped=groupAt(C)
unwrapped.visible=false
const marketHands=[-1,1].map(s=>{
 const palm=groupAt(unwrapped)
 palm.scale.x=s
 const sleeve=makeFist(palm,'palm')
 return {palm,sleeve,s}
})
const touchTypes={
 loaves:{place:[-.011,-.05,-.527],turn:[.357,.187,-.043],below:.039,tip:'Press into the middle to feel it spring back.'},
 fish:{place:[.012,-.048,-.522],turn:[-1.358,.207,3.151],below:.041,tip:'Press just behind the eye to lift the gill cover.'},
 apples:{place:[-.018,-.051,-.402],turn:[.253,-.037,.082],below:.037,tip:'Rub the skin until it shines.'},
 roots:{place:[-.014,-.072,-.419],turn:[.278,-.147,1.178],below:.022,tip:'Tap to shake out the dirt.'},
 wax:{place:[-.018,-.061,-.419],turn:[.12,-.26,-1.359],below:.018,tip:'Press the wax where it tapers.'}
}
const takenGoods={}
const thumbprint={value:new T.Vector2()}
const redGill=groupAt(unwrapped)
const flapBase=groupAt(redGill)
const softMuck=groupAt(unwrapped)
const fallingDirt=groupAt(unwrapped)
function closeGoods(){
 for(let type of Object.keys(touchTypes)){
   const geo=freshShapes[type].clone()
   const patina=new T.MeshStandardMaterial({vertexColors:true,roughness:type==='fish'?.291:type==='apples'?.447:.762,side:T.DoubleSide})
   patina.customProgramCacheKey=()=>'sample-'+type
   patina.onBeforeCompile=shader=>{
     shader.uniforms.touchV=thumbprint
     const mask='uniform vec2 touchV; varying vec3 plotPoint; varying vec2 plotUV;\n'
     shader.vertexShader=mask+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       plotPoint=position;plotUV=uv;
       ${type==='loaves'?`
         vec2 pressure=vec2((position.x-.046)*19.0,(position.z-.058)*24.);
         float softness=exp(-dot(pressure,pressure)*.711);
         transformed.y-=touchV.x*.045*softness*smoothstep(.003,.055,position.y);
         transformed.z-=touchV.x*.038*softness;
       `:type==='wax'?`
         float arc=smoothstep(-.102,.133,position.y);
         transformed.x+=arc*(touchV.x*.059+.019*touchV.y);
         transformed.y-=arc*arc*touchV.x*.012;
       `:''}
     `)
     shader.fragmentShader=mask+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 g=plotPoint;
       vec2 hash=fract(plotUV*vec2(998.37,538.));
       float grain=fract(dot(hash.xy*(hash.yx+vec2(14.862,17.919)),vec2(1.38,2.73)));
       float fleck=smoothstep(.86,.97,grain);
       diffuseColor.rgb*=.794+.236*grain+.063*fleck;
       ${type==='loaves'?`
          float flour=.143*abs(cos(g.x*301.+.62*sin(169.*g.z)));
          diffuseColor.rgb+=vec3(.297,.287,.249)*flour*(.138+grain*.166);
          diffuseColor.rgb*=1.-.276*fleck;
       `:type==='apples'?`
          float bruised=(1.-smoothstep(.002,.018,distance(g,vec3(.011,.027,.042))))*(1.-touchV.y);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.132,.063,.032),bruised);
          diffuseColor.rgb+=vec3(.044,.039,.023)*fleck;
       `:type==='fish'?`
          vec2 row=vec2(g.x*78.,g.z*128.);
          float arcs=length(fract(row+vec2(.5*floor(row.y),0.))-.5);
          float scale=step(.337,arcs)*smoothstep(-.154,-.102,g.x)*(1.-smoothstep(.092,.144,g.x));
          diffuseColor.rgb*=1.-.236*scale;
          diffuseColor.rgb+=vec3(.056,.113,.156)*fleck;
       `:''}
     `)
   }
   const o=mesh(geo,patina,unwrapped)
   o.visible=false;o.receiveShadow=true;o.castShadow=false
   takenGoods[type]=o
 }
 const red=0x9b3523
 bit(redGill,knobShape,red,0,0,0,.0258,.034,.009)
 for(let k=-2;k<=2;k++){
   const part=bit(redGill,knobShape,k%2?0x7f2018:0xb95746,k*.007,0,.008,.0036,.028-.002*abs(k),.004)
   part.rotation.z=.096*k
 }
 const lid=bit(flapBase,knobShape,0x8f9990,.012,.0,.002,.027,.036,.008,{roughness:.291})
 flapBase.position.set(-.017,0,.012)
 for(let n=0;n<27;n++){
   const f=n*2.3145
   const r=.0032+.0052*abs(sin(f*1.79))
   const lump=bit(softMuck,rock,0x624128,.024*cos(f),n*.0042-.091,.024*sin(f),r,r*1.3,r)
   lump.rotation.set(f,n*.174,0)
   const bitOfEarth=bit(fallingDirt,rock,0x78513c,0,0,0,r,r*.821,r)
   bitOfEarth.rotation.z=f
 }
 unwrapped.traverse(o=>o.castShadow=false)
}
closeGoods()
function inspectRemark(a,force=false){
 const g=a.g,k=g.key
 const ever=journey.comments
 if(force){
   if(a.presses===1){
      const react={
        breadstall:['warmFresh','warmToday','warmMatter'],marketfish:['liftRed','liftBlue','liftStay'],landingfish:['liftBright'],
        roots:['hitchBare','hitchRoot'],reddish:['hitchRed','hitchSkin','hitchRaw'],
        chandler:['chandTry','chandWick'],rushlight:['candleBend','candleSnap'],windfalls:['appleArm','appleArm2','appleArm3'],dinah:['appleRed']
      }[k]
      if(!ever[react[0]]){ever[react[0]]=true;converse(...react)}
   }else if(k==='breadstall'&&a.presses===2)speech('warmPress')
   else if(k==='breadstall'&&a.presses===3)converse('warmHole')
   else if(k==='landingfish'&&a.presses===2)converse('liftOther')
   return
 }
 const opening={breadstall:'warmLoaf',marketfish:'liftUp',landingfish:'liftGone',roots:'hitchRoots',
   reddish:'rootFeel',chandler:'chandSample',rushlight:'candleRoll',windfalls:'westTouch',dinah:'appleMark'}[k]
 const id=journey.comments[opening]&&g.contact?g.contact:opening
 if(!id||ever[id])return
 ever[id]=true
 g.gaze=time+4
 converse(id)
}
function steadyPalm(index,a,b,c,roll,bend,swivel){
 const {palm,sleeve,s}=marketHands[index]
 palm.position.set(a,b,c)
 palm.rotation.set(bend,swivel,roll,'YXZ')
 const hand=palm.position
 const axis=new V(.27*s,-.41,.033).sub(hand).applyQuaternion(palm.quaternion.clone().invert())
 axis.x*=s
 axis.sub(sleeve.position)
 sleeve.scale.y=clamp(axis.length()/.437,.912,1.633)
 sleeve.quaternion.setFromUnitVectors(up,axis.normalize())
}
function handleGoods(g,i){
 if(activity||inSaddle())return
 const tray=g.stand
 const sample=tray.stock[i]
 const type=tray.wares,detail=touchTypes[type],item=takenGoods[type]
 const old=new V().setFromMatrixPosition(sample.matrix).add(tray.table.position)
 const fromQ=new T.Quaternion().setFromRotationMatrix(sample.matrix)
 const self=new V()
 const a={
  kind:'sample',streetAt:g,g,type,i,spin:0,press:-15,hold:0,presses:0,actionAt:-3,
  hint:()=>detail.tip+'   Space   Put it back.',
  onStart(){
    inspectRemark(a)
    tray.goods.setMatrixAt(sample.index,new T.Matrix4().makeScale(0,0,0))
    tray.goods.instanceMatrix.needsUpdate=true
    item.material.color.copy(sample.tint).multiplyScalar(type==='apples'?1.514:1.21)
    item.visible=unwrapped.visible=true
    redGill.visible=type==='fish'
    softMuck.visible=type==='roots'
    rustle(1176,.175,.044)
    labelOnce('studyWares','E   Try it     ·     Space   Put it back')
  },
  putBack(){if(a.returning==null)a.returning=time},
  undo(){a.putBack()},
  tick(dt){
    const y0=smooth((a.t-.113)*2.024)
    const leave=a.returning==null?0:smooth((time-a.returning)/.479)
    if(leave>=1){endActivity(true);return}
    if(!leave&&a.t>.381&&(keys.KeyW||keys.KeyS||keys.ArrowUp||keys.ArrowDown)){a.returning=time}
    const ready=y0*(1-leave)
    const spin=+!!keys.KeyA-!!keys.KeyD
    a.spin=clamp(a.spin+spin*dt*1.956,-1.177,1.177)
    C.rotation.set(pitch,yaw,0)
    C.updateMatrixWorld(true)
    const dur=time-a.press
    const sustain=(holding||keys.KeyE)&&dur<1.645
    if(sustain&&(type==='roots'||type==='apples'))a.hold+=dt
    else if(!sustain)a.hold=0
    const held=smooth(dur/.244)*(1-smooth((dur-(sustain?.868:.423))/.37))
    const result=a.presses?clamp(smooth(dur/.575)+a.presses-1):0
    thumbprint.value.set(held,result)
    const shake=(type==='roots'||type==='apples')?held:0
    const wave=shake*sin(time*(type==='apples'?19:27)),offset=.016*wave
    const shift=prefs.still?0:sin(time*1.56)*.0043
    const [U,H,W]=detail.place
    const [X,Y,Z]=detail.turn
    self.copy(old)
    C.worldToLocal(self)
    item.position.set(U+offset,H+shift+.027*wave,W-(.024+.085*abs(a.spin))*Math.max(0,1-C.aspect))
    item.position.lerp(self,1-ready)
    item.position.y+=Math.sin(PI*ready)*.097
    item.rotation.set(X-.117*wave,Y+sin(time*1.25)*.074+a.spin,Z+.114*wave,'YXZ')
    if(ready<1)item.quaternion.slerp(C.quaternion.clone().invert().multiply(fromQ),1-ready)
    item.scale.setScalar((.971+.028*ready)*(type==='apples'?1.063:1))
    const {x:u,y:h,z:v}=item.position
    const low=type==='loaves'||type==='fish'
    const rise=smooth(a.t*3.78)*(1-smooth((leave-.643)*2.84))
    const lift=type==='roots'?.016:0
    steadyPalm(0,u-(low?.064:.013),h-detail.below-(1-rise)*.446+lift,v+.033,HALF+.154,.111,.16)
    const q=type==='fish'?.922*held:held
    const tap={
      apples:[.011+.036*wave,.021-.025*wave,.0537],loaves:[.067,.041-.027*held,.069],
      roots:[.063,-.032,.017],wax:[.111,.018,.026],fish:[.149,.017,.046+.018*held]
    }[type]
    const approach=1-((low||type==='apples')?q:Math.max(.51,q))
    const pos=new V(u+tap[0]+.126*approach,h+tap[1]-.108*approach-.522*(1-rise),v+tap[2]+.101*approach)
    const rot=new T.Euler(.358+.087*held,1.021+.138*held,-.032-.371*held,'YXZ')
    const center=pos.sub(new V(-.018,.046,-.014).applyEuler(rot))
    steadyPalm(1,center.x,center.y,center.z,rot.z,rot.x,rot.y)
    if(type==='fish'){
       redGill.position.set(-.119,.044,.0).applyQuaternion(item.quaternion).add(item.position)
       redGill.quaternion.copy(item.quaternion);redGill.rotateX(-HALF)
       flapBase.rotation.y=-1.507*held
    }
    if(type==='roots'){
       softMuck.position.copy(item.position)
       softMuck.quaternion.copy(item.quaternion)
       softMuck.scale.setScalar(1-result)
       softMuck.visible=result<.83
       fallingDirt.visible=a.presses===1&&dur<.68
       if(fallingDirt.visible)for(let [j,o]of fallingDirt.children.entries()){
          const t=clamp(dur-j*.0049,0,.719)
          o.position.set(U+.074+sin(j*3.3)*(.069+t*.44),H-.043+cos(j*1.63)*t*.74-4.91*t*t,W+.039+.219*t*sin(j*2.33))
       }
    }
    if(type==='apples')item.material.roughness=.654-.433*result
    action=()=>{
      if(a.t<.427||dur<.573||a.returning!=null)return
      a.press=time;a.presses++
      inspectRemark(a,true)
      rustle(type==='fish'?1009:1650,.123,.056)
      if(type==='fish')cue(alternateCue('drip',5),.23,-.122,1.2)
      if(type==='wax')cue('creak',.118,.174,1.256)
    }
  },
  onEnd(){
    const after={breadstall:'warmLoafGone',windfalls:'appleSame',dinah:'appleMiss',roots:'hitchMany',rushlight:'candleBack'}[g.key]
    if(a.presses&&g.key==='dinah'&&!listening())say('appleReturn')
    if(!a.presses&&a.t>1&&after&&!listening())say(after)
    item.visible=unwrapped.visible=fallingDirt.visible=false
    tray.goods.setMatrixAt(sample.index,sample.matrix)
    tray.goods.instanceMatrix.needsUpdate=true
    rustle(718,.146,.041)
  }
 }
 startActivity(a)
}

