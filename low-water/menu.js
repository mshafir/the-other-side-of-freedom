// Frontispiece, pause and local preferences. The cover is a view of the playable shore.
let finished=false,pauseAfterFade=false,coverTime=0,coverAt=-400,coverReady=false,coverSince=performance.now()
const prefKey='low-water.preferences.v1'
const defaults={quality:2,volume:90,speech:105,effects:100,surroundings:100,sensitivity:87,motion:0,captions:1,prompts:1,guidance:1,still:+matchMedia('(prefers-reduced-motion:reduce)').matches,mouse:1}
const prefs={...defaults}
try{
 const stored=JSON.parse(localStorage.getItem(prefKey))
 for(const k in prefs)if(Number.isFinite(stored?.[k]))prefs[k]=stored[k]
}catch{}
function applyPrefs(){
  for(const [key,lo,hi] of [['volume',0,100],['speech',0,150],['effects',0,150],['surroundings',0,150],['sensitivity',15,180],['motion',0,1],['quality',0,3],['captions',0,2],['prompts',0,2],['guidance',0,1],['still',0,1],['mouse',0,1]])
    prefs[key]=clamp(Math.round(prefs[key]),lo,hi)
  if(!prefs.motion)recentPlay.discard()
  if(prefs.quality!==quality){quality=prefs.quality;resize();dirty=true}
  if(mix)mix.gain.value=prefs.volume/100
  if(effects)effects.gain.value=prefs.effects/100
  if(voiceBus)voiceBus.gain.value=prefs.speech/100
  if(narratorBus)narratorBus.gain.value=prefs.speech/100
  const cl=document.body.classList
  cl.toggle('noSubs',!prefs.captions)
  cl.toggle('bigText',prefs.captions===2)
  cl.toggle('stronger',prefs.prompts===2)
  cl.toggle('documentaryOff',!prefs.prompts)
  cl.toggle('noHeadings',!prefs.guidance)
  cl.toggle('stillMoves',!!prefs.still)
}
function driftCover(now){
  if(!coverReady){
   if(WEB_RELEASE&&shoreMedia.busy)return
   if(!Object.values(maps).every(m=>m.image?.complete)&&now-coverSince<5000)return
   if(Object.keys(figures).length!==Object.keys(CAST).length&&(WEB_RELEASE||now-coverSince<9000))return
   coverReady=true
   titlePage()
   prepareTown()
  }
  if(!dirty&&(prefs.still||document.hidden||now-coverAt<68))return
  coverTime=now*.001
  coverAt=now
  let t=coverTime
  yaw=Math.atan2(22,9)+Math.atan(.509*C.aspect*Math.tan(34*PI/180))
  pitch=.089+.003*cos(t*.21)
  C.position.set(x,eye+.038*sin(t*.61),z)
  C.rotation.set(pitch,yaw,0)
  for(let m of movingBoats){
    m.position.y=-1.35+.058*sin(t*.84+m.position.x)
    m.rotation.z=.016*sin(t*.72+m.position.x)
  }
  water.material.uniforms.t.value=t
  dirty=true
}
function openTitle(){
 applyPrefs()
 previousRecord=readWalk()
 lastBookmark=readWalk(true)
 if(SIMULATION){titlePage();return}
 document.body.classList.add('readingMenu')
 placeTitleBoat()
}
function placeTitleBoat(){
 x=-254;z=-34;night=.28;sea=0
 eye=underfoot(x,z)+3.38
 C.position.set(x,eye,z);pitch=.091;yaw=Math.atan2(58,-12);C.rotation.set(pitch,yaw,0)
 light();updatesInTown(0,false);hideGround()
 dirty=false
}
function menuHTML(html,detail=false){
 const el=$('overlay')
 if(!SIMULATION)document.body.classList.add('readingMenu')
 el.style.display='grid'
 el.className=(finished?'finished':started?'paused':'')+(detail?' detail':'')
 el.innerHTML=html
 el.scrollTop=0
 if(detail)$('closePage').onclick=titlePage
}
function drawer(title,html){
 menuHTML('<section class="detailPage"><div class="heading"><button id="closePage" class="quietButton">← Back</button><span class="micro">Low Water</span></div><h2>'+title+'</h2><div class="read">'+html+'</div></section>',true)
 $('closePage').focus({preventScroll:true})
}
function pause(){
 if(finished||paused)return
 if(transition){pauseAfterFade=true;return}
 if(fieldMap)openBook()
 saveWalk(true)
 directHand.clear()
 paused=true;keys={};drag=null;holding=false
 audio?.suspend()
 if(document.pointerLockElement)document.exitPointerLock?.()
 titlePage()
}
function finish(){
 finished=paused=true;keys={};holding=false;drag=null
 saveWalk(true)
 if(document.pointerLockElement)document.exitPointerLock?.()
 audio?.suspend()
 titlePage()
}
function describeSave(data){
 const j=data.journey
 const place=savedPlace(data)
 return place+(j.session>65?' &nbsp; · &nbsp; '+clockNote(j.session):'')
}
function titlePage(){
 const back=started&&!finished,progress=previousRecord&&!previousRecord.closed
 const sunday=!started&&lastBookmark&&!progress
 const btn=finished?'Return to title':back?'Resume':progress?'Continue':sunday?'Return to Sunday':'Begin voyage'
 const title=finished?'New York':back?'Low Water':'Low Water'
 const caption=finished?'When word reached his friends, they gathered to give thanks. Long afterward, Boston admitted he’d forgotten the promise he made in Brunswick.':back?describeSave(packWalk()):progress?describeSave(previousRecord):sunday?'You made it home. Spend another Sunday afternoon with the people of Brunswick.':'Boston King sailed with five days of food. It’s the eighth day. There’s nothing left in the bread box.'
 const which=finished?'The other side of the river':back?'Paused':"Boston King &nbsp; / &nbsp; The American Revolution"
 const total=Object.values(threads).filter(t=>t.complete).length
 const note=finished?clockNote(journey.session)+' &nbsp; · &nbsp; '+total+' of '+episodeIndex.length+' stories':!saveOK?'Saving unavailable in this browser':back?(journey.skip?'Practice · Progress won’t be saved':'Saved on this device'):'New Brunswick, New Jersey'
 const also=back?'<button id="quit" class="quietButton">Return to title</button>':!started&&(progress||sunday)?'<button id="again" class="quietButton">Begin again</button>':''
 const more=!started?'<button id="practice" class="quietButton">Practice</button>':''
 menuHTML(`<div class="opening">
  <div class="maker"><i></i>The Other Side of Freedom</div>
  <section class="chapter">
   <div class="place">${which}</div>
   <h1>${title}</h1>
   <div class="stamp"><svg viewBox="0 0 74 22" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true">
     <path d="M1 13q8 5 15 0t14 0 14 0 14 0 15 0M15 19q7-4 14 0t15 0 15 0M23 8h28l-4 3M35 8V.4M33 1l-8 5h8zM38 2l9 4h-9z"/></svg></div>
   <div class="caption">${caption}</div>
   <div class="choices"><button class="mainButton" id="go">${btn}</button>${also}</div>
  </section>
  <footer><button id="controls" class="quietButton">How to play</button>
   <button id="options" class="quietButton">Settings</button>
   <button id="saves" class="quietButton">Saves</button>
   <button id="notes" class="quietButton">Notes</button>
   <button id="origins" class="quietButton">History</button>${more}
   <span class="timetable">${note}</span>
  </footer></div>`)
 $('go').onclick=()=>finished?location.reload():back?playFrom('resume'):progress?playFrom('continue'):sunday?playFrom('sunday'):playFrom('voyage')
 if($('quit'))$('quit').onclick=()=>location.reload()
 if($('again'))$('again').onclick=()=>{
    drawer('Begin again?',`<p>This replaces your journey and your Sunday afternoon save on this device. Any copies you’ve kept under Saves will still be there. You can also try a section in Practice.</p>
    <button id="newGame" class="mainButton">Replace save and begin</button>`)
    $('newGame').onclick=()=>playFrom('voyage')
 }
 if($('practice'))$('practice').onclick=openPractice
 $('saves').onclick=()=>saveDrawer()
 $('notes').onclick=()=>notebook.collection()
 $('controls').onclick=controlsPage
 $('options').onclick=optionsPage
 $('origins').onclick=historyPage
}
function playFrom(where){
 if(!paused||finished||pictureLost)return
 initSound()
 started=true;paused=false
 document.body.classList.remove('readingMenu')
 $('overlay').style.display='none'
 if($('mSlide'))$('overlay').replaceChildren()
 if(where!=='resume'){
    recentPlay.discard()
    night=0;sea=.306;phase=0;light();resetStreet();hideGround()
    lastWorldX=lastSunX=Infinity
    R.shadowMap.needsUpdate=true
    if(where==='continue'||where==='sunday')resumeWalk(where==='continue'?previousRecord:lastBookmark)
    else{
      if(where==='voyage')clearRun()
      else journey.skip=true
      if(['market','night','crown','ford','marsh'].includes(where))visitTown(where)
      else if(where==='town')finishPilot()
      else if(where==='wharf')startArrival()
      else beginPilot()
    }
    saveWalk(true)
    // Practice and saves in town skip the fade on the way upriver.
    if(phase<=1&&activity?.kind!=='pilot')behindGreenDoor(true)
 }
 keys={};pressAt=drag=null;holding=false;dirty=true;prev=performance.now()
 if(!handsOnPad.using&&prefs.mouse&&matchMedia("(pointer:fine)").matches&&!SIMULATION){
   try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
 }
}
function controlsPage(use){
 const pad=typeof use==='boolean'?use:handsOnPad.using
 drawer('How to play',`<p>Step close and look at a face, a tool or a latch. A small button appears where you can reach it. Listen to the people around you. They’ll often show you where to look.</p>
 <button id="otherControls" class="quietButton">${pad?'Keyboard and mouse':'Controller'}</button>
 ${pad?padControls():`<dl class="guide">
  <dt>W A S D</dt><dd>Walk. Hold Shift to run. Crouch with C.</dd>
  <dt>Z</dt><dd>Hold to look closely at the ford by day. On the streets at night, hold to listen. Use A or D to lean, W to peek over cover. Let go to pull back.</dd>
  <dt>Mouse</dt><dd>Look around. With a free pointer, click nearby objects or drag to look. You can also turn with I J K L.</dd>
  <dt>E &nbsp; / &nbsp; Click</dt><dd>Talk, take or use. Keep holding for a pull, a steady hand or a cast. At a workbench, move the dot with the mouse or W A S D.</dd>
  <dt>Enter</dt><dd>Advance one line of dialogue. Backspace repeats the last line.</dd>
  <dt>H</dt><dd>Face a passerby or a market hand to ask for directions. They may show you part of the way. Elsewhere, ask for a hint.</dd>
  <dt>B</dt><dd>Pause and make a private play note. Click a detail to mark it. For a short replay, choose Last 4 seconds in Settings before you play. Find your pictures and comments in Notes.</dd>
  <dt>Space</dt><dd>Leave a workbench or an optional activity. C puts down a piece or undoes a move when possible.</dd>
  <dt>M</dt><dd>Open or fold the sketch. Click a place to mark it. ← → turn the pages. Tab finds nearby stories. R returns to Boston’s story. H traces a path. At the ford, M shows your bearings.</dd>
  <dt>Hold G</dt><dd>Follow the red trail to your mark as you walk. Click a passerby with the map in hand to ask for directions.</dd>
  <dt>N</dt><dd>Go to supper when the day’s work is done. On Sunday night you can return to daylight until you cross the river.</dd>
  <dt>F</dt><dd>Once the groom lends you his mare, whistle from a road. Look at the saddle and press E. Steer with A and D. Hold W to ride, Shift to canter and S to slow or back up. Space gets you down.</dd>
  <dt>Q &nbsp; / &nbsp; C</dt><dd>During the escape, tap Q to throw a stone. Hold to aim a higher throw over cargo, release to let go. In the river C ducks underwater or comes up for air. Hold E or the mouse button at the wet edge of a rock to shelter and breathe. Underwater, stop and hold the same button to brace the stick against stone or gravel. If it slides, you're in soft mud.</dd>
  <dt>Skiff</dt><dd>Pull both oars with W or alternate A and D. The right oar turns the bow left. S checks your speed. Hold S to back away in the skiff. On the final crossing, keep S down and pull one oar to turn in place.</dd>
  <dt>Flour skids</dt><dd>Hold A to steady the left end of a barrel or D for the right. Or hold down the mouse over either hand. E slows both ends at once.</dd>
  <dt>Long wharf</dt><dd>Look across the water. E throws the weight. Press again to haul it in. With the pole, face where you want to go and hold W. Plant the pole with S. E lets you take a fresh reading when stopped.</dd>
  <dt>P</dt><dd>Pause, change settings or return to the title.</dd>
 </dl>`}
 <p class="footnote">Headphones help you locate people and boats by ear. If sound is blocked, click the game once. This browser keeps a local checkpoint. Some work resumes from the start of the current step. To keep a place for later or download a copy, pause and choose Saves.</p>`)
 $('otherControls').onclick=()=>controlsPage(!pad)
}
function optionsPage(){
 const slider=(key,name,min,max,step)=>`<label>${name}<span><input type="range" data-pref="${key}" min="${min}" max="${max}" step="${step}" value="${prefs[key]}"><output>${prefs[key]}%</output></span></label>`
 const select=(key,name,values)=>`<label>${name}<select data-pref="${key}">${values.map((v,i)=>'<option value="'+i+'" '+(prefs[key]===i?'selected':'')+'>'+v+'</option>').join('')}</select></label>`
 drawer('Settings',`<div class="sliders">
  <div><h3 class="micro">Sound</h3>
  ${slider('volume','Volume',0,100,5)}
  ${slider('speech','Voices',0,150,5)}
  ${slider('effects','Sound effects',0,150,5)}
  ${slider('surroundings','Surroundings',0,150,5)}
  </div><div><h3 class="micro">Picture</h3>
  ${select('quality','Graphics',['Light','Balanced','High','Very high'])}
  ${select('still','Camera motion',['Full','Reduced'])}
  ${select('captions','Subtitles',['Off','Standard','Larger'])}
  ${select('prompts','Interaction cues',['Minimal','Standard','High contrast'])}
  </div><div><h3 class="micro">Controls</h3>
  ${select('mouse','Mouse look',['Click and drag','Free look'])}
  ${slider('sensitivity','Look speed',15,180,1)}
  </div><div><h3 class="micro">Guidance and review</h3>
  ${select('guidance','Hints and reminders',['When I press H','During play'])}
  ${select('motion','Play notes',['Single picture','Last 4 seconds'])}
 </div></div><div class="settingTips"><p class="footnote">If the world moves unevenly, try Balanced or Light. Choose Click and drag if the browser won’t capture your mouse.</p>
 <p class="footnote">Last 4 seconds keeps a silent view of the game in memory. Press B to review. Only pictures you save stay in Notes.</p></div>
 <button class="quietButton" id="resetPrefs">Restore defaults</button>`)
 const save=()=>{applyPrefs();try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{}}
 for(let e of $('overlay').querySelectorAll('[data-pref]'))e.oninput=()=>{
    prefs[e.dataset.pref]=Number(e.value)
    if(e.nextElementSibling)e.nextElementSibling.textContent=e.value+'%'
    save()
 }
 $('resetPrefs').onclick=()=>{Object.assign(prefs,defaults);save();optionsPage()}
}
function historyPage(){
 drawer('Boston King',`<button id="openPapers" class="paperLead"><span class="micro">From the archives</span><span>Read the original papers</span><span>King’s memoir, wartime maps and local records</span><b aria-hidden="true">→</b><span class="leafArt" aria-hidden="true"><img src="${printings.author}" alt=""><img src="${printings.town}" alt=""></span></button>
 <p>Born into slavery in South Carolina, Boston King learned the carpenter’s trade. During the Revolution he escaped to British lines. By the time of this voyage he had married Violet and was trying to earn a living in New York.</p>
 <p>In 1798, King published his own account. He remembered the hunger, the young man he knew in the stocks and the walks he was allowed after work. It was watching other people cross the river at low tide that gave him an idea.</p>
 <details><summary>The crossing and what followed &nbsp; · &nbsp; Spoilers</summary>
 <p>King left at about one on Sunday night. One sentinel thought he saw a man cross. A second dismissed the sighting. Across the river, King knelt in thanks. After hours in hiding and a long walk, he cut loose a small boat and made a second crossing to Staten Island. A British officer gave him a passport. Back in New York, his friends joined him in giving thanks.</p>
 <p>In 1783, Boston and Violet sailed to Nova Scotia. They went on to Sierra Leone in 1792. Violet died after they arrived. Boston became a teacher and Methodist preacher.</p></details>
 <details><summary>Which parts were invented?</summary>
 <p>King calls the place Brunswick, New Jersey. We place the first crossing on the Raritan. His exact route, the date of the voyage and the number of walks are uncertain. We condensed the walks to three and brought distant places closer together.</p>
 <p>King describes the capture at sea and his fear of being enslaved again. We invented Boston’s work on the torn sail, the clerk, the entry in his book and the two men Boston can ask to speak up for him. The newspaper really did put a toast to liberty beside a jailer’s notice. In two notices the jailer gives Enos different surnames. No surviving source we found establishes which he used. The bookbinder’s part and Boston’s search for the men’s ship are imagined.</p>
 <p>Moving the gilt buttons at Dry Goods uncovers a piece of the Gazette. Under William Lawson’s real advertisement is a list of people taken from the Malton. Their hearing was set for July 27, 1781, at Allentown. The October sale notice concerns a different case. Judith, her brother, the rival shopkeeper, the short pound and the tape on Boston’s stick are inventions.</p>
 <p>We gave the miller a scoop, the potter a jar with a thumb mark, and the sailmaker a length of cord. The people, their demonstrations and the mare at the stable are inventions. The family in the 1782 inventory has no known connection to the game’s groom.</p>
 <p>King remembers an apprentice taking another man’s share of nails in Carolina. He was blamed and beaten so badly he couldn’t work for three weeks. The joiner in Brunswick, the window and what happens to a nail there are our inventions.</p>
 <p>In 1778 two offers of eight dollars appeared one above the other on the same page. One was for a pocketbook lost on the road, the other for a suspected burglary at a mill. We put that old paper in Toby’s book. His fold, the man he kept waiting and the family story are imagined.</p>
 <p>In April 1779 the same sheet offered three dollars a bushel for flaxseed and announced the sale of two boats at Brunswick. Peggy and Ralph are invented. Her share of the sweepings and Boston’s memory of rice are imagined, too. An English rule dated 1779 at Colonial Williamsburg actually has those letters and those short inches. We have no evidence that it reached New Jersey.</p>
 <p>A man on Water Street asks a question about a chimney. We’ve brought six pages together here. One describes the size of a house whose lease is for sale. In another a British officer remembers the winter of 1776–77. Two separate inventories give us a watch and a line on a second sheet. Philip, Phoebe, Hector, the hiding place and Boston’s visit are fictional.</p>
 <button id="readHouse" class="quietButton">Read the papers behind the green door →</button>
 <p>The broken stairs and the bare boards below the bed come from a claim for damage in 1776–77. Cilla, Jasper and the hinge bargain are imagined. A merchant with a store in Brunswick really did hire out two enslaved men, Scipio and Jeame, for army work in 1779. Their names appear in his accounts. We have no record of what they said about it.</p>
 <p>Jasper’s three tunes come from the pocketbook of an American officer. One had two names. The other two also turn up in the music book of a fife major in the 3rd New Jersey Regiment. We made up the evening around that table.</p>
 <button id="readBoards" class="quietButton">See the claims and the notice about Tom →</button>
 <p>In February 1762 John Watts wanted James Neilson to find about twenty thousand white oak staves. The buyer specified no sapwood. A red oak offcut really can blow bubbles. Adrian, Davy, their game and Boston’s offer are imagined. The twenty shillings and the informer’s half come from a New Jersey law against trading with enslaved people without permission.</p>
 <p>Flour left New Brunswick by boat. A Pennsylvania notice printed in the Gazette in December 1781 specifies three barrel sizes and the weight of flour in each. We used those figures for the three brands on the rack. M B, Sol, Mrs. Kipp and her cargo are imagined. We don’t know of Boston handling flour on the wharf.</p>
 <p>King went to the ferry several times. He remembers seeing people cross on foot. The ferryman, Jonas, his brother and the stranded boat are our inventions. Boatmen did use a weight dressed with tallow to see what was on the bottom.</p>
 <p>The joiner’s response when Boston asks for a pass at supper, rides on the groom’s mare and the side stories are inventions. We imagined the conversations, individual houses and puzzles. Period maps, trades, court notices and claims for wartime losses helped shape them. Printed notices are evidence of what was advertised. They cannot tell us that Boston or anyone in his story was named in a particular sale.</p>
 <p>At the Crooked Crown, the keeper fears an accusation of selling liquor without written leave. A New Jersey law of 1751 describes the inquiry and the oath. A New Brunswick loss claim includes a hogshead of cider. We invented the inn, its barrel and bell signal, the two men who roll it in, the dice game, the coat and the argument about pay. A coat could never give Boston legal protection.</p>
 <p>On the town side King found the coast clear. He guessed the guards were asleep or at the tavern. We invented the men with the paper and the son covering for his father. A military rule called for a record of the man at each post. We don’t know who kept the watch here.</p>
 <p>On the far side King heard the sentinels disagree. He wondered if they were afraid of being punished. We imagined their movements, the patrol boats, the stake, the path around the rocks and the choices of cover. He describes wading. Diving under a lantern, bracing the stick against the current and the young fish darting over gravel are our inventions.</p>
 <p>King visited a young man he knew from New York. He described the man’s recapture twelve miles away, the horse, the stocks on his feet and his hands being secured at night. He feared the same treatment. He never gave us a name or an ending to that story. We imagined the visit with the cup, the mark of a nail on the iron, the guard’s rounds, the bread and the man at the other window.</p>
 <p>Joan, Ellis, their son, the list on his finger and the little hatch in the west bay are fictional. Their son and the young man King knew in New York are two different people. Elizabeth Ellet later described women taking provisions to prisoners in New York. We don’t know what a family visit looked like in Brunswick.</p>
 <p>Schöpf saw oysters at low water near Sandy Hook. Years earlier Peter Kalm saw oyster carts in Philadelphia and heaps of shells for making lime around New York. We brought those trades together at an imaginary cart in Brunswick. We invented Nan, Luke, their customers, the game with the shells and the cat at the net house.</p>
 <p>In March 1778 the congregation at Raritan was credited with 180 pairs of stockings for the hospital at Princeton. In 1780 women in Middlesex County were asked to help raise money for the soldiers. We invented Lydia, the wool, the sheepdog and the man who would wear the stockings. King never mentions helping a guard’s wife.</p>
 <p>The wells borrow their stone lining from a shaft excavated upriver at Raritan Landing. What survived in that shaft was a pump. We imagined the windlasses and the locations of all eight wells. A numbered pair of leather fire buckets survives from Massachusetts in 1776. The one in the water, Hannah’s son and his unfinished sun are inventions.</p>
 <p>Look for the dark lines combed through the yellow on Clem’s cups. They come from a photograph of pottery dug up at Raritan Landing. The bird on Della’s dish is our own drawing after a Bristol pattern of about 1740. A bowl found in Philadelphia shows how someone could mend a break with wire. The toy draws on a game known in eighteenth-century Virginia. We invented the turner, the two women and the story of the accident.</p>
 <p>In 1777 a man writing home from nearby Raritan Landing described a mile stripped of fencing. Earlier New Jersey records tell of hogs wrecking a garden after neighbours removed its palings. Patience, Silas, the story of their cousin, and Nettle working the latch are our inventions.</p>
 <p>Troops did march through Brunswick. The sound and step of the column draw on military instructions of the period. The cart, its driver and the soldier with the injured foot are imagined. King never says he watched that march.</p></details>
 <details><summary>Read the sources</summary>
 <p>These external links open separately when you are online.</p><ul>
 <li><a href="https://archive.org/details/bim_eighteenth-century_the-methodist-magazine-_1798_1/page/106/mode/1up">King on the nails in Carolina, March 1798, p. 106</a></li>
 <li><a href="https://www.latinamericanstudies.org/slavery/Boston_King.pdf#page=6">King’s memoir, pp. 109–110 and the April continuation</a></li>
 <li><a href="https://dspace.njstatelib.org/server/api/core/bitstreams/36551a30-531e-4c8a-ab8d-6e8143e6b646/content#page=70">The town’s barracks, court and jail, June 1783</a></li>
 <li><a href="https://www.americanrevolutioninstitute.org/wp-content/uploads/2020/12/Steuben-1.pdf#page=57">Baron von Steuben on a marching company and its sick men</a></li>
 <li><a href="https://www.americanrevolutioninstitute.org/wp-content/uploads/2020/12/Steuben-1.pdf#page=72">Steuben on who was at a post at a given hour</a></li>
 <li><a href="https://www.ebhsoc.org/journal/index.php/ebhs/article/download/120/101/241#page=4">Michael V. Kennedy on the hiring of Scipio and Jeame</a></li>
 <li><a href="https://www.mountvernon.org/library/digitalhistory/colonial-music-institute/essays/fiddle-dance-and-sing-with-george-bush">Kate Van Winkle Keller on Bush’s fiddle tunes</a></li>
 <li><a href="https://paulturnbull.org/project/southseas/refs/falc/1235.html">William Falconer on taking soundings, 1769</a></li>
 <li><a href="https://emuseum.colonialwilliamsburg.org/objects/2405/pocketbook">A folding pocketbook, about 1780</a></li>
 <li><a href="https://www.njarchive.org/periodicals/NJA-P-P1125X6S/1781-12-12?view=transcript">Three sizes of flour cask, December 12, 1781</a></li>
 <li><a href="https://paulturnbull.org/project/southseas/refs/falc/0929.html">Falconer on lowering casks into a boat</a></li>
 <li><a href="https://www.loc.gov/item/gm72003593/">A wartime survey of New Brunswick and its surroundings</a></li>
 <li><a href="https://www.njarchive.org/files/NJA-P-P1125X6S/1781/07/18/ed-1/derivatives/New-Jersey-Gazette_1781-07-18.pdf#page=3">Lawson’s stock and the notice about the Malton, July 18, 1781</a></li>
 <li><a href="https://www.njarchive.org/files/NJA-P-P1125X6S/1781/10/24/ed-1/derivatives/New-Jersey-Gazette_1781-10-24.pdf#page=3">New-Jersey Gazette, October 24, 1781</a></li>
 <li><a href="https://www.njarchive.org/files/NJA-P-P1125X6S/1781/11/07/ed-1/derivatives/New-Jersey-Gazette_1781-11-07.pdf#page=3">The two columns in the New-Jersey Gazette, November 7, 1781</a></li>
 <li><a href="https://revwar75.com/library/rees/neglect22.htm">Stockings from Raritan, March 1778</a></li>
 <li><a href="https://ldsgenealogy.com/NJ/books/Documents-relating-to-the-revolutionary-history-of-the-state-of-New-Jersey-Vol-IV-part-36.htm">The Trenton appeal, July 1780</a></li>
 <li><a href="https://www.nj.gov/transportation/works/environment/pdf/rediscoveringraritanlanding.PDF#page=33">The yellow cup, p. 55, figure 4.17</a></li>
 <li><a href="https://www.christies.com/en/lot/lot-5628247">A rooster on a Bristol plate</a></li>
 <li><a href="https://chipstone.org/article.php/742/Ceramics-in-America-2016/Simply-Riveting%3A-Broken-and-Mended-Ceramics">Mended pieces and a Philadelphia silversmith’s daybook</a></li>
 <li><a href="https://www.nj.gov/transportation/works/environment/pdf/rediscoveringraritanlanding.PDF#page=57">A cobble-lined well at Raritan Landing, figure 7.10</a></li>
 <li><a href="https://www.christies.com/en/lot/lot-5526993">H. Coffin’s numbered leather buckets, Newburyport, 1776</a></li>
 <li><a href="https://media.alexandriava.gov/docs-archives/historic/features/activitycupandball.pdf">The cup and ball in Virginia</a></li>
 <li><a href="https://njs.libraries.rutgers.edu/index.php/njs/article/download/396/474/993#page=25">Missing fences at Raritan Landing and the cost of replacing them</a></li>
 <li><a href="https://nj.gov/state/darm/WebCatalogPDF/SLE00003_Rev_War_Damages/SLE00003_Vol_4_Middlesex_B_ALL.pdf#page=90">A Brunswick householder’s wartime losses</a></li>
 <li><a href="https://www.gutenberg.org/files/71849/71849-h/71849-h.htm#pb229">Pehr Kalm on the ferry, the houses and the front steps, 1748</a></li>
 <li><a href="https://nj.gov/state/darm/WebCatalogPDF/SLE00003_Rev_War_Damages/SLE00003_Vol_4_Middlesex_B_ALL.pdf#page=88">Peter Vredenburgh’s claim for a hogshead of cider, left page</a></li>
 <li><a href="https://njlaw.rutgers.edu/slavery/acts/A16.html">Who could be received at a tavern, 1739</a></li>
 <li><a href="https://dspace.njstatelib.org/server/api/core/bitstreams/1acdd80d-6ba6-45ef-b2c6-d21818d1040a/content#page=198">The liquor oath and the night restrictions, 1751</a></li>
 <li><a href="https://upload.wikimedia.org/wikipedia/commons/c/cf/Domestic_history_of_the_American_revolution_%28IA_domestichistoryo01elle%29.pdf#page=126">Ellet on women visiting prisoners in New York, p. 114</a></li>
 <li><a href="https://www.biographi.ca/en/bio/king_boston_5E.html">James W. St. G. Walker on the Kings after the war</a></li></ul></details>
 <details><summary>Production &amp; licenses</summary>
 <p>Created with Three.js and cannon-es. Character and object models include Tripo generations. Materials include Poly Haven textures. Voices are synthetic performances using Gemini, Kokoro and Qwen3-TTS (MLX Audio). IM FELL English by Igino Marini. Field recordings are contemporary sounds from many places, edited for the game. Source credits follow.</p>
 <pre id="notices"></pre></details>`)
 $('openPapers').onclick=()=>paperRoom(0)
 $('readBoards').onclick=()=>paperRoom(townPictures.findIndex(q=>q.file==='shutter'))
 $('readHouse').onclick=()=>paperRoom(townPictures.findIndex(q=>q.file==='house'))
 $('notices').textContent=CREDITS
 for(const a of $('overlay').querySelectorAll('a')){a.target='_blank';a.rel='noopener noreferrer'}
}

