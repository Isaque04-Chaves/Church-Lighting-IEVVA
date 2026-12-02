# Ressonância

Abra o QXW de operação e vá para **Virtual Console → Ressonância**. No navegador, abra o painel padrão `/operadores.html`, após atualizar os arquivos do Web Access.

- **Alvor** expande o branco sobre âmbar. Os fachos brancos dos MOVEs acompanham a respiração.
- **Maré** percorre os PARs em azul e roxo, com cristas brancas e prisma nos MOVEs centrais.
- **Trama** cruza vermelho e roxo. Os pares de MOVEs se alternam entre a frente e as laterais, com prisma nos externos.
- **Pulso** percorre os PARs em vermelho e âmbar, com acentos brancos suaves. Os quatro MOVEs ondulam em branco, com prisma nos externos.
- **Velocidade** em 100% roda os ciclos a 5,184 vezes o ritmo da primeira versão. Em 0%, pausa o ciclo. Trocar de estado e pressionar **Parar** continuam disponíveis.
- **Intensidade Geral** compartilha o ajuste da aba **Culto**. Em 0%, a saída das luzes fica apagada e o estado continua.
- **Parar** retorna à luz de serviço com PARs brancos, COBs neutros e MOVEs e estrobos apagados. **Blackout** corta a saída e encerra a Ressonância.

Os estados ficam ativos até o operador trocar ou parar. Os MOVEs usam branco em todos os estados (CH8 em DMX 0). Eles usam as memórias do projeto e, na Frente do Altar, variam o Pan em até ±5 pontos percentuais conforme os limites configurados. O Tilt permanece no valor da memória durante a onda. Os MOVEs acendem a 100% com o GERAL no máximo. As rampas de brilho e o apagamento nos trajetos entre focos continuam ativos. Onde acionado, o prisma gira em DMX 128 no CH10, com foco DMX 127 no CH11. Os estrobos trabalham com luz contínua. Nos momentos de branco, os canais vermelho, verde e azul vão a 255 antes de subir o branco dedicado. A fumaça continua no controle manual de Outras Luzes.

## Manutenção

As fontes `estados.js` e `motor.js` são incorporadas pela função 960. Após editá-las, execute:

```text
python "QLC Data/ressonancia/atualizar-motor.py"
python "QLC Data/ressonancia/atualizar-motor.py" --verificar
```

O Universo 5 guarda o espelho sem conexão física. As cenas e os sliders existentes continuam compondo nesse espelho. O motor escreve os canais das luzes no Universo 1 e lê os ajustes da mesa. Os botões de rotina sinalizam a devolução dos canais ao controle manual. Os 88 valores de Pan/Tilt, os endereços físicos e a saída USB foram mantidos.

As verificações automáticas usam uma cópia sem saída física. A disposição, as trajetórias, os níveis de branco e a estabilidade da SL1000 precisam de confirmação na igreja. A tag `ponto-de-regresso` aponta para a versão de operação anterior à Ressonância.
