# Limites dos MOVEs em graus

Os quatro MOVEs abrem em **Pan 0° e Tilt 0°**, com canais principais em **127** e canais finos em zero. Luz permanece apagada na abertura.

| Eixo | Padrão | Referência informada pelo operador |
| --- | --- | --- |
| Pan | −90° a +90° | Canal 1: 0 ≈ −180°, 127 = 0°, 255 ≈ +180° |
| Tilt | −100° a 0° | Canal 3: 30 ≈ −100°, 127 = 0° |

**Sentido dos controles:** Pan segue o padrão; subir o slider vertical do Tilt reduz DMX, respeitando os limites. O espelhamento de grupos continua sendo somente no Pan.

São referências de calibração fornecidas pelo operador, não medição de sensores. Tilt usa interpolação linear aproximada entre 30 e 127. Pan usa interpolação em cada lado de 127; por isso o espelho corresponde aos graus, sem inverter Tilt.

## Interface web

A edição dos limites foi removida da interface web por solicitação do operador. Pan/Tilt mínimo e máximo e APLICAR LIMITES não são mais exibidos. Os limites já gravados no projeto continuam ativos no motor e valem para os pads, sincronismos e cenas.

Os campos de posição em porcentagem e o editor dos oito focos permanecem disponíveis. Remover o formulário de limites não altera as posições calibradas nem redefine os valores salvos.

**CENTRALIZAR** pede 0°/0°; se uma faixa personalizada excluir zero, respeita a borda permitida. Nos grupos, o Pan é espelhado em graus e cada destino respeita seus próprios limites; Tilt não é espelhado. Faixas diferentes podem restringir um seguidor antes dos demais.

As oito cenas continuam editáveis em porcentagem. Os limites prevalecem sobre posições fora da faixa, sem alterar a memória da cena. As referências ainda não calibradas do arquivo passam a 50%/50%; os indicadores mostram a posição efetivamente aplicada.

Atualize o **pacote completo** e os quatro arquivos web: o perfil virtual interno agora tem 146 canais para guardar os limites. Endereços e perfis dos aparelhos físicos não mudam. Preserve as calibrações salvas em um QXW local antes de substituí-lo; o repositório não contém alterações feitas somente no PC da mesa.
