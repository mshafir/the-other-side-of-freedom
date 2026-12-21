
// Miniature and full-size casks use the same chalk mark. Liquid casks
// lie on their sides, bung up, supported at their quarters. See the entry
// for stowage in William Falconer's 1769 dictionary of the marine.
const caskPaint=[]
function markedStave(number){
 if(caskPaint[number])return caskPaint[number]
 const map=painted((g,w,h)=>{
    const saved=seed;seed=3719+number
    for(let i=0;i<16;i++){
       g.fillStyle=['#a16d3d','#a27a4a','#ba8a56','#a67c4a','#97603d'][(5*number+7*i+Math.floor(rand()*3))%5]
       g.fillRect(i*w/16,0,w/16+.5,h)
       g.fillStyle='#2c160cce';g.fillRect(i*w/16,0,2.5,h)
       g.fillStyle='#f9d68795';g.fillRect(i*w/16+3,0,2,h)
    }
    for(let k=0;k<2707;k++){
       let x=w*rand(),v=h*rand()
       g.strokeStyle=k%5?'#3d160914':'#f7dfab2a'
       g.beginPath();g.moveTo(x,v-147)
       g.bezierCurveTo(x+3,v-95,x-1,v+21,x+1.34,v+153)
       g.lineWidth=.743+rand()*2.097;g.stroke()
    }
    const edge=g.createLinearGradient(0,0,0,h)
    edge.addColorStop(0,'#1a0e0ada');edge.addColorStop(.176,'#3a16073b')
    edge.addColorStop(.54,'#ffe9c119');edge.addColorStop(.803,'#3b1d0e3b');edge.addColorStop(1,'#2a110bc2')
    g.fillStyle=edge;g.fillRect(0,0,w,h)
    g.save();g.translate(.5*w,.51*h);g.rotate((rand()-.5)*.104)
    inscription(g,number,-.7,1,149,'#32130966','bold')
    for(let n=0;n<6;n++)inscription(g,number,.7*rand(),-.4+rand(),143,'#fff2ca88','bold')
    g.restore();fleck(g,w,h,6839)
    seed=saved
 },954,322)
 map.wrapS=T.RepeatWrapping;map.anisotropy=6
 return caskPaint[number]=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.00094,roughness:.776})
}
function markedCask(parent){
 const base=groupAt(parent)
 const body=groupAt(base)
 body.rotation.x=-HALF
 const curve=b=>.152-.031*(b/.161)**2
 const staveShape=vessel(Array.from({length:17},(_,i)=>[curve((i-8)*.02),(i-8)*.02]),40)
 const uv=staveShape.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)+.5)
 const stave=bit(body,staveShape,markedStave(1),0,0,0,1,1,1)
 const head=surface('weathered_planks',0x9f7041)
 const metal=workMetal(0x614333,.407)
 for(let s of [-1,1]){
    bit(body,coinShape,head,0,s*.151,0,.124,.012,.124)
    bit(body,vessel([[.123,-.007],[.124,0],[.123,.006],[.113,.006],[.112,-.008]],32),head,0,s*.155,0,1,1,1)
    for(let x of [-.048,.023,.079])bit(body,cube,0x452714,x,s*.1576,0,.0017,.001,2*Math.sqrt(.012-x*x))
    for(let y of [.098,.147]){
       const r=curve(y)+.004
       bit(body,vessel([[curve(y+.011),-.009],[r+.002*s,-.009],[r-.002*s,.009],[curve(y+.011),.009]],32),metal,0,s*y,0,1,1,1)
       if(y>.11)for(let a of [-.4,.89,1.94])bit(body,knobShape,0x2e1c12,r*sin(a),y*s,r*cos(a),.0049,.0042,.0047)
    }
 }
 const plug=bit(body,coinShape,0x432616,-.087,.019,.123,.019,.009,.019)
 plug.rotation.set(HALF,-.617,0,'YXZ')
 const stop=bit(body,coinShape,0xdeb87f,-.093,.019,.13,.013,.012,.013)
 stop.rotation.copy(plug.rotation)
 const set=n=>{stave.material=markedStave(n);base.userData.weight=n}
 return {base,stave,set}
}
function caskBed(where,u,v,model,small=false){
 const rest=groupAt(where,u,0,v)
 softSpot(rest,0,0,.487,.453,.008,.903)
 for(let side of [-1,1]){
    const a=groupAt(rest,0,.012,side*.089)
    bit(a,cube,model,0,0,0,.361,.024,.037)
    for(let d of [-1,1]){
       let cut=bit(a,cube,model,d*.128,.032,0,.088,.049,.042)
       cut.rotation.z=d*.616
       if(!small)nail(a,d*.159,.076,0,.006)
    }
 }
 return rest
}
function cargoFloat(parent){
 const goods=[],dunnage=surface('weathered_planks',0xa67345)
 const boards=groupAt(parent)
 // Port and starboard loads remain paired fore and aft, leaving the
 // sculler room for both handles. The long arm is three times the short.
 for(let j=0;j<4;j++){
    let far=j===0||j===3
    let z=-.364-(j*2-3)*.705
    // The stern thwart ends at 1.51 m. Keep the aftermost pair
    // beyond it. Cut the dunnage to follow the rising deck planks.
    const L=5.49*.493
    const f=(z+.774)/L,h=.891*(.26+.277*f*f)+.059
    const pitch=Math.atan2(-2*.891*.277*f,L)
    const row=groupAt(boards,0,h,z)
    row.rotation.set(0,HALF,pitch,'YXZ');row.scale.setScalar(far?.971:1.048)
    const w=far?.399:.579
    for(let side of [-1,1]){
       bit(row,cube,dunnage,.091*side,-.018,0,.172,.057,w*2+.05)
       const rack=caskBed(row,0,side*.201,dunnage,true)
       const {base,set}=markedCask(rack)
       base.position.y=.165
       goods[j+(side>0?4:0)]={base,set}
    }
    for(let s of [-1,1]){
       let x=s*.103
       woundLine(row,[[x,.036,-w],[x,.166,-.38],[x,.299,-.357],[x,.312,-.204],[x,.293,0],
         [x,.312,.201],[x,.299,.357],[x,.166,.379],[x,.034,w]],.0086,56)
    }
 }
 let tag=''
 function manifest(load){
    if(!load||load.length!==8||tag===load.join(''))return
    tag=load.join('')
    for(let [i,n]of load.entries())goods[i].set(n)
 }
 return {boards,goods,manifest}
}
