function operationSyncPower(on) {
 var wanted=on?[884,885]:[886,887],other=on?[886,887]:[884,885];
 for(var i=0;i<other.length;i++)if(Engine.isFunctionRunning(other[i]))Engine.stopFunction(other[i]);
 for(var i=0;i<wanted.length;i++)if(!Engine.isFunctionRunning(wanted[i]))Engine.startFunction(wanted[i]);
}
// A faixa interna 0–254 faz o QLC+ converter o pulso de sincronismo 1 em 0.
// Na saída física, a extremidade da barra volta a representar DMX 255.
function moveDimmerValue(index) {
 return Math.min(255,Math.round(Engine.getChannelValue(2,42+index)*255/254));
}
// O banco de posições recebe somente pedidos de focos, controle manual e aleatório.
var marking=null,markingStatus=0;
var positionSerial = Engine.getChannelValue(2,197);
var positionMode = 0;
var positionCommand = Engine.getChannelValue(2,196);
var positionCandidate = null;
var positionFade = null;
var randomMotion = null;
// O banco 41 recebe um pedido por toque. O roteador é o único escritor dos eixos.
var choreography=null;
function stopDance() {
 if(!choreography)return;
 var id=choreography.id;
 choreography=null;
 if(Engine.isFunctionRunning(id))Engine.stopFunction(id);
 syncPositionPads();
}
function startDance(pattern) {
 var id=1040+pattern;
 if(!Engine.isFunctionRunning(id))return;
 if(choreography&&choreography.id===id)return;
 stopDance();
 randomCancel();
 // A aproximação usa a mesma memória e a leitura confirmada dos focos manuais.
 positionFade=null;
 selectPosition(pattern===3?4:7);
 if(!positionFade){Engine.stopFunction(id);return;}
 positionMode=0;
 positionFade.duration=1550;
 choreography={id:id,pattern:pattern,anchor:positionFade.targets,clock:0,last:0};
}
// Junto ao limite, desloca a excursão para dentro sem recortar a onda.
// A memória Frente do Altar pode estar exatamente na extremidade do Pan.
function danceOffset(value,amplitude,low,high,phase){
 var lo=Math.max(-amplitude,low-value),hi=Math.min(amplitude,high-value);
 return (lo+hi+(hi-lo)*phase)/2;
}
function danceTick(now) {
 var d=choreography;
 if(!d)return;
 if(!Engine.isFunctionRunning(d.id)||Engine.isFunctionRunning(967)){
  positionFade=null;stopDance();return;
 }
 if(positionFade)return;
 if(d.last)d.clock+=Math.min(100,Math.max(0,now-d.last));
 d.last=now;
 var phase=2*Math.PI*d.clock/[6400,5600,7200,8000][d.pattern];
 var gain=Math.min(1,d.clock/1100);
 gain=gain*gain*(3-2*gain);
 for(var m=0;m<4;m++){
  var a=d.anchor[m],outer=m===0||m===3,side=m<2?-1:1;
  var x=a[0]*256+a[1],y=a[2]*256+a[3],dx,dy;
  var ax,ay;
  if(d.pattern===0){
   ax=outer?0.078:0.032;ay=0.019;
   dx=side*Math.sin(phase);
   dy=Math.sin(2*phase);
  }else if(d.pattern===1){
   ax=0.051;ay=0.043;
   dx=Math.sin(phase-m*Math.PI/2);
   dy=Math.cos(phase-m*Math.PI/2);
  }else if(d.pattern===2){
   ax=0.053;ay=0.038;
   dx=Math.cos(phase+m*Math.PI/2);
   dy=(outer?1:-1)*Math.sin(phase+m*Math.PI/2);
  }else{
   ax=0.042;ay=0.023;
   dx=side*(outer?1:-1)*Math.sin(phase);
   dy=(outer?1:-1)*Math.sin(phase);
  }
  writePosition(m,pair(x+gain*danceOffset(x,ax*20480,33280,53760,dx),
                       y+gain*danceOffset(y,ay*28160,4352,32512,dy)));
 }
}
function pairedOptics(command){
 for(var m=0;m<4;m++){
  var gobo=(m===0||m===3)===(command===8);
  operationWrite(fixtures[m],8,gobo?48:0);
  operationWrite(fixtures[m],9,gobo?128:64);
  operationWrite(fixtures[m],10,127);
  operationWrite(fixtures[m],11,gobo?0:64);
  operationWrite(fixtures[m],12,0);
 }
}
function positionRelease() {
 markingCancel();
 stopDance();
 for(var id=638;id<=642;id++)if(Engine.isFunctionRunning(id))Engine.stopFunction(id);
 for(var id=378;id<=388;id++)if(Engine.isFunctionRunning(id))Engine.stopFunction(id);
 mode=-1;
}
function selectPosition(scene,fromRandom) {
 if(!fromRandom)randomCancel();
 positionRelease();
 var targets=[];
 for(var move=0;move<4;move++)for(var axis=0;axis<2;axis++){
  var percent=Math.max(0,Math.min(100,Engine.getChannelValue(2,(scene===10?212:scene<8?47+scene*8:146+(scene-8)*8)+move*2+axis)));
  var value=axis===0?scenePan(scene,move,percent):sceneTilt(scene,move,percent);
  targets.push(Math.floor(value/256));targets.push(value%256);
 }
 positionFade={from:requests.map(function(p){return p.slice();}),targets:[],started:Date.now(),duration:fromRandom?438:700};
 for(var move=0;move<4;move++)positionFade.targets.push(positionValues(targets.slice(move*4,move*4+4)));
 positionMode=scene===10?12:scene+1;previous=inputPositions();
}
function randomCancel() {
 randomMotion=null;
 if(Engine.isFunctionRunning(890))Engine.stopFunction(890);
}
function randomStart() {
 if(!Engine.isFunctionRunning(890))return;
 var previousScene=positionMode===12?10:positionMode>=1&&positionMode<=10?positionMode-1:-1;
 positionFade=null;positionRelease();
 randomMotion={last:previousScene,nextAt:0};
}
function movementTick() {
 if(randomMotion&&!Engine.isFunctionRunning(890)){randomMotion=null;if(positionFade)positionMode=0;positionFade=null;syncPositionPads();}
 var now=Date.now();
 danceTick(now);
 if(positionFade){
  var fraction=(now-positionFade.started)/positionFade.duration;
  interpolatePosition(positionFade.from,positionFade.targets,fraction,true);
  if(fraction>=1){positionFade=null;if(!choreography)syncPositionPads();if(randomMotion)randomMotion.nextAt=now+625;}
 }
 if(randomMotion&&!positionFade&&now>=randomMotion.nextAt){
  var next=Math.floor(Math.random()*(randomMotion.last<0?11:10));
  if(randomMotion.last>=0&&next>=randomMotion.last)next++;
  randomMotion.last=next;selectPosition(next,true);
 }

}
function cancelPosition() {
 markingCancel();markingStatus=0;
 stopDance();randomCancel();positionFade=null;positionMode=0;
}
function positionDispatch(command) {
 // Dois toques podem chegar antes da leitura do serial. Libera inclusive
 // os botões que ligaram sem chegar a ser a coreografia em execução.
 for(var i=0;i<4;i++){
  if(command!==30+i&&Engine.isFunctionRunning(1040+i))Engine.stopFunction(1040+i);
 }
 if(command===1)markingStart();
 else if(command===2){markingCancel();markingStatus=0;}
 else if(command>=30&&command<=33)startDance(command-30);
 else if(command===4)randomStart();
 else if(command===3){cancelPosition();positionRelease();syncPositionPads();}
 else if(command>=10&&command<=20)selectPosition(command-10);
}

