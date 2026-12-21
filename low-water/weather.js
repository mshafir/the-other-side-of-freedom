// Atmospheric differences mark returning to the same place on successive
// walks. No date, hour or weather record is asserted by this treatment.
// River arrival, a damp afternoon, a break in the clouds, Sunday evening,
// moonlight, first light on the road and the second evening.
// Cover, falling water, water in the ground, clock. Render, sound and
// people in the street all respond to the same intervals.
const squall={value:new T.Vector4()}
squall.value.clone=()=>squall.value
const rainLight=new T.Color(0x94a5b1),leadSky=new T.Color(0xd9efff),underRain=new T.Color(0x977e69)
const airMass={value:new T.Vector4(0,0,1,0)}
const cloudShadow={value:new T.Vector4()}
airMass.value.clone=()=>airMass.value
cloudShadow.value.clone=()=>cloudShadow.value
const honey=new T.Color(0xffb068),dawnGrey=new T.Color(0xb2c3d7),dawnSky=new T.Color(0xf3b698)
const localHours=[
 [-.52,.56,-1],[-.603,.267,-1],[.604,.477,-1],[-.82,.66,-1],[-1,.769,-.406],
 [-1,.303,-.266],[-.52,.56,-1],[.84,.257,-.447],[-.912,.316,.054],[-.52,.56,-1]
]
function daylightScheme(){
 if(phase===2&&journey?.rest)return 7
 if(inPrologue)return activity?.kind==='landing'?3:night>.27?1:2
 if(!started&&!SIMULATION)return 0
 if(phase===1||night>.966)return 6
 if(phase===2)return 7
 if(phase===3)return 8
 if(phase)return 9
 return journey?.day===2?5:journey?.day===1?4:0
}
function timeOfWalk(){
 const hour=daylightScheme()
 const wet=airMass.value
 const wx=clamp(night)
 const wane=clamp(1-wx)
 wet.set(0,0,.84,0)
 if(hour===3){
   wet.set(0,.336,.917,.276)
   S.fog.color.setHex(0xd6cab6)
   amb.intensity=1.62
   sun.color.set(0xffe4bf)
   sun.intensity=4.12
 }else if(hour===4){
   wet.set(0,1,.322,.291)
   sun.color.setHex(0xffeaca)
   sun.intensity=4.736
   amb.color.setHex(0xc1dcff)
   amb.groundColor.setHex(0x9f8266)
   amb.intensity=1.557
   S.fog.color.setHex(0xc6d8d9)
   S.fog.density=.00461
 }else if(hour===5){
   const late=clamp((wx-.134)/.246)
   wet.set(.537+.463*late,.151,.174,.176)
   sun.color.setHex(0xffcc82).lerp(honey,late)
   sun.intensity=4.647-late*1.13
   amb.color.setHex(0xc6d6f1).lerp(dawnGrey,late)
   amb.intensity=1.47-late*.176
   amb.groundColor.setHex(0x998061)
   S.fog.color.setHex(0xe8c497).lerp(dawnSky,.84*late)
   S.fog.density=.00534+.00045*late
 }else if(hour===7||hour===8){
   const morning=hour===7
   const band=morning?1-smooth((wx-.186)/.728):1-smooth((wx-.427)/.521)
   wet.set(band*(morning?.43:.852),.19*band,morning?.721:.246,0)
   if(morning&&journey?.rest){
      const noon=smooth(1-Math.abs(2*hideHour-1))
      const evening=smooth((hideHour-.694)/.306)
      wet.set(.35-noon*.25+.48*evening,.29+noon*.41,.751-evening*.416,.081+noon*.203)
      sun.intensity=2.81+1.861*noon-1.42*evening
      sun.color.setHex(0xffd3a1).lerp(new T.Color(0xffeec3),noon).lerp(honey,evening)
      amb.intensity=1.1+.266*noon-.18*evening
      amb.color.setHex(0xc3daf1)
      amb.groundColor.setHex(0xa88266)
      S.fog.color.setHex(0xd3d2c2).lerp(dawnSky,evening).lerp(new T.Color(0xc7dae4),noon)
      S.fog.density=.0091+.0034*(1-noon)
   }else if(morning){
      sun.color.lerp(new T.Color(0xffcdaa),band)
      amb.color.lerp(new T.Color(0xbadaf8),band*.678)
      S.fog.color.lerp(new T.Color(0xbfcdd3),band*.747)
      S.fog.density=.0081+.00229*band
   }else{
      sun.color.lerp(honey,band)
      S.fog.color.lerp(dawnSky,band*.544)
   }
 }else if(hour===0){
   wet.set(0,.137,1,.254)
   S.fog.density=.00613+.0013*wx
   sun.intensity+=.127*wane
   amb.intensity+=.146*wane
 }else if(hour===6){
   wet.set(0,0,.494,0)
 }
 const q=squall.value
 if(q.x>0&&hour!==3&&!inPrologue&&!phase){
    wet.w*=1-.83*q.x
    wet.z+=q.z*(1-wet.z)
    sun.color.lerp(leadSky,.741*q.x)
    sun.intensity*=1-.866*q.x
    amb.intensity+=.567*q.x
    amb.color.lerp(leadSky,.771*q.x)
    amb.groundColor.lerp(underRain,.462*q.x)
    S.fog.color.lerp(rainLight,.83*q.x)
    S.fog.density+=.00315*q.x+.00454*q.y
 }
}
// Approximate the shadow of large clouds at the scale of a few buildings.
// The same world location moves through shade on masonry, a hat or a road.
function movingWeather(u){
 const t=(started?time:coverTime)*.17
 const solar=u===7&&journey.rest?shelterSky():localHours[u]
 cloudShadow.value.set(t,airMass.value.w,solar[0]/solar[1],solar[2]/solar[1])
}
