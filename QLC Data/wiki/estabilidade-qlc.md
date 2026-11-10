# Fechamento inesperado do QLC+

O operador relatou fechamentos ocasionais, possivelmente com desktop e dois dispositivos web. A causa do fechamento no Windows ainda não está confirmada.

## Investigação de 10/11/2026

Uma cópia somente Loopback do projeto foi ensaiada no QLC+ Linux identificado como5.2.2, Qt6.8.2, renderização por software, sem3D. O desktop permaneceu aberto, com dois contextos independentes de Chromium. Não houve saída física nem alteração do QXW ou das calibrações.

- Ensaio inicial de107s: conexões ociosas, navegação, brilho/cenas e reconexões; sem fechamento ou erro JavaScript. Isso é um teste curto, não uma comprovação de estabilidade prolongada.
- Durante navegação intensa, a memória residente do processo subiu de aproximadamente150MB para760MB. Mais240 comandos de navegação elevaram o consumo para aproximadamente1,5GB, em três amostras sucessivas de1.044.140,1.313.244 e1.570.900kB.
- A mesma repetição com o desktop fora do Virtual Console teve amostras1.605.908,1.606.508 e1.607.120kB, praticamente estáveis. Portanto há uma associação reproduzível entre trocar a página nativa e o crescimento observado nessa build. Não se comprovou que esse mecanismo encerra o aplicativo Windows.
- A interface web original envia VC_PAGE ao trocar abas; isso seleciona a página compartilhada do desktop e reconstrói seus itens QML. A apresentação IEVVA agora mantém essa navegação local em cada cliente, descartando apenas VC_PAGE enviado/recebido. Valores, comandos, posição e brilho continuam compartilhados.
- Com a alteração e o desktop novamente no Virtual Console,200 cliques reais nas abas dos dois clientes não enviaram VC_PAGE nem mudaram a aba nativa. Memória após o teste:1.606.028kB, sem novo crescimento equivalente ao ensaio anterior. A atualização evita esse gatilho web; não corrige internamente o QLC+ nem recupera a memória que uma sessão anterior já tenha acumulado.

Reprodução automatizada em `verificacao/validar-navegacao-multicliente.py`, exigindo cópia sem saída física. Testa também atualização de brilho nos dois clientes e no projeto, navegação independente e recarga. As evidências JSON estão na pasta `evidencias/2026-11-10-multicliente/`. As condições Linux/software/sem3D não equivalem ao PC Windows com USB e GPU.

## Aplicar no computador da igreja

Instale os cinco arquivos de `controle-web` usando `instalar-controle.py`, apontando para a pasta web da instalação do QLC+. Preserve os arquivos originais webaccess-v5.js/CSS. Fora do evento, reinicie o QLC+ e recarregue todos os navegadores, inclusive abas antigas. A versão do script no HTML é20261110-navegacao-local. Atualizar o repositório sozinho não instala os arquivos na pasta do QLC+.

Cada tela pode ficar numa aba diferente. Um comando de iluminação continua afetando os aparelhos e aparecendo nas demais telas; a navegação não os isola. PIN, cenas e parâmetros físicos são preservados.

## Identificar a falha no Windows

1. Pressione Win+R, execute `perfmon /rel` e selecione o erro do QLC+ no horário do fechamento.
2. Abra os detalhes técnicos. Registre nome/versão do aplicativo, nome do módulo com falha e código da exceção. Esses dados distinguem uma falha do motor, interface gráfica, plugin ou outro componente; o nome do módulo sozinho nem sempre determina a causa.
3. Registre se o aplicativo realmente encerrou ou ficou travado, quais comandos estavam em uso, número de clientes, se o3D estava ativo e há quanto tempo o programa estava aberto. Observe também a memória do processo no Gerenciador de Tarefas enquanto alterna abas.

Até esclarecer o problema, priorize um único acesso de controle no evento. Em ensaio separado, compare com/sem clientes web e, se utilizado, com/sem3D. Não altere driver, versão ou calibração durante a apresentação. Nenhum fechamento Windows foi reproduzido pelo agente e ainda não há correção definitiva confirmada.
