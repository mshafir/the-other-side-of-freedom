// Build a static site. No server process, key, generated source map or
// network dependency at build time. Pages can serve the directory anywhere.
const fs = require('node:fs')
const {join, extname, basename} = require('node:path')
const {createHash} = require('node:crypto')
const digest = bytes => createHash('sha256').update(bytes).digest('hex').slice(0,20)

module.exports = function webOutput(rehearsal=false) {
  const folderName=rehearsal?'.web-build-voyage':'dist'
  const path=join(__dirname,folderName)
  const pending=join(__dirname, '.web-build-'+process.pid)
  fs.mkdirSync(pending)
  const made=new Set()
  const sizes={}
  let bytes=0
  function write(file, data){
    fs.writeFileSync(join(pending,file),data)
    bytes+=Buffer.byteLength(data)
    made.add(file)
  }
  function folder(name){
    if(!made.has(name)){
      fs.mkdirSync(join(pending,name),{recursive:true})
      made.add(name)
    }
  }
  function asset(dir, ext, data){
    // Hash only the contents so repeated audio shares a single URL. Shard
    // by two hex digits to keep thousands of clips out of one directory.
    const key=digest(data)
    const sub=dir==='speech'?dir+'/'+key.slice(0,2):dir
    const file=sub+'/'+key+ext
    if(!made.has(file)){folder(sub);write(file,data)}
    const url='./'+file
    if(dir==='cast'||dir==='maps')sizes[url]=data.length
    return url
  }
  function assets(dir,ext){
    const rows=fs.readdirSync(dir).filter(f=>extname(f)===ext).sort()
    return Object.fromEntries(rows.map(f=>[
      basename(f,ext),asset(dir,ext,fs.readFileSync(join(dir,f)))
    ]))
  }
  const sound=base=>asset('speech','.mp3',Buffer.from(base,'base64'))
  function split(plates, field, audio, takes){
    for(const [key,base] of Object.entries(field)){
      if(base.length>=79500)field[key]=asset('effects','.mp3',Buffer.from(base,'base64'))
    }
    for(const [key,base] of Object.entries(plates)){
      plates[key]=asset('places','.webp',Buffer.from(base.split(',')[1],'base64'))
    }
    for(const row of Object.values(takes))row[2]=sound(row[2])
    for(let i=0;i<audio.length;i++)audio[i]=sound(audio[i])
  }
  function publish(shell,bundle){
    const script=asset('game','.js',bundle)
    write('index.html',shell.replace(/<script>\s*\/\*GAME\*\/\s*<\/script>/,
      '<script defer id="gameScript" src="'+script+'"></script>'))
    write('.nojekyll','')
    // A failed build leaves the previous site and the offline file intact.
    if(fs.existsSync(path)){
      if(!fs.existsSync(join(path,'.nojekyll'))||!fs.existsSync(join(path,'index.html'))){
        throw Error(folderName+'/ contains something other than the web build. Move it aside first.')
      }
      fs.rmSync(path,{recursive:true})
    }
    fs.renameSync(pending,path)
    console.log(folderName+'/index.html', (bytes/1048576).toFixed(1)+' MiB including on-demand content')
  }
  return {split,assets,sizes,publish}
}
