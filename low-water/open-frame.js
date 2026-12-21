// Gibb's list of losses, Middlesex B, manuscript p. 142.
// Two scales come from the record. Their placement, orientation, how
// they stood years later and the things left in them are conjecture.
const bareHouse={a:30.183,b:44.263,w:20*.3048,d:33*.3048,y:2.212,H:5.372,floor:2.744}
const twoFeet={a:30.293,b:55.531,w:20*.3048,d:18*.3048,y:2.213,H:3.181}
const framingBeam=new T.BoxGeometry()
const lapBoard=new T.BoxGeometry()
const joinerPegs=new T.BoxGeometry()

function oakBetween(x,y,z,u,h,v,width,thick,col,shape=framingBeam){
 const dir=new V(u-x,h-y,v-z)
 put(shape,(x+u)/2,(y+h)/2,(z+v)/2,width,dir.length(),thick,col,dir.normalize())
}
// Old planks aligned along the longest dimension. Select one plank
// from the sheet, leaving the dark joints out of the middle of a post.
// Grey exposed ends and planes next to the removed weatherboards keep
// the old nail holes and the clean outline of overlapping boards.
function oldCedar(g){
 const lap=g===lapBoard
 const name=lap?'distressed_painted_planks':'old_planks_02'
 const m=surface(name)
 m.normalScale.setScalar(lap?.286:.461)
 m.customProgramCacheKey=()=>lap?'raised-edge':'slow-grown'
 m.onBeforeCompile=s=>{
    const word='varying vec3 endWood; varying vec3 fitOak;\n'
    s.vertexShader=word+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 sizeO=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      float knotO=fract(156.823*sin(dot(instanceMatrix[3].xyz,vec3(16.311,71.313,5.566))));
      bool xO=sizeO.x>=max(sizeO.y,sizeO.z),yO=!xO&&sizeO.y>sizeO.z;
      vec3 shaft=xO?position.yzx:yO?position.xzy:position.xyz;
      vec3 dimsO=xO?sizeO.yzx:yO?sizeO.xzy:sizeO;
      vec3 faceO=xO?abs(normal.yzx):yO?abs(normal.xzy):abs(normal);
      float acrossO=faceO.x>.5?shaft.y:shaft.x;
      float alongO=faceO.z>.5?shaft.y*dimsO.y:shaft.z*dimsO.z;
      float sawO=.035+.006*sin(knotO*111.);
      vMapUv=vec2((floor(knotO*${lap?'16.':'18.'})+.488)/${lap?'16.':'18.'}+sawO*acrossO,
         alongO*${lap?'.179':'.326'}+knotO);
      vNormalMapUv=vMapUv;
      endWood=vec3((.5-abs(shaft.z))*dimsO.z,faceO.z,knotO);
      fitOak=vec3(acrossO,alongO,shaft.z);
    `)
    s.fragmentShader=word+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float central=1.-smoothstep(.424,.504,abs(fitOak.x));
      float weathered=smoothstep(.012,.166,endWood.x);
      float runO=fitOak.y*.142+56.05*endWood.z;
      float lostO=.64+.233*cos(runO*7.221)+.065*sin(runO*27.+fitOak.x*1.447);
      float fO=fitOak.x*156.681+1.926*sin(1.8*fitOak.y+endWood.z*8.363);
      float shakeO=.51+.249*cos(fO*1.76)+.124*sin(fO*2.734)+.106*sin(fO*.66);
      float grainO=.923+.136*shakeO;
      float wetEdgeO=.887+.113*central;
      diffuseColor.rgb*=wetEdgeO*grainO*(.766+.234*weathered);
      diffuseColor.rgb*=1.021+.094*cos(fitOak.y*2.41+endWood.z*1.23);
      diffuseColor.rgb*=.894+.168*endWood.z;
      ${lap?`
          diffuseColor.rgb*=1.+.083*central;
          float ribO=(1.-central)*(.434+.97*shakeO);
          float chalkO=smoothstep(.878,1.23,lostO+.139*shakeO+.591*ribO);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.329,.202,.123)*grainO,.712*chalkO);
        `:`
          float curlO=length(vec2(fitOak.x+.213,fitOak.y*5.7-.177))+.16*cos(fitOak.y*3.72);
          diffuseColor.rgb*=1.-endWood.y*(.229+.078*sin(curlO*91.64));
          diffuseColor.rgb*=vec3(1.427,1.601,1.837)*(.801+.27*lostO);
        `}
    `)
 }
 return m
}

