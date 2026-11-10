/* Marcação A/B: executada pelo único roteador dos MOVEs, nunca por um segundo escritor. */
var marking = null;
var markingSerial = Engine.getChannelValue(2,197);
var markingStatus = 0;
function markingOwnPower(value) {
 if(!marking)return false;
 if(Engine.isFunctionRunning(884)||Engine.isFunctionRunning(885))marking.powerSyncUntil=Date.now()+400;
 return value===255 || (value===254 && Date.now()<(marking.powerSyncUntil||0));
}
function markingRead(index) { return Engine.getChannelValue(2,176+index); }
function markingTargets(offset) {
 var result=[];
 for(var m=0;m<4;m++)result.push(pair(53760-Math.max(0,Math.min(100,markingRead(offset+m*2)))*20480/100,4352+Math.max(0,Math.min(100,markingRead(offset+m*2+1)))*28160/100));
 return result;
}
function markingSyncPads() {
 for(var m=0;m<4;m++)padTargets[m]=manualInput(requests[m]);
 pendingPadSync=true;
}
function markingCancel(reason,keepDark) {
 Engine.setFixture(41,11,reason||0);
 if(!marking)return;
 if(marking.phase===3&&!keepDark)for(var m=0;m<4;m++)Engine.setFixture(fixtures[m],5,255);
 marking=null;markingStatus=0;markingSyncPads();
}
function markingStart() {
 markingCancel();
 if(markingRead(17)<=markingRead(16)){markingStatus=7;return;}
 for(var sync=884;sync<=887;sync++)Engine.stopFunction(sync);
 Engine.startFunction(884);Engine.startFunction(885);
 powerTarget=255;pendingPowerSync=true;
 for(var m=0;m<4;m++){Engine.setFixture(fixtures[m],5,255);Engine.setFixture(fixtures[m],6,0);}
 for(var f=638;f<=642;f++)Engine.stopFunction(f);
 mode=-1;
 marking={started:Date.now(),from:requests.map(function(p){return p.slice();}),a:markingTargets(0),b:markingTargets(8),fast:Math.max(1,Math.min(10,markingRead(16)))*1000,slow:Math.max(3,Math.min(120,markingRead(17)))*1000,pulse:Math.max(1,Math.min(10,markingRead(18)))*100,postFlashWait:Math.max(0,Math.min(120,markingRead(19)))*1000,phase:0};
 previous=inputPositions();
}
function markingInterpolate(from,to,fraction,smooth) {
 var t=Math.max(0,Math.min(1,fraction));if(smooth)t=t*t*(3-2*t);
 for(var m=0;m<4;m++){
  var x=(from[m][0]*256+from[m][1])*(1-t)+(to[m][0]*256+to[m][1])*t;
  var y=(from[m][2]*256+from[m][3])*(1-t)+(to[m][2]*256+to[m][3])*t;
  writePosition(m,pair(x,y));
 }
}
function markingTick() {
 var serial=markingRead(21);
 if(serial!==markingSerial){markingSerial=serial;if(markingRead(20)===1)markingStart();else {markingCancel();markingStatus=0;}}
 if(!marking)return;
 var now=Date.now(),elapsed=now-marking.started;
 var phase=marking.phase||1;
 var duration=phase===1?marking.fast:phase===2?2000:phase===4?marking.postFlashWait:phase===3?marking.pulse:marking.slow;
 if(elapsed>=duration){
  if(phase===1)markingInterpolate(marking.a,marking.a,1,false);
  if(phase===5)markingInterpolate(marking.b,marking.b,1,false);
  phase++;if(phase===4&&marking.postFlashWait===0)phase=5;marking.started=now;elapsed=0;
 }
 if(phase!==marking.phase){
  for(var m=0;m<4;m++)Engine.setFixture(fixtures[m],5,phase===3?0:255);
  marking.phase=phase;markingStatus=phase;
 }
 if(phase===1)markingInterpolate(marking.from,marking.a,elapsed/marking.fast,true);
 else if(phase<5)markingInterpolate(marking.a,marking.a,1,false);
 else if(phase===5)markingInterpolate(marking.a,marking.b,elapsed/marking.slow,false);
 if(phase===6){marking=null;markingSyncPads();}
}
function markingWatchPending() {
 if(!marking||!pendingPadSync)return;
 var inputs=inputPositions();
 for(var m=0;m<4;m++){
  var changed=JSON.stringify(inputs[m])!==JSON.stringify(previous[m]),echo=true;
  for(var c=0;c<4;c++)if(Math.abs(inputs[m][c]-padTargets[m][c])>1)echo=false;
  if(changed&&!echo){markingCancel(1);route(m,inputs[m]);previous=inputs;return;}
 }
}
function markingFeedback() {
 // O Input nativo trunca a escala: usar teto, sem oscilar para a etapa anterior.
 Engine.setFixture(41,10,markingStatus===7?255:Math.ceil(markingStatus*255/7)+(Math.floor(Date.now()/300)%2));
}
