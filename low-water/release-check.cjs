// Optional local check. Pin the exact commit, scan its reachable history
// and export that tree alone. Nothing is uploaded or installed.
const {execFileSync}=require('node:child_process')
const {mkdtempSync,rmSync,existsSync}=require('node:fs')
const {tmpdir}=require('node:os')
const {join,resolve}=require('node:path')
const root=resolve(__dirname,'..')
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024})
function scan(kind,...args){
  execFileSync('gitleaks',[kind,'--no-banner','--no-color','--redact=100',...args],
     {cwd:root,stdio:['ignore','inherit','inherit']})
}
function main(){
  const outputs=process.argv.slice(2).map(p=>resolve(p))
  if(!outputs.every(p=>existsSync(p)))throw Error('Missing release file or directory')
  const sha=git('rev-parse','--verify','HEAD^{commit}').trim()
  const files=git('ls-tree','-r','--name-only','-z',sha).split('\0').filter(Boolean)
  const risky=[
    /(^|\/)\.(?:env(?:rc)?(?:\..*)?|dev\.vars(?:\..*)?|git-credentials|npmrc|npm-token|netrc|pypirc)$/i,
    /(^|\/)\.(?:ssh|aws|wrangler|gnupg|kube|azure)\//i,
    /(^|\/)(?:id_(?:rsa|dsa|ecdsa|ed25519)|(?:credentials?|service[-_]account|client[-_]secret).*\.json)$/i,
    /\.(?:key|pem|keystore|pfx|p12|p8|jks|tfstate(?:\..*)?)$/i
  ]
  const found=files.filter(s=>risky.some(pattern=>pattern.test(s)))
  console.log('Release commit',sha,files.length,'tracked files')
  if(found.length)throw Error('Review credential-like filenames before publishing ('+found.length+')')
  const temp=mkdtempSync(join(tmpdir(),'low-water-check-'))
  try{
    scan('git','--log-opts='+sha,'.')
    git('archive','--format=tar','--prefix=game/','--output='+join(temp,'game.tar'),sha)
    execFileSync('tar',['-xf',join(temp,'game.tar'),'-C',temp])
    scan('dir',join(temp,'game'))
    for(const path of outputs)scan('dir','--max-archive-depth=1',path)
    if(sha!==git('rev-parse','HEAD').trim())throw Error('HEAD changed during the scan')
    console.log('No findings for',sha,'and',outputs.length,'provided outputs')
  }finally{
    rmSync(temp,{recursive:true,force:true})
  }
}
try{main()}catch(error){
  console.error(error.code==='ENOENT'?'Install Git, tar and Gitleaks 8 before scanning.':
     error.status!=null?'Release scan failed. Review the redacted scanner output.':error.message)
  process.exitCode=1
}
