// The maps are baked by the time the glTF loader finishes. Only nearby objects draw.
hangSigns()
finishChurchyard()
const movingBoats=[]
function landmark(asset,u,v,h,rot=0,base=underfoot(u,v),radius=64){
 let o=cast(S,asset,u,v,rot,h)
 o.position.y=base
 sceneryTiles.push({u,v,o,r:radius})
 return o
}
for(let [u,v,a]of offshore)movingBoats.push(landmark('sloop',u,v,12.3,a,-1.39,231))
for(let [u,v]of hayCarts)landmark("wagon",u,v,1.66,u<0?.18:-.32)


for(let item of packageRig)landmark(...item,63)
