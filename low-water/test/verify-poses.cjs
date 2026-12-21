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
    }
    if(name.startsWith('sleeve/'))atMost('rim',0)
    if(name.startsWith('hand/')){
       hands+=r.frames
       atMost('distort',1.002);atMost('wrist',61)
       atMost('rim',0)
       if(steady)atMost('snap',34)
    }
 }
 if(whole){
    assert(people.length>=175&&fists.length>=120,'Incomplete cast or hand sample')
    assert(arms>150000&&hands>30000&&seams>3,'Insufficient arm, hand or seam data')
    assert(mates>=2,'Missing one of the shipmate’s arms')
 }
 return {arms,hands,seams}
}
