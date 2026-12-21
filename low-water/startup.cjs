// Measure the normal title and first few seconds of a fresh game, including
// geometry uploads and any one-time shader or sound delays. No test API needed.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
async function run(){
  const [file='Low-Water.html',...modes]=process.argv.slice(2)
  for(const mode of modes.length?modes:['voyage','market']){
     const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
     try{
        const page=await browser.newPage({viewport:{width:1440,height:840},deviceScaleFactor:2})
        const errors=[]
        page.on('pageerror',e=>errors.push(e.message.slice(0,310)))
        page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
        if(process.env.TRACE)await page.addInitScript(()=>{
           const gl=WebGL2RenderingContext.prototype
           const stats={}
           window.startupStats=stats
           for(const key of ['texImage2D','texSubImage2D','bufferData','bufferSubData','linkProgram','drawElements','drawArrays','drawElementsInstanced','getProgramParameter','getShaderParameter','getUniformLocation','generateMipmap']){
             const base=gl[key]
             gl[key]=function(...args){
                if(!window.timer?.start||performance.now()-timer.start>740)return base.apply(this,args)
                const a=performance.now()
                const r=base.apply(this,args)
                const entry=stats[key]??=[0,0,0,0]
                const cost=performance.now()-a
                entry[0]++;entry[1]+=cost;entry[2]+=args[1]?.byteLength??args[2]?.byteLength??(args.at(-1)?.width*args.at(-1)?.height*4||0)
                entry[3]=Math.max(entry[3],cost)
                return r
             }
           }
        })
        await page.addInitScript(()=>{
           window.timer={frames:[],ready:0,start:0,sub:0,events:[]}
           const t=window.timer
           try{new PerformanceObserver(list=>list.getEntries().forEach(e=>{
              t.events.push([Math.round(e.startTime),Math.round(e.duration)])
           })).observe({type:'longtask',buffered:true})}catch{}
           document.addEventListener('click',e=>{
              if(e.target.id==='go'||e.target.closest('[data-visit]'))t.start=performance.now()
           },true)
           function tick(){
              let started=t.start>0&&document.getElementById('overlay')?.style.display==='none'
              if(!t.ready&&document.getElementById('go'))t.ready=performance.now()
              if(started){
                 if(!t.sub&&document.getElementById('sub')?.textContent)t.sub=performance.now()
                 t.frames.push(performance.now())
              }
              requestAnimationFrame(tick)
           }
           requestAnimationFrame(tick)
        })
        await page.goto(pathToFileURL(resolve(__dirname,file)).href,{timeout:140000})
        await page.locator('#go').waitFor({timeout:75000})
        if(process.env.READFRAMES)await page.evaluate(async frames=>{
          while(frames-->0)await new Promise(requestAnimationFrame)
        },Number(process.env.READFRAMES))
        if(mode==='voyage')await page.click('#go')
        else{
           await page.click('#practice')
           await page.click('[data-visit="'+mode+'"]')
        }
        if(mode==='market'||mode==='night')await page.keyboard.down('w')
        await page.waitForFunction(()=>timer.frames.length>253,null,{timeout:55000})
        const r=await page.evaluate(()=>{
           const {frames,sub,ready,start,events}=window.timer
           const dt=frames.map((v,i)=>Math.round(v-(frames[i-1]||start)))
           return {ready:Math.round(ready),start:Math.round(start),first:Math.round(frames[0]-start),line:Math.round(sub-start),
             gaps:dt.map((v,i)=>[i,v]).filter(p=>p[1]>34).slice(0,15),work:events.slice(-9),
             fps:+(1000*dt.length/(frames.at(-1)-start)).toFixed(1),run:+(1000*(dt.length-20)/(frames.at(-1)-frames[19])).toFixed(1)}
        })
        console.log(mode,JSON.stringify(r))
        if(process.env.TRACE)console.log(JSON.stringify(await page.evaluate(()=>[performance.getEntriesByType('paint').map(o=>[o.name,Math.round(o.startTime)]),Object.fromEntries(Object.entries(window.startupStats).map(([k,[n,t,bytes,w]])=>[k,[n,Math.round(t),Math.round(bytes/1e6),Math.round(w)]]))])))
        assert.deepEqual(errors,[])
     }finally{await browser.close()}
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})

