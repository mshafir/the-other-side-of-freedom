// Everything near the table goes away as one draw when we leave a street.
// Pitch things at walking height. It should be possible to find the right
// tradesman from across the square simply by what hangs from his timber.
function streetFittings(slot){
 const {table,u,v,index:n,w,y,frame,wares}=slot
 const [kind,front,back,ridge]=frame
 const rope=0xad8952,kindling=0x825331,fleece=0xebe0bd,iron=0x423d32
 const saved=seed;seed=418733+9401*n
 const detail=[],slipware=[]
 const rough=new T.MeshStandardMaterial({vertexColors:true,roughness:.719,side:T.DoubleSide})
 rough.customProgramCacheKey=()=> 'trade-wood'
 rough.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 cartPosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncartPosition=position;')
   s.fragmentShader='varying vec3 cartPosition;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 f=floor(cartPosition*421.);
     float grit=fract(.71371*dot(fract(.31733*f),f.zxy));
     float stuff=sin(cartPosition.x*137.+sin(134.*cartPosition.z+3.281*sin(221.*cartPosition.y)));
     diffuseColor.rgb*=.872+.143*grit+.119*stuff;
     // Bits of grain at the floor sit almost black under the table.
     diffuseColor.rgb*=.716+.284*smoothstep(.142,1.142,cartPosition.y);
   `)
 }
 const ring=new T.TorusGeometry(1,.047,5,25)
 const bulb=new T.SphereGeometry(1,9,7)
 const rod=new T.CylinderGeometry(.787,1,1,8)
 const tie=(path,r,c,k=9,closed=false)=>{
   const curve=new T.CatmullRomCurve3(path.map(a=>new V(...a)),closed)
   detail.push(bunch(new T.TubeGeometry(curve,k,r,6,closed),c,0,0,0,1,1,1))
 }
 const bar=(a,h,b,x,r,z,R,c)=>{
   const curve=new T.LineCurve3(new V(a,h,b),new V(x,r,z))
   detail.push(bunch(new T.TubeGeometry(curve,1,R,6),c,0,0,0,1,1,1))
 }
 function putIn(g,c,a,h,b,W,H,D,rx=0,ry=0,rz=0,where=detail){
   where.push(bunch(g,c,a,h,b,W,H,D,rx,ry,rz))
 }
 const vary=(c,f=.29)=>new T.Color(c).multiplyScalar(1.063+j(f))
 const sky=front+.152
 function lash(side,H,r=.088){
   const a=side*(w*.5-.13),b=1.05
   for(let l=0;l<5;l++)putIn(ring,vary(rope),a,H+l*.013,b,r,r,.122,HALF+j(.082),j(.041),l)
   tie([[a-.043,H+.049,b+r],[a-.031,H+.016,b+r+.038],[a+.017,H-.016,b+r+.027],[a+.043,H-.137,b+r*.76],[a+.076,H-.171,b+r]],.011,rope,13)
   putIn(bulb,0x9c7344,a-.033,H+.03,b+r+.009,.032,.027,.023)
 }
 for(let side of [-1,1]){
    if(kind==='rack'){lash(side,1.038,.081);continue}
    lash(side,sky-.131)
    const a=side*(w*.5-.13)
    const level=sky-(n===4?.242:n===1?.49:.366)
    tie([[a,sky-.083,1.073],[a-.031*side,sky-.287,1.189],[a-.067*side,level-.009,1.311],[a-.013*side,level+.002,1.278],[a,sky+.002,1.071]],.0097,rope,13)
    putIn(ring,kindling,a-side*.047,level,1.289,.029,.029,.157)
 }
 // A tie for a measuring line, or a spare rope coiled where it can dry.
 function coil(a,h,b,wide,c){
   tie([[a,h+.021,b-.091],[a+.065,h+.051,b+.005],[a+.121,h+.042,b+.019],[a+.143,h-.034,b+.014],[a+.165,h-.017,b-.018]],.012,iron)
   for(let k=0;k<9;k++){
      const r=wide+j(.023)
      putIn(ring,vary(c),a+.156+k*.0014+j(.011),h-r*1.519+j(.029),b+k*.0098,r,r*1.518,.169,j(.134),j(.113),j(.283))
   }
   const d=h-wide*.422
   for(let i=0;i<4;i++)putIn(ring,c,a+.155,d+.013*i,b+.052,wide*.979,.063,.116,HALF,.31,j(.274))
   tie([[a+.174,d,b+.066],[a+.249,d-.085,b+.059],[a+.19,d-.242,b+.122],[a+.256,d-.408,b+.127],[a+.291,d-.386,b+.159]],.011,c)
 }
 if(n===0||n===6||n===3)coil(-2.414,sky-.21,1.169,.137,n===3?fleece:rope)
 if(n===4||n===1||n===8)coil(2.085,sky-.228,1.103,.16,rope)

 // A pair dipped on one doubled wick can be sold without a wrapper.
 function dipped(side,h,b,extra=false){
   const a=side*1.681
   const pale=[0xecd89f,0xc6a15d,0xc1ab7d,0xe0cca2,0xc3a159,0xdfc68a]
   bar(a-.492,h,b,a+.467,h+.021,b,.026,kindling)
   for(let i of [-1,1])tie([[a+i*.403,sky-.131,1.061],[a+i*.414,h-.014,b+.013],[a+i*.456,h-.031,b-.023],[a+i*.436,sky+.025,1.03]],.0095,rope)
   for(let i=0;i<7;i++){
      if(i===3&&extra)continue
      const p=a-.344+i*.111,x=p+j(.016)
      const shift=1.216+j(.136),top=h-.113+j(.055),low=.262*shift+j(.12)
      const base=pale[(i+3*n)%pale.length]
      tie([[x-.022,top,b-.034],[p,h-.018,b-.034],[p,h+.036,b],[p+.013,h-.03,b+.029],[x+.015,top-.029,b+.052]],.0049,0x9e855e,11)
      for(let s of [-1,1]){
         const mid=x+s*.016
         const l=low+j(.036)
         const end=top-.011*s
         const r=.021+.0037*rand()
         putIn(rod,vary(base,.11),mid,end-l*.5,b+s*.052,r,l,r,j(.091),.04*s,j(.076))
         putIn(bulb,base,mid,end-l,b+s*.052,r*.98,.014,r)
         for(let k=0;k<2;k++)putIn(bulb,vary(base),mid-.012,end-l+.018,b+s*.052,.011,.012+.024*rand(),.008)
      }
   }
 }
 if(wares==='wax'){
    dipped(-1,sky-.224,.873)
    dipped(1,sky-.316,.917,true)
 }
 // Hang little strings of dried alliums on the back rail, with veins and papery roots.
 function braid(x,h,b,colour,count){
    const top=h+.011
    tie([[x,top,b-.061],[x+.034,top+.051,b-.013],[x,top,b+.052],[x-.046,top-.117,b+.069],[x,top-.14-count*.047,b+.086]],.018,rope)
    for(let q=0;q<count;q++){
       const a=x+.063*cos(q*2.393)
       const z=b+.116+.041*sin(q*2.393)
       const y=h-.176-q*.049
       const r=.061+j(.024)
       putIn(bulb,vary(colour,.462),a,y,z,r,.872*r,r,j(.42),q,j(.341))
       for(let k=0;k<6;k++){
          const u=k*1.047,v=.12
          const dx=r*sin(u),dz=r*cos(u)
          tie([[a+dx*.131,y+.964*r,z+dz*.131],[a+dx,y,z+dz],[a+dx*.11,y-.859*r,z+dz*.11]],.0017,0xa27846,4)
          bar(a+.008*sin(q),y-r*.743,z,a+j(.031),y-r*1.31,z+j(.024),.0027,0xb99357)
       }
       bar(a,y,z,x+j(.026),y+.147,z-.042,.013,0x8d753c)
    }
    for(let k=0;k<16;k++){
       const n=top-.17+rand()*.09
       const m=x+j(.092)
       bar(x,top-.116,b+.064,m,n+.195,b+.058+j(.096),.007,vary(0x928447))
    }
 }
 if(wares==='roots'||n===5){
   for(let s of [-1,1])for(let i=0;i<3;i++){
     braid(s*(1.177+.331*i),back+.176,-1.049,i===1?0xead399:0xb04e28,5+Math.floor(9*rand()))
   }
 }
 if(wares==='fish'){
    // Full sliding hooks and a loop of line. A row of tied fish, tails up.
    const a=n===4?-1.45:1.42,b=.633,h=sky-.231
    bar(a-.528,h,b,a+.487,h+.023,b,.026,iron)
    for(let s of [-1,1])bar(a+s*.428,h,b,a+s*.419,sky+.073,1.046,.013,kindling)
    for(let i=0;i<5;i++){
       const x=a-.364+i*.17
       const d=h-.119+j(.112),z=b+j(.123)
       tie([[x,h+.009,b-.017],[x+.014,h+.041,b],[x+.01,h,b+.031],[x,d,z],[x-.036,d-.038,z+.019],[x-.042,d-.012,z+.032]],.0077,iron,13)
       const f=.781+.197*rand()
       putIn(freshShapes.fish,0xffffff,x,d-.141*f,z,f,f,f,j(.214),i+.018*rand(),HALF+j(.211))
    }
 }


 // Shallow bowls and pitchers under the bench. Comb lines and little
 // daubs on the slip are drawn into the surface, not printed labels.
 const slip=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.346,metalness:.117})
 function bowl(x,y,z,r,k=0){
    const profile=[[0,.019],[.478,.021],[.565,.036],[.581,.088],[.724,.157],
        [.879,.312],[.977,.487],[.979,.543],[1,.566],[.976,.604],[.92,.615],[.89,.543],
        [.792,.356],[.686,.229],[.544,.159],[.336,.138],[0,.124]]
    const base=[0xd4b382,0x814320,0x99734b,0xb98559][k%4]
    const g=surfacePart(vessel(profile,44),base,(a,h,b,c)=>{
       if(h<.102)c.multiplyScalar(.59)
       if(h>.551)c.multiplyScalar(.638)
       return [a,h,b,c]
    })
    putIn(g,base,x,y,z,r,r,r,0,j(4),j(.043),slipware)
 }
 function mug(x,h,b,r,k){
    const pitch=sin(k*7.26)*1.712
    const base=k%2===0?0xca9764:0x9e582d
    const g=surfacePart(vessel([[0,.068],[.831,.068],[.938,.116],[.938,.216],[.904,.263],[.971,.462],[1,.775],[.973,1.541],
       [.944,1.786],[.92,1.894],[.95,1.934],[.929,1.978],[.831,1.972],[.807,1.848],[.816,.286],[.473,.239],[0,.224]],58),
       base,(a,y,b,c)=>[a,y,b,c.multiplyScalar(y<.327?.5:y>1.927?.643:1)])
    putIn(g,base,x,h,b,r,r,r,0,pitch,0,slipware)
    const path=[[.925,.387,0],[1.351,.676,0],[1.601,1.472,0],[1.469,1.657,0],[.897,1.614,0]].map(t=>new V(...t))
    const handle=new T.TubeGeometry(new T.CatmullRomCurve3(path),21,.128,7)
    putIn(handle,base,x,h,b,r,r,r,0,pitch,0,slipware)
    for(let q=0;q<3;q++){
       const u=q-1
       const path=Array.from({length:117},(_,i)=>{
          const t=tau*i/117
          return new V(.998*sin(t),1.082+u*.274+.13*sin(15*t),.998*cos(t))
       })
       putIn(new T.TubeGeometry(new T.CatmullRomCurve3(path,true),92,.033,3,true),q===1?0x502b19:0xe5bc72,x,h,b,r,r,r,0,pitch,0,slipware)
    }
    for(let i=0;i<17;i++){
       let a=i*tau/17
       putIn(bulb,0xdaba84,x+.954*r*sin(a),h+1.734*r,b+.954*r*cos(a),r*.062,r*.073,r*.062,0,0,0,slipware)
    }
 }
 const ledge=.152+.784
 for(let t=0;t<1+n%2;t++)bowl(n%2?2.365:-2.357,ledge+t*.068,.611,.176+t*.023,n+t)
 mug(n%2?-2.36:2.367,ledge,.396,.079,n)
 // Tubs, kegs and loose hoops lean on the foot beam. None of the stock
 // sticks out into the path the player and the couriers share.
 const ground=(x,z)=>height(x+u,z+v)-y+.004
 for(let i of [-1,1]){
   const x=i*(1.16+j(.355)),z=.731
   const h=ground(x,z)
   const basket=n+i!==1&&n%3!==0&&i<0
   if(basket){
     for(let k=0;k<4;k++)bowl(x,h+k*.091,z,.236+.016*k,k+n)
   }else{
     const keg=cast(table,'cask',x,z,n*1.229+i*.56,.517)
     keg.position.y=h
   }
   softSpot(table,x,z,.938,1.081,h+.013,.638)
 }
 if(!['roots','loaves'].includes(wares))for(let i=0;i<7;i++){
   const x=(n%2?.192:-.416)+.046*i,z=.792+j(.054)
   const r=.216+j(.037)
   putIn(ring,vary(kindling),x,ground(x,z)+r+.005,z,r,r,r,.081+j(.048),HALF+j(.215),-.119)
 }
 // Flour sacks; dried ears; a spare, empty tub.
 if(wares==='loaves'||wares==='roots'){
   for(let i=0;i<3;i++){
     const x=-.701+i*.519,z=.822
     const h=ground(x,z)
     putIn(flourSack,vary(i===1?0x907559:0xc6a680),x,h+.234,z,.368,.503,.317,j(.216),i*4.311,j(.28))
     putIn(ring,rope,x,h+.428,z,.066,.062,.131,HALF,j(.45))
   }
 }
 if(wares==='apples'||wares==='roots'){
   // Straw spread under a ripe apple, and the few which couldn't be sold.
   for(let k=0;k<39;k++){
     const a=j(3.177),z=.913+j(.542)
     const t=k*1.157,x=a+.089*sin(t),b=z+.089*cos(t)
     const h=ground(x,b)+.005
     bar(a,h,z,x+.134*sin(t),h+.004,b+.117*cos(t),.0027,0xb0935b)
   }
   for(let k=0;k<10;k++){
      const a=j(1.641),b=.762+rand()*.373
      putIn(bulb,vary(k%3===0?0xaa8127:0x95442d),a,ground(a,b)+.041,b,.054,.048,.047,j(.47),k,j(.85))
   }
 }
 if(detail.length){
    const o=mesh(joinGeometry(detail),rough,table)
    o.receiveShadow=true;o.castShadow=true
 }
 if(slipware.length){
    const o=mesh(joinGeometry(slipware),slip,table)
    o.receiveShadow=true;o.castShadow=true
 }
 seed=saved
}
for(let tray of stallStock)streetFittings(tray)
