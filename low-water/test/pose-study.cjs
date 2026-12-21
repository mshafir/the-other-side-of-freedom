// File-only encounters beyond the chapter walkthrough, including people
// who can remain behind a closed half-door for the whole journey.
// BUILD=simulation.html node test/pose-study.cjs dish 'pilot jail boardScow'
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const names=process.argv.slice(2)
if(!names.length)names.push('dish','bilbo','cups','loopChair','helpWash','brigade','pilot jail boardScow')
async function run(){
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
 const file=pathToFileURL(resolve(__dirname,'..',process.env.BUILD||'simulation.html')).href
 const failures=[]
 try{
  for(const name of names){
    const page=await browser.newPage({viewport:{width:1198,height:724}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message.slice(0,400)))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-700))})
    try{
       await page.goto(file,{timeout:99000})
       await page.waitForFunction(()=>window.loaded(),null,{timeout:68000})
       if(process.env.SHOTS)await page.evaluate(p=>window.poseMarks(p),JSON.parse(process.env.SHOTS))
       const stats=await page.evaluate(s=>window.traceEncounter(s),name.split(/\s+/))
       if(process.env.MOTION){
         const out=process.env.MOTION+name.replaceAll(' ','-')
         fs.writeFileSync(out+'.json',JSON.stringify(stats))
         if(process.env.SHOTS){
            const shots=await page.evaluate(()=>window.poseStills)
            fs.mkdirSync(out,{recursive:true})
            for(const [k,v]of Object.entries(shots))fs.writeFileSync(out+'/'+k+'.jpg',Buffer.from(v.split(',')[1],'base64'))
         }
       }
       console.log(name,stats.samples,'samples',stats.people.length,'actors',stats.fists.length,'hand rigs')
       assert.deepEqual(errors,[])
       assert(stats.finite&&stats.samples>0)
       for(const [k,r]of Object.entries(stats.checks)){
          if(k.startsWith('arm/')){
             assert(!r.badupper&&!r.badlower&&!r.badjoin,k+' changed length')
          }
          if(k.startsWith('hand/'))assert(!r.baddistort,k+' distorted')
       }
    }catch(e){
       failures.push(name)
       console.error(name,e.stack.slice(0,559))
    }finally{await page.close()}
  }
  assert.deepEqual(failures,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