function syncPositionPads() {
 for(var m=0;m<4;m++)padTargets[m]=manualInput(requests[m]);
 pendingPadSync=true;
}
function interpolatePosition(from,to,fraction,smooth) {
 var t=Math.max(0,Math.min(1,fraction));if(smooth)t=t*t*(3-2*t);
 for(var m=0;m<4;m++){
  var x=(from[m][0]*256+from[m][1])*(1-t)+(to[m][0]*256+to[m][1])*t;
  var y=(from[m][2]*256+from[m][3])*(1-t)+(to[m][2]*256+to[m][3])*t;
  writePosition(m,pair(x,y));
 }
}
function markingOwnPower(value) {
 if(!marking)return false;
 if(Engine.isFunctionRunning(884)||Engine.isFunctionRunning(885))marking.powerSyncUntil=Date.now()+400;
 return value===255 || (value===254 && Date.now()<(marking.powerSyncUntil||0));
}
function markingRead(index) { return Engine.getChannelValue(2,index<12?268+index:176+index); }
function markingTargets(offset) {
 var result=[];
 for(var m=0;m<4;m++)result.push(pair(53760-Math.max(0,Math.min(100,markingRead(offset+m*2)))*20480/100,4352+Math.max(0,Math.min(100,markingRead(offset+m*2+1)))*28160/100));
 return result;
}
function syncPositionPads() {
 for(var m=0;m<4;m++)padTargets[m]=manualInput(requests[m]);
 pendingPadSync=true;
}
function markingCancel(reason,keepDark) {
 if(reason===1||reason===3||reason===4){randomCancel();positionFade=null;positionMode=0;markingStatus=0;}
 if(keepDark){randomCancel();positionFade=null;}
 if(!marking)return;
 if(marking.phase===3&&!keepDark)for(var m=0;m<4;m++)operationWrite(fixtures[m],5,255);
 marking=null;markingStatus=0;positionMode=0;syncPositionPads();
}
function markingStart() {
 cancelPosition();
 if(markingRead(17)<=markingRead(16)){markingStatus=7;return;}
 operationSyncPower(true);
 powerTarget=255;pendingPowerSync=true;
 for(var m=0;m<4;m++){operationWrite(fixtures[m],5,255);operationWrite(fixtures[m],6,0);}
 positionRelease();positionMode=11;
 marking={started:Date.now(),from:requests.map(function(p){return p.slice();}),a:markingTargets(0),b:markingTargets(8),fast:Math.max(1,Math.min(10,markingRead(16)))*1000,slow:Math.max(3,Math.min(120,markingRead(17)))*1000,pulse:Math.max(1,Math.min(10,markingRead(18)))*100,postFlashWait:Math.max(0,Math.min(120,markingRead(19)))*1000,resonanceRequest:Engine.getFunctionAttribute(982,3),cultRequest:Engine.getFunctionAttribute(992,3),phase:0};
 previous=inputPositions();
}
function markingTick() {
 if(!marking)return;
 var request=Engine.getFunctionAttribute(982,3);
 if(Engine.isFunctionRunning(967)||(request!==marking.resonanceRequest&&request%16!==0)||
    Engine.getFunctionAttribute(992,3)!==marking.cultRequest){markingCancel(0,true);return;}
 var now=Date.now(),elapsed=now-marking.started;
 var phase=marking.phase||1;
 var duration=phase===1?marking.fast:phase===2?1000:phase===4?marking.postFlashWait:phase===3?marking.pulse:marking.slow;
 if(elapsed>=duration){
  if(phase===1)interpolatePosition(marking.a,marking.a,1,false);
  if(phase===5)interpolatePosition(marking.b,marking.b,1,false);
  phase++;if(phase===4&&marking.postFlashWait===0)phase=5;marking.started=now;elapsed=0;
 }
 if(phase!==marking.phase){
  for(var m=0;m<4;m++)operationWrite(fixtures[m],5,phase===3?0:255);
  marking.phase=phase;markingStatus=phase;
 }
 if(phase===1)interpolatePosition(marking.from,marking.a,elapsed/marking.fast,true);
 else if(phase<5)interpolatePosition(marking.a,marking.a,1,false);
 else if(phase===5)interpolatePosition(marking.a,marking.b,elapsed/marking.slow,false);
 if(phase===6){marking=null;syncPositionPads();}
}
function positionTick() {
 var serial=Engine.getChannelValue(2,197),command=Engine.getChannelValue(2,196);
 // Aguarda o par comando/serial estabilizar antes de aplicar o último pedido.
 if(serial!==positionSerial||command!==positionCommand){
  positionSerial=serial;positionCommand=command;positionCandidate=command;
 }else if(positionCandidate!==null){positionDispatch(positionCandidate);positionCandidate=null;}
}
function watchPendingPosition() {
 if((!positionFade&&!randomMotion&&!choreography&&!marking)||!pendingPadSync)return;
 var inputs=inputPositions();
 for(var m=0;m<4;m++){
  var changed=JSON.stringify(inputs[m])!==JSON.stringify(previous[m]),echo=true;
  for(var axis=0;axis<2;axis++){var c=axis*2;if(Math.abs(inputs[m][c]*256+inputs[m][c+1]-padTargets[m][c]*256-padTargets[m][c+1])>257)echo=false;}
  if(changed&&!echo){route(m,inputs[m]);previous=inputs;return;}
 }
}
var operationLevels=[[0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0]];
var operationLastBytes=[];
function operationWrite(fixture,channel,value,time) {
 var index=fixtures.indexOf(fixture);
 if(index>=0)operationLevels[index][channel]=value;
 return Engine.setFixture(fixture,channel,value,time||0);
}
function operationStatus() {
 var colors=[],optics=[],strobes=[],brightness=[];
 for(var m=0;m<4;m++){
  var channels=operationLevels[m];
  colors.push(channels[7]);
  var gobo=channels[8],prism=channels[9],uniform=channels[11];
  optics.push((gobo>0?1:0)+(prism>7?2:0)+(uniform>7?(uniform<=127?4:8):0));
  var strobe=channels[6];strobes.push(strobe===0||strobe>=251?0:strobe<=50?1:strobe<=150?2:3);
  brightness.push(Math.round(channels[5]*100/255));
 }
 function same(values,mixed){for(var i=1;i<values.length;i++)if(values[i]!==values[0])return mixed;return values[0];}
 var color=same(colors,-1),colorCode=color===0?0:color===55?1:color===110?2:color===20?3:color===-1?5:4;
 var values=[positionMode,markingStatus,colorCode,same(optics,optics.join() === "3,6,6,3"?9:optics.join() === "6,3,3,6"?10:16),same(strobes,4),same(brightness,101)],ranges=[12,7,5,16,4,101];
 // Dois bytes no interior da faixa de arredondamento mantêm o mesmo estado.
 // O pequeno heartbeat atualiza os monitores ao trocar a página nativa.
 var blink=Math.floor(Date.now()/300)%2;
 for(var i=0;i<values.length;i++){

  var encoded=Math.max(0,Math.min(254,Math.ceil((values[i]-0.49)*255/ranges[i])));
  var byte=encoded+blink;
  if(operationLastBytes[i]!==byte){Engine.setFixture(42,i,byte);operationLastBytes[i]=byte;}
 }
}
function positionFeedback() {
 movementTick();markingTick();operationStatus();
 Engine.setFunctionAttribute(982,7,marking&&marking.phase===3?1:0);selectionTick();updateStrobeWhite();
 Engine.setFixture(41,10,Math.min(255,Math.ceil(markingStatus*255/7)+Math.floor(Date.now()/300)%2));
}

