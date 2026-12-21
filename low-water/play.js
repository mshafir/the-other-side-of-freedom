// Day discoveries survive rehearsal resets. A river sighting records a bearing only when the player lines it up.
let tidesKnown = false,
  nails = 0,
  studied = 0,
  chart = false,
  watching = false,
  waiting = false,
  riverClock = 0,
  air = 6,
  dive = false,
  winded = false,
  alarm = 0,
  swept = 0,
  pass = 0,
  wet = false;
const slat = groupAt(S,17.5,1.828,56)
const lowBoard = wall(17.5,56,3,.19,1.2)
const nailHeads = [-1,1].map(side=>groupAt(S,17.5+side,2.896,56.117))
const patrolBoats=Array.from({length:3},(_,i)=>{
 const boat=groupAt(S),holder=groupAt(boat)
 part(holder,pole,wood,.639,.902,.136,.036,1.71,.036)
 const light=lamp(holder,.639,1.734,.136,[23,21.5,26.94][i])
 boat.visible=false
 return {boat,holder,light,pace:null,rate:0,receding:null,lead:-26}
})
const {boat:ferry,holder:glow}=patrolBoats[0]
function boatInFord(){return patrolBoats[phase===1?Math.min(2,pass):0].boat}
// As Boston bends his knees and gets back to his feet the camera moves
// with him. Start where he is now, even if he changed his mind mid-dip.
let waterEye=0,changeAt=-100
function changeDepth(){
  waterEye=eye
  changeAt=time
}
function surfaceNow() {
  if (dive) {changeDepth();bedGrip.comeUp();fx(true);atSurface=time;disturb(x,z,1.6)}
  dive = false;
  $("waterline").style.opacity = 0;
  if(master)master.gain.value = muted ? 0 : 1;
}
function toggleDive() {
  if (paused || transition) return;
  if (room || phase >= 2) {
    crouch = !crouch;
    return;
  }
  if (phase === 1 && z < -4 && z > -108) {
    if (dive) {
      surfaceNow();
      return;
    }
    if (winded || air < 1) {
      label("Catch your breath.");
      return;
    }
    changeDepth();dive = true;bedGrip.start();duckedAt=time;disturb(x,z,1.6)
    fx(true);
    if(master)master.gain.value = muted ? 0 : .77;
  } else if (z >= 0 && (!crouch || !solid(x, z))) crouch = !crouch;
}
function resetFord() {
  surfaceNow();changeAt=-100;
  farWatch.reset()
  stoneGrip.reset()
  bankPickup.clear()
  bedGrip.release()
  clearBoat()
  air = 6;
  winded = false;
  swept = 0;
  riverClock = 0;
  pass = 0;
  alarm = 0;
  wet = false;
  $("lung").style.display = "none";
  ferry.visible = false;
}
function rehearse() {
  if(inPrologue)return
  if(activity)return endActivity()
  if (!started || paused || transition || phase > 1) return;
  if(rowTask){cancelRow();return}
  if(!phase&&journey.day<2&&room){if(journey.day===0&&journey.jail<5||journey.day===1&&journey.ferry<5)return label("Step outside and finish your walk. H for a hint.")}
  if(!phase&&!room&&(journey.day===0&&journey.jail<5||journey.day===1&&journey.ferry<5))return dailyHint()
  if (room) {
    if (room === "home") {
      leave();
      resetStreet();
      night = 0;
      light();
      return;
    }
    leave();
  }
  hush()
  action = null;
  chart = false;
  showChart();
  putOffBank()
  if (phase === 0) {
    if(outing())return
    tailWatch=null
    if(journey.watch===2){journey.watch=1;locals.rounds.x=43;locals.rounds.z=45.66}
    fade("Sunday evening  ·  The last meal", () => {
      enter("home");
    });
  } else
    fade("Earlier that afternoon", () => {
      phase = 0;
      journey.mountAt=null;saddleReady()
      night = 0;
      resetFord();
      resetStreet();
      light();
      seen = watching = waiting = false;
      walker = studied===4?110:studied?-route[studied][0]:0;
      label("Earlier that afternoon  ·  Your preparations are still here");
    });
}
function showChart() {
  let m = $("chart");
  m.hidden = !chart;
  if (!chart) return;
  if(z>16){m.hidden=true;chart=false;return}
  fordChart(m)
}
function study(dt) {
  if (phase > 1) {
    chart = false;
    $("chart").hidden = true;
    return;
  }
  if (chart) showChart();
  if (phase) return;
  studyFord(dt)
}
let stroke = -1;
function oars(age) {
  let k = Math.floor(age);
  if (k >= 0 && k < 3 && k !== stroke) {
    const ferry=boatInFord()
    const side=ferry.visible?soundPlace(ferry.position.x,ferry.position.z)*.773:pass%2?-.59:.59
    cue(alternateCue('oar',3),.481,side,.82+Math.random()*.13)
    rustle(871,.61,.132,.112,side)
    note(76,49,.273,.086)
    stroke = k;
  }
  if(k>=3&&stroke!==k&&age-k>.134){
    stroke=k
    if(!dive)return
    // After the three open-air warning strokes only Boston hears this
    // through the water. The nearer blade enters with a knock and a rush.
    const at=boatInFord().position
    const side=soundPlace(at.x,at.z+2.6)*.924
    const close=smooth(1-dist(at.x,at.z+2.6)/19.6)
    cue(alternateCue('oar',3),.513*close,side,.816)
    cue('creak',.311*close,side,.763,.226)
    note(168,107,.178,.101*close,0,side)
    rustle(368,.634,.198*close,.06,side)
  }
}
function river(dt) {
  $("aim").hidden = true;
  if(phase===1&&journey.noticed&&dist(10,4)<11)say('fordWet')
  if (phase !== 1 || z >= -4 || z <= -108) {
    if (wet) {
      surfaceNow();
      wet = false;
      $("lung").style.display = "none";
      $("stance").textContent = "";
    }
    if(phase!==1||z>=-4)for(let p of patrolBoats)p.boat.visible=false
    if(z< -108)sendOff()
    return;
  }
  wet = true;
  riverClock += dt;
  if (dive) {
    air = Math.max(0, air - dt*(journey.kits.strong?.826:1)*(1-.116*bedGrip.atRest()));breatheUnder()
    if (!air) {
      winded = true;
      surfaceNow();
      fx(true);
    }
  } else {
    air = Math.min(6, air + dt * (stoneGrip.held()?2.27:journey.kits.strong?1.724:1.35));
    if (air > 3) winded = false;
  }
  $("waterline").style.opacity = dive ? 1 : 0;
  stoneGrip.present()
  $("lung").style.display = dive||air<5.96 ? "block":"none";
  $("air").style.width = (air / 6) * 100 + "%";
  $("air").style.background = air < 1.6 ? "#efa877" : "#9adddc";
  fordTraffic(dt)
}