function bareCarpentry(p,large){
 const {a,b,w,d,y,H}=p
 const h=w*.5,k=d*.5
 const o=(g,u,l,v,W,L,D,c,r=0,t=0,z=0)=>put(g,a+u,y+l,b+v,W,L,D,c,r,t,z)
 const wood=(...args)=>o(framingBeam,...args)
 const bolt=(...args)=>o(joinerPegs,...args)
 const pale=(...args)=>o(lapBoard,...args)
 const rafter=(x,h,z,X,H,Z,i,j,c)=>oakBetween(a+x,y+h,b+z,a+X,y+H,b+Z,i,j,c)
 const obstruction=(u,v,w,d,height)=>wall(a+u,b+v,w,d,height)
 const bld={u:a,v:b,x:a+h,z:b,w,d,y,H,front:1,roof:'gable',style:'house',bare:true}
 buildings.push(bld)
 const deep=0x845e42,crown=0xb78d60,
    trim=large?0xa5a795:0xd9c6a5,amber=large?0x717e71:0x92523c,
    ragged=large?0x776c5f:0xaf7650
 const peg=(u,l,v,sz=.019)=>bolt(u,l,v,sz*1.136,sz,.044,0x4b3428,.078,0,j(.21))
 const treenail=(u,l,v)=>bolt(u,l,v,.051,.029,.029,0x8e6334,.664)
 const weather=[0x9c6942,0xb89067,0x997754,0xaa7548,0xc29467]
 const brown=()=>pick(weather)
 function link(x,y,z,r,t,q,w,d,c=deep){
   rafter(x,y,z,r,t,q,w,d,c)
 }
 return {a,b,w,d,y,H,h,k,large,deep,crown,trim,amber,ragged,
     o,wood,bolt,pale,peg,treenail,brown,link,obstruction}
}

function beneathRoof(p){
 const {w,d,h,k,large,o,wood,brown,bolt,pale,link,deep,obstruction}=p
 // Ashlar foundation, wall plates and the open cassette at the threshold.
 o(masonry,0,-.416,0,w+.109,.624,d+.083,0xa79582)
 for(let side of [-1,1]){
    wood(side*h,-.014,0,.197,.216,d+.231,deep)
    wood(0,-.024,side*k,w-.117,.24,.205,deep)
    o(masonry,side*h,-.369,0,.309,.596,d+.19,0xb4a697)
    o(masonry,0,-.356,side*k,w+.209,.557,.315,0xb4a398)
    const start=side>0||large?.782:0
    for(let s of [-1,1]){
       obstruction(side*h,(k+start)*.5*s,.194,k-start+.01,2.38)
       if(start){
          wood(side*h,.024,s*.721,.314,.136,.123,deep)
          wood(side*h,.047,s*.611,.277,.074,.143,deep)
       }
    }
    obstruction(0,side*k,w+.081,.185,3.989)
    if(side>0||large){
       // The lip of the step has worn lower where the heel lands.
       for(let i of [0,1,2]){
          const dy=i*.071-.224
          o(masonry,side*(h+.71-.22*i),dy-.141,.001,.311,.237,1.706-.084*i,0xd1b791)
          wood(side*(h+.71-.22*i),dy,-.003,.318,.063,1.85-.092*i,brown(),j(.012),j(.021))
          for(let end of [-1,1])bolt(side*(h+.70-.22*i),dy+.032,.71*end,.018,.009,.018,0x261712)
       }
       wood(side*h,.008,0,.349,.092,1.48,0xc9a374)
    }
 }
 // Reserve bare earth beneath the joists. Daylight reaches the small
 // chamber through the lower two feet of both long walls.
 const boards=large?37:20
 for(let i=0;i<boards;i++){
   const t=(d-.171)/boards
   const v=t*(i+.5-boards/2)
   const cut=i%5===3&&large
   wood(0,-.028+j(.002),v,w-.134,.054,t-.003,brown(),j(.003))
   if(cut){
      const end=i%2?1.241:-1.362
      bolt(end,-.001,v,.008,.003,t-.035,0x362917)
   }
   for(let s of [-1,1])for(let u of [-2.784,-.372,2.776]){
     bolt(u+j(.026),-.001,v+s*t*.305,.017,.006,.015,0x4d3a29)
   }
 }
}

