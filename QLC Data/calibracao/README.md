# Calibração física dos MOVEs — checkpoints preservados

- [17/10/2026 · commit e7c9add](2026-10-17-e7c9add/README.md): posições mapeadas fisicamente pelo operador, oito focos e 64 coordenadas.

- [04/11/2026 · dez focos da main bcb3326](2026-11-04-bcb3326/README.md): dez cenas validadas fisicamente pelo operador;80 coordenadas e backup dos oito perfis preservados.

Esta pasta é um registro de recuperação e conferência. Não execute os ZIPs originais como cópia de teste: eles preservam a configuração de saída da operação. Para automação, prepare uma cópia separada sem saída física.

Nunca substitua um checkpoint existente. Uma recalibração autorizada deve gerar nova pasta datada, com commit de origem, hashes e justificativa, mantendo a versão anterior. O verificador aponta explicitamente a referência vigente; não se atualiza sozinho para aceitar alterações.

Git e SHA-256 permitem detectar mudanças e recuperar versões; não são criptografia nem cópia externa independente. Publicar o commit que contém este checkpoint no repositório remoto fornece outra cópia. Para maior resiliência, mantenha também uma cópia externa do ZIP e de mapa.json em local controlado pelo responsável.

[Extensão técnica autorizada para dez cenas](extensao-dez-cenas.json): os oito focos originais continuam protegidos; Centralizar os Quatro e Fundo da Igreja aguardam a próxima calibração do operador.

[Fade fixo autorizado dos MOVEs](extensao-fade-moves-800ms.json): um único comando de intensidade usa800ms; snapshots e memórias de posição permanecem iguais.

- [09/11/2026 · primeira validação física da marcação A/B](2026-11-09-marcacao-730cf65/README.md): referência730cf65,16 posições percentuais, tempos1s/20s/0,1s e liberação ativa; backup preservado sem substituir o checkpoint das dez cenas.
