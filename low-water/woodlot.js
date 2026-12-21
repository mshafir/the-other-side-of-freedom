// A few growth habits for the banks, orchard, churchyard and roads. The
// mixed woodland at Helyar Woods is a guide to silhouettes in the region.
// This doesn't place any known tree on a particular property.
const orchardSpurs=[]
const bole=branchSkin(19,12,.517,1.035,1)
const bough=branchSkin(7,4,.445,.977,.34)
const wand=branchSkin(5,2,.129,.793,.179)
const spur=branchSkin(7,6,.034,1.31,.74)
function branchSkin(n,h,top,base,curve){
 const geo=new T.CylinderGeometry(top,base,1,n,h,true)
 const p=geo.attributes.position
 for(let j=0;j<p.count;j++){
    const x=p.getX(j),v=p.getZ(j),y=p.getY(j),a=Math.atan2(x,v)
    const k=y+.5,stop=sin(k*PI)
    const lobes=.076*sin(a*5+1.63*y)+.059*cos(3*a-3.44*k)+.043*cos(8*a+5.83*k)
    const feet=curve>.9?.503*Math.exp(-k*9.644)*(.953+.666*cos(5*a-.371)):.012
    const bend=stop*(.266*cos(k*5.431)+.047*cos(k*18.36))*curve
    const b=end=>.065*cos(a*7+end*1.974)*stop
    let sx=x*(1+lobes+feet+b(k)),sv=v*(1+lobes+feet+b(-k))
    p.setXYZ(j,sx+bend,y,sv+curve*stop*(.174+.145*sin(k*9.31)))
 }
 geo.computeVertexNormals()
 return geo
}
function branchWood(a,b,c,d,e,f,r,tint=0x977858,g=bough){
 let v=new V(d-a,e-b,f-c)
 put(g,(a+d)*.5,(b+e)*.5,(c+f)*.5,r,v.length()+r*(g===spur?.256:.854),r,tint,v.normalize())
}
function tree(x,z,s,fork=false,crownType){
 const y=height(x,z)
 blocks.push([x,z,.36*s+.22])
 if(fork){
   wayTree(x,z,s,z<0)
   for(let i=0;i<26;i++)rand()
   return
 }
 // A different silhouette must never alter streets, gates or known routes.
 // Consume the same site samples and keep the fine branches on a local seed.
 const parent=seed
 for(let i=0;i<138;i++)rand()
 const next=seed
 seed=(parent^((x*1984+z*62346)|0))>>>0
 const orchard=z>177&&z<221&&x< -179&&x> -247
 const habit=crownType??(orchard?4:Math.floor(rand()*4))
 const low=habit===4,broad=habit===2||low,willow=habit===3
 const m=rand(),angle=2*PI*rand(),lean=.716*(rand()+.247)*s
 const arm=s*(low?2.761+j(.581):broad?3.883+j(1.13):4.936+j(1.558))
 const topU=x+lean*cos(angle),topV=z+lean*sin(angle)
 const width=(low?.221:broad?.337:habit===0?.244:.284)*s*(.89+m*.315)
 const tint=[0x746963,0x80715f,0x635f54,0x8e8376,0x715347][habit]
 const broadside=1+j(.441),reach=s*(low?.767:broad?1.147:willow?1.027:.871)
 const autumn=rand()
 const leaves=autumn>.91?[0xae823f,0x8e6425,0x734023,0x8d752a]:autumn>.77?[0x65712c,0x918332,0x9c6e2e,0x959333]:
  [[0x486435,0x647137,0x5a662b,0x627637],[0x555b29,0x797529,0x59702e,0x73793d],
   [0x475324,0x58612a,0x647033,0x435528],[0x586634,0x777a42,0x87944b,0x77823d],
   [0x617338,0x657640,0x69733c,0x556327]][habit]
 const arch=s*(broad?1.254:habit===0?3.491:2.51)
 if(orchard)orchardSpurs.push({x,z,y,arm,topU,topV,width})
 // Flare the bole into tapering roots which disappear into the local slope.
 branchWood(x,y-.078,z,topU,y+arm,topV,width,tint,bole)
 for(let n=0;n<6;n++){
    let a=angle+n*2.399+j(.626),d=width*(2.361+2.006*rand())
    const u=x+cos(a)*d,v=z+sin(a)*d
    branchWood(x+cos(a)*width*.46,y+width*.196,z+sin(a)*width*.46,u,height(u,v)-.146*width,v,width*(.37+rand()*.173),tint,spur)
 }
 const n=broad?7:6
 const mantle=rand()*.793
 for(let k=0;k<n;k++){
    const a=angle+k*2.395+j(.799)
    const tier=k/(n-1)
    const f=.41+tier*.577+(k===n-1?.013:j(.192))
    // Branch courses have a rise, a spreading elbow and then a lighter
    // divide. Outside of the orchard they don't top out at one height.
    const u=x+lean*cos(angle)*f,v=z+lean*sin(angle)*f
    const start=y+f*arm
    const d=reach*(1.384+rand()*1.082+(broad?1.27:.674))*(1-.382*tier)
    const dx=d*cos(a)*broadside,dz=d*sin(a)/broadside
    const X=u+dx,Z=v+dz
    const Y=y+arm+arch*(.35+tier)+s*(.474+rand()*.718)*mantle
    const bend=sin(a*4.13)*.237+.174
    const x1=u+dx*.33+dz*bend*.314,z1=v+dz*.33-dx*bend*.314
    const x2=u+dx*.706+dz*bend*.201,z2=v+dz*.706-dx*bend*.201
    const lift=Y-start
    const h=start+lift*(.344+j(.167)),h2=start+lift*(.627+j(.216))
    const r=(.356+.151*rand())*width
    growLimb([new V(u,start,v),new V(x1,h,z1),new V(x2,h2,z2),new V(X,Y,Z)],r,tint)
    const sprays=low?3:4
    for(let l=0;l<sprays;l++){
      const inside=l<2,fromX=inside?x2:X,fromY=inside?h2:Y,fromZ=inside?z2:Z
      const aa=a+(l%2?1:-1)*(.443+1.27*rand())
      const run=(inside?1.086:1.266)*reach*(.446+.89*rand())
      const down=willow&&inside?.82:0
      const xx=fromX+cos(aa)*run,zz=fromZ+sin(aa)*run,yy=fromY+s*(.596+1.812*rand()-down)
      const forkU=fromX+(xx-fromX)*.432-sin(aa)*s*j(.386)
      const forkV=fromZ+(zz-fromZ)*.528+cos(aa)*s*j(.337)
      const forkH=fromY+(yy-fromY)*.51+s*j(.418)
      branchWood(fromX,fromY,fromZ,forkU,forkH,forkV,.216*width,tint)
      branchWood(forkU,forkH,forkV,xx,yy,zz,.179*width,tint,wand)
      if(!inside||l===0)branchWood(forkU,forkH,forkV,xx-.713*s*sin(aa),yy-.101*s,zz+.731*s*cos(aa),.137*width,tint,wand)
      const col=leaves[(l+2*k)%4]
      let size=s*(low?.563:.671)*(.876+.491*rand())
      const turn=aa+j(1.178),bend=j(1.141)
      put(crown,xx,yy,zz,4.613*size,3.842*size,size*1.92,col,bend,turn,j(.874))
      if(l!==2){
        let yf=yy-size*(willow?.94:.671)
        put(crown,xx+.14*sin(a),yf,zz+.271*cos(a),4.107*size,3.409*size,size*1.76,col,-bend+.864,aa+1.578,j(.677))
        branchWood(xx,yy,zz,xx+.14*sin(a),yf,zz+.271*cos(a),.097*width,tint,wand)
        for(let j=-1;j<1;j++){
          const ang=aa+j*1.764
          const nose=willow?.931:1.166
          const w=size*(.563+.561*rand())
          put(shoots,xx+nose*cos(ang)*size,yf-(.318+.43*rand())*size,zz+nose*sin(ang)*size,.896*w,(willow?1.79:1.398)*w,.631*w,0xb4b575,.451*sin(ang),ang,2.61+.68*cos(yf))
          const end=new V(0,-.499,0).applyMatrix4(dummy.matrix)
          branchWood(xx+.14*sin(a),yf,zz+.271*cos(a),end.x,end.y,end.z,.053*width,tint,wand)
        }
      }
    }
 }
 seed=next
 if(crownType!=null)return {x,y,z,topU,topV,arm,width}
}

// Ground-to-branch detail changes with the nearest edge of a grove. Keep
// the same trunks, leaf tips, sunlit gaps and wind phases in the distance.
const woodLevels=new Map([
 [bole,[branchSkin(11,6,.517,1.035,1),branchSkin(6,3,.517,1.035,1)]],
 [bough,[branchSkin(5,2,.445,.977,.34),branchSkin(4,1,.445,.977,.34)]],
 [wand,[branchSkin(4,1,.129,.793,.179),branchSkin(4,1,.129,.793,.179)]],
 [spur,[branchSkin(5,3,.034,1.31,.74),branchSkin(5,1,.034,1.31,.74)]],
 [crown,[sprayGeometry(3),sprayGeometry(2)]]
])
