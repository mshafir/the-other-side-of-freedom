
// A design for a paper cut to fit the watch. Redrawn in colour for the
// chapter, using the profile and the three-word title at the head of
// Nathaniel Hurd's three medallions (Boston, 1762). See the frontispiece
// and the catalogue in American Watch Papers. No scan ships in the game.
var casePrint
function royalPaper(){
 if(casePrint)return casePrint
 const paper=painted((g,w,h)=>{
   let seed=34085
   const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const cream='#dcc699',skin='#e4c499',black='#302a25',dark='#211d17'
   const brown='#795037',warm='#bc845d',salt='#fee8bc'
   g.scale(w/422,h/422)
   g.translate(0,8)
   g.lineJoin=g.lineCap='round'
   function path(d,fill,ink=black,l=1.63){
      let p=new Path2D(d)
      if(fill){g.fillStyle=fill;g.fill(p)}
      if(ink){g.lineWidth=l;g.strokeStyle=ink;g.stroke(p)}
      return p
   }
   function oval(x,y,a,b,fill,ink=black,l=1.21){
      g.beginPath();g.ellipse(x,y,a,b,0,0,tau)
      if(fill){g.fillStyle=fill;g.fill()}
      if(ink){g.strokeStyle=ink;g.lineWidth=l;g.stroke()}
   }
   function hatch(p,count,color,a=0,width=.967,step=3.035){
      g.save();g.clip(p);g.translate(213,199);g.rotate(a)
      g.lineWidth=width;g.strokeStyle=color;g.beginPath()
      for(let k=0;k<count;k++){
         let y=(k-count/2)*step
         g.moveTo(-241,y)
         g.bezierCurveTo(-109,y+r()*8,118,y-8-r()*8,261,y)
      }
      g.stroke();g.restore()
   }
   g.fillStyle=cream;g.fillRect(0,-8,422,422)
   oval(211,203,201,200,'#cfb389',black,2)
   oval(211,203,197,195,'#d5bb89')
   oval(211,203,181,179,'#4b4940')
   const v=g.createRadialGradient(148,166,21,158,173,192)
   v.addColorStop(0,'#b29b79');v.addColorStop(.43,'#63655b');v.addColorStop(1,'#363c38')
   const inset=new Path2D();inset.ellipse(211,203,178,175,0,0,tau)
   g.save();g.clip(inset);g.fillStyle=v;g.fillRect(0,12,421,388)
   hatch(inset,220,'#191914e9',0,.884,2.126)
   hatch(inset,189,'#eedab258',.089,.557,2.273)
   const coat=path('M102 366Q125 278 158 234L194 203L253 167Q273 165 284 188C320 197 327 233 355 256Q372 305 356 337L277 397H142Z','#762f22')
   hatch(coat,187,'#1b1713',-.556,1.57)
   const cravat=path('M191 200Q165 214 148 234Q125 269 118 316L178 252L204 214Z',cream)
   hatch(cravat,175,brown,-.881,1.24)
   path('M164 224Q145 257 130 286Q148 251 176 226 M177 216Q145 270 119 306',null)
   const neck=path('M182 169Q207 193 189 221L266 182Q255 158 242 138Z',warm)
   hatch(neck,137,brown,.69)
   path('M184 203Q216 193 254 163L267 177L185 220Z',cream)
   let collar=path('M109 340L179 228L187 209L246 180L271 168L290 193Q193 250 121 359Z','#243d40')
   hatch(collar,222,dark,-.751,1.4)
   path('M186 214Q213 207 273 177Q220 214 199 216Z','#a8855e',black,.788)
   path('M98 338L269 185Q290 184 304 213L134 375Z','#292722')
   let sash=path('M105 342Q192 239 274 190L283 199Q161 310 122 353Z','#84734e')
   hatch(sash,167,dark,-.637,2.272)
   // The Order's star and the embroidered shoulder catch more ink.
   g.save();g.translate(240,318)
   for(let c=0;c<8;c++){
      for(let j=-3;j<=3;j++){
         path('M0 -11L'+(j*3.1)+' '+(-45+8*abs(j)),null,salt,1.705)
      }
      g.rotate(PI/4)
   }
   oval(0,0,16,16,'#45473d',salt)
   oval(0,0,11,11,cream)
   path('M-10 0H10M0 -10V10',null,'#8b3526',5)
   g.restore()
   for(let k=0;k<8;k++){
      g.save();g.translate(255+11.52*k,258+18*sin(.633*k)-5.472*k)
      g.rotate(-.636+.421*sin(k))
      path('M0 6Q-7 -4 -12 6Q-12 -19 -5 -12L0 -6Q5 -19 11 -12Q13 -4 0 6Z','#bc9656',dark,1)
      path('M0 6L0 -8M-9 -10L6 5M3 -3L8 -9',null,'#514129',1)
      g.restore()
   }
   for(let k=0;k<52;k++){
      let x=r()*137+195,y=236+r()*142
      if(x+y<510||hypot(x-241,y-318)<46)continue
      oval(x,y,r()*5+2,r()*6+2,'#ad834c','#282015',1.046)
      path('M'+(x-8)+' '+(y+7)+'q8 -19 15 -4',null,cream,1.055)
   }
   // Profile, eye, lips, wig rolls.
   const head=path('M215 60Q185 52 167 85L161 97Q156 104 159 112Q154 122 141 134L141 141L151 143L151 150L155 151L151 155Q156 159 163 159L158 169Q150 182 169 182L184 180Q206 184 227 158L272 130L242 64Z',skin)
   hatch(head,184,'#8f563e87',-.239,.754)
   const shadow=path('M192 77Q196 95 183 146L193 151L199 148Q211 142 208 155Q193 177 172 182Q205 193 241 150L215 96Z','#d6aa7b',null)
   hatch(shadow,184,'#854e3a',-.557,1.087,2.237)
   path('M160 110Q166 102 181 111Q171 108 160 110Z',black)
   path('M161 119L169 114L178 119Q173 123 164 124Z',cream,black,1.44)
   oval(166,119,3,3.95,dark)
   path('M159 126Q164 129 173 126M158 115L145 134M146 141Q148 137 155 143L159 140 M151 150L168 152L156 155 M158 175L160 169 M173 180L187 172',null,brown,1.321)
   path('M152 152L165 153L157 157Z','#8b3927',black,.844)
   path('M152 139L156 142L150 142Z',black)
   const wig=path('M183 67Q210 41 262 65Q296 78 280 117L266 134L276 142L266 153L274 164Q239 152 223 149L218 139L199 146L190 138L193 117L196 102Q188 93 193 84Z','#afa385')
   hatch(wig,221,'#584734',1.384,1.359,2.145)
   for(let i=0;i<42;i++){
       let a=199+r()*57,b=69+r()*46
       path('M'+a+' '+b+'q15 -10 21 2',null,i%2?cream:black,1.049)
   }
   for(let j=0;j<4;j++){
       g.save();g.translate(202+19*j,128+4*j)
       path('M-6 -8Q4 -17 13 -5Q21 13 2 15Q-16 9 -6 -8Z','#af9d7b')
       path('M-4 4Q-3 -10 7 -5T4 9Q-7 11 -9 2 M4 -6Q6 2 4 3',null,brown,1.244)
       g.restore()
   }
   path('M191 80Q223 55 244 70 M206 83L201 118 M246 114L276 122',null,salt,1.551)
   g.restore()
   g.save();g.translate(211,203)
   g.textAlign='center';g.textBaseline='middle';g.font='bold 17px Georgia';g.fillStyle=black
   const words='GEORGIUS III REX'
   for(let i=0;i<words.length;i++){
      g.save();g.rotate((i-7.5)*.0867);g.fillText(words[i],0,-188);g.restore()
   }
   g.restore()
   for(let j=0;j<15963;j++){
      g.fillStyle=j%3?'#3e240d21':'#eee0a33f'
      g.fillRect(r()*422,r()*422-8,.521+r()*1.587,r()*1.361)
   }
   g.strokeStyle='#67432293';g.lineWidth=1.2
   g.beginPath();g.moveTo(261,6);g.lineTo(285,389);g.stroke()
   g.strokeStyle='#ffe9b760';g.beginPath();g.moveTo(262,6);g.lineTo(286,389);g.stroke()
 },876,876)
 paper.anisotropy=4
 return casePrint=paper
}

