# Limites dos MOVEs em graus

Os quatro MOVEs abrem em **Pan 0° e Tilt 0°**, com canais principais em **127** e canais finos em zero. Luz permanece apagada na abertura.

| Eixo | Padrão | Referência informada pelo operador |
| --- | --- | --- |
| Pan | −90° a +90° | Canal 1: 0 ≈ −180°, 127 = 0°, 255 ≈ +180° |
| Tilt | −100° a 0° | Canal 3: 30 ≈ −100°, 127 = 0° |

**Sentido dos controles:** Pan está no padrão (posição maior → DMX maior); Tilt está invertido (posição maior → DMX menor), respeitando os limites. O espelhamento de grupos continua sendo somente no Pan.

São referências de calibração fornecidas pelo operador, não medição de sensores. Tilt usa interpolação linear aproximada entre 30 e 127. Pan usa interpolação em cada lado de 127; por isso o espelho corresponde aos graus, sem inverter Tilt.

## Digitar no PC da mesa

1. Ative o servidor web do QLC+ e abra **http://localhost:9999/operadores.html** no navegador do próprio PC; use a porta configurada caso seja diferente.
2. Em **MOVIMENTO**, digite Pan mínimo/máximo e Tilt mínimo/máximo no cartão de cada aparelho.
3. Clique **APLICAR LIMITES**. A posição atual pode ser ajustada para ficar dentro da faixa permitida.
4. Use **Salvar / Ctrl+S no QLC+** para manter os limites após fechar.

A Virtual Console nativa do QLC+ 5.2.2 não possui campos de texto para esta digitação. Suas barras turquesa de limites foram ocultadas por recorte do pad, ampliando a área de operação. Os campos reais ficam no painel de navegador, que funciona no desktop e no celular. A aplicação dos limites é única no motor, inclusive para comandos da mesa nativa.

Pan permite configurações entre −180° e +180°. Tilt permite −100° a 0°, a faixa calibrada nesta solicitação. Cada mínimo deve ser menor que o máximo. Um ajuste inválido é rejeitado; não altera os limites ativos.

**CENTRALIZAR** pede 0°/0°; se uma faixa personalizada excluir zero, respeita a borda permitida. Nos grupos, o Pan é espelhado em graus e cada destino respeita seus próprios limites; Tilt não é espelhado. Faixas diferentes podem restringir um seguidor antes dos demais.

As oito cenas continuam editáveis em porcentagem. Os limites prevalecem sobre posições fora da faixa, sem alterar a memória da cena. As referências ainda não calibradas do arquivo passam a 50%/50%; os indicadores mostram a posição efetivamente aplicada.

Atualize o **pacote completo** e os quatro arquivos web: o perfil virtual interno agora tem 144 canais para guardar os limites. Endereços e perfis dos aparelhos físicos não mudam. Preserve as calibrações salvas em um QXW local antes de substituí-lo; o repositório não contém alterações feitas somente no PC da mesa.
