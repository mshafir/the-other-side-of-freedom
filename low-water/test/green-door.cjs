// Run with a strict simulation build. Compare the images on the same GPU.
// Report CPU times for inspection. Shader counts and pixel equality decide the test.
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function check(){
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
 const url=pathToFileURL(resolve(__dirname,'..',process.env.BUILD||'simulation.html')).href
 const errors=[]
 async function sample(warm){
    const page=await browser.newPage({viewport:{width:1276,height:740}})
    try{
       page.on('pageerror',e=>errors.push(e.message.slice(0,260)))
       page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
       await page.goto(url,{timeout:120000})
       await page.waitForFunction(()=>window.loaded?.(),null,{timeout:87000})
       const views=await page.evaluate(w=>window.firstWindow(w),warm)
       console.log(warm?'During fade':'On approach','first draw on the street',views[0].ms.toFixed(2),'ms, new programs',views.map(v=>v.programs).join('/'))
       return views
    }finally{await page.close()}
 }
 try{
    const cold=await sample(false),ready=await sample(true)
    const frames=views=>views.map(({w,h,pixels})=>[w,h,pixels])
    assert.deepEqual(errors,[])
    assert.deepEqual(frames(ready),frames(cold),'Interior changed after preparing the street')
    assert.equal(new Set(ready.map(v=>v.pixels.join(','))).size,ready.length,'Repeated viewpoint')
    assert(cold[0].programs>0&&ready[0].programs===0,'Programs compiled at the first window')
    console.log('Matched all pixels at',ready.length,'different viewpoints')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
