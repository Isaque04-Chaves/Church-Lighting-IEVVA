# Brilho, bordas e fades — revisão de 12/10/2026

QLC+ 5.2.2 em Linux/Qt 6.8.2. Medições funcionais em quadros ArtDMX completos, exclusivamente no loopback. Relatórios usam UTC; a pasta identifica a revisão no horário do cliente. Nenhum aparelho físico foi acionado.

- fades-e-borda.json: nove verificações de abertura com 32 luzes a 100% e fumaça em zero, azul→vermelho suave nos 20 PARs, redução de canais COB sem queda abaixo do destino, seis botões de borda, velocidade preservada ao trocar cena, pisca lento com rampa e restauração e dois comandos APAGAR desligando bordas. validar-fades.cjs contém o roteiro cloud, dependente dos caminhos locais e da porta 18765; nunca usar em mesa com saída física.
- ritmos.json: regressão de 42 verificações, incluindo 35 ritmos; mesmas asserções de cores, grupos, modulação, recuperação, apagar e centralizar. Esperas de estabilização passaram de 400 a 1250 ms, e observação de varredura/cauda cobre ciclos maiores por causa dos fades.
- web/: 16 layouts Chromium, quatro páginas, um grupo PAR, 20 faders visíveis e quatro pads, com alvos mínimos de 44 px, toque e reconexão. Instância separada sem Input/Output/Feedback.

Cores RGB/níveis contínuos recebem fades; modos discretos e canais desconhecidos permanecem sem interpolação. Borda utiliza as faixas documentadas do perfil, sem inventar aparência dos padrões ou polaridade da velocidade. Equipamentos, perfis, endereços, USB, posições e calibrações preservados.

O sintoma físico do ESTROBO 03 não foi reproduzido na nuvem: abertura anterior apresentou os mesmos quinze valores nos quatro estrobos. Conferir endereço A313, modo 15 CH e comunicação no aparelho continua pendente.
