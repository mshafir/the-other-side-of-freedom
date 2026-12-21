// Indirect light for the Water Street house. Each island describes a
// rectangle in the real scene. A small BVH tests the opening to the sky
// and sunlight on the next wall. Sun on the first surface stays live for
// the player's shadow, moving shutters and the shadow of the sash bars.
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <numeric>
#include <thread>
#include <vector>
using namespace std;
constexpr int size0=2048;
constexpr float pi=3.14159265f,farT=65.f;
struct xyz{
 float x=0,y=0,z=0;
 float operator[](int k)const{return k==0?x:k==1?y:z;}
 xyz operator+(xyz p)const{return {x+p.x,y+p.y,z+p.z};}
 xyz operator-(xyz p)const{return {x-p.x,y-p.y,z-p.z};}
 xyz operator*(xyz p)const{return {x*p.x,y*p.y,z*p.z};}
 xyz operator*(float f)const{return {x*f,y*f,z*f};}
 float dot(xyz p)const{return x*p.x+y*p.y+z*p.z;}
 xyz cross(xyz p)const{return {y*p.z-z*p.y,z*p.x-x*p.z,x*p.y-y*p.x};}
 xyz norm()const{return *this*(1.f/sqrtf(dot(*this)));}
 float sum()const{return x+y+z;}
};
xyz low(xyz a,xyz b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
xyz high(xyz a,xyz b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct rect {xyz o,u,v,colour;float i,j,w,h;};
static_assert(sizeof(rect)==16*sizeof(float));
struct face{
 xyz o,u,v,n,a,b,t,s,albedo,lower,upper,mid;
 int w,h,ox,oy;
 int pixel(int i,int j)const{return (oy+j)*size0+ox+i;}
};
vector<face> panels;
struct cell{xyz lo,hi;int index,count,left,right;};
vector<int> ids;
vector<cell> tree;
int split(int a,int b){
 const int k=int(tree.size());
 tree.push_back({});
 xyz lo{100,100,100},hi{-100,-100,-100},p=lo,q=hi;
 for(int i=a;i<b;i++){
   const face& f=panels[ids[i]];
   lo=low(lo,f.lower);hi=high(hi,f.upper);
   p=low(p,f.mid);q=high(q,f.mid);
 }
 tree[k]={lo,hi,a,b-a,0,0};
 if(b-a>6){
    xyz d=q-p;
    int dim=d.x>=d.y&&d.x>d.z?0:d.y>d.z?1:2;
    const int mid=(a+b)/2;
    nth_element(ids.begin()+a,ids.begin()+mid,ids.begin()+b,[dim](int i,int j){
        return panels[i].mid[dim]<panels[j].mid[dim];
    });
    int l=split(a,mid),r=split(mid,b);
    tree[k].count=0;tree[k].left=l;tree[k].right=r;
 }
 return k;
}
float intersect(const cell& node,xyz origin,xyz inv){
 xyz A=(node.lo-origin)*inv,B=(node.hi-origin)*inv;
 xyz p=low(A,B),q=high(A,B);
 float lo=max(max(p.x,p.y),max(0.f,p.z)),hi=min(min(q.x,q.y),q.z);
 return hi>=lo?lo:farT;
}
struct hit{int id=-1;float t=farT,u=0,v=0;};
hit trace(xyz origin,xyz dir,int skip,bool any=false){
 xyz inv{1.f/(dir.x+1e-22f),1.f/(dir.y+1e-22f),1.f/(dir.z+1e-22f)};
 hit h;
 int todo[45]={0},count=1;
 while(count){
    int node=todo[--count];
    const cell& c=tree[node];
    if(!c.count){
       int a=c.left,b=c.right;
       float l=intersect(tree[a],origin,inv),r=intersect(tree[b],origin,inv);
       if(l<r){
          if(r<h.t)todo[count++]=b;
          if(l<h.t)todo[count++]=a;
       }else{
          if(l<h.t)todo[count++]=a;
          if(r<h.t)todo[count++]=b;
       }
       continue;
    }
    for(int i=c.index;i<c.index+c.count;i++){
       int k=ids[i];if(k==skip)continue;
       const auto& f=panels[k];
       float dot=dir.dot(f.n);
       if(fabsf(dot)<1e-7f)continue;
       xyz v=origin-f.o;
       float t=-v.dot(f.n)/dot;
       if(t>=h.t||t<=.0001f)continue;
       v=v+dir*t;
       float u=v.dot(f.a);
       if(u<-.00001f||u>1.00001f)continue;
       float w=v.dot(f.b);
       if(w<-.00001f||w>1.00001f)continue;
       h={k,t,u,w};
       if(any)return h;
    }
 }
 return h;
}


unsigned hashOf(unsigned x){
 x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;
 return x;
}
vector<xyz> bounced(size0*size0),nextLight(size0*size0),light(size0*size0),sunlight(size0*size0);
const xyz towardSun=xyz{-7.374f,10.61f,-18.539f}.norm();
xyz grey{1.f,1.f,1.f};
int samples=48;
void solve(int k,int pass){
 const auto& f=panels[k];
 const float inv=1.f/samples;
 const float twirl=2.39996323f,c=cosf(twirl),s=sinf(twirl);
 const float straight=max(0.f,f.n.dot(towardSun));
 for(int j=0;j<f.h;j++)for(int i=0;i<f.w;i++){
    const int pos=f.pixel(i,j);
    xyz P=f.o+f.u*((i+.5f)/f.w)+f.v*((j+.5f)/f.h)+f.n*.0016f;
    if(fabsf(P.x)>6.389f||fabsf(P.z)>3.636f||P.y>5.775f||P.y< -2.409f)continue;
    // The non-visible back of a wall should not bleed light into a joint.
    if(!pass&&straight>.001f&&P.y>-.12f&&trace(P,towardSun,k,true).id<0)
       sunlight[pos]=xyz{1.16f,.892f,.534f}*straight;
    xyz irradiance{};
    float shade=0;
    unsigned rng=hashOf(pos+uint32_t(pass)*0x3aedf);
    float phase=rng*(2*pi/4294967296.f);
    float x=cosf(phase),z=sinf(phase);
    float a=hashOf(rng)*(1.f/4294967296.f);
    for(int t=0;t<samples;t++){
       const float co=(t+a)*inv;
       const xyz dir=f.n*sqrtf(co)+(f.t*x+f.s*z)*sqrtf(1-co);
       float u=x*c-z*s;z=x*s+z*c;x=u;
       hit h=trace(P,dir,k);
       if(h.id<0){
          if(pass)continue;
          // Open sky above the far bank, soft reflected daylight from
          // meadow and river, warmer light returned by Water Street.
          const float sky=clamp(dir.y*1.537f+.292f,0.f,1.f);
          xyz ground=dir.z>0?xyz{1.506f,1.297f,1.079f}:xyz{1.258f,1.307f,1.392f};
          const float toward=max(0.f,dir.dot(towardSun));
          xyz bright={4.41f,4.936f,5.713f};
          irradiance=irradiance+ground*(1-sky)+bright*(sky*(.856f+.557f*toward*toward));
          shade+=1.f;
       }else if(pass){
          const auto& p=panels[h.id];
          int px=p.pixel(clamp(int(h.u*p.w),0,p.w-1),clamp(int(h.v*p.h),0,p.h-1));
          irradiance=irradiance+bounced[px]*p.albedo;
       }else{
          shade+=min(1.f,h.t*.826f);
       }
    }
    if(!pass)irradiance=irradiance+xyz{.088f,.068f,.053f}*(shade*(P.y<-.25f?.27f:1.f));
    nextLight[pos]=irradiance*inv;
 }
}
void diffuse(int k,int pass){
 const auto& f=panels[k];
 for(int j=0;j<f.h;j++)for(int i=0;i<f.w;i++){
    const int p=f.pixel(i,j);
    xyz colour{};
    float weight=0;
    const int radius=pass?2:3;
    for(int y=max(j-radius,0);y<=min(j+radius,f.h-1);y++)
     for(int x=max(i-radius,0);x<=min(i+radius,f.w-1);x++){
        int t=f.pixel(x,y);
        const int d=(x-i)*(x-i)+(y-j)*(y-j);
        float a=1.f/(1+.413f*d);
        colour=colour+nextLight[t]*a;weight+=a;
     }
    xyz bounce=colour*(1.f/weight);
    bounced[p]=pass?bounce:bounce+sunlight[p];
    light[p]=light[p]+bounce;
 }
}
void parallel(bool blur,int pass){
 atomic<int> job{0};
 vector<thread> tasks;
 int maxThreads=int(min(12u,max(2u,thread::hardware_concurrency())));
 for(int i=0;i<maxThreads;i++)tasks.emplace_back([&]{
   while(true){
      int start=job.fetch_add(1);
      if(start>=int(panels.size()))break;
      if(blur)diffuse(start,pass);
      else solve(start,pass);
   }
 });
 for(auto &t:tasks)t.join();
}

// Irradiance for objects that cannot be part of the static charts. Pack six
// lobes per sample in the spare rows at the foot of the same atlas. Evaluate
// all lobes with the same rays so rotation through neighbouring axes is calm.
// Layout agrees with caseAir in casework.js. Floors are separate lattices.
void gatherAir(vector<unsigned char>& atlas,int rays){
 constexpr int nx=48,ny=24,nz=30,row=1848;
 const int count=nx*ny*nz;
 const float twirl=2.39996323f,c=cosf(twirl),s=sinf(twirl);
 atomic<int> jobs{0};vector<thread> threads;
 for(unsigned n=0;n<min(12u,max(2u,thread::hardware_concurrency()));n++)threads.emplace_back([&]{
    for(;;){
       int id=jobs.fetch_add(1);
       if(id>=count)break;
       const int i=id%nx,j=id/nx%ny,k=id/(nx*ny),level=j/8;
       const float base=level==0?-2.272f:level==1?.106f:3.046f;
       xyz p={-6.183f+i*.263f,base+(j%8)*(level?.357f:.293f),-3.089f+k*.213f};
       float phase=hashOf(0x5b672U+id)*(2*pi/4294967296.f);
       float x=cosf(phase),z=sinf(phase);
       xyz a[6]{};float weights[6]{};
       for(int t=0;t<rays;t++){
          const float y=(t+.5f)*(2.f/rays)-1.f,r=sqrtf(max(0.f,1.f-y*y));
          const xyz dir{x*r,y,z*r};
          float w=x*c-z*s;z=x*s+z*c;x=w;
          const hit h=trace(p,dir,-1);
          xyz energy{};
          if(h.id<0){
             float sky=clamp(dir.y*1.537f+.292f,0.f,1.f);
             const xyz ground=dir.z>0?xyz{1.506f,1.297f,1.079f}:xyz{1.258f,1.307f,1.392f};
             const float toward=max(0.f,dir.dot(towardSun));
             energy=ground*(1-sky)+xyz{4.41f,4.936f,5.713f}*(sky*(.856f+.557f*toward*toward));
          }else{
             const auto& f=panels[h.id];
             int px=f.pixel(clamp(int(h.u*f.w),0,f.w-1),clamp(int(h.v*f.h),0,f.h-1));
             energy=(light[px]+sunlight[px])*f.albedo;
          }
          energy=energy+xyz{.088f,.068f,.053f}*(min(1.f,h.t*.86f)*(level?1.f:.27f));
          for(int u=0;u<3;u++){
             int face=u*2+(dir[u]<0);
             float factor=fabsf(dir[u]);
             a[face]=a[face]+energy*factor;weights[face]+=factor;
          }
       }
       for(int face=0;face<6;face++){
          xyz e=a[face]*(1.f/max(1.f,weights[face]));
          int offset=((row+k+nz*face)*size0+i+nx*j)*3;
          for(int c=0;c<3;c++)atlas[offset+c]=int(clamp(255.f*sqrtf(e[c]*.673f)+.5f,0.f,255.f));
       }
    }
 });
 for(auto& t:threads)t.join();
 fprintf(stderr,"%d light probes at %d rays per sample\n",count,rays);
}


int main(int argc,char**argv){
 if(argc>1)samples=max(3,atoi(argv[1]));
 const int volume=max(171,samples*3);
 int count=argc>2?max(1,atoi(argv[2])):4;
 FILE *src=fopen("stone.bin","rb");
 if(!src)return 2;
 rect r;size_t area=0;
 while(fread(&r,sizeof(rect),1,src)){
   face f{};
   f.o=r.o;f.u=r.u;f.v=r.v;
   f.a=f.u*(1/f.u.dot(f.u));f.b=f.v*(1/f.v.dot(f.v));
   f.n=f.u.cross(f.v).norm();f.t=f.u.norm();f.s=f.v.norm();
   f.mid=f.o+(f.u+f.v)*.5f;
   f.lower=low(low(f.o,f.o+f.v),low(f.o+f.u,f.o+f.u+f.v))-grey*.00031f;
   f.upper=high(high(f.o,f.o+f.v),high(f.o+f.u,f.o+f.u+f.v))+grey*.00031f;
   f.albedo=low(grey*.79f,grey*.052f+r.colour*.779f);
   f.w=int(r.w);f.h=int(r.h);f.ox=int(r.i);f.oy=int(r.j);
   if(f.ox<2||f.oy<2||f.ox+f.w>size0-2||f.oy+f.h>1844)return 5;
   panels.push_back(f);area+=f.w*f.h;
 }
 fclose(src);
 if(panels.empty())return 3;
 ids.resize(panels.size());iota(ids.begin(),ids.end(),0);
 tree.reserve(panels.size()*2);split(0,int(ids.size()));
 fprintf(stderr,"%zu islands, %zu light samples, %d rays per point\n",panels.size(),area,samples);
 for(int k=0;k<count;k++){
    if(k==1)samples=max(12,samples/3);
    parallel(false,k);parallel(true,k);
    fprintf(stderr,"pass %d finished\n",k);
 }
 vector<unsigned char> bytes(3*size0*size0,0);
 for(const auto& f:panels){
   // All four margins and corners are extended to protect the last row.
   for(int j=-2;j<f.h+2;j++)for(int i=-2;i<f.w+2;i++){
      int p=3*f.pixel(i,j);
      xyz e=light[f.pixel(clamp(i,0,f.w-1),clamp(j,0,f.h-1))];
      for(int k=0;k<3;k++)bytes[p+k]=int(clamp(255.f*sqrtf(e[k]*.673f)+.5f,0.f,255.f));
   }
 }
 gatherAir(bytes,volume);
 FILE *f=fopen("stone.rgb","wb");if(!f)return 4;
 bool ok=fwrite(bytes.data(),1,bytes.size(),f)==bytes.size();fclose(f);return ok?0:3;
}

