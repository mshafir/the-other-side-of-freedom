"""Record dialogue separately from building, with local speech or opt-in Gemini takes."""
import argparse,base64,hashlib,json,os,subprocess,sys,urllib.request as http,urllib.error
from pathlib import Path
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
# External model names are never sent credentials in a URL.
roles={
 'joel':('am_fenrir',1.022,'Puck',''), 'hatty':('af_heart',.972,'Gacrux',''),
 'bess':('af_bella',1.011,'Vindemiatrix',''),
 'crane':('bm_daniel',.963,'Alnilam',''), 'barlow':('bm_george',.942,'Charon',''),
 'martin':('am_liam',1.012,'Zubenelgenubi',''), 'rebecca':('af_nicole',.941,'Gacrux',''),
 'wim':('am_michael',.961,'Rasalgethi',''), 'scudder':('af_bella',.998,'Despina',''),
 'amos':('am_echo',.961,'Algenib',''), 'win':('af_sarah',1.016,'Erinome',''),
 'levi':('am_onyx',.94,'Umbriel',''), 'jemima':('af_jessica',.994,'Callirrhoe',''),
 'passage':('am_michael',1.01,'Alnilam',''), 'drover':('am_fenrir',1.017,'Rasalgethi',''),
 'sentinel':('am_adam',1.011,'Iapetus',''), 'alice':('af_bella',.978,'Vindemiatrix',''),
 'samuel':('am_michael',.981,'Schedar',''), 'lem':('am_echo',1.037,'Achird',''),
 'abby':('af_sky',1.023,'Leda',''), 'perry':('am_echo',.98,'Fenrir',''),
 'price':('am_michael',.948,'Sadaltager',''), 'giles':('am_fenrir',.999,'Puck',''),
 'hal':('am_eric',1.021,'Enceladus',''), 'beth':('af_bella',1.0,'Autonoe',''),
 'hannah':('af_nicole',.966,'Kore',''), 'fenn':('am_onyx',.991,'Orus',''),
 'agnes':('bf_emma',.942,'Gacrux',''),
 'caleb':('am_michael',1.035,'Achird',''), 'mercy':('af_heart',.989,'Gacrux',''),
 'gardener':('bm_daniel',.987,'Sadaltager',''),
 'caulk':('am_liam',.952,'Umbriel',''),
 'bow':('am_adam',1.041,'Alnilam',''),
 'register':('bm_daniel',1.008,'Schedar',''),
 'breadstall':('af_heart',1.011,'Achernar',''), 'chandler':('af_sky',.959,'Despina',''),
 'marketfish':('bm_george',1.023,'Orus',''), 'roots':('am_fenrir',1.013,'Enceladus',''),
 'windfalls':('bf_emma',1.028,'Callirrhoe',''), 'landingfish':('am_onyx',1.056,'Algenib',''),
 'reddish':('af_nicole',1.021,'Sulafat',''), 'rushlight':('am_echo',.99,'Sadaltager',''),
 'netter':('af_bella',.948,'Kore',''), 'ned':('am_fenrir',1.019,'Alnilam',''), 'inspector':('bm_daniel',.953,'Charon',''),
 'miller':('bm_george',.994,'Algieba',''),
 'orchardwife':('af_nicole',.979,'Despina',''),
 'turner':('bm_fable',1.023,'Puck',''), 'guest':('am_santa',.963,'Alnilam',''),
'older':('am_onyx',.90,'Gacrux',''), 'king':('am_michael',.965,'Iapetus',''),
'violet':('af_heart',.974,'Aoede',''), 'prisoner':('am_puck',.93,'Puck',''),
'foreman':('am_eric',1.012,'Charon',''), 'gaoler':('bm_george',1.,'Algenib',''),
'keeper':('bf_emma',1.014,'Sulafat',''), 'ferry':('am_santa',.986,'Orus',''),
'watch':('am_adam',1.04,'Charon',''), 'officer':('bm_daniel',1.05,'Algieba',''),
'hand':('am_echo',1.025,'Fenrir',''), 'scout':('am_fenrir',.99,'Orus',''),
'fruit':('af_kore',.97,'Leda',''), 'bread':('af_sarah',1.042,'Zephyr',''),
'laundry':('bf_alice',.971,'Gacrux',''), 'clerk':('am_liam',1.04,'Enceladus',''),
'forge':('am_onyx',1.013,'Algenib',''), 'groom':('bm_lewis',1.07,'Achird',''),
'sail':('af_river',1.01,'Vindemiatrix',''), 'farmer':('am_eric',.931,'Achird',''),
'wool':('af_bella',.98,'Callirrhoe',''), 'herb':('bf_lily',.982,'Autonoe',''),
'bell':('bm_fable',.96,'Schedar',''), 'fish':('am_fenrir',.941,'Rasalgethi',''),
'coop':('bm_daniel',1.005,'Sadaltager',''), 'inn':('bm_george',.942,'Charon',''),
'needle':('af_jessica',.97,'Despina',''), 'rider':('am_puck',1.064,'Puck',''),
'yeoman':('am_adam',.969,'Umbriel',''), 'buyer':('af_alloy',1.01,'Achernar',''),
'cart':('am_echo',.94,'Umbriel',''), 'apprentice':('af_sky',1.07,'Laomedeia',''),
'mate':('am_eric',.964,'Achird',''), 'cox':('bm_george',.969,'Charon',''),
'friend':('am_echo',.976,'Achird',''), 'agent':('bm_fable',1.078,'Orus',''),
'dealer':('bf_isabella',1.01,'Erinome',''), 'teamster':('am_santa',1.066,'Orus',''),
}
roles.update(jasper=roles['samuel'],cilla=roles['mercy'])
roles.update(relief=roles['yeoman'])
roles.update(philip=roles['caleb'],phoebe=roles['beth'])
roles.update(adrian=roles['bell'],davy=roles['roots'])
roles.update(kipp=roles['dealer'],sol=roles['groom'],toby=roles['perry'],sarah=roles['buyer'],westBoy=roles['wim'],peggy=roles['win'],ralph=roles['amos'])
roles.update(lydia=roles['beth'],della=roles['scudder'],clem=roles['jemima'],matt=roles['coop'])
roles.update(patience=roles['hannah'],silas=roles['giles'])
roles.update(oyster=roles['orchardwife'],lime=roles['levi'])
roles.update(abel=roles['passage'],otis=roles['bow'],below=roles['scout'],driver=roles['teamster'],banks=roles['fenn'],drum=roles['bow'])
roles['older']=('am_onyx',.914,'Algenib','')
direction={
 'philip':"A young man keeping accounts outside the family home. First dry, short of patience with his sister, then careful with a pen that may hurt her.",
 'phoebe':"Young adult woman in her family's half empty house, at first very certain of the tiny details of what she saw that winter. A soft, questioning voice when she sees what remains.",
 'banks':'Footsore infantryman. Tries to get the driver to laugh, in a lot of pain.',
 'driver':'American army teamster who cannot quite bring himself to leave a man behind.',
 'abel':'A cooper carrying the near end of a heavy barrel. Calling out against the noise of the yard.',
 'otis':'A young hired man on the other side of the barrel. Mindful of people walking past.',
 'below':'A stranger inside the county jail. Crouching by the window, just loud enough to be heard by one person a foot away. Quiet, expectant.',
 'drum':'Drummer on the march, speaking without breaking stride.',
 'joel':'A wry young workman, a little impatient, New Jersey. Sometimes his mother can hear him.',
 'hatty':'Middle aged, dry, warm, calling out an open window. She can hear more than her son thinks.',
 'bess':'Young woman on a New Jersey farm. Dry humour, a direct question, a call up to a man on a ladder. Troubled in the telling, keeps it to herself.',
 'barlow':'Middle-aged militia man joking quietly with a stranger across a little table. Warm ordinary American voice, a little wicked, timing of a card player. No stage accent.',
 'crane':'An American man in his early fifties, a county official, a little out of breath from the walk to an inn. Frank, calm, addressing a carpenter. He finds his own position entirely reasonable. No stage accent.',
 'martin':'Young American man in his early twenties speaking to another player across a board. His voice is a little gravelly and moves quickly in an easy, casual, friendly rhythm. Speak at normal conversational volume, beginning immediately on the first word, briskly throughout. No sighs, gasps or laughs.',
 'rebecca':'An American mother, about fifty, talking in private on the front steps of her house. She does not often talk about her son. Slowly finding the words. Calm and clear, slight huskiness. Casual, no theatrical accent.',
 'wim':'Older American man, Dutch family, prosperous merchant retired from trade. A man with a twinkle in his voice, telling his favorite joke at his own expense on a summer evening. Speak clear natural English without accent, like a friend. No sound effects.',
 'scudder':'A local woman about thirty with her hands in her apron. Extremely dry, enjoys a good joke at her father’s expense. Neutral American sound, casual and brisk. No theatrical manner.',
 'amos':'A Black American craftsman about thirty, thoughtful and precise, beginning to trust a stranger with something personal. Low, clear American voice, very conversational and grounded, no stage accent or whispering.',
 'win':'A Black American woman wearing an apron, about forty, catching her breath on her doorstep. She is keeping an eye on the people around her as she talks to a younger neighbor. Warm low everyday voice. No melodrama, no effects.',
 'levi':'Older Black American river worker telling a story over a cup. Easy dry wit and a slow clear speaking voice, measured but intimate, very natural. No theatrical delivery or sound effects.',
 'jemima':'Young American woman who has been on a very long journey by coach. Tired, casual, occasionally convulsed by the absurdity of it all. Keep your voice down, somebody might hear. No laughing or other sound effects.',
 'alice':'An American mother who has walked for two days. Late thirties. Wary of being overheard, covering worry with practicality. Plain, warm, slightly tired spoken American English. No theatrical delivery. Conversational volume, no breath sounds.',
 'passage':'Longtime American riverboatman telling a favorite story to somebody only a few feet away. Late thirties. Knows the whole town. Warm, very dry, with a little mischief. Speak clearly over the wind on the water. Unforced and brisk, no gasps.',
 'sentinel':'A young adult American man on guard duty. He has a cough and would like to go home. More tired than angry, speaking with ordinary everyday authority. Start immediately with the words and no sound effects.',
 'drover':'Horse dealer in late middle age. Casual, humorous, looking after an animal. Slightly raspy conversational American voice.' ,
 'samuel':'A middle-aged American cart driver with a low warm slightly rough voice. Politics makes him cross but his humour is very dry. Conversational, wry, no stage accent. Speak to the passenger beside you clearly, outdoors, over the sound of wheels. No music or effects.',
 'lem':'A Black American man in his early thirties. Talking to a passenger right beside you as you drive a farm cart. Easygoing, a natural storyteller, wry, alert, slyly amused. Clear everyday speech, normal conversational volume. No theatrical delivery.',
 'abby':'Young American woman as a market is closing. She cares about making her mother proud. Direct, quick and dry, slightly shy, no exaggerated accent.',
 'perry':'A young Black American boatman, speaking to a man a little older than he is. Amused, smart, a bit mischievous, thoughtful when he talks about his father. Everyday speech, no stage accent.',
 'price':'Older American cabinetmaker with a raspy, low-pitched voice, winded after walking. He takes a moment before a difficult thought and speaks plainly. Real understated conversation.',
 'giles':'An American carpenter in his twenties, teasing a friend. Tired, curious, dry.',
 'hal':'American farm worker, thirty years old. Brisk, friendly, with his arms full.',
 'beth':'A middle aged woman in a busy American street. A frank, easygoing voice with a touch of exasperation. No stylized accent.',
 'hannah':'A Black American woman in her late thirties. Capable and quietly funny. She is catching her breath as she talks to a neighbor.',
 'fenn':'Middle-aged American butcher. Talking close to another man over street noise, open, curious.',
 'agnes':'Late sixties American grandmother in an empty church. Warm intimate voice with a slight rough edge. She has a little trouble hearing, but she is sharp, with quick dry humor. Speaking to one friend at normal volume, no stage accent, no narration.',
 'caleb':'American furniture maker helping a young man carry a long, heavy bench through a crowded church. He calls out to his friend at the far end of the bench. Clear warm tenor, mildly out of breath, laughing at times, plain and unforced. No period accent.',
 'mercy':'An American seamstress in her forties speaking quietly in an empty church. Intimate, candid with a gentle sense of humor, a little wry, dignified and never preachy. Speak offhand at a natural pace.',
 'bow':'A young American sailor pulling an oar, calling out a correction to a friend five yards away at the back of his boat. Project the voice, short and clear, slightly out of breath.',
 'register':'A male clerk in his late forties, taking names on a busy American wharf. Efficient, distracted, ready to go home. Conversational, brisk and quite matter of fact. No hostility.',
 'breadstall':'Teenage American girl covering for her aunt at a market. Full of mischief but careful who can hear her. Natural speech, warm, no sing-song.',
 'chandler':'A widow selling tallow candles. In her late forties, calm, practical and outspoken, a very keen ear for a crooked deal. American, intimate conversation in a public place.',
 'marketfish':'An American fishmonger with an easy laugh and a voice as dry as paper. Natural and brief, no announcer voice.',
 'roots':'A farm boy selling vegetables. American, quick, a little shy. Speak casually without performing for a crowd.',
 'windfalls':'A wry older woman who runs an orchard stand in a small American town. Warm, quiet, indirect in conversation.',
 'landingfish':'Young waterman splitting yesterday’s catch. Speaks in bursts, stops to think. Plainspoken American, clear and natural.',
 'reddish':'An American woman with a small vegetable patch in her forties. No patience for fools, but generous, intimate.',
 'rushlight':'An old American candlemaker showing a customer his wares, speaking softly and without fuss.',
 'clerk':'A clerk reading a troubling newspaper in a quiet room. Crisp American consonants, voice kept down, gets absorbed in details. Natural, thoughtful, no narrator delivery.',
 'coop':'A barrel maker named Bell, fifty, busy with his work. A dry, warm and lightly gravelly American voice, conversational and alert, slight pauses when reading. No stage accent.',
 'wool':'A young woman used to giving clear instructions in a field full of sheep. Speaks plainly with a smile, brisk and outdoors, everyday American English.',
 'agent':'A sharp spoken linen buyer who dislikes being kept waiting. Measured adult male American voice, precise and quietly commanding, no raised voice.',
 'sail':'A young American woman who runs a sail loft. Wry, confident, quick-witted. Calls out to her crew over the wind. Clear natural speech, a real conversation.',
 'herb':'A kind older neighbor working in a garden, quietly imparting a secret while working with her hands. Lived-in and intimate, plain American speech.',
 'groom':'A young competent groom busy changing horses. American, light quick delivery, keeping his voice calm for the horses. No theatrical accent.',
 'fish':'A fisher in his sixties, low dry voice, smiling at the young fellow beside him on a wharf. Gentle and amused, outdoors, spoken like a local.',
 'needle':'An American seamstress in her thirties, talking to a new acquaintance over a piece of work. A lived-in voice, withdrawn but with a sense of humor. No stage whisper.',
 'dealer':'A storekeeper who has just been accused of overcharging someone. A mature woman, quick and increasingly frustrated, trying to be patient. Conversational, no accent.',
 'buyer':'A woman talking confidentially to a friend at the town market. Everyday American speech, clear with a touch of urgency.',
 'cart':'A wagoner in a tangle, American man in his mid thirties, speaking over the noise of the street. Clear, informal and cheerful.',
 'bread':'A baker, mid thirties, quietly joking with a customer, slightly out of breath. Busy, warm, approachable. No announcer delivery.',
 'laundry':'A woman who has done this job for decades, unhurried, quietly protective. Her tone is matter of fact, occasionally conspiratorial. Warm, everyday delivery.',
 'forge':'A blacksmith with a strong bass voice, speaking clearly over the noise of a workshop. Brisk and practical, always a little hoarse.',
 'fruit':'A stallholder is worried she is being cheated. Wry, sharp, thirty years old. A quick, compact delivery over the market noise.',
 'bell':'A dignified older church sexton. Warm, mild, a little wistful, and careful with his words. Direct, no affected accent or exaggerated emotion.',
 'yeoman':'A middle aged farmer talking to an acquaintance. Plain and understated, easy pace.',
 'rider':'A young man caught out on the road. Quick and anxious, breathless but easy to follow, speaks American English.',
 'teamster':'A middle aged man calling down to a boat from a jetty. His speech is quick, practiced and clear. Always moving on to the next job.',
 'apprentice':'A young working woman at a potter’s wheel. Casual considered American speech. A little shy in company.',
 'inn':'A man who earns a living at an inn. Relaxed, friendly, often amused by his visitors. Conversational American speech in an unhurried voice.',
 'netter':'A forty eight year old Black woman who makes fishing nets for a living in New Jersey. Low and soft-spoken. Kind but worried, getting on with her work. Informal and very grounded, no exaggerated accent.',
 'ned':'Thirty year old Black oyster fisherman, from coastal New Jersey. A little out of breath, close and quiet so nobody hears you, slightly wry even while terrified. Everyday natural speech, no exaggerated accent.',
 'inspector':'A tired customs man with a head cold, calling out from a quay. Natural, conversational and authoritative.',
 'miller':'An aging miller used to being heard over loud machinery. Low and dry, friendly but a bit distracted. Ordinary spoken American English, no affectation.',
 'farmer':'Matter of fact farmer with a slightly gravelly voice calling from a few yards away, warm but direct, no caricature, no overstated accent.',
 'orchardwife':'Older woman considering her words carefully, straightforward and unsentimental. Kind and well spoken, a little tired.', 
 'turner':'Friendly woodworker in his thirties. Pleased to be off work. Calling across a bowling alley outdoors, relaxed, a little competitive, natural.',
 'guest':'A retired soldier, in his fifties. A dry wit, good humor, and a gleeful competitive streak. Calling across a private courtyard.' ,
 'friend':'Middle-aged Black New Yorker, welcoming an old friend he thought was lost at sea. Kind and earthy. Affection and disbelief, natural rhythm.',
 'older':'A Black carpenter, looking back on his twenties. Low voice, gently remembering. Very intimate, matter of fact. No announcer delivery.',
 'king':'A young Black carpenter in his early twenties. Speak under your breath, quick and alert, trying not to be heard. Warm and human, no theatrical accent.',
 'prisoner':'A young man who knows the listener well, seated in stocks, dehydrated. Weak and out of breath. A tiny smile through the pain. Speak quietly, no melodrama.',
 'ferry':'A friendly older working waterman giving tips to a much younger sailor. Call over the sounds of the river with a lived-in gravelly voice.',
 'gaoler':'A watchman, busy and impatient, speaking across a stone yard. No hostility.',
 'foreman':'A middle-aged joiner finishing work. Casually, as though it had just occurred to you.',
 'watch':'A young American man on sentry duty. Weary, talking to a friend.',
 'hand':'An amused sailor calling to a fellow worker on a pier.',
 'gardener':'An older New Jersey orchard hand talking to another worker a few paces away across a fence. He is tired but courteous and wry. Natural American speech, dry humor, with a little lift on the last word when he wants an answer.',
 'caulk':'New Jersey boatbuilder, about thirty-five, tired and a little mystified. He is giving a visitor a straight answer in a dry matter-of-fact voice.',
 'mate':'A young sailor on an exposed deck. Worn thin by hunger, still has a wry sense of humor. Speak with the ease of long friendship.',
 'cox':'A tired man commanding an open boat. Crisp and alert. Matter-of-fact, warm underneath.',
 'violet':'You are hearing the voice of your husband after a long silence. You were afraid he was dead. Shock and breathless relief.',
}
quiet=set('out wife low why answer nightListen watchStart watchLost watchStop far sound brush fly island marsh skiff rope away waWho waCount waTwo waThird waCloseShave dogRoad dawn wheelRoad bakeFew2 bakeReply gateWater farDoubt dayWind dayShift dayAway daySit'.split())
def acting(name,role):
 if name in ('ivBoot','ivCup','ivDoor','ivNow','ivRush'):
  return 'A man in a tavern urgently warning his friend that a visitor might catch them. Quick and quiet, full voice and not a whisper.'
 if name.startswith('iv') and role=='king':
  return 'A young Black American carpenter in a quiet tavern. He likes his trade and takes pride in it. Careful, measured, quite at ease asking to be paid. Speak to a person at the same table.'
 if name.startswith('iv') and role=='keeper':
  return 'An American woman in her early forties who runs a tavern, a little wary about who can overhear. Measured and warm with people she knows, very businesslike with strangers.'
 if name in ('tpYes','tpWhoa','tpTake','tpNear','tpNo','tpOut','tpDare','tpWall','tpSix'):
  return 'Young American man, casually interested in the result of a game. Direct and quick like a friend. Begin on the first word, speak plainly with no laughs, sighs or gasps.'
 if name in ('stoopSon5','stoopSon7','stoopHere5','stoopHere7','stoopName4','stoopWindow','stoopTurn3','tpSide3'):
  return 'Young Black American man who has escaped slavery. Answering somebody right next to you, searching for words. Clear, restrained, conversational. Begin on the first word. No music, no sound effects.'
 if name in ('slipCall','slipHaul','slipAway','slipEasy','slipWet','slipWait','slipHoof','slipFares'):
  return 'A male American worker on a boat. Calling out to someone on the bank, short and loud to be heard over the water. Quick, unaccompanied full voice. Start on the first word, no gasps.'
 if name in ('slipName2','slipSon2','slipWord','slipWord3','slipWord5'):
  return "A young Black American man hoping that a stranger will take a message to his wife, quiet, trying not to be overheard. Speak with private urgency, quite low but clear, no whisper. Start right away."
 if name in ('liftHold','liftAsk','liftHi','liftWave','liftYell','haulHi','haulWave','haulYell','haulSlow','liftStop','haulStop'):
  return 'A man calling out to someone about thirty feet away on a busy American street. Speak up over the wheels of a cart. Lively, warm, projecting clearly, keep it brief. Begin immediately without gasping or sighing.'
 if name in ('liftGlass5','liftGlass6','liftGlass7','liftHome4'):
  return 'An American '+('man in his fifties' if role=='samuel' else 'Black man in his early twenties')+' riding in a cart with another man, each privately reconsidering what they thought of the other. Straightforward, an attentive presence. A small hesitation. Use your natural conversation voice. Clear, no whisper or sighing.'
 if role=='watch' and name.startswith('ember'):
  if name in ('emberLane','emberFoot','emberMind'):
   return 'A young American patrolman. Call out a warning to be heard over a street full of people galloping up the road. Raise your voice, full projection, urgent and fast. Start immediately on the first word.'
  if name in ('emberThanks','emberThanks3','emberLie','emberLie3'):
   return 'A young American man who patrols a busy street. Grateful, smiling, almost embarrassed as you tell this man the news about your brother. Full voiced, friendly. Dry matter-of-fact humor. Quick conversational pace. Start straight off on the first word without a sigh.'
  return 'Young American on patrol. Light and wry, telling a funny story to a stranger a few feet away. A little mischievous. Speak briskly with a natural conversational voice. Start on the first word without a sigh or an intake of breath.'
 if role=='perry' and name in ('coalOffer','coalLift','coalHigh','coalHelp'):
  return 'A young American male boatman, confident and warm, resonant baritone. Passing a bucket to the man in front of him. He has to raise his voice a little to be heard. Clear conversational speech with some urgency.'
 if role=='hannah' and name=='coalGood3':return 'A Black American woman in her thirties calmly reassuring a friend. Clear, gentle and unhurried.'
 if name in 'coalCall coalClear coalA coalB coalOffer coalLift coalHandle coalShort coalWide coalGot coalBehind coalLeft coalBed coalGive coalBack coalWay coalHigh coalSoot coalHelp coalOver coalAway coalReach coalHands'.split():
  return ('A woman' if role in ('abby','hannah','beth') else 'A man')+' in a crowd outdoors. A small fire has just broken out. Calling out urgently, briskly to be heard at a distance of twenty feet. Short, sharp and loud. American accent. Do not scream.'
 if name.startswith('coalStory') and role=='price':
  return direction['price']+' Recalling a memory that is still painfully vivid, soft and matter-of-fact.'
 if name.startswith('ford') or name in ('shoes','tideBusy'):
  if role=='watch':
   return 'An American man on watch. A little weary, trying to get a man to look up. Project across the water. Conversational, brisk, no stage accent.'
  if role=='hand' and name in ('fordHelp','fordLie'):
   return 'A working man calling across the river to a watchman with a joke. Hiding concern. Natural, dry, distinctly amused, American English.'
  if role=='hand':
   return 'An American longshoreman, 41 years old, working on a river bank. Quietly speaking to the fellow at your side. Low, warm and very natural, a dry sense of humor. Keep the voice down.'
  if role=='king':
   return 'An American man aged 23. A private thought, spoken very quietly, wary of the men in the boat. Clear and conversational. No accent affectation.'
 if name.startswith('up') and role=='king' and name not in ('upBite2','upBite4','upAsked'):
  return 'Young Black American man talking to someone at a desk on a river pier. It is suddenly important for you to be heard. You are trying hard to stay polite and keep your voice down. Conversational, spare, alert, no theatrics.'
 if name in ('upCloth','upLeg','upWalk'):
  return 'An American man, middle aged, calling out to an approaching boat from the end of a dock. Lively. Project your voice. Normal speaking speed, no theatrics.'
 if name in ('bc69','bc70','bc71','bc72'):
  return ('Young American woman' if role=='violet' else 'Young Black American man')+' addressing a loved one through a latched door. You recognize the voice you thought you would never hear again. Relieved, disbelieving, soft and intimate.'
 if name in ('dinnerBack','dinnerMilk','dinnerMonday','dinnerNo','dinnerName','dinnerGoodnight','bc48'):
  return 'A fifty year old master carpenter sitting down to supper with a man he keeps in slavery. You want to be obliging. You cannot see how cruel your words sound to him. Low and conversational. No stage accent.'
 if name.startswith('dinner') and role=='king' or name in ('bc50','bc75'):
  return 'A young Black American carpenter. Asking permission to go home to his wife. Keeping your voice level, talking quietly across the table. No stage accent, no whisper.'
 if name in ('bc12','bc27','bc51','bc54','bc74','bc82','bc83','bc10'):
  return direction[role]
 if name in ('bc44','bc45','bc46','bc77','bc78'):
  return 'An amused middle-aged man in a noisy tavern. Concealing a smile, offering to gamble over a cup of beer. Warm, everyday American speech.'
 if name.startswith(('home','apNews')) and role in ('king','violet'):
  return ('Young woman' if role=='violet' else 'Young man')+' speaking privately, softly to the person they love. An unexpected reunion. Grateful, warm, close to tears without raising the voice. Natural and conversational.'
 if role=='king' and name not in quiet:
  if name.startswith('p') and not name.startswith(('post','pocket')):
   if name not in ('pWages2','pWages4','pCloth','pDust'):
    return "A Black American sailor in his early twenties calls over the wind on the water. His voice is pitched slightly high and projects clearly, matter of fact, lively, understated, natural rhythm between friends. Start immediately at the first word, without sighs or gasps."
   return "A young Black American sailor speaks to his companion over the sea wind. He is exhausted and hungry. Dry, understated, wry, still in good spirits. Use clear everyday speech at normal conversational volume in a fully voiced tone."
  return "Young Black American carpenter speaking to another person a few yards away on a busy street. Quiet confidence, natural, wry and down to earth. Everyday speech at full conversational volume."
 return direction.get(role,'Low-key and conversational.')
