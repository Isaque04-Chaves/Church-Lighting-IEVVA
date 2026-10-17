# Limites em graus — 16/10/2026

[Operação e referências da calibração](../../limites-graus.md).

QLC+ 5.2.2 Linux, cópias com somente Loopback interno, sem USB/aparelhos. O operador confirmou Tilt 127, corrigindo o texto inicial 17.

- `motor.json`: 23 verificações da revisão final. Abertura e centro 0°/0°, extremos Pan −90°/+90° e Tilt −100°/0° nos quatro aparelhos; oito fontes de sincronismo com espelho só do Pan; limites individuais personalizados, rejeição pelo motor de mínimo maior que máximo; oito focos respeitando as faixas sem alterar outros canais.
- `web.json` / `web.png`: cinco verificações Chromium: quatro pads, 16 campos em graus, barras turquesa invisíveis, desktop 1680×1050 e mobile 390×844 sem rolagem horizontal, envio dos bytes de −30°/+45°, −60°/−10° e rejeição de campos inválidos. A captura mostra o campo inválido que não foi enviado, como parte do teste. Não é captura de Safari/iPhone.
- `persistencia.json`: Ctrl+S na janela nativa via XTest, fechamento e reabertura. Bytes personalizados preservados; Tilt máximo −10° respeitado na saída reaberta (117/77, aproximação de 16 bits). Não testa falha de energia/disco ou salvar no Windows.
- `cenas.json`: 11 verificações de memórias/focos, comparação dos indicadores à posição limitada, repetição após manual e centralização.
- `percentuais.json`: 18 verificações das leituras, grupos, centros e ausência de atuação ao manipular indicadores.
- `moves-fades.json`: 23 verificações de pads, sincronismos em graus, CH5–13, ACENDER/APAGAR e fades medidos.
- `estrutura.json`: nove grupos estáticos, sete perfis no XSD oficial e pacote atualizado.
- `preservacao.json`: apenas função 643 e fixture virtual 38 alterados; demais funções/fixtures, seis outros perfis e configuração USB preservados em relação ao estado anterior à solicitação.

Os ensaios `cenas`, `percentuais` e `moves-fades` usam a mesma versão de roteamento que a final, antes de atualizar as referências ainda não calibradas dos focos para 50%/50% e retirar os presets CENTRO internos duplicados. Os ensaios `motor` e `web` cobrem o QXW atual; a captura nativa principal foi obtida antes das alterações em memória feitas pelos testes e inspecionada, com quatro pads alinhados, sem as barras turquesa nem botão CENTRO cortado. Hashes das capturas em `wiki/imagens/console/capturas.json`.

O QLC+ nativo não possui campo de texto para limites. A digitação em graus foi entregue no painel de navegador do próprio PC e do celular, com aplicação comum no motor. A remoção das barras nativas usa recorte do pad em quadros pais, sem binário personalizado. Conferir o enquadramento no Windows, sobretudo se usar escala/DPI diferente.

Tilt é interpolado aproximadamente entre os dois pontos relatados. Não há medição real dos ângulos, percurso físico, segurança de apontamentos, USB ou resposta dos aparelhos nestes ensaios. Não foi repetida a bateria de 28 ritmos nem uma execução no Holyrics real.
