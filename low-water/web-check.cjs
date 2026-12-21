// Exercise the shipped page at a nested path in a fresh Chromium profile.
// Local mode fulfils requests from the deploy directory. No server needed.
// In local mode, three failed requests exercise the ordinary retry path.
const {chromium}=require('playwright')
const {resolve,relative,sep}=require('node:path')
const {readdirSync,readFileSync,statSync}=require('node:fs')
const {strict:assert}=require('node:assert')
const {createHash}=require('node:crypto')
const out=resolve(__dirname,'dist')
const assetsOnly=process.argv.includes('--assets')
const live=!!process.argv[2]&&!assetsOnly
const site=new URL(live?process.argv[2]:'https://pages.test/the-other-side-of-freedom/')
const media=path=>resolve(out,decodeURIComponent(path.slice(site.pathname.length))||'index.html')
const staticTypes={glb:'model/gltf-binary',jpg:'image/jpeg',webp:'image/webp',js:'text/javascript',mp3:'audio/mpeg',html:'text/html'}
const base=new URL('.',site).href
const auditLocal=()=>{
  const paths=readdirSync(out,{recursive:true}).filter(p=>statSync(resolve(out,p)).isFile())
  const code=paths.find(p=>p.endsWith('.js'))
  const files=new Set(paths)
  assert(code&&files.has('index.html'))
  const js=readFileSync(resolve(out,code),'utf8')
  assert(readFileSync(resolve(out,'index.html'),'utf8').includes(code))
  for(const file of paths){
     if(file==='index.html'||file==='.nojekyll')continue
     const data=readFileSync(resolve(out,file))
     assert(!file.includes('..')&&data.length>0)
     assert(file.includes(createHash('sha256').update(data).digest('hex').slice(0,20)),file)
  }
  const names=new Set([...js.matchAll(/["']\.\/(\w+\/(?:[a-f0-9]{2}\/)?[a-f0-9]{20}\.(?:mp3|webp|glb|jpg))["']/g)].map(m=>m[1]))
  for(const name of names)assert(files.has(name),name)
  assert(names.size>5300,'Missing asset references')
  console.log(names.size,'asset references checked against',paths.length,'files')
}
async function check(){
  if(!live)auditLocal()
  if(assetsOnly)return
  const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
  const errors=[],bad=new Set(),read=new Map(),retry=new Map()
  const began=Date.now()
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
    page.setDefaultTimeout(40000)
    const snap=async n=>{
       if(process.env.STILLS)await page.screenshot({path:resolve(process.env.STILLS,n+'.jpg'),quality:94})
    }
    page.on('pageerror',e=>errors.push(e.message.slice(0,204)))
    page.on('response',res=>{
       const dest=res.url()
       if(!/^https?:/.test(dest))return
       const url=new URL(dest)
       if(!dest.startsWith(base)){errors.push('Off-site request to '+url.origin);return}
       const id=dest.slice(base.length)
       if(!res.ok()){bad.add(id);return}
       bad.delete(id)
       read.set(id,Number(res.headers()['content-length']||0))
    })
    await page.addInitScript(()=>{
       const native=AudioBufferSourceNode.prototype.start
       window.heard=[]
       AudioBufferSourceNode.prototype.start=function(...args){
          if(this.buffer)window.heard.push(this.buffer.duration)
          return native.apply(this,args)
       }
    })
    if(!live){
      await page.route('**/*',async r=>{
         const url=new URL(r.request().url())
         if(!url.href.startsWith(base))return r.abort()
         const file=media(url.pathname)
         const where=relative(out,file)
         assert(!where.startsWith('..'+sep))
         if(where==='index.html')return r.fulfill({path:file,contentType:staticTypes.html})
         const dir=where.split(sep)[0]
         if(['cast','maps','speech'].includes(dir)&&!retry.has(dir)){
            retry.set(dir,where)
            return r.fulfill({status:503,body:'Temporary failure'})
         }
         return r.fulfill({path:file,contentType:staticTypes[where.split('.').pop()]})
      })
    }
    const step=n=>page.waitForFunction(k=>JSON.parse(localStorage.getItem('low-water.brun.2'))?.deck?.step===k,n)
    const ready=async()=>{
       await page.waitForFunction(()=>!!document.getElementById('go')||
           document.querySelector('#loadingWords button')||
           /couldn.t|unable to/i.test(document.getElementById('loadingWords')?.textContent),null,{timeout:180000})
       assert(await page.locator('#go').count(),await page.locator('body').innerText().then(t=>t.slice(0,220)))
    }
    const res=await page.goto(site.href,{timeout:180000,waitUntil:'domcontentloaded'})
    assert.equal(res.status(),200)
    await ready()
    const count=prefix=>[...read.keys()].filter(k=>k.startsWith(prefix+'/')).length
    console.log('Title',Date.now()-began,'ms,',count('cast'),'models,',count('maps'),'textures,',count('speech'),'speech files')
    assert(count('cast')>=60&&count('maps')>25&&count('speech')===0)
    await snap('title')
    await page.click('#options')
    for(const [key,v] of [['mouse',0],['prompts',2],['captions',2]])await page.selectOption('select[data-pref='+key+']',String(v))
    await page.click('#closePage')
    await page.click('#go')
    await step(0)
    await page.mouse.move(640+.126*800,.819*800)
    await page.locator('#sub').waitFor()
    await page.locator('#contact').waitFor()
    await page.waitForFunction(()=>window.heard.some(v=>v>1.4))
    await snap('deck')
    await page.mouse.click(640+.126*800,.819*800)
    await step(1)
    await page.waitForFunction(()=>{const e=document.getElementById('contact');return !e.hidden&&e.getBoundingClientRect().top<innerHeight*.63})
    const cue=await page.locator('#contact').boundingBox()
    await page.mouse.click(cue.x+cue.width/2,cue.y+cue.height/2)
    await step(2)
    console.log('Deck',count('speech'),'voice downloads,',await page.evaluate(()=>window.heard.length),'audible sources started')
    assert(count('speech')>2&&count('speech')<200)
    if(!live){
      assert.equal(retry.size,3)
      await page.waitForTimeout(380)
      for (const name of retry.values())assert(read.has(name),'Failed to retry '+name)
    }
    await page.keyboard.press('p')
    await page.reload({waitUntil:'domcontentloaded',timeout:180000})
    await ready()
    assert.equal((await page.textContent('#go')).trim(),'Continue')
    await page.click('#go')
    await step(2)
    await page.locator('#sub').waitFor()
    await snap('resume')
    await page.keyboard.press('p')
    await page.click('#origins')
    await page.click('#openPapers')
    await page.waitForFunction(()=>document.getElementById('sourceLeaf')?.naturalWidth>50)
    assert(count('archive')>0)
    await snap('memoir')
    assert.deepEqual([...bad],[])
    assert.deepEqual(errors,[])
    console.log('Passed deck interactions, sound, reload, return and reading a paper')
  }catch(e){
    console.error('Errors',errors.slice(0,4),'Missing',[...bad].slice(0,4))
    throw e
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})

