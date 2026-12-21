// Inside the shops. The facing of a particular workroom, the position of
// its bench, the woodwork and the things left out at closing are conjecture.
// All clearances include a standing person. The furniture gripped by the
// player stays in the same coordinate frame as the bench.
const shopsBuilt={
 // counter, floor, heat, ceiling, wall wash, paint, worktop, window azimuth
 book:     [-.92,-.57, 'narrow', 'shelves','joist',0xf4dec5,0x58706c,0x987554,-.581],
 store:    [ .23, .21, 'wide',   'doors',  'panel',0xf2dfb8,0x7b5e43,0x885a35, .328],
 cook:     [-.244,-1.122, 'tile',   'bake',   'cross',0xe5cfac,0x906043,0xd3ae78, .642],
 quay:     [-.72, .19, 'rough',  'goods',  'loft', 0xab9278,0x735848,0x906243,-.326],
 wheel:    [ .62,-.57, 'rough',  'rack',   'cross',0xb58d64,0x69523d,0xb78d58, .124],
 smith:    [-1.08,-.38,'soil',   'forge',  'soot', 0x99765d,0x553e2e,0x855535,-.364],
 church:   [ .61,-.29, 'narrow', 'church', 'panel',0xebe4ce,0x79877d,0xae9067, .648],
 tailor:   [-.84,-.48, 'fine',   'linen',  'panel',0xe4d9c0,0x758889,0xb69b74,-.47],
 wash:     [ .12,-.3,  'tile',   'copper', 'cross',0xe9dcc6,0x836455,0xbb9568, .39],
 boat:     [ .41, .26, 'rough',  'boat',   'loft', 0xac957b,0x715448,0x936a42,-.77],
 sailmaker:[-.92,-.35, 'wide',   'canvas', 'loft', 0xe9cfac,0x596c71,0xc2a174, .715],
 potter:   [ .73,-.21, 'soil',   'shelves','cross',0xe9cead,0x795440,0x977052,-.244],
 herbs:    [ .93, .13, 'fine',   'drawers','panel',0xc6c6ae,0x52675e,0x88603a, .249],
 innEast:  [ .55,-.19, 'wide',   'mantel', 'joist',0xecc9a2,0x8e4939,0x90623e,-.651],
 orchard:  [-.91,-.13, 'soil',   'press',  'loft', 0xc19b72,0x6c4d39,0x9e733e, .528],
 homeFarm: [ .19,-.62, 'wide',   'open',   'joist',0xe9d8b5,0x607273,0xbf9063,-.371],
 mill:     [-.66, .16, 'rough',  'hoist',  'loft', 0xbca885,0x835e42,0x9b7e63, .294],
 fish:     [ .8,-.54,  'rough',  'net',    'joist',0xc3a680,0x5d7175,0xa67a55,-.629],
 cooper:   [-.18, .18, 'soil',   'hoops',  'cross',0xc79b70,0x7b5b42,0xb68d53, .069]
}
const lightInShop={value:new T.Vector4(.49,.415,1,1)}
function tradePlan(kind){
 const v=shopsBuilt[kind]
 if(!v)return null
 const [a,z,floor,back,roof,wall,paint,top,swing]=v
 const industrial=roof==='loft'||roof==='soot'||floor==='rough'
 const rise=roof==='loft'?.918:kind==='church'?.726:roof==='soot'?.441:0
 return {kind,a,z,floor,back,roof,wall,paint,top,swing,industrial,rise}
}
function enterLight(kind){
 const p=tradePlan(kind)
 if(!p){lightInShop.value.set(.49,.415,1,1);return}
 const strength=p.roof==='soot'?.51:p.floor==='fine'?.788:p.roof==='loft'?1.17:1
 const high=['store','book','herbs','church','wash'].includes(kind)
 lightInShop.value.set(p.swing,high?.51:.386,strength,p.kind==='mill'?1.36:strength)
}
function shopFloor(p,board){
 const {floor}=p
 const grain=floor==='rough'?0x97704e:floor==='wide'?0x976a49:floor==='fine'?0x9c7c56:0xaa8362
 // A backing keeps a floor joint from opening onto the sky at grazing angles.
 if(floor==='soil'){
    board(0,-.064,0,10,.12,8.08,p.kind==='smith'?0x886e55:0xbfa587,'dirt_floor')
 }else if(floor==='tile'){
    board(0,-.064,0,10,.12,8.08,p.kind==='wash'?0xb99272:0xb9977f,'brick_wall_04')
 }else{
    board(0,-.109,0,10,.088,8.06,0x322416)
    const across=floor==='narrow'||floor==='rough',length=across?8:10
    const n=floor==='narrow'?39:floor==='fine'?34:floor==='rough'?28:21
    const width=(across?10:8)/n
    for(let i=0;i<n;i++){
       let pos=(i-(n-1)*.5)*width
       const seam=(i%3===0?-.191:i%3===1?.143:-.052)*length
       const c=width-(floor==='rough'?.007:.0035)
       for(let s of [-1,1]){
          const side=(seam+length*.5*s)*.5,w=length*.5-seam*s-.003
          board(across?pos:side,-.039,across?side:pos,across?c:w,.07,across?w:c,grain,'old_planks_02')
       }
    }
 }
}
function roomRafters(p,board){
 const {roof,rise}=p
 const paint=roof==='panel'?(p.kind==='church'?0xe7dfcb:0xc0a47f):
     roof==='soot'?0x523e34:roof==='cross'?0x7b5135:0x684830
 const top=3.287+rise
 if(rise){
   for(const s of [-1,1]){
      board(4.99*s,3.26+rise/2,0,.146,rise+.11,8.08,p.wall,p.industrial?'raw_plank_wall':'worn_plaster_wall')
      board(0,3.26+rise/2,3.993*s,10.1,rise+.11,.132,p.wall,p.industrial?'raw_plank_wall':'worn_plaster_wall')
   }
 }
 board(0,top+.072,0,10,.144,8,roof==='panel'?0xe7d7b6:paint,roof==='panel'?'worn_plaster_wall':'old_planks_02')
 if(roof==='panel'){
    for(const s of [-1,1])for(let i=0;i<3;i++){
       const y=top-.051-.075*i,w=.262-i*.051
       board(s*4.769,y,0,w,.082,7.76,p.paint)
       board(0,y,s*3.779,9.655,.083,w,p.paint)
    }
    const line=(y,k,n,t)=>board(0,y,k,n,t,.06,p.paint)
    for(let k of [-3.673,3.673])line(top-.273,k,9.6,.043)
 }else if(roof==='joist'){
    for(let i=-5;i<=5;i++)board(i*.854,3.173,0,.143,.218,7.83,paint)
    for(const k of [-2.13,2.13])board(0,2.958,k,9.742,.22,.207,paint)
 }else{
    const y=roof==='cross'?2.897:roof==='soot'?3.068:3.18
    for(let k=-1;k<=1;k++){
       const z=2.32*k
       board(0,y,z,9.82,.234,.188,paint)
       for(const s of [-1,1]){
          board(4.24*s,y-.359,z,.151,1.353,.15,paint).rotation.z=-s*.838
          if(rise)board(s*3.93,y+(top-y)*.46,z,.161,Math.hypot(1.51,top-y),.142,paint).rotation.z=s*Math.atan2(1.51,top-y)
       }
       if(rise)board(0,(top+y)/2,z,.171,top-y,.147,paint)
    }
    for(let i=-4;i<=4;i++)board(i*1.089,top-.105,0,.111,.202,7.92,paint)
 }
}
function shopLighting(p,fill,key){
 if(!p)return
 const soot=p.roof==='soot',low=p.roof==='joist'||p.kind==='boat'
 const cool=['wash','fish','church','sailmaker'].includes(p.kind)
 const timber=p.floor==='soil'||p.floor==='rough'
 fill.color.setHex(cool?0xcbdff7:0xd6e4fa)
 fill.groundColor.setHex(timber?0xca9768:cool?0xc69871:0xd7996a)
 fill.intensity*=soot?.8:low?.88:1
 key.position.set(-4.46,2.649,p.swing*.46)
 key.target.position.set(.637,.694,-p.swing*3.07)
 key.color.setHex(soot?0xffcc93:cool?0xffebca:0xffd49f)
 key.intensity*=low?.862:soot?.849:1
}


