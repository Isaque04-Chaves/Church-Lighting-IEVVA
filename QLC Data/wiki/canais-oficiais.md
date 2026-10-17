# Mapas DMX oficiais — referência vigente

**Fonte: descrição dos canais fornecida pelo responsável em 14/10/2026.** Esta página substitui os mapas ilustrativos anteriores. Identidades dos perfis locais são rótulos do projeto; a marca física dos aparelhos não foi deduzida do mapa.

**Mudanças importantes:** estrobos em modo **10CH**, BEAMs em **14CH**. **CH6 do BEAM é dimmer, confirmado pelo operador após corrigir a tabela.** CH7 atualizado pelo operador: 0 e 251–255 deixam luz contínua; 1–250 produzem estrobo crescente. CH6=0 apaga o feixe; CH6=255 fornece intensidade máxima. Nos COBs, quente em CH2/CH3, frio em CH4/CH5 (corrigido pelo operador em 17/10/2026); CH8 é velocidade, não reset.

| Aparelhos | Endereços mantidos | Ocupação real |
| --- | --- | --- |
| 20 PARs, 10CH | 001, 011, …, 191 | 001–200 |
| BEAMs, 14CH | 201 / 221 / 241 / 261 | 201–214 / 221–234 / 241–254 / 261–274 |
| Fumaça, 2CH | 281 / 343 | 281–282 / 343–344 |
| Estrobos, 10CH | 283 / 298 / 313 / 328 | 283–292 / 298–307 / 313–322 / 328–337 |
| COBs, 8CH | 345 / 353 / 361 / 369 | 345–376 |

Universo 1: **332 canais ocupados**, último endereço 376. Lacunas entre equipamentos ficam livres; nenhum endereço inicial foi alterado. A saída USB permanece no Universo 1. Universo 3 usa Loopback interno para atualizar joysticks; Universo 4 recebe entradas internas dos pads. Esses controles não são equipamentos físicos nem acrescentam saída física.

## PAR LED — 10CH

| Canal | Função | Valores e significado |
| --- | --- | --- |
| 1 | Dimmer total | 0–255: Controle 0–255 |
| 2 | Vermelho | 0–255: Controle 0–255 |
| 3 | Verde | 0–255: Controle 0–255 |
| 4 | Azul | 0–255: Controle 0–255 |
| 5 | Branco | 0–255: Controle 0–255 |
| 6 | Estrobo | 0–255: Controle de estrobo; faixas não informadas |
| 7 | Opções de função | 0–50: Sem função; 51–100: Seleção de cores; 101–150: Jump; 151–200: Fade; 201–250: Pulse; 251–255: Controle por som |
| 8 | Velocidade de função | 0–255: Velocidade em CH7 51–250; modo de som em CH7 251–255 |
| 9 | Função de borda | 0: Desligado; 4–50: Função 1; 51–100: Função 2; 101–150: Função 3; 151–200: Função 4; 201–255: Função 5 |
| 10 | Velocidade de borda | 0–255: Controle 0–255 |

## ESTROBOS — 10CH

| Canal | Função | Valores e significado |
| --- | --- | --- |
| 1 | Dimmer total | 0–255: Controle 0–255 |
| 2 | Vermelho | 0–255: Controle 0–255 |
| 3 | Verde | 0–255: Controle 0–255 |
| 4 | Azul | 0–255: Controle 0–255 |
| 5 | Branco | 0–255: Controle 0–255 |
| 6 | Estrobo | 0–255: Controle de estrobo; faixas não informadas |
| 7 | Opções de função | 0–50: Sem função; 51–100: Seleção de cores; 101–150: Jump; 151–200: Fade; 201–250: Pulse; 251–255: Controle por som |
| 8 | Velocidade de função | 0–255: Velocidade em CH7 51–250; modo de som em CH7 251–255 |
| 9 | Função de círculo | 0: Desligado; 4–50: Função 1; 51–100: Função 2; 101–150: Função 3; 151–200: Função 4; 201–255: Função 5 |
| 10 | Velocidade de círculo | 0–255: Controle 0–255 |

## BEAM 230W — 14CH

