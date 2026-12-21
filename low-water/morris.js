
// Nine men's morris. Local play uses flying at three men and a draw on
// three repetitions or forty non-capturing slides. Doyle can play either side.
const mills=[],pegSites=[],pegLinks=Array.from({length:24},()=>[])
for(let j=0;j<3;j++){
  let s=[.578,.387,.192][j]
  for(let [k,[u,v]]of [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].entries()){
    pegSites.push([u*s,v*s])
    if(k%2===0)mills.push([j*8+k,j*8+k+1,j*8+(k+2)%8])
  }
}
for(let k=1;k<8;k+=2)mills.push([k,k+8,k+16])
for(let [a,b,c]of mills){
 pegLinks[a].push(b);pegLinks[b].push(a,c);pegLinks[c].push(b)
}
function lineOfThree(v,i){
 return v[i]&&mills.some(m=>m.includes(i)&&m.every(q=>v[q]===v[i]))
}
function unsafeMen(v,foe){
 let all=v.flatMap((z,i)=>z===foe?[i]:[]),open=all.filter(i=>!lineOfThree(v,i))
 return open.length?open:all
}
function tallyMen(v,k){
 return v.reduce((n,q)=>n+Number(q===k),0)
}
function simplePlay(m,color){
 let v=m.board,t=m.held[color]
 const free=[]
 for(let i=0;i<24;i++)if(v[i]===0)free.push(i)
 if(t)return free.map(q=>[-1,q])
 const fly=tallyMen(v,color)===3
 const moves=[]
 for(let i=0;i<24;i++)if(v[i]===color)for(let q of fly?free:pegLinks[i])if(!v[q])moves.push([i,q])
 return moves
}
function gaugePosition(board,color){
 let score=0,foe=3-color
 for(let cell of mills){
   let own=0,bad=0
   for(let j of cell){if(board[j]===color)own++;if(board[j]===foe)bad++}
   if(!own)score-=[0,3,28,14][bad]
   if(!bad)score+=[0,4,25,12][own]
 }
 return score
}
function boardChoice(m,color,safe=1){
 const v=m.board,enemy=3-color
 if(m.take){
   let list=unsafeMen(v,enemy)
   return list.sort((a,b)=>{v[a]=0;let p=gaugePosition(v,color);v[a]=enemy;v[b]=0;let q=gaugePosition(v,color);v[b]=enemy;return q-p})[0]
 }
 const ranked=[]
 for(let [f,q]of simplePlay(m,color)){
   if(f>=0)v[f]=0
   v[q]=enemy
   let block=lineOfThree(v,q)?41:0
   v[q]=color
   let value=gaugePosition(v,color)+block+(lineOfThree(v,q)?103:0)+pegLinks[q].length*3.16
   value+=Math.sin(m.n*13+q*135+(f+15)*36)*1.35
   if(!m.held[color]){
     let next=0
     for(let [a,b] of simplePlay(m,enemy)){
       v[a]=0;v[b]=enemy
       if(lineOfThree(v,b))next++
       v[b]=0;v[a]=enemy
     }
     value-=Math.min(4,next)*15
   }
   ranked.push({value,f,q})
   if(f>=0)v[f]=color
   v[q]=0
 }
 ranked.sort((a,b)=>b.value-a.value)
 if(!ranked.length)return null
 const index=!safe&&m.n%7===3&&ranked.length>2?2:0
 return [ranked[index].f,ranked[index].q]
}
function boardReset(stage){
 let board=new Array(24).fill(0),held=[0,9,9]
 if(stage<=2){
   for(let i of (stage===1?[0,1,12]:[0,1,3,14]))board[i]=1
   for(let i of (stage===1?[4,5,6,9]:[4,5,6,11]))board[i]=2
   held=[0,stage===1?1:0,0]
 }
 return {board,held,n:0,repeat:{},still:0,select:-1,turn:1,take:false,last:-1}
}
function morrisTable(a,table,t){
 // About two feet across. The reserve men sit in the grooved rails on
 // either side. A player can tap a point, or take a man from the rail.
 const size=.427
 const base=groupAt(table,0,.002,.02)
 base.scale.setScalar(size)
 const at=(x,y,z)=>new V(x*size,y*size+.002,z*size+.02)
 const site=(i)=>at(pegSites[i][0],.079,pegSites[i][1])
 const rail=(k,i)=>at(k===1?-.929:.929,.066,(k===1?1:-1)*(-.523+i*.13))
 a.camera=()=>{
    const d=tableScale(a,1.525,68,1.732)
    C.position.copy(table.position).add(new V(0,.588*d,.267*d+.02))
    C.rotation.set(-1.174,0,0);C.updateMatrixWorld(true)
 }
 let nextTurn=0,lit=-1,shine=0,prior=null
 let pale=0xeec582,dark=0x421b0c,body=[],inBox=[[],[],[]],studs=[]
 bit(base,cube,surface("raw_plank_wall",0x865237),0,.031,0,1.473,.079,1.438)
 softSpot(base,0,0,2.021,2.201,.005,.364)
 inkPlate(base,0,.074,0,1.393,1.39,(g,w,h)=>{
    const palette=g.createLinearGradient(0,0,w,h)
    palette.addColorStop(0,'#875737');palette.addColorStop(.49,'#c18b4f');palette.addColorStop(1,'#a96b3d')
    g.fillStyle=palette;g.fillRect(0,0,w,h)
    for(let i=0;i<2380;i++){
      g.fillStyle=i%5?'#441d1017':'#ffdc994d'
      g.fillRect(rand()*w-164,rand()*h,rand()*415,.46+rand()*2.44)
    }
    g.lineCap='round';g.lineWidth=6;g.strokeStyle='#472a1a'
    g.shadowColor='#ecbe79';g.shadowOffsetY=3
    for(let [i,m,j]of mills){
      const pts=[pegSites[i],pegSites[j]]
      g.beginPath()
      for(let [u,v]of pts)g.lineTo(w*(.5+u/1.39),w*(.5+v/1.39))
      g.stroke()
    }
    for(let d of [11,18,22,27]){
      g.lineWidth=2;g.strokeRect(d,d,w-2*d,h-2*d)
    }
    g.fillStyle='#4e291a'
    for(let [u,v]of pegSites){
       g.beginPath();g.arc(w*(.5+u/1.39),w*(.5+v/1.39),19,0,tau);g.fill()
    }
    for(let i=0;i<8;i++){
       g.beginPath()
       g.ellipse(w*.5+39*sin(i*PI/4),h*.5+39*cos(i*PI/4),7,26,-i*PI/4,0,tau)
       g.fill()
    }
    fleck(g,w,h,4900)
 },960)
 function man(p,u,h,v,k){
   const b=groupAt(p,u,h,v),c=k===1?pale:dark
   bit(b,vessel([[0,0],[.049,0],[.054,.009],[.052,.034],[.05,.043],[.043,.046],[.039,.039],[0,.039]],28),c,0,0,0,1,1,1,{roughness:.36})
   loopAt(b,0,.038,0,.032,.0025,k===1?0x986635:0xb8874a)
   loopAt(b,0,.041,0,.02,.0025,k===1?0x986635:0xb8874a)
   softSpot(b,0,0,.166,.169)
   return b
 }
 for(let k of [1,2]){
   let u=k===1?-.929:.929
   bit(base,cube,0x63391f,u,.034,0,.264,.051,1.24)
   for(let c of [-1,1])bit(base,cube,0x906744,u+c*.125,.073,0,.021,.074,1.24)
   for(let i=0;i<9;i++)inBox[k].push(man(base,u,.066,(k===1?1:-1)*(-.523+i*.13),k))
 }
 for(let [i,[u,v]]of pegSites.entries()){
   body.push([null,man(base,u,.079,v,1),man(base,u,.079,v,2)])
   const n=loopAt(base,u,.081,v,.064,.0041,0xf1bc60)
   n.material.emissive.setHex(0xfade8d);studs.push(n)
   a.area('hole'+i,u*size,.104*size+.002,v*size+.02,.082*size,.086*size,()=>moveAt(i))
 }
 const players=[null,handOnTable(table),handOnTable(table,{far:true,pale:true,coat:0xb1b698})]
 const spare=[null,man(base,0,0,0,1),man(base,0,0,0,2)]
 for(let k of [1,2])spare[k].visible=false
 let motion=null,handled=null
 const place=new V(),touch=new V(),finger=new V()
 function clearHands(){
    for(let k of [1,2]){players[k].off();spare[k].visible=false}
    motion=handled=null
 }
 function removeAt(m,i){
    return {held:m.held.slice(),board:m.board.map((v,n)=>n===i?0:v),last:-1,select:-1}
 }
 function carry(m,k,from,to,off){
    const before=removeAt(m,from)
    if(from===-1)before.held[k]--
    const start=from===-1?rail(k,before.held[k]):site(from)
    const end=off?at((m.turn===1?-1:1)*1.32,.036,(m.turn===1?1:-1)*1.23):site(to)
    const picked=!!handled
    if(picked)start.lerp(place,smooth((time-handled.at)*10))
    const duration=picked?.598:.938
    motion={before,k,who:m.turn,from:start,to:end,at:time,duration,off,picked}
    a.until=time+duration-.044
    handled=null
 }
 function grasp(f){
    const m=t.m
    handled={f,at:time,held:holding||keys.KeyE,hover:a.hand.clone(),
       old:f<0?rail(1,m.held[1]-1):site(f)}
    place.copy(handled.old)
 }
 a.area('pale-rail',-.929*size,.092*size+.002,.02,.105*size,.62*size,()=>{
   if(!t.m||time<nextTurn||t.m.turn!==1||!t.m.held[1]||t.m.take||t.over)return
   if(handled)clearHands()
   else grasp(-1)
 },()=>t.m?.held[1]>0&&t.m?.turn===1&&!t.m.take)
 function hold(k,who,where,amount,shut,bank,twist){
    let man=spare[k]
    man.visible=true
    man.position.copy(where).sub(base.position).multiplyScalar(1/size)
    man.rotation.y=twist*.449
    if(man.children.at(-1).material.transparent)man.children.at(-1).visible=bank<.024
    touch.copy(where)
    touch.y+=.0148
    players[who].show(touch,amount,shut,.029*sin(time*3.89),where.y-bank,twist)
 }
 function reach(m){
    for(let k of [1,2]){spare[k].visible=false;players[k].off()}
    if(activity!==a)return m
    if(motion){
       const o=motion,u=clamp((time-o.at)/o.duration)
       const acquire=o.picked?1:smooth(u/.31)
       const done=o.picked?.545:.692
       const release=1-smooth((u-done)/(1-done))
       const advance=smooth((u-(o.picked?0:.305))/(o.picked?done:done-.305))
       const bank=(o.picked?.039:.077)*sin(advance*PI)
       place.lerpVectors(o.from,o.to,advance)
       place.y+=bank
       if(u<1){
          hold(o.k,o.who,place,acquire*release,.163*acquire*release,bank,(-.132+.219*advance))
          if(u>=done-.11&& !o.set){
             o.set=true
             if(!o.off)cue('mallet',.071,.471*place.x,o.who===1?1.793:1.495,.11*o.duration)
          }
          if(o.off&&u>=done)spare[o.k].visible=false
          return o.before
       }
       motion=null
    }
    if(handled){
       const h=handled
       const mouse=a.hand
       const ray=new V(mouse.x,mouse.y,.41).unproject(C).sub(C.position).normalize()
       const q=smooth((time-h.at)/.311)
       const floor=.079*size+.002
       finger.copy(C.position).addScaledVector(ray,(table.position.y+floor-C.position.y)/ray.y).sub(table.position)
       finger.x=clamp(finger.x,-.429,.407)
       finger.z=clamp(finger.z,-.24,.297)+.037
       finger.y=floor+.045
       const lifting=smooth((time-h.at-.231)/.207)
       const moving=touch.lerpVectors(h.old,finger,lifting)
       const dt=time-(h.previous??time);h.previous=time
       if(dt>0)place.add(moving.sub(place).clampLength(0,dt*3.32))
       const grabbed=removeAt(m,h.f)
       if(h.f<0)grabbed.held[1]--
       hold(1,1,place,q,.106*q,Math.max(0,place.y-floor),0)
       return grabbed
    }
    return m
 }
 a.onEnd=()=>{
    clearHands()
    if(t.m)t.m.select=-1
    a.update(0)
 }
 function set(n,lines=[]){
   t.stage=n
   t.m=boardReset(n)
   prior=null;lit=-1;a.grip=false
   nextTurn=0
   if(lines.length)converse(...lines)
   saveWalk(true)
 }
 function outcome(won){
   const line=won===1?'millWin':won===2?'millLose':'millDraw'
   t.games=(t.games||0)+1
   if(won===1)t.wins=(t.wins||0)+1
   if(!t.complete){
      const prefix=t.stage===3&&t.m.n<15?['millAdvice','millFear']:[]
      const words='Doyle’s son works on boats in Brooklyn. He’d like word to come through the lines. '+(won===1?'I won the game.':won===2?'He won this time.':'We drew the game.')
      resolve('board',words,'word',...prefix,line,'millFinal','millHome','millHold')
   }else speech(line)
   t.over=true;a.leave(2.52)
 }
 function afterTurn(){
   const m=t.m,k=m.turn
   if(t.stage<3){
      if(t.stage===1)set(2,['millSlide'])
      else set(3,['millGame'])
      return
   }
   if(!t.complete){
     if(m.n===2)converse('millQuiet','millWait','millWhy','millBrook')
     if(m.n===7)converse('millWhy2','millRum','millKing','millKing2')
     if(m.n===14)converse('millAdvice','millFear')
   }
   m.turn=3-k;m.n++;m.select=-1
   if(m.held[m.turn]===0){
      let count=tallyMen(m.board,m.turn)
      if(count<3||simplePlay(m,m.turn).length===0)return outcome(k)
      if(count===3&&!t.jump){t.jump=true;converse('millJump')}
      let key=m.board.join('')+m.turn
      m.repeat[key]=(m.repeat[key]||0)+1
      if(m.still>=40||m.repeat[key]>=3)return outcome(0)
   }
   nextTurn=time+(k===1?1.031:.936)
   saveWalk(true)
 }
 function taken(i){
   const m=t.m,foe=3-m.turn
   if(!unsafeMen(m.board,foe).includes(i)){
      if(m.board[i]===foe&&!listening())speech('millNo')
      return
   }
   carry(m,foe,i,-1,true)
   m.board[i]=0;m.last=i;m.take=false;m.still=0;a.feel(382)
   afterTurn()
 }
 function play(f,i){
   const m=t.m
   carry(m,m.turn,f,i,false)
   if(m.held[m.turn])m.held[m.turn]--
   else{m.board[f]=0;m.still++}
   m.board[i]=m.turn;m.last=i;m.select=-1;a.feel(m.turn===2?276:403)
   if(lineOfThree(m.board,i)){
     m.take=true;nextTurn=time+(motion?.picked?.66:.949)
     if(m.turn===1&&!t.captured){t.captured=true;converse('millTake','millTake2')}
     if(m.turn===2&&!listening())say('millHere')
   }else afterTurn()
 }
 function moveAt(i){
   const m=t.m
   lit=-1
   if(!m||t.over||m.turn!==1||time<nextTurn)return
   if(m.take)return taken(i)
   if(m.board[i]===1&&!m.held[1]){
      m.select=m.select===i?-1:i
      if(m.select<0)clearHands()
      else grasp(i)
      return
   }
   if(m.board[i])return
   const f=m.select
   if(!simplePlay(m,1).some(([a,q])=>a===f&&q===i)){
      if(!listening())speech("millLink");return
   }
   if(t.stage<3){
     m.board[i]=1
     if(f>=0)m.board[f]=0
     let valid=lineOfThree(m.board,i)
     m.board[i]=0;if(f>=0)m.board[f]=1
     if(!valid){if(!listening())speech('millBlock');return}
   }
   prior=JSON.parse(JSON.stringify(m))
   play(f,i)
 }
 a.undo=()=>{
   if(handled){clearHands();t.m.select=-1;return}
   if(!t.over&&prior){clearHands();a.until=0;t.m=prior;prior=null;t.m.select=-1;nextTurn=0;a.feel(197)}
 }
 a.onStart=()=>{
   clearHands();nextTurn=0
   if(t.m)t.m.select=-1
   if(!t.stage)stories.board.say(t)
   if(t.over){t.over=false;set(3,['millAgain'])}
   if(!t.m){set(1,['millSmall'])}
   else if(!t.complete&&t.stage<3)converse(t.stage===1?'millSmall':'millSlide')
 }
 a.hint=()=>{
  let m=t.m
  if(!m||m.turn===2)return 'Doyle is thinking.'
  let choice=boardChoice(m,1)
  if(choice==null)return 'No move available.'
  lit=m.take?choice:choice[0]===-1||m.select===choice[0]?choice[1]:choice[0]
  shine=time+5.1
  return m.take?'Take a dark piece outside a finished row.':m.board[lit]?'Pick up the pale piece with the brass rim.':'Use the hole inside the brass rim.'
 }
 a.update=dt=>{
   let m=t.m||boardReset(1)
   if(a===activity&&!t.over&&m.turn===2&&time>nextTurn){
      const q=boardChoice(m,2,0)
      if(m.take)taken(q)
      else if(q)play(...q)
      else outcome(1)
      m=t.m;R.shadowMap.needsUpdate=true
   }
   if(handled?.held&&!holding&&!keys.KeyE){
      handled.held=false
      const hover=a.hover?.name
      if(hover?.startsWith('hole')&&handled.hover.distanceToSquared(a.hand)>.003){
         const i=+hover.slice(4)
         if(!m.board[i]){moveAt(i);m=t.m}
      }
   }
   const shown=reach(m)
   for(let i=0;i<24;i++){
      for(let k of [1,2]){
        let o=body[i][k];o.visible=shown.board[i]===k
        o.position.y=.079
      }
      studs[i].visible=lit===i&&time<shine||shown.last===i&&m.turn===1||m.select===i
      studs[i].material.emissiveIntensity=lit===i?.841+.29*sin(5*time):.137
   }
   for(let k of [1,2])for(let i=0;i<9;i++)inBox[k][i].visible=shown.held[k]>i
   a.grip=!!handled
   a.status=motion?'':m.turn===2?'Doyle plays':m.take?'Take a dark piece':t.stage===1?'Place the last pale piece   ·   Make a row of three':t.stage===2?'Slide one piece to make three in a line':m.held[1]?'Place a pale piece  ·  '+m.held[1]+' left':tallyMen(m.board,1)===3?'Move to any empty hole':'Slide along one line'
 }
}
episode('board','One more turn','doyle',{
 where:t=>t.stage?'innEast':null,
 note:t=>!t.stage?'The man at the Cross Keys could use some company.':'Take the pale men on the board at the Cross Keys. Make a line of three, then take an opposing piece. C takes back your turn. H suggests a move.',
 say(t){
   if(!t.stage)return nextBeat('board',1,['millPlay','millB','millD'],'The Cross Keys   ·   Nine men’s morris')
   speech('millSeat')
 },
 again:['millLater','millAgain']
})
registerRoom('innEast','board','doyle',morrisTable,'pub',{
 intro(t){
   if(!t.stage)return stories.board.say(t)
   if(!t.complete)speech('millSeat')
 },replay:true
})

