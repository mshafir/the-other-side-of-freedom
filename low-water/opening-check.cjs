// Check the first two interactions and caption placement in the normal game.
// The first lid is to the right and below the sight in the starting view.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
async function check(){
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
 try{
    const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[]
    page.on('pageerror',e=>errors.push(e.message.slice(0,231)))
    const frames=n=>page.evaluate(async k=>{while(k-->0)await new Promise(requestAnimationFrame)},n)
    const shot=async name=>{if(process.env.STILLS)await page.screenshot({path:resolve(process.env.STILLS,'start-'+name+'.jpg'),quality:92})}
    const wait=n=>page.waitForFunction(k=>JSON.parse(localStorage.getItem('low-water.brun.2'))?.deck?.step===k,n,{timeout:12000})
    const inspect=async(width,height)=>{
       await page.setViewportSize({width,height})
       await frames(3)
       const point=[width/2+.126*height,.819*height]
       await page.mouse.move(...point)
       await page.locator('#contact').waitFor({timeout:3600})
       await page.locator('#sub').waitFor({timeout:4100})
       const rects=await page.evaluate(()=>['label','sub','contact'].map(k=>{
          const {top,left,bottom,right}=document.getElementById(k).getBoundingClientRect()
          return {top,left,bottom,right}
       }))
       const [title,sub,button]=rects
       await shot(width)
       assert(sub.left>=0&&sub.right<=width+1&&sub.bottom+8<button.top,'Caption on lid at '+width+' px')
       assert(title.bottom+2<sub.top,'Heading over caption at '+width+' px')
       return point
    }
    await page.goto(pathToFileURL(resolve(__dirname,process.argv[2]||'Low-Water.html')).href,{timeout:150000})
    await page.locator('#go').waitFor({timeout:60000})
    await page.click('#options')
    for(const [key,v] of [['mouse',0],['prompts',2],['captions',2]])await page.selectOption('select[data-pref='+key+']',String(v))
    await page.click('#closePage')
    await page.click('#go')
    await wait(0)
    await frames(27)
    await inspect(1280,800)
    await inspect(852,480)
    await inspect(462,812)
    const lid=await inspect(1440,850)
    await page.mouse.click(...lid)
    await wait(1)
    await page.waitForFunction(()=>{
       const pin=document.getElementById('contact')
       return !pin.hidden&&pin.getBoundingClientRect().top<innerHeight*.63
    },null,{timeout:7700})
    await shot('open-lid')
    // Click on the cue itself, even in high contrast mode.
    const c=await page.locator('#contact').boundingBox()
    await page.mouse.click(c.x+c.width/2,c.y+c.height/2)
    await wait(2)
    await page.keyboard.press('p')
    await page.click('#quit')
    await page.locator('#go').waitFor({timeout:60000})
    await page.click('#go')
    await wait(2)
    await frames(55)
    await shot('with-sack')
    assert.deepEqual(errors,[])
    console.log('Passed four layouts, large captions and cues, lid, sack and real reload.')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(String(e.stack||e).slice(0,630));process.exitCode=1})
