# Ressonância

Abra o QXW de operação e vá para **Virtual Console → Ressonância**. No navegador, abra o painel padrão `/operadores.html`, após atualizar os arquivos do Web Access.

- **Alvor** cria respirações de branco nos PARs, COBs e estrobos.
- **Maré** conduz ondas de branco sobre uma base azul.
- **Trama** alterna o protagonismo dos pares de MOVEs e dos PARs.
- **Pulso** distribui acentos brancos com rampas de intensidade.
- **Velocidade** em 0% pausa o ciclo. Trocar de estado e pressionar **Parar** continuam disponíveis.
- **Intensidade Geral** compartilha o ajuste da aba **Culto**. Em 0%, a saída das luzes fica apagada e o estado continua.
- **Parar** retorna à luz de serviço com PARs brancos, COBs neutros e MOVEs e estrobos apagados. **Blackout** corta a saída e encerra a Ressonância.

Os estados ficam ativos até o operador trocar ou parar. Os MOVEs usam as memórias do projeto e escurecem durante os deslocamentos. Os estrobos trabalham com luz contínua. A fumaça continua no controle manual de Outras Luzes.

## Manutenção

As fontes `estados.js` e `motor.js` são incorporadas pela função 960. Após editá-las, execute:

```text
python "QLC Data/ressonancia/atualizar-motor.py"
python "QLC Data/ressonancia/atualizar-motor.py" --verificar
```

O Universo 5 guarda o espelho sem conexão física. As cenas e os sliders existentes continuam compondo nesse espelho. O motor escreve os canais das luzes no Universo 1 e lê os ajustes da mesa. Os botões de rotina sinalizam a devolução dos canais ao controle manual. Os 88 valores de Pan/Tilt, os endereços físicos e a saída USB foram mantidos.

As verificações automáticas usam uma cópia sem saída física. A disposição, as trajetórias, os níveis de branco e a estabilidade da SL1000 precisam de confirmação na igreja. A tag `ponto-de-regresso` aponta para a versão de operação anterior à Ressonância.
