"""Vínculos entre o motor de Ressonância e a console de operação."""
from pathlib import Path
import json

BASE = Path(__file__).resolve().parent
LIGHTS = (*range(10), *range(24, 30), *range(12, 20), 10, 11, 22, 23)
MIRROR = {id: id + 500 for id in LIGHTS}
EXTENSION = json.loads((BASE / 'integracao.json').read_text())
SIGNAL = EXTENSION['sinal']


def original_router(code):
    prefix = EXTENSION['prefixo_roteador']
    if not code.startswith(prefix):
        raise ValueError('Partida da Ressonância ausente no roteador')
    code = code[len(prefix):]
    for before, after in reversed(EXTENSION['trocas_roteador']):
        if after not in code:
            raise ValueError('Vínculo da Ressonância alterado no roteador: ' + after)
        code = code.replace(after, before)
    return code


def linked_router(code):
    for before, after in EXTENSION['trocas_roteador']:
        if before not in code:
            raise ValueError('Ponto de integração ausente no roteador: ' + before)
        code = code.replace(before, after)
    return EXTENSION['prefixo_roteador'] + code


def original_emitter(code, function):
    if function not in EXTENSION['emissores']:
        return code
    if not code.startswith(SIGNAL):
        raise ValueError(f'Função {function} sem sinal de devolução da Ressonância')
    return code[len(SIGNAL):]


def linked_emitter(code, function):
    return SIGNAL + code if function in EXTENSION['emissores'] else code
