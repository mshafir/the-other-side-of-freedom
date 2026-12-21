// At the Crown. Put the real die close to all four rails and on the
// centre line. Measure both meshes against the six faces, not the wrist
// target. A corner on Barlow's left used to be out of reach by 98 mm.
window.diceGrips=hz=>{
 startSim()
 if(activity)endActivity()
 if(room)leave()
 resetStreet();hush();phase=journey.day=0
 const t=Object.assign(tale('barlow'),{stage:1,visited:true,played:true})
 enter('tavern');advance(.65);hush();startBarlow();advance(1.376);hush()
 const a=activity,o=indoor.scene.userData.ordinary
 const {left,die}=o
 const figure=testFigures.find(f=>f.group===o.guest)
 const own=testHands.find(f=>f.hand===o.wrist)
 if(!window.skinSample)window.scanSurfaces('dice')
 const d=new V(),s=new V(),prev=new V()
 const inside=new T.Matrix4(),board=new T.Matrix4(),rel=new T.Matrix4(),loc=new T.Matrix4()
 const spin=new T.Quaternion()
 const report={peak:0,spin:0,launch:0,reach:0,overlap:0,gap:0,board:0,frame:0,casts:0,king:0,barlow:0}
 function sample(him){
    o.table.updateWorldMatrix(true,true);o.guest.updateWorldMatrix(true,true)
    let gap=1,top=1,rim=1
    inside.copy(die.matrixWorld).invert()
    board.copy(o.table.matrixWorld).invert()
    const model=him?figure.body:own.mount.children[0]
    model.traverse(mesh=>{
       if(!mesh.isMesh)return
       window.skinSample(mesh,'dice-'+him,'barlow',(geo,src,tris,p)=>{
          rel.copy(inside).multiply(mesh.matrixWorld)
          loc.copy(board).multiply(mesh.matrixWorld)
          for(let j=0;j<src.length/3;j++){
             // The die is drawn as a scaled unit cube.
             d.fromArray(p,j*4).applyMatrix4(rel).multiplyScalar(dieHalf*2)
             gap=Math.min(gap,Math.max(abs(d.x),abs(d.y),abs(d.z))-dieHalf)
             if(d.lengthSq()>.127**2)continue
             s.fromArray(p,j*4).applyMatrix4(loc)
             if(abs(s.x)<throwX&&abs(s.z)<throwZ)top=Math.min(top,s.y-boardHigh)
             else if(abs(s.x)<throwX+.03&&abs(s.z)<throwZ+.034)rim=Math.min(rim,s.y-.06)
          }
       })
    })
    report[him?'barlow':'king']++
    report.gap=Math.max(report.gap,gap*1000)
    report.overlap=Math.max(report.overlap,-gap*1000)
    report.board=Math.max(report.board,-top*1000)
    report.frame=Math.max(report.frame,-rim*1000)
 }
 for(const side of [true,false]){
    for(let k=0;k<5;k++){
       restDie(die,k+1)
       die.rotateOnWorldAxis(up,k*.33)
       if(k<4){die.position.x=k&1?.245:-.245;die.position.z=k&2?.164:-.164}
       Object.assign(a,{anim:side?'other':'ready',other:side,next:time+.467})
       a.throw=null
       if(!side)tossToTray(a,t,o,false)
       for(let frame=0;frame<hz*1.7;frame++){
          const dt=1/hz,free=a.anim==='flight'
          prev.copy(die.position);spin.copy(die.quaternion)
          update(dt)
          if(free){
             report.launch=Math.max(report.launch,die.position.distanceTo(prev)/dt)
             report.spin=Math.max(report.spin,die.quaternion.angleTo(spin)/dt)
             report.casts++
             break
          }
          if(a.anim!=='toss')continue
          if(side)report.reach=Math.max(report.reach,left.contact.distanceTo(left.dest)*1430)
          report.peak=Math.max(report.peak,die.position.distanceTo(prev)/dt)
          const age=time-a.start
          if(age>(side?.245:.296)&&(hz<100||frame%2===0))sample(side)
       }
       a.anim='ready';o.wrist.visible=false;a.next=12+time;advance(.92)
    }
 }
 endActivity();leave();hush()
 return report
}
