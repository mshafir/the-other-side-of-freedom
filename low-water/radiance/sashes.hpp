// Bake an outward-facing hemisphere per sash. The shader interpolates
// the reflected direction over the pane. Short rays are given a small bias
// to keep the window's own trim out of the low-resolution voxel grid.
struct pane {vec p,n;};
void glass(int n){
 const int cols=42,rows=51,w=96,h=64;
 vector<pane> place;
 FILE* f=fopen("panes.bin","rb");
 if(!f)exit(8);
 pane tmp;
 while(fread(&tmp,sizeof(tmp),1,f))place.push_back(tmp);
 fclose(f);
 if(place.size()>cols*rows)exit(9);
 vector<uint8_t> image(3*cols*w*rows*h);
 auto channel=[](float k){return uint8_t(.5f+255.f*sqrtf(clamp(k,0.f,1.f)));};
 atomic<int> progress=0;
 auto run=[&](){
   for(;;){
     int k=progress++;
     if(k>=int(place.size()))break;
     auto s=place[k];
     vec origin=(s.p+s.n*.292f+vec{336.f,-Y0,24.f})*M;
     bool valid=origin.x>=.5f&&origin.x<A-1.f&&origin.y>=.5f&&origin.y<Y-1.f&&origin.z>=.5f&&origin.z<B-1.f;
     vec right={s.n.z,0.f,-s.n.x};
     rng gen{2823938u*(k+1u)+7175u};
     const int samples=max(n,1);
     for(int j=0;j<h;j++)for(int i=0;i<w;i++){
       int dest=3*((k%cols)*w+i+((k/cols)*h+j)*w*cols);
       vec total{};
       for(int v=0;v<samples;v++){
         float u=3.14159265f*((i+gen.roll())/w-.5f);
         float p=3.14159265f*((j+gen.roll())/h-.5f);
         vec d=(right*sinf(u)+s.n*cosf(u))*cosf(p)+vec{0.f,sinf(p),0.f};
         auto a=valid?trace(origin,d,74.f*M):hit{};
         float f=1.f-min(.65f,max(0.f,d.y)*1.7f);
         vec over={.529f+.291f*f,.642f+.193f*f,.783f+.102f*f};
         if(a.tone){
           float r=(a.p-origin).len()/M;
           vec d2=(a.n+gen.globe()).unit();
           float env=trace(a.p,d2,9*M).tone?.31f:1.f;
           vec indirect={.37f,.431f,.49f};
           vec light=reflectance[a.tone]*((indirect*(.45f+.55f*env))+
             direct(a)*.166f)*(.91f+.21f*a.n.y);
           float mix=.026f+.233f*min(1.f,r/45.f);
           total=total+light*(1.f-mix)+over*mix;
         }else if(d.y<-.004f)total=total+vec{.131f,.151f,.124f};
         else total=total+over;
       }
       total=total*(1.f/samples);
       image[dest]=channel(total.x);image[dest+1]=channel(total.y);image[dest+2]=channel(total.z);
     }
   }
 };
 vector<thread> jobs;
 for(int k=0;k<max(1,int(thread::hardware_concurrency())-2);k++)jobs.emplace_back(run);
 for(thread& t:jobs)t.join();
 f=fopen("sashes.rgb","wb");if(!f)exit(10);
 fwrite(image.data(),1,image.size(),f);fclose(f);
 fprintf(stderr,"%d sash views at %dx%d\n",(int)place.size(),w,h);
}

