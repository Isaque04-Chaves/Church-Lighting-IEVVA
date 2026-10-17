# Controles juntos e Fira Code — 17/10/2026

A paginação por painéis foi removida por solicitação do operador. As cinco abas principais continuam no topo; os controles de cada janela aparecem juntos, com rolagem vertical quando necessário. MOVIMENTO AVANÇADO restaurado ao layout contínuo, incluindo ajustes/edição que já existiam na versão desktop.

A fonte Fira Code é variável e está incorporada ao CSS por data URI. O teste confirmou carregamento pelo navegador; não há dependência de rede externa ou instalação de fonte no celular. A fonte original e a licença SIL OFL ficam em `controle-web/fonts/`. O servidor QLC+ não serviu o TTF separado no teste, por isso foi adotada incorporação ao CSS. Atualização exige os quatro arquivos habituais.

## Verificação

30 layouts aprovados nas cinco telas em seis viewports: 360×600, 390×664, 390×844, 667×300, 780×300 e 844×390. A validação aguarda o carregamento da Fira Code. Sem paginação mobile, overflow horizontal ou erros JS. Todos os botões visíveis têm ao menos 44×44 px e são alcançáveis por rolagem. MOVIMENTOS mantém seus vinte botões juntos dentro da área útil de 390×664. Ritmos iniciam expandidos e podem ser recolhidos pelo usuário.

A mudança de página só retorna ao topo quando a página selecionada realmente muda; atualizações repetidas da aba atual preservam a rolagem.

Testes no Chromium com QLC+ 5.2.2 em cópia sem saída física, somente Loopback interno. Nenhum QXW, perfil ou calibração alterado. Safari/iPhone físico permanece pendente. Problema prévio de ZIP de operação desatualizado da main permanece fora do escopo desta alteração visual.

Reprodução: `validar-layout-continuo.py` com cópia/instância sem saída física, conforme os argumentos `--workspace`, `--porta` e `--saida`. Relatório em `layout-continuo.json`. Imagens `0` a `4`: CULTO, PAR LED, OUTRAS LUZES, MOVIMENTOS e MOVIMENTO AVANÇADO, respectivamente.
