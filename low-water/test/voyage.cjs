// From the real title page, drive one continuous trip to New York.
//   node test/voyage.cjs --fast   # dry run, physics at 30 Hz
//   node test/voyage.cjs          # full frame clock including all fades
//   node test/voyage.cjs --long   # include the stories
//   SCENES="bread news scales" node test/voyage.cjs --fast   # from Market day
// Use an isolated ephemeral Playwright context. The driver is never bundled
// into Low-Water.html and cannot touch the player's saves.
// Add MOTION=/tmp/movement.json VERIFY_POSES=1 to a fast run to
// check limbs, mounted props and first-person hands. SKIN=. also
// measures the deformed mesh on the GPU for a closer inspection.
// WIDTH=1328 HEIGHT=934 tests the same view and target picking on a
// narrower display. The larger clock checks use 1440 by 840 by default.
// With --long, POINTS=/tmp/your-empty-folder writes each story's
// checkpoint there. FROM=brother POINTS=... tests Continue at that point.
const {resolve}=require('node:path')
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const here=resolve(__dirname,'..')
async function run(){
 const fast=process.argv.includes('--fast')
 // --afternoon follows the shorter walk in the guide. No campaign
 // state, travel allowances, skill values or speech timings change.
 const afternoon=process.argv.includes('--afternoon')
 const long=process.argv.includes('--long')||afternoon
 const grab=!fast||!!process.env.GRAB
 const scenes=(process.env.SCENES||'').trim()
 const market=!!process.env.MARKET||!!scenes
 const from=process.env.FROM||'',folder=process.env.POINTS
 if(from||folder)assert(long&&folder&&!market,'Use --long and POINTS for checkpoint replay')
 const filename=id=>{
    assert(/^[a-zA-Z ]+$/.test(id))
    return resolve(folder,id.replaceAll(' ','-')+'.json')
 }
 if(!process.argv.includes('--existing')){
    const flags=fast?['--simulation','--strict']:[]
    execFileSync(process.execPath,['build.cjs','--voyage-test',...flags],{cwd:here,stdio:'inherit'})
 }
 const browser=await chromium.launch(!grab?{args:['--enable-unsafe-swiftshader']}:{channel:'chromium',args:['--enable-gpu']})
 try{
    const page=await browser.newPage({viewport:{
       width:+process.env.WIDTH||1440,height:+process.env.HEIGHT||840
    }})
    const errors=[]
    let failed
    const failure=new Promise(resolve=>{failed=resolve})
    page.on('pageerror',e=>{
      errors.push((e.stack||e.message).slice(0,623))
      console.error('Page',errors.at(-1))
      failed(e)
    })
    page.on('console',m=>{
      if(m.type()==='error'){errors.push(m.text().slice(0,325));console.error('Console',errors.at(-1))}
      if(m.text().startsWith('Passage')||process.env.TRACE&&m.text().startsWith('retry'))console.log(m.text().slice(0,304))
    })
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request')})
    const file=resolve(here,fast?'voyage-fast.html':'voyage-check.html')
    if(folder){
       mkdirSync(folder,{recursive:true})
       await page.exposeFunction('keepVoyagePoint',(id,key,save)=>{
          if(!from)writeFileSync(filename(id),JSON.stringify({id,key,save:JSON.parse(save)}))
       })
    }
    if(from){
       const data=JSON.parse(readFileSync(filename(from),'utf8'))
       assert.equal(data.id,from)
       await page.addInitScript(({key,save})=>localStorage.setItem(key,JSON.stringify(save)),data)
    }
    await page.goto(pathToFileURL(file).href,{timeout:130000})
    if(fast)await page.waitForFunction(()=>window.loaded?.(),null,{timeout:75000})
    await page.locator('#go').waitFor({timeout:70000})
    if(process.argv.includes('--falloff')){
       const levels=await page.evaluate(()=>window.soundEdges())
       assert.deepEqual(errors,[])
       console.log('Passed',levels.length,'audio edge cases at the wheel and underwater')
       return
    }
    if(market)await page.click('#practice')
    const selector=market?'[data-visit="market"]':'#go'
    if(grab&&fast)await page.locator(selector).evaluate(button=>{
       button.addEventListener('click',()=>document.querySelector('body > canvas').requestPointerLock(),{once:true})
    })
    await page.click(selector)
    if(grab)await page.waitForFunction(()=>document.pointerLockElement?.tagName==='CANVAS',null,{timeout:6000})
    if(fast&&process.env.KEYFRAMES){
       const frames=JSON.parse(readFileSync(process.env.KEYFRAMES,'utf8'))
       await page.evaluate(f=>window.poseMarks(f),frames)
    }
    if(fast&&process.env.SKIN)await page.evaluate(k=>window.scanSurfaces(k),process.env.SKIN)
    if(fast&&process.env.BONES)await page.evaluate(k=>window.filterPoses(k),process.env.BONES)
    const options={market,scenes,long,afternoon,from,motion:!!process.env.MOTION,jitter:+process.env.JITTER||0,backup:!!folder&&!from,trace:!!process.env.TRACE,hz:+process.env.HZ||30,stopAt:process.env.UNTIL||''}
    const report=await Promise.race([page.evaluate(opts=>window.walkVoyage(opts),options),failure])
    if(process.env.KEYFRAMES&&fast){
       const folder=process.env.STILLS
       mkdirSync(folder,{recursive:true})
       for(const name of await page.evaluate(()=>Object.keys(window.poseStills))){
          const url=await page.evaluate(key=>window.poseStills[key],name)
          writeFileSync(resolve(folder,name+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
       }
    }
    if(process.env.MOTION&&fast){
       const study=await page.evaluate(()=>window.closePoseStudy())
       writeFileSync(process.env.MOTION,JSON.stringify(study))
       console.log('Motion samples',study.samples,'frames across',study.people.length,'actors and',study.fists.length,'hand rigs')
       if(!(report instanceof Error)&&process.env.VERIFY_POSES){
          const whole=long&&!afternoon&&!scenes&&!from&&!options.stopAt
          const steady=whole&&options.hz>=30&&!options.jitter
          console.log('Pose checks',require('./verify-poses.cjs')(study,{whole,steady}))
       }
    }
    if(report instanceof Error)throw report
    if(scenes){
       assert.equal(report.completed,scenes.split(/\s+/).length)
       assert.equal(report.caught,0)
    }else if(!options.stopAt){
       if(long)assert.equal(report.completed,afternoon?16:28)
       assert.equal(report.finished,true)
       assert.deepEqual(report.unheard,[])
       assert.equal(report.caught,0)
       if(grab)assert.equal(report.locked,report.aimCount)
       assert(report.voices>100)
    }
    delete report.course
    assert.deepEqual(errors,[])
    console.log('Passed',fast?'fast':'live',JSON.stringify(report))
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.stack?.slice(0,780)||String(e).slice(0,240));process.exitCode=1})

