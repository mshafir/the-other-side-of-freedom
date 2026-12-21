const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
 try{
   const page=await browser.newPage({viewport:{width:1266,height:750},deviceScaleFactor:2})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,400)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-700))})
   await page.goto(pathToFileURL(resolve(__dirname,'..',process.env.BUILD||'simulation.html')).href,{timeout:100000})
   await page.waitForFunction(()=>window.loaded(),null,{timeout:67000})
   for(const [w,h,scale,view]of [
      [1661,1167,2,[122.87,52.54,100.4,32.98,-.077,0,1.62,1]],
      [1024,768,3,[71.34,50.716,71.42,16.118,-.08,0,1.58,1]],
      [1197,711,2,[-1,75,-9,61,-.105,1,1.59,1]]]){
     await page.setViewportSize({width:w,height:h})
     const report=await page.evaluate(({w,h,scale,view})=>{
       window.testStaticView(scale,view)
       return [[w,h],[Math.ceil(w/2),Math.ceil(h/2)]].map(([x,y])=>window.pixelStudy(x,y))
     },{w,h,scale,view})
     console.log(w,h,...report.flat().map(a=>a.map(v=>v.toFixed(3)).join('/')))
     for(const [bias,sd,correlation,spread] of report.flat()){
        assert(Math.abs(bias)<.9&&sd>72&&sd<75,'Unexpected pixel range')
        assert(Math.abs(correlation)<.013&&spread<10.25,'Pattern in adjacent pixels')
     }
   }
   const hats=await page.evaluate(()=>window.checkHats())
   console.log('Hats',hats.people,hats.steps,'poses',hats.max,'mm of drift')
   assert(hats.people>=48&&hats.max<.001,'The brim shifted relative to the hair')
   assert.deepEqual(hats.bottom.filter(([,name,style,mm])=>mm<8||mm>111),[],'Check the depth of hair under the crown')
   const hedge=await page.evaluate(()=>window.watchThroughBrush())
   console.log('Near leaves',hedge)
   assert(hedge.rest>.1,'The marsh test missed the moving leaves')
   assert(hedge.pass<.01,'A twig came too close to the player at the cut')
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
