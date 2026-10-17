# Dez focos editáveis — 17/10/2026

Base física: e7c9add. Integrado também94b0d25 (mesmas coordenadas; níveis salvos de fumaça zerados). O checkpoint físico original foi conferido byte a byte com e7c9add e por SHA-256; seu ZIP inclui os sete perfis originais.

- `dez-focos.json`:11 verificações no motor real QLC+5.2.2; oito destinos exatos preservados, edição sem movimento e chamada das duas novas em posições distintas por aparelho, alternância e escopo dos demais canais.
- `pan-tilt.json`:19 verificações de abertura apagada, centros antigos, nove pontos Tilt por aparelho, Pan relativo, três grupos, oito focos e ACENDER/APAGAR. Executado antes de incorporar94b0d25; motor/patch/calibração desse commit são idênticos à base. A bateria de dez focos foi repetida na integração final.
- `web.json`:dez opções/80 campos, nomes e seletor nativo, envio real de valores e chamada dos dois novos botões, dez botões em três resoluções.
- `alinhamento.json`:63 inspeções de molduras/textos em nove resoluções, cinco páginas e ajustes locais. Mesmos controles/UI da versão final.
- `estrutura.json`:auditoria com XSD oficial,876 funções,445 widgets, sete perfis, pacote íntegro.
- `calibracao.json` e `guarda-negativa.json`:guarda do checkpoint aprovada e três alterações acidentais rejeitadas.

Todas as execuções usaram cópia separada com somente Loopback interno no Universo3, sem saída física. As memórias de teste não foram gravadas no QXW operacional. O agente não testou nos aparelhos nem em Safari/iPhone real. As cenas9/10 aguardam a calibração do operador; os valores50%/100% são provisórios.

## Atualização e próximos ajustes

Atualize o projeto e os sete perfis do pacote, feche/reabra o QLC+ e copie os quatro arquivos web. Abra `/operadores.html?v=focos17`. Em MOVIMENTO AVANÇADO → POSICOES (web: EDITAR POSIÇÕES), escolha9 CENTRALIZAR OS QUATRO ou10 FUNDO DA IGREJA, configure, chame em MOVIMENTOS para testar e salve no QLC+ comCtrl+S. Após o commit do operador, registrar novo checkpoint sem sobrescrever o de e7c9add.

![Movimentos no celular vertical](movimentos-390.png)

![Movimentos no celular horizontal](movimentos-844.png)

![Movimentos no desktop](movimentos-1920.png)
