// A moving band of weather, a short shower and a longer interval for
// tracks to fill and drain. The paths don't change and the weather never
// decides whether anyone sees you. The sky and the street clear separately.
const passingShower=(()=>{
 const roofs=rainRoofs(),buf=squall.value
 const root=groupAt(S)
 let random=71873
 const rand=()=>((random=Math.imul(random,1664525)+1013904223)>>>0)/4294967296
 const seed=new Float32Array(9857*4)
 for(let i=0;i<seed.length;i++)seed[i]=rand()
 const origin={value:new T.Vector2()},field={value:roofs.sheet}
 const canvasHigh={value:760}
 const common=`
    uniform vec4 squall;
    uniform float canvasHigh;
    uniform vec2 origin;
    uniform sampler2D field;
    varying vec3 dye;
    attribute vec4 drop;
    varying float glow;
    varying vec2 st;
    vec2 land(vec2 p){return texture2D(field,(p-origin)/64.+.5).rg;}
    float hash(float f){return fract(sin(dot(vec2(f,f*.75487),vec2(13.109,37.21)))*437.289);}
    void off(){
       gl_Position=vec4(3.,3.,3.,1.);
       glow=0.;dye=vec3(0.);st=vec2(0.);
    }
    // Stretch a small quad along the direction of fall in the view.
    void fall(vec3 p,vec3 axis,float width,float k){
       vec4 eye=viewMatrix*vec4(p,1.);
       float dep=-eye.z;
       if(dep<.52){off();return;}
       vec3 aim=mat3(viewMatrix)*axis;
       vec2 tangent=normalize(vec2(aim.y,-aim.x)+.00013);
       float pixel=dep*1.353/canvasHigh;
       float w=max(pixel*1.28,width);
       st=uv*2.-1.;
       glow=k*smoothstep(.51,1.882,dep)*min(1.,pow(width/w,.57));
       vec3 to=eye.xyz+position.y*aim;
       to.xy+=position.x*w*tangent;
       dye=vec3(.82,.893,.98);
       gl_Position=projectionMatrix*vec4(to,1.);
    }
 `
 function batch(points,vert,pixel,layer){
   const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
   g.instanceCount=points.length/4
   g.setAttribute('drop',new T.InstancedBufferAttribute(points,4))
   const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
      uniforms:{squall,origin,field,canvasHigh},vertexShader:common+vert,fragmentShader:`
        varying float glow;
        varying vec2 st;
        varying vec3 dye;
        void main(){
           if(glow<.001)discard;
           `+pixel+`
           #include <colorspace_fragment>
        }`
   })
   const o=mesh(g,mat,root)
   o.frustumCulled=false;o.castShadow=false;o.renderOrder=layer
   return g
 }
 const trace=`
    float a=1.-abs(st.y);
    float edge=1.-.74*abs(st.x);
    gl_FragColor=vec4(dye,glow*edge*(.491+.51*a)*smoothstep(0.,.274,a));`
 const streaks=batch(seed,`
    void main(){
       if(squall.y<drop.w*.737){off();return;}
       // A repeated square in world coordinates. The narrow inner
       // footprint gives lines against an eave without a sheet of white.
       float scale=mix(39.,14.,step(.31,drop.z));
       vec2 uv=fract(drop.xy-cameraPosition.xz/scale+.5)-.5;
       vec2 p=cameraPosition.xz+uv*scale;
       float gust=.114+.036*sin(squall.w*.61)+.019*sin(dot(p,vec2(.26,.17))+squall.w*.44);
       float rate=6.19+drop.y*2.97;
       float v=mod(-squall.w*rate+drop.z*17.-cameraPosition.y+4.,15.);
       float h=cameraPosition.y+v-4.;
       vec2 lean=vec2(-gust,.048);
       p+=lean*(v-4.)+vec2(.12*sin(6.27*drop.z),.13*cos(3.562*drop.y));
       float stop=land(p).x;
       float d=length(uv)*scale;
       float lengthOfDrop=min(.049+.108*drop.x,(h-stop)*1.94);
       if(lengthOfDrop<.007||d>scale*.492){off();return;}
       float alpha=(.121+.233*drop.y)*smoothstep(.0,.18,squall.y)*
             (1.-smoothstep(.327,.494,length(uv)));
       fall(vec3(p.x,h,p.y),vec3(lean.x,1.,lean.y)*lengthOfDrop,.0025+drop.y*.0029,alpha);
    }`,trace,8)
 const drops=batch(seed.slice(0,4*2411),`
    void main(){
       float progress=squall.w*(1.071+drop.w*.921)+drop.z*14.;
       float t=fract(progress);
       if(t>.325||drop.w>squall.y){off();return;}
       float r=floor(progress);
       vec2 footprint=fract(drop.xy+vec2(hash(drop.z*313.+r),hash(drop.w*276.+r)));
       vec2 uv=fract(footprint-cameraPosition.xz/21.+.5)-.5;
       vec2 p=cameraPosition.xz+uv*21.;
       vec2 h=land(p);
       if(h.r>h.g+.43){off();return;}
       float a=t/.325;
       float span=.026+.187*a;
       vec3 pt=vec3(p.x,h.r+.024,p.y)+vec3(position.x,0.,position.y)*span;
       st=position.xy*2.;
       float k=1.-a;
       glow=k*k*(.247+.28*drop.y)*(1.-smoothstep(.268,.481,length(uv)));
       dye=vec3(.682,.731,.797);
       gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
    }`,`
       float d=length(st);
       float w=1.-smoothstep(.083,.197,abs(d-.731));
       gl_FragColor=vec4(dye,glow*(.61*w+.684*(1.-smoothstep(.0,.283,d))));`,7)
 const runOff=[]
 for(const [i,d]of roofs.eaves.entries()){
   if(rand()>.428)continue
   for(let k=0;k<4;k++)runOff.push(...d)
 }
 const gutters=batch(new Float32Array(runOff),`
    void main(){
       if(length(cameraPosition.xz-drop.xy)>18.||drop.z<=drop.w){off();return;}
       float n=float(gl_InstanceID);
       float r=hash(n+113.75);
       float t=fract(squall.w*(1.073+.139*drop.z+r*.17)+n*.286-.413*r);
       float strong=smoothstep(.17,.596,squall.y)+.091*squall.z;
       if(hash(n*2.237)>strong||t>.977){off();return;}
       float h=mix(drop.z,drop.w,t*t);
       vec2 p=drop.xy+vec2(.047*sin(n+t*3.1)+.143*t*t,.028*cos(n*1.61));
       fall(vec3(p.x,h,p.y),vec3(.028*t,-.087-.248*t,.0),.0047+.0031*r,.216*min(1.,strong*4.8));
    }`,trace,9)
 root.visible=false
 let old=0,oldPool=0
 function show(){
    root.visible=!room&&buf.z+buf.y>.001&&!inPrologue&&!phase
    if(!root.visible)return
    streaks.instanceCount=[4323,7091,8897,9857][quality]
    drops.instanceCount=[741,1303,1861,2411][quality]
    canvasHigh.value=canvas.height
    roofs.around(C.position.x,C.position.z)
    origin.value.copy(roofs.centre)
 }
 function tick(dt){
    const j=journey
    if(!j||phase||inPrologue||!started&&!SIMULATION){
       if(buf.x||buf.y||buf.z){buf.set(0,0,0,0);old=oldPool=0;light()}
       return
    }
    if(!j.day&&j.opening&&!room&&!activity&&!j.showers)j.showers={day:0,begin:j.session}
    const c=j.comments
    // On a return to Hatty's, let her keep the promise she made at the
    // sash. Don't send a new front over the town during the night escape.
    if(!room&&c.shave&&c.hatty&&!c.weatherTest&&riving.fixed.visible&&dist(riving.u,riving.v)<46&&
        (j.day!==j.showers?.day||j.session-j.showers.begin>162)&&(!j.day||j.day===1||!j.watch)){
       c.weatherTest=j.day+1
       j.showers={day:j.day,begin:j.session,local:true}
    }
    // A second passing shower is possible well into a walk. Approaching
    // the wash lawn brings that weather into earshot. Leave Sunday alone.
    if(!room&&!activity&&j.opening&&j.day<2&&!c.washSky&&dist(297,108)<32&&
       (j.showers?.day!==j.day||j.session-j.showers.begin>271)&&!rowTask&&!transition){
       c.washSky=true
       j.showers={day:j.day,begin:j.session,local:true}
    }
    const h=j.showers
    const since=h?.day===j.day?j.session-h.begin:1999
    const t=h?.local?since+16+14*smooth(since*.147):since
    const sky=smooth((t-19)/29)*(1-smooth((t-83)/34))
    const water=smooth((t-34)/23)*(1-smooth((t-71)/29))
    const fall=clamp(water*(.94+.068*sin(.574*t)+.027*cos(t*3.14)))
    const pool=smooth((t-37)/35)*(1-smooth((t-113)/196))
    const dirty=abs(oldPool-pool)>.018||!pool&&oldPool>0
    buf.set(sky,fall,pool,t)
    if(dirty||abs(old-sky)>.002||(old>0&&!sky)){
       old=sky;oldPool=pool
       light()
    }
 }
 return {roofs,root,show,tick}
})()
