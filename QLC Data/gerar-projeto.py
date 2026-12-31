"""Gera os artefatos em cópia isolada. Sem --aplicar apenas verifica."""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import shutil
import subprocess
import sys

BASE = Path(__file__).resolve().parent
PROJECT = 'infraestrutura-iluminacao-igreja-univ1.qxw'
PACKAGE = 'pacote-operacao-ievva.zip'
OUTPUTS = (PROJECT, PACKAGE, 'ressonancia/simulacao/index.html',
           'ressonancia/simulacao/performance.html',
           'ressonancia/paletas/catalogo.html', 'ressonancia/paletas/receitas.csv',
           'controle-web/operadores.js', 'controle-web/recursos.js',
           'controle-web/recursos-inter.css', 'controle-web/recursos-grade.css',
           'controle-web/recursos-originais.css',
           'calibracao/extensao-marcacao-ab.json')


def generate(stage, schema):
    def run(script, *args):
        subprocess.run([sys.executable, '-X', 'utf8', script, *args], cwd=stage, check=True)

    run('verificacao/verificar-checkpoint-atual.py')
    # O gerador histórico reserializa todo o XML. Só o chamamos se uma fonte mudou.
    from urllib.parse import unquote
    from lxml import etree as E
    from ressonancia.integracao import original_router
    root = E.parse(str(stage/PROJECT))
    router = root.find('.//{*}Engine/{*}Function[@ID="643"]')
    code = '\n'.join(unquote(c.text or '') for c in router.findall('{*}Command'))
    code = original_router(code)
    if any((stage/name).read_text(encoding='utf-8') not in code for name in
           ('marcacao/roteador.js', 'operacao/selecoes-roteador.js')):
        run('marcacao/atualizar-roteador.py')
    run('ressonancia/paletas/gerar.py')
    run('controle-web/incorporar-texturas.py')
    run('ressonancia/atualizar-motor.py')
    run('ressonancia/gerar-simulador.py')
    run('gerar-pacote-operacao.py')
    run('ressonancia/atualizar-motor.py', '--verificar')
    run('verificacao/auditar-projeto.py', '--pacote', PACKAGE,
        *(['--xsd', str(schema.resolve())] if schema else []))


def main():
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('--aplicar', action='store_true')
    cli.add_argument('--xsd', type=Path)
    args = cli.parse_args()
    with TemporaryDirectory(dir=BASE.parent) as folder:
        stage = Path(folder)/'projeto'
        shutil.copytree(BASE, stage, ignore=shutil.ignore_patterns('__pycache__', '*.autosave.qxw'))
        baseline = {name:(stage/name).read_bytes() if (stage/name).exists() else None for name in OUTPUTS}
        generate(stage, args.xsd)
        changes = [name for name in OUTPUTS if (stage/name).read_bytes() != baseline[name]]
        if not changes:
            print('Projeto atualizado e íntegro.')
            return
        print('Diferenças:', *changes, sep='\n')
        if not args.aplicar:
            raise SystemExit(1)
        written = []
        try:
            for name in changes:
                dest = BASE/name
                if (dest.read_bytes() if dest.exists() else None) != baseline[name]:
                    raise RuntimeError(f'Arquivo alterado durante a geração: {name}')
                os.replace(stage/name, dest)
                written.append(name)
        except BaseException:
            for name in reversed(written):
                if baseline[name] is None:
                    (BASE/name).unlink()
                else:
                    (stage/name).write_bytes(baseline[name])
                    os.replace(stage/name, BASE/name)
            raise


if __name__ == '__main__':
    main()
