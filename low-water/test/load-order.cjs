// Check the advice independently by walking outwards from all zeroes
// using the legal swaps. Never use the hint algorithm to build this oracle.
const assert=require('node:assert/strict')
const path=require('node:path')
const {readFileSync}=require('node:fs')
const vm=require('node:vm')
const consult=vm.runInNewContext(
 readFileSync(path.resolve(__dirname,'../counterweight.js'),'utf8')+'\nstowageTip',
 {Math})
function level(board,wide){
 let sum=0,end=0
 for(let j=0;j<8;j++){
    let f=board[j]
    sum+=j<4?+f:-f
    const a=(wide?3:1)
    end+=f*[-a,-1,1,a][j%4]
 }
 return sum===0&&end===0
}
function check(wide){
 const best=new Map(),solved=new Set()
 const cases=[]
 const list=[],start=wide?'12345678':'11223344'
 function find(word,items){
    if(!items.length){
       if(level(word,wide)&&!best.has(word)){
          solved.add(word);best.set(word,0);list.push(word)
       }
       return
    }
    for(let i=0;i<items.length;i++)find(word+items[i],items.slice(0,i)+items.slice(i+1))
 }
 find('',start)
 function swap(word,x,y){
    const a=word.split('')
    a[x]=word[y];a[y]=word[x]
    return a.join('')
 }
 for(let word of list){
    const prev=best.get(word)
    cases[prev]=(cases[prev]||0)+1
    const tip=consult(word.split('').map(Number),wide)
    if(!prev)assert.equal(tip,null)
    else{
       assert.equal(tip.transfers,prev,word)
       assert.equal(best.get(swap(word,tip.from,tip.to)),prev-1,word)
    }
    for(let i=0;i<7;i++)for(let j=i+1;j<8;j++){
       if(word[i]===word[j])continue
       const next=swap(word,i,j)
       if(best.has(next))continue
       best.set(next,prev+1);list.push(next)
    }
 }
 assert.equal(solved.size,wide?240:160)
 assert.equal(list.length,wide?40320:2520)
 console.log({items:start,cases:list.length,bySwaps:cases})
}
check(false)
check(true)
