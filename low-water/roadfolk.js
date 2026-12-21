// Out on the road. A journey belongs to a particular person. Joan carries
// her own basket to the gaol, even if the player has gone down to the water.
// Routes, names and conversations are invented.
const footTrade=(()=>{
 const priorSeed=seed
 seed=617831
 const visitors=[],couples=[]
 function travel(tag,role,model,height,load,speed,path){
    const i=18+visitors.length,[u,v]=path[0]
    const start=Math.atan2(path[1][0]-u,path[1][1]-v)
    const g=actorAt('walk'+i,role,model,u,v,start,height,'walk',{
       gear:wrists[model]?movementRig(model,height):null,
       tint:crowdMasks[(i*7+3)%crowdMasks.length]
    })
    Object.assign(g,{pedestrian:i,extra:visitors.length,tag,path,
       next:1,trail:[],walkingSpeed:speed,away:visitors.length*.014})
    wandering.push(g);visitors.push(g)
    if(load)carryGoods(g,load)
    return g
 }
 function together(g,side,tag,role,model,height,load,lines){
    const path=g.path.map(([u,v],i)=>{
       const [a,b]=g.path[(i+1)%g.path.length],d=hypot(a-u,b-v)
       const du=side*(b-v)/d,dv=-side*(a-u)/d
       // Leave a narrow gap between sleeves and room for the basket.
       return free(u+du,v+dv)?[u+du,v+dv]:[u-du,v-dv]
    })
    const k=travel(tag,role,model,height,load,g.walkingSpeed,path)
    g.partner=k;k.partner=g;k.leader=g;k.side=side
    couples.push({people:[k,g],name:lines[0],lines})
 }
 // On the first morning they pass the joiner's, and go up the long road
 // between the church and the jail. They take the opposite verge on return.
 const joan=travel('Joan','buyer','judith',1.648,'covered',1.09,[
    [-5,80],[-5,77],[-5,67],[-7,64],[-8,37],[-4,35],[37,35],
    [38,67],[38,105],[88,105],[143,105],[165,105],[173,114],
    [177,113],[178,117],[177,122],[173,123],[173,124],
    [177,122],[178,117],[177,113],[151,113],[44,113],[41,106],[41,70],[40,33],[-5,33],[-5,55],
    [-8,63],[-7,70],[-5,75]
 ])
 together(joan,-1.19,'Ellis','yeoman','cooper',1.792,null,['pWaySling','pWayNo','pWayKnew'])
 const aunt=travel('Mrs. Hill','dealer','maggie',1.606,'linen',1.235,[
    [-7.7,45.1],[-7.6,34],[-17.32,12],[-19.1,7.53],[-45.52,8.2],
    [-43.9,31.92],[-13,32.26],[-5,35],[-4.79,57.2],[-7.62,60.82]
 ])
 together(aunt,1.17,'Elinor','apprentice','kitty',1.58,null,['pWayBest','pWaySide'])
 travel('Will','cart','carpenter',1.809,'wood',1.173,[
    [-64,71.42],[-101,71.26],[-117,111.52],[-89,112.1],[-46.98,111.42],[-46.7,71.43]
 ])
 travel('Mrs. Martin','needle','seam',1.627,'linen',1.34,[
    [-108.57,19],[-114,11],[-155,9.74],[-163.6,40.5],[-104,35.9]
 ])
 travel('Jack','groom','will',1.783,'cord',1.44,[
    [21,32.35],[40.92,32.41],[40.91,9.79],[8.92,8.6],[-15.72,7.64],
    [-9.1,30.27],[-3.3,35.61],[34,35.58]
 ])
 travel('Stephen','clerk','caleb',1.685,null,1.412,[
    [34.21,113],[40.63,107.45],[40.53,87],[40.76,36.18],[94.43,35.49],
    [94.13,104.16],[94.27,112.83],[53,112.78]
 ])
 travel('Mrs. Green','buyer','inn',1.585,'eggs',1.125,[
    [128,34.83],[98,35.91],[94.53,31.57],[94.61,10.61],[66,10.57],
    [147,10.78],[149.31,29.42],[149.1,35.52]
 ])
 travel('Passenger','rider','rider',1.749,null,1.383,[
    [182,109.59],[213.16,109.34],[272.99,114.55],[271.3,94.61],
    [273.64,113.86],[209.62,108.5],[148.65,109.2],[152.24,116.28]
 ])
 travel('Jem','teamster','gideon',1.824,'flour',1.145,[
    [-235.58,131.67],[-206.14,125.52],[-165.51,119.04],[-127.12,116.48],
    [-172,123.25],[-210,129.9],[-259,140.14]
 ])
 travel('Kate','apprentice','kitty',1.642,'flowers',1.231,[
    [16.3,164.9],[64.85,163.01],[106.4,195.16],[118.3,214.72],
    [17,221.73],[-44.35,200.21],[-26.5,166.85]
 ])
 travel('Mrs. Haines','dealer','market',1.67,'linen',1.16,[
    [270.54,72.45],[272.44,39.82],[210.55,37.23],[211.72,68.29],
    [267,71.3],[272.6,93.56],[274,81.19]
 ])
 travel('Parishioner','yeoman','walker',1.707,null,1.28,[
    [77.2,69.69],[94.2,69.58],[94.54,108.76],[43.14,109.6],[41.1,69.29]
 ])
 travel('Peter','cart','smith',1.764,'wood',1.252,[
    [-54,9.94],[-47.5,11.1],[-42,35.62],[-87,37.24],[-105.88,34.6],[-116.1,12]
 ])
 travel('Sarah Wilson','needle','laundry',1.624,'linen',1.241,[
    [161,68.76],[156.6,69.42],[152.6,33.2],[103.68,32.41],[96.94,38.2],
    [97.52,66.88],[153,67.41],[188,67.62]
 ])
 const visiting=westWindow(joan,joan.partner)
 seed=priorSeed


 function togetherNow(g){
    const k=g.partner
    return k?.group.visible&&!k.led&&!g.led&&hypot(k.x-g.x,k.z-g.z)<3.06&&!blocked(k.x,k.z,g.x,g.z)
 }
 // Mark a personal memory at the instant of the action. A later encounter
 // on the street cannot supply a missing witness.
 function saw(index,which,r=13){
    const g=visitors[index]
    if(g?.group.visible&&dist(g.x,g.z)<r&&!blocked(x,z,g.x,g.z))journey.comments[which]=true
 }
 function address(g,pass=false){
    if(g.extra<2&&!pass&&visiting.address(g))return true
    const k=g.partner,both=k&&togetherNow(g),c=journey.comments,
          p=journey.papers,d=journey.day,s=journey.session,rain=squall.value.y>.49,
          news=id=>threads[id]?.complete&&s-threads[id].at>26
    const list=[]
    function add(...ids){if(!c[ids[0]])list.push(ids)}
    switch(g.extra){
       case 0:
       case 1:{
          const male=g===joan.partner
          if(!male&&c.pWayTrial&&d>0&&journey.jail>=5){
             add('pWayAfter','pWayStayed','pWayFine')
             if(c.helpHatch)add('pWayYesterday')
             else add('pWayDawn')
          }
          if(!male&&c.footWitness)add('pWayFoot')
          if(male&&d===1&&c.ellisSaw)add('pWayAgain')
          if(journey.jail===2){
             if(male&&!waterCup)add('pWayOwn')
             if(!male)add('pWayFresh')
          }
          if(pass)break
          if(male&&journey.jail<2&&g.x<115)add('pWayGoing')
          if(journey.jail<2&&(!male||both))add('pWayVisit','pWayWant')
          if(!male&&both&&!c.pWayWhoIn)add('pWayWhoIn','pWayStep')
          if(!male&&c.pWayWhoIn)add('pWayHome','pWaySon','pWaySon2','pWaySon3')
          if(!male)add('pWaySummer','pWaySummer2')
          if(male)add('pWayDoor')
          if(both)add('pWaySling','pWayNo','pWayKnew')
          if(both&&c.pWaySling)add('pWayPie','pWayPie2')
          break
       }
       case 2:
          if(news('bell'))add('pWayBell')
          if(pass)break
          add('pWayArm')
          if(c.pWayArm)add('pWayThat','pWayOther')
          add('pWayReason','pWayReason2')
          if(both)add('pWayBest','pWaySide')
          break
       case 3:
          if(c.stockingWitness)add('pWayMouth')
          if(pass)break
          add('pWayAunt','pWaySeat')
          add('pWayPlace','pWayMet')
          if(c.pWayPlace)add('pWayNote','pWayNote2')
          if(both&&c.pWayArm)add('pWayAcross','pWayLow')
          if(both)add('pWayBest','pWaySide')
          break
       case 4:
          if(journey.seen.fetch)add('pWayYes')
          if(c.pigTied)add('pWayPig')
          if(!pass){
             add('pWayBat','pWaySplit')
             if(!threads.forge?.complete)add('pWayShop')
          }
          break
       case 5:
          if(rain&&c.pWayWick)add('pWayRain')
          if(!pass){
             add('pWayWick','pWaySign','pWayShip')
             add('pWayGone','pWayBills')
             add('pWayCandle','pWaySoon')
          }
          break
       case 6:
          if(befriended&&inSaddle())add('pWayUp','pWayWho','pWayLuck')
          if(!pass){
             add('pWayPen')
             add('pWayBog')
          }
          break
       case 7:
          if(p?.loose&&g.x<62&&g.z>90)add('pWayRecord')
          if(news('news')&&threads.news.reported)add('pWayCrowd')
          if(!pass){
             add('pWaySteps','pWaySteps2')
             add('pWayHands')
          }
          break
       case 8:
          if(c.cupLeak)add('pWayPot')
          if(!pass){
             if(c.bayMeal)add('pWayShell')
             add('pWayEgg')
             add('pWayEat')
          }
          break
       case 9:
          if(news('forge')&&!threads.forge.waited)add('pWayHelp')
          if(!pass){
             add('pWayRidge','pWayRidge2','pWayRidge3')
             add('pWayPost')
          }
          break
       case 10:
          if(journey.brigade?.helped)add('pWaySold')
          if(news('grist'))add('pWayCrack')
          if(!pass){
             add('pWaySmoke','pWayNeighbours')
             add('pWayMill')
          }
          break
       case 11:
          if(news('sheep'))add('pWayRound')
          if(c.loopFinished)add('pWayKnit')
          if(!pass&&!threads.sheep?.complete){
             add('pWayWool');add('pWayBaa')
          }
          break
       case 12:
          if(!pass){
             add('pWayBite');add('pWayBride');add('pWayTrain');add('pWayRed')
          }
          break
       case 13:
          if(news('aisle'))add('pWayTake')
          if(rain)add('pWayWet')
          if(!pass){
             add('pWayCold')
             if(d===2)add('pWayLate')
          }
          break
       case 14:
          if(c.toyRecord>=5)add('pWayCup')
          if(news('gable'))add('pWayBarn')
          if(!pass)add('pWayCount','pWayPosts')
          break
       case 15:
          if(c.loopFinished)add('pWayFeed')
          if(news('wash'))add('pWayBlue')
          if(!pass)add('pWayMend','pWayTwo')
          break
    }
    const choice=list[0]
    if(!choice){
       if(!pass){g.greet=time;g.gaze=time+1.75}
       return !pass
    }
    if(both){k.gaze=time+4.2;k.greet=time}
    if(pass)ambientDue=time+31
    return passRemark(g,choice)
 }
 // The escort keeps to the side of the basket, falling in behind through a
 // narrow stretch. If separated by the carts, reunite by an actual road.
 function follow(g,dt){
    const a=g.leader,k=g.partner
    if(!k)return null
    if(!g.together&&(currentTalker===k||currentTalker===g)&&listening()&&togetherNow(g))return false
    if(!a){
       if(k.led)return null
       return hypot(k.x-g.x,k.z-g.z)>3.4&&hypot(k.x-g.x,k.z-g.z)<9.8?false:null
    }
    if(a.led)return null
    const distance=hypot(a.x-g.x,a.z-g.z)
    if(distance<1.511)g.meeting=null
    const angle=a.paceWay??a.yaw
    const side=a===joan&&a.next>=9&&a.next<=11?-g.side:g.side
    let u=a.x+side*cos(angle)-.195*sin(angle),v=a.z-side*sin(angle)-.195*cos(angle)
    if(!free(u,v)||blocked(a.x,a.z,u,v)){
       u=a.x-sin(angle)*1.21;v=a.z-cos(angle)*1.21
    }
    if(g===joan.partner&&a.next>=16&&a.next<=18){u=174.31;v=123.637}
    if(g.meeting){
       let [p,q]=g.meeting[0]
       if(hypot(p-g.x,q-g.z)<.21){
          g.meeting.shift()
          if(!g.meeting.length)g.meeting=null
       }else if(movePerson(g,p,q,1.622,dt))return true
       else g.meeting=null
    }
    if(g.detour||distance>4.5||distance>2.453&&blocked(g.x,g.z,u,v)){
       if(!g.nextLook||time>g.nextLook){
          const path=footPath(g.x,g.z,a.x,a.z,10327,free,1,true)
          if(path.length)g.meeting=path
          g.detour=false
          g.nextLook=time+1.964
       }
       if(g.meeting)return false
    }
    if(hypot(g.x-u,g.z-v)<.191){
       g.angle=angle
       return false
    }
    if(movePerson(g,u,v,Math.max(1.28,a.walkingSpeed)*(distance>2?1.5:1.136),dt))return true
    if(distance>1.06&&movePerson(g,a.x,a.z,1.62,dt))return true
    if(distance>1.57)g.detour=true
    return false
 }
 function far(g,dt){
    // Character animation and footstep audio remain local.
    g.away+=dt
    if(g.away<.24||g.led||g.acrossAisle)return
    amble(g,Math.min(.255,g.away))
    g.away=0
 }
 function atJail(g){
    if(g===joan.partner&&journey.day===0&&journey.jail>=4&&g.x>145&&dist(g.x,g.z)<13&&
       !journey.comments.ellisSaw&&!blocked(x,z,g.x,g.z))journey.comments.ellisSaw=true
 }
 return {visitors,couples,saw,address,follow,far,atJail,togetherNow,visiting}
})()

