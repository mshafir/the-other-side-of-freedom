
// Match any balanced arrangement. For each candidate, the fewest
// swaps is the number of places minus the number of permutation cycles.
// Include the possible identities of the matching pairs in the first bet.
const ruledStowage=[]
function weighHold(items,long){
 let bow=0,side=0
 for(let i=0;i<8;i++){
   const arm=(i%4)*2-3
   bow+=items[i]*(long?arm:Math.sign(arm))
   side+=items[i]*(i<4?-1:1)
 }
 return [bow,side]
}
function balancedLoads(long){
 const index=long?1:0
 if(ruledStowage[index])return ruledStowage[index]
 const found=[],code=long?[1,2,3,4,5,6,7,8]:[1,1,2,2,3,3,4,4]
 const order=[]
 function fill(i,used,sum,side){
    if(i===8){if(!sum&&!side)found.push(order.slice());return}
    for(let k=0;k<8;k++){
       if(used&1<<k)continue
       const arm=(i%4)*2-3
       order[i]=k
       fill(i+1,used|1<<k,sum+(long?arm:Math.sign(arm))*code[k],side+code[k]*(i<4?-1:1))
    }
 }
 fill(0,0,0,0)
 return ruledStowage[index]=found
}
function stowageTip(load,long){
 if(!weighHold(load,long).some(Boolean))return null
 const space=Array(8),dups=Array(4).fill(0)
 for(let j=0;j<load.length;j++){
    const n=load[j]-1
    space[long?n:n*2+dups[n]++]=j
 }
 let transfers=9,from,to
 for(const target of balancedLoads(long)){
    let flags=0,turns=0,a,b
    for(let i=0;i<8&&turns<transfers;i++){
       if((flags&1<<i)||space[target[i]]===i)continue
       a=i;b=space[target[i]];flags|=1<<i
       for(let j=b;j!==i;j=space[target[j]]){
          turns++;flags|=1<<j
       }
    }
    if(turns<transfers){
       from=a;to=b;transfers=turns
       if(transfers<2)break
    }
 }
 return transfers?{from,to,transfers}:null
}
