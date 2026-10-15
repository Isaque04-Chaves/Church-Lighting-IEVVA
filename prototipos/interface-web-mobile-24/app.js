'use strict';
let live = false;
let editing = false;
const sceneIds = [9, 12, 15, 18, 21, 24, 27];
const scenes = ['Recepção', 'Louvor', 'Pregação', 'Oração', 'Avisos', 'Encerramento', 'Luz branca'];
const feedback = document.querySelector('#feedback');
const announce = message => { feedback.textContent = `${live ? "QLC+" : "Demonstração"}: ${message}`; };
for (const [index, name] of scenes.entries()) {
  const button = document.createElement('button');
  button.className = 'scene';
  const number = document.createElement('small');
  number.textContent = String(index + 1).padStart(2, '0');
  const label = document.createElement('span');
  label.textContent = name;
  button.append(number, label);
  button.addEventListener('click', () => {
    if (live) { command(sceneIds[index], 255); return; }
    document.querySelectorAll('.scene').forEach(item => { delete item.dataset.last; });
    button.dataset.last = 'true';
    announce(`última cena escolhida: ${name}. Brilho preservado. O destaque indica apenas sua última escolha nesta tela.`);
  });
  document.querySelector('#scenes').append(button);
}
const brightness = document.querySelector('#brightness');
brightness.addEventListener('input', () => {
  document.querySelector('#percentage').value = `${Math.round(Number(brightness.value) / 255 * 100)}%`;
});
brightness.addEventListener('pointerdown', () => { editing = true; });
brightness.addEventListener('change', () => { editing = false; if (live) command(43, Number(brightness.value)); else announce(`brilho geral em ${document.querySelector('#percentage').value}.`); });
brightness.addEventListener('blur', () => { editing = false; });
document.querySelector('#stop').addEventListener('click', () => live ? command(4, 255) : announce('parada de efeitos simulada. Ritmos continuam indisponíveis.'));
document.querySelector('#blackout').addEventListener('click', event => {
  const button = event.currentTarget;
  const active = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(active));
  button.textContent = active ? 'Liberar blackout' : 'Suspender luz · Blackout';
  announce(active ? 'blackout ativo. A luz está suspensa; motores não são interrompidos.' : 'blackout liberado. A luz pode voltar conforme os níveis e as cenas.');
});
document.querySelector('#off').addEventListener('click', () => {
  if (live) { command(30, 255); return; }
  document.querySelectorAll('.scene').forEach(item => { delete item.dataset.last; });
  announce('apagar luzes e parar efeitos simulados. O nível geral foi preservado, como controle independente.');
});

