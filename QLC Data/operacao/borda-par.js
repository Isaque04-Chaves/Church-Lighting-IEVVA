// Os botões publicam Off/1–5 no mesmo canal interno usado pelo feedback.
var scenes = [892, 893, 894, 895, 896, 897];
var activeScene = null;
Engine.stopOnExit(false);
while (true) {
 var selection = Engine.getChannelValue(2, 232) % 64;
 var nextScene = scenes[selection - 1] || scenes[0];
 if (nextScene !== activeScene) {
  // Desativa também uma cena que tenha ficado ativa após a parada deste script.
  for (var i = 0; i < scenes.length; i++) {
   if (scenes[i] !== nextScene && Engine.isFunctionRunning(scenes[i])) Engine.stopFunction(scenes[i]);
  }
  if (!Engine.isFunctionRunning(nextScene)) Engine.startFunction(nextScene);
  activeScene = nextScene;
 }
 if (!Engine.waitTime(40)) return;
}
