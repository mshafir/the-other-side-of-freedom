// Eighteenth-century airs in G. D below the staff through high b.
// See fiddle/NOTES.md. An ordinary character lasts one eighth. The four
// performances below have different lengths because the names change after
// the first eight bars. Let the player hear the answer before Boston talks.
function danceStrains(part){
 const pitchOf={D:62,E:64,F:66,G:67,A:69,B:71,c:72,d:74,e:76,f:78,g:79,a:81,b:83}
 const a='d~e~f~g2g2 bga2f2 d2e2e2 ged2B2 G2c2c2 ecB2B2 dBA2G2 F2G4'
 const b='D2GBGB D2AcAc D2GBGB AGFED2 D2GBGB D2AcBd e~d~c~B2A2 G6'
 const duchess=['dBGBGBGB AcAcAcAc dBGBGBGB AcAFG2G2',
       'dcBAcBAG BAGFGBdg dcBAcBAG BAGFG4',
       'BcBcBcBc BAGFE3E BcBcBcBc BAGFG4',
       'g2B2ABG2 g2B2A2G2',
       'B3cd3c/B/ c2BAGBdg B3cd3c/B/ ecAFG4']
 const moore=['BcdedBgB dBgBcAAc BcdedBgB B*A*B*A*GABG2G2',
       'DEDEGABG AGABGFFG DEDEGABc dcBAG2G2',
       'gdBGefgB AGABGEEf gdBGefgB AGABG2G2']
 const strains=[[a],[a,b,b],duchess.flatMap(m=>[m,m]),moore.flatMap(m=>[m,m])][part]
 const bar=part<2?3:2
 const score=[],phrases=[]
 let beat=0,bow=-1,last,pulse=0
 for(const [j,m] of strains.entries()){
    const first=beat
    const boundary=j===0||m!==strains[j-1]
    const later=!boundary||part===1&&!j
    for(let [,note,suffix] of m.matchAll(/([DEFGABcdefgab])([2-6~/*]?)/g)){
       const key=pitchOf[note],i=Math.round(beat*48)/48
       const unit=suffix==='~'?2/3:suffix==='/'?.5:suffix==='*'?.25:Number(suffix)||1
       const dur=unit*.5
       const pos=i%bar,down=pos===0
       const pulseBeat=Number.isInteger(i)
       const repeated=last?.key===key
       const join=!repeated&&!down&&
          (dur<.5||!pulseBeat&&last?.dur<.5||later&&!pulseBeat&&j%2===0||
            !pulseBeat&&last?.beat%bar===1&&!later&&j%2===1)
       if(!join)bow*=-1
       if(pulseBeat)pulse++
       // Vary the bite with the bow, including the little lift into the next
       // strain. Leave room for the cup and the player's hand.
       let kind=join?'L':down&&dur>=.5?'F':dur<=.5&&!later?'S':dur<.75&&bow<0?'T':bow>0?'L':'F'
       const weight=(down?1.026:pulseBeat?.806:.683)*(later?1.033:.956)
       const tone={key,beat:i,dur,down,pulseBeat,kind,weight,bow,join,pulse,j,later}
       score.push(tone)
       last=tone;beat=i+dur
    }
    beat=Math.round(beat)
    phrases.push({beat:first,end:beat})
    last.ending=true
    last.kind='F'
 }
 last.final=true
 return {score,phrases,bar,beats:beat}
}

// The musician sends a few notes at a time to the audio thread. A note
// that's already been heard never moves to a new beat when the tempo shifts.
// Perf time and animation use the same little list, even without audio.
function fiddlePerformance(part,pace,env){
 const music=danceStrains(part)
 const {score,bar,beats}=music
 const played=[],strokes=[],foot=[]
 let speed=pace,target=pace,move=0,beat=0,n=0,drew=.368
 const lead=env?.lead??.087
 const result={part,...music,pace:speed,beat:0,elapsed:0,end:null,strokes,foot,ready:false,tick,steer}
 function steer(bpm){
    if(part<2)return
    target=clamp(bpm,part===2?100:112,part===2?174:186)
 }
 function bedKey(k){
    if([62,66,69,74,78,81].includes(k))return k>72?69:62
    return k<67?55:67
 }
 function noteEvent(row,index){
    const {key,kind,down,pulseBeat,dur,final,ending,bow,weight,later,join,j}=row
    const phase=(index+.5)*(4.82809+.051*j)
    const durBeat=60/speed
    const length=dur*durBeat
    const next=score[index+1]
    // A little give between the heel and the top string, matched by
    // a little lift just ahead of the repeat. No random drift in bars.
    const stretch=down?0:.009*sin(phase)+(!pulseBeat&&part>=2?.013:0)
    const at=move+stretch
    const active=final?length+.136:length*(ending?.862:next?.join?1.076:down?.965:join?1.036:.911)
    const stroke=clamp(drew+bow*(.088+(join?.044:.281)*dur)*(.928+.153*sin(phase)),.103,.921)
    const voice={kind,key,at,length:active,legato:join,level:weight*(1+.064*sin(phase-.575)),seed:phase}
    env?.play(voice)
    if(down&&((later&&(beat%4===0||part<2))||(part>1&&beat%8===0))||final){
       let open=bedKey(key)
       if(open===key)open=open===62?55:62
       env?.play({kind:final?'L':'T',key:open,at:at+.013,length:final?active*.95:Math.min(length*.69,.243),
          level:final?.466:.293,seed:phase+.138})
    }
    if(down){
       foot.push({time:move,beat,late:false})
       env?.step(move,false,(later?1.014:.916)*(beat%4===0?1:.912))
       if(part>1||later){
          foot.push({time:move+durBeat,beat:beat+1,late:true})
          env?.step(move+durBeat,true,.66)
       }
    }
    strokes.push({key,beat,at,length:active,from:drew,to:stroke,down,pulseBeat,bow})
    drew=stroke
 }
 function tick(dt){
    result.elapsed+=dt
    while(n<score.length&&move<=result.elapsed+lead){
       const row=score[n]
       beat=row.beat
       if(row.pulseBeat){
          const goal=target*(1+.006*sin(1.548*beat))
          speed+=clamp(goal-speed,-1.927,2.014)
          if(beat>beats-4)speed-=Math.max(0,(beat+4-beats)*3.744)
       }
       noteEvent(row,n)
       const dur=60/speed*row.dur
       played.push({time:move,beat,len:row.dur,dur})
       move+=dur
       n++
       if(n===score.length)result.end=move+.341
    }
    const t=result.elapsed
    while(played.length>1&&played[1].time<=t)played.shift()
    const play=played[0]
    if(play)result.beat=play.beat+clamp((t-play.time)/play.dur)*play.len
    while(strokes.length>1&&strokes[1].at<t)strokes.shift()
    while(foot.length>2&&foot[1].time<t-.71)foot.shift()
    if(strokes.length)result.stroke=strokes[0]
    result.ready=result.end!=null&&t>result.end
    result.pace=speed
 }
 return result
}
