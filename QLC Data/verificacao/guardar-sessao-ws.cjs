/* Não permite um teste terminar com sucesso sem sequer conectar ao QLC+. */
const fs=require('node:fs'),path=require('node:path');
module.exports=function guardarSessao(ws, output, timeoutMs=180000){
  if(path.extname(output)!=='.json')throw Error('O relatório deve usar extensão .json');
  fs.rmSync(output,{force:true});
  let finished=false;
  const fail=message=>{
    if(finished)return;
    finished=true;clearTimeout(timer);process.exitCode=1;
    fs.mkdirSync(path.dirname(output),{recursive:true});
    fs.writeFileSync(output,JSON.stringify({success:false,physicalOutput:false,error:message},null,2)+'\n');
    console.error(message);try{ws.close()}catch{}
  };
  const timer=setTimeout(()=>fail('Tempo limite da sessão QLC+ excedido'),timeoutMs);
  ws.addEventListener('error',()=>fail('Falha na conexão WebSocket com a cópia QLC+'));
  ws.addEventListener('close',()=>fail('Conexão QLC+ encerrada antes de concluir a verificação'));
  return ()=>{finished=true;clearTimeout(timer)};
};
