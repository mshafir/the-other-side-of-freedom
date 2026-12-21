const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
 try{
   const page=await browser.newPage({viewport:{width:1266,height:750},deviceScaleFactor:2})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,400)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-700))})
   await page.goto(pathToFileURL(resolve(__dirname,'..',process.env.BUILD||'simulation.html')).href,{timeout:100000})
   await page.waitForFunction(()=>window.loaded(),null,{timeout:67000})
   for(const cfg of [{day:0,level:.216},{day:1,level:.882},{day:2,level:.1,dt:1/57}]){
      const {measures}=await page.evaluate(opt=>window.rehearseFerry(opt),cfg)
      const gaps=[],speeds=[]
      for(const [key,{max,total}]of Object.entries(measures)){
         assert(total>9000)
         if(key.startsWith('tip'))speeds.push(max)
         else if(!key.startsWith('arm'))gaps.push(max)
      }
      console.log(cfg,'Worst pole speed (m/s)',Math.max(...speeds),'Max gap (mm)',Math.max(...gaps))
      assert(gaps.length===4&&Math.max(...gaps)<5)
      assert(speeds.length===2&&Math.max(...speeds)<6)
   }
   for(const opt of [{day:0,hz:60,level:.26},{day:0,hz:120,level:.367,drop:1},{day:1,hz:75,level:.212,drop:1}]){
      const crossing=await page.evaluate(o=>window.testFerryPassengers(o),opt)
      for(const name of ['drover','alice','horse','pole1','pole-1']){
         const row=crossing[name]
         assert(row&&row.frames>opt.hz*60&&row.step.v<3&&row.y.v<.89&&row.turn.v<5.56,
          'Jump over the ramp '+name+' '+JSON.stringify(row))
         if(name==='drover')assert(row.lead.v<5&&row.raise.v<-.065&&row.back.v<-.027,'Hand lost the lead '+JSON.stringify(row))
         if(name==='alice'||name==='drover')assert(row.stride.v<12.36,'Stride discontinuity on scow '+name)
      }
      console.log('Boarding',opt,crossing.alice.frames,'frames, max rise per second',Math.max(...Object.values(crossing).map(r=>r.y.v)))
   }
   for(const hz of [24,60,120])for(const early of [false,true]){
      const tray=await page.evaluate(opts=>window.testTrayLift(opts),{hz,early})
      console.log('At the mill',hz,early,tray)
      assert(tray.done&&tray.carried>.35*hz&&tray.together>0&&Math.min(tray.left,tray.right)>.22*hz)
      assert(tray.back<-.047&&tray.elbow<.027&&tray.miss<.0001&&tray.contact<5,'Press grip '+JSON.stringify(tray))
      assert(early?tray.delay>.1&&tray.delay<3.9:tray.delay===0)
   }
   for(const hz of [24,60,120])for(const brake of [true,false]){
      const crank=await page.evaluate(opts=>window.testCrank(opts),{hz,brake})
      console.log('Final barrel',hz,brake,crank)
      assert(crank.ok&&crank.falls===Number(!brake)&&crank.gripping>hz*28&&crank.stowing>3*hz)
      assert(crank.elbow<140&&crank.wrist<34&&crank.step<.005&&crank.gap<4)
      assert(crank.jib<1&&crank.crank<14&&crank.hand<3.2&&crank.shaft<6)
   }
   for(const rate of [24,60]){
      const {measures}=await page.evaluate(dt=>window.rehearseWheel({dt,cycles:2}),1/rate)
      const palms=Object.values(measures)
      console.log(rate,'Hz',palms.length,'hands on wheelbarrows. Max gap (mm)',Math.max(...palms.map(v=>v.max)))
      assert(palms.length===12)
      for(let [k,m]of Object.entries(measures))assert(m.max<5&&m.total>rate*4,k+' on handles '+JSON.stringify(m))
   }
   const bow=await page.evaluate(()=>window.rehearseBasket())
   const worst=Math.max(...bow.map(([i,h])=>Math.abs(h)))
   console.log('Basket on forearm',bow.length,'poses, maximum distance to bow',worst,'mm')
   assert(bow.length===42&&worst<=6,'Basket slipped from the forearm '+JSON.stringify(bow))
   for(const sideStep of [false,true]){
      const {report}=await page.evaluate(side=>window.checkHems(32,side),sideStep)
      let checks=0,overlap=0
      assert(Object.keys(report).length>=12)
      for(const [id,c]of Object.entries(report)){
         assert(c.poses===128&&c.checks>0,id+' not sampled '+JSON.stringify(c))
         checks+=c.checks
         overlap=Math.max(overlap,c.front,c.back)
         assert(!c.misses,id+' foot through hem '+JSON.stringify(c))
      }
      console.log('Skirt panels',sideStep?'in four directions':'at four speeds',checks,'intersections, worst overlap (mm)',overlap)
   }
   const steps=await page.evaluate(()=>window.rehearseSteps())
   console.log('Gait',steps)
   assert(steps.models>=39&&steps.shorten<.001&&steps.stretch<.001,'Leg length changed')
   if(process.env.SKIN)await page.evaluate(()=>window.scanSurfaces('oars'))
   const oars=await page.evaluate(()=>window.rehearseOars())
   if(process.env.SKIN){
      const stats=await page.evaluate(()=>window.gpuPoseReadings())
      require('node:fs').writeFileSync(process.env.SKIN,JSON.stringify(stats))
   }
   assert.equal(Object.keys(oars).length,6)
   let cases=0
   for(const [key,a] of Object.entries(oars)){
      cases+=a.samples
      assert(a.stretch<.001&&a.gap<.25&&a.slip<.25&&a.joint<.25,key+' grip or joint error')
      assert(a.reach<12&&a.knee<0&&a.angle<59&&a.fold<135,key+' unnatural stroke '+JSON.stringify(a))
   }
   assert(cases>=8640)
   console.log('Oar contacts',cases,'worst wrist angle',Math.max(...Object.values(oars).map(v=>v.angle)))
   for(const rate of [24,60,120])for(const cargo of [false,true]){
      const {measures:m}=await page.evaluate(a=>window.rehearseSculls(a),{rate,cargo})
      for(const k of ['upper','actual'])assert(m[k].max-m[k].min<.0005,k+' changed '+JSON.stringify(m))
      assert(m.cuff.max<.035&&m.end.max<.03&&m.wrist.max<60,'Broken cuff '+JSON.stringify(m))
      assert(m.handSpeed.max<4.7&&m.elbowSpeed.max<7&&m.slide.max<.099,'Interrupted stroke '+JSON.stringify(m))
      console.log(rate,'Hz',cargo?'fouled line':'backing','max shoulder, hand and elbow speed',
         m.slide.max,m.handSpeed.max,m.elbowSpeed.max)
   }
   for(const rate of [24,60,120]){
      const h=await page.evaluate(hz=>window.checkHatch(hz),rate)
      console.log(rate,'Hz hatch',h)
      assert(h.frames>rate*10&&h.landings===5&&h.releases===5,JSON.stringify(h))
      assert(h.level<.0001&&h.closest>.003&&h.closest<.05&&h.transfer<1.3&&h.slide<1.3,'Cup missed its mark '+JSON.stringify(h))
      assert(h.world<3.35&&h.angle<6,'Cup jumped on turn '+JSON.stringify(h))
   }
   for(const rate of [24,60,120]){
      const w=await page.evaluate(hz=>window.checkWindlass(hz),rate)
      console.log(rate,'Hz dipping and returning the cup',w)
      assert(w.dipped===2&&w.palm<.1&&w.lever<.1&&w.transfer<.026&&w.settle<.001,JSON.stringify(w))
      assert(w.unload<1.38&&w.bow<1&&w.wall<2&&w.angle<61,'Clearance and grip '+JSON.stringify(w))
      assert(w.wrongNormals===0&&w.edge<2.85,'Hand did not open cleanly '+JSON.stringify(w))
   }
   for(const hz of [24,60,120]){
      const cup=await page.evaluate(rate=>window.testWalkingCup(rate),hz)
      console.log('Looking around with water',cup)
      assert(cup.smallest>.212&&cup.largest<.39&&cup.side<.082,'Hand changed sides')
      assert(cup.tilt<4&&cup.leave<.115,'Pot tilted or lagged behind')
   }
   for(const hz of [24,60,120,144])for(const dropped of [true,false]){
      const people=await page.evaluate(opts=>window.testPairedHands(...opts),[hz,dropped])
      for(const [who,{max,speed,observations}] of Object.entries(people)){
         assert(observations>hz*4&&max.gap<.2&&speed.peak<(who==='nan'?.91:3.15),who+' forearm '+JSON.stringify(people[who]))
      }
      console.log(hz,'Hz',dropped?'variable':'steady','oyster and latch grips',people.nan.observations,people.della.observations,'max gap (mm)',Math.max(people.nan.max.gap,people.della.max.gap))
   }
   const sip=await page.evaluate(()=>window.checkSip())
   console.log('Sip',sip)
   assert(sip.count===84&&sip.slip<3&&sip.error<2&&sip.span<.891,'Rim at mouth '+JSON.stringify(sip))
   for(const hz of [24,60,120]){
      const {r,poses}=await page.evaluate(rate=>window.tradeTest(rate),hz)
      let miss=0,speed=0
      for(const work of Object.values(r)){
         for(const [label,{val}]of Object.entries(work)){
            if(label.startsWith('speed'))speed=Math.max(speed,val)
            else miss=Math.max(miss,val)
         }
      }
      console.log(hz,'Hz',poses,'smith, wheelwright and cooper, worst contact gap in mm and palm speed',miss,speed)
      assert(miss<9&&speed<3.9,'Trade grips '+JSON.stringify(r))
   }
   const {m,frames}=await page.evaluate(()=>window.testDancingShoes(12))
   console.log(frames,'steps sampled across the minuet and both quick dances',m)
   for(const name of ['cilla','jasper']){
      assert(m[name+'Drift'][0]<.1&&m[name+'Speed'][0]<3.5,'Dancing shoe slipped')
      assert(m[name+'Above'][0]<2&&m[name+'Below'][0]<5,'Dancing shoe through boards')
      assert(m[name+'Wide'][0]<570&&m[name+'Narrow'][0]<-110,'Crossed or stretched legs')
   }
   assert(m.travel[0]<.93&&m.rate[0]<6,'Turn skipped a step')
   const planted=await page.evaluate(()=>window.testStandingTurns(48,true))
   const soles=Object.values(planted)
   console.log('Turning on the spot',soles.reduce((s,v)=>s+v.poses,0),'poses. Planted drift in mm',Math.max(...soles.map(v=>v.shift)))
   assert.equal(soles.length,7)
   for(const sole of soles){
      assert(sole.shift<.1&&sole.roll<.001&&sole.contacts>200,'Slipping during the turn '+JSON.stringify(sole))
      assert(sole.lift.every(n=>n>2)&&sole.poses>180&&sole.speed<4.6&&sole.angle<.85,'Pivot step '+JSON.stringify(sole))
   }
   const roads=await page.evaluate(()=>window.measureRoadContact())
   console.log('Roads',roads)
   for(const r of [roads.walking,roads.running]){
      assert(r.road>2300&&r.down>.51*r.road&&r.deep<.039,'Contact with the sloping ground')
      assert(r.slip/r.down<.026&&r.skid/r.down<.012,'Sliding on the road '+JSON.stringify(r))
   }
   for(const hz of [24,60,120]){
      const {readings:r,where,done}=await page.evaluate(rate=>window.liftLinen(rate,rate===60),hz)
      console.log(hz,'Hz laundry. Palm and hem contact',r)
      assert(done===7&&r.total>hz*24,'Did not fold all three sheets')
      assert(r.hem<11&&r.aim<3&&r.speed<2.16,'Martha missed the hem '+JSON.stringify({r,where}))
   }
   for(const o of [{hz:24},{hz:60},{hz:120,short:true,still:true},{hz:60,drop:true}]){
      const {data:d,which,where,done,stowed,frames,count,submerged}=await page.evaluate(opt=>window.tryWorkingSail(opt),o)
      assert(done&&stowed&&count===(o.short?2:3)&&submerged===count,'Incomplete trial or detached hands at the wharf')
      const failed=()=>JSON.stringify({d,which,where})
      assert(d.shroud<1.6&&d.hoop<.003&&d.rim<-.2,'Hand or pail missed '+failed())
      assert(d.gaze<2.2&&d.dolly<2.25,'Camera jumped '+failed())
      for(let i=0;i<2;i++){
         assert(d['span'+i]<.71&&d['speed'+i]<4.21&&d['turn'+i]<8.71,'Sudden reach '+failed())
         assert(!d['exposed'+i]&&d['wrist'+i]<60,'Wrist or sleeve seam '+failed())
      }
      console.log('Trial boat',o,frames,'poses,',count,'scoops. Longest reach in cm',Math.ceil(100*Math.max(d.span0,d.span1)))
   }
   let count=0,covered=0,span=0,reach=0
   for(const o of [{},{side:true},{far:1},{far:2},{far:3},{far:4},{busy:true},{still:true},{side:true,busy:true},
                    {side:true,far:1,busy:true,hz:24},{hz:120,drop:true},{glance:true},{glance:true,busy:true,side:true},{glance:true,far:2}]){
      const {data:d,when:t,n,total,step}=await page.evaluate(opt=>window.tryLocker(opt),o)
      const message=()=>JSON.stringify({o,d,t,n,total,step})
      assert(step===2&&total>90&&n>64,'Missed bread box '+message())
      assert(d.brass<.0002&&d.lidReach<.68&&d.sackReach<.586,'Beyond reach '+message())
      assert(d.clip===0&&d.lidRim===0&&d.sackRim===0,'Cloth, wood or sleeve '+message())
      assert(d.lidTurn<9.2&&d.sackTurn<7.1&&d.sackView<3.23&&d.sackBody<2.91,'Arm or camera jump '+message())
      reach=Math.max(reach,d.sackReach)
      span=Math.max(span,d.sackSleeve)
      count+=n;covered+=total
   }
   console.log('Bread box',covered,'frames,',count,'hand poses. Reach',reach,'drape',span)
   for(const o of [{hz:24},{hz:60},{hz:120},{hz:60,drop:true}]){
      const r=await page.evaluate(options=>window.tryTheHail(options),o)
      const {max:m}=r
      const msg=()=>JSON.stringify({o,r})
      assert(r.fullRest&&r.open&&m.curl===0,'Rest, hail and offer the cup '+msg())
      assert(m.pieces===6&&m.wrongNormals===0&&m.edge<2.05,'Palm or nail deformation '+msg())
      assert(r.elbowSpeed<1.31&&r.flex<134&&r.speed<1.89,'Hailing gesture '+msg())
      assert(r.bend<56&&m.rate<5.6&&m.finger<2.27,'Twisted hand '+msg())
      assert(m.inside<.00141&&m.handle<=0&&m.plane<-.004,'Through the cup or table '+msg())
      assert(m.gap<.0015&&r.contact>o.hz*.8,'Hand off the cup '+msg())
      console.log('Hail & slide',o,r.contact,'samples with mug in motion, elbow speed',r.elbowSpeed)
   }
   let bucketFrames=0,bucketHands=0,maxReach=0
   const throws=[
      {lean:-.42},{lean:-.127,knee:true},{lean:-.98},{lean:.472},{lean:.048,pull:0},
      {lean:-.27,reach:.628},{lean:-.175,reach:-.71},{lean:-1.21,reach:-1.122,knee:true},
      {early:true,lean:.265},{hz:24,lean:-.314,knee:true},{hz:120,lean:-.012,drop:true},
      ...['take','give','lift','leave'].map(breakOff=>({lean:-.2,breakOff}))
   ]
   for(const o of throws){
      const r=await page.evaluate(options=>window.tryBucket(options),o)
      const msg=()=>JSON.stringify({o,r})
      const {declined,returned,kept,frames,n,data:d}=r
      assert(o.breakOff==='take'?declined:['lift','give'].includes(o.breakOff)?kept:returned,'Wrong owner of the pail '+msg())
      if(returned){
         assert(d.relayGap<3&&d.relayClose<-.26&&d.relayFlex<139&&d.relayElbow<3.45,'Hannah at the end of the line '+msg())
      }
      if(!o.breakOff){
         assert(d.lip<.0002&&d.miss<.0002&&d.base<-.288,'Contact at the lip or bail '+msg())
         assert(d.castSpeed0>1.05&&d.takeSpeed1>1.8&&n>frames,'Missed a movement '+msg())
      }
      for(const [k,v] of Object.entries(d)){
         if(k.includes('Span'))maxReach=Math.max(maxReach,v)
         if(k.includes('Speed'))assert(v<4.2,'Sudden hand movement '+msg())
         if(k.includes('Turn'))assert(v<8.53,'Reversed grip '+msg())
         if(k.startsWith('rim'))assert(!v,'Shirt edge '+msg())
         if(k.startsWith('angle'))assert(v<60,'Wrist '+msg())
      }
      bucketFrames+=frames;bucketHands+=n
   }
   assert(maxReach>0&&maxReach<.69,'Arm overextended at the well '+maxReach)
   console.log(throws.length,'bucket exchanges,',bucketFrames,'frames,',bucketHands,'hand poses. Reach',maxReach)
   const castOff=[
      {},{hz:24},{hz:120,still:true},{miss:true},{hz:120,miss:true,drop:true},
      {peek:1.377},{peek:-1.1,hz:45,drop:true,miss:true},{hz:24,peek:.651,miss:true,duck:true},
      {hz:30,step:8,u:-.489,v:1.62},{hz:120,duck:true,u:-.448,v:.788},
      {hz:60,u:-.51,v:2.264},{hz:60,u:-.116,v:1.329,peek:1.159},{hz:60,u:-.731,v:.29,miss:true}
   ]
   let onDeck=0,castsMade=0,reaches=0,far=0
   for(const opt of castOff){
      const {landed,wet,throws,poses,frames,measurements:r,when}=
         await page.evaluate(o=>window.tryWhalerLine(o),opt)
      const info=()=>JSON.stringify({opt,landed,wet,throws,r,when})
      assert(landed&&wet===!!opt.miss&&throws===(wet?2:1),'No line to whaleboat '+info())
      assert(r.hold<.0004&&r.catch<.0004&&r.fast<.0004,'Hand lost the coil '+info())
      assert(r.rim===0&&r.drape<.084&&r.reach<.701,'Sleeve on deck '+info())
      assert(r.spin<6&&r.coil<12.9&&r.speed<4.91&&r.wrist<12&&r.elbow<2.3,'Abrupt throw '+info())
      assert(poses>52&&poses<frames&&r.lean<2.91,'Deck movement '+info())
      onDeck+=frames;reaches+=poses;castsMade+=throws;far=Math.max(far,r.reach)
   }
   console.log(castsMade,'casts from the pilot boat,',onDeck,'frames,',reaches,'hand poses. Reach',far)
   const casts=[{},{miss:true},{hz:24},{hz:120},{hz:60,drop:true},
      {hz:120,miss:true,still:true},{hz:24,late:true},
      {hz:45,miss:true,look:1.141},{hz:30,miss:true,look:-1.198,drop:true},{glance:true},{glance:true,miss:true,hz:90}]
   let moorFrames=0,moorHands=0,furthest=0
   for(const o of casts){
      const {ready,data:d,when,count,total}=await page.evaluate(opt=>window.tryTheLine(opt),o)
      const msg=()=>JSON.stringify({o,d,when,count,total})
      assert(ready&&count>46&&count<total,'Handline stalled '+msg())
      assert(d.seam<.0004&&d.ropeInHand<.0004&&(o.miss||d.caught<.0004),'Missed the bight '+msg())
      assert(d.palmTurn<5.1&&d.castLoop<6.64&&d.castSpin<10,'Line snapped '+msg())
      for(const k of ['lift','cast']){
         furthest=Math.max(furthest,d[k+'Reach'])
         assert(!d[k+'Rim']&&d[k+'Sleeve']<.045&&d[k+'Reach']<.694,'Arm at landing '+msg())
         assert(d[k+'Speed']<3.481&&d[k+'Turn']<8.641&&d[k+'Lean']<1.7,'Sharp movement '+msg())
      }
      moorFrames+=total;moorHands+=count
   }
   console.log(casts.length,'casts to the officer,',moorFrames,'frames,',moorHands,'hand poses. Reach',furthest)
   const approaches=[{}, {hz:24}, {hz:120}, {hz:60,drop:true}, {still:true,hz:30},
      {u:217.67,v:-24.662,heading:1.204}, {u:205.66,v:-23.52,heading:-.937},
      {u:212.03,v:-19.42,heading:.091}, {u:211.313,v:-20.48,heading:-.361,fast:true},
      {hz:90,u:209.94,v:-20.6,heading:.84}, {hz:24,drop:true,u:216.69,v:-21.04,heading:.459}]
   let hookFrames=0,hookHands=0,hookReach=0,contacts=0
   for(const approach of approaches){
      const {distances:d,when,count,hands,planted,released,done}=await page.evaluate(o=>window.tryTheHook(o),approach)
      const msg=()=>JSON.stringify({approach,d,when,count,hands,planted,released,done})
      assert(released&&done&&planted>1&&count>10&&hands>count,'Could not make fast '+msg())
      assert(d.extension===0&&d.iron<.0003&&d.bight<.0004&&d.moored<.0004,'Loop left the hook or post '+msg())
      assert(d.handOnShaft<.0004&&!d.offEnd&&d.shaftTurn<2&&d.ironSpeed<5,'Boat hook alignment '+msg())
      for(const k of ['oar','hook']){
         hookReach=Math.max(hookReach,d[k+'Reach'])
         assert(d[k+'Fold']<60&&d[k+'Reach']<.698&&!d[k+'Rim']&&d[k+'Sleeve']<.015,'Arm at wharf '+msg())
         assert(d[k+'Speed']<3.7&&d[k+'Turn']<8.5,'Sudden move at wharf '+msg())
      }
      hookFrames+=count;hookHands+=hands;contacts+=planted
   }
   console.log(approaches.length,'approaches to the pier,',hookFrames,'frames,',hookHands,'hand poses. Reach',hookReach,'on the post',contacts)
   const shutters=[{}, {iron:0}, {iron:1,hz:24}, {iron:0,hz:120}, {turn:.558,drop:true},
      {iron:0,still:true,hz:30}, {iron:2,still:true,hz:120},
      {watch:true,iron:0}, {watch:true,iron:2,hz:24}, {watch:true,iron:1,hz:120,drop:true}]
   let cotFrames=0,cotHands=0,cotSpan=0
   for(const o of shutters){
      const {ok,free,distances:d,when,count,hands,tool,pressed,started,was}=await page.evaluate(o=>window.tryTheCatch(o),o)
      const msg=()=>JSON.stringify({o,ok,free,d,when,count,hands,tool,pressed,started,was})
      assert(ok&&free&&count>60&&hands>65,'Hands at shutter '+msg())
      if(o.watch)assert(d.down<0&&d.lampSpeed<2.5&&!tool,'Candlestick hit the pillow '+msg())
      else if(o.iron===0)assert(!tool&&started&&was&&pressed>=10,'Hinge was nailed shut '+msg())
      else assert(tool>=20&&d.grip<.0005&&!d.intersect,'Loose hammer or hand in way '+msg())
      for(const [k,value] of Object.entries(d)){
         if(k.endsWith('Edge'))assert(!value,'Opened shirt seam '+msg())
         if(k.endsWith('Reach'))cotSpan=Math.max(cotSpan,value)
         if(k.endsWith('Speed'))assert(value<3.92,'Sharp turn at shutter '+msg())
         if(k.endsWith('Fold'))assert(value<60,'Wrist at shutter '+msg())
      }
      cotFrames+=count;cotHands+=hands
   }
   assert(cotSpan>.5&&cotSpan<.706,'Shoulder to wrist at shutter '+cotSpan)
   console.log(shutters.length,'shutter or candle tests,',cotFrames,'frames,',cotHands,'hand poses. Reach',cotSpan)
   const climbs=[{}, {hz:24,turn:-.59}, {hz:120,drop:true}, {hz:30,still:true,back:true},
      {back:true,turn:.847,hz:60,drop:true}, {hz:45,turn:-.891,back:true},
      {turn:.94,tilt:-.95,back:true}, {turn:-.94,tilt:1.19}, {turn:.88,tilt:1.157,drop:true}]
   let holds=0,climbing=0,whileTurning=0,maxStile=0
   for(const o of climbs){
      const {distances:d,when,done,count,hands,plant,missing,together,station,stopped,backwards,released}=
         await page.evaluate(o=>window.tryTheStiles(o),o)
      const msg=()=>JSON.stringify({o,d,when,plant,missing,together,stopped,backwards,done,released})
      assert(done&&released&&count>=70&&hands>count&&(!o.back||stopped>0&&backwards>5),'Incomplete climb '+msg())
      assert(!missing&&together>1&&plant===station&&plant>40,'Both hands lost the ladder '+msg())
      assert(d.reach<.635&&d.fold<60&&d.drape<.199&&!d.edge,'Arm when turning '+msg())
      assert(d.speed<4&&d.turn<2,'Snapped to a rung '+msg())
      holds+=plant;climbing+=hands;maxStile=Math.max(maxStile,d.reach)
      if(o.turn)whileTurning+=hands
   }
   console.log(climbs.length,'climbs,',climbing,'hand poses,',whileTurning,'with head turns,',holds,'supported frames, reach',maxStile)
   let touchFrames=0,largestGap=0,press=0,leastArea=Infinity
   for(const o of [{},{turn:1.41,hz:24},{hz:120,turn:-1.141,drop:true}]){
      const {distances:d,when,steady,together}=await page.evaluate(o=>window.seatContact(o),o)
      const msg=()=>JSON.stringify({o,d,when,steady,together})
      assert(d.reach<.58&&d.wrist<60&&!d.edge&&d.hostSpeed<1,'Placing the wrist on the table '+msg())
      assert(d.join<.00025&&d.flex<55&&d.rest<33&&d.guestSpeed<1.5&&d.spin<5,'Turn of the bare wrist '+msg())
      assert(d.BostonInTable<1&&d.VioletInTable<1&&d.cuff<0,'Hand through sleeve or table '+msg())
      assert(steady>20&&steady===together&&d.overlap<1.6&&d.gap<1&&-d.leastArea>75,'Fingers lost contact '+msg())
      touchFrames+=together
      largestGap=Math.max(largestGap,d.gap);press=Math.max(press,d.overlap);leastArea=Math.min(leastArea,-d.leastArea)
   }
   console.log(touchFrames,'samples on the bench. Gap',largestGap,'mm, pressure',press,'mm, contact area within 2mm',leastArea,'mm²')
   const dips=[{}, {hz:24,up:.974}, {hz:120,up:-1.017,drop:true}, {still:true,hz:30,early:true},
      {still:true,hz:120,back:true}, {hz:30,release:true,turn:.69}, {hz:60,early:true,turn:-.53}, {airOut:true,hz:60},
      {airOut:true,up:.525,hz:24,drop:true}, {airOut:true,still:true,hz:120},
      {w:3.25,angle:-1.57,hz:45}, {w:0,step:true,hz:30,back:true}]
   let under=0,pressed=0
   for(const o of dips){
      const {hands,held,drain,on,open,clear,distances:d,when}=await page.evaluate(o=>window.tryThePole(o),o)
      const msg=()=>JSON.stringify({o,hands,held,drain,on,open,clear,d,when})
      assert(clear&&open&&hands>60&&(!o.airOut||drain>0),'Could not come up '+msg())
      assert((o.release||on)&&d.leftExit<-.28&&d.leftEntry<-.28,'Hand left the screen too soon '+msg())
      assert(!d.edge&&d.sleeve<.19&&d.wrist<60&&d.reach<.736,'Sleeves in the river '+msg())
      assert(d.turn<12.6&&d.swing<9&&d.speed<4.45&&d.free<4.8,'Hand jumped '+msg())
      if(held)assert(d.gap<.0005,'Palm lost its place on the stick '+msg())
      under+=hands;pressed+=held
   }
   assert(pressed>1300)
   console.log(dips.length,'dives,',under,'hand poses,',pressed,'with both hands planted')
   let workHands=0,seated=0
   for(const o of [{hz:24},{hz:30},{hz:60,rapid:true},{hz:120,rapid:true,skip:true}]){
      const {counts:c,distances:d,when}=await page.evaluate(o=>window.workMoves(o),o)
      const msg=()=>JSON.stringify({o,c,d,when})
      assert(!d.edge&&d.wrist<60,'Cuffs at work '+msg())
      assert(c.waiting>0&&c.borne===8&&d.orders>=(o.rapid?4:3),'Lost bread '+msg())
      assert(c.knead&&c.fold&&c.inner&&c.outer&&c.player&&c.teacher,'Missing hand '+msg())
      assert(d.ovenSpeed<3.92&&d.pressSpeed<4.97&&d.bellSpeed<4.11&&d.cupSpeed<2.13,
          'Jump in the middle of a task '+msg())
      assert(d.closePress<.923&&d.cupTurnError<.01,'Hands crossed or handle slipped '+msg())
      for(const key of ['oven','press','bell','cup']){
         assert(c[key]>64&&d[key+'Gap']<.1&&d[key+'Turn']<589,'Lost grip on '+key+' '+msg())
         workHands+=c[key]
      }
      workHands+=c.knead+c.fold
      seated+=c.inner+c.outer+c.player+c.teacher+c.oven+c.cup
   }
   console.log('Peel, press, bells and mug',workHands,'hand poses,',seated,'grips on moving tools')
   const pickups=[
      {hz:24},
      {u:7.83,v:4.76,hz:30,duck:true},
      {u:6.66,v:5.69,hz:60,aim:7.44},
      {u:10.631,v:4.284,hz:120,drop:true,aim:9.57},
      {u:9.07,v:2.48,hz:30},
      {u:8.36,v:3.76,hz:45},
      {cancel:true},
      {u:7.99,v:7.316,hz:30,still:true},
      {u:10.33,v:1.248,hz:24,duck:true,drop:true},
      {u:8.69,v:4.083,hz:60,aim:9.05},
      {u:5.92,v:4.32,still:true}
   ]
   let bankPoses=0
   for(const o of pickups){
      const r=await page.evaluate(o=>window.takeTheBranch(o),o)
      const d=r.distances,msg=()=>JSON.stringify({o,r})
      assert(r.begin&&r.done===!o.cancel&&r.closed===+!o.cancel,'Pick up or cancel '+msg())
      if(o.cancel)continue
      assert(r.hands>22&&d.position<1&&d.turn<1,'Wood moved between copies '+msg())
      assert(!d.edge&&d.wrist<60&&d.span<.685&&d.speed<3.812,'Bank reach '+msg())
      assert(d.eye<3.6&&d.look<3.86&&d.spin<5.72&&d.shift<6.21,'Turn or lift '+msg())
      bankPoses+=r.hands
   }
   const handles=[
      {hz:24},
      {hz:60,high:true},
      {hz:120,high:true,drop:true},
      {hz:30,jam:true},
      {u:6.44,v:58.534,hz:24},
      {u:6.15,v:57.19,duck:true,high:true,hz:60},
      {u:5.34,v:57.75,hz:30},
      {u:6.91,v:57.26,high:true,still:true},
      {u:6.24,v:58.366,hz:30,high:true,still:true,duck:true}
   ]
   for(const o of handles){
      const r=await page.evaluate(o=>window.tryTheHandle(o),o)
      const d=r.distances,msg=()=>JSON.stringify({o,r})
      assert(r.stuck===!!o.jam&&r.open===!o.jam&&r.slot===!(o.high||o.jam),'Shed latch '+msg())
      assert(r.fov===68&&r.full>4&&d.crop<.85&&d.gap<.35,'Handle or hook out of sight '+msg())
      assert(!d.edge&&d.wrist<60&&d.span<.769&&d.speed<4.81&&d.swing<3.67,'Turning at the shed '+msg())
      bankPoses+=r.hands
   }
   console.log(pickups.length,'visits to the split tree,',handles.length,'pulls at shed,',bankPoses,'hand poses')
   for(const hz of [24,60,120]){
      const r=await page.evaluate(n=>window.diceGrips(n),hz)
      console.log(hz,'Hz at the Crown',r)
      const describe=()=>JSON.stringify({hz,r})
      assert(r.casts===10&&r.barlow>35&&r.king>35,'Did not sample both hands '+describe())
      assert(r.peak<2.3&&r.launch<1.34&&r.spin<81,'Jump at release '+describe())
      assert(r.reach<2&&r.gap<5&&r.overlap<5&&r.board<1&&r.frame<2,'Lost contact at the tray '+describe())
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
