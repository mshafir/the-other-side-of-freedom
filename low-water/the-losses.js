
// Philip, his papers and his sister's story are invented. The paper is the
// family's running list, not a filing in an office or a sworn deposition.
function smallAccount(g,w,h){
 g.fillStyle='#d8be90';g.fillRect(0,0,w,h)
 fleck(g,w,h,6151)
 for(let k=0;k<191;k++){
    let a=k*79.34%w,b=k*131.268%h
    g.fillStyle='#aa80541f';g.fillRect(a,b,2,k%3?13:5)
 }
 g.fillStyle='#8d71533b'
 g.fillRect(w*.478,0,2,h)
 g.fillStyle='#ffe7c065';g.fillRect(w*.478+2,0,6,h)
 g.fillStyle='#81633344';g.fillRect(0,h*.523,w,3)
 g.fillStyle='#ffefae53';g.fillRect(0,h*.523+3,w,.007*h)
 function line(x,y,u,v,col,l){
    g.beginPath();g.moveTo(x*w,y*h);g.lineTo(u*w,v*h);g.lineWidth=l;g.strokeStyle=col;g.stroke()
 }
 line(.067,.16,.932,.16,'#37241d',1.878)
 line(.073,.166,.947,.165,'#573323',.927)
 line(.061,.784,.913,.792,'#625038',1.91)
 for(let j of [.074,.889])line(j,.832,j+.089,.832,'#855e3d',2)
 function write(text,x,y,hgt,max,serif=false){
    g.save();g.translate(w*x,h*y);g.rotate(-.019*sin(y*104))
    g.font=serif?'italic '+h*hgt*.678+'px Georgia':h*hgt+'px Pinyon,Georgia'
    g.fillStyle='#271912';g.strokeStyle='#37231d'
    g.textAlign='left';g.textBaseline='middle';g.lineWidth=1.417
    g.fillText(text,0,0,w*max);g.strokeText(text,0,0,w*max);g.restore()
 }
 write('Brunswick',.257,.103,.082,.508)
 write('Losses during the Winter',.099,.216,.056,.802,true)
 // A few entries and the appraisal come from Bray’s estate inventory.
 write('1     Eight day Clock',.103,.32,.054,.598)
 write('1     Pleasure Sleigh',.117,.386,.061,.615)
 write('2     Garden Fences',.112,.454,.054,.604)
 write('1     silver cased Watch',.118,.582,.061,.623)
 line(.769,.178,.774,.613,'#63382e7b',1.5)
 for(let [j,n] of [20,5,10,6].entries())
    write('£'+n,.791,[.311,.387,.452,.579][j],.049,.118)
 write('taken by an Officer',.296,.643,.052,.617,true)
 write('Witness',.091,.843,.043,.236)
 line(.29,.861,.86,.871,'#6a4e31',1.8)
}
const beforeHisName=(()=>{
 const use=seed
 seed=773564
 const u=74.933,v=27.665
 const y=underfoot(u,v-.489)
 const top=y+.972
 const model='cooper'
 const g=actorAt('philip','philip',model,u+.036,v-.506,.04,1.753,'writer',{gear:movementRig(model,1.753)})
 g.tag='Philip';g.atWindow=true
 const all=groupAt(S,u,top,v)
 const frame=groupAt(all)
 const {stock,rail,pack}=makeCabinetStock()
 const {walnut,oak,deep,brass,chest,iron}=stock
 const width=1.089
 for(let i of [-1,1]){
    for(let j of [-1,1])rail(frame,walnut,.457*i,-.524,j*.21,.056,1.019,.057)
    rail(frame,deep,.462*i,-.091,.013,.041,.116,.488)
    rail(frame,oak,.459*i,-.656,.016,.033,.061,.457)
    rail(frame,walnut,0,-.09,i*.223,.98,.141,.037)
    rail(frame,walnut,0,-.753,i*.204,.968,.048,.039)
 }
 for(let i=0;i<4;i++)rail(frame,oak,0,-.0189,-.226+i*.151,width,.038,.148)
 rail(frame,deep,0,-.032,.294,width+.008,.066,.026)
 for(let x of [-.454,.467])bit(frame,coinShape,iron,x,.0001,-.017,.0053,.006,.0053)
 // Three earlier drafts and an upside-down inkstand lid with a
 // bent spoon to compare against the items on the page.
 rail(frame,chest,.351,.063,.019,.204,.136,.225)
 rail(frame,walnut,.357,.137,.014,.238,.038,.248)
 rail(frame,brass,.357,.1,.136,.069,.03,.012)
 for(let j of [-1,1])rail(frame,brass,.357+.065*j,.096,.132,.006,.081,.016)
 rail(frame,deep,.346,.159,.027,.135,.014,.122)
 rail(frame,walnut,.346,.166,.026,.128,.008,.111)
 for(let j=0;j<3;j++)rail(frame,stock.ash,.012,.0017+j*.0034,.004,.304,.003,.422).rotation.y=.119*sin(3.65*j+.79)
 const well=groupAt(all,-.337,.014,-.111)
 bit(well,vessel([[0,0],[.061,0],[.064,.009],[.059,.013],[.045,.018],[.052,.029],[.042,.069],[.029,.082],[.031,.107],[.034,.119],[.027,.123],[.02,.121],[.021,.102]]),iron,0,0,0,1,1,1)
 bit(well,coinShape,0x171615,0,.111,0,.026,.009,.026)
 for(let y of [.013,.018,.029,.078,.107])bit(well,coinShape,brass,0,y,0,y>.072?.033:.052,.004,y>.072?.033:.052)
 bit(frame,coinShape,brass,-.43,.011,-.007,.035,.012,.035)
 bit(frame,knobShape,walnut,-.43,.03,-.007,.016,.016,.016)
 const spoon=bentSpoon(frame,stock.silver)
 spoon.position.set(-.431,.001,.08);spoon.rotation.set(-HALF,.623,1.095,'YXZ')
 pack(frame,chest,walnut,deep,brass,oak,iron,stock.ash)
 pack(well,brass,iron)
 const book=groupAt(all,0,.012)
 const page=inkPlate(book,0,.001,0,.305,.418,smallAccount,660,906,{side:T.DoubleSide})
 scriptReady.then(()=>page.redraw(smallAccount))
 const quill=flightFeather(all)
 const kept=keptCase(all,stock.silver)
 const gift=handOnTable(all,{behind:.841,reach:.245})
 const drop=new V(-.236,.01,.149),bringing=new V()
 const glint=softSpot(all,drop.x,drop.z,.096,.08,.0012,.692)
 glint.visible=false
 let taking=false,since=0,inkAt=-300
 function caseOnDesk(s){
    kept.visible=s.where==='philip'&&!s.heardBack
    if(!kept.visible){
       gift.off();glint.visible=false
       return
    }
    const elapsed=taking&&!event?time-since:5
    const k=smooth(elapsed/.873)
    kept.position.lerpVectors(bringing,drop,k)
    kept.position.y+=.131*sin(k*PI)
    kept.rotation.set(-HALF+.89*(1-k),-.039*(1-k),-.607-.76*(1-k))
    glint.visible=k>.916
    if(taking&&elapsed>.87){
       cue('latch',.064,-.159,1.76)
       taking=false
    }
    const show=clamp((1.689-elapsed)*1.793)
    where.copy(kept.position)
    where.x+=.023;where.y+=.012;where.z+=.002
    gift.show(where,show,.753,-.294,.001,-.239,-.218)
 }
 const cross=groupAt(book,-.067,.002,.061)
 const stroke=bit(cross,cube,0x362722,.095,0,0,.19,.00057,.001576)
 stroke.castShadow=false
 cross.rotation.y=-.0196
 const change=inkWords(book,-.061,.103,.182,.033,'outer case returned',()=>.00137)
 const stamp=new V(u,top+.019,v+.033)
 const local=new V(),nib=new V(),where=new V()
 let event=null,last=null,chat=0,heldAt=-1
 const lastEdge=new V(),lastNib=new V()
 function followArm(out,from,dt,ms){
    const d=out.distanceTo(from)
    if(time-heldAt<.182&&d>dt*ms&&dt>0)out.lerp(from,1-dt*ms/d)
    from.copy(out)
 }
 const subject=()=>silverStory()
 function progress(p){
    cross.scale.x=Math.max(.001,smooth(p/.304))
    change.trace.value=clamp((p-.34)/.633)
 }
 function position(s){
    book.rotation.y=s.signing||s.done?.049:PI+.038
    progress(s.done?1:s.mark||0)
 }
 function expose(on,d){
    all.visible=d<37&&on
    if(!on||d>38)return
    const s=subject()
    if(!event&&s!==last){last=s;position(s);chat=0;taking=false;inkAt=-300}
 }
 function touch(){
    const s=subject()
    if(dist(g.x,g.z)<3.383){
       reachPerson(g.x,y+1.361,g.z,.561,speak)
       reach(stamp.x,stamp.y,stamp.z,.293,()=>s.signing?beginAccount():s.done?beginAccount(true):speak())
    }
 }
 function speak(){
    if(event)return
    const s=subject()
    g.gaze=time+9
    currentTalker=g
    if(s.done){
       if(time-inkAt<25)houseOnce('stileSteps')
       else if(!s.heardBack&&!s.inquired){s.inquired=true;caseSpeech('leafLate','leafRoom')}
       else if(s.laughed&&!s.banter){s.banter=true;caseSpeech('leafBen','leafNone','leafPerhaps')}
       else if(s.afternoon?.drank&&!s.leaves){s.leaves=true;caseSpeech('leafLater')}
       else if(!s.heardBack)houseOnce('leafHome','leafRoom')
       else houseOnce('silBring')
       return
    }
    if(s.signing){beginAccount();return}
    if(s.where==='pocket'||s.where==='phoebe'){
       if(s.where==='pocket'){
          s.where='philip'
          bringing.set(.213,.346,.686)
          taking=true;since=time
          caseSpeech('silHave','silOpen','silTake','silWhat')
       }else caseSpeech('silTell',s.tested?'silHow':null,s.tested?'silGlass':null,'silList')
       converse('silInk','silSign','silCross')
       s.signing=true
       s.give=time
       return
    }
    if(!s.philip){
       s.philip=true
       caseSpeech('stileSpoon','stileSee','stileBent','stileAsk','stileWatch','stileLetter','stileTurn','stileTell')
    }else if(s.where==='case'||s.pried>=2)caseSpeech('stileReady')
    else if(s.glass===2&&s.tested)caseSpeech('stileDare','stileToday')
    else if(!s.glass&&s.empty)caseSpeech('stileHint','stileGreen','stileBack')
    else if(!s.heardTwelve){
       s.heardTwelve=true;caseSpeech('stileHard','stileCount','stileGone','stileCold')
    }else caseSpeech('stileBusy','stileTurn','stileLift')
 }

 function placeArm(i,at,tip,sag,side=.142){
    local.copy(at).applyQuaternion(all.quaternion).add(all.position)
    g.group.worldToLocal(local)
    g.gear.grip(i,local,1,tip,sag,side)
 }
 function work(dt,d){
    const s=subject()
    const hearing=currentTalker===g&&listening()
    const answering=roleOf(voiceId)==='philip'&&time<until
    if(!event&&!room&&!phase&&!activity&&!transition&&started&&!listening()&&!s.done&&
       d<(inSaddle()?5.128:6.796)&&d>1.227&&time>chat&&inView(g.x,g.z,.712)&&!blocked(x,z,g.x,g.z)){
       if(inSaddle()&&!s.beans){if(murmur('stileStock'))s.beans=true}
       else if(squall.value.y>.35&&!s.rain){if(murmur('stileFlash'))s.rain=true}
       else if(!s.philip&&!s.called&&!s.phoebe){if(murmur('stileCall'))s.called=true}
       else if(journey.day===2&&!s.late&&s.philip){if(murmur('stileLate'))s.late=true}
       else if(!s.cameOut&&s.phoebe){if(murmur('stileAgain'))s.cameOut=true}
       chat=time+39
    }
    spoon.visible=!s.done
    if(d<24||event)caseOnDesk(s)
    const focus=(hearing||g.gaze>time||answering)&&!taking
    const to=normTurn(Math.atan2(x-g.x,z-g.z))
    const look=focus&&!event?clamp(to,-.816,.768):-.121
    const head=focus&&!event?.102:.824
    const desired=clamp(look*.315,-.291,.267)
    g.yaw+=clamp(normTurn(desired-g.yaw),-dt*1.692,dt*1.692)
    g.group.rotation.y=g.yaw
    g.group.position.set(g.x,y-.009,g.z)
    g.group.updateMatrixWorld(true)
    const amount=event?.pct||0
    const inking=event&&!event.read&&event.down&&amount<1&&event.turned>.371
    const looking=event?.read||!event&&s.done
    if(d>19&&!event){
       g.pace(0,0,look-g.yaw,false,.18)
       return
    }
    if(!event){
       let k=s.done||s.signing?.038:PI+.038
       book.rotation.y+=normTurn(k-book.rotation.y)*clamp(dt*2.94)
       book.position.z=-.051+.017*sin(.611*time)
    }
    if(inking){
       // Cross out the item, lift across the ruling, set down for
       // the new line. Never drag the nib backwards over wet ink.
       const fresh=smooth((amount-.304)/.036)
       const cursor=clamp((amount-.34)/.633)
       const a=(-.067+.19*smooth(amount/.304))*(1-fresh)+(change.x+change.w*cursor)*fresh
       const b=.0629*(1-fresh)+(change.z+.008*sin(53.14*cursor*PI))*fresh
       nib.set(a,.002+.021*sin(PI*fresh),b).applyQuaternion(book.quaternion).add(book.position)
       nib.y+=.00223*abs(cos(29*cursor))+.118*(1-smooth((event.turned-.375)/.563))
    }else{
       const t=(.5+sin(.389*time)*.5)
       nib.set(-.184-.056*t,.096+(focus?.074:.003)+.029*cos(time*.86),-.179+.059*t)
       if(event||looking)nib.set(-.252,.191,-.211)
    }
    followArm(nib,lastNib,dt,1.866)
    quill.position.copy(nib)
    quill.rotation.set(-.432-.021*sin(6*time),.07,.393+.062*cos(time*1.148))
    g.pace(0,.031,look-g.yaw,answering,.343,null,voiceShape,head)
    placeArm(1,where.set(0,.089,0).applyQuaternion(quill.quaternion).add(nib),.484,-.498,-.23)
    const giving=event||s.signing||s.done
    const flick=.012*cos(2.78*time)
    where.set(giving?.158:.124,.019+abs(flick),-.171)
    if(!event&&s.signing&&abs(book.rotation.y)>.173){
       where.set(.135,.037,.049).applyQuaternion(book.quaternion).add(book.position)
    }
    followArm(where,lastEdge,dt,1.624)
    placeArm(0,where,.638,-.426,-.234)
    heldAt=time
 }
 const player=handOnTable(all,{point:true,behind:.624})
 const b={work:all}
 function beginAccount(read=false){
    if(activity||event)return
    const s=subject()
    let close=0,noise=0,lean=0,finished=0,delay=0
    const a=b.task={
       table:true,kind:'losses',board:all,pointer:new V(),hand:new T.Vector2(),
       view:true,read,down:false,streetAt:g,pct:clamp(s.mark||0),parts:[],
       hint:read?'Press E or Space when you’re ready to step away.':'Hold an edge of the sheet still for Philip with E or a long press. Release to let him turn it back.',
       camera(){
          const k=tableScale(a,1.123,46.2)
          C.position.set(u,top+.563*k,v+.219*k)
          C.rotation.set(-1.206,0,0)
          C.updateMatrixWorld()
       },
       onStart(){
          event=a
          a.hand.set(.298,-.45)
          a.parts=[{name:'edge',at:new V(.005,.014,.006),r:.166,rect:.239,
             fn(){
                if(read||s.done&&finished){a.endAt=time+.112;return}
                if(!finished){a.down=true;a.grab=clamp(a.pointer.x,-.128,.128)}
             }}]
          let end=clamp(s.mark||0)
          book.rotation.y=read||!end?.035:PI+.026
          book.position.z=0
          close=end&&!read?1:0
          if(!read&&!queue.includes('silCross')&&!recentlySaid('silCross',23))caseSpeech('silCross')
       },
       update(dt){
          if(a.down&&!stoneUse())a.down=false
          if(read){work(dt,0);return}
          // First show Boston the proposed entry. The writer turns the
          // page to himself and turns it back as the ink dries.
          if(a.down&&close===0)cue('rattle0',.045,-.253,1.05)
          if(a.down||close>0)close=clamp(close+dt*1.047)
          const waiting=a.down&&close>=.959
          if(waiting&&s.mark!==1){
             const last=a.pct
             a.pct=s.mark=clamp(last+dt*.1797)
             progress(a.pct)
             if(time>noise){
                rustle(2518+335*sin(a.pct*21),.117,.031)
                noise=time+.071+.099*abs(sin(a.pct*13))
             }
             if(a.pct>=1){
                finished=inkAt=time; s.done=true;s.signing=false
                cue('latch',.066,-.269,1.713)
                caseSpeech('silLoss','silPen','silHer','silTea','silBring','leafHome')
             }
          }
          if(finished&&(!a.down||time-finished>2.198)){
             a.down=false
             delay=clamp(delay+dt*1.053)
             if(delay===1&&!a.endAt)a.endAt=time+3.169
          }
          let turning=a.turned=smooth(close)*(1-smooth(delay))
          book.rotation.y=.039+PI*turning
          book.position.y=.016+.052*sin(turning*PI)
          book.position.z=-.043*turning
          book.rotation.x=sin(turning*PI)*.093+(.015+.016*sin(14.26*time))*(1-lean)
          lean+=(Number(waiting)-lean)*clamp(dt*13)
          player.show(where.set(a.grab??.123,.021,.125),lean,0,-.292,.005,-.029,-.218)
          a.grip=waiting
          work(dt,0)
       },
       onEnd(){
          event=null;player.off()
          book.rotation.x=0;book.position.y=.012
          position(s)
          if(!s.done)progress(s.mark||0)
       }
    }
    beginBench(b)
 }
 outsideWork.set(g,{g,touch,work,expose,speak})
 wall(u,v,1.092,.613,1.002)
 wall(u+.024,v-.53,.399,.307,1.134)
 all.visible=false
 seed=use
 return {group:all,g,u,v,top,stamp,speak,beginAccount,page,book}
})()

