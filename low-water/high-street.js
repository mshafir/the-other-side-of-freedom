
// A binder's sewn gatherings, not a local printing press. Imported papers
// were sold flat or already bound up into almanacs and account books.
function shellMarble(k){
 return painted((g,w,h)=>{
   const stock=[['#ede0bb','#9c432a','#73483a','#e5c58c','#473b2d','#5e777c'],
     ['#e6d2aa','#3c627c','#d3914a','#cdb583','#76372c','#263f57']][k]
   g.fillStyle=stock[1];g.fillRect(0,0,w,h)
   for(let i=0;i<22;i++){
      const c=13*sin(i*7)
      for(let l=0;l<4;l++){
         g.strokeStyle=stock[(i+l)%stock.length]
         g.lineWidth=2+3.42*l
         g.beginPath()
         for(let j=0;j<=128;j++){
           const x=w*j/128,y=-42+i*16+c+Math.abs(sin(x*.039+i*.079))*44+sin(x*.037)*6
           g.lineTo(x+sin(y*.087)*16,y+l*6.09)
         }
         g.stroke()
      }
   }
   for(let j=0;j<1773;j++){
      const x=w*(.5+.499*sin(j*8.64)),y=h*(.5+.499*sin(3.71*j))
      g.fillStyle=stock[j%6]
      g.fillRect(x,y,.9+.43*(j%4),1.449)
   }
 },320,264)
}
function gatheringRoom(set,{board,block,contact,scene}){
 const top=0x875431,bracket=0x5a351e
 const paper=[0,1].map(i=>new T.MeshStandardMaterial({map:shellMarble(i),roughness:.774,side:T.DoubleSide}))
 for(let s of [-1,1]){
   board(s*1.307,.433,-3.242,.144,.895,.644,bracket)
   board(s*1.246,1.934,-3.641,.141,2.398,.095,bracket)
   board(s*.554,1.47,-3.158,.069,1.196,.079,top)
   board(s*.525,1.062,-3.038,.103,.164,.079,bracket)
 }
 board(0,.868,-3.201,2.773,.118,1.017,top)
 board(0,1.936,-3.152,1.326,.082,.114,0xa46c44)
 board(0,1.014,-3.111,1.241,.144,.677,0xab7244)
 for(let j=0;j<6;j++){
    const x=(j-2.5)*.132
    threadLine(set,x,1.997,-3.104,x,1.072,-3.094,.0062,0xddbb79)
    threadLine(set,x,1.982,-3.198,x,2.004,-3.097,.007,0xe7c67e)
    bit(set,knobShape,0x855c30,x,1.957,-3.086,.016,.027,.026)
 }
 for(let j=0;j<4;j++){
    const journal=groupAt(set,j===0?0:j===1?-1.01:.94, j===0?1.101:j===3?1.187:.937,-3.256)
    journal.rotation.y=j?.187*sin(j*14.896):0
    const n=j?8:6,w=j?.503:.795
    for(let i=0;i<n;i++){
       const y=i*.027
       const h=bit(journal,new RoundedBoxGeometry(w,.025,.464,1,.008),i%3?0xd7c797:0xdccfb6,0,y,0,1,1,1)
       h.rotation.y=sin(i*4.481)*.016
       if(j&&i===n-1)bit(journal,cube,paper[j%2],0,y+.018,0,w+.017,.017,.478)
    }
    if(j===0)spoolCable(journal,[[-.396,.164,.175],[-.271,.196,.319],[-.363,.127,.503],[-.387,-.154,.571],[-.685,-.166,.477]],.0038,0xc3a274,27)
 }
 for(let s of [-1,1])board(0,2.319+.207*s,-3.423,2.611,.046,.469,0x92714f)
 const hide=['fabric_leather_02', 'rough_linen']
 for(let i=0;i<7;i++){
   const x=-1.033+i*.346
   const roll=bit(set,coinShape,surface(hide[i%2],i%2?0xe7cf96:0x926137),x,2.284,-3.309,.146,.735,.146)
   roll.rotation.x=HALF
   for(let z of [-3.297,-3.238])loopAt(set,x,2.284,z,.149,.009,0x704331).rotation.x=0
   bit(set,coinShape,0x543624,x,2.284,-2.943,.059,.013,.059).rotation.x=HALF
 }
 for(let i=0;i<2;i++){
   const z=-1.787-1.034*i
   const cord=u=>[-4.471+8.832*u,3.059-.314*sin(u*PI)+.092*i,z+.054*cos(u*PI)]
   railLine(set,cord,.011,0x704529)
   for(let k=0;k<(i?7:5);k++){
      const x=i?.208+k*.091:.157+k*.101
      const hue=(k+i)%4===2?paper[k%2]:new T.MeshLambertMaterial({color:[0xead9aa,0xcca880,0xebe0bd,0xc9b08a][k%4],side:T.DoubleSide})
      const shape=(u,v)=>{
        const [a,h,b]=cord(x+(u-.5)*.084)
        const offset=(v*2-1)
        const sag=.032*cos(19*u+.431*i)*abs(offset)
        return [a+.034*sag,h+.023-abs(offset)*(.558+.057*sin(k*11.819)+.029*sin(u*11)),b+.059*Math.tanh(9*offset)+sag]
      }
      skin(set,shape,22,16,hue,.926,2.1)
      for(let j of [.13,.804]){
        const [a,h,b]=shape(j,.5)
        bit(set,cube,0x9f7046,a,h,b,.019,.106,.047).rotation.z=sin(k*5.741)*.144
      }
   }
 }
 block(0,-3.194,2.831,1.13);contact(0,-3.118,4.043,2.43)
}
function keelDrawer(env,set,a,y,z,w,h,col,pull=0xb48947){
 const {board}=env
 board(a,y,z,w-.018,h-.013,.084,col)
 board(a,y,z+.046,w-.084,h-.066,.024,col)
 const stud=bit(set,coinShape,fireBrass,a,y,z+.078,.026,.053,.026)
 stud.rotation.x=HALF
 bit(set,knobShape,pull,a,y,z+.096,.032,.034,.027,{metalness:.49,roughness:.31})
}
function scaleOnHook(set,env,x,y,z,col=0xc3944c){
 const {board}=env
 const beam=groupAt(set,x,y,z)
 bit(beam,coinShape,fireBrass,0,.221,0,.021,.43,.021)
 bit(beam,cube,col,0,0,0,1.367,.036,.047)
 for(let j of [-1,1]){
    const a=j*.614
    bit(beam,knobShape,fireBrass,a,0,0,.039,.037,.037)
    const bowl=vessel([[0,0],[.119,.016],[.179,.049],[.222,.076],[.238,.103],[.214,.105],[.159,.058],[.122,.036],[0,.026]],28)
    bit(beam,bowl,fireBrass,a,-.541,0,1,1,1)
    for(let k=0;k<3;k++){
       const r=k*tau/3
       threadLine(beam,a,0,0,a+.232*cos(r),-.438,.232*sin(r),.0054,0x765637)
    }
 }
 const tip=bit(beam,new T.ConeGeometry(.016,.243,6),0x543a23,.01,-.114,.038,1,1,1)
 tip.rotation.z=PI
 return beam
}
function secondCounter(set,env){
 const {board,block,contact,scene}=env
 const paint=0x476055,edge=0x576d69
 // Recess with painted shutters and iron pintles. No visible passage.
 board(0,1.577,-3.719,2.817,2.927,.12,0x261b16)
 for(let i of [-1,1]){
   const a=i*.691
   board(a,1.517,-3.563,1.346,2.714,.19,paint)
   for(let j=0;j<3;j++){
      const h=.602+j*.891
      board(a,h,-3.421,1.21,.762,.113,edge)
      board(a,h,-3.353,1.104,.646,.042,paint)
   }
   board(i*1.443,1.504,-3.452,.14,2.974,.175,0x6a4b38)
   for(let h of [.539,2.354]){
      bit(set,cube,ironTone,i*1.122,h,-3.252,.507,.081,.055)
      bit(set,coinShape,ironTone,i*1.341,h,-3.252,.034,.196,.039)
   }
   bit(set,coinShape,fireBrass,i*.116,1.331,-3.228,.046,.08,.047).rotation.x=HALF
 }
 board(0,2.968,-3.452,3.161,.18,.278,0x61472e)
 board(0,3.057,-3.423,3.296,.053,.366,0x865e3e)
 board(0,3.098,-3.222,.113,.139,.417,0x715335)
 const bar=scaleOnHook(set,env,0,2.552,-2.922)
 board(0,2.984,-3.135,.122,.103,.602,0x533b29)
 board(0,.412,-3.148,2.624,.753,.773,0x71472d)
 board(0,.853,-3.141,2.829,.143,.907,0x97653c)
 for(let j=-2;j<=2;j++)for(let k=0;k<2;k++){
    keelDrawer(env,set,j*.515,.247+.332*k,-2.769,.509,.327,0x7a4b34)
 }
 for(let s of [-1,1])for(let k=0;k<3;k++){
    const x=s*(.397+.307*k),r=.095+.019*k
    bit(set,coinShape,0xc49b54,x,.897+r,-3.014,r,1.362*r,r,{metalness:.62,roughness:.43})
    loopAt(set,x,.909+1.96*r,-3.014,r*.494,.014,0xa27746).rotation.x=0
 }
 block(0,-3.128,2.769,.927);contact(0,-3.146,3.864,2.614)
}


