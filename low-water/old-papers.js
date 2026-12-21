// Full sources are linked separately. Each detail has a centre and a width,
// expressed in fractions of the unaltered scan or the stated extract. A
// visitor can always zoom back out to see the words in their original order.
const printings=PAPER_IMAGES
const book1798='https://archive.org/details/bim_eighteenth-century_the-methodist-magazine-_1798_1/page/'
const theGazette=(day,year=1781)=>'https://www.njarchive.org/files/NJA-P-P1125X6S/'+year+'/'+day+'/ed-1/derivatives/New-Jersey-Gazette_'+year+'-'+day.replace('/','-')+'.pdf#page=3'
const hunterLeaf='https://archive.org/details/3500338/page/'
const countyLosses='https://nj.gov/state/darm/WebCatalogPDF/SLE00003_Rev_War_Damages/SLE00003_Vol_4_Middlesex_B_ALL.pdf#page='
const townPictures=[
 {
   file:'author',group:'Boston King',place:'The Methodist Magazine  ·  March 1798  ·  105',
   title:'Written by himself',link:book1798+'n109/mode/1up',
   alt:'The first page of King’s memoir, printed under his own name in March 1798.',
   where:[.495,.267,.902],find:'Look at the byline',
   text:'A man at a desk in New Jersey can write down what he thinks Boston is. Here, fifteen years after the war ended, King gets to introduce himself.',
   detail:'The opening takes us back to South Carolina. Before he tells us about himself as a boy, King asks us to remember his father.'
 },
 {
   file:'nails',group:'The workshop',place:'The Methodist Magazine  ·  March 1798  ·  106',
   title:'What a nail cost',link:book1798+'106/mode/1up',
   alt:'Page 106 of King’s account. The paragraph near the foot of the page tells how a journeyman’s nails disappeared.',
   where:[.5,.772,.887],find:'Read the lower paragraph',
   text:'The men have gone to eat. The nails are so dear that the apprentices take turns guarding them. A boy relieves Boston, then takes a man’s whole share.',
   detail:'Boston says he was beaten so badly he lost three weeks of work. This happened in Carolina. The window in Brunswick is our way of letting that memory come back to him.'
 },
 {
   file:'capture',group:'The pilot boat',place:'The Methodist Magazine  ·  March 1798  ·  109',
   title:'Eight days out',link:book1798+'109/mode/1up',
   alt:'The last two paragraphs on page 109 describe mistaking one vessel for another, capture and the fear of losing family.',
   where:[.506,.711,.915],find:'Find the pilot boat',
   text:'The crew has been out longer than its food will last. Boston remembers approaching a boat he took for a friend. When he realizes who has caught him, he asks for bread and water.',
   detail:'He says he was treated well at Brunswick. He also feared being enslaved again and separated from his wife and family. Read the sentences together.'
 },
 {
   file:'town',group:'Brunswick',place:'Sutherland and Hills  ·  About 1777  ·  Upper plan',
   title:'A town along a bank',link:'https://www.loc.gov/item/gm72003593/',
   alt:'A wartime military sketch of Brunswick showing a row of buildings against the Raritan, high ground and the road towards the Landing.',
   where:[.405,.493,.447],find:'Look at the waterfront',
   text:'Look for a line of red roofs and little piers between the hills and the river. On this sheet the way to the Landing runs to the right. The map was made for soldiers.',
   detail:'The narrow shore and the cuts into the high ground guided the streets. The sketch cannot tell us which doorway Boston left through.'
 },
 {
   file:'middlesex',group:'Middlesex County',place:'New Jersey State Archives  ·  Vol. 4  ·  284, detail',
   title:'A name left out',link:'https://nj.gov/state/darm/WebCatalogPDF/SLE00003_Rev_War_Damages/SLE00003_Vol_4_Middlesex_B_ALL.pdf#page=155',
   alt:'A 1782 sworn claim lists an unnamed man aged forty between a line of saddlery and a wagon. The manuscript contains dehumanizing language.',
   where:[.524,.225,.812],find:'Look below the saddles',
   text:'In 1782 Deborah Covenhoven swore to this list of wartime losses at Penns Neck. Below the saddles and the bay mare, it assigns £70 to a forty-year-old man.',
   detail:'The record treats an enslaved person as property. It gives us his age but leaves out his name and what happened to him. There is no known link to Boston or to Daniel’s stable.'
 },
 {
   file:'gazetteJuly',group:'Dry Goods',place:'New-Jersey Gazette  ·  18 July 1781  ·  3, detail',
   title:'Under the buttons',link:theGazette('07/18'),
   alt:'The end of William Lawson’s advertisement of stock and a separate legal notice about people taken from the Malton.',
   where:[.495,.538,.96],find:'Find the second notice',
   text:'A Brunswick merchant offers goods and accepts produce in exchange. The printer sets a legal notice below the advertisement. Look where the two columns of goods give way to a single block of type.',
   detail:'The second announcement concerns people taken from the Malton. The hearing was to be in Allentown. The two notices share a piece of paper. That does not connect Lawson to the capture.'
 },
 {
   file:'gazetteOctober24',group:'Two notices  ·  I',place:'New-Jersey Gazette  ·  24 October 1781  ·  3, detail',
   title:'The short notice',link:theGazette('10/24'),
   alt:'An October notice signed by Peter Hulick ends its list of names with Enos Peterson and threatens a sale. Contains period racial terms.',
   where:[.507,.41,.79],find:'Find the name Enos',
   text:'The typesetter has put commas in odd places. Start at the end of the list. How does the printer spell Enos’s last name? Look at the place and date below the jailer’s signature.',
   detail:'The jailer threatens a sale on November 17. Here we get only the jailer’s account. In the next notice he tells us what the men said.'
 },
 {
   file:'gazetteNovember7',group:'Two notices  ·  II',place:'New-Jersey Gazette  ·  7 November 1781  ·  3, detail',
   title:'The white jacket',link:theGazette('11/07'),
   alt:'A second notice from the jailer describes three men who said they had served on the privateer Congress. Contains period racial terms.',
   where:[.503,.538,.973],find:'Read what the men said',
   text:'The same date, the same jailer. This time he describes three people. Enos Peterson is now printed as Enos Patterson. Look for his white jacket.',
   detail:'Prince Forsberg, Jack Williams and Enos Patterson said they sailed on the privateer Congress. Even if nobody can claim them, the jailer threatens a sale to pay his charges. We do not know their fate.'
 },
 {
   file:'toasts',group:'The same newspaper',place:'New-Jersey Gazette  ·  7 November 1781  ·  3, detail',
   title:'Across the column',link:theGazette('11/07'),
   alt:'New Brunswick’s celebrations after news of the British surrender at Yorktown. The report and the jailer’s notice share a page.',
   where:[.251,.798,.483],find:'Find the twelfth toast',
   text:'On the very page that threatens three sailors with sale, Brunswick celebrates the news from Yorktown. There are cannon, supper and toasts.',
   detail:'The jailer’s notice is at upper right. Count the toasts at lower left. Number twelve is a single word. The report dates the celebration to October 26. It cannot date King’s escape.'
 },
 {
   file:'gazetteSeptember26',group:'A ship’s name',place:'New-Jersey Gazette  ·  26 September 1781  ·  2, detail',
   title:'Which Congress?',link:'https://www.njarchive.org/periodicals/NJA-P-P1125X6S/1781-09-26?view=transcript',
   alt:'A shipping report at the left of the page names the captains of the Congress and the Savage, and reports casualties in numbers.',
   where:[.486,.614,.84],find:'Find Captain Geddis',
   text:'Look just below the news about Colonel Armand. Two captains get names. The other men killed or wounded get a number. Where does the next story begin?',
   detail:'This ship returned to Philadelphia. David Ropes commanded another Congress out of Massachusetts. The jailer gives neither a captain nor a port for the three men in his notice.'
 },
 {
   file:'cask',group:'The river trade',place:'New-Jersey Gazette  ·  12 December 1781  ·  4',
   title:'What does the two mean?',link:'https://www.njarchive.org/periodicals/NJA-P-P1125X6S/1781-12-12?view=transcript',
   alt:'Top of the left column, with a correction to the November printing, the sizes of barrels and the required weights of flour.',
   where:[.522,.742,.945],find:'Read Section 6',
   text:'A number on the end tells you how much flour you bought. One is the biggest. A two takes 196 pounds. A three holds 28 pounds less. Now imagine paying for one and being handed the other.',
   detail:'The editor thought his New Jersey readers should know the rules in Pennsylvania. We used them to build the casks on the road. They did not govern every barrel on the Raritan.'
 },
 {
   file:'eight',group:'On the road',place:'New-Jersey Gazette  ·  16 September 1778  ·  3, detail',
   title:'Eight dollars. Twice.',link:'https://www.njarchive.org/periodicals/NJA-P-P1125X6S/1778-09-16?view=transcript',
   alt:'One reward for a pocketbook, then another for the arrest of a suspected thief and the return of stolen cloth.',
   where:[.44,.603,.736],find:'Read both offers',
   text:'Both losses happened on September 12. Gabriel Allen lost his book on the road to Crosswicks that afternoon. Abraham Skirm reports a burglary at his mill near Trenton that night.',
   detail:'The notices touch on the page. We know of no connection between them. The second names a suspect. We have no verdict. The people on the Brunswick road and their mistake with this clipping are imagined.'
 },
 {
   file:'ferry',group:'The night  ·  Ending details',place:'The Methodist Magazine  ·  March 1798  ·  110',
   title:'What he saw at the ferry',link:book1798+'110/mode/1up',
   alt:'King’s account of the prisoner in the stocks and of his own escape. The lower paragraph begins with permission to walk after work.',
   where:[.515,.627,.911],find:'Find the low water',
   text:'The first clue comes in daylight. Boston sees people wading. A little farther down the page, listen for the two voices. One sentinel is sure a man has crossed. The other contradicts him.',
   detail:'King gives us his prayer and his fear. The signal lamps, the moving boats and the rocks are game inventions. At the bank, all he can do is listen and keep quiet.'
 },
 {
   file:'vendue',group:'Water Street',place:'New-Jersey Gazette  ·  21 April 1779  ·  3, detail',
   title:'What belonged to a boat?',link:'https://www.njarchive.org/periodicals/NJA-P-P1125X6S/1779-04-21?view=transcript',
   alt:'A strip across three columns, with Speedwell and Betsy on the left, a stallion in the middle and an offer for flaxseed on the right.',
   where:[.172,.558,.371],find:'Find the two ships',
   text:'At left, an auction of two vessels and their equipment at Brunswick. Across the page, the Van Emburghs are buying flaxseed here. The men and women who did the work are harder to find.',
   detail:'The advertisements are real. Ralph, Peggy, the lost tool and the promise about the sweepings are inventions. Neither vessel in this advertisement is identified as the pilot boat in King’s story.'
 },
 {
   file:'house',group:'The green door',place:'New-Jersey Gazette  ·  13 November 1782  ·  3, detail',
   title:'Fifty-six years for sale',link:theGazette('11/13',1782),
   alt:'John Cochran advertises a lease on a stone house on the bank of the Raritan. An unrelated auction notice appears above.',
   where:[.503,.563,.982],find:'Count the rooms',
   text:'John Cochran wants to sell the remaining years of a lease. He gives the frontage and depth, counts the fireplaces and gets in a dig at the British troops who occupied it.',
   detail:'These are the dimensions of the house in the game. Its exact spot, its stairs and its occupants are our guesses. The family who slept behind a roomful of officers comes from a separate account.'
 },
 {
   file:'innerRoom',bright:true,group:'Winter quarters  ·  I',place:'Martin Hunter  ·  Journal, printed 1894  ·  26',
   title:'Twelve on the floor',link:hunterLeaf+'26/mode/1up',
   alt:'Hunter describes twelve British officers sharing a room in winter quarters and a Royalist family behind them.',
   where:[.489,.159,.861],find:'Find the inner room',
   text:'An officer of the 52nd recalls his winter in Brunswick. Anyone who wanted to go out had to pass through the officers’ room.',
   detail:'Keep reading. Two men built a fireplace in the garret to get some privacy. Why did they have to move back? Hunter found the source of the smell. He never knew if it was a practical joke.'
 },
 {
   file:'plunder',bright:true,group:'Winter quarters  ·  II',place:'Martin Hunter  ·  Journal, printed 1894  ·  27',
   title:'Two words for stealing',link:hunterLeaf+'27/mode/1up',
   alt:'Martin Hunter explains two slang words his fellow light infantrymen used for plunder.',
   where:[.503,.215,.924],find:'Find “Grab” and “Lob”',
   text:'If the soldiers got it by force, Hunter recalls, it was a grab. If no one tried to stop them, a lob. He sounds proud of his company’s skill at both.',
   detail:'Now imagine the question from inside the next room. Would you step through the door and try to stop them? Hunter gives no names for the people in that room.'
 },
 {
   file:'bray',group:'The silver case  ·  I',place:'New Jersey State Archives  ·  Vol. 4  ·  191, detail',
   title:'What could he swear to?',link:countyLosses+'109',
   alt:'Schedule of losses for the estate of Daniel Bray. John Bray and John Shippy give sworn statements beneath it.',
   where:[.543,.276,.814],find:'Look just below the cash',
   text:'Between sixty pounds in cash and three tons of hay, a silver-cased watch worth six pounds. John Bray says he saw some things taken or destroyed and has good reason to believe the rest.',
   detail:'What does John Shippy actually value at the foot of the page? He mentions the buildings, fences and furniture. He never says he saw anyone take the watch. Our officer, the tile and the family’s argument are invented.'
 },
 {
   file:'hurd',group:'The silver case  ·  II',place:'Nathaniel Hurd  ·  Boston  ·  1762',
   title:'Fit for a watch',link:'https://www.americanantiquarian.org/proceedings/44807225.pdf#page=3',
   alt:'An engraved sheet with three small round portraits. George III above William Pitt and James Wolfe.',
   where:[.49,.307,.454],find:'Look at the top portrait',
   text:'In Boston, Nathaniel Hurd advertised this print in 1762. Hang up all three portraits together or cut out one of the circles to slip inside a watch.',
   detail:'We drew the paper in the game from the top portrait. The little king gives Boston something to turn over in his hands. Nothing ties the print to the Brays’ watch.'
 },
 {
   file:'blair',group:'The second sheet  ·  Story details',place:'New Jersey State Archives  ·  Vol. 4  ·  133',
   title:'Halfway along a line',link:countyLosses+'80',
   alt:'Jane Blair’s sworn claim at Raritan Landing. It lists an enslaved man on the same line as a horse and uses a racial term of the period.',
   where:[.576,.142,.836],find:'Read down from the glass',
   text:'A horse at sixty shillings. A man at a hundred pounds. Someone added the two together in the right column. Charles Suydam says he knew the man. He gives us no name.',
   detail:'This is a different household from the Brays. Hector, the dog and the conversation over tea are inventions. We do not know what happened to this man, what he wanted or whom he might have trusted.'
 },
 {
   file:'shutter',group:'The red house  ·  I',place:'New Jersey State Archives  ·  Vol. 4  ·  142',
   title:'How high off the ground?',link:countyLosses+'84',
   alt:'Richard Gibb lists damage to buildings, doors, stairs and shutters. The work of several years fits into a few lines.',
   where:[.448,.218,.814],find:'Find the two dwellings',
   text:'Look for “20 by 18 feet.” Read a little farther. How many feet of weatherboard were pulled off around that house? A second entry describes a larger building, a missing upper floor and part of a staircase.',
   detail:'Both houses in the game borrow from these lines. We put them side by side. The claim also mentions Longfields. It gives us no street address for either one.'
 },
 {
   file:'blanket',group:'The red house  ·  II',place:'New Jersey State Archives  ·  Vol. 4  ·  139',
   title:'Between the hat and the wheat',link:countyLosses+'83',
   alt:'Samuel Williamson’s list includes one good rose blanket just above a quantity of wheat.',
   where:[.492,.164,.734],find:'Look for “good”',
   text:'In another household, somebody has taken the trouble to say how good a blanket was. The word before “blanket” describes its type. It needn’t have been pink.',
   detail:'A rose could be a cluster of stitches in the corner. We gave Cilla a blanket with those marks. We know nothing of who slept under this one or how it came to them.'
 },
 {
   file:'fiddle',group:'The red house  ·  III',place:'New-Jersey Gazette  ·  6 January 1779  ·  4, detail',
   title:'Tom took his fiddle',link:'https://www.njarchive.org/periodicals/NJA-P-P1125X6S/1779-01-06?view=transcript',
   alt:'A reward notice for Tom. The man trying to recapture him describes his clothes, his instrument and the hand he plays with.',
   where:[.451,.439,.756],find:'Follow the line about the boots',
   text:'On December 20, 1778, Tom escaped from New Britain, Pennsylvania. He took his fiddle with him. The man offering money to catch him thought Tom might head for Ten Mile Run, New Jersey.',
   detail:'Tom played left-handed. We have no word here of where he went, much less of a meeting with Boston King. Jasper is an invented fiddler.'
 },
 {
   file:'district',group:'The road  ·  Ending details',place:'John Hills  ·  1781  ·  Detail',
   title:'Two bodies of water',link:'https://www.loc.gov/item/gm72003605/',
   alt:'A 1781 regional map. Brunswick and the Landing are at bottom left. Perth Amboy and the channel beside Staten Island are farther right.',
   where:[.419,.808,.612],find:'Find Brunswick',
   text:'At the bottom, trace the road from Brunswick past Bonham Town. Several ways lead toward the salt marshes. Raritan Landing is a different settlement just upriver.',
   detail:'Boston mentions bushes, marshes and the sound of people on the road. He knew where he wanted to go. We do not know which road he followed.'
 },
 {
   file:'amboy',group:'The water  ·  Ending details',place:'Perth Amboy  ·  About 1777  ·  Upper plan, detail',
   title:'The other crossing',link:'https://www.loc.gov/item/gm72003591/',
   alt:'Perth Amboy, South Amboy and the opposite shore of Staten Island. A long ferry and a second ferry run in different directions.',
   where:[.663,.459,.589],find:'Find Staten Island',
   text:'See how a boat can leave Perth Amboy in two different directions. The Long Ferry goes south. The other ferry heads across the channel toward Staten Island.',
   detail:'By the time Boston cuts a boat loose he has already waded one river. This drawing helps explain the geography. It gives us no way to identify his boat or the place he found it.'
 },
 {
   file:'return',group:'New York  ·  Ending details',place:'The Methodist Magazine  ·  April 1798  ·  157',
   title:'What came after',link:book1798+'n163/mode/1up',
   alt:'The April issue resumes the memoir with prayer in New York and then the anxiety that came with the peace.',
   where:[.501,.363,.91],find:'Read the first paragraph',
   text:'King gets to New York at the foot of page 110. The printer leaves his readers waiting a month. When the story resumes, his friends are together, thanking God.',
   detail:'Read on to see why the peace terrified them. The passport after the crossing and the papers the British issued before evacuation belong to different moments.'
 }
]

