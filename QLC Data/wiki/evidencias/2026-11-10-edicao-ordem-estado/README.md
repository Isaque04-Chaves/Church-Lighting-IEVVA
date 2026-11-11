# Edição simultânea, ordem dos MOVEs e estado web

Ensaios em cópia somente Loopback, QLC+ Linux5.2.2/Qt6, renderização por software, sem3D. Não são ensaio físico nem Windows/SL1000.

- Envio parcial e conflitos de edição:7 verificações web aprovadas com dois contextos Chromium independentes; quatro larguras sem transbordamento. A ausência de consultas periódicas getChannelsValues é verificada nos frames enviados.
-24 sucessões foco/manual/marcação em35/100/180ms aprovadas, com leitura dos monitores via /vc.json. Regressão ampla de marcação com9 verificações aprovada: interpolação A/B, sinal/espera, reinício, parada, apagar, foco e cancelamento manual.
- Perfis/PIN/reconexão e dez layouts aprovados. Capturas ilustram cópia de teste; os valores exibidos não são recomendação de intensidade.
- Todos os175 Level existentes e38fixtures da base37529de preservados. Um fixture de telemetria interno e30monitores sem saída adicionados; única mudança de IO é Loopback200→212. Saída física e perfis preservados.
- Auditoria estrutural/XSD, vínculos, sintaxe e pacote chegaram à guarda histórica, que continua divergindo em quatro memórias do push710f355 anterior a esta tarefa. Relatório é explicitamente parcial; nenhum checkpoint foi sobrescrito para aprová-lo.

Ensaios iniciais acharam disputa de scripts, reinício desnecessário de sincronizadores e travamentos nativos. A tentativa inicial de consultas periódicas foi removida; não se estabeleceu uma causa única do travamento nem a causa do fechamento Windows. A solução final acompanha valores-alvo do roteador e usa eventos internos, sem leituras físicas extras. Testes aguardam confirmação de comandos em vez de pressupor processamento em220ms; a página de pad é preparada antes do percurso para evitar gastar seus3s carregando a UI.

`conflito-mobile.png` mostra o bloqueio e a ação de recarregar; `movimentos-mobile.png` e `movimentos-desktop-web.png` mostram o resumo e a marcação visual do foco selecionado. Sem commit/push solicitado nesta etapa.
