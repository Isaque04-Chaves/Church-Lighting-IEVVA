> **Registro histórico.** Esta console foi substituída. Para operar o projeto atual, consulte [Console reconstruída](11-console-nativa.md). Não aplique os scripts de migração antigos.

# Preparação e abertura

[Início](../../README.md) · [Operação](02-operacao.md) · [Mapa DMX](03-equipamentos-dmx.md)

## Neste computador

1. Se o projeto estiver aberto, encerre as funções e feche o projeto sem salvar uma versão antiga por cima da atual.
2. Reinicie completamente o QLC+ para recarregar os cinco perfis atualizados. Reabra `infraestrutura-24-aparelhos-centralizado.qxw`.
3. Maximize a janela e abra **Virtual Console**. As páginas são OPERAÇÃO DO CULTO, GRUPOS DE LUZ, PAR INDIVIDUAIS, MOVIMENTO e EFEITOS E PALETAS.
4. O painel foi dimensionado em 1590 × 880 para o monitor de 1680 × 1050 deste computador. Mantenha os painéis laterais de edição recolhidos durante a operação.
5. Confirme os oito momentos do culto, quatro grupos na segunda página, dez cartões de PAR na terceira, pads e centralização na quarta, paletas e efeitos na quinta.

O QLC+ usa posições em pixels. Este arquivo não tem ajuste automático para qualquer resolução. Em outra tela ou com escala do Windows diferente, será necessário ajustar a geometria da página e dos controles.

## Em outro computador

1. Instale uma versão compatível do QLC+; a versão usada na validação foi 5.2.2.
2. Copie os cinco arquivos `.qxf` de `perfis-orcamento` para `C:\Users\<usuário>\QLC+\Fixtures`.
3. Coloque os `.qxf` diretamente nessa pasta, sem subpasta adicional.
4. Reinicie o QLC+ para recarregar as definições e abra o projeto.
5. Ajuste o painel à resolução e configure a saída do Universo 1 depois de identificar a interface.

## Quando o hardware chegar

Ligação prevista: **PC com QLC+ → USB → SL1000 → DMX → splitter 1/8 → quatro linhas por barra → aparelhos → terminador em cada linha**.

A identificação comercial SL1000 foi informada pelo responsável. O dispositivo, driver e protocolo de saída ainda precisam ser reconhecidos e testados neste PC. Em **Input/Output**, selecione a interface detectada como saída do Universo 1 e valide um aparelho antes de conectar todo o conjunto.

O cabo DMX transmite comandos; a alimentação elétrica dos aparelhos é separada.

Configure PAR em 10 CH, moves em 16 CH, COB em 8 CH, estrobos em 15 CH e fumaça em 2 CH. Use o [mapa atual](03-equipamentos-dmx.md). As etiquetas antigas de 20 CH dos moves precisam ser corrigidas: os endereços atuais são 201/217/233/249.
