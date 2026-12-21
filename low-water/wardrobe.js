// Wardrobe is tied to each *person*, including the second appearance of a
// vendor behind a counter. A role (voice) or a figure can have many wearers.
// Colours are thread samples. Differences in value, grime, wear, seams and
// the folds of the original photographed cloth are kept by the fragment pass.
const swatches={
 madder:0xb1442f,indigo:0x374f77,willow:0x687347,wine:0x862e36,
 bark:0x68472e,straw:0xd0a143,flax:0xcdbaa1,petrol:0x356467,sage:0x59836d,
 sky:0x9cb8c1,ink:0x292734,linen:0xe6dbbd,walnut:0x7e6552,fawn:0x977448,
 grey:0x848282,rust:0xa35d3b,clay:0xb4887a,dove:0xafaaa0,plum:0x754156
}
// Top / petticoat or breeches / apron or kerchief / braid / hat.
// Last four are check (negative for striped), ease at the waist, head width, hair silvering.
const clothesByName={
  jasper:'straw bark willow linen round -1 .069 -.022 .169',
  cilla:'sage rust linen wine - 1 .047 .051 .463',
  philip:'petrol fawn linen walnut - 0 -.018 .028 .108',
  phoebe:'madder sage flax plum - -1 -.017 -.026 .069',
  adrian:'sky bark walnut madder round 0 .039 .052 .614',
  davy:'straw walnut petrol clay - -1 -.041 -.037 .012',
  ralph:'rust ink sage straw rough 0 .052 -.062 .537',
  peggy:'petrol bark flax madder - 1 .003 .059 .477',
  toby:'ink bark walnut bark rough 0 .013 -.042 .188',
  sarah:'madder walnut sage ink plait 1 -.034 .019 .21',
  gardenerX:'walnut sage madder bark plait -1 -.05 -.025 .037',
  kindling:'sage bark dove bark round 1 .044 .034 .51',
  bolter:'flax ink sky rust rough 0 .059 .035 .067',
  sheets:'sky ink bark walnut - 1 .054 .038 .348',
  hawser:'straw grey petrol wine raised 0 -.053 -.039 .281',
  kipp:'petrol ink madder walnut plait -1 -.038 .048 .441',
  sol:'bark straw petrol dove rough 1 -.06 -.03 .059',
  lydia:'willow bark madder straw - 1 .04 .055 .095',
  matt:'rust grey indigo bark rough 0 -.038 -.06 .59',
  clem:'indigo flax willow madder plait -1 -.017 .03 .03',
  della:'bark plum linen flax - -1 .03 .06 .54',
  patience:'plum bark linen straw plait -1 .046 .051 .23',
  silas:'willow walnut straw bark rough 0 .071 -.063 .42',
  nan:'rust ink petrol straw - -1 -.051 .057 .081',
  luke:'bark grey dove ink rough 0 .057 -.052 .48',
  otis:'sky walnut sky indigo round 1 -.066 -.039',
  abel:'wine bark walnut bark raised 0 .079 -.041 .29',
  cook:'indigo clay flax dove - -1 -.046 -.039 .22',
  jane:'plum willow sky sky plait 0 .056 .041',
  wood:'ink bark grey wine beaver 0 -.045 .024 .54',
  factor:'indigo grey bark ink round 0 .083 .013 .079',
  jacob:'madder fawn walnut bark straw 0 .047 .029',
  elias:'flax grey straw dove - 1 .119 -.037 .26',
  rover:'rust walnut fawn bark - 0 .064 -.03 .34',
  honey:'indigo willow clay madder - -1 .068 -.027',
  turner:'indigo grey flax ink rough 0 -.042 -.043 .51',
  joel:'indigo fawn sky grey raised 0 -.057 -.033',
  hatty:'willow plum linen rust - 0 .027 -.035 .46',
  witness:'petrol grey bark ink round 0 -.056 .053 .68',
  bowlGuest:'wine fawn walnut ink - 0 .041 .032',
  drover:'rust grey dove ink - -1 .092 .036',
  bess:'wine flax sky plum - -1 -.042 .045',
  martin:'wine walnut linen flax - 0 .113 .046 .29',
  rebecca:'indigo clay dove grey - 0 -.047 .039',
  scudder:'sage grey walnut sage - 0 .063 -.021',
  wim:'petrol grey willow flax - 0 -.067 .044',
  amos:'sage grey willow bark raised 0 -.067 .024 .36',
  win:'plum fawn dove linen - -1 -.081 -.033',
  jemima:'clay petrol bark bark - 0 -.034 .04',
  levi:'grey bark rust linen - 0 -.021 -.061',
  fenn:'flax grey bark ink round 0 .055 -.06 .44',
  hal:'flax fawn indigo bark - 1 .039 .041',
  giles:'flax willow straw rust straw 0 .08 -.036',
  perry:'madder bark grey dove - 0 -.069 -.031',
  hannah:'sage petrol dove madder - -1 .052 .036',
  beth:'plum indigo dove straw plait 0 -.034 -.011',
  price:'bark ink sky grey - 0 -.033 .049',
  abby:'bark indigo flax rust - 0 -.02 .024',
  breadstall:'wine flax linen sage plait -1 .077 -.031 .066',
  roots:'indigo flax plum walnut - -1 -.041 .04',
  marketfish:'indigo fawn ink ink - 0 -.068 .029 .38',
  windfalls:'sage walnut flax wine straw 0 .024 .04',
  reddish:'walnut indigo clay grey - 0 -.051 -.033',
  rushlight:'bark willow flax bark - 0 .02 -.052',
  walk0:'plum fawn linen dove veil 0 .018 -.057',
  walk1:'willow grey plum ink - 0 .041 -.053',
  walk2:'rust indigo willow grey - 0 .017 .037',
  walk3:'willow walnut plum ink - 0 -.026 .039',
  walk4:'indigo bark ink ink - 0 -.058 .046',
  walk5:'grey grey straw wine - 0 .071 -.021',
  walk6:'plum willow sky dove - 0 -.061 .035',
  walk7:'walnut ink flax wine beaver 0 .047 -.034',
  walk8:'rust ink sky sky plait 0 -.082 .042',
  walk9:'willow walnut dove ink veil -1 -.077 .028',
  walk10:'plum walnut bark grey round 0 .039 -.044',
  walk11:'wine flax sky indigo veil 0 -.023 -.042',
  walk12:'wine bark grey ink - 0 .091 .042',
  walk13:'willow fawn grey indigo rough 0 .081 .031 .068',
  walk14:'rust ink fawn indigo raised 0 -.065 .04',
  walk15:'bark sage flax grey - -1 .046 -.023',
  walk16:'plum walnut linen flax rough 0 -.035 .035 .72',
  walk17:'indigo plum dove bark plait 0 .042 -.016',
  walk18:'sage bark flax rust veil 0 .044 .05 .243',
  walk19:'walnut willow dove straw round 0 -.031 -.048 .38',
  walk20:'indigo fawn linen flax plait -1 .04 .021 .16',
  walk21:'rust ink grey dove - 0 -.045 -.037',
  walk22:'grey ink sky indigo rough -1 -.04 .045',
  walk23:'plum grey linen madder veil -1 .08 -.027 .366',
  walk24:'straw indigo bark flax raised 0 .041 -.029',
  walk25:'ink bark sky walnut raised -1 -.05 .041 .143',
  walk26:'madder indigo flax plum plait 0 -.026 .036',
  walk27:'sage grey plum ink - 0 .062 -.035 .223',
  walk28:'bark grey wine sage - 0 .033 .04 .204',
  walk29:'sage dove linen willow - -1 -.074 .023',
  walk30:'clay wine linen plum veil -1 -.048 -.023 .426',
  walk31:'grey rust ink straw rough 0 .044 -.042 .524',
  walk32:'willow ink straw bark round 0 -.058 .033',
  walk33:'wine bark sky rust veil -1 .04 .028',
  stray0:'ink walnut bark plum straw 0 .047 .041',
  stray1:'grey walnut indigo fawn - -1 -.048 .037',
  stray2:'sage rust clay wine veil 0 .031 -.028'
}
const hatLast={
 // Height, front, right, pitch, roll, radius, in body-space. Cap or hair
 // must pass through the hole, even as the wearer turns toward the player.
 carpenter:[.948,-.006,.003,.059,-.041,.068],
 caleb:[.955,.006,.003,.105,.042,.069],will:[.947,-.016,.002,.097,-.028,.068],
 clerk:[.955,0,.003,.056,-.031,.065],smith:[.952,.005,.006,.044,.051,.065],
 walker:[.955,.006,0,.045,.027,.068],cooper:[.952,-.014,.005,.079,.065,.07],
 inn:[.972,-.003,.003,.136,-.073,.075],laundry:[.977,.006,.003,.099,.102,.078],
 seam:[.978,-.016,0,.121,-.062,.071],market:[.976,-.04,.042,.166,.112,.068],
 maggie:[.978,-.02,.007,.085,-.051,.076],judith:[.963,.014,.012,.123,-.049,.065],
 chandler:[.964,-.006,.005,.124,.074,.071],baker:[.976,-.04,.003,.097,.032,.067]
}
const fittedGarments=COSTUMES
const capsOverDress=new Set(['inn','laundry','seam','market','maggie','judith','chandler','baker'])
function clothWeights(geometry,name){
 if(geometry.attributes.dyeWeight)return
 const buf=atob(fittedGarments[name][0])
 if(buf.length!==geometry.attributes.position.count)throw Error('Unfitted wardrobe '+name)
 const data=new Uint8Array(buf.length*4)
 for(let i=0;i<buf.length;i++){
   let c=buf.charCodeAt(i)
   data[i*4]=85*(c&3);data[i*4+1]=85*(c>>2&3)
   data[i*4+2]=85*(c>>4&3);data[i*4+3]=85*(c>>6&3)
 }
 geometry.setAttribute('dyeWeight',new T.BufferAttribute(data,4,true))
}
// The unpainted wool behind the wrist is a similar reddish brown to
// a hand. Separate the parts on the standing mesh before anyone lifts
// a basket. Otherwise a patch of the old skirt appears under each arm.
function underThePalm(g,name){
 if(!['judith','shepherd','kitty'].includes(name))return
 clothWeights(g,name)
 const {cuffWeight:hand,dyeWeight:cloth,position:p}=g.attributes
 const bottom=name==='shepherd'?.531:name==='judith'?.568:.495
 for(let i=0;i<p.count;i++){
    const y=p.getY(i)
    if(y<.32||y>bottom||abs(p.getZ(i))<.083||hand.getX(i)>.03)continue
    if(cloth.getY(i)+cloth.getZ(i)>.99)continue
    // Restore the edge of the apron, where it wraps over the wool.
    const linen=p.getX(i)>0&&abs(p.getZ(i))<.143
    cloth.setXYZW(i,0,linen?0:1,linen?1:0,0)
 }
}
function streetDress(model,who){
 const spec=clothesByName[who]
 if(!spec||!fittedGarments[model])return
 const [top,lower,cover,trim,brim,stripe,waist,face,age='0']=spec.split(' ')
 const dyes=[top,lower,cover,trim].map(id=>new T.Color(swatches[id]))
 return {dyes,top,brim,trim,stripe:+stripe,waist:+waist,face:+face,age:+age}
}

