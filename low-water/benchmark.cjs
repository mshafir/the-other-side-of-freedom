// Optional development benchmark. Build simulation.html with node build.cjs --simulation first.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const scenes={
 puddles:'rain:145:137:30:135:46:-.108:0:1.003',foam:'oak16',shale:[-152,14,-157,20.24,-.184],
 squall:'rain:71:134:67.3:120:65:-.214:1:1.196',
 garden:[-83.79,59.8,-81,59.4,-.543],wide:[-208,190,-215,189,-.175],trim:[107,115,101,99,-.237],
 hazel:[88.34,200.86,88.83,202.02,-.568,0,.917],railnut:[-65.36,179.14,-65.71,180,-.24],beds:[115,93,116,96,-.31],
 barn:[-26,210,-26,201,.175],cob:[-60,193,-59.3,191.2,.24],stubble:[-105,172,-108,158,-.08],
 stalks:{run:[-47,189,-70,197,.035],distance:29},maize:[378,-211,395,-214,-.08,.657],
 hedge:[201.4,5.363,201.52,3.87,-.18,0,1.135],orchard:[-218,189.56,-217,187.45,-.323],sash:'saPlan3',grain:'saPlan7',
 step:[6.322,58.412,6.724,56.361,-.158,1],horn:'watchman11',tavern:[-13.38,68.516,-8,61,-.164,1],post:[17.337,60.376,17.469,56,-.097,1],
 column:'column1',tailboard:'column8',hitch:'column13',lane:[-6,83,-6,40],shore:[5.2,10.4,9,-10],market:[128.6,56,121,49],candle:[138,63,136,60],
 workshop:'workshop',loaves:'bench-cook',pier:[208.8,2,122,-8],yard:[81,51,90,45],open:[105,161,40,80],
 jail:[181,116.8,183,122],church:[74,96,64,81],street:[148,34,61,34],mill:[-277,132,-278,150],
 over:[-162,83,-72,43],river:[8,-35,3,-62,.009,1,2.12],guard:[6,70,7,37,-.114,1],
 walk:'staff0',seat:'mounted2',deck:'pilot1',dive:'silt0',gravel:'sunken:18.356:-.37:0:0:0:3.51:1.189:1.711',sloop:'sailing-test',upstream:'landing0',wharf:'landing3',clerk:'landing7',
 drive:{run:[10,34,85,34,-.112],distance:68},race:{run:[110,111,181,111,-.117],distance:67},
 ferry:{run:[67,8,117,9,-.066],distance:43}
}
async function benchmark(){
 const b=await chromium.launch({channel:'chromium',args:['--enable-gpu']})
 try{
   const page=await b.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||840},deviceScaleFactor:+process.env.DPR||2})
   const failures=[]
   page.on('pageerror',e=>{failures.push(e.message);console.log('error',e.message.slice(0,414),e.stack?.slice(-419))})
   page.on('console',m=>{
     if(m.type()==='error'||/WebGL: INVALID_|Shader Error/.test(m.text())){
       failures.push(m.text())
       if(failures.length<=3)console.log(m.text().slice(0,925))
     }else if(process.env.STUDY&&m.text().startsWith('Shader'))console.log(m.text().slice(0,481))
   })
   const began=Date.now()
   await page.goto(pathToFileURL(join(__dirname,'simulation.html')).href,{timeout:135000})
   await page.waitForFunction(()=>window.loaded(),null,{timeout:60000})
   console.log('ready',Date.now()-began)
   if(process.env.STUDY)await page.evaluate(()=>window.studyPrograms=true)
   if(process.env.WARM)console.log('warm',await page.evaluate(()=>window.preloadGraphics()))
   const chosen=process.argv.slice(2)
   for(let key of chosen.length?chosen:Object.keys(scenes)){
     let row=await page.evaluate(([s,q,c])=>window.profileScene(s,q,c),[scenes[key],Number(process.env.Q||2),Number(process.env.FRAMES||64)])
     console.log(key,JSON.stringify(row))
   }
   if(failures.length)throw Error('Render failure '+failures[0].slice(0,400))
 }finally{await b.close()}
}
benchmark().catch(e=>{console.error(String(e).slice(0,660));process.exit(1)})

