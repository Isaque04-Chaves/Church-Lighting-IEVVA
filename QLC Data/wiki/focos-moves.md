# Onze posições dos MOVEs

**Leitura do QXW na revisão 752291a.** Os números abaixo são **Pan / Tilt em porcentagem** por aparelho, na ordem da plateia. Em cada linha há oito valores. No computador da igreja, as memórias salvas pelo operador prevalecem sobre esta fotografia documental.

| Posição | MOVE 01 | MOVE 02 | MOVE 03 | MOVE 04 | Sliders | Função |
|---|---|---|---|---|---|---|
| Ministro | 81 / 25 | 80 / 31 | 20 / 30 | 14 / 32 | 800–807 | 855 |
| Igreja | 50 / 20 | 59 / 16 | 47 / 18 | 50 / 19 | 808–815 | 856 |
| Músicos | 78 / 68 | 59 / 76 | 7 / 23 | 5 / 20 | 816–823 | 857 |
| Púlpito | 75 / 26 | 67 / 32 | 31 / 30 | 21 / 30 | 824–831 | 858 |
| Laterais Cruzadas | 69 / 7 | 80 / 7 | 15 / 13 | 24 / 11 | 832–839 | 859 |
| Laterais | 34 / 13 | 42 / 8 | 58 / 9 | 61 / 15 | 840–847 | 860 |
| Teto | 50 / 0 | 58 / 0 | 45 / 0 | 50 / 0 | 848–855 | 861 |
| Frente do Altar | 51 / 34 | 59 / 30 | 47 / 31 | 52 / 35 | 856–863 | 862 |
| Centralizar os Quatro | 50 / 100 | 50 / 100 | 50 / 100 | 50 / 100 | 864–871 | 874 |
| Fundo da Igreja | 49 / 7 | 53 / 6 | 47 / 9 | 48 / 10 | 872–879 | 875 |
| Corredor Central | 57 / 13 | 63 / 20 | 35 / 30 | 37 / 20 | 880–887 | 891 |

[Planilha dos 44 pares de eixos](ficha-focos-moves.csv) para consulta e comparação.

## O que muda ao editar

- Louvor consulta Ministro. Pregação e Avisos consultam Púlpito. Oração e Encerramento consultam Frente do Altar. Uma escolha manual posterior substitui a direção.
- Leque, Onda e Órbita partem da Frente do Altar. Cruzado parte de Laterais Cruzadas. Ao iniciar uma coreografia, ela lê as memórias como âncoras e aumenta a amplitude gradualmente em 1,55 s.
- As ressonâncias usam um subconjunto de posições. A grade atual usa Frente do Altar e Teto. A biblioteca preservada também usa Laterais e Laterais Cruzadas. **Igreja, Músicos, Fundo da Igreja e Corredor Central ficam excluídos das trajetórias de Ressonância.**
- Aleatório em Movimentos percorre as onze posições, com transição de 438 ms e espera de 625 ms após a chegada. Use considerando a presença de público nos destinos.

## Ajuste sob responsabilidade técnica

1. Salve uma cópia datada antes de editar. Anote a linha e o par de valores do aparelho desejado. Identifique o lado olhando para o palco.
2. Use [Movimento Avançado](09-ritmos-focos.md) para editar os percentuais. Os campos de edição da web trabalham sobre a mesma memória. Para ver o destino aplicado, chame-o em Movimentos.
3. Grave com Ctrl+S no QLC+ em abertura normal. Compare a linha no arquivo fechado e inclua os novos valores na próxima atualização documental. Para manter a calibração, preserve também os campos de precisão usados pelo roteador.
4. Para desfazer um ajuste pontual, recupere o par original e salve. Se a mudança envolver várias versões do projeto, compare por ID em vez de substituir o QXW inteiro.

[Escalas dos eixos](limites-graus.md) · [Acervo de calibração](../calibracao/README.md)

[Voltar ao guia](../README.md)
