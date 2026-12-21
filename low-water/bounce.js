// Diffuse fill for the exterior scene. Probe grid sampled at the fragment,
// shared by animated characters, hand props, vegetation and static scenery.
// radiance/bake.cpp retains the probe locations in ground-relative layers.
function installBounce(){
 if(!TEXTURES.bounce)return
 const lookup=texture('bounce')
 lookup.wrapS=lookup.wrapT=T.ClampToEdgeWrapping
 lookup.flipY=false
 lookup.minFilter=T.LinearFilter
 lookup.generateMipmaps=false
 lookup.anisotropy=1
 // UniformsUtils clones every program's uniforms. The atlas is immutable
 // and all programs must see the same asynchronous texture upload.
 lookup.clone=()=>lookup
 for(const id of ['lambert','standard','phong','physical','toon']){
   T.ShaderLib[id].uniforms.roadLight={value:lookup}
 }
 const code=T.ShaderChunk
 const match='irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );'
 if(!code.lights_fragment_begin.includes(match))throw Error('Check hemispheric irradiance shader after Three update.')
 code.lights_pars_begin+=`
 #if NUM_DIR_LIGHT_SHADOWS > 0 && NUM_HEMI_LIGHTS > 0
   uniform sampler2D roadLight;
   vec3 daylightFill(vec3 plain,vec3 lightTop,vec3 eye,vec3 viewNormal) {
     vec3 pos=((vec4(eye,1.)-viewMatrix[3])*viewMatrix).xyz;
     vec3 n=normalize((vec4(viewNormal,0.)*viewMatrix).xyz);
     vec2 p=pos.xz+vec2(336.,24.)+.535*n.xz;
     vec2 edge=min(p,vec2(752.,288.)-p);
     float amount=smoothstep(1.,11.,min(edge.x,edge.y));
     if(amount<=0.)return plain;
     vec2 xy=p/vec2(1504.,2016.);
     float base=texture2D(roadLight,xy+vec2(0.,6./7.)).r*32.;
     float h=max(0.,pos.y-base+.39*n.y);
     float t=clamp((h-.32)/.94,0.,1.)+clamp((h-1.26)/1.56,0.,1.)+clamp((h-2.82)/2.34,0.,1.)+
             clamp((h-5.16)/3.21,0.,1.)+clamp((h-8.37)/5.38,0.,1.);
     float layer=min(4.,floor(t));
     vec2 a=xy+vec2(0.,layer/7.),b=a+vec2(0.,1./7.);
     vec3 plot=mix(texture2D(roadLight,a).rgb,texture2D(roadLight,b).rgb,t-layer);
     vec3 color=mix(texture2D(roadLight,a+vec2(.5,0.)).rgb,texture2D(roadLight,b+vec2(.5,0.)).rgb,t-layer);
     float day=clamp((lightTop.r-.121)*1.304,0.,1.);
     vec3 reflected=color*color/.81;
     float diffuse=dot(reflected,vec3(.27,.63,.1));
     reflected=mix(diffuse*vec3(.139,.226,.394),reflected,day);
     float visibility=clamp(plot.x*(.5+.5*n.y)+dot(n.xz,(plot.yz-.5)/1.36),0.,1.);
     vec3 incoming=lightTop*visibility+reflected*(1.-.84*plot.x*n.y);
     float coverage=.861*amount*(1.-smoothstep(14.,21.,h));
     return mix(plain,incoming,coverage);
   }
 #endif
 `
 code.lights_fragment_begin=code.lights_fragment_begin.replace(match,`
   #if NUM_DIR_LIGHT_SHADOWS > 0
     irradiance += daylightFill(
       getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal ),
       hemisphereLights[ i ].skyColor, geometryPosition, geometryNormal );
   #else
     ${match}
   #endif
 `)
}
installBounce()