def request(line,role,name):
 voice=roles[role][2]
 prompt='A film scene, natural modern American English, one unaccompanied dry speaking voice. '+acting(name,role)+' Say only these words, once, with no sound effects.\n'+line
 payload={'contents':[{'parts':[{'text':prompt}]}],'generationConfig':{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':voice}}}}}
 req=http.Request('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-tts-preview:generateContent',json.dumps(payload).encode(),{'x-goog-api-key':os.environ['GEMINI_API_KEY'],'Content-Type':'application/json'})
 result=json.load(http.urlopen(req,timeout=90))
 candidate=result.get('candidates',[{}])[0]
 for part in candidate.get('content',{}).get('parts',[]):
  if part.get('inlineData'):return base64.b64decode(part['inlineData']['data'])
 print('No recording', candidate.get('finishReason','empty'),flush=True)
 return b''
def recording(data,out,fmt,rate):
 temp=out.with_suffix('.part.mp3')
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f',fmt,'-ar',str(rate),'-i','-','-af','highpass=f=55,loudnorm=I=-18.5:TP=-2:LRA=9','-ar','24000','-b:a','72k',str(temp)],input=data,check=True)
 temp.replace(out)
def session_keys(name, role, line):
 # Original name/voice check is shared by both speech passes. A later
 # recording direction changed the studio key for some performances.
 old=hashlib.sha256((str(roles[role])+role+line).encode()).hexdigest()[:16]
 if role=='king' and name not in quiet or role=='watch' and name.startswith('ember'):
  return old, hashlib.sha256((old+acting(name,role)).encode()).hexdigest()[:16]
 return old, old

def main():
 parser=argparse.ArgumentParser()
 parser.add_argument('--studio',action='store_true',help='Only the listed takes, may consume Gemini credit')
 parser.add_argument('names',nargs='*',help='Take names to record. Local mode defaults to all missing performances')
 args=parser.parse_args()
 engine=None
 if args.studio and (not args.names or 'GEMINI_API_KEY' not in os.environ):sys.exit('Provide named takes and set GEMINI_API_KEY.')
 dest=Path('studio' if args.studio else 'voices');dest.mkdir(exist_ok=True)
 catalog={}
 for file in sorted(Path('dialogue').glob('*.txt')):
  for row in file.read_text().splitlines():
   if not row.strip() or row.startswith('#'): continue
   key,role,line=row.split('|')
   if key in catalog:raise ValueError(key)
   catalog[key]=role,line
 ledger=dest/'index.json'
 hashes=json.loads(ledger.read_text()) if ledger.exists() else {}
 for name in args.names or catalog:
  role,line=catalog[name]
  if role not in roles:raise ValueError(role)
  speaker,speed,_,_=roles[role]
  old,studio_hash=session_keys(name,role,line)
  check=studio_hash if args.studio else old
  file=dest/(name+'.mp3')
  if file.exists() and check==hashes.get(name):continue
  if not args.studio and Path('studio',name+'.mp3').exists() and json.loads(Path('studio/index.json').read_text()).get(name) in (studio_hash,old):continue
  if args.studio:
   try:
    raw=request(line,role,name)
   except urllib.error.HTTPError as e:
    print('Gemini',e.code,flush=True)
    break
   except Exception as e:
    print('Gemini',type(e).__name__,flush=True)
    break
   sec=len(raw)/48000
   if not max(.46,len(line.split())*.16)<sec<min(20,3.6+len(line.split())*.84):
    print('Take rejected',name,sec,flush=True)
    continue
   recording(raw,file,'s16le',24000)
  else:
   if engine is None:
    from kokoro_onnx import Kokoro
    engine=Kokoro(os.getenv("KOKORO_MODEL", "/tmp/king-k.onnx"),os.getenv("KOKORO_VOICES", "/tmp/king-voices.bin"))
   raw,rate=engine.create(line,voice=speaker,speed=speed,lang='en-gb' if speaker.startswith('b') else 'en-us')
   sec=len(raw)/rate
   recording(raw.tobytes(),file,'f32le',rate)
  hashes[name]=check
  ledger.write_text(json.dumps(hashes,sort_keys=True,indent=1)+'\n')
  print(name,round(sec,1),flush=True)
if __name__=='__main__':main()

