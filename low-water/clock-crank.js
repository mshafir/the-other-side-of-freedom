
// A winding crank can outlast a clock. Its overall dimensions are taken
// from the crank with Rittenhouse's tall case clock (Smithsonian Learning Lab 26642).
// The words grab and lob come from Hunter, the quilt is our invention.
function crankOnTable(scene,wood){
 const {stock:s,rail,pack}=wood
 const table=caseSight.table,base=groupAt(scene,table.x,table.y,table.z)
 base.rotation.y=PI
 const gear=groupAt(base),crank=groupAt(gear)
 const socket=new V(.407,.013,.082)
 const reachAt=new V(table.x-.391,table.y+.024,table.z-.079)
 const steel=new T.MeshStandardMaterial({color:0x9a8560,roughness:.425,metalness:.32})
 const {brass,deep,iron}=s
 // The square socket is hollow. A brass shank runs across the neck
 // of the crank. The little turned handle is free to rotate on its pin.
 const bore=bit(crank,vessel([[.0046,-.054],[.0073,-.054],[.0082,-.053],[.0082,-.049],[.0077,-.048],[.0077,-.017],[.0091,-.016],[.0093,-.011],[.005,-.01],[.005,-.007],[.001,-.007],[.001,-.039],[.0046,-.039],[.0046,-.054]],23),brass,0,0,0,1,1,1)
 bore.rotation.x=HALF
 for(let h of [-1,1]){
    rail(crank,steel,h*.00435,0,-.046,.0016,.01,.016)
    rail(crank,steel,0,h*.00435,-.046,.009,.0016,.016)
 }
 bit(crank,coinShape,iron,0,0,-.039,.00461,.001,.00461).rotation.x=HALF
 bit(crank,coinShape,s.silver,0,0,-.038,.00795,.0011,.00795).rotation.x=HALF
 bit(crank,coinShape,s.iron,0,0,-.022,.00801,.001,.00801).rotation.x=HALF
 // Handle and socket extend to opposite sides of the bar.
 for(let x of [0,-.067]){
    bit(crank,coinShape,brass,x,0,-.005,.00976,.01,.00976).rotation.x=HALF
    bit(crank,coinShape,steel,x,0,.00024,.00522,.001,.00522).rotation.x=HALF
    bit(crank,knobShape,iron,x,0,-.011,.0046,.0046,.00226)
 }
 rail(crank,brass,-.0335,0,-.005,.067,.011,.009)
 rail(crank,steel,-.032,-.0007,.0003,.0436,.004,.0011)
 for(let p of [-.049,-.017])rail(crank,s.inlay,p,-.0006,.00105,.0044,.0038,.00071)
 for(let x of [-.059,-.01])rail(crank,brass,x,0,-.0047,.004,.014,.0114)
 const knob=bit(crank,vessel([[0,-.0006],[.0088,0],[.0094,.006],[.007,.008],[.00876,.013],[.01054,.021],[.0123,.031],[.0127,.039],[.0108,.044],[.0066,.05],[0,.05]],21),deep,-.067,0,0,1,1,1)
 knob.rotation.x=HALF
 for(let [z,r,l] of [[.003,.0099,.003],[.007,.008,.001],[.045,.011,.0047],[.049,.0092,.004],[.052,.004,.003]]){
    bit(crank,coinShape,brass,-.067,0,z,r,l,r).rotation.x=HALF
 }
 pack(crank,brass,deep,s.inlay,s.silver,iron,steel)
 const lift=tableArm(base,'pinch')
 lift.hand.userData.fine={value:0}
 const trace=tableArm(base,'point')
 const shadow=softSpot(base,.374,.082,.123,.122,.0024,.762)
 const marks=[]
 for(let x of [-.227,.227])for(let z of [-.079,.079])
    marks.push(new V(x,.004,z).applyAxisAngle(up,-.147))
 const rest=new T.Quaternion().setFromEuler(new T.Euler(-.056,.571,.054,'YXZ'))
 function setDown(){
    shadow.visible=true
    gear.position.copy(socket)
    gear.quaternion.copy(rest)
    crank.rotation.z=0
    lift.off();trace.off()
    base.updateMatrixWorld(true)
 }
 setDown()
 return {base,gear,crank,lift,trace,marks,reachAt,socket,rest,setDown,shadow}
}

