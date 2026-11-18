# Guia dos operadores da mesa — IEVVA

**QLC+ 5.2.2 · Arquivo: infraestrutura-iluminacao-igreja-univ1.qxw**

**MAPAS OFICIAIS VIGENTES:** [PAR 10CH · ESTROBO 10CH · BEAM 14CH · COB 8CH](wiki/canais-oficiais.md). BEAMs: CH6 dimmer confirmado pelo operador; CH7=0/251–255 contínua, 1–250 estrobo.

COBs e estrobos: as cenas usam fontes em intensidade máxima, preservando cor/temperatura; barras manuais, ritmos e BLACKOUT continuam disponíveis.

Escolha a cena (fade padrão fixo de 0,7 s) e ajuste o brilho, acompanhe o culto e apague no encerramento. Este guia mostra os controles com prints reais da Virtual Console.

[Endereços DMX dos 16 PARs ativos e dos demais aparelhos](wiki/enderecos-dmx.md).

**Referências físicas dos MOVEs:** Pan zero DMX 170, extremos 210 e 130; Tilt zero 127, extremo 17. Pan relativo: 0%=210, 50%=170, 100%=130; Tilt relativo: 0%=17, 50%=72, 100%=127. Os MOVEs iniciam apagados. [Referências e limites](wiki/limites-graus.md).

**Ordem das abas:** CULTO → PAR LED → OUTRAS LUZES → MOVIMENTOS → MOVIMENTO AVANÇADO.

**MOVEs manuais e focos editáveis:** ACENDER/APAGAR ficam em MOVIMENTOS e usam fade fixo de0,7s; brilho, posição e ajustes manuais ficam em MOVIMENTO AVANÇADO. Onze focos de posição são editados em MOVIMENTO AVANÇADO e chamados na aba MOVIMENTOS; use Salvar no QLC+ para manter os valores. As cenas de CULTO e FORMATURA acendem os quatro MOVEs a 100%. APAGAR CULTO apaga também os MOVEs. GERAL e BLACKOUT são controles globais de intensidade.

[Baixar o pacote completo — projeto e oito perfis](pacote-operacao-ievva.zip). Extraia todos os arquivos juntos e abra o QXW da pasta extraída.

## Para imprimir

- [Guia ilustrado dos operadores — PDF A4](wiki/impressao/manual-voluntarios-ievva.pdf).
- [Consulta rápida da mesa — uma folha A4](wiki/impressao/consulta-rapida-ievva.pdf).
- [Guia ilustrado no navegador](wiki/impressao/manual-voluntarios-ievva.html).

[Operar as duas cenas da formatura — azul e vermelho](wiki/formatura.md).

## Ler por tela

1. [Antes de começar](wiki/01-preparacao.md).
2. [CULTO: cenas e brilho geral](wiki/05-operacao-culto.md).
3. [PAR LED: todos juntos](wiki/02-operacao.md).
4. [OUTRAS LUZES: ajustar por grupo](wiki/12-outras-luzes.md).
5. [MOVIMENTO AVANÇADO: direção e ajustes dos moves](wiki/09-ritmos-focos.md).
6. [Consulta rápida](wiki/11-console-nativa.md).

[Controle pelo celular — preparação e operação](controle-web/README.md).

[Interface mobile web — galeria vertical/horizontal e guia inicial](wiki/13-interface-mobile-web.md).

[Controles de fumaça](wiki/fumaca.md) em OUTRAS LUZES: duas barras conjuntas de ventoinhas e ejeção contínua, com PARAR FUMACA.

[MOVIMENTOS: onze focos, aleatório, pisca e quatro combinações](wiki/14-movimentos.md).

Console nativa preparada para tela Full HD em modo kiosk/tela inteira.

**Novo Corredor Central:** começa como cópia de Centralizar os Quatro e aguarda calibração física. O Movimento Aleatório inclui todas as onze posições, inclusive essa; pausa0,625s após cada chegada e não repete o mesmo destino em sequência. Uniforme inicia ativo, com os MOVEs apagados. As80 memórias anteriores e A/B foram preservadas da main2a168a4.

**Ritmos:** não use até a liberação do responsável. **Focos:** dez destinos validados fisicamente pelo operador, incluindo Centralizar os Quatro e Fundo da Igreja. BEAMs em 14CH; Pan/Tilt CH1–4, dimmer CH6 e estrobo CH7.

Os valores mostrados nos prints são exemplos, não níveis recomendados para o culto. Os prints foram capturados no QLC+ nativo, em uma cópia sem saída para os aparelhos.

[Revisão dos comandos e pendências](wiki/revisao-comandos.md) · [Verificações técnicas atuais](verificacao/README.md)

[Praticar com o responsável](wiki/08-console-avancada.md)

---

[Referência do responsável técnico](wiki/tecnico/README.md) · [Histórico](wiki/historico/README.md)

**MOVEs:** mantenha [o perfil oficial 14CH](IEVV---perfil-local-BEAM-230W---oficial-14CH.qxf) na mesma pasta do projeto. Feche e reabra o QLC+ após atualizar os arquivos. Essa identificação evita reutilizar o perfil antigo sem Pan/Tilt.

[MOVEs: sincronização e edição dos oito focos](wiki/focos-moves.md). Atualize também [o perfil interno dos pads](IEVV---perfil-local-PAD-VIRTUAL-PAN-TILT.qxf), mantendo os QXFs fornecidos junto do projeto.

[Calibração atual dos dez focos — checkpoint e tabela](calibracao/2026-11-04-bcb3326/README.md). Referências anteriores preservadas.

**Intensidade máxima:** em CULTO, INTENSIDADE/TODOS100% eleva as barras de brilho, inclusive das outras abas. Libera BLACKOUT e para ritmos de intensidade; preserva cores e posições. Cores apagadas continuam apagadas. Não altera fumaça nem ajustes de efeito. BRILHO/4MOVEs fica em MOVIMENTOS. Cenas de culto/formatura usam COBs neutros; QUENTE/FRIO manuais continuam disponíveis.

[Marcação de cena — posições A/B, sinal de partida e acompanhamento do formando](wiki/marcacao-cena.md). Configure em Avançado → Marcação, valide no local e salve no QLC+.

[Operador, acesso técnico com PIN e modo kiosk no Windows](wiki/perfis-e-kiosk.md). PIN inicial4826. A web abre com quatro abas operacionais; a configuração avançada fica atrás da engrenagem. No desktop, MOVIMENTO AVANÇADO solicita PIN.

[Primeira validação física da marcação A/B — referência730cf65](calibracao/2026-11-09-marcacao-730cf65/README.md). Confirmada pelo operador em09/11/2026; chegada1s, percurso20s e sinal0,1s preservados. O controle atual Tempo de espera após pisca substitui a antiga liberação e começa em2s.

[Orientação dos MOVEs na vista3D — referência física e limites da simulação](wiki/simulacao-3d-moves.md).
