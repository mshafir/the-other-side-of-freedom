// Test the opt-in look back in the uninstrumented file build.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
async function check(){
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
 try{
    const p=await browser.newPage({viewport:{width:1400,height:810},acceptDownloads:true})
    const fail=[]
    p.on('pageerror',e=>fail.push(e.message.slice(0,300)))
    p.on('console',m=>{if(m.type()==='error')fail.push(m.text().slice(0,176))})
    p.on('request',r=>{if(/^http/i.test(r.url()))fail.push('External request')})
    const shot=async name=>{if(process.env.STILLS)await p.screenshot({path:path.join(process.env.STILLS,name+'.jpg'),quality:91})}
    const option='select[data-pref="motion"]'
    const ready=()=>p.locator('#go').waitFor({timeout:75000})
    const back=()=>p.click('#closePage')
    const press=k=>p.keyboard.press(k)
    const pic=p.locator('#mView img')
    const range=p.locator('#mSlide')
    const select=async i=>range.evaluate((el,i)=>{el.value=i;el.dispatchEvent(new Event('input',{bubbles:true}))},i)
    const pause=async()=>{await press('p');await ready()}
    const take=async id=>{
       const pending=p.waitForEvent('download')
       await p.click('#'+id)
       return fs.readFile(await (await pending).path())
    }
    // Count reads of the WebGL canvas by a second canvas, independent
    // of any in-game counters. No copies should run in single-picture mode.
    await p.addInitScript(()=>{
       const draw=CanvasRenderingContext2D.prototype.drawImage
       window.copies=0
       CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
          if(image instanceof HTMLCanvasElement&&image.isConnected&&image.width>400)window.copies++
          return draw.call(this,image,...args)
       }
       if(location.hash==='#jpeg'){
          const encode=HTMLCanvasElement.prototype.toDataURL
          HTMLCanvasElement.prototype.toDataURL=function(type,...args){
             return encode.call(this,type==='image/webp'?'image/png':type,...args)
          }
       }
    })
    const file=pathToFileURL(path.resolve(__dirname,process.argv[2]||'Low-Water.html')).href
    const fallback=!!process.env.JPEG_ONLY
    await p.goto(file+(fallback?'#jpeg':''),{timeout:150000})
    await ready()
    await p.click('#options')
    assert.equal(await p.inputValue(option),'0')
    await p.selectOption('select[data-pref=mouse]','0')
    await p.selectOption(option,'1')
    await shot('motionOptions')
    await back();await p.click('#go')
    await p.waitForFunction(()=>document.getElementById('sub').textContent.length>2)
    await p.waitForFunction(()=>window.copies>=54)
    await press('b')
    await range.waitFor({timeout:7500})
    const count=+(await range.getAttribute('max'))
    console.log(count,'pictures')
    assert(count>28&&count<=62)
    assert(!(await p.isChecked('#mWith')))
    await select(Math.floor(count*.5))
    await pic.evaluate(img=>img.decode())
    const src=await pic.getAttribute('src')
    assert(src.startsWith(fallback?'data:image/jpeg;':'data:image/webp;'))
    const line=await p.textContent('#mLine')
    const stamp=await p.textContent('#mWhen')
    const target=await range.inputValue()
    await pic.click({position:{x:140,y:123}})
    await p.fill('#mText','His hand & the shore <b>there</b>.')
    await p.check('#mWith')
    await p.click('#mSlow')
    assert.equal(await p.getAttribute('#mSlow','aria-pressed'),'true')
    await shot('motionNote')
    await p.click('#mPlay')
    await p.waitForFunction(n=>+document.getElementById('mSlide').value>=+n+3,target)
    await p.click('#mPlay')
    assert(await p.isHidden('.mPin')&&await p.isVisible('#mReturn'))
    await p.click('#mReturn')
    assert.equal(await pic.getAttribute('src'),src)
    if(fallback)assert.equal(await p.locator('#mWebp').count(),0)
    else{
       const clip=await take('mWebp')
       const test=await p.evaluate(async str=>{
          const bin=Uint8Array.from(atob(str),c=>c.charCodeAt(0))
          const decoder=new ImageDecoder({type:'image/webp',data:bin})
          await decoder.tracks.ready
          const {frameCount,animated}=decoder.tracks.selectedTrack
          const durations=[]
          let width,height
          for(let i=0;i<frameCount;i++){
             const {image}=await decoder.decode({frameIndex:i})
             width=image.displayWidth;height=image.displayHeight
             durations.push(image.duration/1000);image.close()
          }
          decoder.close()
          return {frameCount,animated,width,height,totalMs:durations.reduce((a,b)=>a+b,0)}
       },clip.toString('base64'))
       console.log('Clip',clip.length,test)
       assert.equal(test.frameCount,count)
       assert(test.animated&&test.width<=880&&test.height<=592&&test.totalMs>1700&&test.totalMs<4400)
       if(process.env.STILLS)await fs.writeFile(path.join(process.env.STILLS,'motionNote.webp'),clip)
    }
    await select(count)
    assert.equal(await p.textContent('.mRail output'),'Now')
    assert(await p.isVisible('#mReturn'))
    await p.click('#mKeep')
    await p.locator('#overlay').waitFor({state:'hidden'})
    await p.reload({timeout:150000})
    await ready();await p.click('#notes')
    const item=p.locator('.mItem').first()
    await item.waitFor()
    const report=(await take('mDownload')).toString()
    assert(report.includes('<details class="run"')&&!report.toLowerCase().includes('<script'))
    assert(report.includes('&lt;b&gt;there&lt;/b&gt;'))
    const doc=await browser.newPage()
    await doc.setContent(report)
    await doc.click('summary')
    await doc.locator('.run img').first().evaluate(img=>img.decode())
    assert.equal(await doc.locator('.run img').count(),fallback?count:1)
    await doc.close()
    await item.click()
    assert.equal(await pic.getAttribute('src'),src)
    assert.equal(await p.textContent('#mLine'),line)
    assert.equal(await p.textContent('#mWhen'),stamp)
    assert.equal(await range.inputValue(),target)
    assert(await p.isVisible('.mPin')&&await p.isChecked('#mWith'))
    await select(0)
    await p.setViewportSize({width:426,height:790})
    assert(await p.locator('#overlay').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'Narrow overflow')
    await shot('motionNarrow')
    await back();await item.click()
    assert.equal(await range.inputValue(),target,'Cancel must retain the mark')
    await p.uncheck('#mWith')
    await p.click('#mKeep')
    await item.click()
    assert(!await range.count())
    assert.equal(await pic.getAttribute('src'),src)
    await back();await back()
    await p.setViewportSize({width:1120,height:710})
    await p.click('#options');await p.selectOption(option,'0');await back();await p.click('#go')
    await p.locator('#overlay').waitFor({state:'hidden'})
    const copies=await p.evaluate(()=>window.copies)
    await p.waitForTimeout(1666)
    assert.equal(await p.evaluate(()=>window.copies),copies,'No rolling capture when disabled')
    await press('b')
    await pic.waitFor()
    assert(!await range.count())
    assert.deepEqual(fail,[])
    console.log('Passed motion, pin, quote, rewind, cancel, persistence, privacy, resize and export.')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})