function emptyTable(focus=false){
 const s=silverStory()
 const {base,gear,crank,lift,trace,marks,socket,rest,setDown,shadow}=indoor.crank
 const origin=new V(),where=new V(),palm=new V(),grip=new V(),fingertip=new V()
 const eye=base.localToWorld(new V(.011,.609,.447))
 const center=base.localToWorld(new V(.027,.011,.018))
 const eyeUp=base.localToWorld(new V(.171,.402,.573))
 const near=base.localToWorld(new V(.146,.281,.18))
 const plane=new T.Plane(up,-caseSight.table.y)
 const take=new V(.143,.289,.18)
 const startAt=C.position.clone(),face=C.quaternion.clone()
 const current=new T.Quaternion(),elbow=new V(),offset=new V()
 let drawn=0,carry=0,cover=0,turn=0,spin=0,last=0,mark=-1
 const choose=()=>{
    if(drawn)return
    drawn=1
    cue('latch',.067,.127,1.279)
    if(!s.clock){
       s.clock=true
       caseSpeech('garretFit','garretWound','garretHeavy','garretFell','garretPardon','garretCalled','garretBoth','garretGrab','garretLinen','garretHeld')
    }else if(!s.sunday){
       s.sunday=true;houseOnce('garretFree')
    }else if(!s.clockEar){
       s.clockEar=true;houseOnce('garretEar','garretSteps')
    }else houseOnce('garretKeep')
 }
 function setMark(i){
    mark=i
    if(!s.empty&&!s.marks&&!listening()&&!s.inviteMark){
       s.inviteMark=true;caseSpeech('garretFour')
    }
    s.felt=(s.felt||0)|(1<<i)
    if(!s.marks&&(s.felt===15||(s.empty&&s.felt))){
       s.marks=true
       caseSpeech(s.empty?'garretSee':null,'stileMark')
    }
    rustle(1051,.049,.047)
 }
 const work=caseAction('crank',{
    angle:0,roll:0,speed:1.072,
    test(){
       if(this.t<.275||drawn<0)return
       if(drawn){
          this.hit('crank',()=>{
             this.moved=this.hand.clone();last=time
             this.down=this.hand.clone()
             this.grasp=true
             if(!stoneUse())this.spin()
          })
          return
       }
       if(!this.ray.ray.intersectPlane(plane,where))return
       base.worldToLocal(where)
       if(abs(where.x-.388)<.096&&abs(where.z-.09)<.133)this.hit('key',choose)
       else if(!s.glass&&abs(where.x)<.298&&abs(where.z)<.176){
          this.hit('wood',()=>{
             let m=marks.findIndex(q=>q.distanceToSquared(where)<.078**2)
             if(m>=0)setMark(m)
             this.feel=this.t;this.grasp=true
          })
       }
    },
    pointerMoved(){
       if(!this.down||!this.grasp)return
       let dx=this.hand.x-this.down.x,dy=this.hand.y-this.down.y
       this.down.copy(this.hand)
       spin=clamp(spin-5.857*dx,-4.35,4.35)
       turn=clamp(turn+dy*4.1,-.913,1.149)
    },
    spin(){
       this.grasp=false;this.down=null
       spin=4.557
       cue('latch',.052,.109,1.525)
    },
    putBack(){
       if(drawn===1){drawn=-1;this.grasp=false;this.down=null}
       else endActivity()
    },
    move(dt){
       const t=smooth(this.t/.361)
       if(focus&&this.t>.369&&!this.asked){
          this.asked=true;choose()
       }
       if(this.grasp&&!stoneUse()){
          this.grasp=false
          if(this.down&&time-last<.334&&this.hand.distanceTo(this.moved)<.086)this.spin()
          else this.down=null
       }
       carry=clamp(carry+dt*(drawn>0?1.297:-1.748))
       const hold=smooth(carry)
       if(drawn<0&&!carry){
          setDown()
          cue('mallet',.061,.262,1.456)
          drawn=0;this.angle=spin=turn=0
          if(s.glass===2){endActivity();return}
       }
       this.angle+=spin*dt
       spin*=Math.exp(-dt*(this.grasp?7.53:1.871))
       if(abs(spin)>.49&&!s.turnClock&&time>last+.262&&!listening()&&drawn===1){
          s.turnClock=true;caseSpeech('garretTurn')
       }
       const act=hold*sin(time*.627)
       current.setFromEuler(new T.Euler(-.201+.135*act+turn,-.281+.116*act,.028,'YXZ'))
       gear.position.lerpVectors(socket,take,hold)
       gear.position.y+=.041*sin(PI*hold)+.004*act
       gear.quaternion.copy(rest).slerp(current,hold)
       crank.rotation.z=this.angle
       shadow.visible=hold<.14
       gear.updateMatrixWorld(true)
       grip.set(0,0,-.023).applyQuaternion(gear.quaternion).add(gear.position)
       const arriving=1-smooth(carry*4.639)
       grip.x+=arriving*.152;grip.y+=arriving*.078;grip.z+=arriving*.274
       const pinch=lift.hand.userData.fine.value=smooth((carry-.128)*8)*.854
       lift.hand.userData.thumbnail?.position.set(-.0032,.06033-.0187*pinch,-.0481-.013*pinch)
       if(carry>0)lift.show(grip,-.443+.76*hold,.972+.16*hold,.865-2.126*hold,
          elbow.set(.719,-.016,.614),offset.set(.003,.024,-.063))
       else lift.off()
       const touching=this.grasp&&!drawn&&abs(where.x)<.495&&abs(where.z)<.224
       const interest=touching||this.t<(this.feel||-4)+.296
       if(cover===0)fingertip.copy(where)
       else fingertip.lerp(where,1-Math.exp(-dt*19.78))
       cover=clamp(cover+dt*(interest&&!drawn?2.986:-2.884))
       if(!interest)mark=-1
       if(interest){
          const next=marks.findIndex(q=>q.distanceToSquared(where)<.054**2)
          if(next!==-1&&next!==mark)setMark(next)
          else mark=next
       }
       palm.set(clamp(fingertip.x,-.45,.45),.007,clamp(fingertip.z,-.246,.246))
       const withdrawal=1-smooth(cover)
       if(withdrawal)palm.lerp(base.worldToLocal(C.localToWorld(origin.set(.16,-.293,-.294))),withdrawal)
       palm.y+=.081*sin(cover*PI)
       if(cover)trace.show(palm,-.239,1.043-.376*palm.x,.786,
          elbow.set(.479,-.017,.658),offset.set(.012,.031,-.086))
       else trace.off()
       origin.lerpVectors(eye,eyeUp,hold)
       this.look(origin.lerp(startAt,1-t),palm.lerpVectors(center,near,hold),44-15*hold,1.796-.674*hold)
       if(t<1){C.quaternion.slerp(face,1-t);C.updateMatrixWorld(true)}
    },
    hint(){return drawn?'Sweep left or right to turn the crank. Space lays it down.':'Hold and run a finger across the little marks or pick up the brass crank. Space steps away.'},
    closing(){setDown()}
 })
 return work
}

