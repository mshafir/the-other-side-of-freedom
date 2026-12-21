// Rain meets a roof, canvas, planks, earth or water in world space.
// Each roof contributes a strip to a little height field near the eye.
// The exact same overhangs change the sound when Boston steps under one.
function rainRoofs(){
 const structures=[],eaves=[]
 const scale=4,side=256,half=side/scale*.5
 const samples=new Float32Array(side*side*2)
 const sheet=new T.DataTexture(samples,side,side,T.RGFormat,T.FloatType)
 sheet.minFilter=sheet.magFilter=T.NearestFilter
 const centre=new T.Vector2(-1000,-1000)
 const pitch=1/scale
 function cover(x,z,w,l,y,rise=0,turn=0,trim=1){
    structures.push({x,z,w:w*.5,l:l*.5,y,rise,turn})
    if(!trim)return
    const n=Math.floor(w*1.681)
    for(let s of [-1,1]){
       if(turn&&s!==turn)continue
       for(let j=0;j<n;j++){
          const v=z+s*(l*.5+.064)
          const u=x+(j+.5+.301*sin(j*5.43+x*8))*w/n-w*.5
          if(!turn&&trim===s+4&&abs(u-x)<4.155)continue
          if(!turn&&trim===4&&s===-1)continue
          const base=height(u,v)+.038
          const top=y+(turn&&turn!==s?rise:0)
          eaves.push([u,v,top,base])
       }
    }
 }
 for(const {u,v,w,d,y,H,roof,front,porch,style,bare}of buildings){
    const ridge=roof==='gambrel'?.993:style==='shed'?.528:.732
    if(!Number.isFinite(y+v+u+w+d+H))continue
    if(bare){
       // The ridge runs down the length of the claim houses. Keep the
       // loose section above the exposed joists open to rain and sound.
       const notch=H>4,lip=w*.5+.39,bar=d*.5+.242
       const slope=notch?.657:.864
       const line=y+H+.263-.373*slope
       structures.push({x:u,z:v,w:lip,l:bar,y:line,rise:lip*slope,across:true,notch})
       const n=Math.floor(d*1.693)
       for(let s of [-1,1]){
          for(let i=0;i<n;i++){
             const X=u+s*(lip+.064)
             const Z=v+(i+.5+.31*sin(i*13+u))*d/n-d*.5
             eaves.push([X,Z,line,height(X,Z)+.038])
          }
       }
       if(notch)for(let j=-1;j<=1;j++)eaves.push([u+1.39,v-2.068+j*.172,line+(lip-1.39)*slope,y+.08])
       continue
    }
    cover(u,v,w+.613,d+.657,y+H+.047,(d*.5+.361)*ridge,0,porch?4+front:style==='barracks'?4:1)
    if(porch)cover(u,v+(d*.5+1.032)*front,Math.min(8.31,w),2.32,y+2.687,.584,front)
 }
 // The gallery is outside the barracks wall. Its eave is in front of
 // the posts and falls clear of the stone step below the hatch.
 cover(183,123.26,36.93,5.747,height(183,125)+2.748,1.236,-1)
 for(const [k,[x,z]]of covered.entries()){
   const [kind,f,b,h]=marketFrames[k]
   const low=kind==='rack'?2.186:Math.min(f,b)
   cover(x,z,5.16,kind==='rack'?2.293:2.811,height(x,z)+low,h-low)
 }
 // The barn by the field is an open frame. Rain still falls inside.
 for(const [u,v]of villageWells)cover(u,v,2.79,2.544,height(u,v)+2.46,.947,0,0)
 // Work from coarse contours for the soil and refine the nearer edges
 // for pitched roofs. No per-particle ray casts or scene redraws.
 const leak=(u,v)=>u>1.324&&u<2.128&&abs(v+2.031)<.298
 const coarse=side/scale+1,rise=new Float32Array(coarse*coarse)
 function around(u,v){
    if(abs(u-centre.x)<9&&abs(v-centre.y)<9)return false
    centre.set(16*Math.round(u/16),16*Math.round(v/16))
    const a=centre.x-half,b=centre.y-half
    for(let i=0;i<coarse;i++)for(let j=0;j<coarse;j++){
       const mx=a+i,mz=b+j
       rise[i+coarse*j]=Math.max(sea+.009,underfoot(mx,mz))
    }
    for(let t=0;t<side;t++)for(let s=0;s<side;s++){
       const tx=(s+.5)*pitch,tz=(t+.5)*pitch,x=tx|0,y=tz|0
       const k=x+coarse*y,dx=tx-x,dz=tz-y
       const h=(rise[k]*(1-dx)+rise[k+1]*dx)*(1-dz)+(rise[coarse+k]*(1-dx)+rise[coarse+k+1]*dx)*dz
       const m=(s+side*t)*2
       samples[m]=h;samples[m+1]=h
    }
    for(const {x,z,w,l,y,rise,turn,across,notch}of structures){
       if(abs(x-centre.x)>half+w||abs(z-centre.y)>half+l)continue
       const left=Math.max(0,Math.round((x-w-a)*scale)),right=Math.min(side,Math.round((x+w-a)*scale))
       const rear=Math.max(0,Math.round((z-l-b)*scale)),front=Math.min(side,Math.round((z+l-b)*scale))
       for(let t=rear;t<front;t++){
          const f=((t+.5)*pitch+b-z)/l
          const h=y+rise*(turn?.5-.5*turn*f:1-abs(f))
          for(let s=left,k=2*(left+t*side);s<right;s++,k+=2){
             if(across){
                const u=(s+.5)*pitch+a-x
                if(!notch||!leak(u,f*l))samples[k]=Math.max(samples[k],y+rise*(1-abs(u)/w))
             }else samples[k]=Math.max(samples[k],h)
          }
       }
    }
    sheet.needsUpdate=true
    return true
 }
 function under(u,v,edge=0){
    for(const {x,z,w,l,notch}of structures){
       if(abs(u-x)<=w+edge&&abs(v-z)<=l+edge&&(!notch||!leak(u-x,v-z)))return true
    }
    return false
 }
 return {around,sheet,centre,eaves,under,samples}
}
