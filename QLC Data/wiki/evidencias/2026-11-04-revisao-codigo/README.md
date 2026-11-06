# Revisão de código —04/11/2026

## Falhas corrigidas

| Prioridade | Achado reproduzido | Correção |
| --- | --- | --- |
| Alta | validar-dez-focos saía0 sem servidor, sem executar verificações, e mantinha um relatório anterior com success:true | Supervisão de conexão/fechamento/prazo em dois validadores de posição; relatório anterior removido e falha explícita. Original e corrigido comparados na porta1 sem servidor |
| Média | Compatibilidade web aceitava projetos sem TODOS100%, com brilho503 na aba antiga ou paleta divergente | Checagens dos controles atuais e localização do brilho; aviso específico e UI bloqueada para os três casos |
| Média | Guarda atual conferia o projeto, mas aprovava mesmo com ZIP de recuperação perdido/corrompido | Exige arquivo existente, hash externo, nomes únicos/lista exata e hashes internos. Quatro cenários negativos em diretórios temporários |
| Baixa | Editor dizia que as cenas9/10 aguardavam calibração, apesar da confirmação das dez cenas | Texto distingue a referência validada de novos ajustes que precisam de conferência |

Otimização: campos de posição não são atualizados com a interface desconectada ou a seção oculta; valores iguais não são reescritos no editor de cenas. Abrir POSIÇÕES atualiza os campos imediatamente e mantém edições pendentes. Sem mudança nos comandos enviados.

Atualizados testes que ainda usavam e7c9add e centralizaçãoTilt50%, bem como instruções que mandavam executar a guarda histórica sobre a main atual. Pan/dez focos passam a usar o checkpoint atual confirmado, sem modificar qualquer checkpoint ou a calibração.

## Evidências

- pan-tilt.json:19 verificações no QLC+5.2.2, incluindo nove pontos deTilt por aparelho, três grupos e oito focos originais.
- dez-focos.json:13 verificações das dez posições atuais, duas edições temporárias e repetição; valores da cópia restaurados.
- reconexao.json: bloqueio durante reconexão, liberação após conferir projeto, rejeição de projeto antigo, entradas numéricas e centro50/100.
- web.json: três incompatibilidades simuladas, abertura imediata do editor, rejeição de valores vazios/fracionários e ausência de errosJS.
- backup.json: backup original válido; ausente, truncado, conteúdo alterado e entrada duplicada rejeitados.
- conexao-negativa.json: original com saída0/relatório obsoleto comparado ao corrigido com saída1/relatório de falha.
- auditoria.json: oito perfis/XSD, integridade do pacote e calibração protegida aprovados.

QXW permanece idêntico ao da main: SHA256029d86d3f7fcc433c6b1bea0c540aea5fa31290a1c274a43b468f963003c0b47. Sem alteração de80 coordenadas, roteamentoDMX, perfis, USB, saída física ou backups originais. Toda automação usou cópias somente Loopback. Não houve novo ensaio em aparelhos, Safari/iPhone físico, Windows/USB ou Holyrics; isso não está coberto por estes resultados.

Os scripts em verificacao são os validadores reutilizáveis; este diretório registra os resultados e o harness web da revisão. Não usar o ZIP operacional como cópia de teste.