function raisePosts(p){
 const {large,d,w,H,h,k,o,wood,bolt,brown,pale,peg,treenail,link,amber,crown,deep,trim}=p
 const at=large?[-k,-4.374,-3.121,-2.374,-1.201,-.742,.742,1.201,2.374,3.121,4.374,k]:
     [-k,-2.342,-1.223,-.743,.743,1.223,2.342,k]
 for(let s of [-1,1]){
    const a=s*h
    // Sill, girt and posts. Pegged braces show which way the next
    // wall was raised. The mortises and the marks keep their orientation.
    wood(a,H,0,.239,.213,d+.15,brown())
    if(large)wood(a,2.596,0,.229,.244,d+.15,brown())
    for(let j=0;j<at.length;j++){
       const z=at[j],l=abs(z)===k
       const heavy=l||abs(z)<1.1
       const gauge=l?.253:heavy?.169:.123
       wood(a,H*.5,z,gauge+.027,H,gauge,brown())
       for(let m of large?[.255,2.554,2.632,5.271]:[.255,3.086]){
          if(heavy)treenail(a+s*gauge*.56,m,z)
          if(large&&l)treenail(a-s*gauge*.56,m,z)
       }
       // Marks left by short nails when the cedar was levered off.
       for(let n=1;n<29&&n*.179<H;n++){
          if(!large&&n>3||large&&s<0&&n<15)continue
          if((n+j)%3===0)continue
          bolt(a+s*(gauge*.5+.014),n*.179,z,.009,.028,.018,0x432d1e,.203)
       }
    }
    for(let end of [-1,1]){
       const z=end*k
       for(let c of large?[0,2.735]:[0]){
          link(a,c+1.449,z-end*.116,a,c+2.43,z-end*1.195,.136,.147)
          link(s*(h-.085),c+1.272,z,s*(h-1.332),c+2.48,z,.173,.154)
       }

    }
    for(let level of large?[0,2.746]:[0]){
       const high=level>2
       const lintel=high?level+2.111:2.193
       const win=high?.683:.739
       for(let [i,z0] of (large?[1.784,3.745]:[1.787]).entries()){
          const sw=(i?1.259:1.173)-(large?0:.064)
          for(let side of [-1,1]){
             const z=side*z0
             wood(a,level+win,z,.226,.104,sw-.086,brown())
             wood(a,lintel,z,.171,.128,sw-.112,brown())
             // Some surrounds are gone. Stubs of the old fixture survive
             // under the paint where the smith couldn't reach his nail.
             if(!large||s>0&&side>0&&high||s<0&&side<0&&!high){
                for(let f of [-1,1]){
                   pale(a+s*.123,(level+win+lintel)*.5,z+f*(sw-.121)*.5,
                       .061,lintel-level-win+.142,.086,trim)
                   for(let l of [lintel-.111,level+win+.091])
                      bolt(a+s*.158,l,z+f*(sw-.121)*.5,.014,.018,.019,0x493829,.32)
                }
                pale(a+s*.151,lintel+.06,z,.118,.141,sw+.133,trim)
                pale(a+s*.174,level+win-.009,z,.223,.123,sw+.228,trim)
                wood(a-s*.071,level+win+.042,z,.223,.059,sw+.093,crown)
                if(large&&s>0)for(let n of [-1,1]){
                   const stripped=!(i&&side>0)
                   for(let l of [lintel-.239,level+win+.273]){
                      if(stripped)bolt(a+s*.16,l,z+n*(sw*.5+.029),.032,.041,.067,0x553426)
                      else if(n<0){
                         bolt(a+s*.222,l,z+n*(sw*.5-.021),.122,.031,.032,0x3e291d)
                         bolt(a+s*.279,l+.018,z+n*(sw*.5-.021),.028,.074,.028,0x3e291d)
                      }
                   }
                }
             }
             if(!large){
                // Old sash, imperfect glass and a crack between the rails.
                for(let j=-1;j<=1;j++)
                   wood(a-s*.011,1.462,z+j*.316,.043,1.338,.026,0xba956c)
                for(let j=0;j<5;j++)
                   wood(a,win+.048+j*.332,z,.043,.032,sw-.167,0xa77a52)
                for(let j=0;j<4;j++)for(let i=0;i<3;i++){
                   if(s<0&&side>0&&j===1&&i===2)continue
                   o(clearBox,a,win+.204+j*.33,z+(i-1)*.316,.015,.301,.301,0xb1b295)
                }
             }
          }
       }
    }
 }
}