// Batch the stationary small fittings which share a finish. No scene-wide
// search. Anything touched, moving, emissive or translucent stays separate.
function joinStillLife(parent){
 parent.updateWorldMatrix(true,true)
 const back=parent.matrixWorld.clone().invert()
 const bins=new Map(),take=[]
 parent.traverseVisible(o=>{
    const m=o.material,g=o.geometry
    if(!o.isMesh||o.isInstancedMesh||o.children.length||!m?.isMeshStandardMaterial||
       m.map||m.normalMap||m.emissive?.getHex()||m.transparent||m.alphaTest||
       m.userData.flex||g.attributes.color||!g.attributes.normal||!g.index||
       g.morphAttributes?.position?.length)return
    const bin=[m.side,Math.round(m.roughness*5),Math.round(m.metalness*5),o.castShadow,o.receiveShadow].join('/')
    if(!bins.has(bin))bins.set(bin,{m,pieces:[],o})
    const b=bins.get(bin)
    const shape=g.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(back,o.matrixWorld))
    for(let a in shape.attributes)if(!['position','normal'].includes(a))shape.deleteAttribute(a)
    const shade=new Float32Array(shape.attributes.position.count*3)
    for(let i=0;i<shade.length;i+=3)m.color.toArray(shade,i)
    shape.setAttribute('color',new T.BufferAttribute(shade,3))
    b.pieces.push(shape);take.push(o)
 })
 for(let o of take)o.removeFromParent()
 for(let {m,pieces,o} of bins.values()){
    const material=m.clone();material.vertexColors=true;material.color.set(0xffffff)
    const pile=mesh(joinGeometry(pieces),material,parent)
    pile.receiveShadow=o.receiveShadow;pile.castShadow=o.castShadow
 }
}

