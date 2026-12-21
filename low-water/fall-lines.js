// Two distinct ways out of trouble. From below, the loose tail can
// pull the board back along the joists. From the far side release
// the roll and descend without having to balance a second time.
function ladderDrop(root){
 const ladder=groupAt(root)
 const U=2.339,V0=2.343,H=bareHouse.floor
 const peg=new T.MeshStandardMaterial({color:0x61432a,roughness:.767,metalness:.318})
 const light=new T.MeshStandardMaterial({color:0xba8149,roughness:.844})
 const start=new V(),end=new V(),spot=new V()
 const rungs=[]
 const pitch=.277
 const rolled=(i)=>{
    const t=i*.977
    return new V(U,H+.162-.094*cos(t),2.844+.143*sin(t))
 }
 for(let n=0;n<9;n++){
    const g=groupAt(ladder)
    const m=bit(g,cube,n%3?light:peg,0,0,0,.578,.034,.048)
    m.rotation.x=.042*sin(11*n)
    const lines=[]
    for(let s of [-1,1]){
       for(let y of [-1,1])bit(g,knobShape,y>0?oldHemp:darkerHemp,.226*s,y*.021,0,.026,.023,.026)
       lines.push({s,cord:ropeLength(ladder,.0127)})
    }
    joinByMaterial(g,oldHemp);joinByMaterial(g,darkerHemp)
    rungs.push({i:n,g,from:rolled(n),lines})
 }
 const tie=groupAt(root)
 for(let s of [-1,1]){
    const a=U+s*.228
    bit(tie,cube,peg,a,H+.023,2.733,.056,.064,.039)
    bit(tie,tarLine,oldHemp,a,H+.033,2.731,.056,.055,.071).rotation.x=HALF
    threadLine(tie,a,H+.047,2.732,a,H+.028,2.633,.014,oldHemp)
 }
 for(let m of [oldHemp,peg])joinByMaterial(tie,m)
 const tail=groupAt(root),line=ropeLength(tail,.011)
 const loop=groupAt(tail)
 bit(loop,new T.TorusGeometry(.103,.012,7,24),oldHemp,0,0,0,.736,1.482,1)
 for(let j=0;j<4;j++)bit(loop,new T.TorusGeometry(.021,.008,7,16),j%2?darkerHemp:oldHemp,0,.139-.013*j,0,1,.964,1).rotation.x=HALF
 joinByMaterial(loop,oldHemp);joinByMaterial(loop,darkerHemp)
 const ring=bit(tail,tarLine,darkerHemp,0,0,0,.043,.036,.031)
 let release=-1,shown=-1
 function update(p,plank,laid,move){
    const lift=p.ladder?(release<0?1:clamp((time-release)/1.143)):0
    if(shown!==lift){
       shown=lift
       for(const {g,i,from,lines}of rungs){
          const t=smooth((lift-i*.017)/.842)
          const y=H-.204-i*pitch
          const tip=.028*sin(6.248*t+i*.358)
          g.position.lerpVectors(from,spot.set(U,y,V0+.01*sin(i*3)),t)
          g.position.z-=.226*sin(t*PI)
          g.position.y+=.131*sin(t*PI)
          g.rotation.set((1-t)*i*.916+.061*sin(i*.617),.076*cos(6*i)*(1-t),tip)
          for(const {s,cord} of lines){
             end.set(.227*s,0,0).applyQuaternion(g.quaternion).add(g.position)
             if(!i)start.set(U+s*.227,H+.051,2.631)
             else{
                const prev=rungs[i-1].g
                start.set(.227*s,0,0).applyQuaternion(prev.quaternion).add(prev.position)
             }
             cord(start,end)
          }
       }
    }
    tail.visible=!!laid&&!move
    if(tail.visible){
       const t=plank.position.z-1.262
       const a=plank.position.x+.073
       const ease=.063*sin(time*1.894)
       const y=plank.position.y
       start.set(a,y-.039,t)
       ring.position.copy(start)
       loop.rotation.y=.332+sin(time*1.011)
       loop.position.set(a+ease,1.344+.006*sin(time*3.882),t-.031+.052*cos(time*1.893))
       end.copy(loop.position);end.y+=.127
       line(start,end)
    }
 }
 function untie(p){
    if(p.ladder)return
    release=time;p.ladder=true
    cue('creak',.13,-.126,.96)
    for(let i=0;i<4;i++)cue('thunk',.097-i*.013,-.283,1.16+i*.077,.217+i*.211)
    saveWalk(true)
 }
 function offer(p,stage,u,v,pass,draw){
    const at=(u,h,v,r,fn)=>reach(bareHouse.a+u,bareHouse.y+h,bareHouse.b+v,r,fn)
    if(stage===2&&v>2.496&&u>.861&&hypot(u-U,v-V0)<2.296){
       if(!p.ladder){
          const open=()=>untie(p)
          at(U,H+.178,2.795,.283,open)
          at(U,H+.163,2.926,.261,open)
       }else if(shown===1){
          at(U,H+.046,2.661,.364,pass)
          at(U,H-.19,V0,.317,pass)
       }
    }
    if(!stage){
       if(p.ladder&&shown===1&&hypot(u-U,v-V0)<2.312)
          for(let h of [.61,1.106,1.686,2.224])at(U,h,V0,.331,pass)
       if(p.laid===2&&tail.visible){
          const x=loop.position
          if(hypot(u-x.x,v-x.z)<1.951){
             at(x.x,x.y,x.z,.297,draw)
             at(x.x,x.y+.352,x.z,.174,draw)
          }
       }
    }
 }
 return {offer,update,reset(){release=-1},u:U,v:V0,rungs}
}