// The east wall has lost its siding above a few narrow pieces cut to
// the jambs. On the lee side the exposed area still shows the old laths.
function leftOnWalls(p){
 const {large,w,d,k,h,deep,wood,bolt,brown,pale,link,trim,amber,ragged}=p
 const tall=large?bareHouse.H:twoFeet.H
 for(let side of [-1,1]){
    const a=side*h
    const short=large?4.374:2.332
    if(!large){
       for(let i of [-1,1]){
          link(a,.21,2.661*i,a,.635,1.826*i,.123,.08)
          for(let v of [.4,.516]){
             wood(a,.351,v*i,.138,.691,.077,deep)
          }
       }
    }
    for(let j=0;j* .178<tall-.112;j++){
       const l=.109+j*.178
       const high=l>2.69
       const chance=high?.644:.539
       const lost=large?(side>0||high&&l>4.474):l<.627
       if(!large&&lost)continue
       const ends=(m,n,nail=false)=>{
          const gap=n-m
          const half=gap/2
          const cut=gap>2.76&&rand()<chance&&large
          const col=rand()<.78?amber:ragged
          const set=(start,z1)=>{
             const z=(start+z1)*.5
             const rear=a+side*.129
             pale(rear,l,z,.047,.199,z1-start+.002,col,0,0,-side*.098)
             if(!large||side<0){
                wood(a-side*.069,l,z,.021,.172,z1-start-.003,brown())
             }
             if(nail)for(let end of [start+.061,z1-.061])bolt(rear+side*.029,l-.041,end,.008,.015,.015,0x453425)
          }
          if(cut){
             const split=m+half+.172*sin(j*1.374)
             set(m,split-.009);set(split+.001,n)
          }else set(m,n)
       }
       for(let t of [-1,1]){
          const add=(m,n,peg)=>t<0?ends(-n,-m,peg):ends(m,n,peg)
          const rem=high?0:(large||side>0)&&l<2.18?.779:0
          const keepHigh=l<.72||l>2.18&&l<3.392||l>4.859
          if(!lost&&keepHigh)add(rem,k+.081,j%3===1)
          else{
             if(!lost||large&&side>0&&t>0&&(l<1.103||l>4.636)||large&&side<0&&l<5){
                add(short,k+.073)
                add(rem,1.218)
                if(large)add(2.354,3.178)
             }
             if(lost&&large&&t>0&&l>3.172&&l<3.536)add(1.184,k+.077)
             if(lost&&large&&t<0&&l>1.962&&l<2.682)add(short,k+.08)
          }
       }
    }
    if(large||side>0){
       wood(a,2.206,0,.167,.192,1.492,deep)
       for(let end of [-1,1]){
          pale(a+side*.158,1.078,end*.723,.083,2.177,.14,trim)
          wood(a-side*.102,1.063,end*.687,.068,2.106,.073,0xa38166)
          if(large)for(let f of [1,2]){
             bolt(a+side*.201,f*.728,end*.736,.036,.088,.044,0x473220)
             bolt(a+side*.217,f*.728+.013,end*.74,.019,.039,.024,0x271c14)
          }
       }
       pale(a+side*.177,2.219,0,.106,.224,1.672,trim)
       wood(a+side*.214,2.336,0,.167,.071,1.815,deep)
    }
 }
}

