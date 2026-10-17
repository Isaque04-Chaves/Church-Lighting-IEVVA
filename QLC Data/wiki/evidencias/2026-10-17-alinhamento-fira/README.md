# Letras menores e alinhamento geral — 17/10/2026

Revisão exclusivamente visual da interface web. Mantidas Fira Code local, cinco abas, controles juntos e rolagem no avançado. Nenhum QXW, perfil, calibração ou comando foi alterado.

## Correções

- Letras menores em botões, títulos, rótulos e valores; campos numéricos mantidos em 16 px para evitar zoom automático de foco no Safari.
- Outlines nativos que excediam as células substituídos por bordas no fluxo. Um padrão de espessura/raio por superfície; estado ativo e foco de teclado preservados.
- Formulários, molduras e conteúdo respeitam a largura do contêiner. Textos de botões continuam centralizados, sem esticar artificialmente os espaços entre palavras.
- Cenas, ritmos e combinações preenchem também a última linha da grade, sem deixar botões isolados com espaços vazios ao lado.
- Altura real da barra de abas reservada no cabeçalho: corrigida sobreposição dos controles gerais nas abas em tablet.
- Margem de rolagem para manter controles acessíveis abaixo do cabeçalho fixo.

## Validação

63 inspeções aprovadas: cinco telas em nove áreas (45), mais EFEITOS/EDITAR POSIÇÕES nas nove áreas (18). Tamanhos: 360×600, 390×664, 390×844, 667×300, 780×300, 844×390, 768×1024, 1024×768 e 1920×1080.

Verificados limites horizontais de molduras/formulários, ausência de textos cortados nos botões, largura da página e ausência de erros JavaScript. Navegação feita pelos controles reais da interface. Capturas completas em 390, 844 e 1920 px, com todas as páginas e editor avançado. Amostras das cinco telas foram inspecionadas visualmente.

QLC+ 5.2.2 em cópia sem saída física, preservando apenas Loopback interno. A instância de teste precisou ser reiniciada durante a conferência; o relatório final corresponde à execução concluída. Isso não é ensaio no iPhone físico nem comprova aparência em todas as combinações de zoom/Safari.

Reproduzir com `controle-web/validar-alinhamento.py`, passando `--workspace` de cópia sem saída física, `--porta` da instância isolada e `--saida` de evidências. O relatório completo está em `alinhamento.json`.

## Instalação

Atualizar os quatro arquivos da interface na pasta Web ativa e abrir `/operadores.html?v=alinhado17`. Fira Code permanece incorporada no CSS, sem download externo.
