"""O EFX interno 1100 guarda o último destino solicitado, sem faders de script."""

def position_request(command):
    if command == 0:
        return 'Engine.setFunctionAttribute(1100,6,0);'
    if command not in (3, 4, *range(10, 21), *range(30, 34)):
        raise ValueError(f'Comando de movimento desconhecido: {command}')
    return f'Engine.setFunctionAttribute(1100,6,{command}+(Engine.getFunctionAttribute(1100,6)<64?64:0));'


def recover_router(function):
    """Reserve um pedido durante a partida. Um toque mais novo cancela a reserva."""
    # 1–8 e 11–12 não são comandos de brilho (20/21, com ou sem o bit 64).
    if function not in (*range(192, 200), 216, 217):
        raise ValueError(f'Emissor de brilho desconhecido: {function}')
    ticket = function - (191 if function < 200 else 205)
    return [
        'var moveReady=true;',
        'if (!Engine.isFunctionRunning(643)) {',
        f' Engine.setFunctionAttribute(992,2,{ticket});',
        ' Engine.startFunction(643);',
        ' if (!Engine.waitTime(600)) return;',
        f' moveReady=Engine.isFunctionRunning(643)&&Engine.getFunctionAttribute(992,2)==={ticket};',
        '}',
    ]
