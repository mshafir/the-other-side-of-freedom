// File-only end-to-end tests. Run 'npm test' or 'npm test -- --all'.
// No server, paid services, game save or online assets are needed.
const {chromium}=require('playwright')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const assert=require('node:assert/strict')

const {short,brisk,watch,full,direct}=require('./playthroughs.cjs')
const events='touchSet contactDown contactUp keySet contactDown contactUp'
const runs={
  events,
  streetExchange:'streetExchange',
  clipping:'newsBefore',
  bundle:'droppedPlanks',
  leaving:'leavingFire',
  captain:'newsAfter',
  folded:'clippingSmall',
  crank:'crank',
  windlass:'windlass',
  hookMouse:'hookMouse',
  onTheStones:'findHook',
  countTheRays:'fifteen',
  controls:'controls',
  padOars:'controlsOars',
  padTape:'pilot jail padTape',
  controllerMenu:'padMenu',
  visits:'visits',
  papers:'papers',
  publican:'ciderDay ciderNight ciderHand ciderOne',
  stock:'pilot jail dryGoods scales inJuly',
  witness:'pilot jail together',
  stack:'pilot jail lastStack',
  fronts:'pilot jail windows newDoors',
  filings:'pilot jail chips hoop',
  groom:'pilot jail dandy',
  dogs:'hounds chipLoop',
  squall:'rainWalk',stoneYard:'wheelMarks',stone:'stoneWalk',chest:'stoneChest',glassHands:'glassHands',glass:'mirrorAtDoor',case:'openCase',losses:'lossList',silver:'foundFirst',sill:'stool',teatime:'teaGuest',
  peek:'plantFeet',rollCall:'passList',through:'quickPass',relief:'youngerGuard',changeOfPlan:'droppedPaper',tread:'stepRecord',claw:'pryTravel',clock:'watchMarks',
  pan:'catchRain',
  garden:'stalks',
  overJoists:'overJoists',plankSaving:'plankSaving',openLadder:'openLadder',drawPlank:'drawPlank',
  ironboth:'ironboth',ironone:'ironone',ironwhole:'ironwhole',ironedge:'ironedge',ironbreak:'ironbreak',
  cedarTick:'cedarTick',ironTick:'ironTick',atSupper:'atSupper',beatHands:'beatHands',twoTunes:'twoTunes',rant:'rant',hearAgain:'hearAgain',
  washing:'greenSky',
  raining:'downpour',
  folding:'underCover',
  helping:'helpWash',
  linen:'greenBleach',
  screen:'porchLine',
  flowers:'blooms',
  snip:'thimble',
  palm:'tryPalm',
  laundry:'pilot jail wash',wicker:'lidHands',
  factor:'pilot jail buyer',
  fieldHands:'pilot jail tryLoop threeDoors',
  cord:'frontKnot',
  shortCord:'frontKnot',
  rose:'pilot chips',
  tape:'pilot jail visitTape tapeDown tapePull tapeUp',
  narrow:'pilot jail visitTape tapeCheck',
  copies:'copies',
  pinsLeft:'pilot seeColumn pinRed bothRings shiftHand liftTail afterMarch',
  pinsRight:'pilot seeColumn pinRight liftTail afterMarch',
  passBy:'pilot seeColumn letPass afterMarch',
  sailcloth:'ripped',
  oysters:'coldBay shells cork',
  throws:'stones handful',
  scowAgain:'atShoalEarly',
  needle:'pilot jail thread',
  yards:'courts',
  pen:'netMeal',
  penOnFoot:'fromRoad',
  herdOnFoot:'fromFerry',
  herd:'netDrive',
  loose:'netLoose',
  wool:'wool',
  dropWool:'dropWool',
  chair:'loopChair',
  unmet:'unmet',
  sheepdog:'pilot jail sheep socks',
  flockRail:'pilot jail flockRail',
  cupAndBall:'bilbo',
  cupsAtHome:'cups',
  dish:'dish',
  toTheHogYard:'clue',
  fromTheHogYard:'bed',
  unspoken:'interruptedDoor',
  controllerDoors:'padDoors',
  ironwork:'notch nailWarning',
  bread:'shareLoaf wholeLoaf',
  cups:'showCup anotherSip cupWaiting showTwice skipGuard leaveGuard',
  brisk,
  direct,
  crown:brisk.replace('lowGate kitchen warehouse','kitchen crownLane'),
  short,
  watch,
  objections:'earlyTalk',
  onWatch:'twoLights',
  headland:'oneLight',
  offing:'watchSail',
  passWatch:'lowerGlass',
  otherBearing:'missLights',
  dusk:'earlyLight',
  morning:'morningSight',
  binder:'withLoupe',
  memories:'bothMeals',
  justOne:'oneMemory',
  quiet:'leaveIt',
  full,
  horse:'ride '+full,
  briskHorse:'ride flow '+full.replace('tail village','lowGate kitchen warehouse'),
  pole:'pole underPad',
  roller:'controlFall burst',
  onSkids:'loading',
  skidsPad:'padFall',
  skidsMouse:'mouseFall',
  barrows:'wheels fairway',
  clear:'clearing',
  eaves:'wheelTalk',
  crossings:'roadStops roadMiles ruts',
  passDrays:'skirt',
  onFoot:'joan',
  goingAlong:'ellis',
  leftBehind:'leaveJoan',
  family:'westTalk',
  atTheRail:'westWait',
  twoOffers:'eight',
  leftPaper:'eightLater',
  thirdLeaf:'eightPad',
  firstGust:'caughtByHand',
  theMarket:'wordAtMarket',
  awayFromStall:'passFenn',alongMarket:'justAway',
  bargains:'fromStreet',sendItBack:'tossToFenn',catchFenn:'intercept',
  plant:'dipSet dipHeld dipEnd',
  breath:'tidePeg breathless refind',
  ford:'holdAll handsOnly',
  running:'groundRun',
  fingers:'nineDown nineRelease',
  peel:'peelDown peelOut',
  hogshead:'hogshead hogsheadOffer',hogsheadTap:'hogsheadTap hogsheadBack',oakRush:'hogsheadRush',thinOak:'hogsheadTap hogsheadBack',
  boxRule:'boxRule',impression:'impression',pinRush:'pinRush',tallRule:'impression',
  cleanSeed:'cleanSeed',noCatch:'noCatch',strawAgain:'strawAgain',seedPointer:'seedPointer',
  corners:'layDown',thinLinen:'layDown',
  casting:'counterHands',coins:'throwingCounters',thinCasting:'counterHands',pitch:'pitch',piece:'piece',
  dry:'dryCounter dryReturn',
  parish:'sexton',
  ceramics:'pilot jail clay',
  mesh:'wetHemp floatOver',
  grinding:'pilot jail grain',orchard:'pilot jail apple',basket:'sortApples',benchExit:'clearBenches',markBee:'lineMark',keepBee:'lineStay',narrowHive:'lineMark',firstPress:'firstPress',narrowPress:'firstPress',takeHook:'takeHook',keepHook:'keepHook',stoneFloor:'stoneFloor',tallHopper:'stoneFloor',lostFeed:'lostFeed',packing:'brothers',loadDrag:'loadDrag',boatClear:'oarClear toggle',stowed:'pilot jail cargo',
  lineTest:'laying', stitchTest:'pilot jail sail',
  pickled:'pickled',corked:'corked',
  felloes:'pilot jail rim',
  kerf:'partway',
  jugs:'pint measures',
  chart:'printTrail pages'
}
const options=process.argv.slice(2)
async function test(browser,name){
 const p=await browser.newPage({viewport:(name==='narrow'||name==='tallRule'||name==='thinOak'||name==='tallHopper'||name==='strawAgain'||name==='thinLinen'||name==='thinCasting'||name==='narrowPress'||name==='narrowHive'||name==='keepHook'||name==='shortCord'||name==='folded')?{width:431,height:788}:{width:910,height:530}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message.slice(0,490)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,530))})
 let mapped=0,reply='',tape
 const valid=()=>{if(errors.length)throw Error(errors[0])}
 try{
   await p.goto(pathToFileURL(join(__dirname,options.includes('--existing')&&process.env.BUILD||'simulation.html')).href,{timeout:120000})
   valid()
   await p.waitForFunction(()=>window.loaded(),null,{timeout:60000})
   if(name==='events'){
     const audit=await p.evaluate(()=>window.audit())
     assert.deepEqual(audit.blocked,[])
     assert.deepEqual(await p.evaluate(()=>window.doorTrials()),[])
     assert(audit.buildings>=145&&audit.area>145000,'Town footprint changed')
     assert(audit.storyPath.every(Boolean),'Path blocked for the rounds')
     console.log('Reachable mainland grid points',audit.area,'buildings',audit.buildings)
   }
   if(name==='copies'){
      await require('./take-along.cjs')(p)
      valid()
      console.log('Passed saved copies')
      return
   }
   if(['full','horse','briskHorse','watch','short','brisk','direct','crown','pinsLeft','pinsRight','passBy'].includes(name)){
      await p.evaluate(()=>window.testCopies=true)
   }
   const inputs=runs[name]||name
   for(const id of inputs.split(/\s+/)){
     const result=await p.evaluate(t=>window.simulate(t),id)
     valid()
     mapped=result.total
     if(id==='pint'){
       const watch=t=>p.evaluate(t=>window.wetMove(t),t)
       const at=result.at
       await p.mouse.move(...at.lift0)
       await p.mouse.down()
       assert((await watch(.29)).held)
       await p.mouse.move(62,22,{steps:5})
       await watch(.18)
       await p.mouse.up()
       assert.deepEqual((await watch(.24)).levels,[8,0,0])
       await p.mouse.move(...at.lift0)
       await p.mouse.down()
       assert((await watch(.291)).held)
       await p.mouse.move(...at.pour1,{steps:8})
       await watch(.274)
       await p.mouse.up()
       assert.deepEqual((await watch(1.931)).levels,[3,5,0])
     }else if(id==='dryCounter'){
       const watch=t=>p.evaluate(t=>window.dryMove(t),t)
       let state=result
       const move=async (from,to)=>{
          await p.mouse.move(...state.at[from])
          await p.mouse.down()
          assert((await watch(.12)).held,'Lift '+from)
          await p.mouse.move(...state.at[to],{steps:6})
          await watch(.251)
          await p.mouse.up()
          state=await watch(.462)
          assert(!state.held,'Drop '+from+' on '+to+': '+JSON.stringify(state.sides))
       }
       await move('w0','pan-1')
       assert.equal(state.sides[0],-1)
       await move('w1','pan1')
       assert.equal(state.sides[1],1)
       await move('w1','w2')
       assert.equal(state.sides[1],0)
       await move('w2','pan1')
       await p.mouse.click(...state.at.pull)
       state=await watch(.761)
       assert.equal(state.result,-1)
       assert.deepEqual(state.candidates,[0])
       await move('w0','case')
       assert.equal(state.count,6)
     }else if(id==='peelDown'){
       const watch=t=>p.evaluate(t=>window.peelMove(t),t)
       const move=async (key,t=.25)=>{
         await p.mouse.move(...result[key],{steps:7})
         return watch(t)
       }
       await move('bowl')
       await p.mouse.down()
       assert((await watch(.303)).grip,'bowl')
       assert((await move('left')).what.includes('once more'),'first fold')
       assert((await move('right')).what.includes('Choose a stone'),'second fold')
       await move('oven')
       await move('out')
       await p.mouse.up()
       assert((await watch(.133)).what.includes('Choose a stone'),'no loss off board')
       await move('board')
       await p.mouse.down()
       await watch(.154)
       await move('oven')
       await p.mouse.up()
       const baked=await watch(7.923)
       assert(!baked.grip&&baked.what.includes('Lift dough'),'released paddle')
       await p.mouse.click(...result.oven)
       assert.equal((await watch(.564)).baked,1)
     }else if(id==='nineDown'){
       const watch=t=>p.evaluate(t=>window.nineMove(t),t)
       async function drag(u,v){
         await p.mouse.move(...u)
         await p.mouse.down()
         assert((await watch(.28)).grip,'hand takes a man')
         await p.mouse.move(...v,{steps:4})
         await watch(.25)
         await p.mouse.up()
         return watch(.972)
       }
       let state=await drag(result.rail,result.end)
       assert(state.ask&&state.men[2]===1,'mill from reserve')
       await p.mouse.click(...state.remove)
       state=await watch(1.124)
       assert.equal(state.stage,2)
       state=await drag(state.start,state.end)
       assert(state.ask&&!state.grip&&state.men[2]===1&&!state.men[3],'mill from slide')
     }else if(id==='hounds'){
       const pass=t=>p.evaluate(t=>window.chipWatch(t),t)
       await p.mouse.click(455,265)
       let result=await pass(.944)
       assert(result.feints===1&&result.go===0,'Short click')
       await p.mouse.down()
       result=await pass(.795)
       assert(result.power>.78,'Holding the throw')
       await p.mouse.up()
       result=await pass(1.29)
       assert(result.go===1&&result.at>2.1&&!result.home,'Dog away')
       result=await pass(10.61)
       assert(result.part==='wait'&&result.home,'Brought it back')
       await p.keyboard.press('e')
       result=await pass(2.31)
       assert(result.part==='aim','Take it')
     }else if(id==='frontKnot'){
       const [loop,end]=await p.evaluate(()=>window.knotSpots())
       for(const [i,part] of [loop,end].entries()){
          await p.mouse.move(...part)
          await p.mouse.down()
          let test=await p.evaluate(()=>window.knotTick(.183))
          assert(test[1],'Mouse grip '+part)
          await p.mouse.move(part[0],i?45:part[1]+47,{steps:7})
          test=await p.evaluate(()=>window.knotTick(.66))
          if(!i)assert(test[2]&&!test[0],'Pulling the loop should seat the binding')
          await p.mouse.up()
          test=await p.evaluate(()=>window.knotTick(2.2))
          if(i)assert(test[0]&&!test[3],'The end should come free')
       }
     }else if(id==='visitTape'&&name==='narrow'){
        for(let mode of [0,1]){
          const move=await p.evaluate(mode=>window.tapeArrow(mode),mode)
          for(let [delta,a,b]of [[move.x,'a','d'],[move.y,'s','w']]){
             const code=delta<0?a:b
             await p.keyboard.down(code)
             await p.evaluate(t=>window.tapePass(t),Math.abs(delta))
             await p.keyboard.up(code)
          }
          await p.keyboard.press('e')
          await p.evaluate(()=>window.tapePass(.36))
        }
        const overlap=await p.evaluate(()=>[false,true].map(big=>{
           document.body.classList.toggle('bigText',big)
           const sub=document.querySelector('#sub').getBoundingClientRect()
           const back=document.querySelector('#back').getBoundingClientRect()
           return sub.bottom>back.top&&sub.right>back.left
        }))
        assert.deepEqual(overlap,[false,false])
     }else if(id==='dipSet'){
        await p.mouse.move(460,230)
        await p.mouse.down()
     }else if(id==='dipHeld'){
        await p.mouse.up()
     }else if(id==='visitTape'){
        tape=result.aim
        await p.mouse.move(...result.pin)
        await p.mouse.down()
     }else if(id==='tapeDown'){
        await p.mouse.move(...tape,{steps:4})
     }else if(id==='tapePull'){
        await p.mouse.up()
     }else if(id==='touchSet'){
        await p.mouse.move(455,265)
        await p.mouse.down()
        // Click and drag mode waits for a steady grip before using a prop.
        await p.waitForFunction(()=>window.pointerScene(0).held,null,{timeout:2900})
        reply='tideFirst'
     }else if(id==='keySet'){
        await p.keyboard.down('e')
        reply='tideThird'
     }else if(id==='contactDown'){
        assert.equal(result.reply,reply)
        if(reply==='tideFirst')await p.mouse.up()
        else await p.keyboard.up('e')
     }
     if(!runs[name]||options.includes('--steps'))console.log(id,JSON.stringify(result))
   }
   const end=await p.evaluate(()=>window.outcome())
   if(name==='quiet'||name==='objections'){
      assert.equal(end.entry,name==='quiet'?'quiet':'face')
      assert.equal(end.room,'workshop')
   }
   if(inputs.endsWith(' office')){
     assert.equal(end.entry,'page')
     assert(end.finished&&end.room==='circle','No reunion in New York')
     if(name==='full'||name==='horse'||name==='briskHorse')assert(end.book.length>=23,'Stories left open '+end.book.join(','))
     console.log(name,'in-world clock',Math.floor(mapped/60)+'m '+mapped%60+'s',end.book.length,'optional stories')
   }else console.log('Passed',name)
   valid()
 }catch(e){
   console.error('During',name,errors.slice(0,3))
   throw e
 }finally{await p.close()}
}
async function main(){
 if(!options.includes('--existing')){
    execFileSync(process.execPath,['build.cjs','--simulation','--strict'],{cwd:__dirname,stdio:'inherit'})
 }
 const browser=await chromium.launch(options.includes('--gpu')?{channel:'chromium',args:['--enable-gpu']}:{args:['--enable-unsafe-swiftshader']})
 try{
   const chosen=options.filter(a=>!a.startsWith('--'))
   const tests=chosen.length?chosen:options.includes('--all')?Object.keys(runs):['events','watch','breath','ford']
   const failed=[]
   for(const name of tests){
      try{
        if(name==='reload')await require('./checkpoints.cjs')(browser)
        else if(name==='visits')await require('./visits.cjs')(browser)
        else if(name==='papers')await require('./leaves.cjs')(browser)
        else await test(browser,name)
      }catch(e){
        console.error(String(e.stack||e).slice(0,920))
        failed.push(name)
      }
   }
   assert.equal(failed.length,0,'Failed '+failed.join(', '))
 }finally{await browser.close()}
}
main().catch(e=>{console.error(String(e.message||e).slice(0,640));process.exitCode=1})
