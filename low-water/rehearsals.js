// A visitor who wants to walk the town or try a particular escape can
// enter with the right memories. Campaign progress stays in its own save.
const visitPictures=PRACTICE_STILLS
const visits=[
 ['deck','At sea','Eighth day','Five days of food. Eight days out. See what’s left in the bread box.'],
 ['wharf','Up the Raritan','Arrival','The men in the other boat are watching. Mind the current and bring her alongside.'],
 ['town','The joiner’s shop','After work','A stubborn sash, a few hours to spare and a man from New York in the jail.'],
 ['market','Market day','Brunswick','Walk the streets, try a trade or follow the road down to the ferry.'],
 ['night','Out of the yard','Unprepared','Set out without scouting the route. Press N to go back to Sunday afternoon.'],
 ['crown','The Crooked Crown','Sunday night','The keeper promised to lend a hand. Get close enough to ring the bell.'],
 ['ford','Low water','The ford','You’ve seen the crossing by daylight. Now the lanterns are out.'],
 ['marsh','The salt marsh','Next evening','Keep off the road and look for a way across to Staten Island.']
]
function visitTown(where){
 const market=where==='market'
 // After the first afternoon. All the shops and trades are still available.
 Object.assign(journey,{begun:true,opening:1,jail:5,day:market?1:2})
 helped=fitted=met=true
 if(market){
    travelTo(133,67.14,Math.atan2(13,16.14),-.058)
    speech('outFerry')
    label('Brunswick   ·   After work')
    return
 }
 journey.ferry=5;tidesKnown=true
 if(where==='night')return beginNight()
 studied=4;journey.bankWatch=3;journey.hadWord=true;journey.watch=1
 walker=110;stickOwned=true;branch.visible=false
 if(where==='marsh'){
    journey.road=4;journey.atBank=2;journey.rest=true
    phase=3;resumeTrail()
    speech('smell')
    label('The salt marsh   ·   Seven in the evening')
    return
 }
 barrelPlan=true
 phase=night=1;resetFord();resetStreet();light()
 if(where==='crown'){
   travelTo(-20.32,79.822,-.163,-.032)
   eye=underfoot(x,z)+.903
   crouch=true
   speech('bellMemory','bellBreath')
   label('The Crooked Crown   ·   Sunday night')
 }else{
   routeName='Tavern yard'
   travelTo(ford(-5),-5,0,-.167)
   staff.visible=safe=true
   speech('fordMemory')
   label('Low water   ·   M to look at the drawing')
 }
}
function openPractice(){
 const rows=visits.slice()
 if(lastBookmark)rows.unshift(['sunday','My Sunday afternoon','From Saves','Return to your own preparations and try another way out.'])
 const first=lastBookmark?'sunday':'market'
 menuHTML(`<section class="studyMenu detailPage" aria-label="Practice">
  <div class="heading"><button id="closePage" class="quietButton">← Back</button><span class="micro">Low Water</span></div>
  <h2>Practice</h2>
  <p class="studyIntro">Choose a place to begin. Your saved journey stays as you left it.</p>
  <div class="studyColumns">
   <nav aria-label="Starting places">${rows.map(([id,where,when])=>
   `<button type="button" id="try${id[0].toUpperCase()+id.slice(1)}" class="studyStart" data-visit="${id}">
     <span>${where}</span><small>${when}</small></button>`).join('')}</nav>
   <figure><div id="visitScene"></div><figcaption id="visitNote"></figcaption></figure>
  </div>
 </section>`,true)
 const buttons=Array.from(document.querySelectorAll('.studyStart'))
 let last
 function view(i){
    if(i===last)return
    last=i
    const [id,name,when,copy]=rows[i]
    buttons.forEach((button,j)=>button.classList.toggle('lit',i===j))
    const picture=document.createElement('img')
    picture.src=visitPictures[id];picture.alt=name
    $('visitScene').replaceChildren(picture)
    $('visitNote').textContent=copy
 }
 for(let [i,button] of buttons.entries()){
    const id=button.dataset.visit
    button.onfocus=()=>view(i)
    button.onpointerenter=()=>view(i)
    button.onkeydown=e=>{
       const j=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0
       if(j){
          e.preventDefault()
          buttons[(i+j+buttons.length)%buttons.length].focus()
       }
    }
    button.onclick=()=>{
      if(id==='sunday')lastBookmark.journey.skip=true
      playFrom(id)
    }
 }
 view(rows.findIndex(row=>row[0]===first))
 $('closePage').focus({preventScroll:true})
}