// Build a headpiece as one double-sided surface. Each strip has its own
// colour, grain and bias. This keeps the curled selvage, band, fastening and
// back of the bow visible from underneath without a draw call for each piece.
const millinery=new Map()
function fitHat(group,name,opts){
 const {brim,trim,dyes,face}=opts.attire
 if(!hatLast[name]||brim==='-'||opts.resting||opts.seat)return
 const [h,front,side,pitch,roll,rad]=hatLast[name]
 const dress=capsOverDress.has(name)
 const key=brim+trim+dress+rad
 const style=millinery.get(key)||makeHat()
 const hat=mesh(style.geometry,style.material,group)
 hat.scale.set(opts.h*(1+.74*face),opts.h,opts.h)
 hat.userData.block={h,front,side,pitch,roll}
 hat.position.set(-opts.h*side,h*opts.h,opts.h*front)
 hat.rotation.set(pitch,0,roll,'YXZ')
 hat.receiveShadow=true
 if(opts.room)hat.castShadow=true
 else if(!opts.privateCast)silhouette(hat,'worn-hat')
 return hat
 function makeHat(){
   const silk=brim==='veil',braid=brim==='straw'||brim==='plait',rough=brim==='rough'
   const raised=brim==='raised',cocked=brim==='beaver',rolled=raised||cocked
   const width=dress?(silk?.139:.154):cocked?.142:raised?.141:braid?.141:rough?.114:.133
   const rise=dress?.035:cocked?.072:braid?.071:raised?.066:rough?.064:.068
   const body=new T.Color(silk?0x5b5554:braid?(dress?0xd0ab67:0xb99053):rough?0x77614c:cocked?0x292527:raised?0x483b32:0x403836)
   const edge=dyes[3].clone().multiplyScalar(cocked?.7:dress?.89:.53)
   const ribbon=dyes[3].clone().multiplyScalar(dress?.95:.61)
   const pos=[],colour=[],tri=[],st=[]
   const p=(a,y,r,gain=1)=>[-sin(a)*r*gain,y,cos(a)*r]
   function fabric(count,rows,piece){
     const off=pos.length/3
     for(let j=0;j<=rows;j++)for(let i=0;i<=count;i++){
       const [v,c,k,u,w]=piece(i/count,j/rows,i,j)
       pos.push(...v);colour.push(c.r*k,c.g*k,c.b*k)
       st.push(u||0,w||0)
       const b=off+i+j*(count+1)
       if(i<count&&j<rows)tri.push(b,b+1,b+count+2,b,b+count+2,b+count+1)
     }
   }
   const stops=[0,.06,.26,.5,.67,.768,.88,.946,.97,.99,1,.996,.965,.949]
   fabric(44,stops.length-1,(u,t,i,j)=>{
     let w=stops[j],a=2*PI*u
     const wrap=cocked?.5+.5*cos(3*a+.36):raised?.53+.47*cos(a+1.55):0
     const turn=smooth((w-.26)/.74)*wrap
     const curl=.0033*smooth((w-.765)*4)+.0032*sin(3*a+1.2)*w+.0018*sin(5*a-.76)*w+.0013*sin(8*a)*w
     const lift=turn*(cocked?.058:.056)+w*(dress?.012*cos(a-.88)-.009:rough?-.014:rolled?.002:-.004-.011*cos(2*a-.5)-.0037*cos(a))+curl
     const z=lift+(j>=11?.0007:0)-(j>=12?.003:0)-.004*sin(a+.115)*w
     const r=(rad-.013)+(width-rad+.013)*w-(rolled?.028*turn:0)
     return [p(a,z,r,.977),j>=8?edge:body, (.59+.37*w+.074*sin(3*a)+.049*cos(7*a))*(j<9||j>11?1:1.28),u*16,r*19]
   })
   const crown=!dress?[[.978,-.007],[.986,0],[1,.009],[.978,rise*.381],[.95,rise*.572],[.865,rise*.723],[.722,rise*.862],[.54,rise*.939],[.33,rise*.981],[.162,rise],[.003,rise]]:[[.988,-.002],[1.002,.003],[1,.014],[.978,rise*.69],[.952,rise*.918],[.92,rise*.989],[.821,rise],[.671,rise*.939],[.31,rise*.945],[.013,rise*.98]]
   fabric(40,crown.length-1,(u,t,i,j)=>{
     const [r,y]=crown[j],a=u*2*PI
     const dip=t*r*(.0038*sin(a*2+1.87)+.0034*sin(a*6+.67)-.003*cos(a-.382))
     return [p(a,y+dip,rad*r*(1+.009*cos(9*a)-.017*sin(a*3)*t),.976),body,.72+.34*t+.07*r*sin(a*5),u*11,(y+rad*(1-r))*21]
   })
   const bandTop=dress?.024:braid?.018:.015
   fabric(40,5,(u,t,i,j)=>{
     const a=u*2*PI,r=rad*(1.034-.034*t*(dress?1:.36)+.009*cos(9*a)-.006*sin(a*3))
     return [p(a,.002+t*bandTop+.0011*cos(a*2),r,.979),ribbon,.68+.39*sin(.38+2.6*t),u*10,t]
   })
   if(dress||cocked){
     const angle=dress?-.961:-1.322
     const tack=p(angle,.011,rad+.002,.989)
     const into=(x,y,z)=>[tack[0]+x*cos(angle)-z*sin(angle),tack[1]+y,tack[2]+x*sin(angle)+z*cos(angle)]
     for(let dir of [-1,1]){
       fabric(10,3,(u,t)=>{
         const phase=u*PI*2
         const x=dir*(.014-.014*cos(phase)),y=.007*sin(phase)+.017*(t-.5)*(.66-.41*cos(phase))+(dir===1?1:-1)*abs(x)*.32
         return [into(x,y,.005+.006*sin(phase)),ribbon,.85+.26*sin(phase),u,t]
       })
       if(dress)fabric(8,2,(u,t)=>{
         const x=dir*(.014*(t-.5)+.031*u)
         return [into(x,.005-.0155*u+.002*cos(3*PI*u),.004+.047*u),ribbon,.85+.2*sin(3*PI*u),u,t]
       })
     }
     fabric(10,5,(u,t)=>[into(.006*sin(2*PI*u)*sin(PI*t),.006*cos(PI*t),.008+.006*cos(2*PI*u)*sin(PI*t)),new T.Color(cocked?0xdeb162:0xceb888),1,u,t])
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
   g.setIndex(tri);g.computeVertexNormals()
   const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.921})
   mat.customProgramCacheKey=()=>braid?'plaited-straw':'milled-felt'
   mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec2 hatP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hatP=uv;')
     s.fragmentShader='varying vec2 hatP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float cord=hatP.y*77.;
       float weave=(hatP.x*20.+.91*sin(cord));
       float fall=1.-smoothstep(1.8,4.3,fwidth(cord)+fwidth(weave));
       diffuseColor.rgb*=(1.+(${braid?'.165':'.046'}*sin(cord)+.121*sin(weave))*fall);
       vec2 mottled=hatP*vec2(17.5,66.1);
       vec2 df=fwidth(mottled);
       float grain=fract(52.982*fract(dot(floor(mottled),vec2(.06711056,.00583715))))-.5;
       diffuseColor.rgb*=1.+.294*grain*(1.-smoothstep(.241,1.4,max(df.x,df.y)));
     `)
   }
   const record={geometry:g,material:mat}
   millinery.set(key,record);return record
 }
}

// The dyer works on the original position, before a fist rises or a skirt
// swings. Cuffs, fingers, the white shift, stockings and neck stay uncoloured.
// Derivative based filtering stops fine checks flickering as a wearer recedes.
function dyeClothes(s,name,opts){
 const {dyes,stripe,waist,face,age}=opts.attire
 const light=fittedGarments[name][1]
 s.uniforms.threadF={value:dyes}
 s.uniforms.sourceLightF={value:new T.Vector4(...light)}
 s.uniforms.patternF={value:capsOverDress.has(name)||name==='shepherd'||name==='dyer'?1:0}
 s.uniforms.outfitF={value:new T.Vector4(stripe,waist,face,age)}
 const vHead='varying vec3 tailorP;varying vec4 regionsP;uniform vec4 outfitF;\n'
 s.vertexShader='attribute vec4 dyeWeight;\n'+vHead+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    regionsP=dyeWeight;tailorP=position;
    float fitTorso=smoothstep(.21,.521,tailorP.y)*(1.-smoothstep(.698,.841,tailorP.y));
    fitTorso*=1.-smoothstep(.085,.147,abs(position.z));
    float fitHead=smoothstep(.806,.882,tailorP.y)*(1.-smoothstep(.925,.96,tailorP.y));
    transformed.x*=1.+fitTorso*outfitF.y-.56*outfitF.z*fitHead;
    transformed.z*=1.+fitTorso*outfitF.y+outfitF.z*fitHead;
 `)
 s.fragmentShader=vHead+'uniform vec3 threadF[4];uniform vec4 sourceLightF;uniform float patternF;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  {
    vec3 raw=diffuseColor.rgb;
    float h=tailorP.y, x=tailorP.x;
    float hi=max(max(raw.r,raw.b),raw.g);
    float y=dot(raw,vec3(.29,.57,.14));
    // Interpolation immediately outside a seam pixel can undershoot zero.
    // A negative fabric weight makes the fractional power below undefined,
    // even when it would contribute almost no colour to the white shirt.
    vec4 cloth=clamp(regionsP,0.,1.);
    float mark=mix(cloth.x,cloth.z,patternF);
    vec2 nap=vec2(tailorP.z+.421*tailorP.x,h+.137*x);
    nap.x+=.0017*sin(nap.y*86.+12.3*nap.x);
    nap.y+=.0019*sin(nap.x*39.+1.318);
    vec2 twine=nap*(patternF==1.?346.:516.);
    vec2 edges=vec2(1.)-smoothstep(vec2(1.08),vec2(3.461),fwidth(twine));
    vec2 repeatA=(.39+.405*sin(twine)-.202*cos(2.*twine))*(edges*.94);
    float checkLine=repeatA.x+step(.5,outfitF.x)*repeatA.y;
    vec3 baseTint=threadF[0]*cloth.x+threadF[1]*cloth.y+threadF[2]*cloth.z+threadF[3]*cloth.w;
    float sum=dot(cloth,vec4(1.));
    float ref=dot(cloth,sourceLightF)/max(.001,sum);
    float printMark=clamp(.737*checkLine*abs(outfitF.x)*mark,0.,.921);
    vec3 dye=mix(baseTint/max(.01,sum),threadF[3],printMark);
    float ratio=(y+.003)/(ref+.003);
    float fold=pow(clamp(ratio,.0001,4.),.775);
    vec3 finish=dye*(.672*fold)+vec3(.09*y);
    raw=mix(raw,finish,.93*min(1.,sum));
    float hair=smoothstep(.934,.962,h)*(1.-smoothstep(.03,.12,hi));
    hair=max(hair,smoothstep(.805,.898,h)*(1.-smoothstep(.029,.077,hi))*(1.-smoothstep(-.025,-.016,x)));
    raw=mix(raw,vec3(.128+1.44*y,.106+1.36*y,.087+1.27*y),outfitF.w*hair);
    diffuseColor.rgb=raw;
  }
 `)
}
