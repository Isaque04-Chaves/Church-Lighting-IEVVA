# Interface mobile — tema azul e cobertura da console

Validado em QLC+ 5.2.2 com cópia do projeto vigente, sem saídas físicas, preservando apenas Loopback interno do Universo 3. SHA-256 do projeto original: `6b7bbf9015bb8ee95162a2152b24908a39a7558ecb800b1b64d872ae8226809e`.

- Tema azul escuro; cores de paleta e aviso de blackout preservados como sinais de operação. Nenhum valor DMX ou arquivo de iluminação alterado.
- 127 controles operacionais visíveis do XML conferidos no DOM e disponíveis nas páginas: CULTO 24, PAR LED 25, OUTRAS LUZES 47, MOVIMENTO 31. Inclui controles de topo repetidos por página e focos visíveis que permanecem bloqueados; não inclui fontes internas ocultas.
- 16 layouts: quatro páginas × larguras 360/390/768/1920, sem overflow horizontal e com alvos de toque mínimos conferidos. Ritmos expandidos para conferir cobertura.
- Seis verificações de toque/conexão aprovadas; detalhes em `validacao-web.json`. Sem erros JavaScript.
- Auditoria estática vigente aprovada: sete perfis, referências, sintaxe de 94 scripts e pacote íntegro.

A cobertura comprova disponibilidade dos controles, não atualização visual bidirecional completa de todos os estados. Pontos dos pads seguidores continuam sem atualização visual ao sincronizar. Telefone físico, Safari e rede da igreja aguardam ensaio. Não houve emissão física, calibração ou liberação de aparelhos.

Reprodução: `QLC Data/controle-web/validar-controle.py` conforme o guia de verificações, apontando exclusivamente para instância isolada sem saída física. Captura `390-0.png`: CULTO com largura de 390 pixels.
