
// The lease describes three rooms below, four above and a cellar kitchen.
// Interior divisions, stairs, shutters, woodwork and every address are ours.
// The rear of the house faces the river. The only way out of the small
// northeast chamber is through the room in front of it.
function theInnerRoom(){
 const original=seed
 seed=59943006
 const scene=new T.Scene()
 const {board,finish}=casing(scene)
 const {right:X,back:Z,up,down,stairA:A,stairB:B,landing:L,stepWidth:W,steps:N,clear:hall,
   door,opening,partition:cut}=caseExtent
 const ink=0x332b23,cream=0xeadbbe,iron=0x473b32
 const olive=0x606856,seaBlue=0x59717a
 const floors=[down,0,up],stops=[],sills=[]
 let latchBay
 scene.background=new T.Color(0x96897c)
 scene.fog=new T.FogExp2(0x9c8667,.019)
 const lighting={}
 function block(level,x,z,w,d){
   stops.push({level,x,z,w:w*.5+.204,d:d*.5+.204})
 }
 const palette=[
    [0xb59069,0x906543,0xa27851,0x926445,0x936e50,0x966e47,0xa97f55],
    [0xceac80,0xbb875e,0xc39562,0xb48b68,0xb88457,0xaa7955,0xc4966b]
 ]
 function floorPiece(level,l,r,a,b){
    const y=floors[level]
    if(!level){
       board((l+r)/2,y-.09,(a+b)*.5,r-l+.011,.179,b-a+.011,0x917055,'sand')
       return
    }
    const count=Math.ceil((r-l)/(level===1?.266:.234))
    const space=(r-l)/count
    board((l+r)/2,y-.093,(a+b)/2,r-l,.072,b-a,0x433326,'timber')
    for(let k=0;k<count;k++){
       let x=l+(k+.5)*space
       const v=(a+b)*.5
       const tint=new T.Color(pick(palette[level-1])).multiplyScalar(1.309)
       board(x,y-.031+j(.00196),v,space-.0035,.062,b-a,tint,'oak')
    }
    // A lime ceiling below. In the cellar the joists show.
    board((l+r)/2,y-.149,(a+b)*.5,r-l,.059,b-a,level>1?0xd8c8a9:0x7f6044,level>1?'plaster':'timber')
 }
 function layers(){
   floorPiece(0,-X,X,-Z,Z)
   for(let n of [1,2]){
      const y=floors[n]
      floorPiece(n,-X,L,-Z,Z)
      floorPiece(n,L+W,X,-Z,Z)
      floorPiece(n,L,L+W,-Z,A)
      floorPiece(n,L,L+W,B,Z)
      for(const z of [A,B]){
         board(L+W*.5,y-.114,z,W,.224,.081,0x775038,'timber')
         board(L+W*.5,y-.017,z,W,.034,.093,0xcb9a6b,'oak')
      }
      board(L+.029,y-.111,0,.082,.213,B-A+.031,0x774928,'timber')
      board(L+W-.023,y-.111,0,.066,.242,B-A+.031,0x74462d,'timber')
   }
   board(0,up+2.833,0,X*2+.066,.194,Z*2+.066,0xefe4c8,'plaster')
   for(let k=0;k<13;k++){
      const z=-2.989+k*.497
      for(let r of [-1,1]){
         const l=z<A||z>B?L+W*.517:r>0?L+W:L
         const span=X-l*r
         board((r*X+l)/2,-.24,z,span,.193,.163,0x805433,'timber')
      }
   }
 }
 function stair(f){
   const rise=f===1?up:-down
   const y=f?0:down
   const length=B-A
   const dz=length/N,dy=rise/N
   const rail=f?0x725039:0x644325
   const middle=(B+A)/2
   for(let i=0;i<N;i++){
      let z=B-i*dz,top=y+(i+1)*dy
      board(L+W/2,top-.5*dy,z-.018,W,dy+.025,.04,0x96704e,'timber')
      board(L+W/2,top-.017,z-dz*.5+.014,W,.037,dz+.027,0xbe8c5b,'oak')
      board(L+W/2,top-.038,z+.023,W,.029,.039,0x805234,'timber')
      if(f){
         // Turned balusters, two between each pair of joints.
         for(let k of [.25,.75]){
            const m=y+(i+1+k)*dy+.861
            const h=m-top
            const off=z-k*dz
            board(L+.047,top+h/2,off,.036,h,.036,olive,'enamel')
            for(const [s,size,v]of [[.118,.048,.206],[.254,.061,.021],[.681,.049,.028],[.883,.047,.191]])
               board(L+.047,top+h*s,off,size,v,size,olive,'enamel')
         }
      }
   }
   const a=Math.atan2(rise,length)
   for(let x of [L+.052,L+W-.051]){
      board(x,y+rise/2-.053,middle,.109,.27,hypot(rise,length)+.147,rail,'timber',a)
      board(x,y+rise/2-.124,middle,.114,.071,hypot(rise,length)+.146,0x402c1e,'timber',a)
   }
   // The lower stair sits underneath the upper one. Its handrail is
   // fixed to the wall. Leave the upper landing open at the river end.
   const bar=f?L+.049:L+W-.105
   board(bar,y+rise/2+.871+dy,middle,.087,.079,hypot(rise,length)+.079,rail,'oak',a)
   board(bar,y+rise/2+.918+dy,middle,.099,.036,hypot(rise,length)+.079,0x9f7044,'oak',a)
   function newel(x,h,z){
      board(x,h+.551,z,.132,1.124,.133,olive,'enamel')
      for(let [k,w,v]of [[.187,.164,.314],[.362,.182,.031],[.924,.168,.032],[1.061,.162,.17],[1.15,.191,.053],[1.186,.147,.038]])
         board(x,h+k,z,w,v,w,rail,'oak')
   }
   if(f){
      // Return along the opening and close the empty end on the landing.
      board(L+.042,up+.872,middle,.098,.091,length,0x875b37,'oak')
      board(L+.042,up+.077,middle,.073,.15,length,olive,'enamel')
      for(let i=1;i<26;i++)board(L+.041,up+.461,A+i*length/26,.039,.776,.038,olive,'enamel')
      board(L+W*.5,up+.877,B,W,.087,.087,0x785037,'oak')
      board(L+W*.5,up+.086,B,W,.143,.081,olive,'enamel')
      for(let i=0;i<8;i++)board(L+(i+.5)*W/8,up+.452,B,.038,.807,.039,olive,'enamel')
      newel(L+.043,up,B)
      newel(L+.043,up,A-.026)
      newel(L+.043,0,B+.045)
      // Wainscot at the side of the cellar flight.
      board(L+.016,-1.227,middle,.089,2.378,length,0x6b5443,'timber')
      board(L+.049,.338,middle,.081,.736,length,olive,'enamel')
      board(L+.043,.731,middle,.121,.071,length,0x775130,'oak')
      board(L+.049,(up-.34)/2,A,.096,up-.21,.159,olive,'enamel')
      board(L+W-.03,(up-.34)/2,A,.111,up-.21,.159,olive,'enamel')
      board(L+W*.5,up-.266,A,W,.198,.131,olive,'enamel')
   }
 }

 function outer(){
   const centers=frontOffsets(places.lease.w).sort((a,b)=>a-b)
   for(let n=0;n<3;n++){
     const y=floors[n],H=!n?-down:up
     const bank=n?cream:0x978067
     const tone=n===2?0xe9d4b9:0xe7d2b4
     const width=.408
     for(let sign of [-1,1]){
        const high=Z*sign
        const at=sign*(Z+width*.5)
        const base=(l,r,b,t,tint=bank,kind=n?'plaster':'stone')=>{
           if(r>l&&t>b)board((l+r)/2,y+(b+t)/2,at,r-l,t-b,width,tint,kind)
        }
        // Deep stone reveals. No window at the end of a stack.
        board(sign*(X+.205),y+H*.5,0,.41,H,2*Z+.821,n?tone:0xaa8c72,n?'plaster':'stone')
        if(n===0){
           base(-X,X,0,H,0x9d8575,'stone')
           continue
        }
        const frame=n===1?olive:0x8a7e61
        let start=-X
        for(let i of [centers[0],centers[1],0,centers[2],centers[3]]){
           const entry=n===1&&sign===1&&i===0
           const radius=entry?.674:.527
           const sill=entry?0:.814
           const top=entry?2.251:2.354
           const a=i-radius,b=i+radius
           base(start,a,0,H)
           base(a,b,top,H)
           base(a,b,0,sill)
           start=b
           const face=Z*sign
           if(!entry){
              for(let p of [-1,1]){
                 board(i+p*(radius-.017),y+(sill+top)/2,at,.043,top-sill,width+.012,0xab9772,'birch')
                 board(i+p*(radius+.061),y+1.584,face-.04*sign,.129,top-sill+.098,.093,frame,'enamel')
                 board(i+p*(radius+.136),y+1.598,face-.041*sign,.028,top-sill+.076,.053,0xcdb492,'enamel')
              }
              board(i,y+top+.063,face-.02*sign,1.392,.124,.139,frame,'enamel')
              board(i,y+top+.136,face-.06*sign,1.439,.027,.151,0xb5a689,'timber')
              board(i,y+sill,at-.178*sign,1.413,.068,.724,0xbbaa89,'oak')
              board(i,y+sill-.088,face-.042*sign,1.171,.117,.078,frame,'enamel')
              // Lower leaf on the room side of the upper.
              for(const k of [0,1]){
                 const z=sign*(Z+.206+k*.065),low=sill+.021+k*.749
                 if(sign<0&&i===centers[1]&&n===2&&!k){
                    latchBay=i;continue
                 }
                 for(let p of [-1,1]){
                    board(i+p*.461,y+low+.374,z,.071,.775,.071,0xd6c5a4,'enamel')
                    board(i+p*.154,y+low+.374,z,.029,.718,.042,0xbba486,'birch')
                 }
                 for(let j=0;j<3;j++){
                    const a=j===1?.027:k===0?.056:.054
                    const off=j===1?-.013:0
                    board(i,y+low+.037+j*.338,z+off*sign,.882,a,.054,0xc5b596,'enamel')
                 }
                 sills.push({x:i,y:y+low+.374,z:z+sign*.037,side:sign,story:n})
              }
              if(!(sign<0&&i===centers[1]&&n===2))for(let p of [-1,1])board(i+p*.317,y+sill+.073,sign*(Z+.153),.083,.026,.049,iron,'iron')
           }else{
              board(0,y+1.1215,Z+.114,1.35,2.255,.15,0x596052,'enamel')
              for(let a of [-1,1]){
                 board(a*.737,y+1.148,Z-.025,.141,2.316,.152,0xcab896,'enamel')
                 for(let k of [0,1,2]){
                    const m=2.26*(.18+k*.32)
                    board(a*.319,y+m,Z+.022,.552,.602,.049,0x72694b,'enamel')
                    board(a*.319,y+m,Z-.004,.418,.436,.046,0x786e50,'enamel')
                 }
                 for(let h of [.331,1.902])board(-.546,y+h,Z-.054,.462,.041,.027,iron,'iron')
              }
              board(0,y+2.316,Z-.047,1.657,.136,.136,cream,'timber')
              board(0,y+2.403,Z-.037,1.73,.044,.173,0xad9278,'timber')
              board(.527,y+1.014,Z-.071,.041,.25,.047,0x43372b,'iron')
              board(.543,y+1.084,Z-.103,.489,.054,.037,iron,'iron')
              board(.422,y+1.135,Z-.078,.026,.19,.096,0x493c2d,'iron')
              board(.337,y+1.143,Z-.156,.257,.029,.038,0x995d37,'iron')
           }
        }
        base(start,X,0,H)
        // Plinth, chair rail and a slim cornice.
        const wash=n===1?0x81816b:0xab9470
        const panel=(x,z,width,length,cap=true)=>{
           board(x,y+.132,z,width,.254,length,wash,'enamel')
           board(x,y+.256,z,width+.021,.028,length+.021,frame,'enamel')
           if(cap)board(x,y+.659,z,width,.069,length,0xc2ae8f,'birch')
        }
        panel(sign*(X-.03),0,.062,Z*2)
        board(sign*(X-.026),y+2.697,0,.12,.159,Z*2,0x928569,'enamel')
        board(0,y+2.713,sign*(Z-.041),X*2,.174,.104,0xa59173,'enamel')
        for(let k of [-1,1]){
           const gap=n===1&&sign===1?.811:0
           panel((X+gap)*k*.5,sign*(Z-.029),X-gap,.066)
        }
     }
   }
 }
 function inside(){
   const {closet,through}=caseExtent
   // Partition the seven rooms with a stair hall, then close off the
   // inner chamber. A second route from the stairs would undo the story.
   function screen(n,towards,x0,lo,hi,open,wide=opening,paint=olive){
      const y=floors[n],H=n===0?-down:up
      const stone=n===0
      const gap=stone?1.953:2.097
      function segment(x,h,z,w,l,d,t,grain){
        board(towards?x0+z:x,y+h,towards?x:x0+z,towards?d:w,l,towards?w:d,t,grain)
      }
      let cursor=lo
      for(let a of [...open,hi+wide/2]){
         const l=a-wide/2
         if(l>cursor+.0001){
            const mid=(cursor+l)/2,w=l-cursor
            segment(mid,H*.5,0,w,H,.131,stone?0xab8e71:0xeadabe,stone?'stone':'plaster')
            if(!stone){
               for(let side of [-1,1]){
                  segment(mid,.122,.087*side,w,.245,.06,paint,'enamel')
                  segment(mid,.243,.092*side,w,.03,.087,0xb0936b,'oak')
                  if(n===1)segment(mid,.699,.075*side,w,.083,.066,paint,'enamel')
               }
            }
            if(towards)block(n,x0,mid,.131,w)
            else block(n,mid,x0,w,.131)
         }
         cursor=a+wide/2
         if(cursor>hi)continue
         segment(a,gap+(H-gap)/2,0,wide,H-gap,.13,stone?0xb99478:cream,stone?'stone':'plaster')
         for(let k of [-1,1]){
            segment(a+k*(wide*.5+.043),gap*.5,0,.129,gap,.192,paint,'enamel')
            segment(a+k*(wide*.5+.115),gap*.5,0,.036,gap,.156,0xad9574,'oak')
         }
         segment(a,gap+.052,0,wide+.297,.143,.193,paint,'enamel')
         segment(a,gap+.142,0,wide+.34,.042,.209,0xcba680,'oak')
         segment(a,.018,0,wide,.036,.242,0x916746,'oak')
      }
   }
   // Right side of the stair. Only the ends are accessible.
   for(let i of [1,2]){
      // One large parlor at street level, two rooms above it.
      screen(i,true,-hall,-Z,Z,i===1?[door]:[-door,door],opening,i===1?olive:seaBlue)
      screen(i,true,hall,-Z,Z,[door],opening,i===1?olive:0x86634a)
      screen(i,false,cut,hall,X,[closet],through,i===1?olive:0x86634a)
   }
   screen(2,false,cut,-X,-hall,[],1,seaBlue)
   // Posts and a short partition flank the low kitchen passage.
   screen(0,true,hall,-Z,.959,[],1,0x715132)
   for(const s of [-1,1]){
      const x=s*2.427
      for(let z of [-1.94,1.22]){
         board(x,down+1.081,z,.198,2.164,.18,0x71462e,'timber')
         board(x,down+.111,z,.308,.246,.312,0x907860,'stone')
         board(x,down+1.941,z,.256,.249,.261,0x896041,'timber')
         block(0,x,z,.274,.274)
      }
      board(x,-.338,0,.233,.223,Z*2,0x714a31,'timber')
   }
 }

 // Group the warmth on the two outside walls. There are six room
 // fireplaces in this reading of the notice, and a seventh kitchen fire.
 function heat(){
   const hearths=[]
   function breast(n,s,v,paint,kind='plain'){
      const y=floors[n],H=n?2.781:2.265
      const big=n===0
      const opening=big?1.793:1.043
      const h=big?1.389:.909
      const origin=X-(big?1.029:.715)
      const edge=opening*.5
      const width=opening+(big?.918:.804)
      const side=width*.5
      const brick=big?0x98795f:0xb87550
      function part(x,t,z,w,l,d,c,texture='timber'){
         board(s*(origin-z),y+t,v+s*x,d,l,w,c,texture)
      }
      block(n,s*(X+origin)*.5,v,X-origin+.17,width+.078)
      const inside=big?'stone':'clay'
      const deep=X-origin
      part(0,h*.5,-deep+.083,opening,h,.204,0x423533,inside)
      part(0,(H+h)/2,-deep*.5,width,H-h,deep,brick,inside)
      for(let a of [-1,1]){
         part(a*(side+edge)*.5,h*.5,-deep*.5,side-edge,h,deep,brick,inside)
         part(a*(edge-.019),h*.5,-deep*.5-.079,.053,h,deep-.206,0x3b302a,inside)
         part(a*(edge+.071),h-.041,.019,.157,.162,.059,brick,inside)
      }
      part(0,.008,.056,width+.283,.024,big?1.283:1.031,0x8b7d6e,'stone')
      for(let k=0;k<Math.ceil(opening/.138);k++){
         const w=opening/Math.ceil(opening/.138)
         part(-edge+(k+.5)*w,.027,-.047,w-.004,.033,.574,pick([0x634635,0x5d5148,0x6f5441]),'stone')
      }
      if(big){
         part(0,1.477,.036,width+.132,.184,.232,0x574130,'timber')
         part(0,1.581,.089,width+.179,.062,.299,0x986640,'oak')
         for(let a of [-1,1]){
            part(a*.994,1.353,.121,.076,.169,.081,iron,'iron')
            for(let i=0;i<4;i++)part(a*(.686-i*.166),1.343,.07,.053,.122,.107,0x332b26,'iron')
         }
         part(0,1.195,-.148,1.832,.044,.052,0x38271d,'iron')
         part(-.424,.882,-.137,.054,.691,.049,0x241d19,'iron')
         part(-.397,.61,-.129,.109,.048,.039,0x29211c,'iron')
         part(-.348,.626,-.127,.034,.103,.042,0x29221e,'iron')
         for(let k=0;k<7;k++)part(-.493,.671+k*.046,-.13,.143,.016,.021,0x29201b,'iron')
      }else{
         const rich=kind==='entry'||kind==='horse'
         const inner=edge+(rich?.248:.134)
         // The mortar bed and trimmed pilasters sit slightly proud of
         // the firebox. A strip of painted tile will cover the bed.
         for(let a of [-1,1]){
            part(a*(inner+edge)*.5,h*.5,.019,inner-edge,h,.059,0x836e58,rich||kind==='pale'?'stone':'clay')
            part(a*(inner+.082),.581,.079,.141,1.151,.164,paint,'enamel')
            part(a*(inner+.086),.651,.174,.079,.67,.044,paint,'enamel')
            part(a*(inner+.084),.181,.113,.196,.354,.206,paint,'enamel')
            for(let h of [.346,.39,1.046,1.114])part(a*(inner+.085),h,.139,.22,.034,.162,paint,'enamel')
         }
         part(0,h+.066,.019,2*inner,.142,.059,0x877862,'stone')
         part(0,1.115,.095,(inner+.158)*2,.117,.164,paint,'enamel')
         part(0,1.17,.122,(inner+.194)*2,.059,.243,paint,'enamel')
         part(0,1.229,.141,(inner+.24)*2,.077,.299,paint,'oak')
         part(0,1.263,.169,(inner+.266)*2,.039,.314,0x9d815f,'timber')
         part(0,1.978,.026,width,1.51,.11,kind==='entry'?paint:cream,rich?'enamel':'plaster')
         if(rich){
            part(0,1.973,.089,width-.28,1.114,.036,paint,'enamel')
            for(let a of [-1,1]){
               part(0,1.974+.543*a,.127,width-.28,.055,.057,paint,'birch')
               part(a*(side-.137),1.974,.12,.062,1.128,.057,paint,'birch')
               part(a*(side-.187),1.974,.127,.027,1.042,.036,paint,'oak')
            }
         }
         if(kind!=='plain')hearths.push({x:s*origin,y,z:v,s,kind})
      }
      for(let a of [-1,1]){
         let x=a*(edge-.213)
         part(x,.105,-.121,.051,.164,.666,0x3d352b,'iron')
         part(x,.231,.153,.044,.341,.046,0x4e3b2a,'iron')
         part(x,.38,.154,.073,.061,.081,0x867048,'iron')
         for(let k of [-1,1])part(x+k*.059,.078,.169,.079,.116,.046,iron,'iron')
      }
   }
   breast(0,1,.105,0x956a4b)
   breast(1,-1,.193,0x737c74,'entry')
   breast(1,1,1.41,0x8e6d4a,'pale')
   breast(1,1,-1.779,0x886047)
   breast(2,-1,-1.696,seaBlue,'pale')
   breast(2,-1,1.493,seaBlue)
   breast(2,1,1.547,0x896448,'horse')
   return hearths
 }
 layers()
 outer()
 inside()
 stair(0)
 stair(1)
 const hearths=heat()

 for(const p of sills){
    const o=mesh(handPlane,paneMaterial(p.side),scene)
    o.position.set(p.x,p.y,p.z)
    o.rotation.y=p.side===1?PI:0
    o.scale.set(.887,.711,1)
 }
 const tiles=fireTiles(scene,hearths)
 const wood=makeCabinetStock()
 const lock=lockStile(scene,wood)
 const roomsKept=blairHousehold(scene,board,block,wood)
 householdThings(scene,roomsKept,wood)
 const crank=crankOnTable(scene,wood)
 const find=outerCase(scene,wood.stock)
 const recess=recessInBrick(scene,tiles,find,wood)
 const chest=greenChest(scene,block,wood)
 const glass=dressingGlass(scene,tiles,wood)
 const phoebe=familyInTheHouse(scene,glass,wood.stock)
 const overlook=bedroomSash(scene,block,latchBay,wood)
 const hostess=secondLeaf(roomsKept.tea,wood)
 const chamberstick=candleInHand(scene)
 glass.grasp=carryFrame(glass.base)
 const atlas=finish()
 caseAir(scene,atlas)
 const windows=new T.DirectionalLight(0xffe4b7,3.962)
 windows.position.set(-7.178,12.654,-18.122)
 windows.target.position.set(.196,2.044,.417)
 windows.castShadow=true
 windows.shadow.mapSize.set(2048,1536)
 Object.assign(windows.shadow.camera,{left:-9,right:9,top:6.918,bottom:-6.918,near:.31,far:38})
 windows.shadow.camera.updateProjectionMatrix()
 windows.shadow.normalBias=.0086;windows.shadow.bias=-.000061
 windows.shadow.radius=1.64
 const fill=new T.HemisphereLight(0xf3eddf,0xaf7d56,atlas.baked?.191:1.176)
 scene.add(windows.target,windows,fill)
 // A carried light is allowed to go downstairs. Its flame is kept clear
 // of the lower joists even when the camera looks straight up the stairs.
 const fire=new T.PointLight(0xffa868,0,4.63,1.794)
 // Real contact shadows are important when pointing past the edges
 // of salvaged wood. Don't redraw that cube in the daylight rooms.
 fire.castShadow=true;fire.shadow.autoUpdate=false;fire.shadow.needsUpdate=true
 fire.shadow.mapSize.set(448,448)
 fire.shadow.camera.near=.076;fire.shadow.camera.far=4.63
 fire.shadow.camera.updateProjectionMatrix()
 fire.shadow.normalBias=.0038;fire.shadow.bias=-.00051;fire.shadow.radius=1.391
 scene.add(fire)
 Object.assign(lighting,{windows,fill,fire})
 const idle=groupAt(scene)
 const data={stops,lighting,atlas,sills,hearths,tiles,wood,crank,glass,lock,chest,find,recess,phoebe,overlook,chamberstick,hostess,roomsKept,obstacles:[],scene,candles:[],people:[],motes:idle,fill,key:windows}
 seed=original
 return data
}

