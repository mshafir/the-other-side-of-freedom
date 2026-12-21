const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const path=require('node:path')
async function leaves(browser){
 const errors=[]
 const p=await browser.newPage({viewport:{width:1300,height:790},reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(e.message.slice(0,420)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,390))})
 try{
  const shot=async name=>{
    if(process.env.PLATES)await p.screenshot({path:path.join(process.env.PLATES,name+'.jpg'),quality:91})
  }
  const stats=()=>p.evaluate(()=>{
    const q=id=>document.querySelector('#'+id)
    return {image:q('sourceLeaf').naturalWidth,zoom:q('sourceLeaf').style.transform,
     overlap:q('leafIndex').getBoundingClientRect().top < q('paperRoom').querySelector('article').getBoundingClientRect().bottom-.5,
     top:q('leafTopic').textContent,side:q('paperRoom').scrollWidth-innerWidth,
     number:q('pageCounter').textContent}
  })
  await p.goto(pathToFileURL(path.join(__dirname,process.env.REAL?'Low-Water.html':process.env.BUILD||'simulation.html')).href,{timeout:150000})
  await p.click('#origins')
  await shot('readerIntro')
  await p.click('#openPapers')
  assert.equal(await p.locator('#leafIndex button').count(),26)
  for(let i=0;i<26;i++){
    if(i)await p.click('#afterLeaf')
    await p.locator('#sourceLeaf').evaluate(img=>img.decode())
    assert.equal((await stats()).number,(i+1)+' / 26')
    const read=await stats()
    assert(read.image>=930&&read.side<=1,JSON.stringify(read))
    await shot('readOriginal'+i)
    await p.click('#toDetail')
    assert.notEqual((await stats()).zoom,read.zoom)
    await shot('readZoom'+i)
  }
  let at=0
  for(const [width,height,i] of [[977,624,9],[1040,667,5],[1148,652,9],[720,492,11],[394,752,9],[442,801,2],[317,595,1],[1686,922,3],[441,692,15],[562,431,17],[1637,980,16],[801,608,20],[456,702,21],[622,442,22],[683,589,19],[399,671,18]]){
    await p.setViewportSize({width,height})
    await p.locator('#leafIndex button').nth(i).click()
    await p.locator('#sourceLeaf').evaluate(img=>img.decode())
    await p.click('#toDetail')
    const view=await stats()
    assert(!view.overlap&&view.side<=1,JSON.stringify(view))
    await shot('paperTest'+at++)
  }
  await p.click('#fitPaper')
  const fitted=await stats()
  await p.click('#biggerLeaf')
  await p.click('#biggerLeaf')
  const close=await stats()
  assert.notEqual(close.zoom,fitted.zoom)
  const b=await p.locator('#underGlass').boundingBox()
  await p.mouse.move(b.x+b.width/2,b.y+b.height/2)
  await p.mouse.down()
  await p.mouse.move(b.x+b.width*.81,b.y+b.height*.65,{steps:6})
  await p.mouse.up()
  assert.notEqual((await stats()).zoom,close.zoom)
  await p.keyboard.press('Home')
  assert.equal((await stats()).zoom,fitted.zoom)
  await p.keyboard.press('PageDown')
  assert.equal((await stats()).number,'20 / 26')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#openPapers')
  await p.locator('details:has(#readHouse)>summary').click()
  await p.click('#readHouse')
  await p.locator('#sourceLeaf').evaluate(img=>img.decode())
  assert.equal((await stats()).number,'15 / 26')
  assert((await stats()).top.includes('Fifty-six'))
  await p.click('#closePage')
  await p.waitForSelector('#readHouse')
  assert(await p.locator('#readHouse').evaluate(e=>e===document.activeElement))
  await p.click('#readBoards')
  await p.locator('#sourceLeaf').evaluate(img=>img.decode())
  assert.equal((await stats()).number,'21 / 26')
  assert((await stats()).top.includes('ground'))
  await p.keyboard.press('Escape')
  await p.waitForSelector('#readBoards')
  assert(await p.locator('#readBoards').evaluate(e=>e===document.activeElement))
  await p.keyboard.press('Escape')
  await p.waitForSelector('#go')
  assert.deepEqual(errors,[])
  console.log('Passed 26 originals, house and shutter shortcuts, zoom and drag, 16 layouts and keyboard return')
 }finally{await p.close()}
}
module.exports=leaves
if(require.main===module)(async()=>{
 const browser=await require('playwright').chromium.launch({channel:'chromium',args:['--enable-gpu']})
 try{await leaves(browser)}finally{await browser.close()}
})().catch(e=>{console.error((e.stack||String(e)).slice(0,676));process.exitCode=1})
