// node test/shops.cjs [empty directory] [room...]
// VIEWS="0 1 2" WIDTH=1280 selects sightlines for the comparison.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {join,resolve}=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
// --guide writes only the selected companion illustrations. They aren't
// embedded in the game. The default command is a read-only regression.
const plates={
   orchard24:'scratter',orchard26:'tray',orchard29:'cider',homeFarm23:'losses',homeFarm27:'seventy',
   quay23:'driver',quay25:'swap',quay27:'brothers',
   cook0:'bread-oven',cook22:'peel',store24:'balance',smith0:'forge',smith10:'pin',smith22:'quench',wheel23:'turning',wheel26:'offcut',herbs23:'dye',boat2:'frames',fish2:'corks',fish22:'second-pair',
   sailmaker1:'sails',sailmaker21:'wind',wash2:'copper',homeFarm2:'skeps',church2:'pews',church21:'change',church24:'bells',book1:'cords',
   herbs1:'drawers',potter1:'kiln',potter20:'throw',potter23:'paint',potter24:'unfired',potter25:'fired',mill2:'stones',mill24:'hopper',mill27:'shoe',mill28:'meal',tailor9:'mending',tailor10:'lining',
   innEast26:'doyle',tailor21:'seam',tailor25:'hem',tailor32:'martha'
}
async function run(){
  const guide=process.argv[2]==='--guide'
  const [folder,...rooms]=guide?[resolve(__dirname,'../../review/Brunswick-views')]:process.argv.slice(2)
  const views=(process.env.VIEWS||'0').trim().split(/\s+/).map(Number)
  if(folder)fs.mkdirSync(folder,{recursive:true})
  const w=+process.env.WIDTH||(guide?1600:960),errors=[],rows=[]
  const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
  try{
     const page=await browser.newPage({viewport:{width:w,height:+process.env.HEIGHT||Math.round(w*.568)}})
     page.on('pageerror',e=>errors.push(e.message.slice(0,362)))
     page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,362))})
     const file=resolve(__dirname,'..',process.env.BUILD||'simulation.html')
     await page.goto(pathToFileURL(file).href,{timeout:100000})
     await page.waitForFunction(()=>window.loaded(),null,{timeout:67000})
     if(!rooms.length)rooms.push(...await page.evaluate(()=>window.tradeViews()))
     const shots=guide?[...new Set(Object.keys(plates).map(key=>+key.match(/[0-9]+$/)[0]))].sort((a,b)=>a-b):views
     for(const name of rooms)for(const n of shots){
        if(guide&&!plates[name+n])continue
        assert.match(name,/^[a-zA-Z]+$/)
        const {image,...r}=await page.evaluate(args=>window.tradeView(...args),[name,n,w,guide?'image/webp':'image/jpeg'])
        if(process.env.RAY){
           const samples=process.env.RAY.split(' ').map(s=>s.split(',').map(Number))
           console.log(JSON.stringify(await page.evaluate(samples=>samples.map(p=>window.workRay(...p)),samples)))
        }
        rows.push(r)
        if(folder)fs.writeFileSync(join(folder,guide?plates[name+n]+'.webp':name+n+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
        console.log(name+n,r.objects,r.triangles,r.draws,r.mean,r.dark+'%')
        assert(r.mean>14&&r.peak>98&&r.mean<210,'Bad exposure '+name+' '+n)
        assert.deepEqual(errors,[])
     }
     if(guide)assert.equal(rows.length,Object.keys(plates).length)
     if(folder&&!guide)fs.writeFileSync(join(folder,'rooms.json'),JSON.stringify(rows,null,1))
     console.log('Passed',new Set(rows.map(x=>x.kind)).size,'rooms',rows.length,'views')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e.stack?.slice(0,1006)||e);process.exitCode=1})

