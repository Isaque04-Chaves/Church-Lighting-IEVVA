# Revisão dos mapas e console — 14/10/2026

Mapas fornecidos pelo operador; correções posteriores confirmadas: CH6 dimmer dos BEAMs; CH7=0/251–255 luz contínua, 1–250 estrobo. Endereços físicos e USB preservados. Perfis locais novos, incluindo roteamento interno.

Testes no QLC+ 5.2.2 real, Qt 6.8.2, cópia sem saída física. Somente Loopback interno do Universo 3. Nenhum aparelho, emissão física de fumaça ou reset acionado.

- `motor.json`: dez verificações — inicial zero, direção invertida, centro real, três sincronismos por qualquer membro, limites, fumaça e reset em zero.
- `efeitos.json`: treze verificações — nove ajustes CH5–13, CH7 separado, retomada de intensidade e APAGAR pelo CH6. A retomada após APAGAR aguarda o fade de 1,6 s e usa ACENDER/níveis.
- `estrutura.json`: nove verificações — XSD oficial dos sete perfis, patch sem sobreposição, USB, validade das cenas, sincronismos, focos vazios e reset sem comando.
- `campos.json`: três verificações dos campos de posição/limites no navegador, rejeição de limites invertidos e centralização.
- `web/validacao-web.json`: dezesseis layouts e controles de toque/conexão.

Scripts desta pasta usam caminhos/portas do ambiente cloud e exigem cópia com somente Loopback. Não executar no computador conectado aos aparelhos. As expectativas do teste de retomada foram ajustadas para aguardar o fade completo, em vez de verificar ainda durante a transição. A página web recebeu sincronização de posição e limites com seu modelo, pois a API antiga atualizava a aparência sem atualizar todos os dados locais.

Prints nativos finais: `../../imagens/console/`, 1680 × 1050, canvas 1540 × 850, captura direta. Os PDFs foram regenerados: seis páginas no guia e uma na consulta rápida.

Não é validação física nem nova bateria completa de todos os ritmos/Holyrics. Pendências: calibração dos seis focos, faixas individuais de cores/gobos, conferência física da fumaça e dos demais aparelhos. O ZIP de Holyrics foi atualizado com o projeto e perfis atuais, mantendo somente Loopback interno; relatórios históricos do Holyrics não validam os mapas novos.

Após os testes de canais, houve ajustes somente visuais na tela CULTO: quadro GERAL, título dos ritmos e ordem de desenho dos controles PARAR EFEITOS/BLACKOUT/rodapé, para não ficarem encobertos. Capturas, validação de layouts e PDFs finais usam essa geometria.
