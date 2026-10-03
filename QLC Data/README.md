# Iluminação da igreja — QLC+ 5.2.2

**Projeto de operação:** [infraestrutura-24-aparelhos-centralizado.qxw](infraestrutura-24-aparelhos-centralizado.qxw).

**Guia atual:** [Console reconstruída: abrir, operar e testar](wiki/11-console-nativa.md). Atualizado em 03/10/2026. Este guia substitui as instruções de operação das consoles anteriores.

A console tem quatro páginas:

| Página | Uso |
| --- | --- |
| CULTO | Oito cenas, seis ritmos gerais e intensidade geral |
| PAR LED | Cores independentes dos dez PARs, níveis individuais e nível do grupo |
| OUTRAS LUZES | COBs, estrobos e moves: cores, níveis e ritmos por grupo |
| MOVIMENTO | Quatro pads Pan/Tilt, centralização e focos reservados para calibração |

Os faders de intensidade são controles nativos do QLC+. Os ritmos multiplicam somente o dimmer, sem trocar a cor da cena. A seleção de um PAR interfere somente naquele aparelho. Um ritmo funciona por vez; outro ritmo substitui o anterior.

Foram preservados os 24 equipamentos, perfis específicos, endereços, configuração DMX USB e distribuição do monitor. São 22 aparelhos de luz e duas máquinas de fumaça; a console não dispara fumaça. Universo 1, 260 canais ocupados, último endereço 376.

## Antes de abrir

Feche o projeto antigo **sem salvar a cópia em memória sobre este arquivo** e abra o projeto acima. Na Virtual Console, entre no modo de operação, deixe BLACKOUT desligado e GERAL em 100%. Escolha LOUVOR para o primeiro teste.

## Referências do projeto

- [Guia atual de operação e diagnóstico](wiki/11-console-nativa.md)
- [Equipamentos e endereços](wiki/03-equipamentos-dmx.md)
- [Fontes reais e limitações dos perfis](wiki/07-fontes-infra-real.md)
- [Resultado dos testes no motor QLC+](wiki/validacao-console-nativa.json)
- [Testes adicionais de movimento e geral](wiki/validacao-movimento-nativo.json)

Os testes executaram uma instância real do QLC+ 5.2.2, com saídas físicas removidas da cópia de teste. Validaram os valores DMX calculados pelo software e os controles da console. Não substituem a observação dos equipamentos na igreja. As quatro páginas também foram inspecionadas na interface Web do próprio QLC+.

## Arquivos

- `perfis-orcamento/*.qxf`: perfis específicos derivados dos materiais recebidos; o nome histórico da pasta foi mantido.
- `wiki/11-console-nativa.md`: orientação atual.
- Guias 01, 02, 04, 05, 06, 08, 09 e 10: registros históricos, não instruções para a console atual.
- Scripts antigos de migração e testes simulados: históricos. Não execute sobre o projeto atual.
- `wiki/reconstruir-console.py`: gerador da nova console; uso técnico, não necessário para operar. Regenerar substitui cenas e controles, portanto exige incorporar antes qualquer calibração futura ao gerador.

Mantenha um único arquivo de operação. As cópias usadas em ensaio ficam fora da pasta de operação e não possuem saída USB.