// O potenciômetro nativo acompanha o atributo de intensidade da função 898.
var strobeWhiteCultRequest = 0, strobeWhiteColorRequest = 0;
function updateStrobeWhite() {
 var cultRequest = selectionRequests[0] || 0;
 var colorRequest = selectionRequests[3] || 0;
 var colorChanged = colorRequest !== strobeWhiteColorRequest && colorRequest % 64 !== 0;
 var cultChanged = cultRequest !== strobeWhiteCultRequest && cultRequest % 64 !== 0;
 strobeWhiteCultRequest = cultRequest;
 strobeWhiteColorRequest = colorRequest;
 if (!cultChanged && !colorChanged) return;
 if (colorChanged && colorRequest % 64 === 1) {
  // O único slider desta função pode já ter registrado o primeiro override do QLC+ (128).
  Engine.setFunctionAttribute(898,128,1);
  if (Engine.getFunctionAttribute(898,0) !== 1 || !Engine.isFunctionRunning(898)) {
   Engine.setFunctionAttribute(898,0,0);
   Engine.setFunctionAttribute(898,0,1);
  }
 } else if (Engine.isFunctionRunning(898)) {
  Engine.stopFunction(898);
 }
}
// Padrão óptico na abertura; não acende os feixes.
for(var initial=0;initial<4;initial++)operationWrite(fixtures[initial],11,64);
Engine.setFixture(38,34,64);
