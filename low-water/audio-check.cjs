// Run with an existing strict simulation build. The samples never play aloud.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
async function check(){
  const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
  try{
    const p=await browser.newPage({viewport:{width:800,height:500}}),errors=[]
    p.on('pageerror',e=>errors.push(e.message.slice(0,270)))
    await p.goto(pathToFileURL(resolve(__dirname,process.env.BUILD||'simulation.html')).href,{timeout:150000})
    await p.waitForFunction(()=>window.loaded?.(),null,{timeout:60000})
    const rates=process.argv.slice(2).map(Number)
    for(const rate of rates.length?rates:[48000]){
       const all=await p.evaluate(h=>window.checkRecordings(h),rate)
       if(process.env.REPORT)fs.writeFileSync(process.env.REPORT+'-'+rate+'.json',JSON.stringify(all))
       const {count,trimmed,roles,total,fail,drift}=all
       console.log({count,rate,trimmed,roles,seconds:Math.round(total),failed:fail.length,outsideTimingWindow:drift.length})
       if(drift.length)console.log('Decoder padded or cut more than 55ms',drift.slice(0,6))
       assert.deepEqual(errors,[])
       assert.deepEqual(fail.slice(0,8),[])
    }
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
