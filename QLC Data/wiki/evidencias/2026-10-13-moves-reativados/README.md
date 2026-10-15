# MOVEs reativados — 13/10/2026

Mapa recebido em imagem do operador, 16 canais. Endereços 201/221/241/261 preservados. Intensidade CH6, Pan/Tilt CH1–4, nove ajustes CH5/7–14. Sem botões para CH15/16 e sem faixas/presets inventados. CALIBRAR continua desabilitado.

- `estrutura.json`: 10 verificações de preservação do patch, USB, fumaça conjunta, focos e vínculos corretos.
- `movimento.json`: seis verificações no motor QLC+ 5.2.2, incluindo Pan/Tilt fino, dimmer sem movimento e centralização independente.
- `ajustes.json`: 11 verificações no motor, nove ajustes em 0/77/128/255, preservação de direção e ajustes durante troca de cenas, CH15/16 em zero.
- `ritmos.json`: três casos amostrados — CAUDA MOVES/TODOS e PULSO SUAVE MOVES — variam dimmer sem alterar outros canais MOVE. Não é uma nova bateria completa de todos os ritmos.
- `web/validacao-web.json`: 16 layouts e controles de toque/conexão no Chromium. Não é ensaio num celular físico.

Todos os testes no motor usaram uma cópia sem entradas/saídas físicas; medição pela API interna. Scripts locais exigem essa cópia e porta 18768. Não executar num computador conectado aos aparelhos.

Na primeira tentativa, a bateria dos ajustes foi iniciada simultaneamente ao teste web na mesma instância e falhou por alteração de cena pelo navegador (canal 1 do PAR 01). Essa concorrência foi corrigida reiniciando a instância e executando as baterias separadamente; ajustes e ritmos passaram. A alteração posterior no perfil modifica apenas descrições de capacidades, sem mudar grupos, canais ou valores; XSD validado novamente.

Sem ensaio físico. A imagem não informa valores de abertura de shutter, cores ou efeitos; o operador deverá conferir a resposta em cada aparelho. Perfil e projeto devem ser instalados juntos. Prints reais e PDFs atualizados.