function openRoof(p){
 const {w,d,k,h,large,H,wood,bolt,brown,pale,link,o,trim,amber,deep}=p
 const rise=large?.657:.864
 const run=h+.403
 const angle=Math.atan(rise)
 const ridge=H+(h+.026)*rise+.236
 // Rafters, collar ties and old nailers. Light under the ridge falls
 // where a wind loosened the clapboards on the north-facing gable.
 for(let s of [-1,1]){
    const slope=angle*s,length=run/cos(angle)
    const mid=ridge-run*rise*.5
    const gap=s>0&&large
    const intact=(m,n)=>{
       const l=n-m,z=(m+n)*.5
       o(shingle,s*run*.5,mid+.039,z,length+.047,.127,l,0x876d58,0,0,-slope)
       const rows=large?16:17
       for(let i=0;i<rows;i++){
          const r=(i+.5)*run/rows
          wood(s*r,ridge-r*rise-.066,z,run/rows*1.22,.083,l,brown(),0,0,-slope)
          if(i%2===0)pale(s*r,ridge-r*rise+.129,z,.061,.032,l,0x705d4d,0,0,-slope)
       }
    }
    if(gap){
       const notch=-2.035
       intact(-k-.242,notch-.435)
       intact(notch+.445,k+.242)
       for(let i=0;i<16;i++){
          const r=(i+.5)*run/16
          const span=(i>=6&&i<=9)?.04+.073*abs(i-8):.882
          const z=notch-.441+.5*span
          wood(s*r,ridge-r*rise-.066,z,.265,.086,span,brown(),0,0,-slope)
          if(i<6||i>9)o(shingle,s*r,ridge-r*rise+.052,z,.267,.112,span,0x846959,0,0,-slope)
          else{
             const a=.092+.077*(i%3)
             wood(s*r,ridge-r*rise-.069,notch+.444-a*.5,.249,.081,a,0x956b48,.015,.027,-slope)
          }
       }
    }else intact(-k-.236,k+.238)
    wood(s*run,H-.057,0,.11,.182,d+.563,deep)
    pale(s*(run+.073),H+.012,0,.063,.221,d+.684,trim)
    pale(s*(run+.117),H+.114,0,.073,.079,d+.763,amber)
    for(let t of [-1,1]){
       const z=t*(k+.206)
       wood(s*run*.5,mid-.153,z,length+.15,.193,.155,0x81513c,0,0,-slope)
       pale(s*run*.5,mid+.011,z+t*.111,length+.249,.216,.089,trim,0,0,-slope)
       pale(s*run*.5,mid+.147,z+t*.152,length+.256,.067,.092,deep,0,0,-slope)
    }
 }
 const units=large?13:8
 for(let i=0;i<=units;i++){
    const z=-k+d*i/units
    for(let s of [-1,1]){
       link(-s*.025,ridge-.179,z,s*(run-.009),ridge-.181-run*rise,z,.146,.126,brown())
       if(i===0||i===units)wood(s*h,H+.089,z,.352,.123,.336,deep)
    }
    if(i%2===0){
       wood(0,H+1.493,z,2*(ridge-H-1.687)/rise,.178,.124,brown())
       if(i%4===0)wood(0,H-.022,z,w+.11,.177,.145,deep)
    }
 }
 wood(0,ridge-.196,0,.209,.229,d+.527,deep)
 pale(0,ridge+.086,0,.203,.144,d+.657,0x987b59)
 for(let s of [-1,1]){
    const z=s*k
    wood(0,H,z,w-.153,.26,.226,deep)
    // Four bays of close studs and a gable vent.
    for(let i=-4;i<=4;i++){
       const u=i*.638
       const l=ridge-H-abs(u)*rise-.272
       wood(u,H+.08+l*.5,z,.117,l,.097,brown())
    }
    for(let i=0;i*.168<ridge-H-.241;i++){
       const l=H+.12+i*.168
       const a=(ridge-l-.21)/rise+.16
       const hole=l-H>.566&&l-H<1.381
       for(let s2 of [-1,1]){
          const r=hole?.354:0
          if(a<=r)continue
          pale(s2*(a+r)*.5,l,z+s*.117,a-r,.199,.031,amber,s*.116)
          wood(s2*(a+r)*.5,l,z-s*.09,a-r,.171,.031,brown())
       }
    }
    for(let side of [-1,1]){
       pale(.389*side,H+.966,z+s*.143,.085,.943,.076,trim)
       pale(0,H+.965+.414*side,z+s*.182,.929,.081,.132,trim)
    }
    for(let i=0;i<7;i++)
       wood(0,H+.609+.124*i,z+.144*s,.742,.067,.189,deep,s*.37)
 }
}


function stormEnds(p){
 const {w,k,h,H,large,wood,pale,link,bolt,o,brown,trim,amber,obstruction}=p
 for(let end of [-1,1]){
    const z=k*end
    const top=large?1:0
    for(let i=-2;i<=2;i++){
       const x=i*1.139
       wood(x,H*.5,z,.106,H,.161,brown())
       if(i===0)continue
       for(let l of large?[.783,1.271,4.201]:[.82,1.619])
          bolt(x+j(.032),l,z-.097*end,.022,.017,.031,0x463528)
    }
    for(let i=0;i*.178<H;i++){
       const l=.107+i*.178
       const hole=large&&end<0
       const space=hole&&(l>.89&&l<2.22||l>3.477&&l<4.896)
       const lost=large?hole&&(l>1.496&&l<2.611||l>.291&&l<.613):l<.624
       if(lost)continue
       for(let s of [-1,1]){
          const r=space?1.211:0,u=space?2.201:0
          if(!space||end>0||i%6!==1)pale(.5*(h+u+.155)*s,l,z+end*.133,h+.155-u,.198,.047,amber,end*.109)
          wood(.5*(h+u-.106)*s,l,z-end*.072,h-.106-u,.173,.032,brown())
          if(r>0){
             pale(s*r*.5,l,z+end*.133,r,.201,.038,amber,end*.101)
             wood(s*r*.5,l,z-end*.072,r,.171,.041,brown())
          }
       }
    }
    if(large&&end<0){
       for(let a of [-1.712,1.712]){
          for(let level of [0,2.705]){
             for(let s of [-1,1]){
                const x=a+s*.551
                wood(x,level+1.543,z,.091,1.581,.184,brown())
                pale(x,level+1.543,z+end*.136,.122,1.522,.066,trim)
             }
             for(let l of [level+.811,level+2.217]){
                wood(a,l,z,1.251,.124,.221,0xb88559)
                pale(a,l,z+end*.099,1.25,.082,.224,trim)
             }
          }
       }
    }
 }
}

