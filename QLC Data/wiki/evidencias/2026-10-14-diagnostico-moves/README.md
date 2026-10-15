# MOVEs manuais e independentes — 14/10/2026

O usuário informou falha de luz/movimento e suspeitou das cenas. Pediu separar completamente os MOVEs das cenas, concentrar os controles em MOVIMENTO e espelhar somente Pan. Cancelou a paleta sem a tabela de cores: slider CH8 mantido.

Foram removidas 640 atribuições de MOVEs de todas as cenas, incluindo passos de ritmo e formatura. Chamadas globais que interrompiam ACENDER/APAGAR também foram removidas. Os IDs das funções antigas foram preservados, com cenas dos MOVEs vazias. Controles de brilho, ACENDER/APAGAR e posição juntos na aba MOVIMENTO. Os botões manuais acionam diretamente a intensidade e sincronizam cinco faders por Loopback interno CH47; não dependem de uma cena de cor.

`independencia.json`: 25 verificações no QLC+ 5.2.2 real usando o pacote extraído, em cópia com USB removido. Cobre abertura em zero, ACENDER, brilho individual, oito cenas de culto, duas formaturas, sete ritmos/parada, três grupos com Pan espelhado/Tilt igual e APAGAR sem alterar posições ou PARs. `validar-independencia.cjs` exige a cópia sem saída física e a porta do motor.

Arquivos `*-antes.json` documentam a investigação anterior à separação: controles funcionavam com perfis; sem os QXFs, o pad não alterava Pan/Tilt (o dimmer ainda recebia valores). Logo, ausência de perfis explica a falha de movimento nessa reprodução, mas não comprova a causa no Windows do operador. ACENDER antigo não aumentava brilho quando a barra estava em zero; o novo botão atualiza a barra e liga diretamente os quatro.

Pacote completo: QXW e sete QXFs colocalizados, com manifesto de hashes, gerado por `QLC Data/gerar-pacote-operacao.py`. O controlador interno usa identidade nova 47CH para evitar perfil antigo em cache. Endereços físicos e saída USB preservados. Modelos/modos reais no visor ainda não foram confirmados nesta investigação.

GERAL e BLACKOUT permanecem controles globais de intensidade; a independência testada refere-se às cenas e ritmos. Nenhum aparelho físico, USB, reset ou fumaça real foi acionado na nuvem. Os testes não confirmam a resposta física no local.

Interface: 16 layouts e controles de toque/conexão passaram em `web/validacao-web.json`; oito ações ACENDER/APAGAR desktop/celular sincronizaram as barras em `botoes-web.json`. Prints nativos e manual atualizados; guia com seis páginas e consulta rápida com uma.
