const fs=require('node:fs')
const assert=require('node:assert/strict')
const T=require('three')
const Bowl=require('cannon-es')
const {abs,PI,cos,sin}=Math,tau=2*PI,V=T.Vector3,up=new V(0,1,0)
const clamp=n=>Math.min(1,Math.max(0,n))
const impact=()=>{},rustle=()=>{}
const g=require('three/addons/geometries/RoundedBoxGeometry.js')
const code=fs.readFileSync(require.resolve('../bones.js'),'utf8').replace(/^import .+$/gm,'')
const {restDie,upperDie,bones,boneFace}=eval('"use strict";'+code+'\n;({restDie,upperDie,bones,boneFace})')
const obj=new T.Mesh(new g.RoundedBoxGeometry(1,1,1,4,.087))
function readFace(){
  let score=-1,choice
  let attr=obj.geometry.attributes.normal
  for(let {start,count,materialIndex} of obj.geometry.groups){
    let y=0
    for(let i=start;i<start+count;i++)y+=new V().fromBufferAttribute(attr,i).applyQuaternion(obj.quaternion).y
    if(y>score){score=y;choice=boneFace[materialIndex]}
  }
  return choice
}
for(let i=1;i<=6;i++){
 restDie(obj,i)
 assert.equal(i,upperDie(obj.quaternion)[0])
 assert.equal(readFace(),i)
}
let seed=3211
function roll(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const N=Number(process.argv[2]||1000)
for(let side of [false,true]){
 const freq=Array(7).fill(0)
 for(let i=0;i<N;i++){
    let t=0,step=bones(side,roll),face=0
    restDie(obj,1+i%6)
    obj.position.copy(step.origin)
    const held=obj.quaternion.clone()
    step.release(obj)
    assert.equal(step(obj,0),0)
    assert(obj.position.distanceTo(step.origin)<1e-8&&held.angleTo(obj.quaternion)<1e-6,'Die moved at release')
    for(let k=0;k<180&&!face;k++){
      let dt=[1/24,1/60,.056,.09][(k+i)%4]
      face=step(obj,dt);t+=dt
    }
    assert(face!==0)
    if(face!==-1)assert.equal(readFace(),face)
    freq[Math.max(0,face)]++
 }
 console.log(side?'Barlow':'King',freq)
 assert(freq[0]<N*.1)
 if(N>=1000)for(let n of freq.slice(1))assert(Math.abs(n/(N-freq[0])-1/6)<.06)
}
