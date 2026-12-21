// Export opaque surfaces from the game. Do not approximate the openings
// from another floor plan. The headings of the timber, glass and fireboxes
// can all affect the light that reaches the floor.
const {chromium}=require('playwright')
const {writeFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
async function run(){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:612,height:370}})
   let errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,335)))
   await page.goto(pathToFileURL(resolve(process.env.BUILD||'simulation.html')).href,{timeout:100000})
   if(errors.length)throw Error(errors.join(' '))
   await page.waitForFunction(()=>window.loaded())
   const {id,count,used,patches}=await page.evaluate(()=>window.leaseCharts())
   console.log(id,count,'faces,',used,'of 2048 rows')
   const f=new Float32Array(patches.flat())
   if(f.length!==count*16||!f.every(Number.isFinite))throw Error('Bad lightmap charts')
   const path=process.argv[2]
   writeFileSync(resolve(path,'stone.bin'),Buffer.from(f.buffer))
   writeFileSync(resolve(path,'stone.id'),id)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.stack.slice(0,409));process.exit(1)})
