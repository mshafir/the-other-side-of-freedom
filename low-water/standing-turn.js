// A turn on the street has no fixed destination. Let the player keep
// moving as the speaker comes round. One shoe opens, the other comes
// under the hip. A small glance can leave both feet where they are.
// Resolve after the actor has written the final facing for this tick.
const turningInPlace=new Set()
function setBothFeet(){
 for(const finish of turningInPlace)finish()
 turningInPlace.clear()
}
function standingTurn(group,feet,opts){
 const value=new T.Vector4(0,0,0,0)
 const held=[0,0]
 let last=-100,u=0,v=0,old=0,swing=-1,age=0,period=0,from=0,to=0,pace=0
 function update(){
    const {x,z}=group.position,a=group.rotation.y
    const dt=time-last,dx=x-u,dz=z-v
    const restore=dt>.174||dt<0||!group.visible||dx*dx+dz*dz>.267
    const motion=normTurn(a-old)
    old=a;last=time;u=x;v=z
    if(restore){
       value.set(0,0,0,0)
       swing=-1;pace=0
       held[0]=held[1]=a
       return
    }
    if(dt<.0001)return
    const moving=feet.walk.x>.046||dx*dx+dz*dz>dt*dt*.0064||opts.gear?.fold?.value>.251
    // The ordinary stride takes over. Preserve the last footprint
    // through the first few centimetres of the new step.
    if(moving){
       swing=-1;pace=0
       const off=Math.max(0,1-13.8*dt)
       for(let i=0;i<2;i++){
          const angle=off*value.getComponent(i)
          held[i]=a+angle
          value.setComponent(i,angle)
          value.setComponent(i+2,value.getComponent(i+2)*off)
       }
       if(value.lengthSq()<.00001)value.set(0,0,0,0)
       return
    }
    // Integrate footfalls independently of the refresh rate. A dropped
    // frame between steps must not leave both shoes in the air.
    const repeat=Math.max(1,Math.ceil(dt*117))
    const rate=clamp(motion/dt,-5,5)
    for(let i=1;i<=repeat;i++)
       transfer(a-motion*(1-i/repeat),rate,dt/repeat)
 }
 function transfer(a,rate,dt){
    pace+=(rate-pace)*(1-Math.exp(-dt*22))
    if(swing<0){
       const left=normTurn(a-held[0]),right=normTurn(a-held[1])
       const free=Math.max(abs(left),abs(right))
       const upcoming=abs(rate)>.891&&abs(held[0]-held[1])<.156
       if(free>(upcoming?.067:.226)){
          swing=abs(abs(left)-abs(right))<.052?(left+right>=0?0:1):abs(left)>abs(right)?0:1
          from=held[swing]
          const quick=clamp(Math.max(abs(pace),abs(rate))*.32)
          age=0;period=.232-.106*quick
          to=normTurn(a-from)+clamp(pace*period*1.187,-.637,.637)
       }
    }
    if(swing>=0){
       const seconds=Math.min(period,.241-.111*clamp(abs(rate)*.36))
       age+=dt/seconds
       const f=clamp(age)
       const goal=normTurn(a-from)+clamp(pace*(seconds*(1-f)+.061),-.667,.667)
       to+=clamp(goal-to,-dt*6.329,dt*6.329)*(1-smooth((f-.527)/.422))
       held[swing]=from+clamp(to,-1.286,1.286)*smooth((f-.039)/.922)
       const rise=(.007+.016*clamp(abs(to)))*sin(PI*f)**2
       value.setComponent(swing+2,rise)
       if(f>=1){
          value.setComponent(swing+2,0)
          swing=-1
       }
    }
    for(let i=0;i<2;i++){
       // A very fast reversal can outrun the first step. Roll over
       // the ball of the other foot before it twists the ankle.
       const angle=clamp(normTurn(held[i]-a),-.907,.907)
       held[i]=a+angle
       value.setComponent(i,angle)
    }
 }
 return {value,update}
}