| Canal | Função | Valores e significado |
| --- | --- | --- |
| 1 | Pan | 0–255: Controle 0–255 |
| 2 | Pan fino | 0–255: Controle 0–255 |
| 3 | Tilt | 0–255: Controle 0–255 |
| 4 | Tilt fino | 0–255: Controle 0–255 |
| 5 | Velocidade Pan Tilt | 0–255: Controle 0–255 |
| 6 | Dimmer (confirmado pelo operador) | 0: Apagado; 1–255: Intensidade crescente |
| 7 | Estrobo | 0: Luz contínua; 1–250: Estrobo do lento ao rápido; 251–255: Luz contínua 100% |
| 8 | Roda de cores | 0–127: Cores fixas; valores por cor não informados; 128–191: Rotação rápido ao lento; 192–255: Rotação inversa lento ao rápido |
| 9 | Gobos | 0–127: Padrões fixos; valores por padrão não informados; 128–191: Rotação progressiva rápido ao lento; 192–255: Rotação inversa lento ao rápido |
| 10 | Prisma e rotação | 0–7: Desligado; 8–127: Prisma ativado; 128–255: Rotação com velocidade crescente |
| 11 | Foco | 0–255: Controle 0–255 |
| 12 | Luz uniforme e colorido | 0–7: Desligado; 8–127: Homogeneização; 128–255: Efeito colorido |
| 13 | Modo automático | 0–9: Outros efeitos dos canais; 10–104: Automático rápido; 105–255: Ativado por som |
| 14 | Reset | 0–249: Sem reset; 250–255: Reset após 5 segundos; sem controle na console |

## COB — 8CH

| Canal | Função | Valores e significado |
| --- | --- | --- |
| 1 | Dimmer total | 0–255: Controle 0–255 |
| 2 | Branco quente 1 | 0: Desligado; 1–255: Branco quente |
| 3 | Branco quente 2 | 0: Desligado; 1–255: Branco quente |
| 4 | Branco frio 1 | 0: Desligado; 1–255: Branco frio |
| 5 | Branco frio 2 | 0: Desligado; 1–255: Branco frio |
| 6 | Estrobo | 0–255: Controle 0–255 |
| 7 | Opções de função | 0–50: Controle DMX; 51–100: Cores programadas; 101–150: Jump; 151–200: Fade; 201–250: Pulse; 251–255: Pulse conforme manual |
| 8 | Velocidade de função | 0–255: Controle 0–255 |

## Fumaça — correção relatada, separada dos mapas oficiais acima

Não foi fornecida nova tabela oficial da fumaça. O responsável informou que os controles estavam invertidos: **CH1 ejeção, CH2 ventoinha**. Canais trocados nos perfis, controladores e cenas de parada. Faixas já usadas no projeto foram mantidas: ejeção 40–100, ventoinha 180–255 para os níveis acima de zero; zero desliga. Precisam de conferência física. As duas máquinas respondem juntas; PARAR FUMACA zera CH1 e preserva CH2.

## Instalação e operação

Configure os aparelhos nos modos 10CH/14CH/8CH acima, mantendo seus endereços. Copie o projeto junto dos QXFs fornecidos na mesma pasta e reabra o QLC+. Perfis novos têm identificação própria para evitar o uso de versões antigas em cache.

Reset do BEAM CH14 (250–255 por 5 s) não tem controle na console. Automático/som CH13 permanece em zero ao abrir. Cores e gobos fixos possuem faixas gerais 0–127, mas não foram fornecidos os valores individuais por cor/padrão; não foram inventados presets de roda.

Focos do palco continuam pendentes de medição. O joystick centraliza visualmente; isso não é calibração do palco nem reset mecânico. Limites e posições numéricos em 0–100% ficam na console pelo navegador, conectados ao mesmo joystick nativo. As direções dos dois eixos são invertidas: uma posição crescente no joystick reduz o DMX do eixo correspondente.

## Operação manual dos MOVEs

Todos os controles ficam em MOVIMENTO. Cenas e ritmos não atribuem valores aos quatro aparelhos. ACENDER/APAGAR e as cinco barras de brilho operam CH6; Pan é espelhado nos grupos, Tilt permanece igual. O slider CH8 foi mantido, sem cores nomeadas por falta das faixas individuais. GERAL/BLACKOUT são controles globais de intensidade. O controlador interno passou a 47 canais, com nova identidade para impedir reutilização do perfil antigo.
