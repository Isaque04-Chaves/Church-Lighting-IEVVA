"""Instala somente a apresentação dos operadores no diretório web do QLC+ 5.2.2 ou 5.3.1."""
from argparse import ArgumentParser
from pathlib import Path
import shutil

parser = ArgumentParser(description=__doc__)
parser.add_argument('--web-dir', required=True, type=Path)
args = parser.parse_args()
target = args.web_dir.resolve()
for filename in ['webaccess-v5.js', 'webaccess-v5.css']:
    if not (target / filename).is_file():
        parser.error(f'{target}: falta {filename}; indique o diretório web do QLC+ 5.2.2 ou 5.3.1.')
for filename in ['operadores.html', 'operadores.js', 'operadores.css', 'posicoes-moves.js', 'perfis-acesso.js', 'diagnostico.html', 'palco.css', 'palco.js', 'arte-palco.js']:
    shutil.copy2(Path(__file__).parent / filename, target / filename)
print('Instalado. Com o servidor web ativo, abra /operadores.html no endereço do computador da mesa.')
