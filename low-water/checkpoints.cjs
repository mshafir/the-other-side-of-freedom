const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
async function reloads(browser){
 const p=await browser.newPage({viewport:{width:840,height:480}}),errors=[]
 p.on('pageerror',e=>{console.error(e.message.slice(0,350),e.stack?.slice(-470));errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
 let start=Date.now()
 await p.goto(pathToFileURL(__dirname+'/simulation.html').href,{timeout:60000})
 await p.waitForFunction(()=>window.loaded())
 const steps=['openBox','needle','glass','passToWhale','sailOn','firstBend','catchUp','quay','askAtWharf','answerAtWharf','afterWharf','halfPin','halfBoard','endBoard countingAtPost','withTheCup','keysBehind','lastWords','leaveWater checkBook','fillOven tearLoaf','passSlice','feedTwo checkBook','firstLeaf','lastLeaf','firstEnos','laterEnos','silence','atLastStack','finishNet sandDeck','darkCut','endsOfWharf','hisBrother sunday tail checkBook','village riverEdge','lastBlade','touchGrass','giveThanks','hideout','findRed','waitDog','behind','partCord','sawAgain','betweenBeds','toLanding','coilStep','followToOffice','passFromOfficer waitAtLatch','oneKnock','supperCut','bothNames','introduce','passAtHome','stay']
 const state=()=>p.evaluate(()=>window.checkedState())
 let previous
 for(const step of [...steps,'returns']){
   await p.evaluate(()=>window.testSaves=true)
   await p.click('#go')
   let entered=await state()
   if(previous){
     if(step==='returns'){
        assert.equal(entered.here,previous.sunday)
        assert.equal(entered.book.includes('brother'),true)
        console.log('Sunday return',entered.here);break
     }
     assert.equal(entered.here,previous.here)
     assert.equal(entered.saveOK,true)
     assert(Math.abs(entered.session-previous.session)<.03)
   }
   for(const arg of step.split(' ')){
     const value=await p.evaluate(arg=>window.simulate(arg),arg)
     console.log(arg,JSON.stringify(value))
   }
   previous=await p.evaluate(()=>window.bookmark())
   console.log('saved',previous.local,Date.now()-start)
   assert.equal(previous.here,previous.local)
   await p.reload({timeout:60000})
   await p.waitForFunction(()=>window.loaded())
   assert.equal(errors.length,0)
 }
 await p.close()
}
module.exports=reloads
if(require.main===module)(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{await reloads(browser)}finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,1050));process.exitCode=1})

