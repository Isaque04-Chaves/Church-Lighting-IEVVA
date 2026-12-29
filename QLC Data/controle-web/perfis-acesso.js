/* Barreira de interface contra alterações acidentais; não é autenticação do servidor. */
(() => {
  const technicianPIN = '4826';
  let technician = false;
  const button = document.getElementById('profileAccess');
  const dialog = document.getElementById('profileDialog');
  const form = document.getElementById('profileForm');
  const input = document.getElementById('profilePIN');
  const message = document.getElementById('profileMessage');
  const originalSelect = setSelectedPage;
  const originalRender = renderPages;
  const originalStatus = setStatus;
  const advanced = () => state.pages.findIndex(p => p.caption === 'MOVIMENTO AVANÇADO');

  function refresh() {
    document.body.dataset.operatorProfile = technician ? 'technician' : 'operator';
    const path=technician ? 'M17 9V7a5 5 0 0 0-10 0v4M5 11h14v10H5zM12 15v2' :
      'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4zM13 14v6h4v-6z';
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+path+'"/></svg>';
    button.setAttribute('aria-pressed', String(technician));
    button.setAttribute('aria-label', technician ? 'Voltar ao modo Operador' : 'Preferências e acesso técnico');
    button.title = technician ? 'Encerrar acesso técnico' : 'Preferências e acesso técnico';
    button.disabled = !operatorConnected() || !operatorCompatible;
    const index = advanced();
    document.querySelectorAll('.page-tab').forEach((tab,i) => { if(i===index)tab.hidden=!technician; });
    for(const option of document.querySelectorAll('#pagesSelect option')) {
      if(Number(option.value)===index){option.hidden=!technician;option.disabled=!technician;}
    }
    const page = vcRoot.querySelector(`[data-page-index="${index}"]`);
    if(page){page.hidden=!technician;page.inert=!technician;}
  }

  function lock(sendSelection=false) {
    technician=false;
    if(state.selectedPage===advanced()){
      originalSelect(0);
      if(sendSelection&&operatorConnected())sendMessage('VC_PAGE|0');
    }
    if(dialog.open)dialog.close();
    input.value='';message.textContent='';refresh();
  }

  setSelectedPage = function(index) {
    originalSelect(!technician && Number(index)===advanced() ? 0 : index);
    refresh();
  };
  renderPages = function(data) {originalRender(data);refresh();};
  setStatus = function(connected) {
    originalStatus(connected);
    if(!connected)lock();else refresh();
  };

  button.addEventListener('click', () => {
    if(technician){lock(true);return;}
    input.value='';message.textContent='';dialog.showModal();input.focus();
  });
  document.getElementById('profileCancel').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {input.value='';message.textContent='';});
  form.addEventListener('submit', event => {
    event.preventDefault();
    if(!operatorConnected()||!operatorCompatible){message.textContent='Aguarde a conexão com a mesa.';return;}
    if(input.value!==technicianPIN){message.textContent='PIN incorreto.';input.select();return;}
    technician=true;dialog.close();refresh();
  });
  refresh();
})();
