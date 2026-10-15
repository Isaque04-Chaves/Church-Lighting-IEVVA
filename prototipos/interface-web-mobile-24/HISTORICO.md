# Registro histórico — base de 24 aparelhos

Estes registros descrevem exclusivamente os testes da base antiga. Não representam o projeto vigente da main.

## Frente de interface web mobile — 15/10/2026

- Branch local `feat/interface-web-mobile` criada a partir de `work` para desenvolver a interface web mobile.
- Próximos passos propostos: mapear a interface Web/API do QLC+ 5.2.2, definir o fluxo mobile para as quatro páginas vigentes, prototipar CULTO e validar integração em cópia sem saída física.
- A arquitetura da interface ainda será definida após verificar os recursos da interface Web existente. Ritmos continuam pendentes de liberação e focos continuam desabilitados até calibração física.
- Nesta etapa foram consultados o estado e as instruções do repositório; nenhum teste funcional, alteração da iluminação ou ensaio físico foi realizado.

### Primeira etapa mobile implementada — 15/10/2026

- Protótipo independente em `QLC Data/controle-web/`: CULTO com sete cenas, brilho geral, parar efeitos, blackout e apagar. Somente demonstração local, sem transporte ou comandos para aparelhos.
- Layout responsivo, controles por toque, foco de teclado e avisos de ação simulada. O destaque registra somente a última escolha local; não representa cena ativa no motor.
- IDs e protocolo WebSocket documentados no README da interface a partir do XML vigente e fonte QLC+ versionada. Integração, sincronização/reconexão e demais páginas permanecem pendentes.
- Verificados: sintaxe JS e interação em Chromium/Playwright; larguras 360/390/768/1280 sem overflow; cenas, nível de 50%, blackout e apagar; sem erros JS. Captura de 390 px inspecionada. Nenhuma nova validação no motor ou física.
- Dependência externa identificada: `.cloud-setup/start.sh` referencia `controle-web/instalar-controle.py`, ausente no checkout. Script não executado nem modificado nesta etapa; revisar antes dos testes de integração.

### Integração CULTO com o motor — 15/10/2026

- Transporte WebSocket implementado separadamente em `controle-web/transport.js`; conexão explícita, conferência dos vínculos widget/função e tipo da barra, sincronização do brilho por leitura periódica, bloqueio em desconexão/timeout e reconexão manual sem fila de comandos.
- Cenas, parar efeitos, apagar e brilho geral conectados. O modo inicial permanece demonstração. No modo conectado não há destaque de cena ativa nem confirmação física implícita.
- Blackout conectado permanece bloqueado: a implementação consultada alterna o estado global e mantém estado de botão que não comprova o blackout global. Usar console nativa até resolver a leitura global.
- Teste novo no motor QLC+ 5.2.2 em cópia do XML vigente com 24 aparelhos e todas as entradas/saídas removidas: brilho nos dois sentidos com segundo cliente, cenas repetidas preservando nível, parar/apagar, emissores zerados/shutters fechados após apagar, bloqueio ao desconectar e leitura ao reconectar. Chromium: quatro larguras sem overflow e sem erros JS.
- Teste reproduzível em `controle-web/tests/integracao.cjs`; preparador isolado em `controle-web/preparar-teste.py`. Inicialização cloud antiga não foi usada, pois também referencia um arquivo e contagem de equipamentos históricos em prepare.py. Nenhum arquivo externo de inicialização foi modificado.
- Pendentes: blackout global, validação de rede instável/suspensão e console nativa, demais páginas, implantação no computador da igreja e ensaio físico. A validação de IDs não autentica a identidade do servidor. Nenhuma saída USB, perfil ou cena de operação foi alterada.
