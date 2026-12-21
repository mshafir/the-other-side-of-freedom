
// A raised-panel door remains on its hinges between the bedrooms. The rim
// lock, two screws and some wood are missing. Keep the hole clear through
// every member so that the sight line really goes through the door.
function lockStile(scene,stock){
 const {stock:s,rail,pack}=stock
 const {door,raised,oak,iron,deep,inlay}=s
 const {up,partition}=caseExtent
 const at=2.184,width=1.066
 const root=groupAt(scene,at,up,partition-.038)
 const leaf=groupAt(root,0,0,.038)
 const stop=1.59
 const X=caseSight.keyhole.x-at
 const R=(x,y,w,h,d=.053,m=door,b=0)=>rail(leaf,m,x,y,b,w,h,d)
 R(.069,1.056,.137,2.023)
 R(.489,1.056,.102,2.023)
 for(let [y,h]of [[.115,.14],[.886,.154],[1.674,.102],[2.017,.105]])R(.474,y,.696,h)
 for(let [lo,hi] of [[.044,1.115],[1.227,2.068]])R(.939,(lo+hi)/2,.254,hi-lo)
 R(.846,1.171,.068,.115)
 R(1.03,1.171,.072,.115)
 R(.886,1.171,.014,.115,.053,oak)
 R(.989,1.171,.013,.115,.053,oak)
 R(X,1.116,.11,.011,.049,inlay)
 R(X,1.223,.11,.012,.046,oak)
 for(let j of [1,-1]){
    let d=j*.034
    R(X-.062,1.171,.016,.134,.009,oak,d*.83)
    R(X+.064,1.16,.017,.131,.012,oak,d*.79)
    for(let i of [1,-1]){
       R(X,1.172+.065*i,.14,.012,.006,oak,d*.824)
       R(X+i*.046,1.114,.012,.027,.031,oak,d*.55).rotation.z=.289*i
       bit(leaf,coinShape,deep,X+i*.054,1.264,d*.81,.005,.002,.005).rotation.x=HALF
       bit(leaf,coinShape,deep,X+i*.054,1.069,d*.81,.005,.002,.005).rotation.x=HALF
    }
    // Lift ring and staple lower on the stile, clear of the missing lock.
    R(.973,.923,.059,.168,.011,iron,d)
    for(let h of [.856,.983]){
       bit(leaf,coinShape,iron,.973,h,d*1.126,.011,.012,.011).rotation.x=HALF
    }
    bit(leaf,knobShape,iron,.973,.936,d*1.309,.018,.016,.024)
    bit(leaf,new T.TorusGeometry(.053,.006,8,18),iron,.973,.89,d*2.121,.897,1.137,.9).rotation.x=-j*.481
 }
 for(let [X,w] of [[.287,.302],[.677,.275]]){
    for(let [Y,h] of [[.497,.628],[1.293,.663],[1.846,.246]]){
       R(X,Y,w,h,.025,raised)
       for(let d of [-1,1]){
          R(X,Y,w-.073,h-.077,.007,door,.014*d)
          for(let a of [-1,1]){
             R(X+a*(w/2-.014),Y,.028,h,.011,raised,.016*d)
             R(X,Y+a*(h/2-.014),w,.028,.011,raised,.016*d)
             R(X+a*(w/2-.007),Y,.014,h,.021,oak,.019*d)
             R(X,Y+a*(h/2-.007),w,.014,.021,oak,.019*d)
          }
       }
    }
 }
 for(let y of [.249,1.586]){
    R(.033,y,.071,.228,.013,iron,-.033)
    R(.109,y+.078,.124,.047,.014,iron,-.033)
    for(let a of [.038,.107,.151])bit(leaf,knobShape,iron,a,y+.082,-.042,.008,.008,.008)
    bit(leaf,coinShape,iron,0,y,-.038,.017,.265,.017)
    for(let j of [-1,1])bit(leaf,knobShape,iron,0,y+j*.126,-.038,.023,.03,.023)
 }
 pack(root,door,raised,oak,iron,deep,inlay)
 const handle=new V(),eye=new V()
 function place(angle){
    root.rotation.y=angle*stop
    root.updateMatrixWorld(true)
    root.localToWorld(handle.set(.973,.916,.038))
    root.localToWorld(eye.set(X,1.171,.038))
 }
 const leafState={
    root,handle,eye,pos:1,open:true,place,
    reset(open=true){
       this.open=open;this.pos=+open;place(this.pos)
    },
    blocks(xx,zz,angle=this.pos){
       const a=angle*stop
       const u=xx-at,v=zz-partition+.038
       const l=u*cos(a)-v*sin(a),r=u*sin(a)+v*cos(a)-.038
       return r*r+(l-clamp(l,0,width))**2<.221*.221
    },
    tick(dt,change){
       if(this.pos===+this.open)return
       const old=this.pos
       let next=clamp(old+(this.open?1:-1)*dt*1.329)
       if(change&&this.blocks(x,z,next)&&!this.blocks(x,z,old))return
       this.pos=next;place(next)
       if(next===0||next===1)cue(next?'shut':'latch',.17,0,next?.778:.91)
    }
 }
 leafState.reset()
 return leafState
}

