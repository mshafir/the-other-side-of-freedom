const fs = require('node:fs')
const {createHash} = require('node:crypto')
const es = require('esbuild')
const test = process.argv.includes('--simulation')
const paced=process.argv.includes('--voyage-test')
const rehearsal=process.argv.includes('--local-stream')
const publish=process.argv.includes('--web')
if(publish&&(test||paced||rehearsal))throw Error('Test drivers cannot be bundled into the public site.')
if(rehearsal&&(!paced||test))throw Error('Rehearse streaming at normal speed with --voyage-test.')
const hosted=publish||rehearsal
const web=hosted?require('./web-output.cjs')(rehearsal):null
const read = file => fs.readFileSync(file,'utf8')
const src = files => files.split(' ').map(f=>read(f+'.js')).join('\n')
const b64 = file => fs.readFileSync(file).toString('base64')
function library(dir, ext, prefix=''){
  return Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith(ext)).map(f=>[f.slice(0,-ext.length),prefix+b64(dir+'/'+f)]))
}
const {cover,...plates}=library('stills','.webp','data:image/webp;base64,')
const parts = {
  AIR: 'air weather swell reflect waterwork',
  LAND: 'ledges sandbanks land cross-country',
  WOODLOT:'limbs woodlot',
  ART: 'branchlets canopy tread cobbles art bounce shadows ruts paving dressing fork',
  STREET: 'street lean',
  TOWN: 'manifest homespun lading travelling shopfronts wharves rails facades joinery stoops shingles cart-road market-frame brunswick churchyard botanical green-blades green salt-hay hewing maize ricks kitchen-plot water-street water-lots open-frame',
  PLAY: 'play crossing ford-chart',
  CHAPTER: 'distance interiors casework blue-earthenware looking-glass lock-stile blair on-the-dresser clock-crank a-second-sheet silver the-green-chest watch-paper loose-tile under-one-roof inner-room back-stairs chapter touch',
  WORLD: 'world sound field acoustics gaze performance separations seat-fit walk-cycle standing-turn shoe-shade wardrobe rowing animation burdens neighbours sleeve-cut residents campaign harbor routes trail episodes at-work worktables fingertips shirtsleeve grip bank-pole handwork counter-metal comings domestic workrooms loft-goods kiln-coals heatworks parish-rooms store-lofts high-street supper furnish loupe print weighing market buttons draper baking oven pasture fishing counterweight quartered bondhouse checking lighter pouring rim-work wheel-iron frame-saw wheel coat-lining coach change-bells bells hem thread laundry wash greenwash bent-line windcloth loft shipyard rig torn canvaswork pilot-cast seabag sea-ration under-sail sail-hands sail offing helm pilot register upstream quiet pass sleeves doorway homehands remember breadboard welcome pottery dyeware botany skittles morris pomace farm-drawing bee-house bee-line apples stones meal-bin flume grist ship-news float-lines nets shore stocks gaol gaol-round ironwork sanctuary aisle returnseat hearth fowl market-shade fair market-goods stallcloth samples food slit work-bundles daywork marketfolk firegoods signboards lamphand relief-roll tinwork on-the-list embers relay heave brigade yard distraction chandler saddlery saddle freight farmcart carters lanes lift lash oarsman riverboat observe passenger passage passage-work slip rightofway counters chalk doorsteps pitch bones sitting tavern serving cider barlow sash planing benchwork herring roost barn-walk grey crane billhook redbank lead sounding warping painter moor bridge-road little-bridge familiar coursing hounds offcut thorns oysters strait stage hauler opposite ripple-rock sedges rip-grip under-pole shoal-fish undertow rive windows logbook sketch wayside pocket supper-onion customers hubbub cadence tailboard muster runout filings frontwalk frontwear showing thepress print-clay curry yard-goods washes blossoms shears sailpalm rain-roofs shower tin rain-life carry-home oyster-bed oyster-cart oyster-catch shucking pelt whiskers net-cat garden-leaf shoat meal-tub loose-hog skein bilbo crockery della upper-doors cooperage skids falls ropes-on-the-quay winnowing corners fan-grain sweepings barrow porters firecast wet-earth light iris steady preload saved-places rehearsals old-papers box-rule vendue clamp-chest short-measure soap-film oak stave-work stave-yard the-losses crooked-step bubbles double-book concertina unfold gust eight west-window roadfolk windlass sun-pail motion-notes moments shifting-deal raising fall-lines strap-iron holdfast cold-iron expose blue-shutter corners-in-wool against-the-cold over-the-tick patch-up country-dances string-player maple-fiddle dance-step play-the-string keep-time two-wages the-gap menu controller',
}
const sounds = JSON.parse(read('soundscape/sources.json'))
const field = {...library('soundscape','.mp3'),...library('fiddle','.mp3')}
for(const {cues} of Object.values(sounds))for(const n of cues)if(!field[n])throw Error('Missing location cue '+n)
const objects = JSON.parse(read('cast/objects.json'))
const clothes={}
for(let [name,{source,luma}] of Object.entries(JSON.parse(read('attire/figures.json')))){
  const file=fs.readFileSync('cast/'+name+'.glb')
  if(createHash('sha256').update(file).digest('hex')!==source)throw Error('Refit '+name+' with wardrobe-fit.py')
  clothes[name]=[b64('attire/'+name+'.tailor'),luma]
}
const objectCredits = 'Saddle and brush · CC0 via Poly Haven, Fabric Leather 02 by Rob Tuytel\nhttps://polyhaven.com/a/fabric_leather_02\n\nReed thatch · CC0 via Poly Haven, Riet 01 by Rob Tuytel\nhttps://polyhaven.com/a/riet_01\n\nFlour-dusted loaf · CC0 via ambientCG, 3DBread003\nhttps://ambientcg.com/view?id=3DBread003\n\nAdapted models · CC0 via Poly Haven\n\n' + Object.values(objects).map(({name,url,authors})=>name.replaceAll('_',' ')+' — '+authors.join(', ')+'\n'+url).join('\n\n')+'\n\n'
const fieldCredits = 'Edited CC0 sounds from Freesound.org\n\n' + Object.values(sounds).map(({title,source})=>title+'\n'+source).join('\n\n')+'\n\n'
const script = JSON.parse(read('chapter-lines.json'))
const audio = Array.from({length:37+script.length},(_,i)=>
  b64((fs.existsSync('takes/'+i+'.mp3')?'takes/':'')+i+'.mp3'))
