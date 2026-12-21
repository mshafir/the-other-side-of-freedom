// Only included by build:web. All filenames come from the local build.
// Keep the number of concurrent transfers small and show real byte progress.
function waterfrontLoader(){
 const sizes=WEB_SIZES
 const sizesSeen=new Map(),waiting=[]
 const box=document.getElementById('loadingWords')
 const note=document.createElement('span'),bar=document.createElement('progress')
 bar.setAttribute('aria-label','Loading Low Water')
 const total=Object.values(sizes).reduce((v,n)=>v+n,0)
 const retry=document.createElement('button')
 retry.textContent='Try again'
 retry.className='quietButton'
 retry.onclick=()=>location.reload()
 bar.max=total;bar.value=0
 box.replaceChildren(note,bar)
 let active=0,complete=0,broken=false,lastPercent=-1
 function progress(path,n){
    if(broken||!box.isConnected)return
    const size=sizes[path]
    if(size){
       const value=Math.min(n,size)
       complete+=value-(sizesSeen.get(path)||0)
       sizesSeen.set(path,value)
    }
    const percent=Math.min(99,Math.round(complete/total*100))
    if(lastPercent===percent)return
    bar.value=complete
    note.textContent=percent<99?'Loading the shore  ·  '+percent+'%':'Preparing the voyage…'
    lastPercent=percent
 }
 progress('',0)
 function problem(error){
    console.error('Unable to load part of the game',error)
    if(!box.isConnected||broken)return
    broken=true
    note.textContent='Part of the shore didn’t load. Check your connection and try again.'
    box.replaceChildren(note,document.createElement('br'),retry)
 }
 async function receive(path,timeout=22000,attempts=3){
    // On a slow connection let an active transfer finish. The timeout
    // measures time without any progress, not total travel time.
    for(let i=1;i<=attempts;i++){
       const cancel=new AbortController()
       let timer
       const reset=()=>{
          clearTimeout(timer)
          timer=setTimeout(()=>cancel.abort(),timeout)
       }
       try{
          reset()
          const response=await fetch(path,{signal:cancel.signal,mode:'same-origin',credentials:'omit',
            priority:path.startsWith('./speech/')?'high':'auto',cache:i===1?'default':'reload'})
          if(!response.ok)throw Error('HTTP '+response.status+' for '+path)
          if(!response.body||!sizes[path]){
             const data=await response.arrayBuffer()
             if(!data.byteLength)throw Error('Empty asset '+path)
             if(sizes[path])progress(path,data.byteLength)
             return data
          }
          const bytes=new Uint8Array(sizes[path]),reader=response.body.getReader()
          let got=0
          while(true){
             const {done,value}=await reader.read()
             if(done)break
             reset()
             bytes.set(value,got)
             got+=value.byteLength
             progress(path,got)
          }
          if(got!==bytes.length)throw Error('Incomplete asset '+path)
          return bytes.buffer
       }catch(e){
          if(i===attempts)throw e
          await new Promise(ready=>setTimeout(ready,175*i))
       }finally{clearTimeout(timer)}
    }
 }
 function pump(){
    while(active<9&&waiting.length&&!broken){
       const f=waiting.shift()
       active++
       receive(f.path).then(f.accept).catch(problem).finally(()=>{active--;pump()})
    }
 }
 function queue(path,accept){
    waiting.push({path,accept})
    pump()
 }
 function image(path,map,done){
    queue(path,bytes=>new Promise((ok,fail)=>{
       const pic=new Image()
       const src=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}))
       pic.onload=()=>{
          URL.revokeObjectURL(src)
          map.image=pic
          map.needsUpdate=true
          done()
          ok()
       }
       pic.onerror=()=>{URL.revokeObjectURL(src);fail(Error('Unreadable texture '+path))}
       pic.src=src
    }))
 }
 return {queue,image,problem,get busy(){return !!(broken||active||waiting.length)},
    sound:path=>receive(path,4400,2)}
}