// The hearth and the doors missing from the cupboard deliberately
// share an end wall. Scars through the finish give away the hinges.
function desertedChimney(p){
 const {a,b,k,h,H,large,wood,pale,bolt,peg,brown,o,deep,obstruction}=p
 const z=k-.395
 obstruction(0,z,2.371,1.249,5.73)
 const fired=(x,y,v,w,t,d,c=0x9f6858)=>o(brick,x,y,v,w,t,d,c)
 fired(0,1.551,z+.294,2.14,3.471,.478)
 fired(0,2.031,z,2.197,1.24,.947)
 fired(0,2.571,z,1.914,.551,.811)
 fired(0,H+.301,z,1.119,5.417,.707,0xb78062)
 for(let i=0;i<7;i++){
    fired(0,2.807+.171*i,z,1.879-i*.113,.179,.851-i*.024)
 }
 fired(0,H+2.839,z,1.241,.217,.829)
 fired(0,H+2.946,z,1.327,.102,.882,0xbd8262)
 fired(0,H+3.024,z,1.27,.109,.827)
 fired(0,H+3.124,z,1.152,.163,.732)
 o(metalwork,0,H+3.21,z,.938,.019,.558,0x272421)
 for(let s of [-1,1]){
    fired(s*.947,.703,z-.241,.318,1.461,.818)
    fired(s*.711,.615,z-.065,.17,1.238,.443,0x632d21)
    wood(s*1.126,.795,z-.605,.148,1.653,.194,brown())
    if(large){
       const x=s*1.935
       obstruction(x,z+.019,1.413,.978,2.64)
       o(lime,x,1.181,z+.23,1.422,2.384,.158,0x817964)
       for(let j of [-1,1]){
          pale(x+.651*j,1.204,z-.051,.137,2.408,.559,0xb3ae81)
          pale(x+.646*j,1.219,z-.365,.136,2.414,.083,0x828264)
          for(let l of [.409,1.892]){
             wood(x+.632*j,l,z-.409,.061,.142,.011,0xd0a379)
             for(let y of [-1,1])peg(x+.639*j,l+y*.049,z-.404,.017)
          }
       }
       for(let j=0;j<6;j++){
          if(s===1&&(j===4||j===2))continue
          wood(x,.14+j*.431,z-.124,1.171,.038,.506,0x8f6f4c,j===3?.082:0)
          if(j===5||!j)pale(x,.153+j*.431,z-.316,1.43,.124,.216,0x929177)
       }
    }
 }
 o(masonry,0,.014,z-.487,2.393,.039,1.186,0xb19d89)
 o(masonry,0,.033,z-.299,1.428,.031,.77,0x45322b)
 for(let k=-2;k<=2;k++)fired(k*.26,.049,z-.252,.255,.026,.608,0x48372e)
 fired(0,.657,z+.047,1.522,1.315,.019,0x412921)
 fired(0,1.31,z-.295,1.733,.231,.712,0x85473a)
 wood(0,1.379,z-.681,2.37,.188,.157,deep)
 wood(0,1.521,z-.72,2.513,.094,.36,brown())
 wood(0,1.491,z-.762,2.378,.054,.174,0x886842)
 for(let i=0;i<41;i++){
    const x=j(.685),v=j(.272)
    o(rock,x,.061,z-.238+v,.041+rand()*.069,.008+rand()*.021,.034+rand()*.036,pick([0x826d62,0x78695b,0x4d443e,0x281b14]),.03,rand()*6)
 }
}

