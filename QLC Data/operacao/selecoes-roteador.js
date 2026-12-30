/* O banco 45 só publica o estado. As escolhas ficam fora da mistura DMX. */
var selectionRequests=[],selectionValues=[0,0,0,0,8,8,8,8,1],selectionBytes=[];
for(var initialGroup=0;initialGroup<8;initialGroup++){
 var initialSignal=selectionSignals[initialGroup];
 Engine.setFunctionAttribute(initialSignal[0],initialSignal[1],selectionValues[initialGroup]);
}
function selectionTick(){
 var blink=Math.floor(Date.now()/300)%2;
 for(var g=0;g<selectionSignals.length;g++){
  var signal=selectionSignals[g];
  selectionRequests[g]=Engine.getFunctionAttribute(signal[0],signal[1]);
  selectionValues[g]=selectionRequests[g]%64;
  // Os dois bytes do pulso representam a mesma seleção nas cinco páginas.
  var value=Math.max(0,Math.min(254,Math.ceil((selectionValues[g]-0.49)*255/16)))+blink;
  if(selectionBytes[g]!==value){Engine.setFixture(45,g,value);selectionBytes[g]=value;}
 }
}