// Closed in a hand or on Philip's table. No moving hinges or tiny engraved
// rings at this distance, but the same paper is visible in the bezel.
function keptCase(parent,silver){
 const set=groupAt(parent)
 set.visible=false
 const metal=groupAt(set)
 const bowl=bit(metal,vessel([[0,-.009],[.016,-.008],[.021,-.007],[.0246,-.005],[.026,-.002],[.026,.005],[.023,.008],[.019,.009],[.019,.004],[0,.004]],32),silver,0,0,0,1,1,1)
 bowl.rotation.x=HALF
 bit(metal,new T.TorusGeometry(.02031,.0014,8,33),silver,0,0,.008,1,1,1)
 bit(metal,coinShape,silver,.026,0,.004,.00212,.005,.00213).rotation.z=HALF
 bit(metal,smallWares,silver,-.026,0,.004,.0032,.012,.0029)
 joinByMaterial(metal,silver)
 const paper=new T.MeshStandardMaterial({map:royalPaper(),emissiveMap:royalPaper(),
    roughness:.871,emissive:0xe8c795,emissiveIntensity:.39})
 bit(set,new T.CircleGeometry(.022,32),paper,0,0,.005,1,1,1)
 return set
}


// The outer shell protects a smaller watch. It has a hinged OPEN bezel,
// a catch opposite the hinge and a relief for the stem, no hands or works.
// Keep the paper face-in until the player turns it over.
function outerCase(scene,stock){
 const m=stock.silver,patina=stock.brass
 const back=new T.MeshStandardMaterial({color:0x584738,metalness:.391,roughness:.582,emissive:0x2e241a})
 const steel=new T.MeshStandardMaterial({color:0x625443,roughness:.478})
 const root=groupAt(scene)
 function ring(parent,x,y,z,r,t,tone=m){
    return bit(parent,new T.TorusGeometry(r,t,13,72),tone,x,y,z,1,1,1)
 }
 const metal=[
   [0,-8.91],[4.97,-8.859],[14.22,-8.576],[19.65,-7.86],[22.352,-6.79],[24.35,-5.408],
   [25.36,-3.54],[25.985,-1.066],[25.981,2.19],[25.642,2.79],[24.447,2.74],
   [24.459,.366],[23.667,-2.979],[22.29,-4.155],[17.544,-5.21],[0,-5.379]
 ]
 const bowl=bit(root,vessel(metal,96),m,0,0,0,.001,.001,.001)
 bowl.rotation.x=HALF
 ring(root,0,0,.001,.02584,.000337)
 ring(root,0,0,.00241,.025224,.000573)
 ring(root,0,0,-.00749,.020324,.000395)
 const main=new T.CircleGeometry(.02317,84)
 bit(root,main,back,0,0,-.00054,1,1,1)
 bit(root,main,m,0,0,-.000349,.943,.943,1)
 for(let k=0;k<5;k++)ring(root,0,0,-.000056,.02213-k*.002479,.000107)
 const pivot=groupAt(root,-.0256,0,.0036)
 const frame=groupAt(pivot,.0256,0,0)
 const profile=[[.023193,0],[.025611,-.000799],[.02641,0],[.025828,.00214],[.025217,.002162],[.024311,.003511],[.020271,.006382],[.019668,.006219],[.019611,.005513],[.022889,.002311],[.023193,0]]
 const rim=bit(frame,vessel(profile,86),m,0,0,0,1,1,1);rim.rotation.x=HALF
 ring(frame,0,0,.005766,.02047,.000596)
 ring(frame,0,0,.00414,.023515,.000317)
 ring(frame,0,0,.002193,.024751,.000238)
 ring(frame,0,0,.001887,.02558,.000131,back)
 for(let i=0;i<5;i++){
    const k=i%2===1
    let x=-.02683
    const tube=bit(k?frame:root,coinShape,m,x,(i-2)*.00234,k?0:.00388,.00116,.002271,.00116)
    tube.rotation.z=-.029
 }
 bit(root,coinShape,steel,-.02687,0,.0039,.000846,.01273,.000846)
 bit(root,smallWares,m,.02558,0,.00239,.00341,.00661,.004)
 bit(frame,smallWares,m,.025228,0,.00185,.00338,.007168,.00309)
 const button=groupAt(root,.0265,0,.0024)
 bit(button,coinShape,steel,.001,0,0,.00148,.005,.00148).rotation.z=HALF
 bit(button,knobShape,patina,.0029,0,0,.001287,.003421,.002881)
 bit(button,coinShape,m,.00319,0,0,.002643,.0011,.002643).rotation.z=HALF
 bit(frame,coinShape,back,0,.02546,.00143,.002272,.002416,.002112).rotation.z=HALF
 // A small brass witness and the hinge knuckles help identify the case
 // even with the back turned.
 bit(root,smallWares,back,.0195,-.0073,-.007174,.00289,.00352,.000898).rotation.z=.428
 ring(root,0,0,-.008445,.012196,.000348)
 const paper=groupAt(root,0,0,.0009)
 const art=new T.MeshStandardMaterial({map:royalPaper(),roughness:.921,
    normalMap:texture('rough_linennor_gl'),normalScale:new T.Vector2(.083,.083)})
 art.emissiveMap=art.map;art.emissive.setHex(0xfff1de);art.emissiveIntensity=.351
 bit(paper,new T.CircleGeometry(.02357,96),art,0,0,.00011,1,1,1)
 const base=bit(paper,coinShape,0xcab083,0,0,-.0001,.02357,.000313,.02357)
 base.material.roughness=.914;base.rotation.x=HALF
 const backOf=bit(paper,main,new T.MeshStandardMaterial({
    color:0xebdcaf,map:texture('rough_linenDiffuse'),roughness:.984,emissive:0x52462d,emissiveIntensity:.327}),
    0,0,-.000291,1,1,1)
 backOf.rotation.y=PI
 const hand=groupAt(scene,4.421,caseExtent.up+.911,1.912)
 hand.rotation.y=-HALF
 const grip=tableArm(hand,'pinch',true)
 const right=tableArm(hand,'point')
 const finger=tableArm(hand,'pinch')
 root.visible=hand.visible=false
 function turn(k=0,h=0,r=0){
    button.position.x=.0265-k*.00207
    pivot.rotation.y=-2.347*h
    paper.rotation.y=PI*(1-r)
    paper.rotation.x=.13*sin(PI*r)
    paper.position.set(.0143*sin(PI*r),.0124*sin(PI*r),.00082+.0386*sin(PI*r))
 }
 turn()
 return {root,hand,grip,right,finger,turn,button,paper,frame}
}