const wornRise=bareHouse.floor/14
const oldFlight={x:-2.138,z:2.108,tread:.266,w:1.26}
const gibbPlatform=oldFlight.z-14*oldFlight.tread
function theOldStairs(p){
 const {h,k,w,bolt,wood,brown,link,obstruction,deep,trim}=p
 const {x,z,tread,w:span}=oldFlight
 const top=bareHouse.floor
 // What ran behind the fire wall. An abandoned line of floor joists.
 for(let m=0;m<=10;m++){
    const v=-4.534+m*.896
    if(v>4)continue
    const end=v<gibbPlatform||v>2?-h:-1.378
    const len=h-end
    wood((end+h)*.5,top-.168,v,len,.249,.211,brown())
    for(let i=Math.ceil(end*4);i<h*4;i++){
       const x=i*.25
       if(v< -1.616||x>1.281&&v>3.31)continue
       if(i%7===0)bolt(x,top-.038,v,.011,.033,.013,0x443325)
       else bolt(x,top-.043,v+j(.045),.019,.009,.014,0x523023,.41)
    }
 }
 // The floor survives under the eaves and next to the stair.
 wood(-1.395,top-.171,.112,.227,.246,4.529,deep)
 wood(-2.202,top-.181,gibbPlatform-.014,1.509,.244,.195,deep)
 for(let i=0;i<23;i++){
    const a=-2.822+.254*i
    const reach=i<7?gibbPlatform: -2.664
    wood(a,top-.024,(-4.932+reach)/2,.251,.057,reach+4.932,brown())
    if(i>14)wood(a,top-.024,3.769,.253,.052,2.278,brown())
 }
 // A temporary shelf by the shutter. Two battered lengths of
 // stringer project from the sill, pegged through the broken end.
 for(let z of [3.227,4.259]){
    wood(2.651,3.438,z,.684,.087,.093,brown())
    link(2.337,3.416,z,2.901,2.985,z,.063,.061)
    bolt(2.385,3.462,z,.022,.011,.024,0x422f2a)
 }
 // A return at the front keeps the iron clear of the painted leaf.
 wood(2.143,3.488,3.741,.282,.044,1.32,0x93633f)
 for(let z of [3.227,4.259]){
    wood(2.199,3.438,z,.449,.087,.092,brown())
    bolt(2.112,3.513,z,.018,.009,.019,0x382721,.139,.032)
 }
 for(let j=0;j<3;j++){
    const x=2.382+.193*j
    wood(x,3.488,3.736,.188,.044,1.764+.063*cos(9*j),j?0xb68b5e:0x956242)
    for(let z of [3.22,4.258])bolt(x,3.513,z,.018,.009,.019,0x382721,.139,.032)
 }
 // Stairs live against the back. Their lower stringer tells us where the
 // missing treads went. The break can take the loose length of wood.
 for(let side of [-1,1]){
    const a=x+.495*span*side
    for(let [i,j]of [[0,5],[10,14]]){
       link(a,wornRise*i-.084,z-i*tread,a,wornRise*j-.084,z-j*tread,.103,.196,brown())
    }
 }
 for(let i=0;i<14;i++){
    const y=(i+1)*wornRise
    if(i>=5&&i<10)continue
    const v=z-(i+.5)*tread
    wood(x,y-.023,v,span,.046,.302,brown())
    if(i<5||i>10)wood(x,y-.104,v-.121,span-.073,.193,.041,0x946a43)
    for(let s of [-1,1]){
       bolt(x+span*s*.419,y,v,.021,.004,.023,0x524034)
       if(s===1&&(i===2||i===11)&&!largeBoardNear(v))wood(x+s*span*.457,y-.378,v,.129,.857,.146,deep)
    }
 }
 function largeBoardNear(v){return abs(v)<.98}
 // Slender posts and their brace. Leave the area under the landing clear.
 for(let v of [-2.465,2.132]){
    wood(-1.423,1.225,v,.202,2.547,.207,brown())
    obstruction(-1.423,v,.212,.185,2.449)
    link(-1.377,1.419,v,-.39,2.514,v,.145,.146,deep)
    for(let l of [1.6,2.22])bolt(-1.291,l,v,.083,.026,.028,0x634936,.085)
 }
}

