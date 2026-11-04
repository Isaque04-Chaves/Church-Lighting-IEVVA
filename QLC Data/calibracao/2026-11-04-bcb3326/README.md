# Dez focos atuais — referência de software bcb3326

Esta referência consolida **as dez posições salvas na main**, com80 coordenadas, snapshots de precisão e o roteador que calcula os destinos DMX. Nenhuma posição foi alterada nem estimada pelo agente.

**As dez cenas foram validadas fisicamente pelo operador**, conforme confirmação nesta conversa registrada em04/11/2026, incluindo Centralizar os Quatro e Fundo da Igreja. O agente não realizou ensaio físico. Os valores, o backup e os checkpoints anteriores permanecem preservados. Git e hashes registram o software; não medem o facho na igreja.

- [Tabela das dez cenas](tabela.md): valores Pan/Tilt por MOVE e espaço para marcar conferência no local.
- `mapa.json`: origem bcb3326,80 valores,40 destinos de16bits, bytesCH1–4, hashes protegidos e situação da confirmação física.
- `projeto-e-perfis.zip`: QXW original e oito perfis, com hashes por arquivo e do ZIP. **Preserva a saída USB original: não usar como teste automatizado.**

Para verificar preservação:

```sh
python 'QLC Data/verificacao/verificar-checkpoint-atual.py'
```

A guarda compara80 memórias, roteador completo, fixtures, entradas/saídas e oito perfis. Permite editar a apresentação web sem aceitar mudanças de posição. O checkpoint físico antigo e as referências de software anteriores permanecem intactos. Se houver nova calibração autorizada, crie outra referência datada; não sobrescreva este mapa para aprovar o teste.

Confirmação final registrada em04/11/2026: “As cenas dos moves estão validadas”. Se houver novo ajuste, salvar o QXW e criar outra referência datada, preservando esta.