function paperRoom(first){
 const src=i=>printings[townPictures[i].file]||TEXTURES[townPictures[i].file]
 menuHTML(`<section id="paperRoom">
 <header>
  <button id="closePage" class="quietButton">← History</button>
  <span class="micro">The original papers</span>
  <output id="pageCounter"></output>
  <button id="beforeLeaf" class="quietButton" aria-label="Previous document">←<span> Previous</span></button>
  <button id="afterLeaf" class="quietButton" aria-label="Next document"><span>Next </span>→</button>
 </header>
 <article>
  <div class="readLeaf">
    <div class="stanza" aria-live="polite" aria-atomic="true">
      <span id="leafGroup" class="micro"></span>
      <h2 id="leafTopic"></h2>
      <p id="leafPitch"></p>
      <p id="leafNote"></p>
    </div>
    <button class="quietButton" id="toDetail"></button>
    <a id="moreLeaf" rel="noopener noreferrer" target="_blank">View at the archive ↗</a>
  </div>
  <figure>
   <div id="underGlass" tabindex="0" role="group" aria-label="Document. Zoom with plus or minus. Drag or use arrow keys to pan. Home fits the sheet.">
     <img draggable="false" id="sourceLeaf" alt="">
   </div>
   <figcaption>
    <span id="leafCaption"></span>
    <div>
     <button id="smallerLeaf" aria-label="Zoom out">−</button>
     <button id="fitPaper" aria-label="Fit whole image">Fit</button>
     <button id="biggerLeaf" aria-label="Zoom in">+</button>
    </div>
   </figcaption>
  </figure>
 </article>
 <nav id="leafIndex" aria-label="Choose a document">${townPictures.map((p,i)=>`<button type="button" title="${p.title}" aria-label="${i+1}. ${p.title}"><img alt="" draggable="false" src="${src(i)}"></button>`).join('')}</nav>
 </section>`,true)
 const root=$('paperRoom'),viewport=$('underGlass'),image=$('sourceLeaf')
 const nav=$('leafIndex'),tiles=[...nav.children],article=root.querySelector('article')
 let index=first,u=0,v=0,z=1,width=0,height=0,base=1,mx=0,my=0,start=null,mode=0
 const w=()=>viewport.clientWidth,h=()=>viewport.clientHeight
 function present(){
   if(!width||!height)return
   const a=width*z,b=height*z
   mx=Math.max(0,(a-w())*.5)
   my=Math.max(0,(b-h())*.5)
   u=clamp(u,-mx,mx);v=clamp(v,-my,my)
   image.style.transform='translate3d('+((w()-a)*.5+u)+'px,'+((h()-b)*.5+v)+'px,0) scale('+(z*base)+')'
   $('smallerLeaf').disabled=z<1.00001
   $('biggerLeaf').disabled=z>11.999
   $('toDetail').textContent=mode?'See the whole image':townPictures[index].find
   viewport.classList.toggle('enlarged',z>1.001)
 }
 function all(){
   z=1;u=v=mode=0
   present()
 }
 function locate(){
   const [x,y,r]=townPictures[index].where
   z=clamp(Math.max(1.85,.994*w()/(r*width)),1,12)
   u=(.5-x)*width*z;v=(.5-y)*height*z
   mode=1;present()
 }
 function zoom(r,x=0,y=0){
    const to=clamp(z*r,1,12)
    u=x+(u-x)*to/z;v=y+(v-y)*to/z
    z=to;mode=0;present()
 }
 function setup(){
    if(!image.naturalWidth||!w()||!h())return
    base=Math.min((w()-12)/image.naturalWidth,(h()-12)/image.naturalHeight)
    width=image.naturalWidth*base;height=image.naturalHeight*base
    image.style.width=image.naturalWidth+'px';image.style.height=image.naturalHeight+'px'
    image.style.visibility='visible'
    if(mode)locate()
    else present()
 }
 function turn(i){
    if(i<0||i>=tiles.length)return
    index=i;start=null;contacts.clear();all()
    const q=townPictures[i]
    $('leafGroup').textContent=q.group
    $('leafTopic').textContent=q.title
    $('leafPitch').textContent=q.text
    $('leafNote').textContent=q.detail
    $('leafCaption').textContent=q.place
    $('moreLeaf').href=q.link
    $('pageCounter').textContent=(i+1)+' / '+tiles.length
    $('beforeLeaf').disabled=i===0
    $('afterLeaf').disabled=i+1===tiles.length
    image.alt=q.alt
    image.style.filter=q.bright?'brightness(1.78) contrast(1.25)':''
    width=height=0;image.style.visibility='hidden';image.src=src(i)
    if(image.complete)setup()
    for(const [k,t]of tiles.entries())t.setAttribute('aria-current',String(i===k))
    nav.scrollLeft=tiles[i].offsetLeft-(nav.clientWidth-tiles[i].clientWidth)*.5
    root.querySelector('.readLeaf').scrollTop=0
    article.scrollTop=root.scrollTop=0
 }
 image.onload=setup
 const observer=new ResizeObserver(setup)
 observer.observe(viewport)
 $('closePage').onclick=()=>{
    observer.disconnect()
    historyPage()
    const file=townPictures[first].file
    if(file==='house'||file==='shutter'){
       const link=$(file==='shutter'?'readBoards':'readHouse')
       link.closest('details').open=true
       link.focus({preventScroll:true})
       link.scrollIntoView({block:'center'})
    }else $('openPapers').focus({preventScroll:true})
 }
 $('fitPaper').onclick=all
 $('biggerLeaf').onclick=()=>zoom(1.51)
 $('smallerLeaf').onclick=()=>zoom(1/1.51)
 $('toDetail').onclick=()=>{
    if(mode)all()
    else locate()
    article.scrollTop=0
 }
 $('beforeLeaf').onclick=()=>turn(index-1)
 $('afterLeaf').onclick=()=>turn(index+1)
 for(const [k,t]of tiles.entries())t.onclick=()=>turn(k)
 function relative(e){
    const b=viewport.getBoundingClientRect()
    return [e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2]
 }
 viewport.onwheel=e=>{
    if(e.ctrlKey||e.metaKey)return
    e.preventDefault()
    zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?12:1)*.0031,-.62,.62)),...relative(e))
 }
 const contacts=new Map()
 function span(){
   const [[x,y],[a,b]]=[...contacts.values()]
   return [(x+a)/2,(y+b)/2,Math.max(2,hypot(x-a,y-b))]
 }
 function enterGesture(){
   const [id,[x,y]]=contacts.entries().next().value
   start={id,x,y,u,v,drag:true}
 }
 viewport.onpointerdown=e=>{
   if(e.button||contacts.size>=2)return
   viewport.setPointerCapture(e.pointerId)
   contacts.set(e.pointerId,relative(e))
   enterGesture()
   if(contacts.size===1)start.drag=false
 }
 viewport.onpointermove=e=>{
   if(!start||!contacts.has(e.pointerId))return
   const point=relative(e)
   if(contacts.size===2){
     const [x,y,d]=span()
     contacts.set(e.pointerId,point)
     const [a,b,r]=span()
     const next=clamp(z*r/d,1,12)
     u=a+(u-x)*next/z;v=b+(v-y)*next/z
     z=next;mode=0;present()
     return
   }
   contacts.set(e.pointerId,point)
   const x=point[0]-start.x,y=point[1]-start.y
   if(!start.drag&&hypot(x,y)<5)return
   start.drag=true;u=start.u+x;v=start.v+y
   present()
 }
 function lift(e){
   if(!contacts.delete(e.pointerId))return
   if(contacts.size===1){enterGesture();return}
   if(e.type==='pointerup'&&start&&!start.drag){
        if(z>1.001)all()
        else zoom(2.72,...relative(e))
   }
   start=null
 }
 viewport.onpointerup=viewport.onlostpointercapture=viewport.onpointercancel=lift
 root.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    switch(e.key){
       case '-':zoom(.661);break
       case '+':case '=':zoom(1.51);break
       case 'Home':case '0':all();break
       case 'ArrowLeft':if(e.target===viewport&&mx>0){u+=72;present()}else turn(index-1);break
       case 'ArrowRight':if(e.target===viewport&&mx>0){u-=72;present()}else turn(index+1);break
       case 'ArrowUp':if(e.target!==viewport)return;v+=84;present();break
       case 'ArrowDown':if(e.target!==viewport)return;v-=84;present();break
       case 'PageUp':turn(index-1);break
       case 'PageDown':turn(index+1);break
       default:return
    }
    e.preventDefault()
 }
 turn(index)
 $('closePage').focus({preventScroll:true})
}
