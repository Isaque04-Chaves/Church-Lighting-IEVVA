const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const workspace=process.argv[2],port=process.argv[3]||'18772';assert(workspace,'Informe a cópia de teste sem saída física');
execFileSync('python3',['-c',"from lxml import etree as E; import sys; t=E.parse(sys.argv[1]); n={'q':t.getroot().nsmap[None]}; assert all(x.get('Plugin')=='Loopback' and x.get('Line')=='0' and x.getparent().get('ID')=='2' for x in t.xpath('//q:InputOutputMap//q:Input | //q:InputOutputMap//q:Output | //q:InputOutputMap//q:Feedback',namespaces=n))",workspace]);
const ws=new WebSocket(`ws://127.0.0.1:${port}/qlcplusWS`),sleep=ms=>new Promise(r=>setTimeout(r,ms));let pending;ws.onmessage=e=>{let s=String(e.data);if(pending&&s.startsWith(pending.prefix)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(s);}};function query(q){return new Promise((resolve,reject)=>{pending={prefix:q.split('|').slice(0,2).join('|')+'|',resolve,timer:setTimeout(()=>reject(Error(q)),5000)};ws.send(q);});}
function find(o,id){if(!o||typeof o!=='object')return null;if(o.id===id)return o;for(const v of Object.values(o)){const f=find(v,id);if(f)return f;}return null;}
const mode=async(id,time)=>{ws.send(`${id}|255`);await sleep(350);const data=await(await fetch(`http://127.0.0.1:${port}/vc.json`)).json();assert.equal(find(data,616).currentTime,time,'SpeedDial interno');};
const blue=async()=>Number((await query('QLC+API|getChannelsValues|1|4|1')).split('|')[3]);
const report={physicalOutput:false,engine:'QLC+ 5.2.2',measurements:[],checks:[]};
ws.onopen=async()=>{try{ws.send('VC_PAGE|0');await sleep(300);let data=await(await fetch(`http://127.0.0.1:${port}/vc.json`)).json();assert.equal(find(data,616).currentTime,1600);report.checks.push('Padrão inicia em 1600 ms');
for(const [id,time,name] of [[617,800,'Rápido'],[618,1600,'Padrão'],[619,3200,'Lento'],[617,800,'Rápido repetido'],[618,1600,'Retorno ao padrão']]){
 await mode(id,time);ws.send('QLC+API|setFunctionStatus|2|0');ws.send('QLC+API|setFunctionStatus|0|1');await sleep(time+250);assert.equal(await blue(),0);
 ws.send('QLC+API|setFunctionStatus|0|0');const start=performance.now();ws.send('QLC+API|setFunctionStatus|2|1');let sample,elapsed;
 do{await sleep(45);sample=await blue();elapsed=performance.now()-start;}while(sample<250&&elapsed<time+800);
 assert(sample>=250);assert(Math.abs(elapsed-time)<300,`${name}: ${elapsed}ms, esperado ${time}`);report.measurements.push({name,expected_ms:time,observed_ms:Math.round(elapsed),threshold:250});
}
report.checks.push('Três botões alteram fades reais; retorno ao padrão e repetição funcionam');report.success=true;fs.writeFileSync(path.join(__dirname,'resultado.json'),JSON.stringify(report,null,2)+'\n');console.log(report);
}catch(e){console.error(e.stack);process.exitCode=1;}finally{ws.close();}};
