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
var positionSerial = Engine.getChannelValue(2,197);
var positionMode = 0;
var positionCommand = Engine.getChannelValue(2,196);
var positionCandidate = null;
var positionFade = null;
var randomMotion = null;
function positionRelease() {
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
 if(positionFade){
  var fraction=(now-positionFade.started)/positionFade.duration;
  interpolatePosition(positionFade.from,positionFade.targets,fraction,true);
  if(fraction>=1){positionFade=null;syncPositionPads();if(randomMotion)randomMotion.nextAt=now+625;}
 }
 if(randomMotion&&!positionFade&&now>=randomMotion.nextAt){
  var next=Math.floor(Math.random()*(randomMotion.last<0?11:10));
  if(randomMotion.last>=0&&next>=randomMotion.last)next++;
  randomMotion.last=next;selectPosition(next,true);
 }

}
function cancelPosition() {
 randomCancel();positionFade=null;positionMode=0;
}
function positionDispatch(command) {
 if(command===4)randomStart();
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
function positionTick() {
 var serial=Engine.getChannelValue(2,197),command=Engine.getChannelValue(2,196);
 // Aguarda o par comando/serial estabilizar antes de aplicar o último pedido.
 if(serial!==positionSerial||command!==positionCommand){
  positionSerial=serial;positionCommand=command;positionCandidate=command;
 }else if(positionCandidate!==null){positionDispatch(positionCandidate);positionCandidate=null;}
}
function watchPendingPosition() {
 if((!positionFade&&!randomMotion)||!pendingPadSync)return;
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
 var values=[positionMode,0,colorCode,same(optics,16),same(strobes,4),same(brightness,101)],ranges=[12,7,5,16,4,101];
 // Dois bytes no interior da faixa de arredondamento mantêm o mesmo estado.
 // O pequeno heartbeat atualiza os monitores ao trocar a página nativa.
 var blink=Math.floor(Date.now()/300)%2;
 for(var i=0;i<values.length;i++){
  if(i===1)continue;
  var encoded=Math.max(0,Math.min(254,Math.ceil((values[i]-0.49)*255/ranges[i])));
  var byte=encoded+blink;
  if(operationLastBytes[i]!==byte){Engine.setFixture(42,i,byte);operationLastBytes[i]=byte;}
 }
}
function positionFeedback() {
 movementTick();operationStatus();selectionTick();updateStrobeWhite();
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
