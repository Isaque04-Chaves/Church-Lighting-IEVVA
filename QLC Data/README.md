# Iluminação IEVVA — wiki e manual da equipe

**QLC+ 5.2.2 · Revisão de 03/10/2026**

Arquivo vigente: [infraestrutura-24-aparelhos-centralizado.qxw](infraestrutura-24-aparelhos-centralizado.qxw). A console usa **CULTO, PAR LED, OUTRAS LUZES e MOVIMENTO**. São 24 equipamentos cadastrados, dos quais 22 são luzes e duas máquinas de fumaça sem emissão na console.

## Para imprimir

- [Manual completo em PDF A4](wiki/impressao/manual-voluntarios-ievva.pdf): operação, treinamento, consulta rápida e anexos técnicos.
- [Consulta rápida em PDF A4](wiki/impressao/consulta-rapida-ievva.pdf): uma folha para ficar junto à mesa.
- [Manual em HTML](wiki/impressao/manual-voluntarios-ievva.html): leitura no navegador e impressão.

O manual é uma revisão para treinamento. O responsável deve conferir o ensaio e preencher as liberações locais antes da distribuição como procedimento aprovado. **Ritmos aguardam investigação e liberação técnica; focos aguardam calibração física.**

## Leitura dos voluntários

| Ordem | Guia | Objetivo |
| --- | --- | --- |
| 1 | [Metodologia](wiki/10-operacao-revisada.md) | Entender cena, intensidade, ritmo e posição |
| 2 | [Preparação](wiki/01-preparacao.md) | Abrir o projeto e conferir a mesa |
| 3 | [Operação do culto](wiki/05-operacao-culto.md) | Acompanhar o roteiro e encerrar |
| 4 | [Cores e intensidade](wiki/02-operacao.md) | Ajustar aparelhos e grupos |
| 5 | [Ritmos: ensaio e liberação](wiki/06-sincronizacao-efeitos.md) | Conhecer o funcionamento previsto e a pendência |
| 6 | [Movimento e focos](wiki/09-ritmos-focos.md) | Usar pads com orientação e reconhecer focos pendentes |
| 7 | [Treinamento](wiki/08-console-avancada.md) | Praticar e registrar a liberação |
| 8 | [Consulta rápida](wiki/11-console-nativa.md) | Consultar junto da mesa |

## Referência do responsável técnico

- [Mapa DMX e instalação](wiki/03-equipamentos-dmx.md).
- [Validação, manutenção e controle de versões](wiki/04-validacao-manutencao.md).
- [Fontes e limites dos perfis](wiki/07-fontes-infra-real.md).
- [Estado e pendências](../CONTEXTO.md).
- [Guias históricos](wiki/historico/README.md), preservados para consulta técnica.

Os cinco perfis vigentes estão em `perfis-orcamento/*.qxf`. Os nomes dos arquivos de capítulo foram mantidos para preservar referências existentes; seus conteúdos agora descrevem a metodologia vigente.

## Estado da validação

Na nuvem, passaram os perfis no esquema oficial, o patch sem sobreposição, o carregamento do motor/interface Web, as quatro páginas e os testes de movimento/geral. A bateria completa falhou em duas execuções por alteração inesperada de cor de um PAR durante PULSO SUAVE de outros grupos. Ensaios isolados passaram; a causa continua aberta. Consulte [evidências recentes](wiki/04-validacao-manutencao.md).

Os relatórios anteriores permanecem preservados. A documentação não representa aprovação física dos equipamentos. Até a liberação dos ritmos, a rotina recomendada aos voluntários usa cenas estáticas. Nenhum controle, perfil ou saída do arquivo de operação foi alterado nesta revisão editorial.

## Atualizar o material impresso

Instale Pandoc e o pacote Python WeasyPrint (`python3 -m pip install weasyprint`; bibliotecas nativas Pango são necessárias). Na raiz do repositório, execute `python3 'QLC Data/wiki/gerar-manual.py'`. A ferramenta usa Pandoc e WeasyPrint, gera PDF/HTML em `wiki/impressao/` e mantém as páginas Markdown como fonte. Confira a diagramação e a data antes de imprimir. Não imprima `wiki/historico/` como instrução vigente.