function dressTradeBench(p,scene,board,w,d,h){
 const {a,z,top,paint,industrial,kind}=p
 const apron=z+d*.5-.067
 const hardware=groupAt(scene,a,0,z)
 const rim=apron-z
 const fine=p.floor==='fine'||kind==='book'||kind==='store'
 if(fine){
    board(a,.437,z,w-.209,.576,d-.219,paint)
    board(a,.178,z,w-.16,.11,d-.177,paint)
    board(a,h-.087,z,w-.018,.042,d-.014,top)
    board(a,h-.126,z,w-.066,.043,d-.062,paint)
    for(let i=-1;i<=1;i++)for(let j of [0,1]){
       const x=i*.788,y=.331+.243*j
       board(a+x,y,apron-.02,.775,.229,.071,top)
       board(a+x,y,apron+.019,.703,.172,.021,top)
       for(let s of [-1,1]){
         const u=x+.219*s
         bit(hardware,knobShape,0xb88a4b,u,y,rim+.047,.05,.04,.019,{roughness:.37,metalness:.55})
         bit(hardware,knobShape,0xa58048,u,y,rim+.069,.022,.02,.024,{roughness:.32,metalness:.52})
       }
    }
 }else{
    for(let s of [-1,1]){
       board(a+s*(w*.5-.12),.201,z,.098,.112,d-.149,paint)
       if(industrial){
          board(a+s*(w*.5-.358),.482,apron-.082,.10,.702,.08,top)
             .rotation.z=s*.704
       }
    }
    board(a,.212,z-.133,w-.227,.101,.131,paint)
    if(!industrial){
       board(a,.278,z-.016,w-.236,.058,d-.268,top)
       // Hanging ends cover the joint where the shelf meets the leg.
       board(a,.651,apron-.004,w-.32,.168,.092,paint)
    }else{
       for(let s of [-1,1]){
          const left=s*(w*.5-.121)
          bit(hardware,cube,0x433629,left,.639,rim+.041,.074,.183,.013)
          for(let y of [.592,.712]){
            bit(hardware,knobShape,0x322b26,left,y,rim+.052,.017,.018,.012)
          }
       }
    }
 }
 joinStillLife(hardware)
}
function fitShopBack(p,env,dark){
 const {scene,board,block,bottle,pot,candles}=env
 const set=groupAt(scene)
 if(p.back==='church')readingDesk(set,env)
 else if(p.back==='net')drySeine(set,env)
 else if(p.back==='canvas')hangCourse(set,env)
 else if(p.back==='boat')ribbedHull(set,env)
 else if(p.back==='bake')bakeHouse(set,env)
 else if(p.back==='forge')smithHouse(set,env)
 else if(p.back==='hoist')sackHoist(set,env)
 else if(p.back==='hoops')coopersStock(set,env)
 else if(p.back==='rack')oakRims(set,env)
 else if(p.back==='press')pressShed(set,env)
 else if(p.back==='goods')ladeDoors(set,env)
 else if(p.kind==='book')gatheringRoom(set,env)
 else if(p.kind==='store')secondCounter(set,env)
 else if(p.kind==='potter')clayBoards(set,env)
 else if(p.back==='drawers')shopDrawers(set,env)
 else if(p.back==='linen')needleRoom(set,env)
 else if(p.back==='open')farmHearth(set,env)
 else if(p.back==='copper')copperRoom(set,env)
 else if(p.back==='mantel'){
   candles.push(chimneyBreast(p.kind,scene,board,block,bottle,pot,dark))
   paintedMantel(set,env)
 }
 joinStillLife(set)
}

