
// Tin-glazed fireplace tiles. The hand on the reins and the small dog
// give a direction to the scene. Looking through a glass will reverse it.
// Use one sheet, including the plain and damaged pieces.
function fireTiles(parent,hearths){
 const white='#eee7d6',ochre='#cea677',blue='#14447d'
 const cols=6,size=318
 let q=39187
 const rnd=()=>((q=Math.imul(q,1664525)+1013904223>>>0)/4294967296)
 const count=24,rows=4
 const page=painted(g=>{
    function draw(d,tint=blue,width=2,fill=null){
       const path=new Path2D(d)
       if(fill){g.fillStyle=fill;g.fill(path)}
       if(width){g.strokeStyle=tint;g.lineWidth=width;g.stroke(path)}
    }
    function bluewash(d,a=.71,width=2.56){
       g.save();g.globalAlpha*=a
       draw(d,blue,width,'rgba(34,85,133,.57)');g.restore()
       g.save();g.globalAlpha*=.271;g.translate(2,-1);draw(d,blue,3.16);g.restore()
    }
    function dot(x,y,r,tint=blue){
       g.fillStyle=tint;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
    }
    function rider(){
       // Far pair of legs, mane and tail.
       bluewash('M88 161Q79 189 94 192L111 213 111 223 122 224 115 210 103 187 121 166Z',.666)
       bluewash('M154 170L176 181 172 201 167 209 172 213 181 202 189 176 170 154Z',.689)
       bluewash('M98 145Q69 125 61 155T46 188Q57 189 65 175T76 152Q68 183 57 196Q73 183 78 159Q83 141 94 159',.95,3.6)
       // Rounded barrel, neck, bent head, blaze.
       bluewash('M90 149 Q102 132 128 141 L153 140 Q170 101 193 109 L199 99 200 111 206 102 204 117 Q213 123 214 138 L220 147 Q216 156 208 151 L184 135 Q185 160 171 173 L137 178 121 172 103 185 92 200 74 222 64 220 77 211 82 193 91 173 Q79 159 90 149Z',.914)
       bluewash('M166 166L204 157 224 167 228 175 217 171 203 166 173 181 156 176',.917,3.1)
       draw('M183 121Q174 127 169 142M180 115L156 141M177 116L152 133M169 123L150 132M197 123L209 140 215 139M97 171Q121 166 114 152M122 170Q144 172 155 162',blue,3.05)
       draw('M202 119L214 140M96 150Q104 143 117 150M165 147L173 128M142 163L155 165',white,3.1)
       dot(203,128,2.2);dot(212,146,1.69)
       draw('M213 148Q178 150 155 112M209 145Q173 151 153 116',blue,1.43)
       // General impression of an older rider, no regiment.
       bluewash('M114 138L156 136 152 162 121 160Z',.798)
       bluewash('M128 91Q114 121 106 135 L133 139 144 150 146 168 140 177 158 178 163 174 154 168 155 144 141 131 144 108 156 119 163 112 148 103 143 91Z',1,3.67)
       draw('M135 115L132 132M119 132L132 114M129 147L142 141M138 104L151 117',white,2.8)
       bluewash('M127 77L129 93 139 98 145 94 146 90 150 88 145 85 144 74Z',.704)
       bluewash('M112 75L130 73 131 63 145 61 145 71 162 69Q146 81 112 75Z',1,4.89)
       draw('M130 79Q120 82 123 98M125 79L119 95',blue,4.66)
       dot(143,83,1.75)
       // A barking dog on the verge.
       bluewash('M201 226L212 211 221 207 227 192 216 183 216 179 233 183 241 193 238 208 258 210 274 198 268 210 257 216 260 224 254 229 244 217 229 218 220 217 212 229Z',.997)
       draw('M235 187Q230 199 239 197',blue,3.91)
       for(let k=0;k<13;k++)draw('M'+(51+rnd()*165)+' '+(225+rnd()*9)+' l'+(9+rnd()*31)+' -1',blue,1.4+rnd()*2.8)
    }
    function shore(i){
       const u=97+rnd()*53
       g.save();g.translate(u,182)
       if(i%3===0){
          bluewash('M-28 7L-11 -83 13 -83 29 7Z')
          bluewash('M-20 -76L3 -103 23 -76Z')
          for(let k=0;k<4;k++){
             g.save();g.translate(2,-81);g.rotate(k*HALF+.54)
             bluewash('M-2 0L-2 66 12 63 7 15Z',.773);g.restore()
          }
          draw('M-4 -2L-4 -29M9 -48L12 -38',blue,6.184)
       }else if(i%3===1){
          bluewash('M-59 7L61 7 49 19 -50 17Z')
          draw('M-11 4L-11 -97M23 6L23 -69',blue,3.54)
          bluewash('M-8 -87Q25 -58 10 -7L-8 0 M-17 -62L-18 -9 -45 -12Z')
          draw('M26 -55L48 0 23 -4',blue,2.82)
          bluewash('M-12 -92Q-16 -101 -44 -91L-14 -83Z',.849)
       }else{
          bluewash('M-43 4L-43 -37 -26 -58 27 -55 41 -37 41 6Z')
          draw('M-49 -35L46 -35M-28 -35L-28 2 M1 -25L1 -3 M22 -27L22 -12',blue,5)
          bluewash('M27 -9L52 -84 58 -76 48 -43 65 -66 51 -21 44 -4Z')
          for(let k=0;k<49;k++)dot(53+52*(rnd()-.5),-63+rnd()*49,rnd()*5,'#426691')
       }
       for(let k=0;k<24;k++){
          g.globalAlpha=.41+.33*rnd()
          draw('M'+(-91+rnd()*113)+' '+(14+33*rnd())+' l'+(21+46*rnd())+' '+jig(),blue,.75+2.62*rnd())
       }
       g.restore()
       for(let k=0;k<4;k++)draw('M'+(174+53*rnd())+' '+(86+46*rnd())+'q6 -1 8 7q1 -5 10 -6',blue,1.4)
    }
    const jig=()=>rnd()*4-2

    for(let i=0;i<count;i++){
       g.save()
       g.translate(i%cols*size,Math.floor(i/cols)*size)
       g.beginPath();g.rect(0,0,size,size);g.clip()
       let n=rnd()
       g.fillStyle=[white,'#e0e2d7','#e8e5d3','#e5e6dc','#deded3'][(rnd()*5)|0]
       g.fillRect(0,0,size,size)
       g.lineCap=g.lineJoin='round'
       if(i<18){
          g.save()
          g.translate(159+jig(),159+jig());g.rotate(.012*jig())
          g.globalAlpha=.794+n*.148
          if(i===1)g.scale(-1,1)
          g.translate(-159,-159)
          if(i<2)rider()
          else shore(i)
          g.restore()
          for(let c=0;c<4;c++){
             g.save()
             g.translate(c===1||c===2?size:0,c>=2?size:0)
             g.rotate(c*HALF)
             g.translate(jig(),jig())
             g.globalAlpha=.7+.278*rnd()
             draw('M13 13Q31 14 36 36Q16 31 13 13Z',blue,4,'#3866a0')
             draw('M36 35C69 44 68 9 45 14Q32 19 49 24 M36 36C45 68 11 69 14 46Q21 33 24 50',blue,4.07)
             draw('M37 36Q46 44 55 53',blue,3.19)
             dot(24,62,3);dot(62,23,3);dot(58,56,3)
             g.restore()
          }
       }
       for(let j=0;j<2510;j++){
          g.globalAlpha=.023+rnd()*.167
          g.fillStyle=rnd()>.411?'#ffffff':'#64401b'
          g.fillRect(rnd()*318,rnd()*318,.68+rnd()*2,.86+rnd())
       }
       g.globalAlpha=1
       for(let k=0;k<4;k++){
          let color=g.createLinearGradient(0,0,0,23)
          color.addColorStop(0,'rgba(59,39,14,.48)')
          color.addColorStop(.41,'rgba(87,64,36,.066)')
          color.addColorStop(1,'rgba(102,75,31,0)')
          g.fillStyle=color;g.fillRect(0,0,318,23)
          for(let k=0;k<9;k++)dot(rnd()*318,-rnd()*6,2+rnd()*7,ochre)
          g.translate(size,0);g.rotate(HALF)
       }
       g.globalAlpha=.3
       const cracks=i===0||i===9||i>21?6:2
       for(let j=0;j<cracks;j++){
          let a=rnd()*size,b=0
          const L=(8+rnd()*11),drift=1.13+jig()*2.51
          let path='M'+a+' 0'
          for(let m=0;m<L;m++){
             a+=jig()*5+drift;b+=rnd()*11
             path+=' L'+a+' '+b
          }
          draw(path,'#634b3b',.46+rnd())
          g.translate(size,0);g.rotate(HALF)
       }
       g.restore()
    }
 },cols*size,rows*size)
 page.anisotropy=4
 const mat=new T.MeshStandardMaterial({color:0xfffefa,map:page,roughness:.32,
   emissive:0xf1e5d3,emissiveMap:page,emissiveIntensity:.119})
 const blank=new RoundedBoxGeometry(.122,.126,.0206,1,.00161)
 const subjects=[]
 subjects.frames=[]
 for(let h of hearths){
    const root=groupAt(parent,h.x,h.y,h.z)
    root.rotation.y=-h.s*HALF
    const fixed=[]
    const show=h.kind!=='pale',special=h.kind==='horse'
    function tile(a,b,w=.122,index,hand){
       if(index==null)index=show?2+(16*rnd()|0):18+(rnd()*6|0)
       const geo=blank.clone()
       const attr=geo.attributes
       for(let k=0;k<attr.position.count;k++){
          let u=clamp(.5+attr.position.getX(k)/.126)
          let v=clamp(.5+attr.position.getY(k)/.13)
          attr.uv.setXY(k,(index%cols+u)/cols,1-(Math.floor(index/cols)+1-v)/rows)
       }
       const obj=new T.Mesh(geo,mat)
       obj.scale.x=w/.122
       obj.position.set(a,b,.057+rnd()*.0016)
       obj.rotation.set(.013*(rnd()-.5),.019*(rnd()-.5),.024*(rnd()-.5))
       if(!hand&&special&&index%3!==2)subjects.frames.push({
          letter:index%3===1?'silSail':'silMills',
          world:new V(h.x-h.s*.069,h.y+b,h.z+h.s*a)
       })
       if(hand){
          obj.receiveShadow=true
          root.add(obj)
          subjects.push({obj,hand,rest:obj.position.clone(),rotation:obj.rotation.clone(),
            world:new V(h.x-h.s*.069,h.y+b,h.z+h.s*a)})
       }else{
          obj.updateMatrix()
          fixed.push(geo.applyMatrix4(obj.matrix))
       }
    }
    for(let s of [-1,1])for(let i=0;i<(show?2:1);i++)for(let j=0;j<7;j++){
       let hand=special&&!i&&j===4?s:0
       tile(s*(.585+i*.126),.007+(j+.5)*.1298,.122,
         hand?s>0?0:1:null,hand)
    }
    const wid=show?.1284:.13,n=show?12:10
    for(let i=0;i<n;i++)tile((i-(n-1)/2)*wid,.98,wid-.004)
    const o=mesh(joinGeometry(fixed),mat,root)
    o.receiveShadow=true
 }
 return subjects
}

