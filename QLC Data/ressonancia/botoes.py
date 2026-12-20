"""Alterna só a grade da aba Ressonância. Execute com o QLC+ fechado."""
from argparse import ArgumentParser
from pathlib import Path
from lxml import etree as E
import json
import re

BASE = Path(__file__).resolve().parent
ORIGINAIS = (2660,2661,2668,2662,2663,2664,2665,2669,2666,2667)


def grade(texto, todas):
    trecho = re.search(r'<Frame\b(?=[^>]*\bID="2600")[^>]*>.*?</Frame>', texto, re.S)
    if not trecho:
        raise ValueError('Aba de ressonâncias ausente')
    aba = E.fromstring(trecho[0].encode())
    reserva = E.parse(str(BASE / 'botoes-originais.xml'))
    ids = {int(w.get('ID')): w for w in aba if w.get('ID')}
    presentes = set(range(2660,2680)).intersection(ids)
    if len(presentes) not in (0,20):
        raise ValueError('Grade incompleta. Confira os controles 2660–2679.')
    if todas == bool(presentes):
        return texto, 0
    for i, original in enumerate(ORIGINAIS):
        novo = ids[2740+i]
        if novo.find('Function').get('ID') != str(1060+i):
            raise ValueError('Vínculo inesperado na segunda coleção')
        for offset in (0,10):
            alvo = ids[2740+i+offset]
            salvo = reserva.find(f'./*[@ID="{original+offset}"]')
            if todas:
                salvo.tail = '\n   '
                alvo.addprevious(salvo)
            else:
                antigo = ids[original+offset]
                if antigo.tag != salvo.tag or antigo.get('Caption') != salvo.get('Caption'):
                    raise ValueError('Botão ou indicador original alterado')
                aba.remove(antigo)
        janela = novo.find('WindowState')
        janela.set('X', str(16 + 760*(i%2) + (380 if todas else 0)))
        janela.set('Width', '290' if todas else '670')
    resultado = texto[:trecho.start()] + E.tostring(aba, encoding='unicode') + texto[trecho.end():]
    E.fromstring(resultado.encode())
    return resultado, 20 if todas else -20


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('modo', choices=['novas','todas'])
    args = parser.parse_args()
    projeto = BASE.parent / 'infraestrutura-iluminacao-igreja-univ1.qxw'
    auditoria = BASE.parent / 'wiki/console-nativa-audit.json'
    texto, delta = grade(projeto.read_bytes().decode(), args.modo == 'todas')
    if delta:
        dados = json.loads(auditoria.read_bytes())
        dados['widgets'] += delta
        projeto.write_bytes(texto.encode())
        auditoria.write_bytes((json.dumps(dados, ensure_ascii=False, indent=2)+'\n').encode())
