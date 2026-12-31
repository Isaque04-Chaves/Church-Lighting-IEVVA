"""Instala ou confere a interface dos operadores no diretório web do QLC+ 5.3.1."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import re
import shutil

WEB = Path(__file__).resolve().parent
NATIVE = ('webaccess-v5.js', 'webaccess-v5.css')
PAGES = ('diagnostico.html', 'operadores.html')
REFERENCE = re.compile(r'((?:src|href)=")([a-z0-9-]+\.(?:css|js))"')
TITLE = 'id="webVersion">IEVVA Web 2.0'


def build():
    # Mesmos bytes no Linux e no Windows, inclusive em checkouts com CRLF.
    pages = {name: (WEB / name).read_text(encoding='utf-8') for name in PAGES}
    names = {name for html in pages.values() for _, name in REFERENCE.findall(html)}
    files = {name: (WEB / name).read_text(encoding='utf-8').encode('utf-8')
             for name in sorted(names.difference(NATIVE))}
    marker = re.search(rb'const packs = (\{[^\n]+\});', files['recursos.js'])
    if not marker:
        raise ValueError('Catálogo de recursos ausente. Execute incorporar-texturas.py.')
    catalog = json.loads(marker[1])
    if set(catalog) != {'inter', 'grade', 'originais'}:
        raise ValueError('Catálogo incompleto. Execute incorporar-texturas.py.')
    for group, pack in catalog.items():
        name = f'recursos-{group}.css'
        data = (WEB / name).read_text(encoding='ascii').encode('ascii')
        if sha256(data).hexdigest()[:16] != pack['version']:
            raise ValueError(f'{name} diverge do catálogo. Execute incorporar-texturas.py.')
        files[name] = data

    def versioned(match):
        prefix, name = match.groups()
        if name in NATIVE:
            return match[0]
        return f'{prefix}{name}?v={sha256(files[name]).hexdigest()[:16]}"'

    # O identificador descreve o conjunto instalado, independente de Git, pasta e relógio.
    assets = {name: sha256(data).hexdigest() for name, data in files.items()}
    revision = sha256(json.dumps([assets, pages], sort_keys=True).encode()).hexdigest()[:12]
    for name, html in pages.items():
        if html.count(TITLE) != 1:
            raise ValueError(f'Marcador de versão ausente ou repetido em {name}')
        stamped = html.replace(TITLE, f'{TITLE} · {revision}')
        files[name] = REFERENCE.sub(versioned, stamped).encode('utf-8')
    return revision, files


def install(target, changes):
    # Prepare tudo no mesmo volume. Publique as páginas por último e restaure
    # o conjunto anterior se algum arquivo estiver bloqueado pelo sistema.
    with TemporaryDirectory(dir=target) as folder:
        stage = Path(folder)
        previous = stage / 'anterior'
        previous.mkdir()
        for name, data in changes.items():
            (stage / name).write_bytes(data)
            if (target / name).exists():
                shutil.copy2(target / name, previous / name)
        written = []
        try:
            for name in changes:
                (stage / name).replace(target / name)
                written.append(name)
        except OSError:
            for name in reversed(written):
                if (previous / name).exists():
                    (previous / name).replace(target / name)
                else:
                    (target / name).unlink()
            raise


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--web-dir', required=True, type=Path)
    parser.add_argument('--verificar', action='store_true', help='compara a instalação sem gravar')
    args = parser.parse_args()
    target = args.web_dir.resolve()
    if target == WEB:
        parser.error('Indique a pasta web do QLC+, separada das fontes da interface.')
    for name in NATIVE:
        if not (target / name).is_file():
            parser.error(f'{target} sem {name}. Indique o diretório web do QLC+ 5.3.1.')
    try:
        revision, files = build()
        changes = {name: data for name, data in files.items()
                   if not (target / name).is_file() or (target / name).read_bytes() != data}
        if args.verificar and changes:
            parser.error(f'IEVVA Web {revision} diverge nos arquivos {", ".join(changes)}')
        if changes:
            install(target, changes)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    result = 'atualizado' if changes else 'conferido'
    print(f'IEVVA Web 2.0 · {revision} · {result}. Abra /operadores.html no servidor da mesa.')


if __name__ == '__main__':
    main()
