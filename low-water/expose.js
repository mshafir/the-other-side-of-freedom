// Pull each nail directly. A clinched head does not admit the jaws
// until the neighbouring fastener lets go. The sequence runs in from
// the loose end of each strap, opposite ends on the two fittings.
function recoverBoth(parent,leaf,tools){
 const {turn,tabs,heads,shine,steel}=leaf
 const bright=new T.MeshStandardMaterial({color:0xd1b389,roughness:.37,metalness:.219,emissive:0x423421})
 const contact=new V(),bail=new V(),pressure=new V(),palm=new V()
 const first=[3,4]
 let work=null
 const byEnd=[3,2,1,0,4,5,6,7]
 const missing=(p,k)=>!!(p.plucked&(1<<k))
 const removed=(p,i)=>((p.plucked||0)&(15<<(4*i)))===(15<<(4*i))
 const number=p=>Number(removed(p,0))+Number(removed(p,1))
 const raised=(p,k)=>k===3||k===4||missing(p,k+(k<4?1:-1))
 const spent=(p,k)=>missing(p,k)
 const ready=p=>byEnd.filter(k=>raised(p,k)&&!missing(p,k))
 const knocked=[],metal=[]
 for(const n of heads){
    const collar=bit(n.g,coinShape,bright,0,.006,0,.017,.006,.016)
    const neck=bit(n.g,coinShape,shine,0,-.016,0,.0067,.034,.0067)
    n.ring=collar;n.neck=neck
 }
 const cracks=[]
 for(let j=0;j<2;j++){
    const s=j===0?-1:1
    const g=groupAt(turn,s*.499,.018,0)
    spoolCable(g,[[0,0,.001],[.049*s,0,-.006],[.067*s,0,.004],[.114*s,0,.002]],.00141,leaf.soot,17)
    spoolCable(g,[[.031*s,0,-.004],[.047*s,0,.005],[.065*s,0,.009]],.00089,leaf.soot,10)
    joinByMaterial(g,leaf.soot)
    cracks.push(g)
 }
 const bent=new V()
 const saved=new T.Quaternion()
 const kick=new T.Quaternion()
 const tilt=new T.Euler()
 const high=new V(),slight=new V()
 function world(v,target=contact){
    return target.copy(v).applyQuaternion(turn.quaternion).add(turn.position)
 }
 function board(dt,p){
    const cleared=number(p)
    for(let i=0;i<2;i++){
       const {x,group}=tabs[i]
       const loose=removed(p,i)
       const free=loose&&p.onSill&&!p.resolution
       group.visible=!loose||free
       const split=work&&Math.floor(work.k/4)===i
       let lift=0
       if(split&&!work.done&&work.correct)lift=smooth((work.tension-.73)*2.6)
       cracks[i].visible=!!(p.cracks&(1<<i))
       const pos=group.position
       pos.set(x,.0045*lift,0)
       group.rotation.set(.024*lift*(i?1:-1),0,0)
       if(free){
          const at=work?.leaves&&split?clamp((time-work.done-.179)/.724):1
          const r=smooth(at)
          pos.x+=(i?.182:-.182)*r
          pos.y+=-.031*r+.204*sin(r*PI)
          pos.z+=.018*r
          group.rotation.y+=r*(i?.008:.048)
       }
    }
    for(let n of heads){
       const {g,id:k}=n
       const out=missing(p,k)
       const pulling=work?.k===k
       const live=p.onSill&&!p.resolution
       const up=live&&!out&&raised(p,k)
       g.visible=!!(!out||live&&pulling)
       if(!g.visible)continue
       const amount=up?1:0
       n.level=pulling&&work.done?1:up?Math.min(1,(n.level||0)+dt*6.13):0
       n.ring.visible=n.neck.visible=!!(up||pulling&&work.done)
       g.position.set(n.x,.063+.041*n.level,n.z)
       g.rotation.set(0,.374*sin(k*17),-.063*n.level)
       if(pulling){
          const t=work.done?smooth((time-work.done)/.591):0
          const r=work.done?1:work.tension
          g.position.y+=.053*r
          if(work.done){
             g.position.y+=.161*sin(PI*t)-.091*t
             g.position.x+=.191*t*(k<4?-1:1)
             g.position.z+=.211*t*sin(k*7)
             g.rotation.x=-1.549*t
          }
       }
    }
 }
 function start(k,p){
    if(work||missing(p,k))return
    const correct=raised(p,k)
    work={k,correct,at:time,tension:0,pressed:true}
    cue('iron',.043,.163,1.319)
 }
 function num(p){let n=0;for(let i=0;i<8;i++)if(missing(p,i))n++;return n}
 function win(w,p,comment){
    const i=Math.floor(w.k/4)
    p.plucked=(p.plucked||0)|(1<<w.k)
    const n=num(p)
    w.leaves=removed(p,i)
    w.done=time
    cue('iron',.153,.231,1.661)
    cue('thunk',.073,.151,1.32,.379)
    rustle(2875,.057,.051,.037)
    if(w.leaves)cue('iron',.176,-.29,.779,.925)
    if(n===1)comment('hingeLeft')
    if(n===3)comment('hingeBest','hingeBest2')
    if(w.leaves&&n<8)comment('hingeFirst')
    if(n===8)comment('hingePair','hingeA','hingeB','hingeC')
    saveWalk(true)
 }
 function tick(dt,p,comment){
    if(!work)return
    const w=work,n=heads[w.k]
    const held=keys.KeyE||holding
    const age=time-w.at
    const side=w.k<4?-1:1
    if(!held&&!w.released)w.released=true
    if(!w.done&&!w.failed&&age>.522){
       if(!w.correct){
          w.failed=time
          cue('iron',.139,.177,1.213)
          comment(recentlySaid('hingeFine',45)||recentlySaid('hingeDark',45)?'offDrag':num(p)?'hingeDark':'hingeFine')
       }else if(w.released){
          if(w.tension>=.612)win(w,p,comment)
          else{
             w.failed=time
             cue('thunk',.094,-.192,1.068)
             comment('hingeTip')
          }
       }else{
          w.tension+=dt*(.764+.158*cos(w.k*7.493))
          if(w.tension>=.612&&!w.popped){
             cue('iron',.139,-.198,1.259)
             cue('creak',.137,.182,1.28,.031)
             w.popped=true
          }
          if(w.tension>1.101&&w.tension<1.175&&!listening())comment('hingeSlow')
          if(w.tension>1.32){
             w.failed=time
             p.cracks=(p.cracks||0)|(side===1?2:1)
             cue('thunk',.155,-.291,.74)
             rustle(1644,.16,.07,.061)
             comment('hingeBad','hingeWorse')
          }
       }
    }
    let lift=smooth((age-.172)/.349),extra=0
    let grasp=smooth(age/.19),steady=smooth((age-.077)/.318)
    if(w.done){
       // Follow the jaw down to the sill before lifting off its handle.
       lift=1-smooth((time-w.done-.158)/.552)
       grasp=1-smooth((time-w.done-.695)/.219)
       steady=1-smooth((time-w.done-.226)/.334)
       extra=.058*sin(PI*lift)
    }else if(w.failed){
       lift=1-smooth((time-w.failed-.023)/.39)
       grasp=1-smooth((time-w.failed-.405)/.195)
       steady=1-smooth((time-w.failed-.078)/.338)
       w.tension*=1-clamp(dt*15.322)
    }
    const t=w.tension
    // The light end twitches when the iron lets go. Stop before a
    // second creak pulls the fibres out of the cedar.
    const give=smooth((t-.584)/.06)
    contact.set(n.x,.104+.052*t+.007*give,n.z)
    if(!w.correct)contact.y=.068
    if(w.done)contact.copy(n.g.position)
    world(contact)
    tools.pull(contact,w.k,lift,clamp(.213+t*.631+.106*give),extra,grasp)
    palm.set(side<0?.234:-.254,.036,.087)
    world(palm,palm)
    tools.steady(steady*.999,palm,.081*t,-side)
    if((w.done&&time-w.done>(w.leaves?.966:.924))||(w.failed&&time-w.failed>.608))work=null
 }
 function offer(p,reach,comment){
    if(work)return
    for(let k of byEnd){
       const n=heads[k]
       if(missing(p,k))continue
       world(n.g.position)
       reach(contact,raised(p,k)?.089:.061,()=>start(k,p))
    }
    const an=ready(p)
    if(an.length){
       reach(tools.from,.134,()=>comment('hingePliers','hingePliers2'))
    }
 }
 return {tick,board,offer,ready,number,removed,reset(){work=null},
  get working(){return work},get aim(){return contact}}
}
