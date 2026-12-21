// The first Brunswick prototype is preserved as a self-contained HTML
// snapshot. Give the snapshot's own free-space test the same four-way grid
// walk as audit.js. Use a temporary copy. Never touch either player's save.
const {chromium}=require('playwright')
const fs=require('node:fs')
const {tmpdir}=require('node:os')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function probe(free){
 const seen=new Set(),stack=[[-6,83]]
 while(stack.length){
    let [u,v]=stack.pop()
    const key=u*4096+v
    if(seen.has(key))continue
    seen.add(key)
    for(const [i,j] of [[-1,0],[1,0],[0,1],[0,-1]]){
       let a=u+i,b=v+j
       if(a< -48||a>52||b<0||b>87||seen.has(a*4096+b))continue
       if(free(a,b)&&free(u+i*.5,v+j*.5))stack.push([a,b])
    }
 }
 return seen.size
}
async function extent(){
 const scratch=fs.mkdtempSync(join(tmpdir(),'brunswick-'))
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
   const page=await b.newPage({viewport:{width:720,height:400}})
   const archived=fs.existsSync(join(__dirname,'Brunswick-study.html'))
   // Older snapshots are local. Use the measured count in a fresh checkout.
   let first=5885
   if(archived){
     let original=fs.readFileSync(join(__dirname,'Brunswick-study.html'),'utf8')
     const mark='m0(0);addEventListener("resize"'
     assert(original.includes('function uU(S,A,t=!1){return A>38')&&original.includes(mark),'Check original grid function')
     assert(original.includes('Ot(l,-48,52)')&&original.includes('Ot(e,-138,87)'),'Check original bounds')
     original=original.replace(mark,'window.grid=('+probe.toString()+')(uU);'+mark)
     const where=join(scratch,'study.html')
     fs.writeFileSync(where,original)
     await page.goto(pathToFileURL(where).href,{timeout:90000})
     first=await page.evaluate(()=>window.grid)
     assert(first>0&&first<=6634)
   }else console.log('Using recorded prototype baseline of',first)
   await page.goto(pathToFileURL(join(__dirname,process.argv[2]||'simulation.html')).href,{timeout:100000})
   await page.waitForFunction(()=>window.loaded())
   const {area,buildings,core,fronts,inside}=await page.evaluate(()=>window.audit())
   console.log({first,area,buildings,core,fronts,inside,ratio:area/first})
   assert(area>=first*5)
   if(core)assert(core>=first*5)
 }finally{
   await b.close()
   fs.rmSync(scratch,{recursive:true,force:true})
 }
}
extent().catch(e=>{console.error(e.message);process.exitCode=1})

