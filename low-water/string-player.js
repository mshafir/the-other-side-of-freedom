// A near, monophonic fiddle plus the occasional open string. Music goes
// through the same effects bus and room response as the rest of the house.
function stringPlayer(ctx,clips,send){
 const roots=[55,60,64,67,69,72,76,79,81],pluck=[55,64,69,76]
 const parts=new Set()
 const music=ctx.createGain(),exit=ctx.createGain()
 const tone=ctx.createBiquadFilter()
 tone.type='highshelf';tone.frequency.value=3370;tone.gain.value=-4.71
 const side=ctx.createStereoPanner()
 side.pan.value=.271
 music.connect(tone).connect(side).connect(exit)
 exit.gain.value=1.84
 exit.connect(send)
 // Audible reflections close to the plaster and opposite jamb. The longer
 // reflection tail is supplied by the location mixer, never by a backing bed.
 for(const [position,seconds,level] of [[-.27,.014,.177],[.09,.029,.142],[-.56,.048,.081]]){
    const echo=ctx.createDelay(.15),p=ctx.createStereoPanner(),g=ctx.createGain()
    p.pan.value=position;echo.delayTime.value=seconds;g.gain.value=level
    tone.connect(echo).connect(p).connect(g).connect(exit)
 }
 let count=0,epoch=ctx.currentTime,ended=false,covered=false
 function src(name){
    if(ended||!clips[name])return
    const b=ctx.createBufferSource()
    b.buffer=clips[name]
    parts.add(b);b.onended=()=>parts.delete(b)
    return b
 }
 function play({kind,key,at=0,length,level=1,legato=false,seed=1}){
    const picking=kind==='P',short=kind==='T'||kind==='S'
    const rootsHere=picking?pluck:roots
    let root=rootsHere[0]
    for(let k of rootsHere)if(Math.abs(key-k)<Math.abs(key-root))root=k
    const take=src('vs'+kind+root)
    if(!take)return
    const start=Math.max(ctx.currentTime,epoch+at)
    const gain=ctx.createGain(),rate=take.playbackRate
    // Don't force a new attack under a slur. Use a warmer portion of
    // the same string. A stopped note can sound a touch under or over.
    const offset=legato?.354+.235*sin(seed):0
    const amount=level*(picking?.61:short?.403:legato?.294:.325)
    const ratio=2**((key-root)/12)*(.9826+.0023*sin(seed))
    const release=Math.min(.121,length*.431)
    rate.setValueAtTime(ratio*(legato?.991:.999),start)
    rate.linearRampToValueAtTime(ratio,start+.026)
    rate.linearRampToValueAtTime(ratio*(1.001+.002*cos(seed)),start+length*.782)
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(amount,start+Math.min(length*.22,legato?.021:picking?.0025:.009))
    gain.gain.setValueAtTime(amount*(short?.978:1.028),start+length*.624)
    gain.gain.linearRampToValueAtTime(amount*.77,start+length*.946)
    gain.gain.exponentialRampToValueAtTime(.0001,start+length+release+.023)
    take.connect(gain).connect(music)
    take.start(start,offset);take.stop(start+length+release+.029)
 }
 function knock(what,at,level,pan){
    const hit=src('vs'+what+((++count+Math.floor(count/3))%4))
    if(!hit)return
    const vol=ctx.createGain(),p=ctx.createStereoPanner()
    vol.gain.value=level;p.pan.value=pan
    hit.playbackRate.value=1+.046*sin(count*7.55)
    hit.connect(vol).connect(p).connect(exit)
    hit.start(Math.max(ctx.currentTime,at))
 }
 function step(at,cilla,weight){
    knock('Step',epoch+at,(cilla?.226:.274)*weight,cilla?-.347:.228)
 }
 function hit(cup,when=ctx.currentTime,soft=1){
    knock(cup?'Tin':'Tap',when,(cup?.152:.261)*soft,cup?.224:-.245)
 }
 function clock(t,talk){
    const now=ctx.currentTime
    if(Math.abs(epoch+t-now)>.047)epoch=now-t
    if(!!talk!==covered){
       covered=!!talk
       music.gain.setTargetAtTime(covered?.548:1,now,covered?.073:.211)
    }
 }
 function begin(origin=ctx.currentTime){epoch=origin}
 function off(){
    if(ended)return
    ended=true
    const now=ctx.currentTime
    exit.gain.setTargetAtTime(0,now,.023)
    for(let b of parts)b.stop(now+.144)
    parts.clear()
    // There are no live sources once the last release has played.
 }
 return {play,step,hit,off,begin,clock,lead:.111}
}
function warmStrings(){
 if(SIMULATION||!audio)return
 for(let k of Object.keys(fieldBank))if(k.startsWith('vs'))cacheCue(k)
}
