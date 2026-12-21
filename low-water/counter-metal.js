
// Lathe-turned bowls, weights and handbells. Use a small approximation to
// the sash and beams above the counter. A direct reflection of the room in
// each pan would need another six renders before the player could move it.
function workMetal(color=0xca944a,gloss=.67,mode=0){
 const mat=new T.MeshStandardMaterial({color,roughness:.593-gloss*.284,metalness:.317+gloss*.233,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>'turned-metal'
 mat.onBeforeCompile=s=>{
    s.uniforms.shine={value:gloss}
    s.uniforms.lathe={value:mode}
    s.vertexShader='varying vec3 metalAt;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      metalAt=position;
    `)
    s.fragmentShader=`
      uniform float shine,lathe;
      varying vec3 metalAt;
      float ironSpeck(vec3 p){
         p=fract(p*vec3(.10271,.09973,.09737));
         p+=dot(p,p.yxz+33.33);
         return fract((p.x+p.z)*p.y);
      }
      float bronzeShade(vec3 p){
         vec3 b=floor(p),q=smoothstep(vec3(0.),vec3(1.),fract(p));
         vec2 a=vec2(0.,1.);
         return mix(mix(mix(ironSpeck(b),ironSpeck(b+a.yxx),q.x),
             mix(ironSpeck(b+a.xyx),ironSpeck(b+a.yyx),q.x),q.y),
            mix(mix(ironSpeck(b+a.xxy),ironSpeck(b+a.yxy),q.x),
             mix(ironSpeck(b+a.xyy),ironSpeck(b+a.yyy),q.x),q.y),q.z);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float old=bronzeShade(metalAt*vec3(38.,29.,37.));
       float dim=bronzeShade(metalAt*vec3(119.,102.,115.));
       float score=mix(length(metalAt.xz),metalAt.y,lathe);
       float pitch=.5+.5*cos(1363.*score+1.593*old);
       float cut=1.-smoothstep(.003,.011,fwidth(score));
       float bloom=smoothstep(.78,.968,old-.198*dim+.16);
       float nick=ironSpeck(floor(metalAt*2183.));
       diffuseColor.rgb*=.651+.323*old+.171*dim+.141*nick+cut*(pitch-.5)*.176;
       diffuseColor.rgb*=1.-.627*bloom;
    `).replace('#include <opaque_fragment>',`
       // Window light on worn metal falls away at the sill. A slight
       // waviness breaks up a long specular reflection on the spun rim.
       vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float rough=(1.-shine)*.466+.022;
       vec2 sash=vec2(ray.z,ray.y-.216)/(abs(ray.x)+.008);
       sash+=vec2(.077,.116)*(.436*old+.564*dim-.5);
       float pane=(1.-smoothstep(.136-rough*.319,.221+rough,abs(sash.x-.179)))*
         (1.-smoothstep(.257-rough*.4,.413+rough,abs(sash.y)));
       float rail=smoothstep(0.,.04+rough,abs(sash.y-.086));
       float post=smoothstep(0.,.043+rough,abs(sash.x-.179));
       pane*=.29+.71*(rail*post);
       float sky=.236+.283*ray.y+.066*sin(.26+ray.z*11.2);
       float beam=smoothstep(.82,.979,cos(15.757*ray.z+.149*ray.x+old*.192));
       float cold=max(0.,sky-beam*.164)+7.62*pane;
       float bright=.061+.814*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
       vec3 gleam=diffuseColor.rgb*(.137+.674*shine+bright)*cold;
       outgoingLight+=gleam*(1.-.516*bloom)+vec3(.088,.119,.143)*pane;
       #include <opaque_fragment>
    `)
 }
 return mat
}
function rolledBand(parent,x,h,z,r,t,metal,steps=72){
 const o=bit(parent,new T.TorusGeometry(r,t,7,steps),metal,x,h,z,1,1,1)
 o.rotation.x=-HALF
 return o
}

