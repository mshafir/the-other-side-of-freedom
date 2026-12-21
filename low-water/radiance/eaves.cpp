// Local light and runoff on each of the town's wall planes. Project real
// rotated boxes from the game rather than painting generic dark borders.
// RED holds cosine-weighted visibility, GREEN holds staining below overhangs,
// BLUE holds the footprint of the strongest drips.
#include <algorithm>
#include <array>
#include <cmath>
#include <atomic>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <thread>
#include <vector>
using namespace std;
constexpr int grid=4096,pad=4,margin=42;
struct vec {
 float x,y,z;
 vec operator+(vec a)const{return {x+a.x,y+a.y,z+a.z};}
 vec operator-(vec a)const{return {x-a.x,y-a.y,z-a.z};}
 vec operator*(float a)const{return {x*a,y*a,z*a};}
 float dot(vec a)const{return x*a.x+y*a.y+z*a.z;}
 vec flip()const{return {fabsf(x),fabsf(y),fabsf(z)};}
};
struct box {vec w,h,d,c;};
struct plane {
 float x,z,rx,rz,nx,nz,half,base,height,u,v,scale;
 vec local(vec p)const{return {p.x*rx+p.z*rz,p.y,p.x*nx+p.z*nz};}
 vec center(vec p)const{return local(p-vec{x,base,z})+vec{half,0,0};}
};
static_assert(sizeof(box)==48&&sizeof(plane)==48);
vector<box> objects;
vector<plane> sheets;
vector<uint8_t> atlas(grid*grid*3,0);
template<class T>void readList(const char* path,vector<T>& v){
 FILE* f=fopen(path,"rb");
 if(!f)exit(2);
 T a;
 while(fread(&a,sizeof(a),1,f))v.push_back(a);
 fclose(f);
 if(v.empty())exit(3);
}
float one(float t){return clamp(t,0.f,1.f);}
float dropSeed(int i){
 uint32_t x=(unsigned)i*747796405u+2891336453u;
 x=((x>>((x>>28u)+4u))^x)*277803737u;
 return ((x>>22u)^x)/4294967296.f;
}
void wall(plane a,int count){
 const int res=2*a.scale,gutter=margin+2*pad;
 const int w=int(ceilf(2.f*a.half*a.scale))+2*pad,h=int(ceilf(a.height*a.scale))+2*pad;
 const int width=2*w+2*margin,height=2*h+2*margin;
 vector<float> depth(width*height);
 // Rasterise depth at twice the atlas resolution. The local axes of
 // each beam or frame are its actual orientation, with scale included.
 for(auto t:objects){
   vec p=a.center(t.c);
   if(p.z < -18.f||p.z>18.f||fabsf(p.x-a.half)>a.half+21.f)continue;
   vec i=a.local(t.w),j=a.local(t.h),k=a.local(t.d);
   vec extent=(i.flip()+j.flip()+k.flip())*.5f;
   vec lo=p-extent,hi=p+extent;
   if(lo.z>.614f||hi.z<.022f||lo.x>a.half*2+1||hi.x< -1||lo.y>a.height+1||hi.y< -1)continue;
   const int l=max(0,int(floorf(lo.x*res))+gutter),r=min(width-1,int(ceilf(hi.x*res))+gutter);
   const int b=max(0,int(floorf(lo.y*res))+gutter),u=min(height-1,int(ceilf(hi.y*res))+gutter);
   for(int y=b;y<=u;y++)for(int x=l;x<=r;x++){
     float dx=(x+.5f-gutter)/res-p.x,dy=(y+.5f-gutter)/res-p.y;
     float front=hi.z,back=lo.z;
     for(vec q:{i,j,k}){
       float d=dx*q.x+dy*q.y,s=q.dot(q)*.5f;
       if(fabsf(q.z)<.000001f){if(fabsf(d)>s){front=-1;break;}}
       else{
         float e=p.z-d/q.z,radius=s/fabsf(q.z);
         front=min(front,e+radius);
         back=max(back,e-radius);
       }
     }
     if(front<=back||back>.61f||front<.011f)continue;
     float d=one((.65f-back)/.49f)*min(.46f,front-.008f);
     depth[x+y*width]=max(d,depth[x+y*width]);
   }
 }
 vector<array<float,3>> field(width*height);
 vector<vector<pair<int,float>>> rays;
 // Cosine weighted angular integral. Short projections dominate, with a
 // smooth handoff to the world-space diffuse lighting in the distance.
 for(int q=0;q<count;q++){
   float th=(q+.38f)*6.2831853f/count;
   vector<pair<int,float>> steps;
   for(float s:{1.f,2.2f,3.5f,5.4f,7.3f,10.f,13.f,17.f,22.f,28.f,36.f}){
     int dx=int(roundf(cosf(th)*s)),dy=int(roundf(sinf(th)*s));
     float len=sqrtf(dx*dx+dy*dy);
     float inv=one((38.f-len)/30.f)*res/(len+.35f);
     steps.push_back({dx+dy*width,inv});
   }
   rays.push_back(steps);
 }
 for(int i=margin;i<width-margin;i++){
   float mark=0.f,drips=0.f;
   float wet=.438f+.457f*dropSeed(i+count*819);
   for(int j=height-margin-1;j>=margin;j--){
     int k=i+j*width;
     if(depth[k+width]>.076f&&depth[k+width]-depth[k]>.038f){
       float over=depth[k+width];
       mark=min(.86f,over*2.36f)*wet;
       float slope=fabsf(depth[k+width+1]-depth[k+width-1]);
       drips=min(.89f,slope*4.62f)*wet;
     }
     mark*=.945f;drips*=.978f;
     float c=1.f;
     if(depth[k]<.059f){
       float total=0;
       for(auto& ray:rays){
         float maxSlope=0;
         for(auto [stride,v]:ray)maxSlope=max(maxSlope,depth[k+stride]*v);
         total+=maxSlope*maxSlope/(1.f+maxSlope*maxSlope);
       }
       c=one(1.f-(total/count)*1.64f-min(.27f,depth[k]*5.f));
     }else c=.14f;
     field[k]={c,mark,drips};
   }
 }
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
   int k=margin+2*x+(margin+2*y)*width;
   int off=int(a.u)-pad+x+(int(a.v)-pad+y)*grid;
   if(off<0||off>=grid*grid)abort();
   for(int c=0;c<3;c++)atlas[3*off+c]=uint8_t(.5f+63.75f*(field[k][c]+field[k+1][c]+field[k+width][c]+field[k+width+1][c]));
 }
}
int main(int argc,char** argv){
 const int directions=argc>1?max(4,atoi(argv[1])):22;
 readList("faces.bin",sheets);readList("jambs.bin",objects);
 for(int i=0;i<grid*grid;i++)atlas[3*i]=255;
 atomic<int> active=0;
 auto run=[&](){
   for(;;){
     int i=active++;
     if(i>=int(sheets.size()))return;
     wall(sheets[i],directions);
   }
 };
 vector<thread> jobs;
 for(int k=0;k<max(1,int(thread::hardware_concurrency())-2);k++)jobs.emplace_back(run);
 for(auto& t:jobs)t.join();
 FILE* f=fopen("eaves.rgb","wb");if(!f)exit(4);
 fwrite(atlas.data(),1,atlas.size(),f);fclose(f);
 fprintf(stderr,"%zu surfaces, %zu objects\n",sheets.size(),objects.size());
}
