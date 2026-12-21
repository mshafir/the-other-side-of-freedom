// The ordinary, the clerk and Violet use tailored sleeves and a custom
// depth pass. Compile and draw each pose with the actual WebGL renderer.
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
 try{
    const page=await browser.newPage({viewport:{width:1280,height:720}})
    const url=pathToFileURL(resolve(__dirname,'..',process.env.BUILD||'simulation.html')).href
    const errors=[]
    let scene='loading'
    page.on('pageerror',e=>errors.push(scene+' '+e.message.slice(0,340)))
    page.on('console',m=>{
       if(m.type()==='error'||m.text().includes('INVALID_OPERATION')){
         if(errors.length<2)console.error(m.text().slice(0,1400))
         errors.push(scene+' '+m.text().slice(0,1300))
       }
    })
    await page.goto(url,{timeout:100000})
    await page.waitForFunction(()=>window.loaded(),null,{timeout:67000})
    for(scene of ['ivroom0','ivroom8','ivroom24','ivroom27','pass-1','pass-2:1','cup-1','cup-2:1',
       'hall-7.56','rest-3.38:1','rest-6.32:1','rest-7.6:1','rest-9.18:1','rest-17.01:1']){
       await page.evaluate(n=>window.look(n),scene)
       const pic=await page.screenshot({type:'jpeg',quality:73})
       assert(pic.length>13200,'Bad render '+scene+' '+pic.length)
       console.log(scene,pic.length,errors.length)
    }
    if(errors.length)console.error(errors.slice(0,4).join('\n'))
    assert.equal(errors.length,0,'WebGL diagnostics')
    console.log('Passed sleeve animation and shadow programs')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.stack.slice(0,752));process.exitCode=1})

