# Ritmos persistentes e web sem limites — 17/10/2026

Base: 81d491f, preservando a interface contínua e Fira Code. Removidos apenas o formulário de limites em graus, chamada e CSS; campos de posição e editor das cenas permanecem. Os limites internos e 64 memórias calibradas foram preservados.

**Causa reproduzida:** os 343 passos internos tinham níveis zerados. O QLC+ 5.2.2, em engine/src/scene.cpp, Scene::saveXML (linhas 479–480 da fonte consultada), salva valores de Scene Hidden=True como zero. Os níveis originais foram recuperados de fa197f6 depois de comparar o mapa de canais/fixtures, e Hidden foi removido dessas cenas. Nenhum outro trecho do projeto antigo foi restaurado. O gerador histórico e a auditoria agora impedem repetir essa marcação.

**Validação:** cópia isolada, QLC+ 5.2.2 real, sem USB/aparelhos. Falha anterior reproduzida em PISCA LENTO. Ctrl+S nativo preservou os 343 mapas; após fechar/reabrir, os 28 ritmos passaram por quadros ArtDMX completos restritos a 127.0.0.1 → 127.0.0.2. Foram verificados variação, retorno a pelo menos 85% do nível anterior, piso da cauda, cores, canais fora do grupo e recuperação ao parar. A supervisão confirmou dois retornos ao brilho, reinício do sequenciador interrompido e parada sustentada. Sem novo ensaio físico.

`preservacao.json` compara 64 memórias, 33 controles internos de limites, todos os fixtures, mapa de saída, sete perfis e todas as funções fora das cenas internas: sem alterações em relação a 81d491f. O teste web antigo de edição de limites foi arquivado aqui como referência histórica; não representa a interface atual.

Web Chromium: 30 layouts aprovados com Fira Code local; nenhum formulário .move-degree-limits nem botão APLICAR LIMITES, quatro formulários de posição Pan/Tilt dos MOVEs preservados. Capturas [vertical](4-vertical.png) e [horizontal](4-horizontal.png). Simulação de tela/toque, sem aparelho iPhone real.
