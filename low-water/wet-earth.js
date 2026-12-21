// A short reflected ray into the existing depth buffer. Only exposed
// puddles on the earth write a signal above 1 in the floating point image.
// No second draw of the street, and no eye moving through a cubemap.
const puddleRays=showerRings+`
 uniform sampler2D rawSurface;
 uniform vec4 pondVertical;
 uniform vec3 pondSky;
 uniform mat4 streetToWorld;
 uniform vec4 kicks[12];
 uniform float nowOnRoad;
 vec3 groundGlass(vec3 lit,float z,float amount){
    vec3 p=vec3((2.*st-1.)*lens*z,-z);
    vec3 eye=normalize(p);
    vec3 up=pondVertical.xyz;
    float fall=-dot(eye,up);
    if(fall<.011||fall>.911)return lit;
    float strength=amount*(1.-smoothstep(22.,45.,z))*smoothstep(.012,.084,fall);
    vec3 at=(streetToWorld*vec4(p,1.)).xyz;
    float jitter=sin(at.x*4.76+at.z*2.43)+cos(at.x*28.72-at.z*6.35);
    vec2 perturb=vec2(.0019,.0023)*jitter;
    if(squall.y>.005&&z<13.)perturb+=smallRings(at.xz*3.373,2.142)*.023*squall.y;
    // The distinction between dust and a puddle comes from the material
    // under that foot. No ring is ever painted over dry ground.
    float waterKick=0.;
    if(z<13.){
       vec2 slope=vec2(.0);
       for(int i=0;i<12;i++){
          vec4 k=kicks[i];
          float age=nowOnRoad-k.z;
          if(age<0.||age>.855)continue;
          vec2 diff=at.xz-k.xy;
          if(abs(diff.x)>.72||abs(diff.y)>.72)continue;
          float d=length(diff);
          float phase=d-.068-age*.646;
          float strength=(1.-smoothstep(.08,.855,age))*(1.-smoothstep(.04,.147,abs(phase)));
          strength*=smoothstep(.014,.081,d)*k.w;
          waterKick+=.133*strength;
          slope+=strength*sin(phase*86.56)*diff/(.015+d);
       }
       perturb.x+=dot(streetToWorld[0].xz,slope)*.058;
       perturb.y+=dot(streetToWorld[2].xz,slope)*.045;
    }
    vec3 dir=normalize(reflect(eye,up)+vec3(perturb,0.));
    vec3 sky=pondSky*(.712+.048*jitter);
    vec3 tint=mix(vec3(.816,.751,.657),vec3(1.),.33+.59*strength);
    // Offset above tiny grains of dirt, but keep the base of a foot
    // in a puddle close to the first reflected point.
    vec3 start=p+up*.022;
    float now=.025+.007*z,prev=0.,test=.0;
    float stepDist=.036+.018*z;
    vec2 uv=st;
    vec3 mirror=sky;
    float found=0.;
    for(int i=0;i<19;i++){
       vec3 q=start+dir*now;
       if(q.z>-.06)break;
       uv=.5-.5*q.xy/(q.z*lens);
       vec2 bounds=min(uv,1.-uv);
       if(min(bounds.x,bounds.y)<.002)break;
       test=eyeZ(uv);
       float gap=-q.z-test;
       if(gap>0.&&test>=z-.164){
          float farPoint=now,base=prev;
          for(int j=0;j<5;j++){
             float halfWay=(base+farPoint)*.5;
             vec3 p1=start+dir*halfWay;
             vec2 uv1=.5-.5*p1.xy/(p1.z*lens);
             float h=eyeZ(uv1);
             if(-p1.z>h){
                farPoint=halfWay;
                uv=uv1;
                gap=-p1.z-h;
                test=h;
             }else base=halfWay;
          }
          float accept=1.-smoothstep(.118+.024*z,.487+.083*z,gap);
          float under=smoothstep(.039,.183,farPoint);
          found=accept*under*smoothstep(.004,.043,min(bounds.x,bounds.y));
          if(found>.024){
             vec2 foot=pixel*(.61+min(1.31,farPoint*.063)+.313*(1.-strength));
             vec3 col=texture2D(picture,uv).rgb*.43;
             col+=texture2D(picture,uv+foot*vec2(-.943,.479)).rgb*.19;
             col+=texture2D(picture,uv+foot*vec2(.84,.649)).rgb*.19;
             col+=texture2D(picture,uv+foot*vec2(.093,-1.12)).rgb*.19;
             mirror=mix(sky,min(vec3(2.28),col),found);
             break;
          }
       }
       prev=now;
       now+=stepDist;
       stepDist*=1.219;
    }
    // Turbid road water reflects most strongly at grazing angles.
    // Preserve the standing water colour when reflections are off screen.
    float fresnel=.047+.971*pow(1.-clamp(fall,.0,1.),2.659);
    // Remove the diffuse sky wash as a surface comes into view.
    // In the lee of a wall the water should be darker than the mud.
    vec3 earth=lit*(1.-found*strength*.577);
    float fill=mix(.68,1.16,found)*strength;
    return mix(earth,mirror*tint,min(.892,fresnel*fill))+waterKick*pondSky*strength;
 }
`

