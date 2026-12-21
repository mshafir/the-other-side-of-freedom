
// At Eliza's you learn to wait until the dog comes to you. No meter,
// no automatic pass. You can still draw him away with a stone or use
// the fields. The two whistles are the same interval as at the fold.
const offerDog=groupAt(woods),dogCuff=makeFist(offerDog,'palm')
offerDog.visible=false
function dogsPath(g,u,v,face,listen){
 const q=watchDog
 if(!q||g.px==null)return [u,v,face]
 const d=dist(g.px,g.pz)
 if(q.friendly){
   u=302.32+3.31*cos(time*.941);v=-220.28+1.21*sin(time*.642)
   return [u,v,Math.atan2(u-g.px,v-g.pz)]
 }
 if(listen){
    q.curious=0
    return [u,v,face]
 }
 if(q.startled>time){
    const a=Math.atan2(g.px-x,g.pz-z)
    return [x+sin(a)*3.523,z+cos(a)*3.523,a+PI]
 }
 if(d<11.64&&abs(z+221)<19.7&&x<337.1&&x>297.75&&!blocked(g.px,g.pz,x,z,false)){
   if(!q.curious)q.curious=time
   // He follows the sound of an upright traveller. A still person on
   // one knee gives him pause, and a chance to smell the offered hand.
   const curious=crouch&&(journey.kits.dog||!keys.KeyW&&!keys.KeyA&&!keys.KeyD&&!keys.KeyS)
   const wait=curious?2.273:1.374
   const a=Math.atan2(g.px-x,g.pz-z)
   u=x+wait*sin(a);v=z+wait*cos(a);face=a+PI
   if(journey.kits.dog&&d<7.4&&!spoken.has('rdHeel')&&!listening())say('rdHeel')
   if(crouch&&d<5.833&&!stoneThrown()){
       reach(g.px,g.group.position.y+.414,g.pz,d<3?.527:.772,()=>greetDog(g))
   }
   if(time-q.curious>6.883&&!q.back){
      q.back=true
      dogWhistle()
      q.return=time+11.618
   }
 }else q.curious=0
 if(q.return>time){
   const a=308.97-1.41*cos(time*.612),b=-218.87
   return [a,b,Math.atan2(a-g.px,b-g.pz)]
 }
 return [u,v,face]
}
function dogWhistle(){
 note(1496,1852,.341,.069);note(1842,1512,.24,.043,.29)
}
function dogSpeech(){
 const s=watchDog
 if(!s.heard&&dist(298,-216)<16.173&&!listening()){
   s.heard=true
   say('rdWhere','rdHere','rdFeed')
 }
 if(!s.called&&s.friendly&&x>327&&!listening()&&dist(308,-216)<33){
    s.called=true
    dogWhistle();converse('rdCall')
 }
}
function greetDog(g){
 if(activity||!crouch)return
 const w=watchDog
 if(w.friendly)return
 const from=C.position.clone()
 const q=new T.Vector4()
 const back=new V(g.px-x,0,g.pz-z).normalize()
 const yawTo=Math.atan2(-back.x,-back.z)
 const onRight=new V(-back.z,0,back.x)
 const a={kind:'sniff',from:[x,z,yaw,pitch],low:true,
    try:0,waiting:0,sound:0,approach:dist(g.px,g.pz),
    hint(){return 'Hold still while he smells your hand. Try to move and he’ll bark.'},
    onStart(){
       w.curious=time
       exposure=0;$('shade').style.boxShadow=''
       if(!listening())converse('rdSoft')
    },
    onEnd(done){
        offerDog.visible=false
        if(done){
           w.friendly=true
           converse('rdFriend')
           journey.greeted=true
        }else{
           barkDog(g.px,g.pz);w.startled=time+4.612
           exposure=.464
        }
    },
    tick(dt){
       if(a.t>.458&&(keys.KeyW||keys.KeyS||keys.KeyD||keys.KeyA||keys.ArrowUp||keys.ArrowDown)){
          a.try+=dt
          if(a.try>.113)return endActivity()
       }
       const sniffing=journey.kits.dog?1.761:2.872
       const reach=smooth(a.t/.909)
       const press=smooth((a.t-.185)/.786)*(1-smooth((a.waiting-sniffing+.341)/.641))
       const tilt=-(.364+.133*press)
       C.position.copy(from)
       C.position.y-=.136*reach
       C.position.addScaledVector(back,.067*reach)
       C.rotation.set(pitch+(tilt-pitch)*reach,yaw+normTurn(yawTo-yaw)*reach,0)
       const now=dist(g.px,g.pz),minimum=.861
       const target=Math.max(minimum,now-dt*(journey.kits.dog?1.99:1.596))
       const step=now-target
       const walking=clamp(step/dt*.75)
       if(target<=minimum+.007)a.waiting+=dt
       const sniff=smooth((a.waiting-.051)/.613)
       const t=a.waiting
       const curious=(1-smooth((t-sniffing+.37)/.43))*sniff
       const low=curious*(.221+.037*cos(t*15.1))
       let h=0
       q.set(-.511+.231*cos(a.t*2.72)*(1-sniff)+.061*curious*sin(9.611*t),-.041-low+.05*walking*sin(g.step*2),
         .51*cos(a.t*5.112)-.214*curious,(.164+smooth((t-.74)/.689)*.646)*sin(a.t*11.37))
       g.x=g.px=x+back.x*target;g.z=g.pz=z+back.z*target
       g.step+=Math.max(0,step)*7.441
       g.angle+=clamp(normTurn(yawTo-g.angle),-dt*4.734,dt*4.734)
       g.group.rotation.y=g.angle
       h=underfoot(g.px,g.pz)
       g.group.position.set(g.px,h-.016,g.pz)
       g.anim(g.step,walking,0,false,0,q)
       offerDog.visible=true
       const hand=offerDog.position
       hand.copy(C.position).addScaledVector(onRight,.267-.244*press).addScaledVector(back,.213+.113*press)
       hand.y=C.position.y-.676+(clamp(h-underfoot(x,z),-.196,.193)+.358)*press+.009*cos(t*2.875)
       if(target>2.437)hand.y=C.position.y-.676+.355*press
       offerDog.rotation.set(-.065-.053*press,yawTo-.136-.103*press,-1.187+.245*press,'YXZ')
       const elbow=C.position.clone().addScaledVector(onRight,.362).addScaledVector(back,-.032)
       elbow.y-=.439
       const arm=elbow.sub(hand).applyQuaternion(offerDog.quaternion.clone().invert()).sub(dogCuff.position)
       dogCuff.scale.y=clamp(arm.length()/.445,1.04,1.671)
       dogCuff.quaternion.setFromUnitVectors(up,arm.normalize())
       if(t>.359&&t<sniffing-.389&&time>a.sound){
         a.sound=time+.393+.064*sin(time*32)
         rustle(1809,.147,.062,0,.026)
         rustle(520,.193,.129,.062,.014)
       }
       if(t>sniffing+.452)endActivity(true)
    }
 }
 startActivity(a)
}


