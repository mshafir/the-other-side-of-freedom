// A common horizon for terrain, water and sky. Use a soft solar disk with a
// sunward lobe on clouds. The finer wave bands fade before they alias at distance.
const skyColour={value:new T.Color(0xe6d3b8)},weatherClock={value:0}
const solarAxis={value:new V(-.52,.56,-1).normalize()},atSea={value:0}
// Capillary waves left by individual drops. World coordinates keep
// them in place even when the camera or a boat is moving.
const showerRings=`
  uniform vec4 squall;
  vec2 smallRings(vec2 p,float speed){
      vec2 tile=floor(p);
      vec3 q=fract(tile.xyx*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      vec3 seed=fract((q.xxy+q.yzz)*q.zyx);
      float age=fract(squall.w*speed+seed.z*4.);
      vec2 d=fract(p)-mix(vec2(.34),vec2(.66),seed.xy);
      float r=length(d);
      float spin=age*.354-r;
      float wave=sin(spin*83.)*smoothstep(-.026,.013,spin)*(1.-smoothstep(.018,.156,spin));
      return wave*d/(r+.017)*(1.-age)*step(seed.z*.88,squall.y);
  }`
const cloudFragment=`
uniform float n,elapsed,atSea;
uniform vec4 squall;
uniform vec4 airMass;
uniform vec3 solar;
uniform vec3 atmosphereColor;
varying vec3 d;
float h(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+1.),u.x),u.y);}
float flock(vec2 p){
 mat2 turn=mat2(1.697,-1.176,1.176,1.697);
 float a=0.,w=.51;
 for(int i=0;i<6;i++){a+=w*noise(p);w*=.5;p=turn*p+vec2(113.5,32.45);}
 return a;
}
void main(){
 vec3 v=normalize(d);
 vec3 sun=solar;
 float b=length(v-sun);
 float alt=max(v.y,0.);
 vec3 c=mix(mix(vec3(1.12,.79,.45),vec3(.123,.344,.645),smoothstep(.0,.68,alt)),mix(vec3(.059,.107,.188),vec3(.004,.013,.042),smoothstep(0.,.58,alt)),n);
 float dusk=smoothstep(.14,.365,n)*atSea;
 if(atSea>.5){
   vec3 lightBlue=mix(vec3(.87,.76,.582),vec3(.073,.263,.489),smoothstep(.015,.51,alt));
   vec3 evening=mix(vec3(1.144,.484,.203),vec3(.065,.145,.301),smoothstep(.016,.514,alt));
   c=mix(lightBlue,evening,dusk);
   c=mix(c,c*vec3(.68,.862,1.08),smoothstep(.46,1.62,b));
 }
 if(atSea<.5){
   float up=smoothstep(.024,.47,alt);
   vec3 clear=mix(vec3(.756,.842,.95),vec3(.067,.245,.538),up);
   clear*=.856+.263*exp(-1.67*b);
   vec3 golden=mix(vec3(1.246,.467,.213),vec3(.063,.131,.277),smoothstep(.011,.476,alt));
   golden*=.758+.552*exp(-2.28*b);
   c=mix(c,clear,airMass.y);
   c=mix(c,golden,airMass.x);
 }
 if(n>.57&&v.y>.015){
   vec2 uv=v.xz/(v.y+1.)*377.;
   float k=h(floor(uv)),disc=length(fract(uv)-.5);
   float a=smoothstep(.987,1.,k)*(1.-smoothstep(.025,.235,disc));
   c+=a*mix(vec3(.63,.75,1.),vec3(.95,.9,.72),k)*.83*smoothstep(.57,1.,n);
 }
 if(alt>.003){
   vec2 p=v.xz/max(.045,alt+.046)*vec2(1.43,1.97)+vec2(elapsed*.0041,elapsed*.00186)+vec2(47.,133.);
   float f=flock(p);
   float cloud=smoothstep(.419-.021*atSea,.762,f)*(1.-smoothstep(.6,2.,b)*.28);
   if(atSea>.5){
      vec2 coast=v.xz/(alt+.017)*.672+vec2(-.002,.012)*elapsed+12.937;
      float lace=flock(coast*vec2(1.63,.72));
      float rim=flock(coast*vec2(.217,.79)+5.2);
      cloud=max(cloud,smoothstep(.384,.648,.616*lace+.384*rim)*.807);
      f=mix(f,lace,.571);
   }
   cloud*=1.-.162*airMass.y;
   vec3 cLight=mix(mix(vec3(.86,.829,.784),vec3(1.73,1.325,.862),exp(-b*3.34)),vec3(.076,.11,.174),n);
   cLight*=1.-.43*smoothstep(.54,.76,f);
   cLight=mix(cLight,mix(vec3(1.31,.731,.418),vec3(.179,.186,.232),smoothstep(.424,.724,f)),dusk);
   cLight=mix(cLight,vec3(1.46,.743,.321)*(.57+exp(-3.67*b))*(1.-smoothstep(.31,.791,f)*.89),airMass.x);
   cLight=mix(cLight,vec3(1.16,1.19,1.249)*(.51+exp(-3.41*b))*(1.-.423*smoothstep(.396,.87,f)),airMass.y);
   c=mix(c,cLight,cloud*smoothstep(.01,.16-atSea*.094,alt));
   if(squall.x>0.){
      float deck=flock(p*vec2(.68,.831)-vec2(.013,-.008)*elapsed);
      float mass=smoothstep(.064,.862,.44*f+.56*deck);
      float rain=clamp(squall.x*1.425-.337+.488*mass,0.,1.);
      vec3 lead=mix(vec3(.581,.628,.68),vec3(.082,.119,.167),mass)*(.882+.408*exp(-3.49*b));
      lead+=vec3(.077,.074,.051)*(1.-mass)*(.6+1.479*(1.-smoothstep(.05,.49,b)));
      c=mix(c,lead,rain*smoothstep(.0,.093,alt));
   }
   vec3 beam=mix(vec3(1.22,.72,.27),vec3(.26,.51,.78),n*(1.-.86*atSea));
   c+=beam*pow(1.-squall.x,3.)*((.101-.035*atSea)/(b+.037)+(4.83+17.*atSea)*(1.-smoothstep(.015,.019,b)))*(1.-cloud*.86);
   c+=vec3(2.21,.926,.293)*(1.-squall.x)*(dusk+airMass.x)*exp(-7.081*b)*(1.-.74*cloud);
 }
 c=mix(atmosphereColor,c,smoothstep(-.012+.054*squall.x,.15-.083*atSea+.181*squall.x,v.y));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
const reflectingWater=showerRings+`
varying vec3 p;
varying vec2 swellSlope;
varying float crest;
uniform vec4 whaleboat,riverWake,secondWake;
uniform sampler2D reflection,riverBed,oysterMap;
uniform vec4 pulse[9],lampStreak[2];
uniform mat4 mirrorView;
uniform float mirrorReady;
uniform float t,n,fogFalloff,ocean;
uniform vec3 solar;
uniform vec3 atmosphereColor;
float bubbleHash(vec2 st){
  vec3 x=fract(vec3(st.xyx)*vec3(.1031,.0973,.103));
  x+=dot(x,x.yzx+33.33);
  return fract((x.x+x.y)*x.z);
}
float lace(vec2 uv){
  vec2 i=floor(uv),w=fract(uv);
  w=w*w*(3.-2.*w);
  return mix(mix(bubbleHash(i),bubbleHash(i+vec2(1.,0.)),w.x),
             mix(bubbleHash(i+vec2(0.,1.)),bubbleHash(i+1.),w.x),w.y);
}
// Angular spread in small waves prevents parallel tracks of highlights.
// Fade the steepest crests as their frequency exceeds a pixel.
vec2 capillary(vec2 st,float age,float size){
   vec2 v=st;
   vec2 wind=vec2(.37,.86);
   v+=vec2(sin(st.y*.776+age*.337)+.316*sin(st.x*1.143-age*.617),
           cos(st.x*.919+age*.462)+.492*sin(st.y*.871-age*.721))*.211;
   vec2 a=vec2(0.);
   float rough=.0495;
   float w=2.69,osc=2.06;
   for(int i=0;i<9;i++){
      float a1=dot(wind,v)*w+age*osc;
      float a2=dot(vec2(wind.y,-wind.x),v)*w*.713-age*osc*.613;
      float phase=a1+.828*sin(a2);
      float gradient=cos(phase)*(1.+.32*sin(phase));
      float fade=1.-smoothstep(.74,3.,w*size);
      a+=rough*fade*gradient*wind;
      rough*=.937;
      v+=wind*(rough*.22*sin(phase));
      wind=mat2(.279,-.960,.960,.279)*wind;
      w*=1.5811;osc*=1.248;
   }
   return a;
}
float trail(vec2 q,float span,float length,float velocity){
   float behind=smoothstep(-2.,2.7,q.y)*velocity;
   float wake=abs(q.x)-span-max(0.,q.y-1.)*.208;
   float edge=mix(.117,.644,smoothstep(-2.,8.,q.y));
   float line=exp(-abs(wake)/edge);
   float width=1.-smoothstep(-1.,.1,wake);
   return (line+.227*width*behind)*(1.-smoothstep(.43*length,length,q.y))*
          smoothstep(-4.52,-2.5,q.y)*velocity;
}
// Converging bow wave and two arms from the quarters. Shorten the wake as
// rowing speed falls. Use broken aerated water instead of a painted V.
vec3 keelWash(vec2 st,vec4 moving,float beam,float l){
   vec2 d=st-moving.xy;
   if(moving.w<.022||dot(d,d)>784.)return vec3(0.);
   float c=cos(moving.z),s=sin(moving.z);
   vec2 q=mat2(c,s,-s,c)*d;
   float behind=q.y+l*.824;
   float speed=moving.w;
   if(behind<-.494||behind>21.*speed+2.*l)return vec3(0.);
   float w=abs(q.x)-beam*smoothstep(-.788,.632*l,behind);
   float wing=w-.231*max(behind-.684*l,0.);
   float path=1.-smoothstep(1.2*l,2.*l+16.*speed,behind);
   float border=.134+.031*max(0.,behind);
   float turbulent=max(0.,behind-l);
   float contact=exp(-abs(wing)/border);
   float inner=exp(-abs(w)*.768)*smoothstep(0.,5.,turbulent);
   float reach=smoothstep(-.494,.373,behind)*path*speed;
   float ridge=exp(-abs(wing-.84)*.872);
   if(reach*(ridge+contact+inner)<.015)return vec3(0.);
   vec2 uv=st+vec2(-.277,.061)*t;
   float swirl=lace(uv*1.81);
   float tear=lace(uv*8.19+swirl);
   float fine=lace(uv*28.41+tear);
   float front=(wing+.159*swirl)*9.48;
   float hill=(.123*sin(front)+.036*cos(front*2.414-swirl))*ridge;
   float froth=.52*tear+.306*fine+.174*swirl;
   float bubble=smoothstep(.399,.77,froth)*(contact+.25*inner);
   vec2 partial=vec2(sign(q.x)*hill,-.252*hill)+bubble*sin(38.*vec2(swirl,tear))*.19;
   return reach*vec3(mat2(c,-s,s,c)*partial,bubble);
}
void main(){
 vec3 v=normalize(cameraPosition-p);
 float dist=length(cameraPosition-p);
 float haze=1.-exp(-pow(dist*fogFalloff,2.));
 vec2 st=p.xz+ocean*vec2(1330.,74.);
 float pixel=max(length(dFdx(st)),length(dFdy(st)));
 vec2 chop=capillary(st,t,pixel);
 vec2 field=swellSlope+chop*(.858+.209*ocean);
 float a=field.y,b=field.x;
 float white=0.;
 if(ocean>.5&&dist<140.){
    float c=cos(whaleboat.z),s=sin(whaleboat.z);
    vec2 hull=mat2(c,s,-s,c)*(st-whaleboat.xy);
    float run=trail(st,1.69,27.,.716)+trail(hull,.942,33.,whaleboat.w);
    float breakage=smoothstep(.116,.202,crest+.043*chop.y)*.481;
    if(run+breakage>.001){
       vec2 uv=st-vec2(.109,.668)*t;
       float filigree=.391*lace(uv*2.9)+.372*lace(uv*9.)+.236*lace(uv*24.);
       white=smoothstep(.52,.94,filigree+.421*run+breakage);
       b+=run*.191*sin(filigree*32.);
       a+=run*.091*cos(filigree*31.);
    }
 }
 if(ocean<.5&&dist<80.){
    vec3 stream=keelWash(st,riverWake,.835,2.796)+keelWash(st,secondWake,1.231,4.83);
    b+=stream.x;a+=stream.y;
    white=stream.z*.761;
 }
 // Broken water clings to the upstream face of each rise. Foam forms,
 // fans out and dissolves downstream while the shoal stays put.
 float shelly=0.;
 float churning=0.;
 // The ends of the beds break the tide. The narrow, fast threads
 // between them run the same way, at the speed of a drifting boat.
 if(ocean<.5&&dist<87.&&st.x>1032.&&st.x<1224.&&st.y> -64.&&st.y<128.){
    vec2 uv=(st-vec2(1032.,-64.))/192.;
    vec3 o=texture2D(oysterMap,uv).rgb;
    float flow=.163+o.g*1.069;
    float show=(1.-smoothstep(46.,87.,dist))*smoothstep(-55.,-36.,st.y)*(1.-smoothstep(99.,121.,st.y));
    float reach=max(o.r,.18+.74*o.g)*show;
    if(reach>.024){
       vec2 run=vec2(st.x-flow*t+floor(t/17.)*17.*flow,st.y);
       // Let the next set cross-fade before local advection stretches it.
       float k=fract(t/17.);
       vec2 runB=st-vec2(flow*17.*(fract(k+.5)),0.);
       float fade=smoothstep(.013,.182,k)*(1.-smoothstep(.71,.99,k));
       vec2 scale=vec2(.79,3.657);
       float tangle=lace(st*.717+.091*t);
       float setA=lace(run*scale+vec2(.428*tangle,.961*tangle));
       float setB=lace(runB*scale+vec2(.428*tangle,.961*tangle));
       float line=mix(setB,setA,fade);
       float rib=lace(st*vec2(4.17,19.52)+vec2(-2.*t,.15*t));
       float comb=lace(2.661*st-vec2(t*.521,.0));
       float wind=lace(10.417*st-vec2(t*3.484,t*.338));
       float skip=smoothstep(.621,.855,line*.677+rib*.214+wind*.124);
       float crest=smoothstep(.283,.796,rib*.296+comb*.488+wind*.364);
       white+=show*(o.r*(.516+1.104*o.b)*crest+skip*(.517+o.g*.624));
       a+=show*(.342*o.r*crest+.117*skip)*(tangle-.5);
       b+=show*o.r*.063*sin(rib*38.);
       churning=o.r*show;
    }
 }
 float brokenRidge=0.,coarseLight=0.;
 if(ocean<.5&&dist<102.&&st.x> -166.&&st.x<42.&&st.y> -112.&&st.y<2.){
    vec2 ab=(st+vec2(177.,114.))/vec2(230.,118.);
    vec4 bed=texture2D(riverBed,ab);
    float deep=p.y-(bed.r*2.87-2.41);
    float lively=bed.g*(1.-smoothstep(.481,.95,deep))+bed.b*(1.-smoothstep(.832,1.253,deep));
    float reach=max(lively,bed.a)*(1.-smoothstep(32.,71.,dist));
    // Looking along the ford from high ground, the small waves have
    // disappeared below a pixel but the change of surface hasn't. A dark
    // band on the leading edge and rows of moving flecks follow the same
    // contours as the sounding pole. Fade altogether from the low bank.
    if(bed.b>.01&&dist>32.&&v.y>.032){
       float brow=smoothstep(32.,61.,dist)*(1.-smoothstep(69.,94.,dist));
       float depth=(1.-smoothstep(.798,1.193,deep))*bed.b;
       brokenRidge=depth*brow*smoothstep(.032,.079,v.y);
       float longRows=lace(vec2(st.x*.917-.287*t,st.y*1.46));
       float drift=lace(st*vec2(1.634,2.327)-vec2(.663*t,.033*t)+.376*longRows);
       float rib=sin(dot(st,vec2(2.43,5.707))-1.612*t+2.932*longRows);
       float raking=smoothstep(.522,.789,.486*longRows+.448*drift+rib*.117+.11);
       coarseLight=raking*(1.-.714*smoothstep(.143,1.1,pixel));
       brokenRidge*=.457+.701*lace(st*.634+longRows*.237);
    }
    if(reach>.002){
       // The water flows to the right when you face the opposite shore.
       // Move each band at a constant velocity. Bending a velocity *before*
       // multiplying by the session clock made this dissolve into white noise
       // after the first few minutes. The little eddies have a finite radius.
       vec2 drift=st-vec2(.463,.013)*t;
       vec2 swift=st-vec2(.731,-.024)*t;
       float eddyCell=lace(st*vec2(1.03,1.217)+vec2(-.133,.028)*t);
       float bendCell=lace(drift*vec2(2.059,1.373));
       float cut=lace(swift*vec2(1.72,3.223)+.313*bendCell);
       vec2 uneven=vec2(.067*(bendCell+cut),.093*(eddyCell-.5));
       vec2 blown=drift+uneven;
       float feather=lace(swift*vec2(5.832,3.18)+vec2(cut,bendCell)*.63);
       float fine=lace(blown*vec2(14.6,11.1)+feather*.661);
       float high=dot(st,vec2(16.17,4.278))-t*5.63+1.453*bendCell+2.112*cut;
       float second=dot(st,vec2(25.649,-14.879))-t*11.323+2.137*eddyCell+1.882*feather;
       float crossing=dot(st,vec2(-6.214,36.15))-t*7.221+2.653*cut+2.32*fine;
       vec3 fade=1.-smoothstep(vec3(.5),vec3(3.),pixel*vec3(16.,29.,39.));
       vec3 peaks=vec3(sin(high),sin(second),sin(crossing));
       vec3 slopes=fade*peaks;
       float energy=.42+.763*eddyCell+.52*cut;
       float shoal=reach*(.61+.486*bendCell+.243*cut);
       b+=shoal*energy*(.062*slopes.x+.071*slopes.y-.019*slopes.z);
       a+=shoal*energy*(.026*slopes.x-.058*slopes.y+.093*slopes.z);
       float scattered=feather*.383+eddyCell*.228+bendCell*.279+fine*.376;
       float riffle=smoothstep(.597,.903,scattered)*smoothstep(.79,1.61,.718*peaks.x+.74*peaks.y+.821*cut);
       float vein=smoothstep(.673,.876,.215*eddyCell+.263*feather+.177*fine+.341*cut+.171*bendCell);
       float edge=smoothstep(.351,.98,.5+.176*peaks.z+.233*peaks.y+.122*peaks.x);
       shelly=shoal*(.612+.494*cut);
       churning=reach*(.34+.651*eddyCell);
       white+=reach*(.048+.752*riffle+.329*vein+.371*edge*vein)*(.986+.411*bed.g);
       if(bed.a>.002){
          float bead=lace(12.33*drift+vec2(feather,cut));
          float pinch=lace(32.15*blown+vec2(.927*bead,feather));
          float rush=smoothstep(.413,.784,.399*bead+.24*pinch+.27*feather+.272*cut+.271*bed.a);
          white+=bed.a*(.132+1.119*rush);
          a+=bed.a*(pinch-.5)*.396;
          b+=bed.a*(bead-.5)*.523;
       }
    }
 }
 float foam=0.;
 if(dist<19.){
   vec2 slope=vec2(0.);
   float wash=0.;
   for(int i=0;i<9;i++){
     vec4 tap=pulse[i];
     float age=t-tap.z;
     if(age<0.||age>2.52)continue;
     vec2 d=p.xz-tap.xy-vec2(.113,-.021)*age;
     float len=length(d);
     float r=len-.076-age*(1.078+.116*tap.w);
     if(r>.51||len>3.56)continue;
     float fade=max(0.,1.-age*.397);
     // The wake breaks where it meets the cross-ripples.
     r+=dot(chop,d)*.19+.112*chop.y+.012*sin(7.47*(d.x+d.y)-2.3*age);
     float front=exp(-11.838*(r+.145)*(r+.145))*fade;
     float rim=sin(r*34.24+age*5.035);
     slope+=d/(len+.013)*(rim*.146+.051*sin(r*60.))*front*tap.w;
     float eddy=max(0.,tap.w-.71)*exp(-3.52*len)*fade*fade;
     wash+=eddy*1.919;
     foam+=.536*smoothstep(.38,.998,rim)*front*front*tap.w;
   }
   if(wash>.018){
     vec2 uv=st-vec2(.152,-.063)*t;
     float curl=lace(uv*3.19);
     float milk=lace(uv*15.+curl+.12*t);
     float spume=smoothstep(.368,.779,.236*curl+.446*milk+.318*lace(uv*38.-milk));
     slope+=wash*vec2(cos(34.*curl),sin(26.*milk))*.168;
     foam+=wash*spume;
     white+=.588*wash*spume;
   }
   b+=slope.x;a+=slope.y;
 }
 if(squall.y>.002&&dist<21.){
    vec2 rain=(smallRings(p.xz*2.64,2.21)+smallRings(p.zx*2.906+1.724,2.73).yx)*.089*(1.-smoothstep(8.,21.,dist))*sqrt(squall.y);
    a+=rain.y;b+=rain.x;
 }
 vec3 norm=normalize(vec3(b,1.,a));
 float f=.033+.952*pow(1.-clamp(dot(norm,v),.0,1.),4.);
 vec4 mirrored=mirrorView*vec4(p,1.);
 vec2 uv=.5+.5*mirrored.xy/max(.0001,mirrored.w);
 vec2 viewBend=(mat3(viewMatrix)*vec3(b,0.,a)).xz;
 vec2 shift=vec2(.144*viewBend.x,.174*viewBend.y+.016*crest)*(1.-smoothstep(40.,133.,dist)*.72);
 float w=smoothstep(.02,.184,v.y)+.19;
 vec3 r=atmosphereColor*(.581+.204*norm.y);
 // At a grazing angle one pixel covers several metres. Keep the
 // horizontal glimmer in angle space as the fine capillary normals fade.
 float farWater=0.,rippled=0.;
 if(ocean>.5&&dist>34.) {
    farWater=smoothstep(34.,131.,dist);
    vec2 track=v.xz/(.18+v.y);
    float travel=dot(track,vec2(.534,-.921));
    vec2 path=vec2(travel*12.,v.y*1316.);
    float wave=lace(path+vec2(.262*t,-.612*t));
    float flicker=lace(1.814*path+vec2(-.413*t,.924*t)+1.43*wave);
    rippled=clamp(.582*wave+.436*flicker,0.,1.);
    shift+=farWater*vec2((wave-.493)*.163,(rippled-.441)*.572);
 }
 if(mirrorReady>.5)r=texture2D(reflection,clamp(uv+shift*w,vec2(.002),vec2(.998))).rgb;
 r*=1.-farWater*(.063+.263*smoothstep(.53,.86,rippled));
 float glint=dot(reflect(-v,norm),solar);
 float direct=(pow(max(0.,glint),278.)*3.81+pow(max(0.,glint),29.)*.077)*(1.-squall.x*.96);
 vec3 dark=mix(vec3(.044,.112,.099),vec3(.008,.033,.056),n);
 dark=mix(dark,vec3(.016,.072,.092)+vec3(.013,.093,.098)*max(0.,1.532*crest),ocean);
 vec3 color=mix(dark,r,clamp(.122+.815*f,.0,1.));
 color=mix(color,mix(vec3(.231,.222,.126),vec3(.014,.062,.085),n),shelly*(.294+.079*v.y));
 color+=churning*mix(vec3(.03,.04,.028),vec3(.008,.017,.029),n);
 vec3 sparkle=mix(vec3(2.1,1.66,.997),vec3(.163,.334,.54),n);
 color+=direct*mix(sparkle,vec3(3.03,1.37,.511),ocean*smoothstep(.15,.39,n));
 color+=mix(vec3(.128,.136,.118),vec3(.014,.042,.089),n)*min(foam,1.);
 color=mix(color,mix(vec3(.577,.616,.562),vec3(.104,.204,.256),n),min(.943,white*.943));
 color+=white*direct*.437;
 color=mix(color,mix(dark*1.19,sparkle*.403,coarseLight),.452*brokenRidge);
 // A lamp breaks into a path of glints as the wave normals catch
 // its reflection. Foamy water scatters the light at the edges.
 if(lampStreak[0].w>0.&&v.y>0.){
    vec3 reflected=reflect(-v,norm);
    for(int i=0;i<2;i++){
       vec4 flame=lampStreak[i];
       vec3 ray=flame.xyz-p;
       float d2=dot(ray,ray);
       if(d2>725.||flame.w<.001||ray.y<0.)continue;
       vec3 dir=ray*inversesqrt(max(.0001,d2));
       float shine=clamp(dot(reflected,dir),0.,1.);
       float face=clamp(dot(norm,dir),0.,1.);
       float size=1.-smoothstep(.337,1.,pixel);
       float glint=.526*pow(shine,51.)+3.27*pow(shine,179.+size*142.);
       float glow=min(1.,.027+white*.38+foam*.176)*face;
       float spill=flame.w*(1.-smoothstep(75.,725.,d2))/(4.+.82*d2);
       color+=vec3(1.,.394,.101)*spill*(glow+glint*(.422+.879*f));
    }
 }
 color=mix(color,atmosphereColor,haze);
 color*=1.-farWater*(.05+.12*(1.-smoothstep(.281,.584,rippled)));
 float opacity=mix(.529,1.,min(1.,f*1.35+haze*.77));
 gl_FragColor=vec4(color,mix(opacity,1.,ocean));
 #include <colorspace_fragment>
}`