function redFurniture(p){
 const {wood,bolt,pale,o,deep,brown,link,obstruction,peg}=p
 // Loose pieces are trapped behind the studs. Only the bed side is
 // open to the air. A hurdle, scrubbed crate lids and whitewash.
 let rough=[0x584434,0x895e38,0xad855b,0x715744]
 for(const s of [-1,1]){
    for(let k=0;k<5;k++){
       const x=k*1.161-2.314
       if(s>0&&abs(x)<1.32)continue
       const angle=j(.052)
       for(let r=0;r<4;r++){
          const y=.082+r*.156
          wood(x+j(.031),y,s*2.625,1.202,.162,.034,pick(rough),0,0,angle)
          if(k===2||k===4)bolt(x+.551,y,s*2.601,.017,.019,.028,0x372820,.134)
       }
       wood(x+.381,.318,s*2.573,.061,.634,.026,brown(),0,0,.027)
    }
    for(let end of [-1,1]){
       if(s<0&&end===-1)continue
       const v=end*1.719
       if(s<0&&end===1)continue
       for(let i=0;i<4;i++){
          wood(s*2.961,.115+i*.146,v+j(.043),.046,.15,1.877,pick(rough),end*.031+j(.016))
          for(let j of [-1,1])bolt(s*2.938,.115+i*.146,v+.73*j,.024,.018,.019,0x533724,.615)
       }
    }
 }
 // Rails, slots for the salvaged piece and a loose nail.
 for(let i of [-1,1]){
    wood(-2.932,.392,-1.781+i*.562,.065,.554,.086,0xc89b6d)
    for(let j of [-1,1])bolt(-2.893,.386+.197*j,-1.781+i*.56,.021,.017,.024,0x30211c,.191)
 }
 wood(-2.91,.121,-1.784,.173,.04,1.281,0xab835a)
 wood(-2.904,.651,-1.781,.075,.036,1.236,0xa07d4b)
 // A trestle under the north wall. No back board at the violinist's knees.
 const width=1.737,center=1.337,desk=-2.112
 obstruction(center,desk,width,.819,.773)
 for(let j=-1;j<=1;j++)wood(center+j*.026,.776,desk+j*.271,width+.016*j,.069,.264,brown(),0,.002*cos(j))
 for(let i of [-1,1]){
    const a=center+i*.664
    for(let s of [-1,1]){
       link(a+s*.021,.026,desk-s*.361,a,.748,desk+s*.263,.081,.067)
       bolt(a,.813,desk+s*.299,.024,.008,.022,0x5c4938)
    }
    wood(a,.711,desk,.126,.086,.746,deep)
    bolt(a,.458,desk,.147,.029,.028,0x503821,.361)
 }
 wood(center,.486,desk,1.647,.076,.069,deep)
 // Corner press made good with the door of a different cabinet.
 obstruction(-2.196,2.141,1.312,.679,1.831)
 for(let side of [-1,1]){
    const x=-2.199+side*.598
    pale(x,.948,2.145,.065,1.714,.611,0x747857)
    wood(x,.348,1.848,.091,.694,.124,deep)
    wood(x,.345,2.434,.076,.687,.108,deep)
    pale(-2.184+side*.294,.524,1.797,.582,.676,.033,side===1?0x677055:0xb49469)
    wood(-2.18+side*.094,.571,1.74,.044,.069,.078,deep)
    bolt(-2.18+side*.096,.572,1.731,.092,.027,.029,0x453122,.075)
    for(let s of [-1,1]){
       bolt(x-side*.089,.516+s*.228,1.769,.201,.031,.021,0x39291c)
       for(let j of [-1,1])peg(x-side*.091+.046*j,.516+s*.228,1.754,.013)
    }
 }
 for(let k=0;k<6;k++)wood(-2.699+k*.198,.963,2.448,.194,1.672,.042,brown())
 for(let h of [.162,.859,1.271,1.708,1.831]){
    const top=h>1.5
    pale(-2.21,h,2.107,top?1.353:1.303,.063,.716,0x8b815b)
    wood(-2.212,h-.026,1.754,1.33,.07,.034,deep)
 }
 // A low settle, a boot rail and two pegs at the door.
 obstruction(2.554,1.829,.441,1.286,.526)
 wood(2.572,.419,1.84,.471,.067,1.234,0x976c3a)
 for(let i of [-1,1]){
    wood(2.573,.219,1.835+i*.46,.347,.381,.051,brown(),.043*i)
    wood(2.874,1.568,1.815+i*.408,.23,.049,.046,deep,0,0,-.178)
 }
 wood(2.913,1.561,1.808,.078,.096,1.36,0xa88358)
 wood(2.575,.233,1.855,.061,.078,1.149,deep)
 // The blanket and the cookpot are drawn separately. Static scraps
 // behind them cast into the room's ordinary bounce map.
 for(let s of [-1,1]){
    for(let j=0;j<6;j++){
       const i=s*(.126+j*.186)
       wood(-2.913,.403,i,.047,.682,.177,pick(rough),.027)
    }
    wood(-2.939,.345,s*.573,.014,.567,1.19,0x4f4034)
    bolt(-2.876,.326,s*.061,.087,.051,.039,0x674931)
 }
 wood(-2.931,.344,1.095,.041,.65,.259,0x735837)
 wood(-2.931,.382,-1.104,.033,.599,.192,0x705543)
 wood(-2.874,.418,-.02,.051,.067,1.961,deep,0,0,.021)
}
function noFloorAbove(){
 const old=seed;seed=190763
 for(let [spec,larger] of [[bareHouse,true],[twoFeet,false]]){
    const p=bareCarpentry(spec,larger)
    beneathRoof(p)
    raisePosts(p)
    leftOnWalls(p)
    openRoof(p)
    stormEnds(p)
    desertedChimney(p)
    if(larger)theOldStairs(p)
    else{
       p.obstruction(-1.797,-1.799,2.034,1.061,.47)
       redFurniture(p)
    }
 }
 seed=old
}