const takes = {}, roles = {}, substitutions = {}
// The same key may have several previous recordings. A studio performance
// for an earlier line must not override a revision from the local session.
const performances=JSON.parse(read('dialogue/performances.json'))
const sources={}
function chooseTake(name,row){
  const [folder,signature]=performances[name]||[]
  if(['pickups','studio','voices'].includes(folder)){
    const file=folder+'/'+name+'.mp3'
    if(fs.existsSync(file)){
      const bytes=fs.readFileSync(file)
      const id=createHash('sha256').update(row).update('\0').update(bytes).digest('base64')
      if(id===signature){
        sources[folder]=(sources[folder]||0)+1
        return bytes.toString('base64')
      }
    }
  }
  if(test&&!process.argv.includes('--strict')){
    console.warn('Unvoiced in simulation',name)
    return ''
  }
  throw Error('Voice or line changed for '+name+'. Record the update and run phrasing.py.')
}
if(fs.existsSync('dialogue')){
  for(const file of fs.readdirSync('dialogue').filter(f=>f.endsWith('.txt')).sort()){
    for(const row of read('dialogue/'+file).trim().split(/\r?\n/)){
      if(!row.trim()||row.startsWith('#')) continue
      let [name,role,text]=row.split('|')
      if(!text||takes[name]||!/^[-a-zA-Z0-9_]+$/.test(name)) throw Error('Invalid or duplicate take: '+row)
      const recording=chooseTake(name,row)
      if(/^bc[0-9]{2}$/.test(name)){
        const id=Number(name.slice(2))
        if(id>=audio.length||substitutions[id])throw Error('Bad replacement: '+name)
        audio[id]=recording
        substitutions[id]=[role,text]
        continue
      }
      takes[name]=[role,text,recording]
      roles[role]=(roles[role]||0)+1
    }
  }
}
let game=read('main.js').replace(/^\/\/ (AIR|LAND|ART|WOODLOT|STREET|TOWN|PLAY|CHAPTER|WORLD)$/gm,(_,key)=>src(parts[key]))
// All performances are encoded as LAME MPEG-2 layer III, mono / 24 kHz.
// Read each file's actual sample count so timed test runs include pauses,
// breaths and laughter. Bit rate varies across recording sessions.
function seconds(base){
 if(!base)return 0
 const buf=Buffer.from(base,'base64'),k=buf.indexOf('Info')
 if(k<0||buf[k-12]!==243||(buf[k-11]&15)!==4)throw Error('Expected a 24 kHz mono take with an Info frame')
 const pad=buf.readUIntBE(k+141,3)
 return (buf.readUInt32BE(k+8)*576-(pad>>12)-(pad&4095))/24000
}
const edits=JSON.parse(read('dialogue/edits.json'))
for(const [name,[total,ranges]] of Object.entries(edits)){
  const base=/^[0-9]+$/.test(name)?audio[+name]:takes[name]?.[2]
  if(!base||Math.abs(seconds(base)*24000-total)>.5){
    console.warn('Bypassing outdated voice timing for '+name+'. Regenerate with phrasing.py')
    delete edits[name]
  }
}
if(test){
 const times=Object.fromEntries([...audio.map((b,i)=>[i,seconds(b)]),...Object.entries(takes).map(([i,e])=>[i,seconds(e[2])])])
 for(const [name,[,ranges]] of Object.entries(edits)){
    for(const [start,end]of ranges)times[name]-=(end-start)/24000
 }
 game+='\nconst takeSeconds='+JSON.stringify(times)+'\n'+src('sim audit test/sound-room test/shops test/image-static test/pose-study test/skin-study test/cloth-fit test/dance-shoes test/road-steps test/rig-stations test/trial-hands test/locker-hands test/pail-hands test/boat-hands test/landing-hands test/pilot-line test/wharf-hands test/cot-hands test/barn-hands test/bench-contact test/work-moves test/water-hands test/bank-hands test/stone-hands test/linen-hands test/orchard-hands test/counter-hands test/tapping-hands test/pry-travel test/throwing-counters test/die-hands radiance/emit')
}
// The optional voyage test steers the game with keyboard and pointer events.
// Neither its driver nor the simulation API goes into the player's file.
if(paced)game+='\n'+src('test/voyage test/circuit test/falloff')
// Validate the original bytes before substituting content-addressed URLs.
web?.split(plates,field,audio,takes)
const drawings=hosted?web.assets('archive','.jpg'):library('archive','.jpg','data:image/jpeg;base64,')
const cast=hosted?web.assets('cast','.glb'):library('cast','.glb')
const maps=hosted?web.assets('maps','.jpg'):library('maps','.jpg','data:image/jpeg;base64,')
if(hosted)game=read('web-load.js')+'\n'+game
const js=es.buildSync({
  stdin:{contents:game,resolveDir:process.cwd()},bundle:true,write:false,minify:true,
  define:{WEB_RELEASE:JSON.stringify(hosted),WEB_SIZES:JSON.stringify(web?.sizes||{}),PHRASING:JSON.stringify(edits),FIELD:JSON.stringify(field),CREDITS:JSON.stringify(objectCredits+fieldCredits+read('fiddle/NOTES.md')+'\n\n'+['type/IMFellEnglish-LICENSE.txt','type/PinyonScript-LICENSE.txt','node_modules/three/LICENSE','node_modules/cannon-es/LICENSE','type/meshoptimizer-LICENSE.txt','../LICENSE'].map(read).join('\n\n')),SIMULATION:JSON.stringify(test),SCRIPT:JSON.stringify(script),
    FORKS:read('banks/forks.json'),BANKS:JSON.stringify(library('banks','.bank')),
    PAPER_IMAGES:JSON.stringify(drawings),
    PRACTICE_STILLS:JSON.stringify(plates),
    COSTUMES:JSON.stringify(clothes),
    PELT:JSON.stringify(b64('attire/tabby.pelt')),
    NETTLE:JSON.stringify(b64('attire/nettle.pelt')),
    CUFF_SEAMS:read('attire/shepherd-hands.json'),
    CUTTING:JSON.stringify(b64('attire/dyer.seam')),
    MODELS:JSON.stringify(cast),
    TEXTUREFILES:JSON.stringify(maps),
    DUBBING:JSON.stringify(substitutions),AUDIO:JSON.stringify(audio),TAKES:JSON.stringify(takes)}
}).outputFiles[0].text
const missing=Object.keys(takes).filter(n=>!takes[n][2])
if(missing.length) console.warn(missing.length+' unrecorded: '+missing.slice(0,8).join(' '))
const out=paced?(test?'voyage-fast.html':'voyage-check.html'):test?'simulation.html':'Low-Water.html'
const shell=read('shell.html').replace('/*ICON*/',()=>b64('../assets/icon.svg')).replace('/*FRONT*/',()=>read('frontispiece.css').replace('/*COVER*/',()=>cover||'').replace('/*TYPE*/',()=>b64('type/IMFellEnglish-Regular.woff2')).replace('/*NIB*/',()=>b64('type/PinyonScript-Regular.ttf')))
console.log('Named performances across',Object.keys(roles).length,'roles',sources)
if(hosted){
  web.publish(shell,js)
}else{
  // Publish a whole file, even if a playtest is loading the previous build.
  const pendingFile=out+'.'+process.pid+'.tmp'
  fs.writeFileSync(pendingFile,shell.replace('/*GAME*/',()=>js.replace(/<\/script/gi,'<\\/script')))
  fs.renameSync(pendingFile,out)
  console.log(out, (fs.statSync(out).size/1048576).toFixed(1)+' MiB,',audio.length+Object.keys(takes).length-missing.length,'takes')
}

