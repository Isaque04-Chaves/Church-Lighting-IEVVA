# Perfis de acesso e modo kiosk

O perfil de operação reduz a exposição a alterações acidentais. O PIN não substitui a proteção da rede. Mantenha o código com a equipe responsável e evite incluí-lo em manuais impressos, capturas ou mensagens de suporte.

## Tablet e celular

1. O navegador entra como **Operador** em Culto, PAR LED, Outras Luzes, Ressonância e Movimentos.
2. Com a conexão ativa, toque na **engrenagem**, informe o PIN técnico e toque em **Entrar**. A aba **Avançado** aparece nesta sessão.
3. Ao finalizar, use o comando **Voltar ao modo Operador** do cabeçalho. A recarga ou perda da conexão também encerra o acesso técnico. Um aparelho liberado mantém os demais no perfil em que estavam.
4. Ajustar uma memória altera os controles do projeto aberto. Para gravar no arquivo, use a abertura normal do QLC+ e Ctrl+S no PC. Bloquear novamente o perfil não desfaz alterações.

A definição da web fica em `technicianPIN` em `controle-web/perfis-acesso.js`. Depois de uma troca autorizada, reinstale o painel e recarregue os navegadores. Como o código é entregue ao navegador, essa barreira é de conveniência operacional.

## Desktop

Na abertura normal, entre na página **Movimento Avançado** com o PIN. Para que seja solicitado de novo, deixe desmarcada a opção **Lembrar nesta sessão**. Para alterar o PIN nativo, use as propriedades de segurança da página e **Set a PIN / Definir PIN**. O valor zero representa ausência de PIN. Salve a versão correta do projeto. O PIN da web é administrado separadamente.

## Atalho de operação no Windows

O modo kiosk abre a Virtual Console em tela inteira e esconde ferramentas de edição. Use o atalho normal para manutenção. Alguns layouts e versões do modo kiosk podem restringir a navegação em páginas protegidas.

1. Feche a instância atual em janela de manutenção. Duplique o atalho do QLC+ e nomeie a cópia **Operação IEVVA**.
2. Em Propriedades → Destino, mantenha o executável real entre aspas. Adicione `--kiosk` e o caminho completo do QXW. Adapte o exemplo aos diretórios da instalação.

```text
"C:\QLC+\qlcplus.exe" --kiosk "C:\Iluminacao\QLC Data\infraestrutura-iluminacao-igreja-univ1.qxw"
```

3. Aplique, abra e confira Culto, o comando Parar efeitos e Blackout. Para voltar à edição, use Alt+F4 em momento apropriado e abra pelo atalho normal. Mantenha os dois atalhos apontando para o mesmo QXW e apenas uma instância em execução.

[Configuração da web](../controle-web/CONFIGURACAO.md) · [Operação no celular](13-interface-mobile-web.md)
