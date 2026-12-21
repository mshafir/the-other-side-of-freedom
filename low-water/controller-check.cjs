// Run with node controller-check.cjs after npm run build. Supply button and
// axis samples via the browser Gamepad interface to the shipping animation
// loop. No access to the simulation, debug state, user's browser or saves.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
async function verify(){
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
 try{
    const page=await browser.newPage({viewport:{width:1227,height:728}})
    const errors=[],checks=[]
    page.on('pageerror',e=>errors.push(e.message.slice(0,500)))
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,230))})
    await page.addInitScript(()=>{
      const buttons=Array.from({length:17},()=>({value:0,pressed:false,touched:false}))
      const pad={id:'DualSense',index:0,connected:true,mapping:'standard',buttons,axes:[0,0,0,0]}
      let ticks=0
      Object.defineProperty(navigator,'getGamepads',{value:()=>{ticks++;return pad.connected?[pad]:[]}})
      window.input=async (button,axes,frames)=>{
         for(let i=0;i<buttons.length;i++){
            const b=buttons[i]
            b.touched=b.pressed=button.includes(i)
            b.value=+b.pressed
         }
         pad.axes=axes
         pad.connected=!!frames
         const mark=ticks
         for(let i=0;i<120&&ticks-mark<Math.max(frames,1);i++)await new Promise(requestAnimationFrame)
         if(mark===ticks)throw Error('Gamepad not read')
      }
      const Audio=window.AudioContext
      window.AudioContext=class extends Audio{constructor(...arg){super(...arg);window.soundContext=this}}
    })
    const t0=Date.now()
    await page.goto(pathToFileURL(join(__dirname,'Low-Water.html')).href,{timeout:120000})
    const id=()=>page.evaluate(()=>document.activeElement?.id)
    const text=key=>page.locator(key).textContent({timeout:1800})
    const sample=(k=[],axes=[0,0,0,0],n=2)=>page.evaluate(([k,a,n])=>window.input(k,a,n),[k,axes,n])
    const tap=async k=>{await sample([k]);await sample()}
    const select=async target=>{
       for(let i=0;i<18&&await id()!==target;i++)await tap(13)
       assert.equal(await id(),target)
       await tap(0)
    }
    const milestone=s=>checks.push(s+' '+((Date.now()-t0)/1000).toFixed(1)+'s')
    await page.locator('#go').waitFor({timeout:120000})
    milestone('Title')
    await sample()
    await tap(2)
    assert.equal(await id(),'go')
    await select('controls')
    assert.match(await text('.padKeys'),/R2/)
    await tap(1)
    await select('practice')
    await select('tryMarket')
    await page.locator('#overlay').waitFor({state:'hidden'})
    await sample([],[0,-.362,.148,0],5)
    assert.equal(await text('#contact'),'×')
    assert.match(await text('#map'),/△/)
    milestone('Practice')
    await tap(3)
    await page.locator('#folio').waitFor()
    await sample([],[0,0,-.456,.351],5)
    await tap(0)
    await tap(1)
    await page.locator('#folio').waitFor({state:'hidden'})
    await page.keyboard.press('c')
    assert.equal(await text('#contact'),'E')
    await page.waitForFunction(()=>window.soundContext?.state==='running')
    milestone('Switch devices and play audio')
    await sample([2],[0,-.59,0,0],4)
    await sample([],[],0)
    await page.locator('#go').waitFor()
    assert.equal(await text('#contact'),'E')
    assert.match(await text('.place'),/Paused/)
    assert.deepEqual(errors,[])
    milestone('Disconnect')
    console.log(checks.join('   '))
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(String(e.stack||e).slice(0,850));process.exitCode=1})

