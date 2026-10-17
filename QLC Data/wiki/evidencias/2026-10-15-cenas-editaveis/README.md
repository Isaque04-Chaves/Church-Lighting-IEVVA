# Cenas editáveis dos MOVEs e supervisão dos ritmos

**QLC+ 5.2.2 / Qt 6.8.2**, Linux. Testes em cópias sem USB/aparelhos; bateria de quadros DMX usa ArtNet somente em `127.0.0.1 → 127.0.0.2`.

## Operação entregue

MOVIMENTO tem **EFEITOS, POSICOES e CENAS**. Os oito focos são Ministro, Igreja, Músicos, Púlpito, Centro do altar, Laterais, Teto e Fundo da igreja. Cada foco guarda Pan/Tilt dos quatro MOVEs, totalizando 64 valores de porcentagem inteira. Na mesa são controles rotativos com leitura numérica; na página web os valores podem ser digitados. Editar a memória não movimenta nem acende os aparelhos. Chamar um foco libera sincronismos e aplica somente posição. Ctrl+S no QLC+ grava no QXW; o navegador atualiza o projeto aberto e lembra a necessidade de salvar.

Limites antigos removidos conforme solicitação explícita. As posições iniciais dos oito focos são 50%/40%, uma referência de configuração sem apontamento físico presumido; o operador deve configurar cada destino no local. Nenhum foco é chamado na abertura, e os feixes começam apagados.

## Implementação e regressões encontradas

- Widgets 800–863 guardam 64 valores Level persistentes. O perfil virtual do fixture 38 foi ampliado para 111CH (memória nos índices 47–110 do Universo 3). Os seis perfis de aparelhos/pads, patch físico, USB e 2D foram preservados. O pacote mantém sete perfis.
- Scripts 855–862 recebem os botões 900–907 e emitem pedidos momentâneos nos canais 21–28. O roteador 643 lê o banco e é o único escritor dos comandos de posição dos pads. Isso evita disputa com Centralizar. Uma atualização intermediária apenas nos pads internos força a entrega dos valores finais pelo Loopback; o motor físico só recebe o alvo final. Permite repetir o mesmo foco depois de mover manualmente, inclusive nos extremos 0%/100%.
- Brilho coletivo 503 agora fica sempre visível na coluna direita da mesa. O QLC+ não entrega Input a controles de uma página interna oculta; deixá-lo dentro de EFEITOS dessincronizava ACENDER/APAGAR nas outras áreas. Na web, ele continua entre os nove ajustes, junto dos oito efeitos.
- Áreas web são locais e não trocam a área selecionada no desktop. Os botões dos focos chamam as mesmas funções pela API do QLC+, funcionando também quando CENAS não está visível na mesa.
- Supervisores dos ritmos permanecem até parada do operador e reiniciam sequenciadores interrompidos. Removida a condição que encerrava o supervisor se o chaser não aparecesse ativo após apenas 80 ms. O defeito exato relatado na igreja não se reproduziu no ensaio inicial; a revisão elimina essa fragilidade de inicialização e verifica recuperação deliberada.

## Evidências

- [motor.json](motor.json): 70 verificações de abertura, cenas, cores, 28 ritmos, bordas, fumaça e isolamento dos MOVEs por quadros ArtDMX. Executado antes das correções de arbitragem dos focos e da geometria final; comandos de ritmos/cores/perfis físicos são os mesmos da versão final. Os hashes distinguem essa cópia.
- [supervisao-ritmos.json](supervisao-ritmos.json): botão de ritmo com dois retornos de apagado para aceso, interrupção deliberada/reinício do chaser e parada com brilho mantido.
- [cenas-motor.json](cenas-motor.json): 11 verificações, incluindo curso completo, 64 edições sem movimento, oito chamadas individuais, repetição após manual, centro após cada foco e retorno ao manual.
- [persistencia.json](persistencia.json): Ctrl+S real via XTest, encerramento, reabertura e conferência dos 64 valores; Ministro chamado após reabrir usa os valores salvos. Valores de teste ficaram somente nas cópias isoladas; projeto distribuído conserva a referência 50%/40%.
- [cenas-web.json](cenas-web.json): oito conjuntos numéricos, envio das memórias sem movimento e chamada do Teto com quatro posições independentes, incluindo 0%/100%.
- [moves-fades.json](moves-fades.json): 23 regressões de pads/centros, sincronismos, ajustes CH5–13, ACENDER/APAGAR repetidos e tempos de fade.
- [percentuais.json](percentuais.json): 18 verificações dos indicadores e isolamento; realizadas após a correção do escritor único, antes do ajuste de repetição dos focos e da coluna de brilho.
- [reconexao-web.json](reconexao-web.json): cinco verificações de reconexão, compatibilidade, posição numérica e centralização.
- [layouts-web.json](layouts-web.json): 28 layouts e seis grupos de toque/conexão; cobertura dos campos e botões das três áreas. Após essa bateria, foi ajustada somente a chamada dos focos por API, exercitada em cenas-web.
- [estrutura.json](estrutura.json): nove grupos estáticos, sete perfis no XSD oficial, 863 funções, 354 widgets, 110 scripts compiláveis e pacote íntegro.
- [preservacao.json](preservacao.json): origem e comparação dos físicos/USB/2D/perfis/comandos.
- [POSICOES](posicoes-nativo.png) e [CENAS](cenas-nativo.png): capturas diretas da janela nativa, 1680×1050; referências restauradas. A primeira também está no manual.

O módulo Holyrics e os aparelhos físicos não foram ensaiados novamente. Pendentes a configuração dos oito focos e a resposta dos ritmos na mesa Windows/SL1000, além dos testes de celular físico/Safari e da calibração real.
