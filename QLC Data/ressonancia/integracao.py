"""Vínculos entre o motor de Ressonância e a console de operação."""
from pathlib import Path
import json

BASE = Path(__file__).resolve().parent
# Ordem espacial vista da plateia. COBs e estrobos 04 a 01, sem trocar IDs ou endereços.
LIGHTS = (*range(10), *range(24, 30), 15, 14, 13, 12, 19, 18, 17, 16, 10, 11, 22, 23)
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


def border_command(function, code, *, restore):
    """A borda e seu indicador leem a mesma seleção, fora da mistura DMX."""
    if function not in range(627, 633):
        return code
    choice = function - 626
    legacy = f'Engine.setFixture(44,8,{choice}+64*(Math.floor(Engine.getChannelValue(2,232)/64)%2===0?1:0));'
    current = f'Engine.setFunctionAttribute(982,1,{choice});'
    before, after = (current, legacy) if restore else (legacy, current)
    if not code.startswith(before + '\n'):
        raise ValueError(f'Comando de borda divergente na função {function}')
    return after + code[len(before):]


def original_emitter(code, function):
    if function not in EXTENSION['emissores']:
        return code
    if not code.startswith(SIGNAL):
        raise ValueError(f'Função {function} sem sinal de devolução da Ressonância')
    return border_command(function, code[len(SIGNAL):], restore=True)


def linked_emitter(code, function):
    if function not in EXTENSION['emissores']:
        return code
    return SIGNAL + border_command(function, code, restore=False)


SOURCES = ('config.js', 'estados.js', 'colecao.js', 'curvas.js', 'musicalidade.js', 'tap.js',
           'partituras.js', 'ritmos.js',
           'paletas/compor.js', 'telemetria.js', 'motor.js')


def motor_source():
    return '\n'.join((BASE / name).read_text(encoding='utf-8') for name in SOURCES)
