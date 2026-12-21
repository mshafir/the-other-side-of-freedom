
// A review notebook lives outside the journey. The player chooses every
// picture. Neither photographs nor comments are sent to a server.
const notebook=(()=>{
 const records=new Map()
 let database=null,pending=null,sessionOnly=false
 function connect(){
    if(pending)return pending
    pending=new Promise(resolve=>{
       const offline=()=>{sessionOnly=true;resolve()}
       try{
          const request=indexedDB.open(mainSaveKey+'.pictures',1)
          request.onupgradeneeded=()=>request.result.createObjectStore('marks',{keyPath:'id'})
          request.onerror=request.onblocked=offline
          request.onsuccess=()=>{
             database=request.result
             database.onversionchange=()=>{database.close();database=null;sessionOnly=true}
             let list
             try{list=database.transaction('marks').objectStore('marks').getAll()}catch{offline();return}
             list.onerror=offline
             list.onsuccess=()=>{
                for(let row of list.result)if(row&&Number.isFinite(row.id)&&typeof row.comment==='string')records.set(row.id,row)
                resolve()
             }
          }
       }catch{offline()}
    })
    return pending
 }
 async function write(row,remove=false){
    await connect()
    if(remove)records.delete(row.id);else records.set(row.id,row)
    if(!database)return false
    return new Promise(resolve=>{
       try{
          const tx=database.transaction('marks','readwrite'),out=tx.objectStore('marks')
          if(remove)out.delete(row.id);else out.put(row)
          tx.oncomplete=()=>resolve(true)
          tx.onabort=tx.onerror=()=>{sessionOnly=true;resolve(false)}
       }catch{sessionOnly=true;resolve(false)}
    })
 }
 function pictureContext(){
    const sec=Math.floor(journey.session),stamp=Math.floor(sec/60)+'m '+String(sec%60).padStart(2,'0')+'s'
    const active=voiceId!=null&&time<until
    const last=active?voiceId:time-until<5?lastLine:null
    const speaker=active?$('sub').querySelector('span')?.textContent:null
    const line=last!=null?lineText(last):''
    const name=last!=null?speaker||titles[roleOf(last)]||'':''
    const xyz=C.position.toArray().map(v=>+v.toFixed(2)).join(', ')
    const look=C.getWorldDirection(new V()).toArray().map(v=>+v.toFixed(3)).join(', ')
    const scene=[activity?.kind||room||'walk',String(last??''),xyz,look].filter(Boolean).join('  ·  ')
    const deck=inPrologue&&activity?.kind==='pilot'?activity:null
    const landing=activity?.kind==='landing'?activity:null
    const scow=activity?.kind==='soundings'
    const where=!phase&&!room&&!inPrologue&&!landing&&!rowTask?currentPlace():'Brunswick'
    const title=where!=='Brunswick'?where:savedPlace({journey,position:[x,z],phase,room,fitted,deck,landing,scow})
    return {title,stamp:(journey.skip?'Practice   ·   ':'')+stamp,scene,
       quote:line?(name?name+'   /   ':'')+line:''}
 }
 function snapshot(){
    // The canvas does not preserve its back buffer. Copy it in this same
    // task, with the world clock paused. A failed read still permits a note.
    let frame=''
    try{
       render()
       const shot=document.createElement('canvas')
       const factor=Math.min(1,1280/canvas.width,936/canvas.height)
       shot.width=Math.round(canvas.width*factor);shot.height=Math.round(canvas.height*factor)
       shot.getContext('2d').drawImage(canvas,0,0,shot.width,shot.height)
       frame=shot.toDataURL('image/jpeg',.888)
    }catch{}
    const cur=packWalk()
    const game={lowWater:1,current:cur,sunday:readWalk(true)}
    const replay=!journey.skip&&isCopy(game)?JSON.parse(JSON.stringify(game)):null
    const p={id:Date.now(),frame,comment:'',mark:null,replay,...pictureContext()}
    const motion=recentPlay.recent(p)
    if(motion){p.motion=motion;p.selected=motion.strip.length}
    return p
 }
 const chronological=()=>Array.from(records.values()).sort((a,b)=>a.id-b.id)
 function placeMark(node,mark){
    node.hidden=!mark
    if(!mark)return
    node.style.left=100*clamp(mark[0])+'%';node.style.top=100*clamp(mark[1])+'%'
 }
 function add(parent,type,content,style=''){
    const e=document.createElement(type)
    if(content)e.textContent=content
    if(style)e.className=style
    parent.append(e)
    return e
 }
 function picture(parent,p){
    if(typeof p.frame!=='string'||!isPlayPicture(p.frame))return null
    const shot=add(parent,'div','','mPrint'),img=add(shot,'img')
    img.alt=p.title;img.src=p.frame;img.draggable=false
    const ink=add(shot,'i','','mPin')
    placeMark(ink,p.mark)
    return {shot,ink,img}
 }
 function report(){
    const doc=document.implementation.createHTMLDocument('Low Water · Play notes')
    const meta=doc.createElement('meta');meta.setAttribute('charset','utf-8');doc.head.prepend(meta)
    const size=doc.createElement('meta');size.name='viewport';size.content='width=device-width,initial-scale=1'
    doc.head.append(size)
    add(doc.head,'style',`
     *{box-sizing:border-box}body{max-width:1000px;margin:4vh auto 11vh;padding:2vw 5vw;background:#f6f2e8;color:#202c2a;font:19px/1.4 Georgia,serif}h1{font-size:clamp(2.6em,9vw,6em);line-height:1.08;margin:.27em 0}h1,h2{font-weight:400;letter-spacing:-.035em}article{border-top:1px solid #ab9576;padding:1em 0 2em;break-inside:avoid}h2{font-size:1.7em;margin:.23em 0 .68em}
     .stamp{font:600 .7em system-ui;letter-spacing:.115em;text-transform:uppercase;color:#784520}p{font-size:1.15em;white-space:pre-wrap;overflow-wrap:anywhere}blockquote{font-size:.94em;margin:.8em 0 1.23em;padding:.46em 1em;border-left:2px solid #a1784b;font-style:italic}small{color:#4d615e;font:12px/1.5 monospace;overflow-wrap:anywhere}
     .run{margin:.8em 0;color:#714520}.run summary{cursor:pointer}.run img{max-width:100%;max-height:64vh;display:block;margin:.8em auto}.run .strip{display:grid;grid-template-columns:repeat(3,1fr);gap:.35em}.run .strip img{width:100%;margin:0}@media print{.run{display:none}}
     .mPrint{position:relative;display:table;margin:auto}.mPrint img{display:block;max-width:100%;max-height:68vh}.mPin{position:absolute;width:5.2%;min-width:24px;aspect-ratio:1;transform:translate(-50%,-50%);border:3px solid #ffe2a2;border-radius:50%;box-shadow:0 0 1px 2px #602111,0 0 3px 2px #602111 inset}@media print{body{padding:0;margin:0;font-size:14px}.mPrint img{max-height:55vh}}`)
    const body=doc.body
    add(body,'header','The Other Side of Freedom   /   Play notes','stamp')
    add(body,'h1','Low Water')
    let count=0
    for(const row of chronological()){
       const a=add(body,'article')
       add(a,'div',String(++count).padStart(2,'0')+'   /   '+row.stamp,'stamp')
       add(a,'h2',row.title)
       picture(a,row)
       if(row.motion)putMotionInReport(a,row.motion,add)
       if(row.comment)add(a,'p',row.comment)
       if(row.quote)add(a,'blockquote',row.quote)
       add(a,'small',row.scene)
    }
    const data=new Blob(['<!doctype html>\n',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'})
    const url=URL.createObjectURL(data)
    const link=add(document.body,'a');link.download='Low-Water-play-notes.html'
    link.href=url;link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 function momentEditor(p,quick=false){
    const kept=records.has(p.id)
    menuHTML(`<section class="detailPage mPage" aria-label="Play note">
      <div class="heading"><button class="quietButton" id="closePage">← Back</button><span class="micro">Low Water &nbsp; / &nbsp; <span id="mWhen"></span></span></div>
      <div class="mSplit"><div id="mView"></div><div class="mWriting">
      <h2 id="mTitle"></h2><blockquote id="mLine"></blockquote>
      <label class="micro" for="mText">Note</label>
      <textarea rows="4" id="mText" placeholder="What caught your attention?"></textarea>
      <div class="choices"><button class="mainButton" id="mKeep">${quick?'Save and resume':'Save note'}</button>
      ${kept?'<button class="quietButton" id="mDelete">Remove</button>':''}
      ${kept&&p.replay&&isCopy(p.replay)?'<button class="quietButton" id="mPlace">Download save</button>':''}</div>
      <small class="mHelp" id="mHelp" role="status"></small>
      </div></div></section>`,true)
    const stay=()=>$('mText')===area
    const area=$('mText'),hint=$('mHelp')
    area.value=p.comment
    $('mWhen').textContent=p.stamp
    $('mTitle').textContent=p.title
    $('mLine').textContent=p.quote
    $('mLine').hidden=!p.quote
    const view=$('mView')
    const frame=picture(view,p)
    const reel=frame&&p.motion&&playStrip(view,p,frame,add,placeMark,kept)
    if(frame){
      const tip=add(view,'small','Click the picture to mark a detail.','mHelp')
      const clear=add(tip,'button','Clear mark','quietButton')
      clear.hidden=!p.mark
      clear.onclick=()=>{reel?.clear();p.mark=null;placeMark(frame.ink,null);clear.hidden=true}
      frame.shot.onclick=e=>{
         const r=frame.shot.getBoundingClientRect()
         p.mark=[clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]
         reel?.pin()
         placeMark(frame.ink,p.mark);clear.hidden=false
      }
    }else add(view,'p','Picture unavailable. You can still save the words and location.')
    hint.textContent=sessionOnly?'Browser storage is unavailable. Download notes before leaving.':
      kept&&p.replay?'Download save keeps the nearest checkpoint for the Saves menu.':
      'Private to this browser. Open Notes to download your pictures and comments.'
    const cancel=()=>quick?playFrom('resume'):collection()
    $('closePage').onclick=cancel
    const save=$('mKeep')
    save.onclick=async()=>{
       save.disabled=true
       reel?.finish()
       p.comment=area.value.trim()
       const stored=await write(p)
       if(!stay())return
       if(!stored)return collection('Kept for this session. Download notes before leaving.')
       if(quick)playFrom('resume')
       else collection('Note saved.')
    }
    if($('mPlace'))$('mPlace').onclick=()=>downloadCopy(p.replay)
    if($('mDelete'))$('mDelete').onclick=async e=>{
       if(!e.currentTarget.dataset.again){
          e.currentTarget.dataset.again='1'
          e.currentTarget.textContent='Remove this note?'
          return
       }
       const ok=await write(p,true)
       if(stay())collection(ok?'Note removed.':'Only removed for this session.')
    }
    area.onkeydown=e=>{
       if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();save.click()}
    }
    if(!handsOnPad.using)area.focus({preventScroll:true})
 }
 function collection(msg=''){
    menuHTML(`<section class="detailPage mPage">
     <div class="heading"><button class="quietButton" id="closePage">← Back</button><span class="micro">Low Water &nbsp; / &nbsp; Private to this browser</span></div>
     <h2>Play notes</h2><div class="choices">
     ${started&&!finished?'<button id="mNew" class="mainButton">Mark this moment</button>':''}
     <button id="mDownload" class="quietButton" disabled>Download notes</button></div>
     <div class="mHelp" role="status" id="mInfo"></div>
     <div id="mList"></div></section>`,true)
    const list=$('mList')
    if($('mNew'))$('mNew').onclick=()=>momentEditor(snapshot())
    $('mDownload').onclick=report
    $('closePage').focus({preventScroll:true})
    connect().then(()=>{
       if($('mList')!==list)return
       $('mInfo').textContent=msg||(sessionOnly?'Download notes before leaving. Storage unavailable.':
         records.size?'Open a picture to edit your note. Download all as a single page.':'Press B during play to keep a picture, the current line and a comment. Nothing is sent anywhere.')
       $('mDownload').disabled=!records.size
       for(const row of chronological().reverse()){
          const item=add(list,'button','','mItem')
          picture(item,row)
          add(item,'small',row.stamp+(row.motion?'   /   Motion':''),'micro')
          add(item,'strong',row.title)
          add(item,'span',row.comment||row.quote)
          item.onclick=()=>momentEditor({...row})
       }
    })
 }
 function quick(){
   if(!started||paused||transition||finished)return
   pause()
   connect()
   momentEditor(snapshot(),true)
 }
 return {collection,quick,sample:()=>recentPlay.sample(pictureContext)}
})()

