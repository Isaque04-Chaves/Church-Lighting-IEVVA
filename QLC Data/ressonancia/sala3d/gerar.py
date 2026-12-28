"""Gera um HTML offline com a versão local do motor Performance e Three.js r160."""
import hashlib
from pathlib import Path
import subprocess
import sys
import tarfile
import tempfile

base = Path(__file__).resolve().parent
html = (base.parent/'simulacao/performance.html').read_text(encoding='utf8')
with tempfile.TemporaryDirectory() as temp:
    if len(sys.argv)>2:
        archive = Path(sys.argv[2])
    else:
        subprocess.run(['npm','pack','three@0.160.0','--ignore-scripts','--silent'],cwd=temp,check=True)
        archive = Path(temp)/'three-0.160.0.tgz'
    if hashlib.sha256(archive.read_bytes()).hexdigest()!='1ee2f935c4f555814b388e87b5ef78a44856bd2e9d0feb88643a6e193fb42856':
        raise ValueError('Arquivo Three.js diferente da versão esperada')
    with tarfile.open(archive) as source:
        license_text = source.extractfile('package/LICENSE').read().decode()
        lib = source.extractfile('package/build/three.min.js').read().decode()
style, controls = (base/'painel.html').read_text(encoding='utf8').split('</style>')
style += (base/'celular.css').read_text(encoding='utf8')
mobile = (base/'celular.js').read_text(encoding='utf8')
html = html.replace('</style>',style+'</style>')
html = html.replace('<div class="tools">',controls+'<div class="tools">',1)
html = html.replace("wide.addEventListener('change',arrangeControls);\narrangeControls();", mobile)
html = html.replace('<script>',f'<script>/*{license_text}*/\n{lib}</script><script>',1)
html = html.replace(",ctx=document.querySelector('canvas').getContext('2d')","")
html = html[:html.index('const rgb=(c,a)')] + (base/'sala.js').read_text(encoding='utf8') + html[html.index('const scenes=[['):]
html = html.replace('Performance · Palco virtual','Salão 3D · Performance').replace('Performance · Simulador','Salão 3D').replace('choose(mode);\n</script>', 'choose(mode);start(true);\n</script>')
html = html.replace('function choose(i,force=false){', 'function choose(i,force=false){\n compareFocus(false);')
Path(sys.argv[1]).write_text(html,encoding='utf8')