function palmCase(){
 const s=silverStory()
 const {find:{root,hand,grip,right,finger,turn,button,paper}}=indoor
 const source=new V(),eye=new V(),tip=new V(),other=new V()
 const world=new V()
 if(s.where==='wall'){
    s.where='case'
    caseSpeech('silPeek','silEmpty','silSilver','silPress')
 }else if(!s.catch)houseOnce('silPress')
 const a=caseAction('watch',{
    caught:s.catch?1:0,unroll:s.paper?1:0,thumb:0,idle:0,
    init(){
       hand.visible=root.visible=true
       hand.add(root)
       root.scale.setScalar(1)
       this.hand.set(.045,-.017)
    },
    test(){
       if(this.opening||this.turning)return
       const target=this.caught?paper:button
       source.copy(target.getWorldPosition(world)).project(C)
       const d=hypot((source.x-this.hand.x)*C.aspect,source.y-this.hand.y)
       if(this.unroll===1||d<(this.caught?.478:.196)){
          this.hit(this.unroll===1?'away':this.caught?'paper':'button',()=>{
             if(this.unroll===1){
                this.later(.039);if(s.where==='case')s.where='pocket'
             }else if(this.caught){
                this.turning=time;cue('rattle1',.043,-.16,1.843)
             }else{
                this.opening=time;cue('latch',.106,.262,1.547,.163)
             }
          })
       }
    },
    move(dt){
       let t=this.opening?time-this.opening:0
       const pressed=smooth(t/.156)*(1-smooth((t-.238)/.304))
       if(this.opening){
          this.caught=smooth((t-.142)/.626)
          if(this.caught===1){
             s.catch=true
             this.opening=null
             caseSpeech('silWait')
          }
       }
       if(this.turning){
          this.unroll=smooth((time-this.turning)/1.278)
          if(this.unroll===1){
             this.turning=null;s.paper=true
             caseSpeech('silGeorge','silPocket','silGirl','silTime','silDoubt','silDoubt2','silChooses')
          }
       }
       const lift=smooth(this.t/.658)
       const roll=.069+.012*sin(time*2.313)
       root.position.set(.004+.009*this.caught,-.024*(1-lift),.004+.003*sin(time*1.573))
       root.rotation.set(-.395+.017*cos(time*1.84),.204*(1-this.caught)+.024,-roll,'YXZ')
       turn(pressed,this.caught,this.unroll)
       const going=sin(this.unroll*PI)
       const closeness=this.unroll*.069
       const Y=.108+going*.034-closeness*.3
       const Z=.256+going*.065-closeness
       const aspect=1.392
       eye.set(0,Y,Z)
       tip.set(.006+.003*this.caught+.007*this.unroll,.003,.008)
       hand.localToWorld(eye);hand.localToWorld(tip)
       this.look(eye,tip,23.87,aspect)
       const leftNail=other.set(-.0028,-.01881,-.0017).applyQuaternion(root.quaternion).add(root.position)
       grip.show(leftNail,.457,.243,-1.28,new V(-.143,-.122,.176),new V(-.011,.036,-.072))
       if(this.opening){
          right.show(other.set(.0295,.0084,.0028).applyQuaternion(root.quaternion)
            .add(root.position).add(new V(.087*(1-pressed),-.012,.008)),.173,1.297,-1.284,
            new V(.137,-.063,.226),new V(.014,.036,-.084))
       }else right.off()
       if(this.turning){
          other.set(-.021,0,0).applyQuaternion(paper.quaternion).add(paper.position)
          other.applyQuaternion(root.quaternion).add(root.position)
          other.z+=.006
          const near=clamp(4.373*going)
          other.x+=(1-near)*.108
          finger.show(other,.274,1.059,-.658,new V(.16,-.073,.188),new V(-.006,.036,-.057))
       }else finger.off()
       root.updateWorldMatrix(true,true)
    },
    closing(){
       if(s.paper&&s.where==='case')s.where='pocket'
       hand.visible=false
       root.visible=false;indoor.scene.add(root)
       right.off();grip.off();finger.off()
    },
    hint(){
       return this.unroll?'Press E or click to lower the case. Give it to Phoebe or Philip.':
          this.caught?'Lift the little circle of paper in the back.':'Push the little button opposite the hinge.'
    }
 })
 return a
}

