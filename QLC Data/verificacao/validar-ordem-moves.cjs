/* Ensaio de sucessão de comandos; nunca utilizar com saída física. */
const fs=require('fs'),assert=require('assert/strict');
const [workspace,port='9999',out='/tmp/ordem-moves.json']=process.argv.slice(2);
assert(workspace,'Informe cópia de teste somente Loopback');
require('child_process').execFileSync('python3',['-c',`from lxml import etree as E
import sys
r=E.parse(sys.argv[1]);n={'q':r.getroot().nsmap[None]};links=r.xpath('//q:InputOutputMap//*[@Plugin]',namespaces=n)
assert links and all(x.get('Plugin')=='Loopback' for x in links)`,workspace]);
const report={success:false,physicalOutput:false,cases:[]},wait=ms=>new Promise(r=>setTimeout(r,ms));
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`);const finish=require('./guardar-sessao-ws.cjs')(ws,out,90000);const read=async()=>{
 const data=await(await fetch(`http://127.0.0.1:${port}/vc.json`,{signal:AbortSignal.timeout(5000)})).json();
 const find=(x,id)=>{if(!x||typeof x!=='object')return;if(x.id===id)return x;for(const value of Object.values(x)){const found=find(value,id);if(found)return found}};
 const positionPages = ['CULTO','PAR LED','OUTRAS LUZES','MOVIMENTOS','MOVIMENTO AVANÇADO'];
 const caption = data.pages[data.selectedPage].caption;
 const base = caption === 'RESSONÂNCIA' ? 2650 : 2400 + positionPages.indexOf(caption)*6;return Math.round(find(data,base).value*12/255);
};
const call=id=>ws.send(`QLC+API|setFunctionStatus|${id}|1`);
ws.onopen=async()=>{try{
 for(const [first,last,expected]of [[855,875,10],[874,891,12],[875,855,1],[855,389,0],[389,891,12],[891,389,0]])for(const gap of [35,100,180]){
  call(389);await wait(400);call(first);await wait(gap);call(last);await wait(1400);
  const focus=await read();
  assert.equal(focus,expected,`${first}→${last} /${gap}ms`);
  report.cases.push({first,last,gap,focus});
 }
 report.success=true;
}catch(e){report.error=e.stack;process.exitCode=1;}finally{call(389);fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify(report));finish();ws.close();}};
