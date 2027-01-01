// Reutiliza os mesmos controles e eventos nas duas orientações.
function phoneLayout(){
 const compact=matchMedia('(max-width:880px), (max-width:1024px) and (max-height:540px)');
 const main=document.querySelector('main'),viewer=document.querySelector('.viewer');
 const dock=document.createElement('div'),bar=document.createElement('div');
 dock.id='dock';
 dock.innerHTML='<nav aria-label="Controles do simulador"></nav>';
 bar.id='sceneBar';
 bar.innerHTML='<button id="enlarge" aria-label="Ampliar palco">⛶</button>';
 viewer.append(bar);
 for(const [id,symbol,label] of [['more','+','Aproximar'],['less','−','Afastar']]){
  const key=document.createElement('button');
  key.className='zoomKey';key.textContent=symbol;key.setAttribute('aria-label',label);
  key.onclick=()=>$(id).click();
  bar.append(key);
 }
 $('play').append(dock);
 const tabs=['Ressonâncias','Performance','Câmera'].map((label,index)=>{
  const button=document.createElement('button'),pane=document.createElement('div');
  pane.className='drawer';pane.id='pane'+index;
  button.textContent=label;
  button.setAttribute('aria-controls',pane.id);
  button.onclick=()=>{
   releaseAccent();
   if(index!==2 && $('compare').checked){compareFocus(false);render(0)}
   tabs.forEach(tab=>{
    tab.pane.hidden=tab.button!==button;
    tab.button.setAttribute('aria-pressed',String(tab.button===button));
   });
  };
  dock.firstChild.append(button);
  dock.append(pane);
  return {button,pane};
 });
 tabs[0].button.click();
 const restore=[];
 function place(dest,...nodes){
  for(const node of nodes){
   const marker=document.createComment('posição original');
   node.before(marker);
   restore.push(()=>marker.replaceWith(node));
   dest.append(node);
  }
 }
 function enlarge(on){
  releaseAccent();
  main.classList.toggle('expanded',on);
  $('enlarge').setAttribute('aria-label',on?'Restaurar controles':'Ampliar palco');
  $('enlarge').textContent=on?'✕':'⛶';
 }
 $('enlarge').onclick=()=>enlarge(!main.classList.contains('expanded'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')enlarge(false)});
 function layout(){
  enlarge(false);
  while(restore.length)restore.pop()();
  main.classList.toggle('phone',compact.matches);
  arrangeControls();
  if(!compact.matches)return;
  place(bar,$('pause'));
  place(tabs[0].pane,document.querySelector('.actions'),$('grid'));
  place(tabs[1].pane,$('tap').closest('.settings'),$('accents'),$('progress'),$('minister'),$('hint'),levelsRow,
   $('pal').closest('.settings'),$('style').closest('.settings'),$('fog'));
  place(tabs[2].pane,$('views'),$('inspect'),document.querySelector('.tools'),$('caption'),$('warning'),document.querySelector('.stage details:last-of-type'));
 }
 compact.addEventListener('change',layout);
 wide.addEventListener('change',layout);
 layout();
}
phoneLayout();
