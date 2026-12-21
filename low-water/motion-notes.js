// A short look back, only if enabled in Settings. The only input is
// this game's own finished WebGL canvas. No DOM, other tabs or sound.
// Encode off the render path, drop frames when busy, bound both the
// time span and number of pictures. Never write anything on a tick.
const recentPlay=(()=>{
 const length=4000,cadence=1000/15
 let w=0,h=0,cell,copy,type,previous=-1,next=0,inFlight=0,shots=[]
 function discard(){
    shots=[]
    previous=-1;next=0;w=h=0
    cell=copy=null
 }
 function sample(context){
    const at=Math.round(1000*time)
    if(previous>at||at-previous>550)discard()
    if(at<next||inFlight>=2||!canvas.width||!canvas.height)return
    try{
       const shrink=Math.min(1,880/canvas.width,592/canvas.height)
       const width=Math.max(1,Math.round(shrink*canvas.width)),height=Math.max(1,Math.round(shrink*canvas.height))
       if(!cell||width!==w||height!==h){
          discard()
          cell=document.createElement('canvas')
          cell.width=cell.height=2
          // A few engines can only read WebP. Single JPEG frames
          // still let the player review and mark any earlier moment.
          type=cell.toDataURL('image/webp').startsWith('data:image/webp;')?'image/webp':'image/jpeg'
          cell.width=w=width;cell.height=h=height
          copy=cell.getContext('2d',{alpha:false})
       }
       next=Math.max(at+cadence*.54,next+cadence)
       previous=at
       while(shots.length&&(shots[0].at<at-length||shots.length>=62))shots.shift()
       const record={at,...context()}
       copy.drawImage(canvas,0,0,w,h)
       cell.toBlob(blob=>{
          inFlight--
          if(!blob||!shots.includes(record))return
          const reader=new FileReader()
          reader.onload=()=>{
             if(shots.includes(record))record.frame=reader.result
          }
          reader.readAsDataURL(blob)
       },type,.791)
       shots.push(record)
       inFlight++
    }catch{discard()}
 }
 function recent(p){
    if(!prefs.motion||!p.frame)return
    const now=Math.round(1000*time)
    const strip=shots.filter(s=>s.frame&&s.at<now&&s.at>=now-length)
    if(strip.length<2)return
    const {stamp,frame,scene,quote,title}=p
    return {w,h,strip,now:{stamp,frame,scene,quote,title,at:now}}
 }
 return {discard,sample,recent}
})()

// Assemble already encoded, opaque WebP pictures with their original
// time intervals. This keeps export synchronous with the Save gesture
// and avoids another encoder, playback session or permission prompt.
// https://developers.google.com/speed/webp/docs/riff_container
function joinPictures({w,h,strip,now}){
 if(!strip.length||strip.length>62||w<1||h<1||w>880||h>592)return
 const byteSpan=(n,size)=>Array.from({length:size},(_,i)=>n>>>(8*i)&255)
 const u24=n=>byteSpan(n,3),text=s=>Array.from(s,c=>c.charCodeAt(0))
 const header=(id,n)=>[...text(id),...byteSpan(n,4)]
 const chunks=[new Uint8Array([...header('VP8X',10),2,0,0,0,...u24(w-1),...u24(h-1),
    ...header('ANIM',6),0,0,0,255,0,0])]
 for(let i=0;i<strip.length;i++){
    const {frame,at}=strip[i],prefix='data:image/webp;base64,'
    if(!frame.startsWith(prefix))return
    const span=atob(frame.slice(prefix.length))
    if(span.slice(0,4)!=='RIFF'||span.slice(8,12)!=='WEBP')return
    const bytes=Uint8Array.from(span,c=>c.charCodeAt(0)),info=new DataView(bytes.buffer)
    let payload=null
    for(let j=12;j+8<=span.length;){
       const name=span.slice(j,j+4)
       const size=info.getUint32(j+4,true),end=j+8+size+(size&1)
       if(end>span.length)return
       if(name==='VP8 '||name==='VP8L'){payload=bytes.subarray(j,end);break}
       j=end
    }
    if(!payload)return
    const hold=i===strip.length-1?Math.max(66,now.at-at):strip[i+1].at-at
    chunks.push(new Uint8Array([...header('ANMF',16+payload.length),0,0,0,0,0,0,
       ...u24(w-1),...u24(h-1),...u24(clamp(hold,16,600)),2]),payload)
 }
 const total=chunks.reduce((size,c)=>size+c.length,4)
 const packed=new Uint8Array(total+8)
 packed.set([...header('RIFF',total),...text('WEBP')])
 let offset=12
 for(let c of chunks){packed.set(c,offset);offset+=c.length}
 return packed
}
function webpString(bytes){
 let data=''
 for(let i=0;i<bytes.length;i+=16384)data+=String.fromCharCode(...bytes.subarray(i,i+16384))
 return 'data:image/webp;base64,'+btoa(data)
}

