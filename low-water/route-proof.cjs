// Render frames from whole excursions. See also benchmark.cjs for actual frame timings.
// node build.cjs --simulation --strict && node route-proof.cjs full [new-picture-folder]
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {join,resolve}=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const paths=require('./playthroughs.cjs')
async function check(){
  const [name='direct',folder]=process.argv.slice(2)
  const route=paths[name]
  assert(typeof route==='string','Choose '+Object.keys(paths).join(', '))
  if(folder)fs.mkdirSync(folder,{recursive:true})
  const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
  try{
    const p=await browser.newPage({viewport:{width:1280,height:720}})
    const fail=[],frames=[],places={}
    p.on('pageerror',e=>fail.push(e.message.slice(0,350)))
    p.on('console',m=>{if(m.type()==='error')fail.push(m.text().slice(0,307))})
    const path=resolve(__dirname,process.env.BUILD||'simulation.html')
    await p.goto(pathToFileURL(path).href,{timeout:180000})
    await p.waitForFunction(()=>window.loaded?.(),null,{timeout:60000})
    await p.evaluate(args=>window.samplePath(...args),[Math.max(.15,Number(process.env.STEP)||1.25),
      folder?Math.max(1,Math.floor(Number(process.env.EVERY)||4)):0,Number(process.env.QUALITY||2)])
    let report
    for(const id of route.split(' ')){
       const r=await p.evaluate(k=>window.simulate(k),id)
       report=await p.evaluate(()=>window.pathResults())
       const {geometries,textures,programs,n,calls,tris,images}=report
       console.log(id,r.total+'s',n+' frames',geometries+' geometries',textures+' textures',programs+' programs','max',calls+' draws',tris+' triangles')
       assert.deepEqual(fail,[])
       for(const {jpg,...frame} of images){
          const file=String(frame.n).padStart(6,'0')+'-'+id+'.jpg'
          fs.writeFileSync(join(folder,file),Buffer.from(jpg.substring(jpg.indexOf(',')+1),'base64'),{flag:'wx'})
          frames.push({...frame,file,id})
          places[frame.place]=(places[frame.place]||0)+1
       }
       if(folder)fs.writeFileSync(join(folder,'frames.json'),JSON.stringify({frames,places}))
    }
    const end=await p.evaluate(()=>window.outcome())
    assert(end.finished&&end.room==='circle','Missed the reunion')
    assert.equal(end.book.length,name==='full'?23:0)
    const empty=frames.filter(f=>f.luma[2]-f.luma[0]<4)
    assert(!empty.length,'Blank frames at '+empty.slice(0,8).map(f=>f.file))
    console.log('Reached New York.',report.n,'scenes sampled,',end.book.length,'stories,',frames.length,'pictures inspected.')
  }finally{await browser.close()}
}
check().catch(e=>{console.error(String(e.stack||e).slice(0,720));process.exitCode=1})
