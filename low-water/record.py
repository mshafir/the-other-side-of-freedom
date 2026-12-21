import os,base64,json,urllib.request as u,subprocess,pathlib
out=pathlib.Path('takes');out.mkdir(exist_ok=True)
lines=[
(7,'Charon','hushed but urgently trying to convince another watchman','I’m sure I saw a man cross the river.'),
(8,'Orus','irritated, dismissing a friend, barely above a whisper','There’s no such thing.'),
(6,'Iapetus','a private prayer, afraid someone will hear, barely breathing','Lord, if you’re listening... let me get home to my wife.'),
(1,'Iapetus','speaking to himself. Young, scared, catching his breath.','Violet must think I drowned. And here I am... close enough to walk home.'),
(32,'Sulafat','busy tavern keeper speaking over her shoulder to a carpenter','King, that bottom board’s loose again. Out past the loading shed, by the orchard. Mind the nails.'),
(33,'Iapetus','quietly amused as he spots an opportunity','Pull the nails now... I can slip right underneath tonight.'),
(34,'Orus','old ferryman giving a young friend practical advice','Watch his feet, son. See where he turns? The sand runs crooked.'),
(35,'Iapetus','quiet discovery, sharing a secret','That’s it. Line the rocks up with the trees.'),
(36,'Charon','calling out over distant water, puzzled','Hold on. What’s that in the water?'),
(9,'Iapetus','profound relief, out of breath, near tears','Thank you, Lord.'),
(18,'Iapetus','a young man whispering to himself in darkness','The split tree. Get past the tavern and I’ll see it.'),
(21,'Charon','shouting at a fleeing stranger','Stop! Come back here!'),
(19,'Orus','listening, startled','You hear that?'),
(20,'Charon','guard calling out cautiously','Who’s there?'),
(22,'Orus','sheepish','Must’ve been the wind.'),
(0,'Charon','calling after a young worker down the road','King! That’s enough for today. Go on, there’s still some light.'),
(4,'Iapetus','surprised and very interested','He took his shoes off. Right there, by that split tree.'),
(5,'Iapetus','a little amazed at himself','All this time I’ve been watching the boats.')]
if __name__=='__main__':
 for i,v,d,t in lines:
  p=out/f'{i}.mp3'
  if p.exists():continue
  payload={'contents':[{'parts':[{'text':f'Naturalistic American historical film performance. Dry single voice, no music. Play it {d}. Speak only this dialogue: {t}'}]}],'generationConfig':{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':v}}}}}
  req=u.Request('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-tts-preview:generateContent',json.dumps(payload).encode(),{'x-goog-api-key':os.environ['GEMINI_API_KEY'],'Content-Type':'application/json'})
  try:
   a=base64.b64decode(json.load(u.urlopen(req,timeout=95))['candidates'][0]['content']['parts'][0]['inlineData']['data'])
   print(i,len(a)/48000,flush=True)
   if 0.4<len(a)/48000<13:subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','24000','-i','-','-af','loudnorm=I=-19:TP=-2:LRA=9','-ar','24000','-b:a','96k',str(p)],input=a,check=True)
  except u.HTTPError as e:print(e.code,json.load(e)['error']['status']);break
