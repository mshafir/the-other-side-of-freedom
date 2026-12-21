from kokoro_onnx import Kokoro
import subprocess
k=Kokoro('/tmp/king-k.onnx','/tmp/king-voices.bin')
for i,(v,t) in enumerate([
('am_eric',"King! That's enough for today. Go on, there's still some light."),
('am_michael',"Violet thinks I'm lost at sea. And here I am, close enough to walk home. If I could get across."),
('bf_emma',"You'll miss the ferry!"),
('bm_george',"Keep your penny. Look, they're walking."),
('am_michael',"He took his shoes off. Right there, by that split tree."),
('am_michael',"All this time I've been watching the boats."),
('am_michael',"Lord, if you're listening... let me get home to my wife."),
('am_eric',"I'm sure I saw a man cross the river."),
('bm_george',"There's no such thing."),
('am_michael',"Thank you, Lord."),
('am_michael',"Daylight soon. I'll lie low here."),
('am_michael',"Staten Island. Just one more river."),
('am_michael',"Too deep. I can feel it pulling me."),
('am_michael',"A branch like that would reach the bottom."),
('am_michael',"I could wait here until it's dark."),
('bm_george',"Come on. Last boat till morning."),
('am_michael',"A boat. And nobody in it."),
('am_michael',"I can see it now. The water breaks where it's shallow."),
('am_michael',"The split tree. If I can get past the tavern, I'll see it."),
('bm_george',"You hear that?"),
('am_eric',"Who's there?"),
('bm_george',"Stop! Come back here!"),
('am_eric',"Must've been the wind."),
('bf_emma',"Another round? Come in, then. You're letting the cold in."),
('bm_george',"I'll take the road. You watch the landing."),
('am_michael',"I could get through there if I moved that box."),
('am_michael',"There's a gap underneath."),
('am_michael',"There. The water breaks over the sand."),
('am_eric',"Did you leave that shutter open?"),
('am_michael',"Violet. I’m coming home."),
('bf_emma',"Take the empty barrels round the back, will you?"),
('bm_george',"Just a minute. I'll come with you.")]):
 if i<18: continue
 a,s=k.create(t,v,speed=.93,lang='en-us')
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(s),'-i','-','-b:a','80k',str(i)+'.mp3'],input=a.tobytes(),check=True)
