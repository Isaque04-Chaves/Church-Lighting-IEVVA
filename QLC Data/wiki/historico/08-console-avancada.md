> **Registro histórico.** Esta console foi substituída. Para operar o projeto atual, consulte [Console reconstruída](11-console-nativa.md). Não aplique os scripts de migração antigos.

> **Revisão atual:** consulte [10-operacao-revisada.md](10-operacao-revisada.md). As instruções antigas de exclusividade, paletas, tempos e efeitos que trocam cores foram substituídas. A calibração física dos focos continua necessária.

# Console avançada — operação simples

[Início](../../README.md) · [Mapa DMX](03-equipamentos-dmx.md) · [Fontes dos perfis](07-fontes-infra-real.md)

Atualizado em **03/10/2026**. Abra o mesmo projeto principal e maximize a janela. Na Virtual Console, escolha uma das cinco páginas. Para clicar nos comandos, use o modo de operação, não o de edição.

| Página | Quando usar |
| --- | --- |
| OPERAÇÃO DO CULTO | Trocar momentos completos com poucos cliques. |
| GRUPOS DE LUZ | Escolher cor ou branco e intensidade por tipo de aparelho. Substitui a antiga página Controles detalhados. |
| PAR INDIVIDUAIS | Escolher uma cor diferente para cada PAR. |
| MOVIMENTO | Posicionar, sincronizar e centralizar os quatro moves. |
| EFEITOS E PALETAS | Alternar cores entre PAR ou usar os quatro efeitos de piscar. |

Trocar de página não para a iluminação. As páginas compartilham os mesmos aparelhos e intensidade geral. **BLACKOUT** apaga intensidade e mantém as funções; **PARAR FUNÇÕES/CENAS** encerra as funções, inclusive sincronização e centralização. Não é parada mecânica nem desligamento elétrico.

## Teste com os dois PAR conectados

1. Configure PAR A em **CH10 / endereço 001** e PAR B em **CH10 / endereço 011**.
2. Em OPERAÇÃO DO CULTO, reduza a intensidade GERAL para cerca de **20%** e confirme que BLACKOUT está desligado.
3. Abra PAR INDIVIDUAIS.
4. No cartão **PAR 01**, clique em VERMELHO. No cartão **PAR 02**, clique em AZUL.
5. Ajuste NÍVEL em cada cartão para equilibrar os dois aparelhos.
6. Use APAGAR no cartão para apagar aquele PAR. Para voltar ao conjunto, escolha uma cena de culto ou uma cor do grupo PAR.

Cada cartão tem branco, vermelho, verde, azul, âmbar, roxo, turquesa, rosa e apagar. As cores misturadas usam os canais RGB reais. A intensidade das cenas individuais começa em **179/255 (~70%)**, multiplicada pelo NÍVEL do cartão e pelo GERAL. Uma mistura em 70% DMX não equivale a 70% da luminosidade percebida.

Uma cor é exclusiva dentro do cartão, mas os dez cartões são independentes: trocar PAR 01 não troca PAR 02. Clicar novamente numa cor ativa desliga essa cena. APAGAR fornece um estado explícito de intensidade zero.

**Ao sair do controle de grupo para o individual, a cena compartilhada dos PAR é interrompida.** Os PAR sem uma cena individual ativa podem apagar. Escolher depois um momento do culto, uma cor do grupo ou uma paleta interrompe as cenas individuais. COB e moves não mudam quando você seleciona uma paleta PAR.

Se tiver usado controles diretos no Simple Desk, zere/libere seus canais antes de usar a console. Um fader manual elevado pode competir com a cena e impedir que uma cor apague completamente.

## Paletas estáticas

Na página EFEITOS E PALETAS:

- AZUL + ÂMBAR, ROXO + TURQUESA, ROSA + AZUL e BRANCO + AZUL alternam as duas cores entre aparelhos consecutivos.
- ÂMBAR SIMÉTRICO e ROXO SIMÉTRICO espelham a distribuição da esquerda para a direita.
- BRANCO SUAVE oferece uma base discreta.
- APAGAR PAR apaga somente a fileira de PAR.

Paletas coloridas usam aproximadamente 55% no dimmer, branco suave 35%, com transição inicial de **1,5 s**. São pontos iniciais para ensaio. Não piscam, não movem os moves nem acionam fumaça. Com apenas dois PAR você vê somente o começo do padrão.

Os quatro efeitos aleatórios existentes foram mantidos na mesma página, com botões maiores. Eles substituem a cena de luz e têm seus próprios tempos. **PARAR PISCAR** encerra o efeito e deixa a base apagada. Uma cena de culto restaura o conjunto; uma paleta restaura somente os PAR.

## Centralizar ou “resetar” a posição dos moves

Na página MOVIMENTO há quatro pads maiores, os três modos de sincronização, centralização individual, CENTRALIZAR TODOS e LIBERAR PADS. Há acesso rápido à centralização de todos e à liberação na página do culto.

1. Clique em **CENTRALIZAR TODOS**, ou CENTRALIZAR 01–04.
2. A função desliga a sincronização e outras centralizações. Solicita Pan/Tilt no centro DMX, com transição de **2 s**.
3. Enquanto o botão estiver ativo, mantém a posição central. Cores e intensidade continuam independentes.
4. Antes de retomar o movimento, prepare as posições dos pads e clique em **LIBERAR PADS**.

Centro significa **32768 de 65535**: Pan grosso 128/fino 0; Tilt grosso 128/fino 0. Não significa necessariamente apontar para o centro do palco — isso depende da montagem.

**Este comando não é reset mecânico ou homing.** O canal 14 do MOV 230W reúne lâmpada/reset, mas não recebemos suas faixas; ele não é acionado por esses botões. Para implementar homing real precisamos da tabela de valores específica.

Os cursores dos pads não são atualizados pelos scripts de centralização. Ao liberar, seus valores antigos podem reassumir o comando. Ativar sincronização também encerra qualquer centralização. Voltar ao controle individual pelo botão antigo desliga sincronização; use LIBERAR PADS para desligar também centralização.

## Plano 2D e disposição

A grade continua em **5 × 3 m**, como referência visual. A largura ocupada vai de 0,4 a 4,6 m, centrada em **2,5 m**. As quatro fileiras usam posições verticais 0,4 / 1,133 / 1,867 / 2,6 m, com margens externas iguais e espaçamento regular.

- Barra 1A: dez PAR igualmente espaçados.
- Barra 1B: moves 01–04 da esquerda para a direita.
- Barra 2: quatro estrobos no centro e fumaça nas duas extremidades.
- Barra 3: quatro COB distribuídos simetricamente.

Não há mudança de endereço DMX. A saída SL1000/FT232R já configurada foi preservada.

## Conferência e ensaio

- Estrutura XML, IDs, vínculos, limites de canais e geometria dos widgets devem passar na validação.
- A centralização só escreve Pan/Tilt 9–12; não escreve reset, intensidade ou fumaça.
- Teste físico recomendado: dois PAR com cores distintas, volta à cena de grupo, paleta alternada, apagar e blackout.
- Quando os moves estiverem conectados, calibre limites e centro físico antes de usar o comando em um culto.
- Layout fixo em pixels: 1590 × 880. Em resolução diferente, pode ser necessário ajustar a escala do painel.

Referências: [botões e exclusividade](https://docs.qlcplus.org/v5/virtual-console/button), [submasters](https://docs.qlcplus.org/v5/virtual-console/slider), [API de scripts e transições](https://docs.qlcplus.org/v5/function-manager/script-editor).
