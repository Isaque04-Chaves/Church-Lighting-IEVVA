# Mobile vertical e horizontal

QLC+ 5.2.2, cópia vigente sem saída física; somente Loopback interno preservado. Projeto de origem SHA-256 `6b7bbf9015bb8ee95162a2152b24908a39a7558ecb800b1b64d872ae8226809e`.

- 28 layouts aprovados: quatro páginas em 360×800, 390×844, 667×375, 844×390, 932×430, 768×1024 e 1920×1080.
- 127 controles operacionais visíveis conferidos a partir do XML em cada tamanho; ritmos expandidos durante a conferência; focos continuam bloqueados.
- Sem overflow horizontal; alvos dos botões da console de pelo menos 44×44 px. Na horizontal baixa, cabeçalho limitado a 80 px, fades numa linha e primeira cena dentro da área inicial.
- Seis verificações de toque/reconexão aprovadas, sem erros JS. Auditoria estática vigente aprovada.
- Rotação 390×844 → 844×390 → 390×844 preservou página selecionada, elementos e IDs, sem overflow. Conferência por Playwright; não houve remontagem da interface na rotação.
- Capturas da área inicial de CULTO nos dois formatos inspecionadas visualmente.

O layout se adapta por CSS; os fades nativos existentes foram agrupados, sem criar controles ou alterar o QXW. Telefone físico, Safari, rede da igreja e sincronização visual dos pads seguidores permanecem pendentes. Não houve novo ensaio físico.
