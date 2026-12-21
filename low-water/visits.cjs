// Start at an actual Practice menu button, run through to the next act
// and make sure the main save and the Sunday rewind point survive.
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const trials={Market:['ferry',0,1],Crown:['crownLane',1,2],Ford:['river',1,2],Marsh:['marsh',3,2]}
async function visits(browser){
 for(const [id,[step,phase,day]] of Object.entries(trials)){
   const page=await browser.newPage({viewport:{width:1240,height:752}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,530)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,454))})
   try{
     await page.goto(pathToFileURL(join(__dirname,'simulation.html')).href,{timeout:120000})
     await page.waitForFunction(()=>window.loaded(),null,{timeout:60000})
     await page.click('#practice')
     const n=page.locator('.studyStart')
     assert.equal(await n.count(),8)
     if(id==='Market'){
       for(let k=0;k<8;k++){
         await n.nth(k).focus()
         assert(await n.nth(k).evaluate(b=>b.classList.contains('lit')))
         await page.locator('#visitScene img').evaluate(e=>e.decode())
       }
       await n.last().focus()
       await page.keyboard.press('ArrowDown')
       assert.equal(await page.evaluate(()=>document.activeElement.id),'tryDeck')
     }
     await page.evaluate(()=>{
       localStorage.setItem('low-water.brun.2','test original')
       localStorage.setItem('low-water.brun.2.Sunday','test bookmark')
     })
     if(id==='Crown'){
       await page.focus('#tryCrown')
       await page.keyboard.press('Enter')
     }else await page.click('#try'+id)
     const start=await page.evaluate(()=>window.simulate('visit'))
     assert.equal(start.phase,phase);assert.equal(start.day,day)
     if(id==='Crown')assert(start.invited&&start.crouch)
     if(id==='Ford')assert(start.safe)
     if(process.env.PLATES)await page.screenshot({path:join(process.env.PLATES,'from'+id+'.jpg'),quality:93})
     const outcome=await page.evaluate(s=>window.simulate(s),step)
     assert.equal(outcome.p,id==='Ford'?2:id==='Marsh'?4:phase)
     await page.keyboard.press('p')
     await page.locator('#go').waitFor({timeout:3400})
     assert.deepEqual(await page.evaluate(()=>['','.'+'Sunday'].map(s=>localStorage.getItem('low-water.brun.2'+s))),['test original','test bookmark'])
     assert.deepEqual(errors,[])
     console.log('Practice',id,step,'passed')
   }catch(e){
      console.error('Practice',id,errors.slice(0,3))
      throw e
   }finally{await page.close()}
 }
}
module.exports=visits
if(require.main===module){
 const {chromium}=require('playwright')
 ;(async()=>{
   const b=await chromium.launch(process.env.SWIFT?{args:['--enable-unsafe-swiftshader']}:{channel:'chromium',args:['--enable-gpu']})
   try{await visits(b)}finally{await b.close()}
 })().catch(e=>{console.error(String(e.stack||e).slice(0,685));process.exitCode=1})
}
