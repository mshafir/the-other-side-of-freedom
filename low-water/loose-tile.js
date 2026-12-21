
// Test a tile with the back of a spoon. The full surround answers with
// different tones. No menu marks the one that has room behind it.
function bentSpoon(parent,metal){
 const spoon=groupAt(parent)
 // The struck end is local zero. The bowl is thin and actually curved.
 let g=new T.SphereGeometry(.01624,26,13,0,tau,HALF,HALF)
 let spoonMat=metal.clone()
 spoonMat.onBeforeCompile=metal.onBeforeCompile;spoonMat.side=T.DoubleSide
 let bowl=bit(spoon,g,spoonMat,0,0,.009,1,.429,1.334)
 bowl.rotation.x=HALF
 const path=new T.CatmullRomCurve3([new V(.001,-.019,.008),new V(.002,-.038,.009),new V(0,-.055,.016),
                                  new V(-.003,-.081,.021),new V(-.008,-.127,.019),new V(-.015,-.149,.025)])
 let handle=new T.TubeGeometry(path,31,.0025,10,false)
 const p=handle.attributes.position
 for(let i=0;i<p.count;i++){
    const b=path.getPointAt(Math.floor(i/11)/31)
    const q=(b.y+.019)/-.129
    const edge=.773+1.858*smooth((q-.327)*1.684)
    p.setXYZ(i,b.x+(p.getX(i)-b.x)*edge,p.getY(i),b.z+(p.getZ(i)-b.z)*.513)
 }
 handle.computeVertexNormals()
 bit(spoon,handle,metal,0,0,0,1,1,1)
 bit(spoon,knobShape,metal,-.015,-.15,.025,.00691,.00881,.001735)
 bit(spoon,knobShape,metal,.001,-.02,.006,.004,.006,.002)
 return spoon
}
function recessInBrick(scene,tiles,find,wood){
 const one=tiles.find(q=>q.hand>0)
 const centre=one.world
 const where=groupAt(scene,centre.x,centre.y,centre.z)
 where.rotation.y=-HALF
 const dark=new T.MeshBasicMaterial({color:0x150f0b})
 const back=bit(where,cube,dark,0,0,-.0185,.113,.114,.0027)
 const soil=wood.stock.iron
 const plinth=groupAt(where)
 const frame=groupAt(where)
 const hero=one.obj
 for(let i=0;i<4;i++){
    let edge=groupAt(plinth)
    edge.rotation.z=HALF*i
    for(let j=-4;j<=4;j++){
       let x=j*.01224
       let y=Math.abs(j)*.0042
       let offset=.0391+.00313*sin(i*21+j*7)-y*.157
       let h=.0189+y*.133
       let clay=bit(edge,smallWares,soil,x,offset+h/2,-.015,.0144,h,.009+.003*sin(i*43+j*4))
       clay.rotation.z=.168*cos(j*41)
    }
 }
 joinByMaterial(plinth,soil)
 const bend=groupAt(where)
 const spoon=bentSpoon(bend,wood.stock.silver)
 const striking=tableArm(bend,'pinch')
 const fingers=tableArm(frame,'pinch',true)
 const dust=[]
 for(let k=0;k<22;k++){
    let size=.0027+.0024*(.5+.5*sin(k*17.33))
    const o=bit(frame,new T.TetrahedronGeometry(size),k%4?wood.stock.ash:soil,0,0,0,1.7,.766,1)
    o.visible=false;dust.push(o)
 }
 function bind(){
    const q=silverStory()
    hero.position.copy(one.rest)
    hero.rotation.copy(one.rotation)
    hero.visible=q.pried<2
    if(q.pried===1){
       hero.rotation.x=.094
       hero.position.z+=.0064
    }
    plinth.visible=back.visible=q.pried===2||q.where!=='wall'
    if(q.pried===2||q.where!=='wall'){
       if(find.root.parent!==where)where.add(find.root)
       find.root.position.set(.001,-.0141,-.0079)
       find.root.rotation.set(-.129,.087,.221)
       find.root.visible=q.where==='wall'
       find.turn(0,0,0)
    }else find.root.visible=false
    if(q.pried===2){
       // Boston sets the removed tile face up on the hearthstone.
       hero.visible=true
       hero.position.set(one.rest.x,.052,.391)
       hero.rotation.set(-HALF,.144,-.363)
    }
    if(q.done){hero.position.copy(one.rest);hero.rotation.copy(one.rotation);plinth.visible=back.visible=false}
    bend.visible=false;frame.visible=false
    fingers.off();striking.off()
    for(let f of dust)f.visible=false
 }
 return {one,where,centre,plinth,back,spoon,bend,frame,striking,fingers,dust,bind}
}
function tileWork(hand){
 const s=silverStory()
 if(s.where==='case')return palmCase()
 const {tiles,recess:r}=indoor
 const {bend,frame,striking,spoon,plinth,back,one,fingers,dust,where}=r
 const {obj:o,rest}=one
 const point=new V()
 const aim=new V()
 const handAt=new V(),elbow=new V()
 const sideTile=tiles.find(t=>t.hand===hand)
 const origin=one.world
 const dx=origin.x
 // The working frame is a plane across the east breast, x to viewer's right.
 const localX=origin.z-.585
 const base=caseExtent.up
 const plane=new T.Plane(new V(-1,0,0),dx)
 function hard(hit,what){
    const {i,j}=hit
    const note=935+((i*452+131*j+35)%491)
    impact(note,0,.077,.107)
    impact(note*.467,.013,.073,.078)
    cue('iron',.027,.196,1.783)
    if(++s.solid===4&&!s.tested)houseOnce('silCopy')
    if(what){
       if(!s.otherTile){
          s.otherTile=true
          if(s.tested)caseSpeech('silWall','silBack')
          else caseSpeech('silTwo','silBoth')
       }else houseOnce('silWall')
    }
 }
 function mutter(){
    impact(178,0,.137,.29)
    impact(257,.025,.115,.237)
    impact(764,.019,.051,.092)
    cue('mallet',.061,.164,.946)
 }
 function tap(tile){
    const {u,v}=tile
    // Time the ring from contact, including a sweep to the opposite
    // side of the fireplace. A new click commits the hand to that
    // point until it has given a single knock.
    const d=spoon.position.distanceTo(aim.set(u-.585,v+base-origin.y,.006))
    this.strike={...tile,t:time+.086+d/3.32}
 }
 function knock(tile){
    const {j,i}=tile
    if(i===1&&j===4){
            mutter()
            s.pried=1;caseSpeech('silLever','silLift','silEdge')
            this.zoomAt=time+.497
            return
    }
    hard(tile,i===-1&&j===4)
 }
 function pry(){
    if(this.prying||this.endAt)return
    this.prying=time;this.free=0;this.grasp=true
    if(!s.tip){s.tip=true;houseOnce('silChip')}else houseOnce('silWorry')
    cue('creak',.073,.137,1.489)
 }
 const camera=new V(),focus=new V()
 const axis=one.rotation.clone()
 function pryStep(a){
    const t=time-a.prying,k=clamp(t/1.45)
    const angle=smooth((k-.093)*1.961),out=smooth((k-.191)*1.339)
    // The tile swings about its lower arris before coming away.
    o.visible=true
    o.rotation.x=.094+angle*.384+out*.523
    o.rotation.y=axis.y+out*.251
    o.rotation.z=axis.z+out*.144
    o.position.z=rest.z+sin(o.rotation.x)*.063+.119*out
    o.position.x=rest.x-.331*out
    o.position.y=rest.y+.014*angle-.097*out
    if(t>.22&&!a.crack){
       a.crack=true
       impact(326,0,.094,.236);impact(789,.049,.063,.173)
       cue('snap',.054,.133,.748)
       cue('shellTip',.054,-.071,.848,.471)
       plinth.visible=back.visible=true
       indoor.find.root.visible=true
    }
    for(let i=0;i<dust.length;i++){
       let v=t-.216-i*.01274
       const dot=dust[i]
       dot.visible=v>=0&&v<.379
       if(!dot.visible)continue
       dot.position.set(.046*sin(i*27)+v*.04*cos(i*33),.062+.24*v-4.91*v*v,
                       .006+v*(.139+.086*sin(i*17)))
       dot.rotation.set(v*i,v*Math.max(3,i),i)
    }
    a.free=angle
    if(k===1){
       s.pried=2;a.prying=null;a.grasp=false
       r.bind()
       if(!s.hole){s.hole=true;caseSpeech('silLedge')}
    }
 }
 return caseAction('earthenware',{
    k:s.pried?1:0,speed:.991,
    init(){
       s.solid??=0
       const loose=indoor.find.root
       where.add(loose);loose.position.set(.001,-.013,-.0079)
       loose.rotation.set(-.104,.054,.213);loose.visible=s.pried===2&&s.where==='wall'
       indoor.find.turn()
       aim.set(dx,base+.602,localX+hand*.585)
       if(!s.firstLook&&!s.tested){
          s.firstLook=true
          houseOnce('silTwo','silBoth')
          s.otherTile=true
       }
       this.glove=0;this.touch=false
       this.zoomAt=s.pried?-1:null
    },
    move(dt){
       if(this.strike&&!this.strike.sounded&&time>=this.strike.t){
          this.strike.sounded=true
          knock.call(this,this.strike)
       }
       if(this.zoomAt!=null)this.k=this.zoomAt===-1?1:smooth((time-this.zoomAt)/.741)
       const k=this.k
       if(this.prying)pryStep(this)
       else if(s.pried===1){
          const t=this.zoomAt>0?time-this.zoomAt+.472:3
          let height=.094*smooth(t/.247)+.037*sin(t*43.241)*Math.exp(-9.55*t)
          o.rotation.x=height;o.position.z=rest.z+.067*height
       }
       const distance=.529-.202*k
       camera.set(dx-distance,base+.653+k*.075,localX+(.585-.119)*k)
       focus.set(dx,base+.562+.036*k,localX+.585*k)
       this.look(camera,focus,89-55*k,1.722-.678*k)
       if(!this.touch){
          this.hand.copy((s.pried?origin:sideTile.world).clone().project(C))
          if(s.pried===1)this.hand.y+=.469
          this.touch=true
       }
       frame.visible=true
       if(s.pried===1&&!this.prying&&k===1&&!s.taught){
          s.taught=true
          houseOnce('silChip')
       }
    },

    test(){
       if(this.prying||this.strike&&!this.strike.sounded||this.zoomAt>0&&this.k<1||!this.ray.ray.intersectPlane(plane,point))return
       const X=point.z-localX,Y=point.y-base
       if(this.k===0){
          let j=Math.floor((Y-.007)/.1298),i=Math.sign(X)*(abs(X)<.647?1:2)
          let u=Math.sign(i)*(.585+.126*(abs(i)-1)),v=(j+.5)*.1298+.007
          if(abs(Y-.98)<.066){
             j=7;i=Math.round(X/.1284-.5)
             u=(i+.5)*.1284;v=.98
             if(abs(u)>.733)return
          }else if(j<0||j>=7||abs(X-u)>.078)return
          this.hit([i,j].join('/'),()=>tap.call(this,{i,j,u,v}))
       }else if(this.k===1){
          if(s.pried===1&&abs(X-.585)<.078&&abs(Y-origin.y+base-.06)<.037)
             this.hit('gap',()=>pry.call(this))
          else if(s.pried===2&&s.where==='wall'&&hypot(X-.585,Y-origin.y+base+.013)<.069)
             this.hit('case',()=>{this.got=true;this.later(.097)})
       }
    },
    pose(dt){
       // Apply the hand pose in the same local frame as the glass case and
       // the mortar. The scattered fragments cast very small, short shadows.
       const k=this.k
       const gap=this.selected==='gap'
       const t=this.strike?time-this.strike.t:2
       const hitting=t<.371
       const pry=this.prying!=null
       const seen=hitting||pry||this.selected&&!s.pried||gap
       this.glove+=(+!!seen-this.glove)*clamp(dt*17.146)
       bend.visible=this.glove>.016
       if(bend.visible){
          const hit=hitting?sin(PI*smooth((t+.139)/.308)):0
          const wanted=hitting?
              aim.set(this.strike.u-.585,this.strike.v+base-origin.y,.005+.049*smooth(Math.abs(t)*4.836)):
             aim.set(point.z-origin.z,point.y-origin.y,.065)
          if(gap||pry)wanted.set(clamp(point.z-origin.z,-.034,.034),.065-.012*(this.free||0),.019+.067*(this.free||0))
          if(this.prying&&this.free>.388)this.glove=1-smooth((this.free-.388)*1.683)
          aim.x+=.135*(1-this.glove);aim.y-=.223*(1-this.glove)
          aim.z+=.045*(1-this.glove)
          const sweep=aim.sub(spoon.position).multiplyScalar(clamp(dt*(hitting?37:21)))
          spoon.position.add(sweep.clampLength(0,3.72*dt))
          spoon.rotation.set(-.29-.39*k+hit*.314-(this.free||0)*.651,.103,.462+.154*hit,'YXZ')
          handAt.set(-.007,-.11,.022).applyQuaternion(spoon.quaternion).add(spoon.position)
          elbow.set(.319+handAt.x,-.351+handAt.y,.429+handAt.z)
          striking.show(handAt,-.213,.73,-1.115,elbow,new V(-.002,.034,-.064))
       }
       if(pry){
           const q=smooth((time-this.prying)*2.806)
           handAt.set(-.046,-.051,.013).applyQuaternion(o.quaternion)
           handAt.add(o.position).sub(one.rest)
           handAt.z+=.014
           handAt.x-=(1-q)*.108
           handAt.y-=(1-q)*.135
           elbow.set(handAt.x-.235,handAt.y-.246,handAt.z+.353)
           fingers.show(handAt,.432,-.626,1.047,elbow,new V(-.004,.026,-.064))
       }else fingers.off()
    },
    hint(){
       if(s.pried===2)return 'Take the silver case out of the wall.'
       if(s.pried===1)return 'Put the spoon into the gap at the top of the loose tile.'
       return 'Tap a tile. Look for movement and listen for a deeper note. The looking glass reverses the picture.'
    },
    closing(){r.bind()},
    after(){if(this.got)palmCase()}
 })
}

