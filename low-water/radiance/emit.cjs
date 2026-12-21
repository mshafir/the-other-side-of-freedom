const {chromium}=require('playwright')
const {writeFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
async function exportForBake(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:512,height:320}})
   page.on('pageerror',e=>console.log(String(e.message).slice(0,350)))
   await page.goto(pathToFileURL(resolve('simulation.html')).href,{timeout:100000})
   await page.waitForFunction(()=>window.loaded())
   const [ground,models,panes,faces,jambs]=await page.evaluate(()=>window.pollLightScene())
   const data=Buffer.from(models,'base64')
   writeFileSync(resolve(process.argv[2],'land.bin'),Buffer.from(ground,'base64'))
   writeFileSync(resolve(process.argv[2],'town.bin'),data)
   for(const [name,src,stride] of [['panes',panes,6],['faces',faces,12],['jambs',jambs,12]]){
     const bytes=Buffer.from(src,'base64')
     console.log(name,bytes.length/(4*stride))
     writeFileSync(resolve(process.argv[2],name+'.bin'),bytes)
   }
   console.log(data.byteLength/64,'volumes exported')
 }finally{await browser.close()}
}
exportForBake().catch(e=>{console.log(String(e).slice(0,400));process.exit(1)})
