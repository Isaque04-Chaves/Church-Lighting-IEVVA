/* Nove famílias de seleção: pedidos separados da saída de feedback, sem API de polling. */
var selectionRequests=[],selectionValues=[0,0,0,0,8,8,8,8,1],selectionBytes=[];
function selectionTick(){
 var blink=Math.floor(Date.now()/300)%2;
 for(var g=0;g<9;g++){
  var request=Engine.getChannelValue(2,224+g);
  if(request!==selectionRequests[g]){
   var first=selectionRequests[g]===undefined;selectionRequests[g]=request;
   if(!first||request!==0)selectionValues[g]=request%64;
  }
  var value=Math.max(0,Math.min(254,Math.ceil((selectionValues[g]-0.49)*255/16)))+blink;
  if(selectionBytes[g]!==value){Engine.setFixture(45,g,value);selectionBytes[g]=value;}
 }
}
