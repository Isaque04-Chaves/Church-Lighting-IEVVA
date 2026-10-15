# Sincronização e focos pendentes

O operador confirmou a ordem 01–04 da esquerda para a direita, olhando da plateia para o palco, e que qualquer pad do grupo deve controlar seus membros. Também escolheu manter os focos pendentes por não ter medido Pan/Tilt.

Cinco grupos: 1/2, 1/4, 2/3, 3/4 e 1/2/3/4. INDEPENDENTES libera. Na ativação, o grupo assume a posição atual do primeiro MOVE. Os pads seguem mostrando suas entradas individuais; seguidores não atualizam o ponto automaticamente. Sincronização copia valores, não faz feixes convergir ao mesmo alvo.

A implementação usa quatro fontes internas no Universo 4 sem entrada/saída física. Pads alimentam essas fontes; roteador 643 escreve somente CH1–4 dos MOVEs físicos quando a entrada muda. Na abertura não escreve posições físicas. Persistência do roteador evita recuo ao liberar sincronização. Endereços, USB e monitor das 34 posições preservados. Perfil interno QXF deve acompanhar o projeto.

- `motor.json`: 19 verificações — todos os pads dos cinco grupos, preservação dos outros canais, ausência de deriva, controle independente e troca de grupo.
- `interface-nativa.json`: quatro verificações com cliques reais XTest nos botões/pads da interface Qt, em instância separada sem saídas físicas.
- `abertura.json`: dois casos — Pan/Tilt sem movimento automático na abertura, intensidade em 100%; macros/reset e fumaça em zero.
- `movimento.json`: seis verificações de regressão — quatro pads, dimmer CH6, centralização, bytes finos e geral.
- `estrutura.json`: oito verificações de preservação e isolamento das fontes internas.
- `web/validacao-web.json`: 16 layouts e controles de toque/conexão no Chromium; não é ensaio em telefone físico.

A primeira tentativa copiava a saída física entre equipamentos e falhou por conflito com os faders dos pads; foi substituída pelas entradas internas. Um teste posterior reutilizou a mesma posição de pad, sem alterar a entrada; passou ao usar posições novas entre os grupos. A regressão de movimento falhou inicialmente por valores de ajustes deixados pelo teste web; foi repetida numa instância recém-aberta. Os resultados finais aprovados estão nos JSONs.

Scripts dependem do ambiente cloud local, cópia sem saída física e portas 18765/18768. A medição é a API interna do QLC+ 5.2.2; nenhum aparelho físico foi acionado. `validar-interface-nativa.cjs` usa Xvfb :101 e o helper Python correspondente. Não executar estes testes em instâncias conectadas aos aparelhos.

Seis focos seguem sem valores DMX e desabilitados. Referências em `../../focos-moves.md`, ficha CSV e JSON de pendências. Manual gerado em seis páginas A4 e consulta rápida de uma folha. Capturas nativas Full HD atualizadas.
