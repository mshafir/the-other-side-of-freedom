// Measurements at the cut of the lids and centre of the lips, expressed
// in thousandths of the model's unit. Separate centres preserve a natural
// asymmetry from the scan, especially the models with the head at an angle.
// Left, right, lips, then half width, half height, cool iris group and
// surface depths at both eyes and at the mouth.
const gazeMeasures={
 agnes:[8.5,41.6,-31.3,42.3,-10.7,0.4,8,3,0,11,8,20],
 caleb:[17.8,38,-18.5,38.7,-0.7,1.1,8,2.7,1,7,6,17],
 mercy:[20.6,40.1,-21.3,40.8,-1.4,1.1,9,3.3,0,7,8,20],
 gideon:[19.2,38.7,-18.5,40.1,0.7,-0.4,8,2.1,1,6,2,17],
 doyle:[15.6,41.6,-18.5,42.3,-0.7,0.4,8,2.4,0,8,8,17],
 chandler:[17.8,40.4,-20.6,41.1,-1.4,0.6,8,2.73,0,5,4,18],
 micah:[18.5,40.4,-22,40.4,-1.4,0.6,8.7,2.62,0,5,4,17],
 kitty:[19.9,37.5,-19.2,37.5,0,0.6,8,2.54,0,7,7,16],
 will:[18.5,36.8,-21.3,37.5,0,-1.5,8.65,2.98,0,2,2,16],
 gaoler:[19.9,39.7,-17,41.8,1.4,0.6,8,2.1,1,0,1,12],
 maggie:[17,38.5,-21.3,38.5,-0.7,0.1,8,2.89,1,6,2,12],
 jonas:[17,39.2,-22,40.6,-2.1,0.8,8.3,2.77,0,7,6,18],
 walker:[19.2,38.5,-19.2,39.2,-0.7,0.1,8.4,2.67,0,7,9,20],
 pieter:[18.5,42,-20.6,42.7,0,1.5,8,2.32,1,11,10,18],
 cooper:[14.2,39.9,-21.3,42,-2.8,0.8,8.2,2.22,0,2,2,18],
 registrar:[19.2,43,-20.6,43.7,-0.7,3.2,8.7,2.71,1,12,12,17],
 carpenter:[20.6,40.8,-21.3,43.7,-0.7,-0.4,8.6,2.71,1,20,18,31],
 smith:[21.3,38.7,-19.9,39.4,0.7,0.4,8.4,2.4,0,32,32,42],
 sailor:[17.8,40.1,-19.9,40.1,0,1.1,8.3,3.04,1,21,15,29],
 watch:[21.3,37.3,-15.6,38.7,1.4,-0.4,8.2,2.82,1,24,21,31],
 clerk:[17.8,37.5,-17,38.2,0.7,-0.1,8,2.52,0,17,19,29],
 farmer:[17.8,38.9,-19.9,39.7,0,-0.8,8,2.35,0,20,20,34],
 rider:[19.2,39.7,-20.6,40.4,-0.7,0.6,8.3,2.63,0,20,20,29],
 hand:[22,38.9,-19.9,39.7,1.4,-0.1,8.64,2.9,0,19,20,34],
 ferryman:[19.2,45.3,-18.5,46.8,2.8,2,8.4,2.4,1,25,22,31],
 officer:[22,42.7,-14.9,44.2,1.4,2.2,8.1,2.33,1,23,22,31],
 ned:[17.8,38.5,-19.2,38.5,-1.4,0.1,8.12,2.28,0,28,27,37],
 inn:[20.6,38.5,-18.5,39.2,0,0.1,8.2,2.93,0,23,23,31],
 baker:[22.7,39.9,-19.9,40.6,1.4,0.1,8.84,2.96,0,26,23,31],
 market:[17.8,36.3,-22,37.8,-2.1,1.5,9,3.22,0,26,21,34],
 shepherd:[21.3,36.6,-13.5,37.3,2.1,0.4,8.1,2.72,1,25,18,31],
 laundry:[19.2,40.8,-23.4,41.6,-0.7,1.1,8.6,2.84,0,27,26,39],
 dyer:[18.5,39.4,-19.2,40.8,0,0.4,8.3,2.71,0,39,30,43],
 welcome:[21.3,40.1,-21.3,40.1,0,0.4,9.1,3.37,0,27,27,34],
 seam:[22.7,35.9,-17.8,36.6,1.4,-1.1,9,3.45,0,20,23,32],
 miller:[16.3,38.9,-18.5,38.9,0,-0.8,8,2,0,18,21,31],
 judith:[20.6,39.7,-20.6,40.4,-1.4,-2.3,8.4,3.16,0,29,29,41],
 guest:[26.3,56.7,-29.8,64.5,2.1,0.6,11,4,1,19,10,26],
}

