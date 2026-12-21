// Graveyard sheet, Christ Church parish inventory (Dec. 2016, rev.).
// Numbers are the recorded photo IDs. The forms, carving, orientation,
// placement and surrounding vegetation are conjectural. Preserve uncertainty
// in names by using initials. This is not a task or a collectible.
const stonesAtChurch=[
 // id, position, width, height, initials, lines, form
 [426,53.42,92.68,.446,.688,'C H',['Catherine','Harrison','7 Oct. 1754','2 years 7 months'],0],
 [429,55.68,92.19,.441,.648,'S D',['Susanah','Dennis','3 Nov. 1763','2 years'],1],
 [22,79.62,92.38,.823,1.242,'A R',['Dr. Alexander','ROSS','30 Nov. 1775'],2],
 [23,79.62,94.64,.809,1.232,'P M',['Paul Miller','Esquire','9 Nov. 1771'],1],
 [215,54.23,75.17,.732,1.132,'J D',['John Downey','19 March','1768'],2],
 [118,83.67,77.84,.608,.96,'T D',['6 October','1766'],1],
 [81,70.25,100.311,.736,1.16,'G G',['12 July','1763'],2],
 [82,70.25,101.24,.661,1.011,'R G',['12 March','1764'],0],
 [56,66.9,100.49,.576,.91,'D M',['Deborah','Mulferd','August 1759'],1]
]
function layOutMarkers(){
 for(const [,u,v,w,h] of stonesAtChurch){
    wall(u,v,w+.008,.141,h)
 }
}
function cartouche(g,w,h,initial,lines,style){
 g.fillStyle='#ece8e2';g.fillRect(0,0,w,h)
 function stroke(themes,callback){
   for(let [tone,dy,dx]of themes){
      g.save()
      g.translate(dx,dy);g.strokeStyle=g.fillStyle=tone
      callback();g.restore()
   }
 }
 g.translate(w/2,0)
 g.textAlign='center';g.textBaseline='middle'
 const edge=[['#fffff8',3,.51],['#766150',0,0]]
 stroke(edge,()=>{
   g.lineWidth=2.8
   g.beginPath();g.moveTo(-203,548);g.lineTo(-203,192)
   g.bezierCurveTo(-202,172,-164,192,-138,119)
   g.bezierCurveTo(-107,19,105,19,138,119)
   g.bezierCurveTo(164,192,202,172,203,192)
   g.lineTo(203,548);g.stroke()
   for(let k of [-1,1]){
     g.save();g.scale(k,1)
     for(let i=0;i<3;i++){
       g.lineWidth=2.6
       g.beginPath()
       g.moveTo(192,205+i*31)
       g.quadraticCurveTo(141,204+i*31,188,245+i*31)
       g.bezierCurveTo(187,212+i*31,153,215+i*31,158,242+i*31)
       g.stroke()
     }
     g.beginPath()
     g.moveTo(37,581);g.bezierCurveTo(201,554,139,618,114,592);g.stroke()
     g.restore()
   }
   if(style===0){
      g.beginPath();g.arc(0,174,69,.05,tau);g.stroke()
      for(let i=0;i<14;i++){
        let a=i/14*tau
        g.beginPath();g.ellipse(cos(a)*91,sin(a)*91+174,14,5,a,0,tau);g.stroke()
      }
   }
   if(style===2){
     g.beginPath()
     g.moveTo(-64,205);g.quadraticCurveTo(-93,133,-124,140)
     g.bezierCurveTo(-143,128,-135,263,0,234)
     g.bezierCurveTo(135,263,143,128,124,140)
     g.quadraticCurveTo(93,133,64,205);g.stroke()
     g.beginPath();g.arc(0,178,77,0,PI,true);g.stroke()
   }else if(style===1){
     g.beginPath();g.ellipse(0,169,88,68,0,0,tau);g.stroke()
     for(let k=0;k<26;k++){
       let a=k*tau/26
       g.beginPath();g.moveTo(cos(a)*94,169+sin(a)*76)
       g.lineTo(cos(a)*(k%2?114:129),169+sin(a)*(k%2?86:102));g.stroke()
     }
   }
   g.font='bold 52px Georgia,serif';g.fillText(initial,0,175,116)
   let pitch=lines.length===4?66:71
   for(let [i,text]of lines.entries()){
      g.font=(i===1&&lines.length===4?'bold ':'')+(i<2?54:42)+'px Georgia,serif'
      g.fillText(text,0,331+pitch*i,371)
   }
 })
}
function graveProfile(variant){
 const s=new T.Shape()
 s.moveTo(-.499,-.16);s.lineTo(-.5,.755)
 if(variant!==2){
    s.bezierCurveTo(-.49,.882,-.421,.752,-.344,.858)
    s.bezierCurveTo(-.211,1.055,.19,1.043,.343,.86)
    s.bezierCurveTo(.421,.761,.494,.881,.5,.756)
 }else{
    s.lineTo(-.411,.756)
    s.bezierCurveTo(-.317,1.072,.307,1.083,.41,.757)
    s.lineTo(.499,.756)
 }
 s.lineTo(.497,-.16);s.closePath()
 const geo=new T.ExtrudeGeometry(s,{depth:.113,curveSegments:21,bevelThickness:.006,bevelSize:.011,bevelSegments:3})
 geo.clearGroups()
 const p=geo.attributes.position,uv=geo.attributes.uv
 // A gentle taper and pitting around the edge, fresh work under the arch.
 for(let i=0;i<p.count;i++){
    let x=p.getX(i),h=p.getY(i),z=p.getZ(i)
    let u=x+.006*cos(76*h+64*x)+.005*cos(h*28)
    let f=.002*cos(h*54+u*23)+.0015*cos(u*55+h*142)
    uv.setXY(i,.5+x,clamp(h))
    p.setXYZ(i,u,h+f,z-.056+f*.61)
 }
 geo.computeVertexNormals()
 return geo
}
function finishChurchyard(){
 const profiles=[0,1,2].map(graveProfile)
 for(const [i,[id,u,v,w,h,letters,lines,key]]of stonesAtChurch.entries()){
    const mount=groupAt(S,u,height(u,v),v)
    mount.rotation.set(sin(i*313.6)*.057,i===4||i===5?PI+.079:.076+.077*cos(4.16*i),sin(3.04*i+1)*.042,'YXZ')
    const carving=painted((g,width,height)=>cartouche(g,width,height,letters,lines,key),468,708)
    carving.anisotropy=6
    const mat=new T.MeshStandardMaterial({map:carving,bumpMap:carving,bumpScale:.0024,roughness:.882,color:[0xbe9282,0xcd9e87,0x906451,0xaa7b69][i%4]})
    mat.onBeforeCompile=s=>{
       s.uniforms.grainStone={value:texture('rock_face_03Diffuse')}
       s.vertexShader='varying vec3 fineChisel;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fineChisel=position;')
       s.fragmentShader='varying vec3 fineChisel;uniform sampler2D grainStone;\n'+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         float grit=texture2D(grainStone,fineChisel.xy*1.37).g;
         float r=texture2D(grainStone,fineChisel.yx*vec2(.91,.33)).r;
         if(fineChisel.z<.056)diffuseColor.rgb=mix(.963*diffuseColor.rgb,diffuse, .62);
         vec2 p=fineChisel.xy;
         float grit2=texture2D(grainStone,p*.411+vec2(.499,.22)).b;
         float ridge=texture2D(grainStone,p*vec2(.514,1.81)-.212).r;
         diffuseColor.rgb*=.542+.463*smoothstep(.02,.253,grit)+.633*r+.97*grit2;
         float age=smoothstep(.036,.218,ridge)*smoothstep(.046,.133,grit2)+.162*exp(-fineChisel.y*.51);
         diffuseColor.rgb*=mix(vec3(.897,.765,.623),vec3(.931,.963,1.16),age);
         diffuseColor.rgb*=.85+.384*smoothstep(.03,.357,texture2D(grainStone,p*3.24).r);
         diffuseColor.rgb*=.52+.48*smoothstep(-.17,.455,fineChisel.y+grit*.31);
       `)
    }
    bit(mount,profiles[key],mat,0,0,0,w,h,w*1.124)
    softSpot(mount,0,.01,w*1.878,.536,.018,.571)
    sceneryTiles.push({o:mount,u,v,r:98})
 }
}
