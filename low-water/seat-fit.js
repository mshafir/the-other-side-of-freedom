// A sitting figure needs its own set of folds. Bake a delta, keeping
// the standing coordinates for the arm rig, voice shapes and tailoring.
// The same deltas and normals serve every distance and shadow pass.
function seatForm(g,name,skirt){
 if(g.attributes.lapF)return
 const legs=standingLegs.get(name)
 const p=g.attributes.position,cp=g.attributes.cuffWeight
 const delta=new T.Float32BufferAttribute(new Float32Array(p.count*3),3)
 const pts=new T.Float32BufferAttribute(new Float32Array(p.count*3),3)
 const r=new V()
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const base=y-.199,live=cp?.getX(i)||0
    r.set(x,base,z)
    if(skirt){
       // The back of the skirt turns at the seat. The front turns
       // farther out over the knees. Preserve the volume between.
       const foot=g.attributes.underHem.getX(i)
       const lap=smooth((y-.261)/.286)
       const front=smooth((x+.102)/.207)
       const bend=smooth((y-.154)/.173)
       const skirtY=y-.009-bend*(.062-.056*front)
       const where=.212+.017*bend
       const gathered=.277+.077*front+.007*sin(z*49)
       const atHip=smooth((y-.268)/.155)
       const y0=skirtY+(gathered-skirtY)*atHip
       const y1=y-.167
       const ease=smooth((y-.421)/.132)
       const fall=y0+(y1-y0)*ease
       r.set(x*(.816+.184*lap)+where*(1-lap),
             fall,z*(1-.047*bend*(1-lap)))
       if(foot)r.set(x+.216,y-.005,z)
       if(name==='laundry'){
          // Rebecca keeps both hands together above the apron.
          const hold=smooth((x-.067)/.058)*smooth((y-.456)/.083)
          r.x+=.056*hold
          r.y+=.019*hold
       }
       if(live)r.lerp(new V(x,y-.167,z),live)
    }else if(y<.568&&live<.999){
       const shoe=g.attributes.bootF.getX(i)
       // His knees almost touch. Ease the labels into the fabric on
       // the inside of each thigh, where the two pieces join again.
       const blend=smooth((z+.038)/.076)
       const which=shoe===0||shoe===1?shoe+(blend-shoe)*smooth((y-.236)/.072):blend
       const a=legs[0],b=legs[1]
       const kneeX0=a.knee.x+(b.knee.x-a.knee.x)*which
       const ax=a.ankle.x+(b.ankle.x-a.ankle.x)*which
       const az=a.ankle.z+(b.ankle.z-a.ankle.z)*which
       // The miller stands with one foot a long way ahead. Rotate
       // around each leg's own rest axis to put both boots on the step.
       const side=2*which-1
       const long=name==='will'||name==='gideon'
       const hip=.286,kneeY=.259,kneeX=.222+.011*side
       const relative=(y-.255)/.2
       const limb=x-kneeX0*(1-relative)
       const thighX=kneeX*(1-relative)+.091*limb
       const thighY=hip*relative+kneeY*(1-relative)+limb
       const t=(y-.047)/.208
       const shinX=x+kneeX-(ax+(kneeX0-ax)*t)+(1-t)*(long?.033:-.013*side)
       const shinY=.038+t*(kneeY-.038)
       const cap=smooth((y-.197)/.114)
       let u=shinX+(thighX-shinX)*cap
       let v=shinY+(thighY-shinY)*cap
       const tucked=smooth((.065-x)/.189)*smooth((y-.285)/.127)
       const cloth=smooth((y-.393)/.149)
       const travel=(1-cloth)*(1-live)
       const weight=travel*(1-.916*tucked)
       r.x+=(u-x)*weight
       r.y+=(v-base)*weight
       r.z+=travel*smooth((.489-y)/.255)*(.069*side-az)
       // Spread the fabric at the point where the thigh rests on wood.
       if(r.x<.159)r.y+=smooth((.159-r.x)/.096)*smooth((y-.29)/.134)*Math.max(0,.253-r.y)*travel
    }
    pts.setXYZ(i,r.x,r.y,r.z)
    delta.setXYZ(i,r.x-x,r.y-y,r.z-z)
 }
 const seat=new T.BufferGeometry()
 seat.setAttribute('position',pts);seat.setIndex(g.index)
 seat.computeVertexNormals()
 const normals=seat.attributes.normal
 for(const part of castVariants.get(g)||[g]){
    part.setAttribute('lapF',delta)
    part.setAttribute('lapN',normals)
 }
}

