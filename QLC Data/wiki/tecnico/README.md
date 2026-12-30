# Infraestrutura e suporte técnico

[Wiki](../../README.md) · [Implantação](../07-fontes-infra-real.md) · [Universos](03-equipamentos-dmx.md) · [Endereços](../enderecos-dmx.md) · [Canais](../canais-oficiais.md)

## Do toque ao palco

```text
Tablet ou celular ── rede local ── HTTP e WebSocket ─┐
                                                     ├─ QLC+ 5.3.1 no PC Windows
Virtual Console no monitor Full HD ──────────────────┘
     │
     ├─ U3 Loopback e U4 pads ── comandos internos, leitura e sincronização
     ├─ U5 base das luzes ── 28 aparelhos lógicos ── motor 960 ──┐
     └─ controles das duas máquinas de fumaça ─────────────────────┤
                                                                  U1
                         USB → SL1000 → linha DMX → aparelhos do palco
```

O PC é o único servidor da mesa. A web usa o navegador da rede local e o servidor do próprio QLC+. A operação no desktop é independente da disponibilidade do Wi-Fi. O motor trabalha localmente. O roteador da rede e a interface de saída DMX têm papéis diferentes. A instalação usa SL1000 em Open TX a 30 Hz. A rede atende os controles remotos.

A documentação recebida inclui um distribuidor DMX 1/8 isolado. A lista de endereços indica qual aparelho deve receber o valor, sem determinar a ordem dos cabos em cada linha. Para localizar uma falha em um trecho, registre saída do distribuidor, aparelhos afetados, primeiro e último que respondem. Mantenha a terminação DMX adequada na extremidade de cada linha. Atividades elétricas e em altura cabem à equipe habilitada.

## Pacote e persistência

| Elemento | Local e finalidade |
|---|---|
| Mesa | `infraestrutura-iluminacao-igreja-univ1.qxw` reúne patch, motor incorporado, comandos, memórias e layout. Abertura normal para editar, kiosk para operar. |
| Perfis | Oito QXF adjacentes definem cinco famílias físicas e três modelos internos. Preserve nomes e caminhos. |
| Arte | A Virtual Console referencia as texturas do pacote. O painel web usa os recursos incorporados ao CSS. |
| Acesso remoto | A [instalação do cliente](../../controle-web/CONFIGURACAO.md) copia seis arquivos para o diretório web do QLC+. |
| Histórico | O [acervo de calibração](../../calibracao/README.md) preserva referências de recuperação. A versão salva pelo operador contém os ajustes vigentes. |

## Responsabilidades

O voluntário seleciona cenas, ajusta níveis e chama o líder quando precisa de apoio. O líder combina o roteiro e o controle único entre PC e tablet. O técnico administra saída USB, servidor, PIN, instalação, focos e cópias de segurança. A manutenção de software acompanha as fontes e os geradores.

- [Procedimento de manutenção](04-validacao-manutencao.md) e [diagnóstico de falhas](../estabilidade-qlc.md).
- [Comandos e funções](../revisao-comandos.md), [fontes dos mapas](07-fontes-infra-real.md) e [guia para agentes](../../../AGENTS.md).
