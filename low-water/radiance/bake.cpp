// Build a six-layer, ground-relative irradiance field for New Brunswick.
// Three samples per metre for visibility, one probe per square metre per
// layer. Inputs are the transformed meshes from the actual game seed.
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <thread>
#include <vector>
using namespace std;

constexpr int W=752,D=288, P=W*D, K=6;
constexpr int M=3,A=M*W,B=M*D,Y=50*M,J=A*B;
constexpr float Y0=-4, layer[K]={.32f,1.26f,2.82f,5.16f,8.37f,13.75f};
struct vec {
 float x,y,z;
 vec operator+(vec b)const{return {x+b.x,y+b.y,z+b.z};}
 vec operator-(vec b)const{return {x-b.x,y-b.y,z-b.z};}
 vec operator*(float t)const{return {t*x,t*y,t*z};}
 vec operator*(vec b)const{return {x*b.x,y*b.y,z*b.z};}
 vec absV()const{return {fabsf(x),fabsf(y),fabsf(z)};}
 float dot(vec b)const{return x*b.x+y*b.y+z*b.z;}
 float len()const{return sqrtf(dot(*this));}
 vec unit()const{return (*this)*(1.f/max(1.e-6f,len()));}
};
struct source {float id;vec rgb,x,y,z,o;};
struct soil {float y,green;};
static_assert(sizeof(source)==64&&sizeof(soil)==8);
soil ground[4*P];
vec reflectance[256];
int ncol=1;
uint8_t pigment(vec a){
 float best=.0015f;int nearest=0;
 if(ncol>=256)best=1e9f;
 for(int k=1;k<ncol;k++){
   vec d=a-reflectance[k];float d2=d.dot(d);
   if(d2<best){nearest=k;best=d2;}
 }
 if(nearest)return nearest;
 if(ncol>=256)return 1;
 reflectance[ncol]=a;
 return ncol++;
}
uint8_t voxels[J*Y];
struct rng {
 uint32_t state;
 float roll(){state^=state<<13;state^=state>>17;state^=state<<5;return (state>>8)/16777216.f;}
 vec globe(){
   float s=2*roll()-1,t=6.2831853f*roll(),r=sqrtf(max(0.f,1.f-s*s));
   return {r*cosf(t),s,r*sinf(t)};
 }
};
void put(source a,rng& r){
 const int id=(int)a.id;
 const vec offset={336.f,-Y0,24.f};
 bool leaf=id==10,round=id==7||id==8||id==9||id==12;
 float sx=.5f*a.x.len(),sy=.5f*a.y.len(),sz=.5f*a.z.len();
 const vec ax=a.x.unit(),ay=a.y.unit(),az=a.z.unit();
 vec tone=a.rgb;
 if(leaf){
   tone=tone*.59f;
   sx*=.88f;sy*=.89f;sz=1.01f;
 }else if(round){sx*=1.73f;sz*=1.73f;tone=tone*.34f;}
 else{
   const float albedo[]={0,.54f,.54f,.48f,.37f,.57f,.37f,.3f,.4f,.4f,.3f,.47f,.31f,.31f,.15f,.46f,.5f,.42f,.3f,.33f,.42f};
   tone=tone*albedo[id];
 }
 const vec size={max(.13f,sx),max(.14f,sy),max(.13f,sz)};
 const vec ext=ax.absV()*size.x+ay.absV()*size.y+az.absV()*size.z;
 const vec pos=a.o+offset,lo=(pos-ext)*M,hi=(pos+ext)*M;
 const uint8_t c=pigment(tone);
 for(int j=max(0,(int)lo.y);j<=min(Y-1,(int)hi.y);j++)
 for(int k=max(0,(int)lo.z);k<=min(B-1,(int)hi.z);k++)
 for(int i=max(0,(int)lo.x);i<=min(A-1,(int)hi.x);i++){
   vec d=vec{i+.5f,j+.5f,k+.5f}*(1.f/M)-pos;
   float u=fabsf(d.dot(ax)),v=fabsf(d.dot(ay)),w=fabsf(d.dot(az));
   if(u>size.x||v>size.y||w>size.z)continue;
   if(leaf){
      float h=u*u/(sx*sx)+v*v/(sy*sy)+w*w/(sz*sz);
      if(h>1.f||r.roll()>.154f-.092f*h)continue;
   }
   if(round&&u*u/(sx*sx)+w*w/(sz*sz)>1)continue;
   uint8_t& cell=voxels[i+k*A+j*J];
   if(!leaf||!cell)cell=c;
 }
}
void prepare(){
 const auto water=pigment({.071f,.088f,.104f});
 const auto meadow=pigment({.137f,.147f,.054f});
 const auto road=pigment({.209f,.141f,.084f});
 FILE* f=fopen("land.bin","rb");if(!f||fread(ground,8,4*P,f)!=4*P)exit(2);
 fclose(f);
 for(int k=0;k<B;k++)for(int i=0;i<A;i++){
   auto h=ground[(2*i+1)/M+(2*k+1)/M*2*W];
   uint8_t c=h.y<=.03?water:h.green>.4f?meadow:road;
   for(int j=0;j<(int)((max(0.f,h.y)-Y0)*M+.5f);j++)voxels[i+k*A+j*J]=c;
 }
 f=fopen("town.bin","rb");if(!f)exit(3);
 source s;rng r{1112979};
 while(fread(&s,sizeof(s),1,f))put(s,r);
 fclose(f);
 fprintf(stderr,"%d surface colors\n",ncol-1);
}
struct hit {vec p,n;uint8_t tone;};
// All transport is in units of grid cells. The entry face gives the
// bounce normal. Bias departure back into the incident cell, including
// when two boundaries are crossed almost simultaneously.
inline hit trace(vec o,vec d,float span){
 int x=int(o.x),z=int(o.z),y=int(o.y),cell=x+y*J+z*A;
 int sx=d.x>0?1:-1,sy=d.y>0?1:-1,sz=d.z>0?1:-1;
 float dx=1.f/max(.0000001f,fabsf(d.x)),dy=1.f/max(.0000001f,fabsf(d.y)),dz=1.f/max(.0000001f,fabsf(d.z));
 float tx=((d.x>0?x+1:x)-o.x)*dx*sx,ty=((d.y>0?y+1:y)-o.y)*dy*sy,tz=((d.z>0?z+1:z)-o.z)*dz*sz;
 float t;int axis;
 while(true){
   if(tx<ty&&tx<tz){t=tx;tx+=dx;x+=sx;cell+=sx;axis=0;if(unsigned(x)>=A)break;}
   else if(ty<tz){t=ty;ty+=dy;y+=sy;cell+=sy*J;axis=1;if(unsigned(y)>=Y)break;}
   else{t=tz;tz+=dz;z+=sz;cell+=sz*A;axis=2;if(unsigned(z)>=B)break;}
   if(t>span)break;
   uint8_t c=voxels[cell];
   if(c){
     vec n=axis==0?vec{-float(sx),0,0}:axis==1?vec{0,-float(sy),0}:vec{0,0,-float(sz)};
     return {o+d*max(0.f,t-.0007f)+n*.013f,n,c};
   }
 }
 return {};
}
const vec sky={.924f,1.094f,1.28f},beam={4.36f,3.187f,1.91f},sun=vec{-.52f,.56f,-1.f}.unit();
vec direct(const hit& a){
 float dot=a.n.dot(sun);
 if(dot<=0||trace(a.p,sun,42*M).tone)return {};
 return beam*dot;
}
struct probe {vec sky,light;};
vector<probe> baked(P*K);
int rays;
probe integrate(vec o,rng& r){
 if(voxels[(int)o.x+(int)o.z*A+(int)o.y*J])return {{-1,0,0},{}};
 vec ambient{},b{};
 const float phase=r.roll()*6.283185f;
 const float inv=1.f/rays;
 for(int i=0;i<rays;i++){
   float y=2*(i+.5f)*inv-1,f=sqrtf(max(0.f,1.f-y*y)),t=i*2.39996323f+phase;
   vec d={f*cosf(t),y,f*sinf(t)};
   hit a=trace(o,d,39*M);
   if(!a.tone){
     if(y>0)ambient=ambient+vec{1,d.x,d.z};
     else b=b+vec{.228f,.204f,.15f};
     continue;
   }
   // A uniform sample on the unit sphere translated by the surface
   // normal gives a cosine-weighted sample over the surface hemisphere.
   vec d2=(a.n+r.globe()).unit();
   hit c=trace(a.p,d2,23*M);
   vec second=c.tone?
     reflectance[c.tone]*(direct(c)+sky*(.53f+.443f*c.n.y)):
     (d2.y>0?sky:vec{.278f,.232f,.176f});
   b=b+reflectance[a.tone]*(direct(a)+second);
 }
 return {ambient*(2*inv),b*inv};
}
void integrateAll(){
 atomic<int> progress=0;
 auto run=[&](){
   for(;;){
     int j=progress++;
     if(j>=D)break;
     for(int i=0;i<W;i++){
       int p=i+W*j; rng r{uint32_t(p*8039u+834731u)};
       int k=2*i+4*W*j;
       const float base=max(0.f,(ground[k].y+ground[k+1].y+ground[k+2*W].y+ground[k+2*W+1].y)*.25f);
       for(int l=0;l<K;l++){
         vec o={(i+.5f)*M,(base+layer[l]-Y0)*M,(j+.5f)*M};
         baked[p+P*l]=integrate(o,r);
       }
     }
     if(j%24==23)fprintf(stderr,"Row %d/%d\n",j+1,D);
   }
 };
 vector<thread> farm;
 for(int c=0;c<max(1,int(thread::hardware_concurrency())-2);c++)farm.emplace_back(run);
 for(thread& t:farm)t.join();
}
probe smooth(int x,int z,int l){
 const int p=l*P+z*W+x;
 const probe a=baked[p];
 probe result{};float total=0.f;
 for(int j=max(0,z-2);j<=min(D-1,z+2);j++)for(int i=max(0,x-2);i<=min(W-1,x+2);i++){
   auto b=baked[i+j*W+l*P];
   if(b.sky.x<0)continue;
   float r=(i-x)*(i-x)+(j-z)*(j-z);
   float delta=a.sky.x<0?0:fabsf(b.sky.x-a.sky.x);
   float w=expf(-1.44f*r-25.f*delta*delta);
   result.sky=result.sky+b.sky*w;
   result.light=result.light+b.light*w;
   total+=w;
 }
 if(!total)return {{.04f,0.f,0.f},{.052f,.046f,.032f}};
 const float f=(a.sky.x<0?.53f:1.f)/total;
 return {result.sky*f,result.light*f};
}
void output(){
 vector<uint8_t> combined(3*2*P*(K+1));
 auto channel=[](float f){return (uint8_t)(.5f+255*clamp(f,0.f,1.f));};
 auto pixel=[&](int i,int j,vec c){
   auto dest=combined.data()+3*(i+j*W*2);
   dest[0]=channel(c.x);dest[1]=channel(c.y);dest[2]=channel(c.z);
 };
 for(int j=0;j<D;j++)for(int i=0;i<W;i++){
   auto k=2*i+4*W*j;
   const float base=max(0.f,(ground[k].y+ground[k+1].y+ground[k+2*W].y+ground[k+2*W+1].y)*.25f)/32.f;
   pixel(i,D*K+j,{base,base,base});
   pixel(W+i,D*K+j,{base,base,base});
   for(int l=0;l<K;l++){
     auto a=smooth(i,j,l);
     pixel(i,l*D+j,{a.sky.x,.5f+a.sky.y*1.36f,.5f+a.sky.z*1.36f});
     pixel(W+i,l*D+j,{sqrtf(a.light.x*.81f),sqrtf(a.light.y*.81f),sqrtf(a.light.z*.81f)});
   }
 }
 FILE* f=fopen("bounce.rgb","wb");if(!f)exit(4);
 fwrite(combined.data(),1,combined.size(),f);fclose(f);
}
#include "sashes.hpp"
int main(int argc,char** argv){
 rays=argc>1?max(12,atoi(argv[1])):192;
 prepare();
 if(argc>2)glass(atoi(argv[2]));
 if(atoi(argv[1]?argv[1]:"192")){integrateAll();output();}
}
