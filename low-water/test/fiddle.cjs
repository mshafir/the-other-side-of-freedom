// Audio unit test. No build or audio output device required.
// SAMPLES=folder keeps stereo 48kHz PCM renders.
const {chromium}=require('playwright')
const {readFileSync,readdirSync,mkdirSync,writeFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const dir=join(__dirname,'..')
async function main(){
 const data=Object.fromEntries(readdirSync(join(dir,'fiddle')).filter(f=>f.endsWith('.mp3'))
    .map(f=>[f.slice(0,-4),readFileSync(join(dir,'fiddle',f)).toString('base64')]))
 const browser=await chromium.launch()
 try{
    const p=await browser.newPage()
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.addScriptTag({content:'const {sin,cos}=Math,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));\n'+
      ['country-dances','string-player'].map(f=>readFileSync(join(dir,f+'.js'),'utf8')).join('\n')})
    for(let i=0;i<4;i++){
       const result=await p.evaluate(async({data,i,keep})=>{
          const sampleRate=48000
          const nFrames=[15,42,76,49][i]*sampleRate
          const ctx=new OfflineAudioContext(2,nFrames,sampleRate)
          const clips={}
          await Promise.all(Object.entries(data).map(async([name,s])=>{
             clips[name]=await ctx.decodeAudioData(Uint8Array.fromBase64(s).buffer)
          }))
          const rack=stringPlayer(ctx,clips,ctx.destination)
          if(!i){
             for(const [j,key] of [55,62,69,76].entries())rack.play({kind:'P',at:j*.293,key,length:.627,level:.684})
          }
          rack.begin(i?.3:1.638)
          const m=fiddlePerformance(i,[121,124,137,154][i],rack)
          const origin=i?.3:1.638
          let hand=0
          while(!m.ready&&m.elapsed<90){
             m.tick(1/43)
             if(m.beat>=hand){
                rack.hit(false,origin+m.elapsed)
                if(hand%6){
                   rack.hit(true,origin+m.elapsed+.153,.81)
                   rack.hit(true,origin+m.elapsed+.317,.79)
                }
                hand+=m.bar
             }
             if(i===2&&m.beat>62)m.steer(161)
          }
          const out=await ctx.startRendering()
          const a=out.getChannelData(0),b=out.getChannelData(1)
          let max=0,energy=0,quiet=0,most=0
          let bytes=keep?new Int16Array(nFrames*2):null
          for(let f=0;f<sampleRate*(origin+m.end-.113);f++){
             max=Math.max(max,Math.abs(a[f]),Math.abs(b[f]))
             energy+=(a[f]**2+b[f]**2)/2
             if(Math.abs(a[f])+Math.abs(b[f])>.003)quiet=0
             if(f>sampleRate*(origin+.2))most=Math.max(most,++quiet)
             if(bytes){bytes[f*2]=a[f]*32110;bytes[f*2+1]=b[f]*32110}
          }
          if(bytes)window.raw=new Uint8Array(bytes.buffer)
          return {part:i,voices:Object.keys(clips).length,notes:m.score.length,beats:m.beats,
             seconds:m.end,peak:max,rms:Math.sqrt(energy/(sampleRate*m.end)),pause:most/sampleRate,n:bytes?.byteLength}
       },{data,i,keep:!!process.env.SAMPLES})
       console.log(result)
       if(process.env.SAMPLES){
          const chunks=[]
          for(let j=0;j<result.n;j+=393216){
             chunks.push(Buffer.from(await p.evaluate(n=>window.raw.slice(n,n+393216).toBase64(),j),'base64'))
          }
          mkdirSync(process.env.SAMPLES,{recursive:true})
          writeFileSync(join(process.env.SAMPLES,'dance-'+i+'.pcm'),Buffer.concat(chunks))
       }
       assert.equal(result.beats,[24,72,144,96][i])
       assert(result.peak>0.13&&result.peak<.91)
       assert(result.rms>.021&&result.rms<.09)
       assert(result.pause<.74)
       assert.deepEqual(errors,[])
    }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
