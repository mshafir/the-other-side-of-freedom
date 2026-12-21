// Practice uses pictures from the playable scene, including its normal
// materials, camera and browser colour pipeline. Run after a simulation build.
// Each plate gets a clean page so the previous patrol/time of day can't leak in.
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const scenes={
  cover:'frontispiece',
  deck:'pilot0',
  wharf:'landing2',
  town:'sash-workshop-0',
  market:[133,67.14,120,51,-.058,0,1.637,1],
  night:[-5,75,-7,66,-.056,1,1.16],
  crown:'cider-7.56:3',
  ford:'rowview-0:3.85:2.4:0:0:0:.143',
  marsh:'cord--1:2:0:0:1',
  sunday:'watchford2'
}
// Run with --guide for the printed companion. Keep these out of the game payload.
const book={
  glass:'hook-1:2:.004:.008:.384:-3.442',
  knots:'saPlan7',
  visitors:'street:0:.19:2.164',
  painted:'rays:0:0:.419',
  banks:'mounted3',
  net:'net',
  roller:'shipSlip:.902',
  moored:'stowed8',
  slipping:'stowed13',
  strainer:'intake2',
  rising:'intake11',
  clay:'mark',
  orchard:'harvest',
  hive:'bees:0',
  brass:'bees:5',
  hollow:'bees:12',
  alley:'pins-roll',
  shutters:'western:4.71:1',
  discovery:'bkt-4-1-1.542',
  friends:'seat',
  answer:'rest-7.73:1',
  rightHere:'rest-9.18:1',
  afterKnock:'hall-7.58:0:-.193',
  afterwards:'rain:145:137:30:135:46:-.108:0:1.003',
  pads:[-151.823,13.483,-157,20.24,-.194,0,1.413,1],
  underLamp:[6,64,6,59,-.208,1,1.537,2],
  hoops:'casks:.865:3.009:.182:-.16:2.196',
  openOak:'oak1',
  closedOak:'oak6',
  soap:'oak4',
  token:'oak10',
  offer:'oak13',
  wager:'oak16',
  winnow:'winnow4',
  sweepings:'liner17',
  scooping:'winnow9',
  ralph:'bevel13',
  vendue:'bevel32',
  stamp:'bevel18',
  inches:'bevel24',
  slant:'bevel31',
  cutting:'bevel30',
  found:'bevel28',
  // Water Street, the settlement and the house behind it
  cochran:[73.691,33.091,72.487,25.674,0.117,0,1.501,1],
  deskByTheDoor:[72.415,28.8,74.93,27.217,-0.146,0,1.413,1],
  lever:"uprise:4:1.44:1:1",
  chip:"uprise:8:.169:1:1",
  hall:"case:1:-0.319:2.68:0.26:-2:0.008",
  phoebe:"case:2:3.324:1.741:4.27:.469:-.156:1.439:46",
  dresser:"case:1:4.448:1.107:4.385:.223:.062:1.491:42",
  curtain:"case:2:-2.407:1.06:-3.82:1.971:-.087:1.53:66",
  steps:"case:0:3.21:.614:4.229:-2.481:-.201",
  crank:"windKey:1.42:1:-.59",
  rings:"windKey:.722:-1",
  stile:"case:2:2.985:-1.668:3.071:-.191:-.22:1.393:64",
  greenChest:"cab:2:.31:.424",
  carried:"cab:15",
  seeThrough:"glass:1:0:0:11",
  guiding:"withGlass:2:4.264:1.397:3.625:2.605:-.125:1.31:35",
  rider:"ceramic:3:1:.417",
  watch:"medal:2",
  quill:"losses:8.21",
  pot:"guest:1:1.468",
  sheet:"guest:6:1.59",
  gravel:"sill:4.082:1.087:-.088:0:2",
  ridge:"sill:4.133:.994:-.094:1:2",
  stitch:[-7.099,76.2,-7.358,75.17,-.13,0,1.241,0],
  listen:"lean:-6.787:76.097:1:1:.425:.021:-.183:1",
  roll:"duty:21.982:9.625:16.544:1:1.512:1.581:-.164:43:0:3.372:9.919",
  post:"duty:40.1:9.625:16.544:1:1.724:1.553:-.14:38:0:3.298:9.355",
  waiting:"duty:21.762:6.58:10.562:0:1.424:1.6:-.092:49:1",
  underFlight:[38.889,51.813,30.319,47.39,0.081,0,1.533,1],
  askCilla:[36.612,50.39,33.164,47.9,0.032,0,1.539,1],
  hoisting:"frame:2",
  looseBoard:"frame:11",
  missed:"frame:9:slip",
  loop:"slats:2",
  pincers:"slats:7",
  between:"slats:14",
  receiving:"housepair:16:7.48:4.117:1.516:11.624:4.476:1.212:9.065",
  mothers:"cot:2:2",
  belowSill:"cot:10:2",
  evening:"peg:133.39:2:auto::::::warm",
  firstChair:"peg:133.37:2:1.971:1.533:-1.593:.061:1.187:.199:warm",
  spiral:"peg:-1:2:1.492:1.318:-1.493:1.505:.879:-2.082",
  roseCorner:[29.841,53.549,26.73,53.976,-0.229,0,0.791,1],
  eyes:"lean:-6.686:76.145:1:0:.463:.287:-.038"
}
async function run(){
  const guide=process.argv.includes('--guide')
  const keys=process.argv.slice(2).filter(k=>k!=='--guide')
  const frames=guide?book:scenes
  const dir=path.join(__dirname,guide?'../review/Brunswick-views':'stills')
  const browser=await chromium.launch(process.env.SWIFT?{args:['--enable-unsafe-swiftshader']}:{channel:'chromium',args:['--enable-gpu']})
  try{
    fs.mkdirSync(dir,{recursive:true})
    for(const key of keys.length?keys:Object.keys(frames)){
      assert(frames[key],key)
      const page=await browser.newPage({viewport:{width:1440,height:900}})
      const errors=[]
      page.on('pageerror',e=>errors.push(String(e.message).slice(0,350)))
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))})
      await page.goto(pathToFileURL(path.join(__dirname,process.env.BUILD||'simulation.html')).href,{timeout:150000})
      await page.waitForFunction(()=>window.loaded?.(),null,{timeout:58000})
      const result=await page.evaluate(input=>window.capturePractice(input),frames[key])
      assert.deepEqual(errors,[])
      assert(result.startsWith('data:image/webp;base64,')&&result.length>4800,'Empty plate for '+key)
      const image=Buffer.from(result.split(',')[1],'base64')
      fs.writeFileSync(path.join(dir,key+'.webp'),image)
      console.log(key,image.length)
      await page.close()
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(String(e.stack||e).slice(0,600));process.exitCode=1})
