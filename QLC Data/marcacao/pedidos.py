"""O EFX interno 1100 guarda o último destino solicitado, sem faders de script."""

def position_request(command):
    if command == 0:
        return 'Engine.setFunctionAttribute(1100,6,0);'
    if command not in (3, 4, *range(10, 21), *range(30, 34)):
        raise ValueError(f'Comando de movimento desconhecido: {command}')
    return f'Engine.setFunctionAttribute(1100,6,{command}+(Engine.getFunctionAttribute(1100,6)<64?64:0));'
