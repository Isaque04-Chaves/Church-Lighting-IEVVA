# Diagnóstico de operação

**Primeiro mantenha a sala segura.** O operador preserva a cena contínua ou assume pelo PC. Um segundo membro da equipe registra o horário e observa a extensão do problema. Evite recolocar cabos, trocar drivers ou reiniciar a mesa sem coordenar a luz de serviço.

## Separe as camadas

| Observação | Onde concentrar a investigação |
|---|---|
| Só o tablet parou e o desktop continua controlando | Rede privada, endereço, servidor web, navegador e reconexão. Confira o [guia de acesso](../controle-web/CONFIGURACAO.md). |
| A seleção mudou em mais de um navegador | Operadores simultâneos, sessão aberta, memória ou efeito em execução. Pergunte quem assumiu e observe os indicadores. |
| O Monitor DMX de U1 muda junto com o pisca | Examine a última ordem, ritmos, chasers, Blackout, U5 e a devolução da base. Registre quais grupos e endereços variaram. |
| O monitor continua estável, mas a sala apaga | Investigue a saída local, energia, interface SL1000, USB, conectores e início da distribuição DMX. O monitor mostra o valor solicitado. |
| Só uma linha falha | Compare o último aparelho com resposta e o primeiro sem resposta. Considere ramo, conexão, terminação, modo e endereço. |
| O Windows encerrou o aplicativo | Anote hora, versão, ação, clientes e uso de 3D. Consulte Monitor de Confiabilidade e Visualizador de Eventos → Aplicativo. Preserve o módulo e o código da falha. |

**Exemplo de rastreio** — para o COB 01, acompanhe 345 (nível), 346/347 (quente), 348/349 (frio), 350–352 (efeitos). Se a alteração for rápida, use gravação do monitor em ambiente autorizado e compare quadro a quadro com o horário registrado. Para um painel que parece branco, compare CH2–5 e o dimmer CH1.

## Painel de leitura

Abra [diagnóstico no computador da mesa](http://127.0.0.1:9999/diagnostico.html) ou o caminho `/diagnostico.html` no mesmo servidor autorizado. Mantenha a página aberta durante o período que deseja registrar. **Exportar diagnóstico** salva um JSON local. A sessão retém até 3.600 registros e mostra até 80 mudanças recentes. Uma página recém-aberta não recupera eventos anteriores.

| U3 | Campo | Interpretação |
|---|---|---|
| 207 | Ciclos por segundo | Atualizações do motor 960 por janela, com espera nominal de 40 ms |
| 208 | Maior intervalo | Maior espaço em ms entre ciclos |
| 209 | Maior tempo de cálculo | Trabalho máximo em ms medido pelo script |
| 210 | Ciclos atrasados | Contagem de intervalos superiores a 80 ms |
| 211 | Leituras rejeitadas | Proteção da amostragem do espelho. Correlacione repetições com o momento da ocorrência. |
| 212 | Sequência e Blackout | Sequência de 1 a 127, acrescida de 128 com Blackout |

A função 960 publica em janelas de aproximadamente um segundo. Cada campo ocupa um byte, limitado a 255. O cliente consulta a cada 750 ms, aguarda avanço da sequência e mede o tempo de resposta web separadamente. API sem resposta por mais de 3 s leva à reconexão. Sequência sem avanço por mais de 3,5 s gera aviso do motor. Uma aba em segundo plano pode ter seus temporizadores limitados.

Essas métricas descrevem o motor e o navegador. Os **30 Hz** da SL1000 descrevem outra etapa. Um bom tempo web não confirma o sinal elétrico no cabo. Um evento isolado também não prova uma causa.

## Histórico que orienta a manutenção

A investigação de [navegação multicliente](evidencias/2026-11-10-multicliente/) associou repetidas mudanças da página nativa a crescimento de memória na versão Linux estudada. Por isso o painel web conserva a navegação local e compartilha os comandos. Uma interrupção que desaparece depois de reconectar um cabo pode envolver o caminho físico, sem identificar sozinha a peça afetada.

Para encaminhar ao técnico, inclua horário, cena, seleção anterior e posterior, grupos afetados, estado do monitor, versão do projeto, exportação e ação de recuperação. Remova dados de acesso e de rede. [Manutenção e retorno](tecnico/04-validacao-manutencao.md) · [Mapa dos comandos](revisao-comandos.md).