// Scrubbing never moves the character or rewinds the campaign. Keep
// the pin with its picture, even when previewing another part of the clip.
const isPlayPicture=src=>typeof src==='string'&&/^data:image\/(jpeg|webp);base64,/.test(src)
function playStrip(view,p,frame,add,placeMark,kept){
 const {strip,now}=p.motion
 const list=[...strip,now],end=strip.length
 const rail=add(view,'div','','mRail')
 const button=(parent,label,id)=>{
    const b=add(parent,'button',label,'quietButton')
    b.id=id
    return b
 }
 const play=button(rail,'Play','mPlay')
 const slow=button(rail,'½ speed','mSlow')
 slow.setAttribute('aria-pressed','false')
 const slider=add(rail,'input'),when=add(rail,'output')
 slider.id='mSlide'
 slider.setAttribute('aria-label','Review the last few seconds')
 slider.type='range';slider.min=0;slider.max=end;slider.step=1
 when.htmlFor=slider.id
 const choices=add(view,'div','','mOptions')
 const keepLabel=add(choices,'label'),keep=add(keepLabel,'input')
 keep.type='checkbox';keep.id='mWith';keep.checked=kept
 keepLabel.append(' Keep motion with this note')
 const returnTo=button(choices,'Return to mark','mReturn')
 if(strip[0].frame.startsWith('data:image/webp;base64,')){
    const download=button(choices,'Download clip','mWebp')
    download.onclick=()=>{
       const bytes=joinPictures(p.motion)
       if(!bytes)return
       const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
       const a=add(document.body,'a');a.download='Low-Water-'+p.id+'.webp'
       a.href=url;a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
    }
 }
 let index=p.selected??end,pinned=p.mark?index:-1
 let run=0,rate=1,elapsed=0,last=0
 function show(i){
    index=i
    const picture=list[i]
    const {frame:src,at,stamp,quote,scene,title=p.title}=picture
    if(!isPlayPicture(src))return
    if(p.frame!==src)frame.img.src=src
    Object.assign(p,{title,frame:src,stamp,quote,scene,selected:i})
    frame.img.alt=title
    $('mTitle').textContent=title
    $('mWhen').textContent=stamp
    $('mLine').textContent=quote
    $('mLine').hidden=!quote
    slider.value=i
    when.textContent=i===end?'Now':'−'+((now.at-at)*.001).toFixed(2)+' s'
    slider.setAttribute('aria-valuetext',when.textContent)
    returnTo.hidden=pinned<0||i===pinned
    placeMark(frame.ink,i===pinned?p.mark:null)
 }
 function stop(){
    cancelAnimationFrame(run);run=0
    play.textContent='Play'
 }
 function advance(t){
    if(!slider.isConnected||!paused)return stop()
    elapsed+=Math.max(0,t-last)*rate
    last=t
    let i=index
    while(i<end&&list[i+1].at<=elapsed)i++
    if(i!==index)show(i)
    if(i===end)stop()
    else run=requestAnimationFrame(advance)
 }
 play.onclick=()=>{
    if(run)return stop()
    if(index===end)show(0)
    elapsed=list[index].at;last=performance.now()
    play.textContent='Pause'
    run=requestAnimationFrame(advance)
 }
 slow.onclick=()=>{
    rate=rate===1?.5:1
    slow.setAttribute('aria-pressed',String(rate!==1))
 }
 slider.oninput=()=>{stop();show(+slider.value)}
 returnTo.onclick=()=>{stop();show(pinned)}
 show(index)
 return {
    pin(){stop();pinned=index;returnTo.hidden=true},
    clear(){stop();pinned=-1;returnTo.hidden=true},
    finish(){
       stop()
       if(pinned>=0)show(pinned)
       if(!keep.checked){delete p.motion;delete p.selected}
    }
 }
}
function putMotionInReport(a,clip,add){
 const details=add(a,'details','','run')
 const packed=joinPictures(clip)
 add(details,'summary',packed?'Play motion':'Review pictures')
 if(packed){
    const img=add(details,'img')
    img.alt='The moments before the note, without sound'
    img.src=webpString(packed)
 }else {
    const grid=add(details,'div','','strip')
    for(const {frame} of clip.strip)if(isPlayPicture(frame))add(grid,'img').src=frame
 }
}