function shopDrawers(set,env){
 const {scene,board,block,contact}=env
 const brown=0x70482c,deep=0x513020
 const x=.073,z=-3.413
 // Two banks of four small drawers, as on a surviving Connecticut chest.
 board(x,1.468,z,2.673,1.689,.579,deep)
 board(x,.644,z,2.809,.099,.844,brown)
 for(let i=0;i<8;i++){
   for(let j=0;j<6;j++){
      const a=x+(i-3.5)*.317,h=.858+j*.253
      const open=(j===1&&i===2||j===4&&i===6)
      if(open)board(a,h,-3.069,.293,.215,.331,brown)
      keelDrawer(env,set,a,h,-3.091+(open?.209:0),.319,.247,[0x714429,0x8b6040,0x8f6a48,0x855232][(i*2+j)%4])
      if(j%2||i%5===0)board(a,h-.066,-3.024+(open?.209:0),.175,.041,.013,0xe7cd9a,'worn_plaster_wall')
   }
 }
 for(let s of [-1,1]){
   for(let k of [-1,1]){
      board(x+1.147*s,.323,z+.234*k,.137,.646,.146,brown)
      board(x+1.147*s,.061,z+.234*k,.18,.122,.192,deep)
   }
   board(x+s*1.381,1.447,z,.12,1.712,.742,brown)
   board(x+s*1.374,1.48,z+.374,.159,1.701,.083,deep)
 }
 for(let j=0;j<3;j++)board(x,2.289+j*.062,z,2.856+.086*j,.07,.784+.047*j,brown)
 for(let i=0;i<7;i++){
    const h=.277+.026*(i%3),a=(i-3)*.422
    const jar=vessel([[0,0],[.088,0],[.087,.013],[.108,.046],[.117,h*.73],[.087,h*.813],[.078,h],[.096,h+.011],[.096,h+.024],[.057,h+.022],[.054,h],[.068,.046],[0,.024]],26)
    bit(set,jar,i%2?0x5b351e:0x344035,a,2.45,z,1,1,1,{roughness:.268,side:T.DoubleSide})
    bit(set,coinShape,0x9e8054,a,2.476+h,z,.057,.093,.057)
    board(a,2.619,z+.113,.127,.074,.012,0xeed8ab,'worn_plaster_wall')
 }
 block(.023,-3.336,2.986,1.194);contact(.057,-3.261,4.263,1.743)
 // The woman works with colors. These drying plants also identify the beds
 // visitors can find behind her shop and in the bookbinder's garden.
 board(3.129,2.676,-3.175,2.943,.094,.096,0x835439)
 for(let s of [-1,1])board(3.162+1.256*s,2.625,-3.452,.067,.103,.891,0x63432d)
 for(let i=0;i<7;i++){
   const a=1.983+.417*i,y=2.576-.15*sin(i*.662)
   const plant=groupAt(set,a,y,-3.205)
   plant.rotation.set(.043,1.761*i,PI-.19*sin(i*5.4))
   const flower=livingPlant(plant,['sun','gold','scarlet','gold','sun','daisy','gold'][i])
   flower.scale.set(.592,.811,.593)
   flower.material.color.setHex(0xe7ce92)
   threadLine(set,a,2.72,-3.167,a,y-.111,-3.213,.009,0x885a38)
   bit(set,coinShape,0xb4915f,a,y-.041,-3.207,.029,.081,.028)
 }
 // A bronze mortar on its own low stand.
 board(2.917,.397,-3.277,2.367,.799,.705,0x4f5d53)
 board(2.927,.857,-3.234,2.539,.122,.862,0x8f5c37)
 const pot=vessel([[0,0],[.178,0],[.186,.028],[.171,.042],[.097,.07],[.11,.123],[.139,.173],[.192,.328],[.219,.352],[.212,.382],[.189,.392],[.167,.368],[.091,.143],[0,.136]])
 bit(set,pot,fireBrass,2.282,.921,-3.142,1,1,1)
 for(let j of [0,1])loopAt(set,2.282,1.147+.051*j,-3.142,.16+.015*j,.011,0xb48a49)
 threadLine(set,2.255,1.108,-3.137,2.526,1.461,-3.051,.032,0x9b784e)
 bit(set,knobShape,fireBrass,2.546,1.492,-3.039,.046,.059,.046)
 for(let j=0;j<4;j++)env.bottle(2.716+.327*j,.926,-3.307+.113*sin(j*3.57))
 block(2.917,-3.232,2.56,.89)
}
function clayBoards(set,env){
 const {board,block,contact}=env
 const post=0x855c3d
 const drying=timberFrame(set,new T.MeshStandardMaterial({map:grayClay,roughness:.92,side:T.DoubleSide}),jugShell)
 const fired=timberFrame(set,new T.MeshStandardMaterial({map:firedClayMap,roughness:.46,side:T.DoubleSide}),jugShell)
 const openBowl=vessel([[0,0],[.091,.001],[.093,.022],[.137,.049],[.181,.139],[.194,.173],[.188,.191],[.176,.193],[.164,.154],[.092,.063],[0,.042]],28)
 for(let i=0;i<3;i++){
   const y=.869+i*.629
   board(0,y,-3.312,3.219,.064,.78,i%2?0xb38866:0xbba284)
   for(let j=0;j<5;j++){
      if((j===1&&i===1)||j===3&&!i)continue
      const x=(j-2)*.586,z=-3.294+.081*sin(j*4.719+i)
      const a=y+.033
      if(i>0){
         const s=.846+.227*abs(sin(9.871*(i*5+j)))
         drying.add(x,a,z,s,1.069+.087*sin(j*4.964),s,0,.213*j,0,[0xdfd8cb,0xbeb3a2,0xc3ae89][j%3])
      }else{
         const color=[0x8f492b,0xd18b51,0x9f714b][j%3]
         for(let h=0;h<(j%2?3:2);h++){
            bit(set,openBowl,color,x+.011*h,a+h*.087,z,1,1,1,{roughness:.327,side:T.DoubleSide})
            loopAt(set,x+.011*h,a+h*.087+.161,z,.184,.008,0x593f2d)
         }
      }
   }
 }
 for(let x of [-1.506,1.506])for(let s of [-1,1]){
   const z=-3.306+s*.306
   threadLine(set,x,.727,z,x,3.276,z,.024,0x977447)
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      loopAt(set,x,.779+i*.628+.024*j,z,.039+.008*sin(i+j),.014,0x916b41)
   }
   board(x,.159,-3.314,.152,.319,.643,post)
 }
 board(0,.316,-3.302,2.98,.079,.652,0x6a4b34)
 for(let n=0;n<7;n++){
    const s=.691+.12*sin(n*5.179)
    fired.add(-1.188+.411*n,.357,-3.297,s,s,s,0,.115*n,0,0xe2d0b4)
 }
 drying.end();fired.end()
 block(0,-3.332,3.213,.959);contact(0,-3.297,4.61,1.576)
}
function needleRoom(set,env){
 const {board,block,contact}=env
 // Paper patterns and lengths of wool pulled from the rack.
 const wood=0x784b31
 board(-1.446,2.473,-3.576,5.958,.158,.128,wood)
 for(let j=0;j<3;j++){
    const x=-.942+j*.941
    board(x,2.449,-3.403,.043,.048,.326,0x835330)
    const paper=new T.MeshStandardMaterial({color:j===2?0xbb986c:0xe2ca99,side:T.DoubleSide,roughness:.842})
    const seam=(u,v)=>{
       const w=j===1?.545*(.77+.417*v):.68-.181*sin(v*PI)+.096*sin(v*6.814)
       const neck=1-smooth(v/.19),arm=.188*smooth((v-.019)*16)*(1-smooth((v-.209)*11))
       const edge=.127*smooth((v-.507)*2)
       return [x+(u-.5)*(w-arm)-.191*sin(PI*v)*(j===1?1:0)+edge*(j===0?-1:1),2.451-(1.199-.138*j)*v-.179*neck*(1-u)**3-.126*edge*u,
          -3.311+.034*sin(12*u+.529*v)+.023*cos(19*u+2*v)+.082*v*v]
    }
    skin(set,seam,23,24,paper)
    for(let i of [.036,.967])railLine(set,v=>{const q=seam(i,v);q[2]+=.008;return q},.0027,0x604834)
    bit(set,knobShape,0xac8042,x+.027,2.381,-3.223,.044,.044,.077)
 }
 board(0,.622,-3.3,2.684,1.242,.674,0x6e7c77)
 board(0,1.251,-3.303,2.786,.083,.771,0x7b4b2f)
 for(let i=-2;i<=2;i++)for(let k=0;k<3;k++)keelDrawer(env,set,i*.512,.28+k*.355,-2.937,.507,.349,0x738680)
 block(0,-3.319,2.823,.967);contact(0,-3.28,3.788,2.231)
 for(let j=0;j<6;j++){
    const a=-3.94+.383*j
    const roll=groupAt(set,a,0,-3.176)
    roll.rotation.x=-.122-.058*cos(j)
    roll.rotation.z=.094
    const h=1.847+.816*abs(sin(j*1.284))
    bit(roll,coinShape,surface('rough_linen',[0x745241,0xcdb690,0x45647b,0x8e4230,0x796855,0xd0b994][j]),0,h*.5,0,.171,h,.171)
    for(let v of [.417,.456,1.36])loopAt(roll,0,v,0,.172,.013,0xb69e76)
    bit(roll,coinShape,0x5c3c21,0,h+.009,0,.076,.03,.076)
 }
 block(-3.152,-3.246,2.773,.86)
}

