// The browser autosave follows the current journey. Kept copies survive
// Begin again. Each includes the corresponding Sunday, so going back never
// takes choices made by a different Boston into the next night.
const copiesKey=mainSaveKey+'.copies',maxCopies=7
function savedPlace(p){
 const j=p.journey
 if(p.deck)return p.deck.step>=9?'At sea · Alongside':p.deck.step>4?'At sea · The ninth day':p.deck.step===4?'At sea · On watch':p.deck.step>=2?'At sea · The torn sail':'At sea · The bread box'
 if(p.landing)return p.landing.step>=3?'Brunswick · At the ledger':'Approaching the wharves'
 if(p.phase===4)return p.room==='circle'?'New York · At the table':'New York · Upstairs'
 if(p.room==='office'||p.phase===3&&(j.ashore||j.onStage))return 'Staten Island'
 if(p.phase===3&&j.loose)return 'Off Staten Island'
 if(p.phase===2&&j.rest)return j.underThorn===4?'Seven that evening':'Under the branches'
 if(p.phase)return ['','Sunday night','The far bank','The salt marsh','New York'][p.phase]
 if(p.scow)return 'The long wharf · Aground'
 if(p.room==='workshop'&&!p.fitted)return 'Brunswick · At the bench'
 if(p.room==='lease')return 'Brunswick · The stone house'
 if(p.room==='home')return 'Brunswick · Supper'
 if(j.rear?.day===j.day&&j.rear.stage==='wait'&&j.rear.invited&&Math.abs(p.position[1]-108)<10)return 'Upper road · By the cart'
 if(p.room&&Object.hasOwn(places,p.room)&&places[p.room].name)return 'Brunswick · '+places[p.room].name
 if(j.day===0&&j.jail>0&&j.jail<5)return 'Brunswick · The jail'
 if(j.day===1&&j.ferry===3)return 'Brunswick · The long wharf'
 if(j.day===2&&j.watch===2)return 'Brunswick · Following the watch'
 return ['Brunswick · After work','Brunswick · The ferry','Brunswick · Sunday'][j.day]
}
function copyName(p){
 const when=new Date(p.savedAt)
 const date=when.toLocaleDateString(undefined,{month:'short',day:'numeric'})
 const clock=when.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})
 const n=Object.values(p.threads).filter(t=>t?.complete).length
 return [date+' · '+clock,p.journey.session>=60?clockNote(p.journey.session):'First minute',n?n+(n===1?' story':' stories'):''].filter(Boolean).join('   ·   ')
}
// Only plain data from this save format can reach the resume routines.
// Text from the file is never used for markup or as a URL.
function soundRecord(p){
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
 const between=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n
 const vec=(v,n)=>Array.isArray(v)&&v.length>=n&&v.length<=8&&v.every(x=>Number.isFinite(x)&&abs(x)<100000)
 const j=p?.journey
 if(!plain(p)||p.schema!==WALK_FORMAT||!plain(j)||j.skip||!plain(p.threads)||
    ![j.comments,j.kits,j.visits,j.choices,j.seen].every(plain)||
    !between(j.day,2)||!between(p.phase,4)||!between(j.jail,5)||!between(j.ferry,5)||
    !Number.isFinite(j.session)||j.session<0||j.session>1e8||!vec(p.position,2)||
    !Number.isSafeInteger(p.savedAt)||abs(p.savedAt)>8.6e15||!Array.isArray(p.spoken)||!between(p.studied,4)||
    typeof p.room!=='string'||!Object.values(p.threads).every(plain))return false
 // The hands address real places on a table. Keep a malformed
 // imported position from indexing a missing cup or a turn of wool.
 for(const [field,end]of [['cupTries',1e7],['loopTurns',20],['toyRecord',1e7],['toyTries',1e7],['toyHits',1e7]]){
    if(field in j.comments&&!between(j.comments[field],end))return false
 }
 if(j.showers&&(!plain(j.showers)||!between(j.showers.day,2)||!Number.isFinite(j.showers.begin)||
    j.showers.begin>j.session||j.showers.begin<0||j.showers.local!=null&&typeof j.showers.local!=='boolean'))return false
 if(j.lawn&&(!plain(j.lawn)||!between(j.lawn.day,2)||!Array.isArray(j.lawn.boots)||
    !between(j.lawn.away??0,7)||!between(j.lawn.together??0,7)||j.lawn.boots.length>17||!j.lawn.boots.every(b=>vec(b,6)&&between(b[0],2)&&b[1]>=0&&b[1]<=1&&b[2]>=0&&b[2]<=1&&between(b[4],1)&&b[5]>0&&b[5]<=1)||
    !between(j.lawn.helps,1e6)||!between(j.lawn.miss,1e6)))return false
 if(p.stairs&&(!vec(p.stairs,6)||p.stairs.length!==6||!between(p.stairs[0],2)||![-1,0,1].includes(p.stairs[1])||
    abs(p.stairs[2])>=caseExtent.right||abs(p.stairs[3])>=caseExtent.back||abs(p.stairs[5])>1.34))return false
 if(p.gallery&&!gaolRound.valid(p.gallery))return false
 const loaf=p.threads.bread
 if(loaf&&(!between(loaf.loaf??0,3)||loaf.stage===2&&(loaf.loaf??0)>2))return false
 if(p.deck&&(!between(p.deck.step,12)||!Number.isFinite(p.deck.u)||!Number.isFinite(p.deck.v)))return false
 if(p.landing&&(!between(p.landing.step,9)||!between(p.landing.section??0,3)))return false
 if(p.scow&&(!vec(p.scow.from,2)||!Number.isFinite(p.scow.u)||!Number.isFinite(p.scow.v)))return false
 if(p.supper&&(!vec(p.supper.place,2)||!Array.isArray(p.supper.words)))return false
 if(j.rear&&(!Number.isFinite(j.rear.s)||!Number.isFinite(j.rear.origin)||!between(j.rear.day,1)))return false
 return true
}
function isCopy(c){
 return c?.lowWater===1&&soundRecord(c.current)&&(!c.sunday||(
    soundRecord(c.sunday)&&c.sunday.phase===0&&c.sunday.journey.day===2))
}
function readCopy(s){
 if(typeof s!=='string'||s.length>1500000)throw Error()
 const parsed=JSON.parse(s)
 let left=65000
 function clean(x,h){
    if(--left<0||h>32)return false
    if(x&&typeof x==='object'){
       return Object.entries(x).every(([k,v])=>!(k in Object.prototype)&&k!=='prototype'&&k.length<140&&clean(v,h+1))
    }
    if(typeof x==='number')return Number.isFinite(x)&&abs(x)<9e15
    if(typeof x==='string')return x.length<8192
    return true
 }
 if(!clean(parsed,0)||!isCopy(parsed))throw Error()
 return parsed
}
function savedCopies(){
 try{
    const list=JSON.parse(localStorage.getItem(copiesKey))
    return Array.isArray(list)?list.filter(isCopy).slice(0,maxCopies):[]
 }catch{return []}
}
function keepCopies(copies){
 try{
    localStorage.setItem(copiesKey,JSON.stringify(copies))
    return true
 }catch{return false}
}
function downloadCopy(c){
 const file=new Blob([JSON.stringify(c)],{type:'application/json'})
 const url=URL.createObjectURL(file),link=document.createElement('a')
 const stamp=new Date(c.current.savedAt).toISOString().slice(0,19).replaceAll(':','-')
 link.href=url
 link.download='Low-Water-'+stamp+'.json'
 document.body.appendChild(link)
 link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function saveCaption(p){
 return '<div class="keptMoment"><div class="keptHead">'+savedPlace(p)+'</div><span>'+copyName(p)+'</span></div>'
}
function saveDrawer(message=''){
 const manual=savedCopies()
 const play=started&&!journey.skip
 const record=play?(saveOK&&readWalk()||packWalk()):readWalk()||(!started?previousRecord:null)
 const sunday=readWalk(true)||(!started?lastBookmark:null)
 const current=record?.closed?sunday:record
 const entry=current?{lowWater:1,current,sunday}:null
 const allowLoad=!started
 const button=(id,label)=>'<button class="quietButton" id="'+id+'">'+label+'</button>'
 drawer('Saves',`
   <div class="saveIntro" id="savedNote" role="status">${message||(
      !allowLoad?'Open a different save from the title screen.':entry?'Keep a place to revisit or move your journey to another browser.':
      'Your journey will save in this browser. You can also open a Low Water save file.')}</div>
   ${entry?`<p class="micro saveLabel">${record?.closed?'Sunday afternoon':'Current journey'}</p><div class="keptRow active">${saveCaption(current)}
      <div class="keptActions">${button('keepCopy','Keep a copy')}${button('downloadRun','Download')}</div>
   </div>`:''}
   ${allowLoad?`<div class="filePick">${button('selectRun','Open a save file')}<input type="file" id="fromDisk" accept=".json,application/json" hidden></div>`:''}
   ${manual.length?'<p class="micro keptLabel">Kept on this device</p>':''}
   ${manual.map((c,i)=>`<div class="keptRow">${saveCaption(c.current)}
      <div class="keptActions">${allowLoad?button('open'+i,'Open'):''}${button('file'+i,'Download')}${button('remove'+i,'Remove')}</div>
    </div>`).join('')}
   <p class="footnote">${started&&journey.skip?'Practice leaves the original save alone. ':''}
   Download a copy before moving the game file or clearing website data. It includes your last Sunday afternoon if you’ve reached it. Work in progress may resume at the beginning of a step.</p>`)
 const note=s=>$('savedNote').textContent=s
 if(entry){
    $('downloadRun').onclick=()=>downloadCopy(entry)
    $('keepCopy').onclick=()=>{
       if(manual.length>=maxCopies)return note('All seven places are full. Download or remove an older copy first.')
       if(manual.some(c=>c.current.savedAt===current.savedAt))return note('This moment is already on the list.')
       if(!keepCopies([entry,...manual]))return note('This browser could not keep the copy. Use Download to save a file.')
       saveDrawer('Kept a copy. It will still be here if you begin again.')
    }
 }
 function review(c){
    const next=c.current.closed?c.sunday:c.current
    if(!next)return note('This journey has already ended and has no Sunday save.')
    drawer('Open this save?',`
       <div class="keptRow">${saveCaption(next)}</div>
       <p>${entry?'Continuing replaces the current journey and its Sunday afternoon save. Kept copies will stay here.':'Continue with this journey on this device.'}</p>
       <div class="keptActions"><button class="mainButton" id="takeOver">Continue here</button>
       ${button('tryCopy','Try in practice')}${entry?button('oldFile','Download current'):''}</div>`)
    $('closePage').onclick=()=>saveDrawer()
    if(entry)$('oldFile').onclick=()=>downloadCopy(entry)
    $('tryCopy').onclick=()=>{
       previousRecord=structuredClone(next)
       previousRecord.journey.skip=true
       playFrom('continue')
    }
    $('takeOver').onclick=()=>{
       previousRecord=next
       lastBookmark=c.sunday||null
       try{
          if(lastBookmark)localStorage.setItem(mainSaveKey+'.Sunday',JSON.stringify(lastBookmark))
          else localStorage.removeItem(mainSaveKey+'.Sunday')
       }catch{saveOK=false}
       playFrom('continue')
    }
 }
 if(allowLoad){
    const picker=$('fromDisk')
    $('selectRun').onclick=()=>picker.click()
    picker.onchange=async()=>{
       const file=picker.files[0];picker.value=''
       if(!file)return
       try{
          if(file.size>1500000)throw Error()
          const incoming=readCopy(await file.text())
          if(picker.isConnected)review(incoming)
       }catch{
          if(picker.isConnected)note('That file could not be opened. Choose a Low Water save from this edition. Your journey is unchanged.')
       }
    }
 }
 manual.forEach((c,i)=>{
    if(allowLoad)$('open'+i).onclick=()=>review(c)
    $('file'+i).onclick=()=>downloadCopy(c)
    $('remove'+i).onclick=()=>{
       drawer('Remove this copy?',`<div class="keptRow">${saveCaption(c.current)}</div>
         <p>Your current journey will stay where it is.</p>
         <div class="keptActions">${button('confirmRemove','Remove copy')}${button('cancelRemove','Keep it')}</div>`)
       $('cancelRemove').onclick=$('closePage').onclick=()=>saveDrawer()
       $('confirmRemove').onclick=()=>saveDrawer(keepCopies(manual.filter((_,k)=>k!==i))?'Copy removed.':'The browser could not remove this copy.')
    }
 })
}