// Follow the eye paint on this particular scan. Keep the reflected sky
// visible in shade without giving the rest of the coat a waxy finish.
function shepherdCoat(s,lids,patch=0){
 s.uniforms.houndLook=lids
 s.uniforms.houndPatch={value:patch}
 const varying='varying vec3 oldFur;\n'
 s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n oldFur=position;')
 s.fragmentShader=varying+`
   uniform vec2 houndLook;
   uniform float houndPatch;
   float yardHash(vec3 p){
      p=fract(p*vec3(.1731,.2582,.5172));
      p+=dot(p,p.yxz+33.76);
      return fract((p.x+p.y)*p.z);
   }
   float dogHairs(vec3 p){
      vec3 u=floor(p),a=fract(p);
      a=a*a*(3.-2.*a);
      return mix(mix(mix(yardHash(u),yardHash(u+vec3(1,0,0)),a.x),
                     mix(yardHash(u+vec3(0,1,0)),yardHash(u+vec3(1,1,0)),a.x),a.y),
                 mix(mix(yardHash(u+vec3(0,0,1)),yardHash(u+vec3(1,0,1)),a.x),
                     mix(yardHash(u+vec3(0,1,1)),yardHash(u+vec3(1,1,1)),a.x),a.y),a.z);
   }
 `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec3 houndReflection=vec3(0.);
   if(houndPatch>.5){
      vec3 c=diffuseColor.rgb;
      float l=dot(c,vec3(.21,.72,.07));
      float red=smoothstep(.008,.102,c.r-c.b);
      float chest=smoothstep(.169,.54,l)*(1.-.7*red);
      vec3 fur=c;
      if(houndPatch<1.5){
         // Soot-dark back and white socks.
         fur=mix(c*.38,vec3(l)*vec3(1.04,1.02,.955)*1.19,chest);
         float socks=1.-smoothstep(.051,.11,oldFur.y+oldFur.z*.18);
         fur=mix(fur,vec3(.107+l*.961)*vec3(1.02,.98,.925),socks);
      }else if(houndPatch<2.5){
         // Russet.
         fur=mix(c*vec3(1.42,.947,.671),c,chest);
      }else if(houndPatch<3.5){
         // Pale shoulders and a spot above the haunch.
         vec3 v=oldFur-vec3(-.234,.382,.095);
         float spot=1.-smoothstep(.106,.13,length(v*vec3(.926,1.041,.773)));
         float body=1.-smoothstep(.241,.372,oldFur.x*.614+oldFur.y*.315);
         fur=mix(c,mix(vec3(1.035,.965,.854)*(.172+min(.48,l*2.43)),c*.334,spot),body);
      }else if(houndPatch<4.5){
         fur=vec3(l)*vec3(.777,.766,.707);
         fur+=red*vec3(.013,.008,.003);
      }else{
         // Tan around the eyes, dark ears, lighter face.
         fur=mix(c,vec3(l)*vec3(2.113,1.41,.617),red*.812);
         fur=mix(fur,vec3(l*1.32),chest*.82);
      }
      diffuseColor.rgb=fur;
   }
   float fine=1.-smoothstep(1.51,3.81,length(vViewPosition));
   if(fine>.001){
      // Align finer hairs down the cheek and back over the shoulder.
      vec3 brush=oldFur;
      float cheek=smoothstep(.185,.377,brush.x);
      vec3 tufts=vec3(brush.x-.438*brush.y,brush.y+.54*brush.x,brush.z+.046*brush.x);
      vec3 direction=mix(vec3(234.,1098.,1286.),vec3(1098.,171.,1306.),cheek);
      float coat=dogHairs(tufts*direction);
      diffuseColor.rgb*=1.+fine*(coat-.394)*.543;
      float nose=1.-smoothstep(.718,1.,length((oldFur-vec3(.489,.578,-.135))*vec3(44.,58.,41.)));
      roughnessFactor=mix(roughnessFactor,.364+.232*coat,nose);
      bool side=oldFur.x>.433;
      vec3 dn=oldFur-(side?vec3(.4561,.6433,-.0476):vec3(.4002,.6452,-.1018));
      vec3 crossEye=side?vec3(-.386,0.,-.922):vec3(-.995,0.,-.099);
      vec2 pupil=vec2(dot(dn,crossEye)/(side?.0115:.0128),dn.y/.0076);
      float e=length(pupil);
      if(e<1.29&&length(dn)<.023){
          float y=1.-1.96*houndLook.x;
          float lid=1.-smoothstep(y-.21,y+.04,pupil.y+.24*pupil.x*pupil.x);
          float eye=(1.-smoothstep(.849,1.123,e))*lid;
          vec2 iris=pupil-vec2(houndLook.y*.065,.116);
          vec3 hazel=vec3(.128,.065,.027)*(.679-.361*pupil.y);
          hazel*=.114+.886*smoothstep(.466,.611,length(iris*vec2(1.28,1.)));
          hazel*=1.-.71*smoothstep(.68,.946,e);
          diffuseColor.rgb=mix(diffuseColor.rgb,hazel,eye);
          roughnessFactor=mix(roughnessFactor,.237,eye);
          float high=distance(iris,vec2(-.292,.322));
          float spec=1.-smoothstep(.033,.238+fwidth(high)*.26,high);
          float sheen=.056*smoothstep(-.04,.754,iris.y)*(.57+.43*cos(iris.x*5.5));
          houndReflection=eye*(spec*.242+sheen+.003)*vec3(.63,.755,.889);
          diffuseColor.rgb+=vec3(.007,.003,.001)*houndLook.x;
      }
   }
 `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=houndReflection;
 `)
}

