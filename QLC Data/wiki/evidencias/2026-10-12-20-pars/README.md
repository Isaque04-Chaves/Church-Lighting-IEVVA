# Validação da ampliação para 20 PARs — 12/10/2026

QLC+ 5.2.2 oficial em Linux, Qt 6.8.2. Cinco perfis passaram pelo XSD oficial; mapa de 34 aparelhos/360 canais sem sobreposição. Equipamentos, endereços e USB anteriores preservados.

- ritmos.json: 37 verificações, incluindo os 30 ritmos, lendo quadros ArtDMX completos exclusivamente no loopback.
- movimento.json: quatro cenários de movimento/geral.
- formatura-e-independencia.json: nove verificações incluindo os 20 PARs, alternância azul/vermelho, apagar, níveis/direções e independência dos PARs 11 e 20. validar-formatura20.cjs preserva o roteiro cloud; depende dos caminhos locais e da instância de teste na porta 18765.
- web/: Chromium em 16 layouts, 20 cartões PAR, 37 faders, quatro pads e controles por toque/desconexão. Instância separada na porta 18766 sem Input/Output/Feedback.
- Capturas reais da console nativa em wiki/imagens/console/, numa terceira instância sem Input/Output na porta 18768. Guia impresso atualizado com os prints.

Sem ensaio físico. Os novos PARs usam o mesmo perfil de 10 canais; conferir no local. Coordenadas físicas não foram atribuídas aos PARs 11–20. Os moves continuam fechados na formatura por falta da tabela da roda. O perfil dos COBs descreve canais quente/frio: quadros corretos segundo o arquivo não provam azul/vermelho nesses aparelhos.