// The jail scene has a separate head pivot and eye contact cue in stocks.js.
function lookAcross(s,name,look,data=gazeMeasures[name]){
 const holding=name==='captive'
 if(!data)return
 const [a,b,c,d,u,v,w,h,light,m,n,l]=data
 s.uniforms.lidAt={value:new T.Vector4(a,b,c,d)}
 s.uniforms.lidCut={value:new T.Vector4(w,h,m,n)}
 s.uniforms.lipAt={value:new T.Vector4(u,v,l,light)}
 s.uniforms.sideLook=look||{value:new T.Vector2()}
 s.uniforms.worsted={value:texture('rough_linenDiffuse')}
 const setup='uniform vec4 lidAt,lidCut,lipAt; uniform vec2 sideLook;\n'
 s.vertexShader=setup+s.vertexShader
 s.fragmentShader='uniform sampler2D worsted;\n'+setup+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
   // Anchor a finer weave in undeformed model space. Keep it on the
   // shirt and coat when the sleeve swings.
   float chest=smoothstep(-.774,-.624,faceP.y)*(1.-smoothstep(-.146,-.061,faceP.y));
   if(chest>.0&&vViewPosition.z<3.8){
      vec2 warp=vec2(faceP.x+.644*faceP.z,faceP.y+.177*faceP.z);
      float weft=texture2D(worsted,warp*6.928).g;
      float wool=texture2D(worsted,warp.yx*2.216).r;
      float faded=clamp((weft-.67)*2.84+(wool-.571)*1.134,-.238,.339);
      diffuseColor.rgb*=1.+chest*faded*(1.-smoothstep(1.97,3.76,vViewPosition.z));
   }
   // Polar coordinates on the soft tissue of the mesh. Test depth too,
   // so there is no second pair of eyes painted on a brim or the hair.
   float innerSide=step(.5*(lidAt.x+lidAt.z),1000.*faceP.x);
   vec2 origin=mix(lidAt.zw,lidAt.xy,innerSide);
   vec2 rel=faceP.xy*1000.-origin;
   float side=innerSide*2.-1.;
   float profileZ=faceP.z*1e3-mix(lidCut.w,lidCut.z,innerSide);
   float nearFace=${holding?'smoothstep(3.,16.,faceP.z*1000.)':'1.-smoothstep(10.,17.,abs(profileZ))'};
   float footprint=length(fwidth(rel))*.44;
   float coverage=nearFace*(1.-smoothstep(2.81,8.735,footprint));
   float catchPoint=0.;
   float moisture=0.;
   if(abs(rel.x)<13.5&&abs(rel.y)<9.31&&coverage>.001) {
      float end=rel.x*side/lidCut.x;
      float edgeAA=clamp(footprint,.29,1.97);
      float curve=pow(max(.0,1.-end*end),.786);
      float line=.368*end+.11*side+${holding?'sideLook.y*.31':'0.'};
      float close=poseF.z;
      float top=line+(.913-1.6*close)*lidCut.y*curve;
      float base=line+(-.83+.143*close)*lidCut.y*curve;
      float across=1.-smoothstep(.807,1.167,abs(end));
      float through=smoothstep(-edgeAA,edgeAA,min(top-rel.y,rel.y-base))*(1.-smoothstep(.712,.983,close));
      float eyelid=(1.-smoothstep(.08,1.37+edgeAA*.36,abs(rel.y-top-.308)))*across;
      float underside=(1.-smoothstep(.087,1.183+edgeAA*.279,abs(rel.y-base+.272)))*across;
      // The pupils converge barely perceptibly at speaking distance.
      vec2 point=(rel-sideLook-vec2(-.216*side,.433))*(.915*min(1.,8.37/lidCut.x));
      float r=length(point);
      vec3 brown=vec3(.064,.035,.018);
      vec3 cool=vec3(.057,.072,.073);
      vec3 ring=mix(brown,cool,lipAt.w);
      ring*=mix(1.12,.53,smoothstep(-2.7,2.,point.y));
      ring=mix(ring,vec3(.0077,.0063,.0052),.886*smoothstep(2.315,3.651,r));
      ring=mix(ring,vec3(.0035,.0027,.0024),1.-smoothstep(1.339-edgeAA*.53,1.596+edgeAA*.32,r));
      vec3 white=mix(vec3(.245,.213,.188),vec3(.065,.033,.022),smoothstep(2.44,8.879,length(rel)));
      float iris=1.-smoothstep(3.425-edgeAA*.77,3.762+edgeAA*.687,r);
      float lipshade=1.-smoothstep(.21,2.34,top-rel.y);
      vec3 wet=mix(white,ring,iris)*(.846-.472*lipshade);
      float sheen=1.-smoothstep(.04,.995+edgeAA*.345,length(point-vec2(1.077,.784)));
      catchPoint=(1.-.653*lipshade)*coverage*through*across*sheen/(1.+.412*edgeAA*edgeAA);
      moisture=through*across*coverage;
      // The lash travels over the eye. Blend into the underlying portrait
      // at the canthi and leave the original brow and folds intact.
      vec3 skin=texture2D(map,vMapUv,2.05).rgb;
      vec3 closed=skin*vec3(1.236,1.044,.939);
      float closing=smoothstep(.01,.341,close)*smoothstep(-1.89,-.247,rel.y-top)*
           (1.-smoothstep(2.69,5.345,rel.y))*across;
      ${holding?`
      // His original portrait is looking up. A lower gaze hides that
      // catchlight under the lid. Feather a crease into the old brow.
      float contour=length(vec2(end*.947,rel.y*.188));
      float arch=1.-smoothstep(.841,1.268,contour);
      float socket=1.-smoothstep(.073,1.318+edgeAA*.331,abs(rel.y-top-2.39-.73*curve*close));
      vec3 lid=mix(vec3(.078,.028,.016),vec3(.163,.069,.043),smoothstep(-2.91,3.11,top-rel.y));
      lid*=1.-.28*socket*across;
      lid*=1.-.555*(1.-smoothstep(.3,1.36+edgeAA*.36,abs(rel.y-base+.243)))*across;
      lid*=1.-.11*abs(end);
      diffuseColor.rgb=mix(diffuseColor.rgb,lid,coverage*arch);
      wet*=.697;
      catchPoint*=.514;
      `:'diffuseColor.rgb=mix(diffuseColor.rgb,closed,coverage*closing);'}

      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.009,.007),.716*coverage*eyelid);
      diffuseColor.rgb+=diffuseColor.rgb*(.115*underside*coverage);
      diffuseColor.rgb=mix(diffuseColor.rgb,wet,${holding?'.988':'.852'}*moisture);
   }
   #include <roughnessmap_fragment>
 `).replace('#include <metalnessmap_fragment>',`
   roughnessFactor=mix(roughnessFactor,${holding?'.67':'.281'},.646*moisture);
   #include <metalnessmap_fragment>
 `).replace('#include <opaque_fragment>',`
   #if NUM_HEMI_LIGHTS > 0
     ${holding?`
     // A broad highlight on the old portrait blows out the cornea
     // when he is looking down. Keep just the reflected opening.
     vec3 irisLight=diffuseColor.rgb*hemisphereLights[0].skyColor*1.262;
     outgoingLight=mix(outgoingLight,irisLight,.864*moisture);
     `:''}
     outgoingLight+=vec3(.347,.335,.372)*catchPoint*min(vec3(1.413),hemisphereLights[0].skyColor);
   #endif
   #include <opaque_fragment>
 `)
}
