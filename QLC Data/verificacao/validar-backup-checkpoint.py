"""Regressões de integridade em cópias temporárias; não altera o checkpoint real."""
from pathlib import Path
import tempfile,shutil,importlib.util,json,hashlib,zipfile
BASE=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('checkpoint',BASE/'verificacao/verificar-checkpoint-atual.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
project=BASE/'infraestrutura-iluminacao-igreja-univ1.qxw';original=BASE/'calibracao/2026-11-04-bcb3326';checks=[]
mod.verify(project);checks.append('Checkpoint e backup reais íntegros')
for failure in ['ausente','truncado','conteudo','duplicado']:
 with tempfile.TemporaryDirectory() as temp:
  directory=Path(temp)/'checkpoint';shutil.copytree(original,directory);backup=directory/'projeto-e-perfis.zip'
  if failure=='ausente':backup.unlink()
  elif failure=='truncado':backup.write_bytes(backup.read_bytes()[:50])
  else:
   with zipfile.ZipFile(backup) as z:files={name:z.read(name)for name in z.namelist()}
   with zipfile.ZipFile(backup,'w',zipfile.ZIP_DEFLATED) as z:
    for index,(name,data)in enumerate(files.items()):z.writestr(name,data+b'alterado'if failure=='conteudo'and index==0 else data)
    if failure=='duplicado':z.writestr(next(iter(files)),b'duplicado')
   # Outer checksum alone cannot prove the individual files are correct.
   path=directory/'mapa.json';meta=json.loads(path.read_text());meta['backup_sha256']=hashlib.sha256(backup.read_bytes()).hexdigest();path.write_text(json.dumps(meta))
  try:mod.verify(project,directory)
  except ValueError:checks.append('Backup '+failure+' rejeitado')
  else:raise AssertionError('Backup '+failure+' aceito indevidamente')
print(json.dumps({'success':True,'physicalOutput':False,'checks':checks},ensure_ascii=False,indent=2))
