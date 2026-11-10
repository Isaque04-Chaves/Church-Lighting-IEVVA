# Marcação A/B — primeira validação física

Confirmação do operador registrada em **09/11/2026**, horário de São Paulo. Referência: commit **730cf65539839fca8c18c7b7004a81062b92b2a7**; recebido após3e6bf86. O operador informou uma primeira validação física e relatou: “Ficou muito bom”. O agente não realizou o ensaio físico.

| Aparelho | Pan A | Tilt A | Pan B | Tilt B |
| --- | --- | --- | --- | --- |
| MOVE 01 | 56% | 9% | 67% | 28% |
| MOVE 02 | 55% | 8% | 65% | 28% |
| MOVE 03 | 45% | 12% | 35% | 32% |
| MOVE 04 | 41% | 12% | 29% | 31% |

Chegada a A: **1s**. Percurso A–B: **20s**. Sinal: **0,1s**. Liberação gravada: **1 (ativa)**. As esperas de2s antes/depois do sinal permanecem no roteador. Somente A/B, sem C/D.

`mapa.json` registra os20 campos, canais internos, origem e hashes. `projeto-e-perfis.zip` preserva o QXW recebido e os oito perfis, sem alterar valores. **Esse ZIP conserva as saídas de operação: não executar como teste automatizado.**

As80 memórias das dez cenas anteriores continuam iguais e mantêm seu [checkpoint separado](../2026-11-04-bcb3326/README.md). Este registro não substitui nem revalida os destinos anteriores. Futuras alterações físicas de A/B devem gerar outra referência datada.

## Limites desta confirmação

Primeiro ensaio confirmado pelo operador, sem afirmar teste exaustivo de interrupções ou comandos simultâneos. Os achados da revisão de09/11/2026 continuam pendentes; esta confirmação não é correção daqueles problemas. A funcionalidade permanece temporária para a formatura.

Ao salvar, o QLC+ reordenou fixtures e repartiu blocos XML Command. Confirmados fixtures por ID idênticos e código decodificado concatenado idêntico ao commit649c532. O verificador antigo, que compara a organização XML dos blocos, rejeita a nova serialização. Registrar essa incompatibilidade e adaptá-lo futuramente sem restaurar posições antigas ou sobrescrever o checkpoint original.
