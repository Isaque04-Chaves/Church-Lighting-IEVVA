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
 const base=2400+data.selectedPage*6;return{198:find(data,base+1).value,199:find(data,base).value};
};
const call=id=>ws.send(`QLC+API|setFunctionStatus|${id}|1`);
ws.onopen=async()=>{try{
 for(const [first,last,expected]of [[855,888,11],[874,888,11],[875,888,11],[888,855,1],[855,389,0],[389,888,11],[888,389,0],[888,889,0]])for(const gap of [35,100,180]){
  call(889);await wait(400);call(first);await wait(gap);call(last);await wait(1400);const v=await read(),focus=Math.round(v[199]*11/255),stage=Math.round(v[198]*7/255);assert.equal(focus,expected,`${first}→${last} /${gap}ms`);if(expected===11)assert([1,2].includes(stage),'Marcação cancelada');else assert.equal(stage,0);report.cases.push({first,last,gap,focus,stage});
 }
 report.success=true;
}catch(e){report.error=e.stack;process.exitCode=1;}finally{call(889);fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify(report));finish();ws.close();}};
