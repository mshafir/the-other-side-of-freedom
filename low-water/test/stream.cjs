// Supply a nested static site directly to a fresh Playwright profile.
// Reject every external origin. Nothing listens on a port or uses the
// player's saved progress. Vary delivery times and fail three first reads.
const {resolve,relative,sep,isAbsolute}=require('node:path')
const {setTimeout:delay}=require('node:timers/promises')
const {strict:assert}=require('node:assert')
const site='https://pages.test/the-other-side-of-freedom/'
const types={glb:'model/gltf-binary',jpg:'image/jpeg',webp:'image/webp',js:'text/javascript',mp3:'audio/mpeg',html:'text/html'}
async function stream(page,out,errors,latency=0){
 const retry=new Map(),received=new Set()
 let bytes=0,requests=0
 page.on('response',r=>{
   if(!r.ok()||!r.url().startsWith(site))return
   const id=r.url().slice(site.length)
   received.add(id)
   requests++
   bytes+=Number(r.headers()['content-length']||0)
 })
 await page.route('**/*',async route=>{
   const url=new URL(route.request().url())
   const deny=()=>{errors.push('Invalid site request '+url.origin);return route.abort()}
   if(!url.href.startsWith(site))return deny()
   const file=resolve(out,decodeURIComponent(url.pathname.slice(new URL(site).pathname.length))||'index.html')
   const path=relative(out,file)
   if(!path||path==='..'||path.startsWith('..'+sep)||isAbsolute(path))return deny()
   const where=path.split(sep).join('/')
   const dir=where.split('/')[0]
   const contentType=types[where.split('.').pop()]
   if(!contentType)return deny()
   if(latency)await delay(latency*(.7+(requests%13)/20))
   if(['cast','maps','speech'].includes(dir)&&!retry.has(dir)){
      retry.set(dir,where)
      return route.fulfill({status:503,body:'Temporary failure'})
   }
   return route.fulfill({path:file,contentType})
 })
 return ()=>{
    assert.equal(retry.size,3)
    for(const name of retry.values())assert(received.has(name),'Failed to retry '+name)
    return {requests,voices:[...received].filter(k=>k.startsWith('speech/')).length,MiB:+(bytes/1048576).toFixed(1)}
 }
}
module.exports={site,stream}
