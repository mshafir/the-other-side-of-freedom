
// Whose furniture? Jane Blair's inventory in Rediscovering Raritan Landing
// is a guide to ordinary possessions, not a floor plan or an identification
// of the family in the story. Different colours and patterns help players
// recognise a room after turning around on the stairs.
function blairHousehold(scene,board,block,wood){
 const {stock:s}=wood
 const {up,down}=caseExtent
 const {table}=caseSight
 const feet=[down,0,up]
 const turned=groupAt(scene)
 const brass=s.brass
 const old=0x86543b,red=0x784534,nut=0x684230,rim=0xc4915c,pine=0xb5885e
 const iron=0x45372d,blue=0x656e73
 function topAt(n,X,Z,a){
    const y=feet[n],c=cos(a),q=sin(a)
    const local=groupAt(scene,X,y,Z)
    local.rotation.y=a
    function plank(x,h,z,w,l,d,col=old,type='oak',tilt=0,turn=0){
       board(X+x*c+z*q,h+y,Z+z*c-x*q,w,l,d,col,type,tilt,a+turn)
    }
    function stop(w,d,ox=0,oz=0){
       block(n,X+ox*c+oz*q,Z+oz*c-ox*q,abs(w*c)+abs(d*q),abs(w*q)+abs(d*c))
    }
    function detail(g,m,x,h,z,w,l,d){
       let o=bit(turned,g,m,X+x*c+z*q,y+h,Z+z*c-x*q,w,l,d)
       o.rotation.y=a
       return o
    }
    return {stop,plank,detail,local}
 }
 const leg=vessel([[.41,0],[.41,.014],[.51,.024],[.49,.047],[.32,.069],[.28,.107],[.38,.138],[.418,.164],[.427,.193],[.32,.201],[.32,.235],[.22,.305],[.29,.357],[.48,.502],[.491,.534],[.493,.553],[.293,.615],[.364,.641],[.31,.674],[.496,.747],[.5,1]],14)
 const boss=vessel([[.045,0],[.046,.012],[.034,.017],[.027,.079],[.061,.092],[.053,.097],[.026,.114],[.026,.134],[.057,.154],[.059,.18],[.041,.216],[0,.256]],19)
 const bale=new T.TorusGeometry(.029,.0036,6,23)
 function pull(at,x,y,z){
    at.detail(coinShape,brass,x,y,z,.028,.009,.023).rotation.x=HALF
    at.detail(knobShape,brass,x,y,z+.009,.011,.011,.018)
    at.detail(bale,brass,x,y-.019,z+.021,.826,.908,1).rotation.x=.25
 }
 function tray(n,X,Z,a,w,d,h,tint,fine=true){
    const at=topAt(n,X,Z,a)
    const {stop,plank,detail,local}=at
    stop(w,d)
    const c=tint
    for(let k of [-1,1]){
       let x=k*(w*.5-.089),z=k*(d*.5-.089)
       plank(x,h-.112,0,.036,.153,d-.173,c)
       plank(0,h-.111,z,w-.176,.146,.028,c)
       for(let j of [-1,1]){
          let u=j*x
          if(fine){
             detail(leg,s.walnut,u,0,z,.089,h-.045,.089)
             plank(u,h-.115,z,.071,.166,.071,c)
          }else plank(u,(h-.039)/2,z,.074,h-.039,.071,c)
       }
       plank(x,.169,0,.041,.046,d-.156,c)
       plank(0,.13,z,w-.182,.047,.043,c)
    }
    plank(0,h-.049,0,w-.036,.035,d-.043,c)
    for(let i=-1;i<=1;i++)plank(0,h-.019,i*d/3,w,.038,d/3-.0019,fine?0xab6e41:pine,'timber')
    plank(0,h-.031,d*.5,w+.004,.021,.009,old)
    if(fine){
       let width=w-.304
       plank(0,h-.106,d*.5-.066,width,.103,.014,red)
       plank(0,h-.106,d*.5-.056,width-.041,.075,.01,old)
       for(let k of [-1,1])pull(at,k*width*.32,h-.094,d*.5-.047)
       plank(0,h-.104,d*.5-.049,.038,.047,.009,iron,'iron')
    }
    return groupAt(local,0,h)
 }
 function chest(n,X,Z,a,w,d,h,tint,top=0){
    const at=topAt(n,X,Z,a)
    const {stop,plank,detail,local}=at
    const paint=tint===blue||tint===0x416659?'enamel':'oak'
    stop(w,d)
    for(let j of [-1,1]){
       plank(j*(w/2-.033),h*.497,0,.056,h-.042,d,tint,paint)
       for(let k of [-1,1]){
          let x=j*(w/2-.087),z=k*(d/2-.092)
          detail(knobShape,s.edge,x,.052,z,.063,.054,.063)
       }
    }
    plank(0,h*.5,0,w-.072,h-.133,d-.012,nut)
    plank(0,h-.034,0,w+.057,.056,d+.022,tint,paint)
    plank(0,h-.005,0,w+.068,.019,d+.041,rim)
    plank(0,.09,0,w+.027,.041,d+.033,tint,paint)
    let b=(h-.203)/3
    for(let row=0;row<3;row++){
       let y=.131+b*(row+.5)
       plank(0,y,d/2,w-.124,b-.026,.028,tint,paint)
       plank(0,y,d/2+.017,w-.176,b-.072,.016,tint,paint)
       for(let j of [-1,1])pull(at,j*w*.288,y+.023,d*.5+.035)
       plank(0,y+.006,d/2+.025,.032,.048,.006,iron,'iron')
    }
    if(!top)return groupAt(local,0,h+.005)
    let l=(top-h-.089)/3
    for(let j of [-1,1])plank(j*w*.472,h+(top-h)/2,-.069,.049,top-h,d-.167,tint,paint)
    plank(0,h+(top-h)/2,-d/2+.007,w,top-h,.041,tint,paint)
    for(let k=1;k<=3;k++){
       plank(0,h+k*l-.014,-.073,w,.032,d-.152,k<3?pine:tint)
       if(k<3)plank(0,h+k*l+.033,d/2-.202,w,.043,.024,old)
    }
    plank(0,top-.061,-.068,w+.053,.065,d-.123,tint,paint)
    plank(0,top-.026,-.069,w+.11,.039,d-.058,old)
    return {shelf:i=>groupAt(local,0,h+l*i+.005,-.063),w}
 }
 function chair(n,X,Z,a,tint,seat=0x977558){
    const {stop,plank,detail,local}=topAt(n,X,Z,a)
    stop(.445,.437)
    for(let j of [-1,1]){
       const x=j*.214
       plank(x,.224,.193,.044,.431,.044,tint)
       plank(x,.501,-.213,.047,.993,.044,tint,'oak',-.023)
       detail(knobShape,s.edge,x,1.002,-.225,.028,.027,.028)
       plank(x,.213,0,.024,.026,.4,tint)
       plank(0,.149,.192*j,.402,.038,.034,tint)
    }
    for(let k=0;k<3;k++)plank(0,.655+k*.136,-.219,.391,.079,.027,tint)
    plank(0,.413,0,.451,.059,.438,tint)
    plank(0,.455,0,.446,.036,.432,seat,'paper')
    return local
 }
 // A tall cupboard with raised field panels.
 function safe(n,X,Z,a,w,d){
    let at=topAt(n,X,Z,a)
    const {plank,stop,local}=at
    const tint=0x446756
    stop(w,d)
    for(let j of [-1,1]){
       let x=j*(w/2-.036)
       plank(x,.909,0,.062,1.81,d,tint,'enamel')
       let W=w/2-.083
       plank(j*w/4,.977,d/2,W+.021,1.54,.026,tint,'enamel')
       for(let y of [.629,1.363]){
          plank(j*w/4,y,d/2+.014,W-.091,.597,.017,0x654431,'oak')
          plank(j*w/4,y,d/2+.023,W-.127,.567,.022,0x73907b,'enamel')
          plank(j*w/4,y,d/2+.038,W-.187,.515,.019,tint,'enamel')
       }
       for(let y of [.412,1.532])plank(j*(w/2-.12),y,d/2+.026,.206,.031,.022,iron,'iron')
       pull(at,j*.111,1.018,d/2+.029)
    }
    plank(0,.985,0,w-.108,1.647,d-.033,tint,'enamel')
    plank(0,1.791,0,w+.041,.098,d+.042,tint,'enamel')
    plank(0,1.846,0,w+.133,.023,d+.091,rim)
    plank(0,.182,0,w+.049,.072,d+.051,tint,'enamel')
    return groupAt(local,0,1.858)
 }

 function bed(X,Z,a,w,tint,fine=false){
    const {plank,stop,detail,local}=topAt(2,X,Z,a)
    stop(w+.116,2.026)
    const height=fine?2.228:1.146
    for(let i of [-1,1]){
       let x=i*w*.5
       plank(x,.579,0,.078,.145,1.92,red)
       plank(0,.591,i*.929,w,.181,.085,old)
       for(let j of [-1,1]){
          const z=j*.934,h=fine||j===-1?height:.864
          plank(x,h*.5,z,.061,h,.061,red)
          detail(boss,s.walnut,x,h,z,.873,.718,.873)
          for(let k of [.297,.809])plank(x,k,z,.083,.034,.079,old)
          detail(leg,s.walnut,x,0,z,.11,.526,.11)
       }
       if(fine)plank(x,height,0,.051,.074,1.931,old)
    }
    plank(0,.849,-.94,w,.438,.044,nut)
    plank(0,1.067,-.94,w,.032,.078,old)
    plank(0,.646,0,w,.061,1.802,pine,'timber')
    plank(0,.719,0,w-.027,.134,1.828,0xcebb9c,'paper')
    bedclothes(local,0,.847,.13,(w+.004)/.686,1.92,.686,.367,tint)
    bedclothes(local,0,.896,-.466,(w-.008)/.687,.472,.691,.351,'#bba987')
    for(let i of [-1,1]){
       let o=bit(local,knobShape,stripedBedcloth('#e1d6bb'),i*w*.231,.798,-.743,w*.243,.139,.196)
       o.rotation.y=.08*i
       o.rotation.x=-.276
    }
    if(!fine)return
    for(let j of [-1,1]){
       plank(0,height,j*.932,w,.074,.052,old)
       plank(0,height+.039,j*.934,w+.143,.028,.114,red)
       plank(j*w/2,height+.044,0,.111,.029,1.933,nut)
    }
    function panel(x,z,angle,across,id,long){
       const geo=new T.PlaneGeometry(1,1,49,27)
       const p=geo.attributes.position
       for(let i=0;i<p.count;i++){
         const u=p.getX(i),v=.5-p.getY(i),q=sin((u+.5)*across*64+v*v+id)
         const wave=.032*q+.012*cos(u*across*81+v*5)
         const knot=long?Math.exp(-(((v-.611)/.167)**2)):.007
         const edge=long?.194:.038
         let X=across*u*(1-.727*knot)+Math.sign(x)*knot*.104
         let Y=-v*(long?2.08:.284)+.021*sin(u*19+v)*v
         let Z=wave*(1-.6*knot)+edge*(1-knot)*v
         p.setXYZ(i,X,Y,Z)
       }
       geo.computeVertexNormals()
       let m=mesh(geo,stripedBedcloth('#7e6450'),local)
       m.rotation.y=angle
       m.position.set(x,height+.012,z)
       m.receiveShadow=m.castShadow=true
    }
    for(let j of [-1,1]){
       panel(j*(w*.5+.016),0,j*HALF,1.954,j,false)
       panel(0,j*.984,j<0?PI:0,w+.087,j+1,false)
       panel(j*(w*.268),-.912,0,w*.477,j,true)
       panel(j*(w*.5-.181),.974,0,.477,j+2,true)
    }
 }
 // A slim table between the deep window seats. The four
 // pale wear rings are at the spacing of the feet of the dressing box.
 const glassTable=tray(2,table.x,table.z,PI,1.13,.586,.776,red)
 const marks=groupAt(glassTable)
 marks.rotation.y=-.147
 for(let i of [-1,1])for(let j of [-1,1]){
    let x=i*.227,z=j*.079
    bit(marks,coinShape,0xd1ae82,x,.001,z,.026,.001,.025).castShadow=false
    bit(marks,coinShape,0xb1855e,x,.002,z,.021,.001,.022).castShadow=false
    for(let k=0;k<3;k++){
       const l=.057*(1+k*.256)
       bit(marks,cube,k===1?0x936344:0xd4ab89,x+k*.006,.0013,z-l*.5,.0012,.001,l).rotation.y=.056*(k-1)
    }
 }
 // The two upstairs rooms on the other side of the landing.
 bed(-3.798,1.876,HALF,1.342,'#815647',true)
 bed(-3.957,-1.614,HALF,1.106,'#5b7477')
 bed(5.119,-1.775,-HALF,1.39,'#4c6367')
 const linen=chest(2,-3.91, .317,0,1.327,.496,.878,0x416659)
 const papers=chest(2,3.899,-2.818,PI,1.184,.431,.871,old)
 const bench=chair(2,-2.082,-.835,2.967,old)
 const perch=chair(2,-5.76,2.663,1.978,red)
 const spare=chair(2,-5.829,-.633,.981,blue)
 chair(2,1.678,-2.694,.662,old)
 // Downstairs a room for receiving visitors, and two rooms beyond.
 const parlor=tray(1,-3.862,-.104,.039,1.61,.971,.79,old)
 const bookcase=chest(1,-5.878,-1.933,HALF,1.352,.545,.88,nut,2.139)
 const box=chest(1,-5.924,2.096,HALF,1.281,.49,.861,red)
 chair(1,-4.416,-.887,.168,old)
 chair(1,-3.57,.69,3.074,red)
 chair(1,-4.329,.93,2.795,old)
 chair(1,-1.876,-2.667,-.911,red)
 const nook=chest(1,3.931,2.823,PI,1.064,.518,.883,old)
 const pewter=chest(1,4.517,.222,0,1.665,.512,.835,0x416659,2.076)
 chair(1,1.726,.515,.624,red)
 chair(1,5.381,2.714,-2.653,red)
 const trunk=safe(1,3.98,-2.763,PI,1.326,.629)
 const back=chest(1,4.534,-.673,0,1.528,.489,.815,blue)
 chair(1,1.637,-2.603,.957,old)
 // Cellar. Keep both approaches to the stairs clear.
 const wash=tray(0,3.936,2.825,PI,1.961,.633,.826,nut,false)
 const goods=safe(0,1.686,-1.886,HALF,1.57,.638)
 const hutch=chest(0,-5.886,-1.56,HALF,2.161,.645,.904,0x416659,2.174)
 const kitchen=tray(0,-3.714,-.641,HALF,2.153,.905,.829,nut,false)
 const strong=chest(0,-5.849,1.538,HALF,1.822,.531,.872,old)
 for(let m of [brass,s.edge,s.walnut])joinByMaterial(turned,m)
 return {glassTable,marks,linen,papers,bench,perch,spare,parlor,bookcase,box,nook,pewter,trunk,back,wash,goods,hutch,kitchen,strong}
}

