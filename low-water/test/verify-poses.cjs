// Measured limits for the passage. Check the actual transforms seen by the
// player, including the seams with props. All distances below are mm except
// the dimensionless length ratios. Angles are in degrees.
const assert=require('node:assert/strict')
module.exports=function verify(study,{whole=false,steady=false}={}){
 const {finite,samples,checks,people,fists}=study
 assert(finite&&samples>0,'Invalid measurement or empty recording')
 let mates=0,arms=0,hands=0,seams=0
 for(const [name,r]of Object.entries(checks)){
    function atMost(key,limit){
       if(r[key]==null)return
       assert(r[key]<=limit,name+' '+key+' reached '+r[key]+' at '+JSON.stringify(r[key+'At']))
    }
    if(name.startsWith('arm/')){
       arms+=r.frames
       atMost('upper',1.001);atMost('lower',1.001)
       atMost('join',.25);atMost('seam',1)
       atMost('wrist',61)
       if(r.seam!=null)seams++
       if(/^arm\/\d+ hand [^/]+\/[01]\/pilot$/.test(name)&&r.frames>60){
          atMost('raw',6)
          mates++
       }
       if(/^arm\/\d+ judith -\/[01]\/fish$/.test(name)&&r.frames>60){
          atMost('raw',8);atMost('speed',4.5)
       }
       if(r.frames>60&&/^arm\/\d+ (walker jasper\/[01]\/duet|caleb martin\/[01]\/pitch|watch watch-list-junior\/1\/(outside|crossing))$/.test(name))atMost('raw',8)
       if(/^arm\/\d+ farmer -\/[01]\/orchard$/.test(name)){
          atMost('raw',3);atMost('flex',135)
       }
       if(/^arm\/\d+ (farmer drover|micah wharfWind)\/[01]\//.test(name)){
          atMost('raw',4);atMost('flex',141)
       }
       if(r.frames>60&&/^arm\/\d+ farmer elias\/[01]\/road$/.test(name))atMost('speed',3.5)
    }
    if(name.startsWith('sleeve/'))atMost('rim',0)
    if(name.startsWith('hand/')){
       hands+=r.frames
       atMost('distort',1.002);atMost('wrist',61)
       atMost('rim',0)
       // A workbench hand left in the wider room once extended a sleeve
       // to the ceiling. Include opposing hands in this check.
       atMost('drape',.24)
       if(name.endsWith('/pitch'))atMost('shown',.765)
       if(steady)atMost('snap',34)
       if(name.endsWith('/duet'))atMost('speed',3.6)
       if(name.endsWith('/picking')){atMost('shown',.758);atMost('speed',3.5)}
       if(name.endsWith(' grip/tread'))atMost('speed',4.8)
    }
 }
 let edges=0
 for(const e of study.events||[]){
    if(e.k!=='edge')continue
    edges++
    if(Math.max(Math.abs(e.u),Math.abs(e.v))>=.78)continue
    // The view cuts into the spyglass. Across the prison grille, a
    // second actor can take his hand away behind an opaque wall.
    if(e.kind==='pilot'&&e.model==='unclasp'&&[4,5,6].includes(e.step)&&e.z<.24)continue
    if(e.kind==='outside'&&e.town==='bread'&&e.model==='palm'&&e.z>1.02)continue
    assert.fail('Hand appeared or disappeared inside the frame '+JSON.stringify(e))
 }
 if(whole){
    assert(people.length>=175&&fists.length>=120,'Incomplete cast or hand sample')
    assert(arms>150000&&hands>30000&&seams>3,'Insufficient arm, hand or seam data')
    assert(mates>=2,'Missing one of the shipmate’s arms')
 }
 return {arms,hands,seams,edges}
}
