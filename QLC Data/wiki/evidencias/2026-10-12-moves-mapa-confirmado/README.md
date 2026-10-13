# MOVEs — mapa anterior de cinco canais

**Histórico:** substituído pela tabela ilustrativa de 16 canais solicitada posteriormente. A configuração vigente usa dimmer em CH6; veja `../2026-10-12-moves-16-ilustrativo/`. Estes relatórios correspondem à revisão anterior com luz em CH5.

Referência: confirmação do usuário em 12/10/2026 (America/Sao_Paulo). CH1/2 Pan grosso/fino, CH3/4 Tilt grosso/fino, CH5 luz. CH6–20 não confirmados, sem comandos. Quatro aparelhos mantêm endereços e reserva de 20 canais.

Testes no QLC+ 5.2.2 Linux em cópia restrita ao loopback, sem interface USB ou equipamentos físicos. `iluminacao.json` registra quadros ArtDMX completos (127.0.0.1 → 127.0.0.2:6454); `movimento.json` registra a API do motor com os canais conhecidos. Os scripts vigentes estão em `../../validar-console-nativa.cjs` e `../../validar-movimento-nativo.cjs`. As quatro barras devem escrever apenas CH5; pads e centralizações somente CH1–4, inclusive os bytes finos. APAGAR deve zerar luz mesmo com barras em 100%, sem alterar posição. CH6–20 devem permanecer zero no ensaio.

Uma primeira execução do teste de movimento encontrou o teste antigo do geral lendo a cena ainda em fade. O tempo de espera de 500 ms foi aumentado para 1250 ms, acima do fade documentado de 1000 ms; a comparação integral dos valores foi preservada na repetição. Não equivale a ensaio físico ou confirmação da resposta do aparelho.

Manual regenerado com seis páginas. Perfil e projeto atualizados precisam ser instalados juntos no Windows. USB, aparelhos, endereços e monitor foram preservados por comparação estrutural. Não houve nova validação da interface web nem execução real do Holyrics nesta revisão; seus controles usam os mesmos widgets/funções corrigidos, e o script de ensaio foi adaptado ao novo mapa.
