# Operador, acesso técnico e modo kiosk

**PIN inicial do desktop e da web:4826.** A finalidade é evitar alterações acidentais. Não foram criadas contas de usuário nem bloqueios dos comandos no servidor.

## No celular ou navegador

O painel abre como **Operador**, com CULTO, PAR LED, OUTRAS LUZES e MOVIMENTOS. As cenas e os comandos temporários da formatura continuam disponíveis.

1. Toque na **engrenagem** do cabeçalho.
2. Digite4826 e toque **Entrar**.
3. A aba **AVANÇADO** aparece. Efeitos, posições e marcação continuam no mesmo lugar e usam as memórias do projeto.
4. Para encerrar o acesso, toque no **cadeado aberto** do cabeçalho, identificado como “Voltar ao modo Operador”. A aba avançada desaparece.

Recarregar a página ou perder a conexão com a mesa encerra o acesso técnico. Cada navegador libera sua própria interface; não libera os outros celulares. Mudar de modo não apaga ou salva posições. Use Salvar no QLC+ para persistir configurações.

Atualize os arquivos web com `controle-web/instalar-controle.py`, incluindo o novo `perfis-acesso.js`. Depois, recarregue a página. O PIN web fica no início desse arquivo, em `technicianPIN`; sua troca exige reinstalar o arquivo nos dados web do QLC+ e recarregar os clientes. Trocar o PIN desktop não altera automaticamente o PIN web.

## No desktop

MOVIMENTO AVANÇADO solicita o PIN ao clicar na aba. Deixe **Remember for this session / Lembrar nesta sessão** desmarcado para pedir novamente ao sair e retornar. As quatro abas operacionais continuam acessíveis. O PIN não muda as posições das cenas.

Para trocar o PIN: abra o QLC+ normalmente, entre na página avançada com o PIN atual e acesse as propriedades da página, **Security / Segurança → Set a PIN / Definir PIN**. Use quatro dígitos diferentes de0000 (zero representa ausência de PIN no QLC+). Salve o projeto após a troca.

## Abrir em modo kiosk no Windows

O kiosk abre a Virtual Console em tela inteira e oculta os recursos de edição, equipamentos e entradas/saídas. Para acessar a página avançada e configurar o projeto, prefira a abertura normal com PIN.

1. Feche a instância atual do QLC+.
2. Faça uma cópia do atalho do QLC+ e renomeie-a para **Operação IEVVA**.
3. Clique com o botão direito no novo atalho → **Propriedades**.
4. No campo **Destino**, mantenha o caminho real do executável entre aspas, acrescente `--kiosk` e depois o caminho completo do QXW, também entre aspas.

Exemplo de formato; substitua os caminhos pelos existentes no seu PC:

```text
"C:\QLC+\qlcplus.exe" --kiosk "C:\SuaPasta\Church-Lighting-IEVVA\QLC Data\infraestrutura-iluminacao-igreja-univ1.qxw"
```

5. Clique **Aplicar → OK** e abra esse atalho. Confira que as cenas e o BLACKOUT estão acessíveis e que as ferramentas de edição não aparecem.

Para sair, use **Alt+F4**. Para configurar e salvar posições, feche a sessão kiosk e abra o projeto pelo atalho normal, sem `--kiosk`; use Ctrl+S após editar. Não abra os dois atalhos simultaneamente. O arquivo é o mesmo: não crie uma cópia de operação com calibração separada.

Na build Linux5.2.2 testada, o kiosk apresentou quatro cabeçalhos, embora o projeto e a API conservem cinco páginas; a abertura normal exibiu a quinta e solicitou o PIN. Não dependemos do kiosk para acessar configurações avançadas. Sob Xvfb sem gerenciador de janelas, a janela de teste foi ajustada a1920×1080 para a captura.

Os caminhos do exemplo não foram detectados no seu Windows. O teste nesta revisão foi feito no QLC+5.2.2 para Linux, em cópia sem saída física.

## Prints

[PIN no desktop](evidencias/2026-11-08-perfis/desktop-pin.png) · [Modo kiosk](evidencias/2026-11-08-perfis/desktop-kiosk.png)

[Web: Operador no celular](evidencias/2026-11-08-perfis/web-operador-mobile.png) · [Web: entrada por PIN](evidencias/2026-11-08-perfis/web-pin-mobile.png) · [Web: acesso técnico](evidencias/2026-11-08-perfis/web-tecnico-mobile.png)
