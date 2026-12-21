// Run after a strict simulation build. SAMPLES=/path/to/folder also writes
// raw signed 16-bit, 48 kHz stereo for a listening check.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve,join}=require('node:path')
const {writeFileSync,mkdirSync}=require('node:fs')
const people=[
   ['circle','homeThank',1],['circle','homeTwelve',-1],['circle','homeKeep',0],
   ['workshop','dinnerMonday',1],['home','dinnerGoodnight',-1],['office','officer',-1],
   ['tavern','postSay',1],['tavern','ivName',-1],['stable','mountIntro'],
   ['cooper','rollName'],['church','bRent',-1],['church','bRent2',0]
]
async function run(){
   const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
   const errors=[]
   try{
      const p=await browser.newPage()
      p.on('pageerror',e=>errors.push(e.message.slice(0,310)))
      await p.goto(pathToFileURL(resolve(__dirname,'..',process.env.BUILD||'simulation.html')).href,{timeout:120000})
      await p.waitForFunction(()=>window.loaded(),null,{timeout:62000})
      const listen=opts=>p.evaluate(opts=>window.listenInside(opts),opts)
      if(process.env.SAMPLES)mkdirSync(process.env.SAMPLES,{recursive:true})
      for(const rate of [44100,48000]){
        for(const [place,id,sign] of people){
           const r=await listen({rate,place,id})
           if(process.env.VERBOSE)console.log(JSON.stringify(r))
           assert(r.dry>.22&&r.dry<.61,'Dry impulse '+id)
           if(sign!==0){
              assert(r.at&&r.at.every(Number.isFinite),'Where is '+id)
              if(sign)assert.equal(Math.sign(r.initial),sign,id+' at the door')
              assert(Math.abs(r.after+r.initial)<.014,'Head turn '+id)
              if(Math.abs(r.initial)>.011){
                 assert.equal(r.left,Math.sign(r.initial),id+' first impulse')
                 assert.equal(r.right,-Math.sign(r.initial),id+' second impulse')
              }
           }else assert(!r.at&&r.initial===0&&r.after===0,'Keep Boston centred')
           if(id==='homeKeep')assert.equal(r.return,0,'No narrator echo')
           else assert(r.return>.021&&r.return<.201,'Excessive or absent echo '+id)
           if(place==='church')assert(r.late>.0011&&r.tail>.0004,'High ceiling')
           if(place==='circle')assert(!r.late&&!r.tail,'Small room')
           if(process.env.SAMPLES&&rate===48000){
              const data=await listen({rate,place,id,sample:true})
              writeFileSync(join(process.env.SAMPLES,id+'.s16'),Buffer.from(data,'base64'))
           }
        }
        for(const id of ['homeKeep','homeTwelve']){
           const mute=await listen({rate,place:'circle',id,off:true})
           assert(!mute.dry&&!mute.return&&!mute.tail,'Mute speech and room tail together')
        }
        for(const mode of ['passer','same','away','gone']){
           const r=await p.evaluate(opts=>window.soundOutside(opts),{rate,mode})
           if(process.env.VERBOSE)console.log(JSON.stringify(r))
           const [first,early,under,talking,middle,tail,end]=r.energy
           assert.equal(r.initial,'bblHere')
           assert(first>.21&&first<.52)
           if(mode==='away'){
              assert.equal(r.after,'bblHere')
              assert.deepEqual(r.waiting,[])
              assert(first>early&&early>talking&&talking>middle&&middle>tail&&tail<.01)
           }else{
              assert.equal(r.after,null)
              if(mode==='passer'){
                 assert.deepEqual(r.waiting,['thHold'])
                 assert(first>early&&early>under&&under>talking&&talking>middle&&middle>tail&&tail>0)
              }else assert(!under&&!talking&&!tail)
           }
           assert(end<.001,'Call still following us '+mode)
        }
        console.log('Passed 12 voices, two mutes and four street handoffs at',rate)
      }
      assert.deepEqual(errors,[])
   }finally{await browser.close()}
}
run().catch(e=>{console.error(String(e.stack||e).slice(0,1020));process.exitCode=1})
