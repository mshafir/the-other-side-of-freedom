
// A broken bar under the long wharf, shaped for the lighter. The ridges
// are permanent. The water level varies. Here a dark cut can float freight,
// while a ripple over moving gravel warns the boatmen to take another line.
// At the actual ford Boston will be looking for the opposite.
const warpingBend=[[-129.71,-16.386,3.283],[-140.397,-10.438,3.448],[-149.753,-15.663,3.436]]
function ridgeSkin(u,v){
 if(u> -118.05||u< -159||v> -1.684||v< -29)return -4
 let depth=-.36-.53*smooth((-v-10)*.079),rough=.047*sin(v*1.984+u*.63)+.026*cos(u*2.962+v)
 // Well off the wharf the natural channel still carries deep water.
 let relief=-1.674+.162*cos(v)+rough
 for(let [a,b,w] of warpingBend){
    const l=v-b,distZ=abs(l)
    const arc=.613*sin(.515*l)+.493*cos(.278*l)
    const distX=abs(u-a+arc)
    if(distX>6)continue
    const side=smooth((distZ-w+.731)/2.696)
    const edge=smooth((distX-.542)/3.336)
    const bank=.006+.064*cos(v*.851)+rough
    relief=Math.max(relief,bank-edge*1.242-(1-side)*1.357)
 }
 const stock=1-smooth(hypot((u+121.44)*.581,(v+9.267)*.609)*.388)
 relief=Math.max(relief,.035+rough-1.77*(1-stock))
 let end=clamp(abs(u+154.77)*.359)
 relief=Math.max(relief,depth-1.021*smooth((-v-3.958)/3.66)-.16*end+rough)
 const fade=smooth((-v-1.684)/2.4)*smooth((v+29)*.109)*smooth((-118.05-u)/1.571)*smooth((u+159)/3.717)
 return -3.58+(3.58+relief)*fade
}
// Sample the physics height field once for both banks. Separate texture
// channels let the water shader keep a quiet deep lane and a long ford.
function gravelMap(){
 const cols=920,rows=472
 const rgb=new Uint8Array(cols*rows*4)
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const at=4*(j*cols+i),u=-177+.25*(i+.5),v=-114+.25*(j+.5)
    const reach=u< -118&&u>=-159&&v< -1.55&&v> -29
    const crossing=u> -25&&u<36&&v>=-109.724&&v<.38&&abs(ford(v)-u)<10.963
    rgb[at]=Math.round(255*clamp((height(u,v)+2.41)/2.87))
    rgb[at+1]=reach?255:0
    rgb[at+2]=crossing?255:0
    rgb[at+3]=crossing?Math.round(255*curlAtStone(u,v)):0
 }
 const map=new T.DataTexture(rgb,cols,rows,T.RGBAFormat)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

function coarseBanks(){
 const old=seed
 seed=134215
 for(let [a,b,w]of warpingBend){
   for(let i=0;i<144;i++){
      const side=i%2?1:-1,l=(w+2.156+rand()*(side>0?-b-w-4.692:23+b-w))*side
      const v=b+l,u=a-.613*sin(l*.515)-.493*cos(l*.278)+j(4.37)
      const r=.033+rand()**4*.229
      const top=ridgeSkin(u,v)
      if(top<-.316||v>=-3||v< -23.7)continue
      const y=Math.min(top+.007,.264-r*.424)
      for(let k=0;k<(i%4===0?6:1);k++){
         const p=u+(k?j(r*4):0),q=v+(k?j(r*4):0)
         const h=k?r*.41:r
         put(rock,p,Math.min(y,ridgeSkin(p,q)),q,h*1.117,h*.748,h*.876,pick([0x625344,0x605148,0x806345,0x473e30]),j(.489),j(6),j(.573))
      }
   }
 }
 seed=old
}
